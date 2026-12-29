'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const E=require('../js/g-piratas.js');

function jogar(S,cartas) {
  const r=S.round;
  for(const [i,v] of cartas.entries()) assert.ok(E.act(S,i,{t:'lance',r,v}));
}

test('Baú Pirata guarda os lances em segredo e anula números iguais',()=>{
  const S=E.create({},[0,1,2],35), valor=E.valor(S);
  for(const v of [0,7,4.5,'6',null]) assert.equal(E.act(S,0,{t:'lance',r:1,v}),false);
  jogar(S,[6,6]);
  assert.deepEqual(E.actors(S),[2]);
  assert.deepEqual(E.pack(S).l,[]);
  assert.deepEqual(S.pl.map(q=>q.pt),[0,0,0]);
  assert.ok(E.act(S,2,{t:'lance',r:1,v:1}));
  assert.equal(S.pl[2].pt,valor);
  assert.equal(S.pl[2].baus,1);
  assert.equal(E.act(S,0,{t:'lance',r:2,v:6}),false);
  assert.equal(E.act(S,0,{t:'lance',r:1,v:5}),false);
  assert.equal(E.ranking(S)[0],2);
});

test('Maré virada transfere o baú empatado e premia o menor lance na rodada par',()=>{
  const S=E.create({mode:'mare'},[0,1,2,3],34);
  const valor=E.valor(S);
  jogar(S,[5,5,6,6]);
  assert.equal(S.acumulado,valor);
  assert.ok(E.inversa(S));
  const novo=E.valor(S);
  assert.equal(novo,S.joia+3+valor);
  jogar(S,[4,1,1,2]);
  assert.equal(S.pl[3].pt,novo);
  assert.equal(S.acumulado,0);
  assert.equal(E.inversa(S),false);
  E.lastRound(S);
  jogar(S,[1,6,2,3]);
  assert.equal(S.win.p,3);
});

test('A viagem repõe as cartas a cada cinco leilões, inclusive se todos empatarem',()=>{
  const S=E.create({rod:10},Array(8).fill(0),13);
  for (let i=0;i<10;i++) {
    assert.equal(S.hands[0].length,6-i%5);
    jogar(S,Array(8).fill(1+i%5));
  }
  assert.equal(S.acumulado,0);
  assert.deepEqual(S.win,{p:-1,how:'igual'});
});

test('Mais baús desempatam o leilão com o mesmo valor total',()=>{
  const S=E.create({rod:3},[0,1],5);
  S.joia=4;
  S.stock.monte=[1,0];
  jogar(S,[6,1]);
  jogar(S,[3,5]);
  jogar(S,[2,4]);
  assert.deepEqual(S.pl.map(q=>q.pt),[7,7]);
  assert.deepEqual(S.win,{p:1,how:'baus'});
});
