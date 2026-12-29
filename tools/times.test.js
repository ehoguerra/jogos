/* Provas em equipe da Gincana e do Rolê Party. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/t-core.js');
const jogos = ['constela', 'cordao', 'bastioes'];
const mundo = (id, n = 4, extra = {}) => M.world(id, 172, n, { rr: M.rng(98), ...extra });
const passar = (w, frames, inp = () => ({ x: 0, z: 0 })) => {
  for (let k = 0; k < frames; k++) M.tick(w, 1 / 60, inp);
};
const placar = w => w.P.map(p => M.score(w, p.i));

test('Estrelas exigem presença e rendem bônus com toda a equipe nas bases', () => {
  const w = mundo('constela');
  w.t = 0;
  const alvo = t => w.def.astros[t].filter((_, j) => w.def.alvos(w, t) & (1 << j));
  const ir = (i, [x, z]) => Object.assign(w.P[i], { x, z });
  const antes = w.def.alvos(w, 0);
  ir(0, alvo(0)[0]); ir(2, alvo(0)[0]);
  ir(1, alvo(1)[0]);
  passar(w, 30);
  assert.deepEqual(w.K.pontos, [0, 0], 'dois no mesmo ponto contam só uma vez');
  ir(2, alvo(0)[1]); ir(1, alvo(1)[1]);
  passar(w, 12);
  assert.deepEqual(w.K.pontos, [0, 0]);
  passar(w, 15);
  assert.deepEqual(w.K.pontos, [2, 1]);
  assert.deepEqual(placar(w), [1000, 0, 1000, 0]);
  assert.equal(antes & w.def.alvos(w, 0), 0);
});

test('Pula Corda conta um salto por volta e mantém o máximo em times desiguais', () => {
  const w = mundo('cordao', 5), [a, b] = w.D.passagens;
  w.t = a - .4;
  passar(w, 52, () => ({ j: 1 }));
  assert.deepEqual(w.K.pontos, [6, 6]);
  assert.deepEqual(placar(w), [500, 500, 500, 500, 500]);
  while (w.t < b - .4) passar(w, 1);
  passar(w, 1, i => ({ j: i === 3 ? 1 : 0 }));
  passar(w, 50);
  assert.deepEqual(w.K.pontos, [6, 8]);
  assert.deepEqual(placar(w), [0, 1000, 0, 1000, 0]);
  assert.equal(w.def.filtra([2, 'pulo', 3, 800], i => i === 1), false);
  assert.equal(w.def.filtra([2, 'h', 3], () => true), false);
  const salto = w.K.salto.slice();
  w.def.on(w, ['pulo', 1, 1]);
  w.def.on(w, ['pulo', 1, 99999]);
  w.def.on(w, ['pulo', 5, w.t * 1000]);
  assert.deepEqual(w.K.salto, salto);
});

test('Três Fronteiras equilibra forças iguais e muda a bola de ouro após o gol', () => {
  const w = mundo('bastioes', 5);
  w.t = 0;
  const dourada = w.K.ouro;
  for (const p of w.P) p.z = (dourada - 1) * 3;
  passar(w, 120);
  assert.ok(w.K.bola.every(v => Math.abs(v) < 1e-5));
  for (const i of w.D.grupo[1]) w.P[i].z = ((dourada + 1) % 3 - 1) * 3;
  passar(w, 72);
  assert.deepEqual(w.K.pontos, [2, 1]);
  assert.notEqual(w.K.ouro, dourada);
  assert.equal(w.K.bola[dourada], 0);
  passar(w, 18);
  assert.deepEqual(w.K.pontos, [2, 1]);
});

test('O líder sincroniza inclusive com assentos inativos e pacotes fora de ordem', () => {
  const cfg = { in: [1, 2, 4, 5, 7], tm: [-1, 0, 1, -1, 0, 1, -1, 0] };
  for (const id of jogos) {
    const w = mundo(id, 8, cfg), outro = mundo(id, 8, { ...cfg, lead: false });
    outro.P.forEach(p => { p.own = 0; });
    const receber = m => M.unpack(outro, JSON.parse(JSON.stringify(m)), 'lider', () => true);
    passar(w, 400, null);
    const antigo = M.pack(w);
    passar(w, 730, null);
    receber(M.pack(w));
    receber(antigo);
    assert.deepEqual(placar(outro), placar(w));
    assert.deepEqual(outro.K.pontos, w.K.pontos);
    assert.equal(M.score(w, 6), -1);
    assert.deepEqual(w.def.dados(outro), w.def.dados(w));
    outro.def.ks(outro, [90000, [100, 10], null]);
    assert.deepEqual(outro.K.pontos, w.K.pontos);
  }
});

test('Bots das três arenas chegam ao fim com 4 a 8 participantes', () => {
  for (const id of jogos) for (const n of [4, 5, 6, 7, 8]) {
    const w = mundo(id, n);
    for (let k = 0; k < 2400 && !w.end; k++) M.tick(w, 1 / 60);
    assert.ok(w.end && w.end <= w.dur + .02);
    for (const g of w.D.grupo) {
      const pt = M.score(w, g[0]);
      assert.ok([0, 500, 1000].includes(pt));
      assert.ok(g.every(i => M.score(w, i) === pt));
    }
    assert.equal(M.score(w, 0) + M.score(w, 1), 1000);
  }
});
