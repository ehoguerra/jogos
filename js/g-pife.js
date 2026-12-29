/* Rolê — Pife (também chamado de cacheta): nove cartas, três jogos de três. Dois baralhos.
   A mão de cada um fica em S.hands e o monte em S.stock: nada disso viaja aberto. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, B = N_ ? require('./baralho.js') : root.RMBaralho, { define, ri, rnd, pick, shuffle, ev, alive, win, COMMON } = C;
  const val = c => c >> 2, nai = c => c & 3, id = (p, n) => (p % 13) * 4 + n; // p: posição na sequência, 0 a 13 (o Ás vale 0 e 13)

  // ---------- Bateu? ----------
  // separa TODAS as cartas em exatamente k jogos de três ou mais; devolve os jogos ou null.
  // cur = carta que é curinga (-1 = nenhuma). Vale no máximo um curinga fazendo papel de outra carta por jogo; ele também pode valer por ele mesmo.
  function tenta(q, w, k, left) {
    if (!left) return k ? null : []; if (!k || left < 3 * k) return null; let c = 0; while (c < 52 && !q[c]) c++; if (c > 51) return null; const mx = left - 3 * (k - 1), v = val(c), n = nai(c);
    const usa = ids => { // ids do jogo; a que falta vira curinga (ou qualquer outra, se ela fizer falta em outro jogo)
      const f0 = ids.filter(x => !q[x]); if (f0.length > 1 || (f0.length && !w)) return null;
      for (const f of f0.length ? f0 : w ? [-1].concat(ids.filter(x => x !== c)) : [-1]) { ids.forEach(x => { if (x !== f) q[x]--; }); const r = tenta(q, w - (f >= 0 ? 1 : 0), k - 1, left - ids.length); ids.forEach(x => { if (x !== f) q[x]++; }); if (r) return [ids.map(x => x === f ? -1 : x)].concat(r); } return null;
    };
    for (let L = Math.min(mx, 13); L > 2; L--) for (const P of v ? [v] : [0, 13]) for (let s = Math.max(0, P - L + 1); s <= Math.min(P, 14 - L); s++) { const ids = []; for (let i = 0; i < L; i++) ids.push(id(s + i, n)); const r = usa(ids); if (r) return r; }
    const O = [0, 1, 2, 3].filter(x => x !== n); for (let m = 7; m; m--) { const ids = [c].concat(O.filter((_, i) => m >> i & 1).map(x => v * 4 + x)); if (ids.length < 3 || ids.length > mx) continue; const r = usa(ids); if (r) return r; } return null;
  }
  function fecha(cs, cur, k) {
    const m = cur >= 0 ? cs.filter(c => c === cur).length : 0; if (cs.length < 3 * k) return null;
    for (let w = Math.min(m, k); w >= 0; w--) { const q = new Int8Array(52); cs.forEach(c => { q[c]++; }); if (cur >= 0) q[cur] -= w; const g = tenta(q, w, k, cs.length); if (g) return g.map(j => j.map(c => c < 0 ? cur : c)); } return null;
  }
  // h com o tamanho da mão ou uma a mais. nao = carta que não pode sobrar (a que acabou de sair do descarte). Devolve { g: jogos, s: sobra ou -1, dez: 1 se usou todas }
  function bate(h, cur, k, tam, nao = -1) {
    const g = fecha(h, cur, k); if (g) return { g, s: -1, dez: h.length > tam ? 1 : 0 }; if (h.length <= tam) return null;
    for (const c of new Set(h)) { if (c === nao || c === cur) continue; const r = h.slice(); r.splice(r.indexOf(c), 1); const j = fecha(r, cur, k); if (j) return { g: j, s: c, dez: 0 }; } return null;
  }

  // ---------- Quanto falta para bater ----------
  // todos os jogos possíveis de três (e de quatro, para o modo rápido)
  const ALVO = { 3: [], 4: [] }; for (const L of [3, 4]) { for (let n = 0; n < 4; n++) for (let s = 0; s + L < 15; s++) ALVO[L].push(Array.from({ length: L }, (_, i) => id(s + i, n))); for (let v = 0; v < 13; v++) for (let m = 0; m < 16; m++) { const T = [0, 1, 2, 3].filter(i => m >> i & 1); if (T.length === L) ALVO[L].push(T.map(x => v * 4 + x)); } }
  const COM = { 3: Array.from({ length: 52 }, () => []), 4: Array.from({ length: 52 }, () => []) }; for (const L of [3, 4]) ALVO[L].forEach(t => t.forEach(c => COM[L][c].push(t)));
  const bits = x => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
  // pedaços de jogo que existem na mão: máscara das cartas -> { z: quantas, a, b: cartas que ajudam (52 bits em duas partes) }
  function pedacos(h, cur, cap) {
    const M = new Map(), pos = {}; h.forEach((c, i) => { (pos[c] = pos[c] || []).push(i); }); const add = (m, z, a, b) => { const o = M.get(m); if (o) { o.a |= a; o.b |= b; } else M.set(m, { m, z, a, b }); }, feito = new Set();
    for (const c in pos) for (const t of COM[cap][c]) {
      if (feito.has(t)) continue; feito.add(t); const S = t.filter(x => pos[x]); for (let s = 1; s < 1 << S.length; s++) {
        const U = S.filter((_, i) => s >> i & 1); let a = 0, b = 0; t.forEach(x => { if (!U.includes(x)) { if (x < 26) a |= 1 << x; else b |= 1 << (x - 26); } });
        const g = (i, m) => { if (i === U.length) return add(m, U.length, a, b); for (const p of pos[U[i]]) g(i + 1, m | 1 << p); }; g(0, 0);
      }
    }
    const so = [], L = [...M.values()]; if (cur >= 0 && pos[cur]) for (const o of L.map(o => ({ ...o }))) for (const p of pos[cur]) if (o.z < cap && !(o.m >> p & 1)) { const cheio = o.z + 1 === cap, w = { m: o.m | 1 << p, z: o.z + 1, a: cheio ? 0 : o.a, b: cheio ? 0 : o.b }, x = M.get(w.m); if (!x || x.z < w.z) L.push(w); else { x.a |= w.a; x.b |= w.b; } }
    L.forEach(o => { if (o.z === 1) so[31 - Math.clz32(o.m)] = o; }); return { L: L.filter(o => o.z > 1), so };
  }
  /* Para cada carta que dá para descartar (e para "nenhuma", em .t): d = quantas cartas faltam trocar para bater, a e b = cartas que diminuem isso. */
  function analisa(h, cur, k, tam) {
    const n = h.length, U = (1 << n) - 1, R = Array.from({ length: n }, () => ({ d: 99, a: 0, b: 0 })), t = { d: 99, a: 0, b: 0 }, P3 = pedacos(h, cur, 3), P4 = tam === 7 ? pedacos(h, cur, 4) : null;
    const poe = (o, d, a, b) => { if (d < o.d) { o.d = d; o.a = a; o.b = b; } else if (d === o.d) { o.a |= a; o.b |= b; } };
    const soma = (m, cov, a, b, us, so) => { const g = k - us, L = U & ~m, r = bits(L); if (g > 0) for (let i = 0; i < n; i++) if (L >> i & 1 && so[i]) { a |= so[i].a; b |= so[i].b; } poe(t, tam - cov - Math.min(g, r), a, b); for (let i = 0; i < n; i++) if (L >> i & 1) poe(R[i], tam - cov - Math.min(g, r - 1), a, b); };
    if (P4) { const A = [{ m: 0, z: 0, a: 0, b: 0 }].concat(P4.L), D = [{ m: 0, z: 0, a: 0, b: 0 }].concat(P3.L); for (const x of A) for (const y of D) if (!(x.m & y.m)) soma(x.m | y.m, x.z + y.z, x.a | y.a, x.b | y.b, (x.z ? 1 : 0) + (y.z ? 1 : 0), x.z ? P3.so : P4.so); }
    else { const L = P3.L.sort((x, y) => y.z - x.z), g = (i, m, cov, a, b, us) => { soma(m, cov, a, b, us, P3.so); if (us < k) for (let j = i; j < L.length; j++) { const x = L[j]; if (!(x.m & m)) g(j + 1, m | x.m, cov + x.z, a | x.a, b | x.b, us + 1); } }; g(0, 0, 0, 0, 0, 0); }
    return { R, t };
  }
  const tem = (o, c) => c < 26 ? o.a >>> c & 1 : o.b >>> (c - 26) & 1, falta = (h, cur, k, tam) => { const r = analisa(h, cur, k, tam); return h.length > tam ? Math.min(...r.R.map(x => x.d)) : r.t.d; };
  // jogos que já estão prontos na mão, para pintar e arrumar: [[índices], …], cobrindo o maior número de cartas
  function prontos(h, cur, k) {
    const L = [], pos = {}; h.forEach((c, i) => { (pos[c] = pos[c] || []).push(i); }); const tr = [0, 1, 2, 3], junta = ids => { const f = ids.filter(x => !pos[x]), w = cur >= 0 && pos[cur]; if (f.length > 1 || (f.length && !w)) return; for (const x of f.length ? f : w ? [-1].concat(ids) : [-1]) { const g = (i, r) => { if (i === ids.length) return L.push(r); for (const p of ids[i] === x ? w : pos[ids[i]]) if (!r.includes(p)) g(i + 1, r.concat(p)); }; g(0, []); } };
    for (let z = 5; z > 2; z--) { for (const n of tr) for (let s = 0; s + z < 15; s++) junta(Array.from({ length: z }, (_, i) => id(s + i, n))); if (z < 5) for (let v = 0; v < 13; v++) for (let m = 0; m < 16; m++) if (bits(m) === z) junta(tr.filter(i => m >> i & 1).map(x => v * 4 + x)); }
    let b = [], bn = 0; const M = L.map(j => j.reduce((a, i) => a | 1 << i, 0)), g = (i, m, u, c) => { if (c > bn) { bn = c; b = u; } if (u.length < k) for (let j = i; j < L.length && c + L[j].length * (k - u.length) > bn; j++) if (!(M[j] & m)) g(j + 1, m | M[j], u.concat([L[j]]), c + L[j].length); }; g(0, 0, [], 0); return b;
  }

  // ---------- Partida ----------
  const seg = (S, p) => { const n = S.pl.length; do p = (p + 1) % n; while (S.pl[p].out); return p; }, topo = S => S.lx.length ? S.lx[S.lx.length - 1] : -1;
  const conta = S => { S.pl.forEach((q, p) => { q.n = S.hands[p].length; }); S.mt = S.stock.d.length; };
  function mao(S) {
    S.mao++; S.round = S.mao; const d = shuffle(S, B.novo(2)); S.hands = S.pl.map(q => q.out ? [] : d.splice(0, S.tam)); S.vira = S.cfg.mode === 'cacheta' ? d.pop() : -1; S.cur = S.vira < 0 ? -1 : id(val(S.vira) + 1, nai(S.vira));
    S.stock = { d, f: [], u: -1, q: [] }; S.lx = []; S.rem = 0; S.pl.forEach(q => { q.pg = []; q.ds = []; }); S.ini = seg(S, S.ini); conta(S); ev(S, 'mao', S.mao, S.vira, S.cur); vez(S, S.ini);
  }
  const vez = (S, p) => { S.turn = p; ev(S, 'turn', p); S.ph = { k: 'co' }; };
  const lider = S => { const L = alive(S), f = p => (S.cfg.mode === 'cacheta' ? S.pl[p].pt : S.pl[p].vt), m = Math.max(...L.map(f)); return L.filter(p => f(p) === m); };
  function tempo(S) { // o relógio acabou no meio da mão: quem está na frente; empatou, quem está mais perto de bater
    S.pl.forEach((q, p) => { q.ft = q.out ? 0 : falta(S.hands[p], S.cur, S.kj, S.tam); }); const L = lider(S), F = L.map(p => S.pl[p].ft), m = Math.min(...F), W = L.filter((_, i) => F[i] === m); win(S, W.length > 1 ? -1 : W[0], 'tempo');
  }
  function passa(S, p) { if (S.last && (S.lt = (S.lt || 0) + 1) > alive(S).length * 2) return tempo(S); vez(S, seg(S, p)); }
  // acabou o monte: embaralha o que foi descartado. Depois de três vezes, a mão morre sem ninguém pontuar
  function enche(S) { if (S.stock.d.length) return true; if (S.stock.f.length < 2 || S.rem > 2) return false; const t = S.stock.f.pop(); S.stock.d = shuffle(S, S.stock.f); S.stock.f = [t]; S.lx = [t]; S.rem++; ev(S, 'mistura'); return true; }
  function ganha(S, p, b, dez) {
    const cx = S.cfg.mode === 'cacheta', v = dez ? 2 : 1, ft = S.hands.map((h, q) => q === p || S.pl[q].out ? 0 : falta(h, S.cur, S.kj, S.tam)); S.pl[p].vt++; S.pl.forEach((q, i) => { q.ft = ft[i]; }); const perdeu = cx ? alive(S).filter(q => q !== p) : []; perdeu.forEach(q => { S.pl[q].pt = Math.max(0, S.pl[q].pt - v); });
    ev(S, 'bate', p, b.g, b.s, dez ? 1 : 0, S.hands.map((h, q) => q === p ? [] : h.slice()), ft);
    if (perdeu.some(q => !S.pl[q].pt)) S.fora++; perdeu.forEach(q => { if (!S.pl[q].pt) { S.pl[q].out = 1; S.pl[q].o = S.fora; ev(S, 'sai', q); } }); if (cx && alive(S).length < 2) return win(S, p, 'ultimo'); if (!cx && S.pl[p].vt >= S.cfg.rod) return win(S, p, S.cfg.rod > 1 ? 'vit' : 'um'); if (S.last) { const L = lider(S); return win(S, L.length < 2 ? L[0] : L.includes(p) ? p : -1, 'tempo'); } mao(S);
  }
  // fecha a mão de p com a carta do descarte (se tirou = 1) e termina
  const batida = (S, p, tirou) => { let h = S.hands[p], nao = S.ph.lx == null ? -1 : S.ph.lx; if (tirou) { nao = topo(S); h = h.concat(nao); } const b = bate(h, S.cur, S.kj, S.tam, nao); if (!b) return null; if (tirou) { S.lx.pop(); S.stock.f.pop(); S.hands[p] = h; conta(S); } return b; };
  // o que o descarte faz por p agora
  const podeB = (S, p) => { const h = S.hands[p]; if (S.ph.k === 'de') return bate(h, S.cur, S.kj, S.tam, S.ph.lx == null ? -1 : S.ph.lx) ? 1 : 0; if (S.ph.k === 'co' && fecha(h, S.cur, S.kj)) return 1; const t = topo(S); return t >= 0 && bate(h.concat(t), S.cur, S.kj, S.tam, t) ? 2 : 0; };

  // ---------- Bots ----------
  const vistos = (S, p, lv) => { const s = new Int8Array(52); S.hands[p].forEach(c => { s[c]++; }); if (S.vira >= 0) s[S.vira]++; if (lv > 2) S.stock.f.forEach(c => { s[c]++; }); else S.lx.forEach(c => { s[c]++; }); return s; };
  const ajuda = (o, s) => { let n = 0; for (let c = 0; c < 52; c++) if (tem(o, c)) n += Math.max(0, 2 - s[c]); return n; };
  // quanto a carta c parece servir para q, pelo que q pegou e jogou fora
  const risco = (S, q, c) => { const P = S.pl[q], v = val(c), n = nai(c), d = (a, b) => Math.min(Math.abs(a - b), 13 - Math.abs(a - b)); let r = 0; P.pg.forEach(x => { if (val(x) === v && nai(x) !== n) r += 1; else if (nai(x) === n && d(val(x), v) < 3) r += d(val(x), v) === 1 ? 1.2 : 0.8; }); P.ds.forEach(x => { if (val(x) === v) r -= 0.25; else if (nai(x) === n && d(val(x), v) < 2) r -= 0.3; }); return r; };
  function descarte(S, p, lv) {
    const h = S.hands[p], nao = S.ph.lx == null ? -1 : S.ph.lx, A = analisa(h, S.cur, S.kj, S.tam).R, s = vistos(S, p, lv), q = seg(S, p); let b = -1, bn = -1e9; h.forEach((c, i) => { if (c === nao || (c === S.cur && lv > 0)) return; const o = A[i], x = -o.d * (lv === 1 ? 6 : 100) + (lv === 1 ? rnd(S) * 9 : ajuda(o, s) + (lv > 2 ? -1.5 * risco(S, q, c) + rnd(S) * 0.5 : rnd(S) * 9)); if (x > bn) { bn = x; b = c; } }); return b < 0 ? h.find(c => c !== nao) : b;
  }
  function pega(S, p, lv) { const t = topo(S); if (t < 0) return false; const h = S.hands[p], H = h.concat(t), a = analisa(h, S.cur, S.kj, S.tam).t, A = analisa(H, S.cur, S.kj, S.tam).R.filter((_, i) => H[i] !== t), d = Math.min(...A.map(x => x.d)); return d < a.d && (lv > 2 || rnd(S) < (lv > 1 ? 0.88 : 0.7)); }

  const E = define({
    id: 'pife', n: 'Pife', ic: 'cards', min: 2, max: 6, tag: 'Nove cartas, três jogos. Bateu, levou', col: '#2f5d8a',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Nove cartas e nenhum curinga. Feche três jogos e bata.', ic: 'cards' }, { k: 'cacheta', n: 'Cacheta', d: 'Vira uma carta: a seguinte do mesmo naipe é o curinga. Perdeu todos os pontos, saiu.', ic: 'star' }, { k: 'rapido', n: 'Rápido', d: 'Sete cartas: um jogo de três e um de quatro.', ic: 'lightning' }],
    schema: [['Pife', [{ k: 'rod', l: 'Vitórias para ganhar', o: [1, 3, 5], d: 1, f: 'n', h: 'No modo Cacheta não conta: ganha quem sobrar.' }, { k: 'pts', l: 'Pontos no começo (modo Cacheta)', o: [5, 10, 15], d: 5, f: 'n', h: 'Quem não bate perde 1 ponto, ou 2 se a batida foi com dez cartas.' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: 'Uma vitória decide.', c: {} }, melhor: { n: 'Melhor de cinco', d: 'Três vitórias, ou 10 pontos na Cacheta.', c: { rod: 3, pts: 10 } }, ligeiro: { n: 'Mesa ligeira', d: '15 segundos por jogada e 5 pontos na Cacheta.', c: { timer: 15, pts: 5, speed: 1.5 } } },
    dur: { mao: 1900, turn: 130, co: 640, de: 560, fora: 500, mistura: 1200, morta: 1500, bate: 6200, sai: 1000, win: 1300, last: 1300 },
    create(S) { S.kj = S.cfg.mode === 'rapido' ? 2 : 3; S.tam = S.kj > 2 ? 9 : 7; S.pl.forEach(q => { q.vt = 0; q.ft = 0; q.pt = S.cfg.mode === 'cacheta' ? S.cfg.pts : 0; }); S.mao = 0; S.fora = 0; S.ini = ri(S, S.pl.length); mao(S); },
    act(S, p, a) {
      const h = S.ph, H = S.hands[p]; if (Array.isArray(a.o) && a.o.length === H.length && a.o.every(Number.isInteger) && a.o.slice().sort((x, y) => x - y).join() === H.slice().sort((x, y) => x - y).join()) S.hands[p] = a.o.slice(); // a pessoa arrumou a mão
      if (h.k === 'fo') { if (a.t === 'bt') { const b = batida(S, p, 1); return b ? ganha(S, p, b, b.dez) : false; } if (a.t !== 'no') return false; const r = S.stock.q; return r.length ? fora(S, r, h.de) : passa(S, h.de); }
      if (h.k === 'co') {
        if (a.t === 'bt') { const g = fecha(H, S.cur, S.kj); if (g) return ganha(S, p, { g, s: -1 }, 0); const b = batida(S, p, 1); return b ? ganha(S, p, b, b.dez) : false; }
        if (a.t === 'mo') { if (!enche(S)) { ev(S, 'morta'); return S.last ? tempo(S) : mao(S); } const c = S.stock.d.pop(); S.hands[p].push(c); S.stock.u = c; conta(S); ev(S, 'co', p, 'm', -1); S.ph = { k: 'de' }; return; }
        if (a.t !== 'lx' || !S.lx.length) return false; const c = S.lx.pop(); S.stock.f.pop(); S.hands[p].push(c); S.stock.u = -1; const P = S.pl[p]; P.pg.push(c); if (P.pg.length > 5) P.pg.shift(); if (!S.lx.length && S.stock.f.length) S.lx = S.stock.f.slice(-1); conta(S); ev(S, 'co', p, 'l', c); S.ph = { k: 'de', lx: c }; return;
      }
      if (a.t === 'bt') { const b = batida(S, p, 0); return b ? ganha(S, p, b, b.dez) : false; }
      if (a.t !== 'de' || !Number.isInteger(a.c) || a.c === h.lx) return false; const i = S.hands[p].indexOf(a.c); if (i < 0) return false; S.hands[p].splice(i, 1); S.lx.push(a.c); S.stock.f.push(a.c); if (S.lx.length > 6) S.lx.shift(); const P = S.pl[p]; P.ds.push(a.c); if (P.ds.length > 6) P.ds.shift(); const j = P.pg.indexOf(a.c); if (j >= 0) P.pg.splice(j, 1); conta(S); ev(S, 'de', p, a.c);
      // quem bate com esta carta fora da vez? o próximo já pode pegar na vez dele
      const L = []; for (let q = seg(S, seg(S, p)); q !== p; q = seg(S, q)) { if (bate(S.hands[q].concat(a.c), S.cur, S.kj, S.tam, a.c)) L.push(q); } if (L.length && L[0] !== seg(S, p) && !bate(S.hands[seg(S, p)].concat(a.c), S.cur, S.kj, S.tam, a.c)) return fora(S, L, p); passa(S, p);
    },
    bot(S, p, lv) {
      if (S.ph.k === 'fo') return { t: lv > 1 || rnd(S) < 0.8 ? 'bt' : 'no' }; if (podeB(S, p)) return { t: 'bt' }; if (S.ph.k === 'co') return { t: pega(S, p, lv) ? 'lx' : 'mo' }; return { t: 'de', c: descarte(S, p, lv) };
    },
    auto(S, p) { if (S.ph.k === 'fo') return { t: 'no' }; if (S.ph.k === 'co') return { t: 'mo' }; const u = S.stock.u; return { t: 'de', c: u >= 0 && u !== S.cur && S.hands[p].includes(u) ? u : descarte(S, p, 2) }; },
    score: (S, p) => S.cfg.mode === 'cacheta' ? S.pl[p].pt * 1e4 + (S.pl[p].o || 0) * 100 + S.pl[p].vt : S.pl[p].vt * 100 - S.pl[p].ft, think: S => S.ph.k === 'co' ? 3000 : 6000,
  });
  // quem mais bateria com a carta fica em S.stock.q, que é segredo. Com o aparelho passando de mão em mão, o prazo é maior
  function fora(S, L, de) { const m = S.mm; S.turn = L[0]; S.stock.q = L.slice(1); ev(S, 'fora', L[0]); S.ph = { k: 'fo', de, lim: m && m.some((x, i) => x !== i) ? 30 : 12 }; }
  Object.assign(E, { val, nai, fecha, bate, analisa, falta, prontos, tem, topo, podeB: (S, h, p) => podeB({ ...S, hands: { [p]: h } }, p), hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { um: 'Bateu primeiro', vit: 'Chegou primeiro às vitórias combinadas', ultimo: 'Foi quem sobrou na mesa', tempo: 'Estava na frente quando o tempo acabou' } });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
