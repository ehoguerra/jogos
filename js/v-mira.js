/* Rolê — Mira Relâmpago. O mesmo estande da mesa, visto do lançador. */
(function (root) {
  'use strict';
  const T = root.THREE, { Kit } = root.RMScenery, { VW, HOWTO, U } = root.RMViews;
  const { clone, REG } = root.RMCore, E = REG.mira;
  const css = document.createElement('style');
  css.textContent = `
#hud:has(.mi-live) #pan{display:contents}
#hud:has(.mi-live) :is(#pls,#info,#tb,#sc,#se,#emo){display:none}
#hud:has(.mi-live) #side #sm{min-width:44px;min-height:44px}
#hud:has(.mi-live) #side{position:fixed;inset:calc(8px + env(safe-area-inset-top)) calc(8px + env(safe-area-inset-right)) auto auto;width:auto;z-index:3}
.mi-live{position:fixed;inset:0;overflow:hidden;touch-action:none;cursor:none;color:#fff;font:20px/1 var(--d);user-select:none;background:linear-gradient(#05193277,transparent 21%,transparent 81%,#05193299)}
.mi-live.mi-tv{cursor:default}.mi-live *{pointer-events:none}
.mi-live :is(header,footer){position:absolute;left:calc(9px + env(safe-area-inset-left));display:flex;gap:7px;align-items:center}
.mi-live header{top:calc(8px + env(safe-area-inset-top));right:calc(62px + env(safe-area-inset-right))}
.mi-live footer{bottom:calc(12px + env(safe-area-inset-bottom));flex-direction:column;align-items:start}
.mi-live span,.mi-load{display:flex;align-items:center;justify-content:center;gap:6px;min-width:0;border-radius:13px;padding:9px 12px;background:#082238ed;box-shadow:0 3px 0 #06162466}
.mi-live .i{height:19px;width:19px;flex-shrink:0}
.mi-live em{font-style:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mi-live .mi-time{color:#8ef6eb;flex:none;font-variant-numeric:tabular-nums}
.mi-live .mi-time.hot{background:#a21f31;color:white}
.mi-live .mi-points,.mi-live .mi-combo{flex:none;color:#ffda56}
.mi-live .mi-combo.on{color:#10233b;background:#ffcd35}
.mi-live .mi-bar{position:absolute;inset:0 0 auto;height:4px;transform-origin:left;background:#72fff4}
.mi-live .mi-bar.hot{background:#ff6370}
.mi-live .mi-meter{display:flex;gap:4px;min-width:116px;height:18px}
.mi-meter i{flex:1;background:#415b6d;border-radius:7px 7px 2px 2px}
.mi-meter i.on{background:#63f8ec;box-shadow:inset 0 -4px #14a8b6}
.mi-load small{font:15px/1.15 var(--d);color:#8ef6eb;display:none}
.mi-load.empty{position:relative;overflow:hidden}.mi-load.empty small{display:block}.mi-load.empty .mi-meter{display:none}
.mi-load.empty::after{content:'';position:absolute;inset:auto 0 0;height:4px;transform:scaleX(var(--mi-recarga));transform-origin:left;background:#63f8ec}
.mi-live .mi-start{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);font:clamp(52px,11vh,96px)/1 var(--d);text-shadow:0 6px #081f3a,0 0 28px #061624}
.mi-pointer{position:absolute;width:34px;height:34px;margin:-17px;filter:drop-shadow(0 1px 2px #12172a);transition:opacity .12s}
.mi-pointer.mi-touch{opacity:0}
.mi-pointer .i{width:100%;height:100%}.mi-pointer.hit{color:#ffeb42}
.mi-live .mi-trail{position:absolute;transform:translate(-50%,-50%);font:clamp(23px,4.7vh,38px)/1 var(--d);color:#ffdb4c;text-shadow:0 3px 1px #051831,0 0 5px #051831;animation:mi-trail .58s ease-out forwards}
@keyframes mi-trail{to{transform:translate(-50%,-150%);opacity:0}}
.mi-tv .mi-pointer{display:none}
.mi-guide{display:flex;gap:5px;justify-content:center}
.mi-guide span{display:flex;gap:4px;align-items:center;justify-content:center;flex:auto;font:16px/1.1 var(--d);background:#e6f4fa;color:#214660;border-radius:11px;padding:8px 4px}
.mi-guide span:last-child{color:#653608;background:#ffedaf}.mi-guide .i{width:18px;height:18px;flex:none}
@media(max-width:350px),(max-height:440px){.mi-guide span{font-size:14px}.mi-guide .i{width:14px;height:14px}}
@media(max-width:610px) and (orientation:landscape){.mi-guide .i{display:none}}
@media(max-width:520px),(max-height:440px){
.mi-live{font-size:17px}.mi-live header{gap:4px}.mi-live span,.mi-load{padding:9px 7px;gap:3px;border-radius:11px}
.mi-live .i{width:15px;height:15px}.mi-pointer .i{width:100%;height:100%}
.mi-live .mi-meter{height:13px;min-width:83px}
.mi-live .mi-name .i{display:none}.mi-live footer{gap:4px}
}
@media(max-height:440px){.mi-live footer{flex-direction:row;align-items:center}}
`; document.head.appendChild(css);

  const marinho = '#112d48', azul = '#146593', claro = '#54f4e6', amarelo = '#ffbf14', branco = '#fff9e9';
  function estande(st, tb) {
    const k = new Kit(), cor = { friburgo: '#218981', rio: '#1488bc', mundo: '#7054ae' }[st.cfg.map];
    // Pista com linhas de fuga, luzes de contagem e três lançadores.
    k.box(12, .09, 12, marinho, 0, 0, 0);
    for (let i = -1; i <= 1; i++) {
      const x = i * 3.72;
      k.box(3.54, .06, 11.5, i ? '#305571' : '#366281', x, .09, 0);
      k.box(3.65, 4.35, .32, cor, x, .12, -5.72);
      k.box(3.5, 3.25, .12, '#244966', x, .47, -5.5);
      for (let j = 0; j < 7; j++) k.box(3.42, .022, .05, '#102d44', x, .91 + j * .39, -5.42);
      for (const d of [-1, 1]) {
        k.box(.11, .04, 11.4, cor, x + d * 1.62, .15, 0);
        k.box(.12, 4.3, .12, marinho, x + d * 1.76, .12, -5.46);
        k.box(.07, 2.88, .13, claro, x + d * 1.64, .78, -5.39);
        for (let j = 0; j < 8; j++) k.box(.08, .015, .48, branco, x + d * 1.36, .155, -4.75 + j * 1.4);
      }
      k.cyl(1.03, 1.18, .2, marinho, x, .15, -1.1, 24).cyl(.91, .91, .08, claro, x, .35, -1.1, 24).cyl(.83, .87, .1, azul, x, .43, -1.1, 24);
      for (let j = 0; j < 3; j++) {
        const z = 1.1 + j * .73;
        for (const d of [-1, 1]) k.box(.9, .03, .17, j === 0 ? claro : cor, x + d * .36, .15, z, -d * .52);
      }
      const placa = st.board(2.3, 1.7, 94, c => {
        U.txt(c, '0' + (i + 2), 115, 88, 142, '#79acc4');
      });
      placa.rotation.x = Math.PI / 2; placa.position.set(x, 2.07, -5.33); tb.add(placa);
    }
    for (const d of [-1, 1]) {
      k.box(.44, 1.1, 11.9, cor, 5.76 * d, .09, 0).box(.48, .12, 12, marinho, 5.76 * d, 1.18, 0);
      for (let j = 0; j < 8; j++) k.box(.42, .045, .8, j % 2 ? claro : amarelo, 5.76 * d, 1.3, -5.2 + j * 1.5);
      k.box(.48, 4.65, .59, marinho, 5.76 * d, .09, -5.67);
    }
    k.box(12, .38, .6, marinho, 0, 4.44, -5.65);
    for (let j = -5; j <= 5; j++) k.box(.66, .22, .16, j % 2 ? branco : amarelo, j, 4.5, -5.39);
    const nome = st.board(4.95, .62, 118, c => {
      c.fillStyle = marinho; c.fillRect(0, 0, 495, 62);
      U.ico(c, 'lightning', 38, 31, 41, amarelo);
      U.txt(c, 'MIRA RELÂMPAGO', 248, 32, 44, branco);
      U.ico(c, 'lightning', 457, 31, 41, amarelo);
    });
    nome.rotation.x = Math.PI / 2; nome.position.set(0, 4.06, -5.27); tb.add(nome);
    tb.add(k.mesh());
    return nome;
  }
  function disco(ouro) {
    const k = new Kit(), cor = ouro ? amarelo : '#ff4e19';
    // Frente no plano z = 0 para o raio visual coincidir com o de pontuação.
    for (const [r, z, c] of [[1, -.18, marinho], [.95, -.14, branco], [.85, -.1, cor], [.61, -.069, branco], [.4, -.035, cor]]) {
      k.add(new T.CylinderGeometry(r, r, .08, 36), c, 0, 0, z, Math.PI / 2);
    }
    if (ouro) k.add(new T.TorusGeometry(.96, .055, 6, 36), amarelo, 0, 0, -.045);
    return k.mesh(null, 0, 0);
  }
  function lancador() {
    const k = new Kit();
    const tubo = (r, l, z, c) => k.add(new T.CylinderGeometry(r, r, l, 12), c, 0, 0, z, Math.PI / 2);
    tubo(.069, .35, -.16, marinho); tubo(.074, .075, -.29, amarelo); tubo(.072, .019, -.236, claro);
    k.add(new T.RoundedBoxGeometry(.21, .195, .35, 2, .038), branco, 0, -.02, .015);
    k.add(new T.RoundedBoxGeometry(.19, .146, .09, 2, .025), azul, 0, -.02, .175);
    k.box(.14, .065, .027, marinho, 0, -.04, .214).box(.105, .019, .028, claro, 0, -.017, .218);
    for (const d of [-1, 1]) {
      k.box(.023, .084, .24, azul, d * .1, -.076, .018);
      k.box(.021, .049, .08, marinho, d * .045, .073, .092);
      for (let j = 0; j < 3; j++) k.box(.016, .061, .02, claro, .11 * d, -.064, -.059 + j * .044);
    }
    k.box(.073, .046, .067, marinho, 0, .052, -.125).box(.039, .029, .027, amarelo, 0, .079, -.09);
    k.box(.14, .19, .17, marinho, 0, -.26, .078, 0, -.27);
    k.sph(.13, azul, .04, -.19, .12, 1, .92, 1.1);
    return k.mesh(null, 0, 0);
  }

  VW.mira = A => {
    const st = A.st, rig = new T.Group(), pistola = lancador();
    const mesa = { t: [0, 1.42, -.25], az: 0, pit: .61, w: 12.3, d: 9.8, h: 4.1, up: 1 };
    const discos = Array.from({ length: 3 }, () => [disco(false), disco(true)]);
    const raio = new Kit().cyl(.008, .015, 1, '#abfffc', 0, -.5, 0, 6).mesh(null, 0, 0);
    const alto = new T.Vector3(0, 1, 0);
    let V, jogo, placa, tempo = 0;
    function parar() {
      if (!jogo) return;
      jogo.el.remove(); jogo = null; st.tv = mesa;
      raio.visible = pistola.visible = false;
      placa.scale.setScalar(1);
      rig.position.set(0, 0, 0); rig.rotation.x = 0;
      st.setView('follow'); A.fit();
    }
    function descanso(dt) {
      tempo += dt;
      discos.forEach(([normal, ouro], i) => {
        const m = i === 1 ? ouro : normal;
        normal.visible = i !== 1; ouro.visible = i === 1;
        m.position.set((i - 1) * 3.72, 2.08 + .37 * Math.sin(tempo * 1.9 + i), -1.17);
        m.scale.setScalar(1.2); m.rotation.set(-.32, Math.sin(tempo + i) * .25, 0);
      });
    }

    function montar(S) {
      const p = S.turn, joga = A.isMine(p), q = clone(S.mi), agora = performance.now();
      A.panel(`<div class="mi-live${joga ? '' : ' mi-tv'}" aria-label="Estande de tiro">
        <div class="mi-bar"></div>
        <header><span class="mi-name">${A.ic(joga ? 'crosshair' : 'eye')}<em>${A.esc(A.nm(p))}</em></span>
          <span class="mi-time">${A.ic('timer')}<em></em></span><span class="mi-points">${A.ic('star')}<em></em></span>
        </header>
        <footer><span class="mi-combo">${A.ic('lightning')}<em></em></span>
          <div class="mi-load"><div class="mi-meter">${'<i></i>'.repeat(E.PENTE)}</div><small>Recarregando</small></div>
        </footer>
        <div class="mi-pointer">${A.ic('crosshair')}</div>
        <div class="mi-start"></div>
      </div>`);
      const el = A.$('.mi-live'), $ = s => el.querySelector(s);
      // O relógio do painel inclui a folga da rede. Aqui mostramos o da prova.
      A.$('#tb').remove();
      const passado = S.resta == null ? 0 : (S.ph.lim - S.resta) * 1000;
      const inicio = agora + 1200 - Math.max(passado, q.ultimo ? q.ultimo.ms + 1200 : 0);
      const j = jogo = {
        el, joga, q, inicio, p, rod: S.round, ms: -1, alvoX: 0, alvoY: 0, fx: -1e4, enviado: false,
        tmp: $('.mi-time em'), pt: $('.mi-points em'), seq: $('.mi-combo em'), carga: $('.mi-load'), barra: $('.mi-bar'),
        pente: el.querySelectorAll('.mi-meter i'), mira: $('.mi-pointer'), aviso: $('.mi-start'),
      };
      if (joga) {
        el.onpointermove = e => {
          j.toque = e.pointerType === 'touch';
          j.alvoX = e.clientX - st.w / 2; j.alvoY = e.clientY - st.h / 2;
        };
        el.onpointerdown = e => {
          if (!e.isPrimary || e.button !== 0 || j.ms < 0 || j.enviado || !j.esc) return;
          e.preventDefault(); el.onpointermove(e);
          const mira = v => Math.max(-1000, Math.min(1000, Math.round(v / j.esc)));
          const x = mira(j.alvoX), y = mira(j.alvoY - j.dy), ms = j.ms;
          if (!E.tiro(S, j.q, ms, x, y)) return;
          efeito(j);
          A.act({ t: 'tiro', ms, x, y });
        };
      }
      st.setView('follow');
      quadro(0);
    }

    function efeito(j) {
      const { valor, centro, x, y } = j.q.ultimo;
      j.fx = performance.now();
      if (!j.joga) { j.alvoX = x * j.esc; j.alvoY = y * j.esc + j.dy; }
      A.X.play('hit'); if (valor) A.X.play(centro ? 'coin' : 'pop');
      const f = document.createElement('b');
      f.className = 'mi-trail'; f.textContent = valor ? (centro ? '★ +' : '+') + valor : '×';
      f.style.left = Math.max(45, Math.min(st.w - 45, st.w / 2 + x * j.esc)) + 'px';
      f.style.top = Math.max(65, st.h / 2 + y * j.esc + j.dy) + 'px';
      j.el.appendChild(f); f.onanimationend = () => f.remove();
    }

    function quadro(dt) {
      const j = jogo;
      if (!j) return descanso(dt);
      const agora = performance.now(), q = j.q, total = V.cfg.tempo * 1000;
      const ms = j.ms = Math.max(Math.floor(agora - j.inicio), q.ultimo ? q.ultimo.ms : -1200);
      if (ms >= total && j.joga && !j.enviado) {
        j.enviado = true;
        A.act({ t: 'fim' }); return;
      }
      const tiro = q.ultimo, passou = agora - j.fx;
      if (j.w !== st.w || j.h !== st.h) {
        j.alvoX = j.alvoY = 0;
        j.w = st.w; j.h = st.h;
      }
      const falta = Math.max(0, total - Math.max(ms, 0)), recarga = q.tiros > 0 && !(q.tiros % E.PENTE) && ms < q.livre;
      const texto = (el, t) => { if (el.textContent !== t) el.textContent = t; };
      texto(j.tmp, (falta / 1000).toFixed(1).replace('.', ',') + ' s');
      j.tmp.parentNode.classList.toggle('hot', falta < 3000);
      j.barra.style.transform = `scaleX(${falta / total})`;
      j.barra.classList.toggle('hot', falta < 3000);
      texto(j.pt, q.pt + ''); texto(j.seq, (q.seg === 1 ? '1 acerto' : q.seg + ' seguidos') + ' · ×' + E.combo(q));
      j.seq.parentNode.classList.toggle('on', q.seg >= 3);
      texto(j.aviso, ms < 0 ? (ms < -600 ? '2' : '1') : j.enviado ? 'Fim!' : '');
      j.carga.classList.toggle('empty', recarga);
      if (recarga) j.carga.style.setProperty('--mi-recarga', 1 - (q.livre - ms) / E.RECARGA);
      j.pente.forEach((b, i) => b.classList.toggle('on', i < E.PENTE - q.tiros % E.PENTE));
      j.mira.style.transform = `translate(${st.w / 2 + j.alvoX}px,${st.h / 2 + j.alvoY}px)`;
      j.mira.classList.toggle('hit', !!tiro && passou < 130 && !!tiro.valor);
      j.mira.classList.toggle('mi-touch', j.toque && passou > 105);

      // As placas estão a profundidades diferentes. Projetar pelo campo de visão
      // da câmera mantém os centros alinhados ao dedo mesmo ao virar a tela.
      const { w, h } = st, tan = Math.tan(st.cam.fov * Math.PI / 360);
      const esc = j.esc = Math.max(1, Math.min(w, (h - 120) / .6, 1.18 * h)) / 1000;
      j.dy = (w < h ? -.012 : -.045) * h;
      placa.scale.setScalar(Math.min(1, 1.96 * w / h));
      const px = 2 * tan / h, pit = .22, dist = 7.5;
      st.panel = st.panelNow = st.topPad = st.inR = st.inL = st.sideN = 0;
      st.tv = { up: 1, t: [0, 2.83, -1], az: 0, pit, w: dist * px * w / 1.02, d: 0, h: 0 };
      st.aim(true);
      rig.position.set(0, 2.83 + Math.sin(pit) * dist, -1 + Math.cos(pit) * dist);
      rig.rotation.x = -pit;
      discos.forEach(par => par.forEach(m => { m.visible = false; }));
      for (const a of E.alvos(V, q, Math.max(0, ms))) {
        const m = discos[a.i][+a.ouro], z = 6.7 * 91 / a.r;
        m.position.set(a.x * esc * px * z, -(a.y * esc + j.dy) * px * z, -z);
        m.scale.setScalar(a.r * esc * px * z);
        m.rotation.set(0, 0, 0); m.visible = true;
      }
      const recuo = Math.max(0, 1 - passou / 180) ** 2;
      // Lançador de brinquedo na mão direita, com recuo e clarão do disparo.
      pistola.visible = true;
      pistola.position.set(Math.min(.25, w * px * .26) + j.alvoX * px * .1, -tan + .025 * recuo, -1.07 + .06 * recuo);
      pistola.rotation.set(.075 + recuo * .18 - j.alvoY * px * .18, .24 - j.alvoX * px * .38, -.06);
      raio.visible = passou < 95 && !!tiro;
      if (raio.visible) {
        const b = new T.Vector3(0, 0, -.34).applyQuaternion(pistola.quaternion).add(pistola.position);
        const v = new T.Vector3(tiro.x * esc * px * 5, -(tiro.y * esc + j.dy) * px * 5, -5).sub(b);
        raio.position.copy(b).addScaledVector(v, .5); raio.scale.y = v.length();
        raio.quaternion.setFromUnitVectors(alto, v.normalize());
      }
    }

    return {
      build(S) {
        V = S;
        const tb = st.setTable(S.cfg, A.light(), 12, 12);
        placa = estande(st, tb); tb.add(rig); rig.add(...discos.flat(), pistola, raio);
        pistola.visible = raio.visible = false;
        descanso(0); st.tv = mesa; st.ticks.push(quadro); st.shadow();
      },
      sync(S) {
        V = S;
        if (S.ph.k !== 'miraTiro' || (jogo && (jogo.p !== S.turn || jogo.rod !== S.round))) return parar();
        if (jogo && S.mi.tiros >= jogo.q.tiros) {
          const novo = S.mi.tiros > jogo.q.tiros;
          jogo.q = clone(S.mi);
          if (novo && !jogo.joga) efeito(jogo);
        }
      },
      live(S, h) {
        if (h.k !== 'miraTiro' || (A.isMine(S.turn) && A.seat(S.turn).afk)) return false;
        if (!jogo || !jogo.el.isConnected) montar(S);
        return true;
      },
      ask(S, h, p) {
        const d = E.desafio(S);
        A.panel(A.head(p, A.you(p), d.n + '. ' + d.d + ' Toque nos discos para atirar.') +
          `<div class="mi-guide"><span>${A.ic('target')}Disco 10</span><span>${A.ic('crosshair')}Centro ${d.n === 'Precisão' ? 30 : 20}</span><span>${A.ic('star')}Ouro ×2</span></div>` +
          `<button class="btn p" id="mi-go">${A.ic('target')}Começar série de ${S.cfg.tempo} s</button>`);
        A.$('#mi-go').onclick = () => { A.done('Preparando a mira…'); A.act({ t: 'pronto' }); };
      },
      idle: () => 'vai começar a série',
      async play([, k, p, pt, ac, tiros, centro, total]) {
        if (k !== 'serie') return;
        parar(); V.pl[p].pt = total;
        A.status(A.nm(p) + ' marcou ' + pt + ' pontos', p);
        A.X.play(pt ? 'ok' : 'no');
        return A.ban('target', '+' + pt + ' pontos', `${A.nm(p)} acertou ${ac} de ${tiros} tiros. ${centro} no centro.`, 1800);
      },
      bob: () => [], score: (S, p) => S.pl[p].pt, unit: () => 'pts',
      roundName: S => `Série ${S.round} de ${S.cfg.rod}`,
      res: (S, p) => S.pl[p].pt + ' pts',
      det(S, p) {
        const q = S.pl[p];
        return `<p>${q.ac} acertos em ${q.tiros} tiros. ${q.centro} no centro. Melhor sequência de ${q.melhor}.</p>`;
      },
      free: parar,
    };
  };
  HOWTO.mira = [
    ['target', 'Entre no estande', 'Cada pessoa faz uma série por vez. Toque em Começar quando estiver com o aparelho.'],
    ['crosshair', 'Atire nos discos', 'Toque ou clique no alvo. Cada acerto vale 10 pontos. O centro vale o dobro, ou o triplo na Precisão. Discos dourados dobram o valor.'],
    ['lightning', 'Faça uma sequência', 'A cada 3 acertos seguidos, o multiplicador sobe até 4 vezes. Errou, volta a 1. A recarga é automática a cada 6 tiros.'],
    ['star', 'Some os pontos', 'Vence quem marcar mais nas séries. Desempate por acertos no centro e depois pelo total de acertos.'],
  ];
})(self);
