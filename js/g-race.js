/* Rolê — jogos de corrida: Ludo e Sobe e Desce. */
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.RMCore, { define, ri, pick, shuffle, ev, alive, side, win, next, die, teams, COMMON } = C;

  // ====================== LUDO ======================
  // pista de 52 casas em grade 15x15; cada cor entra em 0, 13, 26 ou 39. Progresso: -1 base, 0-50 pista, 51-55 reta final, 56 chegada.
  const TRACK = (() => { const a = [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0]], r = []; for (let q = 0; q < 4; q++) for (const [x, y] of a) { let u = x - 7, v = y - 7; for (let k = 0; k < q; k++) [u, v] = [-v, u]; r.push([u + 7, v + 7]); } return r; })();
  const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];
  const cell = (S, p, g) => (S.co[p] * 13 + g) % 52;
  function where(S, p, k) { // posição na grade
    const g = S.tk[p][k], c = S.co[p]; const turn = (x, y) => { let u = x - 7, v = y - 7; for (let q = 0; q < c; q++) [u, v] = [-v, u]; return [u + 7, v + 7]; };
    if (g < 0) return turn(1.75 + (k % 2) * 1.5, 1.75 + (k >> 1) * 1.5); if (g > 50) return g === 56 ? turn(6.25 + (k % 2) * 0.1, 6.62 + k * 0.25) : turn(g - 50, 7); return TRACK[cell(S, p, g)];
  }
  const exits = (S, d) => d === 6 || (S.cfg.exit === 2 && d === 1) || S.cfg.exit === 0;
  const canMove = (S, p, k, d) => { const g = S.tk[p][k]; return g < 0 ? exits(S, d) : g < 56 && (g + d <= 56 || !S.cfg.exact); };
  const moves = (S, p, d) => S.tk[p].map((_, k) => k).filter(k => canMove(S, p, k, d));
  const STAR = [8, 13, 21, 26, 34, 39, 47];
  const raw = (S, p, k, d) => S.tk[p][k] < 0 ? 0 : Math.min(56, S.tk[p][k] + d), hop = (S, g) => { const i = STAR.indexOf(g); return S.cfg.jump && i >= 0 && i < 6 ? STAR[i + 1] : g; };
  const dest = (S, p, k, d) => hop(S, raw(S, p, k, d));
  const home = (S, p) => S.tk[p].filter(g => g === 56).length, prog = (S, p) => S.tk[p].reduce((a, g) => a + g + 1, 0);
  const victims = (S, p, g) => { if (g > 50 || g < 0) return []; const c = cell(S, p, g); if (S.cfg.safe && SAFE.includes(c)) return []; const r = []; alive(S).forEach(q => { if (side(S, q) !== side(S, p)) S.tk[q].forEach((h, k) => { if (h >= 0 && h <= 50 && cell(S, q, h) === c) r.push([q, k]); }); }); return r; };
  function ludoTurn(S) { S.six = 0; ev(S, 'turn', S.turn); S.ph = { k: 'roll' }; }
  function ludoNext(S) { if (next(S) && S.last) { const r = alive(S).sort((a, b) => LUDO.score(S, b) - LUDO.score(S, a)); return win(S, r[0], 'tempo'); } ludoTurn(S); }
  function ludoMove(S, p, k, d) {
    const from = S.tk[p][k], mid = raw(S, p, k, d), to = hop(S, mid); S.tk[p][k] = to; ev(S, 'mv', p, k, from, mid); if (to !== mid) ev(S, 'hop', p, k, mid, to); let again = d === 6;
    const v = victims(S, p, to); v.forEach(([q, j]) => { S.tk[q][j] = -1; ev(S, 'cap', p, q, j); }); if (v.length) { S.caps[p] += v.length; if (S.cfg.bonus) again = true; }
    if (to === 56 && from < 56) { ev(S, 'home', p, k); if (S.cfg.bonus) again = true; }
    if (S.cfg.mode === 'caca' && S.tm == null && S.caps[p] >= S.cfg.alvo) return win(S, p, 'caca');
    const done = q => home(S, q) >= S.cfg.need; if (S.tm ? S.pl.every((_, q) => S.tm[q] !== S.tm[p] || done(q)) : done(p)) return win(S, p, 'chegou');
    if (S.tm && done(p)) again = false; if (again) { ev(S, 'again', p); S.ph = { k: 'roll' }; return; } ludoNext(S);
  }
  const LUDO = define({
    id: 'ludo', n: 'Ludo', ic: 'dice-five', min: 2, max: 4, tag: 'Corra, capture e chegue em casa', col: '#e5383b',
    modes: [{ k: 'normal', n: 'Cada um por si', d: 'Vence quem levar as peças para casa primeiro.', ic: 'user' }, { k: 'dupla', n: 'Duplas', d: 'Com 4 pessoas: quem senta de frente joga junto.', ic: 'users-three' }, { k: 'caca', n: 'Caçada', d: 'Vence quem capturar primeiro. Chegar em casa também vale.', ic: 'target' }],
    schema: [['Ritmo', [{ k: 'tk', l: 'Peças por jogador', o: [2, 3, 4], d: 3, f: 'n' }, { k: 'need', l: 'Peças em casa para vencer', o: [1, 2, 3, 4], d: 2, f: 'n' }, { k: 'out', l: 'Peças já na pista', o: [0, 1, 2], d: 1, f: 'n' }, ...COMMON(12)]],
      ['Regras', [{ k: 'exit', l: 'Sai da base com', o: [6, 2, 0], d: 2, f: 'exit' }, { k: 'bonus', l: 'Capturar ou chegar joga de novo', b: 1, d: 1 }, { k: 'jump', l: 'Estrela salta para a próxima estrela', b: 1, d: 1 }, { k: 'safe', l: 'Casas com estrela são seguras', b: 1, d: 1 }, { k: 'exact', l: 'Precisa do número exato para chegar', b: 1, d: 0 }, { k: 'eq', l: 'Dado equilibrado', b: 1, d: 1, h: 'Cada um sorteia de um saco próprio: ninguém fica dez rodadas sem tirar 6.' }, { k: 'alvo', l: 'Capturas para vencer na Caçada', o: [3, 5, 7, 10], d: 5, f: 'n' }]]],
    presets: { rapido: { n: 'Rápido', d: '3 peças, leve 2 para casa. Estrela é atalho.', c: {} }, raiz: { n: 'Raiz', d: '4 peças, só sai com 6, chegada exata.', c: { tk: 4, need: 4, out: 0, exit: 6, exact: 1, jump: 0 } }, tiro: { n: 'Tiro curto', d: '2 peças; a primeira que chegar vence.', c: { tk: 2, need: 1, out: 1 } } },
    dur: { turn: 200, dice: 640, mv: e => e[3] < 0 ? 340 : 85 * (e[4] - e[3]) + 60, hop: 420, cap: 520, home: 420, again: 240, none: 420, win: 1300, last: 1300 },
    create(S) { const n = S.pl.length; S.co = n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n); if (S.cfg.mode === 'dupla' && n === 4) S.tm = [0, 1, 0, 1]; S.cfg.need = Math.min(S.cfg.need, S.cfg.tk); S.caps = S.pl.map(() => 0); S.tk = S.pl.map(() => Array.from({ length: S.cfg.tk }, (_, k) => k < S.cfg.out ? 0 : -1)); ludoTurn(S); },
    act(S, p, a) {
      if (S.ph.k === 'roll' && a.t === 'roll') {
        const d = die(S, p, S.cfg.eq); ev(S, 'dice', p, d); if (d === 6 && ++S.six === 3) { ev(S, 'none', p, 3); return ludoNext(S); }
        const m = moves(S, p, d); if (!m.length) { ev(S, 'none', p, 0); return d === 6 ? (S.ph = { k: 'roll' }) : ludoNext(S); }
        const u = m.filter((k, i) => m.findIndex(j => S.tk[p][j] === S.tk[p][k]) === i); if (u.length === 1) return ludoMove(S, p, u[0], d); S.ph = { k: 'mv', d, m: u }; return;
      }
      if (S.ph.k === 'mv' && a.t === 'mv' && S.ph.m.includes(a.i)) return ludoMove(S, p, a.i, S.ph.d); return false;
    },
    bot(S, p, lv) {
      if (S.ph.k === 'roll') return { t: 'roll' }; const d = S.ph.d; if (lv === 1 && ri(S, 3) === 0) return { t: 'mv', i: pick(S, S.ph.m) };
      const danger = g => { if (g < 0 || g > 50) return 0; const c = cell(S, p, g); if (S.cfg.safe && SAFE.includes(c)) return 0; let r = 0; alive(S).forEach(q => { if (side(S, q) !== side(S, p)) S.tk[q].forEach(h => { if (h >= 0 && h <= 50) { const f = (c - cell(S, q, h) + 52) % 52; if (f > 0 && f < 7 && h + f <= 50) r++; } }); }); return r; };
      let b = 0, bv = -1e9; for (const k of S.ph.m) { const f = S.tk[p][k], t = dest(S, p, k, d); let v = rndS(S) * 2; victims(S, p, t).forEach(([q, j]) => { v += 45 + S.tk[q][j]; }); if (t === 56) v += 60; if (f < 0) v += 34; if (t > 50 && f <= 50) v += 22; if (lv > 1) v += danger(f) * (8 + f * 0.4) - danger(t) * (8 + t * 0.4); v += t * 0.12; if (v > bv) { bv = v; b = k; } } return { t: 'mv', i: b };
    },
    auto: (S, p) => S.ph.k === 'roll' ? { t: 'roll' } : { t: 'mv', i: S.ph.m[0] },
    score: (S, p) => S.cfg.mode === 'caca' && !S.tm ? S.caps[p] * 1000 + prog(S, p) : home(S, p) * 1000 + prog(S, p) + (S.tm ? S.pl.reduce((a, _, q) => a + (S.tm[q] === S.tm[p] ? home(S, q) * 1e5 + prog(S, q) * 100 : 0), 0) : 0),
  });
  const rndS = S => C.rnd(S); Object.assign(LUDO, { TRACK, SAFE, where, cell, moves, dest, home, prog, HOW: { chegou: 'Levou as peças para casa', caca: 'Bateu a meta de capturas', tempo: 'Estava na frente quando o tempo acabou' } });

  // ====================== SOBE E DESCE ======================
  const FX = ['avanca', 'volta', 'troca', 'escudo', 'puxa', 'dado', 'raio'];
  function sobeGen(S) { // sorteia teleféricos (sobem) e tobogãs (descem), sem dividir casa
    const W = S.cfg.size === 64 ? 8 : 10, N = W * W, used = new Set([0, N - 1]), L = [], row = i => Math.floor(i / W), colV = i => row(i) % 2 ? W - 1 - i % W : i % W; S.W = W;
    const put = (n, up) => { for (let t = 0; t < 900 && n > 0; t++) { const a = 1 + ri(S, N - 2), h = 1 + ri(S, up ? 4 : 4), b = (row(a) + h) * W + ri(S, W); if (b >= N - 1 || used.has(a) || used.has(b) || row(b) === row(a) || Math.abs(colV(a) - colV(b)) > 2.5) continue; const near = L.some(q => Math.abs(q[0] - (up ? a : b)) < 2 || Math.abs(q[1] - (up ? b : a)) < 2); if (near && t < 600) continue; if (!up && row(a) < 1 && t < 600) continue; used.add(a); used.add(b); L.push(up ? [a, b] : [b, a]); n--; } };
    const f = W / 10; put(Math.round(S.cfg.ups * f), 1); put(Math.round(S.cfg.downs * f), 0); S.L = L; S.Q = []; const free = shuffle(S, Array.from({ length: N - 2 }, (_, i) => i + 1).filter(i => !used.has(i))); S.Q = free.slice(0, Math.round(S.cfg.fx * f)).sort((a, b) => a - b);
  }
  const goal = S => S.W * S.W - 1, link = (S, i) => S.L.find(q => q[0] === i);
  const land = (S, i, d) => { const g = goal(S); let n = i + d; if (n > g) n = S.cfg.exact ? g - (n - g) : g; return n; };
  function sobeTurn(S) { ev(S, 'turn', S.turn); S.ph = { k: 'roll' }; }
  function sobeNext(S) { if (next(S) && S.last) { const r = alive(S).sort((a, b) => SOBE.score(S, b) - SOBE.score(S, a)); return win(S, r[0], 'tempo'); } sobeTurn(S); }
  const lead = (S, p) => alive(S).filter(q => side(S, q) !== side(S, p)).sort((a, b) => dist(S, b) - dist(S, a));
  const dist = (S, p) => S.cfg.mode === 'volta' && S.pl[p].bk ? 2 * goal(S) - S.pos[p] : S.pos[p];
  function step(S, p, n, depth = 0) { // anda n casas e resolve onde parou; devolve true se acabou
    const g = goal(S), from = S.pos[p], bk = S.pl[p].bk; let to = bk ? Math.max(0, from - n) : n < 0 ? Math.max(0, from + n) : land(S, from, n); if (bk && n < 0) to = Math.min(g, from - n); S.pos[p] = to; ev(S, 'mv', p, from, to, n > 0 && !bk && from + n > g && S.cfg.exact ? g : -1);
    if (to === g && !bk) { if (S.cfg.mode === 'volta') { S.pl[p].bk = 1; ev(S, 'meia', p); return false; } S.fin++; S.pl[p].fim = S.fin; if (S.tm ? S.pl.every((q, i) => S.tm[i] !== S.tm[p] || q.fim) : true) { win(S, p, 'topo'); return true; } S.pl[p].out = 1; ev(S, 'top', p); return false; }
    if (bk && to === 0) { win(S, p, 'volta'); return true; }
    const l = link(S, to); if (l) { let [a, b] = l, down = b < a; const bad = bk ? !down : down; if (bad && S.pl[p].sh) { S.pl[p].sh = 0; ev(S, 'shield', p); } else { S.pos[p] = b; ev(S, 'link', p, a, b); } }
    if (S.cfg.push) alive(S).forEach(q => { if (q !== p && side(S, q) !== side(S, p) && S.pos[q] === S.pos[p] && S.pos[p] > 0 && S.pos[p] < g) { const f = S.pos[q], t = S.pl[q].bk ? Math.min(g, f + 3) : Math.max(0, f - 3); S.pos[q] = t; ev(S, 'push', p, q, f, t); } });
    if (S.Q.includes(S.pos[p]) && depth < 2) return fx(S, p, depth); return false;
  }
  function fx(S, p, depth) {
    let k = pick(S, FX), o = lead(S, p); if (k === 'escudo' && S.pl[p].sh) k = 'avanca'; if ((k === 'troca' && !(o.length && dist(S, o[0]) > dist(S, p))) || (['puxa', 'raio'].includes(k) && !o.length)) k = 'avanca';
    if (k === 'puxa' && dist(S, o[0]) <= dist(S, p)) k = 'dado'; ev(S, 'fx', p, k, ['troca', 'puxa', 'raio'].includes(k) ? o[0] : -1);
    if (k === 'avanca') return step(S, p, 4, depth + 1); if (k === 'volta') { step(S, p, -3, 9); return !!S.win; } if (k === 'escudo') S.pl[p].sh = 1; if (k === 'dado') S.again = 1;
    if (k === 'troca') { const q = o[0], a = S.pos[p], b = S.pos[q], x = S.pl[p].bk, y = S.pl[q].bk; S.pos[p] = b; S.pos[q] = a; S.pl[p].bk = y; S.pl[q].bk = x; ev(S, 'swap', p, q, a, b); }
    if (k === 'puxa') { const q = o[0], f = S.pos[q], t = S.pl[q].bk === S.pl[p].bk ? Math.round((f + S.pos[p]) / 2) : f; S.pos[q] = t; ev(S, 'push', p, q, f, t); } if (k === 'raio') { const q = o[0], f = S.pos[q], t = S.pl[q].bk ? Math.min(goal(S), f + 6) : Math.max(0, f - 6); S.pos[q] = t; ev(S, 'push', p, q, f, t); } return false;
  }
  const SOBE = define({
    id: 'sobe', n: 'Sobe e Desce', ic: 'cable-car', min: 2, max: 8, tag: 'Teleférico sobe, tobogã desce', col: '#1f9d8f',
    modes: [{ k: 'normal', n: 'Até o topo', d: 'O primeiro a chegar lá em cima vence.', ic: 'mountains' }, { k: 'volta', n: 'Ida e volta', d: 'Chegou no topo? Agora volte. Na descida, tobogã ajuda e teleférico atrapalha.', ic: 'arrows-clockwise' }, { k: 'dupla', n: 'Equipes', d: 'A equipe só vence quando todos chegarem.', ic: 'users-three' }],
    schema: [['Tabuleiro', [{ k: 'size', l: 'Casas', o: [64, 100], d: 64, f: 'n' }, { k: 'ups', l: 'Teleféricos', o: [4, 6, 8, 10, 12], d: 9, f: 'n' }, { k: 'downs', l: 'Tobogãs', o: [2, 4, 6, 8, 10, 12], d: 8, f: 'n' }, { k: 'fx', l: 'Casas-surpresa', o: [0, 6, 10, 14, 20], d: 14, f: 'n', h: 'Escudo, troca de lugar, puxão no líder, raio e mais.' }]],
      ['Regras', [{ k: 'two', l: 'Dois dados, você escolhe um', b: 1, d: 1, h: 'Dobradinha anda a soma. É o que transforma sorte em decisão.' }, { k: 'push', l: 'Cair em cima empurra 3 para trás', b: 1, d: 1 }, { k: 'exact', l: 'Passou do topo, volta o que sobrou', b: 1, d: 0 }, { k: 'eq', l: 'Dado equilibrado', b: 1, d: 1 }, ...COMMON(10)]]],
    presets: { padrao: { n: 'Animado', d: 'Dois dados, empurrão e surpresas.', c: {} }, grande: { n: 'Grande', d: '100 casas, partida mais longa.', c: { size: 100 } }, puro: { n: 'Criança', d: 'Um dado só, sem empurrão nem surpresa.', c: { two: 0, push: 0, fx: 0, ups: 10, downs: 6 } }, caos: { n: 'Caos', d: 'Surpresa por todo lado, 12 tobogãs.', c: { fx: 20, downs: 12, ups: 12 } } },
    dur: { turn: 230, dice: 760, mv: e => 105 * Math.min(12, Math.abs(e[3] - e[2]) + (e[4] >= 0 ? 2 * (e[4] - e[3]) : 0)) + 60, link: 900, push: 480, fx: 1050, swap: 700, shield: 500, meia: 700, top: 700, again: 220, win: 1300, last: 1300 },
    create(S) { S.pos = S.pl.map(() => 0); S.fin = 0; S.again = 0; if (S.cfg.mode === 'dupla') S.tm = teams(S, 'metade'); sobeGen(S); S.pos = S.pl.map((_, i) => S.pl.length > 2 && i > S.pl.length / 2 ? 1 : 0); while (S.pos.some(i => link(S, i) || S.Q.includes(i))) { S.Q = S.Q.filter(i => i > 1); S.L = S.L.filter(l => l[0] > 1); } S.pl.forEach(q => { q.sh = 0; q.bk = 0; }); sobeTurn(S); },
    act(S, p, a) {
      if (S.ph.k === 'roll' && a.t === 'roll') { const x = die(S, p, S.cfg.eq); if (!S.cfg.two) { ev(S, 'dice', p, x); return SOBEgo(S, p, x); } const y = die(S, p, S.cfg.eq); ev(S, 'dice', p, x, y); if (x === y) return SOBEgo(S, p, x + y); S.ph = { k: 'pk', d: [x, y] }; return; }
      if (S.ph.k === 'pk' && a.t === 'pk' && (a.i === 0 || a.i === 1)) return SOBEgo(S, p, S.ph.d[a.i]); return false;
    },
    bot(S, p, lv) { if (S.ph.k === 'roll') return { t: 'roll' }; if (lv === 1) return { t: 'pk', i: ri(S, 2) }; const v = S.ph.d.map(d => { const bk = S.pl[p].bk, t = bk ? Math.max(0, S.pos[p] - d) : land(S, S.pos[p], d), l = link(S, t); let e = l ? ((bk ? l[1] > t : l[1] < t) && S.pl[p].sh ? t : l[1]) : t; e = bk ? -e : e; if (!l && S.Q.includes(t)) e += 1.2; if (S.cfg.push && lv > 2) alive(S).forEach(q => { if (q !== p && S.pos[q] === t && side(S, q) !== side(S, p)) e += 2.5; }); return e; }); return { t: 'pk', i: v[1] > v[0] ? 1 : 0 }; },
    auto: S => S.ph.k === 'roll' ? { t: 'roll' } : { t: 'pk', i: S.ph.d[0] > S.ph.d[1] ? 0 : 1 },
    score: (S, p) => (S.pl[p].fim ? 1000 - S.pl[p].fim : 0) + dist(S, p) + (S.tm ? S.pl.reduce((a, q, i) => a + (S.tm[i] === S.tm[p] ? dist(S, i) * 10 : 0), 0) : 0),
  });
  function SOBEgo(S, p, d) { S.again = 0; S.ph = { k: '' }; if (step(S, p, d)) return; if (S.win) return; if (S.again && !S.pl[p].out) { ev(S, 'again', p); S.ph = { k: 'roll' }; return; } sobeNext(S); }
  Object.assign(SOBE, { FX, link, goal, land, dist, HOW: { topo: 'Chegou ao topo primeiro', volta: 'Subiu, desceu e chegou', tempo: 'Estava mais longe quando o tempo acabou' } });
  if (typeof module !== 'undefined' && module.exports) module.exports = { LUDO, SOBE };
})(typeof self !== 'undefined' ? self : this);
