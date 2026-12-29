/* Rolê — Bar do Mentiroso: blefe com cartas ou dados. Quem perde o desafio encara o revólver de rolha.
   Segredos (mãos, cartas viradas e onde está a rolha) ficam em S.hands e S.stock, que não viajam abertos. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, alive, win, COMMON } = C;
  // cartas: 0 Ás, 1 Rei, 2 Dama, 3 Curinga, 4 Diabo, 5 Mestre, 6 Caos
  const NC = ['Ás', 'Rei', 'Dama', 'Curinga', 'Diabo', 'Mestre', 'Caos'], NP = ['Ases', 'Reis', 'Damas'];
  // ---------- Revólver: cada um tem o seu; a rolha está numa das câmaras ----------
  const Gun = {
    load(S, p) { S.stock.b[p] = 1 + ri(S, S.cam); S.pl[p].g = 0; },
    init(S, cam) { const n = S.pl.length; S.cam = cam || S.cfg.cam || (n > 6 ? 3 : n > 4 ? 4 : 6); S.fora = 0; S.stock = S.stock || {}; S.stock.b = []; S.pl.forEach((q, p) => { q.vi = S.cfg.vid; Gun.load(S, p); }); },
    // devolve true se a pessoa saiu do jogo
    pull(S, p) { const q = S.pl[p], b = ++q.g >= S.stock.b[p] ? 1 : 0; ev(S, 'gat', p, q.g, b); if (!b) return false; q.vi--; if (q.vi > 0) { Gun.load(S, p); return false; } q.out = 1; q.o = ++S.fora; ev(S, 'out', p); return true; },
    opts: d => [{ k: 'cam', l: 'Câmaras do revólver', o: [0, 3, 4, 6], d, f: 'auto', h: 'Uma delas tem a rolha. Automático: 6 câmaras até 4 pessoas, 4 até 6 e 3 com mesa cheia.' }, { k: 'vid', l: 'Vidas de cada um', o: [1, 2, 3], d: 1, f: 'n' }],
  };
  const dice = S => S.cfg.mode === 'dados', has = (S, p) => !S.pl[p].out && S.hands[p].length > 0;
  const seq = (S, p) => { const n = S.pl.length, o = []; for (let k = 1; k < n; k++) { const q = (p + k) % n; if (!S.pl[q].out) o.push(q); } return o; }; // os outros, na ordem da mesa
  function deck(S) {
    const m = S.cfg.mode, n = alive(S).length, d = [], add = (c, k) => { for (let i = 0; i < k; i++) d.push(c); };
    if (m === 'caos') { const r = n * 3 - 2; add(1, Math.ceil(r / 2)); add(2, Math.floor(r / 2)); add(5, 1); add(6, 1); return d; }
    const cr = Math.max(1, Math.round(n / 2)), r = n * 5 - cr, k = Math.ceil(r / 3); [0, 1, 2].forEach(c => add(c, k)); add(3, cr); return d;
  }
  function deal(S, from) {
    S.mao++; S.round = S.mao; S.jog = null; S.ap = null; S.pilha = 0; S.stock.m = []; S.hands = S.pl.map(() => []); const A = alive(S);
    if (dice(S)) { A.forEach(p => { S.hands[p] = Array.from({ length: S.cfg.dd }, () => 1 + ri(S, 6)).sort((a, b) => a - b); }); S.mesa = -1; }
    else { const d = shuffle(S, deck(S)), k = S.cfg.mode === 'caos' ? 3 : 5; A.forEach(p => { S.hands[p] = d.splice(0, k); }); S.mesa = S.cfg.mode === 'caos' ? 1 + ri(S, 2) : ri(S, 3); if (S.cfg.mode === 'diabo') { const o = shuffle(S, A.slice()).find(p => S.hands[p].includes(S.mesa)); if (o != null) S.hands[o][S.hands[o].indexOf(S.mesa)] = 4; } A.forEach(p => S.hands[p].sort((a, b) => a - b)); }
    count(S); ev(S, 'mao', S.mao, S.mesa); S.turn = S.pl[from].out ? seq(S, from)[0] : from; ev(S, 'turn', S.turn); S.ph = { k: 'bar' };
  }
  const count = S => S.pl.forEach((q, p) => { q.n = S.hands[p].length; });
  const must = (S, p) => !dice(S) && !!S.jog && !seq(S, p).some(q => (S.hands ? S.hands[q].length : S.pl[q].n) > 0); // só ele tem cartas: precisa desafiar
  const good = (S, c) => c === S.mesa || c >= 3;
  // as punições vêm uma de cada vez e param quando sobra um só
  function punish(S, L, from) { for (const p of L) { if (S.pl[p].out) continue; Gun.pull(S, p); if (alive(S).length < 2) return win(S, alive(S)[0], 'ultimo'); } if (S.last) return end(S); deal(S, from); }
  function end(S) { const v = p => S.pl[p].out ? -1 : S.pl[p].vi * 10 - S.pl[p].g, r = S.pl.map((_, p) => p).sort((a, b) => v(b) - v(a)); win(S, v(r[0]) === v(r[1]) ? -1 : r[0], 'tempo'); }
  const total = (S, f) => S.pl.reduce((a, q, p) => a + (q.out ? 0 : S.hands[p].filter(d => d === f || (S.cfg.um && d === 1)).length), 0), nDice = S => alive(S).length * S.cfg.dd;
  const up = (S, q, f) => q >= 1 && q <= nDice(S) && f >= 1 && f <= 6 && (!S.ap || q > S.ap.q || (q === S.ap.q && f > S.ap.f));
  const BAR = define({
    id: 'bar', n: 'Bar do Mentiroso', ic: 'beer-stein', min: 2, max: 8, tag: 'Minta na cara dura, no estilo Liar’s Bar', col: '#8f3b2a',
    modes: [{ k: 'baralho', n: 'Baralho', d: 'Jogue até 3 cartas viradas e jure que são as da mesa. Alguém duvida?', ic: 'cards' }, { k: 'diabo', n: 'Diabo', d: 'Uma carta do Diabo na mesa: quem duvidar dela faz todo mundo pagar.', ic: 'fire' }, { k: 'caos', n: 'Caos', d: 'Três cartas, uma por vez. O Mestre escolhe quem paga, o Caos cobra de todos.', ic: 'lightning' }, { k: 'dados', n: 'Dados', d: 'Cada um esconde os seus dados e aposta quantos há na mesa toda.', ic: 'dice-five' }],
    schema: [['Bar', [...Gun.opts(0), { k: 'dd', l: 'Dados de cada um (modo Dados)', o: [3, 5], d: 5, f: 'n' }, { k: 'um', l: 'O 1 vale qualquer número (modo Dados)', b: 1, d: 1 }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: 'Uma vida, câmaras pelo tamanho da mesa.', c: {} }, tenso: { n: 'Tenso', d: '3 câmaras: acaba rápido.', c: { cam: 3, timer: 20 } }, longo: { n: 'Noite longa', d: '3 vidas para cada um.', c: { vid: 3 } } },
    dur: { mao: 1500, turn: 160, jg: 750, ap: 700, men: e => e[4] && e[4].length ? 2900 : 2600, exa: 2600, mostra: 3000, alvo: 700, gat: 2100, out: 900, win: 1300, last: 1300 },
    create(S) { Gun.init(S); S.mao = 0; S.hands = S.pl.map(() => []); deal(S, ri(S, S.pl.length)); },
    actors: S => S.ph.k === 'alvo' ? [S.ph.p] : [S.turn],
    act(S, p, a) {
      if (S.ph.k === 'alvo') { if (a.t !== 'alvo' || !Number.isInteger(a.o) || !S.pl[a.o] || S.pl[a.o].out || a.o === p) return false; ev(S, 'alvo', p, a.o); return punish(S, [a.o], a.o); }
      const J = S.jog;
      if (dice(S)) {
        if (a.t === 'ap') { const q = a.q | 0, f = a.f | 0; if (!up(S, q, f)) return false; S.ap = { p, q, f }; ev(S, 'ap', p, q, f); S.turn = seq(S, p)[0]; ev(S, 'turn', S.turn); S.ph = { k: 'bar' }; return; }
        if ((a.t !== 'men' && a.t !== 'exa') || !S.ap) return false; const n = total(S, S.ap.f), b = S.ap, ex = a.t === 'exa', ok = ex ? n === b.q : n < b.q; ev(S, ex ? 'exa' : 'men', p, b.p, ok ? 1 : 0, null); ev(S, 'mostra', S.hands.map(h => h.slice()), b.f, n, b.q); return punish(S, ex ? (ok ? seq(S, p) : [p]) : [ok ? b.p : p], ex ? p : ok ? b.p : p);
      }
      if (a.t === 'jg') {
        const c = a.c, h = S.hands[p], mx = S.cfg.mode === 'caos' ? 1 : 3; if (!Array.isArray(c) || !c.length || c.length > mx || must(S, p) || new Set(c).size !== c.length || c.some(i => !Number.isInteger(i) || i < 0 || i >= h.length)) return false; const v = c.map(i => h[i]); if (v.includes(4) && v.length > 1) return false;
        S.hands[p] = h.filter((_, i) => !c.includes(i)); S.stock.m = v; S.jog = { p, n: v.length }; S.pilha += v.length; count(S); ev(S, 'jg', p, v.length); S.turn = seq(S, p).find(q => S.hands[q].length > 0); if (S.turn == null) S.turn = seq(S, p)[0]; ev(S, 'turn', S.turn); S.ph = { k: 'bar' }; return;
      }
      if (a.t !== 'men' || !J) return false; const v = S.stock.m, o = J.p, sp = v.find(c => c > 3), t = v.every(c => good(S, c)); ev(S, 'men', p, o, t ? 0 : 1, v.slice(), sp || 0);
      if (sp === 4) return punish(S, seq(S, o), o); if (sp === 6) return punish(S, seq(S, o).concat(o), o); if (sp === 5) { if (alive(S).length === 2) return punish(S, [seq(S, o)[0]], o); S.turn = o; ev(S, 'turn', o); S.ph = { k: 'alvo', p: o }; return; } const w = t ? p : o; punish(S, [w], w);
    },
    bot(S, p, lv) {
      if (S.ph.k === 'alvo') { const o = seq(S, p); return { t: 'alvo', o: lv === 1 ? pick(S, o) : o.sort((x, y) => S.pl[x].vi - S.pl[y].vi || S.pl[y].g - S.pl[x].g)[0] }; }
      const h = S.hands[p], medo = S.pl[p].g / S.cam; // quanto mais gatilhos, mais cauteloso
      if (dice(S)) {
        const oth = nDice(S) - h.length, w = S.cfg.um, pr = f => f === 1 || !w ? 1 / 6 : 1 / 3, mine = f => h.filter(d => d === f || (w && d === 1)).length, P = (q, f) => { const need = q - mine(f), r = pr(f); if (need <= 0) return 1; if (need > oth) return 0; let s = 0, c = 1; for (let k = 0; k <= oth; k++) { if (k) c = c * (oth - k + 1) / k; if (k >= need) s += c * r ** k * (1 - r) ** (oth - k); } return s; }; const B = S.ap, no = (rnd(S) - 0.5) * [0, 0.5, 0.2, 0.08][lv];
        const L = []; for (let f = 1; f <= 6; f++) { const q0 = B ? (f > B.f ? B.q : B.q + 1) : Math.max(1, Math.round(oth * pr(f) * 0.6 + mine(f) * 0.7)); for (let q = q0; q < q0 + 2; q++) if (up(S, q, f)) L.push([P(q, f) + rnd(S) * 0.12 + (q - q0) * 0.03, q, f]); } L.sort((x, y) => y[0] - x[0]);
        if (B) { const t = P(B.q, B.f); if (lv === 3 && oth > 0 && t < 0.62) { const ex = P(B.q, B.f) - P(B.q + 1, B.f); if (ex > 0.45 && 1 - t < 0.4) return { t: 'exa' }; } if (!L.length || 1 - t + no > Math.max(0.52, L[0][0] * 0.92)) return { t: 'men' }; } if (!L.length) return { t: 'men' }; return { t: 'ap', q: L[0][1], f: L[0][2] };
      }
      const G = h.map((c, i) => [c, i]).filter(x => good(S, x[0])), Bd = h.map((c, i) => [c, i]).filter(x => !good(S, x[0])), J = S.jog;
      if (J) {
        if (must(S, p)) return { t: 'men' }; const n0 = alive(S).length, caos = S.cfg.mode === 'caos', tot = caos ? n0 * 3 : n0 * 5, gt = caos ? Math.ceil((tot - 2) / 2) + 2 : Math.ceil((tot - Math.round(n0 / 2)) / 3) + Math.round(n0 / 2), un = tot - h.length, g = Math.max(0, gt - G.length); let pt = 1; for (let k = 0; k < J.n; k++) pt *= Math.max(0, g - k) / Math.max(1, un - k);
        let lie = 1 - (pt * 0.5 + 0.5 * [1, 0.72, 0.5, 0.27][J.n]); if (g < J.n) lie = 1; if (!S.hands[J.p].length) lie += 0.12; lie += (rnd(S) - 0.5) * [0, 0.7, 0.36, 0.2][lv] - medo * 0.12 + (G.length ? -0.06 : 0.12); if (S.cfg.mode === 'diabo') lie -= 0.05; if (lie > [0, 0.62, 0.6, 0.57][lv]) return { t: 'men' };
      }
      const mx = S.cfg.mode === 'caos' ? 1 : 3, dv = h.indexOf(4); if (dv >= 0 && rnd(S) < 0.45) return { t: 'jg', c: [dv] }; const g = G.filter(x => x[0] !== 4); const honest = g.length && (rnd(S) < 0.62 || !Bd.length); if (honest) { const k = Math.min(mx, g.length, rnd(S) < 0.6 ? 1 : 2); return { t: 'jg', c: shuffle(S, g).slice(0, k).map(x => x[1]) }; }
      if (Bd.length) { const k = Math.min(mx, Bd.length, rnd(S) < 0.72 ? 1 : 2), c = shuffle(S, Bd).slice(0, k); if (g.length && k < mx && rnd(S) < 0.2) c.push(g[0]); return { t: 'jg', c: c.map(x => x[1]) }; } return { t: 'jg', c: [0] };
    },
    auto: (S, p) => BAR.bot(S, p, 2), score: (S, p) => S.pl[p].out ? S.pl[p].o - 100 : S.pl[p].vi * 100 - S.pl[p].g, think: () => 4500,
  });
  Object.assign(BAR, { NC, NP, must, up, nDice, seq, Gun, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { ultimo: 'Foi o último em pé no bar', tempo: 'Estava mais inteiro quando o bar fechou' } });
  if (N_) module.exports = { BAR, Gun }; else root.RMGun = Gun;
})(typeof self !== 'undefined' ? self : this);
