/* Rolê — Impostor (palavra secreta e votação) e Rabisco (desenhar e adivinhar).
   As palavras ficam em S.hands e S.stock; cada pessoa só recebe a sua. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, W = N_ ? require('./w-data.js') : root.RMWords, I = N_ ? require('./w-imp.js') : root.RMImp, DR = N_ ? require('./w-draw.js') : root.RMDraw, { define, ri, rnd, pick, shuffle, ev, win, COMMON } = C, norm = W.norm;
  const limpa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const fim = (S, how) => { const v = S.pl.map(q => q.pt * 1000 + (q.ac || 0)), m = Math.max(...v), w = v.map((x, i) => x === m ? i : -1).filter(i => i >= 0); win(S, w.length > 1 ? -1 : w[0], how); };

  // ====================== IMPOSTOR ======================
  const NI = S => S.cfg.imp || (S.pl.length > 6 ? 2 : 1);
  function rodada(S) {
    S.rd++; S.round = S.rd; const n = S.pl.length, us = S.H.us || (S.H.us = []); if (us.length > I.IMP.length - 4) us.splice(0, us.length - 3); let i; do i = ri(S, I.IMP.length); while (us.includes(i)); us.push(i); const s = ri(S, 2), P = I.IMP[i], A = shuffle(S, S.pl.map((_, p) => p)), par = S.cfg.mode === 'paranoia' ? pick(S, [0, 1, 1, 1, 2]) : NI(S), imp = A.slice(0, Math.min(par, Math.floor((n - 1) / 2) || 1, par)); const k = S.cfg.mode === 'infiltrado' ? 0 : 1;
    S.stock = { i, s, imp }; S.cat = P.c; S.dc = []; S.vz = 0; S.rv = null; S.hands = S.pl.map((_, p) => imp.includes(p) ? (k ? { w: '', i: 1 } : { w: P.w[1 - s] }) : { w: P.w[s] }); S.ini = S.ini == null ? ri(S, n) : (S.ini + 1) % n; S.turn = S.ini; ev(S, 'pal', S.rd, P.c); ev(S, 'turn', S.turn); S.ph = { k: 'dc', lim: S.cfg.fala ? 60 : S.cfg.tdc };
  }
  const voltas = S => S.cfg.vol || (S.pl.length < 5 ? 2 : 1);
  function conta(S) {
    const n = S.pl.length, V = S.hands.map(h => h.v), c = {}, { imp, i, s } = S.stock; V.forEach(v => { if (v != null) c[v] = (c[v] || 0) + 1; }); const m = Math.max(...Object.values(c)), T = Object.keys(c).map(Number).filter(k => c[k] === m), ac = T.length === 1 ? T[0] : -2; // -2 empate, -1 "ninguém"
    S.rv = { v: V, imp, ac, w: I.IMP[i].w[s], x: S.cfg.mode === 'infiltrado' ? I.IMP[i].w[1 - s] : '' }; ev(S, 'voto', V, ac); if (ac >= 0 && imp.includes(ac)) { const o = [I.IMP[i].w[s]].concat(shuffle(S, I.IMP.filter((q, j) => j !== i && q.c === S.cat).flatMap(q => q.w).concat(shuffle(S, I.IMP.filter(q => q.c !== S.cat).flatMap(q => q.w)).slice(0, 4)).filter(x => x !== I.IMP[i].w[1 - s])).slice(0, 4), [I.IMP[i].w[1 - s]]); S.stock.o = shuffle(S, o); S.turn = ac; ev(S, 'pego', ac); S.ph = { k: 'ad', o: S.stock.o, lim: 25 }; S.rv.w = S.rv.x = ''; return; } pontos(S, null);
  }
  function pontos(S, ok) {
    const { imp, i, s } = S.stock, { v, ac } = S.rv, g = S.pl.map(() => 0), P = I.IMP[i].w; S.rv.w = P[s]; S.rv.x = S.cfg.mode === 'infiltrado' ? P[1 - s] : ''; if (!imp.length) { v.forEach((x, p) => { if (x === -1) g[p] += 2; }); if (ac >= 0) g[ac] += 1; } else { const pego = ac >= 0 && imp.includes(ac); v.forEach((x, p) => { if (imp.includes(p)) g[p] += pego ? (p === ac ? (ok ? 2 : 0) : 1) : 3; else { if (pego && !ok) g[p] += 2; if (imp.includes(x)) { g[p] += 1; S.pl[p].ac++; } } }); }
    g.forEach((x, p) => { S.pl[p].pt += x; }); ev(S, 'fimr', { ...S.rv, imp: imp.slice() }, g, ok == null ? -1 : ok ? 1 : 0); if (S.rd >= S.cfg.rod || S.last) { const v = S.pl.map(q => q.pt * 1000 + q.ac), m = Math.max(...v); if (S.last || S.rd >= S.cfg.rod + 3 || v.filter(x => x === m).length < 2) return fim(S, 'pontos'); ev(S, 'desem'); } rodada(S);
  }
  const IMPOSTOR = define({
    id: 'impostor', n: 'Impostor', ic: 'mask-happy', min: 3, max: 8, tag: 'Todos sabem a palavra, menos um', col: '#5b2a86',
    modes: [{ k: 'classico', n: 'Clássico', d: 'O impostor sabe que é o impostor e só conhece a categoria.', ic: 'mask-happy' }, { k: 'infiltrado', n: 'Infiltrado', d: 'O impostor recebe uma palavra parecida e nem sabe que é ele.', ic: 'eye-slash' }, { k: 'paranoia', n: 'Paranoia', d: 'Pode haver um, dois ou nenhum impostor. Dá para votar em ninguém.', ic: 'question' }],
    schema: [['Rodada', [{ k: 'rod', l: 'Palavras na partida', o: [3, 5, 7, 10], d: 5, f: 'n' }, { k: 'vol', l: 'Dicas por pessoa', o: [0, 1, 2, 3], d: 0, f: 'autoz', h: 'Automático: duas até 4 pessoas, uma com mais gente.' }, { k: 'imp', l: 'Impostores', o: [0, 1, 2], d: 0, f: 'autoz', h: 'Automático: um até 6 pessoas, dois com 7 ou 8.' }, { k: 'fala', l: 'Dicas em voz alta', b: 1, d: 0, h: 'Para quem está na mesma sala: ninguém digita, cada um fala a sua dica.' }, { k: 'tdc', l: 'Tempo da dica', o: [20, 30, 45, 60], d: 30, f: 's' }, ...COMMON(0).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Padrão', d: '5 palavras.', c: {} }, curta: { n: 'Curtinha', d: '3 palavras, dica rápida.', c: { rod: 3, tdc: 20 } }, sala: { n: 'Todo mundo junto', d: 'Dicas faladas em voz alta.', c: { fala: 1, rod: 5 } } },
    dur: { desem: 1300, pal: 1700, turn: 150, dica: 1100, vai: 900, voto: 2900, pego: 1300, chute: 1300, fimr: 5200, win: 1300, last: 1300 },
    create(S) { S.cfg.timer = 0; S.pl.forEach(q => { q.pt = 0; q.ac = 0; }); S.rd = 0; rodada(S); }, actors: S => S.ph.k === 'vt' ? S.pl.map((_, p) => p).filter(p => !(p in S.ph.got)) : [S.turn],
    act(S, p, a) {
      const h = S.ph, n = S.pl.length;
      if (h.k === 'dc') { if (a.t !== 'dc') return false; const x = S.cfg.fala ? '' : limpa(a.x, 26); if (!S.cfg.fala && !x && !a.z) return false; const w = S.hands[p].w; if (x && w && norm(x).includes(norm(w))) return false; S.dc.push([p, x]); ev(S, 'dica', p, x); S.turn = (p + 1) % n; if (S.turn === S.ini && ++S.vz >= voltas(S)) { ev(S, 'vai'); S.ph = { k: 'vt', sim: 1, got: {}, lim: 60, free: 1 }; return; } ev(S, 'turn', S.turn); S.ph = { k: 'dc', lim: h.lim }; return; }
      if (h.k === 'vt') { if (a.t !== 'vt' || !Number.isInteger(a.o) || a.o === p || !(S.pl[a.o] || (a.o === -1 && S.cfg.mode === 'paranoia'))) return false; S.hands[p].v = a.o; h.got[p] = 1; if (!IMPOSTOR.actors(S).length) conta(S); return; }
      if (h.k === 'ad' && a.t === 'ad' && h.o[a.i] != null) { const ok = h.o[a.i] === I.IMP[S.stock.i].w[S.stock.s]; ev(S, 'chute', p, h.o[a.i], ok ? 1 : 0); return pontos(S, ok); } return false;
    },
    bot(S, p, lv) {
      const h = S.ph, { i, s, imp } = S.stock, P = I.IMP[i], eu = imp.includes(p), us = S.dc.map(d => norm(d[1])), sv = x => !us.includes(norm(x)) && !P.w.some(w => norm(x).includes(norm(w))); if (h.k === 'dc') { const L = P.d[eu ? 1 - s : s].filter(sv), G = I.IMP.filter(q => q.c === P.c && q !== P).flatMap(q => q.d[0]).filter(sv); return { t: 'dc', x: L.length && rnd(S) < (eu ? 0.75 : 0.96) ? pick(S, L) : pick(S, G) || 'hmm' }; }
      if (h.k === 'ad') { const c = h.o.indexOf(P.w[s]); return { t: 'ad', i: rnd(S) < [0, 0.3, 0.45, 0.65][lv] ? c : ri(S, h.o.length) }; }
      const A = P.d[s].map(norm), B = P.d[1 - s].map(norm), nota = S.pl.map(() => (rnd(S) - 0.5) * [0, 3, 1.6, 0.9][lv]); S.dc.forEach(([q, x]) => { const y = norm(x); nota[q] += A.includes(y) ? -1 : B.includes(y) ? 1.3 : S.cfg.fala || !y ? 0 : 0.5; }); if (eu) S.pl.forEach((_, q) => { nota[q] = rnd(S) * 2; }); const o = S.pl.map((_, q) => q).filter(q => q !== p).sort((x, y) => nota[y] - nota[x]); if (S.cfg.mode === 'paranoia' && nota[o[0]] < 0.15 && rnd(S) < 0.6) return { t: 'vt', o: -1 }; return { t: 'vt', o: o[0] };
    },
    auto: (S, p) => S.ph.k === 'dc' ? { t: 'dc', x: S.cfg.fala ? '' : '…', z: 1 } : S.ph.k === 'ad' ? { t: 'ad', i: ri(S, S.ph.o.length) } : { t: 'vt', o: (p + 1 + ri(S, S.pl.length - 1)) % S.pl.length }, score: (S, p) => S.pl[p].pt, think: S => S.ph.k === 'dc' ? 9000 : 12000,
  });
  Object.assign(IMPOSTOR, { voltas, botMs: S => S.ph.k === 'dc' ? 1500 + Math.random() * 2500 : S.ph.k === 'vt' ? 2500 + Math.random() * 5000 : 2500 + Math.random() * 1500, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { pontos: 'Enganou e desconfiou melhor' } });

  // ====================== RABISCO ======================
  // traço = cor + largura + pontos; cada número vira um caractere a partir de U+0100. Área: 240 x 180.
  const LX = 240, LY = 180, CORES = ['#241a2e', '#e5383b', '#ff8a3c', '#ffc928', '#17a05d', '#1f7ae0', '#7d3fe0', '#e0489b', '#8a5a3c', '#ffffff'], LARG = [2, 5, 11, 22], en = v => String.fromCharCode(0x100 + Math.max(0, Math.min(255, Math.round(v)))), dec = (s, i) => s.charCodeAt(i) - 0x100;
  const traco = (cor, w, pts) => en(cor) + en(w) + pts.map(([x, y]) => en(x) + en(y)).join(''), valido = s => typeof s === 'string' && s.length >= 4 && s.length <= 1300 && s.length % 2 === 0 && [...s].every(c => { const v = c.charCodeAt(0); return v >= 0x100 && v < 0x200; }) && dec(s, 0) < CORES.length && dec(s, 1) < LARG.length;
  const boneco = w => { const d = DR[w]; return d ? d.split('!').map(t => traco(0, 1, (t.match(/../gs) || []).map(c => [...c].map(q => (q === '~' ? 92 : q.charCodeAt(0)) - 35)).map(([x, y]) => [39 + x * 1.8, 9 + y * 1.8]))) : []; };
  const lista = S => S.cfg.dif === 'mix' ? I.PAL.facil.concat(I.PAL.medio, I.PAL.dificil) : I.PAL[S.cfg.dif], masc = (w, ab) => [...w].map((c, i) => /[\s-]/.test(c) ? c : ab.includes(i) ? c : '_').join('');
  function quadro(S) {
    const n = S.pl.length; if (S.qd >= n * S.cfg.rod || S.last) return fim(S, S.last ? 'tempo' : 'pontos'); S.qd++; S.round = Math.ceil(S.qd / n); S.turn = (S.ini + S.qd - 1) % n; const us = S.H.us || (S.H.us = []), L = lista(S).filter(w => !us.includes(w)), B = L.filter(w => DR[w]), Z = Object.keys(DR), o = []; while (o.length < 3) { const w = pick(S, L.length > 6 ? L : lista(S)); if (!o.includes(w)) o.push(w); }
    S.H.b = pick(S, B.length ? B : Z); S.hands = S.pl.map(() => ({})); S.hands[S.turn] = { o }; S.stock = { w: '' }; S.tr = []; S.mk = ''; S.ab = []; S.fz = 0; ev(S, 'quem', S.turn, S.qd); S.ph = { k: 'esc', lim: 15 };
  }
  const chuta = S => S.pl.map((_, p) => p).filter(p => p !== S.turn), falta = S => chuta(S).filter(p => !(p in S.ph.got));
  function lev(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; }
  const letras = S => [...S.stock.w].map((c, i) => i).filter(i => /[^\s-]/.test(S.stock.w[i])), podeDica = S => S.ab.length < Math.floor(letras(S).length / 3);
  const limT = S => S.cfg.mode === 'relampago' ? 35 : S.cfg.tempo;
  function acerta(S, p) { const k = Object.values(S.ph.got).filter(x => x > 0).length, v = Math.max(2, 10 - 2 * k - S.ab.length - Math.min(3, Math.floor((S.hands[p].k || 0) / 2))); S.ph.got[p] = v; // letra revelada e chute demais tiram pontos
    S.pl[p].pt += v; ev(S, 'certo', p, v); if (!falta(S).length) fecha(S); }
  function fecha(S) { const g = S.ph.got, k = Object.values(g).filter(x => x > 0).length, d = Math.round(10 * k / (S.pl.length - 1)); S.pl[S.turn].pt += d; ev(S, 'fimq', S.turn, S.stock.w, S.pl.map((_, p) => p === S.turn ? d : g[p] || 0)); quadro(S); }
  const RAB = define({
    id: 'rabisco', n: 'Rabisco', ic: 'pencil-simple', min: 2, max: 8, tag: 'Um desenha, os outros adivinham', col: '#1f7ae0',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Quem acerta antes ganha mais. Quem desenha pontua a cada acerto.', ic: 'pencil-simple' }, { k: 'relampago', n: 'Relâmpago', d: 'Só 35 segundos por desenho.', ic: 'lightning' }, { k: 'traco', n: 'Um traço só', d: 'Levantou o dedo, acabou o desenho.', ic: 'path' }],
    schema: [['Rabisco', [{ k: 'rod', l: 'Vezes que cada um desenha', o: [1, 2, 3], d: 1, f: 'n' }, { k: 'tempo', l: 'Tempo do desenho', o: [45, 60, 80, 120], d: 80, f: 's' }, { k: 'dif', l: 'Palavras', o: ['facil', 'medio', 'dificil', 'mix'], d: 'mix', f: 'dif' }, ...COMMON(0).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Padrão', d: 'Cada um desenha uma vez.', c: {} }, criancas: { n: 'Para crianças', d: 'Palavras fáceis e mais tempo.', c: { dif: 'facil', tempo: 120 } }, dificil: { n: 'Artistas', d: 'Palavras difíceis, duas vezes cada.', c: { dif: 'dificil', rod: 2 } } },
    dur: { quem: 1300, comeca: 500, certo: 0, chu: 0, fimq: 4600, win: 1300, last: 1300 },
    create(S) { S.cfg.timer = 0; S.pl.forEach(q => { q.pt = 0; }); S.qd = 0; S.ini = ri(S, S.pl.length); quadro(S); }, actors: S => S.ph.k === 'des' ? [S.turn].concat(falta(S)) : [S.turn],
    act(S, p, a) {
      const h = S.ph, art = p === S.turn;
      if (h.k === 'esc') { if (a.t !== 'esc') return false; const w = a.b ? S.H.b : S.hands[p].o[a.i]; if (!w) return false; S.H.us.push(w); if (S.H.us.length > 150) S.H.us.shift(); S.hands[p] = { w }; S.stock = { w, d: a.b ? boneco(w).slice(0, S.cfg.mode === 'traco' ? 1 : 40) : null }; S.mk = masc(w, []); ev(S, 'comeca', p); S.ph = { k: 'des', sim: 1, got: {}, lim: limT(S), free: 1, dz: p }; return; }
      if (h.k !== 'des') return false; if (a.t === 'nop') return;
      if (art) {
        if (a.t === 'tr') { if (!valido(a.s) || (S.cfg.mode === 'traco' && S.tr.length) || S.tr.length > 160 || S.tr.reduce((x, y) => x + y.length, 0) + a.s.length > 11000) return false; S.tr.push(a.s); return; } if (a.t === 'un') { if (S.cfg.mode === 'traco') return false; S.tr.pop(); return; } if (a.t === 'lp') { if (S.cfg.mode === 'traco') return false; S.tr = []; return; }
        if (a.t === 'dica') { if (!podeDica(S)) return false; S.ab.push(pick(S, letras(S).filter(i => !S.ab.includes(i)))); S.mk = masc(S.stock.w, S.ab); return; }
        if (a.t === 'ac') { if (!Number.isInteger(a.o) || !falta(S).includes(a.o) || !S.mm || S.mm[a.o] !== S.mm[p]) return false; return acerta(S, a.o); } if (a.t === 'fim') return fecha(S); return false;
      }
      if (a.t === 'de') { h.got[p] = 0; if (!falta(S).length) fecha(S); return; } if (a.t !== 'chu') return false; const x = limpa(a.x, 32), y = norm(x), w = norm(S.stock.w); if (!y) return false; if (y === w || y.replace(/^(o|a|os|as|um|uma) /, '') === w) return acerta(S, p); const q = w.length > 3 && lev(y, w) <= 1; S.hands[p] = { q: q ? x : '', k: (S.hands[p].k || 0) + 1 }; if (!q) ev(S, 'chu', p, x);
    },
    bot(S, p, lv) {
      if (S.ph.k === 'esc') return { t: 'esc', b: 1 }; if (p === S.turn) { const d = S.stock.d || []; if (S.tr.length < d.length) return { t: 'tr', s: d[S.tr.length] }; return rnd(S) < 0.16 && podeDica(S) ? { t: 'dica' } : { t: 'nop' }; }
      if (!S.tr.length) return { t: 'nop' }; const f = S.stock.d ? Math.min(1, S.tr.length / S.stock.d.length) : Math.min(1, S.tr.length / 8); if (rnd(S) < [0, 0.14, 0.26, 0.42][lv] * f + S.ab.length * 0.06) return { t: 'chu', x: S.stock.w }; const L = lista(S).filter(w => w.length < 14); return { t: 'chu', x: pick(S, L) };
    },
    auto: (S, p) => S.ph.k === 'esc' ? { t: 'esc', i: 0 } : p === S.turn ? { t: 'fim' } : { t: 'de' }, score: (S, p) => S.pl[p].pt, think: S => 6000,
  });
  Object.assign(RAB, { boneco, valido, DES: Object.keys(DR), LX, LY, CORES, LARG, traco, dec, botMs: (S, p) => S.ph.k === 'esc' ? 1200 + Math.random() * 1500 : p === S.turn ? 700 + Math.random() * 900 : limT(S) * 1000 * (0.1 + Math.random() * 0.22), hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; if (S.H && !S.H.us) S.H.us = []; }, peek: (S, p) => S.hands[p], HOW: { pontos: 'Desenhou e adivinhou melhor', tempo: 'Tinha mais pontos quando o tempo acabou' } });
  if (N_) module.exports = { IMPOSTOR, RAB };
})(typeof self !== 'undefined' ? self : this);
