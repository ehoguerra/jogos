'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {RoomHost,REG} = require('../js/host.js');
const Copa = require('../js/copa.js');
function sala(n=2) {
  const h = new RoomHost({g:'party',local:true});
  h.msg('a',{t:'hello',p:{n:'Ana'}});
  while(h.R.seats.length<n) h.msg('a',{t:'human'});
  return h;
}
const copa={t:'cup',custom:1,nome:'Copa da Vila',l:['briga','chapa','neon'],v:[10,15,25],nt:2,
  nomes:['Coral','Turquesa'],teams:[0,0,1,1]};
function resultado(h,placar) {
  const sd=h.S.ph.m.sd;
  for (const p of h.E.actors(h.S)) h.msg('a',{t:'act',p,a:{t:'ok',sd}});
  h.msg('a',{t:'act',sd,a:{t:'mg',s:placar}});
  assert.equal(h.R.st,'over');
}

test('O campeonato mantém times e parciais de cada perfil ao trocar de jogo no mesmo aparelho',()=>{
  const h=sala(4), r=h.R;
  h.msg('a',copa);
  const times=new Map(r.seats.map(s=>[s.n,s.eq]));
  h.msg('a',{t:'start'});
  assert.equal(r.g,'briga');
  resultado(h,r.seats.map(s=>s.eq?120:9101));
  h.msg('a',{t:'next'});
  assert.equal(r.g,'chapa');
  assert.equal(r.cup.i,1);
  const o = h.G();
  const copia=new RoomHost({R:structuredClone(r),G:o,local:true});
  assert.deepEqual(copia.R.cup,r.cup);
  assert.deepEqual(copia.S.c,h.S.c);
  for (const p of h.E.actors(h.S)) h.msg('a',{t:'act',p,a:{t:'pronto'}});
  h.E.step(h.S,h.S.c.end,()=>0);
  h.after();
  assert.equal(h.S.win.p,-1);
  h.msg('a',{t:'next'});
  assert.equal(r.g,'neon');
  assert.equal(r.cup.i,2);
  resultado(h,r.seats.map(s=>s.eq?20:0));
  for (const s of r.seats) {
    assert.equal(s.eq,times.get(s.n));
    assert.deepEqual(s.parciais,s.eq?[2,0,25]:[10,0,5]);
  }
  assert.deepEqual(Copa.classificacao(r).map(q=>[q.n,q.pt]),[['Turquesa',27],['Coral',15]]);
  h.msg('a',{t:'next'});
  assert.equal(r.st,'lobby');
  assert.equal(r.cup,null);
});

test('Configuração de campeonato valida limites e valores antes de substituir a sala',()=>{
  const h=sala(), original=h.R.g;
  for (const msg of [{l:['constructor']},{l:['inexistente']},{l:Array(9).fill('briga')},
    {nt:1},{nt:8},{v:[0]},{v:[-15]},{v:[1.5]},{v:[100]},{v:[10,20]},{l:['reinos','cartas'],v:[10,20]}]) {
    h.msg('a',{...copa,l:['neon'],v:[5],...msg});
    assert.equal(h.R.cup,null);
    assert.equal(h.R.g,original);
  }
  h.msg('outro',copa);
  assert.equal(h.R.cup,null);
  h.msg('a',{...copa,nome:'<Copa>',nt:4});
  assert.equal(h.R.cup.nome,'Copa');
  h.msg('a',{t:'start'});
  assert.equal(h.R.st,'lobby');
  h.msg('a',{t:'bot'}); h.msg('a',{t:'bot'});
  assert.ok(Copa.pendencia(h.R)); // duas pessoas escolheram o mesmo grupo
  h.msg('a',{...copa,nt:4,teams:[0,1,2,3]});
  assert.equal(Copa.pendencia(h.R),'');
  h.msg('a',{t:'start'});
  assert.equal(h.R.st,'game');
  assert.deepEqual(h.S.ph.m.tm,h.R.seats.map(s=>s.eq));
});

test('Etapa individual respeita a premiação escolhida e soma somente uma vez',()=>{
  const h=sala(6);
  h.msg('a',{...copa,nt:0,l:['neon'],v:[35]});
  h.msg('a',{t:'start'});
  resultado(h,[12,10,9,5,4,2]);
  h.after();
  assert.deepEqual(Copa.classificacao(h.R).map(q=>q.pt),[35,21,14,7,7,0]);
});

test('Em um time maior o placar usa a média e a vitória cooperativa vale para todos',()=>{
  const h=sala(3);
  h.msg('a',{...copa,l:['horta'],v:[20]});
  h.msg('a',{t:'start'});
  for (const p of h.E.actors(h.S)) h.msg('a',{t:'act',p,a:{t:'pronto'}});
  h.E.step(h.S,h.S.c.end,()=>3);
  h.after();
  assert.deepEqual(Copa.classificacao(h.R).map(q=>q.pt),[20,20]);
});

test('Jogos de equipes recebem os times escolhidos mesmo depois do sorteio e da troca de modo',()=>{
  for (const g of ['magnata','party','ludo','cobaia','quatro','sobe','conquista','truco','boca','domino','festa','roleta']) {
    const h=sala(4);
    h.msg('a',{...copa,l:[g],v:[10]});
    h.msg('a',{t:'start'});
    assert.deepEqual(h.S.tm,h.R.seats.map(s=>s.eq),REG[g].n);
  }
});

