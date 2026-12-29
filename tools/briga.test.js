/* Briga de Mola. Rode com node --test tools/briga.test.js. */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { REG, RoomHost } = require('../js/host.js');
const M = require('../js/b-core.js');
const arenas = ['boia', 'carga', 'molas'];
const dt = 1 / 60;
const pontos = w => w.P.map(p => M.score(w, p.i));
const pacote = w => JSON.parse(JSON.stringify(M.pack(w)));

// Uma dupla a uma unidade de distância. O comando vazio desliga a IA.
function duelo(id = 'boia', n = 2, opcoes = {}) {
  const w = M.world(id, 17, n, { rr: M.rng(9), ...opcoes });
  w.t = 0;
  Object.assign(w.P[0], { x: 0, z: 0, a: 0 });
  Object.assign(w.P[1], { x: 0, z: 1, a: Math.PI });
  return w;
}
function passo(w, comandos = {}, quadros = 1) {
  for (let i = 0; i < quadros; i++) M.tick(w, dt, p => ({ x: 0, z: 0, ...comandos[p] }));
}

test('Cada queda custa uma vida, com proteção no retorno e eliminação na terceira', () => {
  for (const id of arenas) {
    const w = duelo(id), p = w.P[0];
    assert.equal(M.live(w, 0), '♥♥♥');
    for (let vida = 2; vida >= 0; vida--) {
      Object.assign(p, { x: 6, y: 0, z: 0, vy: 0 });
      passo(w, {}, 24);
      assert.equal(p.hp, vida, id);
      assert.equal(!!w.end, vida === 0);
      if (vida) {
        assert.ok(p.al && p.inv > 0 && Math.hypot(p.x, p.z) < 1.2);
        assert.equal(M.live(w, 0), '♥'.repeat(vida));
      }
    }
    assert.equal(M.live(w, 0), 'fora');
    assert.equal(M.score(w, 0), Math.round(p.out * 100));
    assert.ok(M.score(w, 1) > M.score(w, 0));
  }
});

test('A investida aproxima sem agarrar de longe, e o retorno protegido impede o agarrão', () => {
  const w = duelo(), [p, q] = w.P;
  q.z = 2;
  passo(w, { 0: { a: 1 } });
  assert.ok(p.ds > 0 && p.vz > 0);
  assert.equal(w.K.preso[0], -1);
  q.inv = 1;
  passo(w, {}, 24);
  assert.ok(Math.abs(q.z - p.z) < 1.55);
  passo(w, { 0: { a: 1 } });
  assert.equal(w.K.preso[0], -1);
  passo(w, {}, 40);
  passo(w, { 0: { a: 1 } });
  assert.equal(w.K.preso[0], 1);
});

test('Agarrar, virar e lançar respeita a recarga e aplica o impulso na direção escolhida', () => {
  const w = duelo(), [p, q] = w.P;
  passo(w, { 0: { a: 1 } });
  assert.equal(M.live(w, 0), 'lance!');
  assert.equal(M.live(w, 1), 'pule!');
  passo(w, { 0: { a: 1 }, 1: { a: 1 } });
  assert.deepEqual(w.K.preso, [1, -1]);
  passo(w, { 0: { x: 1 }, 1: { x: -1 } }, 25);
  assert.ok(q.y > p.y && q.x > p.x && q.gr === 0);
  passo(w, { 0: { a: 1 } });
  assert.ok(q.vx > 8 && Math.abs(q.vz) < 1 && q.vy > 0);
  assert.deepEqual(w.K.preso, [-1, -1]);
  assert.deepEqual(w.K.pontos, [1, 0]);
  assert.ok(p.cd > 0 && q.st > 0);
});

test('O lançamento automático acontece uma única vez após o limite do agarrão', () => {
  const w = duelo();
  passo(w, { 0: { a: 1 } });
  passo(w, {}, 92);
  assert.equal(w.K.preso[0], 1);
  passo(w, {}, 4);
  assert.equal(w.K.preso[0], -1);
  assert.ok(w.P[1].vz > 8);
  passo(w, {}, 30);
  assert.deepEqual(w.K.pontos, [1, 0]);
});

test('Dois pulos libertam quem foi agarrado sem premiar o rival', () => {
  const w = duelo();
  passo(w, { 0: { a: 1 } });
  passo(w, { 1: { j: 1 } });
  assert.equal(w.K.fuga[0], 1);
  assert.equal(w.K.preso[0], 1);
  passo(w, { 1: { j: 1 } });
  assert.equal(w.K.preso[0], -1);
  assert.deepEqual(w.K.pontos, [0, 0]);
  assert.ok(w.P[0].vz < 0 && w.P[1].vz > 0);
});

