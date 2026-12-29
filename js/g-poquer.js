/* Rolê — Pôquer: Texas Hold'em sem limite e Omaha, com fichas de brincadeira.
   As cartas fechadas ficam em S.hands e o resto do baralho em S.stock: nada disso vai para as telas.
   S.ap = maior aposta da rua, S.mr = tamanho mínimo do próximo aumento, S.pt = fichas já no meio, S.fs = rua (0 pré-flop, 1 flop, 2 turn, 3 river).
   Em cada pessoa: f = fichas, ap = aposta na rua, tt = total posto na mão, st = 'j' na mão, 't' com tudo na mesa, 'd' desistiu, 'x' fora; jg = já agiu na rua. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, B = N_ ? require('./baralho.js') : root.RMBaralho, { define, ri, rnd, shuffle, ev, alive, win, COMMON } = C;
  const FICHA = 10; // a menor ficha da mesa: toda quantia é múltipla dela

  // ====================== FORÇA DA MÃO ======================
  // código = categoria << 20 | desempates de 4 bits. 0 carta alta, 1 par, 2 dois pares, 3 trinca, 4 sequência, 5 flush, 6 full house, 7 quadra, 8 straight flush
  const CAT = ['Carta alta', 'Par', 'Dois pares', 'Trinca', 'Sequência', 'Flush', 'Full house', 'Quadra', 'Straight flush'];
  const alto = m => 31 - Math.clz32(m), tira = (m, n) => { let r = 0; for (; n > 0; n--) { const b = alto(m); r = r << 4 | (b + 2); m &= ~(1 << b); } return r; };
  // para cada conjunto de valores (13 bits, do 2 ao ás): quantos são e até onde vai a sequência
  const QT = new Uint8Array(8192), SQ = new Uint8Array(8192);
  for (let m = 1; m < 8192; m++) { QT[m] = QT[m >> 1] + (m & 1); const y = m << 1 | m >> 12, t = y & y >> 1 & y >> 2 & y >> 3 & y >> 4; SQ[m] = t ? alto(t) + 5 : 0; }
  const BIT = Array.from({ length: 52 }, (_, c) => 1 << (c >> 2 ? (c >> 2) - 1 : 12)), ordem = c => c >> 2 ? c >> 2 : 13; // ás é a maior
  // aceita de 2 a 7 cartas e já escolhe as cinco melhores
  function forca(L, n) {
    let a = 0, b = 0, c = 0, d = 0; if (n == null) n = L.length;
    for (let i = 0; i < n; i++) { const k = L[i], s = k & 3; if (s === 0) a |= BIT[k]; else if (s === 1) b |= BIT[k]; else if (s === 2) c |= BIT[k]; else d |= BIT[k]; }
    const t = a | b | c | d, f = QT[a] > 4 ? a : QT[b] > 4 ? b : QT[c] > 4 ? c : QT[d] > 4 ? d : 0; if (f && SQ[f]) return 8 << 20 | SQ[f] << 16;
    if (QT[t] === n) return f ? 5 << 20 | tira(f, 5) : SQ[t] ? 4 << 20 | SQ[t] << 16 : tira(t, 5); // nenhuma repetida
    const q = a & b & c & d; if (q) { const k = alto(q); return 7 << 20 | (k + 2) << 16 | tira(t & ~(1 << k), 1) << 12; }
    const ab = a & b, cd = c & d, p = ab | cd | (a | b) & (c | d), tr = ab & (c | d) | cd & (a | b);
    if (tr) { const k = alto(tr), r = p & ~(1 << k); if (r) return 6 << 20 | (k + 2) << 16 | (alto(r) + 2) << 12; }
    if (f) return 5 << 20 | tira(f, 5); if (SQ[t]) return 4 << 20 | SQ[t] << 16;
    if (tr) { const k = alto(tr); return 3 << 20 | (k + 2) << 16 | tira(t & ~(1 << k), 2) << 8; }
    const k = alto(p), r = p & ~(1 << k); if (r) { const j = alto(r); return 2 << 20 | (k + 2) << 16 | (j + 2) << 12 | tira(t & ~(1 << k) & ~(1 << j), 1) << 8; }
    return 1 << 20 | (k + 2) << 16 | tira(t & ~(1 << k), 3) << 4;
  }
  const PARES = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], T5 = [0, 0, 0, 0, 0], T7 = [0, 0, 0, 0, 0, 0, 0];
  // Omaha: exatamente duas da mão com três da mesa
  function forcaO(h, m) { let x = -1; const n = m.length; for (let k = 0; k < 6; k++) { T5[0] = h[PARES[k][0]]; T5[1] = h[PARES[k][1]]; if (n < 3) { const v = forca(T5, 2); if (v > x) x = v; continue; } for (let i = 0; i < n - 2; i++) for (let j = i + 1; j < n - 1; j++) for (let l = j + 1; l < n; l++) { T5[2] = m[i]; T5[3] = m[j]; T5[4] = m[l]; const v = forca(T5, 5); if (v > x) x = v; } } return x; }
  const forcaT = (h, m) => { T7[0] = h[0]; T7[1] = h[1]; for (let i = 0; i < m.length; i++) T7[i + 2] = m[i]; return forca(T7, 2 + m.length); };
  const vale = (h, m) => h.length > 2 ? forcaO(h, m) : forcaT(h, m);
  // as cinco cartas que formam a melhor mão
  function cinco(h, m) {
    const L = h.concat(m), n = L.length, om = h.length > 2; if (m.length < 3) return om ? PARES.map(q => [h[q[0]], h[q[1]]]).sort((a, b) => forca(b) - forca(a))[0] : h.slice(); let x = -1, r = null;
    const v = q => { const f = forca(q); if (f > x) { x = f; r = q; } }; if (om) { for (const [a, b] of PARES) for (let i = 0; i < m.length - 2; i++) for (let j = i + 1; j < m.length - 1; j++) for (let l = j + 1; l < m.length; l++) v([h[a], h[b], m[i], m[j], m[l]]); return r; }
    for (let a = 0; a < n - 4; a++) for (let b = a + 1; b < n - 3; b++) for (let c = b + 1; c < n - 2; c++) for (let d = c + 1; d < n - 1; d++) for (let e = d + 1; e < n; e++) v([L[a], L[b], L[c], L[d], L[e]]); return r;
  }
  const UM = ['', 'ás', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'valete', 'dama', 'rei', 'ás'], VAR = ['', 'ases', 'dois', 'três', 'quatros', 'cincos', 'seis', 'setes', 'oitos', 'noves', 'dez', 'valetes', 'damas', 'reis', 'ases'], ART = k => (k === 12 ? 'a ' : 'o ') + UM[k];
  // nome da mão em português, a partir do código
  function nome(f) { const c = f >> 20, a = f >> 16 & 15, b = f >> 12 & 15; return [`Carta alta: ${UM[a]}`, `Par de ${VAR[a]}`, `Dois pares: ${VAR[a]} e ${VAR[b]}`, `Trinca de ${VAR[a]}`, `Sequência até ${ART(a)}`, `Flush até ${ART(a)}`, `Full house: ${VAR[a]} com ${VAR[b]}`, `Quadra de ${VAR[a]}`, a === 14 ? 'Royal flush' : `Straight flush até ${ART(a)}`][c]; }

  // ---------- Força das cartas da mão antes do flop ----------
  // nota de Chen: carta alta, par, mesmo naipe e distância entre as duas
  const chen = (x, y) => { let a = ordem(x), b = ordem(y); if (a < b) { const t = a; a = b; b = t; } const P = [0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6, 7, 8, 10][a], g = a - b - 1; if (a === b) return Math.max(5, P * 2); return P + ((x & 3) === (y & 3) ? 2 : 0) - [0, 1, 2, 4][Math.min(3, g)] - (g > 3 ? 1 : 0) + (g < 2 && a < 11 ? 1 : 0); };
  // percentil (0 a 1) de cada par de cartas; a tabela é feita uma vez só
  let TB = null; const tab = () => { if (TB) return TB; const V = []; TB = new Float32Array(2704); for (let i = 0; i < 52; i++) for (let j = 0; j < i; j++) V.push([chen(i, j) + ordem(i) * 0.01 + ordem(j) * 0.01, i, j]); V.sort((a, b) => a[0] - b[0]); V.forEach(([, i, j], k) => { TB[i * 52 + j] = TB[j * 52 + i] = k / (V.length - 1); }); return TB; };
  const nota4 = h => { const v = PARES.map(([i, j]) => chen(h[i], h[j])).sort((a, b) => b - a); return v[0] + v[1] * 0.8 + v[2] * 0.6 + v[3] * 0.4; };
  let TO = null; const tabO = () => { if (TO) return TO; let s = 20231; const r = n => { s = s * 48271 % 2147483647; return s % n; }; TO = []; for (let i = 0; i < 1500; i++) { const h = []; while (h.length < 4) { const c = r(52); if (!h.includes(c)) h.push(c); } TO.push(nota4(h)); } return TO.sort((a, b) => a - b); };
  const perc = h => { if (h.length < 3) return tab()[h[0] * 52 + h[1]]; const L = tabO(), v = nota4(h); let a = 0, b = L.length; while (a < b) { const m = a + b >> 1; if (L[m] < v) a = m + 1; else b = m; } return a / L.length; };

  // ====================== MESA ======================
  const NIVEL = [[10, 20], [20, 40], [30, 60], [50, 100], [100, 200], [150, 300], [250, 500], [400, 800], [600, 1200], [1000, 2000], [1500, 3000], [2500, 5000], [5000, 10000], [10000, 20000], [20000, 40000]];
  const nMao = S => S.cfg.mode === 'omaha' ? 4 : 2, maxMao = S => S.cfg.rod === 'a' ? (S.cfg.mode === 'rapido' ? 8 : 0) : S.cfg.rod;
  const diz = (S, ...a) => { if (!S.H.q) ev(S, ...a); }; // no final acelerado ninguém assiste jogada por jogada
  const roda = (S, p, k, ok) => { const n = S.pl.length; for (let i = 0; i < n; i++) { p = (p + k + n) % n; if (ok(S.pl[p], p)) return p; } return -1; };
  const viva = q => !q.out, naMao = S => S.pl.map((q, i) => i).filter(i => S.pl[i].st === 'j' || S.pl[i].st === 't'), total = S => S.pt + S.pl.reduce((a, q) => a + q.ap, 0);
  const poe = (S, p, ate) => { const q = S.pl[p], d = Math.min(ate - q.ap, q.f); q.f -= d; q.ap += d; q.tt += d; if (!q.f) q.st = 't'; return d; };
  // o que p pode fazer agora: quanto falta pagar, se pode aumentar e de quanto a quanto (sempre o total da aposta na rua)
  function opc(S, p) {
    const q = S.pl[p]; let ou = 0, mo = 0; S.pl.forEach((o, i) => { if (i === p) return; if (o.st === 'j') ou++; if ((o.st === 'j' || o.st === 't') && o.ap > mo) mo = o.ap; });
    const alvo = ou ? S.ap : Math.min(S.ap, mo), pagar = Math.min(q.f, Math.max(0, alvo - q.ap)), max = q.ap + q.f, min = Math.min(max, S.ap + S.mr);
    return { pagar, tudo: pagar > 0 && pagar === q.f, sobe: ou > 0 && q.f > pagar && (!q.jg || S.ap - q.ap >= S.mr), min, max, pote: total(S), age: q.st === 'j' && (ou ? !q.jg || q.ap < S.ap : q.ap < mo) };
  }
  // potes separados: cada nível de aposta de quem ainda está na mão fecha um
  function potes(S) { const V = naMao(S), N = [...new Set(V.map(p => S.pl[p].tt))].sort((a, b) => a - b), R = []; let de = 0; N.forEach(l => { let v = 0; S.pl.forEach(q => { v += Math.min(q.tt, l) - Math.min(q.tt, de); }); if (v) R.push({ v, q: V.filter(p => S.pl[p].tt >= l) }); de = l; }); return R; }

  function nova(S) {
    S.mao++; S.round = S.mao; const L = S.pl.map((_, i) => i).filter(i => !S.pl[i].out), n = L.length, k = nMao(S), nv = Math.min(NIVEL.length - 1, S.H.q ? S.nv + 2 : Math.floor((S.mao - 1) / S.cfg.nv));
    if (nv > S.nv) { S.nv = nv; [S.sb, S.bb] = NIVEL[nv]; if (S.mao > 1) diz(S, 'niv', S.sb, S.bb); }
    // o big blind sempre anda para a próxima pessoa viva: ninguém paga duas vezes seguidas. A dois, o botão paga o small
    if (S.bbp < 0) { S.bt = L[ri(S, n)]; S.sbp = n < 3 ? S.bt : roda(S, S.bt, 1, viva); S.bbp = roda(S, S.sbp, 1, viva); } else { S.bbp = roda(S, S.bbp, 1, viva); S.sbp = roda(S, S.bbp, -1, viva); S.bt = n < 3 ? S.sbp : roda(S, S.sbp, -1, viva); }
    const d = shuffle(S, B.novo()); S.hands = S.pl.map(q => q.out ? [] : d.splice(0, k).sort((a, b) => ordem(b) - ordem(a) || a - b)); S.stock = d; S.cc = []; S.fs = 0; S.pt = 0; S.pots = []; S.ap = S.bb; S.mr = S.bb; S.ag = -1; S.ab = 0;
    S.pl.forEach(q => { q.ap = q.tt = q.jg = q.rz = q.fz = 0; q.st = q.out ? 'x' : 'j'; q.mo = null; q.ini = q.f; }); poe(S, S.sbp, S.sb); poe(S, S.bbp, S.bb);
    diz(S, 'mao', S.mao, S.bt, [S.sbp, S.bbp].map(p => [p, S.pl[p].ap, S.pl[p].f]), [S.sb, S.bb]); S.turn = S.bbp; passa(S);
  }
  // próxima pessoa que ainda precisa agir; se não tem ninguém, a rua acabou
  function passa(S) { if (naMao(S).length > 1) { const p = roda(S, S.turn, 1, (_, i) => opc(S, i).age); if (p >= 0) { S.turn = p; diz(S, 'turn', p); S.ph = { k: 'jg' }; return; } } fecha(S); }
  function abre(S, n) { const c = S.stock.splice(0, n); S.cc = S.cc.concat(c); S.fs++; diz(S, 'mesa', S.fs, c, S.ab); }
  function fecha(S) {
    let a = -1, t1 = 0, t2 = 0; S.pl.forEach((q, i) => { if (q.ap > t1) { t2 = t1; t1 = q.ap; a = i; } else if (q.ap > t2) t2 = q.ap; });
    if (t1 > t2) { const q = S.pl[a], d = t1 - t2; q.ap -= d; q.tt -= d; q.f += d; if (q.st === 't') q.st = 'j'; diz(S, 'volta', a, d, q.f); } // ninguém cobriu: o excesso volta
    const s = S.pl.reduce((x, q) => x + q.ap, 0); S.pt += s; S.pl.forEach(q => { q.ap = q.jg = 0; }); S.pots = potes(S).map(x => x.v); if (s) diz(S, 'junta', S.pt, S.pots.slice());
    const V = naMao(S); if (V.length < 2) { const q = S.pl[V[0]], v = S.pt; q.f += v; S.pt = 0; S.pots = []; diz(S, 'leva', 0, v, [V[0]], [v], 0, null, 1, [q.f]); return acaba(S); }
    if (S.fs > 2) return mostra(S);
    if (V.filter(p => S.pl[p].st === 'j').length < 2) { S.ab = 1; V.forEach(p => { S.pl[p].mo = S.hands[p].slice(); }); diz(S, 'abre', V.map(p => [p, S.hands[p].slice()])); while (S.fs < 3) abre(S, S.fs ? 1 : 3); return mostra(S); } // não há mais aposta: abre tudo e corre as cartas
    abre(S, S.fs ? 1 : 3); S.ap = 0; S.mr = S.bb; S.ag = -1; S.turn = S.bt; passa(S);
  }
  function mostra(S) {
    const V = naMao(S), P = potes(S), cod = {}, vis = {}, n = S.pl.length, esq = p => (p - S.bt - 1 + n) % n; V.forEach(p => { cod[p] = vale(S.hands[p], S.cc); });
    if (!S.ab) { // quem apostou por último mostra primeiro; sem aposta no river, começa à esquerda do botão
      const i0 = V.includes(S.ag) ? S.ag : V.slice().sort((a, b) => esq(a) - esq(b))[0]; V.slice().sort((a, b) => (a - i0 + n) % n - (b - i0 + n) % n).forEach(p => { if (S.cfg.ver || P.some(x => x.q.includes(p) && x.q.every(o => !vis[o] || cod[o] <= cod[p]))) { vis[p] = 1; S.pl[p].mo = S.hands[p].slice(); diz(S, 'most', p, S.hands[p].slice(), cod[p]); } else diz(S, 'guarda', p); });
    }
    for (let i = P.length - 1; i >= 0; i--) { // potes paralelos primeiro, o principal por último
      const { v, q } = P[i], m = Math.max(...q.map(p => cod[p])), W = q.filter(p => cod[p] === m).sort((a, b) => esq(a) - esq(b)), u = v / FICHA, b = Math.floor(u / W.length), r = u % W.length, L = W.map((_, j) => (b + (j < r ? 1 : 0)) * FICHA); // a ficha que sobra vai para quem está mais perto da esquerda do botão
      W.forEach((p, j) => { S.pl[p].f += L[j]; }); S.pt -= v; diz(S, 'leva', i, v, W, L, m, W.map(p => cinco(S.hands[p], S.cc)), P.length, W.map(p => S.pl[p].f), q.length);
    }
    S.pots = []; acaba(S);
  }
  const ponta = (S, how) => { const m = Math.max(...S.pl.map(q => q.f)), W = alive(S).filter(p => S.pl[p].f === m); win(S, W.length > 1 ? -1 : W[0], how); };
  function acaba(S) {
    const Z = alive(S).filter(p => !S.pl[p].f).sort((a, b) => S.pl[a].ini - S.pl[b].ini); let k = alive(S).length; Z.forEach(p => { S.pl[p].out = 1; S.pl[p].col = k--; }); if (Z.length) diz(S, 'cai', Z.map(p => [p, S.pl[p].col]));
    if (k < 2) return win(S, alive(S)[0], 'sobrou'); if (S.last) return ponta(S, 'tempo'); if (maxMao(S) && S.mao >= maxMao(S)) return ponta(S, 'fichas'); if (S.H.q) return nova(S);
    const hu = S.pl.filter(q => q.hu); if (hu.length && hu.length < S.pl.length && hu.every(q => q.out)) return corre(S); nova(S);
  }
  // só sobraram bots: eles terminam agora, com os blinds subindo dois níveis a cada mão
  function corre(S) { ev(S, 'corre'); S.H.q = 1; nova(S); for (let g = 0; g < 6000 && !S.win; g++) { const p = S.turn; if (!joga(S, p, pensa(S, p, 2))) joga(S, p, neutra(S, p)); } if (!S.win) ponta(S, 'fichas'); S.H.q = 0; }

  function joga(S, p, a) {
    if (S.ph.k !== 'jg') return false; const q = S.pl[p], o = opc(S, p); let k;
    if (a.t === 'sai') { if (!o.pagar) return false; q.st = 'd'; k = 'sai'; } // de graça não se desiste
    else if (a.t === 'mesa') { if (o.pagar) return false; k = 'mesa'; }
    else if (a.t === 'paga') { if (!o.pagar) return false; poe(S, p, q.ap + o.pagar); k = 'paga'; if (S.fs) q.fz++; }
    else if (a.t === 'sobe') {
      const v = a.v; if (!o.sobe || !Number.isInteger(v) || v > o.max || (v < o.min && v !== o.max) || (v % FICHA && v !== o.max)) return false; const d = v - S.ap; k = S.ap ? 'sobe' : 'apo'; if (d >= S.mr) S.mr = d; // aumento menor que o mínimo, só com tudo, não reabre a mesa para quem já agiu
      S.ap = v; S.ag = p; if (S.fs) q.fz += 2; else q.rz++; poe(S, p, v);
    } else return false;
    q.jg = 1; diz(S, 'jog', p, k, q.ap, q.f, q.st === 't' ? 1 : 0); passa(S); return true;
  }
  const neutra = (S, p) => ({ t: opc(S, p).pagar ? 'sai' : 'mesa' });

  // ====================== BOTS ======================
  // cada boneco tem um jeito: ap = quanto aperta a escolha, ag = vontade de apostar, bl = vontade de blefar
  const JEITO = [{ n: 'Cauteloso', ap: 0.07, ag: 0.75, bl: 0.3 }, { n: 'Atirado', ap: -0.08, ag: 1.35, bl: 1.2 }, { n: 'Blefador', ap: -0.03, ag: 1.1, bl: 2.3 }, { n: 'Paciente', ap: 0.04, ag: 0.9, bl: 0.5 }, { n: 'Esperto', ap: 0, ag: 1.05, bl: 1 }];
  // quantas mãos possíveis esta vence agora, com a mesa que está aberta
  function venceAgora(S, h) {
    const cc = S.cc, me = vale(h, cc), R = []; for (let c = 0; c < 52; c++) if (!h.includes(c) && !cc.includes(c)) R.push(c); let w = 0, t = 0; const x = [0, 0, 0, 0];
    if (h.length > 2) { for (let i = 0; i < 70; i++) { for (let k = 0; k < 4; k++) { const j = k + ri(S, R.length - k), z = R[k]; R[k] = R[j]; R[j] = z; x[k] = R[k]; } const v = forcaO(x, cc); w += me > v ? 1 : me === v ? 0.5 : 0; t++; } return w / t; }
    const y = [0, 0]; for (let i = 1; i < R.length; i++) { y[0] = R[i]; for (let j = 0; j < i; j++) { y[1] = R[j]; const v = forcaT(y, cc); w += me > v ? 1 : me === v ? 0.5 : 0; t++; } } return w / t;
  }
  // o que ainda pode virar: quatro do mesmo naipe ou quatro em sequência
  function projeto(h, cc) { if (cc.length < 3 || cc.length > 4) return 0; const L = h.concat(cc), n = [0, 0, 0, 0]; let m = 0; L.forEach(c => { n[c & 3]++; m |= BIT[c]; }); let s = 0; for (let b = 0; b < 13; b++) if (!(m & 1 << b) && SQ[m | 1 << b]) s++; const f = h.some(c => n[c & 3] === 4); return ((f ? 9 : 0) + (s > 1 ? 8 : s * 4)) * (cc.length === 3 ? 0.037 : 0.021); }
  // chance de ganhar por simulação curta. Quem aumentou ou pagou nesta mão recebe cartas melhores no sorteio (rz: aumentos antes do flop, fz: insistência depois dele)
  function chance(S, p, N) {
    const h = S.hands[p], om = h.length > 2, k = h.length, R = [], cc = S.cc, m = cc.slice(), falta = 5 - cc.length; const V = naMao(S).filter(i => i !== p), Z = V.map(i => S.fs > 0 && S.pl[i].fz > 0); let O = V.map(i => 1 + Math.min(2, S.pl[i].rz + S.pl[i].fz)); for (let c = 0; c < 52; c++) if (!h.includes(c) && !cc.includes(c)) R.push(c);
    if (om) O = O.map(x => Math.min(2, x)).slice(0, 4); while (O.reduce((a, b) => a + b, 0) * k + falta > R.length) O = O.map(x => Math.max(1, x - 1)); const T = om ? null : tab(), y = om ? [0, 0, 0, 0] : [0, 0]; let w = 0;
    for (let i = 0; i < N; i++) {
      let u = 0; const tira1 = () => { const j = u + ri(S, R.length - u), z = R[u]; R[u] = R[j]; R[j] = z; return R[u++]; }; for (let j = 0; j < falta; j++) m[cc.length + j] = tira1(); const me = vale(h, m); let ig = 1, ok = 1;
      for (let o = 0; o < O.length; o++) { let b = -1, d = 0; for (let t = 0; t < O[o]; t++) { const u0 = u; for (let j = 0; j < k; j++) tira1(); let v = 0; if (O[o] > 1) { if (Z[o]) { for (let j = 0; j < k; j++) y[j] = R[u0 + j]; v = vale(y, cc); } else v = om ? nota4(R.slice(u0, u0 + 4)) : T[R[u0] * 52 + R[u0 + 1]]; } if (v > b) { b = v; d = u0; } } for (let j = 0; j < k; j++) y[j] = R[d + j]; const v = vale(y, m); if (v > me) { ok = 0; break; } if (v === me) ig++; }
      if (ok) w += 1 / ig;
    } return w / N;
  }
  function pensa(S, p, lv) {
    const h = S.hands[p], q = S.pl[p], o = opc(S, p), J = JEITO[q.jt], r = rnd(S), n = naMao(S).length - 1, bb = S.bb, joga_ = S.pl.filter(x => x.st !== 'x').length, livre = { t: 'mesa' }, fora = o.pagar ? { t: 'sai' } : livre, fica = o.pagar ? { t: 'paga' } : livre;
    const pos = joga_ < 3 ? (S.bt === p ? 1 : 0) : ((p - S.bt - 1 + S.pl.length) % S.pl.length) / (S.pl.length - 1); // 1 = no botão, fala por último
    const sobe = fr => { if (!o.sobe) return fica; let v = S.ap + Math.round(fr * (o.pote + o.pagar) / FICHA) * FICHA; v = Math.max(o.min, v); if (v - q.ap > q.f * 0.6) v = o.max; return { t: 'sobe', v: Math.min(v, o.max) }; };
    const peso = o.pagar / (q.f + q.ap), po = o.pagar / (o.pote + o.pagar), pc = S.fs ? 0 : perc(h) + (lv === 2 ? (rnd(S) - 0.5) * 0.36 : 0); // o normal lê as próprias cartas por alto

    if (lv < 2) { // paga quase tudo para ver o que vem
      const f = S.fs ? venceAgora(S, h) + projeto(h, S.cc) : pc; if (!o.pagar) return f > 0.8 && r < 0.45 * J.ag ? sobe(0.5) : r < 0.05 ? sobe(0.5) : livre;
      if (f > 0.93 && r < 0.4 * J.ag) return sobe(0.7); return f + 0.16 - J.ap > (S.fs ? 0.3 : 0.2) + peso * 0.5 || r < 0.12 ? fica : fora;
    }
    if (!S.fs) { // antes do flop: quanto mais gente e mais cedo na vez, mais apertado
      const ab = Math.max(0.12, Math.min(0.66, 0.16 + 0.085 * (joga_ - 2)) - 0.17 * pos + J.ap) - (lv > 2 ? 0.08 : 0), cu = q.f + q.ap <= bb * 9, sub = S.ap > bb, nv = Math.min(3, S.pl.reduce((a, x) => a + x.rz, 0));
      if (cu) { const alvo = ab + (sub ? 0.16 : 0.08) + 0.05 * Math.max(0, nv - 1); if (pc > alvo && (o.sobe || o.pagar)) return o.sobe ? { t: 'sobe', v: o.max } : fica; if (!o.pagar) return livre; return lv > 2 && chance(S, p, 160) > po + 0.04 ? fica : lv < 3 && pc > alvo - 0.1 && peso < 0.35 ? fica : fora; }
      if (!sub) { if (pc > ab) return r < 0.88 ? sobe(0.75 + (r < 0.3 ? 0.25 : 0)) : fica; if (lv > 2 && pos > 0.7 && n < 4 && r < 0.13 * J.bl) return sobe(0.8); return o.pagar && (pc > ab - (o.pagar < bb ? 0.3 : 0.14)) ? fica : fora; }
      const tres = Math.max(0.9, ab + 0.24) + 0.03 * (nv - 1); if (pc > tres && r < 0.85) return nv > 2 && pc > 0.985 ? { t: o.sobe ? 'sobe' : 'paga', v: o.max } : nv > 2 ? fica : sobe(0.95); if (lv > 2 && nv === 1 && pos > 0.6 && r < 0.05 * J.bl) return sobe(0.95);
      if (pc > ab + 0.2 + 0.14 * (nv - 1) + peso * 0.35) return fica; return lv > 2 && peso > 0.3 && chance(S, p, 200) > po + 0.05 + J.ap * 0.5 ? fica : lv > 2 && peso < 0.12 && po < 0.27 && pc > 0.42 ? fica : fora;
    }
    if (lv < 3) { // força de agora e posição, sem fazer conta do pote inteira
      const f = Math.pow(venceAgora(S, h), Math.pow(n, 0.75)) + projeto(h, S.cc) * 0.7 + (rnd(S) - 0.5) * 0.3; if (!o.pagar) return f > 0.74 - 0.1 * pos + J.ap && r < 0.85 ? sobe(0.55 + (f > 0.9 ? 0.2 : 0)) : pos > 0.8 && n < 2 && r < 0.12 * J.bl ? sobe(0.5) : livre;
      if (f > 0.92 && r < 0.7 * J.ag) return sobe(0.8); return f > 0.36 + po * 0.62 + peso * 0.16 + J.ap ? fica : fora;
    }
    const eq = chance(S, p, h.length > 2 ? 100 : 260), ju = 1 / (n + 1), sobra = (eq - ju) / (1 - ju); // sobra: 0 = na média, 1 = já ganhou
    if (!o.pagar) { if (sobra > 0.18 / J.ag) return sobra > 0.86 && S.fs < 3 && r < 0.25 ? livre : sobe(sobra > 0.6 ? 0.7 + r * 0.3 : 0.45 + r * 0.25); return n < 2 && r < 0.12 * J.bl * (pos > 0.6 ? 1.4 : 0.8) && q.f > o.pote * 0.5 ? sobe(0.6) : livre; }
    if (sobra > 0.55 / Math.sqrt(J.ag) && r < 0.8) return sobe(sobra > 0.8 ? 1 : 0.75); if (eq > po + 0.03 + peso * 0.09 + J.ap * 0.5) return fica; return n === 1 && peso < 0.2 && r < 0.035 * J.bl ? sobe(0.9) : fora;
  }

  const E = define({
    id: 'poquer', n: 'Pôquer', ic: 'poker-chip', min: 2, max: 8, tag: 'Blefe, coragem e fichas de brincadeira', col: '#7a2636',
    modes: [{ k: 'torneio', n: 'Torneio', d: 'Todos começam iguais, os blinds sobem e vence quem ficar com tudo.', ic: 'trophy' }, { k: 'rapido', n: 'Rápido', d: 'Oito mãos e acabou. Quem tiver mais fichas vence.', ic: 'lightning' }, { k: 'omaha', n: 'Omaha', d: 'Quatro cartas na mão. Use exatamente duas com três da mesa.', ic: 'cards-three' }],
    schema: [['Pôquer', [{ k: 'fic', l: 'Fichas no começo', o: [1000, 2000, 5000], d: 1000, f: 'n' }, { k: 'nv', l: 'Mãos até os blinds subirem', o: [2, 3, 5, 8], d: 3, f: 'n', h: 'Os blinds são as apostas obrigatórias. Subindo rápido, a partida termina antes.' }, { k: 'rod', l: 'Limite de mãos', o: ['a', 8, 15, 25, 0], d: 'a', f: 'dr', h: 'Chegou no limite, vence quem tem mais fichas. Automático: oito no Rápido e nenhum nos outros modos.' }, { k: 'ver', l: 'Todos mostram as cartas no fim', b: 1, d: 1, h: 'Desligado: quem já perdeu guarda as cartas sem mostrar.' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: 'Mil fichas, blinds sobem a cada 3 mãos.', c: {} }, turbo: { n: 'Turbo', d: 'Blinds sobem a cada 2 mãos, 15 s por jogada.', c: { nv: 2, timer: 15, speed: 1.5 } }, fundo: { n: 'Mesa funda', d: '5000 fichas e muito espaço para blefar.', c: { fic: 5000, nv: 5 } } },
    dur: { mao: 1500, niv: 1400, turn: 140, jog: e => e[2] === 'sai' || e[2] === 'mesa' ? 560 : 680, volta: 520, junta: 480, mesa: e => e[3] ? [0, 2000, 2300, 2700][e[1]] : e[1] > 1 ? 800 : 1100, abre: 1700, most: 1250, guarda: 520, leva: e => !e[6] ? 1700 : e[1] ? 2300 : 4200, cai: 1500, corre: 1700, win: 1300, last: 1300 },
    create(S) { S.pl.forEach((q, i) => { q.f = S.cfg.fic; q.ap = q.tt = q.jg = q.rz = q.fz = 0; q.st = 'j'; q.mo = null; q.col = 0; q.ini = 0; q.jt = (i + S.H.seed) % JEITO.length; q.hu = 1; }); S.mao = 0; S.nv = -1; S.bbp = S.sbp = S.bt = -1; nova(S); },
    act: joga, bot: pensa, auto: neutra, score: (S, p) => S.pl[p].out ? -S.pl[p].col : S.pl[p].f, think: () => 3500,
  });
  // a sala conta quem é gente e qual é o boneco: serve para acelerar o final e para o jeito de cada bot
  const cria = E.create; E.create = (cfg, seats, seed) => { const S = cria(cfg, seats, seed); S.pl.forEach((q, i) => { const s = seats[i] || {}; if (s.b) q.hu = 0; if (Number.isInteger(s.t)) q.jt = s.t % JEITO.length; }); return S; };
  // chance de cada mão aberta ganhar, só com o que todos já veem (para a tela, quando não há mais aposta)
  function placar(Hs, cc) {
    const R = [], u = Hs.flat().concat(cc), W = Hs.map(() => 0), falta = 5 - cc.length, m = cc.slice(); for (let c = 0; c < 52; c++) if (!u.includes(c)) R.push(c); let N = 0; const conta = () => { let b = -1, L = []; Hs.forEach((h, i) => { const v = vale(h, m); if (v > b) { b = v; L = [i]; } else if (v === b) L.push(i); }); L.forEach(i => { W[i] += 1 / L.length; }); N++; };
    if (!falta) conta(); else if (falta === 1) R.forEach(c => { m[4] = c; conta(); }); else { let s = 7919 + u.reduce((a, c) => a * 31 + c & 0xffffff, 1); for (let i = 0; i < 420; i++) { for (let k = 0; k < falta; k++) { s = s * 48271 % 2147483647; const j = k + s % (R.length - k), z = R[k]; R[k] = R[j]; R[j] = z; m[cc.length + k] = R[k]; } conta(); } } return W.map(w => Math.round(w / N * 100));
  }
  Object.assign(E, {
    FICHA, CAT, JEITO, NIVEL, forca, forcaO, vale, cinco, nome, opc, potes, total, naMao, maxMao, perc, chance, placar, ordem,
    botMs: S => (S.pl.some(q => q.hu && q.st === 'j') ? 650 + Math.random() * 900 : 220 + Math.random() * 220) / S.cfg.speed, // sem gente na mão, os bots andam logo
    HOW: { sobrou: 'Ficou com todas as fichas da mesa', fichas: 'Tinha mais fichas na última mão', tempo: 'Estava na frente quando o tempo acabou' },
    hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p],
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
