/* Rolê — controles em telas compactas e na área útil de celulares com recortes. */
(function () {
  'use strict';
  const style = document.createElement('style');
  style.id = 'rm-compacto';
  style.textContent = `
/* O placar entra no cálculo da câmera. O espaço superior também precisa
   ser medido pelo jogo, inclusive depois de girar ou entrar em tela cheia. */
@media(max-width:999px) and (orientation:portrait){
  #pls{padding-top:var(--st,0px)}
  #hud #pan{padding-bottom:max(14px,var(--sb,0px))}
  #side{transition:none}
  #emo{bottom:auto;top:calc(var(--ph) + 56px);right:8px;
    max-height:calc(100% - var(--ph) - var(--sb,0px) - 68px);z-index:2}
  #emo button{min-height:44px}
}
@media(max-width:420px) and (orientation:portrait){
  #pan{padding:11px 10px 14px;gap:8px}
  #pan .st{gap:8px}#pan .st h3{font-size:18px}#pan .st p{font-size:14px}
  #pan .btn{padding-inline:9px}
  #info{gap:4px;max-height:58px;overflow:hidden auto;pointer-events:auto;touch-action:pan-y}
  #info span{font-size:13px;padding:3px 7px;gap:4px}
  #pls{gap:4px}
  #pls .pl{padding:4px 5px;min-height:42px;border-left-width:5px}
  #pls .pl.hpb{padding-bottom:8px}
  #pls .pl span{gap:3px;font-size:12px}
  #pls .pl b{font-size:16px}
  #pls .pl .hold{bottom:2px;right:2px}
  #pls .pl .hold svg{width:12px}
}
@media(max-height:520px) and (orientation:landscape) and (max-width:999px){
  #side{transition:none}
  #hud #pan{padding-bottom:max(12px,var(--sb,0px))}
  #hud #info{max-height:49px}
  body:not(.rabo) #side.esq{bottom:max(6px,var(--sb,0px))}
  body:not(.rabo) #hud.esq #emo{bottom:calc(48px + max(6px,var(--sb,0px)))}
  #emo{max-height:calc(100% - var(--sb,0px) - 72px);z-index:2}
  body.xdz #pan,body.xdz #pan.mini,body.xdz #info{left:calc(6px + var(--sl,0px))}
  body.xdz #side{right:calc(8px + var(--sr,0px));bottom:max(8px,var(--sb,0px))}
  /* Com seis a oito pessoas, duas colunas deixam os oito botões acessíveis.
     --m é a quantidade de lugares definida pela sala. */
  body:not(.xdz) #pls{
    --colunas:clamp(1,calc(var(--m) - 4),2);
    width:calc(92px + var(--colunas)*20px);
    grid-template-columns:repeat(var(--colunas),minmax(0,1fr));
    gap:4px;padding:2px
  }
  body:not(.xdz) #pls .pl{min-height:40px;border-left-width:5px;padding-inline:4px}
  body:not(.xdz) #pls .pl span{gap:2px}
  body:not(.xdz) #pls .pl b{font-size:14px;overflow:hidden;text-overflow:ellipsis}
  /* As duas unidades do Rolê Party precisam caber na mesma linha. */
  html[data-g=party] #pls{width:calc(76px + var(--colunas)*36px)}
  html[data-g=party] #pls .pl{padding-inline:3px}
  html[data-g=party] #pls .pl b{letter-spacing:-.02em}
  html[data-g=party] #pls .pl b svg{width:10px}
  body:not(.xdz) #pls .pl .hold{right:2px;bottom:0}
  body:not(.xdz) #pls .pl .hold svg{width:11px}
  body:not(.xdz) #info{left:calc(142px + var(--sl,0px));gap:3px;overflow:hidden auto;pointer-events:auto;touch-action:pan-y}
  html[data-g=party] #info{left:calc(158px + var(--sl,0px))}
  body:not(.xdz) #info span{font-size:12px;gap:3px;padding:2px 6px}
  #pan .row{gap:7px}#pan .row .btn{padding-inline:6px;gap:4px}
  #coop .co-bottom,#coop .co-top{max-height:calc(100% - var(--sb,0px)*2)}
  #pan .ult:not(.mini){gap:5px}
  #pan .ult:not(.mini) .ct.ul{width:clamp(42px,calc((100% - 15px)/4),58px);height:66px;grid-template-rows:1fr 20px}
}
@media(max-height:300px) and (orientation:landscape){
  body:not(.xdz) #pls{max-height:calc(100% - 58px - var(--sb,0px));overflow-y:auto;
    pointer-events:auto;touch-action:pan-y;scrollbar-width:thin}
}

/* Dicas e botão de confirmação continuam ao alcance quando a lista de
   participantes é grande. Os controles fora da ficha continuam multitoque. */
#mg{inset:var(--st,0px) var(--sr,0px) var(--sb,0px) var(--sl,0px)}
#mg .brf .card{min-height:0;touch-action:pan-y;overscroll-behavior:contain}
#mg .brf .btn{position:sticky;bottom:0;min-height:44px}
#mg .brf .dn{gap:5px}
#mg .brf .dn span{font-size:13px;gap:3px;padding:3px 8px}
@media(max-width:440px),(max-height:520px){
  #mg .brf{padding:54px 9px 10px;place-items:end center}
  #mg .brf .card{max-width:555px;padding:12px;gap:7px}
  #mg .bh>svg{width:40px;height:40px}
  #mg .bh h2{font-size:23px}
  #mg .brf .card>p{font-size:15px;line-height:1.26}
  #mg .kc{gap:5px}
  #mg .kc span{font-size:13px;gap:4px;padding:4px 6px}
  #mg .kc u{padding:2px 4px}
  #mg .ms>span{justify-content:center;flex-direction:column;padding:3px 1px;gap:2px}
  #mg .ms .av{height:20px;width:20px}
  #mg .ms b{font-size:14px}
  #mg .ms .lg b{font-size:11px}
}
@media(max-width:440px) and (orientation:portrait){
  #mg .ms{grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px}
  #mg .brf{padding-top:82px}
  #mg .brf .dn{max-height:58px;overflow-y:auto}
  #mg .ms>span{flex-direction:row;gap:2px;min-height:33px;border-left-width:4px}
  #mg .ms b{font-size:12px}
  #mg .ms .av{width:17px;height:17px}
  #mg .msg{top:82px}
  #mg .mt{min-width:42px;padding-inline:5px}
  #mg .mt i{font-size:23px}
  #mg .n2 .joy{max-width:100%}
  #mg:not(.neon-jogo) .n2:not(.tapo) .cbs{left:0;width:100%;justify-content:center;gap:6px}
  #mg:not(.neon-jogo) .n2:not(.tapo) .cb{width:min(22vw,72px);height:min(22vw,72px)}
  #mg .n2 .dpd{transform:scale(.86);transform-origin:center bottom;left:50%;right:auto;margin-left:-86px;bottom:24px}
}
@media(max-height:520px) and (orientation:landscape){
  #mg .brf{place-items:center;padding:54px 8px 8px}
  #mg .brf .card{gap:5px;padding:8px 12px}
  #mg .brf .dn{max-height:56px;overflow-y:auto}
  #mg .brf .dn span{padding:3px 6px}
  #mg .brf .kc{justify-content:center}
}

/* Rabisco e Disse me Disse compartilham a folha 4:3. Mesmo com a barra
   do navegador aberta, o campo de resposta fica fora da área de desenho. */
#rab,#alb{padding-inline:calc(8px + var(--sl,0px)) calc(8px + var(--sr,0px))}
body.rabo #side{right:calc(8px + var(--sr,0px))}
#rab{--altura:100vh}
@supports(height:100dvh){#rab{--altura:100dvh}}
@media(max-height:520px) and (orientation:portrait){
  #rab{display:flex;flex-direction:column;gap:6px}
  #rab .rcv{margin:3px 0 0;width:100%;height:auto;
    max-width:calc((var(--altura) - var(--st,0px) - var(--sb,0px) - 236px)*1.33333)}
  #rab.tec .rcv{max-width:calc((var(--vv,60vh) - 140px)*1.33333)}
  #rab .rbx{margin-top:5px;height:auto;padding:8px}
}
@media(max-height:520px) and (orientation:landscape){
  #rab{grid-template-columns:minmax(0,1fr) clamp(184px,38vw,300px);gap:8px 14px}
  #rab .rcv,#rab.tec .rcv{height:auto;width:100%;justify-self:center;margin:0;
    max-width:calc((var(--altura) - var(--st,0px) - var(--sb,0px) - 78px)*1.33333)}
  #rab .rbx{padding:8px}
}
`;
  // O HTML legado também declara estilos ao lado dos painéis, dentro do body.
  document.body.appendChild(style);
})();