test('Colegas não se agarram, podem se salvar e vencem com uma equipe de pé', () => {
  const w = duelo('boia', 4, { tm: [0, 1, 1, 0] });
  Object.assign(w.P[2], { x: 1.3, z: 0 });
  Object.assign(w.P[3], { x: -.75, z: 0 });
  passo(w, { 0: { a: 1 } });
  assert.equal(w.K.preso[0], 1, 'o colega mais próximo não é alvo');
  passo(w, { 2: { a: 1 } });
  assert.ok(w.K.preso.every(i => i === -1));
  assert.ok(w.P[0].st > 0);
  M.H.die(w, w.P[0]);
  assert.equal(M.over(w), false);
  M.H.die(w, w.P[3]);
  assert.equal(M.over(w), true);
});

test('A boia encolhe, as esteiras invertem e as molas só lançam quem está no chão', () => {
  const b = duelo(), c = duelo('carga'), m = duelo('molas');
  assert.equal(b.def.ground(b, 5, 0), 0);
  b.t = 35;
  assert.equal(b.def.ground(b, 5, 0), null);
  assert.equal(b.def.ground(b, 2.2, 0), 0);
  assert.equal(b.def.ground(b, 2.21, 0), null);
  for (const t of [0, 4]) {
    c.t = t;
    c.P.forEach((p, i) => Object.assign(p, { x: i ? 2 : -2, z: 0 }));
    passo(c);
    assert.equal(Math.sign(c.P[0].z), t ? -1 : 1);
    assert.equal(c.P[0].z, -c.P[1].z);
  }
  const alvos = m.def.molas(dt);
  assert.equal(alvos.length, 3);
  assert.notDeepEqual(alvos, m.def.molas(1));
  m.P.forEach((p, i) => Object.assign(p, { x: alvos[i][0] + .4, z: alvos[i][1] }));
  passo(m, { 1: { j: 1 } });
  assert.ok(m.P[0].st > 0 && m.P[0].vy > 0 && m.P[0].vx > 8);
  assert.ok(m.P[1].vy > 0 && m.P[1].st === 0);
});

test('O placar local congela no apito mesmo que um boneco esteja caindo', () => {
  const w = duelo();
  w.t = w.dur - dt / 2;
  Object.assign(w.P[0], { x: 3, y: -1, gr: 0 });
  passo(w);
  assert.ok(w.end);
  const final = pontos(w);
  assert.deepEqual(final, [9300, 9300]);
  passo(w, {}, 90);
  assert.deepEqual(pontos(w), final);
});

test('Dois aparelhos sincronizam o agarrão e cada pedido de fuga só conta uma vez', () => {
  const a = duelo(), b = duelo('boia', 2, { lead: false });
  a.P[1].own = b.P[0].own = 0;
  const filtra = a.def.filtra;
  assert.equal(filtra([1, 'pega', 0], i => i === 1, false), false);
  assert.equal(filtra([1, 'h', 1], () => true, false), false);
  assert.equal(filtra([1, 'fuga', 1], i => i === 1, false), true);
  passo(a, { 0: { a: 1 } });
  M.unpack(b, pacote(a), 'ana', i => i === 0);
  assert.deepEqual(b.K.preso, [1, -1]);
  for (let n = 1; n <= 2; n++) {
    passo(b, { 1: { j: 1 } });
    const msg = pacote(b);
    assert.ok(!msg.l && !msg.k);
    for (let i = 0; i < 2; i++) M.unpack(a, msg, 'bia', p => p === 1);
    assert.equal(a.K.preso[0], n === 1 ? 1 : -1);
    M.unpack(b, pacote(a), 'ana', i => i === 0);
  }
  assert.deepEqual(a.K.preso, b.K.preso);
  assert.ok(a.P[0].vz < 0 && b.P[1].vz > 0);
});

test('O cliente rejeita vínculos impossíveis, contagens inválidas e placares finais fora do intervalo', () => {
  const w = duelo('boia', 3, { lead: false });
  for (const preso of [[0, -1, -1], [1, 0, -1], [2, 2, -1], [3, -1, -1]]) {
    w.def.ks(w, [preso, [0, 0, 0], [1, 2, 3], [0, 0, 0]]);
    assert.deepEqual(w.K.preso, [-1, -1, -1]);
  }
  for (const valor of [-1, 100, 1.5]) {
    w.def.ks(w, [[-1, -1, -1], [0, 0, 0], [valor, 2, 3], [0, 0, 0]]);
    assert.deepEqual(w.K.pontos, [0, 0, 0]);
  }
  for (const valor of [-1, 9400, 1.5]) {
    w.def.ks(w, [[-1, -1, -1], [0, 0, 0], [0, 0, 0], [0, 0, 0], [valor, 9200, 9300]]);
    assert.equal(w.K.final, undefined);
  }
});

