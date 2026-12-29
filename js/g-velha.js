/* Rolê — Jogo da Velha (clássica, grandona e ao contrário) e Velha Turbinada (super velha, sumiço e comilona). */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, win, next, COMMON } = C;
  // linhas de K casas num tabuleiro N x N
  const LC = {}, lines = (N, K) => LC[N + '-' + K] || (LC[N + '-' + K] = (() => { const o = []; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) for (const [a, b] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const er = r + a * (K - 1), ec = c + b * (K - 1); if (er >= N || ec >= N || ec < 0) continue; o.push(Array.from({ length: K }, (_, k) => (r + a * k) * N + c + b * k)); } return o; })());
  const L3 = lines(3, 3), full = (b, p, L) => L.find(l => l.every(i => b[i] === p)) || null, free = b => b.map((x, i) => x < 0 ? i : -1).filter(i => i >= 0);
  const mel = d => ({ k: 'mel', l: 'Vence quem ganhar', o: [1, 2, 3, 5], d, f: 'rod' });
  // fim de rodada, igual nos dois jogos
  function close(S, w, L, start) {
    if (w >= 0) { S.sc[w]++; S.vel = 0; ev(S, 'linha', w, L || []); } else { S.vel++; ev(S, 'vel', S.vel); }
    if (w >= 0 && S.sc[w] >= S.cfg.mel) return win(S, w, 'linhas'); S.rodada++; S.round = S.rodada + 1;
    if (S.last || S.rodada > 12) { const m = Math.max(...S.sc), t = S.sc.filter(x => x === m).length > 1; return win(S, t ? -1 : S.sc.indexOf(m), 'tempo'); } start(S);
  }
  const pass = S => { next(S); S.round = S.rodada + 1; ev(S, 'turn', S.turn); S.ph = { k: 'vl' }; };

  // ---------- Buscas dos bots ----------
  // tabuleiro pequeno, com ou sem limite de peças; q = fila de casas de cada jogador (a mais antiga some)
  function small(b, q, p, lim, inv, d, al, be, N) {
    const o = 1 - p, wo = full(b, o, L3); if (wo) return inv ? 50 + d : -50 - d; const fr = free(b); if (!fr.length || d <= 0 || ++N.n > N.max) return 0;
    for (const i of fr) { const nb = b.slice(), nq = [q[0], q[1]]; nb[i] = p; nq[p] = q[p].concat(i); if (lim && nq[p].length > lim) { nb[nq[p][0]] = -1; nq[p] = nq[p].slice(1); } const v = -small(nb, nq, o, lim, inv, d - 1, -be, -al, N); if (v > al) al = v; if (al >= be) break; } return al;
  }
  function bestSmall(S, p, lim, inv, depth) {
    let b = [], bv = -1e9; for (const i of shuffle(S, free(S.b))) { const nb = S.b.slice(), nq = [S.q[0], S.q[1]]; nb[i] = p; nq[p] = S.q[p].concat(i); if (lim && nq[p].length > lim) { nb[nq[p][0]] = -1; nq[p] = nq[p].slice(1); } const v = -small(nb, nq, 1 - p, lim, inv, depth, -1e9, 1e9, { n: 0, max: 6000 }); if (v > bv) { bv = v; b = [i]; } else if (v === bv) b.push(i); } return pick(S, b);
  }
  // tabuleiro grande: pesa cada janela de K casas
  function bestBig(S, p, lv) {
    const L = lines(S.N, S.K), n = S.pl.length, val = free(S.b).map(i => { let v = 0; for (const l of L) { if (!l.includes(i)) continue; const own = l.map(j => S.b[j]).filter(x => x >= 0), who = own[0]; if (!own.length) { v += 1; continue; } if (own.some(x => x !== who)) continue; const k = own.length; v += who === p ? [0, 6, 45, 900, 9000][k] : [0, 5, k === S.K - 2 ? 60 : 30, 700, 7000][k] * ((who - p + n) % n === 1 || n === 2 ? 1 : 0.85); if (k === S.K - 1) v += who === p ? 1e5 : 2e4; } return [i, v * (1 + rnd(S) * [0, 0.9, 0.25, 0.05][lv])]; }).sort((a, b) => b[1] - a[1]); return val[0][0];
  }

  // ====================== JOGO DA VELHA ======================
  function startV(S) { S.b = Array(S.N * S.N).fill(-1); S.q = S.pl.map(() => []); S.lim = S.md === 'normal' && S.vel >= 2 ? 3 : 0; S.turn = S.rodada % S.pl.length; ev(S, 'nova', S.rodada + 1, S.lim); ev(S, 'turn', S.turn); S.ph = { k: 'vl' }; }
  function putV(S, p, i) { let s = -1; S.b[i] = p; S.q[p].push(i); if (S.lim && S.q[p].length > S.lim) { s = S.q[p].shift(); S.b[s] = -1; } ev(S, 'vl', p, i, s); }
  const VEL = define({
    id: 'velha', n: 'Jogo da Velha', ic: 'x', min: 2, max: 4, tag: 'O clássico do caderno, agora em 3D', col: '#0f8f8a',
    modes: [{ k: 'normal', n: 'Clássico', d: 'Três em linha no 3 por 3. Deu velha duas vezes? Morte súbita: só valem as 3 últimas peças.', ic: 'x' }, { k: 'grande', n: 'Grandona', d: 'Tabuleiro maior, de 2 a 4 pessoas. A dois são 4 em linha; com mais gente, 3.', ic: 'arrows-out-cardinal' }, { k: 'perde', n: 'Ao contrário', d: 'Quem fechar três em linha perde a rodada.', ic: 'arrows-clockwise' }],
    schema: [['Partida', [mel(2), ...COMMON(12)]]],
    presets: { padrao: { n: 'Melhor de 3', d: 'Quem ganhar 2 rodadas leva.', c: {} }, blitz: { n: 'Relâmpago', d: '5 s por jogada, melhor de 5.', c: { mel: 3, timer: 5 } } },
    dur: { nova: 500, turn: 140, vl: 380, linha: 1500, vel: 1300, win: 1300, last: 1300 },
    create(S) { const n = S.pl.length; S.md = n > 2 ? 'grande' : S.cfg.mode; S.N = S.md === 'grande' ? n + 3 : 3; S.K = S.md === 'grande' && n === 2 ? 4 : 3; S.sc = S.pl.map(() => 0); S.rodada = 0; S.vel = 0; startV(S); },
    act(S, p, a) {
      const i = a.i; if (a.t !== 'vl' || !Number.isInteger(i) || S.b[i] !== -1) return false; putV(S, p, i); const L = full(S.b, p, lines(S.N, S.K));
      if (L) return close(S, S.md === 'perde' ? 1 - p : p, L, startV); if (!free(S.b).length) return close(S, -1, null, startV); pass(S);
    },
    bot(S, p, lv) {
      const f = free(S.b); if (S.md === 'grande') return { t: 'vl', i: lv === 1 && rnd(S) < 0.3 ? pick(S, f) : bestBig(S, p, lv) }; const inv = S.md === 'perde', er = [0, 0.5, 0.17, 0][lv]; if (rnd(S) < er) return { t: 'vl', i: pick(S, f) };
      return { t: 'vl', i: f.length === 9 && !inv ? pick(S, [0, 2, 4, 6, 8]) : bestSmall(S, p, S.lim, inv, S.lim ? 6 : 9) };
    },
    score: (S, p) => S.sc[p] * 10, think: () => 1800,
  });
  Object.assign(VEL, { lines, free, HOW: { linhas: 'Fechou as linhas primeiro', tempo: 'Tinha mais rodadas quando acabou' } });

  // ====================== VELHA TURBINADA ======================
  // super: S.b com 81 casas (tabuleiro * 9 + casa), S.w = dono de cada tabuleirinho (-1 livre, 2 velha), S.nx = onde jogar (-1 qualquer)
  // some: como a clássica, com 3 peças de cada um. come: S.pil[casa] = pilha de [jogador, tamanho]
  function startT(S) {
    const m = S.cfg.mode; if (m === 'super') { S.b = Array(81).fill(-1); S.w = Array(9).fill(-1); S.nx = -1; } if (m === 'some') { S.b = Array(9).fill(-1); S.q = [[], []]; } if (m === 'come') { S.pil = Array.from({ length: 9 }, () => []); S.res = [[2, 2, 2], [2, 2, 2]]; S.lm = [null, null]; S.jg = 0; }
    S.turn = S.rodada % 2; ev(S, 'nova', S.rodada + 1, 0); ev(S, 'turn', S.turn); S.ph = { k: 'vl' };
  }
  const topo = pil => pil.map(s => s.length ? s[s.length - 1][0] : -1);
  const boards = S => S.nx >= 0 && S.w[S.nx] < 0 ? [S.nx] : S.w.map((x, i) => x < 0 ? i : -1).filter(i => i >= 0);
  const cellsU = (b, w, nx) => { const o = []; for (let q = 0; q < 9; q++) if (w[q] < 0 && (nx < 0 || w[nx] >= 0 || nx === q)) for (let i = 0; i < 9; i++) if (b[q * 9 + i] < 0) o.push(q * 9 + i); return o; };
  function doU(b, w, i, p) { const q = Math.floor(i / 9), nb = b.slice(), nw = w.slice(); nb[i] = p; const s = nb.slice(q * 9, q * 9 + 9); if (full(s, p, L3)) nw[q] = p; else if (!s.includes(-1)) nw[q] = 2; const nx = nw[i % 9] >= 0 ? -1 : i % 9; return [nb, nw, nx]; }
  function evalU(b, w, p) {
    const o = 1 - p, ln = (a, f) => { let s = 0; for (const l of L3) { let m = 0, t = 0; for (const i of l) { if (a[i] === p) m++; else if (a[i] === o) t++; else if (a[i] === 2) { m = t = 9; } } if (m < 9) { if (m && !t) s += f[m]; if (t && !m) s -= f[t]; } } return s; };
    let s = ln(w, [0, 14, 60, 0]); for (let q = 0; q < 9; q++) { const wq = q === 4 ? 1.5 : q % 2 ? 1 : 1.25; if (w[q] === p) s += 22 * wq; else if (w[q] === o) s -= 22 * wq; else if (w[q] < 0) s += ln(b.slice(q * 9, q * 9 + 9), [0, 1, 4, 0]) * wq + (b[q * 9 + 4] === p ? 1 : b[q * 9 + 4] === o ? -1 : 0); } return s;
  }
  function absU(b, w, nx, p, d, al, be, N) {
    if (full(w, 1 - p, L3)) return -9000 - d; const M = cellsU(b, w, nx); if (!M.length) { const c = w.filter(x => x === p).length - w.filter(x => x === 1 - p).length; return c * 800; } if (d <= 0 || ++N.n > N.max) return evalU(b, w, p);
    for (const i of M) { const [nb, nw, nn] = doU(b, w, i, p), v = -absU(nb, nw, nn, 1 - p, d - 1, -be, -al, N); if (v > al) al = v; if (al >= be) break; } return al;
  }
  // comilona: põe uma peça da reserva ou muda de lugar uma sua que está por cima
  const fitsT = (s, z) => !s.length || s[s.length - 1][1] < z;
  function movesC(pil, res, p, last) {
    const o = [], ini = pil.every(x => !x.length); // abertura: nem no meio nem com a grande, senão quem começa ganha sempre
    for (let z = 2; z >= 0; z--) if (res[p][z]) for (let i = 0; i < 9; i++) if (fitsT(pil[i], z) && !(ini && (z === 2 || i === 4))) o.push({ z, i }); for (let f = 0; f < 9; f++) { const s = pil[f], t = s[s.length - 1]; if (!t || t[0] !== p) continue; for (let i = 0; i < 9; i++) if (i !== f && fitsT(pil[i], t[1]) && !(last && last[0] === i && last[1] === f && last[2] === t[1])) o.push({ f, i, z: t[1] }); } return o;
  }
  function doC(pil, res, m, p) { const np = pil.slice(); let nr = res; if (m.f != null) np[m.f] = pil[m.f].slice(0, -1); else { nr = res.slice(); nr[p] = res[p].map((v, z) => z === m.z ? v - 1 : v); } np[m.i] = np[m.i].concat([[p, m.z]]); return [np, nr]; }
  function evalC(pil, p) { const t = topo(pil), o = 1 - p; let s = 0; for (const l of L3) { let m = 0, q = 0; for (const i of l) { if (t[i] === p) m++; else if (t[i] === o) q++; } if (m && !q) s += [0, 2, 11, 0][m]; if (q && !m) s -= [0, 2, 11, 0][q]; if (m === 2 && q === 1) s += 1; } pil.forEach((x, i) => { const u = x[x.length - 1]; if (u) s += (u[0] === p ? 1 : -1) * (u[1] * 1.2 + (i === 4 ? 2.5 : 0)); }); return s; }
  const winC = (pil, p) => { const t = topo(pil); if (full(t, p, L3)) return p; if (full(t, 1 - p, L3)) return 1 - p; return -1; };
  function absC(pil, res, p, d, al, be, N) { const M = movesC(pil, res, p); if (!M.length) return 0; if (d <= 0 || ++N.n > N.max) return evalC(pil, p); for (const m of M) { const [np, nr] = doC(pil, res, m, p), w = winC(np, p), v = w === p ? 5000 + d : w >= 0 ? -5000 - d : -absC(np, nr, 1 - p, d - 1, -be, -al, N); if (v > al) al = v; if (al >= be) break; } return al; }
  const TUR = define({
    id: 'velhona', n: 'Velha Turbinada', ic: 'grid-nine', min: 2, max: 2, tag: 'Jogo da velha para quem já cansou do normal', col: '#b0357a',
    modes: [{ k: 'super', n: 'Super velha', d: 'Nove tabuleiros num só. A casa que você joga decide onde o rival joga.', ic: 'grid-nine' }, { k: 'some', n: 'Sumiço', d: 'Só 3 peças de cada um: a mais antiga some. Nunca dá velha.', ic: 'ghost' }, { k: 'come', n: 'Comilona', d: 'Três tamanhos de boneco. O maior engole o menor, até do rival.', ic: 'smiley-wink' }],
    schema: [['Partida', [mel(1), ...COMMON(20)]]],
    presets: { padrao: { n: 'Uma rodada', d: 'Ganhou a linha, acabou.', c: {} }, tres: { n: 'Melhor de 3', d: 'Quem ganhar 2 rodadas leva.', c: { mel: 2 } }, blitz: { n: 'Relâmpago', d: '8 s por jogada, melhor de 3.', c: { mel: 2, timer: 8 } } },
    dur: { nova: 500, turn: 140, vl: 380, cm: 520, quad: 700, linha: 1700, vel: 1300, win: 1300, last: 1300 },
    create(S) { S.sc = [0, 0]; S.rodada = 0; S.vel = 0; startT(S); },
    act(S, p, a) {
      const m = S.cfg.mode, i = a.i; if (a.t !== 'vl' || !Number.isInteger(i) || i < 0) return false;
      if (m === 'some') { if (S.b[i] !== -1) return false; S.lim = 3; putV(S, p, i); const L = full(S.b, p, L3); if (L) return close(S, p, L, startT); if (S.q[0].length + S.q[1].length === 6 && ++S.vel > 80) { S.vel = 0; return close(S, -1, null, startT); } return pass(S); }
      if (m === 'super') {
        if (!cellsU(S.b, S.w, S.nx).includes(i)) return false; const q = Math.floor(i / 9), w0 = S.w[q];[S.b, S.w, S.nx] = doU(S.b, S.w, i, p); ev(S, 'vl', p, i, -1); if (S.w[q] !== w0) ev(S, 'quad', S.w[q], q); const L = full(S.w, p, L3); if (L) return close(S, p, L, startT);
        if (!cellsU(S.b, S.w, S.nx).length) { const c = [0, 1].map(x => S.w.filter(y => y === x).length); return close(S, c[0] === c[1] ? -1 : c[0] > c[1] ? 0 : 1, null, startT); } return pass(S);
      }
      const M = movesC(S.pil, S.res, p, S.lm[p]).find(x => x.i === i && (a.f != null ? x.f === a.f : x.f == null && x.z === a.z)); if (!M) return false;[S.pil, S.res] = doC(S.pil, S.res, M, p); S.lm[p] = M.f != null ? [M.f, M.i, M.z] : null; S.jg++; ev(S, 'cm', p, i, M.z, M.f == null ? -1 : M.f); const w = winC(S.pil, p); if (w >= 0) return close(S, w, full(topo(S.pil), w, L3), startT); if (S.jg > 60 || !movesC(S.pil, S.res, 1 - p, S.lm[1 - p]).length) return close(S, -1, null, startT); pass(S);
    },
    bot(S, p, lv) {
      const m = S.cfg.mode; if (m === 'some') return { t: 'vl', i: rnd(S) < [0, 0.45, 0.12, 0][lv] ? pick(S, free(S.b)) : bestSmall(S, p, 3, 0, lv === 3 ? 8 : 4) };
      if (m === 'super') { const M = shuffle(S, cellsU(S.b, S.w, S.nx)); if (lv === 1 && rnd(S) < 0.4) return { t: 'vl', i: M[0] }; const N = { n: 0, max: [0, 60, 2500, 14000][lv] }, D = [0, 1, 3, 5][lv] - (M.length > 12 ? 1 : 0); let b = M[0], bv = -1e9; for (const i of M) { const [nb, nw, nn] = doU(S.b, S.w, i, p), v = -absU(nb, nw, nn, 1 - p, D - 1, -1e9, -bv, N); if (v > bv) { bv = v; b = i; } } return { t: 'vl', i: b }; }
      const M = shuffle(S, movesC(S.pil, S.res, p, S.lm[p])), N = { n: 0, max: [0, 40, 1500, 9000][lv] }; let b = M[0], bv = -1e9; if (lv === 1 && rnd(S) < 0.35) return mk(b); for (const x of M) { const [np, nr] = doC(S.pil, S.res, x, p), w = winC(np, p), v = w === p ? 1e6 : w >= 0 ? -1e6 : -absC(np, nr, 1 - p, [0, 1, 1, 2][lv], -1e9, -bv, N); if (v > bv) { bv = v; b = x; } } return mk(b);
    },
    score: (S, p) => S.sc[p] * 100 + (S.w ? S.w.filter(x => x === p).length : 0), think: () => 4200,
  });
  const mk = m => m.f != null ? { t: 'vl', i: m.i, f: m.f } : { t: 'vl', i: m.i, z: m.z };
  Object.assign(TUR, { boards, cellsU, movesC, topo, HOW: { linhas: 'Fechou a linha primeiro', tempo: 'Tinha mais rodadas quando acabou' } });
  if (N_) module.exports = { VEL, TUR };
})(typeof self !== 'undefined' ? self : this);
