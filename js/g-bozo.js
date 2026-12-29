/* Rolê — Bozó: cinco dados, um copo e a tabela de dez casas. Tudo é público, não há segredo.
   S.dd = dados na mesa (0 = ainda no copo), S.gd = os que ficaram guardados no último lançamento, S.lc = lançamentos feitos na vez. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, ev, win, next, COMMON } = C;
  // casas: 0 a 5 somam a face; 6 fu, 7 seguida, 8 quadrada, 9 general
  const CASA = ['Ás', 'Duque', 'Terno', 'Quadra', 'Quina', 'Sena', 'Fu', 'Seguida', 'Quadrada', 'General'], FACE = ['', 'ás', 'duque', 'terno', 'quadra', 'quina', 'sena'];
  const VAL = [0, 0, 0, 0, 0, 0, 10, 20, 30, 40], MAO = [0, 0, 0, 0, 0, 0, 5, 5, 5, 10], TODAS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], CURTA = [4, 5, 6, 7, 8, 9];
  const conta = d => { const k = [0, 0, 0, 0, 0, 0]; d.forEach(v => { if (v) k[v - 1]++; }); return k; };
  // quanto a casa c vale com as contagens k; m = 1 se saiu no primeiro lançamento
  const valeK = (c, k, m) => { if (c < 6) return k[c] * (c + 1); const t = Math.max(...k), ok = c === 6 ? t === 5 || (t === 3 && k.includes(2)) : c === 7 ? k[1] === 1 && k[2] === 1 && k[3] === 1 && k[4] === 1 && t === 1 : c === 8 ? t >= 4 : t === 5; return ok ? VAL[c] + (m ? MAO[c] : 0) : 0; };
  const vale = (S, c, d, lc) => valeK(c, conta(d || S.dd), S.cfg.mao && (lc || S.lc) === 1);
  // ---------- Duelo: força da mão ----------
  // tipo: 7 general, 6 quadrada, 5 seguida, 4 fu, 3 trinca, 2 dois pares, 1 par, 0 nada
  const tipoK = k => { const t = Math.max(...k), p = k.filter(x => x === 2).length; return t === 5 ? 7 : t === 4 ? 6 : t === 1 && k[1] && k[2] && k[3] && k[4] ? 5 : t === 3 ? (p ? 4 : 3) : p; };
  const ordem = k => { const o = []; for (let n = 5; n > 0; n--) for (let f = 6; f > 0; f--) if (k[f - 1] === n) for (let j = 0; j < n; j++) o.push(f); return o; };
  const forcaK = k => tipoK(k) * 16807 + ordem(k).reduce((a, x) => a * 7 + x, 0) - 2801, forca = (d, lc) => forcaK(conta(d)) * 8 + 7 - lc;
  const nomeM = d => { const k = conta(d), o = ordem(k), t = tipoK(k); return [`Nada, maior ${o[0]}`, `Par de ${o[0]}`, `Pares de ${o[0]} e ${o[2]}`, `Trinca de ${o[0]}`, `Fu de ${o[0]} com ${o[3]}`, `Seguida até ${o[0]}`, `Quadrada de ${o[0]}`, `General de ${o[0]}`][t]; };

  // ---------- Vez ----------
  const cheia = (S, p) => S.cs.every(c => S.pl[p].tb[c] != null);
  const copo = S => { S.dd = [0, 0, 0, 0, 0]; S.gd = [0, 0, 0, 0, 0]; S.lc = 0; };
  const vez = (S, p) => { copo(S); S.turn = p; ev(S, 'turn', p); S.ph = { k: 'jg' }; };
  const lideres = S => { const m = Math.max(...S.pl.map(q => q.pt)); return S.pl.map((q, i) => q.pt === m ? i : -1).filter(i => i >= 0); };
  // fim: empate no topo vira desempate, um lançamento para cada um
  function fecha(S, how) { const L = lideres(S); if (L.length < 2) return win(S, L[0], how); S.des = L; S.nd = 0; desempata(S); }
  function desempata(S) { S.nd++; S.pl.forEach(q => { q.mo = null; }); S.mx = 1; S.fila = S.des.slice(); ev(S, 'des', S.des.slice(), S.nd); vez(S, S.fila[0]); }
  function rodada(S) { const n = S.pl.length; S.rd++; S.round = S.rd; S.pl.forEach(q => { q.mo = null; }); S.mx = S.cfg.lan; S.fila = S.pl.map((_, i) => (S.ab + S.rd - 1 + i) % n); ev(S, 'rod', S.rd, S.vv); vez(S, S.fila[0]); }
  // terminou a mão de alguém no duelo ou no desempate
  function pronta(S, p) {
    const q = S.pl[p]; q.mo = { d: S.dd.slice(), lc: S.lc, f: forca(S.dd, S.lc) }; ev(S, 'mao', p, S.dd.slice(), S.lc); if (S.fila[0] === p && S.fila.length === (S.des || S.pl).length && !S.des) S.mx = S.lc; S.fila.shift(); if (S.fila.length) return vez(S, S.fila[0]);
    const T = S.des || S.pl.map((_, i) => i), m = Math.max(...T.map(i => S.pl[i].mo.f)), W = T.filter(i => S.pl[i].mo.f === m);
    if (S.des) { ev(S, 'pto', W, 0); if (W.length < 2) return win(S, W[0], 'desempate'); if (S.nd > 4) return win(S, -1, 'empate'); S.des = W; return desempata(S); }
    const v = S.vv; if (W.length < 2) { S.pl[W[0]].pt += v; S.vv = 1; } else S.vv++; ev(S, 'pto', W, W.length < 2 ? v : 0); if (W.length < 2 && S.pl[W[0]].pt >= S.alvo) return win(S, W[0], 'alvo'); if (S.last || S.rd >= 40) return fecha(S, 'tempo'); rodada(S);
  }

  // ---------- Bots: valor esperado exato da vez ----------
  // CB = todas as combinações de 0 a 5 dados (contagem de cada face); AD = qual vira ao cair mais uma face; SB = o que dá para guardar de cada mão cheia
  let T = null; const tab = () => {
    if (T) return T; const CB = [], id = {}, SB = {}; const g = (i, left, c) => { if (i === 6) { id[c.join('')] = CB.length; CB.push(c.slice()); return; } for (let k = 0; k <= left; k++) { c[i] = k; g(i + 1, left - k, c); } c[i] = 0; }; g(0, 5, [0, 0, 0, 0, 0, 0]);
    const N = CB.map(c => c.reduce((a, b) => a + b, 0)), AD = CB.map((c, i) => N[i] < 5 ? c.map((_, f) => { const d = c.slice(); d[f]++; return id[d.join('')]; }) : null), OR = CB.map((_, i) => i).sort((a, b) => N[b] - N[a]), FU = OR.filter(i => N[i] === 5);
    FU.forEach(i => { const s = new Set(), h = (f, c) => { if (f === 6) { s.add(id[c.join('')]); return; } for (let k = 0; k <= CB[i][f]; k++) { c[f] = k; h(f + 1, c); } c[f] = 0; }; h(0, [0, 0, 0, 0, 0, 0]); s.delete(i); SB[i] = [...s]; }); return T = { CB, id, SB, N, AD, OR, FU };
  };
  // fim(i, lc) = valor de parar com a mão cheia i depois de lc lançamentos; devolve o melhor grupo a guardar agora (-1 = parar) e quanto cada um rende
  function resolve(d, lc, mx, fim) {
    const { CB, id, SB, N, AD, OR, FU } = tab(), at = id[conta(d).join('')]; let E = null; for (let l = mx; l > lc; l--) { const F = new Float64Array(CB.length); for (const i of FU) { let b = fim(i, l); if (E) for (const k of SB[i]) if (E[k] > b) b = E[k]; F[i] = b; } for (const i of OR) if (N[i] < 5) { const a = AD[i]; F[i] = (F[a[0]] + F[a[1]] + F[a[2]] + F[a[3]] + F[a[4]] + F[a[5]]) / 6; } E = F; }
    const para = fim(at, lc); let k = -1, v = para; if (E) for (const j of SB[at]) if (E[j] > v + 1e-9) { v = E[j]; k = j; } return { k: k < 0 ? null : CB[k], v, para };
  }
  const guarda = (d, k) => { const r = k.slice(); return d.map(v => r[v - 1] > 0 ? (r[v - 1]--, 1) : 0); };
  // quanto custa gastar cada casa, conforme quantas ainda estão abertas (calculado com o jogo perfeito)
  const PAR = [[2.1, 4.2, 5.4, 6.1, 6.7, 7.1, 7.4, 7.6, 7.8, 7.9], [4.2, 6.2, 7.3, 8, 8.6, 9, 9.3, 9.6, 9.7, 9.9], [6.3, 8.4, 9.5, 10.2, 10.8, 11.2, 11.6, 11.8, 12.1, 12.3], [8.4, 10.6, 11.8, 12.6, 13.2, 13.7, 14, 14.3, 14.6, 14.8], [10.5, 12.9, 14.2, 15.1, 15.7, 16.2, 16.6, 16.9, 17.2, 17.4], [12.6, 15.3, 16.7, 17.6, 18.3, 18.8, 19.3, 19.6, 19.9, 20.1], [3.9, 6.1, 7.4, 8.3, 8.9, 9.4, 9.9, 10.2, 10.5, 10.7], [5.4, 8, 9.6, 10.9, 11.8, 12.7, 13.4, 14, 14.5, 15.1], [8.8, 13.3, 16.5, 19, 20.9, 22.5, 23.8, 24.8, 25.6, 26.2], [1.8, 4.3, 5.7, 6.8, 7.7, 8.6, 9.4, 10.1, 10.9, 11.7]];
  // chance de uma pessoa ficar abaixo de cada tipo de mão, com 1, 2, 3 ou 4 lançamentos
  const ABX = [null, [0, 0.0617, 0.5247, 0.7562, 0.9105, 0.9491, 0.9799, 0.9992, 1], [0, 0.0046, 0.1875, 0.4487, 0.6983, 0.8584, 0.8904, 0.9894, 1], [0, 0.0006, 0.097, 0.263, 0.5166, 0.7158, 0.7574, 0.9594, 1], [0, 0.0001, 0.0588, 0.153, 0.3999, 0.564, 0.6066, 0.9098, 1]];
  const abaixo = (k, L) => { const t = tipoK(k), o = ordem(k), A = ABX[L]; return A[t] + (A[t + 1] - A[t]) * ((o[0] - 1) / 6 + (o[t === 4 ? 3 : t === 2 ? 2 : 4] - 0.5) / 36); };
  const abertas = (S, p) => S.cs.filter(c => S.pl[p].tb[c] == null);
  const batida = S => Math.max(0, ...S.pl.map(q => q.mo ? q.mo.f : 0)); // melhor mão da rodada até aqui
  const mostra = k => k.flatMap((n, i) => Array(n).fill(i + 1));
  function botT(S, p, lv) {
    const L = abertas(S, p), d = S.dd, k = conta(d), melhor = L.map(c => [c, vale(S, c) + (lv > 1 ? 0 : c / 100)]).sort((a, b) => b[1] - a[1]);
    if (lv === 1) { // junta a face que mais saiu e marca o maior valor da hora
      const [c, v] = melhor[0]; if (S.lc >= S.mx || v >= 20) return { t: 'mar', c: v >= 1 ? c : pick(S, L) }; const m = Math.max(...k), f = pick(S, k.map((x, i) => x === m ? i + 1 : 0).filter(Boolean)); return { t: 'lan', g: m > 4 ? [0, 0, 0, 0, 0] : d.map(x => x === f ? 1 : 0) };
    }
    const { CB } = tab(), n = L.length - 1, par = c => lv > 2 ? PAR[c][n] : [2, 4, 6, 8, 10, 12, 8, 11, 15, 6][c], m1 = S.cfg.mao, fim = (i, lc) => { let b = -1e9; for (const c of L) { const v = valeK(c, CB[i], m1 && lc === 1) - par(c); if (v > b) b = v; } return b; };
    const R = resolve(d, S.lc, lv > 2 ? S.mx : Math.min(S.mx, S.lc + 1), fim); if (R.k && !(lv === 2 && rnd(S) < 0.12 && R.para > -6)) return { t: 'lan', g: guarda(d, R.k) };
    return { t: 'mar', c: L.slice().sort((a, b) => vale(S, b) - par(b) - vale(S, a) + par(a))[0] };
  }
  function botD(S, p, lv) {
    const d = S.dd, k = conta(d), alvo = batida(S), dep = S.fila.length - 1, abre = !S.des && !alvo, { CB } = tab(); if (S.lc >= S.mx) return { t: 'fim' };
    if (lv === 1) { const m = Math.max(...k), t = tipoK(k); if (t >= 5 || (t > 1 && rnd(S) < 0.35) || (alvo && forca(d, S.lc) > alvo && rnd(S) < 0.6)) return { t: 'fim' }; const f = k.lastIndexOf(m) + 1; return { t: 'lan', g: d.map(x => x === f ? 1 : 0) }; }
    const fz = []; const fim = (i, lc) => { if ((fz[i] == null ? fz[i] = forcaK(CB[i]) : fz[i]) * 8 + 7 - lc <= alvo) return 0; return Math.pow(abaixo(CB[i], abre ? lc : S.mx), dep) + 1e-4 * fz[i] / 134456; };
    const R = resolve(d, S.lc, lv > 2 ? S.mx : Math.min(S.mx, S.lc + 1), fim); return R.k && !(lv === 2 && rnd(S) < 0.1) ? { t: 'lan', g: guarda(d, R.k) } : { t: 'fim' };
  }

  const E = define({
    id: 'bozo', n: 'Bozó', ic: 'dice-five', min: 2, max: 8, tag: 'Cinco dados, um copo e muita conversa', col: '#b5402f',
    modes: [{ k: 'classico', n: 'Clássico', d: 'A tabela inteira, com dez casas. Quem somar mais leva.', ic: 'grid-nine' }, { k: 'rapido', n: 'Rápido', d: 'Só seis casas: quina, sena, fu, seguida, quadrada e general.', ic: 'lightning' }, { k: 'duelo', n: 'Duelo', d: 'Sem tabela. A melhor mão da rodada leva o ponto. Mãos iguais: ganha quem lançou menos vezes.', ic: 'sword' }],
    schema: [['Bozó', [{ k: 'lan', l: 'Lançamentos por vez', o: [2, 3, 4], d: 3, f: 'n' }, { k: 'mao', l: 'Bônus de mão', b: 1, d: 1, h: 'Saiu no primeiro lançamento: fu, seguida e quadrada valem 5 a mais, e general vale 10 a mais.' }, { k: 'gm', l: 'General de mão ganha na hora', b: 1, d: 0, h: 'Cinco dados iguais no primeiro lançamento acabam com a partida. Não vale no Duelo.' }, { k: 'alvo', l: 'Pontos para vencer (modo Duelo)', o: [0, 2, 3, 5, 7], d: 0, f: 'autoz', h: 'Automático: 3 pontos até 4 pessoas e 2 com a mesa cheia.' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: 'Três lançamentos e bônus de mão.', c: {} }, seco: { n: 'No seco', d: 'Só dois lançamentos, 15 s por jogada.', c: { lan: 2, timer: 15 } }, sorte: { n: 'Tudo ou nada', d: 'General de mão acaba com a partida.', c: { gm: 1 } } },
    dur: { rod: 900, turn: 160, lan: 1500, mar: e => (e[2] === 9 && e[3]) || (e[2] === 8 && e[4]) ? 2100 : 900, mao: 850, pto: 2500, des: 1400, win: 1300, last: 1300 },
    create(S) {
      S.pl.forEach(q => { q.pt = 0; q.tb = Array(10).fill(null); q.dm = 0; q.mo = null; }); S.duelo = S.cfg.mode === 'duelo' ? 1 : 0; S.cs = S.duelo ? [] : S.cfg.mode === 'rapido' ? CURTA.slice() : TODAS.slice(); S.mx = S.cfg.lan; S.vv = 1; S.rd = 0; S.fila = []; S.des = null;
      if (S.duelo) { S.alvo = S.cfg.alvo || (S.pl.length > 4 ? 2 : 3); S.ab = ri(S, S.pl.length); return rodada(S); } vez(S, 0);
    },
    act(S, p, a) {
      if (a.t === 'lan') {
        if (S.lc >= S.mx) return false; let g = [0, 0, 0, 0, 0]; if (S.lc) { if (!Array.isArray(a.g) || a.g.length !== 5) return false; g = a.g.map(x => x ? 1 : 0); if (g.every(x => x)) return false; }
        S.gd = g; S.dd = S.dd.map((v, i) => g[i] ? v : 1 + ri(S, 6)); S.lc++; ev(S, 'lan', p, S.dd.slice(), g.slice(), S.lc); S.ph = { k: 'jg' }; if ((S.duelo || S.des) && S.lc >= S.mx) return pronta(S, p); return;
      }
      if (!S.lc) return false; if (S.duelo || S.des) return a.t === 'fim' ? pronta(S, p) : false;
      const c = a.c, q = S.pl[p]; if (a.t !== 'mar' || !Number.isInteger(c) || !S.cs.includes(c) || q.tb[c] != null) return false; const v = vale(S, c), m = S.lc === 1 && c > 5 && v > 0 ? 1 : 0; q.tb[c] = v; q.pt += v; q.dm += m; ev(S, 'mar', p, c, v, m);
      if (m && c === 9 && S.cfg.gm) return win(S, p, 'general'); const w = next(S); if (S.pl.every((_, i) => cheia(S, i))) { S.round = S.cs.length; return fecha(S, 'tabela'); } if (w && S.last) return fecha(S, 'tempo'); vez(S, S.turn);
    },
    bot(S, p, lv) { if (!S.lc) return { t: 'lan' }; return S.duelo || S.des ? botD(S, p, lv) : botT(S, p, lv); },
    auto(S, p) { return !S.lc ? { t: 'lan' } : S.duelo || S.des ? { t: 'fim' } : { t: 'mar', c: abertas(S, p).sort((a, b) => vale(S, b) - PAR[b][0] - vale(S, a) + PAR[a][0])[0] }; },
    score: (S, p) => S.pl[p].pt * 100 + S.pl[p].dm, think: () => 3500,
  });
  Object.assign(E, { CASA, FACE, VAL, MAO, conta, vale, valeK, forca, tipo: d => tipoK(conta(d)), nomeM, abertas, batida, cheia, resolve, mostra, HOW: { tabela: 'Somou mais pontos na tabela', alvo: 'Chegou primeiro aos pontos da vitória', tempo: 'Estava na frente quando o tempo acabou', general: 'Fez general de mão', desempate: 'Levou a melhor no desempate', empate: 'Nem o desempate resolveu' } });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