test('Um pacote atrasado não altera o desempate por vidas e arremessos', () => {
  const a = duelo('boia', 4), b = duelo('boia', 4, { lead: false });
  const antigo = pacote(a);
  a.P[0].hp = 2;
  a.K.pontos = [4, 1, 2, 0];
  a.t = a.end = a.dur;
  b.t = a.t;
  for (const msg of [pacote(a), antigo]) M.unpack(b, msg, 'lider', () => true);
  assert.deepEqual(pontos(b), [9204, 9301, 9302, 9300]);
  assert.deepEqual(pontos(b), pontos(a));
});

function iniciar(E, S, id) {
  assert.equal(S.ph.k, 'br');
  assert.equal(S.ph.m.g, id);
  for (const p of E.actors(S)) assert.ok(E.act(S, p, { t: 'ok', sd: S.ph.m.sd }));
  assert.equal(S.ph.k, 'mg');
  return S.ph.m;
}

test('O circuito aceita resultados de partidas completas nas três arenas, com dois e oito bots', () => {
  const E = REG.briga;
  for (const n of [2, 8]) {
    const S = E.create({ rod: 3 }, Array(n).fill({}), 712);
    for (const id of arenas) {
      const m = iniciar(E, S, id);
      const w = M.world(id, m.sd, n, { in: m.in, rr: M.rng(12) });
      for (let f = 0; !w.end && f < 2500; f++) {
        M.tick(w, dt);
        w.fx.length = 0;
        if (f % 5 === 0) {
          const msg = { t: 'rt', p: { n: f, s: m.sd, ...M.pack(w) } };
          assert.ok(Buffer.byteLength(JSON.stringify(msg)) <= 3000);
        }
      }
      assert.ok(w.end);
      assert.ok(w.K.pontos.some(v => v > 0));
      assert.ok(w.P.every(p => [p.x, p.y, p.z, p.vx, p.vy, p.vz].every(Number.isFinite)));
      assert.ok(E.act(S, 0, { t: 'mg', s: pontos(w) }));
      const salvo = E.pack(S);
      assert.deepEqual(E.pack(E.unpack(salvo, S.cfg)), salvo);
    }
    assert.equal(S.ph.k, 'over');
    const maior = Math.max(...S.pl.map(p => p.pt));
    const vencedores = E.ranking(S).filter(i => S.pl[i].pt === maior);
    assert.equal(S.win.p, vencedores.length === 1 ? vencedores[0] : -1);
  }
});

test('Rolê Party sorteia cada arena isoladamente, paga o vencedor e mantém a Esteira da fábrica', () => {
  const E = REG.party;
  assert.ok(E.DEF.mgs.includes('esteira'));
  assert.notEqual(M.DEF.esteira, M.DEF.carga);
  for (const id of arenas) {
    const S = E.create({ mode: 'copa', mgs: [id] }, [{}, {}], 23);
    const m = iniciar(E, S, id);
    assert.deepEqual(m.in, [0, 1]);
    assert.ok(E.act(S, 0, { t: 'mg', s: [9203, 9300] }));
    assert.equal(S.pl[1].mg, 1);
    assert.ok(S.pl[1].co > S.pl[0].co);
    assert.equal(S.round, 2);
    assert.equal(S.ph.m.g, id);
  }
});

test('Na sala o líder decide a etapa correta, e os colegas recebem juntos os pontos do campeonato', () => {
  const h = new RoomHost({ g: 'briga' }), nomes = ['Ana', 'Bia', 'Caio', 'Davi'];
  for (const id of nomes) h.msg(id, { t: 'hello', p: { n: id } });
  h.msg('Ana', { t: 'cup', custom: 1, l: ['briga'], v: [20], nt: 2, teams: [0, 1, 1, 0] });
  h.msg('Ana', { t: 'start' });
  const { sd, tm } = h.S.ph.m;
  assert.deepEqual(tm, h.R.seats.map(s => s.eq));
  assert.deepEqual(h.S.tm, tm);
  for (const id of nomes) h.msg(id, { t: 'act', a: { t: 'ok', sd } });
  const msg = { t: 'act', sd, a: { t: 'mg', s: tm.map(t => t === 0 ? 9201 : 9200) } };
  h.msg('Bia', msg);
  h.msg('Ana', { ...msg, sd: sd + 1 });
  for (const s of [[0], [0, 0, 0, -1], [9400, 1, 1, 1], [2.5, 1, 1, 1]]) {
    h.msg('Ana', { ...msg, a: { t: 'mg', s } });
  }
  assert.equal(h.S.ph.k, 'mg');
  h.msg('Ana', msg);
  h.msg('Ana', msg);
  assert.equal(h.S.win.t, 0);
  for (const s of h.R.seats) assert.deepEqual(s.parciais, [s.eq === 0 ? 20 : 4]);
});
