/* Cooperativos em tempo real. A sala controla o relógio, o trajeto e os pedidos.
   Cada toque escolhe um destino. A interação só acontece ao chegar. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { define, ri, win, ev } = node ? require('./core.js') : root.RMCore;
  const spots = [[-3,-4],[0,-4],[3,-4],[-4.15,-1.4],[4.15,-1.4],[-4.15,1.4],[4.15,1.4],[-3,4],[0,4],[3,4]];
  const modes = [
    { k: 'normal', n: 'Normal', ic: 'handshake', d: 'Dividam as tarefas para cumprir a meta juntos.' },
    { k: 'leve', n: 'Leve', ic: 'sun', d: 'Meta menor e mais folga para aprender os caminhos.' },
    { k: 'turbo', n: 'Turbo', ic: 'lightning', d: 'Meta maior e menos tempo para reagir.' },
  ];
  // Posições em centésimos de uma unidade, tempo em décimos de segundo.
  function target(c, p, slot) {
    const [x,z] = spots[slot], side = slot >= 3 && slot <= 6;
    const offset = (p - (c.n - 1) / 2) * 38;
    return side ? [Math.sign(x)*268, z*100+offset] : [x*100+offset, Math.sign(z)*266];
  }
  function add(D) {
    function discard(c,p) {
      c.hand[p] = '';
      c.dest[p] = -1;
      c.note[p] = 'Mãos livres';
      c.cool[p] = c.t + 3;
    }
    function walk(c,p,level) {
      if (c.t < c.cool[p]) return;
      if (c.t - c.cool[p] >= 32) c.note[p] = '';
      if (level && c.dest[p] < 0) {
        const choice = D.bot(c,p);
        if (choice === -2) return discard(c,p);
        if (choice === -1) { c.cool[p] = c.t + 4; return; }
        c.dest[p] = choice;
      }
      const i = c.dest[p];
      if (i < 0) return;
      const a = c.pos[p], [x,z] = target(c,p,D.stations[i].slot);
      const dx = x-a[0], dz = z-a[1], distance = Math.hypot(dx,dz);
      if (distance > 43) {
        a[0] += Math.round(dx * 43 / distance);
        a[1] += Math.round(dz * 43 / distance);
        return;
      }
      c.pos[p] = [x,z];
      c.dest[p] = -1;
      c.note[p] = D.use(c,p,i) || '';
      c.cool[p] = c.t + [3,14,8,4][level];
    }
    const E = define({
      id: D.id, n: D.n, ic: D.ic, col: D.col, tag: D.tag, min: 2, max: 4, coop: D, modes,
      schema: [['Expediente', [{ k: 'tempo', l: 'Duração', o: [45, 75, 120], d: 75, f: 's', h: 'A meta acompanha a duração e o tamanho da equipe.' }]]],
      presets: {
        padrao: { n: 'Padrão', d: '75 segundos em equipe.', c: { tempo:75, mode:'normal' } },
        treino: { n: 'Treino', d: 'Dois minutos no modo leve.', c: { tempo:120, mode:'leve' } },
        curto: { n: 'Expresso', d: 'Um desafio de 45 segundos.', c: { tempo:45, mode:'turbo' } },
      },
      dur: { win: 1300 }, HOW: {}, score: S => S.c.score,
      create(S) {
        const {tempo,mode} = S.cfg, n = S.pl.length;
        const size = 1 + (n-2) * (D.perExtra ?? 0.32);
        const goal = Math.max(1, Math.round(D.goal * tempo / 75 * size * {leve:.68, normal:1, turbo:1.23}[mode]));
        S.tm = S.pl.map(()=>0);
        S.c = { t:0, end:tempo*10, seed:ri(S,1000000), n, mode, goal, score:0,
          pos:S.pl.map((_,p)=>[(2*p-n+1)*70,0]), hand:S.pl.map(()=>''), dest:S.pl.map(()=>-1),
          cool:S.pl.map((_,p)=>p*2), note:S.pl.map(()=>''), x:{} };
        D.init(S.c);
        S.ph = { k:'preparo', sim:1, got:{}, lim:25 };
      },
      actors(S) { return S.pl.map((_,p)=>p).filter(p=>!S.ph.sim || !(p in S.ph.got)); },
      bot() { return {t:'pronto'}; },
      act(S,p,a) {
        const c = S.c;
        if (S.ph.k === 'preparo') {
          if (a.t !== 'pronto') return false;
          S.ph.got[p] = 1;
          if (Object.keys(S.ph.got).length === c.n) {
            S.ph = { k:'servico' };
            ev(S,'inicioCoop');
          }
          return;
        }
        if (S.ph.k !== 'servico') return false;
        if (a.t === 'soltar' && c.hand[p]) return discard(c,p);
        if (a.t !== 'ir' || !Number.isInteger(a.i) || a.i < 0 || a.i >= D.stations.length) return false;
        c.dest[p] = a.i;
        c.note[p] = '';
      },
      step(S, ticks, botLevel) {
        const c = S.c;
        for (let i=0; i<ticks && S.ph.k === 'servico'; i++) {
          c.t++;
          D.tick(c);
          // Alterna a prioridade de chegadas simultâneas entre os colegas.
          for (let j=0; j<c.n && c.score<c.goal; j++) {
            const p = (j+c.t) % c.n;
            walk(c,p,botLevel(p));
          }
          if (c.score >= c.goal) win(S,0,'equipe');
          else if (c.t >= c.end) win(S,-1,'tempoCoop');
        }
      },
    });
    return E;
  }
  if (node) {
    module.exports = { add, spots };
    for (const id of ['chapa','docas','pocao','horta']) add(require('./c-'+id+'.js'));
  } else root.RMCoop = { add, spots };
})(typeof self !== 'undefined' ? self : this);
