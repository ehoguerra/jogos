'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const M=require('../js/r-core.js');
const mundo=g=>M.world(g,17,2,{rr:M.rng(1)});

test('Fatia Perfeita aceita só um toque por volta, com precisão diferente no centro e nas bordas',()=>{
  const w=mundo('fatia'),p=w.P[0];
  for(const [i,desvio] of [0,.8,1.1].entries()) {
    const a=w.D.alvos[i];
    w.t=3*(i+(a.a+a.r*desvio)/(Math.PI*2));
    for(let k=0;k<3;k++) w.def.move(w,p,1/60,{j:true});
    assert.equal(M.score(w,0),[5,7,7][i]);
  }
});

test('Pouso Lunar premia pousos suaves e encerra a tentativa de quem ficar no alto',()=>{
  const w=mundo('pouso'), p=w.P[0];
  for (const [i,vy] of [-1,-2,-4].entries()) {
    w.t=i*5+.5;
    w.def.move(w,p,1/60,{});
    p.y=.001; p.vy=vy;
    w.def.move(w,p,1/60,{});
    assert.equal(p.gr,1);
    assert.equal(p.sc,[5,7,7][i]);
  }
  w.t=19.8;
  w.def.move(w,p,1/60,{h:1});
  assert.equal(p.gr,1);
  assert.equal(p.sc,7);
});

test('Maré de Pérolas premia cada jogador uma vez por pérola e considera a hora de chegada',()=>{
  const w=mundo('perolas');
  for(const p of w.P) {
    [p.x,p.z]=w.D.pontos[0];
    w.t=p.i===0 ? .7 : 2.3;
    w.def.each(w,p); w.def.each(w,p);
  }
  assert.deepEqual(w.P.map(p=>p.sc),[8,1]);
});

test('O motor interpola a posição remota entre os dois últimos pacotes da arena',()=>{
  const a=mundo('perolas'), b=mundo('perolas');
  b.P[0].own=0;
  for(const t of [0,.1]) {
    a.t=b.t=t; a.P[0].x=10*t;
    M.unpack(b,M.pack(a),'origem',i=>i===0);
  }
  assert.equal(b.P[0].x,0);
  M.tick(b,1/60);
  assert.ok(b.P[0].x>0 && b.P[0].x<1);
});
