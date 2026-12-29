/* Rolê — servidor próprio (Node 18+). Serve a página e arbitra as salas:
   aqui quem sorteia dados e valida jogadas é o servidor, não o navegador de alguém. */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { WebSocketServer } = require('ws');
const { RoomHost, hash } = require('./js/host.js'), contas = require('./contas.js'); contas.inicia();
const PORT = Number(process.env.PORT || 8080), ROOT = __dirname, MAX_ROOMS = +process.env.MAX_ROOMS || 500;
const { gzipSync } = require('zlib');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };

// O HTML e o aplicativo offline usam exatamente a mesma versão de JS e CSS.
// Só os arquivos públicos desta lista vão para o navegador, nunca contas ou salas.
function site() {
  const files = ['index.html', 'sw.js', 'manifest.webmanifest', 'celular.css'];
  for (const [dir, ext] of Object.entries({ js: '.js', vendor: '.js', fonts: '.woff2', icones: '.png' })) {
    for (const name of fs.readdirSync(path.join(ROOT, dir)).sort()) {
      if (name.endsWith(ext) && /^[\w.-]+$/.test(name)) files.push(dir + '/' + name);
    }
  }
  const hash = require('crypto').createHash('sha256'), data = new Map();
  for (const file of files) {
    const bytes = fs.readFileSync(path.join(ROOT, file));
    hash.update(file).update(bytes);
    data.set('/' + file, bytes);
  }
  const version = hash.digest('hex').slice(0, 12);
  const versioned = file => file + '?v=' + version;
  const urls = ['/', '/manifest.webmanifest', ...files.filter(f => /^(fonts|icones)\//.test(f)).map(f => '/' + f)];
  const html = String(data.get('/index.html')).replace(/(src|href)="(\/?(?:(?:js|vendor)\/[\w.-]+\.js|celular\.css))"/g, (_, attr, file) => {
    const url = versioned('/' + file.replace(/^\//, ''));
    urls.push(url);
    return attr + '="' + url + '"';
  });
  data.set('/index.html', Buffer.from(html));
  const config = JSON.stringify({ version, urls: [...new Set(urls)] });
  data.set('/sw.js', Buffer.from("'use strict';\nconst ROLE = " + config + ";\n" + data.get('/sw.js')));

  // Compactar só uma vez por versão poupa dados móveis no primeiro acesso.
  for (const [url, bytes] of data) {
    const type = TYPES[path.extname(url)];
    const gz = type.startsWith('text/') ? gzipSync(bytes) : null;
    data.set(url, { bytes, type, gz });
  }
  return { data, version };
}
const web = site();
const rooms = new Map();

const server = http.createServer((q, r) => {
  let u; try { u = decodeURIComponent(q.url.split('?')[0]); } catch (e) { r.writeHead(400).end(); return; }
  if (u === '/api/ping') return r.writeHead(200, { 'content-type': 'text/plain' }).end('role-magnata');
  if (u === '/api/rooms') return r.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify([...rooms.values()].filter(x => x.host.R.pub && x.host.R.st === 'lobby' && x.socks.size).slice(0, 30).map(x => ({ c: x.code, m: x.host.R.cfg.map, g: x.host.R.g, n: x.host.R.seats.filter(s => !s.b).length, o: (x.host.R.seats.find(s => s.id === x.host.R.own) || {}).n || '' }))));
  if (contas.http(q, r, u)) return;
  if (u === '/') u = '/index.html';
  const file = web.data.get(u);
  if (!file) return r.writeHead(404).end('404');
  // Uma instalação em andamento não pode misturar arquivos de dois lançamentos.
  if (q.headers['x-role-version'] && q.headers['x-role-version'] !== web.version) return r.writeHead(412).end();
  const cached = q.url === u + '?v=' + web.version && u !== '/sw.js' && u !== '/index.html';
  const compressed = file.gz && /(^|,)\s*gzip\s*(,|$)/i.test(q.headers['accept-encoding'] || '');
  const body = compressed ? file.gz : file.bytes;
  r.writeHead(200, {
    'content-type': file.type, 'content-length': body.length, vary: 'Accept-Encoding',
    'cache-control': cached ? 'public, max-age=31536000, immutable' : 'no-cache',
    ...(compressed ? { 'content-encoding': 'gzip' } : {}),
  }).end(body);
});

const seatsOf = (room, cid) => { const id = hash(cid); return room.host.R.seats.map((s, i) => s.id === id && !s.b ? i : -1).filter(i => i >= 0); };
function makeRoom(g, cfg, pub) {
  let code; do code = Array.from({ length: 5 }, () => 'abcdefghjkmnpqrstuvwxyz'[require('crypto').randomInt(23)]).join(''); while (rooms.has(code));
  const room = { code, socks: new Set(), idle: Date.now(), left: new Map(), donos: new Map() };
  room.host = new RoomHost({ code, g, cfg, pub, conta: id => room.donos.has(id), pontua: (S, seats, rank) => { try { return contas.pontua(room.host.R.g, S, seats, rank, p => room.donos.get(seats[p].id) || null); } catch (e) { console.error('ranking:', e); return {}; } }, onChange: w => { if (w === 'G' && room.host.E.hide) return room.socks.forEach(s => s.readyState === 1 && s.send(JSON.stringify({ G: room.host.G(seatsOf(room, s.cid)) }))); const m = JSON.stringify(w === 'R' ? { R: room.host.R } : { G: room.host.G() }); room.socks.forEach(s => s.readyState === 1 && s.send(m)); } });
  rooms.set(code, room); return room;
}
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });
wss.on('connection', ws => {
  let room = null, cid = null, nome = '', tokens = 80, last = Date.now(); ws.alive = true;
  const meu = p => nome && p && typeof p === 'object' ? { ...p, n: nome } : p; // quem tem conta joga com o apelido dela
  ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => { });
  ws.on('message', d => { try { recebe(d); } catch (e) { console.error('mensagem recusada:', room && room.host.R.g, e); } }); // erro numa sala não pode derrubar as outras
  const recebe = d => {
    const now = Date.now(); tokens = Math.min(80, tokens + (now - last) / 25); last = now; if (--tokens < 0) return; // 40 msg/s
    let m; try { m = JSON.parse(d); } catch (e) { return; } if (!m || typeof m !== 'object') return;
    if (!room) {
      if (typeof m.cid !== 'string' || m.cid.length < 8 || m.cid.length > 40) return;
      if (m.t === 'create') { if (rooms.size >= MAX_ROOMS) return ws.send(JSON.stringify({ err: 'Servidor cheio. Tente daqui a pouco.' })); room = makeRoom(m.g, m.cfg, m.pub); }
      else if (m.t === 'join') { room = rooms.get(String(m.code).toLowerCase()); if (!room) return ws.send(JSON.stringify({ err: 'Sala não encontrada. Confira o código.', fatal: 1 })); } else return;
      cid = m.cid; ws.cid = cid; room.socks.add(ws); room.left.delete(cid); const u = contas.quem(m.k); if (u) { nome = u.nome; room.donos.set(hash(cid), u.id); } else room.donos.delete(hash(cid)); room.host.msg(cid, { t: 'hello', p: meu(m.p) });
      return ws.send(JSON.stringify({ code: room.code, R: room.host.R, G: room.host.G(seatsOf(room, cid)) }));
    }
    if (m.t === 'rt') { const S = room.host.S; if (!S || !(S.ph.rt || (S.ph.dz != null && S.ph.free && seatsOf(room, cid).includes(S.ph.dz))) || d.length > 3000 || !m.p || typeof m.p !== 'object') return; const x = JSON.stringify({ rt: [hash(cid), m.p] }); room.socks.forEach(s => s !== ws && s.readyState === 1 && s.bufferedAmount < 20000 && s.send(x)); return; } // minijogo em tempo real: repassa aos outros
    if (m.t === 'hello') { if (room.host.seatOf(hash(cid)) >= 0) room.host.msg(cid, { t: 'hello' }); return; } if (m.t === 'prof') m.p = meu(m.p); room.host.msg(cid, m);
  };
  ws.on('close', () => { if (!room) return; room.socks.delete(ws); if (![...room.socks].some(s => s.cid === cid)) room.left.set(cid, Date.now()); room.idle = Date.now(); });
});
setInterval(() => { const now = Date.now(); for (const [c, r] of rooms) { try { r.host.tick(); } catch (e) { if (!r.erro) console.error('sala parada:', r.host.R.g, e); if ((r.erro = (r.erro || 0) + 1) > 20) { r.socks.forEach(s => s.close()); rooms.delete(c); continue; } } for (const [cid, t] of r.left) if (now - t > 6000) { r.left.delete(cid); r.host.leave(hash(cid)); } if (!r.socks.size && now - r.idle > 10 * 60e3) rooms.delete(c); } }, 100);
setInterval(() => wss.clients.forEach(s => { if (!s.alive) return s.terminate(); s.alive = false; s.ping(); }), 15e3);
server.listen(PORT, () => console.log('Rolê de Tabuleiro em http://localhost:' + server.address().port));

for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { contas.fecha(); process.exit(0); });
