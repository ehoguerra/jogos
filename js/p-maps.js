/* Rolê Party — os tabuleiros: traçado, atalhos, casas, perigos e ligações.
   Só dados e geometria; as regras (p-board.js) e o cenário (p-view.js) leem daqui. */
(function (root) {
  'use strict';
  // casas: m ganha, p perde, i item, l loja, e ligação do mapa, s surpresa, d duelo, x espinho, o obra, c cura, g largada
  const RAW = {
    serra: { n: 'Serra', d: 'Montanha, teleférico e ventania na crista.', ic: 'mountains', col: '#3e8f57', lk: ['Teleférico', 'O bondinho leva você ao outro lado da serra.'],
      hz: { k: 'vento', n: 'Ventania', d: 'O vento empurra 3 casas para trás quem estiver na crista.', z: [[14, 15, 16, 17, 18, 19, 20], [32, 33, 34, 35]] },
      main: [[-10, 6, 0], [-4, 7.6, 0], [2, 6.4, .2], [7.5, 7.6, 0], [11.6, 3.4, .5], [9.8, -1.6, 1.1], [11.4, -6, 1.8], [6, -7.8, 2.3], [.5, -6.2, 2.7], [-5, -7.8, 2.3], [-10.8, -6.2, 1.4], [-9, -1.6, .7], [-11.8, 2.4, .2]], t: 'gmimpmsmlmoimexmdmmpicmsmompemil',
      br: [{ a: [7.5, 7.6], b: [6, -7.8], p: [[5.6, 3.6, .8], [4.4, -.4, 1.8], [5.6, -4.2, 2.3]], t: 'xmoixm' }, { a: [.5, -6.2], b: [-4, 7.6], p: [[-1.6, -2.6, 2.4], [-4.6, .4, 1.4], [-4.2, 4, .5]], t: 'msxicm' }], lp: [[13, 28]], sl: [[[2, 6.4], [5, .8]], [[-9, -1.6], [-4.6, .8]]] },
    orla: { n: 'Orla Carioca', d: 'Calçadão, morro e a ressaca que lava a areia.', ic: 'waves', col: '#1f9fd0', lk: ['Bondinho', 'Um passeio pelo alto até a outra estação.'],
      hz: { k: 'onda', n: 'Ressaca', d: 'A onda leva 4 moedas e 2 de vida de quem estiver na areia.', z: [[1, 2, 3, 4, 5, 6, 7, 8, 9]] },
      main: [[-11.6, 5.6, 0], [-6.5, 7.2, 0], [-.5, 7.6, 0], [5.5, 7.2, 0], [11, 5.6, .1], [11.8, .6, .6], [8, -2.2, 1.3], [11, -6.4, 1.5], [5, -7.8, 1.2], [0, -5.2, 1], [-5.2, -7.6, .8], [-11, -6, .6], [-8.4, -1.2, .4]], t: 'gmmimpsmlmxmiemomdmcpmimsmlompei',
      br: [{ a: [5.5, 7.2], b: [5, -7.8], p: [[4.4, 3.8, .8], [3, .4, 1.7], [4.4, -4, 1.6]], t: 'moxism' }, { a: [-5.2, -7.6], b: [-6.5, 7.2], p: [[-3.6, -3, .9], [-4.6, .8, .6], [-4.4, 4.4, .2]], t: 'xmicdm' }], lp: [[13, 30]], sl: [[[-.5, 7.6], [3, .4]], [[0, -5.2], [-4.2, -.6]]] },
    vulcao: { n: 'Ilha do Vulcão', d: 'Volta na cratera. Quando treme, chove pedra.', ic: 'fire', col: '#d4502c', lk: ['Gêiser', 'O jato de vapor joga você para o outro gêiser.'],
      hz: { k: 'lava', n: 'Erupção', d: 'Pedras de lava caem nas casas marcadas: 4 de dano.', rnd: 9 },
      main: [[-9.6, 6.4, 0], [-3.4, 7.8, 0], [3, 7.2, 0], [9.4, 6.8, 0], [11.8, 1.6, 0], [10.8, -4.4, 0], [5.6, -7.6, 0], [-.6, -7.2, 0], [-6.6, -7.8, 0], [-11.4, -3.6, 0], [-11.4, 2, 0]], t: 'gmmpimslmxmoimemdmpsmcmiomxmlpem',
      br: [{ a: [3, 7.2], b: [-.6, -7.2], p: [[4.4, 3.6, 1.2], [5.2, -.6, 2], [2.6, -3.8, 1.6]], t: 'xismoxm' }, { a: [-6.6, -7.8], b: [-3.4, 7.8], p: [[-5.4, -3.6, 1.4], [-6, .4, 2], [-4.6, 4.2, 1.2]], t: 'mxocsm' }], lp: [[14, 30]], sl: [[[11.8, 1.6], [5.2, -.4]], [[-11.4, 0], [-6, 0]]] },
    castelo: { n: 'Castelo Assombrado', d: 'Passagens secretas e um fantasma que gosta de quem está rico.', ic: 'ghost', col: '#6a4bb5', lk: ['Passagem secreta', 'A estante gira e você sai em outro salão.'],
      hz: { k: 'fantasma', n: 'Assombração', d: 'O fantasma leva até 8 moedas do mais rico e troca dois de lugar.', all: 1 },
      main: [[-11, 6.8, 0], [-5.5, 6.8, 0], [0, 7.8, 0], [5.5, 6.8, 0], [11, 6.8, 0], [11.4, 1.8, .5], [8, -1, 1], [11.4, -4.6, 1.4], [8.4, -7.8, 1.6], [2.6, -6.6, 1.6], [-2.6, -6.6, 1.6], [-8.4, -7.8, 1.6], [-11.4, -4.6, 1.2], [-8, -1, .8], [-11.4, 2, .3]], t: 'gmimpmsmlemxmiomcmdmpsmmilmoexmpim',
      br: [{ a: [0, 7.8], b: [2.6, -6.6], p: [[2.2, 4.2, .6], [3.6, .4, 1.4], [2, -3.2, 1.6]], t: 'xmsiom' }, { a: [-2.6, -6.6], b: [-5.5, 6.8], p: [[-2.6, -2.8, 1.3], [-3.6, .8, .8], [-4.6, 3.8, .3]], t: 'mcxdi' }], lp: [[9, 28]], sl: [[[8, -1], [3.6, 0]], [[-8, -1], [-3.6, .6]]] },
    espaco: { n: 'Estação Espacial', d: 'Módulos soltos no espaço, portais e gravidade zero.', ic: 'planet', col: '#2f6fd6', lk: ['Portal', 'Entra num portal, sai no outro.'],
      hz: { k: 'grav', n: 'Gravidade zero', d: 'Quem estiver no anel de fora flutua até um portal.', z: [[8, 9, 10, 11, 12, 13], [20, 21, 22, 23, 24, 25]] },
      main: [[-9, 7.4, 0], [-3, 6, .3], [3, 7.6, 0], [9, 6.6, .5], [12, 2.4, 1], [9.4, -1, .4], [11.8, -5.4, 0], [6.6, -7.8, .5], [1.4, -5.6, 1], [-4, -7.8, .5], [-9.8, -7, 0], [-11.8, -2.6, .6], [-8.6, .6, 1], [-12, 4.4, .4]], t: 'gmimsmlpmoexmmdmcpmimolxmsmpmeim',
      br: [{ a: [3, 7.6], b: [6.6, -7.8], p: [[4.6, 4, 1], [3.8, 0, 1.8], [5.4, -4, 1.2]], t: 'moxsim' }, { a: [1.4, -5.6], b: [-3, 6], p: [[-1.2, -2.6, 1.8], [-3.6, .4, 1.6], [-2.4, 3.4, .9]], t: 'xicmdm' }], lp: [[10, 29]], sl: [[[9.4, -1], [4, -.6]], [[-8.6, .6], [-3.6, .4]]] },
    doces: { n: 'Fábrica de Doces', d: 'Esteiras, calda e escorregadores de caramelo.', ic: 'cookie', col: '#e0559a', lk: ['Escorregador', 'Desce pelo canudo e sai do outro lado.'],
      hz: { k: 'esteira', n: 'Esteira ligada', d: 'As esteiras andam sozinhas e levam 4 casas para a frente ou para trás.', z: [[3, 4, 5, 6, 7, 8], [18, 19, 20, 21, 22, 23]] },
      main: [[-10.6, 6.6, 0], [-5, 7.6, 0], [.6, 7.6, 0], [6.4, 7.6, 0], [11.4, 5.2, .2], [8.4, 1.6, .7], [11.6, -2.2, 1.1], [9.4, -7, 1.4], [3.6, -7.6, 1.6], [-1.8, -7.6, 1.6], [-7.6, -7.4, 1.4], [-11.6, -4, 1], [-8.4, -.4, .6], [-11.6, 3, .2]], t: 'gmimmspmlemoxmcimdmpmmsimlmxomepim',
      br: [{ a: [6.4, 7.6], b: [3.6, -7.6], p: [[5, 4.2, .7], [3.6, .4, 1.5], [4.6, -3.8, 1.7]], t: 'mxoism' }, { a: [-1.8, -7.6], b: [-5, 7.6], p: [[-1.2, -3.8, 1.7], [-3.4, -.2, 1.2], [-4, 4, .5]], t: 'xmcdim' }], lp: [[9, 30]], sl: [[[8.4, 1.6], [3.8, .6]], [[-8.4, -.4], [-3.4, .2]]] },
    blocos: {
      n: 'Vila dos Blocos', d: 'Monte pontes, pegue os túneis e fuja da hélice gigante.', ic: 'grid-four', col: '#e15128',
      lk: ['Túnel de encaixe', 'O piso gira e você sai no túnel do outro lado da vila.'],
      hz: { k: 'vento', n: 'Hélice gigante', d: 'Quem estiver nas casas marcadas recua 3 casas. As torres ali perdem 1 andar.',
        z: [[11, 12, 13, 14, 15, 34, 35, 36, 37, 38, 39], [28, 29, 30, 31, 32, 40, 41, 42, 43, 44, 45]] },
      // A grade acompanha os pinos do cenário. Um lado do anel por linha.
      grade: true,
      main: [
        ...Array.from({ length: 10 }, (_, i) => [(i - 5) * 2.2, 7.7, 0]),
        ...Array.from({ length: 7 }, (_, i) => [11, 7.7 - i * 2.2, Math.min(0.6, i * 0.1)]),
        ...Array.from({ length: 10 }, (_, i) => [(5 - i) * 2.2, -7.7, 0.6]),
        ...Array.from({ length: 7 }, (_, i) => [-11, i * 2.2 - 7.7, Math.max(0, 0.6 - i * 0.1)]),
      ],
      t: 'gmimomsmil' + 'mpemdci' + 'msompimmsl' + 'miemxom',
      br: [
        { a: [4.4, 7.7], b: [4.4, -7.7], p: [0.22, 0.5, 0.82, 1.15, 1.15, 0.86].map((y, i) => [4.4, 5.5 - i * 2.2, y]), t: 'xoixdm' },
        { a: [-4.4, -7.7], b: [-4.4, 7.7], p: [0.86, 1.15, 1.15, 0.82, 0.5, 0.22].map((y, i) => [-4.4, i * 2.2 - 5.5, y]), t: 'mpcxsm' },
      ],
      lp: [[12, 29]], sl: [[[11, -1.1], [4.4, -1.1]], [[-11, 1.1], [-4.4, 1.1]]],
    },
  };
  const h3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // curva suave pelos pontos, dividida em passos iguais
  function spline(P, n, closed) {
    const L = P.length, at = i => closed ? P[(i + L) % L] : P[Math.max(0, Math.min(L - 1, i))], D = [], S = closed ? L : L - 1; let len = 0, pv = null;
    for (let i = 0; i < S; i++) for (let k = 0; k < 40; k++) { const t = k / 40, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), q = [0, 1, 2].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)); if (pv) len += h3(pv, q); D.push([q, len]); pv = q; }
    const e = closed ? P[0] : P[L - 1]; len += h3(pv, e); D.push([e, len]); const out = [], m = closed ? n : n - 1; let j = 0; for (let i = 0; i < n; i++) { const s = len * i / m; while (j < D.length - 2 && D[j + 1][1] < s) j++; const a = D[j], b = D[j + 1], t = b[1] > a[1] ? (s - a[1]) / (b[1] - a[1]) : 0; out.push([0, 1, 2].map(k => +(a[0][k] + (b[0][k] - a[0][k]) * Math.max(0, Math.min(1, t))).toFixed(2))); } return out;
  }
  const MAPS = {}, ORDER = Object.keys(RAW);
  for (const id of ORDER) {
    const r = RAW[id], N = r.t.length, X = r.grade ? r.main : spline(r.main, N, true), T = r.t.split(''), nx = X.map((_, i) => [(i + 1) % N]), near = (q, lim = X.length) => { let b = 0; for (let i = 0; i < lim; i++) if (h3(X[i], q) < h3(X[b], q)) b = i; return b; }, br = [];
    r.br.forEach(b => { const a = near(b.a, N), c = near(b.b, N), n = b.t.length, Q = r.grade ? b.p : spline([X[a], ...b.p, X[c]], n + 2, false).slice(1, -1), s = X.length; Q.forEach((q, k) => { X.push(q); T.push(b.t[k]); nx.push([k < n - 1 ? s + k + 1 : c]); }); nx[a].push(s); br.push([a, c, s, n]); });
    // pontes que só existem depois da obra
    const sl = r.sl.map(([a, b]) => [near(a, N), (() => { let k = N; for (let i = N; i < X.length; i++) if (h3(X[i], b) < h3(X[k], b)) k = i; return k; })()]);
    const lk = {}; r.lp.forEach(([a, b]) => { lk[a] = b; lk[b] = a; });
    MAPS[id] = { id, n: r.n, d: r.d, ic: r.ic, col: r.col, X, T, nx, N, br, sl, lk, ln: r.lk, hz: r.hz };
  }
  // caminhos com as pontes prontas
  const next = (M, i, ob) => { let a = M.nx[i]; if (ob) for (const o of ob) if (o[0] === 'ponte' && M.sl[o[1]][0] === i) a = a.concat(M.sl[o[1]][1]); return a; };
  // casas até cada destino, andando para a frente
  const memo = {}; function dist(M, to, ob) { const k = M.id + to + '|' + (ob || []).filter(o => o[0] === 'ponte').map(o => o[1]).join(); if (memo[k]) return memo[k]; const n = M.X.length, D = Array(n).fill(999), Q = [to], P = Array.from({ length: n }, () => []); for (let i = 0; i < n; i++) next(M, i, ob).forEach(j => P[j].push(i)); D[to] = 0; while (Q.length) { const c = Q.shift(); P[c].forEach(p => { if (D[p] === 999) { D[p] = D[c] + 1; Q.push(p); } }); } return memo[k] = D; }
  const X = { MAPS, ORDER, next, dist };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RMPMaps = X;
})(typeof self !== 'undefined' ? self : this);
