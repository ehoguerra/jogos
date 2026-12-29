/* Rolê — Truco (paulista, mineiro e baralho limpo) e Última Carta. Cartas na mão são segredo: ficam em S.hands. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, win, COMMON } = C;

  // ====================== TRUCO ======================
  // carta = valor * 4 + naipe; valores na ordem de força: 4 5 6 7 Q J K A 2 3; naipes: ouros, espadas, copas, paus
  const VL = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'], NP = ['ouros', 'espadas', 'copas', 'paus'], MIN = { 3: 103, 14: 102, 29: 101, 12: 100 }; // mineiro: zap (4♣), 7♥, A♠, 7♦
  const forca = (S, c) => { if (c < 0) return -1; if (S.cfg.mode === 'mineiro') return MIN[c] || c >> 2; const v = c >> 2; return v === S.mn ? 100 + (c & 3) : v; }, lim = S => S.cfg.mode === 'limpo';
  const VAL = S => S.cfg.mode === 'mineiro' ? [2, 4, 8, 10, 12] : [1, 3, 6, 9, 12], NOME = { 3: 'Truco!', 4: 'Truco!', 6: 'Seis!', 8: 'Seis!', 9: 'Nove!', 10: 'Nove!', 12: 'Doze!' }, GRITO = v => NOME[v], prox = (S, p) => (p + 1) % S.pl.length, sobe = S => { const L = VAL(S), i = L.indexOf(S.vl); return i < L.length - 1 ? L[i + 1] : 0; };
  const QUASE = S => S.cfg.mode === 'mineiro' ? 10 : 11;
  function mao(S) {
    S.mao++; S.round = S.mao; const d = []; for (let c = lim(S) ? 16 : 0; c < 40; c++) d.push(c); shuffle(S, d); S.hands = S.pl.map(() => d.splice(0, 3).sort((a, b) => a - b)); S.vira = S.cfg.mode === 'mineiro' ? -1 : d.pop(); S.mn = S.vira < 0 ? -1 : (S.vira >> 2) === 9 ? (lim(S) ? 4 : 0) : (S.vira >> 2) + 1; S.pe = prox(S, S.pe); const a = prox(S, S.pe); S.mz = []; S.vz = []; S.vl = VAL(S)[0]; S.rz = -1; S.fe = 0; S.pl.forEach(q => { q.n = 3; });
    ev(S, 'mao', S.mao, S.vira, a); const q = QUASE(S), on = [0, 1].filter(t => S.pt[t] === q); if (on.length === 2) { S.fe = 1; S.vl = VAL(S)[1]; ev(S, 'ferro'); } else if (on.length) { let p = a; while (S.tm[p] !== on[0]) p = prox(S, p); S.turn = p; S.ph = { k: 'onze', a }; ev(S, 'onze', on[0]); return; } abre(S, a);
  }
  const abre = (S, p) => { S.turn = p; S.ini = p; ev(S, 'turn', p); S.ph = { k: 'jg' }; };
  function ponto(S, t, v, how) { S.pt[t] = Math.min(12, S.pt[t] + v); ev(S, 'ponto', t, v, how); const m = S.pt[t] >= 12; if (m || S.last) { if (m) { S.qd[t]++; ev(S, 'queda', t, S.qd[t]); } if (S.last || S.qd[t] >= S.cfg.mel) { const w = S.last && !m ? (S.qd[0] !== S.qd[1] ? (S.qd[0] > S.qd[1] ? 0 : 1) : S.pt[0] === S.pt[1] ? -1 : S.pt[0] > S.pt[1] ? 0 : 1) : t; return win(S, w < 0 ? -1 : S.tm.indexOf(w), S.last && !m ? 'tempo' : 'doze'); } S.pt = [0, 0]; } mao(S); }
  // quem leva a mão com estas vazas (-1 empate); null = ainda não decidiu
  function dono(v) { const a = v[0], b = v[1], c = v[2]; if (v.length < 2) return null; if (a >= 0 && a === b) return a; if (a < 0 && b >= 0) return b; if (b < 0 && a >= 0) return a; if (v.length < 3) return null; return c >= 0 ? c : a; }
  function vaza(S) { let m = -2, w = []; S.mz.forEach(([p, c]) => { const f = forca(S, c); if (f > m) { m = f; w = [p]; } else if (f === m) w.push(p); }); const t = new Set(w.map(p => S.tm[p])).size > 1 ? -1 : S.tm[w[0]], p = t < 0 ? S.ini : w[0]; S.vz.push(t); ev(S, 'vaza', t, t < 0 ? -1 : w[0], S.vz.length); S.mz = []; const d = dono(S.vz); if (d != null) return d < 0 ? (ev(S, 'nada'), S.last ? ponto(S, 0, 0, 'nada') : mao(S)) : ponto(S, d, S.vl, 'vazas'); abre(S, p); }
  const pode = (S, p) => S.rz !== S.tm[p] && sobe(S) > 0 && !S.fe && !S.pt.includes(QUASE(S));
  const TRUCO = define({
    id: 'truco', n: 'Truco', ic: 'cards-three', min: 2, max: 6, par: 1, tag: 'Seis, ladrão! Paulista, mineiro ou baralho limpo', col: '#1d6b43',
    modes: [{ k: 'paulista', n: 'Paulista', d: 'Vira uma carta: a seguinte é a manilha.', ic: 'cards' }, { k: 'mineiro', n: 'Mineiro', d: 'Manilhas fixas: zap, copas, espadilha e pica-fumo. A mão vale 2.', ic: 'mountains' }, { k: 'limpo', n: 'Baralho limpo', d: 'Paulista sem 4, 5, 6 e 7: só carta boa.', ic: 'sparkle' }],
    schema: [['Truco', [{ k: 'mel', l: 'Quedas para vencer', o: [1, 2, 3], d: 1, f: 'n', h: 'Cada queda vai até 12 pontos.' }, { k: 'cob', l: 'Carta coberta', b: 1, d: 1, h: 'Da segunda vaza em diante dá para jogar uma carta virada, que não vale nada.' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: 'Uma queda de 12.', c: {} }, melhor: { n: 'Melhor de três', d: 'Duas quedas para vencer.', c: { mel: 2 } }, rapido: { n: 'Mesa rápida', d: '12 segundos por carta.', c: { timer: 12, speed: 1.5 } } },
    dur: { mao: 1500, ferro: 1700, onze: 1300, turn: 140, carta: 520, pede: 1500, aceita: 1000, corre: 1300, vaza: 1350, nada: 1300, ponto: 1500, queda: 1700, win: 1300, last: 1300 },
    create(S) { S.tm = S.pl.map((_, i) => i % 2); S.pt = [0, 0]; S.qd = [0, 0]; S.mao = 0; S.pe = ri(S, S.pl.length); mao(S); },
    act(S, p, a) {
      const h = S.ph, t = S.tm[p];
      if (h.k === 'onze') { if (a.t === 'vai') { S.vl = VAL(S)[1]; ev(S, 'aceita', p, S.vl); return abre(S, h.a); } if (a.t === 'foge') { ev(S, 'corre', p); return ponto(S, 1 - t, VAL(S)[0], 'correu'); } return false; }
      if (h.k === 'tr') {
        if (a.t === 'foge') { ev(S, 'corre', p); return ponto(S, 1 - t, S.vl, 'correu'); } if (a.t !== 'vai' && a.t !== 'tr') return false; S.vl = h.v; const de = h.de; if (a.t === 'vai') { ev(S, 'aceita', p, S.vl); S.turn = h.q; ev(S, 'turn', h.q); S.ph = { k: 'jg' }; return; }
        const v = sobe(S); if (!v) return false; S.rz = t; ev(S, 'pede', p, v); S.turn = de; S.ph = { k: 'tr', v, de: p, q: h.q }; return;
      }
      if (a.t === 'tr') { if (!pode(S, p)) return false; const v = sobe(S); S.rz = t; ev(S, 'pede', p, v); S.turn = prox(S, p); S.ph = { k: 'tr', v, de: p, q: p }; return; }
      if (a.t !== 'c' || !Number.isInteger(a.i) || S.hands[p][a.i] == null) return false; const cb = a.cb && S.cfg.cob && S.vz.length > 0; const c = S.hands[p].splice(a.i, 1)[0]; S.pl[p].n = S.hands[p].length; S.mz.push([p, cb ? -1 : c]); ev(S, 'carta', p, cb ? -1 : c); if (S.mz.length >= S.pl.length) return vaza(S); S.turn = prox(S, p); ev(S, 'turn', S.turn); S.ph = { k: 'jg' };
    },
    bot(S, p, lv) {
      const h = S.ph, H = S.hands[p], t = S.tm[p], F = H.map(c => forca(S, c)), nota = f => f >= 103 ? 1 : f >= 100 ? 0.9 : f >= 9 ? 0.66 : f >= 8 ? 0.5 : f >= 7 ? 0.36 : 0.12, top = F.slice().sort((a, b) => b - a), won = S.vz[0] === t ? 0.34 : S.vz[0] === 1 - t ? -0.22 : S.vz.length ? 0.1 : 0, base = top.length ? (nota(top[0]) * 1.1 + (top[1] != null ? nota(top[1]) * 0.8 : 0) + (top[2] != null ? nota(top[2]) * 0.25 : 0)) / (top.length > 2 ? 2.15 : top.length > 1 ? 1.9 : 1.1) : 0.4, r = (rnd(S) - 0.5) * [0, 0.5, 0.3, 0.2][lv];
      const mesa = S.mz.length ? S.mz.reduce((a, [q, c]) => { const f = forca(S, c); return f > a.f ? { f, q } : a; }, { f: -2, q: -1 }) : null, forte = base + won + r;
      if (h.k === 'onze') return { t: base + r > 0.4 ? 'vai' : 'foge' };
      if (h.k === 'tr') { const u = forte + (mesa && S.tm[mesa.q] === t ? 0.12 : 0), v = h.v; if (sobe({ ...S, vl: v }) && u > 0.86) return { t: 'tr' }; return { t: u > 0.4 + (v > 6 ? 0.12 : 0) ? 'vai' : 'foge' }; }
      if (S.fe) return { t: 'c', i: ri(S, H.length) };
      if (pode(S, p) && (S.vz.length > 0 || rnd(S) < 0.4)) { const g = mesa && top[0] > mesa.f && S.vz[0] === t; if (g || forte > 0.7 || (rnd(S) < 0.08 && S.vz[0] === t)) return { t: 'tr' }; }
      const o = H.map((_, i) => i).sort((a, b) => F[a] - F[b]); if (mesa) { if (S.tm[mesa.q] === t && (mesa.f >= 9 || S.mz.length === S.pl.length - 1)) return { t: 'c', i: o[0], cb: S.vz.length > 0 && rnd(S) < 0.3 ? 1 : 0 }; const w = o.find(i => F[i] > mesa.f), e = o.find(i => F[i] === mesa.f); if (w != null) return { t: 'c', i: w }; if (e != null && S.vz[0] === t) return { t: 'c', i: e }; return { t: 'c', i: o[0] }; }
      if (!S.vz.length) return { t: 'c', i: lv > 1 ? o[Math.max(0, o.length - (F[o[2]] >= 102 && rnd(S) < 0.6 ? 2 : 1))] : pick(S, o) }; return { t: 'c', i: S.vz[0] === t && o.length > 1 && rnd(S) < 0.5 ? o[0] : o[o.length - 1] };
    },
    auto: (S, p) => S.ph.k === 'jg' ? { t: 'c', i: S.hands[p].reduce((b, c, i, a) => forca(S, c) < forca(S, a[b]) ? i : b, 0) } : { t: 'foge' }, score: (S, p) => S.qd[S.tm[p]] * 100 + S.pt[S.tm[p]], think: () => 5000,
  });
  Object.assign(TRUCO, { VL, NP, forca, sobe, pode, GRITO, QUASE, nomeC: (S, c) => S.cfg.mode === 'mineiro' ? { 3: 'Zap', 14: 'Copas', 29: 'Espadilha', 12: 'Pica-fumo' }[c] || '' : (c >> 2) === S.mn ? ['Pica-fumo', 'Espadilha', 'Copas', 'Zap'][c & 3] : '', hide: S => ({ h: S.hands }), unhide: (S, x) => { S.hands = x.h; }, peek: (S, p) => S.hands[p], HOW: { doze: 'Chegou aos 12 pontos', tempo: 'Estava na frente quando o tempo acabou' } });

  // ====================== ÚLTIMA CARTA ======================
  // carta = cor * 20 + valor; valor 0–9, 10 pula, 11 volta, 12 mais dois; 80 = escolhe a cor, 81 = mais quatro
  const cor = c => c >= 80 ? 4 : Math.floor(c / 20), val = c => c >= 80 ? c - 67 : c % 20, pts = c => c >= 80 ? 50 : val(c) > 9 ? 20 : val(c), CORES = ['Caju', 'Uva', 'Limão', 'Goiaba']; // val: 13 cor, 14 mais quatro
  function baralho(S) { const d = []; for (let c = 0; c < 4; c++) for (let v = 0; v < 13; v++) { d.push(c * 20 + v); if (v) d.push(c * 20 + v); } for (let i = 0; i < 4; i++) d.push(80, 81); return shuffle(S, d); }
  const ok = (S, c) => { const v = val(c); if (S.ac) return S.cfg.mode === 'acumula' && (v === 14 || (v === 12 && val(S.tp) === 12)); return v > 12 || cor(c) === S.cr || (S.tp < 80 && v === val(S.tp)); };
  const conta = S => S.pl.forEach((q, p) => { q.n = S.hands[p].length; });
  function puxa(S, p, k) { const L = []; for (let i = 0; i < k; i++) { if (!S.stock.d.length) { S.stock.d = shuffle(S, S.stock.f); S.stock.f = []; if (!S.stock.d.length) break; } const c = S.stock.d.pop(); S.hands[p].push(c); L.push(c); } conta(S); S.ds = S.stock.d.length; return L; }
  function parte(S) { S.rd++; S.round = S.rd; S.stock = { d: baralho(S), f: [] }; S.hands = S.pl.map(() => []); S.pl.forEach((_, p) => puxa(S, p, S.cfg.ini)); S.hands.forEach(h => h.sort((a, b) => a - b)); let c; do { c = S.stock.d.pop(); if (val(c) > 9) S.stock.d.unshift(c); } while (val(c) > 9); S.tp = c; S.cr = cor(c); S.sn = 1; S.ac = 0; S.ds = S.stock.d.length; S.tr = 0; S.turn = ri(S, S.pl.length); ev(S, 'parte', S.rd, c); ev(S, 'turn', S.turn); S.ph = { k: 'ult' }; }
  const passo = (S, k = 1) => { const n = S.pl.length; S.turn = ((S.turn + S.sn * k) % n + n) % n; ev(S, 'turn', S.turn); S.ph = { k: 'ult' }; };
  function bateu(S, p) { const v = S.hands.map(h => h.reduce((a, c) => a + pts(c), 0)), t = v.reduce((a, b) => a + b, 0); S.pl[p].pt += t; S.pl[p].vt++; ev(S, 'bateu', p, t, S.hands.map(h => h.slice())); if (S.rd >= S.cfg.rod || S.last) { const m = Math.max(...S.pl.map(q => q.pt)), w = S.pl.map((q, i) => q.pt === m ? i : -1).filter(i => i >= 0); return win(S, w.length > 1 && !w.includes(p) ? -1 : w.includes(p) ? p : w[0], S.cfg.rod > 1 ? 'pontos' : 'bateu'); } parte(S); }
  const ULTIMA = define({
    id: 'ultima', n: 'Última Carta', ic: 'cards', min: 2, max: 8, tag: 'Cor, número, +4 e amizade acabada', col: '#c9302c',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Combine fruta ou número. Avise quando ficar com uma carta.', ic: 'cards' }, { k: 'acumula', n: 'Acumula', d: 'Recebeu +2 ou +4? Jogue outro em cima e passe a conta.', ic: 'plus' }, { k: 'sete', n: 'Sete e zero', d: 'O 7 troca de mão com alguém. O 0 gira todas as mãos.', ic: 'arrows-clockwise' }],
    schema: [['Baralho', [{ k: 'ini', l: 'Cartas no começo', o: [5, 7, 9], d: 7, f: 'n' }, { k: 'rod', l: 'Rodadas', o: [1, 2, 3, 5], d: 1, f: 'n', h: 'Quem bate leva os pontos das cartas que sobraram nas outras mãos.' }, { k: 'ate', l: 'Comprar até achar', b: 1, d: 0, h: 'Sem carta que sirva, compra até vir uma. Desligado: compra só uma.' }, { k: 'avi', l: 'Obrigatório avisar "última!"', b: 1, d: 1, h: 'Quem esquece de avisar compra duas.' }, ...COMMON(20)]]],
    presets: { padrao: { n: 'Padrão', d: '7 cartas, uma rodada.', c: {} }, rapida: { n: 'Rapidinha', d: '5 cartas.', c: { ini: 5, timer: 12 } }, longa: { n: 'Melhor pontuação', d: 'Três rodadas somando pontos.', c: { rod: 3 } } },
    dur: { parte: 1500, turn: 130, jc: e => val(e[2]) > 12 ? 900 : 620, compra: e => 380 + Math.min(4, e[2]) * 130, passa: 300, pula: 650, volta: 650, cobra: 900, avisa: 700, esq: 1300, troca: 1100, gira: 1200, bateu: e => 3200, win: 1300, last: 1300 },
    create(S) { S.pl.forEach(q => { q.pt = 0; q.vt = 0; }); S.rd = 0; parte(S); },
    act(S, p, a) {
      const h = S.ph, H = S.hands[p], n = S.pl.length;
      if (a.t === 'dr') { if (h.dw) return false; if (S.ac) { const k = S.ac; S.ac = 0; puxa(S, p, k); ev(S, 'compra', p, k, 1); return passo(S); } let L = puxa(S, p, 1); if (S.cfg.ate) for (let g = 0; g < 30 && L.length && !ok(S, L[L.length - 1]); g++) { const M = puxa(S, p, 1); if (!M.length) break; L = L.concat(M); } ev(S, 'compra', p, L.length, 0); if (!L.length || !ok(S, L[L.length - 1])) { ev(S, 'passa', p); return passo(S); } S.ph = { k: 'ult', dw: 1 }; return; }
      if (a.t === 'ps') { if (!h.dw) return false; ev(S, 'passa', p); return passo(S); }
      if (a.t !== 'c' || !Number.isInteger(a.i) || H[a.i] == null || (h.dw && a.i !== H.length - 1) || !ok(S, H[a.i])) return false; const c = H[a.i], v = val(c); if (v > 12 && !(a.cr >= 0 && a.cr < 4)) return false; const tro = S.cfg.mode === 'sete' && v === 7 && H.length > 1; if (tro && (!Number.isInteger(a.o) || a.o === p || !S.pl[a.o])) return false;
      H.splice(a.i, 1); S.stock.f.push(S.tp); S.tp = c; S.cr = v > 12 ? a.cr | 0 : cor(c); S.tr = 0; conta(S); ev(S, 'jc', p, c, S.cr); if (!H.length) { if (v === 12 || v === 14) { const q = ((p + S.sn) % n + n) % n; puxa(S, q, (S.ac || 0) + (v === 12 ? 2 : 4)); S.ac = 0; } return bateu(S, p); }
      if (H.length === 1 && S.cfg.avi) { if (a.u) ev(S, 'avisa', p); else { ev(S, 'esq', p); puxa(S, p, 2); } }
      if (S.cfg.mode === 'sete' && v === 7) { const x = S.hands[p]; S.hands[p] = S.hands[a.o]; S.hands[a.o] = x; conta(S); ev(S, 'troca', p, a.o); } if (S.cfg.mode === 'sete' && v === 0) { const o = S.hands.slice(); S.hands = o.map((_, i) => o[((i - S.sn) % n + n) % n]); conta(S); ev(S, 'gira', S.sn); }
      if (S.last && ++S.lt > n) { const m = Math.min(...S.pl.map(q => q.n)), w = S.pl.findIndex(q => q.n === m); return bateu(S, w); }
      if (v === 10) { const q = ((p + S.sn) % n + n) % n; ev(S, 'pula', q); return passo(S, 2); } if (v === 11) { S.sn = -S.sn; ev(S, 'volta', S.sn); return passo(S, n === 2 ? 2 : 1); }
      if (v === 12 || v === 14) { const k = v === 12 ? 2 : 4; if (S.cfg.mode === 'acumula') { S.ac = (S.ac || 0) + k; ev(S, 'cobra', ((p + S.sn) % n + n) % n, S.ac); return passo(S); } const q = ((p + S.sn) % n + n) % n; puxa(S, q, k); ev(S, 'compra', q, k, 1); return passo(S, 2); } passo(S);
    },
    bot(S, p, lv) {
      const H = S.hands[p], n = S.pl.length, L = H.map((c, i) => [c, i]).filter(([c, i]) => ok(S, c) && (!S.ph.dw || i === H.length - 1)); if (!L.length) return S.ph.dw ? { t: 'ps' } : { t: 'dr' }; const q = ((p + S.sn) % n + n) % n, per = S.pl[q].n < 3, cs = [0, 0, 0, 0]; H.forEach(c => { if (c < 80) cs[cor(c)]++; });
      const nota = ([c]) => { const v = val(c); let s = lv === 1 ? rnd(S) * 6 : rnd(S) * 1.5; if (v > 12) s += per ? 5 : H.length < 3 ? 4 : -3; else { s += cs[cor(c)] * 0.5; if (v >= 10) s += per ? 6 : 1.5; else s += v * 0.1; if (S.cfg.mode === 'sete' && v === 7) s += Math.min(...S.pl.map((x, i) => i === p ? 99 : x.n)) < H.length - 1 ? 6 : -5; } return s; }; const [c, i] = L.sort((a, b) => nota(b) - nota(a))[0], cr = cs.indexOf(Math.max(...cs)); let o; if (S.cfg.mode === 'sete' && val(c) === 7) { o = S.pl.map((_, j) => j).filter(j => j !== p).sort((a, b) => S.pl[a].n - S.pl[b].n)[0]; }
      return { t: 'c', i, cr, o, u: H.length === 2 && rnd(S) < [0, 0.75, 0.93, 0.99][lv] ? 1 : 0 };
    },
    auto: (S, p) => S.ph.dw ? { t: 'ps' } : { t: 'dr' }, score: (S, p) => S.pl[p].pt * 1000 + S.pl[p].vt * 500 - S.pl[p].n, think: () => 4500,
  });
  Object.assign(ULTIMA, { cor, val, pts, ok, CORES, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { bateu: 'Jogou a última carta', pontos: 'Somou mais pontos nas rodadas' } });
  if (N_) module.exports = { TRUCO, ULTIMA };
})(typeof self !== 'undefined' ? self : this);
