'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const PM = require('../js/p-maps.js');
const E = require('../js/host.js').REG.party;
const tamanhos = { farol: 20, cacto: 26, gelo: 36, metro: 60, selva: 76 };
const criar = (pm, cfg = {}, n = 2) => E.create({ pm, ...cfg }, Array(n).fill({}), 273);

test('Os cinco mapas têm casas separadas, ligações de ida e volta e caminhos até todas as estrelas', () => {
  for (const [pm, n] of Object.entries(tamanhos)) {
    const M = PM.MAPS[pm];
    assert.equal(M.X.length, n);
    assert.equal(M.T.length, n);
    assert.equal(M.T[0], 'g');
    assert.equal(M.T.filter(t => t === 'e').length, 2);
    for (const i of M.T.keys()) {
      const [x, z, y] = M.X[i];
      assert.ok(Math.abs(x) + 1 <= M.area[0] / 2 && Math.abs(z) + 1 <= M.area[1] / 2 && Number.isFinite(y));
      for (const [a, b] of M.X.slice(0, i)) assert.ok(Math.hypot(x - a, z - b) >= 2, pm);
      if (M.T[i] === 'e') {
        assert.notEqual(M.lk[i], i);
        assert.equal(M.T[M.lk[i]], 'e');
        assert.equal(M.lk[M.lk[i]], i);
      }
    }
    for (const z of M.hz.z || []) assert.ok(z.every(i => M.X[i]));
    for (const [j, [a, b]] of M.sl.entries()) {
      assert.ok(!PM.next(M, a).includes(b));
      assert.ok(PM.next(M, a, [['ponte', j]]).includes(b));
    }
    for (const obras of [[], M.sl.map((_, j) => ['ponte', j])]) {
      for (const i of M.T.keys()) {
        const d = PM.dist(M, i, obras);
        assert.ok(d.every(a => a >= 0 && a < n), pm);
        assert.equal(d[i], 0);
      }
    }
  }
});

test('Os perigos anunciados têm efeitos distintos e só atingem a área marcada', () => {
  // A pessoa que joga por último dá um passo e fecha a rodada com a outra
  // na área marcada. O perigo acontece antes do primeiro dado da nova rodada.
  function perigo(pm, pos, mudancas) {
    const S = criar(pm, { rod: 5, turno: 'fila', fq: 0, hz: 0, iti: 0 });
    const [alvo, outro] = S.od;
    Object.assign(S.pl[alvo], { pos, hp: 7 }, mudancas);
    S.hz = { z: [pos], t: 2 };
    S.oi = 1;
    S.turn = outro;
    S.pl[outro].fx = 1;
    assert.ok(E.act(S, outro, { t: 'go' }));
    assert.equal(S.round, 2);
    assert.deepEqual(S.log.find(e => e[1] === 'perigo')[3], [alvo]);
    assert.equal(S.pl[outro].pos, 1);
    return S.pl[alvo];
  }
  const farol = perigo('farol', 5, { co: 1 });
  assert.deepEqual([farol.pos, farol.co], [3, 0]);
  assert.equal(perigo('cacto', 8, { it: ['mina', 'escudo'] }).hp, 4);
  assert.equal(perigo('cacto', 8, { sh: 1 }).hp, 7);
  assert.equal(perigo('gelo', 26).pos, 29);
  const metro = perigo('metro', 29, { co: 10 });
  assert.deepEqual([metro.pos, metro.co], [34, 7]);
  const selva = perigo('selva', 50);
  assert.deepEqual([selva.pos, selva.hp], [PM.MAPS.selva.br[0][0], 9]);
  assert.equal(perigo('selva', 69, { hp: 9 }).hp, 10);
});

test('Presets e rodadas longas sobrevivem à validação das regras', () => {
  const rapida = E.sanitize(E.PRESETS.farolRapido.c);
  const longa = E.sanitize(E.PRESETS.expedicao.c);
  assert.deepEqual([rapida.pm, rapida.rod, rapida.cost], ['farol', 5, 10]);
  assert.deepEqual([longa.pm, longa.rod, longa.ns], ['selva', 30, 2]);
  for (const rod of [30, 40, 50]) assert.equal(criar('metro', { rod }).R, rod);
  assert.equal(criar('metro', { rod: 500 }).R, E.DEF.rod);
});

test('Bots completam partidas nos cinco mapas, em fila e simultâneas, inclusive em equipes', () => {
  for (const pm of Object.keys(tamanhos)) {
    for (const turno of ['fila', 'junto']) {
      for (const mode of ['festa', 'equipes', 'corrida', 'pancada']) {
        const S = criar(pm, { mode, turno, rod: mode === 'festa' ? 50 : 8, dado: 6, vol: 4,
          hz: 3, torres: 'Sempre', cost: 10, ns: 3, ini: 50, fq: 2 }, 8);
        let n = 0;
        while (!S.win && ++n < 5000) {
          const p = E.actors(S)[0];
          assert.ok(E.act(S, p, E.bot(S, p, 1 + p % 3)), pm);
          assert.equal(new Set(S.star).size, S.star.length);
          assert.ok(S.star.every(i => 'mpis'.includes(E.MP(S).T[i])));
          assert.ok(S.pl.every(q => E.MP(S).X[q.pos] && q.co >= 0 && q.hp > 0 && q.hp <= S.cfg.hp));
        }
        assert.ok(S.win && S.win.p >= 0, pm);
        if (mode === 'corrida') assert.equal(S.pl[S.win.p].lap, 4);
        else assert.equal(S.round, S.cfg.rod);
        if (mode === 'equipes') assert.equal(S.tm[S.win.p], S.win.t);
      }
    }
  }
});