test('Vila dos Blocos tem rotas até as estrelas, torres opcionais e blocos limitados por turno',()=>{
  const e=REG.party, s=e.create({pm:'blocos',turno:'fila'},[{},{}],71);
  assert.equal(s.cfg.pm,'blocos');
  assert.equal(e.MP(s).X.length,46);
  assert.equal(e.create({pm:'serra'},[{},{}],71).torres,undefined);
  const p=e.actors(s)[0];
  assert.equal(s.pl[p].bl,2);
  const op=e.blocos(s,p).find(o=>o.k==='erguer');
  assert.ok(op);
  assert.equal(e.act(s,p,{t:'go',b:'fantasma'}),false);
  assert.ok(e.act(s,p,{t:'go',b:op.k}));
  assert.equal(s.pl[p].bl,1);
  assert.equal(e.tarifa(s,p),2);
});

test('O cliente online preserva os times e todas as parciais que chegam da sala', () => {
  const { readFileSync } = require('node:fs');
  const { runInNewContext } = require('node:vm');
  const self = {RMHost:require('../js/host.js'),RMCopa:Copa};
  runInNewContext(readFileSync(require.resolve('../js/net.js'),'utf8'),
    {self,navigator:{},crypto:require('node:crypto').webcrypto});
  const h=sala(4);
  h.msg('a',copa);
  h.msg('a',{t:'start'});
  resultado(h,h.S.tm.map(t=>t===0?9100:100));
  const sessao = Object.create(self.RMNet.LocalSession.prototype);
  const online = sessao.clean(JSON.parse(JSON.stringify(h.R)));
  assert.equal(Copa.pendencia(online),'');
  assert.deepEqual(online.cup,h.R.cup);
  for (const [i,s] of online.seats.entries()) {
    assert.equal(s.eq,h.R.seats[i].eq);
    assert.deepEqual(s.parciais,h.R.seats[i].parciais);
  }
});

test('Sobrevivência premia o time do último jogador em pé, incluindo quem caiu primeiro',()=>{
  const h=sala(4);
  h.msg('a',{...copa,l:['briga'],v:[10]});
  h.msg('a',{t:'start'});
  const ultimo=h.S.tm.indexOf(0);
  resultado(h,h.S.tm.map((t,p)=>t ? 300 : p===ultimo ? 9100 : 1));
  assert.equal(h.S.win.t,0);
  for (const s of h.R.seats) assert.deepEqual(s.parciais,[s.eq ? 2 : 10]);
});

test('Reconexão entre etapas preserva lugar, time e pontuação sem incluir a plateia na disputa',()=>{
  const h=new RoomHost({g:'briga'});
  const entrar=(id,n)=>h.msg(id,{t:'hello',p:{n}});
  entrar('a','Ana');
  entrar('b','Bia');
  h.msg('a',{...copa,l:['neon','briga'],teams:[0,1],v:[25,10]});
  h.msg('a',{t:'start'});
  const sd=h.S.ph.m.sd;
  for (const id of ['a','b']) h.msg(id,{t:'act',a:{t:'ok',sd}});
  h.msg('a',{t:'act',sd,a:{t:'mg',s:h.S.tm.map(t=>t?12:6)}});
  assert.equal(h.R.st,'over');
  h.msg('b',{t:'bye'});
  entrar('c','Cris');
  h.msg('a',{t:'next'});
  assert.equal(h.R.st,'game');
  assert.equal(h.R.g,'briga');
  entrar('b','Bia');
  assert.deepEqual(h.R.aud.map(s=>s.n),['Cris']);
  assert.equal(h.R.seats.length,2);
  const bia=h.R.seats.find(s=>s.n==='Bia');
  assert.equal(bia.on,1);
  assert.equal(bia.eq,1);
  assert.deepEqual(bia.parciais,[25]);
});

test('Gincana e Dupla de Ouro preservam equipes compatíveis e atribuem os pontos do campeonato',()=>{
  for(const [g,teams] of [['parceria',[2,1,0,1,2,0]],['torcida',[1,0,1,1,0]]]) {
    const h=sala(teams.length), nt=Math.max(...teams)+1;
    h.msg('a',{...copa,nt,teams,l:[g],v:[20]});
    h.msg('a',{t:'start'});
    const times=h.R.seats.map(q=>q.eq);
    assert.deepEqual(h.S.tm,times);
    for(let i=0;i<3;i++) {
      assert.deepEqual(h.S.ph.m.tm,times);
      const sd=h.S.ph.m.sd;
      for(const p of h.E.actors(h.S)) h.msg('a',{t:'act',p,a:{t:'ok',sd}});
      const s=times.map(t=>t===0?(g==='parceria'?20:1000):0);
      h.msg('a',{t:'act',sd,a:{t:'mg',s}});
    }
    assert.equal(h.R.st,'over');
    for(const q of h.R.seats) assert.deepEqual(q.parciais,[q.eq===0?20:4]);
  }
});

test('Campeonato por duplas pede pares completos antes de iniciar a competição',()=>{
  const h=sala(5);
  h.msg('a',{...copa,nt:0,l:['festival','parceria'],v:[10,20]});
  assert.match(Copa.pendencia(h.R),/número par/);
  h.msg('a',{t:'start'});
  assert.equal(h.R.st,'lobby');
  h.msg('a',{t:'bot'});
  assert.equal(Copa.pendencia(h.R),'');
});
