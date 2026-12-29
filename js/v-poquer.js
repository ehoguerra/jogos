/* Rolê — vista do Pôquer: mesa oval de feltro, fichas em 3D que andam de verdade, cartas que voam e viram.
   A mesma mesa serve em pé, deitado e no computador: a câmera (RMEnquadra, do v-bozo.js) aproxima do que importa conforme o painel cresce. */
(function (root) {
  'use strict';
  const T = root.THREE, Sc = root.RMScenery, REG = root.RMCore.REG, { ease, out3 } = root.RMStage, { VW, HOWTO, U } = root.RMViews, { rr, txt, ico, disc, V3, mix } = U, { deita } = root.RMViews2, K = root.RMCartas;
  const num = v => Math.round(v).toLocaleString('pt-BR'), VINHO = '#7a2636', OURO = '#ffc928';
  // fichas: valor, cor do corpo e cor das marcas
  const FI = [[20000, '#ffc928', '#2b1a2e'], [5000, '#8a4fd0', '#ffffff'], [1000, '#2f2836', '#ffc928'], [500, '#17a05d', '#ffffff'], [100, '#1f7ae0', '#ffffff'], [50, '#e5383b', '#ffffff'], [10, '#f7f1e3', '#7a2636']];
  // troca uma quantia por fichas; q = quantas no mínimo, para a pilha parecer pilha
  const troco = (v, q) => { const L = []; FI.forEach(([d], i) => { while (v >= d) { L.push(i); v -= d; } }); while (L.length < q) { let j = -1; L.forEach((i, k) => { if (i < FI.length - 1) j = k; }); if (j < 0) break; const i = L[j]; L.splice(j, 1, ...Array(FI[i][0] / FI[i + 1][0]).fill(i + 1)); } return L; };
  // onde cada rival senta (x, z), no sentido do jogo, a partir da esquerda de quem está embaixo
  const LUG = [[], [[0, -3.9]], [[-2.4, -3.6], [2.4, -3.6]], [[-3.65, -2.1], [0, -3.95], [3.65, -2.1]], [[-3.75, -1.4], [-1.75, -3.8], [1.75, -3.8], [3.75, -1.4]], [[-4.2, -0.95], [-2.95, -3.45], [0, -3.95], [2.95, -3.45], [4.2, -0.95]], [[-4.25, 1], [-4.15, -1.7], [-1.75, -3.85], [1.75, -3.85], [4.15, -1.7], [4.25, 1]], [[-4.25, 1.05], [-4.25, -1.4], [-2.95, -3.5], [0, -3.95], [2.95, -3.5], [4.25, -1.4], [4.25, 1.05]]];
  const RZ = 0.72, RS = 1.36, RX = i => (i - 2) * 1.33; // fila das cinco cartas da mesa
  const curva = (hx, hz, e = 2.7, n = 72) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.28319, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * hx, Math.sign(s) * Math.pow(Math.abs(s), 2 / e) * hz]; });

  const css = document.createElement('style'); css.textContent = `
.pq{display:grid;gap:11px}.pqm{display:flex;align-items:center;gap:13px}.pqm .cts{flex:none;flex-wrap:nowrap;gap:5px}.pqn{flex:1;min-width:0;display:grid;gap:3px}.pqn small{font-weight:800;font-size:14px;color:var(--mut);line-height:1.2}.pqn b{font:21px/1.12 var(--d);font-weight:400;overflow-wrap:anywhere}.pqn span{display:flex;align-items:center;gap:5px;font-weight:800;font-size:15px}.pqn span svg{width:19px;height:19px;color:${VINHO}}
.pqm.q4{gap:10px}.pqm.q4 .ct.bj{width:50px;height:70px}.pqm.q4 .bj b{font-size:22px}.pqm.q4 .bj svg{width:22px;height:22px}.pqm.q4 .cts{gap:3px}.pqm.q4 .pqn b{font-size:17px}
.pqb{gap:8px}.pqb .btn{padding:6px 8px;min-height:56px;min-width:0}.pqb .btn span{display:grid;justify-items:center;gap:1px}.pqb small{font:800 15px/1.1 "Nunito Sans",sans-serif}
.pqs{display:grid;grid-template-columns:46px 1fr 46px;gap:9px;align-items:center}.pqs button{height:46px;border-radius:14px;background:var(--soft);display:grid;place-items:center;box-shadow:inset 0 -4px 0 #2b1a2e1c}.pqs button svg{width:22px;height:22px}.pqs input{height:46px;touch-action:none;accent-color:${VINHO}}
.pqt{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-top:8px}.pqt button{min-height:48px;border-radius:14px;background:var(--soft);font:15px/1.1 var(--d);padding:4px 2px;box-shadow:inset 0 -4px 0 #2b1a2e1c}.pqt button small{display:block;font:800 13px/1.2 "Nunito Sans",sans-serif;color:var(--mut)}.pqt button[aria-pressed=true]{background:var(--ink);color:#fff}.pqt button[aria-pressed=true] small{color:#ffe08a}
.pqi:empty{display:none}.pqi .pqm{gap:11px}.pqi .pqn b{font-size:18px}.pqi .pqn small{font-size:13.5px}.pqi .cts{gap:4px}.pqi .cts.bar.mini .ct.bj{width:42px;height:57px}.pqi .cts.bar.mini .bj b{font-size:19px}.pqi .cts.bar.mini .bj svg{width:18px;height:18px}.pqi .des .cts{opacity:.4}
.pqr{display:grid;gap:7px;justify-items:center;text-align:center}.pqr b{font:20px/1.15 var(--d);font-weight:400}.pqr small{font-weight:700;font-size:14.5px;color:var(--mut);line-height:1.3}.pqr .cts{gap:5px}.pqi .pqr .ct.bj.da{box-shadow:0 0 0 3px var(--sun),0 3px 0 #2b1a2e30}
.pqk{font-size:15px;color:var(--mut);line-height:1.35}
@media(max-width:350px){.pq.up .st{display:none}.pq.up .pqm .cts .ct.bj{width:38px;height:52px}.pq.up .bj b{font-size:18px}.pq.up .bj svg{width:17px;height:17px}.pq{gap:8px}.pqm{gap:10px}.pqn b{font-size:18px}.pqm.q4 .ct.bj{width:44px;height:62px}.pqm.q4 .bj b{font-size:19px}.pqm.q4{gap:7px}.pqm.q4 .pqn b{font-size:15px}.pqb .btn{font-size:17px;min-height:50px;gap:6px}.pqt{gap:5px}.pqt button{font-size:14px;min-height:44px}.pqt button small{font-size:12.5px}#pan:has(.pq){gap:8px;padding-top:11px;padding-bottom:12px}.pq .st p{font-size:14px}.pqi .cts.bar.mini .ct.bj{width:38px;height:52px}}
@media(max-height:520px){.pq{gap:9px}.pqm{gap:10px}.pqn b{font-size:18px}.pqm.q4{flex-wrap:wrap}.pqm.q4 .pqn{flex:1 1 100%}.pqm.q4 .ct.bj{width:48px;height:62px}.pqb .btn{min-height:50px;font-size:17px}.pqt button{min-height:44px}.pqt{gap:5px}}`; document.head.appendChild(css);

  VW.poquer = A => {
    const E = REG.poquer, st = A.st; let V, tb, n, me, hx, fx, tk = [], lug, corpo, marca, anel, dealer, fundo, molde, faces = {}, mao = [], mesa = [], mt = [], ap = [], pote, vo = [], rot = [], rotP, pct = [], our = [], res = null, mi = null;
    const O3 = new T.Object3D(), CR = new T.Color();

    // ---------- Fichas ----------
    const monte = (x, z, t) => ({ x, z, y: 0, v: 0, t, k: -1, L: null });
    const lista = m => { if (m.k !== m.v) { m.k = m.v; m.L = troco(m.v, m.t === 's' ? 10 : m.t === 'p' ? 7 : 1); } return m.L; };
    // põe todas as fichas no lugar: coluna única para aposta, uma coluna por cor nas pilhas de cada pessoa e no pote
    const pinta = () => {
      let k = 0; const poe = (i, x, y, z, r) => { if (k >= 600) return; O3.position.set(x, y, z); O3.rotation.set(0, r, 0); O3.updateMatrix(); corpo.setMatrixAt(k, O3.matrix); marca.setMatrixAt(k, O3.matrix); corpo.setColorAt(k, CR.set(FI[i][1])); marca.setColorAt(k, CR.set(FI[i][2])); k++; };
      const pilha = m => { if (!m || m.v <= 0) return; const L = lista(m); if (m.t === 'b') return L.slice(0, 14).forEach((i, j) => poe(i, m.x + Math.sin(j * 7) * 0.012, m.y + 0.075 + j * 0.082, m.z + Math.cos(j * 5) * 0.012, j * 1.3)); const G = []; L.forEach(i => { const g = G[G.length - 1]; if (g && g[0] === i && g.length < 9) g.push(i); else G.push([i]); }); const N = Math.min(G.length, m.t === 'p' ? 7 : 6), C = m.t === 'p' ? 7 : 3; for (let g = 0; g < N; g++) { const q = Math.min(C, N - Math.floor(g / C) * C), x = m.x + (g % C - (q - 1) / 2) * 0.45, z = m.z + (Math.floor(g / C) - (N > C ? 0.5 : 0)) * 0.45; G[g].forEach((i, j) => poe(i, x + Math.sin(j * 7 + g) * 0.01, m.y + 0.075 + j * 0.082, z, j * 1.3 + g)); } };
      mt.forEach(pilha); ap.forEach(pilha); pilha(pote); vo.forEach(pilha); corpo.count = marca.count = k; [corpo, marca].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
    };
    // fichas em voo: L = [[de, para, quanto]]
    const voa = (L, ms, alto = 0.7) => { const F = L.filter(x => x[2] > 0).map(([a, b, v]) => { const m = monte(a.x, a.z, 'b'); m.v = v; m.a = { x: a.x, z: a.z }; m.b = b; return m; }); if (!F.length) return Promise.resolve(); vo.push(...F); return st.anim(ms, u => { const q = ease(u); F.forEach(m => { m.x = m.a.x + (m.b.x - m.a.x) * q; m.z = m.a.z + (m.b.z - m.a.z) * q; m.y = Math.sin(u * Math.PI) * alto; }); if (u >= 1) vo = vo.filter(m => !F.includes(m)); pinta(); }); };

    // ---------- Placas de valor ----------
    const placa = (w, h = 0.46) => { const b = st.board(w, h, 130, () => { }, 0.055); b.W = w; b.H = h; b.k = ''; b.visible = false; tb.add(b); return b; };
    const diz = (b, t, cor = '#2b1a2e', tx = '#ffffff', ic0) => { b.visible = !!t; const k = t + cor + tx; if (!t || b.k === k) return; b.k = k; b.redraw(c => { const w = b.W * 100, h = b.H * 100; c.clearRect(0, 0, w, h); c.font = `${h * 0.72}px "Lilita One", sans-serif`; const L = Math.min(w, c.measureText(t).width + (ic0 ? h * 0.9 : 0) + h * 0.6); rr(c, (w - L) / 2, 0, L, h, h / 2, cor); if (ic0) ico(c, ic0, (w - L) / 2 + h * 0.62, h / 2, h * 0.66, OURO); txt(c, t, w / 2 + (ic0 ? h * 0.36 : 0), h * 0.54, h * 0.72, tx); }); };
    const placas = () => { V.pl.forEach((q, p) => diz(rot[p], ap[p].v ? num(ap[p].v) : '', q.st === 't' ? '#b3202c' : '#2b1a2e')); diz(rotP, pote.v ? num(pote.v) : '', '#2b1a2e', OURO, 'poker-chip'); };

    // ---------- Cartas ----------
    const face = c => { let g = faces[c]; if (!g) { g = faces[c] = K.carta(st, c, 0.05, 1); g.c = c; } g.material.color.set('#ffffff'); g.visible = true; return g; };
    const fechada = () => { const g = molde.clone(); g.c = -1; return g; };
    const NC = () => V.cfg.mode === 'omaha' ? 4 : 2, sou = p => p === me && A.mine().length === 1;
    // lugar da carta i de p, aberta ou fechada
    const onde = (p, i, ab) => { const L = lug[p], k = NC(), g = p === me ? (ab ? (k > 2 ? 0.98 : 1.12) : 0.8) : ab ? (k > 2 ? 0.8 : 0.98) : 0.62, s = ab ? (k > 2 ? 0.64 : 0.96) * g : (k > 2 && p !== me ? 0.25 : 0.34) * g / 0.62, w = i - (k - 1) / 2; return { x: L.cx + (ab ? L.ox : 0) + w * s, y: 0.06 + i * 0.012, z: L.cz + (ab ? L.oz : 0), s: g, r: ab ? 0 : -w * 0.13 }; };
    const assenta = (g, q) => { g.position.set(q.x, q.y, q.z); g.rotation.set(0, q.r || 0, 0); g.scale.set(q.s, 1, q.s); if (g.parent !== tb) tb.add(g); return g; };
    const tira = L => { L.forEach(g => { if (g.parent) g.parent.remove(g); }); }, limpaMao = p => { tira(mao[p] || []); mao[p] = []; };
    const poeMao = (p, C) => { limpaMao(p); const k = NC(); for (let i = 0; i < k; i++) mao[p].push(assenta(C ? face(C[i]) : fechada(), onde(p, i, !!C))); };
    // vira cartas que já estão na mesa: G = [[malha antiga, carta nova, lugar final]]
    const vira = (G, ms) => { G.forEach(q => { q[3] = { x: q[0].position.x, y: q[0].position.y, z: q[0].position.z, s: q[0].scale.x, r: q[0].rotation.y }; q[4] = assenta(face(q[1]), { ...q[3], s: 0.001 }); q[4].visible = false; }); return st.anim(ms, u => { const q = ease(u); G.forEach(([v, , b, a, f]) => { const g = u < 0.5 ? v : f, s = a.s + (b.s - a.s) * q; v.visible = u < 0.5; f.visible = u >= 0.5; g.position.set(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q + Math.sin(u * Math.PI) * 0.75, a.z + (b.z - a.z) * q); g.rotation.y = a.r * (1 - q); g.scale.set(Math.max(0.02, Math.abs(1 - u * 2)) * s, 1, s); if (u >= 1) assenta(f, b); }); if (u >= 1) tira(G.map(x => x[0])); }); };
    const viraMao = (p, C, ms) => { if (!mao[p] || !mao[p].length) poeMao(p); const o = mao[p]; if (o.every((g, i) => g.c === C[i])) return Promise.resolve(); const r = vira(o.map((g, i) => [g, C[i], onde(p, i, 1)]), ms); mao[p] = C.map(c => faces[c]); return r; };
    const mostraMesa = () => { tira(mesa); mesa = V.cc.map((c, i) => assenta(face(c), { x: RX(i), y: 0.06, z: RZ, s: RS })); };
    // destaque: as cinco cartas sobem com moldura dourada e o resto escurece
    const apaga = () => { our.forEach(o => { o.visible = false; }); Object.values(faces).forEach(g => g.material.color.set('#ffffff')); }, todas = () => mesa.concat(...mao).filter(g => g.c >= 0);
    const destaca = L => { apaga(); let k = 0; todas().forEach(g => { if (!L.includes(g.c)) return g.material.color.set('#8f8490'); const o = our[k++]; if (!o) return; o.visible = true; o.position.set(g.position.x, 0.056, g.position.z); o.scale.copy(g.scale); g.position.y = 0.075; }); };

    // ---------- Gente ----------
    const topo = (p, y = 2.1) => tk[p].position.clone().setY(y), pula = p => { const g = tk[p]; if (g) st.anim(760, u => { g.m.position.y = g.y0 + Math.abs(Math.sin(u * 9.4)) * 0.75 * (1 - u * 0.4); }).then(() => { g.m.position.y = g.y0; }); };
    const vez = p => { anel.visible = p >= 0; if (p >= 0) anel.position.set(tk[p].position.x, 0.085, tk[p].position.z); }, poeD = () => { const L = lug[Math.max(0, V.bt)]; dealer.position.set(L.dx, 0.09, L.dz); dealer.visible = V.bt >= 0; };

    // ---------- Textos do painel ----------
    const meuUm = () => { const L = A.mine().filter(p => V && !V.pl[p].out); return L.length === 1 ? L[0] : -1; };
    // as minhas cartas desta mão. A sala pode já ter dado a próxima: guarda a cópia certa
    const minhas = p => { const F = A.now(); if (F && F.mao === V.mao) { const c = A.hand(p); if (c && c.length) mi = { m: V.mao, p, c }; } return mi && mi.m === V.mao && mi.p === p ? mi.c : null; };
    const cartas = (C, o = {}) => `<div class="cts bar ${o.mini ? 'mini' : ''}">${C.map(c => K.bt(A.ic, c, { at: 'disabled', cls: o.da && o.da.includes(c) ? 'da' : '' })).join('')}</div>`;
    const lado = (p, C, mini, extra) => `<div class="pqm ${C.length > 2 ? 'q4' : ''} ${V.pl[p].st === 'd' ? 'des' : ''}">${cartas(C, { mini })}<div class="pqn"><small>${V.pl[p].st === 'd' ? 'Você desistiu desta mão' : V.cc.length ? 'Sua mão agora' : 'Suas cartas'}</small><b>${E.nome(E.vale(C, V.cc))}</b>${extra || ''}</div></div>`;
    const junta = L => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' e ' + L[L.length - 1], quem = L => junta(L.map(p => A.esc(A.nm(p))));
    // cartas da mão vencedora: repetidas primeiro, depois da maior para a menor
    const arruma = L => L.slice().sort((x, y) => L.filter(c => c >> 2 === y >> 2).length - L.filter(c => c >> 2 === x >> 2).length || E.ordem(y) - E.ordem(x));
    const resumo = () => {
      if (!V || !V.pl) return ''; if (res && res.m === V.mao) return res.h; const p = meuUm();
      if (p < 0) { const o = A.mine(); return o.length === 1 && V.pl[o[0]].out ? `<p class="pqk">Você terminou em ${V.pl[o[0]].col}º. Agora é só assistir.</p>` : ''; } const C = minhas(p); return C ? lado(p, C, 1) : '';
    };
    const mini = () => { let q = A.$('.pqi'); if (!q) { const s = document.querySelector('#pan.mini .st'); if (!s) return; s.insertAdjacentHTML('afterend', '<div class="pqi"></div>'); q = A.$('.pqi'); } const h = resumo(); if (q._h !== h) { q._h = h; q.innerHTML = h; A.fit(); } };
    const chances = async () => { const L = V.pl.map((_, p) => p).filter(p => V.pl[p].mo && ['j', 't'].includes(V.pl[p].st)); if (L.length < 2) return; const P = E.placar(L.map(p => V.pl[p].mo), V.cc), m = Math.max(...P); L.forEach((p, i) => diz(pct[p], P[i] + '%', P[i] === m ? '#0f7a45' : '#4a4458')); };
    const semPct = () => pct.forEach(b => { b.visible = false; });

    return {
      build(S) {
        V = S; n = S.pl.length; me = A.me(); faces = {}; mao = S.pl.map(() => []); mesa = []; vo = []; res = null; const lg = st.w > 999 || (st.w > st.h && st.h > 520), R = LUG[n - 1]; fx = lg ? 1.24 : st.w > st.h ? 0.91 : 1; hx = (n < 6 ? 4.45 : 4.95) * fx; const hz = 4.7, cz = -0.2, col = VINHO;
        lug = S.pl.map((_, p) => { const k = (p - me + n) % n; if (!k && fx < 1 && n > 6) return { x: -2.65, z: 3.1, cx: -0.6, cz: 3.45, bx: 0, bz: 1.98, sx: 1.2, sz: 3.05, dx: -2, dz: 4.08 }; if (!k && fx < 1) return { x: -2.65, z: 2.65, cx: -0.7, cz: 3.4, bx: 0, bz: 1.98, sx: 1.4, sz: 2.8, dx: -1.45, dz: 2.2 }; if (!k) return { x: (n > 6 ? -2.65 : -2.55) * fx, z: n > 6 ? 3.2 : 3, cx: 0, cz: 3.55, bx: 0, bz: 1.98, sx: 2.35 * fx, sz: 3.6, dx: -1.45, dz: n > 6 ? 3.8 : 2.35 }; const [x0, z] = R[k - 1], x = x0 * fx, s = Math.sign(x0); if (Math.abs(x0) < 3.2) return { x, z, cx: x, cz: z + 1.08, bx: x0 * (n > 6 ? 0.5 : 0.6), bz: z + (n > 5 && x0 ? 1.62 : 1.8), sx: x + (s > 0 ? -1.02 : 1.02), sz: z + 0.2, dx: x + (s > 0 ? 0.85 : -0.85), dz: z + 0.35 }; if (z > 0) return { x, z, cx: x - s * 0.75, cz: z + 1.12, bx: s * 1.95, bz: z + 0.85, sx: x + s * 0.2, sz: z + 1.05, dx: x - s * 0.6, dz: z - 0.4 }; return { x, z, cx: x - s * 1.12, cz: z + 0.12, bx: x - s * 2.1 * Math.min(1, fx), bz: Math.max(-1.6, Math.min(z + 0.45, -0.95)), sx: x + s * 0.12, sz: z + 0.98, dx: x - s * 0.1, dz: z - 1.05 }; });
        // cartas abertas (ox, oz) e a chance ao lado delas (px, py): os lados chegam para dentro, para o boneco não tapar o valor; com a mesa cheia, os cantos do fundo também
        lug.forEach((L, p) => {
          const k = (p - me + n) % n, om = NC() > 2 ? 1 : 0; L.ox = L.oz = L.px = 0; L.py = k ? 0.86 : -1.04; if (!k) return; const [x0, z] = R[k - 1], s = Math.sign(x0);
          if (Math.abs(x0) < 3.2) { if (n > 6) L.ox = -s * (n > 7 ? 0.62 : 0.25) * fx; if (n > 7 && x0) L.oz = 0.12; if (n > 5) L.py = 0.6; }
          else if (z > 0) { L.px = s * 0.45; L.py = 0.45; }
          else { L.ox = -s * ((n < 5 ? (fx < 1 ? 0.42 : 0.6) : n < 7 ? 0.58 : 0.5) + om * 0.15); L.oz = n > 7 ? 0.34 : n > 6 ? 0.28 : n < 5 && om ? 0.17 : 0; L.px = n > 5 ? s * 0.4 : 0; L.py = 0.52; }
        });
        tb = st.setTable(S.cfg, A.light(), hx * 2 + 0.7, hz * 2 + 0.7, { bare: 1 });
        // borda acolchoada em volta e feltro no meio
        const forma = (a, b) => new T.Shape(curva(a, b).map(([x, y]) => new T.Vector2(x, y))), aro = forma(hx + 0.34, hz + 0.34); aro.holes.push(new T.Path(curva(hx, hz).map(([x, y]) => new T.Vector2(x, y)))); const ex = (f, h, b) => new T.ExtrudeGeometry(f, { depth: h, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 1 }).rotateX(-Math.PI / 2);
        tb.add(new Sc.Kit().add(ex(aro, 0.2, 0.1), '#4a1a26', 0, -0.235, cz).add(ex(forma(hx + 0.42, hz + 0.42), 0.34, 0.08), '#8a5a34', 0, -0.72, cz).add(ex(forma(hx + 0.1, hz + 0.1), 0.05, 0.01), '#2b1a2e', 0, -0.12, cz).mesh());
        const f = st.board(hx * 2, hz * 2, 64, c => {
          const w = hx * 200, d = hz * 200, traço = (m, cor, lg0) => { c.beginPath(); curva(hx - m, hz - m).forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](w / 2 + x * 100, d / 2 + z * 100)); c.closePath(); if (lg0) { c.strokeStyle = cor; c.lineWidth = lg0; c.stroke(); } else { c.fillStyle = cor; c.fill(); } };
          const g = c.createRadialGradient(w / 2, d * 0.5, 60, w / 2, d * 0.5, d * 0.62); g.addColorStop(0, mix(col, '#ffffff', 0.13)); g.addColorStop(1, mix(col, '#1a0a12', 0.22)); traço(0, g); c.save(); c.globalAlpha = 0.09; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) ico(c, ['spade', 'heart', 'club', 'diamond'][(i + j) % 4], w * (i + 0.5) / 12, d * (j + 0.5 + (i % 2) * 0.5) / 12, 34, '#ffffff'); c.restore(); traço(0.2, 'rgba(255,201,40,.75)', 5); traço(0.31, 'rgba(255,201,40,.35)', 2);
          for (let i = 0; i < 5; i++) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 4; c.beginPath(); c.roundRect(w / 2 + (RX(i) - K.CW * RS / 2) * 100, d / 2 + (RZ - cz - K.CH * RS / 2) * 100, K.CW * RS * 100, K.CH * RS * 100, 14); c.stroke(); }
        }, 0.035); f.position.z = cz; tb.add(f);
        const kc = new Sc.Kit().cyl(0.2, 0.2, 0.075, '#ffffff', 0, -0.0375, 0, 22).mesh().geometry, km = new Sc.Kit().cyl(0.125, 0.125, 0.08, '#ffffff', 0, -0.04, 0, 18); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28319; km.box(0.075, 0.082, 0.05, '#ffffff', Math.cos(a) * 0.183, -0.041, Math.sin(a) * 0.183, -a + Math.PI / 2); }
        corpo = new T.InstancedMesh(kc, Sc.MAT(), 600); marca = new T.InstancedMesh(km.mesh().geometry, Sc.MAT(), 600); corpo.castShadow = true; corpo.frustumCulled = marca.frustumCulled = false; corpo.count = marca.count = 0; tb.add(corpo, marca);
        const sc = n > 6 ? 1.5 : n > 4 ? 1.65 : 1.85; tk = S.pl.map((q, p) => { const g = st.token(A.look(p), A.cols()[p], sc, 1), L = lug[p]; g.position.set(L.x, 0.04, L.z); g.m.rotation.y = Math.atan2(-L.x, -L.z + 2.6); if (q.out) deita(g); tb.add(g); return g; });
        anel = new T.Mesh(new T.RingGeometry(0.6, 0.78, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: OURO })); anel.scale.setScalar(sc / 1.65); anel.visible = false; tb.add(anel); let tt = 0; st.ticks.push(dt => { tt += dt; const s = sc / 1.65 * (1 + Math.sin(tt * 5) * 0.07); anel.scale.set(s, 1, s); });
        dealer = new T.Group(); dealer.add(new Sc.Kit().cyl(0.27, 0.27, 0.09, '#fffdf6', 0, -0.05, 0, 26).cyl(0.29, 0.29, 0.04, '#2b1a2e', 0, -0.045, 0, 26).mesh()); const dl = st.board(0.5, 0.5, 200, c => { disc(c, 25, 25, 25, '#fffdf6'); txt(c, 'D', 25, 27, 36, '#2b1a2e'); }, 0.045); dealer.add(dl); tb.add(dealer);
        molde = K.carta(st, -1, 0.05, 1); const m0 = st.board(K.CW + 0.17, K.CH + 0.17, 70, c => { rr(c, 0, 0, (K.CW + 0.17) * 100, (K.CH + 0.17) * 100, 16, OURO); }, 0.056); our = Array.from({ length: 22 }, () => { const o = m0.clone(); o.visible = false; tb.add(o); return o; });
        mt = lug.map(L => monte(L.sx, L.sz, 's')); ap = lug.map(L => monte(L.bx, L.bz, 'b')); pote = monte(0, -1.08, 'p'); rot = lug.map(L => { const b = placa(2.3, 0.58); b.position.set(L.bx, 0.055, L.bz + 0.44); return b; }); rotP = placa(2.8, 0.64); rotP.position.set(0, 0.055, -0.53); pct = lug.map((L, p) => { const b = placa(1.4, 0.6); b.position.set(L.cx + L.ox + L.px, 0.12, L.cz + L.oz + L.py); return b; });
        const geral = { t: [0, 0.2, 0], az: 0, pit: 0.95, w: hx * 2 + 1.1, d: 9.6, h: 1.4 }; root.RMEnquadra.segue(st, geral, v => { if (v.lado) v.y1 = st.h - 8; const r = (v.y1 - v.y0) / (v.x1 - v.x0), x = hx + (v.lado ? 0.02 : r > 0.8 ? 0.28 : 0.05), B = r > 0.72 || v.lado || st.w > 999 ? { x0: -x, x1: x, z0: -4.3, z1: 4.6, hz: 1.7 } : r > 0.56 ? { x0: -x, x1: x, z0: -4.1, z1: n > 6 ? 2.95 : 2.6, hz: 1.6 } : { x0: -3.45, x1: 3.45, z0: r > 0.47 ? -2.6 : -1.75, z1: 1.6, hz: 0.45 }; return root.RMEnquadra.cabe(st, B, v, v.lado ? 1.02 : 1.08); }, () => [84, 8]);
      },
      sync(S) {
        V = S; semPct(); apaga(); vo = []; S.pl.forEach((q, p) => { const L = lug[p]; mt[p].x = L.sx; mt[p].z = L.sz; mt[p].v = q.f; ap[p].x = L.bx; ap[p].z = L.bz; ap[p].y = 0; ap[p].v = q.ap; const na = q.st === 'j' || q.st === 't', C = q.mo || (na && sou(p) ? minhas(p) : null); if (!na && !q.mo) limpaMao(p); else if (!mao[p].length || mao[p].some((g, i) => g.c !== (C ? C[i] : -1) || !g.visible)) poeMao(p, C); if (q.out && !tk[p].dead) deita(tk[p]); });
        if (mesa.length !== S.cc.length || mesa.some((g, i) => g.c !== S.cc[i])) mostraMesa(); mesa.forEach((g, i) => assenta(g, { x: RX(i), y: 0.06, z: RZ, s: RS })); pote.v = S.pt; pinta(); placas(); poeD(); vez(S.win ? -1 : S.turn); if (res && res.m === S.mao && S.win) destaca(res.L); mini(); st.shadow();
      },
      bob: p => tk[p] ? [tk[p]] : [], score: (S, p) => S.pl[p].out ? 'saiu' : num(S.pl[p].f), unit: (S, p) => S.pl[p].out ? '' : 'fichas', res: (S, p) => S.pl[p].out ? `${S.pl[p].col}º lugar` : num(S.pl[p].f) + (st.w < 500 ? '' : ' fichas'), hold: (S, p) => { const q = S.pl[p]; return q.out ? '' : q.st === 't' ? A.ic('fire') : q.st === 'd' ? A.ic('x') : S.bt === p ? '<small><b style="font-size:13px">D</b></small>' : ''; },
      roundName: S => `Mão ${S.mao}${E.maxMao(S) ? ' de ' + E.maxMao(S) : ''}`, info: S => [['stack', `Blinds ${num(S.sb)} e ${num(S.bb)}`]].concat(S.pots && S.pots.length > 1 && st.w > 350 ? [['coins', 'Potes: ' + S.pots.map(num).join(' + ')]] : []),
      det: (S, p) => { const q = S.pl[p]; return (q.mo ? `<div class="pqi">${lado(p, q.mo, 1).replace('Sua mão agora', 'Mostrou').replace('Suas cartas', 'Mostrou')}</div>` : '') + `<p class="note">${q.out ? '' : q.st === 'd' ? 'Desistiu desta mão. ' : q.tt ? `Colocou ${num(q.tt)} nesta mão. ` : ''}${A.seat(p).b ? 'Jeito de jogar: ' + E.JEITO[q.jt].n.toLowerCase() + '.' : ''}</p>`; },

      async play(e) {
        const [, k, p, a, b, c, d] = e, X = A.X;
        if (k === 'niv') { V.sb = p; V.bb = a; X.play('ev'); return A.ban('arrow-fat-up', 'Os blinds subiram', `Agora são ${num(p)} e ${num(a)}.`, 1250); }
        if (k === 'mao') {
          res = null; semPct(); apaga(); V.mao = p; V.bt = a; [V.sb, V.bb] = c; V.cc = []; V.fs = 0; V.pt = 0; V.pots = []; V.pl.forEach(q => { q.ap = q.tt = 0; q.mo = null; q.st = q.out ? 'x' : 'j'; }); V.pl.forEach((_, i) => { limpaMao(i); ap[i].v = 0; }); tira(mesa); mesa = []; pote.v = 0; vez(-1); placas(); pinta(); const eu = meuUm(); if (eu >= 0) minhas(eu); mini();
          A.status(`Mão ${p}: cartas para todos`, -1); const d0 = dealer.position.clone(), L = lug[a], N = NC(), dst = []; X.play('card'); V.pl.map((_, i) => (a + 1 + i) % n).filter(i => !V.pl[i].out).forEach((i, j, W) => { for (let q = 0; q < N; q++) { const g = fechada(); g.visible = false; mao[i].push(g); tb.add(g); dst.push([g, onde(i, q, 0), (j + q * W.length) / (W.length * N)]); } });
          let s = 0; await st.anim(720, u => { const q = ease(Math.min(1, u * 1.6)); dealer.position.set(d0.x + (L.dx - d0.x) * q, 0.09 + Math.sin(q * Math.PI) * 0.6, d0.z + (L.dz - d0.z) * q); dst.forEach(([g, o, t]) => { const w = Math.max(0, Math.min(1, (u - t * 0.62) / 0.38)); g.visible = w > 0; const z = out3(w); g.position.set(o.x * z, o.y + Math.sin(w * Math.PI) * 0.7, -1.1 + (o.z + 1.1) * z); g.rotation.y = o.r + (1 - z) * 4; g.scale.set(o.s, 1, o.s); }); if (Math.floor(u * 4) > s) { s = Math.floor(u * 4); X.play('step'); } });
          const C = eu === me && sou(eu) ? minhas(eu) : null; if (C) viraMao(eu, C, 300); X.play('coin'); await voa(b.map(([i, v]) => [mt[i], ap[i], v]), 260); b.forEach(([i, v, f]) => { V.pl[i].ap = V.pl[i].tt = v; V.pl[i].f = f; if (!f) V.pl[i].st = 't'; ap[i].v = v; mt[i].v = f; }); pinta(); placas(); st.shadow(); return A.wait(280);
        }
        if (k === 'jog') {
          const q = V.pl[p], v = b - q.ap, nm = A.nm(p); vez(p); q.ap = b; q.tt += v; if (a === 'sai') q.st = 'd'; else if (d) q.st = 't'; const T0 = { sai: ['Desisto', 'desistiu'], mesa: ['Mesa', 'pediu mesa'], paga: [d ? 'Pago tudo!' : `Pago ${num(v)}`, d ? `foi com tudo: ${num(v)}` : `pagou ${num(v)}`], apo: [d ? 'Tudo!' : `Aposto ${num(b)}`, d ? `apostou tudo: ${num(b)}` : `apostou ${num(b)}`], sobe: [d ? 'Tudo!' : `Subo para ${num(b)}`, d ? `foi com tudo: ${num(b)}` : `aumentou para ${num(b)}`] }[a];
          A.status(`${nm} ${T0[1]}`, p); st.float({ v: topo(p) }, T0[0], a === 'sai' ? 'dn' : v ? 'up' : ''); mini();
          if (a === 'sai') { X.play('no'); const L = mao[p].slice(), o = L.map(g => g.position.clone()), s = L.map(g => g.scale.x); mao[p] = []; await st.anim(360, u => L.forEach((g, i) => { const z = ease(u); g.position.set(o[i].x * (1 - z), o[i].y + Math.sin(u * Math.PI) * 0.4, o[i].z + (-1.1 - o[i].z) * z); g.rotation.y += 0.12; g.scale.setScalar(s[i] * (1 - u * 0.75)); })); tira(L); return A.wait(120); }
          if (!v) { X.play('step'); return A.wait(440); } if (d) { X.play('stop'); pula(p); } else X.play('coin'); mt[p].v = c; q.f = c; await voa([[mt[p], ap[p], v]], 330); ap[p].v = b; X.play('die'); pinta(); placas(); return A.wait(230);
        }
        if (k === 'volta') { const q = V.pl[p]; q.ap -= a; q.tt -= a; q.f = b; if (q.st === 't') q.st = 'j'; ap[p].v = q.ap; placas(); A.status(`${num(a)} sem disputa ${a > 1 ? 'voltam' : 'volta'} para ${A.nm(p)}`, p); X.play('coin'); await voa([[ap[p], mt[p], a]], 320, 0.4); mt[p].v = b; pinta(); return A.wait(140); }
        if (k === 'junta') { V.pt = p; V.pots = a; const L = V.pl.map((q, i) => [{ x: ap[i].x, z: ap[i].z }, pote, ap[i].v]); V.pl.forEach((q, i) => { q.ap = 0; ap[i].v = 0; }); placas(); vez(-1); X.play('pay'); await voa(L, 340, 0.35); pote.v = p; pinta(); placas(); return A.wait(100); }
        if (k === 'mesa') {
          const s = b, i0 = V.cc.length; V.fs = p; if (s) { A.status(['', 'Abrindo as três primeiras…', 'Falta pouco: a quarta carta…', 'A última carta decide…'][p], -1); X.play('tick'); await A.wait([0, 350, 650, 1000][p]); X.play('tick'); await A.wait(p > 2 ? 260 : 60); } else A.status(['', 'Flop: três cartas na mesa', 'Turn: a quarta carta', 'River: a última carta'][p], -1);
          const G = a.map((q, i) => { const g = fechada(); assenta(g, { x: 0, y: 0.06, z: -1.1, s: RS }); return { g, c: q, x: RX(i0 + i) }; }); X.play('card'); await st.anim(300, u => G.forEach((o, i) => { const w = out3(Math.max(0, Math.min(1, u * 1.5 - i * 0.22))); o.g.position.set(o.x * w, 0.06 + Math.sin(w * Math.PI) * 0.5, -1.1 + (RZ + 1.1) * w); }));
          await vira(G.map(o => [o.g, o.c, { x: o.x, y: 0.06, z: RZ, s: RS, r: 0 }]), s ? 420 : 280); X.play('die'); V.cc = V.cc.concat(a); mesa = mesa.concat(a.map(q => faces[q])); mini(); st.shadow(); if (s) { chances(); if (p > 2) X.play('up'); return A.wait(p > 2 ? 620 : 560); } return A.wait(120);
        }
        if (k === 'abre') { p.forEach(([i, C]) => { V.pl[i].mo = C; }); vez(-1); X.play('ev'); A.status('Ninguém mais aposta: cartas na mesa!', -1); await Promise.all(p.map(([i, C]) => viraMao(i, C, 480))); chances(); mini(); st.shadow(); return A.wait(1050); }
        if (k === 'most') { V.pl[p].mo = a; vez(p); X.play('card'); A.status(`${A.nm(p)}: ${E.nome(b)}`, p); await viraMao(p, a, 420); st.float({ v: topo(p) }, E.nome(b), 'up'); return A.wait(720); }
        if (k === 'guarda') { A.status(`${A.nm(p)} guardou as cartas`, p); limpaMao(p); V.pl[p].st = 'd'; return A.wait(420); }
        if (k === 'leva') { // p = qual pote, a = quanto, b = quem, c = partes, d = código da mão
          const F = e[7], N = e[8], fs = e[9], nq = e[10], um = b.length < 2, so = !F || nq < 2, nome = F ? E.nome(d) : '', pot = N > 1 ? (p ? `o pote paralelo${N > 2 ? ' ' + p : ''}` : 'o pote principal') : 'o pote', L = F ? [...new Set(F.flat())] : [], eu = um && sou(b[0]); vez(um ? b[0] : -1); semPct(); if (F && !(so && p)) destaca(L);
          res = { m: V.mao, L, h: `<div class="pqr"><b>${um ? `${eu ? 'Você' : quem(b)} levou ${N > 1 ? pot + ': ' : ''}${num(a)}` : `${quem(b)} dividiram ${num(a)}`}</b>${F && !(so && p) ? cartas(arruma(F[0]), { mini: 1, da: L }) + `<small>${um ? 'Com' : 'Empate com'} <strong>${nome.charAt(0).toLowerCase() + nome.slice(1)}</strong></small>` : `<small>${F ? 'Só ele disputava esta parte.'.replace('ele', eu ? 'você' : 'essa pessoa') : 'Todos os outros desistiram.'}</small>`}</div>` };
          A.status(um ? `${A.nm(b[0])} ganhou ${N > 1 ? pot : 'a mão'}` : `Empate: ${N > 1 ? pot + ' foi' : 'pote'} dividido`, b[0]); mini(); X.play(F && !so ? 'win' : 'up'); b.forEach(pula); if (F && !so) await A.wait(p ? 600 : 1000);
          V.pt -= a; pote.v = Math.max(0, V.pt); const de = { x: pote.x, z: pote.z }; X.play('coin'); placas(); await voa(b.map((i, j) => [de, mt[i], c[j]]), 480, 0.9); b.forEach((i, j) => { V.pl[i].f = fs[j]; mt[i].v = fs[j]; st.float({ v: topo(i) }, '+' + num(c[j]), 'up'); }); pinta(); st.shadow(); return A.wait(!F ? 850 : p ? 1100 : 2500);
        }
        if (k === 'cai') { X.play('bad'); p.forEach(([i, col]) => { V.pl[i].out = 1; V.pl[i].col = col; V.pl[i].st = 'x'; const g = tk[i]; if (!g.dead) { deita(g); const z = g.m.rotation.z; st.anim(520, u => { g.m.rotation.z = z * ease(u); }); } st.float({ v: topo(i, 1.4) }, `${col}º lugar`, 'dn'); }); A.status(`${junta(p.map(([i]) => A.nm(i)))} ${p.length > 1 ? 'ficaram' : 'ficou'} sem fichas`, p[0][0]); return A.wait(1300); }
        if (k === 'corre') { X.play('ev'); return A.ban('robot', 'Só sobraram bots', 'Eles terminaram a partida rapidinho.', 1600); }
      },

      async ask(S, h, p) {
        const many = A.mine().length > 1; if (many) { await A.handoff(p, 'As cartas são secretas.'); A.hide(); if (!A.still(S)) return; } const C = A.hand(p); if (!C || !C.length) return A.panel(A.head(p, 'Só um instante', '')); V = S; res = null; vez(p);
        const o = E.opc(S, p), q = S.pl[p], ab = !S.ap, base = S.ap, pq = v => Math.max(o.min, Math.min(o.max, Math.round(v / 10) * 10)), meio = pq(base + (o.pote + o.pagar) / 2), inte = pq(base + o.pote + o.pagar), so = o.min >= o.max, passo = Math.max(10, S.sb); let v = o.min, up = 0;
        const go = a => { if (!A.still(S)) return; A.X.play('tap'); A.$$('#pan .pq button').forEach(x => { x.disabled = true; }); A.done(); A.act(a); };
        const desc = o.pagar ? `Pote: ${num(o.pote)}. ${o.tudo ? 'Pagar leva todas as suas fichas.' : `Faltam ${num(o.pagar)} para seguir.`}` : `Pote: ${num(o.pote)}. Pedir mesa é de graça.`;
        const val = t => t >= 1000 ? o.max : Math.min(o.max, o.min + Math.round((o.max - o.min) * (t / 1000) * (t / 1000) / passo) * passo), inv = x => Math.round(Math.sqrt((x - o.min) / Math.max(1, o.max - o.min)) * 1000);
        const bot = () => up ? `<button class="btn" id="pqv" style="flex:.6">Voltar</button><button class="btn p" id="ok"></button>` : `${o.pagar ? '<button class="btn r" id="pqd">Desistir</button>' : ''}<button class="btn p" id="pqc">${o.pagar ? `<span>${o.tudo ? 'Pagar tudo' : 'Pagar'}<small>${num(o.pagar)}</small></span>` : 'Mesa'}</button>${o.sobe ? `<button class="btn g" id="pqu">${so ? '<span>Tudo<small>' + num(q.f) + '</small></span>' : ab ? 'Apostar' : 'Aumentar'}</button>` : ''}`;
        const barra = () => `<div class="pqa">${so ? `<p class="pqk">Suas ${num(q.f)} fichas entram no pote. Se perder, pode sair da partida.</p>` : `<div class="pqs"><button id="pqm" aria-label="Diminuir">${A.ic('minus')}</button><input type="range" id="pqr" min="0" max="1000" step="1" value="${inv(v)}" aria-label="Valor da aposta"><button id="pqp" aria-label="Subir">${A.ic('plus')}</button></div><div class="pqt">${[['Mínimo', o.min], ['Meio pote', meio], ['Pote', inte], ['Tudo', o.max]].map(([t, x]) => `<button data-v="${x}">${t}<small>${num(x)}</small></button>`).join('')}</div>`}</div>`;
        const tela = () => {
          A.panel(`<div class="pq ${up ? 'up' : ''}">${A.head(p, A.you(p), desc)}${lado(p, C, 0, `<span>${A.ic('poker-chip')}${num(q.f)}${q.ap ? ` e ${num(q.ap)} na mesa` : ''}</span>`)}${up ? barra() : ''}<div class="row pqb">${bot()}</div></div>`); const on = (id, f) => { const x = A.$(id); if (x) x.onclick = f; };
          const upd = r => { const k = A.$('#ok'); if (!k) return; k.innerHTML = v >= o.max ? `<span>Apostar tudo<small>${num(q.f)}</small></span>` : `<span>${ab ? 'Apostar' : 'Aumentar para'}<small>${num(v)}</small></span>`; k.className = 'btn ' + (v >= o.max ? 'r' : 'p'); if (r && A.$('#pqr')) A.$('#pqr').value = v >= o.max ? 1000 : inv(v); const T4 = [...A.$$('#pan .pqt button')], m = v >= o.max ? T4.length - 1 : T4.findIndex(x => +x.dataset.v === v); T4.forEach((x, i) => x.setAttribute('aria-pressed', i === m)); };
          on('#pqd', () => go({ t: 'sai' })); on('#pqc', () => go({ t: o.pagar ? 'paga' : 'mesa' })); on('#pqu', () => { A.X.play('tap'); up = 1; v = so ? o.max : o.min; tela(); }); on('#pqv', () => { A.X.play('tap'); up = 0; tela(); }); on('#ok', () => go({ t: 'sobe', v }));
          const muda = x => { const w = Math.max(o.min, Math.min(o.max, x)); A.X.play(w === v ? 'no' : 'tick'); v = w; upd(1); }; on('#pqm', () => muda(v >= o.max ? o.max - (o.max - o.min) % S.bb - ((o.max - o.min) % S.bb ? 0 : S.bb) : v - S.bb)); on('#pqp', () => muda(v + S.bb)); A.$$('#pan .pqt button').forEach(x => { x.onclick = () => { A.X.play('tap'); v = +x.dataset.v; upd(1); }; }); const r = A.$('#pqr'); if (r) r.oninput = () => { v = val(+r.value); upd(0); }; upd(1); A.fit();
        }; tela();
      },
      idle: () => 'está pensando', idlePanel: () => `<div class="pqi">${resumo()}</div>`,
    };
  };
  Object.assign(HOWTO, {
    poquer: [['cards', 'Duas suas, cinco da mesa', 'Cada pessoa recebe duas cartas secretas. Outras cinco abrem na mesa para todos. Vale a melhor combinação de cinco.'], ['poker-chip', 'Desista, pague ou aumente', 'Duas pessoas começam com uma aposta obrigatória, os blinds. Depois, cubra a aposta para continuar ou saia da mão. Se todos os outros desistirem, o pote é seu, mesmo blefando.'], ['trophy', 'Quem ganha de quem', 'Da menor para a maior: carta alta, par, dois pares, trinca, sequência, flush (cinco do mesmo naipe), full house (trinca e par), quadra e straight flush (sequência do mesmo naipe).'], ['smiley', 'Só de brincadeira', 'As fichas são do jogo: não valem dinheiro, não se compram e não se trocam. Todos começam com a mesma quantia e quem fica sem assiste.']],
  });
})(self);
