/* Rolê — Sabe-Tudo: perguntas com quatro alternativas, todos respondem ao mesmo tempo em segredo.
   A certa e as perguntas usadas ficam em S.stock; a escolha de cada um em S.hands. Os dois só aparecem no evento 'rev'. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, W = N_ ? require('./w-quiz.js') : root.RMQuiz, { define, ri, rnd, pick, shuffle, ev, alive, win, COMMON } = C;
  const CK = W.CATS.map(c => 'c_' + c[0]), VALE = 10, RAPIDO = 5, INI = 5, TETO = 30;
  const elim = S => S.cfg.mode === 'eliminacao', bets = S => S.cfg.mode === 'aposta', dentro = S => S.dz || alive(S), ultima = S => !elim(S) && !S.dz && !!S.cfg.dob && S.rd === S.cfg.rod;
  // aparelho dividido (ou simulador, que não tem servidor): a pressa é medida na tela de cada um; fora isso vale a ordem de chegada
  const naTela = S => !S.mm || S.mm.some((x, i) => x !== i);
  const nivel = S => { if (elim(S)) return S.rd < 3 ? 1 : S.rd < 6 ? 2 : 3; const k = S.cfg.dif, f = S.rd / S.cfg.rod; if (S.dz) return k === 'facil' ? 1 : 2; return pick(S, k === 'facil' ? [1, 1, 1, 2] : k === 'medio' ? [1, 2, 2, 2, 3] : k === 'dificil' ? [2, 3, 3, 3] : f <= 0.34 ? [1, 1, 2] : f <= 0.67 ? [1, 2, 2, 3] : [2, 2, 3, 3]); };
  function sorteia(S) {
    const T = S.stock, on = CK.map((k, i) => S.cfg[k] ? i : -1).filter(i => i >= 0), d = nivel(S), livre = f => W.B.map((_, i) => i).filter(i => !T.us.includes(i) && f(W.B[i]));
    if (!T.bg.length) { T.bg = shuffle(S, on.slice()); if (T.bg.length > 1 && T.bg[T.bg.length - 1] === T.uc) T.bg.unshift(T.bg.pop()); } const c = T.uc = T.bg.pop(); let L = livre(b => b.c === c && b.d === d);
    for (let k = 1; !L.length && k < 3; k++) L = livre(b => b.c === c && Math.abs(b.d - d) === k); if (!L.length) L = livre(b => on.includes(b.c)); if (!L.length) L = livre(() => true);
    const i = pick(S, L), b = W.B[i], ix = shuffle(S, [0, 1, 2, 3]); T.us.push(i); T.q = { c: b.c, d: b.d, t: b.q, o: ix.map(j => b.a[j]) }; T.c = ix.indexOf(0);
  }
  function proxima(S) {
    S.rd++; S.round = S.rd; sorteia(S); const q = S.stock.q; S.hands = S.pl.map(() => ({ a: 0, r: null, d: 0 })); S.stock.or = []; S.q = { c: q.c, d: q.d }; ev(S, 'cat', S.rd, q.c, q.d, ultima(S) ? 1 : 0, S.dz ? 1 : 0);
    if (bets(S) && !S.dz) S.ph = { k: 'ap', sim: 1, got: {}, lim: S.cfg.timer }; else abre(S);
  }
  function abre(S) { const q = S.q = S.stock.q; S.log.forEach(e => { if (e[1] === 'perg') e.length = 3; }); ev(S, 'perg', S.rd, q.t, q.o); S.ph = { k: 'rs', sim: 1, got: {}, lim: S.cfg.timer }; }
  const melhor = (S, L) => { const v = L.map(p => (elim(S) ? S.pl[p].vd : S.pl[p].pt) * 1000 + S.pl[p].ac), m = Math.max(...v); return L.filter((_, i) => v[i] === m); };
  function decide(S, how) { const V = alive(S), L = melhor(S, V), k = elim(S) ? 'vd' : 'pt'; if (L.length === 1) return win(S, L[0], V.some(p => p !== L[0] && S.pl[p][k] === S.pl[L[0]][k]) ? 'acertos' : how); if (S.nd >= 3) return win(S, -1, 'empate'); S.nd++; S.dz = L; proxima(S); }
  function confere(S) {
    const T = S.stock, H = S.hands, A = dentro(S), c = T.c, ok = A.filter(p => H[p].r === c), tela = naTela(S), sorte = S.pl.map(() => rnd(S)), pr = ok.slice().sort((a, b) => tela ? H[a].d - H[b].d || sorte[a] - sorte[b] : T.or.indexOf(a) - T.or.indexOf(b))[0], x = ultima(S) ? 2 : 1, salva = elim(S) && !ok.length;
    const R = A.map(p => {
      const q = S.pl[p], h = H[p], bom = h.r === c; let g = 0; if (bom) q.ac++;
      if (!S.dz) { if (elim(S)) { if (!bom && !salva) { q.vd--; g = -1; } } else if (bets(S)) { const v = q.pt; q.pt = Math.max(0, v + (bom ? 1 : -1) * h.a * x); g = q.pt - v; } else if (bom) { g = (VALE + (p === pr ? RAPIDO : 0)) * x; q.pt += g; } }
      return [p, h.r == null ? -1 : h.r, h.a * x, g];
    });
    ev(S, 'rev', c, R, pr == null ? -1 : pr, salva ? 1 : 0);
    if (S.dz) { if (pr != null) return win(S, pr, 'desempate'); if (S.nd >= 3) return win(S, -1, 'empate'); S.nd++; return proxima(S); }
    if (elim(S)) { const F = A.filter(p => S.pl[p].vd <= 0); F.forEach(p => { S.pl[p].out = 1; S.pl[p].o = S.rd; }); if (F.length) ev(S, 'fora', F); const V = alive(S); if (V.length === 1) return win(S, V[0], 'ultimo'); if (S.last) return decide(S, 'tempo'); if (S.rd >= TETO) return decide(S, 'vidas'); return proxima(S); }
    if (S.last) return decide(S, S.rd >= S.cfg.rod ? 'pontos' : 'tempo'); if (S.rd >= S.cfg.rod) return decide(S, 'pontos'); proxima(S);
  }
  const SABE = [0, [0, 0.64, 0.44, 0.3], [0, 0.82, 0.62, 0.44], [0, 0.94, 0.82, 0.66]], LE = [0, [60, 65], [42, 55], [28, 40]]; // chance de acertar por nível e dificuldade; décimos de segundo para responder
  const E = define({
    id: 'quiz', n: 'Sabe-Tudo', ic: 'brain', min: 2, max: 8, tag: 'Perguntas para a turma toda, resposta em segredo', col: '#6a3fc0',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Acertou, ganha 10 pontos. O mais rápido a acertar ganha 5 a mais.', ic: 'star' }, { k: 'aposta', n: 'Aposta', d: 'Veja a categoria, aposte 1, 2 ou 3 pontos em segredo e responda. Errou, perde a aposta.', ic: 'coins' }, { k: 'eliminacao', n: 'Eliminação', d: 'Três vidas para cada um. A dificuldade sobe até sobrar uma pessoa.', ic: 'heart' }],
    schema: [['Perguntas', [{ k: 'rod', l: 'Número de perguntas', o: [5, 10, 15, 20], d: 10, f: 'n', h: 'Vale para Clássico e Aposta. A Eliminação vai até sobrar uma pessoa.' }, { k: 'timer', l: 'Tempo para responder', o: [10, 15, 20, 30, 45, 0], d: 20, f: 's' }, { k: 'dif', l: 'Dificuldade', o: ['mix', 'facil', 'medio', 'dificil'], d: 'mix', f: 'dif', h: 'Mistas: começam fáceis e terminam difíceis. Na Eliminação a dificuldade sobe sozinha.' }, { k: 'dob', l: 'Última pergunta vale em dobro', b: 1, d: 1, h: 'Vale para Clássico e Aposta.' }, { k: 'vid', l: 'Vidas na Eliminação', o: [1, 2, 3, 4, 5], d: 3, f: 'n' }, ...COMMON(20).slice(1)]],
      ['Categorias', W.CATS.map((c, i) => ({ k: CK[i], l: c[1], b: 1, d: 1, ...(i === W.CATS.length - 1 ? { h: 'Se desligar todas, o jogo liga todas de novo.' } : {}) }))]],
    presets: { padrao: { n: 'Padrão', d: '10 perguntas, 20 segundos cada.', c: {} }, rapido: { n: 'Rapidinho', d: '5 perguntas, 15 segundos.', c: { rod: 5, timer: 15 } }, familia: { n: 'Família', d: 'Fáceis e com mais tempo.', c: { dif: 'facil', timer: 30 } }, fera: { n: 'Para feras', d: '20 perguntas difíceis.', c: { rod: 20, dif: 'dificil', timer: 15 } } },
    dur: { cat: 1900, perg: 350, rev: e => 5400 + e[2].length * 150, fora: 1500, win: 1300, last: 1300 },
    create(S) { S.rd = 0; S.nd = 0; S.dz = null; S.pl.forEach(q => { q.pt = bets(S) ? INI : 0; q.ac = 0; q.vd = S.cfg.vid; }); S.stock = { us: [], bg: [], uc: -1, q: null, c: 0, or: [] }; S.turn = 0; proxima(S); },
    actors: S => S.ph.sim ? dentro(S).filter(p => !(p in S.ph.got)) : [],
    act(S, p, a) {
      const h = S.hands[p];
      if (S.ph.k === 'ap') { if (a.t !== 'a' || ![1, 2, 3].includes(a.v)) return false; h.a = a.v; }
      else if (S.ph.k === 'rs') { if (a.t !== 'r' || !Number.isInteger(a.r) || a.r < -1 || a.r > 3) return false; h.r = a.r; h.d = Number.isFinite(a.d) ? Math.max(5, Math.min(9998, Math.round(a.d))) : 9999; S.stock.or.push(p); }
      else return false;
      S.ph.got[p] = 1; const F = E.actors(S); if (!F.length) return S.ph.k === 'ap' ? abre(S) : confere(S);
      const bt = S.H.bt || {}; if (!S.ph.qk && F.every(x => bt[x])) S.ph = { ...S.ph, qk: 1 }; // só faltam bots: param de enrolar
    },
    bot(S, p, lv) {
      if (S.ph.k === 'ap') { const d = S.q.d, q = S.pl[p], top = Math.max(...dentro(S).map(x => S.pl[x].pt)), r = rnd(S); if (lv < 2) return { t: 'a', v: 1 + ri(S, 3) }; if (ultima(S) && q.pt < top && r < 0.8) return { t: 'a', v: 3 }; const v = SABE[lv][d]; return { t: 'a', v: v > 0.7 ? (r < 0.85 ? 3 : 2) : v > 0.55 ? (r < 0.6 ? 2 : r < 0.8 ? 3 : 1) : r < 0.75 ? 1 : 2 }; }
      const T = S.stock, L = LE[lv], ok = rnd(S) < SABE[lv][S.q.d]; return { t: 'r', r: ok ? T.c : (T.c + 1 + ri(S, 3)) % 4, d: Math.round(L[0] + rnd(S) * L[1] + S.q.t.length * 0.12) };
    },
    auto: S => S.ph.k === 'ap' ? { t: 'a', v: 1 } : { t: 'r', r: -1 },
    // só bots passam por aqui: serve também para saber quem é bot
    botMs(S, p) { const B = S.H.bt || (S.H.bt = {}); B[p] = 1; const sp = S.cfg.speed, so = E.actors(S).every(x => B[x]); if (S.ph.qk) return (250 + Math.random() * 850) / sp; if (so) return (700 + Math.random() * 1800) / sp; const L = LE[S.cfg.bot], T = S.cfg.timer ? S.cfg.timer * 780 : 1e9; return S.ph.k === 'ap' ? (1200 + Math.random() * 2600) / sp : Math.min(T, (L[0] + Math.random() * L[1]) * 100 / Math.min(1.5, sp)); },
    score: (S, p) => { const q = S.pl[p]; return elim(S) ? (q.out ? q.o * 100 - 1e6 : q.vd * 1000) + q.ac : q.pt * 1000 + q.ac; }, think: () => 6500,
  });
  const san = E.sanitize; E.sanitize = c => { const r = san(c); if (!CK.some(k => r[k])) CK.forEach(k => { r[k] = 1; }); return r; };
  Object.assign(E, { CATS: W.CATS, elim, bets, dentro, ultima, naTela, VALE, RAPIDO, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { pontos: 'Somou mais pontos', tempo: 'Estava na frente quando o tempo acabou', ultimo: 'Foi quem sobrou no palco', vidas: 'Terminou com mais vidas', acertos: 'Empatou na frente e tinha mais acertos', desempate: 'Acertou primeiro no desempate', empate: 'Ninguém acertou o desempate' } });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
