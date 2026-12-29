/* Rolê — cena: tabuleiro, câmera, dados, peões e efeitos. */
(function (root) {
  'use strict';
  const T = root.THREE, E = root.RMEngine, M = root.RMMaps, Sc = root.RMScenery, IC = root.RMIcons, Ch = root.RMChars, C = c => new T.Color(c);
  // BD = tabuleiro em uso; H = metade do lado; P = casas por lado (contando um canto)
  let BD = M.board(40), P = BD.P, H = 6.1; const K = 1.6, MIN = 40, TOP = 0.1, INK = '#2b1a2e';
  const LIGHT = {
    dia: { sky: ['#3fa9e8', '#a6def6', '#e9f8fb'], fog: '#c9ecf7', sun: '#fff3dc', si: 2.7, pos: [6, 11, 5], hs: '#dff3ff', hg: '#8fae7a', hi: 1.75, glow: '#5b7892', ex: 1 },
    tarde: { sky: ['#4a5fb5', '#f28f7a', '#ffd9a0'], fog: '#f6b998', sun: '#ffb27a', si: 2.9, pos: [-9, 5.5, 5], hs: '#ffd7c4', hg: '#a2766f', hi: 1.45, glow: '#ffe08a', ex: 1 },
    noite: { sky: ['#0c1440', '#28357e', '#6a6fb8'], fog: '#39428a', sun: '#c9d4ff', si: 1.7, pos: [-6, 10, 4], hs: '#a3aeea', hg: '#5a5078', hi: 1.75, glow: '#ffdc7a', ex: 1.05 },
  };
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out3 = t => 1 - Math.pow(1 - t, 3), back = t => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const lerpAng = (a, b, t) => { let d = (b - a) % 6.28318; if (d > Math.PI) d -= 6.28318; if (d < -Math.PI) d += 6.28318; return a + d * t; };
  const fmt = v => v >= 1000 ? (Math.round(v / 10) / 100).toLocaleString('pt-BR') + ' mi' : v + ' mil';
  const icon = (() => { const c = {}; return n => c[n] || (c[n] = new Path2D(IC[n] || '')); })();

  const side = i => Math.floor(i / P), useBoard = n => { BD = M.board(n); P = BD.P; H = K + (P - 1) / 2; };
  // posição no mundo: lado s (0 = frente), coordenadas locais (x para a direita, z para fora)
  const rot = (x, z, s) => { const c = [1, 0, -1, 0][s], n = [0, -1, 0, 1][s]; return [x * c + z * n, -x * n + z * c]; };
  const local = i => { const k = i % P; return k ? [H - K - (k - 0.5), H - K / 2] : [H - K / 2, H - K / 2]; };
  const tileXZ = (i, dx = 0, dz = 0) => { const [x, z] = local(i); return rot(x + dx, z + dz, side(i)); };

  // Safari e WebViews mais antigos podem ter WebGL 2 sem o roundRect do Canvas.
  // As artes do jogo usam raios circulares, iguais ou um por canto.
  const proto2d = root.CanvasRenderingContext2D?.prototype;
  if (proto2d && !proto2d.roundRect) Object.defineProperty(proto2d, 'roundRect', {
    configurable: true, writable: true,
    value(x, y, w, h, raio = 0) {
      const [a, b = a, c = a, d = b] = (Array.isArray(raio) ? raio : [raio]).map(r => Math.min(r, w / 2, h / 2));
      this.moveTo(x + a, y);
      this.arcTo(x + w, y, x + w, y + h, b);
      this.arcTo(x + w, y + h, x, y + h, c);
      this.arcTo(x, y + h, x, y, d);
      this.arcTo(x, y, x + w, y, a);
      this.closePath();
    },
  });

  function nivel(q) {
    if (q === 'baixa') return 0;
    if (q === 'media') return 1;
    if (q === 'alta') return 2;
    const n = root.navigator, mem = n.deviceMemory, cpu = n.hardwareConcurrency;
    if (mem <= 2 || (n.maxTouchPoints && cpu <= 2)) return 0;
    return mem <= 4 ? 1 : 2;
  }

  function renderer(canvas, q) {
    // Pedir diretamente o perfil leve evita reservar um buffer multiamostrado
    // no primeiro quadro. Alguns drivers recusam apenas os atributos avançados.
    const aa = nivel(q) > 0;
    const gl = canvas.getContext('webgl2', { antialias: aa, powerPreference: aa ? 'high-performance' : 'default' })
      || canvas.getContext('webgl2', { antialias: false });
    if (!gl) throw new Error('WebGL 2 indisponível');
    return new T.WebGLRenderer({ canvas, context: gl });
  }

  class Stage {
    constructor(canvas, floats, q = 'auto') {
      this.cv = canvas; this.floats = floats; this.anims = new Set(); this.ticks = []; this.q = 1; this.auto = true; this.light = 'dia'; this.follow = 0; this.mode = 'menu'; this.sp = 1; this.panel = 0; this.panelNow = 0; this.topPad = 0; this.inL = this.inR = 0; // colunas reservadas nas laterais (celular deitado)
      const r = this.r = renderer(canvas, q); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
      this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(42, 1, 0.5, 120); this.hemi = new T.HemisphereLight('#fff', '#888', 1.6); this.sun = new T.DirectionalLight('#fff', 2.5); const s = this.sun.shadow; this.sun.castShadow = true; s.mapSize.set(2048, 2048); const c = s.camera; c.near = 1; c.far = 46; s.bias = -0.0004; s.normalBias = 0.03; this.scene.add(this.hemi, this.sun, this.sun.target);
      this.az = 0.7; this.tgt = new T.Vector3(0, 0.3, 0); this.dist = 16; this.pit = 0.75; this.u = { az: 0, pit: 0, z: 1 }; this.want = { az: 0.7, pit: 0.75, dist: 16, t: new T.Vector3(0, 0.3, 0) };
      this.input(); this.quality(q); this.fx(); this.dice3();
      this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) this.soltar();
        else this.retomar();
      });
      const aviso = pausado => root.dispatchEvent(new CustomEvent('role-graficos', { detail: { pausado } }));
      canvas.addEventListener('webglcontextlost', e => {
        e.preventDefault();
        this.lost = 1;
        this.soltar();
        // Soltar os recursos e os ouvintes da GPU anterior antes que o Three
        // recrie o contexto. Os dados da cena e as imagens continuam na RAM.
        const recursos = new Set([this.sky, this.rt, this.sun.shadow.map]);
        for (const cena of [this.scene, this.ts]) cena?.traverse(o => {
          recursos.add(o.geometry);
          if (o.isInstancedMesh) recursos.add(o);
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
            recursos.add(m);
            recursos.add(m?.map);
          }
        });
        recursos.forEach(r => r?.dispose());
        this.sun.shadow.map = null;
        aviso(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        this.lost = 0;
        if (this.auto) {
          this.pr = Math.min(this.pr, 1.5);
          this.setQ(Math.min(this.q, 1));
        }
        this.shadow();
        if (this.tex) this.tex.needsUpdate = true;
        this.retomar();
        this.resize(true);
        aviso(false);
      });
    }
    // ---------- Qualidade ----------
    retomar() { this.last = performance.now(); this.ft = 16; this.fc = this.elapsed = 0; }
    quality(q) {
      this.auto = q === 'auto';
      const v = nivel(q);
      this.setQ(v);
      this.pr = this.maxPr = Math.min(root.devicePixelRatio || 1, [1, 1.5, 2][v]);
      this.retomar();
      this.resize(!!this.w);
    }
    setQ(v) {
      this.q = v;
      const on = v > 0;
      if (this.r.shadowMap.enabled !== on) {
        this.r.shadowMap.enabled = on;
        this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
      }
      const s = this.sun.shadow, n = v > 1 ? 2048 : 1024;
      if (s.map && (!on || s.mapSize.x !== n)) { s.map.dispose(); s.map = null; }
      s.mapSize.set(n, n);
      this.shadow();
    }
    adapt(ms) { // ajusta a resolução ao aparelho
      if (!this.auto || document.hidden) return;
      const dt = Math.min(ms, 120);
      this.ft += (dt - this.ft) * 0.06;
      this.elapsed += dt;
      if (++this.fc < 70 && this.elapsed < 1500) return;
      this.fc = this.elapsed = 0;
      // O modo leve já limita os quadros a 30 por segundo. Não confundir o
      // próprio limitador com uma sobrecarga e borrar a imagem sem necessidade.
      const anterior = this.pr;
      if (this.ft > (this.q ? 26 : 46)) {
        if (this.pr > 1) this.pr = Math.max(1, this.pr - (this.ft > 50 ? 1 : 0.35));
        else if (this.q > 0) this.setQ(this.q - 1);
        else this.pr = Math.max(0.7, this.pr - 0.15);
      } else if (this.ft < (this.q ? 17.5 : 35)) {
        this.pr = Math.min(this.maxPr, [1, 1.5, 2][this.q], this.pr + 0.15);
      }
      if (anterior !== this.pr) this.resize(1);
    }
    shadow() { this.r.shadowMap.needsUpdate = true; }
    resize(force) {
      const w = this.cv.clientWidth, h = this.cv.clientHeight;
      if ((!w || !h) && this.w) return; // dimensão transitória ao girar ou trocar de aba
      const mudou = w !== this.w || h !== this.h;
      if (!force && !mudou) return;
      if (w !== this.w) { this.soltar(); this.perto(null); }
      this.w = w || 1; this.h = h || 1;
      // Tamanho lógico em pixels CSS. Alocar o buffer uma única vez preserva
      // a posição dos toques ao mudar a resolução ou a orientação.
      if (!this.lost && (mudou || this.r.getPixelRatio() !== this.pr)) this.r.setDrawingBufferSize(this.w, this.h, this.pr);
      if (mudou) {
        this.cam.aspect = this.w / this.h;
        this.cam.fov = this.w < this.h ? 46 : 36;
        this.cam.updateProjectionMatrix();
        this.aim(true);
      }
      if (force && !this.nq && !this.lost && !document.hidden) { this.camera(0); this.r.render(this.scene, this.cam); }
    }

    // ---------- Mapa ----------
    setMap(cfg, light) {
      const key = cfg.map + cfg.size, map = cfg.map; this.cfg = cfg; this.tbl = null; this.clearTable(); useBoard(cfg.size); const f = this.f = (P - 1) / 7; if (light) this.light = light;
      if (this.key !== key) {
        this.key = key; this.newWorld();
        const inner = new T.Group(); Sc[map](inner, this.ticks); inner.scale.setScalar(f); this.world.add(inner); const outer = new T.Group(); Sc.outside(map, outer, this.ticks, this.q); outer.scale.setScalar(f); outer.position.y = 0.7 * f - 0.7; this.world.add(outer); const sc = this.sun.shadow.camera, e = H * 1.62; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.updateProjectionMatrix();
        const k = new Sc.Kit(), pal = { friburgo: ['#7a3f2a', '#f0c987'], rio: ['#1d3f66', '#ffd25a'], mundo: ['#4a2342', '#ffc24d'] }[map], W = H * 2; k.add(new T.RoundedBoxGeometry(W + 0.55, 0.6, W + 0.55, 3, 0.16), pal[0], 0, -0.36, 0); k.add(new T.RoundedBoxGeometry(W + 0.3, 0.14, W + 0.3, 2, 0.06), pal[1], 0, -0.045, 0);
        for (let i = 0; i < BD.N; i++) { const [x, z] = tileXZ(i), c = i % P ? [0.95, 1.55] : [1.55, 1.55]; k.box(i % P && side(i) % 2 ? c[1] : c[0], 0.085, i % P && side(i) % 2 ? c[0] : c[1], '#fffdf6', x, 0.014, z); }
        this.world.add(k.mesh()); this.tops(); this.builds = Array(BD.N).fill(null); this.coinM = {};
      }
      this.setLight(this.light); this.view = Array(BD.N).fill(''); this.shadow();
    }
    newWorld() { if (this.world) { this.scene.remove(this.world); this.world.traverse(o => { if (o.geometry && !o.userData.keep) o.geometry.dispose(); if (o.userData.tex) { o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); } this.tex = this.atlas = this.cell = null; this.ticks = []; this.world = new T.Group(); this.scene.add(this.world); }
    clearTable() { this.lupa = null; this.perto(null); this.onRay = null; this.onDrag = null; this.bob = null; this.tv = this.tvO = this.skin = null; this.sun.shadow.normalBias = 0.03; this.spots([]); if (this.dies) this.dies.forEach(d => { d.m.visible = d.s.visible = false; }); }
    // ---------- Mesa: base dos outros jogos. W x D é o tamanho do tabuleiro ----------
    setTable(cfg, light, W, D, o = {}) {
      this.key = 'mesa' + (this.tn = (this.tn || 0) + 1); this.cfg = cfg; this.tbl = { W, D }; if (light) this.light = light; this.clearTable(); (this.pawns || []).forEach(p => this.scene.remove(p.g)); this.pawns = []; this.active = null; const f = this.f = Math.max(W, D * 0.95) / 10.2 * (o.wide || 1), map = cfg.map; this.newWorld(); this.view = []; this.builds = []; this.coinM = {};
      this.skin = o.skin || null; if (!o.none) { const outer = new T.Group(); Sc.outside(map, outer, this.ticks, this.q); outer.scale.setScalar(f); outer.position.y = 0.7 * f - 0.7 - (o.low || 0); this.world.add(outer); } const sc = this.sun.shadow.camera, e = Math.max(W, D) * 0.78; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.updateProjectionMatrix();
      const tb = this.tb = new T.Group(); this.world.add(tb); if (!o.bare) { const pal = { friburgo: ['#7a3f2a', '#f0c987'], rio: ['#1d3f66', '#ffd25a'], mundo: ['#4a2342', '#ffc24d'] }[map], k = new Sc.Kit(); k.add(new T.RoundedBoxGeometry(W + 0.5, 0.6, D + 0.5, 3, 0.18), pal[0], 0, -0.36, 0); k.add(new T.RoundedBoxGeometry(W + 0.24, 0.16, D + 0.24, 2, 0.07), pal[1], 0, -0.06, 0); this.world.add(k.mesh()); }
      this.setLight(this.light); this.shadow(); return tb;
    }
    // superfície desenhada em canvas, deitada na mesa
    board(W, D, px, draw, y = 0.03) {
      const cv = document.createElement('canvas'), s = Math.min(1, (this.q > 0 ? 2048 : 1280) / Math.max(px * W, px * D)); cv.width = Math.round(px * W * s); cv.height = Math.round(px * D * s); const c = cv.getContext('2d'); c.scale(px * s / 100, px * s / 100); draw(c); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy()); const m = new T.Mesh(new T.PlaneGeometry(W, D).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: t, alphaTest: 0.4 })); m.position.y = y; m.receiveShadow = true; m.userData.tex = 1; m.redraw = f => { c.save(); f(c); c.restore(); t.needsUpdate = true; }; return m;
    }
    mesh(k, cast = 1) { return (k.geo ? k : { mesh: () => k }).mesh(null, cast); }
    // boneco solto (peça de jogo), com sombra própria
    token(l, c, s = 1, disc) { const g = new T.Group(), m = new T.Mesh(Ch.build(l, c), Sc.MAT()); m.userData.keep = 1; m.scale.setScalar(s); g.add(m); if (disc) { const d = new T.Mesh(this._disc || (this._disc = new T.CylinderGeometry(0.27, 0.31, 0.07, 22)), this.flat(c)); d.userData.keep = 1; d.position.y = 0.035; d.scale.set(s, 1, s); m.position.y = 0.07; g.add(d); } const b = new T.Mesh(this.blobGeo || (this.blobGeo = new T.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2)), this.blobMat || (this.blobMat = new T.MeshBasicMaterial({ color: '#1a1026', transparent: true, opacity: 0.28, depthWrite: false }))); b.userData.keep = 1; b.scale.setScalar(s * 1.15); b.position.y = 0.012; g.add(b); g.m = m; g.b = b; g.s0 = s; g.y0 = m.position.y; return g; }
    flat(c) { this._fl = this._fl || {}; return this._fl[c] || (this._fl[c] = new T.MeshLambertMaterial({ color: c })); }
    // pulo de um ponto a outro, virando para o destino
    hop(g, to, ms = 98, h = 0.34, turn = 1) { const a = g.position.clone(), r0 = g.m ? g.m.rotation.y : 0, d = Math.atan2(to.x - a.x, to.z - a.z) - (g.parent && g.parent !== this.world ? 0 : 0), y = to.y == null ? a.y : to.y, far = Math.hypot(to.x - a.x, to.z - a.z) > 0.02; g.busy = 1; return this.anim(ms, u => { const q = Math.sin(u * Math.PI); g.position.set(a.x + (to.x - a.x) * u, a.y + (y - a.y) * u + q * h, a.z + (to.z - a.z) * u); if (g.m) { if (turn && far) g.m.rotation.y = lerpAng(r0, d, Math.min(1, u * 2)); const s = g.s0; g.m.scale.set(s * (1.05 - q * 0.1), s * (0.94 + q * 0.13), s * (1.05 - q * 0.1)); } if (u >= 1) g.busy = 0; }); }
    glide(g, to, ms = 220) { const a = g.position.clone(), b = new T.Vector3(to.x, to.y == null ? a.y : to.y, to.z); return this.anim(ms, u => g.position.lerpVectors(a, b, ease(u))); }
    ride(g, curve, ms, lift = 0) { g.busy = 1; const p = new T.Vector3(); return this.anim(ms, u => { curve.getPoint(ease(u), p); g.position.set(p.x, p.y + lift, p.z); if (u >= 1) g.busy = 0; }); }
    face1(g, ry, ms = 200) { if (!g.m) return; const r = g.m.rotation.y; return this.anim(ms, u => { g.m.rotation.y = lerpAng(r, ry, u); }); }
    // marcações: discos no chão e setas em cima
    spots(L, arrow = 1) { if (!this.hl) return; this.sp3 = L; this.marks = []; const o = new T.Object3D(); L.forEach((q, n) => { o.position.set(q.x, (q.y || 0) + 0.02, q.z); o.scale.set(q.w || 0.7, 1, q.d || q.w || 0.7); o.updateMatrix(); this.hl.setMatrixAt(n, o.matrix); }); this.hl.count = Math.min(48, L.length); this.arr.count = arrow ? this.hl.count : 0; this.hl.instanceMatrix.needsUpdate = true; }
    // dados jogados num ponto da mesa
    async rollAt(v, x, z, y = 0, az = 0) {
      const up = new T.Vector3(0, 1, 0), base = y + 0.26; clearTimeout(this.dt); this.dies.forEach(d => { d.m.visible = d.s.visible = false; }); const D = v.map((n, i) => { const d = this.dies[i], q = new T.Quaternion().setFromUnitVectors(new T.Vector3(...Sc.DIE_UP[n]), up).premultiply(new T.Quaternion().setFromAxisAngle(up, az + (Math.random() - 0.5) * 1.1)), o = (i - (v.length - 1) / 2) * 0.66, ox = Math.cos(az) * o, oz = -Math.sin(az) * o; return { ...d, q, ax: new T.Vector3(0.6 + Math.random() * 0.6, Math.random() - 0.5, (Math.random() - 0.5) * 1.4).normalize(), a: [x + ox * 2 + Math.sin(az) * 2.6, z + oz * 2 + Math.cos(az) * 2.6], b: [x + ox, z + oz] }; }), sq = new T.Quaternion(), hits = [0.42, 0.72, 0.9]; let h = 0;
      D.forEach(d => { d.m.visible = d.s.visible = true; d.m.scale.setScalar(1.05); }); await this.anim(520, u => { const e = out3(u); if (h < 3 && u > hits[h]) { h++; if (this.onDie) this.onDie(h); } const w = u < 0.42 ? 1.7 * (1 - Math.pow(u / 0.42, 2)) : u < 0.72 ? 0.65 * Math.sin((u - 0.42) / 0.3 * Math.PI) : u < 0.9 ? 0.2 * Math.sin((u - 0.72) / 0.18 * Math.PI) : 0; D.forEach((d, i) => { d.m.position.set(d.a[0] + (d.b[0] - d.a[0]) * e, base + w, d.a[1] + (d.b[1] - d.a[1]) * e); d.m.quaternion.copy(sq.setFromAxisAngle(d.ax, Math.pow(1 - u, 1.7) * (13 + i * 3))).multiply(d.q); d.s.position.set(d.m.position.x, y + 0.045, d.m.position.z); d.s.scale.setScalar(1.1 - w * 0.35); }); });
      this.dt = setTimeout(() => { D.forEach(d => { d.m.visible = d.s.visible = false; }); }, 2600);
    }
    setLight(n) {
      this.light = n; const L = this.skin || LIGHT[n], cv = document.createElement('canvas'); cv.width = 4; cv.height = 256; const g = cv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); L.sky.forEach((c, i) => gr.addColorStop(i / 2, c)); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); if (this.sky) this.sky.dispose(); this.sky = new T.CanvasTexture(cv); this.sky.colorSpace = T.SRGBColorSpace; this.scene.background = this.sky; this.scene.fog = new T.Fog(L.fog, 22 * (this.f || 1), 62 * (this.f || 1));
      this.sun.color.set(L.sun); this.sun.intensity = L.si; this.sun.position.set(...L.pos).multiplyScalar(1.6); this.hemi.color.set(L.hs); this.hemi.groundColor.set(L.hg); this.hemi.intensity = L.hi; Sc.GLOW().color.set(L.glow); this.shadow();
    }
    // topo das casas: um atlas só, uma chamada de desenho
    tops() {
      const S = this.atlasS = this.q > 0 ? 2048 : 1024, cv = this.atlas = document.createElement('canvas'); cv.width = cv.height = S; this.tex = new T.CanvasTexture(cv); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = Math.min(8, this.r.capabilities.getMaxAnisotropy());
      const p = [], u = [], n = [], ix = []; let cc = 0; this.cell = []; const col = Math.ceil((BD.N - 4) / 4 / (P > 8 ? 1 : 0.875)), cw = Math.floor(2048 / col), chh = Math.floor(cw * 1.6), cs = Math.min(408, 2048 - chh * 4, 512);
      for (let i = 0; i < BD.N; i++) {
        const cor = !(i % P), w = cor ? 1.55 : 0.95, d = 1.55, [lx, lz] = local(i); let r; if (cor) r = [side(i) * cs, chh * 4, cs, cs]; else { r = [(cc % col) * cw, Math.floor(cc / col) * chh, cw, chh]; cc++; } this.cell.push(r);
        for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) { const [x, z] = rot(lx + a * w, lz + b * d, side(i)); p.push(x, TOP, z); n.push(0, 1, 0); u.push((r[0] + (a + 0.5) * r[2]) / 2048, 1 - (r[1] + (b + 0.5) * r[3]) / 2048); } const o = i * 4; ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: this.tex })); m.receiveShadow = true; m.userData.tex = 1; this.world.add(m);
    }
    face(i, v) { // v: {o,color,l,rent,fest,off,dim}
      const [X, Y, cW, cH] = this.cell[i], c = this.atlas.getContext('2d'), L = BD.L[i], f = this.atlasS / 2048, cor = !(i % P), W = cor ? 408 : 256, Hh = cor ? 408 : 410, cx = W / 2; c.save(); c.scale(f, f); c.beginPath(); c.rect(X, Y, cW, cH); c.clip(); c.translate(X, Y); c.scale(cW / W, cH / Hh); const own1 = L.t === 's' ? '' : M.place(this.cfg.map, L)[1];
      const ic = (n, x, y, s, col) => { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 256, s / 256); c.fillStyle = col; c.fill(icon(n)); c.restore(); };
      const text = (t, x, y, max, size, col, lines, font = 'Lilita One') => { c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'middle'; let ls; for (; size > 18; size -= 2) { c.font = `${size}px "${font}", sans-serif`; ls = []; let cur = ''; for (const w of t.split(' ')) { const q = cur ? cur + ' ' + w : w; if (c.measureText(q).width <= max || !cur) cur = q; else { ls.push(cur); cur = w; } } ls.push(cur); if (ls.length <= lines && ls.every(l => c.measureText(l).width <= max)) break; } const h = size * 0.98; ls.forEach((l, j) => c.fillText(l, x, y + (j - (ls.length - 1) / 2) * h)); return ls.length * h; };
      const nm = E.tileName(this.cfg, i);
      if (L.t === 'c' || L.t === 'r') {
        const own = v.o >= 0, gc = L.t === 'r' ? '#22b8cf' : M.GROUP_COLORS[L.g]; c.fillStyle = own ? '#' + C(v.color).lerp(C('#ffffff'), 0.72).getHexString() : '#fffdf6'; c.fillRect(0, 0, W, Hh); c.fillStyle = gc; c.fillRect(0, 0, W, 158);
        if (L.t === 'r') { c.fillStyle = '#ffe7a8'; c.beginPath(); c.moveTo(0, 158); c.lineTo(0, 104); for (let x = 0; x <= W; x += 32) c.quadraticCurveTo(x + 8, 88, x + 16, 104), c.quadraticCurveTo(x + 24, 120, x + 32, 104); c.lineTo(W, 158); c.fill(); } else { c.fillStyle = 'rgba(255,255,255,.16)'; for (let x = -160; x < W; x += 52) { c.beginPath(); c.moveTo(x, 158); c.lineTo(x + 158, 0); c.lineTo(x + 184, 0); c.lineTo(x + 26, 158); c.fill(); } }
        if (!v.l) ic(own1, cx, 79, 112, L.t === 'r' ? '#ffffff' : 'rgba(255,255,255,.95)');
        c.fillStyle = 'rgba(43,26,46,.16)'; c.fillRect(0, 158, W, 5); text(nm, cx, 236, W - 22, 47, INK, 3);
        const label = own ? (v.off ? 'sem luz' : fmt(v.rent)) : fmt(v.price); c.font = '44px "Lilita One", sans-serif'; const tw = Math.min(W - 16, c.measureText(label).width + 40); c.fillStyle = own ? (v.off ? '#5b6478' : v.color) : '#efe9dc'; c.beginPath(); c.roundRect(cx - tw / 2, 326, tw, 64, 32); c.fill(); text(label, cx, 360, W - 34, 44, own ? '#ffffff' : '#6b5a68', 1);
        if (v.fest > 1) { c.fillStyle = '#ffc928'; c.beginPath(); c.arc(W - 46, 44, 40, 0, 7); c.fill(); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); text(v.fest + 'x', W - 46, 47, 70, 44, INK, 1); }
        if (v.off) { c.fillStyle = 'rgba(30,24,50,.45)'; c.fillRect(0, 0, W, 163); ic('lightning-slash', cx, 80, 100, '#ffffff'); }
      } else if (L.t === 's') {
        const s = M.SPECIAL[this.cfg.spec[L.s]]; c.fillStyle = s.col; c.fillRect(0, 0, W, Hh); c.fillStyle = 'rgba(255,255,255,.13)'; c.beginPath(); c.arc(cx, 165, 112, 0, 7); c.fill(); c.beginPath(); c.arc(cx, 165, 165, 0, 7); c.fill(); ic(s.ic, cx, 165, 150, '#ffffff'); text(s.n, cx, 344, W - 24, 50, '#ffffff', 2);
      } else {
        const z = { start: ['#17a05d', '#0e7a45'], jail: ['#6d7a94', '#4f5a72'], fest: ['#e0489b', '#b82f79'], fly: ['#1f7ae0', '#155db0'] }[L.t]; c.fillStyle = z[0]; c.fillRect(0, 0, W, Hh); c.fillStyle = z[1]; for (let a = 0; a < 12; a++) { c.beginPath(); c.moveTo(cx, 170); c.arc(cx, 170, 420, a * 0.5236, a * 0.5236 + 0.2618); c.fill(); } c.fillStyle = '#ffffff'; c.beginPath(); c.arc(cx, 158, 104, 0, 7); c.fill(); ic(own1, cx, 158, 140, z[0]); text(nm, cx, 334, W - 40, 56, '#ffffff', 2);
      }
      c.restore();
    }
    // desenha o que mudou: donos, níveis, aluguéis
    sync(S, colors, pop) {
      let dirty = 0;
      for (let i = 0; i < BD.N; i++) {
        const t = S ? S.ti[i] : { o: -1, l: 0, off: 0 }, prop = BD.PRICE[i] > 0, v = prop ? { o: t.o, l: t.l, color: colors[t.o], off: t.off > 0, rent: S && t.o >= 0 ? E.rentOf(S, i) : 0, price: E.levelCost(S || { cfg: this.cfg, B: BD, ti: [] }, i, 0, 1), fest: S && S.fest.i === i ? S.fest.m : 0 } : {}, key = JSON.stringify(v) + E.tileName(this.cfg, i);
        if (this.view[i] !== key) { this.view[i] = key; this.face(i, v); dirty = 1; }
        if (prop) { const bk = t.o >= 0 ? t.l + colors[t.o] : ''; const b = this.builds[i]; if ((b ? b.userData.k : '') !== bk) { if (b) this.world.remove(b); this.builds[i] = null; if (bk) { const m = this.house(i, t.l, colors[t.o]); m.userData.k = bk; this.world.add(m); this.builds[i] = m; if (pop) { m.scale.setScalar(0.01); this.puff(i); this.anim(420, u => { m.scale.set(1, 1, 1).multiplyScalar(Math.max(0.01, back(u))); this.shadow(); }); } } this.shadow(); } }
      }
      if (dirty) this.tex.needsUpdate = true;
      const want = S ? S.coins : {}; for (const i in this.coinM) if (!want[i]) { this.world.remove(this.coinM[i]); delete this.coinM[i]; } for (const i in want) if (!this.coinM[i]) { const m = new T.Mesh(this.bagGeo(), Sc.MAT()), [x, z] = tileXZ(+i, 0, 0.2); m.position.set(x, TOP, z); m.userData.keep = 1; this.world.add(m); this.coinM[i] = m; this.anim(400, u => m.scale.setScalar(Math.max(0.01, back(u)))); }
    }
    bagGeo() { return this._bag || (this._bag = new Sc.Kit().sph(0.13, '#d9a35b', 0, 0.12, 0, 1, 0.95, 1, 12).cyl(0.05, 0.075, 0.07, '#d9a35b', 0, 0.2, 0, 10).add(new T.TorusGeometry(0.052, 0.014, 6, 14), '#e5383b', 0, 0.225, 0, 1.57).cyl(0.085, 0.05, 0.05, '#e8b872', 0, 0.24, 0, 10).cyl(0.06, 0.06, 0.02, '#ffc928', 0, 0.1, 0.12, 14, 1.57).geo()); }
    house(i, l, color) { const g = Sc.building(this.cfg.map, l, color, BD.L[i].t), o = new T.Group(), a = new T.Mesh(g.a, Sc.MAT()); a.castShadow = a.receiveShadow = true; a.userData.keep = 1; o.add(a); if (g.b) { const b = new T.Mesh(g.b, Sc.GLOW()); b.userData.keep = 1; o.add(b); } const [x, z] = tileXZ(i, 0, -K / 2 + 0.31); o.position.set(x, TOP, z); o.rotation.y = -side(i) * Math.PI / 2; return o; }

    // ---------- Peões ----------
    setPawns(list) { // [{ l: visual, c: cor }]
      (this.pawns || []).forEach(p => { this.scene.remove(p.g); }); this.pawns = list.map((q, n) => { const g = new T.Group(), m = new T.Mesh(Ch.build(q.l, q.c), Sc.MAT()); m.castShadow = false; m.scale.setScalar(1.18); g.add(m); const s = new T.Mesh(this.blobGeo || (this.blobGeo = new T.CircleGeometry(0.3, 20).rotateX(-Math.PI / 2)), this.blobMat || (this.blobMat = new T.MeshBasicMaterial({ color: '#1a1026', transparent: true, opacity: 0.28, depthWrite: false }))); s.position.y = 0.006; g.add(s); this.scene.add(g); return { g, m, s, i: 0, n }; }); this.pawns.forEach(p => this.place(p, 0, 1));
    }
    slot(p, i) { const same = this.pawns.filter(q => q.i === i && !q.out), n = same.length, k = same.indexOf(p); if (n <= 1) return tileXZ(i, 0, 0.18); const m = i % P ? 2 : 3, c = Math.min(m, n), r = Math.floor(k / m), w = i % P ? 0.42 : 0.46, rows = Math.ceil(n / m); return tileXZ(i, ((k % m) - (Math.min(c, n - r * m) - 1) / 2) * w, 0.24 + (r - (rows - 1) / 2) * 0.38); }
    place(p, i, now) { p.i = i; const run = q => { if (q.busy) return; const [x, z] = this.slot(q, q.i), r = -side(q.i) * Math.PI / 2 + 0.25; if (now) { q.g.position.set(x, TOP, z); q.m.rotation.y = r; } else { const a = q.g.position.clone(); this.anim(220, u => { q.g.position.set(a.x + (x - a.x) * u, TOP, a.z + (z - a.z) * u); }); } }; this.pawns.forEach(q => q.i === i && run(q)); }
    drop(n) { const p = this.pawns[n]; if (!p || p.out) return; p.out = 1; this.anim(900, u => { p.g.position.y = TOP - u * 0.8; p.g.rotation.z = u * 1.2; p.g.scale.setScalar(Math.max(0.01, 1 - u)); }).then(() => { p.g.visible = false; }); }
    async walk(n, from, to, mode, steps, onStep) {
      const p = this.pawns[n]; p.busy = 1; this.follow = n; const was = p.i; p.i = -1; this.pawns.forEach(q => q !== p && q.i === was && this.place(q, was));
      if (mode === 2) { // voo
        const a = p.g.position.clone(), [x, z] = tileXZ(to, 0, 0.18), pl = this.plane || (this.plane = new T.Mesh(Sc.planeGeo('#ffffff', '#e5383b'), Sc.MAT())); this.scene.add(pl); pl.scale.setScalar(2.6); const d = Math.atan2(x - a.x, z - a.z); this.followTile = to;
        await this.anim(700, u => { const e = ease(u), y = TOP + Math.sin(u * Math.PI) * 2.6; p.g.position.set(a.x + (x - a.x) * e, y, a.z + (z - a.z) * e); pl.position.set(p.g.position.x, y - 0.06, p.g.position.z); pl.rotation.set(-Math.cos(u * Math.PI) * 0.4, d, 0, 'YXZ'); p.s.visible = false; p.m.rotation.y = d; }); this.scene.remove(pl); p.s.visible = true; this.followTile = -1;
      } else {
        let cur = from;
        for (let k = 0; k < steps; k++) { cur = (cur + mode + BD.N) % BD.N; p.i = -1; this.camTile = cur; const a = p.g.position.clone(), [x, z] = tileXZ(cur, 0, 0.18), r0 = p.m.rotation.y, d = Math.atan2(x - a.x, z - a.z); await this.anim(98, u => { p.g.position.set(a.x + (x - a.x) * u, TOP + Math.sin(u * Math.PI) * 0.34, a.z + (z - a.z) * u); p.m.rotation.y = lerpAng(r0, d, Math.min(1, u * 2)); const s = Math.sin(u * Math.PI); p.m.scale.set(1.18 * (1.06 - s * 0.12), 1.18 * (0.92 + s * 0.16), 1.18 * (1.06 - s * 0.12)); p.s.position.y = 0.006 - (p.g.position.y - TOP); p.s.scale.setScalar(1 - s * 0.35); }); if (onStep) onStep(cur, k === steps - 1); }
        this.camTile = -1; p.m.scale.setScalar(1.18);
      }
      p.busy = 0; p.g.position.y = TOP; const rr = p.m.rotation.y, rt = -side(to) * Math.PI / 2 + 0.25; this.anim(200, u => { p.m.rotation.y = lerpAng(rr, rt, u); }); this.place(p, to);
    }

    // ---------- Provador e miniaturas ----------
    dress(l, c, now) { // mostra o boneco sozinho, no alto, longe do tabuleiro
      if (!this.podium) { this.podium = new T.Group(); this.podium.position.y = 60; this.dm = new T.Mesh(new T.BufferGeometry(), Sc.MAT()); this.dm.userData.keep = 1; this.dm.scale.setScalar(3.1); this.podium.add(this.dm, new Sc.Kit().cyl(1.35, 1.5, 0.22, '#ffffff', 0, -0.22, 0, 40).cyl(1.5, 1.62, 0.2, '#ffc928', 0, -0.42, 0, 40).mesh(null, 0, 0)); this.scene.add(this.podium); }
      this.podium.visible = !!l; if (!l) return; this.dm.geometry = Ch.build(l, c); if (this.mode !== 'dress') { this.setView('dress'); this.aim(true); } if (!now) this.anim(300, u => { this.dm.scale.set(3.1 * (1 + Math.sin(u * Math.PI) * 0.1), 3.1 * (1 - Math.sin(u * Math.PI) * 0.12), 3.1 * (1 + Math.sin(u * Math.PI) * 0.1)); this.dm.rotation.y = u < 1 ? out3(u) * 6.283 : 0; });
    }
    thumb(l, c) { // retrato do boneco em PNG, com cache
      const key = [l.t, c, ...(l.k || [])].join(), t = this.th || (this.th = new Map()); if (t.has(key)) return t.get(key); const N = 112, r = this.r;
      if (this.lost) return 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
      if (!this.ts) { const s = this.ts = new T.Scene(), d = new T.DirectionalLight('#ffffff', 2.4); d.position.set(2, 4, 5); s.add(new T.HemisphereLight('#ffffff', '#b9a9b6', 2.1), d); this.tm = new T.Mesh(new T.BufferGeometry(), Sc.MAT()); this.tm.rotation.y = 0.38; s.add(this.tm); this.tc = new T.PerspectiveCamera(20, 1, 0.1, 10); this.tc.position.set(0, 0.56, 2.05); this.tc.lookAt(0, 0.325, 0); this.rt = new T.WebGLRenderTarget(N, N, { samples: 4 }); this.lut = new Uint8ClampedArray(256).map((_, i) => { const x = i / 255; return Math.round(255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); }); }
      this.tm.geometry = Ch.build(l, c); const a = new Uint8Array(N * N * 4), cc = new T.Color(); r.getClearColor(cc); const ca = r.getClearAlpha(); r.setClearColor('#000000', 0); r.setRenderTarget(this.rt); r.clear(); r.render(this.ts, this.tc); r.readRenderTargetPixels(this.rt, 0, 0, N, N, a); r.setRenderTarget(null); r.setClearColor(cc, ca);
      const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), o = im.data; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = ((N - 1 - y) * N + x) * 4, j = (y * N + x) * 4, al = a[i + 3]; if (!al) continue; for (let k = 0; k < 3; k++) o[j + k] = this.lut[Math.min(255, Math.round(a[i + k] * 255 / al))]; o[j + 3] = al; } g.putImageData(im, 0, 0); const u = cv.toDataURL(); t.set(key, u); if (t.size > 400) t.delete(t.keys().next().value); return u;
    }

    // ---------- Dados ----------
    dice3() { const g = Sc.die(); this.dies = [0, 1].map(() => { const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })), s = new T.Mesh(new T.CircleGeometry(0.3, 18).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1a1026', transparent: true, opacity: 0.3, depthWrite: false })); m.visible = s.visible = false; this.scene.add(m, s); return { m, s }; }); }
    async roll(a, b, tile) {
      const s = side(tile), [lx] = local(tile), cx = Math.max(-H + 3.5, Math.min(H - 3.5, lx)), v = [a, b], up = new T.Vector3(0, 1, 0), base = 0.31; this.diceHide = 0; clearTimeout(this.dt);
      const D = this.dies.map((d, i) => { const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(...Sc.DIE_UP[v[i]]), up), yaw = new T.Quaternion().setFromAxisAngle(up, (Math.random() - 0.5) * 1.1 - s * Math.PI / 2); q.premultiply(yaw); return { ...d, q, ax: new T.Vector3(0.6 + Math.random() * 0.6, Math.random() - 0.5, (Math.random() - 0.5) * 1.4).normalize(), a: rot(cx + (i ? 1.1 : -1.1), H + 0.5, s), b: rot(cx + (i ? 0.38 : -0.38) + (Math.random() - 0.5) * 0.16, H - 2.38 + (Math.random() - 0.5) * 0.3, s) }; }); const sq = new T.Quaternion(), hits = [0.42, 0.72, 0.9]; let h = 0;
      D.forEach(d => { d.m.visible = d.s.visible = true; d.m.scale.setScalar(1.12); });
      await this.anim(700, u => { const e = out3(u); if (h < 3 && u > hits[h]) { h++; if (this.onDie) this.onDie(h); } const y = u < 0.42 ? 1.9 * (1 - Math.pow(u / 0.42, 2)) : u < 0.72 ? 0.75 * Math.sin((u - 0.42) / 0.3 * Math.PI) : u < 0.9 ? 0.22 * Math.sin((u - 0.72) / 0.18 * Math.PI) : 0; D.forEach((d, i) => { d.m.position.set(d.a[0] + (d.b[0] - d.a[0]) * e, base + y, d.a[1] + (d.b[1] - d.a[1]) * e); d.m.quaternion.copy(sq.setFromAxisAngle(d.ax, Math.pow(1 - u, 1.7) * (15 + i * 3))).multiply(d.q); d.s.position.set(d.m.position.x, 0.075, d.m.position.z); d.s.scale.setScalar(1.2 - y * 0.35); }); });
      this.dt = setTimeout(() => this.anim(260, u => D.forEach(d => { d.m.scale.setScalar(Math.max(0.01, 1.12 * (1 - u))); d.s.scale.setScalar(Math.max(0.01, 1.2 * (1 - u))); if (u >= 1) d.m.visible = d.s.visible = false; })), 1300);
    }

    // ---------- Efeitos ----------
    fx() {
      const cg = new T.CylinderGeometry(0.09, 0.09, 0.026, 14), mk = (g, m, n) => { const i = new T.InstancedMesh(g, m, n); i.frustumCulled = false; i.count = 0; this.scene.add(i); return i; };
      this.coins = mk(cg, new T.MeshLambertMaterial({ color: '#ffc928', emissive: '#a86a00', emissiveIntensity: 0.4 }), 90); this.puffs = mk(new T.IcosahedronGeometry(0.12, 1), new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }), 60); this.conf = mk(new T.PlaneGeometry(0.13, 0.08), new T.MeshBasicMaterial({ color: '#ffffff', side: T.DoubleSide }), 220); this.parts = { coins: [], puffs: [], conf: [] };
      const hl = this.hl = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), 48); hl.count = 0; hl.frustumCulled = false; this.scene.add(hl);
      const ar = this.arr = new T.InstancedMesh(new Sc.Kit().cone(0.15, 0.24, '#ffc928', 0, 0, 0, 4).geo().rotateX(Math.PI), Sc.MAT(), 48); ar.count = 0; ar.frustumCulled = false; this.scene.add(ar);
    }
    where(q) { if (q.v) return q.v.clone(); if (q.x != null) return new T.Vector3(q.x, (q.y || 0) + 0.3, q.z); if (q.p != null) { const p = this.pawns[q.p]; return p ? p.g.position.clone().setY(TOP + 0.6) : new T.Vector3(); } if (q.i != null) { const [x, z] = tileXZ(q.i, 0, -0.3); return new T.Vector3(x, TOP + 0.45, z); } return new T.Vector3(0, 1.5, 0); }
    coinFly(a, b, n) { const A = this.where(a), B = this.where(b), t0 = performance.now(); for (let i = 0; i < Math.min(n, 18); i++) this.parts.coins.push({ t0: t0 + i * 26, d: 620, A: A.clone().add(new T.Vector3((Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * 0.4)), B, h: 0.9 + Math.random() * 0.7, s: Math.random() * 6 }); }
    puff(i) { const A = this.where(typeof i === 'object' ? i : { i }), t0 = performance.now(); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; this.parts.puffs.push({ t0: t0 + k * 6, d: 560, A, v: [Math.cos(a) * 0.5, 0.18 + Math.random() * 0.25, Math.sin(a) * 0.5], s: 0.7 + Math.random() * 0.7 }); } }
    confetti() { const cs = ['#e5383b', '#1f7ae0', '#17a05d', '#ffc928', '#e0489b', '#ffffff'], t0 = performance.now(), o = this.cam.position.clone().lerp(this.tgt, 0.55); for (let i = 0; i < 200; i++) this.parts.conf.push({ t0: t0 + Math.random() * 1400, d: 3200, A: o.clone().add(new T.Vector3((Math.random() - 0.5) * 6, 2.6 + Math.random() * 1.6, (Math.random() - 0.5) * 6)), r: [Math.random() * 6, Math.random() * 6, 2 + Math.random() * 5], c: C(cs[i % 6]) }); }
    stepFx(now) {
      const o = this.o3 || (this.o3 = new T.Object3D()), run = (k, m, f) => { const a = this.parts[k]; if (!a.length && !m.count) return; let n = 0; this.parts[k] = a.filter(p => now < p.t0 + p.d); for (const p of this.parts[k]) { if (now < p.t0 || n >= m.instanceMatrix.count) continue; f(p, (now - p.t0) / p.d); o.updateMatrix(); m.setMatrixAt(n, o.matrix); if (p.c) m.setColorAt(n, p.c); n++; } m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };
      run('coins', this.coins, (p, u) => { const e = ease(u); o.position.lerpVectors(p.A, p.B, e); o.position.y += Math.sin(u * Math.PI) * p.h; o.rotation.set(1.57 + u * 9, p.s, u * 7); o.scale.setScalar(u > 0.9 ? (1 - u) * 10 : 1); });
      run('puffs', this.puffs, (p, u) => { const e = out3(u); o.position.set(p.A.x + p.v[0] * e, p.A.y - 0.35 + p.v[1] * e, p.A.z + p.v[2] * e); o.rotation.set(0, 0, 0); o.scale.setScalar(p.s * (1 - u) * 1.4); });
      run('conf', this.conf, (p, u) => { o.position.copy(p.A); o.position.y -= u * 5.2; o.position.x += Math.sin(u * 9 + p.r[0]) * 0.3; o.rotation.set(p.r[0] + u * p.r[2] * 4, p.r[1] + u * 5, 0); o.scale.setScalar(1); });
      if (this.hl.count) { const w = now / 1000; this.hl.material.opacity = 0.34 + 0.2 * Math.sin(w * 5); (this.tbl ? this.sp3 : this.marks).slice(0, 48).forEach((i, n) => { const [x, z, y] = this.tbl ? [i.x, i.z, (i.y || 0) + (i.h || 0.75)] : [...tileXZ(i, 0, 0), TOP + 0.62]; o.position.set(x, y + Math.sin(w * 4 + n) * 0.07, z); o.rotation.set(0, w * 1.5, 0); o.scale.setScalar(1); o.updateMatrix(); this.arr.setMatrixAt(n, o.matrix); }); this.arr.instanceMatrix.needsUpdate = true; }
      for (const i in this.coinM) { const m = this.coinM[i]; m.rotation.y = now / 900; m.position.y = TOP + 0.05 + Math.sin(now / 300 + +i) * 0.03; }
      if (this.bob) this.bob.forEach(g => { if (!g.busy) g.m.position.y = g.y0 + Math.abs(Math.sin(now / 260)) * 0.09; });
      if (this.pawns && this.active != null && this.pawns[this.active] && !this.pawns[this.active].busy) { this.pawns.forEach((p, n) => { if (!p.busy && !p.out) p.m.position.y = n === this.active ? Math.abs(Math.sin(now / 260)) * 0.09 : 0; }); }
    }
    mark(ids) { if (this.tbl) return this.spots([]); this.marks = ids || []; const o = new T.Object3D(), sd = i => side(i) % 2; this.marks.forEach((i, n) => { const [x, z] = tileXZ(i), a = i % P ? 0.95 : 1.55, b = 1.55; o.position.set(x, TOP + 0.012, z); o.scale.set(sd(i) ? b : a, 1, sd(i) ? a : b); if (!(i % P)) o.scale.set(b, 1, b); o.updateMatrix(); this.hl.setMatrixAt(n, o.matrix); }); this.hl.count = this.arr.count = this.marks.length; this.hl.instanceMatrix.needsUpdate = true; }
    float(q, txt, cls) { const v = this.where(q), e = document.createElement('div'); e.className = 'fl ' + (cls || ''); e.textContent = txt; this.floats.appendChild(e); const t0 = performance.now(), step = () => { const u = (performance.now() - t0) / 1500; if (u >= 1) return e.remove(); const p = this.project(v); e.style.transform = `translate(${p[0]}px,${p[1] - 20 - out3(u) * 46}px) translate(-50%,-50%) scale(${Math.min(1, u * 7)})`; e.style.opacity = u > 0.7 ? (1 - u) / 0.3 : 1; requestAnimationFrame(step); }; step(); }
    project(v) { const p = v.clone().project(this.cam); return [Math.max(54, Math.min(this.w - 54, (p.x + 1) / 2 * this.w)), Math.max(90, Math.min(this.h - 60, (1 - p.y) / 2 * this.h))]; }

    // ---------- Animação ----------
    anim(ms, f) { return new Promise(ok => { this.anims.add({ t0: null, d: Math.max(1, ms / this.sp), f, ok }); }); }
    flush() { this.anims.forEach(a => { a.f(1); a.ok(); }); this.anims.clear(); }

    // ---------- Câmera ----------
    setView(m) { this.mode = m; this.u = { az: 0, pit: 0, z: 1 }; this.perto(null); }
    aim(now) {
      const w = this.want, pt = this.w < this.h, a = this.w / this.h;
      if (this.tbl && this.tv && this.mode !== 'dress') { // enquadra o tabuleiro na área livre da tela
        const O = this.tvO && this.mode !== 'follow' ? this.tvO : null, v = O || this.tv, top = !O && this.mode === 'over' && !v.up, pit = top ? 1.42 : this.mode === 'menu' ? v.pit * 0.86 : v.pit + (this.w < this.h && !v.up && !this.tvO ? 0.14 : 0), fh = Math.max(0.35, (this.h - this.panel - this.topPad) / this.h), tn = Math.tan(this.cam.fov * Math.PI / 360), cp = Math.cos(pit), sp = Math.sin(pit), hh = (v.h || 0) * cp + v.d * sp; w.t.set(...v.t); w.dist = Math.max(hh / 2 / (tn * fh) + v.d * cp * 0.36, v.w / 2 / (tn * a * (this.mode === 'menu' ? this.sideW ? 1 - this.sideW / this.w : 1 : 1 - (this.inL + this.inR) / this.w)) + v.d * cp * 0.42) * (this.mode === 'menu' ? 1.08 : this.inR ? 1.06 : 1.02); w.pit = pit; if (this.mode === 'menu') { if (this.azT !== v) { this.azT = v; w.az = v.az - 0.5; } w.az = v.up ? v.az + Math.sin(performance.now() / 5000) * 0.6 : w.az + (now ? 0 : 0.0011); } else w.az = v.az; }
      else if (this.mode === 'menu') { w.t.set(0, 0.5, 0); w.az += now ? 0 : 0.0011; w.pit = 0.62; w.dist = (pt ? 15 / Math.max(0.42, a) * 0.72 : 14.5) * H / 5.1; }
      else if (this.mode === 'dress') { w.t.set(0, 60.62, 0); w.az = 0.35; w.pit = 0.16; w.dist = pt ? 6.2 : 5.2; }
      else if (this.mode === 'over') { const i = this.pawns && this.pawns[this.follow] ? this.pos(this.follow) : 0; w.t.set(0, 0, 0); w.az = -side(i) * Math.PI / 2; w.pit = pt ? 1.02 : 0.92; w.dist = pt ? (H * 2 + 2.4) / (2 * Math.tan(this.cam.fov * Math.PI / 360) * a) : 17.5 * H / 5.1; }
      else {
        const p = this.pawns && this.pawns[this.follow], i = this.focus != null && this.focus >= 0 ? this.focus : p ? this.pos(this.follow) : 0, s = side(i), [lx, lz] = local(i), lim = H - (pt ? 1.6 : 3), c = Math.max(-lim, Math.min(lim, i % P ? lx : 9)), [x, z] = rot(c, lz - (pt ? 1.75 : 1.5), s); w.t.set(x, 0.1, z); w.az = -s * Math.PI / 2 + (i % P ? -lx * 0.032 : -0.16); w.pit = pt ? 0.74 : 0.66; w.dist = pt ? 11 : 10.2;
      }
      if (now) { this.az = w.az; this.pit = w.pit; this.dist = w.dist; this.tgt.copy(w.t); }
    }
    pos(n) { const p = this.pawns[n]; return p.i >= 0 ? p.i : this.followTile >= 0 ? this.followTile : this.camTile >= 0 ? this.camTile : 0; }
    // ---------- Aproximar ----------
    // No celular, casa que ficaria com menos de MIN px pede um toque para chegar perto; o toque seguinte já escolhe.
    // A vista diz o tamanho da casa e onde elas ficam: st.lupa = { c, x0, x1, z0, z1, lat: [px à esquerda, px à direita] }
    casaPx() { // menor lado de uma casa, em px, com a câmera normal parada
      const L = this.lupa, w = this.want, K = this.camL || (this.camL = this.cam.clone()), d = w.dist * this.u.z, az = w.az + this.u.az, pit = Math.max(0.22, Math.min(1.45, w.pit + this.u.pit)); K.fov = this.cam.fov; K.aspect = this.cam.aspect; K.updateProjectionMatrix(); K.position.set(w.t.x + Math.sin(az) * Math.cos(pit) * d, w.t.y + Math.sin(pit) * d, w.t.z + Math.cos(az) * Math.cos(pit) * d); K.lookAt(w.t); K.updateMatrixWorld();
      const P = (x, z) => { const v = new T.Vector3(x, 0.05, z).project(K); return [v.x * this.w / 2, v.y * this.h / 2]; }, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), x = (L.x0 + L.x1) / 2; let m = 1e9; for (const z of [L.z0 + L.c / 2, L.z1 - L.c / 2]) m = Math.min(m, dist(P(x - L.c / 2, z), P(x + L.c / 2, z)), dist(P(x, z - L.c / 2), P(x, z + L.c / 2))); return m;
    }
    perto(z) { if (!z === !this.zo) return; this.zo = z; this.zv = performance.now(); if (this.onPerto) this.onPerto(!!z); }
    escala() { const d = this.want.dist / this.zo.f * this.u.z; return this.h / (2 * Math.tan(this.cam.fov * Math.PI / 360) * d); } // px por unidade no meio da tela
    prende() { // não deixa sair do tabuleiro
      const L = this.lupa, q = this.zo, P = this.escala(), l = L.lat || [this.inL, this.inR], s = Math.cos(this.want.az) < 0 ? -1 : 1, sx = (l[0] - l[1]) / 2 / P * (L.lat ? s : 0), hx = (this.w - l[0] - l[1]) / 2 / P, hz = (this.h - this.panel - this.topPad) / 2 / (P * Math.sin(this.want.pit)), m = L.c * 0.7, lim = (v, a, b) => a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)); q.x = lim(q.x, L.x0 + hx - m, L.x1 - hx + m); q.z = lim(q.z, L.z0 + hz - m, L.z1 - hz + m); q.sx = sx;
    }
    aproxima(ray) { // devolve true quando o toque foi usado para chegar perto
      const L = this.lupa; if (!L || this.zo || this.mode !== 'follow') return false; const px = this.casaPx(); if (px >= MIN) return false; const q = this.hit(ray, 0.05), m = L.c * 0.5; if (!q || q.x < L.x0 - m || q.x > L.x1 + m || q.z < L.z0 - m || q.z > L.z1 + m) return false; this.perto({ x: q.x, z: q.z, f: 47 / px, sx: 0 }); this.prende(); return true;
    }
    pinca(X, Y, k) { // dois dedos: abre para chegar perto, fecha para voltar ao tabuleiro todo
      const L = this.lupa; if (!L || !this.tbl || !this.onRay || this.mode !== 'follow') return false; const q = this.zo, px = this.casaPx();
      if (q) { q.f = Math.min(Math.max(47 / px, 1.3) * 1.7, q.f * k); if (q.f < 1.06) this.perto(null); else this.prende(); return true; }
      this.pk = Math.max(1, (this.pk || 1) * k); if (this.pk < 1.12) return true; this.pk = 1; const p = this.hit(this.rayAt(X, Y), 0.05); if (!p) return true; this.perto({ x: Math.max(L.x0, Math.min(L.x1, p.x)), z: Math.max(L.z0, Math.min(L.z1, p.z)), f: 1.15, sx: 0 }); this.prende(); return true;
    }
    arrastaMapa(dx, dy) { const q = this.zo, P = this.escala(), s = Math.cos(this.want.az) < 0 ? -1 : 1; q.x -= dx / P * s; q.z -= dy / (P * Math.sin(this.want.pit)) * s; this.prende(); this.tgt.x = q.x - q.sx; this.tgt.z = q.z; }
    beira(dt) { // carregando uma peça até a beira da tela, o tabuleiro anda sozinho
      const e = this.ded, l = this.lupa.lat || [this.inL, this.inR], x0 = l[0], x1 = this.w - l[1], y0 = this.topPad, y1 = this.h - this.panel, g = 34, vx = e[0] < x0 + g ? 1 : e[0] > x1 - g ? -1 : 0, vy = e[1] < y0 + g ? 1 : e[1] > y1 - g ? -1 : 0; if (!vx && !vy) return; const q = this.zo, a = q.x, b = q.z; this.arrastaMapa(vx * dt * 260, vy * dt * 260); if ((a !== q.x || b !== q.z) && this.onDrag) this.onDrag(this.rayAt(e[0], e[1]), 'move');
    }
    camera(dt) {
      if (this.zo && (!this.onRay || !this.lupa || this.mode !== 'follow')) this.perto(null);
      this.aim(); const k = 1 - Math.exp(-dt * (this.mode === 'menu' ? 2 : this.mode === 'dress' || this.zo || performance.now() - (this.zv || -9e9) < 700 ? 9 : 4.2)), u = this.u; let w = this.want; if (this.zo) { this.prende(); if (this.ded) this.beira(dt); const q = this.zo, V = this.tz || (this.tz = new T.Vector3()); w = { az: w.az, pit: w.pit, dist: w.dist / q.f, t: V.set(q.x - q.sx, w.t.y * 0.5, q.z) }; } this.az = this.mode === 'menu' ? (this.az = w.az) : lerpAng(this.az, w.az, k); this.pit += (w.pit - this.pit) * k; this.dist += (w.dist - this.dist) * k; this.tgt.lerp(w.t, k); this.panelNow += (this.panel - this.panelNow) * k;
      const az = this.az + u.az, pit = Math.max(0.22, Math.min(1.45, this.pit + u.pit)), d = this.dist * u.z; this.cam.position.set(this.tgt.x + Math.sin(az) * Math.cos(pit) * d, this.tgt.y + Math.sin(pit) * d, this.tgt.z + Math.cos(az) * Math.cos(pit) * d); this.cam.lookAt(this.tgt); const off = (this.panelNow - this.topPad) / 2; this.sideN = (this.sideN || 0) + ((this.mode === 'menu' || this.mode === 'dress' ? this.sideW || 0 : this.inR - this.inL) - (this.sideN || 0)) * k; this.cam.setViewOffset(this.w, this.h, this.sideN / 2, off, this.w, this.h);
    }
    input() {
      const c = this.cv, P = new Map(); let moved = 0, pd = 0, sx, sy, dg = 0; c.style.touchAction = 'none';
      this.soltar = () => {
        if (dg && this.onDrag) this.onDrag(null, 'solta');
        P.clear();
        dg = pd = 0;
        this.ded = null;
      };
      c.addEventListener('lostpointercapture', e => { if (P.has(e.pointerId)) this.soltar(); });
      c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch (x) { } moved = P.size > 1 ? 1 : 0; this.pk = 1; sx = e.clientX; sy = e.clientY; if (dg && P.size > 1 && this.onDrag) this.onDrag(null, 'solta'); /* segundo dedo desiste do arrasto, não confirma */ dg = P.size === 1 && this.tbl && this.onDrag && this.mode !== 'menu' ? this.onDrag(this.rayAt(sx, sy), 'start') : 0; this.ded = null; if (P.size === 2) { const [a, b] = [...P.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
      c.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; q[0] = e.clientX; q[1] = e.clientY; if (Math.hypot(e.clientX - sx, e.clientY - sy) > (e.pointerType === 'mouse' ? 6 : 13)) moved = 1; /* dedo treme mais que mouse */ if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd && !this.pinca((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pd)) this.zoom(pd / d); pd = d; moved = 1; } else if (moved && dg && this.onDrag) { this.ded = [e.clientX, e.clientY]; this.onDrag(this.rayAt(e.clientX, e.clientY), 'move'); } else if (moved && this.zo) this.arrastaMapa(dx, dy); else if (moved) { this.u.az -= dx * 0.006; this.u.pit = Math.max(-0.6, Math.min(0.6, this.u.pit + dy * 0.004)); } });
      const up = e => { if (P.delete(e.pointerId) && !moved && e.type === 'pointerup') { if (this.tbl) { if (this.onRay && this.mode !== 'menu') { const r = this.rayAt(e.clientX, e.clientY); if (e.pointerType === 'mouse' || !this.aproxima(r)) this.onRay(r); } } else { const i = this.pick(e.clientX, e.clientY); if (this.onTile) this.onTile(i); } } pd = 0; this.ded = null; if (dg && this.onDrag) this.onDrag(null, e.type === 'pointerup' ? 'end' : 'solta'); dg = 0; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });
    }
    zoom(f) { this.u.z = Math.max(0.5, Math.min(2.2, this.u.z * f)); }
    rayAt(X, Y) { const r = this.cv.getBoundingClientRect(), ray = this.ray || (this.ray = new T.Raycaster()); this.cam.updateMatrixWorld(); ray.setFromCamera(new T.Vector2((X - r.left) / r.width * 2 - 1, 1 - (Y - r.top) / r.height * 2), this.cam); return ray.ray; }
    // ponto do raio num plano deitado (y) ou em pé (z)
    hit(ray, y, z) { return ray.intersectPlane(z == null ? new T.Plane(new T.Vector3(0, 1, 0), -y) : new T.Plane(new T.Vector3(0, 0, 1), -z), new T.Vector3()); }
    pick(X, Y) {
      const p0 = this.rayAt(X, Y), p = p0.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -TOP), new T.Vector3()); if (!p) return -1;
      for (let i = 0; i < BD.N; i++) { const [x, z] = tileXZ(i), o = side(i) % 2, a = i % P ? 0.5 : 0.8, w = o && i % P ? 0.8 : a, d = o && i % P ? a : 0.8; if (Math.abs(p.x - x) <= w && Math.abs(p.z - z) <= d) return i; } return -1;
    }
    loop(now) {
      requestAnimationFrame(this.loop); if (this.lost || this.stop || document.hidden) return; const ms = now - this.last; if (ms <= 0 || (this.q === 0 && ms < 30)) return; this.last = now; this.frame(now, ms);
    }
    frame(now, ms) {
      const dt = Math.min(0.05, ms / 1000); this.nq = 1; this.resize(); this.adapt(ms); this.nq = 0;
      for (const a of this.anims) { if (a.t0 == null) a.t0 = now; const u = Math.min(1, (now - a.t0) / a.d); a.f(u); if (u >= 1) { this.anims.delete(a); a.ok(); } }
      if (this.q > 0 || this.mode !== 'menu') this.ticks.forEach(f => f(dt)); this.stepFx(now); this.camera(dt); this.r.render(this.scene, this.cam);
    }
  }
  root.RMStage = { Stage, fmt, icon, LIGHT, lerpAng, ease, back, out3 };
})(self);
