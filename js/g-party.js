/* Rolê — Caça-Estrelas: festa de minijogos num tabuleiro em volta da praça.
   Todos escolhem o dado e andam juntos; a cada rodada, um minijogo. No modo Gincana, só os minijogos. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, M = N_ ? require('./maps.js') : root.RMMaps, { define, ri, rnd, pick, shuffle, ev, alive, win, teams, COMMON } = C;
  const GAMES = ['quiz', 'reflexo', 'memoria', 'mira', 'conta', 'toque', 'ordem', 'cores', 'crono', 'intruso'];
  const LEN = 28, DICE = { t: [1, 1, 2, 2, 3, 3], n: [1, 2, 3, 4, 5, 6], f: [0, 0, 5, 7, 8, 8] };
  // casas: m moedas, p perde, s surpresa, r roubo, t turbo (anda mais 3), b bônus grande
  const LAY = 'mmsmpmrmmtmsmpmmbmsmrmpmmtsm';
  const FX = ['ganha', 'perto', 'imposto', 'vaquinha', 'troca', 'dobro', 'volta'];
  const live = S => S.pl.map((_, i) => i), rankOf = S => live(S).sort((a, b) => S.pl[b].st - S.pl[a].st || S.pl[b].co - S.pl[a].co);
  const give = (S, p, v) => { const q = S.pl[p], d = Math.max(-q.co, v); q.co += d; return d; };
  function choose(S) { S.ph = { k: 'es', sim: 1, got: {} }; }
  function start(S) { if (S.cfg.mode === 'gincana') return game(S); ev(S, 'rodada', S.round); if (S.round === S.R - 1 && S.R > 3) { S.fin = 1; ev(S, 'final'); } choose(S); }
  function newStar(S) { let i; do i = ri(S, LEN); while (i === S.star || S.pl.some(q => { const d = (i - q.pos + LEN) % LEN; return d < 4; }) && rnd(S) < 0.95); S.star = i; ev(S, 'estrela', i); }
  function resolve(S) {
    const mv = [], hit = []; live(S).forEach(p => { const f = S.ph.got[p], d = pick(S, DICE[f] || DICE.n), a = S.pl[p].pos, b = (a + d) % LEN; let s = 0; for (let k = 1; k <= d; k++) if ((a + k) % LEN === S.star) s = 1; mv.push([p, d, a, b, f]); S.pl[p].pos = b; S.pl[p].an += d; if (s && S.pl[p].co >= S.cfg.cost) hit.push(p); else if (s) hit.push(-1 - p); });
    ev(S, 'anda', mv); hit.forEach(h => { const p = h < 0 ? -1 - h : h; if (h < 0) return ev(S, 'semgrana', p); S.pl[p].co -= S.cfg.cost; S.pl[p].st++; ev(S, 'compra', p, S.cfg.cost); });
    const land = [], k2 = S.fin ? 2 : 1; mv.filter(m => m[1] > 0 || S.round === 1).forEach(([p]) => { const t = LAY[S.pl[p].pos]; if (t === 'm') land.push([p, 'm', give(S, p, 3 * k2)]); if (t === 'p') land.push([p, 'p', give(S, p, -3 * k2)]); if (t === 'b') land.push([p, 'b', give(S, p, 8 * k2)]); }); if (land.length) ev(S, 'cai', land);
    mv.filter(m => m[1] > 0).forEach(([p]) => { const t = LAY[S.pl[p].pos]; if (t === 's') surprise(S, p); if (t === 'r') { const v = rankOf(S).filter(q => q !== p && !(S.tm && S.tm[q] === S.tm[p]))[0]; if (v == null) return; const x = Math.min(5 * k2, S.pl[v].co); S.pl[v].co -= x; S.pl[p].co += x; ev(S, 'rouba', p, v, x); } if (t === 't') { const a = S.pl[p].pos, b = (a + 3) % LEN, s = [1, 2, 3].some(k => (a + k) % LEN === S.star); S.pl[p].pos = b; S.pl[p].an += 3; ev(S, 'turbo', p, a, b); if (s && S.pl[p].co >= S.cfg.cost) { S.pl[p].co -= S.cfg.cost; S.pl[p].st++; hit.push(p); ev(S, 'compra', p, S.cfg.cost); } } });
    if (hit.some(h => h >= 0)) newStar(S); game(S);
  }
  function surprise(S, p) {
    const o = live(S).filter(q => q !== p), last = rankOf(S).slice(-1)[0] === p; let k = pick(S, last ? ['ganha', 'perto', 'dobro', 'troca', 'vaquinha'] : FX); if (k === 'dobro' && S.pl[p].co < 3) k = 'ganha'; const L = rankOf(S)[0]; if (k === 'troca' && L === p) k = 'ganha'; let v = 0, q = -1;
    if (k === 'ganha') v = give(S, p, 7); if (k === 'imposto') v = give(S, p, -Math.floor(S.pl[p].co / 3)); if (k === 'dobro') v = give(S, p, Math.min(10, S.pl[p].co));
    if (k === 'vaquinha') o.forEach(x => { const d = -give(S, x, -2); v += d; }), S.pl[p].co += v;
    if (k === 'perto') { S.pl[p].pos = (S.star - 2 + LEN) % LEN; v = S.pl[p].pos; } if (k === 'volta') { S.pl[p].pos = (S.pl[p].pos - 4 + LEN) % LEN; v = S.pl[p].pos; } if (k === 'troca') { q = L; const a = S.pl[p].pos; S.pl[p].pos = S.pl[q].pos; S.pl[q].pos = a; v = S.pl[p].pos; } ev(S, 'fx', p, k, v, q);
  }
  function game(S) { let l = S.cfg.chs.filter(g => g !== S.lg); if (!l.length) l = S.cfg.chs; if (!S.H.gs || !S.H.gs.length) S.H.gs = shuffle(S, l.slice()); let g = S.H.gs.pop(); S.lg = g; let q = -1; if (g === 'quiz') { const n = M.MAPS[S.cfg.map].quiz.length; if (!S.H.qz || !S.H.qz.length) S.H.qz = shuffle(S, Array.from({ length: n }, (_, i) => i)); q = S.H.qz.pop(); } S.ph = { k: 'ch', g, q, sd: 1 + ri(S, 99999), by: -1, sim: 1, got: {} }; ev(S, 'ch', g); }
  function endGame(S) {
    const g = S.ph.got, r = live(S).sort((a, b) => (g[b] || 0) - (g[a] || 0)), n = r.length, gin = S.cfg.mode === 'gincana', P = gin ? [10, 7, 5, 4, 3, 2, 1, 1] : [10, 6, 4, 3, 2, 2, 1, 1], out = []; r.forEach((p, i) => { const s = Math.round(g[p] || 0), tie = i && Math.round(g[r[i - 1]] || 0) === s ? out[i - 1][2] : null; let v = tie != null ? tie : s > 0 ? P[Math.round(i * (n < 4 ? 1.5 : 1))] || 1 : 0; S.pl[p].co += v; if (i === 0 && s > 0) S.pl[p].mg++; out.push([p, s, v]); }); ev(S, 'chr', out); nextRound(S);
  }
  function nextRound(S) {
    if (S.round < S.R && !S.last) { S.round++; return start(S); } const gin = S.cfg.mode === 'gincana';
    if (!gin && S.cfg.bonus) { [['mg', 'craque'], ['an', 'andarilho']].forEach(([k, n]) => { const m = Math.max(...S.pl.map(q => q[k])), w = live(S).filter(p => S.pl[p][k] === m); if (m > 0 && w.length <= 2) w.forEach(p => { S.pl[p].st++; ev(S, 'bonus', p, n); }); }); }
    const v = p => S.pl[p].st * 1000 + S.pl[p].co, T = p => S.tm ? live(S).filter(q => S.tm[q] === S.tm[p]).reduce((a, q) => a + v(q), 0) / S.tm.filter(t => t === S.tm[p]).length : v(p), r = live(S).sort((a, b) => T(b) - T(a) || v(b) - v(a)); win(S, r[0], gin ? 'pontos' : 'estrelas');
  }
  const FEST = define({
    id: 'festa', n: 'Caça-Estrelas', ic: 'star', min: 2, max: 8, tag: 'Todos jogam juntos, minijogo toda rodada', col: '#7d3fe0',
    modes: [{ k: 'normal', n: 'Caça-Estrelas', d: 'Escolha o dado, junte moedas e compre estrelas.', ic: 'star' }, { k: 'times', n: 'Equipes', d: 'Dois times somam estrelas e moedas.', ic: 'users-three' }, { k: 'gincana', n: 'Gincana', d: 'Só os minijogos, um atrás do outro.', ic: 'lightning' }],
    schema: [['Partida', [{ k: 'rod', l: 'Rodadas', o: [4, 6, 8, 10, 15], d: 8, f: 'n' }, { k: 'cost', l: 'Preço da estrela', o: [8, 10, 15, 20], d: 10, f: 'moe' }, { k: 'ini', l: 'Moedas no começo', o: [0, 5, 10, 20], d: 5, f: 'n' }, { k: 'bonus', l: 'Estrelas bônus no final', b: 1, d: 1, h: 'Uma para quem venceu mais minijogos e outra para quem andou mais casas.' }, ...COMMON(10)]]],
    presets: { padrao: { n: 'Padrão', d: '8 rodadas, estrela a 10 moedas.', c: {} }, curta: { n: 'Rapidinha', d: '4 rodadas.', c: { rod: 4 } }, longa: { n: 'Festona', d: '15 rodadas, estrela a 15.', c: { rod: 15, cost: 15 } } },
    dur: { rodada: 500, final: 1300, estrela: 900, anda: e => 1000 + 105 * Math.max(...e[1].map(m => m[1])), compra: 950, semgrana: 600, cai: 700, rouba: 800, turbo: 600, fx: 1500, ch: 250, chr: 2100, bonus: 1300, win: 1300, last: 1300 },
    create(S) { S.tm = S.cfg.mode === 'times' ? teams(S, 'metade') : null; S.R = S.cfg.rod; S.fin = 0; S.star = -1; S.cfg.chs = S.cfg.chs || GAMES; S.pl.forEach(q => Object.assign(q, { co: S.cfg.mode === 'gincana' ? 0 : S.cfg.ini, st: 0, pos: 0, mg: 0, an: 0 })); if (S.cfg.mode !== 'gincana') newStar(S); start(S); },
    act(S, p, a) {
      const h = S.ph; if (h.k === 'es' && a.t === 'es' && typeof a.d === 'string' && Object.prototype.hasOwnProperty.call(DICE, a.d)) { h.got[p] = a.d; if (live(S).every(q => q in h.got)) resolve(S); return; }
      if (h.k === 'ch' && a.t === 'ch') { h.got[p] = Math.max(0, Math.min(1000, +a.s || 0)); if (live(S).every(q => q in h.got)) endGame(S); return; } return false;
    },
    bot(S, p, lv) {
      if (S.ph.k === 'ch') { const m = [0, 380, 560, 720][lv]; return { t: 'ch', s: Math.max(0, Math.min(1000, m + (rnd(S) - 0.5) * 520)) }; } if (lv === 1 && rnd(S) < 0.5) return { t: 'es', d: pick(S, ['t', 'n', 'f']) };
      let b = 'n', bv = -1e9; for (const k in DICE) { let v = 0; DICE[k].forEach(d => { const i = (S.pl[p].pos + d) % LEN, g = (S.star - S.pl[p].pos + LEN) % LEN; if (g > 0 && g <= d && S.pl[p].co >= S.cfg.cost) v += 22; else if (d > 0) v += { m: 3, p: -3, s: 3, r: 5, t: 3.5, b: 8 }[LAY[i]]; if (S.pl[p].co + 4 >= S.cfg.cost) v += (g - d < 0 ? 0 : (12 - (g - d))) * 0.25; }); v = v / 6 + rnd(S) * 0.8; if (v > bv) { bv = v; b = k; } } return { t: 'es', d: b };
    },
    auto: (S, p) => S.ph.k === 'ch' ? { t: 'ch', s: 0 } : { t: 'es', d: 'n' }, score: (S, p) => S.pl[p].st * 1000 + S.pl[p].co,
  });
  // os minijogos ligados entram na configuração como lista
  const san = FEST.sanitize; FEST.sanitize = c => { const r = san(c); r.chs = Array.isArray(c && c.chs) ? GAMES.filter(g => c.chs.includes(g)) : GAMES.slice(); if (!r.chs.length) r.chs = ['quiz']; return r; }; FEST.DEF.chs = GAMES.slice();
  FEST.create = (cfg, seats, seed) => { const S = { cfg: FEST.sanitize(cfg), pl: seats.map(() => ({ out: 0 })), turn: 0, round: 1, ph: { k: '' }, win: null, tm: null, log: [], en: 0, H: { seed: (seed >>> 0) || 1, bag: {} } }; FEST._c(S); return S; };
  Object.assign(FEST, { LEN, LAY, DICE, GAMES, FXN: { ganha: ['Achou uma carteira', 'Ganha 7 moedas.'], perto: ['Carona', 'Vai para 2 casas antes da estrela.'], imposto: ['Boleto surpresa', 'Perde um terço das moedas.'], vaquinha: ['Vaquinha', 'Recebe 2 moedas de cada um.'], troca: ['Troca-troca', 'Troca de lugar com o líder.'], dobro: ['Bolso sem fundo', 'Dobra as moedas (até +10).'], volta: ['Esqueceu a chave', 'Volta 4 casas.'] }, DN: { t: ['Tartaruga', '1 a 3'], n: ['Normal', '1 a 6'], f: ['Foguete', '0, 5, 7 ou 8'] }, HOW: { estrelas: 'Mais estrelas no fim da festa', pontos: 'Mais pontos na gincana' }, BON: { craque: 'Craque dos minijogos', andarilho: 'Quem mais andou' } });
  if (N_) module.exports = { FEST };
})(typeof self !== 'undefined' ? self : this);
