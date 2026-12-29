'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { REG, RoomHost } = require('../js/host.js');
const M = require('../js/circuitos.js');
const party = REG.party;
const criar = (e,n,cfg) => e.create(cfg,Array(n).fill({}),2049);

function pronto(e,s) {
  assert.equal(s.ph.k,'br');
  const m = s.ph.m;
  for (const p of m.in) assert.ok(e.act(s,p,{t:'ok',sd:m.sd}));
  assert.equal(s.ph.k,'mg');
  return m;
}

function placar(s) {
  // Mesma sequência da arena do navegador, sem usar o atalho de resultado do bot.
  const {m} = s.ph;
  const w = M.world(m.g,m.sd,s.pl.length,{...m,rr:M.rng(m.sd)});
  for (let i=0; !w.end && i<60*s.ph.lim; i++) M.tick(w,1/60);
  assert.ok(w.end,m.g);
  return w.P.map(p=>M.score(w,p.i));
}

function enviar(e,s,v) {
  const g = s.ph.m.g;
  assert.ok(e.act(s,e.actors(s)[0],{t:'mg',s:v}),g+' recusou '+JSON.stringify(v));
}

function verificarPares(m) {
  for (const i of m.in) {
    assert.ok(m.tm[i]>=0 && m.tm[i]<4);
    assert.equal(m.in.filter(j=>m.tm[j]===m.tm[i]).length,2);
  }
}

const circuitos = ['parceria','torcida','chefao','festival'];
for (const id of circuitos) {
  const e=REG[id], c=M.CIRCUITOS[id];
  test(c.n+' aceita placares reais no circuito e nas provas avulsas',()=>{
    assert.deepEqual(e.modes.map(x=>x.k),['circuito',...c.provas]);
    for (const {k:mode} of e.modes) {
      const serie=mode==='circuito';
      const n=serie ? (id==='torcida'?5:8) : c.min;
      const s=criar(e,n,{mode,rod:serie?3:1,vol:1});
      const total=id==='chefao'?n:serie?3:1, tm=s.tm?.slice();
      for (let i=0; i<total; i++) {
        const m=pronto(e,s);
        assert.equal(m.g,serie?c.provas[i%3]:mode);
        assert.equal(M.DEF[m.g].cat,c.cat);
        if (tm) assert.deepEqual(m.tm,tm);
        if (id==='parceria') verificarPares(m);
        if (id==='chefao') assert.equal(m.one,i);
        const v=placar(s);
        if (tm) for (const p of m.in) assert.equal(v[p],v[tm.indexOf(tm[p])]);
        enviar(e,s,v);
        if (i+1===total && s.finalistas) {
          assert.equal(id,'chefao');
          assert.equal(mode,'circuito');
          assert.equal(pronto(e,s).g,'fatia');
          enviar(e,s,placar(s));
        }
        assert.equal(s.ph.k,i+1===total?'over':'br');
      }
      if (tm && s.win.p>=0) assert.equal(s.win.t,tm[s.win.p]);
    }
  });
}

test('Chefão alterna todos a cada volta e paga três por vitória solo ou um a cada parceiro',()=>{
  const e=REG.chefao, s=criar(e,4,{vol:2});
  for (let i=0; i<8; i++) {
    const m=pronto(e,s);
    assert.equal(m.one,i%4);
    assert.equal(e.act(s,0,{t:'mg',s:[1000,0,1000,0]}),false);
    enviar(e,s,m.in.map(p=>Number((p===m.one)===(i<4))*1000));
    if (i===3) assert.deepEqual(s.pl.map(q=>q.pt),[3,3,3,3]);
  }
  assert.deepEqual(s.pl.map(q=>q.pt),[6,6,6,6]);
  assert.equal(pronto(e,s).g,'fatia');
  enviar(e,s,[5,10,10,2]);
  assert.equal(s.win.p,-1);
});

