/* Rolê — a oficina de Pane na Fábrica. Os consertos ficam ao alcance de um dedo. */
(function (root) {
  'use strict';
  const T = root.THREE, { Kit } = root.RMScenery, { VW, HOWTO, U } = root.RMViews;
  const { ico, txt, rr, pl } = U, E = root.RMCore.REG.pane;
  const css = document.createElement('style');
  css.textContent = `
.pane{display:grid;gap:10px;--metal:#193346;--led:#69f4cc}
.paneTopo{display:flex;align-items:center;gap:7px;font:18px/1 var(--d)}
.paneTopo .av{width:30px;height:30px;border-radius:10px;flex:none}
.paneTopo span:not(.av){flex:1}
.paneTopo output,.paneTopo time{padding:6px 8px;border-radius:9px;background:var(--metal);color:var(--led);font:16px/1 var(--d);white-space:nowrap}
.paneTopo time{color:#fff;background:#2e596f}
.paneTopo time.urgente{background:var(--bad)}
.pane p{text-align:center;font-size:15px;line-height:1.22;font-weight:800}
.paneJogo{display:grid;gap:8px}
.paneJogo .btn{min-height:48px;padding:6px 10px;font-size:18px}
.paneJogo button{touch-action:manipulation}
.paneTrilho{position:relative;background:repeating-linear-gradient(to right,#ffffff50 0 2px,transparent 2px 5%) center bottom/100% 12px no-repeat,var(--metal);height:44px;border:5px solid var(--metal);border-radius:12px}
.paneTrilho b{position:absolute;width:18%;height:100%;background:linear-gradient(90deg,#10b575 42%,#96ffcc 42% 58%,#10b575 58%);border-radius:7px;transform:translateX(-50%)}
.paneTrilho i{position:absolute;width:7px;height:120%;top:-10%;margin-left:-3.5px;border-radius:5px;background:#ffdc3d;box-shadow:0 1px 3px #192d44}
.paneMarcas{display:flex;gap:5px}
.paneMarcas b{flex:1;background:var(--soft);border-radius:8px;padding:5px;text-align:center;font:17px/1 var(--d)}
.paneMarcas b.ok{background:#beefd6;color:#0d593b}
.paneMarcas b.erro{background:#fce1dc;color:#a63c26}
.paneFios{position:relative;overflow:hidden;touch-action:none;border:7px solid var(--metal);border-radius:17px;background:var(--metal);display:grid;gap:0}
.paneFios div{display:flex}
.paneFios button{position:relative;display:grid;place-items:center;flex:1;min-height:51px;border-radius:12px;background:#2f5161;color:var(--fio);margin:0 2px;box-shadow:inset 0 -4px #11263755}
.paneFios i{position:absolute;pointer-events:none;height:6px;border-radius:9px;transform-origin:left center;box-shadow:0 1px 3px #112637}
.paneFios button svg{height:32px;width:32px}
.paneFios button[aria-pressed=true]{color:var(--metal);background:var(--fio)}
.paneFios button:disabled{background:#0b2332;color:var(--fio);opacity:1}
.paneFios button:disabled svg{height:21px;width:21px}
.paneFios>svg{width:100%;height:44px}
.panePecas{display:flex;justify-content:center;align-items:center;gap:15px;height:86px;border-radius:14px;background:repeating-linear-gradient(-45deg,#ffffff0a 0 11px,transparent 11px 22px),var(--metal);color:var(--led)}
.panePecas svg{width:53px;height:53px;color:var(--metal);background:#d9f3f2;border-radius:13px;padding:6px;animation:paneEntra .14s ease-out}
.panePecas b{font:20px/1 var(--d)}
.paneRede{display:grid;grid-template-columns:minmax(0,1.8fr) minmax(0,1fr);gap:10px;align-items:center}
.paneRede>div{display:grid;gap:5px}
.paneRede .paneLuzes{grid-template-columns:repeat(3,1fr);background:var(--metal);border-radius:14px;padding:6px}
.paneLuzes button{height:48px;border-radius:9px;background:#345464;color:#94b2bb;display:grid;place-items:center;box-shadow:inset 0 -4px #0002}
.paneLuzes button[aria-pressed=true]{color:var(--metal);background:#ffe56e;box-shadow:inset 0 -4px #e4a742,0 0 8px #ffe05955}
.paneLuzes button svg{width:27px;height:27px}
.paneRede .btn{padding:4px;font-size:16px}
.paneRede small{text-align:center;font-size:14px;font-weight:800}
.paneJogo button:active{transform:translateY(2px)}
.paneJogo.paneErro{animation:paneErro .2s}
@keyframes paneEntra{from{opacity:.5;transform:translateY(-7px)}}
@keyframes paneErro{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#pan:has(.pane){padding-bottom:max(16px,env(safe-area-inset-bottom))}
@media(max-height:700px),(max-width:360px){
  #pan:has(.pane){padding:10px calc(10px + env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) 10px;gap:6px}
  .pane,.paneJogo{gap:6px}.paneTopo{font-size:16px;gap:5px}.paneTopo output,.paneTopo time{padding:5px 6px;font-size:15px}
  .pane p{font-size:14px}.paneFios>svg{height:35px}.paneFios button{min-height:48px}.paneRede small{font-size:13px}
}
@media(max-height:340px){.paneFios button,.paneJogo .btn{min-height:44px}.paneLuzes button{height:44px}}
@media(prefers-reduced-motion:reduce){.paneJogo.paneErro,.panePecas svg{animation:none}}
`;
  document.head.appendChild(css);
  const PECA = ['gear-six', 'magnet', 'lightning', 'drop', 'hexagon'];
  const NOME = ['Engrenagem', 'Ímã', 'Raio', 'Gota', 'Porca'];
  const FIO = ['#ffbd5b', '#ff8299', '#56f5c5', '#82ceff', '#d8a1ff'];
  const ACO = '#254355', FUNDO = '#112939', SOL = '#ffb62b', COBRE = '#e4762b', NEVE = '#fff2d1', MENTA = '#68fad6';
  const LUZ = { sky: ['#193146', '#406577', '#16313c'], fog: '#234455', sun: '#fff1d8', si: 2.3, pos: [4, 9, 6], hs: '#fffbee', hg: '#ac9994', hi: 2, glow: '#a1ffee' };
  const lados = [-1, 1], serie = n => Array.from({ length: n }, (_, i) => i);

  // As torres, os encanamentos e o estrado ficam parados. As engrenagens, braços e cabeça se movem.
  function fabrica(st, tb, cor) {
    const k = new Kit(), rodas = [];
    k.box(50, 0.3, 38, FUNDO, 0, -0.5, 0).box(52, 25, 1, '#1a384b', 0, -1, -6.5);
    for (let i = -16; i <= 16; i++) {
      k.box(0.12, 22, 0.5, '#294e62', i * 1.3, -0.4, -5.96);
      k.box(1.24, 0.02, 26, '#244658', i * 1.3, -0.2, 0);
    }
    for (const s of lados) {
      for (let i = 0; i < 4; i++) {
        const x = s * (3.85 + i * 1.1);
        k.cyl(0.35, 0.35, 12, i % 2 ? '#48748a' : '#345d70', x, 0, -4, 16);
        for (let j = 0; j < 5; j++) k.cyl(0.41, 0.41, 0.18, ACO, x, j * 2.3 + 0.8, -4, 16);
        k.box(0.13, 1.35, 0.08, MENTA, x, 4.75, -3.64);
      }
      for (let i = 0; i < 3; i++) {
        const x = s * (3.42 + i * 0.5), y = 5.3 + i * 0.5;
        k.beam([x, 0, -2], [x, y, -2], 0.16, i === 1 ? cor : '#558296', 12);
        k.sph(0.21, NEVE, x, y, -2).beam([x, y, -2], [0, y, -2], 0.16, i === 1 ? cor : '#558296', 12);
        for (let j = 1; j < 4; j++) k.cyl(0.2, 0.2, 0.12, ACO, x, j * 1.4, -2);
      }
      const g = new Kit();
      g.add(new T.CylinderGeometry(0.85, 0.85, 0.18, 20), '#53798a', 0, 0, 0, Math.PI / 2);
      for (let j = 0; j < 12; j++) {
        const a = j * Math.PI / 6;
        g.add(new T.BoxGeometry(0.29, 0.28, 0.18), '#53798a', Math.sin(a) * 0.88, Math.cos(a) * 0.88, 0, 0, 0, -a);
      }
      g.add(new T.CylinderGeometry(0.56, 0.56, 0.2, 18), ACO, 0, 0, 0, Math.PI / 2);
      g.add(new T.CylinderGeometry(0.29, 0.29, 0.22, 6), SOL, 0, 0, 0, Math.PI / 2);
      const m = g.mesh(); m.position.set(s * 2.92, 3.98, -1.54); tb.add(m); rodas.push(m);
    }
    k.add(new T.RoundedBoxGeometry(7.8, 0.5, 4, 2, 0.16), ACO, 0, 0, 0.28);
    k.add(new T.RoundedBoxGeometry(7.65, 0.14, 3.8, 2, 0.06), '#53798a', 0, 0.27, 0.28);
    for (let i = -12; i <= 12; i++) k.box(0.15, 0.3, 0.05, SOL, i * 0.29, -0.11, 2.29, 0, 0, -0.46);
    tb.add(k.mesh());
    st.ticks.push(dt => rodas.forEach((m, j) => { m.rotation.z += lados[j] * dt * 0.45; }));
  }

  function robo(st, tb, cor) {
    const cabeca = new T.Group(), olhos = new T.Group(), bracos = [];
    tb.add(cabeca); cabeca.add(olhos);
    const corpo = new Kit(), rosto = new Kit();
    const caixa = (k, w, h, d, r, c, x, y, z) => k.add(new T.RoundedBoxGeometry(w, h, d, 3, r), c, x, y, z);
    caixa(corpo, 3, 1.8, 1.44, 0.3, cor, 0, 1.65, 0);
    caixa(corpo, 2.56, 1.1, 0.12, 0.06, ACO, 0, 1.84, 0.74);
    corpo.cyl(0.55, 0.55, 0.55, ACO, 0, 2.43, 0, 16);
    caixa(rosto, 3.82, 1.92, 1.66, 0.36, SOL, 0, 0, 0);
    caixa(rosto, 3.4, 1.47, 0.25, 0.11, ACO, 0, 0, 0.78);
    caixa(rosto, 3.24, 1.34, 0.2, 0.1, FUNDO, 0, 0, 0.85);
    rosto.cyl(0.055, 0.08, 0.44, ACO, 0, 0.94, 0).sph(0.2, '#fd5755', 0, 1.42, 0);
    for (const s of lados) {
      caixa(corpo, 1.1, 0.53, 1.3, 0.15, ACO, s * 0.87, 0.61, 0.08);
      caixa(corpo, 0.96, 0.24, 0.12, 0.06, SOL, s * 0.87, 0.61, 0.71);
      caixa(rosto, 0.44, 1.06, 1.12, 0.18, cor, 1.97 * s, 0, 0);
      for (let j = -1; j <= 1; j++) caixa(rosto, 0.21, 0.09, 0.08, 0.04, ACO, 2 * s, j * 0.2, 0.56);
      const olho = new Kit();
      caixa(olho, 0.33, 0.65, 0.1, 0.05, MENTA, 0.66 * s, 0, 1);
      olhos.add(olho.mesh(null, 0, 0));
      rosto.sph(0.17, '#fe846b', s * 1.13, -0.18, 0.96, 1, 0.52, 0.15);
      rosto.beam([0, -0.35, 0.99], [s * 0.21, -0.22, 0.99], 0.044, MENTA, 8);
      const b = new Kit();
      b.sph(0.34, ACO, 0, 0, 0).beam([0, 0, 0], [0.48 * s, -0.48, 0.02], 0.21, '#708da0', 10);
      b.sph(0.34, ACO, 0.48 * s, -0.48, 0.02);
      caixa(b, 0.78, 0.94, 1, 0.25, SOL, 0.92 * s, -0.17, 0.43);
      caixa(b, 0.81, 0.23, 1.03, 0.08, cor, 0.92 * s, -0.53, 0.43);
      const m = b.mesh(); m.position.set(1.46 * s, 2.06, 0); tb.add(m); bracos.push(m);
    }
    for (let i = -3; i <= 3; i++) corpo.box(0.16, 0.13, 0.04, ACO, i * 0.25, 1.02, 0.72);
    tb.add(corpo.mesh()); cabeca.add(rosto.mesh());
    const visor = st.board(2.4, 0.94, 220, () => {});
    visor.rotation.x = Math.PI / 2; visor.position.set(0, 1.84, 0.812); visor.receiveShadow = false; tb.add(visor);
    let t = 0, impulso = 0;
    st.ticks.push(dt => {
      t += dt; impulso *= Math.exp(-dt * 6);
      cabeca.position.y = 3.72 + Math.sin(t * 2.2) * 0.065 + impulso * 0.18;
      cabeca.rotation.z = 0.055 * Math.sin(t * 1.7) + impulso * 0.12;
      olhos.scale.y = t % 3.3 < 0.14 ? 0.14 : 1;
      bracos.forEach((b, i) => { b.rotation.z = lados[i] * (0.21 * Math.sin(t * 2.7 + i) + impulso * 0.69); });
    });
    return (g, valor, acerto = 0, fator = 1) => {
      impulso = acerto;
      const [nome, ic] = E.PROVAS[g];
      visor.redraw(c => {
        rr(c, 0, 0, 240, 94, 8, FUNDO);
        ico(c, ic, 35, 41, 46, SOL);
        txt(c, valor == null ? nome : '+' + valor * fator + ' pts', 145, 41, valor == null ? 27 : 33, MENTA);
        for (let i = 0; i < 10; i++) rr(c, 12 + 22 * i, 71, 18, 10, 3, valor == null || valor > i * 10 ? MENTA : ACO);
      });
    };
  }

  function tomadas(d, r, sel, ic) {
    const fileiras = d[r.pagina], n = fileiras[0].length;
    const linha = l => '<div>' + fileiras[l].map((v, i) => {
      const pronto = r.fios.some(f => f[l] === i), ativo = sel && sel[0] === l && sel[1] === i;
      return `<button data-fio="${l},${i}" aria-label="${l ? 'Embaixo' : 'Em cima'}, ${NOME[v]}" style="--fio:${FIO[v]}" aria-pressed="${!!ativo}" ${pronto ? 'disabled' : ''}>${ic(pronto ? 'check' : PECA[v])}</button>`;
    }).join('') + '</div>';
    const pos = i => (i + 0.5) * 100 / n;
    const fios = r.fios.map(([i, j]) => `<path d="M${pos(i)} 0 C${pos(i)} 67 ${pos(j)} 33 ${pos(j)} 100" vector-effect="non-scaling-stroke" stroke="${FIO[fileiras[0][i]]}" stroke-width="5" fill="none"/>`).join('');
    return `<div class="paneFios">${linha(0)}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${fios}</svg>${linha(1)}</div>`;
  }

  // A mesma ligação pode ser feita arrastando ou tocando nas duas pontas.
  function arrastarFio(caixa, ligar) {
    let inicio, fio;
    caixa.onpointerdown = e => {
      const b = e.target.closest('[data-fio]');
      if (!e.isPrimary || e.button !== 0 || !b || b.disabled) return;
      delete b.dataset.arrastou;
      b.setPointerCapture(e.pointerId);
      inicio = { b, id: e.pointerId, x: e.clientX, y: e.clientY };
    };
    caixa.onpointermove = e => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const { b, x, y } = inicio;
      if (!fio) {
        if (Math.hypot(e.clientX - x, e.clientY - y) < 10) return;
        b.dataset.arrastou = '1';
        fio = document.createElement('i');
        fio.style.background = b.style.getPropertyValue('--fio');
        b.closest('.paneFios').appendChild(fio);
      }
      const rect = b.getBoundingClientRect();
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      fio.style.left = (b.offsetLeft + rect.width / 2) + 'px';
      fio.style.top = (b.offsetTop + rect.height / 2 - 3) + 'px';
      fio.style.width = Math.hypot(e.clientX - cx, e.clientY - cy) + 'px';
      fio.style.transform = 'rotate(' + Math.atan2(e.clientY - cy, e.clientX - cx) + 'rad)';
    };
    caixa.onpointercancel = caixa.onpointerup = e => {
      if (!inicio || e.pointerId !== inicio.id) return;
      const { b } = inicio;
      inicio = null;
      if (!fio) return;
      fio.remove(); fio = null;
      if (e.type === 'pointercancel') return;
      const fim = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-fio]');
      if (fim && !fim.disabled && caixa.contains(fim) && fim.dataset.fio[0] !== b.dataset.fio[0]) ligar(b, fim);
    };
  }

  function controles(g, d, a, r, sel, ic) {
    const i = a.length;
    if (g === 'cabos') return tomadas(d, r, sel, ic);
    if (g === 'pressao') {
      const marcas = d.map((_, j) => j >= i ? '<b>·</b>' : `<b class="${r.ganhos[j] >= 16 ? 'ok' : 'erro'}">+${r.ganhos[j]}</b>`).join('');
      return `<div class="paneMarcas">${marcas}</div><div class="paneTrilho"><b style="left:${d[i] / 10}%"></b><i></i></div>
        <button class="btn p" data-op="travar">${ic('speedometer')}Travar ${i + 1} de 4</button>`;
    }
    if (g === 'esteira') {
      const [u, v] = d[i];
      return `<div class="panePecas" aria-label="${NOME[u]} e ${NOME[v]}">${ic(PECA[u])}<b>${i + 1}/${d.length}</b>${ic(PECA[v])}</div>
        <div class="row"><button class="btn r" data-op="0">${ic('swap')}Trocar</button><button class="btn g" data-op="1">${ic('check')}Montar</button></div>`;
    }
    const luzes = serie(9).map(j => {
      const on = !!(r.luzes & (1 << j));
      return `<button aria-label="Luz ${j + 1}" data-op="${j}" aria-pressed="${on}">${ic(on ? 'lightbulb' : 'circle')}</button>`;
    }).join('');
    return `<div class="paneRede"><div class="paneLuzes">${luzes}</div><div><small>${pl(12 - i, 'toque', 'toques')}<br>Ideal em ${r.meta}</small>
      <button class="btn s" data-op="-1" ${i ? '' : 'disabled'}>Reiniciar</button><button class="btn g" data-op="fim">Concluir</button></div></div>`;
  }

  VW.pane = A => {
    const st = A.st;
    let V, visor, bonecos, quadro, prazo, chave, vez = 0;
    const para = () => { cancelAnimationFrame(quadro); vez++; };

    async function ask(S, h, p) {
      para();
      const minha = vez, g = S.prova, [nome, , regra] = E.PROVAS[g], valor = E.dobro(S);
      const dica = g === 'cabos' ? 'Ligue símbolos iguais. Arraste ou toque nas duas pontas.' : regra;
      if (A.mine().length > 1) {
        await A.handoff(p, dica);
        if (minha !== vez || !A.still(S)) return;
        A.hide();
      }
      const { d, a: salvo } = A.hand(p), a = salvo.slice();
      // O relógio da sala é compartilhado. No mesmo aparelho, cada um tem o próprio intervalo.
      const id = S.round + '/' + p, inicio = performance.now();
      if (chave !== id) {
        prazo = inicio + 1000 * Math.min(h.lim, S.resta == null ? h.lim : S.resta);
        chave = id;
      }
      let r = E.calcula(g, d, a), sel = null, ponteiro = 0;
      A.panel(`<div class="pane"><div class="paneTopo">${A.av(p)}<span>${nome}</span><output></output><time role="timer"></time></div><p>${dica}</p><div class="paneJogo"></div></div>`);
      const caixa = A.$('.paneJogo'), pontos = A.$('.paneTopo output'), tempo = A.$('.paneTopo time');
      const envia = () => {
        para();
        A.done(`Conserto entregue! +${valor * r.pt} pts`);
        A.act({ t: 'fim', r: S.round, p, a });
      };
      const mostra = () => {
        pontos.textContent = '+' + r.pt * valor + ' pts';
        caixa.innerHTML = controles(g, d, a, r, sel, A.ic);
        if (g === 'cabos') A.$('.paneTopo span:not(.av)').textContent = `Fios ${r.pagina + 1}/2`;
        A.fit();
      };
      const anima = () => {
        if (!caixa.isConnected || minha !== vez || !A.still(S)) return;
        const agora = performance.now(), falta = prazo - agora;
        if (falta <= 0) return envia();
        const segundos = Math.ceil(falta / 1000) + ' s';
        if (tempo.textContent !== segundos) { tempo.textContent = segundos; tempo.classList.toggle('urgente', falta <= 5000); }
        if (g === 'pressao') {
          const v = (S.cfg.mode === 'turbo' ? 1.5 : 1) / 1060;
          ponteiro = Math.round(1000 * (1 - Math.abs((agora - inicio) * v % 2 - 1)));
          caixa.querySelector('.paneTrilho i').style.left = (ponteiro / 10) + '%';
        }
        quadro = requestAnimationFrame(anima);
      };
      const aciona = (b, marca) => {
        if (!b || b.disabled || minha !== vez || !A.still(S)) return;
        if (b.dataset.op === 'fim' || performance.now() >= prazo) return envia();
        let x;
        if (g === 'cabos') {
          const [l, i] = b.dataset.fio.split(',').map(Number);
          if (!sel || sel[0] === l) {
            sel = sel && sel[1] === i ? null : [l, i];
            A.X.play('tap'); mostra(); return;
          }
          x = l === 1 ? sel[1] * 10 + i : i * 10 + sel[1];
          sel = null;
        } else x = g === 'pressao' ? marca ?? ponteiro : +b.dataset.op;
        const antes = r;
        a.push(x);
        r = E.calcula(g, d, a);
        const ok = g === 'cabos' ? r.pares > antes.pares : g === 'esteira' ? r.acertos > antes.acertos :
          g === 'pressao' ? r.pt - antes.pt >= 16 : r.pt >= antes.pt;
        A.X.play(ok ? (g === 'luzes' ? 'clique' : 'ok') : 'no');
        visor(g, r.pt, ok ? 1 : -1, valor);
        if (r.fim) return envia();
        mostra();
        if (!ok) { caixa.classList.remove('paneErro'); void caixa.offsetWidth; caixa.classList.add('paneErro'); }
        A.act({ t: 'parcial', r: S.round, p, a });
      };
      // Em Pressão, conte a posição vista ao encostar, sem o atraso de levantar o dedo.
      let marca;
      if (g === 'pressao') caixa.onpointerdown = e => { if (e.isPrimary) marca = ponteiro; };
      if (g === 'cabos') arrastarFio(caixa, (b, fim) => {
        sel = b.dataset.fio.split(',').map(Number);
        aciona(fim);
      });
      caixa.onclick = e => {
        const b = e.target.closest('button');
        if (b && !(e.detail && b.dataset.arrastou)) aciona(b, e.detail ? marca : null);
      };
      if (r.fim) return envia();
      visor(g, r.pt, 0, valor); mostra(); anima();
    }

    return {
      keep: 1, ask, free: para,
      build(S) {
        const tb = st.setTable(S.cfg, A.light(), 11, 12, { bare: 1, none: 1, skin: LUZ });
        const cor = { friburgo: COBRE, rio: '#0ea9bc', mundo: '#9150d0' }[S.cfg.map];
        fabrica(st, tb, cor); visor = robo(st, tb, cor);
        bonecos = S.pl.map((_, p) => {
          const b = st.token(A.look(p), A.cols()[p], 1.14, 1);
          b.position.set((p - (S.pl.length - 1) / 2) * Math.min(1.32, 6.8 / S.pl.length), 0.35, 1.5);
          tb.add(b);
          return b;
        });
        st.tv = { t: [0, 2.6, 0.35], az: 0, pit: 0.24, w: 7.3, d: 3.8, h: 5.3, up: 1 };
      },
      sync(S) { if (!V || V.round !== S.round) visor(S.prova); V = S; st.shadow(); },
      bob: p => bonecos[p] ? [bonecos[p]] : [],
      score: (S, p) => String(S.pl[p].pt), unit: () => 'pts', res: (S, p) => pl(S.pl[p].pt, 'ponto', 'pontos'),
      roundName: S => `Prova ${S.round} de ${S.cfg.rod}`,
      info: S => [[E.PROVAS[S.prova][1], E.PROVAS[S.prova][0] + (E.dobro(S) === 2 ? ' ×2' : '')]],
      hold: (S, p) => S.ph.got && S.ph.got[p] ? A.ic('check') : '',
      idle: () => 'está na oficina',
      async play(e) {
        const [, k, x, y] = e;
        para();
        if (k === 'oficina') {
          V.round = x; V.prova = y;
          const [nome, ic, dica] = E.PROVAS[y];
          visor(y); A.X.play('turn');
          return A.ban(ic, nome + (E.dobro(V) === 2 ? ' em dobro!' : ''), dica, 1150);
        }
        if (k === 'conserto') {
          const lista = serie(y.length).sort((a, b) => y[b] - y[a]);
          y.forEach((pts, p) => {
            V.pl[p].pt += pts;
            if (pts && pts === y[lista[0]]) {
              const b = bonecos[p];
              st.hop(b, b.position.clone(), 470, 0.57, 0);
            }
          });
          A.X.play('up');
          return A.flash(`<div class="card gm"><h2>${E.PROVAS[x][0]}</h2><div class="rk">${lista.map(p =>
            `<div><em>${lista.findIndex(i => y[i] === y[p]) + 1}</em>${A.av(p)}<b>${A.esc(A.nm(p))}</b><span>+${y[p]} <small>pts</small></span></div>`).join('')}</div></div>`, 2400);
        }
      },
    };
  };

  HOWTO.pane = [
    ['robot', 'Corra para a oficina', 'Todo mundo conserta o robô ao mesmo tempo. No mesmo aparelho, passe para a próxima pessoa ao terminar.'],
    ['speedometer', 'Pressão e esteira', 'Trave o ponteiro no centro da faixa verde. Na esteira, monte os pares iguais e troque os diferentes.'],
    ['lightning', 'Fios e luzes', 'Ligue os símbolos iguais entre as duas fileiras. No apagão, acenda as nove luzes. Cada toque troca as luzes em cruz.'],
    ['trophy', 'Some os pontos', 'Cada prova rende até 100 pontos. O que você já fez conta quando o tempo acaba. Ganha quem somar mais.'],
  ];
})(self);
