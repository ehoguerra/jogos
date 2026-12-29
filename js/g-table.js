/* Rolê — jogos de mesa: Dominó, Damas e Quatro em Linha. */
(function (root) {
  'use strict';
  const C = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.RMCore, { define, ri, pick, shuffle, ev, alive, side, win, next, teams, COMMON } = C;

  // ====================== DOMINÓ ======================
  // S.ch = corrente [a,b] já virada; S.hands e S.stock são segredo (só o dono da sala e o dono da mão veem)
  const pips = h => h.reduce((s, t) => s + t[0] + t[1], 0);
  const playable = (S, h) => { if (!S.ch.length) return S.first ? h.filter(t => t[0] === S.first[0] && t[1] === S.first[1]) : h; const [l, r] = ends(S); return h.filter(t => t.includes(l) || t.includes(r)); };
  const ends = S => S.ch.length ? [S.ch[0][0], S.ch[S.ch.length - 1][1]] : null;
  const fits = (S, t) => { if (!S.ch.length) return [1]; const [l, r] = ends(S), o = []; if (t.includes(l)) o.push(0); if (t.includes(r) && (l !== r || !o.length)) o.push(1); return o; };
  const tid = p => p, same = (a, b) => a[0] === b[0] && a[1] === b[1];
  function dealD(S) {
    const all = []; for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) all.push([a, b]); let ok = false; const n = S.pl.length; while (!ok) { shuffle(S, all); S.hands = S.pl.map((_, p) => all.slice(p * 7, p * 7 + 7).sort((x, y) => x[0] - y[0] || x[1] - y[1])); ok = S.hands.every(h => h.filter(t => t[0] === t[1]).length < 5); } // cinco carroças na mão: embaralha de novo
    S.stock = all.slice(n * 7); S.st = S.stock.length; S.ch = []; S.i0 = 0; S.lt = -1; S.passes = 0; S.rev = null; S.void = S.pl.map(() => []); S.pl.forEach((q, p) => { q.n = 7; });
    if (S.mao < 0) { let b = -1, bp = 0; S.hands.forEach((h, p) => h.forEach(t => { const v = t[0] === t[1] ? 100 + t[0] : t[0] + t[1]; if (v > b) { b = v; bp = p; S.first = t; } })); S.turn = bp; } else { S.turn = S.mao; S.first = null; }
    ev(S, 'deal', S.hand); turnD(S);
  }
  function turnD(S) {
    const p = S.turn; ev(S, 'turn', p); let n = 0; while (!playable(S, S.hands[p]).length && S.stock.length > 0) { const t = S.stock.pop(); S.hands[p].push(t); n++; } S.st = S.stock.length; S.pl[p].n = S.hands[p].length; if (n) ev(S, 'buy', p, n);
    if (!playable(S, S.hands[p]).length) { ev(S, 'pass', p); ends(S).forEach(v => { if (!S.void[p].includes(v)) S.void[p].push(v); }); if (++S.passes >= alive(S).length) return endD(S, -1); next(S); return turnD(S); }
    S.passes = 0; S.ph = { k: 'jg' };
  }
  function endD(S, p, how) { // p = quem bateu; -1 = trancou
    let w = p, pts = 1; const sum = S.hands.map(pips), T = q => S.tm ? S.pl.reduce((a, _, i) => a + (S.tm[i] === S.tm[q] ? sum[i] : 0), 0) : sum[q];
    if (p < 0) { const r = S.pl.map((_, i) => i).sort((a, b) => T(a) - T(b) || sum[a] - sum[b]); w = r[0]; const tie = r.some(q => side(S, q) !== side(S, w) && T(q) === T(w)); how = tie ? 'empate' : 'tranca'; if (tie) pts = 0; } else pts = { simples: 1, carroca: 2, laelo: 3, cruzada: 4 }[how];
    if (S.cfg.conta === 'soma') pts = how === 'empate' ? 0 : S.pl.reduce((a, _, q) => a + (side(S, q) !== side(S, w) ? sum[q] : 0), 0);
    const team = S.tm ? S.tm[w] : w; S.sc[team] += pts; ev(S, 'fim', w, how, pts, S.hands.map(h => h.slice())); S.mao = how === 'empate' ? (S.turn + 1) % S.pl.length : w;
    const alvo = S.cfg.conta === 'soma' ? S.cfg.alvoS : S.cfg.alvo; if (S.sc[team] >= alvo || S.last) { const b = S.sc.indexOf(Math.max(...S.sc)); return win(S, S.tm ? S.tm.indexOf(b) : b, S.sc[team] >= alvo ? 'pontos' : 'tempo'); }
    S.hand++; S.round++; dealD(S);
  }
  const DOM = define({
    id: 'domino', n: 'Dominó', ic: 'cards-three', min: 2, max: 4, tag: 'Bateu, ganhou. Trancou, conta', col: '#2f7d5b',
    modes: [{ k: 'solo', n: 'Cada um por si', d: 'Vence quem fizer os pontos primeiro.', ic: 'user' }, { k: 'dupla', n: 'Duplas', d: 'Com 4 pessoas: parceiro senta na frente.', ic: 'users-three' }],
    schema: [['Pontuação', [{ k: 'conta', l: 'Como pontua', o: ['bat', 'soma'], d: 'bat', f: 'conta', h: 'Batida: simples 1, carroça 2, lá e lô 3, cruzada 4. Soma: os pontos que sobraram na mão dos rivais.' }, { k: 'alvo', l: 'Pontos para vencer (batida)', o: [1, 2, 3, 6], d: 3, f: 'n' }, { k: 'alvoS', l: 'Pontos para vencer (soma)', o: [25, 50, 100, 200], d: 50, f: 'n' }, ...COMMON(15)]]],
    presets: { rapido: { n: 'Rápido', d: 'Primeiro a 3 pontos de batida.', c: {} }, bar: { n: 'Boteco', d: 'Até 6 pontos, no capricho.', c: { alvo: 6, timer: 20 } }, soma: { n: 'Soma 100', d: 'Conta os pontos da mão dos outros.', c: { conta: 'soma', alvoS: 100 } } },
    dur: { deal: 900, turn: 180, jg: 480, buy: e => 280 + 120 * Math.min(4, e[2]), pass: 620, fim: 3400, win: 1300, last: 1300 },
    create(S) { S.tm = S.cfg.mode === 'dupla' && S.pl.length === 4 ? [0, 1, 0, 1] : null; S.sc = Array(S.tm ? 2 : S.pl.length).fill(0); S.mao = -1; S.hand = 1; S.first = null; dealD(S); },
    act(S, p, a) {
      if (a.t !== 'jg' || !Array.isArray(a.i)) return false; const h = S.hands[p], j = h.findIndex(t => same(t, a.i)); if (j < 0 || !playable(S, h).some(t => same(t, h[j]))) return false; const t = h[j], f = fits(S, t), e = f.includes(a.e) ? a.e : f[0], E0 = ends(S), dbl = t[0] === t[1];
      const both = E0 && S.ch.length > 1 && t.includes(E0[0]) && t.includes(E0[1]) && (E0[0] !== E0[1] || dbl); let q = t.slice(); if (E0) { if (e === 0) { if (q[1] !== E0[0]) q.reverse(); S.ch.unshift(q); S.i0++; } else { if (q[0] !== E0[1]) q.reverse(); S.ch.push(q); } } else S.ch.push(q);
      h.splice(j, 1); S.pl[p].n = h.length; S.first = null; S.lt = e === 0 ? 0 : S.ch.length - 1; ev(S, 'jg', p, q, e, S.ch.length); if (!h.length) return endD(S, p, both && dbl ? 'cruzada' : both ? 'laelo' : dbl ? 'carroca' : 'simples'); next(S); if (S.turn === 0) S.round--; turnD(S);
    },
    bot(S, p, lv) {
      const h = S.hands[p], m = playable(S, h); if (lv === 1) { const t = pick(S, m); return { t: 'jg', i: t, e: pick(S, fits(S, t)) }; } let b = null, bv = -1e9; for (const t of m) for (const e of fits(S, t)) {
        const E0 = ends(S), o = E0 ? (t[0] === E0[e] ? t[1] : t[0]) : t[1], oth = E0 ? E0[1 - e] : t[0], cnt = v => h.filter(x => !same(x, t) && x.includes(v)).length; let v = (t[0] + t[1]) * 0.35 + (t[0] === t[1] ? 3.2 : 0) + cnt(o) * 1.5 + cnt(oth) * 0.6 + C.rnd(S) * 0.4;
        if (lv === 3) S.pl.forEach((q, i) => { if (i === p) return; const k = [o, oth].filter(x => S.void[i].includes(x)).length; v += side(S, i) === side(S, p) ? -k * 1.6 : k * 2.4 * (q.n < 4 ? 1.5 : 1); }); if (v > bv) { bv = v; b = { t: 'jg', i: t, e }; } } return b;
    },
    auto: (S, p) => DOM.bot(S, p, 2), score: (S, p) => S.sc[S.tm ? S.tm[p] : p] * 100 - (S.pl[p].n || 0),
  });
  Object.assign(DOM, { ends, fits, playable, pips, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { pontos: 'Fez os pontos primeiro', tempo: 'Tinha mais pontos quando o tempo acabou' }, BAT: { simples: 'Batida simples', carroca: 'Bateu de carroça!', laelo: 'Lá e lô!', cruzada: 'Cruzada!', tranca: 'Trancou: menor soma leva', empate: 'Trancou e empatou' } });

  // ====================== DAMAS ======================
  // tabuleiro em texto de 64: . vazio, a/b peça, A/B dama. O jogador 0 (a) sobe de baixo (linha 7) para cima.
  const D4 = [[-1, -1], [-1, 1], [1, -1], [1, 1]], at = (b, r, c) => r < 0 || c < 0 || r > 7 || c > 7 ? '#' : b[r * 8 + c], put = (b, i, x) => b.slice(0, i) + x + b.slice(i + 1), ofP = (x, p) => x !== '.' && x !== '#' && (x.toLowerCase() === 'ab'[p]);
  function caps(cfg, b, i, p, taken) { // capturas em cadeia a partir de i
    const x = b[i], king = x === x.toUpperCase(), r = i >> 3, c = i & 7, out = []; for (const [dr, dc] of D4) {
      let y = r + dr, z = c + dc; if (king && cfg.voa) while (at(b, y, z) === '.') { y += dr; z += dc; } const v = at(b, y, z), vi = y * 8 + z; if (v === '#' || v === '.' || ofP(v, p) || taken.includes(vi)) continue; let e = y + dr, f = z + dc;
      while (at(b, e, f) === '.') { const j = e * 8 + f, nb = put(put(b, i, '.'), j, x), nt = taken.concat(vi), more = caps(cfg, nb, j, p, nt); if (more.length) more.forEach(m => out.push({ path: [i, ...m.path], cap: m.cap })); else out.push({ path: [i, j], cap: nt }); if (!(king && cfg.voa)) break; e += dr; f += dc; } } return out;
  }
  function movesD(cfg, b, p) {
    let C0 = [], M = []; for (let i = 0; i < 64; i++) if (ofP(b[i], p)) { C0.push(...caps(cfg, b, i, p, [])); const x = b[i], king = x === x.toUpperCase(), r = i >> 3, c = i & 7; for (const [dr, dc] of D4) { if (!king && dr !== (p ? 1 : -1)) continue; let y = r + dr, z = c + dc; while (at(b, y, z) === '.') { M.push({ path: [i, y * 8 + z], cap: [] }); if (!(king && cfg.voa)) break; y += dr; z += dc; } } }
    if (C0.length) { if (cfg.maj) { const m = Math.max(...C0.map(x => x.cap.length)); C0 = C0.filter(x => x.cap.length === m); } return cfg.obr ? C0 : C0.concat(M); } return M;
  }
  const apply = (b, m, p) => { const i = m.path[0], j = m.path[m.path.length - 1]; let x = b[i]; if (x === x.toLowerCase() && (j >> 3) === (p ? 7 : 0)) x = x.toUpperCase(); b = put(put(b, i, '.'), j, x); m.cap.forEach(k => { b = put(b, k, '.'); }); return b; };
  function evalD(b, p, inv) { let s = 0; for (let i = 0; i < 64; i++) { const x = b[i]; if (x === '.') continue; const q = x.toLowerCase() === 'a' ? 0 : 1, r = i >> 3, c = i & 7; let v = x === x.toUpperCase() ? 320 : 100 + (q ? r : 7 - r) * 3 + (r === (q ? 0 : 7) ? 9 : 0); if (c > 1 && c < 6 && r > 1 && r < 6) v += 4; s += q === p ? v : -v; } return inv ? -s : s; }
  function ab(cfg, b, p, d, al, be, N) { if (++N.n > N.max) return evalD(b, p, N.inv); const m = movesD(cfg, b, p); if (!m.length) return N.inv ? 9000 + d : -9000 - d; if (d <= 0 && !m[0].cap.length) return evalD(b, p, N.inv); if (d < -6) return evalD(b, p, N.inv); for (const x of m) { const v = -ab(cfg, apply(b, x, p), 1 - p, d - 1, -be, -al, N); if (v > al) al = v; if (al >= be) break; } return al; }
  const DAM = define({
    id: 'damas', n: 'Damas', ic: 'crown-simple', min: 2, max: 2, tag: 'Clássico de dois, com plateia', col: '#8a4b2a',
    modes: [{ k: 'normal', n: 'Damas', d: 'Capture ou tranque o rival.', ic: 'crown-simple' }, { k: 'perde', n: 'Perde-ganha', d: 'Ao contrário: vence quem ficar sem peças.', ic: 'arrows-clockwise' }],
    schema: [['Regras', [{ k: 'obr', l: 'Captura obrigatória', b: 1, d: 1 }, { k: 'maj', l: 'Obrigado a capturar o máximo', b: 1, d: 1 }, { k: 'voa', l: 'Dama anda quantas casas quiser', b: 1, d: 1 }, { k: 'lin', l: 'Fileiras de peças', o: [2, 3], d: 3, f: 'n' }, ...COMMON(30)]]],
    presets: { brasil: { n: 'Regra brasileira', d: 'Captura obrigatória pela maioria, dama voadora.', c: {} }, blitz: { n: 'Blitz', d: '2 fileiras, 8 s por jogada.', c: { lin: 2, timer: 8 } } },
    dur: { turn: 160, mv: e => 300 * (e[2].length - 1) + 160, dama: 600, win: 1300, last: 1300 },
    create(S) { const L = S.cfg.lin; S.bd = Array.from({ length: 64 }, (_, i) => { const r = i >> 3, c = i & 7; return (r + c) % 2 === 0 ? '.' : r < L ? 'b' : r >= 8 - L ? 'a' : '.'; }).join(''); S.q = 0; S.ph = { k: 'mv' }; ev(S, 'turn', 0); },
    act(S, p, a) {
      if (a.t !== 'mv' || !Array.isArray(a.path)) return false; const m = movesD(S.cfg, S.bd, p).find(x => x.path.join() === a.path.join()); if (!m) return false; const was = S.bd[m.path[0]]; S.bd = apply(S.bd, m, p); ev(S, 'mv', p, m.path, m.cap); if (was !== S.bd[m.path[m.path.length - 1]]) ev(S, 'dama', p, m.path[m.path.length - 1]); S.q = m.cap.length || was === was.toLowerCase() ? 0 : S.q + 1;
      const inv = S.cfg.mode === 'perde', o = 1 - p, left = [...S.bd].some(x => ofP(x, o)); if (!left || !movesD(S.cfg, S.bd, o).length) return win(S, inv ? o : p, left ? 'trancou' : inv ? 'livrou' : 'limpou'); const key = S.bd + o, rp = m.cap.length || was === was.toLowerCase() ? (S.H.reps = {}) : S.H.reps || (S.H.reps = {}); rp[key] = (rp[key] || 0) + 1; if (S.q >= 30 || rp[key] >= 3) return win(S, -1, 'empate');
      if (next(S) && S.last) { const e = evalD(S.bd, 0, inv); return win(S, Math.abs(e) < 30 ? -1 : e > 0 ? 0 : 1, 'tempo'); } ev(S, 'turn', S.turn); S.ph = { k: 'mv' };
    },
    bot(S, p, lv) { const m = shuffle(S, movesD(S.cfg, S.bd, p)), inv = S.cfg.mode === 'perde'; if (m.length === 1 || (lv === 1 && ri(S, 4) === 0)) return { t: 'mv', path: m[0].path }; const N = { n: 0, max: [0, 400, 6000, 40000][lv], inv }; let b = m[0], bv = -1e9; for (const x of m) { const v = -ab(S.cfg, apply(S.bd, x, p), 1 - p, [0, 1, 4, 6][lv] - 1, -1e9, -bv, N); if (v > bv) { bv = v; b = x; } } return { t: 'mv', path: b.path }; },
    score: (S, p) => evalD(S.bd, p, S.cfg.mode === 'perde'), think: () => 6000,
  });
  Object.assign(DAM, { moves: S => movesD(S.cfg, S.bd, S.turn), of: ofP, count: (S, p) => [...S.bd].filter(x => ofP(x, p)).length, HOW: { limpou: 'Capturou todas as peças', trancou: 'O rival ficou sem jogada', livrou: 'Livrou-se de todas as peças', empate: 'Ninguém conseguiu vencer', tempo: 'Estava melhor quando o tempo acabou' } });

  // ====================== QUATRO EM LINHA ======================
  // S.g[c] = texto da coluna, de baixo para cima: cada letra é o jogador (0-3)
  const L4 = [[1, 0], [0, 1], [1, 1], [1, -1]];
  const get = (g, c, r) => (g[c] && g[c][r]) || '';
  function line(S, g, ch) { for (let c = 0; c < g.length; c++) for (let r = 0; r < g[c].length; r++) { const x = g[c][r]; if (ch != null && x !== ch) continue; for (const [dc, dr] of L4) { const L = [[c, r]]; for (let k = 1; k < S.N; k++) if (mate(S, get(g, c + dc * k, r + dr * k), x)) L.push([c + dc * k, r + dr * k]); else break; if (L.length === S.N) return { w: +x, L }; } } return null; }
  const mate = (S, a, b) => a !== '' && a != null && (a === b || (S.tm && S.tm[+a] === S.tm[+b]));
  // painel cheio com 3 ou 4 pessoas: leva quem tiver mais trios
  const trios = (S, p) => { let n = 0; for (let c = 0; c < S.g.length; c++) for (let r = 0; r < S.g[c].length; r++) for (const [dc, dr] of L4) if ([0, 1, 2].every(k => mate(S, get(S.g, c + dc * k, r + dr * k), String(p)))) n++; return n; };
  const freeC = S => S.g.map((x, c) => x.length < S.Ht ? c : -1).filter(c => c >= 0);
  function heur(S, g, p) { let s = 0; const W = g.length, H = S.Ht; for (let c = 0; c < W; c++) for (let r = 0; r < H; r++) for (const [dc, dr] of L4) { const ec = c + dc * (S.N - 1), er = r + dr * (S.N - 1); if (ec >= W || er >= H || er < 0) continue; let me = 0, op = 0; for (let k = 0; k < S.N; k++) { const x = get(g, c + dc * k, r + dr * k); if (x === '') continue; if (mate(S, x, String(p))) me++; else op++; } if (me && !op) s += me * me * me; else if (op && !me) s -= op * op * op * 1.05; } return s; }
  const flip = g => g.map(x => [...x].reverse().join('')).reverse(); // o painel vira de cabeça para baixo
  const dropG = (g, c, p) => g.map((x, i) => i === c ? x + p : x);
  function boom(S, c) { // bomba: abre um buraco 3x3 e o que está em cima cai
    const r = S.g[c].length, hit = []; const g = S.g.map((x, i) => Math.abs(i - c) > 1 ? x : [...x].filter((_, j) => { const h = Math.abs(j - (r - 1)) <= 1; if (h) hit.push([i, j]); return !h; }).join('')); return { g, hit, r };
  }
  function search(S, g, p, d, al, be, N) { const W = g.length; if (++N.n > N.max) return heur(S, g, p); const cs = N.ord.filter(c => g[c].length < S.Ht); if (!cs.length) return 0; if (d === 0) return heur(S, g, p); for (const c of cs) { const h = dropG(g, c, p); const v = line(S, h, String(p)) ? 1e5 + d : -search(S, h, 1 - p, d - 1, -be, -al, N); if (v > al) al = v; if (al >= be) break; } return al; }
  function startQ(S) { const n = S.pl.length; S.g = Array(n === 2 ? 7 : n === 3 ? 9 : 10).fill(''); S.Ht = n === 2 ? 6 : 7; S.bm = S.pl.map(() => S.cfg.mode === 'bomba' ? 1 : 0); S.gr = S.pl.map(() => S.cfg.mode === 'giro' ? 1 : 0); S.fim = null; S.turn = S.rodada % n; ev(S, 'nova', S.rodada + 1); ev(S, 'turn', S.turn); S.ph = { k: 'cl' }; }
  const QUA = define({
    id: 'quatro', n: 'Quatro em Linha', ic: 'dots-nine', min: 2, max: 4, tag: 'Solte a ficha, feche a linha', col: '#1f5fc4',
    modes: [{ k: 'normal', n: 'Clássico', d: 'Quatro seguidas em qualquer direção.', ic: 'coins' }, { k: 'bomba', n: 'Bomba', d: 'Cada um tem uma bomba por rodada: abre um buraco e tudo cai.', ic: 'fire' }, { k: 'giro', n: 'Gira-mundo', d: 'Uma vez por rodada você vira o painel de cabeça para baixo e tudo cai.', ic: 'arrows-clockwise' }, { k: 'dupla', n: 'Duplas', d: 'Com 4 pessoas: as fichas do parceiro contam.', ic: 'users-three' }],
    schema: [['Partida', [{ k: 'mel', l: 'Vence quem ganhar', o: ['a', 1, 2, 3, 5], d: 'a', f: 'rod', h: 'Auto: 2 rodadas em dupla ou a dois, 1 rodada com 3 ou 4.' }, { k: 'len', l: 'Fichas em linha', o: [4, 5], d: 4, f: 'n' }, ...COMMON(12)]]],
    presets: { padrao: { n: 'Padrão', d: 'A dois, melhor de 3. Com mais gente, uma rodada.', c: {} }, um: { n: 'Melhor de 5', d: 'Quem ganhar 3 rodadas leva.', c: { mel: 3 } }, cinco: { n: 'Cinco em linha', d: 'Mais longo, mais tático.', c: { len: 5 } } },
    dur: { turn: 150, cl: 430, bomb: 900, giro: 1100, linha: 1700, cheio: 1700, vel: 1200, nova: 500, win: 1300, last: 1300 },
    create(S) { S.N = S.cfg.len; S.tm = S.cfg.mode === 'dupla' && S.pl.length === 4 ? [0, 1, 0, 1] : null; S.sc = Array(S.tm ? 2 : S.pl.length).fill(0); S.rodada = 0; S.mel = S.cfg.mel === 'a' ? (S.sc.length === 2 ? 2 : 1) : S.cfg.mel; startQ(S); },
    act(S, p, a) {
      if (a.t === 'giro') { if (!S.gr[p]) return false; S.gr[p] = 0; const old = S.g; S.g = flip(S.g); ev(S, 'giro', p, old); return after(S, p); }
      if (a.t !== 'cl') return false; const c = a.c | 0; if (!S.g[c] && S.g[c] !== '') return false; if (S.g[c].length >= S.Ht && !(a.b && S.bm[p])) return false;
      if (a.b) { if (!S.bm[p]) return false; S.bm[p] = 0; const b = boom(S, c); ev(S, 'bomb', p, c, b.hit, b.r); S.g = b.g; return after(S, p); } S.g = dropG(S.g, c, String(p)); ev(S, 'cl', p, c, S.g[c].length - 1); after(S, p);
    },
    bot(S, p, lv) {
      const n = S.pl.length, cs = freeC(S), mid = (S.g.length - 1) / 2, ord = S.g.map((_, i) => i).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)), me = String(p); if (!cs.length) return S.bm[p] ? { t: 'cl', c: ri(S, S.g.length), b: 1 } : { t: 'giro' }; for (const c of cs) if (line(S, dropG(S.g, c, me), me)) return { t: 'cl', c };
      const foes = S.pl.map((_, q) => q).filter(q => side(S, q) !== side(S, p)), thr = foes.flatMap(q => cs.filter(c => line(S, dropG(S.g, c, String(q)), String(q)))); if (S.bm[p] && lv > 1 && new Set(thr).size > 1) { let b = 0, bv = -1e9; for (let c = 0; c < S.g.length; c++) { const g = boom(S, c).g, l = line(S, g); let v = heur(S, g, p); if (l) v += side(S, l.w) === side(S, p) ? 1e4 : -1e4; if (v > bv) { bv = v; b = c; } } return { t: 'cl', c: b, b: 1 }; }
      if (S.gr[p] && lv > 1) { const g = flip(S.g), l = line(S, g, me) || line(S, g), v = l ? (side(S, l.w) === side(S, p) ? 1e4 : -1e4) : heur(S, g, p) - heur(S, S.g, p); if (v > (new Set(thr).size > 1 ? -5000 : 60)) return { t: 'giro' }; }
      if (thr.length) return { t: 'cl', c: thr[0] };
      if (!S.g.join('').length) return { t: 'cl', c: ord[ri(S, 5)] }; if (lv === 1) return { t: 'cl', c: ri(S, 3) ? ord.filter(c => cs.includes(c))[ri(S, Math.min(4, cs.length))] : pick(S, cs) };
      let b = cs[0], bv = -1e9; for (const c of ord.filter(x => cs.includes(x))) { const g = dropG(S.g, c, me); let v; if (n === 2) v = -search(S, g, 1 - p, lv === 3 ? 5 : 3, -1e9, 1e9, { n: 0, max: lv === 3 ? 9000 : 2500, ord }); else { v = heur(S, g, p); if (g[c].length < S.Ht) foes.forEach(q => { if (line(S, dropG(g, c, String(q)), String(q))) v -= 500; }); } v += C.rnd(S) * (lv === 3 ? 4 : 12); if (v > bv) { bv = v; b = c; } } return { t: 'cl', c: b };
    },
    auto: (S, p) => QUA.bot(S, p, 2), score: (S, p) => S.sc[S.tm ? S.tm[p] : p] * 10, think: () => 2600,
  });
  function after(S, p) { // confere linhas; no giro e na bomba pode aparecer linha de outro
    const mine = line(S, S.g, String(p)) || (S.tm && line(S, S.g, String(S.pl.findIndex((_, q) => q !== p && S.tm[q] === S.tm[p])))), l = mine || line(S, S.g); let w = -1; if (l) { w = l.w; S.sc[S.tm ? S.tm[w] : w]++; ev(S, 'linha', w, l.L); } else if (!freeC(S).length && !S.bm.some(x => x) && !S.gr.some(x => x)) { const t = S.pl.map((_, q) => trios(S, q)), m = Math.max(...t), b = t.map((x, q) => x === m ? q : -1).filter(q => q >= 0); if (S.pl.length > 2 && m && b.every(q => side(S, q) === side(S, b[0]))) { w = b[0]; S.sc[S.tm ? S.tm[w] : w]++; ev(S, 'cheio', w, m); } else ev(S, 'vel'); } else { next(S); if (!freeC(S).length) while (!S.bm[S.turn] && !S.gr[S.turn]) next(S); S.round = S.rodada + 1; ev(S, 'turn', S.turn); S.ph = { k: 'cl' }; return; }
    const k = w >= 0 ? S.sc[S.tm ? S.tm[w] : w] : 0; if (k >= S.mel) return win(S, w, 'linhas'); S.rodada++; S.round = S.rodada + 1; if (S.last || S.rodada > 14) { const m = Math.max(...S.sc), t = S.sc.filter(x => x === m).length > 1; return win(S, t ? -1 : S.tm ? S.tm.indexOf(S.sc.indexOf(m)) : S.sc.indexOf(m), 'tempo'); } startQ(S);
  }
  Object.assign(QUA, { line, freeC, get, HOW: { linhas: 'Fechou as linhas primeiro', tempo: 'Tinha mais rodadas quando acabou' } });
  if (typeof module !== 'undefined' && module.exports) module.exports = { DOM, DAM, QUA };
})(typeof self !== 'undefined' ? self : this);
