/* Rolê — cuidados de celular: tela acesa na partida, som que volta depois de uma ligação e página no lugar quando o teclado fecha. */
(function (root) {
  'use strict';
  const d = document, nav = navigator, toque = matchMedia('(pointer:coarse)').matches; let trava = null, pedindo = 0;
  // ---------- Tela acesa: quem espera a vez não toca na tela, e o celular apagado cai da sala ----------
  async function tela() {
    if (!nav.wakeLock) return; const quer = !!(root.RM && root.RM.ses) && !d.hidden;
    if (!quer) { if (trava) { const t = trava; trava = null; t.release().catch(() => { }); } return; }
    if (trava || pedindo) return; pedindo = 1;
    try { const t = await nav.wakeLock.request('screen'); trava = t; t.addEventListener('release', () => { if (trava === t) trava = null; }); } catch (e) { /* bateria fraca ou navegador antigo: segue sem */ } pedindo = 0;
  }
  // ---------- Som: no toque, só o fim do gesto libera o áudio (no iPhone, pointerdown não conta) ----------
  const som = () => root.RMSfx && root.RMSfx.start(); for (const e of ['pointerup', 'touchend', 'click']) d.addEventListener(e, () => { som(); tela(); }, { capture: true, passive: true });
  d.addEventListener('visibilitychange', () => { if (!d.hidden) som(); tela(); }); setInterval(tela, 4000);
  // ---------- Teclado: o iPhone empurra a página para mostrar o campo e às vezes não devolve ----------
  const campo = e => !!e && (e.tagName === 'TEXTAREA' || (e.tagName === 'INPUT' && e.type !== 'range')), lugar = () => { if (!campo(d.activeElement)) { root.scrollTo(0, 0); d.body.scrollTop = 0; } };
  if (toque) { d.addEventListener('focusout', () => { setTimeout(lugar, 60); setTimeout(lugar, 380); }); if (root.visualViewport) root.visualViewport.addEventListener('resize', () => setTimeout(lugar, 80)); addEventListener('orientationchange', () => setTimeout(lugar, 300)); }
  // A captura precede o resto do carregamento: o navegador só entrega o convite uma vez.
  let convite, app, instalado = false, offline = false, rotacao = true;
  const ios = /iPad|iPhone|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);
  const modo = matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)');
  const raiz = d.documentElement;
  const telaAtiva = () => !!(d.fullscreenElement || d.webkitFullscreenElement);
  const avulso = () => instalado || nav.standalone === true || (modo.matches && !telaAtiva());
  const podeAmpliar = () => !!(d.fullscreenEnabled && raiz.requestFullscreen || d.webkitFullscreenEnabled && raiz.webkitRequestFullscreen);
  const seguro = root.isSecureContext && /^https?:$/.test(location.protocol);
  const emAba = root.self === root.top;
  const escutar = (alvo, nome, fn) => alvo.addEventListener(nome, fn);
  escutar(root, 'beforeinstallprompt', e => { e.preventDefault(); convite = e; atualizar(); });
  escutar(root, 'appinstalled', () => {
    convite = null;
    instalado = true;
    atualizar();
    app?.toast('Rolê instalado!');
  });
  if (seguro && 'serviceWorker' in nav) {
    escutar(root, 'load', async () => {
      try {
        const worker = await nav.serviceWorker.register('/sw.js', { updateViaCache:'none' });
        const ready = await nav.serviceWorker.ready;
        if (worker.scope === ready.scope) { offline = true; atualizar(); }
      } catch { /* O navegador também pode bloquear o armazenamento privado. */ }
    });
  }

  function atualizar() {
    if (!app) return;
    const cheia = telaAtiva(), aberto = avulso(), rotulo = cheia ? 'Sair da tela cheia' : 'Tela cheia';
    for (const b of d.querySelectorAll('[data-ampliar]')) {
      b.hidden = !cheia && !podeAmpliar() && aberto;
      b.setAttribute('aria-label', rotulo);
      b.title = rotulo;
      b.innerHTML = app.ic(cheia ? 'corners-in' : 'corners-out') + '<span>' + (cheia && b.id === 'ampliar' ? 'Reduzir' : rotulo) + '</span>';
    }
    for (const b of d.querySelectorAll('[data-instalar]')) b.hidden = aberto;
    for (const s of d.querySelectorAll('[data-app-status]')) {
      s.textContent = (aberto ? 'Rolê instalado. ' : '') + (offline ?
        'Jogos locais disponíveis sem internet. As salas online precisam de conexão.' :
        'Para jogar sem internet, abra o site com conexão e aguarde até os jogos ficarem disponíveis neste aparelho.');
    }
    const rank = d.getElementById('bRank');
    if (rank && nav.onLine === false) rank.hidden = true;
    const b = d.getElementById('bOnline');
    if (b) b.innerHTML = nav.onLine === false ? app.ic('wifi-slash') + 'Sem internet' : 'Jogar online';
    dicas();
  }

  function ajuda(cheia) {
    let texto;
    if (!seguro) texto = 'Abra o endereço do jogo com HTTPS no navegador para instalar o app.';
    else if (!emAba) texto = 'Abra o jogo em uma aba do navegador para ver as opções de instalação e de tela cheia.';
    else if (ios) texto = 'No Safari, toque em <b>Compartilhar</b> e em <b>Adicionar à Tela de Início</b>. Se aparecer a opção <b>Abrir como App</b>, ative-a. Confirme em <b>Adicionar</b>.';
    else if (/Android/.test(nav.userAgent)) texto = 'No menu ⋮ do Chrome ou do navegador, escolha <b>Instalar aplicativo</b> ou <b>Adicionar à tela inicial</b>. Confirme a instalação se o navegador oferecer essa opção.';
    else texto = 'Procure o ícone de instalação na barra de endereço ou a opção <b>Instalar</b> no menu do navegador. Se não aparecer, tente abrir no Chrome ou no Edge.';
    const intro = cheia ? '<p>Este navegador não liberou a tela cheia. Para jogar sem a barra do navegador, abra o Rolê pelo ícone do app.</p>' : '';
    const botao = convite && !avulso() ? '<button class="btn p" data-instalar>Instalar agora</button>' : '';
    app.modal('<div class="titulo-app"><img src="/icones/role-180.png" alt=""><h2>' +
      (cheia ? 'Tela cheia' : 'Instalar o Rolê') + '</h2></div>' + intro +
      (avulso() ? '' : '<p>' + texto + '</p>') +
      '<p class="estado-app" data-app-status></p>' + botao +
      '<button class="btn' + (botao ? '' : ' p') + '" data-x>Entendi</button>', { cls:'ajuda-app', nofocus:1 });
    atualizar();
  }
  async function instalar() {
    if (!convite) return ajuda(false);
    const evento = convite;
    convite = null;
    try {
      await evento.prompt();
      const escolha = await evento.userChoice;
      if (escolha?.outcome === 'accepted') {
        if (d.querySelector('#ov .ajuda-app')) app.hide();
        if (!instalado) app.toast('Instalação solicitada.');
      }
    } catch { ajuda(false); }
  }
  async function ampliar() {
    if (!podeAmpliar() && !telaAtiva()) return ajuda(true);
    try {
      if (telaAtiva()) await (d.exitFullscreen || d.webkitExitFullscreen).call(d);
      else if (d.fullscreenEnabled && raiz.requestFullscreen) await raiz.requestFullscreen();
      else await raiz.webkitRequestFullscreen();
      atualizar();
    } catch {
      if (telaAtiva()) app.toast('Use o botão Voltar do aparelho ou a tecla Esc para sair.');
      else ajuda(true);
    }
  }
  for (const evento of ['fullscreenchange','webkitfullscreenchange']) escutar(d, evento, atualizar);
  if (modo.addEventListener) escutar(modo, 'change', atualizar);
  for (const evento of ['online','offline','pageshow']) escutar(root, evento, atualizar);

  // Dicas só em telas de toque, antes da ação. Não bloqueiam a partida nem travam a orientação.
  const paisagem = new Set(['arena','parceria','torcida','neon','briga','cobaia','mira','sinuca']);
  const retrato = new Set(['xadrez','naval','quatro','damas','velhona','pontos','reinos','bingo','ludo']);
  const ignoradas = new Set();
  function dicas() {
    for (const box of d.querySelectorAll('.giro')) {
      const { jogo, duplo } = box.dataset, deitado = innerWidth > innerHeight;
      const horizontal = paisagem.has(jogo) || (jogo === 'party' && duplo);
      const mostrar = rotacao && (toque || nav.maxTouchPoints > 0) && Math.min(innerWidth,innerHeight) <= 540 &&
        !ignoradas.has(jogo) && (horizontal ? !deitado : deitado && retrato.has(jogo));
      box.hidden = !mostrar;
    }
  }
  function dica(pai, jogo, pessoas) {
    if (!pai || !rotacao || !(toque || nav.maxTouchPoints > 0)) return;
    const duplo = pessoas > 1;
    const horizontal = paisagem.has(jogo) || (jogo === 'party' && duplo);
    if (!horizontal && !retrato.has(jogo)) return;
    const b = d.createElement('div');
    b.className = 'giro';
    b.dataset.jogo = jogo;
    b.dataset.duplo = duplo ? '1' : '';
    b.hidden = true;
    const titulo = horizontal ? 'Vire o celular de lado' : 'Deixe o celular em pé';
    const detalhe = horizontal ? duplo && jogo !== 'mira' ? 'Mais espaço para os dois controles.' :
      'Assim você vê melhor a área de jogo.' : 'Fica mais fácil tocar nas casas.';
    b.innerHTML = '<span class="giro-icone">' + app.ic('device-mobile') + app.ic('arrow-counter-clockwise') +
      '</span><span role="status"><b>' + titulo + '</b>' + (jogo === 'arena' ? '' : '<small>' + detalhe + '</small>') +
      '</span><button type="button" aria-label="Dispensar dica">' + app.ic('x') + '</button>';
    b.querySelector('button').onclick = () => { ignoradas.add(jogo); dicas(); };
    const antes = jogo === 'arena' ? pai.querySelector('.btn') : pai.firstElementChild;
    pai.insertBefore(b, antes);
    dicas();
  }
  function iniciar(api) {
    app = api;
    rotacao = api.store.get('rm_giro') !== false;
    escutar(d, 'click', e => {
      if (e.target.closest('[data-ampliar]')) ampliar();
      if (e.target.closest('[data-instalar]')) instalar();
    });
    escutar(root, 'resize', dicas);
    atualizar();
  }
  function ajustes() {
    atualizar();
    const b = d.getElementById('dicas-giro');
    if (b) {
      b.setAttribute('aria-checked', rotacao);
      b.onclick = () => {
        rotacao = !rotacao;
        ignoradas.clear();
        b.setAttribute('aria-checked', rotacao);
        app.store.set('rm_giro', rotacao);
        dicas();
      };
    }
  }
  // Mantém o campo e o rodapé visíveis com o teclado virtual, sem afetar o zoom da página.
  const vv = root.visualViewport;
  function teclado() {
    const aberto = vv && vv.scale === 1 && campo(d.activeElement) && innerHeight - vv.height > 100;
    raiz.classList.toggle('teclado-app', !!aberto);
    if (aberto) {
      raiz.style.setProperty('--vv-top', vv.offsetTop + 'px');
      raiz.style.setProperty('--vv-h', vv.height + 'px');
    }
  }
  if (vv && (toque || nav.maxTouchPoints)) {
    for (const evento of ['resize', 'scroll']) escutar(vv, evento, teclado);
    escutar(d, 'focusin', teclado);
    escutar(d, 'focusout', () => setTimeout(teclado, 50));
  }
  let demora;
  escutar(root, 'role-graficos', e => {
    const aviso = d.getElementById('graficos');
    if (!aviso) return;
    clearTimeout(demora);
    aviso.hidden = !e.detail.pausado;
    aviso.querySelector('button').hidden = true;
    if (!aviso.hidden) demora = setTimeout(() => { aviso.querySelector('button').hidden = false; }, 6500);
  });
  root.RMCelular = { iniciar, dica, ajustes, atualizar, get acesa() { return !!trava; } };
})(self);
