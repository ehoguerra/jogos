/* Rolê — vista do Sabe-Tudo: auditório com telão, púlpitos e o buraco de espuma embaixo de cada um. */
(function (root) {
  'use strict';
  const T = root.THREE, Sc = root.RMScenery, REG = root.RMCore.REG, { ease, out3 } = root.RMStage, { VW, HOWTO, U } = root.RMViews, { mix, ico, txt, rr, disc, pl, V3 } = U, { wrap } = root.RMViews2;
  // cada alternativa tem letra, símbolo e cor: dá para jogar sem distinguir as cores
  const OP = [['A', 'sun', '#ffc928', '#2b1a2e'], ['B', 'moon', '#2a62d8', '#ffffff'], ['C', 'leaf', '#14804a', '#ffffff'], ['D', 'flame', '#cf2f2b', '#ffffff']], DIF = ['', 'fácil', 'média', 'difícil'];
  const SKIN = { sky: ['#120828', '#34196e', '#6b3fc4'], fog: '#2a155c', sun: '#fff2dc', si: 2.3, pos: [3, 9, 9], hs: '#d9ccff', hg: '#5a3f96', hi: 1.9, glow: '#ffd25a' };
  const css = document.createElement('style'); css.textContent = `
.qz{display:grid;gap:9px;align-content:start}.qzh{display:flex;align-items:center;gap:8px;min-height:34px}.qzh .av{width:34px;height:34px;border-radius:10px}.qzh .av svg{width:22px;height:22px}
.qzc{display:inline-flex;gap:6px;align-items:center;background:var(--c);color:#fff;border-radius:11px;padding:6px 10px;font:15px/1.05 var(--d)}.qzc svg{width:19px;height:19px;flex:none}.qzh small{margin-left:auto;font-weight:800;font-size:14px;line-height:1.1;color:var(--mut);text-align:right;text-wrap:balance}
.qzh b{font:19px/1.05 var(--d);font-weight:400;min-width:0;overflow:hidden;text-overflow:ellipsis}.qzh b.qsi{color:#0f7a45}.qzh b.qna{color:#c0262d}
.qzq{font:21px/1.18 var(--d);text-wrap:balance}.qzq.pq{font:800 15px/1.25 "Nunito Sans",sans-serif;color:var(--mut)}
.qzo{display:grid;grid-template-columns:1fr 1fr;gap:8px}.qzo>*{display:flex;align-items:center;gap:9px;text-align:left;min-height:66px;border-radius:16px;padding:6px 10px 11px 8px;background:var(--c);color:var(--t);font:17px/1.1 var(--d);box-shadow:inset 0 -5px 0 #2b1a2e38;overflow-wrap:anywhere}.qzo button:active{transform:translateY(2px)}
.qzs{width:36px;height:36px;border-radius:11px;background:var(--c);color:var(--t);display:grid;place-items:center;flex:none;text-decoration:none}.qzs svg{width:25px;height:25px}.qzo .qzs{background:#ffffff36}
.qzo .no{opacity:.38}.qzo .ver{box-shadow:none;padding-bottom:6px;min-height:52px;opacity:.82}.qzo .eu{box-shadow:inset 0 -5px 0 #2b1a2e38,0 0 0 3px #fff,0 0 0 6px var(--ink)}
.qzr{display:grid;gap:6px}.qzr>div{display:flex;align-items:center;gap:9px;background:var(--soft);border-radius:14px;padding:5px 9px 5px 6px;min-height:46px}.qzr b{font:17px/1.1 var(--d);font-weight:400;flex:1;min-width:84px;overflow-wrap:anywhere}.qzr span{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}
.qzr em{font-style:normal;display:grid;justify-items:center;gap:1px}.qzr em .av{width:30px;height:30px;border-radius:9px}.qzr em small{font:13px/1 var(--d);color:var(--mut)}.qzr em small svg{width:13px;height:13px;display:block}.qzr.fim .ok b{padding-left:3px}.qzr.fim .ok{background:#d8f3e2;box-shadow:0 0 0 3px #14804a}.qzr.fim .er{opacity:.62}.qzr.fim .ok em small{color:#0f7a45}.qzr.fim .er em small{color:#c0262d}.qzr:not(.fim) em small{visibility:hidden}.qzs{position:relative}.qzr .qzs .ck{position:absolute;right:-8px;bottom:-7px;width:22px;height:22px;padding:3px;border-radius:50%;background:#14804a;color:#fff;box-shadow:0 0 0 2px #fff}.qzh .qzx{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:3px;flex:1 1 40%;max-width:62%}.qzh .qzx .av{width:26px;height:26px;border-radius:8px}
.qza{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.qza>*{display:grid;justify-items:center;gap:3px;border-radius:16px;min-height:78px;padding:9px 4px 13px;background:var(--sun);font:16px/1.05 var(--d);box-shadow:inset 0 -5px 0 var(--sun2)}.qza b{font:31px/1 var(--d);font-weight:400}.qza button:active{transform:translateY(2px)}.qza .no{opacity:.38}.qza .eu{box-shadow:inset 0 -5px 0 var(--sun2),0 0 0 3px #fff,0 0 0 6px var(--ink)}
@media(max-width:480px){.qzr .m6{flex-wrap:wrap;gap:4px 9px}.qzr .m6 b{flex:1 1 60%}.qzr .m6 span{width:100%}}
@media(max-width:360px){.qzq{font-size:19px}.qzq.um{font-size:13.5px;line-height:1.2}.qzr .qzs{width:29px;height:29px;border-radius:9px}.qzr .qzs svg{width:20px;height:20px}.qzr .qzs .ck{width:18px;height:18px;right:-6px;bottom:-5px}.qzo{gap:7px}.qzo>*{font-size:15px;gap:7px;padding:5px 7px 10px 6px;min-height:60px}.qzo .qzs{width:27px;height:27px;border-radius:8px}.qzo .qzs svg{width:20px;height:20px}.qzc{font-size:14px;padding:6px 8px}.qzr{gap:5px}.qzr>div{min-height:39px;padding:2px 7px 2px 5px;gap:7px}.qzr b{font-size:14.5px;line-height:1.05}.qzr span{gap:3px}.qzr em .av{width:22px;height:22px;border-radius:7px}.qzr em small{font-size:12px}.qzr .m6{gap:2px 7px}.qzh .qzx .av{width:21px;height:21px}.qzh b{font-size:17px}.qzh small{font-size:13px}.qz .dn{display:none}}
@media(max-height:520px){.qz{gap:6px}.qzq{font-size:18px}.qzo{gap:6px}.qzo>*{min-height:46px;font-size:15px;padding:4px 8px 8px 6px;border-radius:13px}.qzo .qzs{width:29px;height:29px;border-radius:9px}.qzo .qzs svg{width:20px;height:20px}.qzr{gap:4px}.qzr>div{min-height:37px;padding:1px 7px 1px 5px;gap:8px}.qzr b{font-size:14.5px;min-width:70px}.qzr span{gap:3px}.qzr em .av{width:23px;height:23px;border-radius:7px}.qzr em small{font-size:12px;line-height:.9}.qzq.pq{font-size:14px}.qzq.um{line-height:1.15}.qzr .qzs .ck{width:18px;height:18px;right:-6px;bottom:-5px}.qzr .qzs{width:27px;height:27px}.qzr .qzs svg{width:19px;height:19px}.qza>*{min-height:58px;padding:6px 4px 10px}.qza b{font-size:24px}.qzh,.qzh .av{min-height:30px}.qzh .av{width:30px;height:30px}.qz .dn{display:none}}
`; document.head.appendChild(css);

  // ---------- Peças do auditório ----------
  const FOAM = ['#ff6fa8', '#ffd23f', '#4fd0c4', '#7aa8ff', '#ff9a4a', '#b98cff'], TY = -1.55; // TY = fundo do tanque
  function espuma(W, q) { // cubinhos de espuma; mexe(x, força, u) faz pular os que estão perto
    const cs = 0.36, nx = Math.round(W / 0.33), L = [], r = Sc.rng(77), o = new T.Object3D(), m0 = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < (q ? 3 : 2); k++) L.push([(i + 0.5) / nx * W - W / 2 + (r() - 0.5) * 0.12, TY + (q ? 0.17 : 0.32) + k * 0.27 + r() * 0.1, 0.52 - j * 0.33 + (r() - 0.5) * 0.1, r() * 3, r() * 3, r(), j < 2 && k > 0 ? 1 : 0]);
    const m = new T.InstancedMesh(new T.BoxGeometry(cs, cs, cs), new T.MeshLambertMaterial({ color: '#ffffff' }), L.length), c = new T.Color(); m.frustumCulled = false; m.receiveShadow = true;
    let vao = [], vg = 0; const poe = (i, dy = 0, g = 0) => { const a = L[i], f = a[6] && vao.some(x => Math.abs(a[0] - x) < vg); o.position.set(a[0], a[1] + dy, a[2]); o.scale.setScalar(f ? 0.001 : 1); o.rotation.set(a[3] + g, a[4] + g * 0.7, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }; L.forEach((a, i) => { poe(i); m.setColorAt(i, c.set(FOAM[Math.floor(a[5] * 6)])); m0.push(0); });
    m.vao = (xs, g) => { vao = xs; vg = g; L.forEach((a, i) => poe(i)); m.instanceMatrix.needsUpdate = true; };
    m.mexe = (xs, u) => { L.forEach((a, i) => { let d = 9; for (const x of xs) d = Math.min(d, Math.abs(a[0] - x)); if (d > 0.75) return; const f = (1 - d / 0.9) * (0.5 + a[5]); poe(i, Math.sin(Math.min(1, u) * Math.PI) * f * 0.95, u < 1 ? u * 5 * f : 0); }); m.instanceMatrix.needsUpdate = true; }; return m;
  }
  const plateia = q => { // gente sentada de costas, na frente do palco
    const k = new Sc.Kit().cyl(0.3, 0.36, 0.62, '#ffffff', 0, 0, 0, 10).sph(0.29, '#ffffff', 0, 0.86, 0, 1, 1, 1, 10), L = [], r = Sc.rng(13), n = q ? 13 : 11, cs = ['#3b2478', '#4a2f92', '#5b3aa8', '#2f1c66', '#6a48b8'], o = new T.Object3D(), c = new T.Color();
    for (let f = 0; f < 3; f++) for (let i = 0; i < n; i++) L.push([(i - (n - 1) / 2) * 1.25 + (f % 2) * 0.6 + (r() - 0.5) * 0.3, -2.05 + f * 0.06, 4.7 + f * 1.7 + r() * 0.3, r() * 6, 0.9 + r() * 0.25]);
    const m = new T.InstancedMesh(k.geo(), new T.MeshLambertMaterial({ vertexColors: true }), L.length); m.frustumCulled = false; L.forEach((a, i) => m.setColorAt(i, c.set(cs[Math.floor(a[3] * 9) % 5])));
    m.pula = (t, f) => { L.forEach((a, i) => { o.position.set(a[0], a[1] + Math.abs(Math.sin(t * 7 + a[3])) * 0.32 * f, a[2]); o.scale.setScalar(a[4]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; }; m.pula(0, 0); return m;
  };

  VW.quiz = A => {
    const E = REG.quiz, st = A.st, CATS = E.CATS; let V, tb, n, gap, sc, tk = [], al = [], pod = [], bd, esp, aud, tvF, tvC, dn = new Set(), mov = 0, festa = 0, luz = 0, TW, TH, LW = 9, KT = 1;
    const PY = 0.06, X0 = p => (p - (n - 1) / 2) * gap, Y0 = 0.07, Z0 = -0.12, ZB = 0.2, caidos = () => esp.vao([...dn].map(X0), Math.min(0.62, gap * 0.4)), elim = () => E.elim(V), bets = () => E.bets(V), cat = c => CATS[c] || CATS[0];
    const dividido = () => A.mine().length > 1;
    // ---------- Telão ----------
    const estrelas = (c, d, x, y, s) => { for (let i = 0; i < 3; i++) ico(c, 'star', x + (i - 1) * s * 1.1, y, s, i < d ? '#ffc928' : '#ffffff40'); };
    function telao(m, o = {}) {
      const q = V.q || { c: 0, d: 1 }, k = [m, V.rd, o.k || '', q.t ? 1 : 0].join('|'); if (bd.k === k) return; bd.k = k;
      bd.redraw(c => {
        c.scale(KT, KT); const w = TW * 100 / KT, h = TH * 100 / KT, K = cat(q.c), cor = K[2]; rr(c, 0, 0, w, h, 22, '#150a30');
        const fundo = (a, b) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, a); g.addColorStop(1, b); rr(c, 8, 8, w - 16, h - 16, 18, g); }, topo = () => { rr(c, 8, 8, w - 16, 58, 18, cor); c.fillStyle = cor; c.fillRect(8, 40, w - 16, 26); ico(c, K[3], 44, 37, 38, '#ffffff'); txt(c, K[1], 74, 39, 30, '#ffffff', 'left'); txt(c, V.dz ? 'Desempate' : elim() ? String(V.rd) : `${V.rd} de ${V.cfg.rod}`, w - 30, 39, 30, '#ffffff', 'right'); };
        if (m === 'capa') { fundo('#7a4bd6', '#3a1c86'); ico(c, 'brain', w / 2, h * 0.3, 118, '#ffc928'); txt(c, 'Sabe-Tudo', w / 2, h * 0.62, 84, '#ffffff'); CATS.forEach((x, i) => { const a = w / 2 + (i - 2.5) * 74, b = h * 0.86; disc(c, a, b, 28, x[2]); ico(c, x[3], a, b, 34, '#ffffff'); }); }
        else if (m === 'cat' || m === 'seg') {
          fundo(cor, mix(cor, '#150a30', 0.55)); disc(c, w / 2, h * 0.29, 66, '#ffffff26'); ico(c, K[3], w / 2, h * 0.29, 96, '#ffffff'); wrap(c, K[1], w / 2, h * 0.56, w - 80, 70, 60, '#ffffff');
          if (m === 'seg') txt(c, V.ph.k === 'ap' ? 'Aposta em segredo no aparelho' : 'Pergunta em segredo no aparelho', w / 2, h * 0.77, 30, '#ffffffd0'); else { txt(c, V.dz ? 'Desempate: quem acertar primeiro leva' : elim() ? `Pergunta ${V.rd}` : `Pergunta ${V.rd} de ${V.cfg.rod}`, w / 2, h * 0.73, 32, '#ffffffe0'); estrelas(c, q.d, w / 2, h * 0.87, 34); }
          if (o.fim) { c.save(); c.translate(w - 86, 80); c.rotate(0.28); rr(c, -84, -26, 168, 52, 14, '#ffc928'); txt(c, 'Vale em dobro', 0, 1, 24, '#2b1a2e'); c.restore(); }
        } else if (m === 'fim') { fundo('#7a4bd6', '#3a1c86'); const p = V.win ? V.win.p : -1; ico(c, 'trophy', w / 2, h * 0.32, 130, '#ffc928'); wrap(c, p < 0 ? 'Empate!' : A.nm(p), w / 2, h * 0.68, w - 70, 80, 74, '#ffffff'); txt(c, p < 0 ? 'Todo mundo sabe tudo' : 'sabe tudo!', w / 2, h * 0.88, 32, '#ffc928'); }
        else { // pergunta e revelação
          fundo('#2c1766', '#1a0d40'); topo(); const bw = (w - 48) / 2, bh = Math.round(h * 0.2), y0 = h - 16 - bh * 2 - 8; wrap(c, q.t || '', w / 2, (66 + y0) / 2 + 2, w - 56, y0 - 66 - (h > 400 ? 44 : 26), h > 400 ? 50 : 42, '#ffffff');
          (q.o || ['A', 'B', 'C', 'D']).forEach((t, i) => { const x = 18 + (i % 2) * (bw + 12), y = y0 + (i >> 1) * (bh + 8), [, ic, cc, ct] = OP[i], ap = m === 'rev' && i !== o.c; c.globalAlpha = ap ? 0.3 : 1; if (m === 'rev' && !ap) rr(c, x - 6, y - 6, bw + 12, bh + 12, 20, '#ffffff'); rr(c, x, y, bw, bh, 15, cc); disc(c, x + 38, y + bh / 2, 26, ct === '#ffffff' ? '#ffffff33' : '#2b1a2e22'); ico(c, ic, x + 38, y + bh / 2, 36, ct); wrap(c, t, x + 74 + (bw - 84) / 2, y + bh / 2, bw - 88, bh - 10, h > 400 ? 33 : 30, ct); if (m === 'rev' && !ap) { disc(c, x + bw - 6, y + 4, 24, '#14804a'); ico(c, 'check', x + bw - 6, y + 4, 32, '#ffffff'); } c.globalAlpha = 1; });
        }
      });
    }
    const vira = async (m, o) => { await st.anim(150, u => { bd.scale.z = Math.max(0.02, 1 - u); }); telao(m, o); await st.anim(210, u => { bd.scale.z = Math.max(0.02, out3(u)); }); bd.scale.z = 1; };
    // ---------- Púlpitos ----------
    function visor(p, m, r) {
      const b = pod[p], q = V.pl[p], k = [m, r, q.pt, q.vd].join('|'); if (b.k === k) return; b.k = k;
      b.redraw(c => {
        const w = b.W * 100, h = b.D * 100, cor = A.cols()[p], cx = w / 2, cy = h / 2, base = f => { rr(c, 0, 0, w, h, 14, '#ffffff'); rr(c, 5, 5, w - 10, h - 10, 11, f); };
        if (m === 'op' || m === 'sim' || m === 'nao') { if (r >= 0) { base(OP[r][2]); ico(c, OP[r][1], cx, cy, h * 0.74, OP[r][3]); } else { base('#5c5166'); txt(c, '?', cx, cy + 3, h * 0.7, '#ffffff'); } if (m !== 'op') { const z = h * 0.21; disc(c, w - z - 4, h - z - 4, z + 3, '#ffffff'); disc(c, w - z - 4, h - z - 4, z, m === 'sim' ? '#14804a' : '#cf2f2b'); ico(c, m === 'sim' ? 'check' : 'x', w - z - 4, h - z - 4, z * 1.35, '#ffffff'); } }
        else if (m === 'foi') { base('#14804a'); ico(c, 'check', cx, cy, h * 0.72, '#ffffff'); } else if (m === 'pensa') { base('#1b1030'); for (let i = 0; i < 3; i++) disc(c, cx + (i - 1) * h * 0.28, cy, h * 0.08, mix(cor, '#ffffff', 0.45)); }
        else if (q.out) { base('#2b2338'); ico(c, 'x', cx, cy, h * 0.6, '#7d7090'); } else if (elim()) { base('#1b1030'); const v = q.vd, s = Math.min(h * 0.56, (w - 14) / Math.max(1, v)); for (let i = 0; i < v; i++) ico(c, 'heart', cx + (i - (v - 1) / 2) * s * 0.98, cy, s, '#ff5a6e'); }
        else { base('#1b1030'); txt(c, String(q.pt), cx, cy + 3, Math.min(h * 0.72, w * 0.46), '#ffc928'); }
      });
    }
    const visores = f => { for (let p = 0; p < n; p++) visor(p, f ? f(p) : 'pt'); };
    // ---------- Bonecos ----------
    const lugar = p => { const g = tk[p], f = dn.has(p); g.position.set(X0(p), f ? g.yb : Y0, f ? ZB : Z0); g.m.position.y = g.y0; g.m.rotation.set(0, f ? 0.3 * (p % 2 ? 1 : -1) : 0, f ? 0.16 * (p % 2 ? 1 : -1) : 0); g.m.scale.setScalar(g.s0); g.b.visible = !f; al[p].rotation.x = 0; };
    async function cai(L) {
      if (!L.length) return; const xs = L.map(X0); L.forEach(p => { dn.add(p); tk[p].b.visible = false; }); A.X.play('fly');
      await st.anim(560, u => { L.forEach(p => { const g = tk[p], k = Math.max(0, u - 0.18) / 0.82; al[p].rotation.x = Math.min(1, u * 5) * 1.35; g.position.y = Y0 - k * k * (Y0 - g.yb + 0.12); g.position.z = Z0 + (ZB - Z0) * k; g.m.rotation.z = k * 0.16 * (p % 2 ? 1 : -1); g.m.rotation.y = k * 0.3 * (p % 2 ? 1 : -1); }); });
      caidos(); A.X.play('pop'); L.forEach(p => st.puff({ v: V3(X0(p), -0.5, 0.5) })); await st.anim(620, u => { esp.mexe(xs, u); L.forEach(p => { tk[p].position.y = tk[p].yb - 0.12 * (1 - out3(u)) + Math.sin(u * Math.PI) * 0.22; al[p].rotation.x = 1.35 * (1 - ease(Math.min(1, u * 1.4))); }); }); esp.mexe(xs, 1);
    }
    async function volta(L) { if (!L.length) return; const xs = L.map(X0); L.forEach(p => { dn.delete(p); }); caidos(); A.X.play('jump'); await st.anim(520, u => { esp.mexe(xs, Math.min(1, u * 1.6)); L.forEach(p => { const g = tk[p]; g.position.y = g.yb + (Y0 - g.yb) * ease(u) + Math.sin(u * Math.PI) * 0.95; g.position.z = ZB + (Z0 - ZB) * ease(Math.min(1, u * 1.6)); g.m.rotation.y = 6.2832 * u * (p % 2 ? 1 : -1); g.m.rotation.z = 0.16 * (1 - u) * (p % 2 ? 1 : -1); al[p].rotation.x = u < 0.7 ? 1.2 : 1.2 * (1 - u) / 0.3; }); }); L.forEach(lugar); }
    const pula = (L, pr) => L.length ? st.anim(1500, u => { L.forEach(p => { const g = tk[p]; g.m.position.y = g.y0 + Math.abs(Math.sin(u * Math.PI * 4 + p * 0.6 * (1 - u))) * 0.5 * (1 - u * 0.4); g.m.rotation.y = p === pr ? u * 12.566 : Math.sin(u * 14 + p) * 0.45 * (1 - u); g.m.rotation.z = Math.sin(u * 17 + p) * 0.1 * (1 - u); }); }) : 0;
    // chega perto dos bonecos quando sobra pouca tela acima do painel
    const cam = () => { const f = A.$('#pan'), a = f ? f.offsetHeight : 0, lado = a > st.h * 0.86, livre = st.h - (lado ? 0 : a) - st.topPad; tvF.w = LW / (st.w >= 1000 ? 1 - 470 / st.w : 1); st.tv = !lado && livre < 330 ? tvC : tvF; // lado: painel encostado na lateral, a cena inteira cabe. No computador, folga para a lista de pessoas
      st.tvO = tvF; };
    // ---------- Painéis ----------
    const selo = q => `<span class="qzc" style="--c:${cat(q.c)[2]}">${A.ic(cat(q.c)[3])}${cat(q.c)[1]}</span>`, conta = (S, h) => { const D = E.dentro(S), k = D.filter(p => p in h.got).length; return k ? `${k} de ${D.length} já ${h.k === 'ap' ? (k > 1 ? 'apostaram' : 'apostou') : k > 1 ? 'responderam' : 'respondeu'}` : `Pergunta ${S.rd}${E.elim(S) || S.dz ? '' : ' de ' + S.cfg.rod}`; };
    const cab = (S, h, p, t) => `<div class="qzh">${p >= 0 ? A.av(p) : ''}${t ? `<b>${A.esc(t)}</b>` : selo(S.q)}<small id="qzn">${conta(S, h)}</small></div>`;
    const simb = i => `<u class="qzs" style="--c:${OP[i][2]};--t:${OP[i][3]}">${A.ic(OP[i][1])}</u>`, quem = (S, h) => `<div class="dn">${E.dentro(S).map(p => `<span class="${p in h.got ? 'k' : ''}">${p in h.got ? A.ic('check') : ''}${A.esc(A.nm(p))}</span>`).join('')}</div>`;
    const opcoes = (S, tag, eu) => `<div class="qzo">${S.q.o.map((t, i) => `<${tag} data-r="${i}" class="${eu == null ? (tag === 'div' ? 'ver' : '') : eu === i ? 'eu' : 'no'}" style="--c:${OP[i][2]};--t:${OP[i][3]}" ${tag === 'button' ? `aria-label="${OP[i][0]}: ${A.esc(t)}"` : ''}>${simb(i)}<span>${A.esc(t)}</span></${tag}>`).join('')}</div>`;
    const dobro = S => E.ultima(S) ? ' Vale em dobro!' : '';
    const apostas = (S, tag, eu) => `<div class="qza">${[1, 2, 3].map(v => `<${tag} data-v="${v}" class="${eu == null ? '' : eu === v ? 'eu' : 'no'}"><b>${E.ultima(S) ? v * 2 : v}</b>${(E.ultima(S) ? v * 2 : v) > 1 ? 'pontos' : 'ponto'}</${tag}>`).join('')}</div>`;
    const ganho = g => g > 0 ? '+' + g : g < 0 ? '−' + -g : elim() ? 'ok' : '0';
    function revela(c, R, pr, salva) {
      const q = V.q, me = A.mine(), eu = me.length === 1 ? R.find(x => x[0] === me[0]) : null, bom = eu && eu[1] === c, t = eu ? (bom ? `${pr === eu[0] && R.length > 1 && !elim() && !bets() ? 'Acertou primeiro!' : 'Acertou!'}${eu[3] > 0 ? ' +' + eu[3] : ''}` : salva ? 'Todos erraram, ninguém perde vida' : (eu[1] < 0 ? 'O tempo acabou' : 'Não foi dessa vez') + (eu[3] < 0 && !elim() ? ' −' + -eu[3] : '')) : salva ? 'Todos erraram, ninguém perde vida' : 'Quem marcou o quê', gente = L => `<span>${L.map(x => `<em>${A.av(x[0])}<small>${elim() || V.dz ? (x[1] === c ? A.ic('check') : x[3] ? '−1' : A.ic('x')) : ganho(x[3])}</small></em>`).join('')}</span>`, sem = R.filter(x => x[1] < 0);
      A.panel(`<div class="qz"><div class="qzh">${eu ? A.av(eu[0]) : ''}<b id="qzt">E a certa é…</b>${sem.length ? `<small class="qzx">Sem resposta ${sem.map(x => A.av(x[0])).join('')}</small>` : ''}</div>${q.t ? `<p class="qzq pq um">${A.esc(q.t)}</p>` : ''}<div class="qzr" id="qzr">${(q.o || ['', '', '', '']).map((o, i) => { const L = R.filter(x => x[1] === i); return `<div class="${i === c ? 'ok' : 'er'}${L.length > 5 ? ' m6' : ''}">${simb(i)}<b>${A.esc(o)}</b>${gente(L)}</div>`; }).join('')}</div></div>`);
      const b = A.$('#tb'); if (b) { b.hidden = true; delete b.firstChild.dataset.my; } cam();
      return () => { const r = A.$('#qzr'), z = A.$('#qzt'); if (r) { r.classList.add('fim'); const k = r.querySelector('.ok .qzs'); if (k) k.insertAdjacentHTML('beforeend', A.ic('check').replace('class="i"', 'class="i ck"')); } if (z) { z.textContent = t; z.className = eu ? (bom ? 'qsi' : 'qna') : ''; } A.fit(); return eu ? (bom ? 1 : -1) : 0; };
    }
    return {
      keep: 1,
      build(S) {
        V = S; n = S.pl.length; tk = []; al = []; pod = []; dn = new Set(); mov = festa = 0; const pt = st.w < st.h; gap = pt ? [0, 0, 2.3, 2, 1.7, 1.45, 1.28, 1.15, 1.05][n] : [0, 0, 2.7, 2.5, 2.25, 1.95, 1.75, 1.55, 1.4][n]; sc = Math.min(2.9, 1.15 + gap * 0.88); const W = n * gap + 0.2; KT = pt ? Math.max(6.6, Math.min(7.8, W - 0.5)) / 6.6 : 1; TW = pt ? 6.6 * KT : 7.4; TH = pt ? 4.5 * KT : 3.7;
        tb = st.setTable(S.cfg, A.light(), 16, 10, { bare: 1, none: 1, skin: SKIN }); const k = new Sc.Kit();
        // chão, cortina e moldura do telão
        k.add(new T.RingGeometry(0, 26, 44, 9).rotateX(-Math.PI / 2), (x, y, z) => mix('#5a36b0', '#170b38', Math.min(1, Math.hypot(x, z * 0.9) / 15)), 0, -2.1, 0); const curva = x => Math.max(0, Math.abs(x) - 12) * 0.55; for (let i = 0; i < 50; i++) { const x = (i - 24.5) * 0.98; k.cyl(0.56, 0.62, 13, i % 2 ? '#4b2598' : '#3a1b7c', x, -2.1, -4.6 + curva(x), 9); } for (let i = -12; i < 13; i++) k.cyl(1.05, 1.05, 0.5, i % 2 ? '#e0489b' : '#c43585', i * 2, 8.6, -4 + curva(i * 2), 14, Math.PI / 2); // a cortina dá a volta: em tela larga não aparece o fim dela
        const ty = 0.95 + TH / 2, tz = -2.5; k.add(new T.RoundedBoxGeometry(TW + 0.62, TH + 0.62, 0.3, 2, 0.14), '#ffc928', 0, ty, tz - 0.22).add(new T.RoundedBoxGeometry(TW + 0.3, TH + 0.3, 0.3, 2, 0.1), '#2b1560', 0, ty, tz - 0.17).box(0.3, 3.4, 0.3, '#2b1560', -TW * 0.36, -2.1, tz - 0.4).box(0.3, 3.4, 0.3, '#2b1560', TW * 0.36, -2.1, tz - 0.4);
        // tanque de espuma: a frente é de vidro
        k.box(W + 0.7, 0.42, 2.3, '#5a36b0', 0, -2.08, 0).box(W + 0.9, 0.14, 2.5, '#ffc928', 0, -1.72, 0).box(W, 1.6, 0.12, '#33186e', 0, TY - 0.05, -0.84).box(0.2, 1.66, 1.86, '#e0489b', -W / 2 - 0.1, TY - 0.05, 0).box(0.2, 1.66, 1.86, '#e0489b', W / 2 + 0.1, TY - 0.05, 0).box(W + 0.4, 0.13, 0.4, '#ffc928', 0, -0.03, 0.78).box(W + 0.4, 0.13, 0.16, '#ffc928', 0, -0.03, -0.86); for (let i = 0; i <= n; i++) k.box(0.1, 0.12, 1.5, '#ffffff', X0(i) - gap / 2, -0.03, 0); tb.add(k.mesh());
        esp = espuma(W - 0.3, st.q); tb.add(esp); const vd = new T.Mesh(new T.PlaneGeometry(W, 1.45), new T.MeshBasicMaterial({ color: '#cfe4ff', transparent: true, opacity: 0.13, depthWrite: false })); vd.position.set(0, TY + 0.75, 0.93); tb.add(vd);
        const pw = Math.min(1.15, gap * 0.7), ph = 0.6;
        S.pl.forEach((_, p) => {
          const x = X0(p), cor = A.cols()[p], a = new T.Group(), m = new T.Mesh(new T.BoxGeometry(gap - 0.14, 0.1, 1.42).translate(0, 0, 0.71), st.flat(mix(cor, '#ffffff', 0.25))); m.receiveShadow = true; a.add(m); a.position.set(x, 0, -0.78); tb.add(a); al.push(a);
          const q = new Sc.Kit().add(new T.RoundedBoxGeometry(pw + 0.14, 0.74, 0.3, 2, 0.06), cor, x, PY, 0.86).add(new T.RoundedBoxGeometry(pw + 0.24, 0.1, 0.44, 2, 0.04), mix(cor, '#ffffff', 0.45), x, PY + 0.38, 0.84).cyl(0.13, 0.15, 0.06, '#ffffff', x + pw * 0.36, PY + 0.42, 0.84, 14); if (A.isMine(p)) q.add(new T.RoundedBoxGeometry(pw + 0.3, 0.9, 0.2, 2, 0.08), '#ffc928', x, PY, 0.82); tb.add(q.mesh()); const bt = new T.Mesh(new T.SphereGeometry(0.11, 14, 8, 0, 7, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#5c5166' })); bt.position.set(x + pw * 0.36, PY + 0.48, 0.84); tb.add(bt);
          const b = st.board(pw, ph, 120, () => { }, 0); b.material = new T.MeshBasicMaterial({ map: b.material.map, transparent: true }); b.W = pw; b.D = ph; b.bt = bt; b.rotation.x = Math.PI / 2; b.position.set(x, PY, 1.025); tb.add(b); pod.push(b);
          const g = st.token(A.look(p), cor, sc, 0); g.m.geometry.computeBoundingBox(); g.yb = Math.max(-2.05, -0.5 - g.y0 - g.m.geometry.boundingBox.max.y * sc); tb.add(g); tk.push(g); // na espuma, só a cabeça fica de fora, logo abaixo do púlpito
        });
        bd = st.board(TW, TH, 128, () => { }, 0); bd.material = new T.MeshBasicMaterial({ map: bd.material.map, transparent: true }); bd.rotation.x = Math.PI / 2; bd.position.set(0, ty, tz); tb.add(bd);
        // placas com os quatro símbolos, dos lados do telão (no celular deitado, só quando o palco é largo e elas cabem)
        if (!pt && (st.h > 520 || W > 10.5)) OP.forEach(([, ic, c1, c2], i) => { const s = st.board(1.5, 1.5, 100, c => { disc(c, 75, 75, 74, '#ffffff'); disc(c, 75, 75, 66, c1); ico(c, ic, 75, 75, 92, c2); }, 0); s.rotation.x = Math.PI / 2; s.position.set((i % 2 ? 1 : -1) * (TW / 2 + 1.55), i < 2 ? 3.7 : 1.75, -2.6); tb.add(s); });
        // lâmpadas, fachos e plateia
        const lp = [new Sc.Kit(), new Sc.Kit()]; let i = 0; const lamp = (x, y, z, r = 0.075) => lp[i++ % 2].sph(r, '#ffffff', x, y, z, 1, 1, 1, 6); for (let x = 0; x <= 14; x++) for (const s of [-1, 1]) lamp((x - 7) * TW / 14, ty + s * (TH / 2 + 0.23), tz - 0.04); for (let y = 0; y < 7; y++) for (const s of [-1, 1]) lamp(s * (TW / 2 + 0.23), ty + (y - 3) * TH / 7, tz - 0.04); for (let x = 0; x <= n * 3; x++) lamp((x / (n * 3) - 0.5) * (W + 0.4), -1.87, 1.18, 0.085);
        const lm = lp.map(q => { const m = new T.MeshBasicMaterial({ color: '#ffe9a8' }); tb.add(q.mesh(m, 0, 0)); return m; }), fx = []; if (st.q > 0 || st.w > 500) for (const [x, c, a] of [[-6.6, '#ff8fd0', 0.16], [-2, '#ffe08a', 0.12], [2, '#8fe8ff', -0.12], [6.6, '#c9a0ff', -0.16]]) { const g = new T.Group(), m = new T.Mesh(new T.ConeGeometry(1.7, 9.5, 18, 1, true).translate(0, -4.75, 0), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.09, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); g.add(m); g.position.set(x, 7.9, Math.abs(x) < 3 ? -4.4 : -1.4); g.a = a; tb.add(g); fx.push(g); }
        aud = plateia(st.q); tb.add(aud);
        st.ticks.push(dt => { const t = performance.now() / 1000, b = Math.floor(t * (festa > 0 ? 7 : 2)) % 2; if (b !== luz) { luz = b; lm[0].color.set(b ? '#fff3c4' : '#8a5a20'); lm[1].color.set(b ? '#8a5a20' : '#fff3c4'); } fx.forEach((g, i) => { g.rotation.z = g.a + Math.sin(t * 0.7 + i * 1.7) * 0.16; }); if (festa > 0) { festa = Math.max(0, festa - dt); aud.pula(t, Math.min(1, festa)); } if (!mov && V.ph && V.ph.sim) { const D = E.dentro(V); tk.forEach((g, p) => { if (dn.has(p) || !D.includes(p)) return; const ok = p in V.ph.got; g.m.rotation.z = ok ? 0 : Math.sin(t * 2.2 + p * 1.9) * 0.06; g.m.position.y = g.y0 + (ok ? Math.abs(Math.sin(t * 4 + p)) * 0.05 : 0); }); } });
        tvF = { up: 1, t: [0, (TH - 1.05) / 2, -0.6], az: 0, pit: 0.27, w: LW = Math.max(W + 0.9, TW + 0.8), d: 2.4, h: TH + 3.2 }; tvC = { up: 1, t: [0, 0.12, 0], az: 0, pit: 0.3, w: W + 0.7, d: 1.6, h: 3.5 }; st.tv = st.tvO = tvF;
      },
      sync(S, now) {
        V = S; mov = 0; const h = S.ph, D = h.sim ? E.dentro(S) : []; if (h.k !== 'over') dn = new Set(S.pl.map((q, p) => q.out ? p : -1).filter(p => p >= 0)); tk.forEach((_, p) => lugar(p)); caidos(); bd.scale.z = 1;
        visores(p => D.includes(p) ? (p in h.got ? 'foi' : 'pensa') : 'pt'); pod.forEach((b, p) => b.bt.material.color.set(D.includes(p) && p in h.got ? '#4dff9a' : D.includes(p) ? '#ff5a6e' : '#5c5166'));
        if (h.k === 'over') telao('fim'); else if (now && S.rd === 1 && S.en < 8 && !Object.keys(h.got || {}).length) telao('capa'); else if (dividido() && h.sim) telao('seg', { k: h.k }); else if (h.k === 'ap') telao('cat', { fim: E.ultima(S) }); else telao(S.en < 8 && !A.mine().length && S.rd === 1 && now ? 'capa' : 'ask'); st.shadow();
      },
      bob: p => tk[p] && V && V.win ? [tk[p]] : [], score: (S, p) => S.pl[p].out ? 'fora' : E.elim(S) ? `${S.pl[p].vd}${A.ic('heart')}` : String(S.pl[p].pt), unit: S => E.elim(S) ? '' : 'pontos', hold: (S, p) => S.ph.sim && p in S.ph.got ? A.ic('check') : '',
      res: (S, p) => { const q = S.pl[p]; return E.elim(S) ? (q.out ? `<small>caiu na ${q.o}ª</small>` : pl(q.vd, 'vida', 'vidas')) : pl(q.pt, 'ponto', 'pontos'); }, det: (S, p) => `<p class="note">Acertou ${pl(S.pl[p].ac, 'pergunta', 'perguntas')} até agora.</p>`,
      roundName: S => S.dz ? 'Desempate' : `Pergunta ${S.rd}${E.elim(S) ? '' : ' de ' + S.cfg.rod}`, info: S => E.ultima(S) ? [['star', 'Vale em dobro']] : E.elim(S) && S.q ? [['fire', 'Nível ' + ['', 'fácil', 'médio', 'difícil'][S.q.d]]] : [],
      async play(e) {
        const [, k, a, b, c, d, f] = e, X = A.X, sp = st.sp; mov = 1; if (A.$('#ho')) A.hide();
        if (k === 'cat') { // nova pergunta: quem caiu sobe de volta e o telão mostra a categoria
          V.rd = a; V.q = { c: b, d: c }; V.dz = f ? V.dz || [] : null; V.ph = { k: '', sim: 1, got: {} }; A.status(f ? 'Pergunta de desempate' : `Pergunta ${a}: ${cat(b)[1]}`, -1); { const i = A.$('#pan.mini .st .av'); if (i) i.outerHTML = `<span class="av" style="background:${cat(b)[2]};color:#fff">${A.ic(cat(b)[3])}</span>`; } cam(); visores(); pod.forEach(q => q.bt.material.color.set('#5c5166')); X.play(d ? 'ev' : 'card'); const L = [...dn].filter(p => !V.pl[p].out); await Promise.all([vira('cat', { fim: d }), volta(L)]); return A.wait(1150);
        }
        if (k === 'perg') { V.q = { ...V.q, t: b, o: c }; X.play('turn'); return vira(dividido() ? 'seg' : 'ask', { k: 'rs' }); }
        if (k === 'rev') {
          const t0 = performance.now(), [ct, R, pr, salva] = [a, b, c, d], mostra = revela(ct, R, pr, salva), ok = R.filter(x => x[1] === ct).map(x => x[0]), no = R.filter(x => x[1] !== ct).map(x => x[0]); X.play('gira');
          if (dividido()) await vira('ask', { k: 'x' }); for (const [p, r] of R) { visor(p, 'op', r); X.play('step'); await A.wait(70); } await A.wait(650);
          const m = mostra(); telao('rev', { c: ct, k: ct }); X.play(m < 0 ? 'no' : ok.length ? 'ok' : 'no'); R.forEach(([p, r, , g]) => { const q = V.pl[p]; if (elim()) q.vd = Math.max(0, q.vd + g); else q.pt += g; visor(p, r === ct ? 'sim' : 'nao', r); pod[p].bt.material.color.set(r === ct ? '#4dff9a' : '#ff5a6e'); if (g || !elim()) st.float({ v: V3(X0(p), PY + 0.55, 0.9) }, elim() ? (gap < 2 ? '−1' : '−1 vida') : V.dz ? (r === ct ? 'Acertou!' : 'Errou') : ganho(g), g > 0 || (V.dz && r === ct) ? 'up' : 'dn'); }); if (ok.length) festa = 2.6 / sp;
          await Promise.all([pula(ok, pr), cai(no)]); ok.forEach(lugar); const falta = E.dur(e.slice(1), sp) - (performance.now() - t0) - 250, pan = A.$('#pan'); if (falta <= 0) return;
          if (A.online() || !A.mine().length) return A.wait(falta * sp); let ir; await Promise.race([A.wait(falta * sp), new Promise(r => { ir = r; pan.addEventListener('pointerdown', r); })]); return pan.removeEventListener('pointerdown', ir);
        }
        if (k === 'fora') { a.forEach(p => { V.pl[p].out = 1; V.pl[p].o = V.rd; visor(p, 'pt'); }); X.play('bad'); return A.ban('heart', a.map(p => A.nm(p)).join(', ') + (a.length > 1 ? ' saíram' : ' saiu'), 'Acabaram as vidas. Agora é torcer da espuma.', 1400); }
      },
      async ask(S, h, p) {
        if (dividido()) { A.panel(A.head(p, `Vez de ${A.nm(p)}`, h.k === 'ap' ? 'A aposta é secreta.' : 'A resposta é secreta.')); cam(); await A.handoff(p, h.k === 'ap' ? 'A aposta é secreta.' : 'A resposta é secreta e o tempo conta a partir do toque.'); A.hide(); const N = A.now(); if (!A.still(S) || !N.ph.sim || p in N.ph.got) return; h = N.ph; }
        let foi = 0; const t0 = performance.now(), nome = dividido() ? A.nm(p) : '', manda = (a, t) => { if (foi) return; foi = 1; A.X.play('tap'); A.done(t); A.act({ ...a, p }); };
        if (h.k === 'ap') { A.panel(`<div class="qz">${cab(S, h, p, nome)}<h3 class="qzq">${nome ? cat(S.q.c)[1] + ': quanto' : 'Quanto'} você aposta?</h3><p class="qzq pq">Pergunta ${DIF[S.q.d]}. Você tem ${pl(S.pl[p].pt, 'ponto', 'pontos')}. Acertou, ganha. Errou, ${S.pl[p].pt ? 'perde' : 'fica no zero'}.${dobro(S)}</p>${apostas(S, 'button')}</div>`); A.$$('.qza button').forEach(b => { b.onclick = () => manda({ t: 'a', v: +b.dataset.v }, 'Aposta guardada'); }); }
        else { const ap = E.bets(S) && !S.dz ? (A.hand(p) || {}).a * (E.ultima(S) ? 2 : 1) : 0; A.panel(`<div class="qz">${cab(S, h, p, nome)}<h3 class="qzq">${A.esc(S.q.t)}</h3>${opcoes(S, 'button')}${ap ? `<p class="qzq pq">Você apostou ${pl(ap, 'ponto', 'pontos')}.</p>` : ''}</div>`); A.$$('.qzo button').forEach(b => { b.onclick = () => manda({ t: 'r', r: +b.dataset.r, d: Math.round((performance.now() - t0) / 100) }, 'Resposta guardada'); }); }
        A.fit(); cam();
      },
      prog(S, h) { const e = A.$('#qzn'); if (e) e.textContent = conta(S, h); },
      // já respondeu, já caiu ou só assiste: continua vendo a pergunta
      live(S, h) {
        if (!h.sim) return 0; const me = A.mine(), F = E.actors(S), vivo = me.filter(p => !S.pl[p].out); if (F.some(p => me.includes(p)) || vivo.length > 1 || (me.length && A.seat(me[0]).afk)) return 0; if (A.$('#ho')) A.hide();
        const p = vivo.length ? vivo[0] : -1, H = p >= 0 && E.dentro(S).includes(p) ? A.hand(p) : null, t = H ? (h.k === 'ap' ? 'Aposta feita' : 'Pronto') : me.length ? (vivo.length ? 'Os outros desempatam' : 'Você está na torcida') : 'Assistindo';
        A.panel(`<div class="qz">${cab(S, h, p >= 0 ? p : me.length ? me[0] : -1, t)}${h.k === 'ap' ? `<p class="qzq pq">${cat(S.q.c)[1]}, pergunta ${DIF[S.q.d]}.${dobro(S)}</p>${H ? apostas(S, 'div', H.a) : ''}` : `<h3 class="qzq">${A.esc(S.q.t)}</h3>${opcoes(S, 'div', H ? H.r : null)}`}${quem(S, h)}</div>`); const b = A.$('#tb i'); if (b) delete b.dataset.my; A.fit(); cam(); return 1;
      },
      idle: () => 'está respondendo',
    };
  };
  HOWTO.quiz = [['brain', 'Todo mundo responde junto', 'Leia a pergunta e toque numa das quatro alternativas antes de o tempo acabar. Ninguém vê o que você marcou até a revelação.'], ['sun', 'Cor e símbolo', 'Cada alternativa tem um símbolo: sol, lua, folha ou chama. O mesmo símbolo aparece no telão e no púlpito de quem marcou.'], ['lightning', 'Errou, caiu', 'Quem erra cai na espuma e volta na pergunta seguinte. Na Eliminação, quem fica sem vidas assiste de lá. Se todo mundo errar junto, ninguém perde vida.'], ['ranking', 'Desempate', 'Empatou na frente? Ganha quem acertou mais. Se ainda der empate, vem uma pergunta extra, e quem acertar primeiro leva.']];
})(self);
