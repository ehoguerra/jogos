/* Rolê — transporte. Três formas de jogar com a mesma interface:
   local (sem rede), sala do Claude (presença em tempo real) e WebSocket (servidor próprio). */
(function (root) {
  'use strict';
  const { RoomHost, hash, eng, REG, cleanText } = root.RMHost;
  const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const rid = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); };
  const newCode = () => { const a = new Uint8Array(5); crypto.getRandomValues(a); return [...a].map(x => 'abcdefghjkmnpqrstuvwxyz'[x % 23]).join(''); };

  // identidade: a primeira aba usa a fixa do aparelho (permite voltar à partida); outra aba ganha a sua
  let cid = null;
  const ready = new Promise(res => {
    const own = () => { let c = null; try { c = sessionStorage.getItem('rm_cid') || rid(20); sessionStorage.setItem('rm_cid', c); } catch (e) { c = rid(20); } cid = c; res(c); };
    const fixed = () => { let c = store.get('rm_cid'); if (!c) { c = rid(20); store.set('rm_cid', c); } cid = c; res(c); };
    if (navigator.locks && navigator.locks.request) { navigator.locks.request('rm-cid', { ifAvailable: true }, l => { if (!l) { own(); return; } fixed(); return new Promise(() => { }); }).catch(own); } else own();
  });

  class Session {
    constructor() { this.R = null; this.G = null; this.cb = {}; this.code = ''; this.status = 'ok'; }
    // tempo real dos minijogos: rt(pacote) envia, 'rt' avisa o que chegou (de quem, pacote)
    rt() { }
    on(k, f) { this.cb[k] = f; return this; }
    fire(k, v) { if (this.cb[k]) this.cb[k](v); }
    mine() { const id = hash(cid); return this.R ? this.R.seats.map((s, i) => s.id === id && !s.b ? i : -1).filter(i => i >= 0) : []; }
    isOwner() { return !!this.R && this.R.own === hash(cid); }
    // o que chega da rede é dado de outra pessoa: passa pelo mesmo filtro das configurações
    clean(R) { try { const g = Object.prototype.hasOwnProperty.call(REG, R.g) ? R.g : 'magnata', st = a => a.slice(0, 12).map(s => ({ id: String(s.id).slice(0, 12), n: cleanText(s.n, 16) || 'Jogador', c: Math.abs(s.c | 0) % 8, ...RoomHost.look(s), b: s.b ? 1 : 0, on: s.on ? 1 : 0, afk: s.afk ? 1 : 0, w: s.w | 0, wt: s.wt | 0, pt: s.pt | 0, u: s.u ? 1 : 0, rp: s.rp | 0, ...(R.cup?.custom ? {
        eq: Number.isInteger(s.eq) && s.eq>=0 && s.eq<R.cup.nt ? s.eq : -1,
        parciais: Array.isArray(s.parciais) ? s.parciais.slice(0,8).map(n=>Math.min(50,Math.max(0,n|0))) : [],
      } : {}) })), cl = R.cup && Array.isArray(R.cup.l) ? R.cup.l.slice(0, 8).filter(x => Object.prototype.hasOwnProperty.call(REG, x)) : null; return { g, cup: R.cup?.custom ? root.RMCopa.ler(R.cup) : cl && cl.length ? { l: cl, i: Math.max(0, Math.min(cl.length - 1, R.cup.i | 0)) } : null, aud: st(R.aud || []), code: String(R.code || '').slice(0, 5), pub: R.pub ? 1 : 0, own: String(R.own), ld: String(R.ld || '').slice(0, 12), st: ['lobby', 'game', 'over'].includes(R.st) ? R.st : 'lobby', cfg: eng(g).sanitize(R.cfg), v: R.v | 0, seats: st(R.seats).slice(0, 8) }; } catch (e) { return null; } }
    put(R, G) { if (R && this.kind === 'online') { R = this.clean(R); if (!R) return; } let a = 0; if (R && (!this.R || JSON.stringify(R) !== JSON.stringify(this.R))) { this.R = R; a = 1; } if (G !== undefined) { this.G = G; a = 1; } if (a) this.fire('state'); }
  }

  // ---------- Local ----------
  class LocalSession extends Session {
    constructor(profile, g, cfg, saved) {
      super(); this.kind = 'local'; this.host = new RoomHost({ local: true, me: hash(cid), g, cfg, ...(saved || {}), onChange: w => this.sync(w) });
      this.iv = setInterval(() => this.host.tick(), 120); this.host.msg(cid, { t: 'hello', p: profile }); this.sync('G');
    }
    sync() { const h = this.host; if (!h) return; this.put(JSON.parse(JSON.stringify(h.R)), h.G()); store.set('rm_save', h.R.st === 'game' ? { R: h.R, G: h.G() } : null); }
    send(m) { this.host.msg(cid, m); }
    leave() { clearInterval(this.iv); }
  }

  // ---------- Sala do Claude ----------
  // Cada pessoa publica só a própria presença: o anfitrião publica o estado, os demais uma fila curta de pedidos.
  // Se o anfitrião some ou o celular dele dorme, o próximo jogador assume com o último estado conhecido.
  class ClaudeSession extends Session {
    constructor(net, code) { super(); this.kind = 'online'; this.net = net; this.code = code; this.host = null; this.epoch = 0; this.q = []; this.qn = Date.now() % 1e9; this.last = {}; this.lostAt = 0; this.left = {}; }
    async open(asHost, profile, g, cfg, pub) {
      this.profile = profile;
      this.A = await this.net.room.join('rmg-' + this.code); this.B = await this.net.room.join('rmr-' + this.code); this.T = await this.net.room.join('rmt-' + this.code);
      if (asHost) this.become(1, new RoomHost({ code: this.code, me: hash(cid), g, cfg, pub, onChange: w => this.publish(w) }), profile);
      this.A.presence({ cid }); this.offA = this.A.onPeers(() => this.look(), e => this.dead(e)); this.offB = this.B.onPeers(() => this.look(), e => this.dead(e)); this.offT = this.T.onPeers(() => this.hear(), () => { });
      this.iv = setInterval(() => this.beat(), 250);
      if (!asHost) {
        await new Promise((ok, no) => { const t0 = Date.now(), iv = setInterval(() => { if (this.R) { clearInterval(iv); ok(); } else if (Date.now() - t0 > 9000) { clearInterval(iv); this.leave(); no(new Error('Sala não encontrada. Confira o código e se quem criou ainda está nela.')); } }, 150); });
        this.send({ t: 'hello', p: profile });
      }
    }
    rt(p) { if (this.T) this.T.presence({ i: hash(cid), p }).catch(() => { }); }
    hear() { if (!this.T) return; this.hs = this.hs || {}; for (const q of this.T.peers()) { const m = q.presence.p, i = q.presence.i; if (q.sameTab || !m || typeof i !== 'string' || this.hs[q.peer] === m || (m.n && this.hs[q.peer] && this.hs[q.peer].n === m.n)) continue; if (!this.by(q, i)) continue; this.hs[q.peer] = m; this.fire('rt', [i, m]); } }
    dead(e) { this.status = 'off'; this.fire('status', 'A conexão com a sala caiu (' + (e && e.code) + ').'); }
    become(epoch, host, profile) { this.epoch = epoch; this.host = host; host.onChange = w => this.publish(w); if (profile) host.msg(cid, { t: 'hello', p: profile }); this.publish('R'); this.publish('G'); }
    publish(w) {
      const h = this.host; if (!h) return; this.hb = (this.hb || 0) + 1;
      if (w === 'R') { const R = JSON.parse(JSON.stringify(h.R)); this.B.presence({ h: this.epoch, R }).catch(() => { }); this.put(R); this.net.advertise(R); }
      else { let G = h.G(); while (G && JSON.stringify(G).length > 3500 && G.l.length > 4) G.l.shift(); this.A.presence({ h: this.epoch, G, hb: this.hb }).catch(() => { }); this.put(null, G); }
    }
    hostPeer() { let best = null; for (const p of this.A.peers()) { const e = p.presence.h | 0; if (e > 0 && (!best || e > best.presence.h || (e === best.presence.h && p.peer < best.peer))) best = p; } return best; }
    look() {
      if (!this.A) return; const hp = this.hostPeer(), now = Date.now();
      if (this.host) {
        if (hp && !hp.sameTab && (hp.presence.h > this.epoch || (hp.presence.h === this.epoch && hp.peer < (this.A.peers().find(p => p.sameTab) || {}).peer))) { this.host = null; this.A.presence({ h: null, G: null, hb: null }); this.B.presence({ h: null, R: null }); this.net.advertise(null); this.send({ t: 'hello', p: this.profile }); return; }
        const here = new Set([hash(cid)]);
        for (const p of this.A.peers()) {
          if (p.sameTab) continue; const c = p.presence.cid; if (typeof c !== 'string' || c.length > 40) continue; const id = hash(c);
          if (this.by(p, id) === false) continue; here.add(id); delete this.left[id];
          const q = p.presence.q; if (Array.isArray(q)) for (const x of q) if (Array.isArray(x) && x[0] > (this.last[p.peer] || 0)) { this.last[p.peer] = x[0]; this.host.msg(c, x[1]); }
        }
        this.host.R.seats.concat(this.host.R.aud).forEach(s => { if (!s.b && s.on && !here.has(s.id) && !this.left[s.id]) this.left[s.id] = now; });
        return;
      }
      if (!hp) return; this.lostAt = 0; this.epoch = hp.presence.h; const rp = this.B.peers().find(p => p.peer === hp.peer);
      const R = rp && rp.presence.R; if (R && R.seats && R.cfg) { const G = hp.presence.G; this.put(R, G && this.sameG(G) ? undefined : (G || null)); }
    }
    // o lugar fica preso à conta que o ocupou primeiro
    by(p, id) { if (!p.by) return true; this.acct = this.acct || {}; if (!this.acct[id]) this.acct[id] = p.by; return this.acct[id] === p.by; }
    sameG(G) { return G === this.G; }
    beat() {
      const now = Date.now();
      if (this.host) {
        this.host.tick(); for (const id in this.left) if (now - this.left[id] > 5000) { delete this.left[id]; this.host.leave(id); }
        if (now - (this.hbt || 0) > 2000) { this.hbt = now; this.A.presence({ hb: ++this.hb }).catch(() => { }); } this.look(); return;
      }
      if (!this.R) return; const hp = this.hostPeer(), ok = hp && now - hp.updatedAt < 8000 && this.net.room.connected();
      if (ok) { this.lostAt = 0; if (this.status !== 'ok') { this.status = 'ok'; this.fire('status', ''); } return; }
      if (!this.net.room.connected()) { if (this.status === 'ok') { this.status = 'wait'; this.fire('status', 'Reconectando…'); } this.lostAt = 0; return; }
      if (!this.lostAt) { this.lostAt = now; this.status = 'wait'; this.fire('status', 'Trocando o anfitrião da sala…'); return; }
      if (now - this.lostAt < 1500) return;
      const here = this.A.peers().filter(p => !(hp && p.peer === hp.peer)).map(p => hash(p.presence.cid || '')), next = this.R.seats.concat(this.R.aud || []).find(s => !s.b && here.includes(s.id));
      if (next && next.id === hash(cid)) { const R = JSON.parse(JSON.stringify(this.R)); const h = new RoomHost({ R, G: this.G, me: hash(cid) }); h.lead(); this.become(this.epoch + 1, h); this.lostAt = 0; this.status = 'ok'; this.fire('status', ''); }
    }
    send(m) { if (this.host) { this.host.msg(cid, m); return; } this.q.push([++this.qn, m]); this.q = this.q.slice(-5); this.A.presence({ q: this.q }).catch(() => { }); }
    leave() { clearInterval(this.iv); this.net.advertise(null); if (!this.host && this.A) this.send({ t: 'bye' }); const A = this.A, B = this.B, T = this.T; if (this.offA) this.offA(); if (this.offB) this.offB(); if (this.offT) this.offT(); this.A = this.T = null; setTimeout(() => { A && A.leave(); B && B.leave(); T && T.leave(); }, 250); }
  }
  class ClaudeNet {
    constructor(room) { this.room = room; this.kind = 'claude'; }
    advertise(R) { const v = R && R.pub && R.st === 'lobby' ? { c: this.cur || R.code, m: R.cfg.map, g: R.g, n: R.seats.filter(s => !s.b).length, o: (R.seats.find(s => s.id === R.own) || {}).n || '' } : null; const j = JSON.stringify(v); if (j === this.adv) return; this.adv = j; this.room.presence({ rm: v }).catch(() => { }); }
    list(cb) { const f = () => cb(this.room.peers().filter(p => !p.sameTab && p.presence.rm && typeof p.presence.rm.c === 'string').map(p => p.presence.rm)); f(); return this.room.onPeers(f, () => cb([])); }
    async create(profile, g, cfg, pub) { for (let i = 0; i < 4; i++) { const s = new ClaudeSession(this, newCode()); await s.open(true, profile, g, cfg, pub); return s; } }
    async join(code, profile) { const s = new ClaudeSession(this, code.toLowerCase()); await s.open(false, profile); return s; }
  }

  // ---------- WebSocket ----------
  class WsSession extends Session {
    constructor(net) { super(); this.kind = 'online'; this.net = net; this.tries = 0; }
    open(first) {
      return new Promise((ok, no) => {
        let done = false; this.first = first; const go = () => {
          const ws = this.ws = new WebSocket(this.net.url);
          ws.onopen = () => { this.tries = 0; const k = (store.get('rm_conta') || {}).t; ws.send(JSON.stringify(this.code ? { t: 'join', code: this.code, cid, p: this.profile, k } : { ...first, cid, k })); if (this.status !== 'ok') { this.status = 'ok'; this.fire('status', ''); } };
          ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.rt) { this.fire('rt', m.rt); return; } if (m.err) { if (!done) { done = true; this.leave(); no(new Error(m.err)); } else if (m.fatal) { this.closed = 1; this.fire('status', m.err); } return; } if (m.code) this.code = m.code; if (m.R || 'G' in m) this.put(m.R, 'G' in m ? m.G : undefined); if (!done && this.R) { done = true; ok(this); } };
          ws.onclose = () => { if (this.closed) return; if (!done && this.tries > 2) { done = true; no(new Error('Não consegui falar com o servidor.')); return; } this.status = 'wait'; this.fire('status', 'Reconectando…'); this.tmr = setTimeout(go, Math.min(5000, 400 * 2 ** this.tries++)); };
        }; go();
        // o celular dorme ou troca de rede e a conexão morre sem avisar: ao voltar para a página, religa na hora
        let fora = 0; this.volta = e => { if (this.closed || !done) return; if (document.hidden) { fora = Date.now(); return; } const ws = this.ws, muito = e.type === 'online' || (fora && Date.now() - fora > 8000); fora = 0; if (ws.readyState < 2 && !(muito && ws.readyState === 1)) return; clearTimeout(this.tmr); ws.onclose = ws.onmessage = null; try { ws.close(); } catch (e) { } this.tries = 0; go(); };
        document.addEventListener('visibilitychange', this.volta); addEventListener('online', this.volta);
      });
    }
    send(m) { if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
    rt(p) { if (this.ws && this.ws.readyState === 1 && this.ws.bufferedAmount < 4000) this.ws.send(JSON.stringify({ t: 'rt', p })); }
    leave() { this.send({ t: 'bye' }); this.closed = 1; clearTimeout(this.tmr); document.removeEventListener('visibilitychange', this.volta); removeEventListener('online', this.volta); if (this.ws) this.ws.close(); }
  }
  class WsNet {
    constructor(url) { this.url = url; this.kind = 'ws'; }
    list(cb) { let on = 1; const f = () => fetch('api/rooms').then(r => r.json()).then(a => on && cb(a)).catch(() => on && cb([])); f(); const iv = setInterval(f, 3000); return () => { on = 0; clearInterval(iv); }; }
    create(profile, g, cfg, pub) { const s = new WsSession(this); s.profile = profile; return s.open({ t: 'create', p: profile, g, cfg, pub }); }
    join(code, profile) { const s = new WsSession(this); s.profile = profile; return s.open({ t: 'join', code: code.toLowerCase(), p: profile }); }
  }

  // Descobre qual online existe aqui. null = só local.
  async function detect() {
    await ready;
    if (root.claude && root.claude.use) { const room = await root.claude.use('room'); if (!room) return null; for (let i = 0; i < 60 && !room.connected(); i++) await new Promise(r => setTimeout(r, 200)); return room.connected() ? new ClaudeNet(room) : null; }
    if (/^https?:$/.test(location.protocol)) { try { const r = await fetch('api/ping', { cache: 'no-store' }); if (r.ok && (await r.text()) === 'role-magnata') return new WsNet(location.href.replace(/^http/, 'ws').replace(/[^/]*([?#].*)?$/, '') + 'ws'); } catch (e) { } }
    return null;
  }
  root.RMNet = { ready, detect, LocalSession, store, id: () => hash(cid), cid: () => cid };
})(self);
