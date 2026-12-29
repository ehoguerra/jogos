/* Rolê — Conquista: território em hexágonos, dados contra dados. */
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.RMCore, { define, ri, pick, shuffle, ev, alive, side, win, next, teams, COMMON } = C;

  const DIR = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]], MAXD = 8;
  const adj = S => { if (S._a && S._a.length === S.hx.length) return S._a; const m = new Map(S.hx.map((h, i) => [h.join(), i])); const a = S.hx.map(h => DIR.map(d => m.get((h[0] + d[0]) + ',' + (h[1] + d[1]))).filter(i => i != null)); Object.defineProperty(S, '_a', { value: a, enumerable: false, configurable: true, writable: true }); return a; };
  function gen(S, n) { // mancha de hexágonos ligada, com lagos
    const all = [], R = n > 40 ? 5 : n > 24 ? 4 : n > 16 ? 3 : 3; for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (Math.abs(q + r) <= R) all.push([q, r]);
    S.hx = all; const conn = hx => { const T = { hx }, a = adj(T), seen = new Set([0]), st = [0]; while (st.length) for (const j of a[st.pop()]) if (!seen.has(j)) { seen.add(j); st.push(j); } return seen.size === hx.length; };
    for (let t = 0; S.hx.length > n && t < 4000; t++) { const T1 = { hx: S.hx }, a1 = adj(T1), cd = [0, 1, 2, 3].map(() => ri(S, S.hx.length)).sort((x, y) => a1[x].length - a1[y].length), i = ri(S, 6) ? cd[0] : cd[3], hx = S.hx.filter((_, j) => j !== i); if (conn(hx)) S.hx = hx; } delete S._a;
  }
  const own = (S, p) => S.o.map((q, i) => q === p ? i : -1).filter(i => i >= 0), sameS = (S, a, b) => side(S, a) === side(S, b);
  function big(S, p) { const a = adj(S), left = new Set(own(S, p)); let b = 0; while (left.size) { const st = [left.values().next().value]; left.delete(st[0]); let n = 0; while (st.length) { n++; for (const j of a[st.pop()]) if (left.has(j)) { left.delete(j); st.push(j); } } b = Math.max(b, n); } return b; }
  const targets = (S, p) => { const a = adj(S), r = []; if (S.atk <= 0) return r; S.o.forEach((q, i) => { if (q === p && S.d[i] > 1) a[i].forEach(j => { if (!sameS(S, S.o[j], p)) r.push([i, j]); }); }); return r; };
  function turn(S) { ev(S, 'turn', S.turn); S.atk = S.cfg.atk || 99; S.ph = { k: 'at' }; if (!targets(S, S.turn).length) finish(S, S.turn); }
  function finish(S, p) { // reforço = maior região ligada
    let n = big(S, p) + S.st[p]; const got = {}; if (S.cfg.mode === 'capital' && S.cap[p] >= 0 && S.o[S.cap[p]] === p) { const c = S.cap[p], k = Math.min(3, MAXD - S.d[c]); if (k > 0) { S.d[c] += k; got[c] = k; } }
    let free = own(S, p).filter(i => S.d[i] < MAXD); while (n > 0 && free.length) { const i = pick(S, free); S.d[i]++; got[i] = (got[i] || 0) + 1; n--; if (S.d[i] >= MAXD) free = free.filter(j => j !== i); } S.st[p] = Math.min(32, n); ev(S, 'ref', p, Object.entries(got).map(([i, k]) => [+i, k]));
    S.ph = { k: '' }; if (next(S) && (S.last || (S.cfg.rounds && S.round > S.cfg.rounds))) return byLand(S); turn(S);
  }
  function byLand(S) { const r = alive(S).sort((a, b) => G.score(S, b) - G.score(S, a)); win(S, r[0], S.last ? 'tempo' : 'rodadas'); }
  const domOf = S => S.cfg.dom !== 'a' ? S.cfg.dom : S.tm ? 80 : [0, 0, 80, 65, 58, 54, 50, 47, 45][S.pl.length] + (S.cfg.mode === 'capital' ? 12 : 0);
  function check(S, p) { const s = new Set(alive(S).map(q => side(S, q))); if (s.size === 1) { win(S, p, 'tudo'); return true; } const dom = S.o.filter(q => sameS(S, q, p)).length / S.o.length; if (domOf(S) && dom * 100 >= domOf(S)) { win(S, p, 'dominio'); return true; } return false; }
  const P1 = (() => { const m = {}; return (a, b) => { const k = a * 10 + b; if (m[k] != null) return m[k]; const D = n => { let v = [1]; for (let i = 0; i < n; i++) { const w = Array(v.length + 6).fill(0); v.forEach((x, j) => { for (let f = 1; f < 7; f++) w[j + f] += x / 6; }); v = w; } return v; }, x = D(a), y = D(b); let s = 0; x.forEach((u, i) => y.forEach((v, j) => { if (i > j) s += u * v; })); return m[k] = s; }; })();
  const G = define({
    id: 'conquista', n: 'Conquista', ic: 'flag-checkered', min: 2, max: 8, tag: 'Ataque o vizinho e tome o mapa', col: '#d9702b',
    modes: [{ k: 'total', n: 'Dominação', d: 'Tome a fatia do mapa combinada ou elimine todo mundo.', ic: 'flag-checkered' }, { k: 'capital', n: 'Capitais', d: 'Perdeu a capital, perdeu tudo: quem tomou fica com as terras, mas a tropa foge.', ic: 'castle-turret' }, { k: 'dupla', n: 'Equipes', d: 'Aliados não se atacam e vencem juntos.', ic: 'users-three' }],
    schema: [['Mapa e ritmo', [{ k: 'size', l: 'Territórios', o: ['a', 18, 24, 32, 40, 48], d: 'a', f: 'dr', h: 'Auto: cerca de 6 por pessoa.' }, { k: 'dom', l: 'Vence quem dominar', o: ['a', 0, 50, 60, 70, 80, 90], d: 'a', f: 'pa', h: 'Parte do mapa. Auto: 80% com 2 jogadores ou equipes, até 45% com 8.' }, { k: 'rounds', l: 'Limite de rodadas', o: [0, 5, 7, 10, 15, 20], d: 10, f: 'no' }, ...COMMON(20)]],
      ['Regras', [{ k: 'atk', l: 'Ataques por vez', o: [2, 3, 4, 6, 0], d: 4, f: 'inf', h: 'Limitar deixa a roda girar mais rápido com muita gente.' }, { k: 'ini', l: 'Dados por território no início', o: [2, 3, 4], d: 3, f: 'n' }, { k: 'def', l: 'Empate é de quem defende', b: 1, d: 1 }, { k: 'seat', l: 'Compensar ordem de jogada', b: 1, d: 1 }]]],
    presets: { rapido: { n: 'Relâmpago', d: '4 ataques por vez, até 10 rodadas.', c: {} }, longo: { n: 'Guerra total', d: 'Sem limite. Só acaba quando sobrar um.', c: { dom: 0, rounds: 0, atk: 0 } }, blitz: { n: 'Blitz', d: '5 rodadas, 2 ataques por vez.', c: { rounds: 5, atk: 2, dom: 50, timer: 12 } } },
    dur: { turn: 220, at: 900, ref: 520, out: 800, cap: 900, win: 1300, last: 1300 },
    create(S) {
      const n = S.pl.length, T = S.cfg.size === 'a' ? [0, 0, 18, 21, 26, 30, 36, 42, 48][n] : Math.max(S.cfg.size, n * 3); if (S.cfg.mode === 'dupla') S.tm = teams(S, 'metade'); gen(S, T); const N = S.hx.length; S.o = Array(N).fill(-1); S.d = Array(N).fill(1); S.st = Array(n).fill(0); S.cap = Array(n).fill(-1); S.atk = 0;
      const T0 = [0, 1].map(t => S.pl.map((_, p) => p).filter(p => S.tm && S.tm[p] === t)), deal = S.tm && n % 2 ? k => T0[k % 2][(k >> 1) % T0[k % 2].length] : k => n - 1 - k % n; shuffle(S, S.hx.map((_, i) => i)).forEach((i, k) => { S.o[i] = deal(k); }); const per = Math.floor(N / n), SC = (S.cfg.mode === 'capital' ? [0, 0, 0.3, 0.04, -0.03, -0.08, -0.14, -0.17, -0.2] : [0, 0, 0.4, 0.055, 0.0, -0.03, -0.06, -0.07, -0.08])[n];
      S.pl.forEach((_, p) => { const m = own(S, p); let k = Math.round((S.tm ? m.length * Math.pow(Math.max(1, S.tm.filter(t => t !== S.tm[p]).length / S.tm.filter(t => t === S.tm[p]).length), [0, 0, 0, 0.25, 0, 0.12, 0, 0.45][n] || 0) : per) * (S.cfg.ini - 1)) + (S.cfg.seat ? Math.round((SC < 0 ? n - 1 - p : p) * per * Math.abs(SC)) : 0); while (k > 0) { const f = m.filter(i => S.d[i] < MAXD); if (!f.length) break; S.d[pick(S, f)]++; k--; } if (S.cfg.mode === 'capital') { const a = adj(S), b = m.slice().sort((x, y) => a[x].length - a[y].length)[0]; S.cap[p] = b; S.d[b] = MAXD; } }); turn(S);
    },
    act(S, p, a) {
      if (a.t === 'fim') { finish(S, p); return; } if (a.t !== 'at') return false; const f = a.f | 0, t = a.o | 0; if (S.o[f] !== p || S.d[f] < 2 || S.o[t] == null || sameS(S, S.o[t], p) || !adj(S)[f].includes(t)) return false;
      const q = S.o[t], sum = n => { let s = 0; for (let i = 0; i < n; i++) s += 1 + ri(S, 6); return s; }, nA = S.d[f], nB = S.d[t], A = sum(nA), B = sum(nB), ok = A > B || (!S.cfg.def && A === B) ? 1 : 0; S.atk--; ev(S, 'at', p, f, t, A, B, nA, nB, ok, q); S.d[f] = 1;
      if (ok) { S.o[t] = p; S.d[t] = nA - 1; if (S.cap[q] === t) { const m = own(S, q); m.forEach(i => { S.o[i] = p; S.d[i] = 1; }); S.cap[q] = -1; ev(S, 'cap', p, q, m); } if (!own(S, q).length) { S.pl[q].out = 1; S.pl[q].at = S.round; ev(S, 'out', q, p); } if (check(S, p)) return; }
      S.ph = { k: 'at' }; if (!targets(S, p).length) finish(S, p);
    },
    bot(S, p, lv) {
      const a = adj(S), T = targets(S, p); let b = null, bv = lv === 1 ? 0.05 : 0; const mine = own(S, p).length, lead = alive(S).filter(q => !sameS(S, q, p)).sort((x, y) => own(S, y).length - own(S, x).length)[0];
      for (const [f, t] of T) { const w = P1(S.d[f], S.d[t]); let v = w - (lv === 1 ? 0.42 : 0.5); if (S.d[f] === MAXD) v += 0.14; if (lv > 1) { v += a[t].filter(j => S.o[j] === p).length * 0.025; const th = Math.max(0, ...a[f].filter(j => !sameS(S, S.o[j], p) && j !== t).map(j => S.d[j])); v -= th > 5 && w < 0.7 ? 0.05 : 0; if (S.o[t] === lead && own(S, lead).length > mine) v += 0.05; } if (S.cap[S.o[t]] === t) v += 0.22; if (S.cap[p] === f && lv > 1) v -= 0.3; if (lv === 3) { const was = big(S, p), o = S.o[t]; S.o[t] = p; const now = big(S, p); S.o[t] = o; v += Math.min(0.12, (now - was) * 0.03); } v += C.rnd(S) * 0.03; if (v > bv) { bv = v; b = [f, t]; } }
      return b ? { t: 'at', f: b[0], o: b[1] } : { t: 'fim' };
    },
    auto: () => ({ t: 'fim' }), think: () => 1300,
    score: (S, p) => own(S, p).length * 100 + S.d.reduce((a, d, i) => a + (S.o[i] === p ? d : 0), 0) + (S.pl[p].at || 0) * 0.1 + (S.tm ? S.o.filter(q => sameS(S, q, p)).length * 1e4 : 0),
  });
  Object.assign(G, { domOf, adj, own, big, targets, chance: P1, HOW: { tudo: 'Eliminou todos os rivais', dominio: 'Dominou o mapa', rodadas: 'Tinha mais terras na última rodada', tempo: 'Tinha mais terras quando o tempo acabou' } });
  if (typeof module !== 'undefined' && module.exports) module.exports = G;
})(typeof self !== 'undefined' ? self : this);