test('Na final de chefões só os líderes disputam o ponto extra e não há nova prorrogação',()=>{
  const e=REG.chefao, s=criar(e,4,{vol:1});
  for(let i=0;i<4;i++) {
    const m=pronto(e,s);
    enviar(e,s,m.in.map(p=>Number((p===m.one)===(i%2===1))*1000));
  }
  assert.deepEqual(s.finalistas,[1,3]);
  assert.deepEqual(e.actors(s),[1,3]);
  assert.equal(e.total(s),5);
  const m=pronto(e,s);
  assert.equal(m.g,'fatia');
  assert.deepEqual(e.auto(s).s,[-1,0,-1,0]);
  assert.equal(e.act(s,1,{t:'mg',s:[0,12,12,5]}),false);
  enviar(e,s,[-1,12,-1,5]);
  assert.equal(s.win.p,1);
  assert.deepEqual(s.pl.map(q=>q.pt),[1,6,1,5]);
});

test('Gincana rejeita placares conflitantes e paga por time mesmo com turma ímpar',()=>{
  const e=REG.torcida, s=criar(e,5,{rod:3});
  assert.equal(e.act(s,0,{t:'ok',sd:s.ph.m.sd+1}),false);
  const {tm}=pronto(e,s);
  assert.deepEqual([...new Set(tm)].map(t=>tm.filter(x=>x===t).length).sort(),[2,3]);
  const v=tm.map(t=>t===0 ? 1000 : 0);
  const adulterado=v.slice(); adulterado[0]=0;
  assert.equal(e.act(s,0,{t:'mg',s:adulterado}),false);
  enviar(e,s,v);
  pronto(e,s); enviar(e,s,v.map(()=>500));
  pronto(e,s); enviar(e,s,v);
  assert.deepEqual(s.pl.map(q=>q.pt),tm.map(t=>t===0?7:1));
  assert.equal(s.win.t,0);
});

test('Dupla de Ouro completa uma vaga ímpar com bot e une as duas pessoas do mesmo aparelho',()=>{
  const h=new RoomHost({g:'parceria',local:true});
  h.msg('a',{t:'hello',p:{n:'Ana'}});
  h.msg('a',{t:'human'});
  for (let i=0; i<3; i++) h.msg('a',{t:'bot'});
  assert.equal(h.R.seats.length,5);
  h.msg('a',{t:'start'});
  assert.equal(h.R.seats.length,6);
  const {tm}=pronto(h.E,h.S);
  verificarPares(h.S.ph.m);
  const humanos=tm.filter((_,p)=>!h.R.seats[p].b);
  assert.equal(humanos.length,2);
  assert.equal(humanos[0],humanos[1]);
  const v=tm.map(t=>[40,20,10][t]);
  assert.equal(h.E.act(h.S,0,{t:'mg',s:[-1,...v.slice(1)]}),false);
  assert.equal(h.E.act(h.S,0,{t:'mg',s:[100,...v.slice(1)]}),false);
  enviar(h.E,h.S,v);
  assert.deepEqual(h.S.pl.map(q=>q.pt),tm.map(t=>[3,1,0][t]));
  assert.deepEqual(h.S.ph.m.tm,tm);
});

test('Rolê Party seleciona as doze provas e paga cada formato pelo resultado da arena',()=>{
  const provas = circuitos.flatMap(id=>M.CIRCUITOS[id].provas);
  assert.equal(new Set(provas).size,12);
  for (const g of provas) {
    assert.ok(M.NOVOS.includes(g));
    const s=criar(party,6,{mode:'copa',rod:3,mgs:[g]});
    const m=pronto(party,s), v=placar(s), cat=M.DEF[g].cat;
    assert.equal(m.g,g);
    if (cat==='duplas') verificarPares(m);
    enviar(party,s,v);
    const esperado=v.map((x,p)=>{
      const acima=v.filter(y=>y>x).length;
      if (cat==='todos') return [10,7,5,4,3,2][acima];
      if (cat==='duplas') return v.every(y=>y===x)?5:[10,6,3][acima/2];
      if (x===500) return 5;
      return x===1000 ? (p===m.one?12:8) : 2;
    });
    assert.deepEqual(s.pl.map(q=>q.co),esperado,g);
  }
});

