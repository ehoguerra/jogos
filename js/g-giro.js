/* Rolê — Roleta do Rolê: roda de um zero só (0 a 36), todos apostam ao mesmo tempo com fichas de brincadeira.
   Segredo: S.hands[p] = apostas de quem já confirmou, até a mesa fechar. Depois ficam públicas em S.um[p] (as últimas de cada um).
   S.H.ra[p] = fichas já postas e ainda não confirmadas (só no servidor): valem se o tempo acabar.
   Aposta = [código, valor]. Códigos: n17 número, x16-17 dupla, t16 trio que começa no 16, q16 quatro com o 16 no canto, s16 linha dupla, d1 a d3 dúzias, c1 a c3 colunas, v vermelho, p preto, i ímpar, e par, b 1 a 18, a 19 a 36. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, alive, win, COMMON } = C;
  const MIN = 10, AJUDA = 100, VEZES = 2, CORTE = 2, FICHAS = [10, 50, 100, 250], MAXA = 24;
  // ordem de verdade da roda, no sentido do relógio
  const RODA = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], VERM = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  const cor = n => !n ? 'z' : VERM.includes(n) ? 'v' : 'p', CORN = { z: 'verde', v: 'vermelho', p: 'preto' }, faixa = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), T36 = faixa(1, 36);
  // ---------- Todas as apostas que existem ----------
  const AP = {}; const poe = (id, n, nome, m) => { AP[id] = { n, m: m || 36 / n.length - 1, nome }; };
  for (let n = 0; n < 37; n++) poe('n' + n, [n], 'número ' + n); for (let n = 1; n < 37; n++) { if (n % 3) poe(`x${n}-${n + 1}`, [n, n + 1], `${n} e ${n + 1}`); if (n < 34) poe(`x${n}-${n + 3}`, [n, n + 3], `${n} e ${n + 3}`); if (n % 3 && n < 33) poe('q' + n, [n, n + 1, n + 3, n + 4], `${n}, ${n + 1}, ${n + 3} e ${n + 4}`); if (n % 3 === 1) { poe('t' + n, [n, n + 1, n + 2], `${n} a ${n + 2}`); if (n < 34) poe('s' + n, faixa(n, n + 5), `${n} a ${n + 5}`); } }
  [1, 2, 3].forEach(n => { poe('x0-' + n, [0, n], `0 e ${n}`); poe('d' + n, faixa(n * 12 - 11, n * 12), n + 'ª dúzia'); poe('c' + n, T36.filter(x => (x - n) % 3 === 0), n + 'ª coluna'); }); poe('q0', [0, 1, 2, 3], '0 a 3'); poe('v', VERM, 'vermelho'); poe('p', T36.filter(n => !VERM.includes(n)), 'preto'); poe('i', T36.filter(n => n % 2), 'ímpar'); poe('e', T36.filter(n => n % 2 === 0), 'par'); poe('b', faixa(1, 18), '1 a 18'); poe('a', faixa(19, 36), '19 a 36');
  // a mesa desenhada tem 6 números por fileira: dupla e quatro existem nas regras, mas não são oferecidos na tela nem usados pelos bots
  const naMesa = id => id[0] !== 'x' && id[0] !== 'q' && (id[0] !== 's' || id.slice(1) % 6 === 1), dentro = id => 'nxtqs'.includes(id[0]), total = b => b.reduce((s, x) => s + x[1], 0), raioDe = (S, n) => { const r = (S.raio || []).find(x => x[0] === n); return r ? r[1] : 1; };
  // quanto volta (aposta e prêmio) com o número n; raios multiplicam o prêmio das apostas de dentro
  const volta = (b, n, x = 1) => b.reduce((s, [id, v]) => s + (AP[id].n.includes(n) ? v * (1 + AP[id].m * (dentro(id) ? x : 1)) : 0), 0);
  const minimo = (S, p) => Math.min(S.cfg.min, S.pl[p].pt), rodadas = S => S.cfg.mode === 'eliminacao' ? CORTE * (S.pl.length - 1) : S.cfg.rod;

  // ---------- Rodada ----------
  function nova(S) { S.round++; S.H.ra = {}; S.hands = S.pl.map(() => null); S.raio = []; S.pl.forEach(q => { q.ap = 0; }); ev(S, 'rod', S.round); S.ph = { k: 'ap', sim: 1, got: {}, lim: S.cfg.timer }; }
  function gira(S) {
    const J = alive(S); S.um = S.hands; S.hands = S.pl.map(() => null); J.forEach(p => { const q = S.pl[p], t = total(S.um[p]); q.ap = t; q.pt -= t; q.tt += t; }); ev(S, 'mesa', S.um);
    if (S.cfg.mode === 'relampago') { S.raio = shuffle(S, faixa(0, 36)).slice(0, 1 + ri(S, 3)).map(n => [n, pick(S, [2, 2, 3, 3, 5])]); ev(S, 'raio', S.raio); }
    const n = ri(S, 37), x = raioDe(S, n); S.res = n; S.hist = S.hist.concat(n).slice(-12); ev(S, 'gira', n);
    ev(S, 'paga', n, x, J.map(p => { const q = S.pl[p], g = volta(S.um[p], n, x), d = g - q.ap; q.pt += g; q.ap = 0; q.mg = Math.max(q.mg, d); return [p, q.pt, g, d]; }));
    const saiu = [], sai = (p, por) => { const q = S.pl[p]; q.out = 1; q.os = ++S.fora; saiu.push(p); ev(S, 'sai', p, por); };
    if (S.cfg.mode === 'eliminacao' && S.round % CORTE === 0 && J.length > 1) { const L = J.map(p => [p, S.pl[p].pt, S.pl[p].tt, rnd(S)]).sort((a, b) => a[1] - b[1] || a[2] - b[2] || a[3] - b[3]); sai(L[0][0], L[0][1] === L[1][1] ? 2 : 1); }
    alive(S).forEach(p => { const q = S.pl[p]; if (q.pt >= MIN) return; if (q.aj < VEZES) { q.aj++; q.pt += AJUDA; ev(S, 'aj', p, q.aj); } else sai(p, 0); });
    const V = alive(S), el = S.cfg.mode === 'eliminacao'; if (V.length === 1) return win(S, V[0], el ? 'cortes' : 'sobrou'); if (!V.length) return win(S, saiu.sort((a, b) => S.pl[b].tt - S.pl[a].tt || b - a)[0], 'sobrou');
    if (S.last || (!el && S.round >= S.cfg.rod)) { const o = V.sort((a, b) => S.pl[b].pt - S.pl[a].pt || S.pl[b].tt - S.pl[a].tt), a = S.pl[o[0]], b = S.pl[o[1]], ig = a.pt === b.pt; if (ig && a.tt === b.tt) return win(S, -1, 'empate'); return win(S, o[0], S.last ? 'tempo' : ig ? 'desempate' : 'fichas'); } nova(S);
  }

  // ---------- Bots: cada um tem um jeito de apostar ----------
  const dez = v => Math.floor(v / 10) * 10, JEITO = ['cores', 'duzias', 'vizinhos', 'linhas', 'palpite'], FORA = [['v', 'p'], ['i', 'e'], ['b', 'a']], entre = (v, a, b) => Math.max(a, Math.min(b, v));
  // junta apostas repetidas e acerta os valores para caber no que a pessoa tem
  const fecha = (S, p, L) => { const q = S.pl[p], mn = minimo(S, p), o = {}; let t = 0; L.forEach(([id, v]) => { v = Math.max(MIN, dez(v)); v = Math.min(v, dez(q.pt) - t); if (v < MIN || (!o[id] && Object.keys(o).length >= MAXA)) return; o[id] = (o[id] || 0) + v; t += v; }); const k = Object.keys(o); if (t < mn) { const id = k[0] || 'v'; o[id] = (o[id] || 0) + mn - t; } return Object.entries(o); };
  // divide o valor t conforme o jeito do bot
  function espalha(S, q, t) {
    const j = JEITO[q.es], par = (n, f) => Array.from({ length: n }, (_, i) => [f(i), t / n]); if (t < 40 && j !== 'cores' && j !== 'duzias') return [[j === 'linhas' ? 's' + (1 + ri(S, 6) * 6) : 'n' + ri(S, 37), t]];
    if (j === 'cores') { const [a, b] = shuffle(S, FORA.slice()).map(x => pick(S, x)); return rnd(S) < 0.5 ? [[a, t]] : [[a, t * 0.6], [b, t * 0.4]]; } if (j === 'duzias') { const g = rnd(S) < 0.5 ? 'd' : 'c', x = ri(S, 3); return rnd(S) < 0.5 ? [[g + (x + 1), t]] : [[g + (x + 1), t / 2], [g + ((x + 1) % 3 + 1), t / 2]]; }
    if (j === 'vizinhos') { const c = ri(S, 37), n = t < 80 ? 3 : 5; return par(n, i => 'n' + RODA[(c + i - (n >> 1) + 37) % 37]); } if (j === 'linhas') { const n = t < 60 ? 1 : 2; if (rnd(S) < 0.5) { const L = shuffle(S, faixa(0, 5)); return par(n, i => 's' + (1 + L[i] * 6)); } const L = shuffle(S, faixa(0, 11)); return par(n + 1, i => 't' + (1 + L[i] * 3)); }
    const n = entre(Math.round(t / 30), 1, 6), L = shuffle(S, faixa(0, 36)); return par(n, i => 'n' + L[i]);
  }
  // aposta única que alcança o que falta com a maior chance possível
  function mira(S, q, falta) { const tipos = [[18, () => pick(S, pick(S, FORA))], [12, () => pick(S, ['d', 'c']) + (1 + ri(S, 3))], [6, () => 's' + (1 + ri(S, 6) * 6)], [3, () => 't' + (1 + ri(S, 12) * 3)], [1, () => 'n' + ri(S, 37)]]; for (const [k, f] of tipos) { const v = Math.ceil(falta / (36 / k - 1) / 10) * 10; if (v <= q.pt) return [[f(), Math.max(MIN, v)]]; } return [['n' + ri(S, 37), q.pt]]; }
  function aposta(S, p, lv) {
    const q = S.pl[p], mn = minimo(S, p); if (lv === 1) { const n = 1 + ri(S, 5), ids = Object.keys(AP).filter(naMesa).filter(k => k[0] !== 't'); return fecha(S, p, Array.from({ length: n }, () => [pick(S, ids), pick(S, [10, 20, 50, 50, 100])])); }
    const O = alive(S).filter(x => x !== p).map(x => S.pl[x].pt), M = Math.max(...O), m = Math.min(...O), el = S.cfg.mode === 'eliminacao' && O.length > 1, fim = el ? CORTE - 1 - (S.round - 1) % CORTE : rodadas(S) - S.round, falta = (el ? m : M) - q.pt;
    if (lv === 2) { if (fim < 1 && falta >= 0 && rnd(S) < 0.6) return fecha(S, p, espalha(S, q, Math.max(mn, q.pt * 0.4))); return fecha(S, p, espalha(S, q, Math.max(mn, q.pt * (0.06 + rnd(S) * 0.1) * (O.length > 3 ? 1.6 : 1)))); }
    // nível 3: na frente aposta o mínimo; atrás busca o que falta com a maior chance
    if (S.cfg.mode === 'relampago' && fim > 0) return fecha(S, p, espalha(S, { ...q, es: q.es < 2 ? 3 : q.es }, Math.max(mn, q.pt * (falta > 0 ? 0.2 : 0.1))));
    if (fim < 1) return fecha(S, p, falta >= 0 ? mira(S, q, falta + 30 + (O.length > 2 ? q.pt * 0.15 : 0)) : [[pick(S, pick(S, FORA)), -falta > (el ? m : M) ? mn : Math.max(mn, Math.min(-falta - 10, q.pt * 0.25))]]);
    if (falta >= 0) return fecha(S, p, fim < 3 ? mira(S, q, Math.max(falta + 60, q.pt * 0.2)) : espalha(S, q, Math.max(mn, Math.min(q.pt * 0.35, q.pt * 0.12 + falta * 0.5)))); return fecha(S, p, [[pick(S, pick(S, FORA)), Math.max(mn, Math.min(q.pt * 0.1, -falta * 0.3))]]);
  }

  const E = define({
    id: 'giro', n: 'Roleta do Rolê', ic: 'circle-notch', min: 2, max: 8, tag: 'Ponha as fichas e torça pela bolinha', col: '#8c2f45',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Mais fichas depois da última rodada leva.', ic: 'circle-notch' }, { k: 'eliminacao', n: 'Eliminação', d: 'A cada 2 rodadas sai quem tem menos fichas.', ic: 'skull' }, { k: 'relampago', n: 'Relâmpago', d: 'Raios caem em 1 a 3 números: eles pagam 2, 3 ou 5 vezes mais.', ic: 'lightning' }],
    schema: [['Roleta', [{ k: 'rod', l: 'Rodadas', o: [6, 8, 10, 15], d: 8, f: 'n', h: 'Na Eliminação, a partida vai até sobrar uma pessoa.' }, { k: 'fi', l: 'Fichas no começo', o: [500, 1000, 2000], d: 1000, f: 'n' }, { k: 'min', l: 'Aposta mínima da rodada', o: [10, 50, 100], d: 50, f: 'n', h: 'Quem tem menos que isso aposta tudo.' }, ...COMMON(60)]]],
    presets: { padrao: { n: 'Padrão', d: '8 rodadas, 1000 fichas.', c: {} }, rapido: { n: 'Rapidinha', d: '6 rodadas, 30 s para apostar.', c: { rod: 6, timer: 30 } }, alto: { n: 'Mesa alta', d: '2000 fichas, no mínimo 100 por rodada.', c: { fi: 2000, min: 100 } } },
    dur: { rod: 650, mesa: e => 1500 + e[1].filter(Boolean).length * 60, raio: e => 900 + e[1].length * 650, gira: 6900, paga: e => 2700 + e[3].length * 60, aj: 1300, sai: 1500, win: 1300, last: 1300 },
    create(S) { const J = shuffle(S, [0, 1, 2, 3, 4, ri(S, 5), ri(S, 5), ri(S, 5)]); S.pl.forEach((q, p) => { Object.assign(q, { pt: S.cfg.fi, ap: 0, tt: 0, aj: 0, mg: 0, es: J[p] }); }); S.um = S.pl.map(() => null); S.hist = []; S.res = -1; S.round = 0; S.fora = 0; nova(S); },
    act(S, p, a) {
      const b = a.b, q = S.pl[p], ra = a.t === 'ra'; if (S.ph.k !== 'ap' || (a.t !== 'ap' && !ra) || !Array.isArray(b) || (!b.length && !ra) || b.length > MAXA) return false; const us = {}; let t = 0;
      for (const x of b) { if (!Array.isArray(x) || typeof x[0] !== 'string' || !Object.prototype.hasOwnProperty.call(AP, x[0]) || us[x[0]] || !Number.isInteger(x[1]) || x[1] < MIN || x[1] % 10) return false; us[x[0]] = 1; t += x[1]; } if (t > q.pt || (t < minimo(S, p) && !ra)) return false; if (ra) { (S.H.ra = S.H.ra || {})[p] = b.map(x => [x[0], x[1]]); return; }
      S.hands[p] = b.map(x => [x[0], x[1]]); S.ph.got[p] = 1; if (!E.actors(S).length) gira(S);
    },
    bot: (S, p, lv) => ({ t: 'ap', b: aposta(S, p, lv) }),
    // tempo esgotado: vale o que já estava na mesa, completado até o mínimo
    auto(S, p) { const mn = minimo(S, p), b = ((S.H.ra && S.H.ra[p]) || []).map(x => x.slice()), t = total(b); if (!b.length) b.push([pick(S, ['v', 'p']), mn]); else if (t < mn) b[0][1] += mn - t; return { t: 'ap', b }; },
    score: (S, p) => S.pl[p].out ? S.pl[p].os - 100 : S.pl[p].pt + S.pl[p].ap + S.pl[p].tt / 1e7, think: () => 14000,
  });
  Object.assign(E, {
    MIN, AJUDA, VEZES, CORTE, FICHAS, MAXA, mudo: a => a.t === 'ra', RODA, AP, CORN, cor, naMesa, dentro, total, volta, minimo, rodadas, botMs: S => (1500 + Math.random() * 3500) / S.cfg.speed, hide: S => ({ h: S.hands }), unhide: (S, x) => { S.hands = x.h; }, peek: (S, p) => S.hands[p],
    HOW: { fichas: 'Terminou com mais fichas', desempate: 'Empatou em fichas e tinha arriscado mais', tempo: 'Estava na frente quando o tempo acabou', sobrou: 'Foi quem sobrou na mesa', cortes: 'Sobreviveu a todos os cortes', empate: 'Mesma quantidade de fichas' },
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
