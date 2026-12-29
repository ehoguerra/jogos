'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const scene = readFileSync(require.resolve('../js/scene.js'), 'utf8');
// Isola o ajuste de qualidade da GPU e do navegador. O tamanho lógico deve
// permanecer em pixels CSS para a câmera e os controles por toque concordarem.
function palco(mem, cpu = 8) {
  const self = { RMMaps: { board: () => ({}) }, devicePixelRatio: 3,
    navigator: { maxTouchPoints: 5, hardwareConcurrency: cpu, deviceMemory: mem } };
  runInNewContext(scene, { self, performance, document: { hidden: false } });
  const alocacoes = [];
  return Object.assign(Object.create(self.RMStage.Stage.prototype), {
    alocacoes, nq: 1, cv: { clientWidth: 320, clientHeight: 568 },
    cam: { updateProjectionMatrix() {} }, aim() {}, soltar() {},
    scene: { traverse() {} },
    sun: { shadow: { mapSize: { set(x) { this.x = x; } } } },
    r: {
      shadowMap: {}, getPixelRatio() { return this.pr; },
      setDrawingBufferSize(w, h, pr) { this.pr = pr; alocacoes.push([w, h, pr]); },
    },
  });
}
function quadros(s, n, ms) {
  for (let i = 0; i < n; i++) s.adapt(ms);
}

test('Auto escolhe o primeiro quadro pelo aparelho e respeita a qualidade escolhida', () => {
  for (const [mem, cpu, nivel, pr] of [[2, 8, 0, 1], [4, 4, 1, 1.5], [8, 8, 2, 2],
    [undefined, 2, 0, 1], [undefined, 8, 2, 2]]) {
    const s = palco(mem, cpu);
    s.quality('auto');
    assert.equal(s.q, nivel);
    assert.equal(s.r.shadowMap.enabled, nivel > 0);
    assert.deepEqual(s.alocacoes, [[320, 568, pr]]);
    s.quality('alta');
    quadros(s, 150, 100);
    assert.deepEqual([s.q, s.pr], [2, 2]);
  }
});

test('O limitador de 30 quadros não reduz a resolução sozinho e o Auto reage à lentidão', () => {
  const s = palco(2);
  s.quality('auto');
  quadros(s, 300, 1000 / 30);
  assert.equal(s.pr, 1);
  quadros(s, 90, 85);
  assert.equal(s.pr, 0.7);
  quadros(s, 220, 1000 / 30);
  assert.equal(s.pr, 1);
});

test('Ao girar, o jogo ignora o tamanho transitório e aloca um único buffer na nova orientação', () => {
  const s = palco(8);
  s.quality('auto');
  s.cv.clientWidth = 0;
  s.resize();
  assert.equal(s.w, 320);
  Object.assign(s.cv, { clientWidth: 568, clientHeight: 320 });
  s.resize();
  s.resize();
  assert.equal(s.cam.aspect, 568 / 320);
  assert.deepEqual(s.alocacoes, [[320, 568, 2], [568, 320, 2]]);
});
