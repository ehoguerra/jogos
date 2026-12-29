/* Rolê — Blackjack: todos jogam contra a mesa, com quatro baralhos e fichas de brincadeira.
   Segredo: S.stock.s = sapato (as cartas que faltam), S.stock.f = carta fechada da banca. Tudo o mais é público.
   S.bc = cartas da banca (-1 = fechada). S.pl[p]: pt fichas na mão, ap aposta, mao = [{ c: cartas, ap, s, d, x, r }], seg = seguro, tt = total já apostado, aj = ajudas usadas.
   s: 0 jogando, 1 parou, 2 estourou, 3 blackjack. r: 0 perdeu, 1 empate, 2 ganhou, 3 blackjack pago.
   S.H.ra[p] = fichas já postas e ainda não confirmadas (só no servidor): valem se o tempo acabar. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, B = N_ ? require('./baralho.js') : root.RMBaralho, { define, ri, rnd, pick, shuffle, ev, alive, win, COMMON } = C;
  const MIN = 10, AJUDA = 100, VEZES = 2, CORTE = 3, MAXM = 3, FICHAS = [10, 50, 100, 250];
  const va = c => { const v = B.v(c); return v > 8 ? 10 : v + 1; }; // ás = 1
  // t = total, m = 1 se um ás está valendo 11 (mão mole)
  const soma = L => { let t = 0, a = 0; L.forEach(c => { if (c < 0) return; const v = va(c); t += v; if (v === 1) a = 1; }); return a && t < 12 ? { t: t + 10, m: 1 } : { t, m: 0 }; };
  const bj = L => L.length === 2 && L[0] >= 0 && L[1] >= 0 && soma(L).t === 21, aberto = S => S.cfg.mode === 'aberto', torneio = S => S.cfg.mode === 'torneio';
  const naMesa = q => q.mao.length ? q.mao.reduce((a, h) => a + (h.s === 2 ? 0 : h.ap), 0) + q.seg : q.ap, tem = q => q.pt + naMesa(q);
  const rodadas = S => torneio(S) ? CORTE * (S.pl.length - 1) : S.cfg.rod;
  const pode = (S, p) => { const q = S.pl[p], h = S.ph.k === 'jg' && q.mao[S.ph.m]; if (!h || h.s) return {}; const dois = h.c.length === 2 && q.pt >= h.ap; return { pede: 1, para: 1, dobra: dois ? 1 : 0, divide: dois && q.mao.length < MAXM && va(h.c[0]) === va(h.c[1]) ? 1 : 0 }; };

  // ---------- Rodada ----------
  const tira = S => { if (!S.stock.s.length) S.stock.s = shuffle(S, B.novo(4)); return S.stock.s.pop(); };
  function nova(S) {
    S.round++; S.bc = []; S.pl.forEach(q => { q.ap = 0; q.mao = []; q.seg = 0; q.ini = q.pt; }); const emb = S.stock.s.length < 90 ? 1 : 0; if (emb) S.stock.s = shuffle(S, B.novo(4)); S.stock.f = -1; S.H.ra = {}; S.ini = (S.round - 1) % S.pl.length;
    ev(S, 'rod', S.round, emb && S.round > 1 ? 1 : 0); S.ph = { k: 'ap', sim: 1, got: {}, lim: S.cfg.timer };
  }
  function distribui(S) {
    const J = alive(S); J.forEach(p => { S.pl[p].mao = [{ c: [tira(S)], ap: S.pl[p].ap, s: 0 }]; }); const u = tira(S); J.forEach(p => { const h = S.pl[p].mao[0]; h.c.push(tira(S)); if (bj(h.c)) h.s = 3; }); const f = tira(S); S.stock.f = f; S.bc = [u, aberto(S) ? f : -1];
    ev(S, 'dist', J.map(p => [p, S.pl[p].ap, ...S.pl[p].mao[0].c]), S.bc.slice()); if (!aberto(S) && va(u) === 1) { const q = J.filter(p => S.pl[p].pt >= S.pl[p].ap / 2); if (q.length) { S.ph = { k: 'seg', sim: 1, got: {}, q, lim: S.cfg.timer }; return; } } espia(S);
  }
  // com ás ou dez à mostra, a banca confere a carta fechada antes de todo mundo jogar
  function espia(S) { const u = S.bc[0], bb = bj([u, S.stock.f]); if (!aberto(S) && (va(u) === 1 || va(u) === 10)) { ev(S, 'esp', bb ? 1 : 0); if (!bb) S.pl.forEach(q => { q.seg = 0; }); } if (bb) return banca(S); segue(S, 1); }
  function segue(S, comeca) { const n = S.pl.length; for (let k = 0; k < n; k++) { const p = (S.ini + k) % n, q = S.pl[p], m = q.out ? -1 : q.mao.findIndex(h => !h.s); if (m < 0) continue; if (comeca || S.turn !== p) { S.turn = p; ev(S, 'turn', p); } S.ph = { k: 'jg', m }; return; } banca(S); }
  function banca(S) {
    S.bc[1] = S.stock.f; const L = [], viva = S.pl.some(q => !q.out && q.mao.some(h => h.s === 1)); if (viva && !bj(S.bc)) for (;;) { const z = soma(S.bc.concat(L)); if (z.t > 17 || (z.t === 17 && !(z.m && S.cfg.mole))) break; L.push(tira(S)); } S.bc = S.bc.concat(L); ev(S, 'banca', S.bc[1], L, soma(S.bc).t); fecha(S);
  }
  function fecha(S) {
    const bt = soma(S.bc).t, bb = bj(S.bc), ab = aberto(S), J = alive(S);
    J.forEach(p => { const q = S.pl[p]; let g = 0; q.mao.forEach(h => { const t = soma(h.c).t; h.r = h.s === 2 ? 0 : h.s === 3 ? (bb ? 1 : 3) : bb ? 0 : bt > 21 || t > bt ? 2 : t === bt && !ab ? 1 : 0; g += h.r === 3 ? h.ap * 2.5 : h.r * h.ap; }); if (bb) g += q.seg * 3; q.pt += g; }); ev(S, 'paga', J.map(p => { const q = S.pl[p]; return [p, q.pt, q.pt - q.ini, q.mao.map(h => h.r)]; }));
    J.forEach(p => { const q = S.pl[p]; q.mao = []; q.ap = q.seg = 0; }); const saiu = []; const sai = (p, por) => { const q = S.pl[p]; q.out = 1; q.os = ++S.fora; saiu.push(p); ev(S, 'sai', p, por); };
    if (torneio(S) && S.round % CORTE === 0 && J.length > 1) { const L = J.map(p => [p, S.pl[p].pt, S.pl[p].tt, rnd(S)]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]); sai(L[0][0], L[0][1] === L[1][1] ? 2 : 1); }
    alive(S).forEach(p => { const q = S.pl[p]; if (q.pt >= MIN) return; if (q.aj < VEZES) { q.aj++; q.pt += AJUDA; ev(S, 'aj', p, q.aj); } else sai(p, 0); });
    const V = alive(S); if (V.length === 1) return win(S, V[0], torneio(S) ? 'torneio' : 'sobrou'); if (!V.length) return win(S, saiu.sort((a, b) => S.pl[b].tt - S.pl[a].tt || b - a)[0], 'sobrou'); if (S.last || (!torneio(S) && S.round >= S.cfg.rod)) { const o = V.sort((a, b) => S.pl[b].pt - S.pl[a].pt || S.pl[b].tt - S.pl[a].tt), a = S.pl[o[0]], b = S.pl[o[1]], ig = a.pt === b.pt; if (ig && a.tt === b.tt) return win(S, -1, 'empate'); return win(S, o[0], S.last ? 'tempo' : ig ? 'desempate' : 'fichas'); } nova(S);
  }

  // ---------- Tabela básica: valor esperado de cada jogada, com o baralho cheio ----------
  const pr = v => v === 10 ? 4 / 13 : 1 / 13, mais = (t, m, v) => { if (v === 1 && t < 11) return [t + 11, 1]; t += v; return t > 21 && m ? [t - 10, 0] : [t, m]; }, fm = {}, vm = {};
  // chances da banca terminar em 17, 18, 19, 20, 21 ou estourar
  const final = (t, m, h) => { const k = t * 4 + m * 2 + h; if (fm[k]) return fm[k]; const r = [0, 0, 0, 0, 0, 0]; if (t > 21) r[5] = 1; else if (t > 17 || (t === 17 && !(m && h))) r[t - 17] = 1; else for (let v = 1; v < 11; v++) final(...mais(t, m, v), h).forEach((x, i) => { r[i] += x * pr(v); }); return (fm[k] = r); };
  const contra = S => { const h = S.cfg.mole ? 1 : 0; if (aberto(S)) { const z = soma(S.bc.slice(0, 2)); return { k: 'a' + z.t + z.m + h, d: final(z.t, z.m, h), ab: 1 }; } const u = va(S.bc[0]), d = [0, 0, 0, 0, 0, 0], q = u === 1 ? 9 / 13 : u === 10 ? 12 / 13 : 1; for (let v = 1; v < 11; v++) { if ((u === 1 && v === 10) || (u === 10 && v === 1)) continue; final(...mais(u === 1 ? 11 : u, u === 1 ? 1 : 0, v), h).forEach((x, i) => { d[i] += x * pr(v) / q; }); } return { k: 'f' + u + h, d, ab: 0 }; };
  const parar = (t, D) => { if (t > 21) return -1; let e = D.d[5]; for (let i = 0; i < 5; i++) e += D.d[i] * (t > 17 + i ? 1 : t < 17 + i ? -1 : D.ab ? -1 : 0); return e; };
  const pedir = (t, m, D) => { const k = D.k + 'p' + t + m; if (vm[k] != null) return vm[k]; let e = 0; for (let v = 1; v < 11; v++) { const [a, b] = mais(t, m, v); e += pr(v) * (a > 21 ? -1 : Math.max(parar(a, D), a > 20 ? -2 : pedir(a, b, D))); } return (vm[k] = e); };
  const dobrar = (t, m, D) => { let e = 0; for (let v = 1; v < 11; v++) e += pr(v) * parar(mais(t, m, v)[0], D); return 2 * e; };
  const dividir = (v, D) => { const t0 = v === 1 ? 11 : v, m0 = v === 1 ? 1 : 0; let e = 0; for (let w = 1; w < 11; w++) { const [a, b] = mais(t0, m0, w); e += pr(w) * (v === 1 || a > 20 ? parar(a, D) : Math.max(parar(a, D), pedir(a, b, D), dobrar(a, b, D))); } return 2 * e; };
  // dois empates técnicos em que a tabela de quatro baralhos manda dobrar: ás e 2 contra 5, ás e 4 contra 4
  const justo = (z, D) => !D.ab && z.m && ((z.t === 13 && D.k[1] === '5') || (z.t === 15 && D.k[1] === '4'));
  // melhor jogada da mão m de p: { t: 'pede' | 'para' | 'dobra' | 'divide', v }
  function tabela(S, p) { const o = pode(S, p), h = S.pl[p].mao[S.ph.m], z = soma(h.c), D = contra(S), L = [['para', parar(z.t, D)], ['pede', pedir(z.t, z.m, D)]]; if (o.dobra) L.push(['dobra', dobrar(z.t, z.m, D) + (justo(z, D) ? 0.02 : 0)]); if (o.divide) L.push(['divide', dividir(va(h.c[0]), D)]); L.sort((a, b) => b[1] - a[1]); return { t: L[0][0], v: L[0][1], L }; }

  // ---------- Apostas dos bots ----------
  const dez = v => Math.floor(v / 10) * 10, cabe = (q, v) => Math.max(MIN, Math.min(dez(q.pt), dez(v)));
  function aposta(S, p, lv) {
    const q = S.pl[p]; if (lv === 1) { const r = rnd(S); return cabe(q, r < 0.03 ? q.pt : r < 0.3 && q.ua ? q.ua : pick(S, [10, 20, 50, 50, 100, 100, 150, 250])); }
    const O = alive(S).filter(x => x !== p).map(x => tem(S.pl[x])), // o que já foi apostado conta, para ninguém tirar vantagem de decidir depois
      M = Math.max(...O), m = Math.min(...O), fim = torneio(S) && O.length > 1 ? CORTE - 1 - (S.round - 1) % CORTE : rodadas(S) - S.round, alvo = torneio(S) && O.length > 1 ? m : M, falta = alvo - q.pt;
    if (lv === 2) { const f = 0.05 + rnd(S) * 0.08; return cabe(q, fim < 1 && falta >= 0 ? Math.max(q.pt * 0.25, falta * 0.8) : q.pt * f); }
    // nível 3: atrás no placar arrisca o que falta para passar; na frente, protege a vantagem
    if (fim < 1) { if (falta >= 0) return cabe(q, Math.max(falta + 20, q.pt * 0.4)); return cabe(q, -falta > alvo ? 10 : Math.min(-falta - 10, q.pt * 0.3)); }
    const passo = q.pt * (0.12 + rnd(S) * 0.06) * (O.length > 2 ? 1.5 : 1); if (falta >= 0) return cabe(q, Math.max(passo, Math.min(q.pt * 0.5, (falta + 30) / Math.min(2, fim)))); return cabe(q, Math.min(passo, Math.max(20, -falta * 0.4)));
  }

  const E = define({
    id: 'vinteum', n: 'Blackjack', ic: 'spade', min: 2, max: 7, tag: 'Chegue perto de 21 e vença a mesa', col: '#1f6b52',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Todos contra a mesa. Mais fichas no fim leva.', ic: 'spade' }, { k: 'torneio', n: 'Torneio', d: 'A cada 3 rodadas sai quem tem menos fichas.', ic: 'trophy' }, { k: 'aberto', n: 'Cartas abertas', d: 'A banca mostra as duas cartas, mas vence os empates, menos blackjack.', ic: 'eye' }],
    schema: [['Blackjack', [{ k: 'rod', l: 'Rodadas', o: [6, 10, 15], d: 10, f: 'n', h: 'No Torneio, a partida vai até sobrar uma pessoa.' }, { k: 'fi', l: 'Fichas no começo', o: [500, 1000, 2000], d: 1000, f: 'n' }, { k: 'mole', l: 'Banca pede no 17 mole', b: 1, d: 0, h: '17 mole é o que tem um ás valendo 11. Ligado, a mesa fica um pouco mais difícil.' }, { k: 'dica', l: 'Mostrar a melhor jogada', b: 1, d: 0, h: 'Marca o botão que a tabela básica recomenda. Bom para aprender.' }, ...COMMON(20)]]],
    presets: { padrao: { n: 'Padrão', d: '10 rodadas, 1000 fichas.', c: {} }, rapido: { n: 'Rapidinho', d: '6 rodadas, 500 fichas.', c: { rod: 6, fi: 500 } }, aula: { n: 'Aprendendo', d: 'Mostra a melhor jogada, sem relógio.', c: { rod: 6, dica: 1, timer: 0 } } },
    dur: { rod: e => e[2] ? 1500 : 750, dist: e => 700 + (e[1].length * 2 + 2) * 130, esp: 1300, turn: 160, carta: 620, para: 260, dob: 950, div: 1100, banca: e => 1000 + e[2].length * 620, paga: e => 2500 + e[1].length * 60, aj: 1300, sai: 1500, win: 1300, last: 1300 },
    create(S) { S.pl.forEach(q => { Object.assign(q, { pt: S.cfg.fi, ap: 0, mao: [], seg: 0, tt: 0, aj: 0, ua: 0, ini: 0 }); }); S.hands = S.pl.map(() => null); S.stock = { s: [], f: -1 }; S.round = 0; S.fora = 0; nova(S); },
    actors: S => S.ph.k === 'jg' ? [S.turn] : (S.ph.q || alive(S)).filter(p => !(p in S.ph.got)),
    act(S, p, a) {
      const q = S.pl[p], h = S.ph;
      if (h.k === 'ap') { const v = a.v; if (a.t === 'ra' && v === 0) { (S.H.ra = S.H.ra || {})[p] = 0; return; } if ((a.t !== 'ap' && a.t !== 'ra') || !Number.isInteger(v) || v < MIN || v % 10 || v > q.pt) return false; if (a.t === 'ra') { (S.H.ra = S.H.ra || {})[p] = v; return; } q.ap = q.ua = v; q.pt -= v; q.tt += v; h.got[p] = 1; if (!E.actors(S).length) distribui(S); return; }
      if (h.k === 'seg') { if (a.t !== 'seg') return false; h.got[p] = 1; if (a.x) { q.seg = q.ap / 2; q.pt -= q.seg; q.tt += q.seg; } if (!E.actors(S).length) { ev(S, 'segs', h.q.filter(x => S.pl[x].seg).map(x => [x, S.pl[x].seg])); espia(S); } return; }
      const o = pode(S, p), m = h.m, H = q.mao[m]; if (!['pede', 'para', 'dobra', 'divide'].includes(a.t) || !o[a.t]) return false; const fim = t => t > 21 ? 2 : t === 21 ? 1 : 0;
      if (a.t === 'para') { H.s = 1; ev(S, 'para', p, m); } else if (a.t === 'pede') { const c = tira(S); H.c.push(c); H.s = fim(soma(H.c).t); ev(S, 'carta', p, m, c, H.s); } else if (a.t === 'dobra') { const c = tira(S); q.pt -= H.ap; q.tt += H.ap; H.ap *= 2; H.d = 1; H.c.push(c); H.s = fim(soma(H.c).t) || 1; ev(S, 'dob', p, m, c, H.s); }
      else { const as = va(H.c[0]) === 1, n = { c: [H.c.pop(), tira(S)], ap: H.ap, s: 0, x: 1 }; H.c.push(tira(S)); H.x = 1; q.pt -= H.ap; q.tt += H.ap; [H, n].forEach(z => { z.s = as || soma(z.c).t === 21 ? 1 : 0; }); q.mao.splice(m + 1, 0, n); ev(S, 'div', p, m, H.c.slice(), n.c.slice()); }
      segue(S);
    },
    bot(S, p, lv) {
      const q = S.pl[p]; if (S.ph.k === 'ap') return { t: 'ap', v: aposta(S, p, lv) }; if (S.ph.k === 'seg') return { t: 'seg', x: rnd(S) < [0, 0.5, 0.2, 0][lv] ? 1 : 0 };
      const o = pode(S, p), z = soma(q.mao[S.ph.m].c); if (lv === 1) { if (o.divide && rnd(S) < 0.35) return { t: 'divide' }; if (o.dobra && z.t > 8 && z.t < 13 && rnd(S) < 0.3) return { t: 'dobra' }; return { t: z.t < 13 + ri(S, 5) ? 'pede' : 'para' }; }
      if (lv === 2 && rnd(S) < 0.14) return { t: z.t < 17 ? 'pede' : 'para' }; return { t: tabela(S, p).t };
    },
    auto(S, p) { const q = S.pl[p]; if (S.ph.k === 'ap') return { t: 'ap', v: Math.min(dez(q.pt), (S.H.ra && S.H.ra[p]) || Math.min(q.ua || 50, 50)) }; if (S.ph.k === 'seg') return { t: 'seg', x: 0 }; return { t: soma(q.mao[S.ph.m].c).t < 12 ? 'pede' : 'para' }; },
    score: (S, p) => S.pl[p].out ? S.pl[p].os - 100 : tem(S.pl[p]) + S.pl[p].tt / 1e7, think: S => S.ph.k === 'jg' ? 3500 : 6000,
  });
  Object.assign(E, {
    MIN, AJUDA, VEZES, CORTE, FICHAS, mudo: a => a.t === 'ra', va, soma, bj, pode, tem, naMesa, rodadas, tabela, botMs: S => (S.ph.k === 'jg' ? 650 + Math.random() * 650 : 600 + Math.random() * 1500) / S.cfg.speed, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: () => null,
    HOW: { fichas: 'Terminou com mais fichas', desempate: 'Empatou em fichas e tinha arriscado mais', tempo: 'Estava na frente quando o tempo acabou', sobrou: 'Foi quem sobrou na mesa', torneio: 'Sobreviveu a todos os cortes', empate: 'Mesma quantidade de fichas' },
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
