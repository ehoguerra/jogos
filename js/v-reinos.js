/* Rolê — Reinos de Bolso. Os mesmos desenhos aparecem na mão e na mesa. */
(function (root) {
  'use strict';
  const { VW, HOWTO, U: { txt, ico, rr, disc, V3 } } = root.RMViews;
  const E = root.RMCore.REG.reinos, { CARTAS, TERRA, PODER, ataque } = E;
  const INK = '#2b1c40', OURO = '#ffd365';
  const FUNDO = ['#146b49', '#165a99', '#aa3828'], CLARO = ['#b9ed80', '#8ae9ff', '#ffbc62'];
  const IC = ['leaf', 'waves', 'flame'], MAGIA = { raio: 'lightning', gelo: 'snowflake', cura: 'heart', luz: 'sun' };

  // Retratos em uma janela de 190 por 140. As manchas claras separam o
  // contorno dos bichos do fundo mesmo na menor carta da mão.
  function bicho(c, id) {
    const oval = (x, y, w, h, cor, ang = 0, linha = 5) => {
      c.beginPath(); c.ellipse(x, y, w, h, ang, 0, 7); c.fillStyle = cor; c.fill();
      if (linha) { c.strokeStyle = INK; c.lineWidth = linha; c.stroke(); }
    };
    const forma = (s, cor) => {
      const f = new Path2D(s);
      c.fillStyle = cor; c.fill(f); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(f);
    };
    const dois = f => { c.save(); f(); c.scale(-1, 1); f(); c.restore(); };
    const olhos = (x, y) => {
      dois(() => {
        oval(x, y, 6, 9, INK, 0, 0); disc(c, x - 1, y - 3, 2.4, '#fff');
        oval(x + 10, y + 12, 8, 4, '#f36475', 0, 0);
      });
      forma('M-7 ' + (y + 7) + ' q7 11 14 0', INK);
    };
    oval(0, 52, 61, 9, '#34205145', 0, 0);
    switch (id) {
      case 0: // raiz de duas folhas
        dois(() => oval(21, -32, 33, 16, '#7dd941', -0.65));
        forma('M0 -24 C70 -23 64 47 11 49 L0 62 L-8 48 C-67 43 -67 -22 0 -24', '#fff9c5');
        olhos(20, 7); break;
      case 1: // cogumelo
        oval(0, 14, 41, 39, '#ffefb1');
        forma('M-73 -5 Q-58 -61 0 -61 Q58 -61 73 -5 Q70 9 0 0 Q-70 9 -73 -5', '#ff5867');
        dois(() => oval(41, -23, 10, 13, '#fff', -0.45, 0)); disc(c, -5, -37, 13, '#fff');
        olhos(18, 20); break;
      case 2: // abelha
        dois(() => { oval(47, -12, 34, 20, '#f3fdff', -0.74); oval(19, -44, 4, 16, INK, -0.5); });
        oval(0, 9, 46, 47, '#ffcc3d');
        forma('M-41 27 Q0 41 41 27 L35 39 Q0 52 -35 39 Z', INK);
        olhos(20, -4); break;
      case 3: // lebre
        dois(() => { oval(24, -29, 15, 36, '#f7fcff', 0.21); oval(24, -29, 8, 22, '#cbacff', 0.21, 0); });
        oval(0, 14, 52, 38, '#f7fcff'); olhos(21, 9); break;
      case 4: // caranguejo
        dois(() => {
          forma('M45 1 Q25 -27 50 -41 L60 -22 L73 -38 Q94 -9 61 9 L40 25 Z', '#ff644a');
          oval(39, 40, 14, 7, '#ff644a', 0.38);
        });
        oval(0, 11, 50, 33, '#ff8962'); olhos(20, 5); break;
      case 5: // uma gota
        forma('M12 -61 Q3 -40 34 -17 C97 50 0 78 -38 41 Q-85 -8 12 -61', '#38c4f7');
        oval(-31, 1, 6, 13, '#fff', 0.47, 0); olhos(18, 9); break;
      case 6: // lula
        dois(() => { oval(34, 32, 11, 26, '#b18bff', -1); oval(13, 35, 11, 22, '#b18bff', -0.42); });
        oval(0, -8, 47, 43, '#d6a7ff'); oval(-22, -32, 11, 5, '#fff', -0.65, 0); olhos(20, -6); break;
      case 7: // baleia
        forma('M28 13 Q47 16 56 -8 Q35 -33 59 -37 L70 -25 L85 -31 Q89 -5 68 -3 Q69 42 20 40 Z', '#498df6');
        oval(-10, 5, 58, 46, '#6398fc'); oval(-11, 31, 40, 14, '#d4f1ff', 0, 0);
        dois(() => oval(16, -51, 10, 5, '#fff', -0.76)); olhos(21, -5); break;
      case 8: // gato de fogo
        forma('M-51 5 L-43 -46 L-15 -21 L-6 -49 L12 -24 L45 -48 L52 7 Q59 47 0 51 Q-60 45 -51 5', '#ff8964');
        dois(() => oval(14, 22, 14, 11, '#ffe599', 0, 0)); olhos(22, 6); break;
      case 9: // montanha de gelo
        forma('M-68 43 L-25 -48 L25 -48 L68 43 Q0 56 -68 43', '#9488ce');
        forma('M-45 -6 L-25 -48 L25 -48 L45 -6 L25 -15 L8 0 L-9 -16 L-24 -2 Z', '#e3ffff');
        olhos(19, 17); break;
      case 10: // salamandra
        dois(() => forma('M41 -31 L77 -41 L66 -15 L82 -3 L42 16 Z', '#ff6032'));
        oval(0, -2, 52, 45, '#ffcf58'); olhos(22, -9); break;
      case 11: // lanterna
        forma('M0 -15 Q-40 -32 7 -63 L8 -44 L23 -48 Q35 -15 0 -15', '#ff6f37');
        rr(c, -46, -27, 92, 78, 12, INK); rr(c, -40, -21, 80, 66, 9, '#ffea70');
        rr(c, -51, -32, 102, 14, 7, INK); rr(c, -51, 42, 102, 14, 7, INK); olhos(17, 8); break;
    }
  }

  function frente(c, b, terra) {
    const a = CARTAS[b.id], t = a.terra;
    c.clearRect(0, 0, 210, 248);
    rr(c, 0, 0, 210, 248, 22, INK); rr(c, 5, 5, 200, 238, 18, '#fff5ce');
    rr(c, 10, 10, 190, 228, 15, FUNDO[t]); rr(c, 13, 52, 184, 139, 10, CLARO[t]);
    ico(c, IC[t], 33, 31, 34, '#fff'); txt(c, a.n, 122, 32, 33, '#fff');
    c.save(); c.translate(105, 120);
    ico(c, 'sparkle', -66, -41, 27, '#fff9'); ico(c, 'sparkle', 69, 26, 18, '#fffc');
    bicho(c, b.id); c.restore();
    const at = ataque(b, terra);
    ico(c, 'sword', 34, 214, 33, OURO); txt(c, at, 68, 216, 41, b.gelo ? '#a9faff' : at > a.at ? OURO : '#fff');
    disc(c, 105, 215, 18, INK); ico(c, MAGIA[a.poder], 105, 215, 26, '#fff');
    ico(c, 'heart', 144, 215, 32, '#ffaeb6'); txt(c, b.hp, 178, 216, b.hp > 9 ? 32 : 41, '#fff');
  }

  // Borda dourada, terreno e paisagens dos espaços sem cartas.
  function terreno(c, t, sel) {
    rr(c, 0, 0, 246, 610, 25, sel ? OURO : INK);
    rr(c, 6, 6, 234, 598, 21, FUNDO[t]);
    for (const y of [15, 347]) {
      c.save(); c.translate(18, y);
      const g = c.createLinearGradient(0, 0, 0, 248);
      g.addColorStop(0, CLARO[t]); g.addColorStop(1, FUNDO[t]); rr(c, 0, 0, 210, 248, 16, g);
      c.beginPath(); c.roundRect(0, 0, 210, 248, 16); c.clip();
      disc(c, 141, 52, 34, '#fffdcb'); disc(c, 141, 52, 42, '#ffffff38');
      if (!t) {
        [0, 1].forEach(j => {
          for (let x = j * 20; x <= 230; x += 40) ico(c, 'tree-evergreen', x, 135 + 56 * j + 25 * Math.sin(x), 163, j ? '#216e51' : '#4a9d65');
        });
      } else if (t === 1) {
        for (let j = 0; j < 4; j++) for (let x = 0; x <= 240; x += 80) disc(c, x + j % 2 * 40, 168 + j * 36, 56, ['#49b6e2', '#308ec4', '#2170ac', '#135489'][j]);
      } else {
        for (const [x, y, s, cor] of [[133, 147, 188, '#c44d32'], [49, 171, 218, '#963635'], [150, 225, 204, '#692739']]) ico(c, 'mountains', x, y, s, cor);
      }
      disc(c, 105, 124, 48, '#291a3b70'); ico(c, IC[t], 105, 124, 60, '#ffffffe0'); c.restore();
    }
    ico(c, IC[t], 48, 305, 43, CLARO[t]); txt(c, TERRA[t], 144, 307, 39, '#fff');
  }
  function torre(k, x, z, cor) {
    k.cyl(0.4, 0.47, 0.94, '#eadfff', x, 0.01, z, 8).cyl(0.48, 0.45, 0.14, OURO, x, 0.88, z, 8)
      .cone(0.57, 0.75, cor, x, 1, z, 8).sph(0.09, OURO, x, 1.76, z)
      .box(0.15, 0.32, 0.09, INK, x, 0.37, z + 0.4);
  }

  const css = document.createElement('style');
  css.textContent = `
.rb-mao,.rb-rotas{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
.rb-mao button{display:grid;place-items:center;border-radius:14px;padding:3px;min-height:44px;background:var(--soft)}
.rb-mao canvas{display:block;width:100%;max-width:97px;height:auto;pointer-events:none}
.rb-mao button[aria-pressed=true]{background:var(--sun);box-shadow:0 0 0 2px var(--ink);transform:translateY(-2px)}
.rb-rotas{grid-template-columns:repeat(3,minmax(0,1fr))}
.rb-rotas button{display:flex;align-items:center;justify-content:center;gap:4px;font:17px var(--d);background:var(--f);color:white;min-height:44px;border-radius:12px}
.rb-rotas button[aria-pressed=true]{box-shadow:inset 0 0 0 3px var(--sun),0 0 0 2px var(--ink)}
.rb-rotas strong:empty{display:none}
.rb-rotas strong{display:inline-grid;place-items:center;background:var(--sun);color:var(--ink);border-radius:9px;font:14px/1 var(--d);height:21px;min-width:21px}
.rb-escolha{display:flex;align-items:center;gap:8px}
.rb-escolha .st{flex:1;min-width:0}.rb-escolha h3{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:18px}.rb-escolha .st p{font-size:14px}
.rb-forca{display:inline-flex;align-items:center;gap:2px;padding:2px 6px;font-size:16px;color:#7e450e;background:#fff0c5;border-radius:8px}
.rb-forca svg.i{width:15px;height:15px}.rb-forca svg.i:last-of-type{margin-left:4px;color:#d72650}
.rb-escolha .btn{padding:6px 14px;min-height:46px}
@media(max-width:420px),(max-height:520px){
.rb-escolha .st .av{display:none}.rb-escolha h3{font-size:17px}.rb-escolha .st p{font-size:13px}.rb-escolha .btn{padding:6px 10px;font-size:17px}
.rb-rotas button{font-size:15px;gap:2px}.rb-rotas svg.i{width:16px;height:16px}
.rb-mao,.rb-rotas{gap:5px}.rb-mao button{padding:2px;border-radius:9px}
}
@media(max-width:350px),(max-height:520px) and (max-width:720px){.rb-rotas svg.i{display:none}}
@media(max-width:999px) and (orientation:landscape) and (min-height:285px) and (max-height:520px){
html[data-g=reinos] #pan:not(.mini){align-content:safe center}
.rb-escolha{display:grid;gap:8px}.rb-escolha .st{min-height:57px}
}
@media(max-width:350px){
html[data-g=reinos] #info{gap:4px}html[data-g=reinos] #info span{font-size:13px;padding:4px 7px;gap:4px}
.rb-forca{font-size:15px;padding:2px 4px}
}
`;
  document.head.appendChild(css);

  VW.reinos = A => {
    const st = A.st, x = r => (r - 1) * 2.58;
    let V, base, terrenos, cartas, placas, tk, lado, escolhido = -1;
    const z = p => p === lado ? 1 : -1;
    const pinta = (pl, terras) => {
      terrenos.forEach((g, r) => {
        const sel = r === escolhido, t = terras[r], chave = t + '/' + sel;
        if (g.chave !== chave) { g.chave = chave; g.redraw(c => terreno(c, t, sel)); }
      });
      pl.forEach((q, p) => {
        const s = z(p), placa = placas[p];
        placa.position.z = s * 3.5;
        if (placa.vida !== q.vida) {
          placa.vida = q.vida;
          placa.redraw(c => {
            rr(c, 0, 0, 480, 68, 28, A.cols()[p]); rr(c, 7, 7, 466, 54, 20, INK);
            ico(c, 'castle-turret', 46, 34, 42, OURO);
            const nome = A.nm(p) || 'Reino ' + (p + 1);
            txt(c, nome, 210, 36, Math.min(39, 400 / nome.length), '#fff');
            ico(c, 'heart', 373, 35, 39, '#ff899e'); txt(c, Math.max(0, q.vida), 429, 36, 42, '#fff');
          });
        }
        tk[p].position.set(4.44 * s, 0.07, s * 1.02);
        q.rotas.forEach((b, r) => {
          const g = cartas[p][r];
          g.position.set(x(r), 0.12, s * 1.66); g.scale.setScalar(1); g.rotation.set(0, 0, 0); g.visible = !!b;
          if (!b) return;
          const k = [b.id, b.hp, b.gelo, terras[r]].join();
          if (g.chave !== k) { g.chave = k; g.redraw(c => frente(c, b, terras[r])); }
        });
      });
      base.rotation.y = lado === A.me() ? 0 : Math.PI;
      st.shadow();
    };
    return {
      keep: 1,
      build(S) {
        V = S; lado = A.me(); escolhido = -1;
        const tb = st.setTable(S.cfg, A.light(), 10.2, 8.1), k = new root.RMScenery.Kit();
        tb.add(st.board(10.2, 8.1, 105, c => {
          rr(c, 0, 0, 1020, 810, 38, INK); rr(c, 11, 11, 998, 788, 30, OURO);
          rr(c, 16, 16, 988, 778, 26, '#46316b');
          for (let i = 0; i < 16; i++) for (let j = 0; j < 13; j++)
            ico(c, (i + j) % 2 ? 'sparkle' : 'diamond', 44 + i * 62, 40 + j * 61, 28, '#ffffff18');
        }, 0.045));
        const painel = (w, d, px, y) => { const g = st.board(w, d, px, () => {}, y); tb.add(g); return g; };
        terrenos = S.terras.map((_, r) => { const g = painel(2.46, 6.1, 145, 0.07); g.position.x = x(r); return g; });
        placas = S.pl.map(() => painel(4.8, 0.68, 150, 0.08));
        cartas = S.pl.map(q => q.rotas.map(() => painel(2.1, 2.48, 155, 0.12)));
        tk = S.pl.map((_, p) => {
          for (const s of [-1, 1]) torre(k, 4.42 * s, z(p) * 3.22, A.cols()[p]);
          const g = st.token(A.look(p), A.cols()[p], 1.6, 1); tb.add(g); return g;
        });
        base = k.mesh(); tb.add(base);
        const geral = { t: [0, 0.12, 0], az: 0, pit: 1.14, w: 10.6, d: 8.6, h: 1.5, up: 1 };
        root.RMEnquadra.segue(st, geral, vao => {
          if (st.w >= 1000) return geral;
          const retrato = st.w < st.h;
          const area = { x0: -5.15, x1: 5.15, z0: -4.05, z1: 4.05, hz: 0.22 };
          return root.RMEnquadra.cabe(st, area, vao, retrato ? 1.42 : 1.28);
        }, () => [84, 6]);
      },
      sync(S) { V = S; pinta(S.pl, S.terras); },
      bob: p => [tk[p]],
      score: (S, p) => String(S.pl[p].vida), unit: () => 'de vida',
      bar: (S, p) => S.pl[p].vida / S.cfg.vida,
      res: (S, p) => S.pl[p].vida ? S.pl[p].vida + ' de vida' : 'Castelo caiu',
      hold: (S, p) => S.ph.got && S.ph.got[p] ? A.ic('check') : '',
      roundName: S => 'Rodada ' + S.round + ' de ' + S.cfg.rod,
      info: S => S.cfg.mode === 'giro' ? [['arrows-clockwise', 'Em giro']] : [],
      idle: () => 'escolhe uma carta',
      async play(e) {
        const [, tipo, terras, jogadas, inicio] = e;
        if (tipo !== 'duelo') return;
        st.onRay = null; escolhido = -1;
        const fim = E.combate(inicio, terras), antes = V.pl;
        A.status(jogadas.map(a => CARTAS[a.id].n).join(' contra '), -1);
        pinta(inicio, terras); A.X.play('card');
        await st.anim(480, u => jogadas.forEach(({ r }, p) => {
          const g = cartas[p][r];
          g.position.z = z(p) * (1.66 + 2 * (1 - u)); g.position.y = 0.12 + Math.sin(Math.PI * u);
          g.scale.setScalar(0.4 + 0.6 * u); g.rotation.y = (1 - u) * 0.38 * z(p);
        }));
        jogadas.forEach(({ id, r }, p) => {
          const poder = CARTAS[id].poder;
          if (poder === 'cura' && antes[p].vida >= V.cfg.vida) return;
          if (poder === 'gelo' && !inicio[1 - p].rotas[r]) return;
          if (poder === 'luz' && !inicio[p].rotas.some((b, i) => b && i !== r)) return;
          const efeito = { cura: 'Cura!', luz: 'Luz!', raio: 'Raio!', gelo: 'Gelo!' }[poder];
          st.float({ v: V3(x(r), 0.48, z(p) * 1.65) }, efeito, 'up');
        });
        await A.wait(520);
        A.X.play('whoosh');
        await st.anim(400, u => inicio.forEach((q, p) => q.rotas.forEach((b, r) => {
          if (!b || !ataque(b, terras[r])) return;
          const g = cartas[p][r], f = Math.sin(Math.PI * u);
          g.position.z = z(p) * (1.66 - f * (inicio[1 - p].rotas[r] ? 0.5 : 3.1));
          g.position.y = 0.12 + f * 0.45;
        })));
        A.X.play('hit');
        fim.forEach((q, p) => {
          const dif = q.vida - antes[p].vida;
          if (dif) st.float({ v: V3(0, 0.5, z(p) * 3.35) }, (dif > 0 ? '+' : '') + dif, dif > 0 ? 'up' : 'dn');
          q.rotas.forEach((b, r) => { if (!b && inicio[p].rotas[r]) st.puff({ v: V3(x(r), 0.27, z(p) * 1.66) }); });
        });
        V.pl = fim; pinta(fim, terras);
        A.status(fim.map((q, p) => A.nm(p) + ' ' + q.vida).join(' × '), -1);
        await A.wait(940);
      },
      // A mão permanece aberta quando chega a confirmação do rival.
      prog() {},
      async ask(S, h, p) {
        if (A.mine().length > 1) {
          await A.handoff(p, 'Escolha sua carta em segredo. Seu castelo fica embaixo.');
          A.hide(); if (!A.still(S)) return;
        }
        lado = p; escolhido = -1; pinta(S.pl, S.terras);
        const mao = A.hand(p);
        if (!mao) return A.panel(A.head(p, 'Aguardando as cartas', ''));
        let sel = -1;
        A.panel(`<div class="rb-mao">${mao.map((id, i) => {
          const a = CARTAS[id];
          return `<button data-rbc="${i}" aria-pressed="false" aria-label="${a.n}, ${TERRA[a.terra]}, ataque ${a.at}, vida ${a.hp}. ${PODER[a.poder]}"><canvas width="315" height="372"></canvas></button>`;
        }).join('')}</div><div class="rb-rotas">${S.terras.map((t, r) => `<button data-rbr="${r}" style="--f:${FUNDO[t]}">${A.ic(IC[t])}${TERRA[t]}<strong></strong></button>`).join('')}</div><div class="rb-escolha">${A.head(p, 'Escolha uma carta', 'No terreno da mesma cor, ganha 1 de ataque.')}<button id="rb-jogar" class="btn p" disabled>Jogar</button></div>`);
        const botoes = A.$$('.rb-mao button'), rotas = A.$$('.rb-rotas button'), ok = A.$('#rb-jogar');
        A.$('.rb-escolha .st').setAttribute('aria-live', 'polite');
        const muda = () => {
          const a = CARTAS[mao[sel]], antigo = S.pl[p].rotas[escolhido];
          A.$('.rb-escolha h3').textContent = !a ? 'Escolha uma carta' : escolhido < 0 ? 'Escolha uma rota' : antigo ? 'Substitui ' + CARTAS[antigo.id].n : 'Invocar ' + a.n;
          if (a) {
            // Números maiores no painel também mostram o bônus da rota antes de confirmar.
            const at = ataque({ id: mao[sel] }, S.terras[escolhido]);
            A.$('.rb-escolha h3').insertAdjacentHTML('beforeend', `<span class="rb-forca" aria-label="Ataque ${at}, vida ${a.hp}">${A.ic('sword')}${at}${A.ic('heart')}${a.hp}</span>`);
            A.$('.rb-escolha p').textContent = PODER[a.poder];
          }
          botoes.forEach((b, i) => b.setAttribute('aria-pressed', sel === i));
          rotas.forEach((b, r) => {
            b.setAttribute('aria-pressed', escolhido === r);
            b.querySelector('strong').textContent = a && a.terra === S.terras[r] ? '+1' : '';
          });
          ok.disabled = !a || escolhido < 0; pinta(S.pl, S.terras); A.fit();
        };
        const rota = r => { escolhido = r; A.X.play('tap'); muda(); };
        botoes.forEach((b, i) => {
          const id = mao[i], c = b.querySelector('canvas').getContext('2d');
          c.scale(1.5, 1.5); frente(c, { id, hp: CARTAS[id].hp });
          b.onclick = () => { sel = i; A.X.play('card'); muda(); };
        });
        rotas.forEach((b, r) => { b.onclick = () => rota(r); }); muda();
        st.onRay = ray => {
          const q = st.hit(ray, 0.1);
          if (q && Math.abs(q.x) < 3.86 && Math.abs(q.z) < 3.05) rota(1 + Math.round(q.x / 2.58));
        };
        ok.onclick = () => {
          if (ok.disabled || !A.still(S)) return;
          const r = escolhido; escolhido = -1; st.onRay = null; pinta(S.pl, S.terras);
          A.X.play('ok'); A.done('Carta escolhida!'); A.act({ t: 'jogar', rodada: S.round, i: sel, r, p });
        };
      },
    };
  };
  HOWTO.reinos = [
    ['castle-turret', 'Defenda o castelo', 'Derrube o castelo rival ou termine com mais vida. Seu lado fica embaixo. Se os dois caírem juntos, dá empate.'],
    ['cards', 'Escolha em segredo', 'Toque em uma carta, escolha uma das três rotas e confirme em Jogar. Se já tiver um bicho seu ali, a carta nova toma o lugar dele.'],
    ['sparkle', 'Poder de entrada', 'Ao entrar, o bicho usa o poder escrito no painel. No terreno da mesma cor, ganha 1 de ataque. No modo Em giro os terrenos mudam a cada rodada.'],
    ['sword', 'Ataque em conjunto', 'A espada mostra o ataque e o coração, a vida. Todos atacam ao mesmo tempo. Sem bicho na frente, acertam o castelo. Quem sobrevive fica para a próxima rodada.'],
  ];
})(self);
