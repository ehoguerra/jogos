/* Rolê — Cano Duplo (duelo de espingarda com itens) e Botão Vermelho (salas de armadilha com escolha secreta).
   Segredos: a ordem dos cartuchos fica em S.stock; o que cada um sabe ou escolheu fica em S.hands. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, pick, shuffle, ev, alive, win, side, teams, COMMON } = C;
  const outros = (S, p) => { const n = S.pl.length, o = []; for (let k = 1; k < n; k++) { const q = (p + k) % n; if (!S.pl[q].out) o.push(q); } return o; }, rival = (S, p) => outros(S, p).filter(q => side(S, q) !== side(S, p)), lados = S => new Set(alive(S).map(p => side(S, p))).size;

  // ====================== CANO DUPLO ======================
  // itens: [nome, o que faz, ícone, precisa de alvo]
  const IT = [['Lupa', 'Mostra só para você o cartucho que está no cano.', 'magnifying-glass-plus', 0], ['Refri', 'Joga fora o cartucho do cano, à vista de todos.', 'beer-bottle', 0], ['Serrote', 'O próximo tiro tira 2 vidas.', 'saw', 0], ['Algema', 'A pessoa perde a próxima vez dela.', 'lock-simple', 1], ['Curativo', 'Recupera 1 vida.', 'bandaids', 0], ['Telefone', 'Uma voz conta como é um dos próximos cartuchos.', 'phone-call', 0], ['Inversor', 'Troca o cartucho do cano: cheio vira vazio e vazio vira cheio.', 'arrows-clockwise', 0], ['Ímã', 'Puxa um item de alguém para você.', 'magnet', 1]];
  function carga(S) {
    S.cg++; S.round = S.cg; const n = 2 + ri(S, Math.min(7, 3 + alive(S).length)), q = Math.max(1, Math.min(n - 1, Math.round(n * (0.35 + rnd(S) * 0.25)))); S.stock = { m: shuffle(S, Array.from({ length: n }, (_, i) => i < q ? 1 : 0)) }; S.rs = n; S.q = q; S.i0 = 0; S.se = 0; S.iv = 0; S.hands = S.pl.map(() => []); ev(S, 'carga', n, q, S.cg);
    if (S.cfg.mode !== 'seco') { const sub = S.cg >= S.cfg.sub, W = [3, 3, 2, S.pl.length > 2 ? 2 : 3, sub ? 0 : 2, 2, 2, 2], T = W.reduce((a, b) => a + b, 0), g = alive(S).map(p => { const L = []; for (let i = 0; i < S.cfg.its && S.pl[p].it.length + L.length < 6; i++) { let r = ri(S, T), k = 0; while (r >= W[k]) r -= W[k++]; L.push(k); } S.pl[p].it.push(...L); return [p, L]; }); ev(S, 'itens', g); }
  }
  const sabe = (S, p) => { const e = (S.hands[p] || []).find(x => x[0] === S.i0); return e ? e[1] : -1; };
  function tira(S) { const v = S.stock.m.shift(); S.i0++; S.rs--; S.q -= S.iv ? 1 - v : v; S.iv = 0; return v; }
  function vez(S, p) { // próxima pessoa: pula quem está algemado
    let q = p; for (let k = 0; k < S.pl.length * 2; k++) { q = outros(S, q)[0]; if (q == null) break; if (S.pl[q].al === 1) { S.pl[q].al = 2; ev(S, 'pula', q); continue; } break; } S.turn = q; if (S.pl[q].al === 2) S.pl[q].al = 0; ev(S, 'turn', q); S.ph = { k: 'cano' };
  }
  function acaba(S) { if (lados(S) < 2) { win(S, alive(S)[0], 'ultimo'); return true; } return false; }
  function resto(S, p, same) { if (acaba(S)) return; if (S.last) { const v = q => S.pl[q].out ? -1 : S.pl[q].hp * 10 + S.pl[q].it.length, r = S.pl.map((_, q) => q).sort((a, b) => v(b) - v(a)); return win(S, v(r[0]) === v(r[1]) ? -1 : r[0], 'tempo'); } if (!S.rs) carga(S); if (same && !S.pl[p].out) { ev(S, 'turn', p); S.ph = { k: 'cano' }; } else vez(S, p); }
  const CANO = define({
    id: 'cano', n: 'Cano Duplo', ic: 'crosshair', min: 2, max: 6, tag: 'Espingarda, cartucho cheio ou vazio e itens na mesa', col: '#5a3a2a',
    modes: [{ k: 'itens', n: 'Com itens', d: 'Lupa, serrote, algema, ímã… cada carga traz itens novos.', ic: 'magnifying-glass-plus' }, { k: 'seco', n: 'No seco', d: 'Sem itens. Só conta, coragem e sorte.', ic: 'skull' }, { k: 'duplas', n: 'Times', d: 'Dois times, com itens. Vence o último time em pé.', ic: 'users-three' }],
    schema: [['Cano', [{ k: 'vid', l: 'Vidas de cada um', o: [2, 3, 4, 5, 6], d: 4, f: 'n' }, { k: 'its', l: 'Itens por carga', o: [1, 2, 3, 4], d: 2, f: 'n' }, { k: 'sub', l: 'Morte súbita', o: [5, 7, 10, 99], d: 7, f: 'subc', h: 'A partir dessa carga todo tiro tira 2 vidas e não vem mais curativo.' }, ...COMMON(30)]]],
    presets: { padrao: { n: 'Padrão', d: '4 vidas, 2 itens por carga.', c: {} }, rapido: { n: 'Rapidinho', d: '2 vidas e morte súbita cedo.', c: { vid: 2, sub: 5 } }, farto: { n: 'Mesa farta', d: '5 vidas, 4 itens por carga.', c: { vid: 5, its: 4 } } },
    dur: { carga: 2600, itens: 900, turn: 160, tiro: e => e[3] ? 2300 : 1900, usa: e => [700, 1300, 700, 900, 700, 800, 900, 900][e[2]], pula: 800, fora: 900, win: 1300, last: 1300 },
    create(S) { S.tm = S.cfg.mode === 'duplas' ? teams(S, 'metade') : null; S.pl.forEach(q => { q.hp = S.cfg.vid; q.it = []; q.al = 0; }); S.cg = 0; S.fr = 0; carga(S); S.turn = ri(S, S.pl.length); ev(S, 'turn', S.turn); S.ph = { k: 'cano' }; },
    act(S, p, a) {
      const q = S.pl[p];
      if (a.t === 'ti') {
        const o = a.o; if (!Number.isInteger(o) || !S.pl[o] || S.pl[o].out || (o !== p && side(S, o) === side(S, p))) return false; const v = tira(S), d = v ? (S.se || S.cg >= S.cfg.sub ? 2 : 1) : 0; S.se = 0; S.pl[o].hp = Math.max(0, S.pl[o].hp - d); ev(S, 'tiro', p, o, d, S.rs, S.q);
        if (S.pl[o].hp <= 0) { S.pl[o].out = 1; S.pl[o].o = ++S.fr; S.pl[o].it = []; ev(S, 'fora', o); } return resto(S, p, o === p && !v);
      }
      if (a.t !== 'it' || !Number.isInteger(a.i) || q.it[a.i] == null) return false; const k = q.it[a.i], o = a.o, al = IT[k][3]; if (al && (!Number.isInteger(o) || !rival(S, p).includes(o))) return false;
      if ((k === 2 && S.se) || (k === 4 && q.hp >= S.cfg.vid) || (k === 3 && S.pl[o].al) || (k === 7 && !S.pl[o].it.length) || (k === 0 && sabe(S, p) >= 0) || (k === 5 && S.rs < 2)) return false; q.it.splice(a.i, 1); let x = -1;
      if (k === 0) S.hands[p].push([S.i0, S.stock.m[0]]); if (k === 1) x = tira(S); if (k === 2) S.se = 1; if (k === 3) S.pl[o].al = 1; if (k === 4) q.hp++; if (k === 5) { const j = 1 + ri(S, S.rs - 1), id = S.i0 + j; if (!S.hands[p].some(e => e[0] === id)) S.hands[p].push([id, S.stock.m[j]]); }
      if (k === 6) { const v = S.stock.m[0] = 1 - S.stock.m[0]; S.hands.forEach(h => h.forEach(e => { if (e[0] === S.i0) e[1] = v; })); S.iv = 1 - S.iv; } // S.q é público: conta os cheios como foram carregados, sem entregar a inversão
      if (k === 7) { const L = S.pl[o].it, j = ri(S, L.length); x = L.splice(j, 1)[0]; q.it.push(x); }
      ev(S, 'usa', p, k, al ? o : -1, x, S.rs, S.q); if (!S.rs) { carga(S); ev(S, 'turn', p); } S.ph = { k: 'cano' };
    },
    bot(S, p, lv) {
      const q = S.pl[p], it = q.it, R = rival(S, p), i = k => it.indexOf(k), k0 = sabe(S, p), P0 = S.q / S.rs, P = k0 >= 0 ? k0 : S.iv ? 1 - P0 : P0, alvo = R.slice().sort((a, b) => S.pl[a].hp - S.pl[b].hp || S.pl[b].it.length - S.pl[a].it.length)[0], dano = S.cg >= S.cfg.sub ? 2 : 1, usa = (k, o) => ({ t: 'it', i: i(k), o });
      if (lv > 1 || rnd(S) < 0.4) {
        if (i(4) >= 0 && q.hp < S.cfg.vid) return usa(4); if (i(7) >= 0) { const o = R.filter(x => S.pl[x].it.length).sort((a, b) => S.pl[b].it.length - S.pl[a].it.length)[0]; if (o != null) return usa(7, o); }
        if (i(0) >= 0 && k0 < 0 && P > 0 && P < 1) return usa(0); if (i(5) >= 0 && S.rs > 2 && rnd(S) < 0.6) return usa(5);
        if (i(6) >= 0 && (k0 === 0 || (k0 < 0 && P < 0.35))) return usa(6); if (i(3) >= 0 && !S.pl[alvo].al && S.rs > 1 && (P > 0.4 || S.rs > 3)) return usa(3, alvo);
        if (i(2) >= 0 && !S.se && P > (lv > 2 ? 0.7 : 0.55) && S.pl[alvo].hp > dano) return usa(2); if (i(1) >= 0 && k0 < 0 && P >= 0.35 && P <= 0.65 && S.rs > 1) return usa(1);
      }
      const eu = P <= 0 ? 1 : P < [0, 0.5, 0.36, 0.3][lv] && !S.se && q.hp > dano; return { t: 'ti', o: eu ? p : lv === 1 ? pick(S, R) : alvo };
    },
    auto: (S, p) => ({ t: 'ti', o: rival(S, p)[0] }), score: (S, p) => S.pl[p].out ? S.pl[p].o - 100 : S.pl[p].hp * 100 + S.pl[p].it.length, think: () => 5000,
  });
  Object.assign(CANO, { IT, rival, outros, sabe, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { ultimo: 'Foi quem sobrou em pé', tempo: 'Estava mais inteiro quando o tempo acabou' } });

  // ====================== BOTÃO VERMELHO ======================
  // cada sala: nome, regra, ícone, mínimo de gente, opções(S), quem perde(S, escolhas) → [p...]
  const cnt = (g, v) => Object.values(g).filter(x => x === v).length, seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const SALA = {
    portas: { n: 'Portas', ic: 'door', min: 2, d: 'Escolha uma porta. Porta com mais de uma pessoa trava e pega todo mundo. E uma delas está armada.', o: S => seq(0, alive(S).length), armar: S => ({ x: ri(S, alive(S).length + 1) }), perde: (S, g, x) => alive(S).filter(p => g[p] === x.x || cnt(g, g[p]) > 1), bot: S => ri(S, alive(S).length + 1) },
    botao: { n: 'O botão', ic: 'warning', min: 3, d: 'Se só uma pessoa apertar, as outras perdem vida. Se duas ou mais apertarem, elas é que perdem. Se ninguém apertar, todos perdem.', o: () => [0, 1], perde: (S, g) => { const k = cnt(g, 1), A = alive(S); return k === 0 ? A : k === 1 ? A.filter(p => g[p] === 0) : A.filter(p => g[p] === 1); }, bot: S => rnd(S) < 1.25 / alive(S).length ? 1 : 0 },
    media: { n: 'Dois terços', ic: 'calculator', min: 3, d: 'Escolha de 0 a 20. O alvo é dois terços da média de todos. Quem ficar mais longe perde.', o: () => seq(0, 20), alvo: (S, g) => { const v = Object.values(g); return Math.round(v.reduce((a, b) => a + b, 0) / v.length * 20 / 3) / 10; }, perde: (S, g) => { const t = SALA.media.alvo(S, g), A = alive(S), D = p => Math.abs(g[p] - t), m = Math.max(...A.map(D)); return A.every(p => D(p) === m) ? [] : A.filter(p => D(p) === m); }, bot: (S, p, lv) => Math.max(0, Math.min(20, Math.round([0, 11, 7, 5][lv] * (0.6 + rnd(S) * 0.8)))) },
    cofre: { n: 'Cofre', ic: 'coins', min: 2, d: S => `Pegue de 1 a 3 barras. Passou de ${SALA.cofre.lim(S)} no total, o alarme pega quem pegou mais. Se não passar, perde quem pegou menos.`, lim: S => Math.round(alive(S).length * 1.75), o: () => [1, 2, 3], perde: (S, g) => { const A = alive(S), v = A.map(p => g[p]), t = v.reduce((a, b) => a + b, 0), m = t > SALA.cofre.lim(S) ? Math.max(...v) : Math.min(...v); return t <= SALA.cofre.lim(S) && v.every(x => x === m) ? [] : A.filter(p => g[p] === m); }, bot: S => { const r = rnd(S); return r < 0.3 ? 1 : r < 0.78 ? 2 : 3; } },
    elevador: { n: 'Elevador', ic: 'sign-out', min: 3, d: S => `O elevador aguenta ${SALA.elevador.lim(S)}. Se entrar mais gente, ele cai com todos. Se não lotar demais, perde quem ficou de fora.`, lim: S => Math.ceil(alive(S).length / 2), o: () => [0, 1], perde: (S, g) => { const A = alive(S), v = cnt(g, 1) > SALA.elevador.lim(S) ? 1 : 0; return A.filter(p => g[p] === v); }, bot: S => rnd(S) < 0.5 ? 1 : 0 },
    fio: { n: 'Corte o fio', ic: 'lightning', min: 2, inf: 1, d: 'Um dos fios explode. Só uma pessoa sabe qual, e ela pode mentir. Se ninguém cortar o fio errado, quem perde é ela.', o: S => { const n = alive(S).length; return seq(0, n < 3 ? 1 : n < 5 ? 2 : 3); }, armar: S => ({ x: ri(S, SALA.fio.o(S).length), i: pick(S, alive(S)) }), perde: (S, g, x) => { const L = alive(S).filter(p => p !== x.i && g[p] === x.x); return L.length ? L : [x.i]; }, bot: (S, p, lv) => { const O = SALA.fio.o(S), c = S.ph.dz; if (O.length === 2) return ri(S, 2); return rnd(S) < 0.45 ? c : pick(S, O.filter(v => v !== c)); } },
    abismo: { n: 'Abismo', ic: 'path', min: 2, d: 'Ande de 1 a 5 passos no escuro. O chão acaba em algum lugar entre o 3º e o 6º. Cai quem passar, e perde também quem andar menos.', o: () => [1, 2, 3, 4, 5], armar: S => ({ x: 3 + ri(S, 4) }), perde: (S, g, x) => { const A = alive(S), F = A.filter(p => g[p] >= x.x), m = Math.min(...A.map(p => g[p])); return A.every(p => g[p] === m) ? F : A.filter(p => g[p] >= x.x || g[p] === m); }, bot: S => [2, 2, 3, 3, 3, 4, 4, 5][ri(S, 8)] },
  }, SK = Object.keys(SALA);
  function sala(S) {
    S.sl++; S.round = S.sl; const n = alive(S).length, L = SK.filter(k => SALA[k].min <= n); let B = (S.H.sb || []).filter(k => L.includes(k)); if (!B.length) B = shuffle(S, L.filter(k => k !== S.sk || L.length < 2)); const k = B.pop(); S.H.sb = B; S.sk = k; S.pw = S.cfg.mode === 'pontos' ? 1 : S.sl >= S.cfg.dob ? 2 : 1; S.ar = null; S.hands = S.pl.map(() => null); S.stock = SALA[k].armar ? SALA[k].armar(S) : {}; ev(S, 'sala', S.sl, k, S.pw);
    if (k === 'fio') { const i = S.stock.i; S.hands[i] = { x: S.stock.x }; S.turn = i; S.inf = i; ev(S, 'inf', i); S.ph = { k: 'dz', lim: 20 }; return; } S.inf = -1; escolhe(S);
  }
  const escolhe = (S, dz) => { S.ph = { k: 'bt', sim: 1, got: {}, lim: S.cfg.mode === 'panico' ? 8 : S.cfg.tmp }; if (dz != null) { S.ph.dz = dz; S.ph.got[S.inf] = 1; } };
  function abre(S) {
    const g = {}, A = alive(S), sl = SALA[S.sk], x = S.stock; A.forEach(p => { if (p !== S.inf) g[p] = S.hands[p].c; }); let L = sl.perde(S, g, x); const pts = S.cfg.mode === 'pontos'; ev(S, 'abre', S.sk, g, L, { ...x, a: sl.alvo ? sl.alvo(S, g) : null, l: sl.lim ? sl.lim(S) : null }, S.pw); S.inf = -1;
    if (pts) { A.forEach(p => { if (!L.includes(p)) S.pl[p].pt++; }); if (S.sl >= S.cfg.rod || S.last) { const v = S.pl.map(q => q.pt), m = Math.max(...v), w = v.map((y, i) => y === m ? i : -1).filter(i => i >= 0); if (w.length > 1 && S.sl < S.cfg.rod + 5 && !S.last) return sala(S); return win(S, w.length > 1 ? -1 : w[0], 'pontos'); } return sala(S); }
    if (L.length === A.length && A.every(p => S.pl[p].hp <= S.pw)) { ev(S, 'todos'); if (++S.td > 4) return win(S, -1, 'empate'); L = []; } L.forEach(p => { const q = S.pl[p]; q.hp = Math.max(0, q.hp - S.pw); if (!q.hp) { q.out = 1; q.o = S.sl; ev(S, 'fora', p); } }); const V = alive(S); if (V.length < 2) return win(S, V[0], 'ultimo');
    if (S.last) { const m = Math.max(...V.map(p => S.pl[p].hp)), w = V.filter(p => S.pl[p].hp === m); return win(S, w.length > 1 ? -1 : w[0], 'tempo'); } sala(S);
  }
  const BOTAO = define({
    id: 'botao', n: 'Botão Vermelho', ic: 'warning', min: 2, max: 8, tag: 'Salas de armadilha: todo mundo escolhe em segredo', col: '#b0222d',
    modes: [{ k: 'mortal', n: 'Mortal', d: 'Cada sala tira vidas. O último vivo vence.', ic: 'skull' }, { k: 'pontos', n: 'Por pontos', d: 'Ninguém sai. Escapou da sala, ganhou 1 ponto.', ic: 'star' }, { k: 'panico', n: 'Pânico', d: 'Oito segundos para decidir em cada sala.', ic: 'timer' }],
    schema: [['Salas', [{ k: 'vid', l: 'Vidas', o: [2, 3, 4, 5], d: 3, f: 'n' }, { k: 'rod', l: 'Salas (Por pontos)', o: [5, 8, 10, 15], d: 8, f: 'n' }, { k: 'tmp', l: 'Tempo para escolher', o: [10, 15, 20, 30, 45], d: 20, f: 's' }, { k: 'dob', l: 'Dano em dobro', o: [4, 6, 8, 99], d: 6, f: 'subs', h: 'A partir dessa sala, cada erro custa 2 vidas.' }, ...COMMON(0).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Padrão', d: '3 vidas, dano em dobro na sala 6.', c: {} }, curto: { n: 'Curto', d: '2 vidas e dano em dobro logo.', c: { vid: 2, dob: 4 } }, longo: { n: 'Prédio inteiro', d: '5 vidas e 30 s para pensar.', c: { vid: 5, dob: 8, tmp: 30 } } },
    dur: { sala: 1900, inf: 900, diz: 1500, abre: 5200, todos: 1500, fora: 900, win: 1300, last: 1300 },
    create(S) { S.cfg.timer = 0; S.pl.forEach(q => { q.hp = S.cfg.vid; q.pt = 0; }); S.sl = 0; S.td = 0; S.sk = ''; sala(S); },
    actors: S => S.ph.k === 'dz' ? [S.inf] : alive(S).filter(p => !(p in S.ph.got)),
    act(S, p, a) {
      if (S.ph.k === 'dz') { if (a.t !== 'dz' || !SALA.fio.o(S).includes(a.c)) return false; ev(S, 'diz', p, a.c); return escolhe(S, a.c); }
      if (a.t !== 'bt' || !SALA[S.sk].o(S).includes(a.c)) return false; S.hands[p] = { c: a.c }; S.ph.got[p] = 1; if (!BOTAO.actors(S).length) abre(S);
    },
    bot(S, p, lv) { if (S.ph.k === 'dz') { const x = S.stock.x, O = SALA.fio.o(S); return { t: 'dz', c: rnd(S) < 0.45 ? x : pick(S, O.filter(v => v !== x)) }; } return { t: 'bt', c: SALA[S.sk].bot(S, p, lv) }; },
    auto: (S, p) => S.ph.k === 'dz' ? { t: 'dz', c: pick(S, SALA.fio.o(S)) } : { t: 'bt', c: pick(S, SALA[S.sk].o(S)) }, score: (S, p) => S.cfg.mode === 'pontos' ? S.pl[p].pt : S.pl[p].out ? S.pl[p].o - 100 : S.pl[p].hp * 100, think: () => 6000,
  });
  Object.assign(BOTAO, { SALA, SK, desc: S => typeof SALA[S.sk].d === 'function' ? SALA[S.sk].d(S) : SALA[S.sk].d, hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; }, peek: (S, p) => S.hands[p], HOW: { ultimo: 'Foi quem sobrou no prédio', pontos: 'Escapou de mais salas', tempo: 'Tinha mais vidas no fim', empate: 'Ninguém conseguiu sair' } });
  if (N_) module.exports = { CANO, BOTAO };
})(typeof self !== 'undefined' ? self : this);