test('Na Copa só de Laço de Luz o empate divide os pontos e as últimas duas rodadas valem o dobro',()=>{
  const s=criar(party,4,{mode:'copa',rod:5,mgs:['lume']});
  for (let i=1; i<=5; i++) {
    const m=pronto(party,s), antes=s.pl.map(q=>q.co);
    assert.equal(m.g,'lume');
    verificarPares(m);
    enviar(party,s,m.tm.map(t=>i===1?0:20-t));
    assert.deepEqual(s.pl.map((q,p)=>q.co-antes[p]),m.tm.map(t=>i===1?5:(i>=4?2:1)*[10,3][t]));
  }
  assert.equal(s.ph.k,'over');
});

test('Em Equipes, Laço de Luz mantém cada dupla do tabuleiro no sorteio e nas recompensas',()=>{
  const s=criar(party,8,{mode:'equipes',eq:'duo',mgs:['lume'],fq:1,duelo:0,rod:3});
  for (let i=0; s.ph.k!=='br' && i<100; i++) {
    const p=party.actors(s)[0];
    assert.ok(party.act(s,p,party.bot(s,p,2)));
  }
  const m=pronto(party,s);
  assert.equal(m.g,'lume');
  verificarPares(m);
  assert.deepEqual(m.tm,s.tm);
  enviar(party,s,m.tm.map(t=>[10,8,6,4][t]));
  const evento=s.log.find(x=>x[1]==='mgr');
  for (const [p,,moedas,colocacao] of evento[3]) {
    assert.equal(colocacao,m.tm[p]);
    assert.equal(moedas,[10,7,5,4][colocacao]);
  }
});

test('Party com número ímpar escolhe só provas compatíveis e tem alternativa se só duplas estiverem ligadas',()=>{
  for (const n of [2,3,5,7]) {
    const s=criar(party,n,{mode:'copa',mgs:['lume']});
    assert.equal(s.ph.k,'voto');
    assert.ok(s.ph.o.length && s.ph.o.every(g=>g!=='lume' && M.cabe(g,n)));
    const misto=criar(party,n,{mode:'copa',mgs:['lume','remo','fatia']});
    assert.equal(misto.ph.m.g,'fatia');
  }
});

test('Último de pé refaz as duplas só entre ativos e deixa de fora os assentos eliminados',()=>{
  const s=criar(party,6,{mode:'vidas',vid:1,mgs:['lume']});
  const m=pronto(party,s);
  enviar(party,s,m.tm.map(t=>t===1?0:10));
  const rodada=pronto(party,s);
  assert.equal(rodada.g,'lume');
  verificarPares(rodada);
  assert.deepEqual(rodada.in,m.in.filter(p=>m.tm[p]!==1));
  const v=placar(s), antes=s.pl.map(q=>q.co);
  enviar(party,s,v);
  for (const p of m.in.filter(p=>m.tm[p]===1)) {
    assert.equal(v[p],-1);
    assert.equal(s.pl[p].co,antes[p]);
    assert.equal(s.pl[p].out,1);
  }
});

test('Dois amigos online escolhem se querem jogar juntos ou em lados opostos, sem desequilibrar os times',()=>{
  for(const g of ['parceria','torcida']) for(const n of [4,5,6,7,8]) for(const juntos of [0,1]) {
    const h=new RoomHost({g,cfg:{juntos}});
    for (const n of ['Ana','Bia']) h.msg(n,{t:'hello',p:{n}});
    for(let i=2;i<n;i++) h.msg('Ana',{t:'bot'});
    h.msg('Ana',{t:'start'});
    const {tm}=h.S.ph.m;
    assert.deepEqual(tm,h.S.tm);
    const [a,b]=tm.filter((_,i)=>!h.R.seats[i].b);
    assert.equal(a===b,Boolean(juntos));
    if(g==='parceria') verificarPares(h.S.ph.m);
    else assert.ok(Math.abs(2*tm.filter(t=>t===1).length-n)<=1);
  }
});
