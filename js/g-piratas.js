/* Baú Pirata — leilão simultâneo. Só os lances de leilões encerrados entram no registro público. */
(function(root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const {define, COMMON, ev, win, pick, rnd, shuffle} = node ? require('./core.js') : root.RMCore;
  const tesouros = ['Coral de fogo', 'Safira do mar', 'Esmeralda', 'Rubi imperial', 'Sol de ouro'];
  const valor = S => 3 + S.joia + S.acumulado;
  const inversa = S => S.cfg.mode==='mare' && S.round%2===0;
  function distribuir(S) {
    // Sempre sobra uma carta, inclusive no quinto leilão.
    S.hands = S.pl.map(()=>[1,2,3,4,5,6]);
    S.stock = {monte: shuffle(S,[0,1,2,3,4])};
  }
  function abrir(S) {
    if ((S.round-1)%5===0) distribuir(S);
    S.joia = S.stock.monte.pop();
    S.stock.lances = [];
    S.ph = {k:'oferta', sim:1, got:{}};
  }
  function fechar(S) {
    const cartas = S.stock.lances, baixo = inversa(S);
    const unicos = cartas.filter(v=>cartas.indexOf(v)===cartas.lastIndexOf(v));
    const p = cartas.indexOf(baixo ? Math.min(...unicos) : Math.max(...unicos));
    const pontos = valor(S), fim = S.last || S.round===S.cfg.rod;
    if (p>=0) {
      S.pl[p].pt += pontos;
      S.pl[p].baus++;
    }
    S.acumulado = p<0 && !fim ? pontos : 0;
    ev(S,'lances',p,cartas,pontos,baixo,S.acumulado);
    if (!fim) { S.round++; abrir(S); return; }
    const [a,b] = E.ranking(S);
    if (E.score(S,a)===E.score(S,b)) win(S,-1,'igual');
    else win(S,a,S.pl[a].pt===S.pl[b].pt?'baus':'tesouro');
  }
  function bot(S,p,lv) {
    const h = S.hands[p];
    let v = pick(S,h);
    // O preço do lote e a própria mão bastam. Sobram chances de blefar
    // quando há muita gente e as cartas mais fortes tendem a se anular.
    if (lv>1 && rnd(S)<(lv===2 ? .56 : .87)) {
      const mao = inversa(S) ? h.slice().reverse() : h;
      const fim = S.last || S.round===S.cfg.rod || h.length===2;
      const forca = fim ? 1 : Math.min(1,(valor(S)-2)/5);
      const desvio = (rnd(S)-.62)*Math.min(3,S.pl.length/2);
      v = mao[Math.max(0,Math.min(h.length-1,Math.round(forca*(h.length-1)+desvio)))];
    }
    return {t:'lance', r:S.round, v};
  }
  const E = define({
    id:'piratas', n:'Baú Pirata', ic:'anchor', col:'#087778', min:2, max:8,
    tag:'Dê lances secretos e leve as joias',
    modes:[
      {k:'normal',n:'Caça ao tesouro',ic:'diamond',d:'O maior lance vence. Números repetidos se anulam.'},
      {k:'mare',n:'Maré virada',ic:'waves',d:'Nas rodadas pares ganha o menor lance sem repetição.'},
    ],
    schema:[['Leilão',[
      {k:'rod',l:'Rodadas',o:[3,5,10,15],d:5,f:'n',h:'As seis cartas voltam para a mão a cada cinco leilões.'},
      ...COMMON(20),
    ]]],
    presets:{
      normal:{n:'Uma viagem',d:'Cinco leilões com a mesma mão.',c:{}},
      curto:{n:'Ilha à vista',d:'Três leilões rápidos.',c:{rod:3,timer:12}},
      longo:{n:'Alto-mar',d:'Duas viagens de cinco leilões.',c:{rod:10}},
    },
    dur:{lances:3200,win:1300,last:1300},
    create(S) {
      S.pl.forEach(q=>{q.pt=0; q.baus=0;});
      S.acumulado=0;
      abrir(S);
    },
    act(S,p,a) {
      const h=S.hands[p];
      if (a.t!=='lance'||a.r!==S.round||!h.includes(a.v)) return false;
      h.splice(h.indexOf(a.v),1);
      S.stock.lances[p]=a.v;
      S.ph.got[p]=1;
      if (!E.actors(S).length) fechar(S);
    },
    bot,
    score:(S,p)=>S.pl[p].pt+S.pl[p].baus/100,
  });
  Object.assign(E,{
    tesouros, valor, inversa,
    HOW:{tesouro:'Juntou mais pontos em tesouros', baus:'Desempatou com mais baús', igual:'Mesmo valor e mesma quantidade de baús'},
    hide:S=>({h:S.hands,s:S.stock}),
    unhide(S,x){ S.hands=x.h; S.stock=x.s; },
    peek:(S,p)=>S.hands[p],
  });
  if (node) module.exports=E;
})(typeof self!=='undefined'?self:this);
