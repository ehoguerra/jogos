/* Rolê — Disse me Disse: a história passa de mão em mão, uma vez escrita, outra desenhada. No fim, cada história é aberta e a mesa vota.
   S.stock.al[a] = folhas da história a [{p, k: 'f'|'d', v, nm}]; S.hands[p] = o que a pessoa recebeu nesta passada. O rascunho do desenho fica só no servidor (S.H.ra). */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, W = N_ ? require('./w-disse.js') : root.RMDisse; if (N_) require('./g-fala.js');
  const { define, ri, rnd, pick, shuffle, ev, win, COMMON, REG } = C, RB = REG.rabisco, MAXL = 5000;
  const limpa = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n), nz = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const puxa = S => S.cfg.mode === 'puxadinho', mem = S => S.cfg.mode === 'memoria', LISTA = { puxadinho: 'CENA', memoria: 'COISA' };
  // o que se faz na passada s: frase ou desenho
  const tipo = (S, s) => s === 0 ? 'f' : puxa(S) ? 'd' : mem(S) ? (s === S.L - 1 ? 'f' : 'd') : s % 2 ? 'd' : 'f';
  const tempo = (S, k) => S.cfg.mode === 'relampago' ? (k === 'd' ? 30 : 20) : k === 'd' ? (puxa(S) ? Math.max(30, Math.round(S.cfg.td / 2)) : S.cfg.td) : S.ps ? 45 : 50;
  const dono = (S, p, s) => { const n = S.pl.length; return ((p - s) % n + n) % n; }; // de quem é a história que está com p
  function passada(S) {
    const s = S.ps, k = tipo(S, s); S.H.ra = {}; S.hands = S.pl.map((_, p) => {
      const a = dono(S, p, s), A = S.stock.al[a], z = A[A.length - 1]; if (!s) return { a, k: 'f', sg: S.H.sg[p] };
      if (puxa(S)) return { a, k, de: 'f', v: A[0].v, b: A.slice(1).flatMap(q => q.v) }; return { a, k, de: z.k, v: z.v };
    }); S.ph = { k: s ? k === 'd' ? 'de' : 'tx' : 'fr', sim: 1, got: {}, lim: tempo(S, k) };
  }
  function guarda(S, p, k, v, nm) { S.stock.al[dono(S, p, S.ps)].push({ p, k, v, nm: nm || '' }); S.ph.got[p] = 1; if (Object.keys(S.ph.got).length < S.pl.length) return; if (++S.ps < S.L && !S.last) { ev(S, 'passo', tipo(S, S.ps), S.ps); return passada(S); } S.ia = 0; album(S); }
  function album(S) { const a = S.ia, A = S.stock.al[a]; S.hands = S.pl.map(() => null); S.ab = { a, pg: A.map(({ p, k, v }) => ({ p, k, v })) }; ev(S, 'album', a); A.forEach((q, i) => ev(S, 'folha', i, q.k === 'd' ? (q.v.length ? 1 : 0) : 2)); S.ph = { k: 'vt', sim: 1, got: {}, lim: 30 }; S.H.vt = {}; }
  function apura(S) { // votos da história aberta
    const V = S.H.vt, A = S.ab.pg, n = A.map(() => 0); Object.values(V).forEach(i => { if (i >= 0) n[i]++; }); n.forEach((v, i) => { const q = S.pl[A[i].p]; q.pt += v; q.mx = Math.max(q.mx, v); }); ev(S, 'votos', S.ab.a, n);
    if (++S.ia < S.stock.al.length) return album(S); const f = q => q.pt * 100 + q.mx, m = Math.max(...S.pl.map(f)), T = S.pl.map((q, p) => p).filter(p => f(S.pl[p]) === m); win(S, T.length > 1 ? -1 : T[0], 'votos');
  }
  const poe = (T, f, dx, dy) => T.map(s => s.slice(0, 2) + [...s.slice(2)].map((c, i) => String.fromCharCode(0x100 + Math.max(0, Math.min(i % 2 ? RB.LY - 1 : RB.LX - 1, Math.round((c.charCodeAt(0) - 0x100) * f + (i % 2 ? dy : dx)))))).join(''));
  const acha = (S, frase) => { const x = ' ' + nz(frase || '').replace(/[^a-z -]/g, '') + ' ', K = RB.DES.filter(w => x.includes(' ' + nz(w) + ' ')).sort((a, b) => b.length - a.length); return K[0] || pick(S, RB.DES); };
  const RESTO = ['esperando o ônibus', 'com muito sono', 'em dia de festa', 'pensando na vida', 'procurando emprego', 'tomando chuva', 'de férias na praia', 'com pressa', 'aprendendo a dançar', 'na segunda-feira', 'com ciúme', 'fazendo aniversário', 'perdido no mercado', 'visto de longe', 'que ninguém convidou', 'com vergonha'];
  const mai = s => s[0].toUpperCase() + s.slice(1);
  const E = define({
    id: 'disse', n: 'Disse me Disse', ic: 'chat-circle', min: 3, max: 8, tag: 'Escreva, desenhe e veja no que deu', col: '#d1527a',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Frase, desenho, frase, desenho. Cada um só vê o que recebeu do vizinho.', ic: 'chat-circle' }, { k: 'relampago', n: 'Relâmpago', d: 'Igual ao clássico, com 30 segundos para desenhar.', ic: 'lightning' }, { k: 'puxadinho', n: 'Puxadinho', d: 'O mesmo desenho passa por todos e cada um acrescenta um pedaço.', ic: 'hammer' }, { k: 'memoria', n: 'De memória', d: 'Você vê o desenho por 7 segundos e refaz sem olhar.', ic: 'brain' }],
    schema: [['História', [{ k: 'fol', l: 'Folhas por história', o: [0, 3, 4, 5, 6, 8], d: 0, f: 'autoz', h: 'Automático: uma folha de cada pessoa, no mínimo quatro.' }, { k: 'td', l: 'Tempo para desenhar', o: [45, 60, 90, 120, 180], d: 90, f: 's', h: 'No Puxadinho é a metade. No Relâmpago são 30 segundos.' }, ...COMMON(0).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Padrão', d: 'Uma folha de cada pessoa.', c: {} }, curta: { n: 'Curtinha', d: 'Só três folhas por história.', c: { fol: 3, td: 60 } }, capricho: { n: 'Capricho', d: 'Três minutos por desenho.', c: { td: 180 } } },
    dur: { passo: 1500, album: 1400, folha: e => [1500, 2900, 2400][e[2]], votos: 2600, win: 1300, last: 1300 },
    create(S) { S.cfg.timer = 0; const n = S.pl.length; S.pl.forEach(q => { q.pt = 0; q.mx = 0; }); S.L = S.cfg.fol || Math.max(4, n); S.ps = 0; S.ia = 0; S.ab = null; S.sd = ri(S, 1e9); S.stock = { al: S.pl.map(() => []) }; const F = shuffle(S, W[LISTA[S.cfg.mode] || 'HIST'].slice()); S.H.sg = S.pl.map((_, p) => F.slice(p * 3, p * 3 + 3)); passada(S); },
    act(S, p, a) {
      const h = S.ph, H = S.hands[p];
      if (h.k === 'fr') { if (a.t !== 'fr') return false; const x = a.x != null ? limpa(a.x, 60) : H.sg[a.i]; if (!x) return false; return void guarda(S, p, 'f', x); }
      if (h.k === 'tx') { if (a.t !== 'tx') return false; const x = limpa(a.x, 60); if (!x) return false; return void guarda(S, p, 'f', x); }
      if (h.k === 'de') { // k = quantos traços já enviados continuam valendo; s = traços novos
        if (a.t !== 'ra' && a.t !== 'de') return false; const R = S.H.ra || (S.H.ra = {}), o = R[p] || [], s = a.s == null ? [] : a.s, k = a.k == null ? o.length : a.k; if (!Array.isArray(s) || !Number.isInteger(k) || k < 0 || k > o.length || !s.every(RB.valido)) return false; const N = o.slice(0, k).concat(s); if (N.length > 260 || N.reduce((x, y) => x + y.length, 0) > MAXL + 1300) return false; R[p] = N; if (a.t === 'de') guarda(S, p, 'd', N, a.nm && RB.DES.includes(a.nm) ? a.nm : ''); return;
      }
      if (h.k !== 'vt' || a.t !== 'vt' || !Number.isInteger(a.i) || a.i < -1 || a.i >= S.ab.pg.length || (a.i >= 0 && S.ab.pg[a.i].p === p)) return false; S.H.vt = S.H.vt || {}; S.H.vt[p] = a.i; h.got[p] = 1; if (Object.keys(h.got).length === S.pl.length) apura(S);
    },
    bot(S, p, lv) {
      const h = S.ph, H = S.hands[p]; if (h.k === 'fr') return { t: 'fr', i: ri(S, 3) }; if (h.k === 'vt') { const L = S.ab.pg.map((q, i) => i).filter(i => S.ab.pg[i].p !== p); return { t: 'vt', i: L.length ? pick(S, L) : -1 }; }
      const A = S.stock.al[H.a], z = A[A.length - 1]; if (h.k === 'tx') return { t: 'tx', x: z.nm ? mai(z.nm) + ' ' + pick(S, RESTO) : pick(S, W[mem(S) ? 'COISA' : 'HIST']) };
      if (puxa(S)) { const w = A.length < 2 ? acha(S, H.v) : pick(S, RB.DES), f = 0.32 + rnd(S) * 0.22; return { t: 'de', k: 0, nm: w, s: poe(RB.boneco(w), f, rnd(S) * RB.LX * (1 - f), rnd(S) * RB.LY * (1 - f)) }; }
      if (H.de === 'd') { const T = z.v.filter(() => rnd(S) > [0, 0.3, 0.15, 0.06][lv]), f = 0.86 + rnd(S) * 0.12; return { t: 'de', k: 0, nm: z.nm, s: poe(T.length ? T : z.v, f, rnd(S) * RB.LX * (1 - f), rnd(S) * RB.LY * (1 - f)) }; } const w = acha(S, H.v); return { t: 'de', k: 0, nm: w, s: RB.boneco(w) };
    },
    auto: (S, p) => ({ fr: { t: 'fr', i: 0 }, tx: { t: 'tx', x: 'Não faço a menor ideia' }, de: { t: 'de' }, vt: { t: 'vt', i: -1 } })[S.ph.k], score: (S, p) => S.pl[p].pt * 100 + S.pl[p].mx, think: S => ({ fr: 20000, de: 50000, tx: 20000, vt: 7000 })[S.ph.k],
  });
  Object.assign(E, { MAXL, tipo, puxa, mem, mudo: a => a.t === 'ra', botMs: S => ({ fr: 2000, tx: 4000, de: 7000, vt: 1500 })[S.ph.k] * (0.7 + Math.random()), hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; if (S.H && !S.H.sg) S.H.sg = S.pl.map((_, p) => (S.hands[p] && S.hands[p].sg) || []); }, peek: (S, p) => S.hands[p], HOW: { votos: 'As melhores folhas da mesa' } });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
