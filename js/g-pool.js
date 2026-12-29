/* Rolê — Sinuca e Bola 9 Roleta. A física roda igual no servidor e em cada tela:
   passo fixo e só soma, multiplicação, divisão e raiz, que dão o mesmo resultado em qualquer navegador.
   Medidas em centímetros; no estado, as posições são inteiros em centésimos de centímetro. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, Gun = N_ ? require('./g-bar.js').Gun : root.RMGun, { define, ri, rnd, pick, shuffle, ev, alive, win, teams, side, COMMON } = C;
  const LX = 200, LY = 100, R = 2.75, DT = 1 / 400, MU = 0.2 * 980, MR = 0.021 * 980, EB = 0.95, EC = 0.76, CM = 8.6, SM = 6.4; // CM e SM: meia-boca das caçapas do canto e do meio
  const PK = [[-1.6, -1.6, 7.4], [100, -3.4, 6], [201.6, -1.6, 7.4], [-1.6, 101.6, 7.4], [100, 103.4, 6], [201.6, 101.6, 7.4]], JAW = [[CM, 0], [100 - SM, 0], [100 + SM, 0], [LX - CM, 0], [CM, LY], [100 - SM, LY], [100 + SM, LY], [LX - CM, LY], [0, CM], [0, LY - CM], [LX, CM], [LX, LY - CM]];
  const SPOT = [150, 50], HEAD = 50;

  class Sim {
    // b: [[x, y] | null] em centésimos; t: [dx, dy, força 1..100, efeito lateral -100..100, efeito vertical -100..100]
    constructor(b, t) {
      this.t = 0; this.B = []; this.pot = []; this.first = -1; this.rail = 0; this.log = []; b.forEach((q, i) => { if (q) this.B.push({ i, x: q[0] / 100, y: q[1] / 100, vx: 0, vy: 0, sx: 0, sy: 0, z: 0, on: 1, mv: 0 }); });
      const c = this.B.find(q => q.i === 0), l = Math.sqrt(t[0] * t[0] + t[1] * t[1]) || 1, dx = t[0] / l, dy = t[1] / l, q = t[2] / 100, v = 28 + 270 * q + 330 * q * q; if (c) { c.vx = dx * v; c.vy = dy * v; const k = t[4] / 100 * (t[4] > 0 ? 1.15 : 1.35); c.sx = c.vx * k; c.sy = c.vy * k; c.z = t[3] / 100 * v; c.mv = 1; }
    }
    get done() { return this.t > 24 || !this.B.some(q => q.on && q.mv); }
    step() {
      const B = this.B, n = B.length; this.t += DT;
      for (const q of B) {
        if (!q.on || !q.mv) continue; const ux = q.vx - q.sx, uy = q.vy - q.sy, u = Math.sqrt(ux * ux + uy * uy);
        if (u > MU * DT * 3.5) { const a = MU * DT / u; q.vx -= ux * a; q.vy -= uy * a; q.sx += ux * a * 2.5; q.sy += uy * a * 2.5; } // escorregando
        else { const vx = (5 * q.vx + 2 * q.sx) / 7, vy = (5 * q.vy + 2 * q.sy) / 7, v = Math.sqrt(vx * vx + vy * vy), d = MR * DT; if (v <= d * 1.5) { q.vx = q.vy = q.sx = q.sy = q.z = 0; q.mv = 0; continue; } const f = (v - d) / v; q.vx = q.sx = vx * f; q.vy = q.sy = vy * f; } // rolando
        q.z -= q.z * 0.5 * DT; q.x += q.vx * DT; q.y += q.vy * DT;
      }
      for (let i = 0; i < n; i++) { const a = B[i]; if (!a.on) continue; for (let j = i + 1; j < n; j++) { const b = B[j]; if (!b.on || (!a.mv && !b.mv)) continue; const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 < 4 * R * R) this.hit(a, b, dx, dy, d2); } }
      for (const q of B) if (q.on && q.mv) this.edge(q);
    }
    hit(a, b, dx, dy, d2) {
      // volta ao instante exato do toque, para o corte sair certo
      const wx = b.vx - a.vx, wy = b.vy - a.vy, A = wx * wx + wy * wy, Bq = dx * wx + dy * wy; let t = 0; if (Bq >= 0 || A < 1e-9) { const d = Math.sqrt(d2) || 1e-6, o = (2 * R - d) / 2 / d; a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o; return; }
      const D = Bq * Bq - A * (d2 - 4 * R * R); t = (Bq + Math.sqrt(D > 0 ? D : 0)) / A; if (t > DT * 1.5) t = DT * 1.5; if (t < 0) t = 0; a.x -= a.vx * t; a.y -= a.vy * t; b.x -= b.vx * t; b.y -= b.vy * t;
      let nx = b.x - a.x, ny = b.y - a.y; const d = Math.sqrt(nx * nx + ny * ny) || 1e-6; nx /= d; ny /= d; const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, J = vn * (1 + EB) / 2; a.vx -= J * nx; a.vy -= J * ny; b.vx += J * nx; b.vy += J * ny; a.mv = b.mv = 1;
      a.x += a.vx * t; a.y += a.vy * t; b.x += b.vx * t; b.y += b.vy * t; if (this.first < 0 && (a.i === 0 || b.i === 0)) this.first = a.i === 0 ? b.i : a.i; if (vn > 8) this.log.push([this.t, 'b', vn]);
    }
    bounce(q, nx, ny) { // tabela com normal (nx, ny) apontando para dentro
      const vn = q.vx * nx + q.vy * ny; if (vn >= 0) return; const tx = -ny, ty = nx, vt = (q.vx * tx + q.vy * ty) * 0.93 + q.z * 0.2, sn = q.sx * nx + q.sy * ny, st = (q.sx * tx + q.sy * ty) * 0.9, w = -vn * EC, s = -sn * 0.25; q.vx = nx * w + tx * vt; q.vy = ny * w + ty * vt; q.sx = nx * s + tx * st; q.sy = ny * s + ty * st; q.z *= 0.55; if (this.first >= 0) this.rail++; if (-vn > 12) this.log.push([this.t, 'c', -vn]);
    }
    edge(q) {
      for (const p of PK) { const x = q.x - p[0], y = q.y - p[1]; if (x * x + y * y < p[2] * p[2]) return this.drop(q, p); }
      if (q.x > R && q.x < LX - R && q.y > R && q.y < LY - R) return; const mx = q.y < CM || q.y > LY - CM, my = q.x < CM || q.x > LX - CM || (q.x > 100 - SM && q.x < 100 + SM);
      if (!mx) { if (q.x < R) { q.x = R; this.bounce(q, 1, 0); } else if (q.x > LX - R) { q.x = LX - R; this.bounce(q, -1, 0); } } if (!my) { if (q.y < R) { q.y = R; this.bounce(q, 0, 1); } else if (q.y > LY - R) { q.y = LY - R; this.bounce(q, 0, -1); } }
      if (mx || my) for (const j of JAW) { const x = q.x - j[0], y = q.y - j[1], d2 = x * x + y * y; if (d2 < R * R && d2 > 0) { const d = Math.sqrt(d2); q.x = j[0] + x / d * R; q.y = j[1] + y / d * R; this.bounce(q, x / d, y / d); } }
      if (q.x < -2 || q.y < -2 || q.x > LX + 2 || q.y > LY + 2) { let b = PK[0], m = 1e9; for (const p of PK) { const x = q.x - p[0], y = q.y - p[1], d = x * x + y * y; if (d < m) { m = d; b = p; } } this.drop(q, b); }
    }
    drop(q, p) { q.on = 0; q.mv = 0; q.px = p[0]; q.py = p[1]; this.pot.push(q.i); this.log.push([this.t, 'p', q.i]); }
    run() { while (!this.done) this.step(); return this; }
    out(n) { const o = Array(n).fill(null); this.B.forEach(q => { if (q.on) o[q.i] = [Math.round(q.x * 100), Math.round(q.y * 100)]; }); return o; }
  }

  // ---------- Mesa ----------
  const RX = (R * 2 + 0.06) * 0.8661, RY = R * 2 + 0.08;
  // formação: colunas com o número de bolas de cada uma, a partir da marca
  const rack = cols => { const o = []; cols.forEach((n, c) => { for (let k = 0; k < n; k++) o.push([Math.round((SPOT[0] + c * RX) * 100), Math.round((SPOT[1] + (k - (n - 1) / 2) * RY) * 100)]); }); return o; };
  const clear = (b, x, y, skip) => x >= R && x <= LX - R && y >= R && y <= LY - R && b.every((q, i) => !q || i === skip || (q[0] / 100 - x) ** 2 + (q[1] / 100 - y) ** 2 > (2 * R + 0.02) ** 2);
  const spot = (b, i, X = SPOT[0], Y = SPOT[1]) => { for (let k = 0; k < 90; k++) for (const s of [1, -1]) { const x = X + s * k * 0.7; if (clear(b, x, Y, i)) { b[i] = [Math.round(x * 100), Math.round(Y * 100)]; return; } } };
  const cue0 = S => { const y = SPOT[1]; for (let k = 0; k < 40; k++) for (const s of [1, -1]) if (clear(S.b, HEAD, y + s * k, 0)) return [HEAD * 100, Math.round((y + s * k) * 100)]; return [HEAD * 100, y * 100]; };
  // valida e executa a tacada; devolve a simulação ou null
  function shoot(S, p, a) {
    const f = v => Number.isFinite(v), v = [a.dx, a.dy, a.f, a.sx || 0, a.sy || 0].map(x => Math.round(+x)); if (!v.every(f) || (!v[0] && !v[1]) || Math.abs(v[0]) > 1e6 || Math.abs(v[1]) > 1e6) return null; v[2] = Math.max(1, Math.min(100, v[2])); v[3] = Math.max(-100, Math.min(100, v[3])); v[4] = Math.max(-100, Math.min(100, v[4]));
    if (S.ph.bih && a.x != null) { const x = Math.round(+a.x), y = Math.round(+a.y); if (!f(x) || !f(y) || !clear(S.b, x / 100, y / 100, 0) || (S.ph.brk && x > HEAD * 100 + 1)) return null; S.b[0] = [x, y]; } if (!S.b[0]) S.b[0] = cue0(S);
    S.log.forEach(e => { if (e[1] === 'tac') e[3] = 0; }); const s = new Sim(S.b, v).run(), n = S.b.length, ms = Math.round(Math.min(9000, 420 + s.t * 1000 / SPD)); ev(S, 'tac', p, S.b.map(q => q || 0), v, ms); S.b = s.out(n); if (s.pot.length) ev(S, 'pot', p, s.pot.slice()); return s;
  }
  const SPD = 1.45; // a tela passa a tacada um pouco acelerada

  // ---------- Bot ----------
  const seg = (b, x1, y1, x2, y2, skip) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1; return b.every((q, i) => { if (!q || skip.includes(i)) return true; const x = q[0] / 100, y = q[1] / 100, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / L)); return (x1 + dx * t - x) ** 2 + (y1 + dy * t - y) ** 2 > (2 * R - 0.05) ** 2; }); };
  const gauss = S => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(S); return (s - 3) / 0.7; };
  function plan(b, on, cue) { // bolas permitidas x caçapas, da mais fácil para a mais difícil
    const o = [], [cx, cy] = cue; on.forEach(i => { const tx = b[i][0] / 100, ty = b[i][1] / 100; PK.forEach((p, k) => { const px = p[0] + (k % 3 === 0 ? 3 : k % 3 === 2 ? -3 : 0), py = p[1] + (k < 3 ? 3 : -3), ax = px - tx, ay = py - ty, d2 = Math.hypot(ax, ay) || 1, gx = tx - ax / d2 * 2 * R, gy = ty - ay / d2 * 2 * R, bx = gx - cx, by = gy - cy, d1 = Math.hypot(bx, by) || 0.1, cut = (ax * bx + ay * by) / d1 / d2; if (cut < 0.25) return; if (k % 3 === 1 && Math.abs(ay) / d2 < 0.45) return; if (!clear(b.map((q, j) => j === 0 ? null : q), gx, gy, i) || !seg(b, cx, cy, gx, gy, [0, i]) || !seg(b, tx, ty, px, py, [0, i])) return; o.push({ i, dx: bx, dy: by, v: cut * cut * 1.4 - d1 / 190 - d2 / 130, p: Math.max(16, Math.min(78, 13 + (d1 * 0.16 + d2 * 0.26) / Math.max(0.42, cut))) }); }); }); return o.sort((x, y) => y.v - x.v);
  }
  function botShot(S, lv, on, good) {
    const h = S.ph, er = [0, 0.03, 0.0115, 0.0035][lv], tune = (dx, dy, p, sy = 0) => { const l = Math.hypot(dx, dy) || 1, e = gauss(S) * er, x = dx / l, y = dy / l; return { t: 'tac', dx: Math.round((x - y * e) * 1e5), dy: Math.round((y + x * e) * 1e5), f: Math.round(p), sx: 0, sy }; };
    let cue = S.b[0] ? [S.b[0][0] / 100, S.b[0][1] / 100] : null, ps = null; if (h.brk && S.cfg.mode !== 'vez') { const y = 50 + (rnd(S) - 0.5) * 30; ps = clear(S.b, 46, y, 0) ? [46, y] : null; const c = ps || cue0(S).map(v => v / 100), a = tune(SPOT[0] - c[0], SPOT[1] - c[1], 88 + rnd(S) * 12); return ps ? { ...a, x: Math.round(c[0] * 100), y: Math.round(c[1] * 100) } : a; }
    let L = []; if (h.bih) { for (let k = 0; k < [0, 8, 30, 60][lv]; k++) { const c = [R + rnd(S) * ((h.brk ? HEAD : LX - R) - R), R + rnd(S) * (LY - 2 * R)]; if (!clear(S.b, c[0], c[1], 0)) continue; const q = plan(S.b, on, c)[0]; if (q) L.push({ ...q, c }); } L.sort((x, y) => y.v - x.v); if (!L.length && !cue) cue = cue0(S).map(v => v / 100); } if (!L.length && cue) L = plan(S.b, on, cue);
    const mk = q => { const a = tune(q.dx, q.dy, q.p, lv > 1 ? pick(S, [0, 0, -35, 30]) : 0); if (q.c) { a.x = Math.round(q.c[0] * 100); a.y = Math.round(q.c[1] * 100); } return a; }, tryIt = a => { const b = S.b.map(q => q && q.slice()); if (a.x != null) b[0] = [a.x, a.y]; if (!b[0]) b[0] = cue0(S); const s = new Sim(b, [a.dx, a.dy, a.f, a.sx, a.sy]).run(); return good(s); };
    if (L.length && lv === 1) return mk(L[Math.min(L.length - 1, ri(S, 2))]); let best = null, bv = -1e9; const cand = L.slice(0, lv === 3 ? 5 : 2).map(mk);
    if (cue && (!L.length || L[0].v < -0.5)) for (let k = 0; k < (lv === 3 ? 26 : 10); k++) { const i = pick(S, on), a = k % 2 ? rnd(S) * 6.283 : Math.atan2(S.b[i][1] / 100 - cue[1], S.b[i][0] / 100 - cue[0]) + (rnd(S) - 0.5) * 0.12; cand.push(tune(Math.cos(a), Math.sin(a), 28 + rnd(S) * 40)); } // sem jogada fácil: procura uma defesa que não seja falta
    for (const a of cand) { const v = tryIt(a) + rnd(S) * 0.5; if (v > bv) { bv = v; best = a; } } return best || mk({ dx: 1, dy: rnd(S) - 0.5, p: 40 });
  }
  const onBall = S => { for (let i = 1; i < S.b.length; i++) if (S.b[i]) return i; return -1; }, left = S => S.b.map((q, i) => q && i ? i : 0).filter(Boolean);
  const FT = { branca: 'A branca caiu', nada: 'Não acertou nenhuma bola', errada: 'Acertou a bola errada primeiro' };
  const foulOf = (s, ok) => s.pot.includes(0) ? 'branca' : s.first < 0 ? 'nada' : ok(s.first) ? '' : 'errada';
  const nine = (S, k) => { const m = k === 9 ? [1, 2, 3, 2, 1] : k === 7 ? [1, 2, 1, 2, 1] : [1, 2, 1, 1], P = rack(m), b = Array(10).fill(null), o = shuffle(S, Array.from({ length: k - 2 }, (_, i) => i + 2)), mid = k === 9 ? 4 : 3; P.forEach((q, i) => { b[i === 0 ? 1 : i === mid ? 9 : o.pop()] = q; }); b[0] = [HEAD * 100, 5000]; return b; };
  const turnEv = (S, p, h) => { S.turn = p; ev(S, 'turn', p); S.ph = { k: 'tac', ...h }; };

  // ====================== SINUCA ======================
  const COMP = S => S.cfg.mode === 'oito', grupo = i => i === 8 ? 0 : i < 8 ? 1 : 2, sd = (S, p) => S.tm ? S.tm[p] : p;
  const mine8 = (S, p) => { const g = S.gp[sd(S, p)], L = left(S); if (!g) return L.filter(i => i !== 8); const o = L.filter(i => grupo(i) === g); return o.length ? o : [8]; };
  const legal = (S, p) => { const m = S.cfg.mode; if (m === 'oito') return mine8(S, p); if (m === 'mata') return left(S); const o = onBall(S); return o < 0 ? [] : [o]; };
  function arma(S) {
    const m = S.cfg.mode; S.rodada++; S.round = S.rodada; S.gp = [0, 0]; if (m === 'nove') S.b = nine(S, 9);
    else if (m === 'vez') { S.b = Array(8).fill(null); S.b[0] = [HEAD * 100, 4000]; [[1, 150, 30], [2, 50, 27], [3, 50, 73], [4, 62, 50], [5, 100, 50], [6, 138, 50], [7, 182, 50]].forEach(([i, x, y]) => { S.b[i] = [x * 100, y * 100]; }); }
    else { const P = rack([1, 2, 3, 4, 5]), o = shuffle(S, [2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14]), b = Array(16).fill(null); P.forEach((q, i) => { b[i === 0 ? 1 : i === 4 ? 8 : i === 10 ? 15 : o.pop()] = q; }); b[0] = [HEAD * 100, 5000]; S.b = b; }
    ev(S, 'arma', S.rodada, S.b.map(q => q || 0)); turnEv(S, (S.ini + S.rodada - 1) % S.pl.length, { brk: 1, bih: 1 });
  }
  // na Bola 8 os lados se alternam, cada lado girando os seus
  const nxt = (S, p) => { const n = S.pl.length; if (!S.tm) return (p + 1) % n; const o = S.pl.map((_, i) => i).filter(i => S.tm[i] !== S.tm[p]); const t = S.tm[o[0]]; S.vz[t] = (S.vz[t] + 1) % o.length; return o[S.vz[t]]; };
  function wonRack(S, p) { S.sc[sd(S, p)]++; ev(S, 'mesa', p); if (S.sc[sd(S, p)] >= S.cfg.mel) return win(S, p, 'mesas'); if (S.last) return fecha(S); arma(S); }
  function fecha(S) { const v = S.pl.map((q, p) => pts(S, p)), m = Math.max(...v), w = v.map((x, i) => x === m ? i : -1).filter(i => i >= 0); win(S, w.length === 1 || (S.tm && w.every(i => S.tm[i] === S.tm[w[0]])) ? w[0] : -1, S.last ? 'tempo' : 'pontos'); }
  const pts = (S, p) => { const m = S.cfg.mode; if (m === 'mata' || m === 'vez') return S.pl[p].pt; const o = S.sc[sd(S, p)] * 100; return m === 'oito' && S.gp[sd(S, p)] ? o + 7 - left(S).filter(i => grupo(i) === S.gp[sd(S, p)]).length : o; };
  const SIN = define({
    id: 'sinuca', n: 'Sinuca', ic: 'circles-three', min: 2, max: 6, tag: 'Mesa de boteco com física de verdade', col: '#0d6b4f',
    modes: [{ k: 'oito', n: 'Bola 8', d: 'Lisas contra listradas. Limpe as suas e mate a 8. Com 3 ou mais, em times.', ic: 'circles-three' }, { k: 'vez', n: 'Brasileira', d: 'Sete bolas, cada uma vale o seu número. Acerte sempre a bola da vez.', ic: 'flag' }, { k: 'nove', n: 'Bola 9', d: 'Sempre a menor primeiro. Quem derrubar a 9 leva a mesa.', ic: 'target' }, { k: 'mata', n: 'Mata-mata', d: 'Quinze bolas, vale qualquer uma. Quem matar mais ganha.', ic: 'skull' }],
    schema: [['Partida', [{ k: 'mel', l: 'Mesas para vencer (Bola 8 e Bola 9)', o: [1, 2, 3, 5], d: 1, f: 'n' }, { k: 'mira', l: 'Linha de mira', o: [0, 1, 2], d: 2, f: 'mira', h: 'A longa mostra também para onde vai a bola acertada.' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Uma mesa', d: 'Mira completa, 30 s por tacada.', c: {} }, serio: { n: 'Sem moleza', d: 'Mira curta e melhor de 3.', c: { mira: 1, mel: 2 } }, raiz: { n: 'Raiz', d: 'Sem linha de mira.', c: { mira: 0 } } },
    dur: { arma: 500, turn: 160, tac: e => e[4], pot: e => 260 + 160 * e[2].length, falta: 1300, grp: 1300, volta: 500, mesa: 1600, win: 1300, last: 1300 },
    create(S) { const n = S.pl.length, m = S.cfg.mode; S.tm = m === 'oito' && n > 2 ? teams(S, 'metade') : null; S.vz = [0, 0]; S.sc = S.tm ? [0, 0] : S.pl.map(() => 0); S.pl.forEach(q => { q.pt = 0; }); S.rodada = 0; S.ini = ri(S, n); arma(S); },
    act(S, p, a) {
      if (a.t !== 'tac') return false; const m = S.cfg.mode, on = legal(S, p), brk = S.ph.brk, had8 = m === 'oito' && on[0] === 8, s = shoot(S, p, a); if (!s) return false; const pot = s.pot.filter(i => i), F = foulOf(s, i => on.includes(i)); let again = false; if (F) ev(S, 'falta', p, F); if (!S.b[0]) S.b[0] = null;
      const back = L => { L.forEach(i => { if (!S.b[i]) spot(S.b, i); }); if (L.length) ev(S, 'volta', L, L.map(i => S.b[i])); };
      if (m === 'oito') {
        const me = sd(S, p); if (pot.includes(8)) { if (brk) back([8]); else return wonRack(S, had8 && !F ? p : nxt(S, p)); } const r = pot.filter(i => i !== 8);
        if (!F && !brk && !S.gp[me] && r.length) { S.gp[me] = grupo(r[0]); S.gp[1 - me] = 3 - S.gp[me]; ev(S, 'grp', p, S.gp[me]); } again = !F && r.some(i => brk || grupo(i) === S.gp[me]);
      }
      if (m === 'nove') { if (pot.includes(9)) { if (!F) return wonRack(S, p); back([9]); } again = !F && pot.length > 0; }
      if (m === 'vez') { if (F) S.pl[p].pt -= Math.max(4, on[0]); else pot.forEach(i => { S.pl[p].pt += i; }); again = !F && pot.length > 0; }
      if (m === 'mata') { if (F) { S.pl[p].pt--; } else S.pl[p].pt += pot.length; again = !F && pot.length > 0; const v = S.pl.map(q => q.pt), t = v.slice().sort((x, y) => y - x); if (left(S).length && t[0] - t[1] > left(S).length) return fecha(S); }
      if (!left(S).length) return fecha(S); if (S.last && !again) return fecha(S); turnEv(S, again ? p : nxt(S, p), { bih: F ? 1 : 0 });
    },
    bot(S, p, lv) { const on = legal(S, p), m = S.cfg.mode; return botShot(S, lv, on, s => { const F = foulOf(s, i => on.includes(i)), pot = s.pot.filter(i => i); if (F) return -5; if (m === 'oito') { if (pot.includes(8)) return on[0] === 8 ? 50 : -50; const g = S.gp[sd(S, p)]; return pot.reduce((v, i) => v + (!g || grupo(i) === g ? 3 : -1), 0); } if (m === 'nove' && pot.includes(9)) return 40; return m === 'vez' ? pot.reduce((v, i) => v + 1 + i, 0) : pot.length * 3; }); },
    auto: (S, p) => SIN.bot(S, p, 2), score: pts, think: () => 9000,
  });
  Object.assign(SIN, { legal, grupo, HOW: { mesas: 'Limpou a mesa', pontos: 'Mais pontos na caçapa', tempo: 'Na frente quando a luz apagou' } });

  // ====================== BOLA 9 ROLETA ======================
  function nova(S, from) { S.rodada++; S.round = S.rodada; S.b = nine(S, S.bol); S.ult = -1; S.seq = 1; ev(S, 'arma', S.rodada, S.b.map(q => q || 0)); let p = from; while (S.pl[p].out) p = (p + 1) % S.pl.length; turnEv(S, p, { brk: 1, bih: 1 }); }
  const prox = (S, p) => { const n = S.pl.length; let q = p; if (S.tm) { for (let k = 1; k <= n * 2; k++) { q = (p + k) % n; if (!S.pl[q].out && S.tm[q] !== S.tm[p]) { const L = S.pl.map((_, i) => i).filter(i => S.tm[i] === S.tm[q] && !S.pl[i].out), t = S.tm[q]; S.vz[t] = (S.vz[t] + 1) % L.length; return L[S.vz[t]]; } } } do q = (q + 1) % n; while (S.pl[q].out); return q; };
  const over = S => { const A = alive(S); return A.length < 2 || (S.tm && new Set(A.map(i => S.tm[i])).size < 2) ? A : null; };
  function rfim(S) { const v = p => S.pl[p].out ? -1 : S.pl[p].vi * 10 - S.pl[p].g, r = S.pl.map((_, p) => p).sort((a, b) => v(b) - v(a)); win(S, v(r[0]) === v(r[1]) && !S.tm ? -1 : r[0], 'tempo'); }
  // aponta para cada um da lista; devolve true se a partida acabou
  const atira = (S, L) => { for (const q of L) { if (S.pl[q].out) continue; Gun.pull(S, q); const A = over(S); if (A) { win(S, A[0], 'ultimo'); return true; } } return false; };
  const ROL = define({
    id: 'roleta', n: 'Bola 9 Roleta', ic: 'skull', min: 2, max: 8, tag: 'Sinuca valendo o gatilho, no estilo Nine-Ball Roulette', col: '#7a1f3d',
    modes: [{ k: 'classica', n: 'Clássica', d: 'Quem mata a 9 escapa. O último que jogou antes puxa o gatilho; se limpou a mesa de uma vez, puxam todos.', ic: 'target' }, { k: 'bruta', n: 'Sem perdão', d: 'Igual à clássica, mas toda falta também puxa o gatilho.', ic: 'skull' }, { k: 'times', n: 'Times', d: 'Dois times. Perdeu a mesa, quem jogou por último no time encara o revólver.', ic: 'users-three' }],
    schema: [['Partida', [{ k: 'bol', l: 'Bolas na mesa', o: [0, 5, 7, 9], d: 0, f: 'auto', h: 'A 9 está sempre lá. Automático usa menos bolas com mais gente.' }, ...Gun.opts(0).map(x => x.k === 'cam' ? { ...x, o: [0, 2, 3, 4, 6], h: 'Uma delas tem a rolha. Automático: 4 câmaras a dois, 3 com até 4 pessoas e 2 com mais.' } : x), { k: 'mira', l: 'Linha de mira', o: [0, 1, 2], d: 2, f: 'mira' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: 'Bolas e câmaras pelo tamanho da mesa.', c: {} }, original: { n: 'Original', d: '9 bolas e 6 câmaras. Noite longa.', c: { bol: 9, cam: 6 } }, morte: { n: 'Morte súbita', d: '5 bolas, 2 câmaras.', c: { bol: 5, cam: 2 } } },
    dur: { arma: 500, turn: 160, tac: e => e[4], pot: e => 260 + 160 * e[2].length, falta: 1300, volta: 500, matou: 1700, gat: 2100, out: 900, win: 1300, last: 1300 },
    create(S) { const n = S.pl.length; S.tm = S.cfg.mode === 'times' && n > 2 ? teams(S, 'metade') : null; S.vz = [0, 0]; S.bol = S.cfg.bol || (n > 4 ? 5 : n > 2 ? 7 : 9); Gun.init(S, S.cfg.cam || (n > 4 ? 2 : n > 2 ? 3 : 4)); S.rodada = 0; nova(S, ri(S, n)); },
    act(S, p, a) {
      if (a.t !== 'tac') return false; const o = onBall(S), brk = S.ph.brk, s = shoot(S, p, a); if (!s) return false; const pot = s.pot.filter(i => i), F = foulOf(s, i => i === o); if (F) ev(S, 'falta', p, F); if (pot.includes(9) && F) { spot(S.b, 9); ev(S, 'volta', [9], [S.b[9]]); }
      if (pot.includes(9) && !F) { const run = S.seq && S.ult < 0, foe = q => q !== p && !S.pl[q].out && !(S.tm && S.tm[q] === S.tm[p]), L = run ? S.pl.map((_, q) => q).filter(foe) : [S.ult]; ev(S, 'matou', p, run ? 1 : 0); if (atira(S, L)) return; if (S.last) return rfim(S); return nova(S, L[0]); }
      if (F && S.cfg.mode === 'bruta') { if (atira(S, [p])) return; } if (F || !pot.length) { if (!S.pl[p].out || S.ult < 0) S.ult = p; if (S.last) return rfim(S); const q = prox(S, p); return turnEv(S, q, { bih: F ? 1 : 0 }); } turnEv(S, p, { bih: 0 });
    },
    bot(S, p, lv) { const o = onBall(S); return botShot(S, lv, [o], s => { const F = foulOf(s, i => i === o), pot = s.pot.filter(i => i); return F ? -5 : pot.includes(9) ? 40 : pot.length * 3; }); },
    auto: (S, p) => ROL.bot(S, p, 2), score: (S, p) => S.pl[p].out ? S.pl[p].o - 100 : S.pl[p].vi * 100 - S.pl[p].g, think: () => 9000,
  });
  Object.assign(ROL, { legal: S => { const o = onBall(S); return o < 0 ? [] : [o]; }, hide: S => ({ h: S.pl.map(() => 0), s: S.stock }), unhide: (S, x) => { S.stock = x.s; }, peek: () => 0, HOW: { ultimo: 'Foi o último em pé na mesa', tempo: 'Estava mais inteiro quando a luz apagou' } });
  const P = { Sim, LX, LY, R, PK, HEAD, CM, SM, DT, SPD, FT, clear, cue0, spot }; if (N_) module.exports = { SIN, ROL, P }; else root.RMPool = P;
})(typeof self !== 'undefined' ? self : this);
