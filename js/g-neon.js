/* Rolê — Arena Neon e Briga de Mola. Rodadas em tempo real, com placar pela colocação. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports;
  const { define, ri, ev, win, COMMON } = N_ ? require('./core.js') : root.RMCore;
  const M = N_ ? require('./n-core.js') : root.RMMini;
  if (N_) require('./b-core.js');
  function registrar(briga) {
    const arenas = briga ? ['boia', 'carga', 'molas'] : ['rebote', 'orbita', 'borda'];
    const campo = S => S.cfg.mode === 'circuito' ? arenas[(S.round - 1) % arenas.length] : S.cfg.mode;
    function rodada(S) {
      const m = { g: campo(S), sd: 1 + ri(S, 999999), in: S.pl.map((_, i) => i) };
      if (S.tm) m.tm=S.tm;
      S.ph = { k: 'br', sim: 1, got: {}, m, lim: S.cfg.expl };
      ev(S, 'br', m.g);
    }
    function resultado(S, placar) {
      const g = S.ph.m.g, equipes = S.tm && [...new Set(S.tm)];
      // A última pessoa em pé decide a sobrevivência. Nas demais arenas,
      // a média evita dar vantagem a um time só por ter mais integrantes.
      const marcas = equipes ? equipes.map(t => {
        const v = placar.filter((_, p) => S.tm[p] === t);
        return M.DEF[g].kind === 'surv' ? Math.max(...v) : v.reduce((a, b) => a + b, 0) / v.length;
      }) : placar;
      const marca = p => equipes ? marcas[equipes.indexOf(S.tm[p])] : placar[p];
      const ordem = S.ph.m.in.slice().sort((a, b) => marca(b) - marca(a));
      const lista = ordem.map(p => {
        const pos = marcas.filter(v => v > marca(p)).length;
        const pontos = marcas.filter(v => v < marca(p)).length + (pos === 0 ? 1 : 0);
        S.pl[p].pt += pontos;
        return [p, pos, placar[p], pontos];
      });
      ev(S, 'fimArena', g, lista);
      if (!S.last && S.round < S.cfg.rod) { S.round++; return rodada(S); }
      if (equipes) {
        const [a,b] = equipes.map(t => S.tm.indexOf(t)).sort((a,b) => S.pl[b].pt - S.pl[a].pt);
        return win(S, S.pl[a].pt === S.pl[b].pt ? -1 : a, 'pontos');
      }
      const [a, b] = E.ranking(S);
      win(S, S.pl[a].pt === S.pl[b].pt ? -1 : a, 'pontos');
    }
    const E = define({
      id: briga ? 'briga' : 'neon', n: briga ? 'Briga de Mola' : 'Arena Neon',
      ic: briga ? 'hand-fist' : 'crosshair', min: 2, max: 8, col: briga ? '#be323e' : '#3948bc',
      tag: briga ? 'Agarre, arremesse e fique de pé' : 'PvP em tempo real com tiros e saltos',
      modes: [
        { k: 'circuito', n: 'Circuito', d: briga ? 'Lute na boia, nas esteiras e entre as molas.' : 'Alterne Ricochete, Órbita e Sem chão, nessa ordem.', ic: 'repeat' },
        ...arenas.map(k => ({ k, n: M.DEF[k].n, d: M.DEF[k].d, ic: M.DEF[k].ic })),
      ],
      schema: [['Arena', [
        { k: 'rod', l: 'Rodadas', o: [1, 3, 5, 6, 9], d: 3, f: 'n' },
        ...briga ? [] : [{ k: 'ritmo', l: 'Velocidade dos disparos', o: [0.85, 1, 1.25], d: 1, f: 'ritmo' }],
        { k: 'expl', l: 'Tempo para ficar pronto', o: [6, 10, 15, 25], d: 15, f: 's' },
        ...COMMON().filter(f => f.k !== 'timer'),
      ]]],
      presets: {
        padrao: { n: 'Padrão', d: 'Três rodadas.', c: {} },
        curta: { n: 'Duelo rápido', d: 'Uma rodada para decidir.', c: { rod: 1, expl: 10 } },
        ...briga ? { longa: { n: 'Campeonato', d: 'Duas voltas nas três arenas.', c: { rod: 6 } } } : { turbo: { n: 'Disparada', d: 'Seis rodadas com tiros mais rápidos.', c: { rod: 6, ritmo: 1.25, expl: 6 } } },
      },
      dur: { br: 350, mg: 250, fimArena: 2900, win: 1300, last: 1300 },
      create(S) { S.pl.forEach(q => { q.pt = 0; }); rodada(S); },
      act(S, p, a) {
        const h = S.ph;
        if (h.k === 'br' && a.t === 'ok' && a.sd === h.m.sd) {
          h.got[p] = 1;
          if (!E.actors(S).length) {
            S.ph = { k: 'mg', rt: 1, m: h.m, lim: M.DEF[h.m.g].dur + 18 };
            ev(S, 'mg', h.m.g);
          }
          return;
        }
        // O host só encaminha o resultado do líder e da arena em curso.
        if (h.k !== 'mg' || a.t !== 'mg' || !Array.isArray(a.s) || a.s.length !== S.pl.length) return false;
        const max = briga ? 9399 : h.m.g === 'borda' ? 9100 : 250;
        if (!a.s.every(x => Number.isInteger(x) && x >= 0 && x <= max)) return false;
        resultado(S, a.s);
      },
      bot(S) {
        if (S.ph.k === 'br') return { t: 'ok', sd: S.ph.m.sd };
        // Só usado na demonstração e no simulador. Na tela os bots jogam no n-core.
        return { t: 'mg', s: S.pl.map(() => ri(S, 24)) };
      },
      auto: S => S.ph.k === 'br' ? { t: 'ok', sd: S.ph.m.sd } : { t: 'mg', s: S.pl.map(() => 0) },
      score: (S, p) => S.pl[p].pt, think: S => S.ph.rt ? 29000 : 4500,
    });
    E.HOW = { pontos: 'Somou mais pontos nas arenas' };
    return E;
  }
  const neon = registrar(false);
  registrar(true);
  if (N_) module.exports = neon;
})(typeof self !== 'undefined' ? self : this);
