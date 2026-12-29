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
  root.RMCelular = { get acesa() { return !!trava; } };
})(self);
