'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/u-core.js');
const ids = ['holofote','muralha','cofres'];
const placar = w => w.P.map((_,i) => M.score(w,i));
const mundo = id => M.world(id, 123, 3, { one:1, rr:M.rng(39) });

test('Holofote só acumula tempo dos alvos iluminados, inclusive durante o pulso', () => {
  const w=mundo('holofote'), d=w.def;
  w.t=1;
  Object.assign(w.P[0], { x:1.9, z:0 });
  Object.assign(w.P[2], { x:0, z:1 });
  d.tick(w,.5);
  assert.deepEqual(w.K.luz,[0,0,.5]);
  w.t=2.95;
  d.tick(w,.5);
  assert.deepEqual(w.K.luz,[.5,0,1]);
  assert.equal(d.over(w),false);
  assert.deepEqual(placar(w),[1000,0,1000]);
  w.K.luz[0]=w.D.meta-1;
  assert.equal(d.over(w),true);
  assert.deepEqual(placar(w),[0,1000,0]);
});

test('Muralha lança automaticamente e testa a posição do escudo no impacto', () => {
  const w=mundo('muralha'), d=w.def, p=w.P[w.D.turno[0]], guia=w.P[w.one];
  w.t=1;
  d.move(w,p,2,{x:1});
  assert.equal(p.sc,4.6);
  w.t=d.hora(w,0);
  d.tick(w);
  assert.equal(w.K.tiros.length,1);
  d.move(w,p,2,{x:-1});
  d.move(w,guia,2,{x:1});
  w.t+=w.D.voo+.01;
  d.tick(w);
  assert.deepEqual([w.K.salvo,w.K.dano],[1,0]);
  w.K.dano=w.D.meta-1;
  w.K.tiros.push([p.i,-4,w.t-w.D.voo-.02]);
  d.tick(w);
  assert.equal(d.over(w),true);
  assert.deepEqual(placar(w),[1000,0,1000]);
});

test('Cofres respeita o mágico, o tempo de cada troca e o último voto válido', () => {
  const w=mundo('cofres'), d=w.def;
  w.D.alvo[0]=0;
  w.t=1.62;
  d.on(w,['troca',0,0,0]);
  assert.equal(d.chave(w),0);
  d.move(w,w.P[1],1/60,{j:1});
  assert.equal(d.chave(w),1);
  d.on(w,['troca',1,0,1]);
  assert.equal(d.chave(w),1);
  w.t=5;
  const votar=i=>d.move(w,w.P[i],1/60,{j:1});
  votar(1);
  assert.equal(d.chave(w),1);
  votar(0); votar(0); votar(2);
  w.t=7.6;
  votar(2); d.tick(w); d.tick(w);
  assert.deepEqual(w.K.placar,[1]);
  w.t=9.1;
  assert.equal(d.palpite(w,0),-1);
  w.K.placar.push(2,0);
  assert.deepEqual(placar(w),[500,500,500]);
});

test('As três provas terminam com 3 a 8 ativos e preservam o resultado após pacotes atrasados', () => {
  for (const id of ids) for(let n=3;n<=8;n++){
    const ativos=[6,1,7,4,2,5,0,3].slice(0,n);
    const cfg={ one:ativos[n-1], in:ativos, rr:M.rng(975*n), hard:n%2 ? .85 : 1.25 };
    const w=M.world(id,424,8,cfg), outro=M.world(id,424,8,{...cfg,lead:false});
    const antigo=JSON.parse(JSON.stringify(M.pack(w)));
    for(let i=0;i<2000 && !w.end;i++) M.tick(w,1/60);
    assert.ok(w.end,id);
    const v=placar(w);
    for (const i of ativos) if (i!==w.one) assert.equal(v[i],1000-v[w.one]);
    assert.ok([0,500,1000].includes(v[w.one]));
    const pacote=JSON.stringify(M.pack(w));
    assert.ok(pacote.length<1500);
    M.unpack(outro,JSON.parse(pacote),'lider',()=>true);
    M.unpack(outro,antigo,'lider',()=>true);
    assert.deepEqual(placar(outro),v);
    for(const p of w.P) {
      assert.ok(Number.isFinite(p.x+p.y+p.z));
      if(!ativos.includes(p.i)) assert.equal(v[p.i],-1);
    }
  }
});
