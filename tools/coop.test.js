/* Invariantes das partidas em tempo real, inclusive as salas restauradas. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { REG, RoomHost } = require('../js/host.js');

function partida(id, n = 2, cfg = {}, seed = 17) {
  const E = REG[id], S = E.create(cfg, Array(n).fill({}), seed);
  assert.equal(E.act(S,0,{t:'ir',i:0}), false);
  for (let p = 0; p < n; p++) assert.ok(E.act(S,p,{t:'pronto'}));
  assert.equal(S.ph.k,'servico');
  const espera = ticks => E.step(S,ticks,()=>0);
  function vai(p,i) {
    assert.ok(E.act(S,p,{t:'ir',i}));
    for (let j=0; j<30 && S.c.dest[p]!==-1; j++) espera(1);
    assert.equal(S.c.dest[p],-1);
  }
  return {E,S,c:S.c,vai,espera};
}

for (const id of ['chapa','docas','pocao','horta']) {
  const E = REG[id];
  test(E.n+' termina com bots e mantém o estado ao restaurar no meio da partida', () => {
    for (const {k:mode} of E.modes) for (const n of [2,3,4]) for (const tempo of [45,75,120]) {
      const {S,c} = partida(id,n,{mode,tempo});
      const bot = () => 2;
      E.step(S,123,bot);
      const packed = JSON.parse(JSON.stringify(E.pack(S)));
      assert.ok(JSON.stringify(packed).length < 3000);
      const restaurado = E.revive(packed,S.cfg,1);
      E.step(S,c.end,bot);
      while (!restaurado.win && restaurado.c.t < c.end) E.step(restaurado,7,bot);
      assert.deepEqual(E.pack(restaurado),E.pack(S));
      assert.equal(S.ph.k,'over');
      if (S.win.p>=0) {
        assert.ok(c.score>=c.goal);
        assert.equal(S.win.t,0);
        assert.deepEqual(S.tm,Array(n).fill(0));
      } else assert.equal(c.t,tempo*10);
      if (mode==='normal' && n===2 && tempo===75) assert.equal(S.win.how,'equipe');
    }
  });
  test(E.n+' não aceita placar, relógio ou bancada inválida e termina por tempo', () => {
    const {S,c,espera} = partida(id);
    const antes = E.pack(S);
    for (const a of [{t:'pronto'}, {t:'soltar'}, {t:'ir',i:-1}, {t:'ir',i:0.5}, {t:'ir',i:'1'},
      {t:'ir',i:E.coop.stations.length}, {t:'mg',s:[99,99]}, {t:'step',ticks:300}]) {
      assert.equal(E.act(S,0,a),false);
    }
    assert.deepEqual(E.pack(S),antes);
    espera(c.end+500);
    assert.equal(c.t,c.end);
    assert.equal(c.score,0);
    assert.deepEqual(S.win,{p:-1,how:'tempoCoop'});
    assert.equal(E.act(S,1,{t:'ir',i:0}),false);
  });
}

test('Chapa Quente permite revezar, buscar um prato descartado e limpar a chapa', () => {
  const {E,S,c,vai,espera} = partida('chapa');
  vai(0,0); vai(0,1);
  vai(1,2); vai(1,5);
  espera(28); vai(0,1);
  assert.equal(c.hand[0],'bife');
  vai(0,5); vai(1,5);
  assert.equal(c.hand[1],'pratoA');
  assert.ok(E.act(S,1,{t:'soltar'}));
  vai(0,5); vai(0,6);
  assert.equal(c.score,1);
  vai(1,0); vai(1,1); espera(111); vai(1,1);
  assert.equal(c.x.chapa,-1);
  assert.equal(c.hand[1],'');
});

test('Docas a Mil paga o bônus apenas uma vez por comboio', () => {
  const {c,vai} = partida('docas');
  for (const [p,carga,cais] of [[0,0,3],[1,1,3],[0,2,4],[1,0,4]]) {
    vai(p,carga); vai(p,cais);
  }
  vai(1,5); vai(0,5);
  assert.equal(c.score,3);
});

test('Poção em Dobro exige dois colegas e deixa reacender um caldeirão sem perder a mistura', () => {
  const {c,vai,espera} = partida('pocao');
  const ing = c.x.pedidos.map(([id])=>['flor','gema','folha'].indexOf(id));
  vai(0,ing[0]); vai(0,3);
  vai(0,ing[1]); vai(0,4);
  assert.equal(c.x.aceso[1],0);
  espera(60);
  assert.equal(c.x.aceso[0],0);
  vai(0,3); vai(1,4); vai(1,5);
  assert.equal(c.score,1);
});

test('Plantão Verde exige cuidado com pulgões e permite replantar após murchar', () => {
  const {c,vai,espera} = partida('horta');
  c.x[0].praga = true;
  vai(0,0); vai(0,3);
  assert.equal(c.x[0].fase,'joana');
  vai(1,2); vai(1,3); vai(0,1); vai(0,3);
  espera(28);
  assert.equal(c.x[0].fase,'cenoura');
  vai(1,3); vai(1,6);
  assert.equal(c.score,1);
  vai(0,1); vai(0,4); espera(160);
  assert.equal(c.x[1].fase,'agua');
});

test('A sala arbitra os comandos simultâneos, substitui ausentes e premia a equipe inteira', () => {
  let now = 1000;
  const h = new RoomHost({g:'docas',now:()=>now});
  const ids = ['Ana','Bia'];
  for (const id of ids) h.msg(id,{t:'hello',p:{n:id}});
  h.msg('Ana',{t:'start'});
  const p = h.R.seats.findIndex(s=>s.n==='Ana'), outro = 1-p;
  for (const id of ids) h.msg(id,{t:'act',a:{t:'pronto'}});
  const c = h.S.c;
  h.msg('Ana',{t:'act',p:outro,a:{t:'ir',i:1}});
  assert.equal(c.dest[outro],-1);
  ids.forEach((id,i)=>h.msg(id,{t:'act',a:{t:'ir',i}}));
  assert.deepEqual(c.hand,['','']);
  h.msg('Ana',{t:'act',a:{t:'ir',i:2}});
  now += 1500; h.tick();
  assert.equal(c.t,15);
  assert.equal(c.hand[p],'flor');
  assert.equal(c.hand[outro],'peixe');
  h.tick();
  assert.equal(c.t,15);
  for (const id of ids) h.msg(id,{t:'bye'});
  now += 75000; h.tick();
  assert.equal(h.R.st,'over');
  assert.ok(h.R.seats.every(s=>s.w===1));
  h.tick();
  assert.ok(h.R.seats.every(s=>s.w===1));
});
