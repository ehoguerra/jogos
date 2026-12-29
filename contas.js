/* Rolê — contas simples (apelido e senha) e ranking. Só roda no servidor.
   Guarda tudo num arquivo SQLite em DADOS (/dados no contêiner). Se o banco não abrir, os jogos seguem sem contas.
   Uso no terminal: node contas.js senha <apelido>   (troca a senha de quem esqueceu e mostra a nova) */
'use strict';
const crypto = require('crypto'), fs = require('fs'), path = require('path');
const { RoomHost, REG, cleanText } = require('./js/host.js');
const DIR = process.env.DADOS || path.join(__dirname, 'dados'), DIA = 86400e3;
const VITORIA = 3, PRESENCA = 1, TETO = 20; // pontos por pessoa vencida, por ir até o fim, e quantas vitórias por dia valem contra a mesma pessoa
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const chave = n => String(n).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''); // "João 1" e "joao1" são o mesmo apelido
const N = 16384, scrypt = (s, sal) => new Promise((ok, no) => crypto.scrypt(s.normalize('NFKC'), sal, 32, { N, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k)));

let db = null, pasta = DIR; const q = {};
function abre(dir = DIR) {
  pasta = dir;   const { DatabaseSync } = require('node:sqlite'); fs.mkdirSync(dir, { recursive: true });
  db = new DatabaseSync(path.join(dir, 'contas.sqlite'));
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA busy_timeout = 3000; PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS conta (id INTEGER PRIMARY KEY, nome TEXT NOT NULL, chave TEXT NOT NULL UNIQUE, sal BLOB NOT NULL, senha BLOB NOT NULL, visual TEXT NOT NULL DEFAULT '{}', criada INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sessao (ficha TEXT PRIMARY KEY, conta INTEGER NOT NULL REFERENCES conta(id) ON DELETE CASCADE, usada INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS partida (conta INTEGER NOT NULL REFERENCES conta(id) ON DELETE CASCADE, jogo TEXT NOT NULL, quando INTEGER NOT NULL, pontos INTEGER NOT NULL, venceu INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS partida_quando ON partida (quando); CREATE INDEX IF NOT EXISTS partida_conta ON partida (conta, jogo);`);
  const P = (k, s) => { q[k] = db.prepare(s); };
  P('porChave', 'SELECT * FROM conta WHERE chave = ?'); P('porId', 'SELECT * FROM conta WHERE id = ?'); P('nova', 'INSERT INTO conta (nome, chave, sal, senha, visual, criada) VALUES (?, ?, ?, ?, ?, ?)');
  P('visual', 'UPDATE conta SET visual = ? WHERE id = ?'); P('trocaSenha', 'UPDATE conta SET sal = ?, senha = ? WHERE id = ?'); P('apaga', 'DELETE FROM conta WHERE id = ?');
  P('entra', 'INSERT INTO sessao (ficha, conta, usada) VALUES (?, ?, ?)'); P('sessao', 'SELECT * FROM sessao WHERE ficha = ?'); P('usa', 'UPDATE sessao SET usada = ? WHERE ficha = ?'); P('sai', 'DELETE FROM sessao WHERE ficha = ?'); P('saiTudo', 'DELETE FROM sessao WHERE conta = ?');
  P('velhas', 'DELETE FROM sessao WHERE usada < ?'); P('sobra', 'DELETE FROM sessao WHERE conta = ?1 AND ficha NOT IN (SELECT ficha FROM sessao WHERE conta = ?1 ORDER BY usada DESC LIMIT 10)');
  P('jogou', 'INSERT INTO partida (conta, jogo, quando, pontos, venceu) VALUES (?, ?, ?, ?, ?)');
  const soma = "SELECT c.id, c.nome, c.visual, SUM(p.pontos) AS pontos, SUM(p.venceu) AS v, COUNT(*) AS j FROM partida p JOIN conta c ON c.id = p.conta WHERE p.quando >= ?1 AND (?2 = '' OR p.jogo = ?2) GROUP BY c.id";
  P('rank', `SELECT *, RANK() OVER (ORDER BY pontos DESC, v DESC, j ASC) AS pos FROM (${soma}) ORDER BY pos, nome LIMIT 50`);
  P('meu', `SELECT * FROM (SELECT *, RANK() OVER (ORDER BY pontos DESC, v DESC, j ASC) AS pos FROM (${soma})) WHERE id = ?3`);
  P('total', "SELECT COALESCE(SUM(pontos), 0) AS pontos, COALESCE(SUM(venceu), 0) AS v, COUNT(*) AS j FROM partida WHERE conta = ?");
  return true;
}

// ---------- Freios contra tentativa em massa ----------
const freio = new Map(); // chave -> [quantas, quando zera]
const passa = (k, max, ms) => { const t = Date.now(), f = freio.get(k); if (!f || f[1] < t) { freio.set(k, [1, t + ms]); return true; } return ++f[0] <= max; };
const alivia = k => freio.delete(k);
const varre = () => { const t = Date.now(); for (const [k, f] of freio) if (f[1] < t) freio.delete(k); for (const [k, f] of duelo) if (f[1] !== dia()) duelo.delete(k); if (db) { q.velhas.run(t - 180 * DIA); copia(); } };
// uma cópia por dia da semana, ao lado do banco: contas-copia-0.sqlite (domingo) a 6
const copia = () => { const f = path.join(pasta, `contas-copia-${new Date().getDay()}.sqlite`); try { if (fs.existsSync(f)) { if (Date.now() - fs.statSync(f).mtimeMs < 20 * 3600e3) return; fs.unlinkSync(f); } db.exec(`VACUUM INTO '${f.replace(/'/g, "''")}'`); } catch (e) { console.error('cópia das contas:', e.message); } };
let fila = 0; const conta1 = async f => { if (fila >= 12) throw [503, 'Muita gente entrando agora. Tente de novo em alguns segundos.']; fila++; try { return await f(); } finally { fila--; } };

// ---------- Contas ----------
const visual = p => { const c = p && Number.isInteger(p.c) ? ((p.c % 8) + 8) % 8 : 0; return { ...RoomHost.look(p), c }; };
const publica = u => { const t = q.total.get(u.id); return { n: u.nome, l: JSON.parse(u.visual), p: t.pontos, v: t.v, j: t.j }; };
const novaSessao = id => { const f = crypto.randomBytes(32).toString('base64url'); q.entra.run(sha(f), id, Date.now()); q.sobra.run(id); return f; };
const senhaBoa = s => { if (typeof s !== 'string' || s.length < 6) throw [400, 'A senha precisa de 6 letras ou números, no mínimo.']; if (s.length > 72) throw [400, 'Senha longa demais. O máximo é 72.']; return s; };
const confere = async (u, s) => { const sal = u ? u.sal : Buffer.alloc(16), k = await conta1(() => scrypt(String(s == null ? '' : s).slice(0, 72), sal)); return !!u && crypto.timingSafeEqual(k, Buffer.from(u.senha)); };
async function criar(b, ip) {
  const n = cleanText(b.n, 16), k = chave(n); if (k.length < 3) throw [400, 'O apelido precisa de 3 letras ou números, no mínimo.']; senhaBoa(b.s);
  if (q.porChave.get(k)) throw [409, 'Esse apelido já tem dono. Escolha outro ou entre com a senha dele.'];
  if (!passa('cria ' + ip, 8, 3600e3)) throw [429, 'Muitas contas novas daqui. Tente de novo em uma hora.'];
  const sal = crypto.randomBytes(16), h = await conta1(() => scrypt(b.s, sal)); let id;
  try { id = Number(q.nova.run(n, k, sal, h, JSON.stringify(visual(b.p)), Date.now()).lastInsertRowid); } catch (e) { if (/UNIQUE/.test(e.message)) throw [409, 'Esse apelido já tem dono. Escolha outro.']; throw e; }
  return { t: novaSessao(id), u: publica(q.porId.get(id)) };
}
async function entrar(b, ip) {
  const k = chave(b.n || ''); if (!passa('ip ' + ip, 30, 900e3) || !passa('nome ' + k + ' ' + ip, 8, 900e3) || !passa('nome ' + k, 60, 900e3)) throw [429, 'Muitas tentativas. Espere 15 minutos.'];
  const u = k ? q.porChave.get(k) : null; if (!await confere(u, b.s)) throw [401, 'Apelido ou senha não conferem.'];
  alivia('nome ' + k + ' ' + ip); return { t: novaSessao(u.id), u: publica(u) };
}
function quem(ficha) {
  if (!db || typeof ficha !== 'string' || ficha.length < 20 || ficha.length > 60) return null; const h = sha(ficha), s = q.sessao.get(h), t = Date.now(); if (!s) return null;
  if (s.usada < t - 180 * DIA) { q.sai.run(h); return null; } if (t - s.usada > 3600e3) q.usa.run(t, h); return q.porId.get(s.conta) || null;
}

// ---------- Ranking ----------
const FUSO = -3 * 3600e3, dia = (t = Date.now()) => Math.floor((t + FUSO) / DIA), semana = (t = Date.now()) => { const d = dia(t); return (d - ((d + 3) % 7)) * DIA - FUSO; }; // segunda-feira, 0h de Brasília
const duelo = new Map(); // "a>b" -> [vitórias de hoje, dia]
const vale = (a, b) => { const k = a + '>' + b, h = dia(), f = duelo.get(k); if (!f || f[1] !== h) { duelo.set(k, [1, h]); return true; } return ++f[0] <= TETO; };
/* Fim de partida numa sala online. dono(p) diz a conta de cada lugar (ou null).
   Só valem pessoas com conta; robô e visitante não dão ponto. Devolve { lugar: pontos }. */
function pontua(jogo, S, seats, rank, dono) {
  const out = {}; if (!db) return out; const G = seats.map((s, p) => ({ p, id: s.b ? null : dono(p), ok: !!s.on && !s.afk })).filter(x => x.id != null), vis = new Set(), L = G.filter(x => !vis.has(x.id) && vis.add(x.id)); if (L.length < 2) return out;
  const w = S.win || { p: -1 }, tm = S.tm, emp = w.p < 0, tw = emp || !tm ? null : tm[w.p], venceu = p => !emp && (tw != null ? tm[p] === tw : p === w.p);
  const pos = p => { if (emp) return 0; if (venceu(p)) return -1; const r = tm ? rank.findIndex(x => tm[x] === tm[p]) : rank.indexOf(p); return r < 0 ? 99 : r; };
  const t = Date.now(), linhas = [];
  for (const a of L) { let n = 0; if (a.ok) { n = PRESENCA; for (const b of L) if (b !== a && !(tm && tm[a.p] === tm[b.p]) && pos(a.p) < pos(b.p) && vale(a.id, b.id)) n += VITORIA; if (S.boss >= 0 && venceu(a.p)) n += VITORIA; } linhas.push([a.id, jogo, t, n, a.ok && venceu(a.p) ? 1 : 0]); out[a.p] = n; }
  db.exec('BEGIN'); try { linhas.forEach(l => q.jogou.run(...l)); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; }
  return out;
}
const linha = r => ({ o: r.pos, n: r.nome, l: JSON.parse(r.visual), p: r.pontos, v: r.v, j: r.j });
function ranking(periodo, jogo, u) { const de = periodo === 'tudo' ? 0 : semana(), g = Object.prototype.hasOwnProperty.call(REG, jogo) ? jogo : ''; const m = u && q.meu.get(de, g, u.id); return { l: q.rank.all(de, g).map(linha), eu: m ? linha(m) : null }; }

// ---------- HTTP ----------
const corpo = r => new Promise((ok, no) => { let b = '', n = 0; r.on('data', d => { n += d.length; if (n > 2048) { no([413, 'Pedido grande demais.']); r.destroy(); } else b += d; }); r.on('end', () => { try { const o = JSON.parse(b || '{}'); ok(o && typeof o === 'object' ? o : {}); } catch (e) { no([400, 'Pedido inválido.']); } }); r.on('error', no); });
const ipDe = r => String(r.headers['cf-connecting-ip'] || r.headers['x-real-ip'] || r.socket.remoteAddress || '').slice(0, 45);
// devolve true se o endereço é daqui
function http(req, res, u) {
  if (!u.startsWith('/api/conta') && u !== '/api/ranking') return false;
  const manda = (c, o) => { if (!res.headersSent) res.writeHead(c, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }).end(JSON.stringify(o)); };
  (async () => {
    if (!db) throw [503, 'As contas estão fora do ar. Dá para jogar sem elas.'];
    const ip = ipDe(req), ficha = (/^Bearer (.+)$/.exec(req.headers.authorization || '') || [])[1], eu = ficha ? quem(ficha) : null, Q = new URL(req.url, 'http://x').searchParams;
    if (!passa('api ' + ip, 240, 60e3)) throw [429, 'Devagar. Tente de novo em um minuto.'];
    if (u === '/api/ranking') return manda(200, ranking(Q.get('p'), Q.get('g') || '', eu));
    if (req.method === 'GET') { if (!eu) throw [401, 'Entre de novo na sua conta.']; return manda(200, { u: publica(eu) }); }
    if (req.method !== 'POST') throw [405, 'Pedido inválido.'];
    if (!/^application\/json/.test(req.headers['content-type'] || '')) throw [415, 'Pedido inválido.'];
    const b = await corpo(req);
    if (u === '/api/conta/criar') return manda(200, await criar(b, ip));
    if (u === '/api/conta/entrar') return manda(200, await entrar(b, ip));
    if (!eu) throw [401, 'Entre de novo na sua conta.'];
    if (u === '/api/conta/sair') { q.sai.run(sha(ficha)); return manda(200, {}); }
    if (u === '/api/conta/visual') { q.visual.run(JSON.stringify(visual(b.p)), eu.id); return manda(200, {}); }
    if (u === '/api/conta/senha' || u === '/api/conta/apagar') {
      if (!passa('troca ' + eu.id, 10, 900e3)) throw [429, 'Muitas tentativas. Espere 15 minutos.']; if (u.endsWith('senha')) senhaBoa(b.nova); if (!await confere(eu, b.s)) throw [403, 'A senha atual não confere.'];
      if (u.endsWith('apagar')) { q.apaga.run(eu.id); return manda(200, {}); }
      const sal = crypto.randomBytes(16), h = await conta1(() => scrypt(b.nova, sal)); q.trocaSenha.run(sal, h, eu.id); q.saiTudo.run(eu.id); return manda(200, { t: novaSessao(eu.id), u: publica(eu) });
    }
    throw [404, 'Não encontrado.'];
  })().catch(e => { if (Array.isArray(e)) return manda(e[0], { err: e[1] }); console.error('contas:', e); manda(500, { err: 'Algo deu errado no servidor.' }); });
  return true;
}
function inicia(dir) { try { abre(dir); varre(); setInterval(varre, 600e3).unref(); console.log('contas em', dir || DIR); } catch (e) { db = null; console.error('contas desligadas:', e.message); } return !!db; }
const fecha = () => { if (db) { const d = db; db = null; try { d.close(); } catch (e) { } } };

if (require.main === module) (async () => {
  const [, , cmd, ...r] = process.argv; if (cmd !== 'senha' || !r.length) { console.log('Uso: node contas.js senha <apelido>'); process.exit(1); }
  abre(); const u = q.porChave.get(chave(r.join(' '))); if (!u) { console.log('Não existe conta com esse apelido.'); process.exit(1); }
  const nova = Array.from({ length: 10 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[crypto.randomInt(31)]).join(''), sal = crypto.randomBytes(16); q.trocaSenha.run(sal, await scrypt(nova, sal), u.id); q.saiTudo.run(u.id); console.log(`Senha nova de ${u.nome}: ${nova}`); fecha();
})();
module.exports = { inicia, fecha, http, quem, pontua, ranking, chave, semana };
