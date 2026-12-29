/* Rolê — núcleo comum dos jogos: sorteio, configuração, transporte do estado e registro.
   Cada jogo chama define({...}) e passa a funcionar na sala, com bots, online e placar. */
(function (root) {
  'use strict';
  const REG = {};
  const clone = o => JSON.parse(JSON.stringify(o));
  function rnd(S) { let t = (S.H.seed = (S.H.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ri = (S, n) => Math.floor(rnd(S) * n), pick = (S, a) => a[ri(S, a.length)];
  const shuffle = (S, a) => { for (let i = a.length - 1; i > 0; i--) { const j = ri(S, i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const ev = (S, ...a) => { S.log.push([++S.en, ...a]); if (S.log.length > 60) S.log.splice(0, S.log.length - 60); };
  const alive = S => S.pl.map((q, i) => i).filter(i => !S.pl[i].out);
  const side = (S, p) => S.tm && p >= 0 ? 100 + S.tm[p] : p;          // jogador ou equipe
  const win = (S, p, how) => { S.win = { p, how }; if (S.tm && p >= 0) S.win.t = S.tm[p]; S.ph = { k: 'over' }; ev(S, 'win', p, how); };
  // próximo a jogar; devolve true quando a rodada virou
  const next = S => { let n = S.turn, w = false; do { n++; if (n >= S.pl.length) { n = 0; w = true; } } while (S.pl[n].out); S.turn = n; if (w) S.round++; return w; };
  // dado equilibrado: cada jogador tem um saco com as faces repetidas
  function die(S, p, eq = 1, f = 6) { if (!eq) return 1 + ri(S, f); let b = S.H.bag[p]; if (!b || b.length < 3) { b = []; for (let k = 0; k < 2; k++) for (let i = 1; i <= f; i++) b.push(i); shuffle(S, b); S.H.bag[p] = b; } return b.pop(); }
  const teams = (S, kind) => { const n = S.pl.length; if (n < 3) return null; if (kind === 'duo' && n % 2 === 0) return S.pl.map((_, i) => i % (n / 2)); return S.pl.map((_, i) => i % 2); };

  // opções que todo jogo tem
  const COMMON = t => [
    { k: 'timer', l: 'Tempo por jogada', o: [5, 8, 12, 15, 20, 30, 60, 0], d: t || 12, f: 's' },
    { k: 'clock', l: 'Duração máxima', o: [0, 3, 5, 8, 10, 15, 20, 30], d: 0, f: 'min', h: 'Quando o relógio zera, a rodada em andamento termina e vence quem estiver na frente.' },
    { k: 'speed', l: 'Velocidade das animações', o: [0.75, 1, 1.5, 2], d: 1, f: 'x' },
  ];
  const BOT = { k: 'bot', l: 'Nível dos bots', o: [1, 2, 3], d: 2, f: 'bot' };
  function define(g) {
    const F = g.schema.flatMap(x => x[1]).concat(BOT), DEF = { map: 'friburgo', mode: g.modes[0].k }; F.forEach(x => { DEF[x.k] = x.d; });
    const E = {
      ...g, DEF, SCHEMA: g.schema.concat([['Bots', [BOT]]]), PRESETS: g.presets || {}, REGRAS: g.schema.map(x => x[0]),
      sanitize(c) { const r = clone(DEF); c = c && typeof c === 'object' ? c : {}; if (['friburgo', 'rio', 'mundo'].includes(c.map)) r.map = c.map; if (g.modes.some(m => m.k === c.mode)) r.mode = c.mode; F.forEach(x => { if (!(x.k in c)) return; if (x.b) r[x.k] = c[x.k] ? 1 : 0; else if (x.o.includes(c[x.k])) r[x.k] = c[x.k]; }); return r; },
      create(cfg, seats, seed) { const S = { cfg: E.sanitize(cfg), pl: seats.map(() => ({ out: 0 })), turn: 0, round: 1, ph: { k: '' }, win: null, tm: null, log: [], en: 0, H: { seed: (seed >>> 0) || 1, bag: {} } }; E._c(S); return S; }, _c: g.create,
      act(S, p, a) { return !!a && typeof a === 'object' && !S.win && E.actors(S).includes(p) && g.act(S, p, a) !== false; },
      actors(S) { if (S.ph.k === 'over') return []; if (g.actors) return g.actors(S); if (S.ph.sim) return alive(S).filter(p => !(p in S.ph.got)); return [S.turn]; },
      bot: (S, p, lv) => g.bot(S, p, lv || 2), auto: (S, p) => g.auto ? g.auto(S, p) : g.bot(S, p, 1),
      pack(S) { const { cfg, log, en, H, hands, stock, ...r } = S; const o = clone(r); o.n = en; o.l = log.map(x => x.slice(1)); return o; },
      unpack(o, cfg) { const { n, l, tl, ck, em, x, y, ...r } = clone(o); const S = { cfg, ...r, en: n, log: l.map((e, j) => [n - l.length + 1 + j, ...e]) }; return S; },
      revive(o, cfg, seed) { const S = E.unpack(o, cfg); S.H = { seed: (seed >>> 0) || 1, bag: {} }; return S; },
      dur: (e, sp) => (typeof g.dur[e[0]] === 'function' ? g.dur[e[0]](e) : g.dur[e[0]] || 0) / (sp || 1),
      lastRound(S) { if (!S.last && !S.win) { S.last = 1; ev(S, 'last'); } },
      ranking(S) { const r = S.pl.map((_, i) => i).sort((a, b) => g.score(S, b) - g.score(S, a)); if (!S.win || S.win.p < 0) return r; const w = r.filter(p => side(S, p) === side(S, S.win.p)); return w.sort((a, b) => (b === S.win.p) - (a === S.win.p)).concat(r.filter(p => !w.includes(p))); },
    };
    return REG[g.id] = E;
  }
  const C = { REG, define, clone, rnd, ri, pick, shuffle, ev, alive, side, win, next, die, teams, COMMON };
  if (typeof module !== 'undefined' && module.exports) module.exports = C; else root.RMCore = C;
})(typeof self !== 'undefined' ? self : this);
