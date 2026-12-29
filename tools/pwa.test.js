'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { runInNewContext } = require('node:vm');
const { createInterface } = require('node:readline');

let origin, server, data;
const handlers = {}, entries = new Map();
const self = { addEventListener(type, callback) { handlers[type] = callback; } };
const caches = {
  async open() { return { addAll: requests => requests.forEach(r => entries.set(r.url, r)) }; },
  async match(key) { return entries.get(new URL(key.url || key, origin).href); },
};
before(async () => {
  data = mkdtempSync(path.join(tmpdir(), 'role-test-'));
  server = spawn(process.execPath, [require.resolve('../server.js')], {
    env: { ...process.env, PORT: '0', DADOS: data }, stdio: ['ignore', 'pipe', 'inherit'],
  });
  for await (const line of createInterface({ input: server.stdout })) {
    const port = line.match(/localhost:(\d+)/);
    if (port) { origin = 'http://127.0.0.1:' + port[1]; break; }
  }
  assert.ok(origin, 'o servidor iniciou');
  const sw = await fetch(origin + '/sw.js');
  assert.equal(sw.headers.get('cache-control'), 'no-cache');
  assert.match(sw.headers.get('content-type'), /javascript/);
  self.location = { origin };
  // Reproduz o ciclo de instalação com o mesmo código entregue ao navegador.
  runInNewContext(await sw.text(), {
    self, caches, URL, Response, AbortController, setTimeout, clearTimeout,
    Request: class extends Request { constructor(url, opt) { super(new URL(url, origin), opt); } },
    fetch: async () => { throw new Error('offline'); },
  });
  let pending;
  handlers.install({ waitUntil(p) { pending = p; } });
  await pending;
});
after(async () => {
  if (server && server.exitCode === null) {
    const stopped = once(server, 'exit');
    server.kill();
    await stopped;
  }
  if (data) rmSync(data, { recursive: true, force: true });
});

test('A versão offline inclui scripts, estilos, fontes, manifesto e ícones públicos', async () => {
  const html = await (await fetch(origin + '/')).text();
  const manifest = await (await fetch(origin + '/manifest.webmanifest')).json();
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.orientation, 'any');
  assert.equal(manifest.scope, '/');
  const paths = Array.from(entries.keys(), key => key.slice(origin.length));
  for (const item of html.matchAll(/(?:src="|href="|url\()([^"\s)]+\.(?:js|css|woff2|png|webmanifest)(?:\?v=\w+)?)/g)) {
    assert.ok(entries.has(new URL(item[1], origin).href), item[1]);
  }
  for (const icon of manifest.icons) assert.ok(paths.includes(icon.src));
  assert.ok(paths.every(p => /^\/(?:$|manifest\.webmanifest$|icones\/|fonts\/|(?:js\/|vendor\/|celular\.css))/.test(p)));
  const versions = new Set(paths.filter(p => /\.(css|js)\b/.test(p)).map(p => p.split('?v=')[1]));
  assert.equal(versions.size, 1);
  assert.ok([...versions][0]);
  for (const request of entries.values()) {
    const response = await fetch(request);
    assert.equal(response.status, 200, request.url);
    await response.arrayBuffer();
  }
});

test('O servidor compacta os scripts e recusa uma instalação interrompida por troca de versão', async () => {
  const script = [...entries.keys()].find(key => key.includes('/js/ui.js?'));
  const gzip = await fetch(script, { headers: { 'Accept-Encoding': 'gzip' } });
  const plain = await fetch(script, { headers: { 'Accept-Encoding': 'identity' } });
  assert.equal(gzip.headers.get('content-encoding'), 'gzip');
  assert.match(gzip.headers.get('cache-control'), /immutable/);
  assert.equal(plain.headers.get('content-encoding'), null);
  assert.equal(await gzip.text(), await plain.text());
  const expired = await fetch(script, { headers: { 'X-Role-Version': 'anterior' } });
  assert.equal(expired.status, 412);
  assert.equal((await fetch(origin + '/dados/contas.sqlite')).status, 404);
});

test('Sem rede o app abre links diretos e deixa APIs, convites e recursos externos fora do cache', async () => {
  function intercept(url, method = 'GET', mode = 'navigate') {
    let reply;
    handlers.fetch({ request: { url: new URL(url, origin).href, method, mode }, respondWith(p) { reply = p; } });
    return reply;
  }
  for (const url of ['/?jogo=chapa', '/index.html?sala=abcde']) {
    assert.equal((await intercept(url)).url, origin + '/');
    assert.ok(!entries.has(origin + url));
  }
  for (const url of ['/api/ping', '/api/rooms', '/api/conta', '/ws', 'https://example.com/', '/js/ui.js?v=antiga']) {
    assert.equal(intercept(url), undefined);
  }
  assert.equal(intercept('/', 'POST'), undefined);
  const script = [...entries.keys()].find(key => key.includes('/js/ui.js?'));
  assert.equal((await intercept(script, 'GET', 'no-cors')).url, script);
});
