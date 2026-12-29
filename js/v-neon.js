/* Rolê — Arena Neon. O mesmo piso e os mesmos disparos na prévia e nas partidas. */
(function (root) {
  'use strict';
  const T = root.THREE, M = root.RMMini, AR = root.RMArena, PS = root.RMPScene;
  const { kit, add, inst, glow } = AR.K, { VW, HOWTO, U } = root.RMViews;
  const estilo = document.createElement('style');
  estilo.textContent = `
.neon-menu{position:absolute;z-index:1;top:6px;right:6px;width:44px;height:44px;background:white}
.neon-jogo .mh{right:56px}
.neon-jogo .ms>span{justify-content:center}
.neon-jogo .brf .card{min-height:0}
.neon-jogo:not(.briga-jogo) .cb.ba::after{content:'segure';display:block;font:800 12px/1.1 "Nunito Sans",sans-serif}
.briga-jogo .cb.ba{font-size:16px}
.briga-jogo .cb.ba.lanca,.briga-jogo .cb.bj.fuga{background:#ffd345;color:var(--ink)}
.briga-jogo .n2 .cp .cb.ba{font-size:clamp(11px,3.1vw,14px)}
.neon-jogo .cb.ba.on{background:var(--sun)}
.neon-jogo .cb.bj{-webkit-text-stroke:3px var(--ink);paint-order:stroke fill}
.neon-jogo .n2{--lado:min(49vw,182px);--aro:clamp(92px,32vh,110px)}
.neon-jogo .n2 .joy{width:var(--lado);height:calc(var(--aro) + 38px)}
.neon-jogo .n2 .joy i{width:var(--aro);height:var(--aro);left:calc(50% - var(--aro)/2);bottom:30px}
.neon-jogo .n2 .joy b{width:calc(var(--aro)/2);height:calc(var(--aro)/2);left:calc(50% - var(--aro)/4);bottom:calc(30px + var(--aro)/4)}
.neon-jogo .n2 .cbs{left:0;width:var(--lado);justify-content:center;bottom:calc(var(--aro) + 45px);flex-direction:row;gap:8px}
.neon-jogo .n2 .cp+.cp .cbs{left:auto;right:0;flex-direction:row-reverse}
.neon-jogo .n2 .cb,.neon-jogo .n2 .cb.ba{width:calc((var(--lado) - 24px)/2);height:calc((var(--lado) - 24px)/2);font-size:15px}
.neon-jogo .n2 .cn{left:0;width:var(--lado);text-align:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 6px}
.neon-jogo .n2 .cp+.cp .cn{left:auto;right:0}
@media(min-width:900px){.neon-menu{top:14px;right:14px}.neon-jogo .mh{right:66px}}
@media(max-width:550px),(max-width:820px) and (orientation:landscape){
  .neon-jogo .ms>span{flex-direction:column;gap:2px;padding:3px 0}
  .neon-jogo .ms .av{width:20px;height:20px}
}
@media(max-width:550px),(max-height:520px){
  .neon-jogo .brf{padding:58px 12px 12px}
  .neon-jogo .brf .card{gap:8px;padding:14px}
  .neon-jogo .brf .card>p{font-size:16px}
  .neon-jogo .kc{gap:5px}
  .neon-jogo .kc span{font-size:14px;gap:5px;padding:5px 8px}
  .neon-jogo .kc u{padding:2px 5px}
  .neon-jogo .rl{display:none}
}
@media(max-width:380px){
  .neon-jogo .n1 .cbs{gap:8px;right:10px}
  .neon-jogo .n1 .cb,.neon-jogo .n1 .cb.ba{width:24vw;height:24vw}
  .neon-jogo .n1 .joy i{left:12px;width:112px;height:112px}
  .neon-jogo .n1 .joy b{left:40px;bottom:62px;width:56px;height:56px}
}
@media(max-height:580px) and (orientation:portrait){
  .neon-jogo .n2{--lado:min(49vw,162px);--aro:96px}
}
@media(orientation:landscape){
  .neon-jogo .ms{grid-template-columns:repeat(var(--jogadores),minmax(0,106px))}
  .neon-jogo .n2{--lado:clamp(132px,26vw,176px)}
  .neon-jogo .n1 .cbs{flex-direction:column-reverse;gap:14px;bottom:24px;right:clamp(18px,5vw,42px)}
  .neon-jogo .n1 .cb,.neon-jogo .n1 .cb.ba{width:clamp(70px,27vh,98px);height:clamp(70px,27vh,98px);margin:0}
  .neon-jogo .n1 .joy i{width:112px;height:112px;left:18px}
  .neon-jogo .n1 .joy b{width:56px;height:56px;left:46px;bottom:62px}
}
@media(max-height:520px) and (orientation:landscape){
  .neon-jogo .brf{place-items:center;padding:56px 12px 10px}
  .neon-jogo .brf .card{gap:5px;padding:8px 14px;max-width:540px}
  .neon-jogo .brf .card>p{font-size:15px}
  .neon-jogo .bh h2{font-size:23px}
  .neon-jogo .brf .btn{min-height:44px}
  .neon-jogo .kc{justify-content:center}
}
`;
  document.head.appendChild(estilo);
  const TAU = Math.PI * 2, anel = (g, r, w, y, cor) =>
    add(g, new T.RingGeometry(r - w, r, 80).rotateX(-Math.PI / 2), glow(cor), 0, y, 0);
  const cores = { friburgo: ['#34f5ff', '#ff57b7'], rio: ['#80ffbe', '#ffb340'], mundo: ['#b999ff', '#37fcda'] };
  function pista(contexto) {
    const { st, g, w, cols, S } = contexto;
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

  // O mesmo painel de disputa atende às duas séries de arenas.
  const serie = (A,briga,E) => {
    const circuito = E?.circuito, total = S=>circuito ? E.total(S) : S.cfg.rod;
    const fundo = id => circuito ? ({fatia:'doces', pouso:'espaco', perolas:'farol', remo:'orla', cordao:'blocos'}[id] || circuito.fundo) : ({boia:'orla', carga:'vulcao', molas:'espaco'})[id] || 'espaco';
    const st = A.st;
    let arena, V, bonecos;
    const fechar = () => { if (arena) arena.close(); arena = null; };
    const abrir = (S, m) => {
      if (arena && arena.m.sd !== m.sd) fechar();
      if (!arena) {
        arena = new AR.Arena(A, S, m, fundo(m.g));
        arena.box.classList.add(circuito ? 'circuito-sala' : 'neon-jogo');
        if (briga) arena.box.classList.add('briga-jogo');
        arena.box.style.setProperty('--jogadores', arena.w.m);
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
      const id = S.cfg.mode === 'circuito' ? circuito ? circuito.provas[0] : (briga ? 'boia' : 'rebote') : S.cfg.mode;
      const skin = fundo(id), cols = A.cols();
      const g = st.setTable(S.cfg, A.light(), 13, 13, { bare: 1, none: 1, skin: PS.SK[skin] });
      PS.back(skin, g, st);
      const w = M.world(id, 93, S.pl.length, { rr: M.rng(4), tm:S.tm, one:circuito?.cat==='um'?0:-1 });
      const vazio=()=>{};
      const contexto = {st,g,w,cols,S,A,tc:AR.CORES, on:0, pl:[], say:vazio, shake:vazio, burst:vazio, nearMe:()=>false};
      const vis = AR.VIS[id](contexto);
      bonecos = w.P.map((p, i) => {
        const tk = st.token(A.look(i), cols[i], 3.2, 1);
        tk.position.set(p.x, 0, p.z); tk.m.rotation.y = p.x > 0 ? -0.65 : 0.65;
        g.add(tk); return tk;
      });
      contexto.tk = bonecos;
      if (circuito) {
        // Prévia leve com o cenário real e os robôs da primeira prova.
        let acumulado=0;
        const animar = dt=>{
          if (arena || w.end) return;
          acumulado+=Math.min(.1,dt);
          if (acumulado<1/30) return;
          while (acumulado>=1/60) { M.tick(w,1/60); acumulado-=1/60; }
          w.fx.length=0;
          vis.tick(w.t,1/30);
          bonecos.forEach((tk,i)=>{
            const p=w.P[i];
            tk.visible=!(vis.hide && vis.hide(p));
            tk.position.set(p.x,p.y+(vis.lift||0),p.z);
            tk.m.rotation.y=p.a;
          });
        };
        w.t=0;
        st.tv={t:[0,.45,0],az:0,pit:.92,w:12,d:12,h:2,...vis.cam,up:1};
        animar(1/30);
        st.ticks.push(animar);
        return;
      }
      const anima = () => {
        const t = performance.now() / 1000;
        if (briga) {
          w.P.forEach((p,i)=>{ bonecos[i].m.rotation.y = p.a + Math.sin(t*1.8+i)*.4; });
          return vis.tick(t%9,1/30);
        }
        w.K.tiros = w.P.map((p, i) => {
          const a = w.def.mira(w, p), vx = Math.sin(a), vz = Math.cos(a), d = 1 + (t * 0.5 + i * 0.38) % 1 * 3.4;
          return { i, x: p.x + d * vx, z: p.z + d * vz, vx: vx * 10, vz: vz * 10 };
        });
        vis.tick(t % 4);
      };
      anima(); st.ticks.push(() => { if (!arena) anima(); });
      st.tv = { t: [0, 0.55, 0], az: 0.08, pit: 0.72, w: 12, d: 11.7, h: 2, up: 1 };
    }
    const marca = (g, v) => circuito && ['um','times'].includes(M.DEF[g].cat) ?
      (v===500?'Empate':v===1000?'Vitória':'Derrota') : M.DEF[g].kind !== 'surv' ? U.pl(v, 'ponto', 'pontos')
      : v >= 9000 ? (briga ? U.pl(Math.floor((v-9000)/100),'vida','vidas') + ' · ' + U.pl(v%100,'arremesso','arremessos') : 'de pé') : (v / 100).toFixed(1).replace('.', ',') + ' s';
    return {
      build(S) { V = S; previa(S); },
      sync(S) { V = S; if (arena && (!S.ph.m || S.ph.m.sd !== arena.m.sd)) fechar(); },
      free: fechar, get arena() { return arena; },
      bob: p => [bonecos[p]], score: (S, p) => String(S.pl[p].pt), unit: () => 'pts',
      res: (S, p) => U.pl(S.pl[p].pt, 'ponto', 'pontos'),
      roundName: S => S.finalistas ? 'Desempate' : 'Arena ' + S.round + ' de ' + total(S),
      async play(e) {
        const [, k, g, lista] = e;
        if (k === 'mg' && arena) arena.start();
        if (k !== 'fimArena') return;
        fechar();
        A.X.play('ev');
        const linhas = lista.map(([p, pos, v, ganho]) => {
          V.pl[p].pt += ganho;
          return `<div><em>${pos + 1}</em>${A.av(p)}<b>${A.esc(A.nm(p))}<small>${e[4]===p?'Chefão · ':V.tm?'Time '+('ABCD'[V.tm[p]])+' · ':''}${marca(g, v)}</small></b><span>+${ganho} pts</span></div>`;
        });
        await A.flash(`<div class="card gm"><h2>${M.DEF[g].n}</h2><div class="rk">${linhas.join('')}</div></div>`, 2700);
      },
      live(S, h) {
        abrir(S, h.m);
        if (h.k === 'br') {
          if (!arena.bf) {
            arena.brief(L => L.forEach(p => A.act({ t: 'ok', p, sd: h.m.sd })));
            const titulo=arena.bf.querySelector('.bh small');
            titulo.textContent = S.finalistas ? 'Desempate · Vale 1 ponto' : (circuito ? titulo.textContent+' · ' : '') + 'Arena ' + S.round + ' de ' + total(S);
          }
          arena.ready(h);
        } else arena.start();
        return true;
      },
    };
  };
  for (const [id,c] of Object.entries(M.CIRCUITOS)) {
    VW[id]=A=>serie(A,false,root.RMCore.REG[id]);
    HOWTO[id]=[['trophy',c.n,c.regra],...c.provas.map(g=>{
      const d=M.DEF[g]; return [d.ic,d.n,d.d];
    })];
  }
  VW.neon = A => serie(A,false);
  VW.briga = A => serie(A,true);
  HOWTO.briga = [
    ['hand-fist','Agarre um rival','Ande com a alavanca ou WASD. Aproxime-se e toque em Agarrar ou aperte E. De longe, você dá um passo rápido na direção do rival.'],
    ['hand-grabbing','Mire e lance','Vire para uma borda e toque de novo para lançar o rival. Depois de um segundo e meio, o arremesso sai sozinho.'],
    ['person-simple-run','Escape a tempo','Se alguém agarrar você, toque duas vezes em Pular ou aperte Espaço duas vezes. No mesmo teclado, o segundo jogador usa setas, Shift direito e Enter.'],
    ['medal','Fique de pé','Cada um tem três vidas. Derrube os rivais para ser o último de pé. Se o tempo acabar, valem as vidas restantes e depois os arremessos.'],
  ];
  HOWTO.neon = [
    ['game-controller', 'Duelo na arena', 'Use a alavanca ou WASD para andar. No mesmo aparelho, a segunda pessoa usa as setas ou o outro lado da tela.'],
    ['crosshair', 'Atire e desvie', 'A mira segue o rival mais perto. Segure E para atirar e pule com Espaço. A segunda pessoa atira com Shift direito e pula com Enter.'],
    ['planet', 'Três arenas', 'No Ricochete, acertar depois de uma quicada vale o dobro. Na Órbita, siga o círculo dourado. Em Sem chão, empurre os outros para fora.'],
    ['trophy', 'Some pontos', 'Cada pessoa que você supera na rodada vale 1 ponto. O primeiro lugar rende mais 1. Quem somar mais pontos vence.'],
  ];
})(self);
