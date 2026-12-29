/* Circuitos de provas curtas. A composição das equipes é pública
   e permanece a mesma quando a sala passa para a próxima arena. */
(function(root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./circuitos.js') : root.RMMini;
  const { define, ri, ev, win, teams, COMMON } = node ? require('./core.js') : root.RMCore;
  function montar(id, c) {
    const solo=c.cat==='um', duplas=c.cat==='duplas', times=c.cat==='times';
    const total=S=>solo ? S.pl.length*S.cfg.vol + (S.finalistas ? 1 : 0) : S.cfg.rod;
    function proxima(S) {
      const todos=S.finalistas || S.pl.map((_,i)=>i);
      const g=S.finalistas ? 'fatia' : S.cfg.mode==='circuito' ? c.provas[(S.round-1)%c.provas.length] : S.cfg.mode;
      const m={g,in:todos,sd:ri(S,999999)+1};
      if (S.tm) m.tm=S.tm;
      // O anfitrião embaralha os lugares uma vez, antes da primeira rodada.
      if (solo && !S.finalistas) m.one=(S.round-1)%S.pl.length;
      S.ph={k:'br',sim:1,got:{},m,lim:S.cfg.expl};
      ev(S,'br',g);
    }
    function validar(S,v) {
      const m=S.ph.m;
      if (S.finalistas) {
        return Array.isArray(v) && v.length===S.pl.length && v.every((x,i)=>
          m.in.includes(i) ? Number.isInteger(x) && x>=0 && x<=40 : x===-1);
      }
      if (!Array.isArray(v) || v.length!==m.in.length ||
          !v.every(x=>Number.isInteger(x) && x>=0 && x<=100000)) return false;
      if (duplas || times) {
        if (m.in.some(i=>v[i]!==v[m.tm.indexOf(m.tm[i])])) return false;
      }
      if (times || solo) {
        if (v.every(x=>x===500)) return true;
        const lado=i=>solo ? i===m.one : m.tm[i]===m.tm[0];
        return [0,1000].includes(v[0]) && v.every((x,i)=>x===(lado(i)===lado(0)?v[0]:1000-v[0]));
      }
      return true;
    }
    function resultado(S,v) {
      const {m}=S.ph;
      const indices=m.in.filter(i=>!S.tm || S.tm.indexOf(S.tm[i])===i);
      const lista=m.in.slice().sort((a,b)=>v[b]-v[a]).map(i=>{
        const pos=indices.filter(j=>v[j]>v[i]).length;
        let pontos=indices.filter(j=>v[j]<v[i]).length+(pos===0?1:0);
        if (S.finalistas) pontos=pos===0 ? 1 : 0;
        else if (solo) pontos=v[i]===1000 ? (i===m.one?3:1) : 0;
        if (times) pontos=v[i]===1000 ? 3 : v[i]===500 ? 1 : 0;
        S.pl[i].pt+=pontos;
        return [i,solo && !S.finalistas ? (pos?1:0) : pos,v[i],pontos];
      });
      ev(S,'fimArena',m.g,lista,m.one??-1);
      if (!S.last && S.round<total(S)) { S.round++; proxima(S); return; }
      const [a,b]=indices.sort((i,j)=>S.pl[j].pt-S.pl[i].pt);
      const empate=b!=null && S.pl[a].pt===S.pl[b].pt;
      // Como o grupo inteiro pontua junto, dois chefões vitoriosos frequentemente
      // terminam empatados. Uma única final individual preserva o rodízio justo.
      if (empate && solo && !S.last && !S.finalistas && S.cfg.mode==='circuito') {
        S.finalistas=indices.filter(i=>S.pl[i].pt===S.pl[a].pt);
        S.round++;
        proxima(S);
        return;
      }
      win(S,empate ? -1 : a,'pontos');
    }
    const E=define({
      id, n:c.n, ic:c.ic, col:c.col, tag:c.tag, min:c.min,max:8,par:duplas?1:0,
      circuito:c, total,
      modes:[{k:'circuito',n:'Circuito',d:c.serie,ic:'repeat'},...c.provas.map(k=>{
        const {n,d,ic}=M.DEF[k]; return {k,n,d,ic};
      })],
      schema:[['Circuito',[
        solo ? {k:'vol',l:'Voltas de chefão por pessoa',o:[1,2,3],d:1,f:'n',h:'Uma volta dá a cada pessoa uma vez contra a turma.'}
          : {k:'rod',l:'Rodadas',o:[1,3,5,6,9],d:3,f:'n'},
        ...(duplas || times ? [{k:'juntos',l:'Dois amigos no mesmo lado',b:1,d:1,
          h:'Com duas pessoas e bots, desligue para jogar em lados opostos.'}] : []),
        {k:'expl',l:'Tempo para ficar pronto',o:[10,15,25,40],d:25,f:'s'},
        ...COMMON().filter(x=>x.k!=='timer')
      ]]],
      presets:solo ? {
        padrao:{n:'Revezamento',d:'Uma vez de chefão para cada pessoa.',c:{}},
        volta:{n:'Revanche',d:'Cada pessoa encara o grupo duas vezes.',c:{vol:2}},
      } : {
        padrao:{n:'Trio de provas',d:'Três rodadas.',c:{}},
        unica:{n:'Direto ao ponto',d:'Uma rodada para decidir.',c:{rod:1}},
        longa:{n:'Volta dupla',d:'Seis rodadas.',c:{rod:6}},
      },
      dur:{br:350,mg:250,fimArena:2900,win:1300,last:1300},
      create(S) {
        S.pl.forEach(q=>q.pt=0);
        if (duplas || times) S.tm=teams(S,duplas?'duo':'metade');
        proxima(S);
      },
      actors(S) {
        const {m,got}=S.ph;
        return got ? m.in.filter(i=>!got[i]) : [m.in[0]];
      },
      act(S,p,a) {
        const h=S.ph;
        if (h.k==='br' && a.t==='ok' && a.sd===h.m.sd) {
          h.got[p]=1;
          if (!E.actors(S).length) {
            S.ph={k:'mg',rt:1,m:h.m,lim:M.DEF[h.m.g].dur+18};
            ev(S,'mg',h.m.g);
          }
          return;
        }
        if (h.k!=='mg' || a.t!=='mg' || !validar(S,a.s)) return false;
        resultado(S,a.s);
      },
      bot(S) {
        const h=S.ph, m=h.m;
        if (h.k==='br') return {t:'ok',sd:m.sd};
        if (S.finalistas) return {t:'mg',s:S.pl.map((_,i)=>m.in.includes(i) ? ri(S,35) : -1)};
        const base=m.in.map(()=>ri(S,24)), lado=ri(S,2);
        const s=m.in.map(i=>solo ? +(Number(i===m.one)===lado)*1000 :
          times ? +(m.tm[i]===lado)*1000 : duplas ? base[m.tm[i]] : base[i]);
        return {t:'mg',s};
      },
      auto:S=>S.ph.k==='br'?{t:'ok',sd:S.ph.m.sd}:{t:'mg',s:S.pl.map((_,i)=>S.finalistas ? (S.finalistas.includes(i)?0:-1) : times||solo?500:0)},
      score:(S,p)=>S.pl[p].pt, think:S=>S.ph.rt ? 1000*M.DEF[S.ph.m.g].dur : 4500,
    });
    E.HOW={pontos:'Somou mais pontos nas provas'};
    return E;
  }
  for (const [id,c] of Object.entries(M.CIRCUITOS)) montar(id,c);
})(typeof self!=='undefined'?self:this);
