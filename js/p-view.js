/* Rolê Party — tela do tabuleiro: câmera, peças, itens, obras, perigos e painéis de decisão. */
(function (root) {
  'use strict';
  const T = root.THREE, Sc = root.RMScenery, PS = root.RMPScene, PM = root.RMPMaps, MM = root.RMMini, AR = root.RMArena, { REG } = root.RMCore, { Kit, MAT } = Sc, { ease, back: bk, out3 } = root.RMStage, { VW, HOWTO } = root.RMViews, hyp = Math.hypot, TAU = Math.PI * 2, V3 = (x, y, z) => new T.Vector3(x, y, z), TS = 2.1;
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`, glow = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1, side: T.DoubleSide });
  const ACAO = {
    erguer: ['stack', 'Erguer torre'], mover: ['swap', 'Mover torre'], subir: ['stairs', 'Mais um andar'],
    quebrar: ['hammer', 'Quebrar andar'], saltar: ['sneaker-move', 'Impulso +2'],
  };
  const css = document.createElement('style');
  css.textContent = `
.its.ptPecas button,.ptAcoes button{justify-content:center;flex-direction:column;gap:3px;text-align:center;padding:7px 2px;overflow-wrap:anywhere}
.ptPecas [data-blocos]{background:#d4f5e9;color:#135844}
.ptPecas [data-blocos]:disabled{opacity:.55}
.ptAcoes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.ptAcoes button{display:flex;padding:7px;background:#edf3fc;color:#163963;min-height:74px;border-radius:13px}
.ptAcoes button[data-b=quebrar]{color:#912e24;background:#ffe6dc}
.ptAcoes button[data-b=saltar]{color:#6a4610;background:#fff2be}
.ptAcoes button:active{transform:translateY(2px)}
.ptAcoes b{display:flex;align-items:center;gap:4px;font:17px/1.1 var(--d)}
.ptAcoes small{font-size:13px;font-weight:800;line-height:1.15}
.ptAcoes button:only-child{grid-column:1/-1}
.ptRotas{gap:6px}.ptRotas .ptRisco{color:#a33224}
#pan .ptRotas button{padding-inline:3px}
#pan .rt{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}
#pan .rt button{min-height:44px;padding:4px}
@media(max-width:410px),(max-height:525px){
 #pan:has(.ptPecas,.ptAcoes,.ptRotas){gap:7px;padding:9px calc(9px + env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) 9px}
 .its.ptPecas{gap:4px}.its.ptPecas button{min-height:48px;font-size:13px;gap:2px;padding:4px 2px}
 .ptPecas button svg{height:21px;width:21px}
 .ptAcoes b{font-size:14px}.ptAcoes button{padding:5px 4px;min-height:64px}
 .ptAcoes small,.ptRotas small{font-size:12px}.ptRotas b{font-size:16px}
 #pan:has(.ptPecas) #roll{min-height:50px;font-size:20px}
 #pan:has(.ptPecas,.ptAcoes,.ptRotas) .st p{font-size:13px;line-height:1.15}
}
@media(max-height:525px) and (max-width:620px){
 .its.ptPecas button{font-size:12px}
 #pan:has(.ptPecas) #roll{font-size:18px;padding-inline:5px}
 .ptAcoes b svg{display:none}
}
`;
  document.head.appendChild(css);

  function torre(cor, andares) {
    const k = new Kit(), topo = .12 + andares * .36;
    k.box(.74, .12, .74, '#302946', 0, .06, 0);
    for (let j = 0; j < andares; j++) {
      const y = .12 + .36 * j;
      k.box(.645, .315, .645, cor, 0, y + .17, 0)
        .box(.6, .04, .6, '#fff3ca', 0, y + .34, 0);
      for (const l of [-1, 1]) k.box(.1, .15, .035, '#fff4a8', .15 * l, y + .17, .326);
    }
    for (const x of [-.15, .15]) for (const z of [-.15, .15]) k.cyl(.097, .097, .085, cor, x, topo, z, 10);
    k.cyl(.033, .033, .62, '#35304b', -.2, topo, 0, 7)
      .box(.43, .26, .054, cor, .03, topo + .33, 0)
      .box(.115, .115, .061, '#fff', 0, topo + .33, 0, 0, 0, Math.PI / 4);
    return k.mesh();
  }
  const TD = { m: 'Casa azul: ganha 3 moedas.', p: 'Casa vermelha: perde 3 moedas.', i: 'Presente: ganha um item.', l: 'Loja: quem passa pode comprar.', s: 'Surpresa: pode ser boa ou ruim.', d: 'Duelo: desafie alguém valendo moedas.', x: 'Espinhos: perde 3 de vida.', o: 'Terreno vazio: construa uma obra.', c: 'Cura: recupera 5 de vida e 2 moedas.', g: 'Largada: passou, ganhou 5 moedas.', fonte: 'Fonte: quem para ganha 6 moedas.', canhao: 'Canhão: atira a cada rodada.', barraca: 'Barraca: quem passa pode comprar.', posto: 'Posto de saúde: recupera 5 de vida.' };
  const starGeo = () => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.3 : 0.66; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }).translate(0, 0, -0.09); };
  const G = { // modelos dos itens
    rojao: () => new Kit().cyl(0.14, 0.14, 0.7, '#e5383b', 0, -0.35, 0, 12).cone(0.15, 0.3, '#ffffff', 0, 0.35, 0, 12).box(0.44, 0.2, 0.05, '#ffc928', 0, -0.4, 0).box(0.05, 0.2, 0.44, '#ffc928', 0, -0.4, 0).geo().rotateX(Math.PI / 2), bigorna: () => new Kit().box(1.5, 0.45, 0.7, '#5a5f73', 0, 0.8, 0).add(new T.ConeGeometry(0.34, 0.8, 8), '#5a5f73', 1.05, 1.02, 0, 0, 0, -1.57).box(0.6, 0.5, 0.5, '#4a4f61', 0, 0.3, 0).box(1.25, 0.32, 0.8, '#5a5f73', 0, 0, 0).geo(), luva: () => new Kit().sph(0.42, '#e5383b', 0, 0, 0.1, 1, 0.9, 1.05, 14).sph(0.18, '#e5383b', 0.34, 0.08, 0.05, 1, 1, 1, 9).cyl(0.26, 0.3, 0.3, '#ffffff', 0, -0.15, -0.35, 12, 1.57).geo(), bee: () => new Kit().sph(0.14, '#ffc928', 0, 0, 0, 1, 1, 1.4, 8).box(0.29, 0.06, 0.07, '#2b1a2e', 0, -0.03, 0.02).sph(0.1, '#ffffff', 0.12, 0.13, 0, 1, 0.3, 0.7, 6).sph(0.1, '#ffffff', -0.12, 0.13, 0, 1, 0.3, 0.7, 6).geo(),
    mina: () => new Kit().cyl(0.42, 0.36, 0.26, '#c98a4a', 0, 0, 0, 16).sph(0.42, '#fff3e0', 0, 0.26, 0, 1, 0.4, 1, 14).sph(0.12, '#e5383b', 0, 0.46, 0, 1, 1, 1, 8).cyl(0.025, 0.025, 0.2, '#3a3446', 0.14, 0.36, 0, 5).geo(), casca: () => { const k = new Kit(); for (let i = 0; i < 4; i++) k.sph(0.3, i % 2 ? '#ffd23f' : '#f2bf22', Math.cos(i * 1.57) * 0.2, 0.09, Math.sin(i * 1.57) * 0.2, i % 2 ? 0.45 : 1, 0.3, i % 2 ? 1 : 0.45, 9); return k.cyl(0.05, 0.08, 0.2, '#a9862a', 0, 0.08, 0, 6).geo(); }, urubu: () => new Kit().sph(0.3, '#2f2a3a', 0, 0, 0, 0.8, 0.75, 1.4, 11).sph(0.17, '#d98a8a', 0, 0.14, 0.42, 1, 1, 1, 9).cone(0.06, 0.2, '#ffc928', 0, 0.04, 0.6, 5).add(new T.ConeGeometry(0.34, 1.1, 4), '#3a3446', 0.6, 0.06, 0, 0, 0, -1.57, 1, 1, 0.16, 1).add(new T.ConeGeometry(0.34, 1.1, 4), '#3a3446', -0.6, 0.06, 0, 0, 0, 1.57, 1, 1, 0.16, 1).geo(), cloud: () => Sc.cloudGeo().scale(1.1, 1, 1),
  }, geo = {}; const gm = k => geo[k] || (geo[k] = G[k]());

  VW.party = A => {
    const E = REG.party, st = A.st; let V, B, tb, tk = [], stars = [], sg, things = {}, marks, fp = -1, cam, pod = 0, cols3 = [], blk, ar = null, brd = null, zone, MP;
    const pos = (i, o) => { const q = MP.X[i]; return { x: q[0] + (o ? o[0] : 0), y: q[2] + 0.09, z: q[1] + (o ? o[1] : 0) }; }, N3 = p => tk[p].position.clone().add(V3(0, 1.5, 0)), at = i => { const q = MP.X[i]; return V3(q[0], q[2] + 0.1, q[1]); };
    const off = (n, j) => { if (n < 2) return [0, 0.05]; const r = n < 4 ? 0.42 : 0.52, a = j / n * TAU + (n === 2 ? Math.PI / 2 : 0.5); return [Math.sin(a) * r, Math.cos(a) * r]; };
    const stack = now => { if (pod) return podium(now); const m = {}; V.pl.forEach((q, p) => { (m[q.pos] = m[q.pos] || []).push(p); }); for (const i in m) m[i].forEach((p, j) => { const g = tk[p], to = pos(+i, off(m[i].length, j)); if (g.busy) return; if (now) g.position.set(to.x, to.y, to.z); else if (g.position.distanceTo(to) > 0.02) st.glide(g, to, 200); }); };
    const colH = p => { const L = V.pl.map(q => pod === 2 ? q.hp : q.co); return 0.4 + 2.6 * L[p] / Math.max(pod === 2 ? 1 : 10, ...L); }, podium = now => tk.forEach((g, p) => { const h = V.pl[p].out ? 0.05 : colH(p), c = cols3[p], a = c.scale.y; g.visible = !V.pl[p].out; const f = v => { c.scale.y = v; g.position.y = c.position.y + v + 0.02; }; if (now) f(h); else if (Math.abs(a - h) > 0.01) st.anim(700, u => f(a + (h - a) * out3(u))); });
    // câmera
    const look = (p, w = 10, pit = 0.78) => { fp = p; cam.w = w; cam.d = w * 0.62; cam.pit = pit; st.tv = cam; }, lookAt = (v, w = 9) => { fp = -1; cam.t = [v.x, v.y + 0.5, v.z]; cam.w = w; cam.d = w * 0.62; cam.pit = 0.78; st.tv = cam; }, wide = () => { fp = -1; st.tv = st.tvO; };
    const F = (p, t, c) => st.float({ v: N3(p) }, t, c), sum = (p, v) => { if (v) F(p, (v > 0 ? '+' : '−') + Math.abs(v), v > 0 ? 'up' : 'dn'); }, mesh = (k, s = 1) => { const m = new T.Mesh(gm(k), MAT()); m.userData.keep = 1; m.castShadow = true; m.scale.setScalar(s); st.world.add(m); return m; }, kill = m => st.world.remove(m), close = p => fp === p || (V.jt && A.isMine(p));
    const wipe = async f => { const w = document.createElement('div'); w.className = 'wipe'; document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on')); await A.wait(260); try { f(); } finally { requestAnimationFrame(() => { w.classList.remove('on'); setTimeout(() => w.remove(), 320); }); } await A.wait(160); };
    const boom = (v, c = '#ff8a3c') => { st.puff({ v }); const m = new T.Mesh(new T.SphereGeometry(0.5, 14, 10), glow(c, 0.8)); m.position.copy(v); st.world.add(m); st.anim(360, u => { m.scale.setScalar(0.4 + out3(u) * 2.4); m.material.opacity = 0.8 * (1 - u); if (u >= 1) { st.world.remove(m); m.geometry.dispose(); } }); A.X.play('boom'); };
    const jolt = p => { const g = tk[p], x = g.position.x; if (g.busy) return; st.anim(380, u => { g.position.x = x + Math.sin(u * 40) * 0.12 * (1 - u); g.m.rotation.z = Math.sin(u * 26) * 0.3 * (1 - u); }); };
    // peças que mudam: armadilhas, obras, estrelas e marcas de perigo
    function props(now) {
      const w = {}; (V.tr || []).forEach(t => { w['t' + t[1] + t[0]] = () => { const m = new T.Mesh(gm(t[0]), MAT()), q = pos(t[1]); m.position.set(q.x + 0.55, q.y, q.z + 0.45); m.userData.keep = 1; m.userData.s = 1.05; return m; }; });
      (V.torres || []).forEach((t, p) => {
        if (!t) return;
        const [n, h] = t;
        w['b' + p + '-' + n + '-' + h] = () => {
          const m = torre(A.cols()[p], h), q = pos(n), v = pos(MP.nx[n][0]);
          const a = Math.atan2(v.z - q.z, v.x - q.x), sinal = Math.cos(a) < 0 ? -1 : 1;
          m.position.set(q.x + .75 * sinal * Math.sin(a), q.y, q.z - .75 * sinal * Math.cos(a));
          m.userData.k = 'torre';
          return m;
        };
      });
      (V.ob || []).forEach(o => { w['o' + o.join()] = () => { const c = A.cols()[o[2]], m = o[0] === 'ponte' ? new T.Mesh(PS.bridge(MP.X[MP.sl[o[1]][0]], MP.X[MP.sl[o[1]][1]], c), MAT()) : new T.Mesh(PS.work(o[0], c), MAT()); if (o[0] !== 'ponte') { const q = MP.X[o[1]], n = MP.X[MP.nx[o[1]][0]], a = Math.atan2(n[0] - q[0], n[1] - q[1]) + Math.PI / 2, sd = [1, -1].map(s => [q[0] + Math.sin(a) * 1.35 * s, q[1] + Math.cos(a) * 1.35 * s]).sort((x, y) => Math.min(...MP.X.map(r => hyp(r[0] - y[0], r[1] - y[1]))) - Math.min(...MP.X.map(r => hyp(r[0] - x[0], r[1] - x[1]))))[0]; m.position.set(sd[0], Math.max(B.hf(...sd), q[2] - 0.6), sd[1]); m.rotation.y = Math.atan2(q[0] - sd[0], q[1] - sd[1]); B.face(o[1], o[0]); } m.castShadow = true; m.userData.k = o[0]; m.userData.n = o[1]; return m; }; });
      for (const k in things) if (!w[k]) {
        st.world.remove(things[k]);
        if (things[k].userData.k === 'torre') things[k].geometry.dispose();
        delete things[k];
      }
      for (const k in w) if (!things[k]) { const m = things[k] = w[k](); st.world.add(m); const s = m.userData.s || 1; m.scale.setScalar(s); if (!now) { st.anim(520, u => { m.scale.setScalar(Math.max(0.01, bk(u)) * s); if (u >= 1) st.shadow(); }); } else st.shadow(); }
      (V.star || []).forEach((n, i) => { if (!stars[i]) { stars[i] = new T.Mesh(sg, new T.MeshLambertMaterial({ color: '#ffd23f', emissive: '#c08000', emissiveIntensity: 0.6 })); stars[i].castShadow = true; tb.add(stars[i]); } if (!stars[i].fly) { stars[i].n = n; stars[i].visible = true; } }); for (let i = (V.star || []).length; i < stars.length; i++) stars[i].visible = false;
      const z = V.hz && V.hz.t > V.round ? V.hz.z : []; const o = new T.Object3D(); z.forEach((n, i) => { const q = pos(n); o.position.set(q.x, q.y + 0.03, q.z); o.updateMatrix(); marks.setMatrixAt(i, o.matrix); }); marks.count = z.length; marks.instanceMatrix.needsUpdate = true;
    }
    async function dice(p, d) { // bloco com número em cima da cabeça
      const c = blk.cv.getContext('2d'), draw = (n, col) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, 128, 128); c.strokeStyle = col; c.lineWidth = 16; c.strokeRect(8, 8, 112, 112); c.fillStyle = '#2b1a2e'; c.font = '86px "Lilita One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 64, 69); blk.tx.needsUpdate = true; }, g = tk[p], col = A.cols()[p]; let tot = 0; for (const [i, n] of d.entries()) { if (i === 2 || (i === 1 && V.pl[p].salto) || (d.length === 2 && i === 1 && V.cfg.mode === 'corrida' && n < 4)) { tot += n; F(p, `+${n} impulso`, 'up'); await A.wait(300); continue; } blk.m.visible = true; let last = 0; await st.anim(520, u => { blk.m.position.copy(g.position).add(V3(0, 2.5 + Math.sin(u * 9) * 0.06, 0)); blk.m.rotation.y = u * 8; blk.m.scale.setScalar(Math.min(1, u * 5)); const k = Math.floor(u * 11); if (k !== last) { last = k; draw(1 + Math.floor(Math.random() * V.cfg.dado), col); A.X.play('tick'); } }); draw(n, '#ffc928'); A.X.play('die'); blk.m.rotation.y = 0; const y0 = g.position.y; g.busy = 1; await st.anim(240, u => { g.position.y = y0 + Math.sin(u * Math.PI) * 0.75; blk.m.position.y = y0 + 2.5 + (u > 0.4 ? Math.sin((u - 0.4) / 0.6 * Math.PI) * 0.5 : 0); if (u >= 1) g.busy = 0; }); tot += n; await A.wait(200); } st.anim(200, u => { blk.m.scale.setScalar(1 - u); if (u >= 1) blk.m.visible = false; }); if (d.length > 1) F(p, String(tot), ''); }
    const step = async (p, path, snd) => { const g = tk[p]; for (let i = 1; i < path.length; i++) { V.pl[p].pos = path[i]; if (snd) A.X.play('step'); await st.hop(g, pos(path[i]), 205, 0.55); } st.face1(g, 0.15); };
    const take = (p, k) => { const L = V.pl[p].it, i = L.indexOf(k); if (i >= 0) L.splice(i, 1); }, swap = (a, b, x, y) => { const f = async (p, n) => { const g = tk[p]; g.busy = 1; await st.anim(280, u => g.scale.setScalar(Math.max(0.01, 1 - u))); V.pl[p].pos = n; const q = pos(n); g.position.set(q.x, q.y, q.z); st.puff({ v: at(n).add(V3(0, 0.5, 0)) }); await st.anim(280, u => g.scale.setScalar(Math.max(0.01, bk(u)))); g.busy = 0; }; return Promise.all([f(a, x), f(b, y)]); };
    const fly = (m, a, b, ms, h, spin) => st.anim(ms, u => { m.position.lerpVectors(a, b, u); m.position.y += Math.sin(u * Math.PI) * h; if (spin) m.rotation.y = u * spin; else m.lookAt(V3(b.x, b.y + Math.cos(u * Math.PI) * h * 3, b.z)); });
    async function item(p, k, q, x, y) {
      const P = V.pl[p], I = E.IT[k], a = N3(p); take(p, k); A.status(`${A.nm(p)} usou ${I.n}${q >= 0 ? ' em ' + A.nm(q) : ''}`, p); st.float({ v: a.clone().add(V3(0, 0.6, 0)) }, I.n, ''); A.X.play('card'); await A.wait(260);
      if (k === 'luva') { look(q); const m = mesh(k, 1.5), b = N3(q).add(V3(0, -0.7, 0)); st.anim(300, u => { m.lookAt(b); m.position.lerpVectors(a.clone().add(V3(0, -0.7, 0)), b, u * u); }).then(() => { A.X.play('hit'); kill(m); }); return A.wait(420); }
      if (k === 'rojao') { const m = mesh(k, 1.3), b = N3(q).add(V3(0, -0.8, 0)); A.X.play('fly'); look(q, 11); await fly(m, a, b, 720, 3.4); kill(m); return boom(b); } if (k === 'bigorna') { look(q, 8); const m = mesh(k, 1.1), b = tk[q].position.clone(); await st.anim(420, u => { m.position.set(b.x, b.y + 9 * (1 - u * u) + 1.1, b.z); }); A.X.play('boom'); const g = tk[q].m; st.anim(500, u => { g.scale.y = TS * (0.3 + 0.7 * u); if (u >= 1) g.scale.y = TS; }); st.puff({ v: b }); await A.wait(320); st.anim(260, u => { m.scale.setScalar(1.1 * (1 - u)); if (u >= 1) kill(m); }); return; }
      if (k === 'enxame') { A.X.play('fly'); const L = q.flatMap(t => Array.from({ length: 5 }, () => [mesh('bee', 1.2), t, Math.random() * 6, Math.random()])); await st.anim(900, u => L.forEach(([m, t, r, z]) => { const b = N3(t), e = Math.min(1, u * 1.7); m.position.lerpVectors(a, b, e); m.position.add(V3(Math.sin(u * 16 + r) * 0.55, Math.sin(u * 22 + r) * 0.4 - e * 0.5 + z * 0.3, Math.cos(u * 14 + r) * 0.55)); m.rotation.y = u * 12 + r; })); L.forEach(([m]) => kill(m)); q.forEach(t => { const v = Math.min(2, V.pl[t].co); V.pl[t].co -= v; P.co += v; }); return; }
      if (k === 'mina' || k === 'casca') { V.tr = V.tr.filter(t => t[1] !== x).concat([[k, x, p]]); props(); A.X.play('buy'); return A.wait(420); } if (k === 'pastel') { P.hp += x; F(p, `+${x} de vida`, 'up'); A.X.play('up'); return A.wait(420); } if (k === 'turbo') { A.X.play('fly'); F(p, 'Dois dados!', 'up'); return A.wait(420); } if (k === 'viciado') { F(p, `Vai sair ${x}`, 'up'); return A.wait(420); }
      if (k === 'ima') { E.foes(V, p).forEach(t => { const v = Math.min(3, V.pl[t].co); V.pl[t].co -= v; if (v) st.coinFly({ v: N3(t) }, { v: a }, v * 2); }); P.co += x; A.X.play('coin'); await A.wait(500); return sum(p, x); } if (k === 'escudo') { P.sh = 1; A.X.play('up'); F(p, 'Protegido', 'up'); return A.wait(420); } if (k === 'troca') { A.X.play('whoosh'); await swap(p, q, x, y); return stack(); }
      if (k === 'nuvem') { look(q); V.pl[q].nv = 1; const m = mesh('cloud', 1), b = N3(q).add(V3(0, 0.9, 0)); await fly(m, a, b, 420, 1); A.X.play('boom'); jolt(q); await A.wait(380); return kill(m); } if (k === 'carona') { const g = tk[p], b = pos(x); g.busy = 1; A.X.play('fly'); const c = new T.CatmullRomCurve3([g.position.clone(), g.position.clone().lerp(V3(b.x, b.y, b.z), 0.5).setY(7), V3(b.x, b.y, b.z)]); V.pl[p].pos = x; await st.ride(g, c, 900); st.puff({ v: at(x) }); return stack(); }
      if (k === 'urubu') { look(q, 11); P.co -= 15; V.pl[q].st--; const m = mesh('urubu', 1.5), b = N3(q).add(V3(0, 0.4, 0)), s = new T.Mesh(sg, stars[0] ? stars[0].material : MAT()); s.scale.setScalar(0.6); A.X.play('bad'); await fly(m, b.clone().add(V3(9, 6, -4)), b, 560, 0); st.world.add(s); look(p, 11); await st.anim(720, u => { m.position.lerpVectors(b, N3(p), u); m.position.y += Math.sin(u * Math.PI) * 2.2; m.lookAt(N3(p)); s.position.copy(m.position).add(V3(0, -0.6, 0)); }); P.st++; st.world.remove(s); F(p, 'Estrela roubada!', 'up'); A.X.play('ok'); st.anim(500, u => { m.position.y += 0.25; if (u >= 1) kill(m); }); return A.wait(200); }
    }
    // ---------- minijogo ----------
    const shut = () => { if (ar) { ar.close(); ar = null; stack(true); } }, open = (S, m) => { if (ar && ar.m.sd === m.sd) return; shut(); try { ar = new AR.Arena(A, S, m, V.cfg.pm); } catch (e) { console.error(e); ar = null; } };
    const rows = (L, f) => `<div class="rk">${L.map((r, i) => f(r, i)).join('')}</div>`;
    async function result(id, out) {
      const d = MM.DEF[id], w = ar && ar.w, grp = d.cat === 'times' || d.cat === 'um', top = out[0][1], u = V.cfg.mode === 'copa' ? 'pts' : A.ic('coins'); const txt = p => { if (!w || d.kind === 'surv' && !grp && !d.score) return ''; const s = MM.live(w, p); return s === 'fora' ? '' : s; }; const dupla = d.cat === 'duplas' ? (out[2][1]===top ? 'Duplas empatadas' : 'Dupla vencedora') : '';
      const win = grp ? out.filter(r => r[1] === top || r[1] >= 900).map(r => A.nm(r[0])) : [];
      A.X.play('ev'); const mine = out.find(r => A.isMine(r[0])); if (mine && mine[3] === 0 && (!grp || top !== 500)) st.confetti(); await A.flash(`<div class="card gm"><h2>${dupla || (grp && top === 500 ? 'Empate' : grp ? (win.length > 1 ? 'Venceram!' : A.esc(win[0]) + ' venceu!') : out[1] && out[1][3] === 0 ? 'Empate no topo' : A.esc(A.nm(out[0][0])) + ' venceu!')}</h2><p class="note">${d.n}</p>${rows(out, ([p, , v, k]) => `<div class="${A.isMine(p) ? 'eu' : ''}"><em>${k + 1}</em>${A.av(p)}<b>${A.esc(A.nm(p))}${txt(p) ? `<small>${txt(p)}</small>` : ''}</b><span>+${v} ${V.cfg.mode === 'copa' ? '<small>pts</small>' : u}</span></div>`)}</div>`, 3300);
      out.forEach(([p, , v]) => { V.pl[p].co += v; }); if (ar) await wipe(shut); podium0();
    }
    const podium0 = () => { if (pod) podium(); };

    return {
      // A decisão de outra pessoa não deve fechar o seletor de item ou de bloco.
      get keep() { return V?.ph.k === 'jt'; },
      all: 1, bob: p => pod ? [] : tk[p] ? [tk[p]] : [], unit: () => '', unitC: () => 'moedas', prize: () => '1º ganha 10 moedas.', free() { shut(); const w = document.querySelector('.wipe'); if (w) w.remove(); }, get arena() { return ar; },
      build(S) {
        V = S; const c = S.cfg, id = c.pm; MP = PM.MAPS[id]; pod = c.mode === 'copa' ? 1 : c.mode === 'vidas' ? 2 : 0; things = {}; stars = []; const [largura,profundidade] = MP.area || [27,19.5]; tb = st.setTable(c, A.light(), largura, profundidade, { bare: 1, none: 1, skin: PS.SK[id] }); B = PS.board(id, tb, st); sg = starGeo(); marks = new T.InstancedMesh(new T.RingGeometry(0.6, 0.98, 28).rotateX(-Math.PI / 2), glow('#ff3b2e', 0.7), MP.X.length); marks.count = 0; marks.frustumCulled = false; tb.add(marks); st.sun.shadow.normalBias = 0.05;
        const cv = document.createElement('canvas'); cv.width = cv.height = 128; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; blk = { cv, tx, m: new T.Mesh(new T.RoundedBoxGeometry(0.95, 0.95, 0.95, 2, 0.12), new T.MeshLambertMaterial({ map: tx, emissive: '#ffffff', emissiveMap: tx, emissiveIntensity: 0.25 })) }; { const g = blk.m.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const n = [N.getX(i), N.getY(i), N.getZ(i)].map(Math.abs), k = n.indexOf(Math.max(...n)), u = k === 0 ? -P.getZ(i) * Math.sign(N.getX(i)) : P.getX(i) * (k === 2 ? Math.sign(N.getZ(i)) : 1), v = k === 1 ? -P.getZ(i) * Math.sign(N.getY(i)) : P.getY(i); U.setXY(i, u / 0.95 + 0.5, v / 0.95 + 0.5); } } blk.m.visible = false; tb.add(blk.m);
        const n = S.pl.length, cs = A.cols(); tk = S.pl.map((_, p) => { const g = st.token(A.look(p), cs[p], TS, 1); g.m.rotation.y = 0.15; tb.add(g); return g; }); cam = { t: [0, 0, 0], az: 0, pit: 0.78, w: 10, d: 6.4, h: 2.4 };
        if (pod) { cols3 = S.pl.map((_, p) => { const m = new T.Mesh(new T.CylinderGeometry(0.72, 0.78, 1, 26).translate(0, 0.5, 0), new T.MeshLambertMaterial({ color: cs[p] })); m.castShadow = m.receiveShadow = true; m.position.set((p - (n - 1) / 2) * 1.75, 1, 15); tb.add(m); tk[p].position.set(m.position.x, 1.4, 15); return m; }); const k = new Kit(); k.add(new T.RoundedBoxGeometry(n * 1.75 + 1, 0.7, 2.6, 2, 0.2), '#ffffff', 0, 0.62, 15).add(new T.RoundedBoxGeometry(n * 1.75 + 1.3, 0.4, 2.9, 2, 0.15), MP.col, 0, 0.32, 15); tb.add(k.mesh()); st.tv = st.tvO = { t: [0, 2.8, 15], az: 0, pit: 0.2, w: Math.max(8, n * 1.75 + 1.4), d: 1.6, h: 5.6, up: 1 }; } else { st.tvO = { t: [0, 0.6, 0.2], az: 0, pit: 0.94, w: largura, d: profundidade, h: 2, up: 1 }; st.tv = cam; }
        st.ticks.push(dt => { const t = performance.now() / 1000; stars.forEach((s, i) => { s.rotation.y = t * 1.8 + i; if (!s.fly && s.n != null) { const q = MP.X[s.n]; s.position.set(q[0], q[2] + 1.75 + Math.sin(t * 2.4 + i) * 0.13, q[1]); } }); marks.material.opacity = 0.45 + Math.sin(t * 6) * 0.3; if (fp >= 0 && tk[fp] && !pod) { const p = tk[fp].position; cam.t = [p.x, Math.max(p.y > 4 ? p.y * 0.6 : p.y, 0) + 0.6, p.z - 0.2]; } for (const k in things) if (things[k].userData.k === 'canhao' && !things[k].aim) things[k].rotation.y += dt * 0.5; });
      },
      sync(S, now) { V = S; if (ar && !(S.ph.m && S.ph.m.sd === ar.m.sd)) shut(); stack(now); if (!pod) { props(now); if (now && !ar) { const m = A.mine()[0]; look(S.jt ? (m != null ? m : -1) : S.turn, 10); if (fp < 0) wide(); } } if (ar) { ar.S = S; } },
      score: (S, p) => { const q = S.pl[p], m = S.cfg.mode, i = A.ic; return m === 'copa' ? `${q.co} <small>pts</small>` : m === 'vidas' ? `${q.hp}${i('heart')}` : m === 'corrida' ? `${Math.min(q.lap + 1, S.cfg.vol)}ª <small>volta</small>` : `${q.st}${i(m === 'pancada' ? 'hand-fist' : 'star')} ${q.co}${i('coins')}`; }, bar: (S, p) => S.cfg.mode === 'copa' || S.cfg.mode === 'vidas' ? -1 : S.pl[p].hp / S.cfg.hp, hold: (S, p) => S.pl[p].it.map(k => A.ic(E.IT[k].ic)).join('') + (S.pl[p].sh ? A.ic('shield') : ''), outT: 'fora',
      res: (S, p) => { const q = S.pl[p], m = S.cfg.mode; return m === 'copa' ? pl(q.co, 'ponto', 'pontos') : m === 'vidas' ? (q.out ? `saiu na rodada ${q.ot}` : pl(q.hp, 'vida', 'vidas')) : m === 'pancada' ? `${pl(q.st, 'nocaute', 'nocautes')}, ${q.dm} de dano` : m === 'corrida' ? pl(q.lap, 'volta', 'voltas') : S.win ? `${q.st}${A.ic('star')} ${q.co}${A.ic('coins')}` : `${pl(q.st, 'estrela', 'estrelas')}, ${pl(q.co, 'moeda', 'moedas')}`; },
      det: (S, p) => { const q = S.pl[p]; return pod ? '' : `<p class="note">Vida ${q.hp} de ${S.cfg.hp}. ${pl(q.mg, 'minijogo vencido', 'minijogos vencidos')}, ${pl(q.ko, 'nocaute', 'nocautes')}, ${pl(q.an, 'casa andada', 'casas andadas')}.</p>${S.torres ? `<p class="note">${pl(q.bl, 'bloco', 'blocos')} · ${S.torres[p] ? 'Torre com ' + pl(S.torres[p][1], 'andar', 'andares') : 'Sem torre'}</p>` : ''}${q.it.length ? `<div class="itl">${q.it.map(k => `<div>${A.ic(E.IT[k].ic)}<span><b>${E.IT[k].n}</b>${E.IT[k].d}</span></div>`).join('')}</div>` : '<p class="note">Sem itens.</p>'}`; },
      roundName: S => S.cfg.mode === 'corrida' || S.cfg.mode === 'vidas' ? `Rodada ${S.round}` : `Rodada ${S.round} de ${S.R}`, info: S => [].concat(E.hasStar(S) ? [['star', `Estrela: ${S.cfg.cost}`]] : S.cfg.mode === 'corrida' ? [['flag-checkered', pl(S.cfg.vol, 'volta', 'voltas')]] : [], S.fin ? [['fire', 'Casas em dobro']] : [], S.hz && S.hz.t > S.round ? [['warning', MP.hz.n + ' vem aí']] : []),
      async play(e) {
        const [, k, p, a, b, c, d, f] = e, P = V.pl[p], X = A.X, W = A.wait;
        if (k === 'blocos') {
          const destaque = p.find(([q]) => A.isMine(q)) || p[0];
          const [q, acao, alvo, casa] = destaque;
          if (casa == null) look(q); else lookAt(at(casa), 9);
          const msg = { erguer: 'ergueu uma torre', subir: 'subiu um andar', mover: 'moveu a torre', saltar: 'ganhou +2 no dado', escapou: 'guardou o bloco', vento: 'perdeu um andar na hélice' };
          A.status(A.nm(q) + ' ' + (acao === 'quebrar' ? 'desmontou um andar de ' + A.nm(alvo) : msg[acao]), q);
          for (const [p, k, x, n, h] of e[2]) {
            if (k !== 'vento' && k !== 'escapou') V.pl[p].bl--;
            if (k === 'saltar' || k === 'escapou') {
              V.pl[p].salto = k === 'saltar';
              if (p === q) F(p, k === 'saltar' ? '+2 no dado' : 'Bloco salvo', 'up');
              continue;
            }
            V.torres[x] = h ? [n, h] : null;
            if (k === 'quebrar') V.pl[p].co += 2;
            st.puff({ v: at(n) });
            // Várias pessoas podem erguer torres vizinhas na mesma jogada.
            if (p === q) {
              const texto = k === 'vento' ? '−1 andar' : k === 'quebrar' ? '+2 moedas' : 'Pedágio ' + 2 * h;
              st.float({ v: at(n).add(V3(0, 1.4, 0)) }, texto, k === 'vento' ? 'dn' : 'up');
            }
          }
          X.play(acao === 'saltar' ? 'fly' : 'hit');
          props(); st.shadow();
          return W(980);
        }
        if (k === 'pedagio') {
          const [q, x, v, n] = p.find(([q, x]) => A.isMine(q) || A.isMine(x)) || p[0];
          lookAt(at(n), 11);
          A.status(`${A.nm(q)} pagou ${pl(v, 'moeda', 'moedas')} a ${A.nm(x)}`, q);
          for (const [pagador, dono, valor, casa] of p) {
            V.pl[pagador].co -= valor; V.pl[dono].co += valor;
            st.coinFly({ v: N3(pagador) }, { v: at(casa).add(V3(0, 1, 0)) }, valor * 2);
          }
          st.float({ v: at(n).add(V3(0, 1.4, 0)) }, pl(v, 'moeda', 'moedas'), A.isMine(q) ? 'dn' : 'up');
          X.play('pay');
          await W(840);
          if (!V.jt) look(q);
          return;
        }
        if (k === 'rodada') { V.round = p; A.status('Rodada ' + p, -1); if (!pod) wide(); X.play('turn'); return W(850); } if (k === 'final') { V.fin = 1; X.play('ev'); return A.ban('fire', 'Reta final!', 'Nas três últimas rodadas, as casas de moeda valem o dobro.', 1500); }
        if (k === 'vez') { V.turn = p; V.ph = { k: 'vez' }; st.bob = [tk[p]]; look(p); A.status(`Vez de ${A.nm(p)}`, p); if (A.isMine(p)) X.play('turn'); return W(480); }
        if (k === 'andam') { if (p.length === 1) { const [q, dd, path] = p[0]; look(q); if (dd) await dice(q, dd); await step(q, path, 1); return W(80); } const me = p.find(m => A.isMine(m[0])); if (me && me[2].length > 2) look(me[0], 13); else wide(); X.play('die'); p.forEach(([q, dd]) => F(q, String(dd.reduce((x, y) => x + y, 0)), '')); await W(560); await Promise.all(p.map(m => step(m[0], m[2], me ? m === me : m === p[0]))); stack(); return W(160); }
        if (k === 'caem') { p.forEach(([q, t, v, o]) => { const Q = V.pl[q]; if (t === 'i') { Q.it.push(v); F(q, E.IT[v].n, 'up'); X.play('card'); } else if (t === 'c') { Q.hp += v; F(q, v ? `+${v} de vida` : 'Vida cheia', 'up'); X.play('up'); } else if (t === 'fonte') { Q.co += 6; if (o !== q && V.pl[o]) V.pl[o].co += 2; sum(q, 6); st.coinFly({ v: at(Q.pos) }, { v: N3(q) }, 10); X.play('coin'); } else { Q.co += v; if (t === 'g') F(q, `Largada +${v}`, 'up'); else sum(q, v); X.play(v < 0 ? 'pay' : 'coin'); if (v > 0 && close(q)) st.coinFly({ v: at(Q.pos) }, { v: N3(q) }, v * 2); } }); if (p.length === 1) A.status(`${A.nm(p[0][0])}: ${{ m: 'ganhou moedas', p: 'perdeu moedas', i: 'ganhou ' + (E.IT[p[0][2]] || {}).n, c: 'se recuperou', g: 'passou na largada', fonte: 'parou na fonte' }[p[0][1]]}`, p[0][0]); return W(820); }
        if (k === 'estrela') { look(p, 7.5, 0.55); P.co -= b; P.st++; const s = stars.find(x => x.n === a) || stars[0]; X.play('ok'); st.coinFly({ v: N3(p) }, { v: at(a).add(V3(0, 1.7, 0)) }, 18); A.status(`${A.nm(p)} comprou uma estrela!`, p); await W(520); if (s) { s.fly = 1; const v0 = s.position.clone(); await st.anim(700, u => { s.position.lerpVectors(v0, N3(p).add(V3(0, 0.9, 0)), ease(u)); s.scale.setScalar(1 + Math.sin(u * Math.PI) * 0.6); }); } st.confetti(); X.play('win'); st.float({ v: N3(p).add(V3(0, 1.2, 0)) }, 'Estrela!', 'up'); tk[p].m.rotation.y = 0; await W(620); if (s) { await st.anim(240, u => s.scale.setScalar(Math.max(0.01, 1 - u))); s.fly = 0; s.visible = false; } return; }
        if (k === 'nova') { const s = stars.find(x => !x.visible) || stars[0]; if (!s) return; const i = stars.indexOf(s); V.star[i] = p; s.n = p; s.visible = true; s.scale.setScalar(0.01); lookAt(at(p), 11); X.play('up'); await W(320); await st.anim(500, u => s.scale.setScalar(Math.max(0.01, bk(u)))); st.puff({ v: at(p).add(V3(0, 1.4, 0)) }); A.status('A estrela apareceu em outro lugar', -1); await W(560); if (!V.jt) look(V.turn); return; }
        if (k === 'semgrana') { A.status(`${A.nm(p)} passou pela estrela sem moedas`, p); X.play('no'); return W(620); } if (k === 'item') { if (!V.jt) look(p); return item(p, a, b, c, d); }
        if (k === 'dano') { P.hp = Math.max(0, P.hp - a); if (V.jt && a) look(p, 11); F(p, `−${a} de vida`, 'dn'); jolt(p); X.play('hit'); if (b >= 0) V.pl[b].dm += a; return W(620); } if (k === 'bloq') { P.sh = 0; F(p, 'Bloqueou!', 'up'); X.play('no'); return W(620); }
        if (k === 'ko') { const g = tk[p], q = pos(f), g0 = g.position.clone(); look(p, 12); P.co -= b; if (a >= 0) { V.pl[a].co += c; V.pl[a].ko++; if (d) V.pl[a].st++; if (d === 2) P.st--; } st.float({ v: N3(p) }, 'NOCAUTE!', 'dn'); X.play('boom'); if (b) st.coinFly({ v: N3(p) }, { v: a >= 0 ? N3(a) : at(P.pos) }, b * 2); g.busy = 1; await st.anim(1050, u => { g.position.set(g0.x + (q.x - g0.x) * u, g0.y + (q.y - g0.y) * u + Math.sin(u * Math.PI) * 6, g0.z + (q.z - g0.z) * u); g.m.rotation.x = u * 19; if (u >= 1) { g.m.rotation.x = 0; g.busy = 0; } }); P.pos = f; P.hp = V.cfg.hp; st.puff({ v: at(f) }); A.status(a >= 0 ? `${A.nm(a)} nocauteou ${A.nm(p)}` : `${A.nm(p)} foi a nocaute`, p); stack(); return W(420); }
        if (k === 'empurra') { P.pos = a; const g = tk[p]; X.play('whoosh'); await st.hop(g, pos(a), 420, b ? 3.5 : 1, 0); return stack(); } if (k === 'arapuca') { V.tr = V.tr.filter(t => t[1] !== b); props(); look(p); if (a === 'mina') { boom(N3(p).add(V3(0, -1, 0)), '#ffd6ec'); A.status(`${A.nm(p)} pisou na torta-bomba de ${A.nm(c)}`, p); } else { X.play('fly'); const g = tk[p].m; A.status(`${A.nm(p)} escorregou na casca de ${A.nm(c)}`, p); await st.anim(520, u => { g.rotation.z = u * TAU; g.position.y = tk[p].y0 + Math.sin(u * Math.PI) * 0.8; if (u >= 1) g.rotation.z = 0; }); } return W(420); }
        if (k === 'espinho') { A.status(`${A.nm(p)} caiu nos espinhos`, p); X.play('bad'); const q = pos(P.pos), m = new T.Mesh((geo.sp = geo.sp || (() => { const z = new Kit(); for (let i = 0; i < 9; i++) z.cone(0.12, 0.6, '#cfd3de', (i % 3 - 1) * 0.42, 0, Math.floor(i / 3) * 0.42 - 0.42, 6); return z.geo(); })()), MAT()); m.userData.keep = 1; st.world.add(m); await st.anim(460, u => { m.position.set(q.x, q.y - 0.6 + Math.sin(Math.min(1, u * 2.4) * Math.PI / 2) * 0.6, q.z); if (u >= 1) kill(m); }); return; }
        if (k === 'liga') { A.status(`${A.nm(p)}: ${MP.ln[0]}!`, p); const g = tk[p]; P.co += 2; look(p, 12); X.play('fly'); if (B.ride) { const r = B.ride, inv = MP.lk && Object.keys(MP.lk).map(Number)[0] !== a; r.m.busy = 1; g.busy = 1; const v = V3(0, 0, 0), y0 = g.position.y; await st.anim(240, u => { r.c.getPoint(inv ? 1 : 0, v); r.m.position.copy(v); g.position.y = y0 + u * 1.9; }); await st.anim(1000, u => { r.c.getPoint(inv ? 1 - ease(u) : ease(u), v); r.m.position.copy(v); g.position.set(v.x, v.y - 1.15, v.z); }); P.pos = b; const q = pos(b), y1 = g.position.y; await st.anim(240, u => { g.position.set(v.x + (q.x - v.x) * u, y1 + (q.y - y1) * u, v.z + (q.z - v.z) * u); if (u >= 1) g.busy = r.m.busy = 0; }); } else { g.busy = 1; const up = V.cfg.pm === 'vulcao'; if (up) { const c1 = new T.CatmullRomCurve3([g.position.clone(), g.position.clone().lerp(at(b), 0.5).setY(9), at(b)]); boom(at(a), '#ffffff'); g.busy = 0; await st.ride(g, c1, 1150); } else { await st.anim(420, u => { g.scale.setScalar(Math.max(0.01, 1 - u)); g.m.rotation.y = u * 14; }); const q = pos(b); g.position.set(q.x, q.y, q.z); await W(200); X.play('up'); await st.anim(420, u => { g.scale.setScalar(Math.max(0.01, bk(u))); g.m.rotation.y = (1 - u) * 9 + 0.15; }); g.busy = 0; } P.pos = b; st.puff({ v: at(b) }); } return stack(); }
        if (k === 'fx') { const n = E.FX[a]; X.play('card'); look(p); if (['pix', 'boleto', 'vaquinha', 'dobro'].includes(a)) { P.co += b; if (a === 'vaquinha') E.foes(V, p).forEach(y => { V.pl[y].co = Math.max(0, V.pl[y].co - 2); }); sum(p, b); } if (a === 'chuva') V.pl.forEach((q, i) => { q.co += 4; sum(i, 4); }); if (a === 'benzeu') { P.hp = V.cfg.hp; P.sh = 1; } const pr = A.ban({ pix: 'coins', boleto: 'warning', vaquinha: 'hand-coins', carona: 'taxi', troca: 'swap', presente: 'gift', benzeu: 'sparkle', chuva: 'cloud-rain', marimbondo: 'bug', mudou: 'star', dobro: 'coins', furto: 'hand-grabbing' }[a], `${A.nm(p)}: ${n[0]}`, n[1], 1900); if (a === 'carona') { P.pos = b; await st.hop(tk[p], pos(b), 700, 4); } if (a === 'troca') { const t = P.pos; await swap(p, c, V.pl[c].pos, t); } if (a === 'furto') { take(c, b); P.it.push(b); } if (a === 'mudou') { V.star[0] = b; props(); } await pr; return stack(); }
        if (k === 'trombada') { A.status(`${A.nm(p)} trombou em ${A.nm(a)}`, p); X.play('hit'); jolt(a); return W(480); } if (k === 'comprou') { P.co -= b; P.it.push(a); if (c >= 0 && c !== p) V.pl[c].co += 3; F(p, E.IT[a].n, 'up'); A.status(`${A.nm(p)} comprou ${E.IT[a].n}`, p); X.play('buy'); return W(640); }
        if (k === 'obra') { V.ob.push([a, b, p]); const at0 = a === 'ponte' ? at(MP.sl[b][0]).lerp(at(MP.sl[b][1]), 0.5) : at(b); lookAt(at0, a === 'ponte' ? 12 : 9); A.status(`${A.nm(p)} construiu: ${E.OB[a].n}`, p); X.play('hit'); await W(300); X.play('hit'); st.puff({ v: at0 }); props(); await W(420); X.play('up'); st.float({ v: at0.clone().add(V3(0, 1.4, 0)) }, E.OB[a].n, 'up'); await W(800); if (!V.jt) look(V.turn); return; }
        if (k === 'duelo') { look(p); X.play('ev'); return A.flash(`<div class="ban vs">${A.av(p)}<div><h2>Duelo!</h2><p>${A.esc(A.nm(p))} contra ${A.esc(A.nm(a))}, valendo ${pl(b, 'moeda', 'moedas')}</p></div>${A.av(a)}</div>`, 1300); }
        if (k === 'canhao') { const m = Object.values(things).find(x => x.userData.k === 'canhao' && x.userData.n === p), s = m ? m.position.clone().add(V3(0, 0.9, 0)) : at(p), t = N3(a).add(V3(0, -0.9, 0)), bl = new T.Mesh(new T.SphereGeometry(0.28, 12, 9), new T.MeshLambertMaterial({ color: '#2f2a3a' })); look(a, 13); if (m) { m.aim = 1; m.rotation.y = Math.atan2(t.x - s.x, t.z - s.z); } A.status(`O canhão de ${A.nm(b)} mirou em ${A.nm(a)}`, b); await W(260); X.play('boom'); st.world.add(bl); await st.anim(420, u => { bl.position.lerpVectors(s, t, u); bl.position.y += Math.sin(u * Math.PI) * 1.8; }); st.world.remove(bl); boom(t); if (m) m.aim = 0; return W(120); }
        if (k === 'aviso') { wide(); X.play('no'); const S = A.now(); if (S && S.hz) V.hz = JSON.parse(JSON.stringify(S.hz)); props(); return A.ban('warning', `Vem aí: ${MP.hz.n}!`, `Na próxima rodada. ${MP.hz.d}`, 1500); }
        if (k === 'perigo') {
          wide();
          const lugares = V.hz?.z || [], z = p;
          V.hz = null;
          X.play(z === 'expresso' || z === 'gelo' ? 'whoosh' : 'boom');
          const icone = MP.hz.ic || { vento:'wind', onda:'waves', lava:'fire', fantasma:'ghost', grav:'planet', esteira:'gear-six' }[z];
          const alvos = a.length ? a.map(q => A.nm(q)).join(', ') + (a.length > 1 ? ' foram pegos.' : ' foi pego.') :
            z === 'fantasma' ? 'Ele escolhe os mais ricos.' : 'Todo mundo escapou.';
          A.ban(icone, MP.hz.n + '!', alvos, 1850);
          if (MP.hz.ic) await efeitoTrilha(z, lugares);
          else await hazard(z);
          props();
          return;
        }
        if (k === 'assombra') { const g = Math.min(V.pl[p].co, a); V.pl[p].co -= g; look(p); if (a) { sum(p, -a); st.coinFly({ v: N3(p) }, { v: N3(p).add(V3(0, 5, 0)) }, a); } X.play('bad'); A.status(`O fantasma levou ${pl(a, 'moeda', 'moedas')} de ${A.nm(p)}`, p); await W(620); if (c != null) { wide(); A.status(`${A.nm(b)} e ${A.nm(c)} trocaram de lugar`, b); await swap(b, c, V.pl[c].pos, V.pl[b].pos); } return stack(); }
        if (k === 'voto') { if (!pod) wide(); return W(280); } if (k === 'br') { const S = A.now(), m = S && S.ph.m; if (m && !(ar && ar.m.sd === m.sd)) await wipe(() => open(S, m)); return; } if (k === 'mg') { if (ar) ar.start(); return; }
        if (k === 'mgr') return result(p, a); if (k === 'dlr') { if (p >= 0) { const v = Math.min(b, V.pl[a].co); V.pl[a].co -= v; V.pl[p].co += v; } X.play('ev'); await A.flash(`<div class="ban">${p >= 0 ? A.av(p) : A.ic('scales')}<div><h2>${p >= 0 ? A.esc(A.nm(p)) + ' venceu o duelo!' : 'Duelo empatado'}</h2><p>${p >= 0 ? `Levou ${pl(b, 'moeda', 'moedas')} de ${A.esc(A.nm(a))}.` : 'Ninguém perde moedas.'}</p></div></div>`, 1800); if (ar) await wipe(shut); return; }
        if (k === 'vida') { p.forEach(q => { V.pl[q].hp--; F(q, '−1 vida', 'dn'); jolt(q); }); X.play('bad'); podium(); return W(1000); } if (k === 'fora') { P.out = 1; X.play('boom'); const g = tk[p]; st.float({ v: N3(p) }, 'Fora!', 'dn'); await st.anim(700, u => { g.position.y += 0.02 + u * 0.35; g.m.rotation.x = u * 9; if (u >= 1) g.visible = false; }); podium(); return; }
        if (k === 'bonus') { a.forEach(q => { V.pl[q].st++; }); X.play('up'); look(a[0], 8, 0.6); st.confetti(); return A.flash(`<div class="ban">${A.av(a[0])}<div><h2>Estrela bônus: ${E.BON[p][0]}</h2><p>${a.map(q => A.esc(A.nm(q))).join(' e ')}: ${E.BON[p][1]}.</p></div></div>`, 1900); }
      },
      after() { podium0(); },
      // telas que a própria vista comanda
      live(S, h) {
        if (h.k !== 'br' && h.k !== 'mg') { if (ar) shut(); return false; } open(S, h.m); if (!ar) return false; ar.S = S; const m = A.mine(), z = m.length && A.seat(m[0]).afk; let b = ar.box.querySelector('.bk'); if (z && !b) { b = document.createElement('button'); b.className = 'btn p s bk'; b.textContent = 'Voltei'; b.onclick = () => { A.back(); b.remove(); }; ar.box.appendChild(b); } else if (!z && b) b.remove();
        if (h.k === 'br') { if (!ar.bf) ar.brief(L => L.forEach(p => A.act({ t: 'ok', p }))); ar.ready(h); } else ar.start(); return true;
      },
      ask(S, h, p) {
        const q = S.pl[p], me = A.mine().length > 1 ? A.nm(p) + ', sua vez' : null, I = E.IT, sd = !E.hasStar(S) ? 0 : S.star.includes(q.pos) ? 1 + Math.min(...PM.next(MP, q.pos, S.ob).map(n => E.starD(S, n))) : E.starD(S, q.pos), tip = E.hasStar(S) ? `${sd > 900 ? 'A estrela' : `Estrela a ${pl(sd, 'casa', 'casas')}`}. ${q.co < S.cfg.cost ? `Faltam ${pl(S.cfg.cost - q.co, 'moeda', 'moedas')}.` : 'Você já pode comprar!'}` : S.cfg.mode === 'pancada' ? 'Cada nocaute vale uma estrela.' : S.cfg.mode === 'corrida' ? `${PM.dist(MP, 0, S.ob)[q.pos] || 32} casas até a largada.${q.bn ? ` Impulso de +${q.bn}.` : ''}` : ''; st.onRay = r => tile(r, S); if (!pod && h.k !== 'voto') look(p);
        if (h.k === 'voto') { A.panel(A.head(p, me || 'Qual minijogo?', 'O mais votado ganha.') + `<div class="vt">${h.o.map((g, i) => `<button data-c="${i}">${A.ic(MM.DEF[g].ic)}<b>${MM.DEF[g].n}</b></button>`).join('')}</div>`); return A.$$('.vt button').forEach(b => { b.onclick = () => { A.X.play('tap'); A.act({ t: 'voto', c: +b.dataset.c, p }); A.done('Esperando os outros votos'); }; }); }
        if (h.k === 'rota') {
          const o = h.o;
          const opcoes = o.map((n, i) => {
            const trecho = E.trecho(S, p, n, h.r), ponte = i && MP.sl.some(([a, b]) => q.pos === a && n === b);
            const dest = E.hasStar(S) ? 'Estrela em ' + (E.starD(S, n) + 1) : 'Largada em ' + (PM.dist(MP, 0, S.ob)[n] + 1);
            const aviso = trecho.taxa ? 'Pedágio de ' + trecho.taxa : trecho.aviso ? MP.hz.n : '';
            const fim = trecho.n == null ? 'Nova escolha' : { m: 'Ganha moedas', p: 'Perde moedas', x: 'Espinhos', i: 'Presente', d: 'Duelo', e: MP.ln[0], c: 'Cura', l: 'Loja', g: 'Largada', s: 'Surpresa', o: 'Obra' }[E.at(S, trecho.n)] || E.OB[E.at(S, trecho.n)]?.n;
            return `<button class="btn" data-n="${n}" style="--c:${i ? '#ffc928' : '#1f7ae0'}">
              ${A.ic(ponte ? 'bridge' : i ? 'signpost' : 'path')}<b>${ponte ? 'Ponte' : i ? 'Atalho' : 'Principal'}</b>
              <small>${dest}</small><small>${fim}</small>${aviso ? '<small class="ptRisco">' + aviso + '</small>' : ''}</button>`;
          });
          A.panel(A.head(p, `Faltam ${pl(h.r, 'casa', 'casas')}. Por onde?`, tip) + '<div class="row two ptRotas">' + opcoes.join('') + '</div>');
          look(p, 13); st.spots(o.map(n => ({ ...pos(n), w: 1.5, h: 1.3 })));
          const go = n => { st.spots([]); A.X.play('tap'); A.act({ t: 'rota', n, p }); A.done('Andando'); };
          st.onRay = r => { for (const n of o) { const x = st.hit(r, MP.X[n][2]); if (x && hyp(x.x - MP.X[n][0], x.z - MP.X[n][1]) < 1.1) return go(n); } };
          return A.$$('.two button').forEach(b => { b.onclick = () => go(+b.dataset.n); });
        }
        if (h.k === 'esc') {
          const [k, L, ow] = h.o[p], send = c => { A.X.play('tap'); st.spots([]); A.act({ t: 'esc', c, p }); A.done(S.jt ? 'Esperando os outros' : 'Só um instante…'); };
          if (k === 'loja') { A.panel(A.head(p, ow >= 0 && ow !== p ? `Barraca de ${A.nm(ow)}` : 'Loja', `Você tem ${pl(q.co, 'moeda', 'moedas')} e ${pl(q.it.length, 'item', 'itens')} de 3.`) + `<div class="itl sh">${L.map((x, i) => `<button data-c="${i}" ${I[x].c > q.co ? 'disabled' : ''}>${A.ic(I[x].ic)}<span><b>${I[x].n}</b>${I[x].d}</span><em>${I[x].c}</em></button>`).join('')}</div><button class="btn" data-c="-1">Só olhando</button>`); }
          if (k === 'obra') A.panel(A.head(p, 'O que construir aqui?', 'Fica no mapa até o fim da partida.') + `<div class="itl sh">${L.map(([x], i) => `<button data-c="${i}">${A.ic(E.OB[x].ic)}<span><b>${E.OB[x].n}</b>${E.OB[x].d}</span></button>`).join('')}</div>`); if (k === 'duelo') A.panel(A.head(p, 'Quem você desafia?', `Vale até 10 moedas, num minijogo só de vocês dois.`) + `<div class="tg">${L.map((x, i) => `<button data-c="${i}">${A.av(x)}<b>${A.esc(A.nm(x))}</b><small>${pl(S.pl[x].co, 'moeda', 'moedas')}</small></button>`).join('')}</div>`);
          return A.$$('#pan [data-c]').forEach(b => { b.onclick = () => send(+b.dataset.c); });
        }
        // A seleção do bloco só é confirmada ao rolar. Até lá, pode trocar ou cancelar.
        const jt = h.k === 'jt', ch = { it: -1, q: -1, n: 0, r: S.cfg.mode === 'pancada' ? 1 : 0, b: '' }, used = !jt && h.u;
        const obras = E.blocos(S, p);
        const abrirBlocos = () => {
          st.spots(obras.filter(o => o.n != null).map(o => ({ ...pos(o.n), w: 1.4, h: 1.3 })));
          const opcoes = obras.map(o => {
            const [ic, nome] = ACAO[o.k], alvo = S.torres[o.x];
            const local = o.d ? 'A ' + pl(o.d, 'casa', 'casas') : 'Aqui';
            const texto = o.k === 'quebrar' ? `Torre de ${A.esc(A.nm(o.x))} · +2 moedas` :
              o.k === 'subir' ? `Pedágio sobe para ${2 * (alvo[1] + 1)} moedas` :
              o.k === 'saltar' ? 'Ande mais duas casas' :
              `${local} · cobre ${alvo ? E.tarifa(S, p) : 2} moedas`;
            const risco = MP.id === 'blocos' && o.k !== 'quebrar' && S.hz?.z.includes(o.n);
            return `<button data-b="${o.k}"><b>${A.ic(ic)}${nome}</b><small>${texto}${risco ? ' · ⚠ Hélice' : ''}</small></button>`;
          });
          A.panel(A.head(p, pl(q.bl, 'bloco', 'blocos'), 'Use um bloco ou um item por vez. Cada rival paga só a primeira torre do caminho.') +
            '<div class="ptAcoes">' + opcoes.join('') + '</div><button id="ptVoltar" class="btn s">Voltar</button>');
          A.$('#ptVoltar').onclick = main;
          A.$$('.ptAcoes button').forEach(b => {
            b.onclick = () => {
              A.X.play('tap'); ch.b = b.dataset.b; ch.it = -1;
              main();
            };
          });
        };
        const main = () => {
          const obra = obras.find(o => o.k === ch.b);
          st.spots(obra?.n != null ? [{ ...pos(obra.n), w: 1.5, h: 1.4 }] : []);
          if (obra?.n != null) lookAt(at(obra.n), 9); else look(p);
          const curto = q.it.length >= 3 && S.torres && !used;
          const inv = q.it.map((x, i) => {
            const no = used || (I[x].tg ? !E.targets(S, p, x).length : !E.usable(S, p, x, -1));
            return `<button data-i="${i}" aria-label="${I[x].n}" aria-pressed="${ch.it === i}" ${no ? 'class="no"' : ''}>${A.ic(I[x].ic)}<span>${curto ? I[x].n.split(/[ -]/)[0] : I[x].n}</span></button>`;
          });
          if (S.torres && !used) inv.unshift(`<button data-blocos aria-pressed="${!!obra}" ${q.bl ? '' : 'disabled'}>
            ${A.ic(obra ? ACAO[obra.k][0] : 'stack')}<span>${obra ? 'Cancelar' : pl(q.bl, 'bloco', 'blocos')}</span></button>`);
          const rotas = S.cfg.mode === 'pancada' ? [] : [[E.hasStar(S) ? 'Estrela' : 'Largada', 0]];
          rotas.push(['Principal', 1], ['Atalho', 2]);
          let fork = false, n = q.pos;
          const passos = (ch.it >= 0 && q.it[ch.it] === 'turbo' ? 2 : 1) * S.cfg.dado + (q.bn || 0) + (ch.b === 'saltar' ? 2 : 0);
          for (let i = 0; jt && i < passos; i++) {
            const o = PM.next(MP, n, S.ob);
            if (o.length > 1) { fork = true; break; }
            n = o[0];
          }
          A.panel(A.head(p, me || (used ? 'Agora é o dado' : 'Sua vez'), tip) +
            (inv.length ? '<div class="its ptPecas">' + inv.join('') + '</div>' : '') +
            (fork ? `<div class="seg rt">${rotas.map(([t, i]) => `<button data-r="${i}" aria-pressed="${ch.r === i}">${t}</button>`).join('')}</div>` : '') + A.roll());
          const roll = A.$('#roll');
          if (ch.it >= 0) roll.querySelector('span').innerHTML = A.ic(I[q.it[ch.it]].ic) + 'Usar e rolar';
          if (obra) roll.querySelector('span').innerHTML = A.ic('dice-five') + ({ subir: 'Reforçar', erguer: 'Erguer', mover: 'Mover', quebrar: 'Quebrar', saltar: '+2' })[obra.k] + ' e rolar';
          const bb = A.$('#pan [data-blocos]');
          if (bb) bb.onclick = () => {
            A.X.play('tap');
            if (!obra) return abrirBlocos();
            ch.b = ''; main();
          };
          A.$$('.its [data-i]').forEach(b => {
            b.onclick = () => {
              A.X.play('tap');
              const i = +b.dataset.i;
              if (ch.it === i) { ch.it = -1; return main(); }
              sub(i);
            };
          });
          A.$$('.rt button').forEach(b => {
            b.onclick = () => { ch.r = +b.dataset.r; A.X.play('tap'); A.$$('.rt button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
          });
          roll.onclick = () => {
            A.X.play('tap'); st.spots([]);
            if (jt) { A.act({ t: 'jt', p, ...ch }); A.done('Esperando os outros'); }
            else { A.act({ t: 'go', p, b: ch.b }); A.done('Rolando'); }
          };
          A.fit();
        };
        const sub = i => { const x = q.it[i], T1 = E.targets(S, p, x), ok = !used && (I[x].tg ? T1.length : E.usable(S, p, x, -1)), use = (t, n) => { if (jt) { ch.b = ''; ch.it = i; ch.q = t; ch.n = n; return main(); } A.X.play('tap'); st.spots([]); A.act({ t: 'it', i, q: t, n, p }); A.done('Usando ' + I[x].n); };
          A.panel(`<div class="st"><span class="av" style="background:var(--ink)">${A.ic(I[x].ic)}</span><div style="flex:1"><h3>${I[x].n}</h3><p>${I[x].d}</p></div></div>` + (!ok ? `<p class="note">${used ? 'Só dá para usar um item por vez.' : I[x].tg === 'perto' ? 'Ninguém por perto agora.' : x === 'urubu' ? 'Precisa de 15 moedas e de alguém com estrela.' : x === 'pastel' ? 'Sua vida já está cheia.' : 'Não dá para usar agora.'}</p>` : I[x].tg ? `<div class="tg">${T1.map(t => `<button data-t="${t}">${A.av(t)}<b>${A.esc(A.nm(t))}</b><small>${E.hasStar(S) ? S.pl[t].st + A.ic('star') + ' ' : ''}${S.pl[t].hp}${A.ic('heart')}</small></button>`).join('')}</div>` : I[x].num ? `<div class="nn">${Array.from({ length: S.cfg.dado }, (_, n) => `<button data-n="${n + 1}">${n + 1}</button>`).join('')}</div>` : `<button class="btn p" id="us">${jt ? 'Escolher' : 'Usar agora'}</button>`) + '<button class="btn s" id="vl">Voltar</button>'); A.fit();
          if (ok && I[x].tg) { wide(); st.spots(T1.map(t => ({ x: tk[t].position.x, y: tk[t].position.y, z: tk[t].position.z, w: 1.6, h: 2.2 }))); } A.$('#vl').onclick = () => { A.X.play('tap'); main(); }; if (A.$('#us')) A.$('#us').onclick = () => use(-1, 0); A.$$('.tg button').forEach(b => { b.onclick = () => use(+b.dataset.t, 0); }); A.$$('.nn button').forEach(b => { b.onclick = () => use(-1, +b.dataset.n); }); };
        main();
      },
      idle: (S, h) => h.k === 'rota' ? 'escolhe o caminho' : h.k === 'esc' ? 'está decidindo' : 'vai jogar',
    };
    // o que a casa tocada faz
    function tile(r, S) { let b = -1, bd = 0.95; MP.X.forEach((q, i) => { const x = st.hit(r, q[2]); if (!x) return; const d = hyp(x.x - q[0], x.z - q[1]); if (d < bd) { bd = d; b = i; } }); if (b >= 0) {
        const x = E.terreno(S, b);
        const nome = E.at(S, b) === 'e' ? `${MP.ln[0]} · ${MP.ln[1]}` : TD[E.at(S, b)];
        A.toast(nome + (x < 0 ? '' : ` Torre de ${A.nm(x)} · pedágio de ${E.tarifa(S, x)} moedas.`));
      }
    }
    // O efeito percorre apenas a trilha avisada na rodada anterior. Uma malha
    // instanciada por efeito evita multiplicar as chamadas de desenho no celular.
    async function efeitoTrilha(tipo, indices) {
      const trilha = indices.map(at);
      if (!trilha.length || (tipo === 'expresso' && trilha.length < 2) || matchMedia('(prefers-reduced-motion: reduce)').matches) return A.wait(1300);
      const trem = tipo === 'expresso', gelo = tipo === 'gelo', agua = tipo === 'mare';
      const cores = { mare:'#64dfff', gelo:'#cefaff', espinhos:'#ffed9f', cipos:'#93ed69', expresso:'#fff' };
      const quantidade = trem ? 3 : agua ? 4 : gelo ? 3 : 5;
      const geo = trem ? new Kit().box(1.6,.85,1.18,'#eece52',0,.57,0)
        .box(1.63,.37,1.21,'#30205e',0,.69,0).box(1.55,.18,1.08,'#fff',0,1.04,0)
        .box(.13,.15,.78,'#fff',.8,.36,0).geo()
        : gelo ? new T.OctahedronGeometry(.35) : agua ? new T.SphereGeometry(.45,8,5)
        : tipo === 'cipos' ? new T.TorusGeometry(.51,.07,5,12) : new T.ConeGeometry(.2,1.55,6);
      const mat = new T.MeshLambertMaterial({ color:cores[tipo], vertexColors:trem });
      const mesh = new T.InstancedMesh(geo,mat,trem ? quantidade : quantidade*trilha.length);
      mesh.frustumCulled = false;
      const o = new T.Object3D();
      st.world.add(mesh);
      try {
        await st.anim(1450, u => {
          for (let i = 0; i < mesh.count; i++) {
            const a = i % quantidade, j = Math.floor(i / quantidade), p = trilha[j];
            const fase = a * TAU / quantidade, s = Math.sin(Math.PI * u);
            if (trem) {
              const pos = u * (trilha.length + 1) - a * .85;
              const t = Math.min(trilha.length-2,Math.max(0,Math.floor(pos)));
              const inicio = trilha[t], fim = trilha[t+1];
              o.position.lerpVectors(inicio,fim,pos-t);
              o.rotation.set(0,Math.atan2(inicio.z-fim.z,fim.x-inicio.x),0);
              o.scale.setScalar(Math.max(0,Math.min(1,pos+1,trilha.length-pos)));
            } else if (tipo === 'cipos') {
              o.position.set(p.x + Math.sin(fase+u*6)*.22,p.y+.12+s*(.45*a+.3),p.z);
              o.rotation.set(1.57,.15*Math.cos(fase+u*10),0);
              o.scale.setScalar((1.3-a*.11)*s);
            } else {
              const r = agua ? .6 : .48;
              const h = agua ? .2 + .6*Math.sin(j+u*9+fase) : gelo ? .9+Math.sin(u*8+fase)*.55 : .6;
              o.position.set(p.x + r*Math.cos(fase), p.y + s*(h+.42), p.z + r*Math.sin(fase));
              o.scale.set(s, s*(gelo ? 2 : 1), s);
              o.rotation.set(0,fase,(gelo ? .35 : .6)*s);
            }
            o.updateMatrix();
            mesh.setMatrixAt(i,o.matrix);
          }
          mesh.instanceMatrix.needsUpdate = true;
        });
      } finally {
        st.world.remove(mesh);
        mesh.dispose(); geo.dispose(); mat.dispose();
      }
    }
    async function hazard(z) {
      const o = new T.Object3D(); if (z === 'lava') { const L = Array.from({ length: 10 }, (_, i) => [mesh('mina', 0.01), i]); L.forEach(([m]) => { m.geometry = geo.rk = geo.rk || new Kit().ico(0.5, '#5b2f2a', 0, 0, 0).ico(0.36, '#ff8a3c', 0.12, 0.12, 0.1).geo(); m.scale.setScalar(1.1); }); const t = L.map((_, i) => at((i * 7 + 3) % MP.X.length)), s = V3(-0.5, 4, 0.2); await st.anim(1100, u => L.forEach(([m, i]) => { m.position.lerpVectors(s, t[i], u); m.position.y += Math.sin(u * Math.PI) * 6; m.rotation.x = u * 9 + i; })); L.forEach(([m]) => { st.puff({ v: m.position }); kill(m); }); return A.wait(500); }
      if (z === 'onda') { const m = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 26, 14, 1, false).rotateZ(Math.PI / 2), new T.MeshLambertMaterial({ color: '#4cc3ea', transparent: true, opacity: 0.8 })); st.world.add(m); await st.anim(1500, u => { m.position.set(0, -0.6 + Math.sin(u * Math.PI) * 1, 15 - Math.sin(u * Math.PI) * 9.5); m.rotation.x = -u * 6; }); st.world.remove(m); return; }
      if (z === 'vento' || z === 'esteira' || z === 'grav') { const n = 26, I = new T.InstancedMesh(new T.BoxGeometry(1.7, 0.05, 0.05), glow(z === 'grav' ? '#7af0ff' : '#ffffff', 0.7), n), R = Array.from({ length: n }, () => [Math.random() * 26 - 13, Math.random() * 4 + 1.5, Math.random() * 18 - 9]); I.frustumCulled = false; st.world.add(I); await st.anim(1500, u => { R.forEach((q, i) => { if (z === 'grav') { o.position.set(q[0], q[1] + u * 9 - 3, q[2]); o.rotation.set(0, 0, 1.57); } else { o.position.set(((q[0] + u * 44 + 13) % 26) - 13, q[1], q[2]); o.rotation.set(0, 0, 0); } o.scale.setScalar(Math.sin(u * Math.PI)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.instanceMatrix.needsUpdate = true; }); st.world.remove(I); I.dispose(); return; }
      if (z === 'fantasma') { const m = new T.Mesh(new Kit().sph(0.8, '#ffffff', 0, 0.6, 0, 1, 1.1, 1, 16).cyl(0.8, 0.95, 0.9, '#ffffff', 0, -0.4, 0, 16).sph(0.13, '#2b1a2e', 0.26, 0.75, 0.7, 1, 1.4, 0.6).sph(0.13, '#2b1a2e', -0.26, 0.75, 0.7, 1, 1.4, 0.6).sph(0.14, '#2b1a2e', 0, 0.42, 0.74, 1, 1.3, 0.6).geo(), new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.85 })); st.world.add(m); await st.anim(1600, u => { m.position.set(Math.sin(u * 7) * 6, 4 + Math.sin(u * 12) * 0.6, 2 + Math.cos(u * 7) * 5); m.rotation.y = u * 7 + 1; m.scale.setScalar(1.8 * Math.sin(u * Math.PI)); }); st.world.remove(m); }
    }
  };
  HOWTO.party = [['dice-five', 'Ande pelo tabuleiro', 'Use um item, role o dado e escolha o caminho nas bifurcações. Azul dá moedas, vermelha tira, presente dá item.'], ['stack', 'Torres de blocos', 'Na Vila, use um bloco no lugar do item. Erga, mova ou aumente sua torre até três andares. Rivais pagam duas moedas por andar na primeira torre do caminho.'],
    ['map-trifold', 'Escolha o percurso', 'Na aba Mapa, compare os trajetos e ajuste as rodadas. A área marcada em vermelho mostra onde o evento vai acontecer na próxima rodada.'],
    ['hammer', 'Desmonte a concorrência', 'Quebre um andar rival até seis casas à frente para ganhar duas moedas. Ou use o bloco para andar mais duas casas. Você ganha outro a cada duas rodadas, até três.'],
    ['star', 'Compre estrelas', 'Passou pela estrela com moedas, é sua. Ela muda de lugar. Quem tiver mais no fim vence.'], ['hand-fist', 'Itens e nocaute', 'Luva, rojão, bigorna, torta-bomba e outros. Zerou a vida: perde moedas e volta para uma casa de cura.'], ['game-controller', 'Minijogos em tempo real', `São ${MM.ORD.length} provas. No celular, alavanca na esquerda e botões na direita. No teclado, WASD ou setas, Espaço e E. Controle também funciona.`]];
})(self);
