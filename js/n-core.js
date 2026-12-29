/* Arena Neon. Os três campos também aparecem no sorteio do Rolê Party.
   O líder calcula projéteis, acertos e pontos. O aparelho de cada pessoa
   controla seu boneco, como nas demais arenas. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports;
  const M = N_ ? require('./p-core.js') : root.RMMini;
  const { def, send, die, near, chance, go, box } = M.H, { cl } = M;
  const raio = t => cl(5.4 - Math.max(0, t - 4) * 0.17, 1.35, 5.4);
  const zona = (w, t) => {
    const a = w.D.a + Math.max(0, t) * 0.46 * w.hd;
    return [3.2 * Math.sin(a), 2.8 * Math.sin(2 * a)];
  };
  const mira = (w, p) => {
    const [q, dist] = near(w, p, q => q.y > -0.3 && M.foe(w,p.i,q.i));
    if (!q) return p.a;
    const t = Math.min(0.21, dist * 0.055);
    return Math.atan2(q.x + q.vx * t - p.x, q.z + q.vz * t - p.z);
  };
  function pontos(w, p) {
    if (w.id !== 'borda') return Math.round(w.K.placar[p.i]);
    return p.al ? 9000 + w.K.placar[p.i] : Math.round(p.out * 100);
  }
  const comum = {
    kind: 'pts', duel: 1, repeatAction: 1, dur: 25, sp: 4.9, sr: 3.6, wall: box(4.93), b: ['Pular', 'Atirar'],
    mira, raio, zona,
    init(w) {
      w.D = { a: w.r() * 6.28, recarga: w.P.map(() => -1), escudo: w.P.map(() => -1) };
      w.K = { tiros: [], placar: w.P.map(() => 0) };
    },
    act(w, p) {
      if (p.y < -0.2) return;
      p.cd = 0.66;
      send(w, 'tiro', p.i);
    },
    filtra: (e, dono, lider) => e[1] === 'h' ? lider : e[1] === 'tiro' && Number.isInteger(e[2]) && dono(e[2]),
    on(w, e) {
      if (e[0] !== 'tiro' || !w.L.includes(e[1]) || w.end) return;
      const p = w.P[e[1]];
      if (!p.al || w.t < w.D.recarga[p.i]) return;
      w.D.recarga[p.i] = w.t + 0.45;
      w.fx.push(['shot', p.x, 0.45, p.z, p.i]);
      if (!w.lead || w.t < 0 || w.K.tiros.length >= 24) return;
      const a = mira(w, p), v = 10 * w.hd;
      w.K.tiros.push({ i: p.i, x: p.x, z: p.z, vx: Math.sin(a) * v, vz: Math.cos(a) * v, fim: w.t + 1.75, quicou: 0 });
    },
    // O relógio e o placar seguem o líder. A posição entre os pacotes é prevista
    // pela velocidade. Um novo líder também recebe quanto resta de cada tiro.
    kp(w) {
      const cm = x => Math.round(x * 100);
      const pacote = [w.K.placar.map(cm), w.K.tiros.map(b => [b.i, cm(b.x), cm(b.z), cm(b.vx), cm(b.vz), cm(b.fim), b.quicou])];
      // A fração de segundo perdida no envio pode mudar um empate na Órbita.
      // No fim, mande também os valores exatos usados para decidir o vencedor.
      if (w.end) {
        if (!w.K.final) w.K.final = w.P.map(p => pontos(w, p));
        pacote.push(w.K.final);
      }
      return pacote;
    },
    ks(w, k) {
      if (w.K.final || !Array.isArray(k[0]) || k[0].length !== w.n || !k[0].every(Number.isFinite) || !Array.isArray(k[1])) return;
      if (Array.isArray(k[2]) && k[2].length === w.n && k[2].every(Number.isInteger)) w.K.final = k[2].slice();
      w.K.placar = k[0].map(x => cl(x / 100, 0, 1000));
      w.K.tiros = [];
      for (const t of k[1].slice(0, 24)) {
        if (!Array.isArray(t) || t.length !== 7 || !t.every(Number.isFinite) || !w.L.includes(t[0])) continue;
        w.K.tiros.push({ i: t[0], x: t[1] / 100, z: t[2] / 100, vx: t[3] / 100, vz: t[4] / 100, fim: t[5] / 100, quicou: t[6] });
      }
    },
    tick(w, dt) {
      if (w.t < 0) return;
      const { tiros, placar } = w.K, queda = w.id === 'borda';
      if (w.lead && w.id === 'orbita') {
        const [x, z] = zona(w, w.t);
        for (const i of w.L) {
          const p = w.P[i];
          if (p.gr && Math.hypot(x - p.x, z - p.z) < 1.55) placar[i] += dt * 5;
        }
      }
      for (let k = tiros.length - 1; k >= 0; k--) {
        const b = tiros[k];
        b.x += b.vx * dt;
        b.z += b.vz * dt;
        if (w.t > b.fim) { tiros.splice(k, 1); continue; }
        if (Math.max(Math.abs(b.x), Math.abs(b.z)) > 5.15) {
          if (w.id !== 'rebote' || b.quicou) { tiros.splice(k, 1); continue; }
          b.quicou = 1;
          if (Math.abs(b.x) > 5.15) b.vx *= -1;
          if (Math.abs(b.z) > 5.15) b.vz *= -1;
        }
        if (!w.lead) continue;
        for (const i of w.L) {
          const p = w.P[i];
          if (!M.foe(w,b.i,i) || !p.al || p.inv > 0 || w.t < w.D.escudo[i] || p.y > 0.64 || p.y < -0.3) continue;
          if (Math.hypot(b.x - p.x, b.z - p.z) > 0.54) continue;
          w.D.escudo[i] = w.t + 0.52;
          placar[b.i] += b.quicou ? 2 : 1;
          const f = (queda ? 0.8 : 0.67) / w.hd;
          send(w, 'h', i, Math.round(b.vx * f), 3.7, Math.round(b.vz * f), 0.24, b.i);
          tiros.splice(k, 1);
          break;
        }
      }
    },
    score: (w, p) => w.K.final ? w.K.final[p.i] : pontos(w, p),
    live: (w, p) => String(w.def.score(w, p)),
    bot(w, p, dt) {
      const [q, d] = near(w, p, q => M.foe(w,p.i,q.i)), m = p.m;
      if (!q) return go(p, 0, 0);
      if (!m.ate || w.t > m.ate) {
        m.ate = w.t + 0.4 + 0.6 * w.rr();
        m.lado = w.rr() < 0.5 ? 1 : -1;
        m.erro = (w.rr() - 0.5) * (1 - p.k) * 7;
      }
      let mov;
      if (w.id === 'orbita') {
        const [x, z] = zona(w, w.t + 0.22);
        mov = go(p, x + m.erro, z - m.erro, 0.55);
      } else {
        const a = Math.atan2(q.x - p.x, q.z - p.z) + m.lado * (d > 4 ? 0.9 : 1.8);
        const r = w.id === 'borda' ? raio(w.t + 0.6) - 1.7 : 3.9;
        mov = Math.hypot(p.x, p.z) > r ? go(p, 0, 0, 0.35) : { x: Math.sin(a), z: Math.cos(a) };
      }
      if (p.cd <= 0 && chance(w, p, dt, 1.5 + p.k ** 3 * 10)) mov.a = 1;
      if (p.gr && w.id !== 'orbita' && chance(w, p, dt, p.k ** 3 * 18)) {
        mov.j = w.K.tiros.some(b => b.i !== p.i && Math.hypot(b.x + b.vx * 0.22 - p.x, b.z + b.vz * 0.22 - p.z) < 1.1);
      }
      return mov;
    },
  };
  def('rebote', {
    ...comum, n: 'Ricochete', ic: 'arrows-left-right',
    d: 'Segure Atirar para mirar no rival mais perto. Cada acerto vale 1 ponto ou 2 após bater na parede. Pule para escapar!',
  });
  def('orbita', {
    ...comum, n: 'Órbita', ic: 'planet',
    d: 'Fique com os pés no círculo dourado para ganhar 5 pontos por segundo. Atire para expulsar o rival mais perto. Cada acerto vale 1.',
  });
  def('borda', {
    ...comum, n: 'Sem chão', ic: 'wind', kind: 'surv', wall: null, dur: 29,
    d: 'A ilha encolhe! Atire para empurrar o rival mais perto. Pule para desviar. Sobreviva até o fim. Acertos desempatam entre quem ficou de pé.',
    ground: (w, x, z) => Math.hypot(x, z) <= raio(w.t) ? 0 : null,
    each(w, p) { if (p.y < -1) die(w, p); },
    live: (w, p) => p.al ? String(w.K.placar[p.i]) : 'fora',
  });
  if (N_) module.exports = M;
})(typeof self !== 'undefined' ? self : this);
