/* Rolê — dono da sala: lugares, relógio, bots e validação.
   Roda no navegador de quem criou a sala ou no servidor Node, sem mudança. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports; if (N_) ['./engine.js', './g-race.js', './g-war.js', './g-table.js', './g-party.js', './g-velha.js', './g-bar.js', './g-words.js', './g-pool.js', './f-core.js', './n-core.js', './b-core.js', './p-board.js', './g-cobaia.js', './g-cano.js', './g-truco.js', './g-fala.js', './g-naval.js', './g-disse.js', './g-xadrez.js', './g-bozo.js', './g-pontos.js', './g-quiz.js', './g-boca.js', './g-vinteum.js', './g-giro.js', './g-poquer.js', './g-pife.js', './g-bingo.js', './g-neon.js', './g-circuitos.js', './g-mira.js', './g-pane.js', './g-reinos.js', './g-piratas.js', './g-coop.js'].forEach(f => require(f));
  const tabuleiros = (N_ ? require('./p-maps.js') : root.RMPMaps).ORDER;
  const Copa = N_ ? require('./copa.js') : root.RMCopa;
  const REG = (N_ ? require('./core.js') : root.RMCore).REG, cleanText = REG.magnata.cleanText, eng = g => (Object.prototype.hasOwnProperty.call(REG, g) && REG[g]) || REG.magnata;
  // mão escondida (dominó): viaja embaralhada na sala do Claude, porque qualquer um pode virar anfitrião; no servidor próprio cada um só recebe a sua
  const mask = (s, k) => { let h = parseInt(hash('rm' + k), 36) >>> 0, o = ''; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ (h >>> 15), 2246822519) + 0x9e3779b9 | 0; o += String.fromCharCode(s.charCodeAt(i) ^ (h >>> 24 & 31)); } return o; };
  const COLORS = ['#e5383b', '#1f7ae0', '#17a05d', '#f59b0b', '#7d3fe0', '#e0489b', '#10aebf', '#4a4458'];
  const LOOKS = [46, 18, 23, 14, 13]; // quantos personagens, skins, chapéus, rostos e costas existem (ver chars.js)
  const BOTS = ['Dona Neide', 'Seu Osvaldo', 'Tia Cida', 'Beto Ligeiro', 'Zuleica', 'Marquinhos', 'Dona Iracema', 'Toninho', 'Vó Lurdes', 'Zeca', 'Seu Creysson', 'Dona Jurema', 'Tonho da Lua', 'Nair do 302', 'Valdir Pescoço', 'Cidinha', 'Seu Nonato', 'Primo Rico'];
  const EMOTES = ['Boa!', 'Não acredito', 'Pagou, passou', 'Vai com calma', 'Hoje é meu dia', 'Me ajuda aí', 'Mentira!', 'Kkkkkk', 'Foi sem querer', 'Tá roubando!'];
  const LIMIT = { quiz: 11, reflexo: 9, memoria: 17, mira: 12, conta: 14, toque: 10, ordem: 16, cores: 13, crono: 13, intruso: 13 };
  const POINTS = [5, 3, 2, 1, 1, 0, 0, 0]; // placar da noite de jogos
  const MAX = 8;
  function hash(s) { return hash_(s); }
  const hash_ = s => { let a = 0xdeadbeef, b = 0x41c6ce57; s = String(s); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return ((b >>> 0).toString(36) + (a >>> 0).toString(36)).slice(0, 10); };
  const seed32 = () => { try { return (root.crypto || require('crypto').webcrypto).getRandomValues(new Uint32Array(1))[0]; } catch (e) { return (Math.random() * 4294967296) >>> 0; } };

  class RoomHost {
    // onChange(what) — 'R' (sala) ou 'G' (partida)
    constructor(o) {
      this.now = o.now || (() => Date.now()); this.onChange = o.onChange || (() => { }); this.local = !!o.local; this.conta = o.conta || (() => 0); this.pontua = o.pontua || null; /* contas e ranking: só o servidor próprio */ this.me = o.me || ''; // me: quem hospeda no próprio aparelho também comanda os minijogos
      this.R = o.R || { g: REG[o.g] ? o.g : 'magnata', code: o.code || '', pub: o.pub ? 1 : 0, own: '', st: 'lobby', cfg: eng(o.g).sanitize(o.cfg), seats: [], aud: [], cup: null, v: 1 }; if (!this.R.g) this.R.g = 'magnata'; if (!this.R.aud) this.R.aud = []; this.cfgs = {};
      this.S = null; this.tm = 0; this.em = null; this.seen = 0; this.busy = 0; this.dead = 0; this.think = {}; this.gone = {}; this.ck = 0; this.lt = 0;
      if (o.G) { this.S = this.E.revive(o.G, this.R.cfg, seed32()); if (this.E.unhide && o.G.x) this.E.unhide(this.S, JSON.parse(mask(o.G.x, this.R.code))); this.tm = o.G.tl || 0; this.ck = o.G.ck || 0; this.seen = this.S.en; this.busy = this.now() + 800; this.arm(); }
    }
    get E() { return eng(this.R.g); }
    // seats: lugares de quem vai receber (servidor próprio); sem ele, vai tudo mascarado
    G(seats) { if (!this.S) return null; const E = this.E, o = E.pack(this.S); o.tl = this.tm; if (this.dead && !this.local) o._r = Math.max(0, Math.round((this.dead - 900 - this.now()) / 100) / 10); if (E.hide) { if (seats) o.y = Object.fromEntries(seats.map(p => [p, E.peek(this.S, p)])); else o.x = mask(JSON.stringify(E.hide(this.S)), this.R.code); } if (this.R.cfg.clock) o.ck = Math.max(0, Math.round(this.ck)); if (this.em) o.em = this.em; return o; }
    chR() { Copa.preparar(this.R); this.lead(); this.R.v++; this.R.seats.concat(this.R.aud).forEach(s => { s.u = !s.b && this.conta(s.id) ? 1 : 0; }); this.onChange('R'); }
    // líder dos minijogos em tempo real: simula bots e o que é de todos
    lead() { const R = this.R, L = R.seats.concat(R.aud), ok = s => s && !s.b && s.on; R.ld = this.me || (ok(L.find(s => s.id === R.ld)) ? R.ld : (L.find(s => ok(s) && !s.afk) || L.find(ok) || {}).id || ''); }
    seatOf(id) { return this.R.seats.findIndex(s => s.id === id && !s.b); }
    // visual vindo da rede: só índices válidos
    static look(m) { const n = (v, x) => { v = v | 0; return v >= 0 && v < x ? v : 0; }, k = Array.isArray(m && m.k) ? m.k : []; return { t: n(m && m.t, LOOKS[0]), k: [0, 1, 2, 3].map(i => n(k[i], LOOKS[i + 1])) }; }
    static randomLook() { const r = n => seed32() % n, o = (p, n) => r(100) < p ? 1 + r(n - 1) : 0; return { t: r(LOOKS[0]), k: [o(40, LOOKS[1]), o(65, LOOKS[2]), o(45, LOOKS[3]), o(35, LOOKS[4])] }; }
    profile(m, self) {
      const used = this.R.seats.filter(s => s !== self), c = m.c | 0;
      const free = (k, v, n) => { v = ((v % n) + n) % n; for (let j = 0; j < n; j++) { const x = (v + j) % n; if (!used.some(s => s[k] === x)) return x; } return v; };
      return { n: cleanText(m.n, 16) || 'Jogador', c: free('c', c, COLORS.length), ...RoomHost.look(m) };
    }
    msg(cid, m) {
      if (!m || typeof m !== 'object') return; const id = hash(cid), R = this.R, k = m.t;
      let i = this.seatOf(id); const own = R.own === id, E = this.E;
      if (k === 'hello') {
        delete this.gone[id];
        if (i >= 0) { const s = R.seats[i]; if (!s.on || s.afk) { s.on = 1; s.afk = 0; this.chR(); } if (R.st === 'lobby' && m.p) { Object.assign(s, this.profile(m.p, s)); this.chR(); } return; }
        const au = R.aud.find(s => s.id === id); if (au) { if (!au.on) { au.on = 1; this.chR(); } return; }
        if (R.st !== 'lobby') { if (R.seats.length + R.aud.length < MAX + 4) { R.aud.push({ id, b: 0, on: 1, w: 0, wt: 1, ...this.profile(m.p || {}) }); this.chR(); } return; } // chegou no meio: assiste e entra na próxima
        if (R.seats.length >= MAX) { const b = R.seats.findIndex(s => s.b); if (b < 0) return; R.seats.splice(b, 1); }
        R.seats.push({ id, b: 0, on: 1, w: 0, ...this.profile(m.p || {}) }); if (!R.own) R.own = id; return this.chR();
      }
      if (k === 'bye') { this.leave(id); return; }
      if (k === 'emo') { const p = Number.isInteger(m.p) && R.seats[m.p] && R.seats[m.p].id === id ? m.p : i; if (p >= 0 && this.S && EMOTES[m.e]) { this.em = [((this.em && this.em[0]) || 0) + 1, p, m.e | 0]; this.onChange('G'); } return; }
      if (k === 'act' && m.a && m.a.t === 'mg') { const S = this.S; if (!S || !S.ph.rt || R.ld !== id || m.sd !== S.ph.m.sd) return; if (E.act(S, E.actors(S)[0], m.a)) this.after(); return; }
      if (k === 'act') {
        if (!this.S) return; const p = Number.isInteger(m.p) ? m.p : i; const s = R.seats[p]; if (!s || s.id !== id || s.b) return;
        if (Number.isInteger(m.n) && m.n !== this.S.en && !this.S.ph.sim && !['ch', 'bid'].includes(this.S.ph.k)) return; // decisão tomada sobre um estado antigo
        if (s.afk || !s.on) { s.afk = 0; s.on = 1; this.chR(); }
        const calado = E.mudo && E.mudo(m.a || {}); if (E.act(this.S, p, m.a)) { s.miss = 0; if (!calado) this.after(); } return; // rascunho não precisa avisar a sala
      }
      if (k === 'prof' && i >= 0 && R.st === 'lobby') { const s = R.seats[Number.isInteger(m.i) && R.seats[m.i] && R.seats[m.i].id === id ? m.i : i]; Object.assign(s, this.profile(m.p || {}, s)); return this.chR(); }
      if (!own) return;
      if (k === 'cfg' && R.st === 'lobby') { R.cfg = E.sanitize({ ...R.cfg, ...(m.c || {}) }); return this.chR(); }
      if (k === 'game' && R.st === 'lobby' && !R.cup && REG[m.g] && Object.prototype.hasOwnProperty.call(REG, m.g)) { this.game(m.g, m.c); return this.chR(); }
      if (k === 'cup' && R.st === 'lobby') {
        if (m.custom) {
          if (!Copa.criar(R,m)) return;
          this.cupGame();
        } else if (m.n) this.cup(m.n | 0, m.l);
        else {
          R.cup = null;
          for (const s of R.seats) { delete s.eq; delete s.parciais; delete s.pt; }
        }
        return this.chR();
      }
      if (k === 'next' && R.st === 'over' && R.cup) return this.nextCup();
      if (k === 'pub') { R.pub = m.v ? 1 : 0; return this.chR(); }
      if (k === 'bot' && R.st === 'lobby' && R.seats.length < MAX) { this.addBot(); return this.chR(); }
      if (k === 'human' && this.local && R.st === 'lobby' && R.seats.length < MAX) { R.seats.push({ id, b: 0, on: 1, ...this.profile({ n: 'Jogador ' + (R.seats.length + 1), c: R.seats.length, ...RoomHost.randomLook() }) }); return this.chR(); }
      if (k === 'kick' && R.st === 'lobby' && R.seats[m.i] && (m.i > 0 || R.seats[m.i].id !== id)) { R.seats.splice(m.i, 1); return this.chR(); }
      if (k === 'start' && R.st === 'lobby' && R.seats.length >= E.min && !Copa.pendencia(R)) return this.start();
      if (k === 'again' && R.st === 'over') { R.cup = null; this.back(); if (m.go && R.seats.length >= E.min) this.start(); }
    }
    back() {
      const R = this.R;
      R.st = 'lobby';
      this.S = null;
      // Entre etapas o lugar fica reservado em caso de reconexão.
      if (!R.cup?.custom) {
        R.seats = R.seats.concat(R.aud).filter(s => s.b || s.on);
        R.aud = [];
        while (R.seats.length > MAX) {
          const b = R.seats.findIndex(s => s.b);
          R.seats.splice(b < 0 ? R.seats.length - 1 : b, 1);
        }
      }
      R.seats.forEach(s => { s.afk = 0; s.miss = 0; });
      this.chR();
      this.onChange('G');
    }
    game(g, c) { const R = this.R; this.cfgs[R.g] = R.cfg; const mp = R.cfg.map; R.g = g; R.cfg = eng(g).sanitize({ ...(c || this.cfgs[g] || {}), map: mp }); }
    // noite de jogos: vários jogos seguidos, com pontos pela colocação
    cup(n, l) { const R = this.R, hum = R.seats.filter(s => !s.b).length; let a = Array.isArray(l) ? l.filter(g => typeof g === 'string' && Object.prototype.hasOwnProperty.call(REG, g)) : Object.keys(REG).filter(g => REG[g].max >= Math.min(8, hum) && REG[g].min <= R.seats.length); if (!a.length) a = ['magnata', 'festa']; for (let i = a.length - 1; i > 0; i--) { const j = seed32() % (i + 1);[a[i], a[j]] = [a[j], a[i]]; } const L = []; while (L.length < Math.max(2, Math.min(8, n))) L.push(a[L.length % a.length]); R.cup = { l: L, i: 0 }; R.seats.forEach(s => { s.pt = 0; }); this.cupGame(); }
    cupGame() { const R = this.R, g = R.cup.l[R.cup.i], fast = { piratas:{rod:3}, parceria:{rod:3,expl:10},torcida:{rod:3,expl:10},festival:{rod:3,expl:10},chefao:{vol:1,expl:10}, briga: { rod: 1, expl: 10 }, neon: { rod: 1, expl: 10 }, mira: { rod: 1, tempo: 10 }, reinos: { vida: 10, rod: 6 }, pane: { rod: 4, timer: 15 }, magnata: { clock: 8, size: 32 }, ludo: { tk: 2 }, conquista: { rounds: 8 }, damas: { lin: 2, timer: 12, clock: 5 }, festa: { rod: 6 }, velha: { mel: 2, timer: 8 }, velhona: { mel: 1, timer: 15, mode: 'some' }, bar: { cam: R.seats.length > 4 ? 3 : 4 }, cartas: { alvo: 3 }, fdp: { alvo: 3 }, stop: { rod: 3, tempo: 45 }, sinuca: { mode: R.seats.length > 2 ? 'mata' : 'nove', mel: 1, clock: 8 }, roleta: { bol: 5, cam: 2 }, cobaia: { rod: 5, expl: 10 }, cano: { vid: 3 }, botao: {}, truco: { mel: 1 }, ultima: { rod: 1 }, impostor: { rod: 3 }, rabisco: { rod: 1, tempo: 60 }, naval: { tam: R.seats.length > 2 ? 6 : 8 }, xadrez: { mode: 'relampago', clock: 10 }, bozo: { mode: 'rapido' }, pontos: { tam: 4 }, quiz: { rod: 5 }, boca: { rod: 1, tempo: 45 }, vinteum: { rod: 6 }, giro: { rod: 6 }, poquer: { rod: 8 }, pife: { rod: 1 }, bingo: { rod: 1 }, disse: { fol: R.seats.length > 4 ? 4 : 0, td: 60 }, party: { rod: 5, cost: 15, expl: 10, bon: 1, pm: tabuleiros[seed32() % tabuleiros.length] } }[g]; this.game(g, { ...(eng(g).coop ? {tempo:45,mode:'leve'} : fast || {}), bot: R.cfg.bot }); }
    nextCup() {
      const R = this.R, cup = R.cup;
      if (cup.i+1 >= cup.l.length) { R.cup=null; return this.back(); }
      cup.i++;
      this.cupGame();
      this.back();
      if (R.seats.length>=this.E.min) this.start();
    }
    addBot() { const R = this.R, names = BOTS.filter(n => !R.seats.some(s => s.n === n)), n = names[seed32() % names.length]; R.seats.push({ id: 'b' + (seed32() % 1e6), b: 1, on: 1, w: 0, ...this.profile({ n, c: R.seats.length, ...RoomHost.randomLook() }) }); }
    leave(id) {
      const R = this.R, i = this.seatOf(id), au = R.aud.findIndex(s => s.id === id); if (i < 0 && au < 0) return; if (au >= 0) R.aud.splice(au, 1); else
      if (R.st === 'lobby') R.seats.splice(i, 1); else R.seats[i].on = 0;
      if (R.own === id) { const h = R.seats.concat(R.aud).find(s => !s.b && s.on && s.id !== id); if (h) R.own = h.id; }
      this.chR();
    }
    start() { // ordem sorteada
      const R = this.R, E = this.E;
      if (E.needBot?.(R.cfg) && !R.seats.some(s => s.b)) {
        if (!R.cup?.custom && R.seats.length < MAX) this.addBot();
        else R.cfg.mode = 'normal';
      }
      if (E.par && R.seats.length % 2 && R.seats.length < E.max) this.addBot(); // jogo de duplas com gente ímpar: um bot completa
      // passou do limite do jogo: saem os bots, depois assiste quem esperou menos
      if (R.seats.length > E.max) { const o = R.seats.map((s, i) => [s, i]).sort((x, y) => x[0].b - y[0].b || (y[0].wt || 0) - (x[0].wt || 0) || x[1] - y[1]).map(x => x[0]); R.seats = o.slice(0, E.max); R.aud = o.slice(E.max); R.aud.forEach(s => { s.wt = (s.wt || 0) + 1; }); } else if (!R.cup?.custom) R.aud = [];
      R.seats.forEach(s => { s.wt = 0; });
      for (let i = R.seats.length-1; i>0; i--) {
        const j = seed32() % (i+1);
        [R.seats[i], R.seats[j]] = [R.seats[j], R.seats[i]];
      }
      Copa.alinhar(R);
      const a = R.seats;
      a.forEach(s => { s.miss = 0; s.afk = 0; });
      this.S = E.create(this.R.cfg, a, seed32());
      const nt=R.cup?.nt;
      const equipesValidas=nt && (['briga','neon'].includes(R.g) ||
        (R.g==='torcida' && nt===2 && Math.abs(a.filter(s=>s.eq===0).length*2-a.length)<=1) ||
        (R.g==='parceria' && nt*2===a.length && R.cup.nomes.every((_,i)=>a.filter(s=>s.eq===i).length===2)));
      if (equipesValidas) this.S.tm = this.S.ph.m.tm = a.map(s=>s.eq);
      // Reaproveita todas as vagas do sorteio para manter o tamanho de cada equipe.
      else if (!nt && ['parceria','torcida'].includes(R.g) && a.filter(s=>!s.b).length===2) {
        const vagas=this.S.tm.slice(), amigos=[0,R.cfg.juntos ? 0 : 1];
        for (const t of amigos) vagas.splice(vagas.indexOf(t),1);
        this.S.tm = this.S.ph.m.tm = a.map(s=>s.b ? vagas.shift() : amigos.shift());
      }
      this.S.mm = a.map((s, i) => s.b ? i : a.findIndex(x => !x.b && x.id === s.id)); this.ck = this.R.cfg.clock * 60000; this.lt = this.now(); this.R.st = 'game'; this.seen = 0; this.busy = this.now() + 600; this.think = {}; this.em = null; this.chR(); this.after();
    }
    // quantas pessoas dividem o mesmo aparelho (escolha secreta é uma de cada vez)
    dev() { const c = {}; this.R.seats.forEach(s => { if (!s.b) c[s.id] = (c[s.id] || 0) + 1; }); return Math.max(1, ...Object.values(c)); }
    limit() { const h = this.S.ph, D = h.sim && !h.rt && !h.free && !['br', 'ch', 'bid', 'mg'].includes(h.k) ? this.dev() : 1; if (D > 1 && this.local && h.lim) return 0; if (h.lim && D > 1) return h.lim * Math.min(4, D); if (h.k === 'over' || (h.rt && this.local) || (h.free && this.local && this.R.seats.filter(s => !s.b).length > 1)) return 0; if (h.lim) return h.lim; if (h.k === 'br') return this.local ? 0 : 60; if (h.k === 'ch') { const solo = this.R.seats.filter(s => !s.b).length; return this.local && solo > 1 ? 0 : LIMIT[h.g] + 3; } const t = this.R.cfg.timer; if (!t) return h.k === 'bid' && !this.local ? 25 : 0; return h.k === 'debt' || h.k === 'pick' ? t + 6 : t; }
    after() {
      const S = this.S, E = this.E, now = this.now(); let d = 0; S.log.forEach(e => { if (e[0] > this.seen) d += E.dur(e.slice(1), S.cfg.speed); }); this.seen = S.en;
      if (d > 0 || !this.phk || this.phk !== S.ph) { this.busy = Math.max(now, this.busy) + d; this.phk = S.ph; this.arm(); }
      if (S.ph.k === 'over' && this.R.st !== 'over') { this.R.st = 'over'; this.award(); this.chR(); }
      this.onChange('G');
    }
    award() {
      const S = this.S, R = this.R, rank = this.E.ranking(S), w = S.win;
      if (R.cup?.custom) Copa.pontuar(R,S,rank);
      R.seats.forEach((s,p)=>{
        const won = w.p>=0 && (w.t!=null && S.tm ? S.tm[p]===w.t : p===w.p);
        if (won) s.w=(s.w||0)+1;
        if (R.cup && !R.cup.custom) s.pt=(s.pt||0)+(w.p<0 ? 2 : won && S.tm ? 4 : S.tm ? 1 : POINTS[rank.indexOf(p)]);
      });
      const g = this.pontua ? this.pontua(S,R.seats,rank) : {};
      R.seats.forEach((s,p)=>{ s.rp=g[p]|0; });
      if (R.cup) {
        if (!R.cup.custom) R.aud.forEach(s=>{ s.pt=(s.pt||0)+2; });
        this.nextAt = R.cup.custom ? 0 : this.busy+20000;
      }
    }
    arm() { this.coopAt = this.now(); this.tm = this.limit(); this.dead = this.tm ? this.busy + this.tm * 1000 + 900 : 0; this.think = {}; }
    tick() {
      const S = this.S, E = this.E; if (!S) return; const now = this.now(); if (this.R.st === 'over' && this.R.cup && !this.local && now > (this.nextAt || Infinity)) { this.nextAt = 0; return this.nextCup(); } if (this.R.st !== 'game') return;
      if (this.R.cfg.clock && !S.last) { this.ck -= Math.min(1000, Math.max(0, now - (this.lt || now))); if (this.ck <= 0) { E.lastRound(S); this.after(); } } this.lt = now;
      if (this.hold) { if (this.hold()) { this.coopAt = now; if (this.dead) this.dead = now + this.tm * 1000 + 900; return; } } else if (now < this.busy) return; // no jogo local, o relógio espera a tela
      if (E.coop && S.ph.k === 'servico') {
        const ticks = Math.floor((now - this.coopAt) / 100);
        if (ticks > 0) {
          this.coopAt += ticks * 100;
          E.step(S, ticks, p => {
            const s = this.R.seats[p];
            return s.b || !s.on || s.afk ? S.cfg.bot : 0;
          });
          this.after();
        }
        return;
      }
      if (S.ph.rt) { if (this.dead && now > this.dead) { E.act(S, E.actors(S)[0], E.auto(S, 0)); this.after(); } return; } // o resultado vem do líder; sem notícia, sorteia
      for (const p of E.actors(S)) {
        const s = this.R.seats[p], away = !s.on || s.afk;
        if (s.b || away) {
          if (!this.think[p]) { const k = S.ph.k; this.think[p] = now + (!away && E.botMs ? E.botMs(S, p) : k === 'ch' ? 2200 + Math.random() * 3300 : k === 'br' ? 300 + Math.random() * 900 : k === 'bid' ? 700 + Math.random() * 1500 : S.ph.sim ? 500 + Math.random() * 1400 : (away ? 700 : this.R.g === 'magnata' ? 220 + Math.random() * 260 : 380 + Math.random() * 420) / S.cfg.speed); continue; }
          if (now < this.think[p]) continue; delete this.think[p];
          const a = away ? E.bot(S, p, 2) : E.bot(S, p, p === S.boss ? 3 : S.cfg.bot); if (!E.act(S, p, a)) E.act(S, p, E.auto(S, p)); this.after(); return;
        }
        if (this.dead && now > this.dead) { if (S.ph.k !== 'br' && !S.ph.free) s.miss = (s.miss || 0) + 1; E.act(S, p, E.auto(S, p)); if (s.miss >= 2) { s.afk = 1; this.chR(); } this.after(); return; }
      }
    }
  }
  const X = { REG, eng, cleanText, mask, POINTS, RoomHost, COLORS, LOOKS, EMOTES, LIMIT, MAX, hash, seed32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RMHost = X;
})(typeof self !== 'undefined' ? self : this);
