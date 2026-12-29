'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/d-core.js');
const jogos = ['lume', 'remo', 'eclusa'];
const mundo = (id, lead=true) => M.world(id, 508, 4, {tm:[0,1,0,1], lead, rr:M.rng(455)});

test('Laço de Luz exige os dois lados do alvo e respeita o tempo de reaparição', () => {
  const w = mundo('lume');
  w.t = 4;
  // Deixe só o vaga-lume dourado da primeira posição.
  w.K.volta.fill(9000,1);
  const f = w.def.vaga(w,0,w.t);
  assert.equal(f.ouro,true);
  Object.assign(w.P[0],{x:f.x, z:f.z});
  Object.assign(w.P[2],{x:f.x+2, z:f.z});
  w.P[1].z = w.P[3].z = f.z-4;
  w.def.tick(w);
  assert.equal(M.score(w,0),0);
  w.P[0].x -= 2;
  w.def.tick(w);
  w.def.tick(w);
  assert.deepEqual(w.P.map(p => M.score(w,p.i)),[3,0,3,0]);
  assert.equal(w.K.indice[0],1);
});

test('Regata a Dois paga o bônus uma única vez e mede o toque no aparelho de origem', () => {
  const w = mundo('remo');
  const [a,b] = w.D.ondas;
  const ms = Math.round((a+.59*(b-a))*1000);
  w.t = ms/1000+.22;
  const enviar = (p, instante) => w.def.on(w, ['remar',p,instante]);
  enviar(0,ms);
  enviar(0,ms);
  assert.equal(M.score(w,0),2);
  enviar(2,ms);
  enviar(2,ms);
  assert.equal(M.score(w,0),6);
  assert.equal(M.score(w,2),6);
  enviar(1,ms+880);
  enviar(1,'falso');
  assert.equal(M.score(w,1),0);
  // Perde a remada quem toca antes do verde, mesmo tentando de novo.
  w.t = a+.07;
  enviar(1,Math.round(w.t*1000));
  w.t = ms/1000;
  enviar(1,ms);
  assert.equal(M.score(w,1),0);
});

test('Cofre Duplo aguarda as duas chaves, bloqueia erros e rejeita senhas vencidas', () => {
  const w = mundo('eclusa');
  const chave = (i,c,erro=0) => w.def.on(w,['chave',i,c,(w.def.seta(w,i)+erro)%4]);
  w.t = 1;
  chave(0,0); chave(0,0); chave(2,0,1); chave(2,0);
  assert.deepEqual(w.K.pts,[0,0]);
  w.t += .56;
  chave(2,0);
  assert.deepEqual(w.K.pts,[1,0]);
  w.t++;
  chave(2,0);
  assert.equal(w.K.ok[2],0);
  for (let c=1; c<=3; c++) { chave(0,c); chave(2,c); w.t++; }
  assert.deepEqual(w.K.pts,[6,0]);
});

test('As duplas jogam com 4 a 8 ativos inclusive após eliminações, com placar único por par', () => {
  for (const id of jogos) for (const n of [4,6,8]) {
    const ativos = [7,2,1,4,5,0,6,3].slice(0,n), tm = Array(8).fill(-1);
    ativos.forEach((i,k) => { tm[i] = k%(n/2); });
    const w = M.world(id,173,8,{in:ativos,tm,rr:M.rng(49)});
    const cliente = M.world(id,173,8,{in:ativos,tm,lead:false,rr:M.rng(555)});
    const antigo = M.pack(w);
    let k = 0;
    while (!w.end && k++<2000) M.tick(w,1/60);
    assert.ok(w.end);
    const fim = JSON.stringify(M.pack(w));
    assert.ok(fim.length < 2000);
    M.unpack(cliente,JSON.parse(fim),'lider',()=>false);
    M.unpack(cliente,antigo,'lider',()=>false);
    for (const {i} of w.P) {
      const pontos = M.score(w,i);
      assert.equal(M.score(cliente,i),pontos);
      if (!ativos.includes(i)) { assert.equal(pontos,-1); continue; }
      assert.ok(Number.isInteger(pontos) && pontos >= 0);
      assert.equal(M.score(w,tm.indexOf(tm[i])),pontos);
    }
    assert.ok(w.K.pts.some(x => x>0));
  }
});

test('A remada online só conta após aceite do líder e não duplica com reenvio', () => {
  const lider = mundo('remo'), cliente = mundo('remo',false);
  const [a,b] = cliente.D.ondas;
  cliente.t = a+.59*(b-a);
  cliente.def.move(cliente,cliente.P[0],1/60,{j:1});
  const pacote = M.pack(cliente);
  assert.equal(M.score(cliente,0),0);
  assert.ok(lider.def.filtra(pacote.e[0],i=>i===0));
  assert.ok(!lider.def.filtra(pacote.e[0],i=>i===2));
  lider.t = cliente.t+.14;
  M.unpack(lider,pacote,'remador',i=>i===0);
  M.unpack(lider,pacote,'remador',i=>i===0);
  assert.equal(M.score(lider,0),2);
  M.unpack(cliente,M.pack(lider),'lider',()=>false);
  assert.equal(M.score(cliente,2),2);
});
