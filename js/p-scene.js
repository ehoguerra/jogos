/* Rolê Party — cenário dos tabuleiros e fundo das arenas. Tudo gerado aqui. */
(function (root) {
  'use strict';
  const T = root.THREE, Sc = root.RMScenery, PM = root.RMPMaps, IC = root.RMIcons, { Kit, MAT, terrain, scatter, pineGeo, treeGeo, palmGeo, houseGeo, cloudGeo, fbm, rng } = Sc, hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2, mix = (a, b, f) => '#' + new T.Color(a).lerp(new T.Color(b), f).getHexString();
  const SK = {
    blocos: { sky: ['#45b4ec', '#9ae0fa', '#fff4dd'], fog: '#cff3ff', sun: '#fff3dd', si: 2.65, pos: [6, 13, 5], hs: '#e6f5ff', hg: '#b1bfa0', hi: 1.7, glow: '#ffce44' },
    serra: { sky: ['#3fa9e8', '#a6def6', '#eaf8f4'], fog: '#cdeef2', sun: '#fff3dc', si: 2.7, pos: [6, 11, 5], hs: '#dff3ff', hg: '#8fae7a', hi: 1.75, glow: '#ffe08a' },
    orla: { sky: ['#1f9be0', '#8fdcf5', '#fff2cf'], fog: '#c4ecf5', sun: '#fff0cf', si: 2.9, pos: [5, 11, 6], hs: '#e2f6ff', hg: '#cbb98a', hi: 1.75, glow: '#ffe08a' },
    vulcao: { sky: ['#3b2150', '#c9553f', '#ffb566'], fog: '#c9705a', sun: '#ffdcc0', si: 2.7, pos: [-8, 8, 6], hs: '#ffe9de', hg: '#8a5a60', hi: 1.7, glow: '#ff7a2a' },
    castelo: { sky: ['#150f38', '#3c2c78', '#8a63b8'], fog: '#43347f', sun: '#cfc2ff', si: 2.1, pos: [-6, 10, 5], hs: '#b3a4f0', hg: '#4c3f6e', hi: 1.85, glow: '#ffd25a' },
    espaco: { sky: ['#05061c', '#141a4c', '#43338a'], fog: '#141a4c', sun: '#f0f3ff', si: 2.5, pos: [7, 9, 5], hs: '#b8c6ff', hg: '#4a4a86', hi: 1.8, glow: '#7af0ff' },
    doces: { sky: ['#6fd0f0', '#ffd3ea', '#fff3d6'], fog: '#ffdcec', sun: '#fff1e0', si: 2.5, pos: [6, 11, 5], hs: '#ffeaf6', hg: '#e6a9c4', hi: 1.85, glow: '#ffe08a' },
  };
  // cor e desenho de cada tipo de casa
  const TL = { m: ['#1f7ae0', 'coins'], p: ['#d92f36', 'minus'], i: ['#17a05d', 'gift'], l: ['#f08a1d', 'storefront'], e: ['#7d3fe0', 'path'], s: ['#e0489b', 'sparkle'], d: ['#4a4458', 'sword'], x: ['#8e1f2f', 'skull'], o: ['#c98a00', 'hammer'], c: ['#12a3a8', 'heart'], g: ['#ffffff', 'flag-checkered'], fonte: ['#ffc928', 'coins'], canhao: ['#3a3446', 'cannon'], barraca: ['#f08a1d', 'storefront'], posto: ['#12a3a8', 'first-aid-kit'] }, TK = Object.keys(TL);
  const LKI = { blocos: 'spiral', serra: 'cable-car', orla: 'cable-car', vulcao: 'cloud', castelo: 'key', espaco: 'planet', doces: 'spiral' };

  const near = (M, x, z) => { let d = 99; for (const q of M.X) d = Math.min(d, hyp(q[0] - x, q[1] - z)); return d; };
  const height = (M, x, z) => { let s = 0, w = 0; for (const q of M.X) { const d = (q[0] - x) ** 2 + (q[1] - z) ** 2, k = 1 / ((d + 0.25) ** 2); s += q[2] * k; w += k; } return s / w; };
  const smooth = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  // ---------- Chão ----------
  function ground(id, M, g, st) {
    if (id === 'blocos') return () => -0.24;
    const S = 34, mem = {}, nd = (x, z) => { const k = Math.round(x * 20) + ',' + Math.round(z * 20); return mem[k] || (mem[k] = [near(M, x, z), height(M, x, z)]); }, P = {
      serra: { h: (x, z, d, y) => { const e = hyp(x / 14.2, z / 10.6), k = smooth(1.3, 3.4, d); let h = y - 0.1 + k * (fbm(x * 0.55 + 3, z * 0.55) - 0.32) * 3.6; if (d > 1.2 && Math.abs(x + z * 0.12 - Math.sin(z * 0.5) * 0.8 - 1) < 0.55 && z > -3) h = Math.min(h, -0.5); return h - smooth(0.98, 1.22, e) * (3.4 + y); }, c: (x, y, z, n) => y < -0.32 ? '#58b7dc' : n < 0.62 ? '#8f9099' : y > 2.9 ? '#5b9a63' : y > 1.4 ? '#4f9d57' : fbm(x, z) > 0.55 ? '#8fcf62' : '#7cc35a' },
      orla: { h: (x, z, d, y) => { const e = hyp(x / 14.4, z / 10.8), k = smooth(1.2, 2.8, d), bay = smooth(4.6, 6.6, z + x * 0.03); let h = y - 0.1 + k * (fbm(x * 0.6, z * 0.6 + 4) - 0.35) * 2.2 * (1 - bay) * (z < 2 ? 1 : 0.35); const m = hyp((x - 0.2) / 2.3, (z - 2.9) / 2.2); if (m < 1.15 && d > 1.1) h = Math.max(h, 4.2 * Math.pow(Math.max(0, 1 - m * m * 0.85), 0.6)); return h - smooth(0.94, 1.2, e) * (3 + y); }, c: (x, y, z, n) => z > 4.4 && y < 0.5 ? '#f6dfa4' : y < -0.2 ? '#f0d596' : n < 0.6 ? '#83908a' : z > 2.4 && y < 0.35 ? '#f0dca8' : y > 1.9 ? '#4a9c58' : '#6fbd5c' },
      vulcao: { h: (x, z, d, y) => { const e = hyp(x / 14.2, z / 10.7), v = hyp((x + 0.5) / 5.2, (z - 0.2) / 4.9); let h = y - 0.1 + smooth(1.3, 3, d) * (fbm(x * 0.7, z * 0.7) - 0.36) * 1.5; if (d > 1.15 && v < 1) { const c = Math.pow(1 - v, 0.8) * 7; h = Math.max(h, v < 0.17 ? 3.4 : c); } return h - smooth(0.97, 1.2, e) * (3 + y); }, c: (x, y, z, n) => { const v = hyp((x + 0.5) / 5.2, (z - 0.2) / 4.9); if (v < 0.2) return '#ff7a1f'; const a = Math.atan2(z - 0.2, x + 0.5) * 3, q = Math.abs(Math.sin(a + y * 0.7)); if (v < 0.9 && y > 0.9 && q > 0.965) return '#ff9a2e'; if (y > 1.4) return n < 0.7 ? '#4b3740' : '#5b434a'; return y < 0.05 && hyp(x, z) > 10.6 ? '#d9b070' : fbm(x, z) > 0.52 ? '#6d8f4a' : '#7c9d4e'; } },
      castelo: { h: (x, z, d, y) => { const e = hyp(x / 14, z / 10.6), k = smooth(1.3, 3, d); return y - 0.1 + k * (fbm(x * 0.8, z * 0.8 + 9) - 0.42) * 1.5 - smooth(0.98, 1.2, e) * (3.2 + y); }, c: (x, y, z, n) => n < 0.62 ? '#8a80ad' : fbm(x * 1.3, z * 1.3) > 0.55 ? '#7fa886' : '#6d9880' },
      doces: { h: (x, z, d, y) => { const e = hyp(x / 14.2, z / 10.8), k = smooth(1.3, 3, d); let h = y - 0.1 + k * (Math.sin(x * 0.9) * Math.cos(z * 1.1) * 0.55 + 0.1); if (d > 1.3 && hyp((x - 0.4) / 2.4, (z - 2.8) / 2) < 1) h = -0.45; return h - smooth(0.97, 1.18, e) * (3 + y); }, c: (x, y, z, n) => y < -0.3 && hyp(x, z) < 6 ? '#6b3b26' : n < 0.62 ? '#f2a6c8' : ((Math.floor(x * 0.55 + 40) + Math.floor(z * 0.55 + 40)) % 2) ? '#ffc7de' : '#ffd9e8' },
    }[id]; if (!P) return null;
    const hf = (x, z) => { const [d, y] = nd(x, z); return P.h(x, z, d, y); }, m = terrain(S, st.q > 0 ? 76 : 54, hf, P.c); g.add(m); return hf;
  }

  // ---------- Peças soltas ----------
  const crystal = (k, x, y, z, s, c) => { for (const [a, b, h] of [[0, 0, 1], [0.35, 0.12, 0.65], [-0.3, 0.2, 0.75]]) k.add(new T.ConeGeometry(0.2 * s, h * s, 5), c, x + a * s, y + h * s / 2, z + b * s, b, 0, -a * 0.6, 1, 1, 1, 1); };
  const lolly = (k, x, y, z, s, a, b) => { k.cyl(0.05 * s, 0.05 * s, 1.5 * s, '#ffffff', x, y, z, 6); k.cyl(0.5 * s, 0.5 * s, 0.18 * s, a, x, y + 1.4 * s, z, 18, 1.57); k.cyl(0.32 * s, 0.32 * s, 0.2 * s, b, x, y + 1.4 * s, z, 16, 1.57); k.cyl(0.15 * s, 0.15 * s, 0.22 * s, a, x, y + 1.4 * s, z, 12, 1.57); };
  const cane = (k, x, y, z, s, ry = 0) => { for (let i = 0; i < 6; i++) k.cyl(0.09 * s, 0.09 * s, 0.26 * s, i % 2 ? '#ffffff' : '#e5383b', x, y + i * 0.25 * s, z, 8); for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI, o = 0.26 * s; k.sph(0.095 * s, i % 2 ? '#e5383b' : '#ffffff', x + Math.cos(ry) * (o - Math.cos(a) * o), y + 1.5 * s + Math.sin(a) * o, z - Math.sin(ry) * (o - Math.cos(a) * o), 1, 1, 1, 8); } };
  const cup = (k, x, y, z, s, c) => { k.cyl(0.55 * s, 0.4 * s, 0.6 * s, '#c98a4a', x, y, z, 12); k.sph(0.62 * s, c, x, y + 0.7 * s, z, 1, 0.55, 1, 12); k.sph(0.42 * s, mix(c, '#ffffff', 0.35), x, y + 1 * s, z, 1, 0.6, 1, 11); k.sph(0.14 * s, '#e5383b', x, y + 1.3 * s, z, 1, 1, 1, 8); };
  const tomb = (k, x, y, z, s, ry) => { k.box(0.42 * s, 0.4 * s, 0.14 * s, '#8a86a0', x, y, z, ry); k.cyl(0.21 * s, 0.21 * s, 0.14 * s, '#8a86a0', x, y + 0.33 * s, z, 12, 1.57, 0, 0); k.box(0.56 * s, 0.1 * s, 0.26 * s, '#6d6884', x, y, z, ry); };
  const deadTree = (k, x, y, z, s) => { k.beam([x, y - 0.1, z], [x + 0.1 * s, y + 1.2 * s, z], 0.09 * s, '#3d3246'); for (const [a, b, c, d] of [[0.7, 1.7, 0.2, 0.75], [-0.6, 1.6, -0.1, 0.8], [0.2, 2, -0.4, 1.1], [-0.3, 1.9, 0.4, 1.15]]) k.beam([x + 0.1 * s, y + d * s, z], [x + a * s, y + b * s, z + c * s], 0.045 * s, '#3d3246'); };
  function castle(k, w, x, y, z, s, cw = '#8f89ab', cr = '#4b2f86') { const tw = (a, b, r, h) => { k.cyl(r * s, r * 1.08 * s, h * s, cw, x + a * s, y, z + b * s, 12); k.cyl(r * 1.2 * s, r * 1.2 * s, 0.12 * s, mix(cw, '#ffffff', 0.2), x + a * s, y + h * s, z + b * s, 12); k.cone(r * 1.35 * s, r * 2.6 * s, cr, x + a * s, y + (h + 0.12) * s, z + b * s, 12); for (let f = 0.5; f < h; f += 0.7) w.box(0.12 * s, 0.22 * s, 0.05 * s, '#fff', x + a * s, y + f * s, z + (b + r * 1.02) * s); }; k.box(2.6 * s, 1.5 * s, 1.5 * s, cw, x, y, z); for (let i = -3; i < 4; i++) k.box(0.2 * s, 0.18 * s, 1.56 * s, mix(cw, '#ffffff', 0.12), x + i * 0.4 * s, y + 1.5 * s, z); tw(-1.4, 0.6, 0.38, 2.5); tw(1.4, 0.6, 0.38, 2.5); tw(-1.2, -0.7, 0.34, 3.2); tw(1.1, -0.7, 0.34, 2.9); tw(0, -0.3, 0.52, 3.4); k.box(0.7 * s, 0.95 * s, 0.1 * s, '#3a2440', x, y, z + 0.76 * s); w.box(0.4 * s, 0.5 * s, 0.12 * s, '#fff', x, y + 0.1 * s, z + 0.77 * s); }
  const flat = (c, o) => new T.MeshLambertMaterial({ color: c, ...o });

  const PECAS = ['#ef4544', '#ffcc27', '#2175e0', '#32bf9a', '#fb8429', '#9451d8'];
  // Silhueta usada tanto nas arenas curtas quanto ao longe no tabuleiro.
  function pilha(k, x, y, z, s, i) {
    const n = 2 + i % 3;
    for (let j = 0; j < n; j++) {
      const c = PECAS[(i + j) % PECAS.length], a = j === n - 1 ? 1 : 1.35;
      k.box(a * s, s * 0.59, s, c, x, y + j * s * 0.6, z);
      if (j === n - 1) for (const l of [-1, 1]) for (const d of [-1, 1])
        k.cyl(s * 0.15, s * 0.15, s * 0.1, c, x + s * 0.25 * l, y + n * s * 0.6, z + s * 0.25 * d, 10);
    }
  }

  function vila(M, g, k, st) {
    const [vermelho, ouro, azul, menta, laranja, roxo] = PECAS;
    const branco = '#fff9db', noite = '#22314e', vidro = '#89e9ff', chao = -0.24;
    const caixa = new T.RoundedBoxGeometry(1, 1, 1, 1, 0.055);
    const pinos = [];
    // Cada peça mede um número inteiro de encaixes. Os pinos compartilham
    // uma única geometria, inclusive os das placas maiores.
    function peca(x, y, z, a, b, c, passo, h, comPinos = true) {
      k.add(caixa, c, x, y + h / 2, z, 0, 0, 0, a * passo - 0.018, h, b * passo - 0.018);
      if (comPinos) for (let i = 0; i < a; i++) for (let j = 0; j < b; j++)
        pinos.push({ x: x + (i + 0.5 - a / 2) * passo, y: y + h, z: z + (j + 0.5 - b / 2) * passo, s: passo * 0.315, c });
    }
    // Base flutuante e pista de peças elevadas. O caminho interno amarelo
    // passa mais alto que a volta externa e também fica exposto à hélice.
    k.add(new T.RoundedBoxGeometry(26.5, 1.45, 19.9, 2, 0.26), azul, 0, -1.44, 0)
      .add(new T.RoundedBoxGeometry(26.48, 0.22, 19.88, 2, 0.09), ouro, 0, -0.72, 0)
      .add(new T.RoundedBoxGeometry(26.42, 0.4, 19.8, 2, 0.13), '#69c762', 0, chao - 0.2, 0);
    for (let i = -12; i < 12; i++) for (let j = -9; j < 9; j++) {
      const x = (i + 0.5) * 1.1, z = (j + 0.5) * 1.1;
      if (near(M, x, z) < 1.24 || Math.abs(x) < 2.9 && Math.abs(z) < 5.7) continue;
      pinos.push({ x, y: chao, z, s: 0.295, c: '#83d962' });
    }
    M.X.forEach(([x, z, y], i) => {
      const ponte = i >= M.N, cor = ponte ? ouro : branco, h = y - chao;
      k.add(caixa, ponte ? laranja : '#268db8', x, chao + (h - 0.14) / 2, z, 0, 0, 0, 2.13, h - 0.14, 2.13)
        .add(caixa, cor, x, y - 0.095, z, 0, 0, 0, 2.16, 0.16, 2.16);
      for (const a of [-0.8, 0.8]) for (const b of [-0.8, 0.8])
        pinos.push({ x: x + a, y: y - 0.015, z: z + b, s: 0.15, c: ponte ? '#ffe773' : '#e3ddbf' });
      if (M.T[i] === 'e') {
        const p = x + Math.sign(x) * 1.61;
        peca(p, chao, z, 1, 2, roxo, 0.82, h + 0.66);
        for (const d of [-1, 1]) k.box(0.48, 0.17, 0.06, branco, p, y + 0.12 + d * 0.2, z + 0.82);
        k.add(new T.TorusGeometry(0.97, 0.06, 6, 24), roxo, x, y + 0.07, z, Math.PI / 2);
      }
    });

    // O moinho de brinquedo é o centro do mapa. A hélice gira num eixo
    // inclinado para continuar legível na câmera de cima.
    peca(0, chao, 0, 6, 4, azul, 0.79, 0.48);
    peca(0, 0.24, 0, 4, 3, vermelho, 0.78, 0.57, false);
    peca(0, 0.81, 0, 4, 3, branco, 0.78, 0.81, false);
    peca(0, 1.62, 0, 4, 3, ouro, 0.78, 0.67, false);
    peca(0, 2.29, 0, 4, 3, azul, 0.78, 0.54);
    peca(0, 2.83, -0.16, 3, 2, vermelho, 0.78, 0.72);
    peca(0, 3.55, -0.16, 2, 2, ouro, 0.78, 0.47);
    k.box(0.77, 1.21, 0.1, noite, 0, 0.24, 1.19)
      .box(0.58, 1.04, 0.12, menta, 0, 0.24, 1.2)
      .sph(0.08, ouro, 0.19, 0.74, 1.31, 1, 1, 1, 7);
    for (const s of [-1, 1]) {
      k.box(0.73, 0.66, 0.08, noite, s, 0.87, 1.18);
      for (const t of [-1, 1]) k.box(0.26, 0.48, 0.06, vidro, s + t * 0.16, 0.97, 1.22);
    }
    k.beam([0, 3.02, 0.3], [0, 3.65, 1.85], 0.27, noite, 12);
    const eixo = new T.Group(), pas = new Kit();
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4, x = Math.cos(a), y = Math.sin(a), c = [vermelho, ouro, menta, azul][i];
      pas.beam([0, 0, 0], [x * 1.26, y * 1.26, 0], 0.14, branco, 8)
        .add(caixa, c, x * 1.49, y * 1.49, 0, 0, 0, a, 1.49, 0.73, 0.34);
      for (const u of [1.13, 1.85]) pas.cyl(0.215, 0.215, 0.15, c, x * u, y * u - 0.075, 0.235, 12, Math.PI / 2);
    }
    pas.cyl(0.57, 0.57, 0.38, noite, 0, -0.19, 0, 20, Math.PI / 2)
      .cyl(0.47, 0.5, 0.25, ouro, 0, -0.125, 0.31, 20, Math.PI / 2);
    for (const s of [-1, 1]) pas.sph(0.073, noite, s * 0.17, 0.08, 0.44, 1, 1.3, 0.55, 8);
    pas.add(new T.TorusGeometry(0.14, 0.034, 5, 12, Math.PI), noite, 0, -0.06, 0.445, 0, 0, Math.PI);
    const rotor = pas.mesh();
    eixo.position.set(0, 3.65, 1.85); eixo.rotation.x = -0.44; eixo.add(rotor); g.add(eixo);
    st.ticks.push(dt => { rotor.rotation.z -= dt * 0.78; });

    // Quatro casinhas flanqueiam os atalhos. O meio fica aberto para as
    // pontes compradas durante a partida.
    function casa(x, z, telhado, parede) {
      peca(x, chao, z, 3, 2, parede, 0.85, 1.11, false);
      peca(x, 0.87, z, 4, 3, telhado, 0.76, 0.45);
      peca(x, 1.32, z, 3, 2, telhado, 0.76, 0.45);
      peca(x, 1.77, z, 2, 1, telhado, 0.76, 0.45);
      k.box(0.45, 0.81, 0.08, noite, x, chao, z + 0.87);
      for (const a of [-0.78, 0.78]) {
        k.box(0.56, 0.54, 0.07, branco, x + a, 0.11, z + 0.86);
        k.box(0.43, 0.39, 0.04, vidro, x + a, 0.18, z + 0.91);
        k.box(0.67, 0.11, 0.22, telhado, x + a, 0.04, z + 0.92);
      }
    }
    casa(-7.65, -3.65, azul, ouro); casa(7.65, -4.05, vermelho, branco);
    casa(-7.65, 4.6, laranja, branco); casa(7.65, 3.88, roxo, ouro);
    for (const [x, z] of [[-9.28, -1.4], [9.13, 1.52], [-2.4, -3.69], [2.4, -3.69], [-2.53, 2.56], [2.53, 2.56]]) {
      peca(x, chao, z, 1, 1, '#91562b', 0.47, 0.65, false);
      peca(x, 0.41, z, 2, 2, '#12a565', 0.7, 0.6);
      peca(x, 1.01, z, 1, 1, '#91db43', 0.7, 0.49);
    }
    for (const [x, z, a, b, c] of [[-1.3, -4.6, 2, 2, vermelho], [0.64, -5.08, 3, 1, azul], [0.37, -4.22, 2, 1, ouro]])
      peca(x, chao, z, a, b, c, 0.72, 0.49);

    // Locomotiva de corda com vagão de carga no trilho da praça.
    const trem = new Kit();
    for (const s of [-1, 1]) k.box(5.54, 0.09, 0.11, noite, 0, -0.12, 4.9 + s * 0.46);
    for (let j = -5; j <= 5; j++) k.box(0.25, 0.14, 1.37, '#ae7341', j * 0.52, chao, 4.9);
    trem.box(3.56, 0.21, 0.72, noite, 0, 0.24, 0)
      .box(1.42, 0.42, 0.82, azul, -1.04, 0.44, 0)
      .box(0.74, 0.31, 0.71, ouro, -1.17, 0.86, 0)
      .box(1.85, 0.56, 0.95, vermelho, 0.87, 0.4, 0)
      .box(0.81, 0.58, 0.88, vidro, 0.34, 0.96, 0)
      .box(1.04, 0.17, 1.04, azul, 0.34, 1.54, 0)
      .cyl(0.21, 0.15, 0.45, noite, 1.42, 0.96, 0, 12)
      .cyl(0.25, 0.25, 0.12, ouro, 1.42, 1.41, 0, 12);
    for (const x of [-1.5, -0.54, 0.39, 1.42]) for (const s of [-1, 1]) {
      trem.cyl(0.33, 0.33, 0.17, noite, x, 0.245, s * 0.47, 14, Math.PI / 2)
        .cyl(0.17, 0.17, 0.19, ouro, x, 0.235, s * 0.49, 12, Math.PI / 2);
    }
    const tremM = trem.mesh();
    tremM.position.set(0, -0.03, 4.9); g.add(tremM);
    st.ticks.push(() => { tremM.position.x = Math.sin(performance.now() / 1250) * 0.82; });

    // O relevo arredondado no topo dos encaixes dá contraste até no modo leve.
    const perfil = [[1, 0], [1, 0.44], [0.92, 0.54], [0, 0.54]].map(([x, y]) => new T.Vector2(x, y));
    const pino = new T.LatheGeometry(perfil, st.q ? 14 : 10);
    g.add(scatter(pino, pinos, flat('#ffffff'), !!st.q));
  }

  // monta o tabuleiro inteiro; devolve o que muda durante a partida
  function board(id, g, st) {
    const M = PM.MAPS[id], k = new Kit(), w = new Kit(), r = rng(id.length * 977 + 5), tk = st.ticks, F = (x, z, m = 1.35) => near(M, x, z) > m; let hf = ground(id, M, g, st); const Y = (x, z) => hf ? hf(x, z) : 0, spread = (n, m, f, s0, s1, yl = -0.3, tall = 0) => { // tall: não cobre as casas de quem olha de frente
       const L = []; for (let i = 0; i < n * 14 && L.length < n; i++) { const x = (r() - 0.5) * 27, z = (r() - 0.5) * 20.5; if (hyp(x / 13.4, z / 10) > 1 || !F(x, z, m) || (tall && M.X.some(q => Math.abs(q[0] - x) < 1.15 && z > q[1] && z - q[1] < tall))) continue; const y = Y(x, z); if (y < yl || (f && !f(x, z, y))) continue; L.push({ x, y: y - 0.05, z, s: s0 + r() * (s1 - s0), r: r() * TAU }); } return L; };
    // mar, névoa ou espaço em volta
    const sea = (c1, c2, y = -1.15) => { const q = Sc.water(150, c1, c2, 40); q.position.y = y; g.add(q); tk.push(q.userData.tick); }, clouds = (c, y0, n, e = 0.35) => { const L = []; for (let i = 0; i < n; i++) { const a = Math.PI * (1.06 + 0.88 * (i + r()) / n), d = 27 + r() * 24; L.push({ x: Math.cos(a) * d, y: y0 + r() * 8, z: Math.sin(a) * d, s: 2 + r() * 3, r: r() * 6 }); } const m = scatter(cloudGeo(), L, new T.MeshLambertMaterial({ vertexColors: true, color: c, emissive: '#8899aa', emissiveIntensity: e }), 0), q = new T.Group(); m.receiveShadow = false; q.add(m); g.add(q); tk.push(() => { q.position.x = Math.sin(performance.now() / 30000) * 7; }); };
    if (id === 'blocos') {
      sea('#36bde1', '#95eaf1', -1.53);
      vila(M, g, k, st);
      for (let i = 0; i < 19; i++) {
        const a = i * TAU / 19 + 0.13, d = 25 + 11 * r();
        pilha(k, Math.cos(a) * d, -1.62, Math.sin(a) * d, 2.6 + 2.9 * r(), i);
      }
      clouds('#fffcea', 8, st.q ? 14 : 7);
    }
    if (id === 'serra') {
      const gr = new T.Mesh(new T.CircleGeometry(110, 40).rotateX(-Math.PI / 2), flat('#74b85f')); gr.position.y = -1.3; gr.receiveShadow = true; g.add(gr); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r() * 0.15, d = 26 + r() * 22, h = 7 + r() * 11; k.add(new T.ConeGeometry(h * (0.7 + r() * 0.3), h, 7, 3), ['#4f9a54', '#3f8a58', '#6f9aa0', '#5fa858'][i % 4], Math.cos(a) * d, -1.4 + h / 2, Math.sin(a) * d, 0, r() * 6, 0, 1, 1, 1, 1); }
      g.add(scatter(pineGeo(), spread(st.q ? 130 : 70, 1.3, (x, z, y) => y > 0.25, 3.4, 6, -0.3, 2.2), null, 1)); g.add(scatter(treeGeo(), spread(26, 1.35, (x, z, y) => y < 0.9, 4, 6.5))); g.add(scatter(houseGeo('#fff6e6', '#c9523c'), spread(9, 1.6, (x, z, y) => y < 1.5, 5, 6.5))); for (const [x, z, s] of [[-6.4, -4, 1.9], [8.6, 3, 1.4], [2.6, -3.6, 1.2]]) { const y = Y(x, z) - 0.3; k.ico(1.1 * s, '#9a9ba6', x, y + 0.7 * s, z, 0.8, 1.6, 0.85, 0.4).ico(0.8 * s, '#b0b0b8', x + 0.7 * s, y + 0.4 * s, z + 0.3, 0.9, 1.1, 0.9, 1); } clouds('#ffffff', 9, st.q ? 14 : 8);
    }
    if (id === 'orla') {
      sea('#1590c4', '#8fdcf0'); for (let i = 0; i < 12; i++) { const a = 3.5 + i / 12 * 3.4, d = 30 + r() * 20, h = 5 + r() * 9; k.add(new T.SphereGeometry(1, 11, 8), (a1, y, b, n) => n > 0.5 ? '#4a9c58' : '#7f8b84', Math.cos(a) * d, -1.6, Math.sin(a) * d, 0, r() * 6, 0, h * 0.7, h, h * 0.6, 1); }
      g.add(scatter(palmGeo(), spread(38, 1.3, (x, z, y) => y < 1.2, 5.5, 8, -0.3, 3.4))); g.add(scatter(treeGeo('#3f9552', '#57ad58'), spread(50, 1.3, (x, z, y) => y > 0.5 && z < 2, 4, 6.5))); const CS = ['#e5383b', '#ffc928', '#1f7ae0', '#17a05d', '#e0489b', '#ff8a3c']; spread(16, 1.25, (x, z, y) => z > 3.6 && y < 0.5 && y > -0.35, 1, 1).forEach((q, i) => { const c = CS[i % 6]; k.cyl(0.035, 0.035, 1.05, '#ffffff', q.x, q.y, q.z, 6); for (let j = 0; j < 8; j++) k.add(new T.ConeGeometry(0.62, 0.3, 8, 1, true, j * 0.7854, 0.7854), j % 2 ? '#ffffff' : c, q.x, q.y + 1.1, q.z, 0, 0, 0.1, 1, 1, 1, 1); k.box(0.34, 0.06, 0.8, mix(c, '#ffffff', 0.3), q.x + 0.7, q.y + 0.04, q.z, 0.3); });
      const B = new T.Group(), bk = new Kit(); for (const [x, z, c, s] of [[-7, 13.5, '#ffffff', 1.2], [6, 15, '#ffd23f', 1], [14, 11, '#ff8a3c', 0.9]]) { bk.add(new T.SphereGeometry(0.7 * s, 10, 6), '#8a4b2c', x, -1, z, 0, 0.4, 0, 1.5, 0.5, 0.6); bk.cyl(0.05, 0.05, 2.2 * s, '#5b3a29', x, -0.9, z, 6); bk.add(new T.ConeGeometry(0.8 * s, 1.8 * s, 3), c, x + 0.3, 0.2 * s, z, 0, 0.4, 0, 1, 1, 0.12, 1); } B.add(bk.mesh(null, 0, 0)); g.add(B); tk.push(() => { B.position.y = Math.sin(performance.now() / 900) * 0.08; }); clouds('#ffffff', 10, st.q ? 12 : 7);
    }
    if (id === 'vulcao') {
      sea('#a8452f', '#ff9d4a'); g.add(scatter(palmGeo(), spread(34, 1.35, (x, z, y) => y < 0.9 && y > -0.2, 5.5, 8, -0.3, 3.2))); const L = spread(24, 1.3, (x, z, y) => y < 2, 1, 1); L.forEach((q, i) => { if (i % 3) k.ico(0.25 + r() * 0.35, i % 2 ? '#5b434a' : '#6d525a', q.x, q.y + 0.1, q.z, 1, 0.8, 1, r() * 6); else crystal(k, q.x, q.y, q.z, 0.8 + r() * 0.6, '#ff8a3c'); }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + r() * 0.2, d = 26 + r() * 22, h = 5 + r() * 9; k.add(new T.ConeGeometry(h * 0.6, h, 6, 2), i % 2 ? '#4b3140' : '#5e3a45', Math.cos(a) * d, -1.6 + h / 2, Math.sin(a) * d, 0, r() * 6, 0, 1, 1, 1, 1); }
      const lava = new T.Mesh(new T.CircleGeometry(0.95, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffae34' })); lava.position.set(-0.5, 3.75, 0.2); g.add(lava); const sm = scatter(cloudGeo(), Array.from({ length: 7 }, (_, i) => ({ x: 0, y: i, z: 0, s: 1 })), new T.MeshLambertMaterial({ color: '#8a6f78', transparent: true, opacity: 0.75 }), 0), o = new T.Object3D(); sm.frustumCulled = false; g.add(sm); tk.push(() => { const t = performance.now() / 1000; for (let i = 0; i < 7; i++) { const u = (t * 0.12 + i / 7) % 1; o.position.set(-0.5 + Math.sin(i * 2 + u * 3) * 0.5 + u * 1.5, 4 + u * 6, 0.2); o.scale.setScalar(0.5 + u * 1.6 * (1 - u * 0.4)); o.rotation.y = i; o.updateMatrix(); sm.setMatrixAt(i, o.matrix); } sm.instanceMatrix.needsUpdate = true; lava.material.color.setHSL(0.07 + Math.sin(t * 2) * 0.015, 1, 0.58 + Math.sin(t * 3.1) * 0.06); });
    }
    if (id === 'castelo') {
      const gr = new T.Mesh(new T.CircleGeometry(110, 40).rotateX(-Math.PI / 2), flat('#2f2a56')); gr.position.y = -1.4; g.add(gr); castle(k, w, 0, Y(0, 0.5) - 0.2, 0.2, 1.15); spread(20, 1.35, null, 0.9, 1.4).forEach((q, i) => { if (i % 3 === 0) deadTree(k, q.x, q.y, q.z, q.s * 1.1); else if (i % 3 === 1) tomb(k, q.x, q.y, q.z, q.s * 1.1, r() - 0.5); else { k.sph(0.3 * q.s, '#f08a2a', q.x, q.y + 0.22, q.z, 1.1, 0.85, 1.1, 10).cyl(0.04, 0.05, 0.16, '#4b7a3a', q.x, q.y + 0.42, q.z, 5); w.box(0.08, 0.07, 0.03, '#fff', q.x - 0.1, q.y + 0.24, q.z + 0.31 * q.s).box(0.08, 0.07, 0.03, '#fff', q.x + 0.1, q.y + 0.24, q.z + 0.31 * q.s); } });
      for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + r() * 0.2, d = 26 + r() * 20, h = 6 + r() * 9; k.add(new T.ConeGeometry(h * 0.5, h, 6, 2), i % 2 ? '#2b2352' : '#3a2f6b', Math.cos(a) * d, -1.6 + h / 2, Math.sin(a) * d, 0, r() * 6, 0, 1, 1, 1, 1); } const moon = new T.Mesh(new T.CircleGeometry(4.5, 32), new T.MeshBasicMaterial({ color: '#fff4cf', fog: false })); moon.position.set(-18, 20, -46); g.add(moon); const mist = scatter(cloudGeo(), Array.from({ length: 12 }, (_, i) => ({ x: Math.cos(i / 12 * TAU) * 14.5, y: -0.7, z: Math.sin(i / 12 * TAU) * 11.2, s: 1.7, r: i })), new T.MeshLambertMaterial({ color: '#8f7fd0', transparent: true, opacity: 0.4, depthWrite: false }), 0); g.add(mist); tk.push(dt => { mist.position.x = Math.sin(performance.now() / 4000) * 0.6; });
    }
    if (id === 'espaco') {
      const n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * TAU, e = Math.asin(r() * 1.6 - 0.8), d = 60 + r() * 30; p[i * 3] = Math.cos(a) * Math.cos(e) * d; p[i * 3 + 1] = Math.sin(e) * d; p[i * 3 + 2] = Math.sin(a) * Math.cos(e) * d; } const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(p, 3)); g.add(new T.Points(pg, new T.PointsMaterial({ color: '#ffffff', size: 0.35, fog: false })));
      const pl = (x, y, z, rr, c1, c2, ring) => { const q = new Kit(); q.add(new T.SphereGeometry(rr, 22, 14), (a, b) => Math.sin(b * 6 / rr) > 0.3 ? c1 : c2, 0, 0, 0); if (ring) q.add(new T.TorusGeometry(rr * 1.7, rr * 0.14, 3, 40), ring, 0, 0, 0, 1.3, 0, 0, 1, 1, 0.2); const m = q.mesh(new T.MeshLambertMaterial({ vertexColors: true, fog: false }), 0, 0); m.position.set(x, y, z); g.add(m); tk.push(dt => { m.rotation.y += dt * 0.05; }); }; pl(-26, -10, -30, 9, '#e0703f', '#f2a25a'); pl(24, 9, -40, 6, '#5fb8e8', '#8fd4f2', '#d9e6ff'); pl(30, -14, 16, 5, '#a56fe0', '#c79af2'); pl(-0.2, -3.4, 1, 2.6, '#4fd1a5', '#7ce8c4', '#ffe08a');
      for (const [x, z, s] of [[-6.4, -3.6, 1.2], [8.2, 3, 1], [-6.6, 3.4, 0.9]]) { k.cyl(0.9 * s, 0.9 * s, 1.5 * s, '#e8ecf5', x, -0.7, z, 16).sph(0.9 * s, '#cfd8ea', x, 0.8 * s, z, 1, 0.6, 1, 14).cyl(0.95 * s, 0.95 * s, 0.16, '#ff8a3c', x, 0.1, z, 16); for (const d of [-1, 1]) { k.beam([x, 0.2, z], [x + d * 1.4 * s, 0.2, z], 0.07, '#aab4c8'); k.box(1.3 * s, 0.06, 0.95 * s, '#2f5fd0', x + d * 2 * s, 0.17, z, 0, 0.35); for (let j = 0; j < 3; j++) k.box(0.03, 0.08, 0.95 * s, '#9fc0ff', x + d * 2 * s + (j - 1) * 0.42 * s, 0.17, z, 0, 0.35); } } for (let i = 0; i < 16; i++) { const a = r() * TAU, d = 16 + r() * 14; k.ico(0.4 + r() * 1.2, i % 2 ? '#6b6890' : '#565384', Math.cos(a) * d, -5 + r() * 7, Math.sin(a) * d, 1, 0.8, 1, r() * 6); }
      for (let i = 0; i < M.X.length; i++) M.nx[i].forEach(j => { const a = M.X[i], b = M.X[j]; k.beam([a[0], a[2] - 0.34, a[1]], [b[0], b[2] - 0.34, b[1]], 0.13, '#8d97b5', 7); });
    }
    if (id === 'doces') {
      sea('#ffa6cf', '#ffe3f1'); const L = spread(46, 1.35, null, 0.8, 1.35), cs = ['#ff6fa8', '#7ad3f0', '#ffd23f', '#9be08a', '#c79af2']; L.forEach((q, i) => { const c = cs[i % 5]; if (i % 4 === 0) lolly(k, q.x, q.y, q.z, q.s, c, '#ffffff'); else if (i % 4 === 1) cane(k, q.x, q.y, q.z, q.s, r() * 6); else if (i % 4 === 2) cup(k, q.x, q.y, q.z, q.s * 0.7, c); else k.sph(0.34 * q.s, c, q.x, q.y + 0.18, q.z, 1, 0.72, 1, 11); }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, d = 27 + r() * 12; if (i % 3 === 0) k.add(new T.TorusGeometry(5, 1.7, 10, 26), (x, y) => y > 0.8 ? cs[i % 5] : '#d99a5a', Math.cos(a) * d, -1.2, Math.sin(a) * d, 0, -a + 1.57, 0); else if (i % 3 === 1) cup(k, Math.cos(a) * d, -1.6, Math.sin(a) * d, 5, cs[i % 5]); else lolly(k, Math.cos(a) * d, -1.6, Math.sin(a) * d, 6, cs[i % 5], '#ffffff'); } clouds('#ffe9f4', 9, st.q ? 13 : 7, 0.3); M.hz.z.flat().forEach(i => { const q = M.X[i], n = M.X[M.nx[i][0]], a = Math.atan2(n[0] - q[0], n[1] - q[1]); k.box(1.2, 0.12, 1.9, '#4a4458', (q[0] + n[0]) / 2, (q[2] + n[2]) / 2 - 0.1, (q[1] + n[1]) / 2, a); for (const e of [-1, 1]) k.cyl(0.1, 0.1, 1.9, '#cfd3de', (q[0] + n[0]) / 2 + Math.cos(a) * e * 0.62, (q[2] + n[2]) / 2 - 0.02 - 0.95, (q[1] + n[1]) / 2 - Math.sin(a) * e * 0.62, 7, 1.57, a); });
    }
    // caminho entre as casas, com setinhas nas saídas dos atalhos
    if (id !== 'espaco' && id !== 'blocos') for (let i = 0; i < M.X.length; i++) M.nx[i].forEach((j, e) => { const a = M.X[i], b = M.X[j], c = e || i >= M.N ? { serra: '#e8c98a', orla: '#ffffff', vulcao: '#e8a05a', castelo: '#b9a6e6', doces: '#ffffff' }[id] : { serra: '#f4e6bd', orla: '#4a4a55', vulcao: '#ffd9a0', castelo: '#8f86b8', doces: '#a8603a' }[id], L = hyp(b[0] - a[0], b[1] - a[1]), n = 4; for (let q = 1; q < n; q++) { const u = q / n, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = a[2] + (b[2] - a[2]) * u; k.box(0.52, 0.09, L / n * 0.62, id === 'orla' && !e && i < M.N && q % 2 ? '#ffffff' : c, x, y - 0.08, z, Math.atan2(b[0] - a[0], b[1] - a[1]), -Math.atan2(b[2] - a[2], L)); } });
    M.br.forEach(([a, , s]) => { [[a, M.nx[a][0]], [a, s]].forEach(([i, j], e) => { const p = M.X[i], q = M.X[j], d = Math.atan2(q[0] - p[0], q[1] - p[1]), x = p[0] + Math.sin(d) * 1.12, z = p[1] + Math.cos(d) * 1.12; k.add(new T.ConeGeometry(0.3, 0.62, 3), e ? '#ffc928' : '#ffffff', x, p[2] + 0.12 + (q[2] - p[2]) * 0.5, z, Math.PI / 2, d, 0, 1, 1, 0.35, 1); }); });
    // ligação do mapa: teleférico, gêiser, passagem, portal, canudo
    const [la, lb] = Object.keys(M.lk).map(Number), A = M.X[la], B = M.X[lb]; let ride = null; if (id === 'serra' || id === 'orla') { const top = Math.max(A[2], B[2]) + 5.2; for (const q of [A, B]) { const d = hyp(q[0], q[1]), x = q[0] + q[0] / d * 1.5, z = q[1] + q[1] / d * 1.5; k.box(0.24, 3.4, 0.24, '#e5383b', x, Y(x, z) - 0.2, z).box(1.1, 0.18, 0.3, '#ffffff', x, Y(x, z) + 3.1, z); } const c = new T.CatmullRomCurve3([new T.Vector3(A[0], A[2] + 3.1, A[1]), new T.Vector3((A[0] + B[0]) / 2, top - 1, (A[1] + B[1]) / 2), new T.Vector3(B[0], B[2] + 3.1, B[1])]); k.add(new T.TubeGeometry(c, 26, 0.035, 5), '#3a3446'); const cab = new Kit().box(0.7, 0.62, 0.55, id === 'serra' ? '#ffc928' : '#e5383b', 0, -0.95, 0).box(0.74, 0.24, 0.42, '#bfe8f7', 0, -0.68, 0).box(0.8, 0.09, 0.62, '#ffffff', 0, -0.33, 0).cyl(0.03, 0.03, 0.34, '#3a3446', 0, -0.32, 0, 5).mesh(); g.add(cab); const v = new T.Vector3(); ride = { m: cab, c }; tk.push(() => { if (cab.busy) return; const u = 0.5 + 0.5 * Math.sin(performance.now() / 5200); c.getPoint(u, v); cab.position.copy(v); }); }
    if (id === 'vulcao') for (const q of [A, B]) { k.add(new T.TorusGeometry(0.98, 0.2, 7, 18), '#6d525a', q[0], q[2] - 0.05, q[1], 1.57); } if (id === 'castelo') for (const q of [A, B]) { const d = hyp(q[0], q[1]), x = q[0] + q[0] / d * 1.35, z = q[1] + q[1] / d * 1.35, y = Y(x, z) - 0.1, a = Math.atan2(-q[0], -q[1]); k.box(1.4, 1.9, 0.4, '#5b3a5e', x, y, z, a); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) k.box(0.2, 0.42, 0.1, ['#e5383b', '#ffc928', '#1f7ae0', '#17a05d', '#e0489b'][(i * 2 + j) % 5], x + Math.cos(a) * (j - 2) * 0.24 + Math.sin(a) * 0.2, y + 0.16 + i * 0.58, z - Math.sin(a) * (j - 2) * 0.24 + Math.cos(a) * 0.2, a); }
    if (id === 'espaco' || id === 'doces') for (const q of [A, B]) { const m = new T.Mesh(new T.TorusGeometry(0.95, 0.13, 8, 26), id === 'espaco' ? new T.MeshBasicMaterial({ color: '#7af0ff' }) : flat('#ff6fa8')); m.position.set(q[0], q[2] + 1, q[1]); m.rotation.y = q[0] > 0 ? -0.5 : 0.5; g.add(m); if (id === 'espaco') { const d = new T.Mesh(new T.CircleGeometry(0.86, 24), new T.MeshBasicMaterial({ color: '#5a4bff', transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false })); m.add(d); } tk.push(dt => { m.rotation.z += dt * 0.8; }); }
    // casas: base em uma malha, topo num atlas
    const N = M.X.length, R = 0.84, bases = new T.InstancedMesh(new Kit().cyl(R + 0.06, R + 0.13, 0.2, '#ffffff', 0, -0.14, 0, 28).geo(), MAT(), N), o = new T.Object3D(); for (let i = 0; i < N; i++) { const q = M.X[i]; o.position.set(q[0], q[2], q[1]); o.updateMatrix(); bases.setMatrixAt(i, o.matrix); } bases.castShadow = bases.receiveShadow = true; g.add(bases);
    const cv = document.createElement('canvas'), AS = 1024, C4 = 256; cv.width = cv.height = AS; const c = cv.getContext('2d'); TK.forEach((t, i) => { const x = (i % 4) * C4 + C4 / 2, y = Math.floor(i / 4) * C4 + C4 / 2, [col, icn] = TL[t]; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 126, 0, 7); c.fill(); if (t === 'g') { c.save(); c.beginPath(); c.arc(x, y, 114, 0, 7); c.clip(); for (let a = -4; a < 4; a++) for (let b = -4; b < 4; b++) { c.fillStyle = (a + b) % 2 ? '#2b1a2e' : '#ffffff'; c.fillRect(x + a * 32, y + b * 32, 32, 32); } c.restore(); c.fillStyle = '#17a05d'; c.beginPath(); c.arc(x, y, 74, 0, 7); c.fill(); } else { c.fillStyle = col; c.beginPath(); c.arc(x, y, 112, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(x, y - 26, 84, 0, 7); c.fill(); } const s = t === 'g' ? 104 : 142; c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 256, s / 256); c.fillStyle = t === 'fonte' ? '#7a4a00' : '#ffffff'; c.fill(new Path2D(IC[t === 'e' ? LKI[id] : icn] || '')); c.restore(); });
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; const pos = [], uv = [], nr = [], ix = []; for (let i = 0; i < N; i++) { const q = M.X[i], b = i * 4; for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(q[0] + a * R, q[2] + 0.075, q[1] + e * R); nr.push(0, 1, 0); uv.push(0, 0); } ix.push(b, b + 2, b + 1, b, b + 3, b + 2); } const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new T.Float32BufferAttribute(nr, 3)); tg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); tg.setIndex(ix); const top = new T.Mesh(tg, new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5 })); top.receiveShadow = true; top.userData.tex = 1; g.add(top);
    const face = (i, t) => { const n = TK.indexOf(t), x = (n % 4) / 4, y = Math.floor(n / 4) / 4, U = tg.attributes.uv; [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([a, b], j) => U.setXY(i * 4 + j, x + a / 4, 1 - (y + b / 4))); U.needsUpdate = true; bases.setColorAt(i, new T.Color(t === 'g' ? '#17a05d' : mix(TL[t][0], '#1a1026', 0.25))); bases.instanceColor.needsUpdate = true; }; M.T.forEach((t, i) => face(i, t)); bases.material = new T.MeshLambertMaterial({ vertexColors: true });
    const sol = k.mesh(); sol.castShadow = st.q > 0; g.add(sol); if (w.p.length) g.add(w.mesh(new T.MeshBasicMaterial({ color: '#ffd25a' }), 0, 0));
    return { M, face, ride, hf: Y, W: 27, D: 19.5 };
  }
  // construções das obras, no canto da casa
  function work(kind, col) { const k = new Kit(); if (kind === 'fonte') { k.cyl(0.62, 0.7, 0.26, '#cfd8e6', 0, 0, 0, 18).cyl(0.52, 0.52, 0.06, '#ffd23f', 0, 0.23, 0, 18).cyl(0.12, 0.16, 0.7, '#cfd8e6', 0, 0.2, 0, 10).cyl(0.34, 0.12, 0.14, '#e8eef8', 0, 0.85, 0, 14).sph(0.16, col, 0, 1.08, 0); for (let i = 0; i < 6; i++) k.cyl(0.09, 0.09, 0.03, '#ffc928', Math.cos(i) * 0.36, 0.28 + (i % 2) * 0.03, Math.sin(i) * 0.36, 10); } if (kind === 'canhao') { k.cyl(0.55, 0.62, 0.22, '#6d6884', 0, 0, 0, 14).cyl(0.42, 0.42, 0.12, col, 0, 0.2, 0, 14).cyl(0.24, 0.3, 1.05, '#2f2a3a', 0, 0.35, 0.1, 14, 0.85).sph(0.32, '#2f2a3a', 0, 0.52, -0.22).cyl(0.29, 0.29, 0.12, '#ffc928', 0, 0.82, 0.48, 14, 0.85); for (const s of [-1, 1]) k.cyl(0.26, 0.26, 0.12, '#8a5a3c', s * 0.4, 0.26, 0, 12, 0, 0, 1.57); } if (kind === 'barraca') { for (const [x, z] of [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.35], [0.55, 0.35]]) k.cyl(0.045, 0.045, 1.3, '#ffffff', x, 0, z, 6); k.box(1.2, 0.5, 0.5, '#c98a4a', 0, 0, 0.1); for (let i = 0; i < 6; i++) k.box(0.22, 0.09, 1.05, i % 2 ? '#ffffff' : col, -0.55 + i * 0.22, 1.28, 0, 0, 0.22); for (let i = 0; i < 4; i++) k.sph(0.11, ['#e5383b', '#ffc928', '#17a05d', '#ff8a3c'][i], -0.38 + i * 0.25, 0.58, 0.12, 1, 1, 1, 8); } if (kind === 'posto') { k.box(1.15, 0.75, 0.75, '#ffffff', 0, 0, 0).box(1.3, 0.12, 0.92, col, 0, 0.75, 0).box(0.12, 0.44, 0.06, '#e5383b', 0, 0.98, 0.1).box(0.44, 0.12, 0.06, '#e5383b', 0, 1.14, 0.1).box(0.3, 0.5, 0.04, '#12a3a8', 0, 0, 0.38); } return k.geo(); }
  function bridge(a, b, col) { const k = new Kit(), L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.round(L / 0.36), d = Math.atan2(b[0] - a[0], b[1] - a[1]), at = u => [a[0] + (b[0] - a[0]) * u, a[2] + (b[2] - a[2]) * u + Math.sin(u * Math.PI) * L * 0.13, a[1] + (b[1] - a[1]) * u]; for (let i = 0; i <= n; i++) { const u = 0.1 + 0.8 * i / n, [x, y, z] = at(u); k.box(0.85, 0.08, 0.3, i % 2 ? '#c98a4a' : '#b5763a', x, y, z, d); if (i % 3 === 0) for (const s of [-1, 1]) k.cyl(0.045, 0.045, 0.5, col, x + Math.cos(d) * s * 0.44, y, z - Math.sin(d) * s * 0.44, 6); } for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const p = at(0.1 + 0.8 * i / 8), q = at(0.1 + 0.8 * (i + 1) / 8), f = v => [v[0] + Math.cos(d) * s * 0.44, v[1] + 0.48, v[2] - Math.sin(d) * s * 0.44]; k.beam(f(p), f(q), 0.035, '#ffffff'); } return k.geo(); }
  // fundo leve das arenas: chão distante e silhuetas do mapa
  function back(id, g, st, low = -7, lane = 0) { // lane: pista comprida, sem nada no meio do caminho
    const s = SK[id], r = rng(31), k = new Kit(), tk = st.ticks, C = { blocos: ['#42bae1', '#29a6d9', '#f6c740'], serra: ['#74b85f', '#4f9a54', '#3f8a58'], orla: ['#1590c4', '#4a9c58', '#7f8b84'], vulcao: ['#c2492c', '#4b3140', '#5e3a45'], castelo: ['#2f2a56', '#2b2352', '#3a2f6b'], espaco: ['', '#565384', '#6b6890'], doces: ['#ffa6cf', '#ff6fa8', '#7ad3f0'] }[id]; if (id !== 'espaco') { const q = new T.RingGeometry(0, 120, 40, 14).rotateX(-Math.PI / 2), P = q.attributes.position, V = new Float32Array(P.count * 3), a = new T.Color(mix(C[0], '#ffffff', 0.3)), b = new T.Color(mix(C[0], '#1a1026', 0.22)), c = new T.Color(); for (let i = 0; i < P.count; i++) { c.copy(a).lerp(b, smooth(4, 60, hyp(P.getX(i), P.getZ(i)))); V.set([c.r, c.g, c.b], i * 3); } q.setAttribute('color', new T.BufferAttribute(V, 3)); const m = new T.Mesh(q, MAT()); m.position.y = low; g.add(m);
      const L = [], n = st.q ? 90 : 45; for (let i = 0; i < n; i++) { const a = r() * TAU, d = 7 + Math.pow(r(), 0.7) * 20; if (lane && Math.abs(Math.cos(a) * d) < 7) continue; L.push({ x: Math.cos(a) * d, y: low - 0.05, z: Math.sin(a) * d * (lane ? 2 : 1.1) - (lane ? 14 : 2), s: 7 + r() * 6, r: r() * 6 }); } if (id === 'blocos') { L.slice(0, 18).forEach((p, i) => pilha(k, p.x, low, p.z, 0.92, i)); } else if (id === 'serra') g.add(scatter(pineGeo(), L, null, 0)); else if (id === 'orla') { L.length = 26; g.add(scatter(new Kit().cyl(0.3, 0.36, 0.05, '#f7dfa3', 0, 0, 0, 12).add(palmGeo(), '#4aa65c', 0, 0.05, 0, 0, 0, 0, 1.2).geo(), L, null, 0)); } else if (id === 'vulcao') g.add(scatter(new Kit().ico(0.1, '#5b434a', 0, 0.04, 0, 1, 0.7, 1).geo(), L, null, 0)); else if (id === 'castelo') { const z = new Kit(); L.slice(0, 26).forEach((p, i) => i % 2 ? deadTree(z, p.x, p.y, p.z, 1.5) : tomb(z, p.x, p.y, p.z, 1.8, r() - 0.5)); g.add(z.mesh(null, 0, 0)); } else { const z = new Kit(), cs = ['#ff6fa8', '#7ad3f0', '#ffd23f', '#9be08a']; L.slice(0, 30).forEach((p, i) => i % 3 ? z.sph(0.7, cs[i % 4], p.x, p.y + 0.3, p.z, 1, 0.7, 1, 9) : lolly(z, p.x, p.y, p.z, 1.6, cs[i % 4], '#ffffff')); g.add(z.mesh(null, 0, 0)); } }
    for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + r() * 0.2, d = 26 + r() * 26, h = 8 + r() * 12, x = Math.cos(a) * d, z = Math.sin(a) * d, c = C[1 + i % 2]; if (lane && Math.abs(x) < 15) continue; if (id === 'blocos') pilha(k, x, low, z, h * 0.31, i); else if (id === 'doces') { if (i % 2) lolly(k, x, low, z, 6 + r() * 3, c, '#ffffff'); else cup(k, x, low, z, 5, c); } else if (id === 'espaco') k.ico(1 + r() * 2.6, c, x, -8 + r() * 16, z, 1, 0.8, 1, r() * 6); else if (id === 'orla') k.add(new T.SphereGeometry(1, 10, 7), (p, q, t, n) => n > 0.5 ? C[1] : C[2], x, low - 0.5, z, 0, r() * 6, 0, h * 0.6, h, h * 0.55, 1); else k.add(new T.ConeGeometry(h * 0.62, h, 6, 2), c, x, low + h / 2 - 0.2, z, 0, r() * 6, 0, 1, 1, 1, 1); } g.add(k.mesh(null, 0, 0));
    if (id === 'espaco') { const n = 300, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * TAU, e = r() * 2 - 1, d = 70; p.set([Math.cos(a) * d, e * 50, Math.sin(a) * d], i * 3); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(p, 3)); g.add(new T.Points(q, new T.PointsMaterial({ color: '#ffffff', size: 0.4, fog: false }))); } else { const L = []; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + 0.9 * (i + r()) / 9), d = 26 + r() * 22; if (lane && Math.abs(Math.cos(a) * d) < 12) continue; L.push({ x: Math.cos(a) * d, y: low + 5 + r() * 9, z: Math.sin(a) * d, s: 2 + r() * 2.4, r: r() * 6 }); } const m = scatter(cloudGeo(), L, new T.MeshLambertMaterial({ vertexColors: true, color: id === 'castelo' ? '#5d4fa0' : id === 'vulcao' ? '#a0626a' : '#ffffff', emissive: '#667788', emissiveIntensity: 0.3 }), 0); m.receiveShadow = false; g.add(m); } void s; void tk;
  }
  root.RMPScene = { SK, TL, TK, board, work, bridge, back, mix, flat, crystal, lolly, cane, cup };
})(self);
