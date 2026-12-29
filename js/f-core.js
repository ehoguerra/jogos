/* Rolê — provas da fábrica: minijogos mortais em tempo real, no motor do p-core.js, sem tela.
   Usadas pelo jogo Cobaias e também sorteadas no Rolê Party. Mesmas regras de rede: cada aparelho simula
   os próprios bonecos, o líder simula os bots e o que é de todos, e o que aparece sai do sorteio da rodada. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, M = N_ ? require('./p-core.js') : root.RMMini, { DEF, cl, RAD, ORD } = M, { def, send, knock, die, walk, bump, go, steer, near, chance, will, box, ang } = M.H;
  const hyp = Math.hypot, TAU = Math.PI * 2, INF = 1e9, Z = () => ({ x: 0, z: 0, j: 0, a: 0, h: 0, d: -1 }), FAB = [], fab = (id, o) => { def(id, { cat: 'fab', ...o }); FAB.push(id); };
  const fila = (p, k, m, gap, max, z = 0) => { p.x = (k - (m - 1) / 2) * Math.min(gap, max / m); p.z = z; }, shuf = (w, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(w.r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  const solto = p => { p.sp = 1 / (1 - (p.ca || 0) * 0.09); }; // o motor deixa lento quem carrega coisa; aqui a carga é só um número

  // ---------- Trem das onze: um nicho a menos por vez ----------
  fab('trem', {
    n: 'Trem das onze', d: 'Entre num nicho verde antes de o trem passar. Em cada nicho só cabe um.', ic: 'train-simple', dur: 60, push: 1, pw: 6.5, jp: 0, sp: 5.4, b: ['', 'Empurrar'], NX: [-4.2, -1.4, 1.4, 4.2], ZL: 1.55,
    spawn(w, p, k, m) { fila(p, k, m, 1.3, 9, (k % 2 - 0.5) * 1.3); p.a = 0; },
    init(w) { const R = []; let t = 0.8, q = w.m < 3 ? w.m : Math.min(8, w.m); for (let k = 0; k < w.m + 3; k++) { const T = Math.max(1.6, 3.1 - k * 0.17) / w.hd, s = shuf(w, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, Math.max(1, q)); R.push({ a: t, b: t + T, s }); t += T + 1.95; q--; } w.D = { R }; w.dur = t; },
    cur(w, t) { const R = w.D.R; return R.find(r => t < r.b + 1.35) || R[R.length - 1]; }, open(w, i, t) { const r = this.cur(w, t); return t > r.a && t < r.b + 1.05 && r.s.includes(i); }, nk: i => [DEF.trem.NX[i % 4], i < 4 ? -1 : 1],
    // trecho ocupado pelo trem
    tr(w, t) { const r = this.cur(w, t), x = -9 + (t - r.b) * 36; return t < r.b || x > 24 ? null : [x - 14, x]; },
    wall(w, p) { p.x = cl(p.x, -5.4, 5.4); const s = Math.sign(p.z), a = Math.abs(p.z); if (a <= this.ZL) return; const i = this.NX.findIndex(x => Math.abs(p.x - x) < 0.62); if (i >= 0 && this.open(w, i + (s > 0 ? 4 : 0), w.t)) { if (a > this.ZL + 0.25) p.x = cl(p.x, this.NX[i] - 0.1, this.NX[i] + 0.1); p.z = s * Math.min(a, 2.45); } else { p.z -= s * Math.min(a - this.ZL, 0.13); p.vz = 0; } },
    each(w, p) { const T = this.tr(w, w.t); if (T && p.x > T[0] && p.x < T[1] && Math.abs(p.z) < 2.12) { p.vx = 17; p.vy = 7; p.gr = 0; w.fx.push(['stomp', p.x, 1, p.z]); die(w, p); } },
    bot(w, p, dt) {
      const r = this.cur(w, w.t), m = p.m; if (w.t < r.a + (1 - p.k) * 0.7 * (0.4 + (p.i * 37 % 10) / 10)) return go(p, ((p.ix % 4) - 1.5) * 2.2, (p.ix % 2 - 0.5) * 1.2, 0.4);
      const occ = i => { const [x, s] = this.nk(i); return w.L.some(q => q !== p.i && w.P[q].al && w.P[q].z * s > 1.85 && Math.abs(w.P[q].x - x) < 0.7); }; if (m.tg == null || m.tr !== r.a || w.t > (m.tt || 0)) { m.tr = r.a; m.tt = w.t + 0.22 + (1 - p.k) * 0.3; let b = -1, bd = INF; for (const i of r.s) { const [x, s] = this.nk(i), d = hyp(p.x - x, p.z - s * 2), cr = w.L.filter(q => q !== p.i && w.P[q].al && hyp(w.P[q].x - x, w.P[q].z - s * 2) < d).length; const v = d + cr * 1.6 * p.k + (occ(i) ? 9 : 0); if (v < bd) { bd = v; b = i; } } m.tg = b; }
      const [x, s] = this.nk(m.tg), al = Math.abs(p.x - x) < 0.4, I = al ? go(p, x, s * 2.7, 0.06) : go(p, x, s * 1.25, 0.1), [q, d] = near(w, p); if (q && d < 1 && p.cd <= 0 && Math.abs(p.z) < 1.7 && chance(w, p, dt, 2.4 * p.k)) { p.a = ang(p, q.x, q.z); I.a = 1; } return I;
    },
  });

  // ---------- Serra solta: discos que quicam ----------
  fab('serra', {
    n: 'Serra solta', d: 'Fuja das serras que quicam nas paredes. Dá para pular por cima ou empurrar alguém na frente.', ic: 'gear-six', dur: 52, push: 1, pw: 7, sr: 2.2, b: ['Pular', 'Empurrar'], wall: box(4.6), duel: 1,
    init(w) { const L = [], n = w.m > 5 ? 7 : 6; for (let k = 0; k < n; k++) L.push({ t: 0.6 + k * 6.2, x: w.r() * 7 - 3.5, z: w.r() * 7 - 3.5, a: w.r() * TAU, v: 3.1 + k * 0.32 + w.r() * 0.7, r: 0.5 + (k % 3) * 0.1 }); w.D = { L }; },
    pos(w, q, t) { const u = t - q.t; if (u < 0) return null; const s = (q.v * u + 0.05 * u * u) * w.hd, b = 4.85 - q.r, tri = v => { const P = 4 * b, m = ((v + b) % P + P) % P; return m < 2 * b ? m - b : 3 * b - m; }; return [tri(q.x + Math.cos(q.a) * s), tri(q.z + Math.sin(q.a) * s)]; },
    each(w, p) { if (p.y > 0.42) return; for (const q of w.D.L) { if (w.t < q.t + 0.2) continue; const b = this.pos(w, q, w.t); if (hyp(b[0] - p.x, b[1] - p.z) < q.r + 0.2) { p.vx = (p.x - b[0]) * 9; p.vz = (p.z - b[1]) * 9; p.vy = 9; w.fx.push(['splat', p.x, 0.6, p.z, p.i]); return die(w, p); } } },
    bot(w, p, dt) {
      const D = w.D.L, H = []; for (const q of D) { if (w.t < q.t - 1) continue; for (const s of [0.08, 0.28, 0.5]) { if (s > 0.12 + p.k * 0.45) continue; const b = this.pos(w, q, Math.max(q.t, w.t + s)); H.push([b[0], b[1], q.r, 1.3 - s]); } }
      const I = steer(w, p, (x, z) => { let v = hyp(x, z) * 0.035 + (Math.max(Math.abs(x), Math.abs(z)) > 4.3 ? 0.5 : 0); for (const [a, b, r, g] of H) { const d = hyp(a - x, b - z); if (d < r + 0.95) v += g * (1.6 - d / (r + 0.95)); } return v; }, 0.08, 1.1);
      for (const q of D) { if (w.t < q.t) continue; const a = this.pos(w, q, w.t), b = this.pos(w, q, w.t + 0.16); if (p.gr && hyp(b[0] - p.x, b[1] - p.z) < q.r + 0.42 && hyp(a[0] - p.x, a[1] - p.z) < q.r + 1.1 && will(w, p, Math.floor(w.t * 1.2) + ':' + q.t, -0.12)) I.j = 1; }
      const [q, d] = near(w, p); if (q && d < 1.1 && p.cd <= 0 && H.some(h => hyp(h[0] - q.x, h[1] - q.z) < 2) && chance(w, p, dt, 2 * p.k)) { p.a = ang(p, q.x, q.z); I.a = 1; } return I;
    },
  });

  // ---------- Esteira da prensa ----------
  const LX = x => cl(Math.floor((x + 3.25) / 1.3), 0, 4);
  fab('esteira', {
    n: 'Esteira da prensa', d: 'A esteira leva todo mundo para a prensa. Corra contra ela, pule as caixas baixas e desvie das altas.', ic: 'factory', dur: 56, sp: 5.6, push: 1, pw: 5, b: ['Pular', 'Empurrar'], fall: -5,
    S: (w, t) => t <= 0 ? 0 : (1.6 * t + 0.037 * t * t) * w.hd, V: (w, t) => t <= 0 ? 0 : (1.6 + 0.074 * t) * w.hd, rz(w, q, t) { return -10 + this.S(w, t) - q.d; },
    spawn(w, p, k, m) { fila(p, k, m, 1, 5.6, 0.4 + (k % 2) * 0.7); p.a = Math.PI; },
    init(w) { const L = []; let d = -4; for (let k = 0; d < 230; k++) { const c = [0, 0, 0, 0, 0], n = k < 3 ? 2 : k < 9 ? 3 : 4; if (k > 1 && w.r() < 0.26) c.fill(1); else for (let j = 0; j < n; j++) c[Math.floor(w.r() * 5)] = w.r() < 0.62 ? 2 : 1; if (c.every(x => x === 2)) c[Math.floor(w.r() * 5)] = 0; L.push({ d, c }); d += Math.max(2.7, 4.2 - k * 0.05); } w.D = { L }; },
    ground: (w, x, z) => Math.abs(x) < 3.5 && z < 4.1 ? 0 : null, wall(w, p) { p.x = cl(p.x, -3.2, 3.2); p.z = Math.max(p.z, -4.6); },
    each(w, p, dt) {
      if (p.gr && w.t > 0) p.z += this.V(w, w.t) * dt; for (const q of w.D.L) { const z = this.rz(w, q, w.t); if (z > p.z + 2 || z < p.z - 2) continue; const e = 0.42 + RAD - Math.abs(p.z - z); if (e <= 0) continue; const l = LX(p.x), c = q.c[l]; if (!c || (c === 1 && p.y > 0.4)) continue;
        const x0 = -3.25 + l * 1.3, L = p.x - x0 + 0.1, R = x0 + 1.4 - p.x; if (e > 0.2 && l > 0 && !q.c[l - 1] && L < e) p.x -= L; else if (e > 0.2 && l < 4 && !q.c[l + 1] && R < e) p.x += R; else { p.z += p.z >= z ? e : -e; if (p.z >= z) p.vz = Math.max(p.vz, 0); } }
      if (p.z > 3.95) { p.sq = 1; w.fx.push(['stomp', p.x, 0.5, p.z]); die(w, p); }
    },
    bot(w, p, dt) {
      const Q = w.D.L.map(q => [this.rz(w, q, w.t), q.c]).filter(q => q[0] < p.z + 0.4 && q[0] > p.z - 1.2 - 3 * p.k).sort((a, b) => b[0] - a[0]), q = Q[0], tz = -1.6 + (p.ix % 3) * 0.6; let tx = p.x, I; if (q) { const l = LX(p.x); let b = l, bv = INF; for (let c = 0; c < 5; c++) { const v = Math.abs(c - l) + (q[1][c] === 2 ? 20 : q[1][c] === 1 ? 0.9 : 0) + w.L.filter(i => i !== p.i && w.P[i].al && LX(w.P[i].x) === c && Math.abs(w.P[i].z - p.z) < 1).length * 0.4; if (v < bv) { bv = v; b = c; } } if (!will(w, p, Math.round(q[0] - this.S(w, w.t)), 0.2)) b = l; tx = -2.6 + b * 1.3; I = go(p, tx, tz, 0.12); if (Math.abs(tx - p.x) > 0.35) { I.x = Math.sign(tx - p.x); I.z *= 0.6; } if (q[1][LX(p.x)] === 1 && p.gr && p.z - q[0] < 1.35 && p.z > q[0]) I.j = 1; } else I = go(p, tx, tz, 0.15);
      const [f, d] = near(w, p); if (f && d < 1 && p.cd <= 0 && f.z > p.z && chance(w, p, dt, 1.2 * p.k)) { p.a = ang(p, f.x, f.z); I.a = 1; } return I;
    },
  });

  // ---------- Merenda proibida: coma sem ser visto ----------
  fab('merenda', {
    n: 'Merenda proibida', d: 'Segure para comer. Quando o guarda virar, solte na hora: ele não perdoa boca cheia.', ic: 'fork-knife', dur: 46, stick: 0, nc: 1, b: ['Comer', ''], duel: 1, seg: 1,
    spawn(w, p, k, m) { fila(p, k, m, 1.35, 9.2, 1); p.a = 0; },
    init(w) { const L = []; let t = 2; for (let k = 0; t < 48; k++) { const a = t + (1.1 + w.r() * 2.3) * Math.max(0.6, 1 - k * 0.03), b = a + Math.max(0.36, 0.62 - k * 0.016) / w.hd, f = k > 1 && w.r() < 0.24, c = b + (f ? 0.15 : 0.8 + w.r() * 1.2); L.push([a, b, c, f ? 1 : 0]); t = c; } w.D = { L }; },
    // 0 distraído, 1 virando, 2 olhando
    ol(w, t) { const q = w.D.L.find(e => t < e[2] + 0.3); return !q || t < q[0] || t > q[2] ? 0 : t < q[1] || q[3] ? 1 : 2; },
    move(w, p, dt, I) {
      p.vx = p.vz = 0; p.y = 0; p.gr = 1; if (w.t < 0 || w.end || p.fin) { p.ds = 0; return; } const e = I.h ? 1 : 0; p.ds = e ? 0.12 : 0; p.ch = e ? 0.2 : Math.max(0, (p.ch || 0) - dt); if (e) p.sc = Math.min(100, p.sc + dt * 7.2); if (p.sc >= 100) { p.fin = w.t; w.fx.push(['coin', p.x, 1, p.z, p.i]); return; }
      const q = w.D.L.find(x => w.t < x[2]); if (p.ch > 0 && q && !q[3] && w.t > q[1] + 0.07) { p.vy = 8; p.vz = 5; p.gr = 0; w.fx.push(['boom', p.x, 0.9, p.z]); die(w, p); }
    },
    over(w) { const A = w.L.filter(i => w.P[i].al), F = A.filter(i => w.P[i].fin); if (A.length === F.length || (w.m > 1 && A.length < 2)) return true; if (F.length && !w.K.te) w.K.te = w.t + 7; return !!w.K.te && w.t > w.K.te; },
    score: (w, p) => p.fin ? 9900 - Math.round(p.fin * 10) : p.al ? 5000 + Math.round(p.sc * 10) : Math.round(p.sc * 10), live: (w, p) => p.fin ? 'limpo!' : p.al ? Math.floor(p.sc) + '%' : 'fora',
    bot(w, p) { const I = Z(), q = w.D.L.find(x => w.t < x[2]), m = p.m; if (!q) return I; if (m.q !== q[0]) { m.q = q[0]; m.sl = 0.1 + (1 - p.k) * 0.34 * w.rr() + (w.rr() < 0.05 + (1 - p.k) * 0.13 ? 0.4 : 0); m.vo = q[2] + 0.1 + w.rr() * (0.9 - p.k * 0.6); } I.h = w.t < q[0] + m.sl && w.t > (m.v0 || 0.4) ? 1 : 0; if (w.t > q[1]) m.v0 = m.vo; return I; },
  });

  // ---------- Campo minado ----------
  const TC = 1.05;
  fab('minas', {
    n: 'Campo minado', d: 'Aperte Sonar para ver as minas por perto. Não demore: a parede de espinhos vem atrás.', ic: 'bomb', kind: 'race', dur: 58, sp: 3.1, jp: 0, b: ['', 'Sonar'], NX: 7, NR: 25, RS: 2.5, duel: 1,
    spawn(w, p, k, m) { fila(p, k, m, 0.86, 6, 1.4); p.a = Math.PI; }, tx: (w, i) => [(i % 7 - 3) * TC, -0.6 - Math.floor(i / 7) * TC], cell(x, z) { const c = Math.round(x / TC) + 3, r = Math.round((-0.6 - z) / TC); return c < 0 || c > 6 || r < 0 || r >= this.NR ? -1 : r * 7 + c; },
    init(w) { const n = this.NR * 7, ok = new Set(); let c = 1 + Math.floor(w.r() * 5); for (let r = 0; r < this.NR; r++) { ok.add(r * 7 + c); if (r % 2 || w.r() < 0.5) { const d = w.r() < 0.5 ? -1 : 1, e = cl(c + d * (1 + Math.floor(w.r() * 2)), 0, 6); for (let x = Math.min(c, e); x <= Math.max(c, e); x++) ok.add(r * 7 + x); c = e; } } const X = {}; for (let i = 0; i < n; i++) if (!ok.has(i) && w.r() < 0.5) X[i] = 1; w.D = { X, len: 0.6 + this.NR * TC + 0.7 }; w.K.b = {}; },
    prog: (w, p) => -p.z, pz: (w, t) => t < 4 ? 4.6 : 4.6 - (0.46 * (t - 4) + 0.0065 * (t - 4) ** 2) * w.hd, wall(w, p) { p.x = cl(p.x, -3.5, 3.5); p.z = Math.min(p.z, 3.2); },
    act(w, p) { p.cd = 2.1; p.sn = w.t; w.fx.push(['sonar', p.x, 0.1, p.z, p.i]); }, on(w, e) { if (e[0] !== 'm' || w.K.b[e[1]]) return; w.K.b[e[1]] = w.t || 0.01; const [x, z] = this.tx(w, e[1]); w.fx.push(['boom', x, 0.4, z]); for (const i of w.L) { const q = w.P[i], d = hyp(q.x - x, q.z - z); if (q.own && q.al && !q.fin && d > 0.5 && d < 1.5) knock(w, q, (q.x - x) / d * 4.5, 4, (q.z - z) / d * 4.5, 0.35); } },
    each(w, p) { if (p.fin) return; if (-p.z >= w.D.len) { p.fin = w.t; w.fx.push(['coin', p.x, 1, p.z, p.i]); return; } if (p.z > this.pz(w, w.t) - 0.3) { p.sq = 1; w.fx.push(['stomp', p.x, 0.5, p.z]); return die(w, p); } const c = this.cell(p.x, p.z); if (!p.gr || c < 0 || !w.D.X[c] || w.K.b[c]) return; const [x, z] = this.tx(w, c); if (hyp(p.x - x, p.z - z) < 0.4) { send(w, 'm', c, p.i); p.vy = 10; p.vx = w.rr() * 4 - 2; die(w, p); } },
    kp: w => Object.keys(w.K.b).map(Number), ks(w, k) { k.forEach(i => { if (!w.K.b[i]) w.K.b[i] = w.t || 0.01; }); }, over: w => w.L.every(i => !w.P[i].al || w.P[i].fin),
    bot(w, p) {
      const m = p.m, D = w.D, N = this.NR * 7; if (m.st == null) { m.kn = {}; for (let i = 0; i < N; i++) if (D.X[i]) m.kn[i] = w.rr() < 0.8 + 0.195 * p.k; m.st = 0; m.wt = 0.2 + p.ix * 0.12; } if (w.t < m.wt) return Z(); const c = this.cell(p.x, p.z), blk = i => D.X[i] && !w.K.b[i] && m.kn[i];
      if (m.c !== c || !m.nx) { m.c = c; if (p.cd <= 0 && c >= 0 && c !== m.pc && Math.floor(c / 7) !== m.pr) { m.pr = Math.floor(c / 7); if (m.pr % 2 === 0) { m.wt = w.t + 0.22 + (1.1 - p.k) * 0.8 * w.rr(); const I = Z(); I.a = 1; return I; } } const s = c < 0 ? null : c, from = {}, q = []; if (s == null) { for (let x = 0; x < 7; x++) if (!blk(x)) { from[x] = -1; q.push(x); } q.sort((a, b) => Math.abs(this.tx(w, a)[0] - p.x) - Math.abs(this.tx(w, b)[0] - p.x)); } else { from[s] = -1; q.push(s); } let end = -1; for (let h = 0; h < q.length; h++) { const i = q[h]; if (i >= N - 7) { end = i; break; } const r = Math.floor(i / 7), x = i % 7; for (const [a, b] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { const nx = x + a, nr = r + b, j = nr * 7 + nx; if (nx < 0 || nx > 6 || nr < 0 || nr >= this.NR || j in from || blk(j)) continue; from[j] = i; q.push(j); } } m.nx = 0; if (end >= 0) { let i = end; while (from[i] !== -1 && from[i] !== s) i = from[i]; m.nx = i === s ? 'fim' : [i]; } }
      if (c >= N - 7 || (c < 0 && p.z < -2)) return go(p, p.x, -D.len - 1); if (!m.nx || m.nx === 'fim') return go(p, p.x, p.z - 2); const [x, z] = this.tx(w, m.nx[0]), I = go(p, x, z, 0.08); if (I.x === 0 && I.z === 0) m.nx = 0; const f = 0.46 + p.k * 0.34; I.x *= f; I.z *= f; return I;
    },
  });

  // ---------- Cópia fiel: decore o molde e repita no chão ----------
  const bits = b => { let n = 0; for (; b; b &= b - 1) n++; return n; };
  fab('molde', {
    n: 'Cópia fiel', d: 'Decore o desenho e pinte igual no seu piso: ande até o quadrado e aperte Pintar. Errou, tchau.', ic: 'grid-nine', dur: 60, sp: 4.6, jp: 0, b: ['', 'Pintar'], nc: 1, duel: 1, QC: 0.74,
    bx(w, p) { const m = w.m, c = m > 4 ? Math.ceil(m / 2) : m, r = Math.floor(p.ix / c), n = r ? m - c : c; return [((p.ix % c) - (n - 1) / 2) * 2.75, m > 4 ? (r ? 1.55 : -1.55) : 0]; }, spawn(w, p) { const [x, z] = this.bx(w, p); p.x = x; p.z = z; p.a = 0; p.g = 0; },
    init(w) { const R = []; let t = 0.6, L = -1; [3, 4, 4, 5, 5, 6, 5].forEach((k, i) => { let b = 0; do { b = 0; shuf(w, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, k).forEach(x => { b |= 1 << x; }); } while (b === L); L = b; const v = t + Math.max(1.1, 2.1 - i * 0.16), e = v + Math.max(3.6, 6.4 - i * 0.45) / w.hd; R.push({ a: t, v, e, b }); t = e + 1.5; }); w.D = { R }; w.dur = t - 0.8; w.P.forEach(p => { p.g = 0; }); },
    cur(w, t) { const R = w.D.R; return R.find(r => t < r.e + 0.9) || R[R.length - 1]; }, cell(w, p) { const [x, z] = this.bx(w, p), c = Math.round((p.x - x) / this.QC), r = Math.round((p.z - z) / this.QC); return Math.abs(c) > 1 || Math.abs(r) > 1 ? -1 : (r + 1) * 3 + c + 1; },
    wall(w, p) { const [x, z] = this.bx(w, p); p.x = cl(p.x, x - 1.02, x + 1.02); p.z = cl(p.z, z - 1.02, z + 1.02); }, on(w, e) { if (e[0] === 't') { w.P[e[1]].g = e[2]; const p = w.P[e[1]]; w.fx.push(['pick', p.x, 0.1, p.z]); } },
    act(w, p) { p.cd = 0.16; const r = this.cur(w, w.t), c = this.cell(w, p); if (c < 0 || w.t < r.v || w.t > r.e) return; p.m.tk = w.t; send(w, 't', p.i, p.g ^ (1 << c)); },
    each(w, p, dt) { const r = this.cur(w, w.t); if (w.t >= r.e && w.t - dt < r.e) { const x = bits(p.g ^ r.b); if (x) { p.sc = Math.round((p.sc || 0)) + (9 - x) / 10; p.vy = 6; w.fx.push(['boom', p.x, 0.4, p.z]); die(w, p); } else { p.sc = Math.round((p.sc || 0) + 40 * cl((r.e - (p.m.tk || r.e)) / (r.e - r.v), 0, 1)); w.fx.push(['coin', p.x, 1, p.z, p.i]); } } if (w.t > r.e + 0.7 && p.g && w.t - dt <= r.e + 0.7) send(w, 't', p.i, 0); },
    score: (w, p) => p.al ? 9000 + Math.round(p.sc * 10) : Math.round(p.out * 100 + (p.sc % 1) * 40), live: (w, p) => p.al ? '' : 'fora',
    bot(w, p) { const r = this.cur(w, w.t), m = p.m, [x, z] = this.bx(w, p); if (w.t < r.v || w.t > r.e) { m.go = null; return go(p, x, z, 0.2); } if (m.go == null) { m.go = r.b; m.w = w.t + 0.15 + (1 - p.k) * 0.7 * w.rr(); if (w.rr() > 0.62 + 0.36 * p.k) { m.go ^= 1 << Math.floor(w.rr() * 9); if (w.rr() < 0.5) m.go ^= 1 << Math.floor(w.rr() * 9); } } if (w.t < m.w) return Z(); const df = p.g ^ m.go; if (!df) return Z(); let b = -1, bd = INF; for (let i = 0; i < 9; i++) if (df >> i & 1) { const d = hyp(x + (i % 3 - 1) * this.QC - p.x, z + (Math.floor(i / 3) - 1) * this.QC - p.z); if (d < bd) { bd = d; b = i; } } const I = go(p, x + (b % 3 - 1) * this.QC, z + (Math.floor(b / 3) - 1) * this.QC, 0.16); if (bd < 0.24 && p.cd <= 0) { I.a = 1; m.w = w.t + 0.05 + (1 - p.k) * 0.22; } return I; },
  });

  // ---------- Passo certo: setas na escada rolante ----------
  fab('passo', {
    n: 'Passo certo', d: 'A escada desce sem parar. Aperte as setas na ordem para subir. Errou, escorregou.', ic: 'stairs', dur: 50, stick: 0, pad: 1, nc: 1, b: ['', ''], duel: 1,
    spawn(w, p, k, m) { fila(p, k, m, 1.7, 10.4); p.h = 5; p.q = 0; p.a = Math.PI; }, init(w) { const Q = []; for (let i = 0; i < 420; i++) { let d; do d = Math.floor(w.r() * 4); while (i > 1 && d === Q[i - 1] && d === Q[i - 2]); Q.push(d); } w.D = { Q }; }, V: (w, t) => (0.62 + 0.034 * t) * w.hd,
    move(w, p, dt, I) { p.vx = p.vz = p.vy = 0; p.gr = 1; if (w.t > 0 && !w.end) { p.h -= this.V(w, w.t) * dt; if (p.st <= 0 && I.d >= 0) { if (I.d === w.D.Q[p.q]) { p.h = Math.min(10, p.h + 0.6); p.q++; p.a = [Math.PI, Math.PI / 2, 0, -Math.PI / 2][I.d]; w.fx.push(['step', p.x, p.y, p.z, p.i]); } else { p.h -= 0.75; p.st = 0.38; w.fx.push(['hit', p.x, p.y + 0.6, p.z]); } } } p.y = (p.h - 5) * 0.5; p.z = -(p.h - 5) * 0.62; if (p.h <= 0) { p.vy = 3; w.fx.push(['splat', p.x, p.y + 0.3, p.z, p.i]); p.sq = 1; die(w, p); } },
    score: (w, p) => p.al ? 9000 + Math.round((p.y + 3) * 100) : Math.round(p.out * 100),
    bot(w, p) { const m = p.m, I = Z(); if (m.nt == null) m.nt = 0.5 + w.rr() * 0.5; if (w.t < m.nt || p.st > 0) return I; m.nt = w.t + 0.22 + (1 - p.k) * 0.3 + w.rr() * 0.12 + (p.h > 9.4 ? 0.3 : 0); const d = w.D.Q[p.q]; I.d = w.rr() < 0.03 + (1 - p.k) * 0.16 ? (d + 1) % 4 : d; return I; },
  });

  // ---------- Monte e atire ----------
  const BIN = [[0, -1.35], [1.35, 0], [0, 1.35], [-1.35, 0]];
  fab('montagem', {
    n: 'Monte e atire', d: 'Pegue as peças na ordem e leve para a sua bancada. Quem termina primeiro dispara em quem estiver mais atrasado.', ic: 'hammer', dur: 80, push: 1, pw: 6.4, sp: 5, b: ['Pular', 'Empurrar'], duel: 1, BIN,
    bn(w, p) { const a = p.ix / w.m * TAU + 0.4; return [Math.sin(a) * 4.5, Math.cos(a) * 4.5]; }, spawn(w, p) { const a = p.ix / w.m * TAU + 0.4; p.x = Math.sin(a) * 3.6; p.z = Math.cos(a) * 3.6; p.ca = 0; p.hp = w.m < 3 ? 3 : w.m < 6 ? 2 : 1; },
    init(w) { w.D = { Q: Array.from({ length: 12 }, () => { const a = [0, 1, 2].map(() => Math.floor(w.r() * 4)); if (a[0] === a[1]) a[1] = (a[1] + 1 + Math.floor(w.r() * 3)) % 4; if (a[1] === a[2]) a[2] = (a[2] + 1 + Math.floor(w.r() * 3)) % 4; return a; }) }; w.K = { r: 0, tg: 0, sh: null }; }, wall(w, p) { const r = hyp(p.x, p.z); if (r > 5.1) { p.x *= 5.1 / r; p.z *= 5.1 / r; } if (r < 0.62) { p.x *= 0.62 / (r || 0.1); p.z *= 0.62 / (r || 0.1); } },
    st: (w, p) => cl(Math.round(p.sc - w.K.r * 10), 0, 3), need(w, p) { const s = this.st(w, p); return s > 2 ? -1 : w.D.Q[w.K.r % 12][s]; }, hurt(w, q) { if (q.ca) { q.ca = 0; w.fx.push(['pick', q.x, 1, q.z]); } }, kp: w => [w.K.r], ks(w, k) { if (k[0] > w.K.r) { w.K.r = k[0]; for (const i of w.L) if (w.P[i].own) { w.P[i].sc = k[0] * 10; w.P[i].ca = 0; } } },
    on(w, e) { if (e[0] !== 'k') return; const [, r, s, ...v] = e, K = w.K; if (r <= K.r) return; K.r = r; K.sh = [w.t, s, v]; w.fx.push(['boom', w.P[s].x, 1, w.P[s].z]); for (const i of w.L) { const p = w.P[i]; if (!p.own) continue; p.sc = r * 10; p.ca = 0; if (v.includes(i) && p.al) { p.vy = 9; const d = hyp(p.x, p.z) || 1; p.vx = p.x / d * 6; p.vz = p.z / d * 6; w.fx.push(['splat', p.x, 0.7, p.z, i]); if (--p.hp <= 0) die(w, p); else { p.vy = 5; p.gr = 0; p.st = 0.8; } } } },
    each(w, p) { solto(p); if (p.ca) p.sp *= 0.92; if (w.t < 0.2 || w.end) return; if (p.sc < w.K.r * 10) p.sc = w.K.r * 10; const n = this.need(w, p); if (!p.ca) { if (n >= 0 && p.st <= 0 && hyp(p.x - BIN[n][0] * 1.0, p.z - BIN[n][1]) < 0.86) { p.ca = n + 1; w.fx.push(['pick', p.x, 1, p.z]); } } else { const [x, z] = this.bn(w, p); if (hyp(p.x - x, p.z - z) < 1.05) { p.ca = 0; p.sc++; w.fx.push(['coin', p.x, 1, p.z, p.i]); } } },
    tick(w) { if (!w.lead || w.t < w.K.tg) return; const A = w.L.filter(i => w.P[i].al), g = A.find(i => w.P[i].sc === w.K.r * 10 + 3); if (g == null || A.length < 2) return; const f = i => Math.max(0, w.P[i].sc - w.K.r * 10) + (w.P[i].ca ? 0.5 : 0) + w.rr() * 0.2, L = A.filter(i => i !== g).map(i => [f(i), i]).sort((a, b) => a[0] - b[0]); w.K.tg = w.t + 1; send(w, 'k', w.K.r + 1, g, ...L.slice(0, A.length > 5 ? 2 : 1).map(x => x[1])); },
    score: (w, p) => p.al ? 9000 + Math.round(p.sc) : Math.round(p.out * 100), live: (w, p) => p.al ? DEF.montagem.st(w, p) + '/3' + (w.m < 6 ? ' ' + '♥'.repeat(Math.max(0, p.hp)) : '') : 'fora',
    bot(w, p, dt) { const m = p.m, n = this.need(w, p), [q, d] = near(w, p); if (m.r !== w.K.r) { m.r = w.K.r; m.w = w.t + (1 - p.k) * 0.8 * w.rr(); } if (w.t < (m.w || 0)) return Z(); let I; if (p.ca) { const [x, z] = this.bn(w, p); I = go(p, x, z, 0.1); } else { if (n < 0) return Z(); I = go(p, BIN[n][0], BIN[n][1], 0.1); if (hyp(p.x, p.z) < 1.1) { I.x += p.x * 0.6; I.z += p.z * 0.6; } } const f = 0.8 + p.k * 0.2; I.x *= f; I.z *= f; if (q && d < 1.05 && p.cd <= 0 && (q.ca || this.st(w, q) > 1) && chance(w, p, dt, 1.6 * p.k)) { p.a = ang(p, q.x, q.z); I.a = 1; } return I; },
  });

  // ---------- Controle de qualidade ----------
  const FO = ['CUBO', 'BOLA', 'CONE'], CO = ['VERMELHO', 'AZUL', 'AMARELO'];
  fab('filtro', {
    n: 'Controle de qualidade', d: 'Aperte para queimar só as peças que a regra mandar. Com três erros, a sucata é você.', ic: 'check', dur: 60, hp: 3, stick: 0, nc: 1, b: ['Queimar', ''], duel: 1, FO, CO,
    spawn(w, p, k, m) { fila(p, k, m, 1.4, 9.6, 1.9); p.a = Math.PI; },
    init(w) { const L = [], RL = []; let t = 2.6, lr = ''; for (let k = 0; t < 56; k++) { let r; do r = [Math.floor(w.r() * (k > 1 ? 4 : 2)), Math.floor(w.r() * 3)]; while (r.join() === lr); lr = r.join(); const bad = (s, c) => [c === r[1], s === r[1], c !== r[1], s !== r[1]][r[0]]; RL.push({ a: t - 2.2, r }); const gap = Math.max(0.68, 1.4 - k * 0.12) / w.hd; for (let i = 0; i < 6; i++) { const s = Math.floor(w.r() * 3), want = w.r() < 0.5; let a = s, c = Math.floor(w.r() * 3); for (let n = 0; n < 9 && bad(a, c) !== want; n++) { a = Math.floor(w.r() * 3); c = Math.floor(w.r() * 3); } L.push({ t, g: gap, s: a, c, b: bad(a, c) ? 1 : 0, k: RL.length - 1 }); t += gap; } t += Math.max(1.5, 2.3 - k * 0.1); } w.D = { L, RL }; w.dur = L[L.length - 1].t + 1.5; },
    regra: r => [`QUEIME ${CO[r[1]]}`, `QUEIME ${FO[r[1]]}`, `QUEIME O QUE NÃO É ${CO[r[1]]}`, `QUEIME O QUE NÃO É ${FO[r[1]]}`][r[0]], rl(w, t) { let x = null; for (const q of w.D.RL) if (t >= q.a) x = q; return x; }, hw: q => Math.min(0.5, q.g * 0.48), it(w, t) { return w.D.L.findIndex(q => Math.abs(q.t - t) < this.hw(q)); },
    err(w, p) { p.hp--; p.st = 0.35; w.fx.push(['hit', p.x, 0.9, p.z]); if (p.hp <= 0) { p.sq = 1; w.fx.push(['stomp', p.x, 0.5, p.z]); die(w, p); } },
    move(w, p, dt, I) { p.vx = p.vz = 0; p.y = 0; p.gr = 1; p.ds = Math.max(0, p.ds - dt); if (w.t < 0 || w.end) return; if (I.j || I.a) { const i = this.it(w, w.t); p.ds = 0.16; if (i >= 0 && p.m.ac !== i) { p.m.ac = i; const q = w.D.L[i]; w.fx.push(['fogo', p.x, 0.6, p.z - 1.2, p.i]); if (!q.b) return this.err(w, p); p.sc += 1; } } for (let i = Math.max(0, (p.m.vi || 0)); i < w.D.L.length; i++) { const q = w.D.L[i], e = q.t + this.hw(q); if (w.t < e) break; p.m.vi = i + 1; if (q.b && p.m.ac !== i) { this.err(w, p); break; } } },
    score: (w, p) => p.al ? 9000 + p.hp * 100 + Math.round(p.sc) : Math.round(p.out * 100),
    bot(w, p) { const I = Z(), i = this.it(w, w.t), m = p.m; if (i < 0 || m.i === i) return I; const q = w.D.L[i]; if (m.wi !== i) { m.wi = i; m.ok = w.rr() < 0.76 + 0.23 * p.k - w.t * 0.0012; m.at = q.t - this.hw(q) * (0.5 - w.rr() * 0.8); } if (w.t < m.at) return I; m.i = i; if (q.b ? m.ok : !m.ok && w.rr() < 0.6) I.j = 1; return I; },
  });

  // ---------- Contágio ----------
  const COL = [[2.6, 2.6], [-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6]];
  fab('contagio', {
    n: 'Contágio', d: 'Um de vocês está infectado, e encostou, pegou. Fique saudável até o fim; o paciente zero vence se pegar todo mundo.', ic: 'bug', dur: 25, kind: 'pts', min: 3, sr: 4.4, sp: 4.9, nc: 1, b: ['Pular', 'Correr'], COL,
    act(w, p) { p.cd = w.K.inf[p.i] != null ? 3.6 : 1.6; p.ds = 0.22; p.vx = Math.sin(p.a) * 10.5; p.vz = Math.cos(p.a) * 10.5; if (w.K.inf[p.i] != null) { p.vx *= 0.8; p.vz *= 0.8; } w.fx.push(['dash', p.x, p.y, p.z, p.i]); }, wall(w, p) { box(6)(w, p); for (const [x, z] of COL) { const d = hyp(p.x - x, p.z - z); if (d < 0.9) { p.x = x + (p.x - x) / d * 0.9; p.z = z + (p.z - z) / d * 0.9; } } },
    init(w) { const z = w.L[Math.floor(w.r() * w.m)]; w.D = { z }; w.K.inf = { [z]: 0.01 }; w.K.by = {}; const p = w.P[z]; p.x = p.z = 0; }, on(w, e) { if (e[0] !== 'i' || w.K.inf[e[1]] != null) return; w.K.inf[e[1]] = Math.max(0.02, w.t); const q = w.P[e[1]]; w.K.by[e[2]] = (w.K.by[e[2]] || 0) + 1; w.fx.push(['splat', q.x, 0.8, q.z, q.i]); if (q.own) { q.st = 1.1; } },
    touch(w, p, q) { const K = w.K.inf; if (w.t > 2.5 && !w.end && K[p.i] != null && K[q.i] == null && w.t - K[p.i] > 1 && p.st <= 0 && hyp(q.x - p.x, q.z - p.z) < 0.76) send(w, 'i', q.i, p.i); }, each(w, p) { p.sp = p.i === w.D.z ? [1, 1, 1, 0.86, 0.88, 0.9, 0.88, 0.88, 0.88][w.m] : w.K.inf[p.i] != null ? 0.7 : 1; },
    kp: w => Object.entries(w.K.inf).flatMap(([i, t]) => [+i, Math.round(t * 10)]), ks(w, k) { for (let i = 0; i + 1 < k.length; i += 2) if (w.K.inf[k[i]] == null) w.K.inf[k[i]] = k[i + 1] / 10; }, over: w => w.L.every(i => w.K.inf[i] != null),
    score(w, p) { const all = w.L.every(i => w.K.inf[i] != null), t = w.K.inf[p.i]; return p.i === w.D.z ? (all ? 9500 : 100 + Object.keys(w.K.inf).length * 60) : t == null ? 9000 : Math.round(600 + t * 100); }, live: (w, p) => p.i === w.D.z ? 'zero' : w.K.inf[p.i] != null ? 'pegou' : '',
    bot(w, p, dt) { const K = w.K.inf, m = p.m; if (K[p.i] != null) { let b = null, bv = INF; for (const i of w.L) { const q = w.P[i]; if (K[i] != null) continue; const v = hyp(q.x - p.x, q.z - p.z) + (m.t === i ? -1 : 0) + w.L.filter(j => j !== p.i && K[j] != null && hyp(w.P[j].x - q.x, w.P[j].z - q.z) < 1.5).length; if (v < bv) { bv = v; b = q; } } if (!b) return Z(); m.t = b.i; const I = go(p, b.x + b.vx * 0.32 * p.k, b.z + b.vz * 0.32 * p.k, 0.02); if (bv < 2.4 && p.cd <= 0 && chance(w, p, dt, 0.8 + p.k)) I.a = 1; return I; } const H = w.L.filter(i => K[i] != null).map(i => w.P[i]), I = steer(w, p, (x, z) => { let v = Math.max(0, Math.abs(x) - 5) * 0.6 + Math.max(0, Math.abs(z) - 5) * 0.6; for (const g of H) v += 3.4 / (0.4 + hyp(g.x + g.vx * 0.15 - x, g.z + g.vz * 0.15 - z)); for (const [a, b] of COL) if (hyp(a - x, b - z) < 0.9) v += 1; return v; }, 0.1, 2.1); if (H.some(g => hyp(g.x - p.x, g.z - p.z) < 1.7) && p.cd <= 0 && chance(w, p, dt, 2.6 * p.k)) I.a = 1; return I; },
  });

  // ---------- Olha a pressão ----------
  fab('caldeira', {
    n: 'Olha a pressão', d: 'Segure para subir a pressão, solte para baixar. Fique na faixa verde ou a caldeira explode.', ic: 'speedometer', dur: 60, stick: 0, nc: 1, b: ['Segurar', ''], duel: 1, seg: 1,
    spawn(w, p, k, m) { fila(p, k, m, 1.7, 10.2, 1.2); p.a = 0; p.sc = 100; p.g = 0.5; p.gv = 0; }, init(w) { w.D = { a: w.r() * TAU, b: w.r() * TAU }; },
    zn(w, t) { t = Math.max(0, t); const f = (0.62 * t + 0.0085 * t * t) * w.hd; return [0.5 + 0.27 * Math.sin(f + w.D.a) * Math.min(1, t / 3) + 0.1 * Math.sin(f * 2.3 + w.D.b) * Math.min(1, t / 3), Math.max(0.085, 0.19 - t * 0.0024)]; },
    move(w, p, dt, I) { p.vx = p.vz = 0; p.gr = 1; p.y = 0; if (w.t < 0 || w.end) return; p.gv = cl(p.gv + (I.h ? 2.5 : -2.2) * dt, -0.85, 0.85); p.g += p.gv * dt; if (p.g < 0 || p.g > 1) { p.g = cl(p.g, 0, 1); p.gv = 0; } p.ds = I.h ? 0.12 : 0; const [c, h] = this.zn(w, w.t), ok = Math.abs(p.g - c) < h + 0.02; p.ho = ok ? 0 : 1; if (w.t > 1.6) p.sc = ok ? Math.min(100, p.sc + 7 * dt) : p.sc - (25 + 0.6 * w.t) * dt; if (p.sc <= 0) { p.sc = 0; p.vy = 11; p.gr = 0; w.fx.push(['boom', p.x, 0.9, p.z]); die(w, p); } },
    score: (w, p) => p.al ? 9000 + Math.round(p.sc) : Math.round(p.out * 100), live: (w, p) => p.al ? Math.round(p.sc) + '%' : 'fora',
    bot(w, p) { const I = Z(), m = p.m; if (w.t > (m.n || 0)) { m.n = w.t + 0.07 + (1 - p.k) * 0.16; const c = this.zn(w, w.t - (1 - p.k) * 0.32)[0] + (w.rr() - 0.5) * (1.02 - p.k) * 0.3; m.h = p.g + p.gv * 0.24 < c ? 1 : 0; } I.h = m.h || 0; return I; },
  });

  // ---------- Tiro ao pato: um atira, os outros atravessam ----------
  fab('pato', {
    n: 'Tiro ao pato', d: 'Uma pessoa mira da torre. As outras correm de muro em muro até a saída. Com pouca gente, dá para aguentar um tiro.', ic: 'binoculars', cat: 'um', kind: 'race', dur: 36, min: 3, hp: 2, sp: 3.3, b: ['', 'Atirar'], bO: ['Pular', 'Correr'], ZF: -9.4, CD: [1, 1, 1, 1.4, 1.05, 0.52, 1.25, 1.5, 1.05],
    spawn(w, p, k, m) { fila(p, k, m, 1, 6.4, 5.1); p.a = Math.PI; },
    init(w) { const C = []; for (let r = 0; r < 6; r++) { const o = w.r() * 1.6 - 0.8; for (const x of r % 2 ? [-2.1, 1.5] : [-2.9, 0.2, 3]) C.push([cl(x + o, -3.3, 3.3), 3 - r * 2.15]); } w.D = { C }; w.K.sh = null; const p = w.P[w.one]; p.x = 0; p.z = 1; p.y = 5; p.s = 0.01; if (w.m > 5) w.L.forEach(i => { w.P[i].hp = 1; }); p.hp = 9; },
    need: w => [1, 1, 1, 1, 2, 2, 2, 3, 3][w.m], co: (w, x, z) => w.D.C.some(c => Math.abs(x - c[0]) < 0.86 && z > c[1] && z < c[1] + 1.05), wall(w, p) { p.x = cl(p.x, -4, 4); p.z = Math.min(p.z, 5.6); for (const [x, z] of w.D.C) { if (p.y > 0.75 || Math.abs(p.x - x) > 0.8 + RAD * 0.6 || Math.abs(p.z - z) > 0.2 + RAD) continue; const a = 0.2 + RAD - Math.abs(p.z - z), b = 0.8 + RAD * 0.6 - Math.abs(p.x - x); if (b < a) p.x += p.x > x ? b : -b; else p.z += p.z > z ? a : -a; } },
    act(w, p) { p.cd = 1.7; p.ds = 0.22; p.vx = Math.sin(p.a) * 9.5; p.vz = Math.cos(p.a) * 9.5; w.fx.push(['dash', p.x, p.y, p.z, p.i]); },
    move(w, p, dt, I) { if (p.i !== w.one) { walk(w, p, dt, I); if (p.al) bump(w, p); return; } p.y = 5; p.gr = 1; p.vx = I.x * 7.5; p.vz = I.z * 7.5; p.x = cl(p.x + p.vx * dt, -4.2, 4.2); p.z = cl(p.z + p.vz * dt, this.ZF, 5.4); if ((I.a || I.j) && p.cd <= 0 && w.t > 0.8 && !w.end) { p.cd = DEF.pato.CD[w.m]; send(w, 's', Math.round(p.x * 100), Math.round(p.z * 100)); } },
    on(w, e) { if (e[0] !== 's') return; const x = e[1] / 100, z = e[2] / 100; w.K.sh = [w.t, x, z]; w.fx.push(['shot', x, 0.4, z], ['hit', x, 0.2, z]); for (const i of w.L) { const q = w.P[i]; if (i === w.one || !q.own || !q.al || q.fin || q.inv > 0 || hyp(q.x - x, q.z - z) > 0.62 || this.co(w, q.x, q.z)) continue; q.hp--; if (q.hp <= 0) { q.vy = 8; q.vz = 6; w.fx.push(['splat', q.x, 0.7, q.z, i]); die(w, q); } else { knock(w, q, (w.rr() - 0.5) * 3, 5, 3.5, 0.4); q.inv = 1.3; } } },
    each(w, p) { if (p.i !== w.one && !p.fin && p.z <= this.ZF) { p.fin = w.t; w.fx.push(['coin', p.x, 1, p.z, p.i]); } }, prog: (w, p) => 5.1 - p.z, ok: w => w.L.filter(i => i !== w.one && w.P[i].fin).length, over(w) { return w.L.every(i => i === w.one || w.P[i].fin || !w.P[i].al); },
    score(w, p) { const v = this.ok(w) >= this.need(w); return p.i === w.one ? (v ? 10 : 1000) : p.fin ? 1000 : v ? 400 : 300; }, live: (w, p) => p.i === w.one ? 'mira' : p.fin ? 'passou' : p.al ? '♥'.repeat(Math.max(0, p.hp)) : 'fora',
    bot(w, p, dt) {
      const m = p.m; if (p.i === w.one) { let b = null, bv = INF; for (const i of w.L) { const q = w.P[i]; if (i === p.i || !q.al || q.fin) continue; const v = q.z * 0.5 + hyp(q.x - p.x, q.z - p.z) * 0.6 + (this.co(w, q.x, q.z) ? 5 : 0) + (q.inv > 0 ? 4 : 0) + (m.t === i ? -0.8 : 0); if (v < bv) { bv = v; b = q; } } if (!b) return Z(); m.t = b.i; const e = (1 - p.k) * 0.9; if (w.t > (m.n || 0)) { m.n = w.t + 0.5; m.ex = (w.rr() - 0.5) * e * 2; m.ez = (w.rr() - 0.5) * e * 2; } const x = b.x + b.vx * 0.1 + m.ex, z = b.z + b.vz * 0.1 + m.ez, I = go(p, x, z, 0.12), d = hyp(x - p.x, z - p.z); if (d < 0.8) { I.x *= d / 0.8; I.z *= d / 0.8; } if (d < 0.34 && !this.co(w, b.x, b.z) && b.inv <= 0 && chance(w, p, dt, 3 + p.k * 4)) I.a = 1; return I; }
      const s = w.K.sh, safe = this.co(w, p.x, p.z), g = w.P[w.one], hot = hyp(g.x - p.x, g.z - p.z) < 1.7; if (m.tg == null || (safe && w.t > (m.w || 0) && (!hot || (s && w.t - s[0] < 0.3) || w.t > m.w + 1.2 + (p.i * 0.37 % 1)))) { const nx = w.D.C.filter(c => c[1] < p.z - 1.2).sort((a, b) => (b[1] - a[1]) * 1.1 + Math.abs(a[0] - p.x) - Math.abs(b[0] - p.x))[0]; m.tg = nx ? [nx[0] + ((p.ix % 3) - 1) * 0.35, nx[1] + 0.62] : [p.x, this.ZF - 1]; m.w = w.t + 0.5 + (1 - p.k) * 1.1 * w.rr(); } const I = go(p, m.tg[0], m.tg[1], 0.12); for (const c of w.D.C) { const dx = p.x - c[0], dz = p.z - c[1]; if (Math.abs(dx) > 1.3 || dz < -0.5 || dz > 0.85 || m.tg[1] > c[1] - 0.3) continue; if (Math.abs(dx) >= 1.02) { I.x = 0; I.z = -1; } else { const sd = c[0] > 2.6 ? -1 : c[0] < -2.6 ? 1 : m.tg[0] >= c[0] ? 1 : -1; I.x = sd; I.z = 0; } } if (!safe && hot && p.cd <= 0 && chance(w, p, dt, 2.4 * p.k)) I.a = 1; return I;
    },
  });

  // ---------- Entulho: não deixe o seu pilar afundar ----------
  const SL = [[0, 0]].concat([0, 1, 2, 3, 4, 5].map(k => [Math.sin(k / 6 * TAU) * 0.95, Math.cos(k / 6 * TAU) * 0.95]));
  fab('entulho', {
    n: 'Entulho', d: 'Cai sucata no seu pilar e ele afunda. Vire para alguém e aperte Jogar perto de uma caixa. Com sete, desaba.', ic: 'stack', dur: 62, sp: 4.2, fall: -9, nc: 1, b: ['Pular', 'Jogar'], duel: 1, SL, PR: 1.55, bits,
    ce(w, p) { const a = p.ix / w.m * TAU + (w.m === 2 ? Math.PI / 2 : 0.5), r = [0, 0, 2.5, 2.7, 2.9, 3.3, 3.8, 4.3, 4.8][w.m]; return [Math.sin(a) * r, Math.cos(a) * r]; }, hy: (w, p) => -0.36 * bits(p.ca || 0), spawn(w, p) { const [x, z] = this.ce(w, p); p.x = x; p.z = z; p.ca = 0; p.hy = 0; p.a = Math.atan2(-x, -z); },
    init(w) { const D = []; let t = 1.6; while (t < 62) { D.push([t, Math.floor(w.r() * 7)]); t += Math.max(1, 3 - t * 0.035) / w.hd; } w.D = { D }; w.K.F = []; },
    slot(w, p, s) { for (let k = 0; k < 7; k++) { const j = (s + k * 3) % 7; if (!((p.ca || 0) >> j & 1)) return j; } return -1; }, ground(w, x, z, p) { const [a, b] = this.ce(w, p); return !p.dz && hyp(x - a, z - b) < this.PR ? p.hy : null; },
    cai(w, p, s) { const j = this.slot(w, p, s); if (j < 0) return; p.ca = (p.ca || 0) | 1 << j; const [a, b] = this.ce(w, p), x = a + SL[j][0], z = b + SL[j][1]; w.fx.push(['splat', x, p.hy + 0.4, z]); if (hyp(p.x - x, p.z - z) < 0.5 && p.y < p.hy + 1.2) knock(w, p, (a - x) * 1.5, 3, (b - z) * 1.5, 0.7); },
    on(w, e) { if (e[0] !== 'j') return; const [, f, t, s] = e; w.K.F.push([w.t, f, t, s]); if (w.K.F.length > 12) w.K.F.shift(); if (w.P[t].own) (w.P[t].m.ch = w.P[t].m.ch || []).push([w.t + 0.75, s]); },
    act(w, p) { p.cd = 0.2; const [a, b] = this.ce(w, p); let s = -1, bd = 1; for (let k = 0; k < 7; k++) if (p.ca >> k & 1) { const d = hyp(p.x - a - SL[k][0], p.z - b - SL[k][1]); if (d < bd) { bd = d; s = k; } } if (s < 0) return; let t = null, bv = -INF; for (const i of w.L) { const q = w.P[i]; if (i === p.i || !q.al) continue; const [x, z] = this.ce(w, q), v = Math.cos(ang(p, x, z) - p.a); if (v > bv) { bv = v; t = i; } } if (t == null) return; p.ca &= ~(1 << s); p.cd = 0.42; w.fx.push(['dash', p.x, p.y, p.z, p.i]); send(w, 'j', p.i, t, s); },
    each(w, p, dt) { solto(p); p.hy += (this.hy(w, p) - p.hy) * Math.min(1, dt * 5); for (const [t, s] of w.D.D) if (w.t >= t && w.t - dt < t) this.cai(w, p, (s + p.ix) % 7); const C = p.m.ch; if (C) for (let i = C.length - 1; i >= 0; i--) if (w.t >= C[i][0]) { this.cai(w, p, C[i][1]); C.splice(i, 1); } if (bits(p.ca) >= 7 && !p.dz) { p.dz = 1; w.fx.push(['stomp', p.x, p.y, p.z]); } if (p.dz && w.t > 0) { p.gr = 0; if (p.y < p.hy - 2) die(w, p); } },
    score: (w, p) => p.al ? 9000 - bits(p.ca || 0) * 10 : Math.round(p.out * 100), live: (w, p) => p.al ? bits(p.ca || 0) + '/7' : 'fora',
    bot(w, p) { const m = p.m, [a, b] = this.ce(w, p), nx = w.D.D.find(q => q[0] > w.t), sh = nx && nx[0] - w.t < 0.2 + p.k * 0.5 ? this.slot(w, p, (nx[1] + p.ix) % 7) : -1; if (sh >= 0 && hyp(p.x - a - SL[sh][0], p.z - b - SL[sh][1]) < 0.7) { const r = hyp(SL[sh][0], SL[sh][1]) || 1; return go(p, a - SL[sh][0] / r * 0.7, b - SL[sh][1] / r * 0.7, 0.1); } if (w.t < (m.w || 0)) return Z(); let s = -1, bd = INF; for (let k = 0; k < 7; k++) if (p.ca >> k & 1) { const d = hyp(p.x - a - SL[k][0], p.z - b - SL[k][1]); if (d < bd) { bd = d; s = k; } } if (s < 0) return go(p, a, b, 0.3); if (bd > 0.7) return go(p, a + SL[s][0] * 0.55, b + SL[s][1] * 0.55, 0.12); const L = w.L.filter(i => i !== p.i && w.P[i].al).map(i => [bits(w.P[i].ca || 0) + w.rr() * 0.9, i]).sort((x, y) => y[0] - x[0]).map(x => x[1]); if (L.length && p.cd <= 0) { const q = w.P[w.rr() < p.k ? L[0] : L[Math.floor(w.rr() * L.length)]], [x, z] = this.ce(w, q); p.a = ang(p, x, z); m.w = w.t + 0.35 + (1 - p.k) * 0.9 * w.rr(); const I = Z(); I.a = 1; return I; } return Z(); },
  });

  M.FAB = FAB; if (N_) module.exports = M;
})(typeof self !== 'undefined' ? self : this);
