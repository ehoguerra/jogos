/* Rolê — Pontinhos: ligue pontos vizinhos e feche quadrados. Tudo é público.
   N x N quadrados. Linhas deitadas: r * N + c, com r de 0 a N; linhas em pé: N * (N + 1) + r * (N + 1) + c, com c de 0 a N.
   S.ar = quem traçou cada linha (-1 livre), S.qd = dono de cada quadrado (-1 aberto, -2 explodiu), S.tp = tipo (0 comum, 1 vale 3, 2 tira 1, 3 bomba). */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, win, next, COMMON } = C;
  const VALE = [1, 3, -1, 0];
  // desenho do tabuleiro: ES = quadrados de cada linha, SE = as quatro linhas de cada quadrado (cima, baixo, esquerda, direita)
  const GC = {}, geo = N => GC[N] || (GC[N] = (() => {
    const HN = N * (N + 1), NE = HN * 2, ES = [], SE = []; for (let e = 0; e < NE; e++) { const o = []; if (e < HN) { const r = Math.floor(e / N), c = e % N; if (r) o.push((r - 1) * N + c); if (r < N) o.push(r * N + c); } else { const k = e - HN, r = Math.floor(k / (N + 1)), c = k % (N + 1); if (c) o.push(r * N + c - 1); if (c < N) o.push(r * N + c); } ES.push(o); }
    for (let s = 0; s < N * N; s++) { const r = Math.floor(s / N), c = s % N, v = HN + r * (N + 1) + c; SE.push([r * N + c, (r + 1) * N + c, v, v + 1]); } return { N, HN, NE, ES, SE };
  })());
  // as duas pontas de uma linha, em coluna e linha de pontos
  const pontas = (N, e) => { const { HN } = geo(N); if (e < HN) { const r = Math.floor(e / N), c = e % N; return [c, r, c + 1, r]; } const k = e - HN, r = Math.floor(k / (N + 1)), c = k % (N + 1); return [c, r, c, r + 1]; };
  const lados = (S, G) => { const n = new Uint8Array(S.N * S.N); G.SE.forEach((L, s) => { for (const e of L) if (S.ar[e] >= 0) n[s]++; }); return n; };
  const livres = S => S.ar.map((x, i) => x < 0 ? i : -1).filter(i => i >= 0);
  const fecham = (S, e) => geo(S.N).ES[e].filter(s => geo(S.N).SE[s].every(x => x === e || S.ar[x] >= 0)); // quadrados que a linha e fecharia

  // ---------- Correntes ----------
  // grupos de quadrados com 2 ou 3 lados ligados por linhas livres: quem abre um entrega o grupo todo
  function grupos(G, ar, n) {
    const vis = new Uint8Array(n.length), out = []; const viz = (s, e) => { const o = G.ES[e]; return o.length < 2 ? -1 : o[0] === s ? o[1] : o[0]; }, vale2 = s => s >= 0 && (n[s] === 2 || n[s] === 3), liv = s => G.SE[s].filter(e => ar[e] < 0);
    for (let s = 0; s < n.length; s++) {
      if (vis[s] || !vale2(s)) continue; // acha uma ponta e depois anda até a outra
      let a = s, de = -1, volta = 0; for (let g = 0; g <= n.length; g++) { const p = liv(a).find(e => e !== de && vale2(viz(a, e))); if (p == null) break; a = viz(a, p); de = p; if (a === s) { volta = 1; break; } }
      const L = []; let q = a, ve = -1; while (q >= 0 && !vis[q]) { vis[q] = 1; L.push(q); const p = liv(q).find(e => e !== ve && vale2(viz(q, e)) && !vis[viz(q, e)]); if (p == null) break; ve = p; q = viz(q, p); }
      const ini = L[0], f = L[L.length - 1], meio = L.slice(1).map((x, i) => liv(L[i]).find(e => viz(L[i], e) === x)), ab = L.filter(x => n[x] === 3).length, fora = x => liv(x).find(e => !meio.includes(e)); out.push({ L, meio, loop: volta, ab, pi: volta ? meio[0] : fora(ini), pf: volta ? meio[meio.length - 1] : L.length === 1 ? liv(f).filter(e => !meio.includes(e))[1] : fora(f) });
    } return out;
  }
  const soma = (S, L) => L.reduce((a, s) => a + VALE[S.tp[s]], 0);
  // a dois, sem jogada segura: quanto leva quem manda no fim (o outro é obrigado a abrir). Pode pegar tudo ou deixar dois e continuar mandando
  const nota = (S, g, r) => { const W = soma(S, g.L), k = g.L.length, x = g.loop ? (k > 3 ? W * 4 / k : null) : k > 2 ? Math.max(soma(S, g.L.slice(0, 2)), soma(S, g.L.slice(-2))) : null; return x == null ? W - r : Math.max(W - r, W - 2 * x + r); };
  const manda = (S, Gs) => { const o = Gs.slice().sort((a, b) => soma(S, a.L) - soma(S, b.L)); let v = 0; for (let i = o.length - 1; i >= 0; i--) v = nota(S, o[i], v); return v; };
  // linha que abre o grupo dando menos opção: no de dois quadrados é a do meio
  const abre = g => g.L.length === 2 && !g.loop ? g.meio[0] : g.pi != null ? g.pi : g.pf != null ? g.pf : g.meio[0];
  const poe = (G, ar, n, e, p) => { ar[e] = p; for (const s of G.ES[e]) n[s]++; };
  const seguras = (G, ar, n) => { const o = []; for (let e = 0; e < G.NE; e++) if (ar[e] < 0 && G.ES[e].every(s => n[s] < 2)) o.push(e); return o; };
  const pega = (G, ar, n) => { const o = []; for (let s = 0; s < n.length; s++) if (n[s] === 3) { const e = G.SE[s].find(x => ar[x] < 0); if (!o.includes(e)) o.push(e); } return o; };

  // a dois: joga a partida perfeita de correntes
  function mestre(S, p) {
    const G = geo(S.N), ar = S.ar.slice(), n = lados(S, G), cap = pega(G, ar, n), seg = seguras(G, ar, n), Gs = grupos(G, ar, n), fora = Gs.filter(g => !g.ab);
    if (cap.length) {
      const A = Gs.filter(g => g.ab).sort((a, b) => a.L.length - b.L.length); if (seg.length) { const bom = A.filter(g => soma(S, g.L) > 0); if (bom.length || !A.length) return cap.find(e => bom.some(g => g.L.some(s => n[s] === 3 && G.SE[s].includes(e)))) || cap[0]; return fimSeg(S, G, ar, n, seg, p); }
      const g = A[0]; if (A.length === 1 && !g.loop) { // último grupo aberto: vale a pena entregar os dois finais?
        const k = g.L.length, v = manda(S, fora), W = soma(S, g.L); if (g.ab === 1 && k === 2 && v > W) { const s = n[g.L[0]] === 3 ? g.L[1] : g.L[0], e = G.SE[s].find(x => ar[x] < 0 && x !== g.meio[0]); if (e != null) return e; } if (g.ab === 2 && k === 4 && n[g.L[0]] === 3 && n[g.L[3]] === 3 && v > W) return g.meio[1];
      } const s = g.L.find(x => n[x] === 3); return G.SE[s].find(e => ar[e] < 0);
    }
    if (seg.length) return fimSeg(S, G, ar, n, seg, p); if (!Gs.length) return livres(S)[0];
    let b = null, bv = 1e9; for (const g of shuffle(S, Gs)) { const v = nota(S, g, manda(S, Gs.filter(x => x !== g))) + soma(S, g.L) * 0.001; if (v < bv) { bv = v; b = g; } } return abre(b);
  }
  // poucas jogadas seguras: olha todas as ordens e escolhe a que obriga o rival a abrir as correntes
  function fimSeg(S, G, ar, n, seg, p) {
    if (seg.length > 9) return pick(S, seg); const M = {}; const ver = (m, d) => { if (M[m] != null) return M[m]; const L = seg.filter((e, i) => !(m >> i & 1) && G.ES[e].every(s => n[s] < 2)); let v; if (!L.length) v = -manda(S, grupos(G, ar, n)); else { v = -1e9; for (const e of L) { poe(G, ar, n, e, 0); const w = -ver(m | 1 << seg.indexOf(e), d + 1); ar[e] = -1; for (const s of G.ES[e]) n[s]--; if (w > v) v = w; } } return M[m] = v; };
    let b = seg[0], bv = -1e9; for (const e of shuffle(S, seg.slice())) { poe(G, ar, n, e, 0); const v = -ver(1 << seg.indexOf(e), 1); ar[e] = -1; for (const s of G.ES[e]) n[s]--; if (v > bv) { bv = v; b = e; } } return b;
  }
  // com mais gente ou com bombas: testa cada opção jogando o resto da partida várias vezes, bem depressa
  function resto(S, G, ar, n, pt, t) {
    const P = pt.length, bom = s => S.tp[s] === 3, fr = [], pil = []; let k = 0; for (let e = 0; e < G.NE; e++) if (ar[e] < 0) fr.push(e); for (let i = fr.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [fr[i], fr[j]] = [fr[j], fr[i]]; } for (let s = 0; s < n.length; s++) if (n[s] === 3) pil.push(s);
    for (let g = fr.length; g > 0; g--) {
      let e = -1, bo = -1; for (let i = pil.length - 1; i >= 0; i--) { const s = pil[i]; if (n[s] !== 3) { pil.splice(i, 1); continue; } const x = G.SE[s].find(q => ar[q] < 0); if (G.ES[x].some(q => n[q] === 3 && bom(q))) bo = x; else { e = x; break; } }
      if (e < 0) { while (k < fr.length && (ar[fr[k]] >= 0 || G.ES[fr[k]].some(s => n[s] > 1))) k++; e = k < fr.length ? fr[k] : bo; } // linha que deixou de ser segura não volta a ser
      if (e < 0) { let b = null, bv = 1e9; for (const x of grupos(G, ar, n)) { const v = soma(S, x.L) + rnd(S) * 0.4; if (v < bv) { bv = v; b = x; } } e = b ? abre(b) : fr.find(x => ar[x] < 0); }
      let f = 0, bum = 0; poe(G, ar, n, e, 0); for (const s of G.ES[e]) if (n[s] === 4) { f = 1; if (bom(s)) bum = 1; else pt[t] += VALE[S.tp[s]]; } else if (n[s] === 3) pil.push(s); if (!f || bum) t = (t + 1) % P;
    } return pt;
  }
  function testa(S, p) {
    const G = geo(S.N), n0 = lados(S, G), cap = pega(G, S.ar, n0), seg = seguras(G, S.ar, n0), limpo = cap.filter(e => !G.ES[e].some(s => n0[s] === 3 && S.tp[s] === 3) && (G.ES[e].reduce((a, s) => a + (n0[s] === 3 ? VALE[S.tp[s]] : 0), 0) > 0)); if (limpo.length) return limpo[0]; if (seg.length > 12) return pick(S, seg);
    const Gs = grupos(G, S.ar, n0).filter(g => !g.ab), ops = [...new Set(cap.concat(seg, Gs.flatMap(g => seg.length && soma(S, g.L) > 0 ? [] : [abre(g), g.pi, g.pf]).filter(e => e != null)))]; if (!ops.length) return livres(S)[0]; const R = Math.max(4, Math.min(16, Math.round(5200 / ops.length / livres(S).length))); let b = ops[0], bv = -1e9;
    for (const e of ops) { let v = 0; for (let k = 0; k < R; k++) { const ar = S.ar.slice(), n = n0.slice(), pt = S.pl.map(q => q.pt); let f = 0, bum = 0; poe(G, ar, n, e, 0); for (const s of G.ES[e]) if (n[s] === 4) { f = 1; if (S.tp[s] === 3) bum = 1; else pt[p] += VALE[S.tp[s]]; } resto(S, G, ar, n, pt, f && !bum ? p : (p + 1) % pt.length); const o = Math.max(...pt.filter((_, i) => i !== p)); v += (pt[p] - o) + (pt[p] > o ? 2 : 0); } v = v / R; if (v > bv) { bv = v; b = e; } } return b;
  }

  // empate de verdade só quando o tempo acaba e ninguém da frente fechou quadrado; no resto, vale quem chegou primeiro ao total
  function acaba(S) {
    const m = Math.max(...S.pl.map(q => q.pt)), L = S.pl.map((q, i) => i).filter(i => S.pl[i].pt === m); L.sort((a, b) => S.pl[a].ch - S.pl[b].ch); if (L.length > 1 && S.pl[L[0]].ch === S.pl[L[1]].ch) return win(S, -1, 'empate'); win(S, L[0], L.length > 1 ? 'desempate' : S.last && S.ar.includes(-1) ? 'tempo' : 'pontos');
  }
  const E = define({
    id: 'pontos', n: 'Pontinhos', ic: 'dots-nine', min: 2, max: 6, tag: 'Ligue os pontos e feche o quadrado', col: '#3f6f5b',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Fechou um quadrado, marca 1 ponto e joga de novo.', ic: 'dots-nine' }, { k: 'tesouro', n: 'Tesouro', d: 'Quadrado com joia vale 3. Quadrado com cacto tira 1. Todos veem onde estão.', ic: 'diamond' }, { k: 'bomba', n: 'Bomba', d: 'Quem fecha o quadrado com bomba perde a vez, e o quadrado some.', ic: 'bomb' }],
    schema: [['Tabuleiro', [{ k: 'tam', l: 'Tamanho do tabuleiro', o: [4, 5, 6, 7], d: 5, f: 'mar', h: 'Quantos quadrados de cada lado. Com mais gente, use um maior.' }, { k: 'esp', l: 'Joias, cactos e bombas', o: [1, 2, 3], d: 2, f: 'freq', h: 'Só nos modos Tesouro e Bomba.' }, { k: 'ini', l: 'Começar com linhas prontas', b: 1, d: 0, h: 'Um quarto das linhas já vem traçado. A partida fica mais curta.' }, ...COMMON(20)]]],
    presets: { padrao: { n: 'Padrão', d: '5 por 5, 20 s por linha.', c: {} }, rapido: { n: 'Rapidinho', d: '4 por 4, com linhas prontas.', c: { tam: 4, ini: 1, timer: 12 } }, grande: { n: 'Folha inteira', d: '7 por 7, com linhas prontas. Bom para a mesa cheia.', c: { tam: 7, ini: 1 } } },
    dur: { turn: 140, ar: e => 330 + e[3].reduce((a, x) => a + (x[1] === 3 ? 1000 : 430), 0), win: 1300, last: 1300 },
    create(S) {
      const N = S.N = S.cfg.tam, G = geo(N); S.ar = Array(G.NE).fill(-1); S.qd = Array(N * N).fill(-1); S.tp = Array(N * N).fill(0); S.ul = -1; S.pl.forEach(q => { q.pt = 0; q.q = 0; q.ch = 0; }); const k = [0, 0.6, 1, 1.5][S.cfg.esp], L = shuffle(S, S.tp.map((_, i) => i)), m = S.cfg.mode;
      if (m === 'tesouro') { const a = Math.max(1, Math.round(N * N * 0.18 * k)), b = Math.max(1, Math.round(N * N * 0.15 * k)); L.forEach((s, i) => { S.tp[s] = i < a ? 1 : i < a + b ? 2 : 0; }); } if (m === 'bomba') { const a = Math.max(1, Math.round(N * N * 0.14 * k)); L.forEach((s, i) => { S.tp[s] = i < a ? 3 : 0; }); }
      if (S.cfg.ini) { const n = lados(S, G); let q = Math.round(G.NE / 4); for (const e of shuffle(S, S.ar.map((_, i) => i))) if (q > 0 && G.ES[e].every(s => n[s] < 2)) { poe(G, S.ar, n, e, 9); q--; } } // 9 = já veio pronta
      S.turn = ri(S, S.pl.length); S.ini = S.turn; ev(S, 'turn', S.turn); S.ph = { k: 'tr' };
    },
    act(S, p, a) {
      const e = a.e; if (a.t !== 'ar' || !Number.isInteger(e) || S.ar[e] !== -1) return false; const F = fecham(S, e), q = S.pl[p]; S.ar[e] = p; S.ul = e; let bum = 0; const o = F.map(s => { const t = S.tp[s]; if (t === 3) { S.qd[s] = -2; bum = 1; } else { S.qd[s] = p; q.pt += VALE[t]; q.q++; q.ch = S.en + 1; } return [s, t]; }); ev(S, 'ar', p, e, o);
      if (!S.ar.includes(-1)) return acaba(S); if (F.length && !bum) { S.ph = { k: 'tr', de: 1 }; return; } next(S); if (S.last && S.turn === S.ini) return acaba(S); ev(S, 'turn', S.turn); S.ph = { k: 'tr' };
    },
    bot(S, p, lv) {
      const G = geo(S.N), n = lados(S, G), cap = pega(G, S.ar, n), seg = seguras(G, S.ar, n), r = rnd(S), e = x => ({ t: 'ar', e: x }), bons = cap.filter(x => { const F = fecham(S, x); return !F.some(s => S.tp[s] === 3) && soma(S, F) > 0; });
      if (lv === 1) { if (r < 0.22) return e(pick(S, livres(S))); if (cap.length && r < 0.85) return e(pick(S, bons.length ? bons : cap)); return e(pick(S, seg.length ? seg : livres(S))); }
      if (lv === 2) { if (r < 0.05) return e(pick(S, livres(S))); if (bons.length) return e(pick(S, bons)); if (seg.length) return e(pick(S, seg)); if (cap.length) return e(pick(S, cap)); const Gs = grupos(G, S.ar, n).sort((a, b) => a.L.length - b.L.length); return e(Gs.length ? Gs[0].pi != null ? Gs[0].pi : abre(Gs[0]) : pick(S, livres(S))); }
      return e(S.pl.length === 2 && S.cfg.mode !== 'bomba' ? mestre(S, p) : testa(S, p));
    },
    auto(S) { const G = geo(S.N), L = seguras(G, S.ar, lados(S, G)); return { t: 'ar', e: pick(S, L.length ? L : livres(S)) }; }, // sem mexer com ninguém: a primeira linha segura
    score: (S, p) => S.pl[p].pt * 10000 - S.pl[p].ch, think: () => 2600,
  });
  Object.assign(E, { VALE, geo, pontas, fecham, livres, grupos, lados, seguras, HOW: { pontos: 'Marcou mais pontos', desempate: 'Empatou nos pontos, mas chegou lá primeiro', tempo: 'Estava na frente quando o tempo acabou', empate: 'O tempo acabou sem ninguém na frente' } });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
