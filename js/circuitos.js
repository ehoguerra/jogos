/* Provas compartilhadas pelo tabuleiro, pelos circuitos e pelos simuladores. */
(function(root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./p-core.js') : root.RMMini;
  if (node) {
    for (const k of ['f','n','b','d','t','u','r']) require('./'+k+'-core.js');
  }
  M.CIRCUITOS = {
    parceria: {
      n:'Dupla de Ouro', tag:'Combine movimentos com seu par', ic:'handshake', col:'#13785d',
      cat:'duplas', min:4, provas:['lume','remo','eclusa'], fundo:'selva',
      serie:'Capture luzes com o fio, reme em dupla e abra o cofre.',
      regra:'A dupla joga junta até o fim. Os dois recebem os mesmos pontos em cada prova.',
    },
    torcida: {
      n:'Gincana', tag:'Dois times disputam três desafios', ic:'flag-banner', col:'#3656ba',
      cat:'times', min:4, provas:['constela','cordao','bastioes'], fundo:'espaco',
      serie:'Acenda as estrelas, pule corda e empurre os orbes.',
      regra:'Dois times fixos. Cada vitória vale 3 pontos para todo o time. Empate vale 1.',
    },
    chefao: {
      n:'Um contra Todos', tag:'A cada prova, um novo chefão', ic:'crown-simple', col:'#8b38a8',
      cat:'um', min:3, provas:['holofote','muralha','cofres'], fundo:'castelo',
      serie:'Escape do foco, defenda o castelo e descubra onde está a chave.',
      regra:'Cada pessoa enfrenta a turma uma vez por volta. Vitória solo vale 3 pontos e em grupo vale 1. No circuito, líderes empatados disputam Fatia Perfeita.',
    },
    festival: {
      n:'Festa Relâmpago', tag:'Corte o bolo, freie e mergulhe', ic:'cake', col:'#c23a66',
      cat:'todos', min:2, provas:['fatia','pouso','perolas'], fundo:'doces',
      serie:'Dispute a melhor fatia, pouse na Lua e colete pérolas.',
      regra:'Cada rival que ficar atrás de você vale 1 ponto. O primeiro lugar dá um ponto extra.',
    },
  };
  M.NOVOS = Object.values(M.CIRCUITOS).flatMap(c=>c.provas);
  M.cabe = (g,n) => {
    const d=M.DEF[g];
    if (!d || n<d.min || n>d.max) return false;
    if (d.cat==='duplas') return n>=4 && !(n%2);
    if (d.cat==='times') return n>=4 || n===2;
    if (d.cat==='um') return n>=3;
    return true;
  };
  if (node) module.exports=M;
})(typeof self!=='undefined'?self:this);
