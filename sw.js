/* Rolê offline. O servidor antepõe a versão e os endereços públicos em ROLE. */
const PREFIX = 'role-de-tabuleiro-';
const CACHE = PREFIX + ROLE.version;
const files = new Set(ROLE.urls);

// addAll publica de uma vez só. Se faltar um arquivo, a versão anterior continua
// disponível. A atualização aguarda o fechamento das abas para preservar partidas.
self.addEventListener('install', event => {
  const headers = { 'X-Role-Version': ROLE.version };
  const requests = ROLE.urls.map(url => new Request(url, { headers, redirect: 'error', mode: 'same-origin' }));
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(requests)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

const stored = key => caches.match(key, { cacheName: CACHE });

// Se houver rede, pegue o HTML atual. Um sinal ruim não deve impedir o jogo local.
async function openPage(request) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(request, { signal: controller.signal });
    if (response.status < 500) return response;
    return (await stored('/')) || response;
  } catch {
    return (await stored('/')) || Response.error();
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // O convite e o jogo ficam na URL da aba. Só a página inicial vai para o cache.
  if (request.mode === 'navigate' && (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(openPage(request));
  } else if (url.pathname !== '/' && files.has(url.pathname + url.search)) {
    event.respondWith(stored(request).then(response => response || fetch(request)));
  }
});
