/* Rolê — jogos de palavras: Cartas Desumanas, Foi Sem Querer e Stop.
   Mãos, rascunhos e autoria das respostas são secretos até a hora de mostrar (S.hands e S.stock). */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, W = N_ ? require('./w-data.js') : root.RMWords; if (N_) { require('./w-cah.js'); require('./engine.js'); } const { REG, define, ri, rnd, pick, shuffle, ev, alive, win, COMMON } = C, clean = REG.magnata.cleanText;
  const ends = (S, v, how) => { const m = Math.max(...v), t = v.filter(x => x === m).length > 1; win(S, t ? -1 : v.indexOf(m), how); };

  // ====================== CARTAS ======================
  // o baralho sai da configuração: todo mundo monta a mesma lista, e pela rede só viajam números
  // as cartas oficiais (W.CAH) são todas adultas: sem +18, Cartas Desumanas usa só as do Rolê
  const DK = {}, deck = (id, c) => { const k = [id, c.b18, c.mist, c.bar, c.mode === 'escreva'].join(); if (DK[k]) return DK[k]; const of = c.b18 && (id === 'cartas' ? c.bar !== 'role' : c.mist), so = id === 'cartas' && of && c.bar !== 'tudo', me = id === 'cartas' ? W.A : W.B, ot = id === 'cartas' ? W.B : W.A, a = (of ? [W.CAH] : []).concat(so ? [] : c.b18 ? [me, W.P] : [me], c.mist ? [ot] : []); return DK[k] = { f: a.flatMap(x => x.f).filter(x => c.mode !== 'escreva' || x.split('___').length < 3), r: a.flatMap(x => x.r) }; };
  const need = f => Math.max(1, f.split('___').length - 1);
  // frase completa, com as respostas marcadas por « »
  // (maiúscula quando a lacuna abre a frase; a pontuação da resposta não dobra com a da frase)
  const cap = x => { x = String(x); return x.charAt(0).toUpperCase() + x.slice(1); }, fill = (f, r) => { if (!f.includes('___')) return f + ' «' + cap(r[0]) + '»'; let i = 0; return f.replace(/___(\.(?!\.))?/g, (_, pt, o) => { const x = String(r[i++]), ab = /(^|[.!?:]\s+)["“]?$/.test(f.slice(0, o)) && !/:\s+["“]?$/.test(f.slice(0, o)); return '«' + (ab ? cap(x) : x) + '»' + (pt && !/[.!?]$/.test(x) ? pt : ''); }); };
  function cards(id, meta) {
    const D = S => deck(id, S.cfg), judged = S => S.cfg.mode === 'juiz' || S.cfg.mode === 'flagra', txt = (S, x) => typeof x === 'string' ? x : D(S).r[x];
    const draw = S => { if (!S.stock.d.length) { const on = new Set(S.hands.flat()); S.stock.d = shuffle(S, D(S).r.map((_, i) => i).filter(i => !on.has(i))); } return S.stock.d.pop(); };
    const fillH = S => { if (S.cfg.mode !== 'escreva') S.pl.forEach((_, p) => { while (S.hands[p].length < S.cfg.mao) S.hands[p].push(draw(S)); }); };
    function start(S) {
      S.rodada++; S.round = S.rodada; if (!S.stock.b.length) S.stock.b = shuffle(S, D(S).f.map((_, i) => i)); S.fr = S.stock.b.pop(); S.nd = need(D(S).f[S.fr]); S.mz = null; S.stock.sub = {}; S.stock.ord = null; fillH(S);
      S.jz = judged(S) ? (S.jz + 1) % S.pl.length : -1; if (S.jz >= 0) S.turn = S.jz; ev(S, 'fr', S.rodada, S.fr, S.jz); S.ph = { k: 'cj', sim: 1, got: {} };
    }
    function show(S) {
      const L = Object.entries(S.stock.sub).map(([p, c]) => [+p, c]); if (S.cfg.aza) L.push([-1, Array.from({ length: S.nd }, () => draw(S))]); shuffle(S, L); S.mz = L.map(x => x[1]); S.stock.ord = L.map(x => x[0]);
      ev(S, 'mesa', S.mz.length); S.ph = S.jz >= 0 ? { k: 'jz' } : { k: 'vt', sim: 1, got: {} }; if (S.jz >= 0) S.turn = S.jz;
    }
    // L: quais respostas da mesa ganharam
    function award(S, L, votes) { const o = S.stock.ord; L.forEach(i => { if (o[i] >= 0) S.pl[o[i]].pt++; }); ev(S, 'pt', L, o.slice(), votes || null, S.mz); finish(S); }
    function finish(S) { const v = S.pl.map(q => q.pt), m = Math.max(...v); if (m >= S.cfg.alvo || S.last) { if (v.filter(x => x === m).length === 1 || S.last) return ends(S, v, m >= S.cfg.alvo ? 'pontos' : 'tempo'); } start(S); }
    const E = define({
      ...meta, id, min: 3, max: 8,
      schema: [['Partida', [{ k: 'alvo', l: 'Pontos para vencer', o: [3, 5, 7, 10], d: 5, f: 'n' }, { k: 'mao', l: 'Cartas na mão', o: [5, 7, 10], d: 7, f: 'n' }, ...(id === 'cartas' ? [{ k: 'bar', l: 'Baralho', o: ['cah', 'role', 'tudo'], d: 'cah', f: 'brl', h: 'O oficial é o de Cartas Contra a Humanidade em português: 587 cartas, todas +18.' }] : []), { k: 'b18', l: 'Cartas +18', b: 1, d: 1, h: id === 'cartas' ? 'Desligado, saem as oficiais e ficam só as cartas leves do Rolê.' : 'Desligue se tiver criança ou sogra na mesa.' }, { k: 'mist', l: 'Misturar com o outro baralho', b: 1, d: 0, h: 'Junta as cartas de Cartas Desumanas e de Foi Sem Querer.' }, { k: 'aza', l: 'Resposta do acaso', b: 1, d: 0, h: 'O baralho também joga uma carta por rodada. Se ela ganhar, a vergonha é de todos.' }, { k: 'troca', l: 'Pode trocar a mão', b: 1, d: 1, h: 'Custa 1 ponto e vem uma mão nova.' }, ...COMMON(60)]]],
      presets: { padrao: { n: 'Padrão', d: id === 'cartas' ? 'Cartas oficiais, 5 pontos.' : '5 pontos, com +18.', c: {} }, familia: { n: 'Família', d: 'Sem cartas +18.', c: { b18: 0 } }, tudo: { n: 'Tudo junto', d: 'Todos os baralhos e o acaso na mesa.', c: { ...(id === 'cartas' ? { bar: 'tudo' } : {}), mist: 1, aza: 1, alvo: 7 } } },
      dur: { fr: 1300, mesa: 900, quem: 1500, pt: 4600, win: 1300, last: 1300 },
      create(S) { S.pl.forEach(q => { q.pt = 0; }); S.hands = S.pl.map(() => []); S.stock = { d: [], b: [], sub: {}, ord: null }; S.rodada = 0; S.jz = ri(S, S.pl.length); start(S); },
      actors: S => S.ph.sim ? alive(S).filter(p => !(p in S.ph.got) && !(S.ph.k === 'cj' && p === S.jz)) : [S.turn],
      act(S, p, a) {
        const h = S.ph;
        if (h.k === 'cj') {
          if (a.t === 'tr') { if (!S.cfg.troca || S.pl[p].pt < 1 || S.cfg.mode === 'escreva') return false; S.pl[p].pt--; S.hands[p] = []; fillH(S); return; }
          if (a.t !== 'cj') return false;
          if (S.cfg.mode === 'escreva' && a.x != null) { const x = clean(a.x, 70); if (!x) return false; S.stock.sub[p] = [x]; }
          else { const c = a.c, H = S.cfg.mode === 'escreva' ? null : S.hands[p]; if (!H) S.stock.sub[p] = [draw(S)]; else { if (!Array.isArray(c) || c.length !== S.nd || new Set(c).size !== c.length || c.some(i => !Number.isInteger(i) || i < 0 || i >= H.length)) return false; S.stock.sub[p] = c.map(i => H[i]); S.hands[p] = H.filter((_, i) => !c.includes(i)); } }
          h.got[p] = 1; if (!E.actors(S).length) show(S); return;
        }
        if (h.k === 'jz') { if (a.t !== 'jz' || !Number.isInteger(a.i) || !S.mz[a.i]) return false; if (S.cfg.mode === 'flagra') { S.ph = { k: 'qm', i: a.i }; return; } return award(S, [a.i]); }
        if (h.k === 'qm') { if (a.t !== 'qm' || !Number.isInteger(a.o) || a.o === p || a.o < -1 || a.o >= S.pl.length || (a.o < 0 && !S.cfg.aza)) return false; const ok = S.stock.ord[h.i] === a.o ? 1 : 0; if (ok) S.pl[p].pt++; ev(S, 'quem', p, a.o, ok); return award(S, [h.i]); }
        if (h.k === 'vt') { if (a.t !== 'vt' || !Number.isInteger(a.i) || !S.mz[a.i] || S.stock.ord[a.i] === p) return false; h.got[p] = a.i; if (E.actors(S).length) return; const v = S.mz.map((_, i) => Object.values(h.got).filter(x => x === i).length), m = Math.max(...v); return award(S, v.map((x, i) => x === m ? i : -1).filter(i => i >= 0), v); }
        return false;
      },
      bot(S, p) {
        const k = S.ph.k; if (k === 'cj') return S.cfg.mode === 'escreva' ? { t: 'cj', c: [] } : { t: 'cj', c: shuffle(S, S.hands[p].map((_, i) => i)).slice(0, S.nd) };
        if (k === 'jz') return { t: 'jz', i: ri(S, S.mz.length) }; if (k === 'qm') return { t: 'qm', o: pick(S, S.pl.map((_, i) => i).filter(i => i !== p)) }; return { t: 'vt', i: pick(S, S.mz.map((_, i) => i).filter(i => S.stock.ord[i] !== p)) };
      },
      auto: (S, p) => E.bot(S, p, 2), score: (S, p) => S.pl[p].pt, think: S => S.ph.k === 'cj' ? 22000 : 14000,
    });
    const see = (S, p) => ({ h: S.hands[p], m: S.stock.ord ? S.stock.ord.indexOf(p) : -1, s: S.stock.sub[p] || null });
    return Object.assign(E, { D, txt, fill, cap, judged, botMs: S => S.ph.k === 'cj' ? 2500 + Math.random() * 6000 : 3000 + Math.random() * 3000, hide: S => ({ h: S.pl.map((_, p) => see(S, p)), H: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.H; S.stock = x.s; }, peek: see, HOW: { pontos: 'Fez mais gente passar vergonha', tempo: 'Tinha mais pontos quando acabou' } });
  }
  const CAR = cards('cartas', {
    n: 'Cartas Desumanas', ic: 'cards', tag: 'As cartas de Cartas Contra a Humanidade, em português', col: '#2f2a3d',
    cred: 'Baralho oficial em português: © Cards Against Humanity, LLC (<a href="https://www.cardsagainsthumanity.com" target="_blank" rel="noopener">cardsagainsthumanity.com</a>), licença <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>, com correções de texto e 13 cartas a menos. O Rolê não tem ligação com a empresa.',
    modes: [{ k: 'juiz', n: 'Com juiz', d: 'A cada rodada uma pessoa lê a frase e escolhe a melhor resposta.', ic: 'gavel' }, { k: 'voto', n: 'Votação', d: 'Todo mundo joga e todo mundo vota, menos na própria carta.', ic: 'users-three' }, { k: 'escreva', n: 'Escreva a sua', d: 'Sem cartas na mão: você inventa a resposta e a mesa vota.', ic: 'pencil-simple' }],
  });
  const FDP = cards('fdp', {
    n: 'Foi Sem Querer', ic: 'smiley-wink', tag: 'Baralho bem brasileiro, no estilo Foi de Propósito', col: '#c23a1e',
    modes: [{ k: 'juiz', n: 'Com juiz', d: 'O juiz da rodada lê a frase e dá o ponto para a pior resposta.', ic: 'gavel' }, { k: 'flagra', n: 'Flagrante', d: 'Depois de escolher, o juiz ainda tenta adivinhar quem jogou. Acertou, também pontua.', ic: 'magnifying-glass-plus' }, { k: 'voto', n: 'Votação', d: 'Todos jogam e todos votam.', ic: 'users-three' }],
  });

  // ====================== STOP ======================
  const LT = 'ABCDEFGHIJLMNOPRSTUV', valid = (x, l) => { const n = W.norm(x); return n.length > 1 && n[0].toUpperCase() === l; };
  function rod(S) {
    S.rodada++; S.round = S.rodada; if (S.cfg.mode === 'raio' || !S.ct) { const a = shuffle(S, (S.cfg.mode === 'raio' ? [...new Set(W.SETS.classico.concat(W.SETS.zoeira))] : W.SETS[S.cfg.mode].slice())); S.ct = a.slice(0, S.cfg.mode === 'raio' ? 3 : S.cfg.cats); }
    let l = [...LT].filter(x => !S.us.includes(x)); if (!l.length) { S.us = ''; l = [...LT]; } S.lt = pick(S, l); S.us += S.lt; S.hands = S.pl.map(() => S.ct.map(() => '')); S.an = null; S.stp = -1; ev(S, 'let', S.rodada, S.lt); S.ph = { k: 'es', sim: 1, got: {}, lim: S.cfg.mode === 'raio' ? 25 : S.cfg.tempo, free: 1 };
  }
  function reveal(S) { S.an = S.hands.map(h => h.slice()); if (!S.cfg.val) return points(S, {}); S.ph = { k: 'va', sim: 1, got: {}, lim: 40, free: 1 }; ev(S, 'ver'); }
  function points(S, got) {
    const n = S.pl.length, bad = {}; Object.values(got).forEach(L => { if (Array.isArray(L)) L.forEach(([p, c]) => { bad[p + '-' + c] = (bad[p + '-' + c] || 0) + 1; }); }); const R = S.pl.map(() => S.ct.map(() => 0));
    S.ct.forEach((_, c) => { const ok = S.an.map((h, p) => valid(h[c], S.lt) && (bad[p + '-' + c] || 0) * 2 <= n - 1 - (n > 2 ? 0 : 1) ? W.norm(h[c]) : ''), k = ok.filter(Boolean).length; ok.forEach((x, p) => { if (x) R[p][c] = k === 1 && n > 2 ? 15 : ok.filter(y => y === x).length > 1 ? 5 : 10; }); });
    const s = R.map(r => r.reduce((a, b) => a + b, 0)); s.forEach((v, p) => { S.pl[p].pt += v; }); ev(S, 'pts', R, s, S.an); if (S.rodada >= S.cfg.rod || S.last) return ends(S, S.pl.map(q => q.pt), S.last ? 'tempo' : 'pontos'); rod(S);
  }
  const know = (S, c, q) => { const a = W.DIC[c][S.lt]; return a && rnd(S) < q ? pick(S, a) : ''; };
  const STP = define({
    id: 'stop', n: 'Stop', ic: 'pencil-simple', min: 2, max: 8, tag: 'Uma letra, várias categorias e alguém gritando STOP', col: '#1c7c54',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Nome, animal, comida, lugar e companhia.', ic: 'pencil-simple' }, { k: 'zoeira', n: 'Zoeira', d: 'Desculpa para faltar, motivo do término, coisa de vó…', ic: 'smiley-wink' }, { k: 'raio', n: 'Relâmpago', d: 'Três categorias sorteadas e 25 segundos por letra.', ic: 'lightning' }],
    schema: [['Partida', [{ k: 'rod', l: 'Rodadas', o: [3, 5, 8, 10], d: 5, f: 'n' }, { k: 'cats', l: 'Categorias', o: [5, 6, 8], d: 6, f: 'n' }, { k: 'tempo', l: 'Tempo para escrever', o: [45, 60, 90, 120], d: 60, f: 's' }, { k: 'val', l: 'Conferir as respostas', b: 1, d: 1, h: 'Depois de cada letra, a mesa pode derrubar resposta inventada. Cai se mais da metade contestar.' }, ...COMMON(30).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Padrão', d: '5 letras, 6 categorias.', c: {} }, curta: { n: 'Rapidinha', d: '3 letras de 45 s.', c: { rod: 3, tempo: 45, cats: 5 } }, longa: { n: 'Tarde de domingo', d: '10 letras, 8 categorias.', c: { rod: 10, cats: 8, tempo: 90 } } },
    dur: { let: 1500, stop: 1000, ver: 300, pts: 5200, win: 1300, last: 1300 },
    create(S) { S.cfg.timer = 0; S.pl.forEach(q => { q.pt = 0; }); S.rodada = 0; S.us = ''; S.ct = null; rod(S); },
    act(S, p, a) {
      const h = S.ph, put = r => { if (Array.isArray(r)) S.hands[p] = S.ct.map((_, i) => clean(r[i], 28)); };
      if ((h.k === 'es' || h.k === 'co') && a.t === 'ra') return put(a.r);
      if ((h.k === 'es' || h.k === 'co') && a.t === 'st') { put(a.r); h.got[p] = 1; if (h.k === 'es' && a.stop && S.hands[p].every(Boolean) && !STP.actors(S).every(q => q === p)) { S.stp = p; ev(S, 'stop', p); if (STP.actors(S).length) { S.ph = { k: 'co', sim: 1, got: { ...h.got }, lim: 3, free: 1 }; return; } } if (!STP.actors(S).length) reveal(S); return; }
      if (h.k === 'va' && a.t === 'va') { h.got[p] = (Array.isArray(a.x) ? a.x : []).filter(x => Array.isArray(x) && Number.isInteger(x[0]) && Number.isInteger(x[1]) && x[0] !== p && S.an[x[0]] && x[1] >= 0 && x[1] < S.ct.length).slice(0, 64).map(x => [x[0], x[1]]); if (!STP.actors(S).length) points(S, h.got); return; }
      return false;
    },
    bot(S, p, lv) {
      if (S.ph.k === 'va') { const x = []; S.an.forEach((r, q) => q !== p && r.forEach((w, c) => { const n = W.norm(w); if (n && valid(w, S.lt) && !(W.DIC[S.ct[c]][S.lt] || []).some(y => W.norm(y) === n) && (n.length < 3 || !/[aeiou]/.test(n) || /(.)\1\1/.test(n))) x.push([q, c]); })); return { t: 'va', x }; }
      const q = [0, 0.5, 0.7, 0.9][lv] * (S.ph.k === 'co' ? 0.75 : 1), r = S.ct.map(c => know(S, c, q)); return { t: 'st', r, stop: r.every(Boolean) ? 1 : 0 };
    },
    auto: (S, p) => S.ph.k === 'va' ? { t: 'va', x: [] } : { t: 'st', r: S.hands[p] }, score: (S, p) => S.pl[p].pt, think: S => S.ph.k === 'es' ? S.ph.lim * 800 : S.ph.k === 'va' ? 12000 : 2000,
  });
  Object.assign(STP, { valid, CAT: W.CAT, botMs: S => S.ph.k === 'es' ? S.ph.lim * 1000 * ([0, 0.75, 0.62, 0.48][S.cfg.bot] + Math.random() * 0.25) : S.ph.k === 'va' ? 1500 + Math.random() * 2500 : 400 + Math.random() * 900, hide: S => ({ h: S.hands }), unhide: (S, x) => { S.hands = x.h; }, peek: (S, p) => S.hands[p], HOW: { pontos: 'Mais pontos no caderno', tempo: 'Mais pontos quando acabou o tempo' } });
  if (N_) module.exports = { CAR, FDP, STP };
})(typeof self !== 'undefined' ? self : this);
