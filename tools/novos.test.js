/* Regras e integração dos jogos da versão 5.3. Rode com npm test. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { REG, RoomHost } = require('../js/host.js');
const M = require('../js/n-core.js');

function sala(g, cfg) {
  const host = new RoomHost({ g, cfg });
  for (const nome of ['Ana', 'Bia']) host.msg(nome, { t: 'hello', p: { n: nome } });
  host.msg('Ana', { t: 'start' });
  return host;
}

for (const id of ['neon', 'mira', 'pane', 'reinos', 'piratas']) {
  const E = REG[id];
  test(E.n + ' termina em todos os modos com bots e por tempo esgotado', () => {
    for (const { k: mode } of E.modes) for (const n of new Set([E.min, E.max])) for (const auto of [false, true]) {
      const S = E.create({ mode }, Array(n).fill({}), 1234);
      for (let passo = 0; !S.win && passo < 2500; passo++) {
        const p = E.actors(S)[0];
        const acao = auto ? E.auto(S, p) : E.bot(S, p, passo % 3 + 1);
        assert.ok(E.act(S, p, acao), mode);
        const valor = E.pack(S);
        assert.deepEqual(E.pack(E.unpack(valor, S.cfg)), valor);
      }
      assert.equal(S.ph.k, 'over');
      if (S.win.p >= 0) assert.equal(E.ranking(S)[0], S.win.p);
      assert.equal(E.actors(S).length, 0);
    }
  });
}

test('A sala preserva os segredos por jogador e ao restaurar a partida', () => {
  for (const id of ['reinos', 'pane', 'piratas']) {
    const h = sala(id), E = h.E;
    const acao = E.bot(h.S, 0, 2);
    assert.ok(E.act(h.S, 0, acao));
    assert.equal(E.act(h.S, 0, acao), false);
    const outro = h.G([1]);
    assert.deepEqual(Object.keys(outro.y), ['1']);
    assert.deepEqual(h.G([]).y, {});
    for (const k of ['x', 'hands', 'stock', 'H']) assert.ok(!(k in outro));
    const salvo = new RoomHost({ R: h.R, G: h.G() });
    assert.deepEqual(salvo.S.hands, h.S.hands);
    assert.deepEqual(salvo.S.stock, h.S.stock);
    assert.ok(E.act(salvo.S, 1, E.auto(salvo.S, 1)));
    assert.equal(E.act(salvo.S, 0, acao), false);
  }
});

test('Reinos resolve ataques simultâneos e gira os terrenos só depois do combate', () => {
  const E = REG.reinos, S = E.create({ mode: 'giro' }, [{}, {}], 8);
  S.hands[0][0] = S.hands[1][0] = 0;
  const jogada = { t: 'jogar', i: 0, r: 0, rodada: 1 };
  assert.equal(E.act(S, 0, { ...jogada, r: 3 }), false);
  assert.ok(E.act(S, 0, jogada));
  assert.ok(S.pl.every(q => !q.rotas[0]));
  assert.ok(E.act(S, 1, jogada));
  assert.deepEqual(S.terras, [2, 0, 1]);
  assert.deepEqual(S.pl.map(q => q.rotas[0].hp), [2, 2]);
});

test('Mira calcula o acerto, invalida o alvo e respeita a recarga e o limite da série', () => {
  const E = REG.mira, S = E.create({ rod: 1, tempo: 10 }, [{}, {}], 7);
  assert.equal(E.act(S, 1, { t: 'pronto' }), false);
  assert.ok(E.act(S, 0, { t: 'pronto' }));
  const { x, y, ouro } = E.alvos(S, S.mi, 0)[0], a = { t: 'tiro', ms: 0, x, y, pt: 99000 };
  assert.ok(E.act(S, 0, a));
  assert.equal(S.mi.pt, ouro ? 40 : 20);
  assert.equal(E.act(S, 0, a), false);
  for (let i = 1; i < E.PENTE; i++) assert.ok(E.act(S, 0, { ...a, ms: i * 155 }));
  assert.equal(S.mi.ac, 1);
  assert.equal(S.mi.livre, 5 * 155 + E.RECARGA);
  assert.equal(E.act(S, 0, { ...a, ms: 10000 }), false);
});

test('Pane aplica os toques já feitos mesmo se o tempo acabar e sorteia as quatro provas', () => {
  const E = REG.pane, S = E.create({}, [{}, {}], 5), provas = new Set();
  while (!S.win) {
    provas.add(S.prova);
    const a = E.bot(S, 0, 2);
    assert.ok(E.act(S, 0, { ...a, t: 'parcial' }));
    assert.equal(E.act(S, 0, { ...a, a: [] }), false);
    const pt = E.calcula(S.prova, S.hands[0].d, a.a).pt * E.dobro(S);
    const antes = S.pl[0].pt;
    for (const p of [0, 1]) assert.ok(E.act(S, p, E.auto(S, p)));
    assert.equal(S.pl[0].pt, antes + pt);
  }
  assert.deepEqual([...provas].sort(), Object.keys(E.PROVAS).sort());
});

test('Arena aceita só o resultado do líder na rodada correta', () => {
  const h = sala('neon', { rod: 1 }), sd = h.S.ph.m.sd;
  for (const id of ['Ana', 'Bia']) h.msg(id, { t: 'act', a: { t: 'ok', sd } });
  const m = { t: 'act', sd, a: { t: 'mg', s: [2, 1] } };
  h.msg('Bia', m);
  h.msg('Ana', { ...m, sd: 0 });
  h.msg('Ana', { ...m, a: { t: 'mg', s: [1, -5] } });
  assert.equal(h.S.ph.k, 'mg');
  h.msg('Ana', m);
  assert.equal(h.S.win.p, 0);
});

test('As três arenas funcionam em tempo real e no sorteio do Rolê Party', () => {
  for (const id of ['rebote', 'orbita', 'borda']) {
    assert.ok(REG.party.DEF.mgs.includes(id));
    const w = M.world(id, 11, 4, { rr: M.rng(99) });
    for (let i = 0; !w.end && i < 2200; i++) {
      M.tick(w, 1 / 60);
      w.fx.length = 0;
      if (i % 5 === 0) assert.ok(JSON.stringify(M.pack(w)).length < 2900);
    }
    assert.ok(w.end);
    assert.ok(w.K.placar.some(x => x > 0));
    assert.ok(w.P.every(p => Number.isFinite(M.score(w, p.i))));
  }
});

test('A Órbita conserva o vencedor mesmo junto ao limite de arredondamento e com pacotes fora de ordem', () => {
  const a = M.world('orbita', 7, 2), b = M.world('orbita', 7, 2, { lead: false });
  const antes = M.pack(a);
  a.K.placar = [4.499999, 4.51];
  a.end = a.t = a.dur;
  for (const pacote of [M.pack(a), antes]) M.unpack(b, pacote, 'lider', () => true);
  assert.deepEqual(b.P.map(p => M.score(b, p.i)), [4, 5]);
});
