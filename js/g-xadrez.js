/* Rolê — Xadrez para 2: clássico, embaralhado, rei do morro e relâmpago.
   S.bd = 64 letras (casa 0 = a8, 63 = h1; maiúscula = brancas), S.vz = cor da vez (0 brancas), S.bra = quem joga de brancas,
   S.roq = casa das torres que ainda podem rocar [curto B, grande B, curto P, grande P], S.ep = casa do en passant, S.m50 = meios lances sem captura nem peão,
   S.hist = chaves das posições desde o último lance sem volta. O motor trabalha num tabuleiro 0x88 e só existe um, porque tudo é síncrono. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, ev, win, COMMON } = C;
  const LET = '.PNBRQK..pnbrqk', COD = Object.fromEntries([...LET].map((x, i) => [x, i]).filter(x => x[0] !== '.')), a88 = i => i + (i & 56), a64 = s => (s + (s & 7)) >> 1, casa = i => 'abcdefgh'[i & 7] + (8 - (i >> 3)), PRO = { Q: 5, R: 4, B: 3, N: 2 }, VAL = { P: 1, N: 3, B: 3, R: 5, Q: 9, K: 0 }, MORRO = [27, 28, 35, 36];
  const DN = [-33, -31, -18, -14, 14, 18, 31, 33], DB = [-17, -15, 15, 17], DR = [-16, -1, 1, 16], DQ = DB.concat(DR);

  // ---------- Tabelas ----------
  const VM = [0, 100, 320, 332, 500, 960, 0], VE = [0, 122, 308, 332, 525, 965, 0], FA = [0, 0, 1, 1, 2, 4, 0]; // valor no meio-jogo, no final e peso da fase
  const PM = new Int16Array(16 * 128), PE = new Int16Array(16 * 128), Z1 = new Int32Array(16 * 128), Z2 = new Int32Array(16 * 128), ZR1 = new Int32Array(4), ZR2 = new Int32Array(4), ZE1 = new Int32Array(8), ZE2 = new Int32Array(8);
  let sm = 20240607; const zz = () => { sm = (sm + 0x6D2B79F5) | 0; let t = Math.imul(sm ^ (sm >>> 15), sm | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) | 0; }, ZV1 = zz(), ZV2 = zz();
  for (let i = 0; i < 4; i++) { ZR1[i] = zz(); ZR2[i] = zz(); } for (let i = 0; i < 8; i++) { ZE1[i] = zz(); ZE2[i] = zz(); }
  for (let t = 1; t < 7; t++) for (let i = 0; i < 64; i++) {
    const r = i >> 3, c = i & 7, m = Math.abs(c - 3.5) + Math.abs(r - 3.5), ad = 6 - r, cc = 3.5 - Math.abs(c - 3.5); let a = 0, b = 0;
    if (t === 1) { a = ad * 3 + cc * ad * 2.4 - (r === 6 && (c === 3 || c === 4) ? 14 : 0) + (r === 6 && c > 4 ? 6 : 0); b = ad * ad * 3 + ad * 4; }
    if (t === 2) { a = (4 - m) * 9 - (r === 7 ? 6 : 0); b = (4 - m) * 7; }
    if (t === 3) { a = (4 - m) * 4 - (r === 7 ? 10 : 0) + (r === 6 && (c === 1 || c === 6) ? 12 : 0); b = (4 - m) * 4; }
    if (t === 4) { a = (r === 1 ? 20 : 0) + (r === 7 ? cc * 3 : 0); b = r === 1 ? 14 : 0; }
    if (t === 5) { a = (4 - m) * 2 - (r === 7 ? 3 : 0); b = (4 - m) * 6; }
    if (t === 6) { a = r === 7 ? [18, 28, 10, -8, 0, -8, 30, 20][c] : -22 * (7 - r); if (a < -80) a = -80; b = (4 - m) * 10; }
    for (let v = 0; v < 2; v++) { const s = a88(v ? i ^ 56 : i), k = (t | v << 3) * 128 + s, g = v ? -1 : 1; PM[k] = Math.round((a + VM[t]) * g); PE[k] = Math.round((b + VE[t]) * g); Z1[k] = zz(); Z2[k] = zz(); }
  }
  const CEN = new Int8Array(128); for (let i = 0; i < 64; i++) CEN[a88(i)] = Math.max(Math.abs((i & 7) - 3.5), Math.abs((i >> 3) - 3.5)) - 0.5; // distância do rei ao morro

  // ---------- Posição ----------
  const B = new Int8Array(128), RK = new Int32Array(2), RQ = new Int32Array(4), NU = 400, uC = new Int8Array(NU), uI = Array.from({ length: 12 }, () => new Int32Array(NU)), HX = new Float64Array(NU + 200);
  let V = 0, EP = -1, H1 = 0, H2 = 0, MG = 0, EG = 0, FS = 0, M50 = 0, up = 0, hn = 0, REI = false;
  const chv = () => (H1 >>> 0) * 2097152 + (H2 >>> 11);
  const poe = (s, x) => { const k = x * 128 + s; B[s] = x; H1 ^= Z1[k]; H2 ^= Z2[k]; MG += PM[k]; EG += PE[k]; FS += FA[x & 7]; }, tira = s => { const x = B[s], k = x * 128 + s; B[s] = 0; H1 ^= Z1[k]; H2 ^= Z2[k]; MG -= PM[k]; EG -= PE[k]; FS -= FA[x & 7]; };
  function monta(bd, vz, roq, ep, m50, hist, rei) {
    B.fill(0); V = vz; EP = -1; H1 = H2 = MG = EG = FS = up = 0; M50 = m50 | 0; REI = !!rei; RK[0] = RK[1] = -1;
    for (let i = 0; i < 64; i++) if (bd[i] !== '.') { const x = COD[bd[i]]; poe(a88(i), x); if ((x & 7) === 6) RK[x >> 3] = a88(i); }
    for (let i = 0; i < 4; i++) { RQ[i] = roq[i] >= 0 ? a88(roq[i]) : -1; if (RQ[i] >= 0) { H1 ^= ZR1[i]; H2 ^= ZR2[i]; } } if (V) { H1 ^= ZV1; H2 ^= ZV2; } if (ep >= 0) { EP = a88(ep); H1 ^= ZE1[EP & 7]; H2 ^= ZE2[EP & 7]; }
    const L = hist || []; hn = 0; for (let i = 0; i < L.length; i++) HX[i] = L[i]; hn = Math.max(0, L.length - 1); if (!L.length) HX[0] = chv();
  }
  const abre = S => monta(S.bd, S.vz, S.roq, S.ep, S.m50, S.hist, S.cfg.mode === 'rei');
  // a casa s é atacada pela cor v?
  function atac(s, v) {
    const o = v << 3, pd = v ? -16 : 16; let q = s + pd - 1; if (!(q & 0x88) && B[q] === (o | 1)) return true; q = s + pd + 1; if (!(q & 0x88) && B[q] === (o | 1)) return true;
    for (let i = 0; i < 8; i++) { q = s + DN[i]; if (!(q & 0x88) && B[q] === (o | 2)) return true; q = s + DQ[i]; if (!(q & 0x88) && B[q] === (o | 6)) return true; }
    for (let i = 0; i < 8; i++) { const d = DQ[i], t = i < 4 ? 3 : 4; q = s + d; while (!(q & 0x88)) { const x = B[q]; if (x) { if ((x & 8) === o && ((x & 7) === t || (x & 7) === 5)) return true; break; } q += d; } } return false;
  }
  const xeque = () => atac(RK[V], V ^ 1);
  // lance = de | para << 7 | promoção << 14 | tipo << 17 (1 en passant, 2 peão duplo, 3 roque: "para" é a casa da torre)
  const MV = new Int32Array(140 * 256), NT = new Int32Array(140 * 256);
  function gera(n, soCap) {
    const v = V, me = v << 3, ot = me ^ 8, fw = v ? 16 : -16, ul = v ? 7 : 0, ini = v ? 1 : 6;
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; } const x = B[s]; if (!x || (x & 8) !== me) continue; const t = x & 7;
      if (t === 1) {
        const f = s + fw, pr = f >> 4 === ul; if (!B[f]) { if (pr) { MV[n++] = s | f << 7 | 5 << 14; if (!soCap) for (let k = 4; k > 1; k--) MV[n++] = s | f << 7 | k << 14; } else if (!soCap) { MV[n++] = s | f << 7; if (s >> 4 === ini && !B[f + fw]) MV[n++] = s | (f + fw) << 7 | 2 << 17; } }
        for (let d = -1; d < 2; d += 2) { const q = f + d; if (q & 0x88) continue; const c = B[q]; if (c && (c & 8) === ot) { if (pr) for (let k = 5; k > (soCap ? 4 : 1); k--) MV[n++] = s | q << 7 | k << 14; else MV[n++] = s | q << 7; } else if (q === EP) MV[n++] = s | q << 7 | 1 << 17; }
      } else if (t === 2 || t === 6) { const D = t === 2 ? DN : DQ; for (let i = 0; i < 8; i++) { const q = s + D[i]; if (q & 0x88) continue; const c = B[q]; if (!c ? !soCap : (c & 8) === ot) MV[n++] = s | q << 7; } }
      else { const D = t === 3 ? DB : t === 4 ? DR : DQ; for (let i = 0; i < D.length; i++) { const d = D[i]; let q = s + d; while (!(q & 0x88)) { const c = B[q]; if (c) { if ((c & 8) === ot) MV[n++] = s | q << 7; break; } if (!soCap) MV[n++] = s | q << 7; q += d; } } }
    }
    if (!soCap) for (let i = v * 2; i < v * 2 + 2; i++) { // roque, valendo também para a fileira sorteada
      const rs = RQ[i]; if (rs < 0) continue; const ks = RK[v], ln = v ? 0 : 112, kd = ln + (i & 1 ? 2 : 6), rd = ln + (i & 1 ? 3 : 5), lo = Math.min(ks, kd, rs, rd), hi = Math.max(ks, kd, rs, rd); let ok = true;
      for (let q = lo; ok && q <= hi; q++) if (B[q] && q !== ks && q !== rs) ok = false; for (let q = Math.min(ks, kd); ok && q <= Math.max(ks, kd); q++) if (atac(q, v ^ 1)) ok = false; if (ok) MV[n++] = ks | rs << 7 | 3 << 17;
    }
    return n;
  }
  function faz(m) {
    const i = up++, de = m & 127, pa = m >> 7 & 127, pr = m >> 14 & 7, fl = m >> 17, x = B[de], t = x & 7; uI[0][i] = m; uI[1][i] = EP; uI[2][i] = RQ[0]; uI[3][i] = RQ[1]; uI[4][i] = RQ[2]; uI[5][i] = RQ[3]; uI[6][i] = H1; uI[7][i] = H2; uI[8][i] = MG; uI[9][i] = EG; uI[10][i] = FS; uI[11][i] = M50;
    if (EP >= 0) { H1 ^= ZE1[EP & 7]; H2 ^= ZE2[EP & 7]; EP = -1; } M50++; let c = 0;
    if (fl === 3) { const ln = de & 112, g = pa < de, y = B[pa]; tira(de); tira(pa); const kd = ln + (g ? 2 : 6); poe(kd, x); poe(ln + (g ? 3 : 5), y); RK[V] = kd; }
    else {
      const cs = fl === 1 ? pa + (V ? -16 : 16) : pa; c = B[cs]; if (c) { tira(cs); M50 = 0; } tira(de); poe(pa, pr ? pr | V << 3 : x); if (t === 6) RK[V] = pa; if (t === 1) M50 = 0;
      if (fl === 2) { const o = (V ^ 1) << 3 | 1; if ((!(pa - 1 & 0x88) && B[pa - 1] === o) || (!(pa + 1 & 0x88) && B[pa + 1] === o)) { EP = de + pa >> 1; H1 ^= ZE1[EP & 7]; H2 ^= ZE2[EP & 7]; } }
    }
    uC[i] = c; for (let k = 0; k < 4; k++) if (RQ[k] >= 0 && (RQ[k] === de || RQ[k] === pa || (t === 6 && k >> 1 === V))) { RQ[k] = -1; H1 ^= ZR1[k]; H2 ^= ZR2[k]; } V ^= 1; H1 ^= ZV1; H2 ^= ZV2; HX[++hn] = chv();
  }
  function volta() {
    const i = --up, m = uI[0][i], de = m & 127, pa = m >> 7 & 127, fl = m >> 17; V ^= 1; hn--;
    if (fl === 3) { const ln = de & 112, g = pa < de, kd = ln + (g ? 2 : 6), rd = ln + (g ? 3 : 5); B[kd] = B[rd] = 0; B[de] = V << 3 | 6; B[pa] = V << 3 | 4; RK[V] = de; }
    else { const x = m >> 14 & 7 ? V << 3 | 1 : B[pa]; B[pa] = 0; B[fl === 1 ? pa + (V ? -16 : 16) : pa] = uC[i]; B[de] = x; if ((x & 7) === 6) RK[V] = de; }
    EP = uI[1][i]; RQ[0] = uI[2][i]; RQ[1] = uI[3][i]; RQ[2] = uI[4][i]; RQ[3] = uI[5][i]; H1 = uI[6][i]; H2 = uI[7][i]; MG = uI[8][i]; EG = uI[9][i]; FS = uI[10][i]; M50 = uI[11][i];
  }
  function legais() { const n = gera(0, false), L = Array.from(MV.subarray(0, n)); return L.filter(m => { faz(m); const ok = !atac(RK[V ^ 1], V); volta(); return ok; }); }
  function perft(d) { if (!d) return 1; let t = 0; for (const m of legais()) { faz(m); t += d > 1 ? perft(d - 1) : 1; volta(); } return t; }

  // ---------- Avaliação e busca ----------
  const pB = new Int8Array(10), pP = new Int8Array(10), pmB = new Int8Array(10), pmP = new Int8Array(10); // peões por coluna e o mais recuado de cada lado
  const PAS = [0, 0, 8, 16, 32, 60, 105, 0];
  function avalia() { // do ponto de vista de quem joga
    let m = MG, e = EG, bb = 0, bp = 0, np = 0; pB.fill(0); pP.fill(0); pmB.fill(-1); pmP.fill(9);
    for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue; } const x = B[s]; if (!x) continue; if (x === 1) { const c = (s & 7) + 1, r = s >> 4; pB[c]++; if (r > pmB[c]) pmB[c] = r; np++; } else if (x === 9) { const c = (s & 7) + 1, r = s >> 4; pP[c]++; if (r < pmP[c]) pmP[c] = r; np++; } else if (x === 3) bb++; else if (x === 11) bp++; }
    if (!np && FS < 2 && !REI) return 0; if (bb > 1) { m += 28; e += 40; } if (bp > 1) { m -= 28; e -= 40; }
    for (let c = 1; c < 9; c++) {
      if (pB[c]) { if (pB[c] > 1) { m -= 12; e -= 18; } if (!pB[c - 1] && !pB[c + 1]) { m -= 11; e -= 12; } } if (pP[c]) { if (pP[c] > 1) { m += 12; e += 18; } if (!pP[c - 1] && !pP[c + 1]) { m += 11; e += 12; } }
    }
    for (let s = 0; s < 120; s++) {
      if (s & 0x88) { s += 7; continue; } const x = B[s]; if (!x) continue; const c = (s & 7) + 1, r = s >> 4;
      if (x === 1) { if (pmP[c - 1] >= r && pmP[c] >= r && pmP[c + 1] >= r) { const v = PAS[7 - r]; m += v >> 1; e += v; } } else if (x === 9) { if (pmB[c - 1] <= r && pmB[c] <= r && pmB[c + 1] <= r) { const v = PAS[r]; m -= v >> 1; e -= v; } }
      else if (x === 4) { if (!pB[c]) m += pP[c] ? 9 : 18; } else if (x === 12) { if (!pP[c]) m -= pB[c] ? 9 : 18; }
    }
    if (FS > 8) for (let v = 0; v < 2; v++) { const k = RK[v], g = v ? -1 : 1, d = v ? 16 : -16, o = v << 3 | 1; let f = 0; for (let j = -1; j < 2; j++) { const a = k + d + j, b2 = a + d; if (a & 0x88) continue; if (B[a] === o) continue; f += !(b2 & 0x88) && B[b2] === o ? 5 : 15; } m -= f * g; }
    if (REI) { const d = CEN[RK[1]] - CEN[RK[0]]; m += d * 26; e += d * 40; }
    else if (FS < 9 && Math.abs(e) > 330) { const g = e > 0 ? 1 : -1, p = RK[e > 0 ? 1 : 0], q = RK[e > 0 ? 0 : 1]; e += g * (CEN[p] * 16 + (14 - Math.abs((p >> 4) - (q >> 4)) - Math.abs((p & 7) - (q & 7))) * 6); } // leva o rei sozinho para a beirada
    const f = FS > 24 ? 24 : FS, v = (m * f + e * (24 - f)) / 24 | 0; return (V ? -v : v) + 8;
  }
  const MATE = 30000, TT = 1 << 15, t1 = new Int32Array(TT), t2 = new Int32Array(TT), tM = new Int32Array(TT), tV = new Int32Array(TT), tD = new Int8Array(TT), tF = new Int8Array(TT), HS = new Int32Array(16 * 128), KL = new Int32Array(280); let nos = 0, lim = 0, parou = false;
  const morro = m => REI && (B[m & 127] & 7) === 6 && m >> 17 !== 3 && CEN[m >> 7 & 127] === 0;
  const repete = () => { const k = HX[hn]; for (let i = hn - 2, f = Math.max(0, hn - M50); i >= f; i -= 2) if (HX[i] === k) return true; return false; };
  function traz(i, n) { let b = i; for (let j = i + 1; j < n; j++) if (NT[j] > NT[b]) b = j; if (b !== i) { const m = MV[i], v = NT[i]; MV[i] = MV[b]; NT[i] = NT[b]; MV[b] = m; NT[b] = v; } return MV[i]; }
  function quieta(al, be, pl) {
    if (++nos > lim) { parou = true; return 0; } const v0 = avalia(); if (pl > 60 || v0 >= be) return v0; if (v0 > al) al = v0; const b = pl * 256, n = gera(b, true); let bv = v0;
    for (let i = b; i < n; i++) { const m = MV[i]; NT[i] = VM[B[m >> 7 & 127] & 7] * 16 + (m >> 14 & 7) * 900 - (B[m & 127] & 7); }
    for (let i = b; i < n; i++) { const m = traz(i, n), c = B[m >> 7 & 127] & 7; if (!(m >> 14 & 7) && v0 + (c ? VM[c] : 100) + 170 < al) continue; faz(m); if (atac(RK[V ^ 1], V)) { volta(); continue; } const v = -quieta(-be, -al, pl + 1); volta(); if (parou) return 0; if (v > bv) { bv = v; if (v > al) al = v; if (al >= be) break; } } return bv;
  }
  function busca(d, al, be, pl, nul) {
    if (M50 >= 100 || repete()) return 0; const xq = xeque(); if (xq && pl < 40) d++; if (d <= 0 || pl > 60) return quieta(al, be, pl); if (++nos > lim) { parou = true; return 0; }
    const h = H1 & TT - 1; let tm = 0; if (t1[h] === H1 && t2[h] === H2) { tm = tM[h]; if (tD[h] >= d) { let v = tV[h]; if (v > MATE - 200) v -= pl; else if (v < 200 - MATE) v += pl; const f = tF[h]; if (f === 0 || (f === 1 && v >= be) || (f === 2 && v <= al)) return v; } }
    if (nul && !xq && d > 2 && FS > 4 && !REI && be < MATE - 200 && avalia() >= be) { // passa a vez: se ainda assim é bom, corta
      const e0 = EP, a = H1, b = H2, q = M50; if (EP >= 0) { H1 ^= ZE1[EP & 7]; H2 ^= ZE2[EP & 7]; EP = -1; } V ^= 1; H1 ^= ZV1; H2 ^= ZV2; M50 = 0; HX[++hn] = chv(); const v = -busca(d - 3, -be, 1 - be, pl + 1, 0); V ^= 1; EP = e0; H1 = a; H2 = b; M50 = q; hn--; if (parou) return 0; if (v >= be) return v > MATE - 200 ? be : v;
    }
    const b = pl * 256, n = gera(b, false), a0 = al, k1 = KL[pl * 2], k2 = KL[pl * 2 + 1]; let bv = -MATE * 2, bm = 0, j = 0;
    for (let i = b; i < n; i++) { const m = MV[i], c = m >> 17 === 3 ? 0 : B[m >> 7 & 127] & 7; NT[i] = m === tm ? 1e9 : c ? 1e8 + VM[c] * 16 - (B[m & 127] & 7) : m >> 14 & 7 ? 9e7 + (m >> 14 & 7) : m === k1 ? 8e7 : m === k2 ? 7e7 : HS[B[m & 127] * 128 + (m >> 7 & 127)]; }
    for (let i = b; i < n; i++) {
      const m = traz(i, n), qt = NT[i] < 6e7, mr = morro(m), pk = B[m & 127] * 128 + (m >> 7 & 127); faz(m); if (atac(RK[V ^ 1], V)) { volta(); continue; } let v; j++;
      if (mr) v = MATE - pl - 1; else if (j === 1) v = -busca(d - 1, -be, -al, pl + 1, 1); else { const r = d > 2 && j > 4 && qt && !xq ? (j > 14 && d > 4 ? 2 : 1) : 0; v = -busca(d - 1 - r, -al - 1, -al, pl + 1, 1); if (!parou && v > al && r) v = -busca(d - 1, -al - 1, -al, pl + 1, 1); if (!parou && v > al && v < be) v = -busca(d - 1, -be, -al, pl + 1, 1); }
      volta(); if (parou) return 0; if (v > bv) { bv = v; bm = m; if (v > al) al = v; if (al >= be) { if (qt) { if (m !== KL[pl * 2]) { KL[pl * 2 + 1] = KL[pl * 2]; KL[pl * 2] = m; } HS[pk] = Math.min(5e7, HS[pk] + d * d); } break; } }
    }
    if (!j) return xq ? pl - MATE : 0; let v = bv; if (v > MATE - 200) v += pl; else if (v < 200 - MATE) v -= pl; t1[h] = H1; t2[h] = H2; tM[h] = bm; tV[h] = v; tD[h] = d; tF[h] = bv >= be ? 1 : bv > a0 ? 0 : 2; return bv;
  }
  // melhor lance da posição montada; r(i) = tempero de cada lance na raiz. O limite é em posições vistas, nunca em relógio
  function pensa(L, prof, max, r) {
    nos = 0; lim = max; parou = false; t1.fill(0); t2.fill(0); HS.fill(0); KL.fill(0); const R = L.map((m, i) => ({ m, r: r(i) })); let bom = R[0], bv = 0;
    for (let d = 1; d <= prof; d++) {
      let al = -MATE * 2, b = null; for (const x of R) { const mr = morro(x.m); faz(x.m); const v = mr ? MATE - 1 : -busca(d - 1, -MATE * 2, -(al - x.r), 1, 1) + x.r; volta(); if (parou) break; if (v > al) { al = v; b = x; } }
      if (b) { bom = b; bv = al; R.splice(R.indexOf(b), 1); R.unshift(b); } if (parou || Math.abs(bv) > MATE - 300 || nos > lim * 0.55) break;
    } return { m: bom.m, v: bv, nos };
  }

  // ---------- Partida ----------
  const cor = (S, p) => p === S.bra ? 0 : 1, dono = (S, v) => v ? 1 - S.bra : S.bra, desfaz = m => { const de = a64(m & 127), pa = a64(m >> 7 & 127), pr = m >> 14 & 7, o = { de, pa, pr: pr ? 'PNBRQK'[pr - 1] : '' }; if (m >> 17 === 3) o.rq = [(de & 56) + (pa < de ? 2 : 6), (de & 56) + (pa < de ? 3 : 5)]; if (m >> 17 === 1) o.ep = 1; return o; };
  // lances que valem: todos ou só os que saem de uma casa. No roque, "pa" é a casa da torre e "rq" diz onde param o rei e a torre
  const lances = (S, i) => { abre(S); return legais().filter(m => i == null || a64(m & 127) === i).map(desfaz); };
  const emXeque = S => { abre(S); return xeque() ? a64(RK[V]) : -1; };
  const forca = (S, p) => { let n = 0; const v = cor(S, p); for (const x of S.bd) if (x !== '.' && (x > 'Z' ? 1 : 0) === v) n += VAL[x.toUpperCase()]; return n; };
  const insuf = bd => { const L = []; for (let i = 0; i < 64; i++) { const x = bd[i].toUpperCase(); if (x !== '.' && x !== 'K') L.push([x, (i + (i >> 3)) % 2]); } return !L.length || (L.length === 1 && 'NB'.includes(L[0][0])) || L.every(q => q[0] === 'B' && q[1] === L[0][1]); };
  const podeEmp = (S, p) => S.num >= S.of[p];
  const fase = S => S.cfg.mode === 'relampago' ? { k: 'jg', lim: 10 } : { k: 'jg' };
  const fim = (S, p, how, i) => { ev(S, 'fim', p, how, i == null ? -1 : i); win(S, p, how); };
  function fileira(S) { let f; do { f = Array(8).fill(''); f[ri(S, 4) * 2] = 'B'; f[ri(S, 4) * 2 + 1] = 'B'; const vz = () => f.map((x, i) => x ? -1 : i).filter(i => i >= 0); f[pick(S, vz())] = 'Q'; f[pick(S, vz())] = 'N'; f[pick(S, vz())] = 'N'; vz().forEach((i, k) => { f[i] = 'RKR'[k]; }); } while (f.join('') === 'RNBQKBNR'); return f.join(''); }
  function joga(S, p, m, z) {
    const v = S.vz, q = desfaz(m), x = S.bd[q.de], T = x.toUpperCase(), cs = q.rq ? -1 : q.ep ? q.pa + (v ? -8 : 8) : S.bd[q.pa] === '.' ? -1 : q.pa, cap = cs < 0 ? '' : S.bd[cs]; abre(S); faz(m);
    let s = ''; for (let i = 0; i < 64; i++) s += LET[B[a88(i)]]; S.bd = s; S.vz = V; S.roq = Array.from(RQ, r => r < 0 ? -1 : a64(r)); S.ep = EP < 0 ? -1 : a64(EP); S.m50 = M50; if (v) { S.num++; S.round = S.num; } if (cap) S.cp[p] += cap;
    const L = legais(), xq = xeque(); if (S.ep >= 0 && !L.some(y => y >> 17 === 1)) { S.ep = -1; H1 ^= ZE1[EP & 7]; H2 ^= ZE2[EP & 7]; EP = -1; } const k = chv(); if (!M50) S.hist = []; S.hist.push(k); // en passant que ninguém pode fazer não muda a posição
    S.ul = [q.de, q.rq ? q.rq[0] : q.pa]; const tx = T + ':' + (q.rq ? 'roque' : (cap ? 'x' : '') + casa(q.pa)) + (q.pr ? '=' + { Q: 'D', R: 'T', B: 'B', N: 'C' }[q.pr] : '') + (xq ? L.length ? '+' : '#' : ''); S.lc.push(tx); if (S.lc.length > 8) S.lc.shift(); S.xq = xq ? 1 : 0;
    ev(S, 'mv', p, q.de, q.pa, cap, cs, q.pr ? (v ? q.pr.toLowerCase() : q.pr) : '', q.rq || null, z ? 1 : 0, tx); const rei = a64(RK[V]);
    if (S.cfg.mode === 'rei' && T === 'K' && MORRO.includes(S.ul[1])) return fim(S, p, 'morro', S.ul[1]);
    if (!L.length) return xq ? fim(S, p, 'mate', rei) : fim(S, -1, 'afog', rei); if (S.cfg.mode !== 'rei' && insuf(S.bd)) return fim(S, -1, 'insuf'); if (S.hist.filter(y => y === k).length > 2) return fim(S, -1, 'rep'); if (S.m50 >= 100) return fim(S, -1, 'cinq');
    if (S.last && v) { const d = forca(S, p) - forca(S, 1 - p); return d ? fim(S, d > 0 ? p : 1 - p, 'tempo') : fim(S, -1, 'igual'); }
    if (xq) ev(S, 'xq', 1 - p, rei); S.turn = 1 - p; ev(S, 'turn', S.turn); S.ph = fase(S);
  }
  const mv = m => { const q = desfaz(m); return { t: 'mv', de: q.de, pa: q.pa, pr: q.pr }; };
  // lance que saiu porque o tempo acabou: a marca fica fora da ação, para ninguém poder mandar pela rede
  const susto = new WeakSet(), noSusto = a => { susto.add(a); return a; };
  const XAD = define({
    id: 'xadrez', n: 'Xadrez', ic: 'checkerboard', min: 2, max: 2, tag: 'O clássico, com quatro jeitos de jogar', col: '#5b4636',
    modes: [{ k: 'classico', n: 'Clássico', d: 'O xadrez de sempre: vence quem dá xeque-mate.', ic: 'crown-simple' }, { k: 'embaralhado', n: 'Embaralhado', d: 'A fileira de trás é sorteada, igual para os dois lados.', ic: 'shuffle' }, { k: 'rei', n: 'Rei do morro', d: 'Também vence quem levar o rei a uma das quatro casas do centro.', ic: 'mountains' }, { k: 'relampago', n: 'Relâmpago', d: 'Só 10 segundos por jogada. Parou para pensar, sai um lance qualquer.', ic: 'lightning' }],
    schema: [['Partida', [{ k: 'dica', l: 'Mostrar casas possíveis', b: 1, d: 1, h: 'Acende para onde a peça tocada pode ir.' }, { k: 'gira', l: 'Virar o tabuleiro a cada vez', b: 1, d: 1, h: 'Só quando duas pessoas jogam no mesmo aparelho.' }, ...COMMON(60).map(x => x.k === 'timer' ? { ...x, h: 'No Relâmpago são sempre 10 segundos.' } : x)]]],
    presets: { padrao: { n: 'Com calma', d: 'Um minuto por jogada.', c: {} }, curta: { n: 'Partida curta', d: '20 s por jogada, 10 minutos no total.', c: { timer: 20, clock: 10 } }, livre: { n: 'Sem pressa', d: 'Sem tempo por jogada.', c: { timer: 0 } } },
    dur: { cor: 900, mv: e => e[4] ? 620 : e[7] ? 640 : e[6] ? 760 : 440, xq: 620, turn: 140, emp: 500, nao: 700, desiste: 500, fim: 1700, win: 1300, last: 1300 },
    create(S) {
      S.bra = ri(S, 2); const f = S.cfg.mode === 'embaralhado' ? fileira(S) : 'RNBQKBNR', k = f.indexOf('K'), a = f.indexOf('R'), b = f.lastIndexOf('R'); S.bd = f.toLowerCase() + 'p'.repeat(8) + '.'.repeat(32) + 'P'.repeat(8) + f; S.vz = 0; S.roq = [56 + b, 56 + a, b, a]; S.ep = -1; S.m50 = 0; S.num = 1; S.cp = ['', '']; S.lc = []; S.ul = []; S.of = [2, 2]; S.xq = 0; S.hist = []; abre(S); S.hist = [chv()];
      S.turn = S.bra; ev(S, 'cor', S.bra); ev(S, 'turn', S.turn); S.ph = fase(S);
    },
    act(S, p, a) {
      if (S.ph.k === 'emp') { if (a.t === 'sim') return fim(S, -1, 'acordo'); if (a.t !== 'nao') return false; S.turn = 1 - p; ev(S, 'nao', p); ev(S, 'turn', S.turn); S.ph = fase(S); return; }
      if (a.t === 'des') { ev(S, 'desiste', p); return win(S, 1 - p, 'desiste'); }
      if (a.t === 'emp') { if (!podeEmp(S, p)) return false; S.of[p] = S.num + 8; ev(S, 'emp', p); S.turn = 1 - p; ev(S, 'turn', S.turn); S.ph = { k: 'emp', lim: 20 }; return; }
      if (a.t !== 'mv' || !Number.isInteger(a.de) || !Number.isInteger(a.pa)) return false; const pr = a.pr ? PRO[a.pr] : 0; if (a.pr && !pr) return false; abre(S);
      const m = legais().find(x => a64(x & 127) === a.de && a64(x >> 7 & 127) === a.pa && (x >> 14 & 7) === pr); if (m == null) return false; joga(S, p, m, susto.has(a));
    },
    bot(S, p, lv) {
      abre(S); const L = C.shuffle(S, legais()), n = L.length, r = Array.from({ length: n }, () => rnd(S) - 0.5);
      if (S.ph.k === 'emp') { const v = -pensa(L, 3, 1500, () => 0).v; return { t: (S.num > 14 && v < -260) || (S.num > 35 && v < [0, 60, 20, -20][lv]) ? 'sim' : 'nao' }; } // só aceita perdendo feio ou com o jogo longo e parelho
      if (lv > 1 && S.num > 45 && podeEmp(S, p) && S.m50 > 16 && FS < 12 && Math.abs(avalia()) < 60 && rnd(S) < 0.3) return { t: 'emp' }; if (n === 1) return mv(L[0]);
      if (lv === 1) return mv(rnd(S) < 0.22 ? L[0] : pensa(L, 1, 900, i => Math.round(r[i] * 190)).m);
      if (lv === 2) return mv(pensa(L, 2, 2000, i => Math.round(r[i] * (rnd(S) < 0.14 ? 230 : 44))).m);
      return mv(pensa(L, 14, 18000, i => Math.round(r[i] * (S.num < 7 ? 26 : 6))).m);
    },
    auto: (S, p) => S.ph.k === 'emp' ? { t: 'nao' } : noSusto(XAD.bot(S, p, 1)), botMs: (S, p) => S.ph.k === 'emp' ? 900 + Math.random() * 700 : 650 + Math.random() * 900,
    score: (S, p) => forca(S, p), think: S => S.cfg.mode === 'relampago' ? 4500 : 9000,
  });
  // posição escrita em FEN (com X-FEN para o embaralhado), para conferir o gerador
  function deFen(f) {
    const [t, v, q, e] = f.split(' '), bd = t.replace(/\//g, '').replace(/\d/g, n => '.'.repeat(+n)), roq = [-1, -1, -1, -1]; for (const x of q === '-' ? '' : q) { const b = x > 'Z' ? 1 : 0, l = b ? 0 : 56, R = b ? 'r' : 'R', k = bd.indexOf(b ? 'k' : 'K') - l, u = x.toUpperCase(), row = bd.slice(l, l + 8), c = u === 'K' ? row.lastIndexOf(R) : u === 'Q' ? row.indexOf(R) : u.charCodeAt(0) - 65; roq[b * 2 + (c < k ? 1 : 0)] = l + c; }
    return { bd, vz: v === 'b' ? 1 : 0, roq, ep: !e || e === '-' ? -1 : e.charCodeAt(0) - 97 + (8 - +e[1]) * 8, m50: 0, hist: [], cfg: {} };
  }
  Object.assign(XAD, { lances, emXeque, forca, cor, dono, casa, podeEmp, insuf, MORRO, VAL, deFen, perft: (S, d) => { abre(S); return perft(d); }, busca: (S, prof, max) => { abre(S); const r = pensa(legais(), prof, max, () => 0); return { ...desfaz(r.m), v: r.v, nos: r.nos }; },
    HOW: { mate: 'Xeque-mate', morro: 'Levou o rei até o centro', desiste: 'O outro lado desistiu', tempo: 'Tinha as peças mais valiosas quando o tempo acabou', igual: 'O tempo acabou com forças iguais', afog: 'Afogado: sem lance possível e sem xeque', rep: 'A mesma posição apareceu três vezes', cinq: 'Foram 50 lances sem captura nem avanço de peão', insuf: 'Não sobrou peça para dar mate', acordo: 'Os dois aceitaram o empate' } });
  if (N_) module.exports = XAD;
})(typeof self !== 'undefined' ? self : this);
