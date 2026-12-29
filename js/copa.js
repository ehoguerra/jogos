/* Campeonato da sala. As parciais e o time acompanham o lugar, inclusive
   quando há vários jogadores do mesmo aparelho ou muda a ordem de jogo. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const { REG } = node ? require('./core.js') : root.RMCore;
  const valido = g => typeof g==='string' && Object.prototype.hasOwnProperty.call(REG,g);
  const limpar = (s,n) => REG.magnata.cleanText(typeof s==='string'?s:'',n);
  const validoTime = (v,n) => Number.isInteger(v) && v>=0 && v<n;

  function limites(cup) {
    const min = Math.max(2,cup.nt,...cup.l.map(g=>REG[g].min));
    const max = Math.min(8,...cup.l.map(g=>REG[g].max));
    const par = cup.l.some(g=>REG[g].par);
    return {min:par && min%2 ? min+1 : min, max, par};
  }
  function ler(d) {
    if (!d || d.custom!==1 || !Array.isArray(d.l) || d.l.length<1 || d.l.length>8 ||
      !d.l.every(valido) || !Array.isArray(d.v) || d.v.length!==d.l.length ||
      !d.v.every(v=>Number.isInteger(v) && v>=5 && v<=50 && v%5===0) ||
      ![0,2,3,4].includes(d.nt)) return null;
    const nomes = Array.from({length:d.nt},(_,i)=>limpar(d.nomes?.[i],16) || 'Time '+('ABCD'[i]));
    const cup = {custom:1, nome:limpar(d.nome,24)||'Campeonato', l:d.l.slice(), v:d.v.slice(), nt:d.nt, nomes, i:0};
    const {min,max} = limites(cup);
    if (min>max) return null;
    cup.i = Math.min(d.l.length-1,Math.max(0,d.i|0));
    return cup;
  }
  function preparar(r) {
    if (!r.cup?.custom) return;
    const nt=r.cup.nt, tamanhos=Array(nt).fill(0);
    for (const s of r.seats) if (validoTime(s.eq,nt)) tamanhos[s.eq]++;
    for (const s of r.seats) {
      if (!validoTime(s.eq,nt)) {
        s.eq=nt ? tamanhos.indexOf(Math.min(...tamanhos)) : -1;
        if (nt) tamanhos[s.eq]++;
      }
      if (!s.parciais) { s.parciais=[]; s.pt=0; }
    }
  }
  function criar(r,d) {
    const cup=ler(d);
    if (!cup || r.seats.length>limites(cup).max) return false;
    cup.i=0;
    r.cup=cup;
    r.seats.forEach((s,i)=>{
      s.eq = validoTime(d.teams?.[i],cup.nt) ? d.teams[i] : -1;
      s.parciais=[]; s.pt=0;
    });
    preparar(r);
    return true;
  }
  function pendencia(r) {
    const cup = r.cup;
    if (!cup?.custom) return '';
    const {min,max,par} = limites(cup), n=r.seats.length;
    if (n<min) return 'Adicione mais '+(min-n)+(min-n===1?' jogador':' jogadores')+' para começar.';
    if (n>max) return 'Uma das etapas aceita até '+max+' jogadores. Ajuste os lugares ou as etapas.';
    if (par && n%2) return 'Uma das etapas exige um número par de jogadores.';
    if (cup.nomes.some((_,i)=>!r.seats.some(s=>s.eq===i))) return 'Distribua os jogadores entre todos os times.';
    return '';
  }
  // Os jogos que alternam as equipes A e B recebem a formação escolhida.
  // Em jogos individuais a posição de cada pessoa entra na média do time.
  function alinhar(r) {
    const n=r.seats.length;
    if (!r.cup?.custom || !r.cup.nt) return;
    if (r.g==='neon' || r.g==='briga') return;
    if (r.cup.nt!==2 || r.seats.filter(s=>s.eq===0).length*2!==n) return;
    const modo = {party:'equipes',festa:'times',magnata:'dupla',cobaia:'equipes',conquista:'dupla',
      ludo:'dupla',sobe:'dupla',quatro:'dupla',domino:'dupla',roleta:'times',boca:'times'}[r.g];
    if (modo && n>=4) r.cfg=REG[r.g].sanitize({...r.cfg,mode:modo,eq:'metade',times:'metade'});
    const a=r.seats.filter(s=>s.eq===0), b=r.seats.filter(s=>s.eq===1);
    r.seats=a.flatMap((s,i)=>[s,b[i]]);
  }
  function pontuar(r,S,rank) {
    const cup=r.cup, valor=cup.v[cup.i], w=S.win;
    r.seats.forEach((s,p)=>{
      if (s.parciais.length>cup.i) return;
      let pontos;
      if (REG[r.g].coop) pontos=w.p<0 ? 0 : valor;
      else if (w.p<0) pontos=valor*2/5;
      else if (S.tm) pontos=S.tm[p]===w.t ? valor : valor/5;
      else pontos=valor*[5,3,2,1,1,0,0,0][rank.indexOf(p)]/5;
      s.parciais.push(pontos);
      s.pt+=pontos;
    });
  }
  function classificacao(r) {
    const cup=r.cup;
    const media = (a,f) => a.length ? Math.round(a.reduce((s,q)=>s+f(q),0)*10/a.length)/10 : 0;
    const linhas = cup.nt ? cup.nomes.map((n,eq)=>{
      const membros = r.seats.filter(s=>s.eq===eq);
      const parciais = Array.from({length:membros[0]?.parciais.length || 0},(_,i)=>media(membros,s=>s.parciais[i]||0));
      return {n,eq,p:-1,pt:media(membros,s=>s.pt),parciais};
    }) : r.seats.map((s,p)=>({n:s.n,eq:-1,p,pt:s.pt,parciais:s.parciais}));
    return linhas.sort((a,b)=>b.pt-a.pt);
  }
  const api={ler,limites,criar,preparar,pendencia,alinhar,pontuar,classificacao};
  if (node) module.exports=api;
  else root.RMCopa=api;
})(typeof self!=='undefined'?self:this);
