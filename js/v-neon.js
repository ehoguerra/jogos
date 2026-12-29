/* Rolê — Arena Neon. O mesmo piso e os mesmos disparos na prévia e nas partidas. */
(function (root) {
  'use strict';
  const T = root.THREE, M = root.RMMini, AR = root.RMArena, PS = root.RMPScene;
  const { kit, add, inst, glow } = AR.K, { VW, HOWTO, U } = root.RMViews;
  const estilo = document.createElement('style');
  estilo.textContent = `
.neon-menu{position:absolute;z-index:1;top:6px;right:6px;background:white}
.neon-jogo .mh{right:56px}
@media(min-width:900px){.neon-menu{top:14px;right:14px}.neon-jogo .mh{right:66px}}
@media(max-width:550px){.neon-jogo .ms>span{flex-direction:column;gap:2px;padding:3px 0}.neon-jogo .ms .av{width:20px;height:20px}}
@media(max-width:370px){.neon-jogo .n2 .cb{width:60px;height:60px}.neon-jogo .cbs{gap:6px;right:10px}.neon-jogo .cb{width:80px;height:80px}.neon-jogo .cb.ba{width:76px;height:76px}}
@media(max-height:520px) and (orientation:landscape){.neon-jogo .brf{padding:10px 65px 10px 10px}.neon-jogo .brf .card{gap:6px}.neon-jogo .brf .card>p{font-size:15px}.neon-jogo .rl{display:none}}
`;
  document.head.appendChild(estilo);
  const TAU = Math.PI * 2, anel = (g, r, w, y, cor) =>
    add(g, new T.RingGeometry(r - w, r, 80).rotateX(-Math.PI / 2), glow(cor), 0, y, 0);
  const cores = { friburgo: ['#34f5ff', '#ff57b7'], rio: ['#80ffbe', '#ffb340'], mundo: ['#b999ff', '#37fcda'] };
  function pista({ st, g, w, cols, S }) {
    const [a, b] = cores[S.cfg.map], redonda = w.id === 'borda';
    const base = new T.Group();
    g.add(base);
    kit(base, k => {
      if (redonda) {
        k.cyl(5.4, 4.8, 0.78, '#25265d', 0, -0.8, 0, 80);
        k.cyl(5.24, 5.2, 0.11, b, 0, -0.5, 0, 80);
      } else {
        k.add(new T.RoundedBoxGeometry(10.98, 0.95, 10.98, 3, 0.25), '#18183a', 0, -0.5, 0);
        k.add(new T.RoundedBoxGeometry(11.02, 0.1, 11.02, 2, 0.04), a, 0, -0.55, 0);
        for (let lado = 0; lado < 4; lado++) {
          const t = lado * TAU / 4, x = Math.sin(t), z = Math.cos(t), cor = lado % 2 ? a : b;
          for (let i = -2; i <= 2; i++) {
            const X = 5.37 * x + 2.1 * i * z, Z = 5.37 * z - 2.1 * i * x;
            k.box(2.04, 0.29, 0.29, '#53537f', X, -0.08, Z, t);
            k.box(1.86, 0.05, 0.13, cor, X, 0.21, Z, t);
          }
        }
      }
    });
    base.add(st.board(10.8, 10.8, 96, c => {
      c.translate(540, 540);
      c.beginPath();
      if (redonda) c.arc(0, 0, 540, 0, TAU);
      else c.roundRect(-540, -540, 1080, 1080, 48);
      c.clip();
      const grad = c.createRadialGradient(0, 0, 30, 0, 0, 670);
      grad.addColorStop(0, '#383678'); grad.addColorStop(1, '#121934');
      c.fillStyle = grad; c.fillRect(-540, -540, 1080, 1080);
      for (let j = 0; j < 4; j++) {
        c.rotate(Math.PI / 2);
        const cor = j % 2 ? a : b;
        c.strokeStyle = '#6463a6'; c.lineWidth = 1.6;
        for (let i = -5; i < 5; i++) {
          c.beginPath(); c.moveTo(i * 100, 0); c.lineTo(i * 100, 540); c.stroke();
        }
        c.strokeStyle = cor; c.shadowColor = cor; c.shadowBlur = 13;
        c.lineWidth = 6;
        c.beginPath(); c.arc(0, 0, 167, -0.64, 0.64); c.stroke();
        if (!redonda) {
          c.beginPath(); c.moveTo(505, -505); c.lineTo(505, 505); c.stroke();
        }
        for (let i = -1; i <= 1; i++) {
          c.beginPath(); c.moveTo(442, i * 46 - 15); c.lineTo(422, i * 46); c.lineTo(442, i * 46 + 15); c.stroke();
        }
        c.shadowBlur = 0;
      }
      c.fillStyle = '#9685e4';
      c.beginPath();
      for (const [x, z] of [[36, -120], [-82, 14], [-10, 14], [-36, 120], [82, -14], [10, -14]]) c.lineTo(x, z);
      c.fill();
    }, 0));
    if (redonda) anel(base, 5.4, 0.13, 0.014, b);
    const alvo = new T.Group();
    if (w.id === 'orbita') {
      g.add(alvo);
      anel(alvo, 1.55, 0.1, 0.019, '#ffe359');
      add(alvo, new T.CircleGeometry(1.5, 56).rotateX(-Math.PI / 2), glow('#ffca17', 0.35), 0, 0.012, 0);
      kit(alvo, k => {
        for (let i = 0; i < 12; i++) {
          const t = i * TAU / 12;
          k.box(0.19, 0.07, 0.14, '#ffec68', Math.sin(t) * 1.65, 0, Math.cos(t) * 1.65, t);
        }
      });
    }
    const armas = w.L.map(i => {
      const cano = kit(g, k => {
        k.box(0.23, 0.22, 0.42, '#f5f2ff', 0, -0.11, 0.54);
        k.box(0.25, 0.15, 0.24, '#21244c', 0, -0.09, 0.62);
        k.box(0.22, 0.2, 0.14, cols[i], 0, -0.1, 0.79);
      });
      const luz = add(cano, new T.SphereGeometry(0.095, 10, 6), glow('#fff4a5'), 0, 0, 0.88);
      return { cano, luz };
    });
    const cauda = inst(g, new T.SphereGeometry(0.22, 12, 8), 24, glow('#ffffff', 0.87));
    const miolo = inst(g, new T.SphereGeometry(0.13, 10, 6), 24, glow('#ffffff'));
    return {
      cam: { w: 11.7, d: 11.6, h: 1.8, pit: 1.01 }, sc: 1.06,
      tick(t) {
        if (redonda) { const r = w.def.raio(t) / 5.4; base.scale.set(r, 1, r); }
        if (w.id === 'orbita') {
          const [x, z] = w.def.zona(w, t);
          alvo.position.set(x, 0, z); alvo.rotation.y = t;
        }
        w.L.forEach((i, j) => {
          const p = w.P[i], { cano, luz } = armas[j];
          cano.visible = !!p.al;
          cano.position.set(p.x, p.y + 0.52, p.z);
          cano.rotation.y = w.def.mira(w, p);
          luz.visible = !p.cd;
        });
        cauda.count = miolo.count = w.K.tiros.length;
        w.K.tiros.forEach((q, i) => {
          cauda.col(i, q.quicou ? '#ffce23' : cols[q.i]);
          cauda.at(i, q.x - 0.023 * q.vx, 0.48, q.z - 0.023 * q.vz, 1, Math.atan2(q.vx, q.vz), 0, 0, 1, 2.4);
          miolo.at(i, q.x, 0.48, q.z);
        });
      },
    };
  }
  AR.VIS.rebote = AR.VIS.orbita = AR.VIS.borda = pista;

  VW.neon = A => {
    const st = A.st;
    let arena, V, bonecos;
    const fechar = () => { if (arena) arena.close(); arena = null; };
    const abrir = (S, m) => {
      if (arena && arena.m.sd !== m.sd) fechar();
      if (!arena) {
        arena = new AR.Arena(A, S, m, 'espaco');
        arena.box.classList.add('neon-jogo');
        const menu = document.createElement('button');
        menu.className = 'ib neon-menu';
        menu.setAttribute('aria-label', 'Menu da partida');
        menu.innerHTML = A.ic('list');
        menu.onclick = A.menu;
        arena.box.appendChild(menu);
      }
      arena.S = S;
    };
    function previa(S) {
      const g = st.setTable(S.cfg, A.light(), 13, 13, { bare: 1, none: 1, skin: PS.SK.espaco });
      PS.back('espaco', g, st);
      const cols = A.cols(), id = S.cfg.mode === 'circuito' ? 'rebote' : S.cfg.mode;
      const w = M.world(id, 93, S.pl.length, { rr: M.rng(4) }), vis = pista({ st, g, w, cols, S });
      bonecos = w.P.map((p, i) => {
        const tk = st.token(A.look(i), cols[i], 3.2, 1);
        tk.position.set(p.x, 0, p.z); tk.m.rotation.y = p.x > 0 ? -0.65 : 0.65;
        g.add(tk); return tk;
      });
      const anima = () => {
        const t = performance.now() / 1000;
        w.K.tiros = w.P.map((p, i) => {
          const a = w.def.mira(w, p), vx = Math.sin(a), vz = Math.cos(a), d = 1 + (t * 0.5 + i * 0.38) % 1 * 3.4;
          return { i, x: p.x + d * vx, z: p.z + d * vz, vx: vx * 10, vz: vz * 10 };
        });
        vis.tick(t % 4);
      };
      anima(); st.ticks.push(() => { if (!arena) anima(); });
      st.tv = { t: [0, 0.55, 0], az: 0.08, pit: 0.72, w: 12, d: 11.7, h: 2, up: 1 };
    }
    const marca = (g, v) => g !== 'borda' ? U.pl(v, 'ponto', 'pontos')
      : v >= 9000 ? 'de pé' : (v / 100).toFixed(1).replace('.', ',') + ' s';
    return {
      build(S) { V = S; previa(S); },
      sync(S) { V = S; if (arena && (!S.ph.m || S.ph.m.sd !== arena.m.sd)) fechar(); },
      free: fechar, get arena() { return arena; },
      bob: p => [bonecos[p]], score: (S, p) => String(S.pl[p].pt), unit: () => 'pts',
      res: (S, p) => U.pl(S.pl[p].pt, 'ponto', 'pontos'),
      roundName: S => 'Arena ' + S.round + ' de ' + S.cfg.rod,
      async play(e) {
        const [, k, g, lista] = e;
        if (k === 'mg' && arena) arena.start();
        if (k !== 'fimArena') return;
        fechar();
        A.X.play('ev');
        const linhas = lista.map(([p, pos, v, ganho]) => {
          V.pl[p].pt += ganho;
          return `<div><em>${pos + 1}</em>${A.av(p)}<b>${A.esc(A.nm(p))}<small>${marca(g, v)}</small></b><span>+${ganho} pts</span></div>`;
        });
        await A.flash(`<div class="card gm"><h2>${M.DEF[g].n}</h2><div class="rk">${linhas.join('')}</div></div>`, 2700);
      },
      live(S, h) {
        abrir(S, h.m);
        if (h.k === 'br') {
          if (!arena.bf) {
            arena.brief(L => L.forEach(p => A.act({ t: 'ok', p, sd: h.m.sd })));
            arena.bf.querySelector('.bh small').textContent = 'Arena ' + S.round + ' de ' + S.cfg.rod;
          }
          arena.ready(h);
        } else arena.start();
        return true;
      },
    };
  };
  HOWTO.neon = [
    ['game-controller', 'Duelo na arena', 'Use a alavanca ou WASD para andar. No mesmo aparelho, a segunda pessoa usa as setas ou o outro lado da tela.'],
    ['crosshair', 'Atire e desvie', 'A mira segue o rival mais perto. Segure E para atirar e pule com Espaço. A segunda pessoa atira com Shift direito e pula com Enter.'],
    ['planet', 'Três arenas', 'No Ricochete, acertar depois de uma quicada vale o dobro. Na Órbita, siga o círculo dourado. Em Sem chão, empurre os outros para fora.'],
    ['trophy', 'Some pontos', 'Cada pessoa que você supera na rodada vale 1 ponto. O primeiro lugar rende mais 1. Quem somar mais pontos vence.'],
  ];
})(self);
