/* Rolê Magnata — motor de regras. Puro: sem DOM, sem relógio.
   O mesmo arquivo roda no navegador (dono da sala) e no servidor Node. */
(function (root) {
  'use strict';
  const M = (typeof module !== 'undefined' && module.exports) ? require('./maps.js') : root.RMMaps, Core = (typeof module !== 'undefined' && module.exports) ? require('./core.js') : root.RMCore;
  // tabuleiro da partida: S.B = { N casas, P por lado, L casas, GROUPS, RESORTS, SIDES, PROPS, PRICE }
  const COST = [0, 1, 0.7, 0.9, 1.3];          // custo de cada nível, em múltiplos do preço
  const RENT = [0, 0.65, 2.1, 4.2, 7.2];        // aluguel por nível
  const RESORT_RENT = [0, 70, 140, 260, 420];
  const SEAT = [0, 0, 0.17, 0.13, 0.13, 0.14, 0.15, 0.12, 0.1]; // compensação por posição (fração do caixa), calibrada em simulação
  const SEATM = { elim: 0.45, meta: 0.75, caos: 1.75 }, INFL = 4, AUTO_D = [0, 0, 2, 2, 2, 1, 1, 1, 1];
  const EVENTS = ['salario', 'feriado', 'obras', 'temporal', 'boom', 'chuva', 'rateio', 'relampago'];
  const GAMES = ['quiz', 'reflexo', 'memoria', 'mira', 'conta', 'toque', 'ordem', 'cores', 'crono', 'intruso'];
  const CARDS = { ganha: 3, perde: 2, aniver: 2, start: 1, jail: 1, fly: 2, volta: 1, obra: 2, justica: 1, passe: 2, meia: 2, livre: 2, apagao: 2, rebaixa: 2 };
  const SPECS = ['sorte', 'desafio', 'roda', 'leilao', 'atalho', 'imposto', 'vazio'];
  const WHEEL = ['m100', 'm200', 'meia', 'obra', 'm300', 'again', 'm150', 'passe'];

  // ---------- Modos ----------
  const MODES = [
    { k: 'normal', n: 'Clássico', d: 'Cada um por si. Quebre, domine ou termine mais rico.', ic: 'crown-simple' },
    { k: 'dupla', n: 'Duplas', d: 'Parceiro não paga aluguel, constrói na sua casa e as cores somam.', ic: 'users-three' },
    { k: 'elim', n: 'Eliminação', d: 'De tempos em tempos, o mais pobre sai do jogo.', ic: 'skull' },
    { k: 'meta', n: 'Corrida do milhão', d: 'Vence quem bater a meta de patrimônio primeiro.', ic: 'flag-checkered' },
    { k: 'caos', n: 'Caos', d: 'Toda rodada uma regra maluca muda o jogo.', ic: 'sparkle' },
    { k: 'chefe', n: 'Contra o chefão', d: 'Todos juntos contra um bot muito rico que joga mais vezes.', ic: 'robot' },
  ];
  // regras do modo Caos
  const CHAOS = {
    re: ['Marcha a ré', 'Nesta rodada todo mundo anda para trás.', 'arrow-left'], dobro: ['Tênis turbinado', 'O resultado dos dados vale em dobro.', 'lightning'], troca: ['Dança das cadeiras', 'Todo mundo trocou de lugar no tabuleiro.', 'arrows-clockwise'],
    livre: ['Aluguel liberado', 'Ninguém paga aluguel nesta rodada.', 'gift'], triplo: ['Aluguel triplo', 'Todo aluguel vale por três. Cuidado onde pisa.', 'fire'], metade: ['Liquidação', 'Comprar e construir custa metade.', 'percent'],
    robin: ['Robin Hood', 'O aluguel vai para o jogador mais pobre, não para o dono.', 'hand-coins'], gira: ['Passa adiante', 'Cada um entregou uma casa sorteada para o vizinho.', 'arrow-right'], moedas: ['Chuva de dinheiro', 'Sacos de moedas espalhados pelo tabuleiro.', 'coins'],
    vez2: ['Rodada dobrada', 'Todo mundo joga duas vezes.', 'dice-five'], prova: ['Prova relâmpago', 'Começa com um desafio para todos.', 'timer'],
  };
  const BOSS_T = [0, 0, 1, 1, 2, 3, 3, 4, 4], BOSS_C = [0, 0, 0.85, 2.6, 3.7, 4.4, 7.6, 10.5, 12.5], BOSS_D = { 1: 0.6, 2: 1, 3: 1.6 };

  // ---------- Configuração (o formulário da tela é gerado a partir daqui) ----------
  const SCHEMA = [
    ['Modo de jogo', [
      { k: 'times', l: 'Times (modo Duplas)', o: ['duo', 'metade'], d: 'duo', f: 'tms', h: 'Com 6 ou 8 pessoas dá para jogar em pares ou em dois times.' },
      { k: 'elimK', l: 'Eliminar a cada (modo Eliminação)', o: ['a', 1, 2, 3], d: 'a', f: 'rk', h: 'Auto: toda rodada com 6 ou mais, a cada 2 ou 3 com menos gente.' },
      { k: 'goal', l: 'Meta de patrimônio (Corrida)', o: [3500, 5000, 7000, 10000], d: 5000, f: 'm' },
      { k: 'boss', l: 'Força do chefão', o: [1, 2, 3], d: 2, f: 'bot' },
    ]],
    ['Tamanho e duração', [
      { k: 'size', l: 'Casas no tabuleiro', o: [32, 40, 48], d: 40, f: 'n', h: '32 para 2 ou 3 pessoas, 40 para qualquer mesa, 48 para mesa cheia e partida longa.' },
      { k: 'clock', l: 'Duração da partida', o: [0, 5, 8, 10, 15, 20, 30, 45], d: 10, f: 'min', h: 'Quando o relógio zera, a rodada em andamento termina e vence o maior patrimônio.' },
    ]],
    ['Dinheiro', [
      { k: 'draft', l: 'Largada com casas', o: ['a', 0, 1, 2, 3], d: 'a', f: 'dr', h: 'Cada jogador já começa dono de algumas casas sorteadas, com valor compensado. Auto: 2 casas, ou 1 com 5 jogadores ou mais.' },
      { k: 'cash', l: 'Dinheiro inicial', o: [1000, 1500, 2000, 2500, 3000, 4000], d: 2000, f: 'm' },
      { k: 'salary', l: 'Salário na Partida', o: [0, 100, 200, 300, 450, 600], d: 200, f: 'm' },
      { k: 'price', l: 'Preços', o: [60, 80, 100, 125, 150], d: 100, f: '%' },
      { k: 'rent', l: 'Aluguéis', o: [50, 75, 100, 125, 150, 200], d: 100, f: '%' },
      { k: 'mono', l: 'Cor completa multiplica o aluguel', o: [1, 1.5, 2, 3], d: 2, f: 'x' },
      { k: 'sell', l: 'Banco recompra por', o: [40, 50, 60, 80, 100], d: 50, f: '%' },
    ]],
    ['Construção e compra', [
      { k: 'first', l: 'Nível máximo na 1ª volta', o: [1, 2, 3], d: 2, f: 'n' },
      { k: 'take', l: 'Compra forçada de rivais', o: [0, 1.5, 2, 3], d: 2, f: 'xo', h: 'Depois de pagar o aluguel, dá para comprar a casa do rival por este múltiplo. Marco (nível 4) não pode ser tomado.' },
      { k: 'fest', l: 'Festival multiplica até', o: [2, 3, 4, 6, 8], d: 5, f: 'x', oo: [2, 3, 4, 5, 6, 8] },
    ]],
    ['Dados e movimento', [
      { k: 'dice', l: 'Tipo de dado', o: ['eq', 'puro'], d: 'eq', f: 'dice', h: 'Equilibrado: cada jogador sorteia de um saco próprio com as combinações, então ninguém passa a partida só com azar.' },
      { k: 'aim', l: 'Controle da força', o: [0, 25, 40, 60], d: 40, f: '%o', h: 'Segure o botão e solte na zona baixa, média ou alta. É a chance de o resultado cair nela.' },
      { k: 'dbl', l: 'Dobradinha joga de novo', b: 1, d: 1 },
      { k: 'jail', l: 'Rodadas preso', o: [1, 2, 3], d: 3, f: 'n' },
      { k: 'jfee', l: 'Multa para sair', o: [50, 100, 200, 300], d: 150, f: 'm' },
      { k: 'flyc', l: 'Taxa da viagem', o: [0, 50, 100, 200], d: 50, f: 'm' },
    ]],
    ['Vitória e ritmo', [
      { k: 'rounds', l: 'Limite de rodadas', o: [0, 6, 8, 10, 12, 15, 20, 30], d: 0, f: 'no', h: 'Pode somar com o relógio: vale o que acabar primeiro.' },
      { k: 'infl', l: 'Inflação do aluguel', o: [0, 10, 15, 25, 40], d: 25, f: '%o', h: 'A partir da 4ª rodada os aluguéis sobem isto a cada rodada. Impede partida sem fim.' },
      { k: 'timer', l: 'Tempo por decisão', o: [6, 8, 10, 12, 15, 20, 30, 0], d: 12, f: 's' },
      { k: 'speed', l: 'Velocidade das animações', o: [0.75, 1, 1.5, 2], d: 1, f: 'x' },
      { k: 'wTri', l: 'Vitória das cores (3 completas, ou 2 com 5+ jogadores)', b: 1, d: 1 },
      { k: 'wLine', l: 'Vitória de linha (um lado inteiro)', b: 1, d: 1 },
      { k: 'wRes', l: 'Vitória dos passeios (os 4, ou 3 com 5+ jogadores)', b: 1, d: 1 },
    ]],
    ['Justiça', [
      { k: 'seat', l: 'Compensar ordem de jogada', b: 1, d: 1, h: 'Quem joga depois começa com um pouco mais de dinheiro.' },
      { k: 'help', l: 'Ajuda ao último colocado', b: 1, d: 1, h: 'O jogador de menor patrimônio recebe 50% a mais ao passar pela Partida.' },
      { k: 'atk', l: 'Cartas de ataque', b: 1, d: 1 },
      { k: 'hold', l: 'Cartas de defesa', b: 1, d: 1 },
      { k: 'bot', l: 'Nível dos bots', o: [1, 2, 3], d: 2, f: 'bot' },
    ]],
    ['Casas especiais', [
      { k: 'tax', l: 'Imposto sobre o caixa', o: [5, 10, 15, 20], d: 10, f: '%' },
      { k: 'pot', l: 'Cofrinho', b: 1, d: 1, h: 'Multas e impostos se acumulam. Quem parar exatamente na Partida leva tudo.' },
    ]],
    ['Desafios e eventos', [
      { k: 'chp', l: 'Prêmio do desafio', o: [50, 100, 150, 200, 300, 500], d: 150, f: 'm' },
      { k: 'evq', l: 'Evento a cada', o: [0, 1, 2, 3, 4, 6], d: 2, f: 'r' },
    ]],
  ];
  const DEF = { map: 'friburgo', mode: 'normal', spec: ['sorte', 'desafio', 'roda', 'leilao', 'atalho', 'sorte', 'desafio', 'imposto', 'roda', 'atalho'], chs: GAMES.slice(), evs: EVENTS.slice(), names: {} };
  SCHEMA.forEach(([, f]) => f.forEach(x => { DEF[x.k] = x.d; }));
  const PRESETS = {
    turbo: { n: 'Turbo', d: 'O padrão: 10 minutos, já começa com casas, 12 s por decisão.', c: {} },
    relampago: { n: 'Relâmpago', d: '5 minutos, tabuleiro de 32, 8 s por decisão.', c: { size: 32, clock: 5, timer: 8, first: 3, rent: 125, infl: 40, speed: 1.5, evq: 1 } },
    festa: { n: 'Festa', d: '15 minutos, evento toda rodada, desafio por todo lado.', c: { clock: 15, evq: 1, chp: 300, spec: ['desafio', 'roda', 'desafio', 'sorte', 'atalho', 'desafio', 'leilao', 'roda', 'desafio', 'sorte'], salary: 300 } },
    classico: { n: 'Clássico', d: '30 minutos, começa do zero, 20 s por decisão. No ritmo do gênero.', c: { clock: 30, timer: 20, draft: 0, speed: 0.75, infl: 10, rent: 75, evq: 3 } },
    maratona: { n: 'Maratona', d: '48 casas, sem relógio. Só acaba quando alguém dominar.', c: { size: 48, clock: 0, infl: 10, timer: 20 } },
    serio: { n: 'Competitivo', d: '20 minutos sem cartas de ataque nem eventos. Só negócio.', c: { clock: 20, atk: 0, evq: 0, help: 0, spec: ['leilao', 'atalho', 'desafio', 'imposto'] } },
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  const cleanText = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  function sanitize(c) {
    const r = clone(DEF); c = c && typeof c === 'object' ? c : {};
    if (M.MAPS[c.map] && Object.prototype.hasOwnProperty.call(M.MAPS, c.map)) r.map = c.map;
    if (MODES.some(m => m.k === c.mode)) r.mode = c.mode;
    SCHEMA.forEach(([, f]) => f.forEach(x => {
      if (!(x.k in c)) return;
      if (x.b) r[x.k] = c[x.k] ? 1 : 0; else if ((x.oo || x.o).includes(c[x.k])) r[x.k] = c[x.k];
    }));
    if (Array.isArray(c.spec) && c.spec.length) r.spec = DEF.spec.map((d, i) => SPECS.includes(c.spec[i % c.spec.length]) ? c.spec[i % c.spec.length] : d);
    if (Array.isArray(c.chs)) { r.chs = GAMES.filter(g => c.chs.includes(g)); if (!r.chs.length) r.chs = ['quiz']; }
    if (Array.isArray(c.evs)) r.evs = EVENTS.filter(g => c.evs.includes(g));
    if (c.names && typeof c.names === 'object') for (let i = 0; i < 34; i++) { const v = cleanText(c.names[i], 22); if (v) r.names[i] = v; }
    return r;
  }
  const tileName = (cfg, i) => { const T = M.board(cfg.size).L[i]; return T.t === 's' ? M.SPECIAL[cfg.spec[T.s]].n : (cfg.names && cfg.names[T.id]) || M.place(cfg.map, T)[0]; };

  // ---------- Aleatório ----------
  function rnd(S) { let t = (S.H.seed = (S.H.seed + 0x6D2B79F5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const ri = (S, n) => Math.floor(rnd(S) * n);
  const pickOf = (S, a) => a[ri(S, a.length)];
  const r5 = v => Math.max(5, Math.round(v / 5) * 5);

  // ---------- Consultas ----------
  const isProp = (S, i) => S.B.L[i].t === 'c' || S.B.L[i].t === 'r';
  const base = (S, i) => r5(S.B.PRICE[i] * S.cfg.price / 100);
  function levelCost(S, i, from, to) {
    let c = 0; for (let l = from + 1; l <= to; l++) c += base(S, i) * (S.B.L[i].t === 'r' ? 1 : COST[l]);
    if (S.ev && S.ev.k === 'obras') c *= 0.6; if (S.rg === 'metade') c *= 0.5;
    return c ? r5(c) : 0;
  }
  function invested(S, i) {
    const t = S.ti[i]; if (t.o < 0) return 0; if (S.B.L[i].t === 'r') return base(S, i);
    let c = 0; for (let l = 1; l <= t.l; l++) c += base(S, i) * COST[l]; return r5(c);
  }
  // aliados: mesmo time (duplas ou equipe contra o chefão)
  const ally = (S, p, q) => p === q || (!!S.tm && p >= 0 && q >= 0 && S.tm[p] === S.tm[q]);
  const ownsAll = (S, p, a) => a.every(i => ally(S, S.ti[i].o, p));
  const monopoly = (S, i) => S.B.L[i].t === 'c' && S.ti[i].o >= 0 && ownsAll(S, S.ti[i].o, S.B.GROUPS[S.B.L[i].g]);
  function rentOf(S, i, lvl, owner) {
    const t = S.ti[i], o = owner == null ? t.o : owner, l = lvl || t.l; if (o < 0 || !isProp(S, i)) return 0;
    if (t.off > 0 && owner == null) return 0;
    let v;
    if (S.B.L[i].t === 'r') { v = RESORT_RENT[Math.max(1, S.B.RESORTS.filter(r => ally(S, S.ti[r].o, o) || r === i).length)]; if (S.ev && S.ev.k === 'feriado') v *= 2; }
    else {
      v = base(S, i) * RENT[l];
      if (S.B.GROUPS[S.B.L[i].g].every(j => ally(S, S.ti[j].o, o) || j === i)) v *= S.cfg.mono;
      if (S.ev && S.ev.k === 'boom' && S.ev.a === S.B.L[i].g) v *= 2;
    }
    if (S.rg === 'livre' && owner == null) return 0; if (S.rg === 'triplo') v *= 3;
    if (S.fest.i === i) v *= S.fest.m;
    if (S.ev && S.ev.k === 'temporal' && S.ev.a === Math.floor(i / S.B.P)) v *= 0.5;
    if (S.round >= INFL) v *= 1 + (S.round - INFL + 1) * S.cfg.infl / 100;
    return r5(v * S.cfg.rent / 100);
  }
  const takePrice = (S, i) => r5(invested(S, i) * S.cfg.take);
  const sellValue = (S, i) => r5(invested(S, i) * S.cfg.sell / 100);
  const owned = (S, p) => S.B.PROPS.filter(i => S.ti[i].o === p);
  const net = (S, p) => S.pl[p].out ? -1 : S.pl[p].cash + owned(S, p).reduce((a, i) => a + invested(S, i), 0);
  const liquid = (S, p) => S.pl[p].cash + owned(S, p).reduce((a, i) => a + sellValue(S, i), 0);
  const alive = S => S.pl.map((q, i) => i).filter(i => !S.pl[i].out);
  const ranking = S => { const r = S.pl.map((q, i) => i).sort((a, b) => net(S, b) - net(S, a) || (S.pl[b].outAt || 0) - (S.pl[a].outAt || 0)); if (!S.win || S.win.p < 0) return r; const w = r.filter(p => ally(S, p, S.win.p)); return w.sort((a, b) => (b === S.win.p) - (a === S.win.p)).concat(r.filter(p => !w.includes(p))); };
  // patrimônio do lado: em times vale a média, contra o chefão vale a soma
  const sideNet = (S, p) => { if (!S.tm) return net(S, p); const m = S.pl.map((_, q) => q).filter(q => S.tm[q] === S.tm[p]), v = m.reduce((a, q) => a + Math.max(0, net(S, q)), 0); return S.boss >= 0 ? v : v / m.length; };
  function maxLevel(S, p, i) { // até que nível p pode levar esta casa agora
    const P = S.pl[p], t = S.ti[i]; if (S.B.L[i].t === 'r') return 1;
    if (ally(S, t.o, p) && t.l === 3) return 4;
    return P.laps < 1 ? Math.max(S.cfg.first, ally(S, t.o, p) ? Math.min(3, t.l) : 1) : 3;
  }
  // com mesa cheia (5+) as vitórias especiais pedem menos: 2 cores ou 3 passeios
  const needTri = S => S.pl.length > 4 && !S.tm ? 2 : 3, needRes = S => S.pl.length > 4 && !S.tm ? 3 : 4;
  // o que falta para cada vitória especial: miss = casas que contam, n = quantas ainda faltam
  function goals(S, p) {
    const out = [], c = S.cfg; if (S.boss >= 0 && p !== S.boss) return out; // contra o chefão, só ele tem vitória especial
    const miss = a => a.filter(i => !ally(S, S.ti[i].o, p));
    if (c.wRes) { const m = miss(S.B.RESORTS); out.push({ how: 'res', miss: m, n: Math.max(0, m.length - (4 - needRes(S))) }); }
    if (c.wLine) S.B.SIDES.forEach((a, s) => { const m = miss(a); out.push({ how: 'line', s, miss: m, n: m.length }); });
    if (c.wTri) { const m = S.B.GROUPS.filter(g => g.length).map(miss).sort((a, b) => a.length - b.length).slice(0, needTri(S)).flat(); out.push({ how: 'tri', miss: m, n: m.length }); }
    return out;
  }

  // ---------- Estado ----------
  function create(cfg, players, seed) {
    cfg = sanitize(cfg);
    const B = M.board(cfg.size), S = {
      v: 1, B, cfg, pl: players.map((q, i) => ({ cash: cfg.cash + (cfg.seat ? r5(cfg.cash * SEAT[players.length] * (SEATM[cfg.mode] || 1)) * i : 0), pos: 0, out: 0, jail: 0, fly: 0, laps: 0, passe: 0, meia: 0, livre: 0, outAt: 0 })),
      ti: Array.from({ length: B.N }, () => ({ o: -1, l: 0, off: 0 })), turn: 0, round: 1, dbl: 0, again: 0, ph: { k: 'roll' }, fest: { i: -1, m: 1 }, casts: 0,
      ev: null, coins: {}, pot: 0, win: null, cont: 'end', log: [], en: 0, warned: {},
      tm: null, boss: -1, q: null, qi: 0, rg: null, mt: -1,
      H: { seed: (seed >>> 0) || 1, bags: {}, quiz: [] },
    };
    const n = players.length; if (cfg.mode === 'dupla') { S.tm = Core.teams(S, cfg.times); if (S.tm && n % 2) { const small = 1, k = S.tm.filter(x => x === small).length, d = r5(cfg.cash * 1.6 / k); S.pl.forEach((q, i) => { if (S.tm[i] === small) q.cash += d; }); } } // time com um a menos começa com mais dinheiro
    if (cfg.mode === 'chefe') { const b = players.findIndex(q => q && q.b); S.boss = b >= 0 ? b : n - 1; S.tm = S.pl.map((_, i) => i === S.boss ? 1 : 0); S.pl[S.boss].cash = r5(cfg.cash * BOSS_C[n] * BOSS_D[cfg.boss]); queue(S); S.turn = S.q[0]; }
    deal(S); ev(S, 'round', 1); beginTurn(S);
    return S;
  }
  // contra o chefão ele joga mais de uma vez por rodada, espalhado entre os outros
  function queue(S) { const h = alive(S).filter(p => p !== S.boss), k = Math.min(h.length, BOSS_T[S.pl.length]), q = h.slice(); for (let i = k; i > 0; i--) q.splice(Math.round(h.length * i / k), 0, S.boss); S.q = q; S.qi = 0; }
  // sorteia casas de valor parecido; quem recebe menos leva a diferença em dinheiro
  function deal(S) {
    const n = S.pl.length, d = S.cfg.draft === 'a' ? AUTO_D[n] : S.cfg.draft; if (!d) return; const k = Math.min(d, Math.floor((S.B.PROPS.length - 6) / n)), all = S.B.L.map((t, i) => t.t === 'c' ? i : -1).filter(i => i >= 0), tot = Array(n).fill(0), got = [];
    for (let r = 0; r < k; r++) { // cada rodada do sorteio tira de uma faixa de preço
      const from = Math.floor(all.length * r / k), band = all.slice(from, Math.floor(all.length * (r + 1) / k)); for (let i = band.length - 1; i > 0; i--) { const j = ri(S, i + 1);[band[i], band[j]] = [band[j], band[i]]; }
      const ord = S.pl.map((q, i) => i).sort((a, b) => tot[a] - tot[b] || b - a), pickd = band.slice(0, n).sort((a, b) => base(S, b) - base(S, a)); ord.forEach((p, j) => { const i = pickd[j]; if (i == null) return; const g = got.some(q => q.p === p && S.B.L[q.i].g === S.B.L[i].g); got.push({ p, i, g }); tot[p] += base(S, i); });
    }
    const mx = Math.max(...tot); got.forEach(({ p, i }) => { S.ti[i] = { o: p, l: 1, off: 0 }; }); S.pl.forEach((q, p) => { q.cash += Math.round((mx - tot[p]) / 5) * 5; }); ev(S, 'deal', got.map(q => [q.p, q.i]));
  }
  function ev(S, ...a) { S.log.push([++S.en, ...a]); if (S.log.length > 60) S.log.splice(0, S.log.length - 60); }

  // ---------- Dinheiro ----------
  function gain(S, p, amt, why) { if (amt <= 0) return; S.pl[p].cash += amt; ev(S, 'get', p, amt, why || ''); }
  function move$(S, p, q, amt, i) { S.pl[p].cash -= amt; if (q >= 0) S.pl[q].cash += amt; else if (q === -2 && S.cfg.pot) S.pot += amt; ev(S, 'pay', p, q, amt, i == null ? -1 : i); }
  // cobra; se faltar, abre a fase de venda ou quebra. next: 'rent' | 'end'
  function charge(S, p, amt, to, next, i) {
    if (amt <= 0) return resume(S, next, i);
    if (S.pl[p].cash >= amt) { move$(S, p, to, amt, i); return resume(S, next, i); }
    if (liquid(S, p) < amt && S.tm) { const al = alive(S).filter(q => q !== p && ally(S, p, q)); let need = amt - liquid(S, p); if (al.reduce((a, q) => a + S.pl[q].cash, 0) >= need) { al.sort((a, b) => S.pl[b].cash - S.pl[a].cash).forEach(q => { const v = Math.min(need, S.pl[q].cash); if (v > 0) { move$(S, q, p, v); need -= v; } }); return charge(S, p, amt, to, next, i); } } // o parceiro cobre a dívida
    if (liquid(S, p) < amt) return bust(S, p, to);
    S.ph = { k: 'debt', p, amt, to, next, i: i == null ? -1 : i };
  }
  function resume(S, next, i) { if (next === 'rent') return afterRent(S, i); if (next === 'jail') { S.pl[S.turn].jail = 0; ev(S, 'free', S.turn); S.ph = { k: 'roll' }; return; } endStep(S); }
  function bust(S, p, to) {
    const v = liquid(S, p), ids = owned(S, p);
    ids.forEach(freeTile.bind(null, S)); S.pl[p].cash = 0; S.pl[p].out = 1; S.pl[p].outAt = S.round * 10 + 1;
    if (to >= 0) S.pl[to].cash += v;
    ev(S, 'bust', p, to, v);
    const a = alive(S); if (a.every(q => ally(S, q, a[0]))) return win(S, a[0], 'bust');
    S.again = 0; nextTurn(S);
  }
  function freeTile(S, i) { S.ti[i] = { o: -1, l: 0, off: 0 }; if (S.fest.i === i) S.fest = { i: -1, m: 1 }; }
  function win(S, p, how) { S.win = { p, how }; if (S.tm) S.win.t = S.tm[p]; S.ph = { k: 'over' }; ev(S, 'win', p, how); }
  function acquired(S, p) {
    const g = goals(S, p).find(x => !x.n); if (g) { win(S, p, g.how); return true; }
    goals(S, p).forEach(x => { if (x.n === 1) { const one = x.miss.length === 1 ? x.miss[0] : -1, k = p + x.how + one; if (!S.warned[k]) { S.warned[k] = 1; ev(S, 'warn', p, x.how, one); } } });
    return false;
  }

  // ---------- Turno ----------
  function beginTurn(S) { S.dbl = 0; S.again = S.rg === 'vez2' ? 1 : 0; ev(S, 'turn', S.turn); beginRoll(S); }
  function beginRoll(S) {
    const P = S.pl[S.turn];
    if (P.fly) { P.fly = 0; if (P.cash >= S.cfg.flyc) { S.ph = { k: 'pick', w: 'voo', ids: S.B.L.map((t, i) => i).filter(i => i !== P.pos && i !== S.B.P && i !== 3 * S.B.P && (!isProp(S, i) || S.ti[i].o < 0 || S.ti[i].o === S.turn)) }; return; } }
    S.ph = P.jail > 0 ? { k: 'jail' } : { k: 'roll' };
  }
  function endStep(S) {
    if (S.win) return;
    if (S.cont === 'start') { S.cont = 'end'; return beginTurn(S); }
    if (S.again && !S.pl[S.turn].jail) { S.again = 0; ev(S, 'again', S.turn); return beginRoll(S); }
    nextTurn(S);
  }
  function nextTurn(S) {
    let n = S.turn, wrap = false; const md = S.cfg.mode, best = () => alive(S).sort((x, y) => sideNet(S, y) - sideNet(S, x) || net(S, y) - net(S, x))[0];
    if (md === 'meta' && S.mt < 0) { const b = best(); if (net(S, b) >= S.cfg.goal) { S.mt = b; ev(S, 'meta', b); } }
    if (S.boss >= 0) { do S.qi++; while (S.qi < S.q.length && S.pl[S.q[S.qi]].out); wrap = S.qi >= S.q.length; if (!wrap) n = S.q[S.qi]; } else do { n++; if (n >= S.pl.length) { n = 0; wrap = true; } } while (S.pl[n].out);
    S.turn = n; if (!wrap) return beginTurn(S);
    if (S.last || (S.cfg.rounds && S.round >= S.cfg.rounds)) return win(S, best(), 'time');
    if (md === 'meta') { const b = best(); if (net(S, b) >= S.cfg.goal) return win(S, b, 'meta'); S.mt = -1; }
    if (md === 'elim' && elimNow(S)) { const p = poorest(S); owned(S, p).forEach(freeTile.bind(null, S)); S.pl[p].cash = 0; S.pl[p].out = 1; S.pl[p].outAt = S.round * 10 + 1; ev(S, 'elim', p); const a = alive(S); if (a.length === 1) return win(S, a[0], 'elim'); if (S.pl[S.turn].out) S.turn = a[0]; }
    if (S.boss >= 0) { queue(S); S.turn = S.q[0]; }
    S.round++; ev(S, 'round', S.round); if (md === 'elim' && elimNow(S)) ev(S, 'risk', poorest(S)); S.rg = null;
    S.ti.forEach(t => { if (t.off > 0) t.off--; });
    if (S.ev && --S.ev.r <= 0) S.ev = null;
    if (md === 'caos') return chaos(S);
    if (S.cfg.evq && S.cfg.evs.length && S.round > 1 && (S.round - 1) % S.cfg.evq === 0) return roundEvent(S);
    beginTurn(S);
  }
  const elimK = S => S.cfg.elimK === 'a' ? (S.pl.length > 5 ? 1 : S.pl.length > 3 ? 2 : 3) : S.cfg.elimK, elimNow = S => { const r = S.round - [0, 0, 8, 5, 4, 3, 3, 3, 3][S.pl.length]; return r >= 0 && r % elimK(S) === 0; };
  const poorest = S => alive(S).sort((x, y) => net(S, x) - net(S, y))[0];
  function chaos(S) {
    let ks = Object.keys(CHAOS).filter(k => k !== S.lastEv); const has = alive(S).filter(p => owned(S, p).length); if (has.length < 2) ks = ks.filter(k => k !== 'gira'); const k = pickOf(S, ks); S.lastEv = k; S.rg = k; ev(S, 'rg', k);
    if (k === 'troca') { const a = alive(S), pos = a.map(p => S.pl[p].pos), sh = 1 + ri(S, a.length - 1); a.forEach((p, i) => { S.pl[p].pos = pos[(i + sh) % a.length]; S.pl[p].jail = 0; }); ev(S, 'troca', a.map(p => [p, S.pl[p].pos])); }
    if (k === 'gira') { const g = has.map((p, i) => [pickOf(S, owned(S, p)), has[(i + 1) % has.length]]); g.forEach(([i, q]) => { S.ti[i].o = q; S.ti[i].off = 0; }); S.warned = {}; ev(S, 'gira', g); for (const [, q] of g) if (acquired(S, q)) return; }
    if (k === 'moedas') rain(S, 12); if (k === 'prova') { S.cont = 'start'; return startChallenge(S, -1); }
    beginTurn(S);
  }
  function rain(S, k) { const free = S.B.L.map((t, i) => i).filter(i => i % S.B.P && !S.coins[i]); for (let n = 0; n < k && free.length; n++) { const i = free.splice(ri(S, free.length), 1)[0]; S.coins[i] = r5(40 + ri(S, 5) * 20); } ev(S, 'coins', { ...S.coins }); }
  function lastRound(S) { if (!S.last && !S.win) { S.last = 1; ev(S, 'last'); } } // o relógio zerou
  function roundEvent(S) {
    let list = S.cfg.evs.filter(k => k !== S.lastEv); if (!list.length) list = S.cfg.evs;
    const k = pickOf(S, list); S.lastEv = k; let a = -1; S.ev = null;
    if (k === 'temporal') a = ri(S, 4);
    if (k === 'boom') { const g = S.B.GROUPS.map((x, i) => i).filter(i => S.B.GROUPS[i].some(j => S.ti[j].o >= 0)); a = g.length ? pickOf(S, g) : pickOf(S, S.B.GI); }
    if (['salario', 'feriado', 'obras', 'temporal', 'boom'].includes(k)) S.ev = { k, a, r: k === 'salario' || k === 'obras' ? 1 : 2 };
    ev(S, 'ev', k, a);
    if (k === 'chuva') rain(S, 7);
    if (k === 'rateio') share(S);
    if (k === 'relampago') { S.cont = 'start'; return startChallenge(S, -1); }
    beginTurn(S);
  }
  function share(S) {
    const r = alive(S).sort((x, y) => net(S, y) - net(S, x)), a = r[0], b = r[r.length - 1]; if (a === b) return;
    const v = Math.floor(S.pl[a].cash * 0.12 / 5) * 5; if (v > 0) move$(S, a, b, v);
  }

  // ---------- Dados ----------
  const zone = t => t <= 5 ? 0 : t <= 8 ? 1 : 2;
  function rollDice(S, aim) {
    const want = (aim >= 0 && aim <= 2 && rnd(S) * 100 < S.cfg.aim) ? aim : -1;
    if (S.cfg.dice === 'eq') {
      let b = S.H.bags[S.turn]; if (!b || b.length < 6) { b = []; for (let x = 1; x < 7; x++) for (let y = 1; y < 7; y++) b.push([x, y]); for (let i = 35; i > 0; i--) { const j = ri(S, i + 1);[b[i], b[j]] = [b[j], b[i]]; } b.length = 24; S.H.bags[S.turn] = b; }
      let i = b.length - 1; if (want >= 0) for (let j = b.length - 1; j >= 0; j--) if (zone(b[j][0] + b[j][1]) === want) { i = j; break; }
      return b.splice(i, 1)[0];
    }
    for (let k = 0; k < 40; k++) { const d = [1 + ri(S, 6), 1 + ri(S, 6)]; if (want < 0 || zone(d[0] + d[1]) === want) return d; }
    return [3, 4];
  }
  function doRoll(S, aim) {
    const p = S.turn, P = S.pl[p], d = rollDice(S, aim), dbl = d[0] === d[1];
    ev(S, 'dice', p, d[0], d[1]);
    if (S.ph.k === 'jail') {
      if (dbl) { P.jail = 0; ev(S, 'free', p); return walk(S, d[0] + d[1]); }
      if (--P.jail <= 0) { P.jail = 0; ev(S, 'free', p); return walk(S, d[0] + d[1]); }
      ev(S, 'stay', p, P.jail); return endStep(S);
    }
    if (dbl && S.cfg.dbl) { S.dbl++; if (S.dbl >= 3) { S.again = 0; return sendJail(S); } S.again = 1; }
    walk(S, d[0] + d[1]);
  }
  function walk(S, n) { if (S.rg === 'dobro') n *= 2; if (S.rg === 're') { walkBack(S, n); return land(S); } const P = S.pl[S.turn], from = P.pos; let to = from + n; grabCoins(S, from, n, () => ev(S, 'move', S.turn, from, (to + 2 * S.B.N) % S.B.N, n > 0 ? 1 : -1, n)); if (to >= S.B.N) { to -= S.B.N; P.pos = to; passStart(S); } P.pos = (to + S.B.N) % S.B.N; land(S); }
  function grabCoins(S, from, n, mv) { mv(); for (let k = 1; k <= n; k++) { const i = (from + k) % S.B.N; if (S.coins[i]) { const v = S.coins[i]; delete S.coins[i]; S.pl[S.turn].cash += v; ev(S, 'coin', S.turn, i, v); } } }
  function flyTo(S, to, noSalary) { const P = S.pl[S.turn], from = P.pos; ev(S, 'move', S.turn, from, to, 2, 0); if (to < from && !noSalary) { P.pos = to; passStart(S); } P.pos = to; }
  function passStart(S) {
    const p = S.turn, P = S.pl[p]; P.laps++; let v = S.cfg.salary; if (S.ev && S.ev.k === 'salario') v *= 2;
    let why = 'sal'; if (S.cfg.help && S.pl.length > 1 && P.laps > 1) { const a = alive(S); if (a.every(q => q === p || net(S, q) > net(S, p))) { v *= 1.5; why = 'salx'; } }
    gain(S, p, r5(v) * (v > 0 ? 1 : 0), why);
  }
  function sendJail(S) { const P = S.pl[S.turn]; S.again = 0; if (P.pos !== S.B.P) { ev(S, 'move', S.turn, P.pos, S.B.P, 2, 0); P.pos = S.B.P; } P.jail = S.cfg.jail; ev(S, 'jail', S.turn); endStep(S); }

  // ---------- Parar numa casa ----------
  function land(S) {
    const p = S.turn, P = S.pl[p], i = P.pos, T = S.B.L[i], t = S.ti[i];
    if (T.t === 'start') {
      if (S.pot > 0) { const v = S.pot; S.pot = 0; gain(S, p, v, 'pot'); }
      const ids = owned(S, p).filter(j => S.B.L[j].t === 'c' && S.ti[j].l < 3 && P.cash >= levelCost(S, j, S.ti[j].l, S.ti[j].l + 1));
      if (ids.length) { S.ph = { k: 'pick', w: 'obra', ids }; return; }
      return endStep(S);
    }
    if (T.t === 'jail') return sendJail(S);
    if (T.t === 'fest') { const ids = owned(S, p); if (!ids.length) { ev(S, 'none', p); return endStep(S); } S.ph = { k: 'pick', w: 'fest', ids }; return; }
    if (T.t === 'fly') { P.fly = 1; ev(S, 'fly', p); return endStep(S); }
    if (T.t === 's') return special(S, S.cfg.spec[T.s]);
    if (t.o < 0) { if (P.cash >= levelCost(S, i, 0, 1)) { S.ph = { k: 'buy', i, max: T.t === 'r' ? 1 : maxLevel(S, p, i) }; return; } ev(S, 'poor', p, i); return endStep(S); }
    if (ally(S, t.o, p)) return offerBuild(S, i);
    const r = rentOf(S, i); if (!r) { ev(S, 'zero', p, i); return afterRent(S, i); }
    if (P.passe || P.meia) { S.ph = { k: 'rent', i, amt: r, to: payee(S, p, t.o) }; return; }
    charge(S, p, r, payee(S, p, t.o), 'rent', i);
  }
  const payee = (S, p, o) => { if (S.rg !== 'robin') return o; const q = alive(S).filter(x => x !== p).sort((x, y) => net(S, x) - net(S, y))[0]; return q == null ? o : q; };
  function offerBuild(S, i) {
    const p = S.turn, t = S.ti[i], mx = maxLevel(S, p, i);
    if (S.B.L[i].t === 'c' && t.l < mx && S.pl[p].cash >= levelCost(S, i, t.l, t.l + 1)) { S.ph = { k: 'build', i, max: mx }; return; }
    endStep(S);
  }
  function afterRent(S, i) {
    const t = S.ti[i], p = S.turn;
    if (S.cfg.take && S.B.L[i].t === 'c' && t.o >= 0 && !ally(S, t.o, p) && t.l < 4 && S.pl[p].cash >= takePrice(S, i)) { S.ph = { k: 'take', i, amt: takePrice(S, i), to: t.o }; return; }
    endStep(S);
  }
  function setLevel(S, i, p, l) { const t = S.ti[i], c = levelCost(S, i, t.l, l), nw = t.o < 0; S.pl[p].cash -= c; if (nw) t.o = p; t.l = l; ev(S, nw ? 'buy' : 'up', p, i, l, c); }

  // ---------- Casas especiais ----------
  function special(S, k) {
    const p = S.turn, P = S.pl[p];
    if (k === 'vazio') { ev(S, 'rest', p); return endStep(S); }
    if (k === 'sorte') return drawCard(S);
    if (k === 'desafio') { if (alive(S).length < 1) return endStep(S); return startChallenge(S, p); }
    if (k === 'roda') {
      let w = ri(S, WHEEL.length), r = WHEEL[w];
      if (r === 'obra' && !upgradable(S, p).length) r = WHEEL[w = 1];
      if (r === 'passe' && (P.passe || !S.cfg.hold)) r = WHEEL[w = 4]; if (r === 'meia' && (P.meia || !S.cfg.hold)) r = WHEEL[w = 6];
      ev(S, 'wheel', p, w);
      if (r[0] === 'm' && r !== 'meia') gain(S, p, +r.slice(1), 'roda');
      else if (r === 'again') S.again = 1;
      else if (r === 'obra') freeUpgrade(S, p);
      else { P[r] = 1; ev(S, 'keep', p, r); }
      return S.win ? 0 : endStep(S);
    }
    if (k === 'leilao') {
      const free = S.B.PROPS.filter(i => S.ti[i].o < 0);
      if (!free.length) { gain(S, p, 100, 'leilao'); return endStep(S); }
      const i = pickOf(S, free); S.ph = { k: 'bid', i, min: r5(base(S, i) * 0.4), got: {} }; ev(S, 'auc', p, i); return;
    }
    if (k === 'atalho') { S.ph = { k: 'pick', w: 'atalho', ids: [1, 2, 3, 4, 5, 6].map(d => (P.pos + d) % S.B.N) }; return; }
    if (k === 'imposto') { const v = Math.floor(P.cash * S.cfg.tax / 100 / 5) * 5; if (v > 0) move$(S, p, -2, v); return endStep(S); }
    endStep(S);
  }
  const upgradable = (S, p) => owned(S, p).filter(i => S.B.L[i].t === 'c' && S.ti[i].l < 3);
  function freeUpgrade(S, p) { const u = upgradable(S, p); if (!u.length) return; const i = pickOf(S, u); S.ti[i].l++; ev(S, 'up', p, i, S.ti[i].l, 0); }
  function drawCard(S) {
    const p = S.turn, P = S.pl[p], rivals = S.B.PROPS.filter(i => S.ti[i].o >= 0 && !ally(S, S.ti[i].o, p)), bag = [];
    for (const k in CARDS) {
      if (['passe', 'meia', 'livre'].includes(k) && (!S.cfg.hold || P[k])) continue;
      if (['apagao', 'rebaixa'].includes(k) && (!S.cfg.atk || !rivals.length)) continue;
      if (k === 'rebaixa' && !rivals.some(i => S.ti[i].l > 1 && S.ti[i].l < 4)) continue;
      if (k === 'obra' && !upgradable(S, p).length) continue;
      for (let n = 0; n < CARDS[k]; n++) bag.push(k);
    }
    const k = pickOf(S, bag); ev(S, 'card', p, k);
    if (k === 'ganha') { gain(S, p, 150, ''); return endStep(S); }
    if (k === 'perde') return charge(S, p, 80, -2, 'end');
    if (k === 'aniver') { alive(S).forEach(q => { if (q !== p) { const v = Math.min(50, S.pl[q].cash); if (v > 0) move$(S, q, p, v); } }); return endStep(S); }
    if (k === 'start') { flyTo(S, 0); return land(S); }
    if (k === 'jail') return sendJail(S);
    if (k === 'fly') { flyTo(S, 3 * S.B.P); return land(S); }
    if (k === 'volta') { walkBack(S, 3); return land(S); }
    if (k === 'obra') { freeUpgrade(S, p); return endStep(S); }
    if (k === 'justica') { share(S); return endStep(S); }
    if (k === 'passe' || k === 'meia' || k === 'livre') { P[k] = 1; ev(S, 'keep', p, k); return endStep(S); }
    S.ph = { k: 'pick', w: k, ids: rivals.filter(i => k === 'apagao' || (S.ti[i].l > 1 && S.ti[i].l < 4)) };
  }
  function walkBack(S, n) { const P = S.pl[S.turn], from = P.pos, to = (from - n + S.B.N) % S.B.N; ev(S, 'move', S.turn, from, to, -1, n); P.pos = to; }

  // ---------- Desafio e leilão (todos ao mesmo tempo) ----------
  function startChallenge(S, by) {
    const g = pickOf(S, S.cfg.chs); let q = -1;
    if (g === 'quiz') { const n = M.MAPS[S.cfg.map].quiz.length; if (!S.H.quiz.length) S.H.quiz = Array.from({ length: n }, (_, i) => i).sort(() => rnd(S) - 0.5); q = S.H.quiz.pop(); }
    S.ph = { k: 'ch', g, q, sd: 1 + ri(S, 99999), by, got: {} }; ev(S, 'ch', g, by);
  }
  function endChallenge(S) {
    const g = S.ph.got, a = alive(S).filter(p => (g[p] || 0) > 0).sort((x, y) => g[y] - g[x]), share_ = [1, 0.5, 0.25];
    const rank = alive(S).sort((x, y) => (g[y] || 0) - (g[x] || 0)).map(p => [p, Math.round(g[p] || 0)]);
    ev(S, 'chr', rank);
    a.slice(0, 3).forEach((p, n) => { if (n && n >= alive(S).length - 1 && alive(S).length > 2) return; let v = S.cfg.chp * share_[n]; if (n === 0 && p === S.ph.by) v *= 1.5; gain(S, p, r5(v), 'ch'); });
    endStep(S);
  }
  function endAuction(S) {
    const { i, got, min } = S.ph; let best = -1;
    alive(S).sort((x, y) => S.pl[x].cash - S.pl[y].cash).forEach(p => { const b = got[p] || 0; if (b >= min && b <= S.pl[p].cash && (best < 0 || b > got[best])) best = p; });
    ev(S, 'bidr', best, best < 0 ? 0 : got[best], i);
    if (best >= 0) { S.pl[best].cash -= got[best]; S.ti[i] = { o: best, l: 1, off: 0 }; ev(S, 'buy', best, i, 1, got[best]); if (acquired(S, best)) return; }
    endStep(S);
  }

  // ---------- Ações ----------
  function actors(S) {
    const k = S.ph.k; if (k === 'over') return [];
    if (k === 'ch' || k === 'bid') return alive(S).filter(p => !(p in S.ph.got));
    if (k === 'debt') return [S.ph.p]; return [S.turn];
  }
  function act(S, p, a) {
    if (!a || typeof a !== 'object' || !actors(S).includes(p)) return false;
    const H = S.ph, k = H.k, P = S.pl[p];
    if (k === 'roll' && a.t === 'roll') { doRoll(S, a.aim | 0 === a.aim ? a.aim : -1); return true; }
    if (k === 'jail') {
      if (a.t === 'roll') { doRoll(S, -1); return true; }
      if (a.t === 'jail' && a.how === 'card' && P.livre) { P.livre = 0; P.jail = 0; ev(S, 'used', p, 'livre'); ev(S, 'free', p); S.ph = { k: 'roll' }; return true; }
      if (a.t === 'jail' && a.how === 'pay' && P.cash >= S.cfg.jfee) { charge(S, p, S.cfg.jfee, -2, 'jail'); return true; }
      return false;
    }
    if ((k === 'buy' || k === 'build') && a.t === 'lvl') {
      const l = a.l | 0, cur = S.ti[H.i].l; if (l <= cur) { if (k === 'buy') ev(S, 'pass', p, H.i); endStep(S); return true; }
      if (l > H.max || P.cash < levelCost(S, H.i, cur, l)) return false;
      setLevel(S, H.i, p, l); if (!acquired(S, p)) endStep(S); return true;
    }
    if (k === 'rent' && a.t === 'rent') {
      let v = H.amt; if (a.use === 'passe' && P.passe) { P.passe = 0; v = 0; ev(S, 'used', p, 'passe'); } else if (a.use === 'meia' && P.meia) { P.meia = 0; v = r5(v / 2); ev(S, 'used', p, 'meia'); }
      charge(S, p, v, H.to, 'rent', H.i); return true;
    }
    if (k === 'take' && a.t === 'take') {
      if (a.yes && P.cash >= H.amt) {
        P.cash -= H.amt; S.pl[H.to].cash += H.amt; S.ti[H.i].o = p; S.ti[H.i].off = 0; ev(S, 'take', p, H.to, H.i, H.amt);
        for (const w in S.warned) if (w[0] === String(H.to)) delete S.warned[w];
        if (acquired(S, p)) return true; const i = H.i; S.ph = {}; offerBuild(S, i); return true;
      } endStep(S); return true;
    }
    if (k === 'pick' && a.t === 'pick') {
      const w = H.w, i = a.i; if (i == null) { if (w === 'voo') { S.ph = P.jail > 0 ? { k: 'jail' } : { k: 'roll' }; return true; } if (w === 'atalho') return false; endStep(S); return true; }
      if (!H.ids.includes(i)) return false;
      if (w === 'voo') { if (S.cfg.flyc) move$(S, p, -2, S.cfg.flyc); S.ph = {}; flyTo(S, i); land(S); return true; }
      if (w === 'atalho') { const n = (i - P.pos + S.B.N) % S.B.N; S.ph = {}; walk(S, n); return true; }
      if (w === 'fest') { S.casts++; const m = Math.min(S.cfg.fest, S.casts + 1); S.fest = { i, m }; ev(S, 'fest', p, i, m); endStep(S); return true; }
      if (w === 'obra') { setLevel(S, i, p, S.ti[i].l + 1); endStep(S); return true; }
      if (w === 'apagao') { S.ti[i].off = 3; ev(S, 'off', p, i); endStep(S); return true; }
      if (w === 'rebaixa') { S.ti[i].l--; ev(S, 'down', p, i, S.ti[i].l); endStep(S); return true; }
      return false;
    }
    if (k === 'debt' && a.t === 'sell') {
      const ids = [...new Set(Array.isArray(a.ids) ? a.ids : [])].filter(i => S.B.PROPS.includes(i) && S.ti[i].o === p);
      const v = ids.reduce((s, i) => s + sellValue(S, i), 0); if (P.cash + v < H.amt) return false;
      ids.forEach(i => freeTile(S, i)); P.cash += v; ev(S, 'sell', p, ids, v); charge(S, p, H.amt, H.to, H.next, H.i < 0 ? null : H.i); return true;
    }
    if (k === 'ch' && a.t === 'ch') { H.got[p] = Math.max(0, Math.min(1000, +a.s || 0)); if (!actors(S).length) endChallenge(S); return true; }
    if (k === 'bid' && a.t === 'bid') { H.got[p] = Math.max(0, Math.min(P.cash, Math.floor((+a.v || 0) / 5) * 5)); if (!actors(S).length) endAuction(S); return true; }
    return false;
  }
  // tempo esgotado: decisão segura, sem gastar o dinheiro de quem saiu
  function auto(S, p) {
    const k = S.ph.k;
    if (k === 'roll' || k === 'jail') return { t: 'roll', aim: -1 };
    if (k === 'buy' || k === 'build') return { t: 'lvl', l: 0 };
    if (k === 'rent') return { t: 'rent', use: S.pl[p].passe ? 'passe' : 'meia' };
    if (k === 'take') return { t: 'take', yes: 0 };
    if (k === 'debt') return bot(S, p, 2);
    if (k === 'ch') return { t: 'ch', s: 0 };
    if (k === 'bid') return { t: 'bid', v: 0 };
    if (k === 'pick') return S.ph.w === 'voo' ? { t: 'pick', i: null } : bot(S, p, 2);
    return null;
  }

  // ---------- Bots ----------
  function risk(S, p) { // aluguel esperado na próxima jogada
    const pos = S.pl[p].pos, W = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]; let e = 0, mx = 0;
    for (let d = 2; d <= 12; d++) { const i = (pos + d) % S.B.N; if (isProp(S, i) && S.ti[i].o >= 0 && !ally(S, S.ti[i].o, p)) { const r = rentOf(S, i); e += r * W[d] / 36; mx = Math.max(mx, r); } }
    return { e, mx };
  }
  function worth(S, p, i) { // quanto a casa vale estrategicamente (múltiplo do preço)
    let v = 1; const T = S.B.L[i];
    if (T.t === 'c') { const g = S.B.GROUPS[T.g], m = g.filter(j => j !== i && ally(S, S.ti[j].o, p)).length; v += 0.5 * m / (g.length - 1); }
    else v += 0.3 * S.B.RESORTS.filter(j => j !== i && ally(S, S.ti[j].o, p)).length;
    goals(S, p).forEach(x => { if (x.miss.includes(i)) { if (x.n === 1) v += 20; else if (x.n === 2) v += 1; } });
    alive(S).forEach(q => { if (!ally(S, q, p)) goals(S, q).forEach(x => { if (x.n === 1 && x.miss.includes(i)) v += 2.5; if (x.n === 1 && S.ti[i].o === q) v += 1.2; }); });
    return v;
  }
  function bot(S, p, lv) {
    lv = lv || 2; const H = S.ph, k = H.k, P = S.pl[p], sm = lv >= 2, hard = lv >= 3, R = risk(S, p), dumb = !sm && rnd(S) < 0.35;
    const reserve = lv === 1 ? 100 + 60 * rnd(S) : hard ? Math.min(R.mx, R.e * 3 + 80) : Math.min(R.mx, R.e * 4 + 150);
    if (k === 'roll') {
      if (!S.cfg.aim || !sm) return { t: 'roll', aim: ri(S, 3) };
      let best = 1, bv = -1e9; for (let z = 0; z < 3; z++) { let v = 0, n = 0; for (let x = 1; x < 7; x++) for (let y = 1; y < 7; y++) if (zone(x + y) === z) { n++; v += spotValue(S, p, (P.pos + x + y) % S.B.N); } v /= n; if (v > bv) { bv = v; best = z; } }
      return { t: 'roll', aim: best };
    }
    if (k === 'jail') { const free = S.B.PROPS.filter(i => S.ti[i].o < 0).length; if (free > 6 || !sm) { if (P.livre) return { t: 'jail', how: 'card' }; if (P.cash > S.cfg.jfee + 400) return { t: 'jail', how: 'pay' }; } return { t: 'roll' }; }
    if (k === 'buy' || k === 'build') {
      const i = H.i, cur = S.ti[i].l, w = worth(S, p, i); if (dumb && w < 5) return { t: 'lvl', l: k === 'buy' && P.cash > 500 ? 1 : 0 };
      for (let l = H.max; l > cur; l--) { const c = levelCost(S, i, cur, l); if (P.cash - c >= (w > 5 && l === cur + 1 ? 0 : l === 1 ? reserve * 0.5 : reserve)) return { t: 'lvl', l }; } return { t: 'lvl', l: 0 };
    }
    if (k === 'rent') return { t: 'rent', use: P.passe && (H.amt > 200 || H.amt > P.cash * 0.3) ? 'passe' : P.meia && (H.amt > 120 || H.amt > P.cash * 0.3) ? 'meia' : null };
    if (k === 'take') { const w = worth(S, p, H.i), left = P.cash - H.amt; if (w > 5) return { t: 'take', yes: 1 }; return { t: 'take', yes: sm && ((w > 2.2 && left > reserve * 0.7) || (w >= 1.45 && left > reserve + 300)) ? 1 : 0 }; }
    if (k === 'pick') {
      const ids = H.ids; let best = null, bv = -1e9;
      if (H.w === 'voo') { for (const i of ids) { const v = spotValue(S, p, i) + rnd(S) * 10; if (v > bv) { bv = v; best = i; } } const avg = 60; return { t: 'pick', i: bv > avg + S.cfg.flyc || !sm ? best : null }; }
      for (const i of ids) {
        let v = rnd(S); if (H.w === 'atalho') v += spotValue(S, p, i); else if (H.w === 'fest') v += rentOf(S, i); else if (H.w === 'obra') v += base(S, i) * (monopoly(S, i) ? 2 : 1);
        else v += rentOf(S, i) + (S.ti[i].o === ranking(S)[0] ? 100 : 0); if (dumb) v = rnd(S); if (v > bv) { bv = v; best = i; }
      }
      if (H.w === 'obra' && P.cash - levelCost(S, best, S.ti[best].l, S.ti[best].l + 1) < reserve) return { t: 'pick', i: null };
      return { t: 'pick', i: best };
    }
    if (k === 'debt') { // vende o conjunto de menor valor que cobre a dívida
      const need = H.amt - P.cash, a = owned(S, p).map(i => ({ i, v: sellValue(S, i), w: sellValue(S, i) * worth(S, p, i) + (monopoly(S, i) ? 200 : 0) })).sort((x, y) => x.w - y.w); let got = 0; const ids = [];
      const one = a.filter(x => x.v >= need).sort((x, y) => x.w - y.w)[0]; if (one && one.v < need * 1.7) return { t: 'sell', ids: [one.i] };
      for (const x of a) { if (got >= need) break; ids.push(x.i); got += x.v; } for (const x of a) if (ids.includes(x.i) && got - x.v >= need) { ids.splice(ids.indexOf(x.i), 1); got -= x.v; } return { t: 'sell', ids };
    }
    if (k === 'ch') { const m = [0, 380, 560, 720][lv]; return { t: 'ch', s: Math.max(0, Math.min(1000, m + (rnd(S) - 0.5) * 520)) }; }
    if (k === 'bid') { const w = Math.min(3, worth(S, p, H.i)), v = base(S, H.i) * (0.45 + 0.45 * w * (0.7 + 0.5 * rnd(S))), c = Math.min(v, P.cash - reserve * 0.6); return { t: 'bid', v: c >= H.min ? c : 0 }; }
    return null;
  }
  function spotValue(S, p, i) {
    const t = S.ti[i], T = S.B.L[i], P = S.pl[p];
    if (isProp(S, i)) { if (t.o < 0) return P.cash >= levelCost(S, i, 0, 1) ? base(S, i) * 0.7 * worth(S, p, i) : 0; if (ally(S, t.o, p)) return T.t === 'c' && t.l < 4 ? base(S, i) * (t.l === 3 ? 1.6 : 0.8) : 20; return -rentOf(S, i); }
    if (T.t === 'start') return 120 + S.pot; if (T.t === 'jail') return S.round < 6 ? -150 : -20; if (T.t === 'fest') return owned(S, p).length ? 140 : 0; if (T.t === 'fly') return 150;
    return { sorte: 40, desafio: 60, roda: 110, leilao: 50, atalho: 90, imposto: -P.cash * S.cfg.tax / 100, vazio: 0 }[S.cfg.spec[T.s]];
  }

  // ---------- Transporte: forma compacta, sem os segredos (H) ----------
  function pack(S) {
    const o = {
      r: S.round, t: S.turn, p: S.pl.map(q => [q.cash, q.pos, q.out, q.jail, q.fly, q.laps, q.passe | q.meia << 1 | q.livre << 2, q.outAt]),
      b: S.ti.map(t => String.fromCharCode(65 + (t.o + 1) * 5 + t.l)).join(''), x: S.ti.map((t, i) => t.off ? [i, t.off] : 0).filter(Boolean), f: [S.fest.i, S.fest.m, S.casts],
      ph: S.ph, e: S.ev, c: S.coins, po: S.pot, w: S.win, n: S.en, a: S.again, d: S.dbl, ct: S.cont, la: S.last ? 1 : 0, tm: S.tm, bs: S.boss, q: S.q, qi: S.qi, rg: S.rg, mt: S.mt, l: S.log.map(x => x.slice(1)),
    }; return o;
  }
  function unpack(o, cfg) {
    o = clone(o); const B = M.board(cfg.size), S = { v: 1, B, cfg, round: o.r, turn: o.t, pl: o.p.map(q => ({ cash: q[0], pos: q[1], out: q[2], jail: q[3], fly: q[4], laps: q[5], passe: q[6] & 1, meia: q[6] >> 1 & 1, livre: q[6] >> 2 & 1, outAt: q[7] })), ti: [], fest: { i: o.f[0], m: o.f[1] }, casts: o.f[2], ph: o.ph, ev: o.e, coins: o.c, pot: o.po, win: o.w, en: o.n, again: o.a, dbl: o.d || 0, cont: o.ct || 'end', last: o.la || 0, tm: o.tm || null, boss: o.bs == null ? -1 : o.bs, q: o.q || null, qi: o.qi || 0, rg: o.rg || null, mt: o.mt == null ? -1 : o.mt, warned: {} };
    for (let i = 0; i < B.N; i++) { const c = o.b.charCodeAt(i) - 65; S.ti.push({ o: Math.floor(c / 5) - 1, l: c % 5, off: 0 }); } o.x.forEach(([i, n]) => { S.ti[i].off = n; });
    S.log = o.l.map((x, j) => [o.n - o.l.length + 1 + j, ...x]); return S;
  }
  // ao trocar de anfitrião, segredos são sorteados de novo
  function revive(o, cfg, seed) { const S = unpack(o, cfg); S.H = { seed: (seed >>> 0) || 1, bags: {}, quiz: [] }; return S; }

  // ritmo do jogo: duração de cada evento (ms). A tela e o anfitrião usam a mesma tabela.
  const DUR = { deal: 1300, turn: 300, round: 120, dice: 1000, step: 105, fly2: 720, get: 340, pay: 480, buy: 430, up: 430, take: 650, card: 1650, jail: 550, free: 300, stay: 350, fest: 750, ev: 1800, coins: 400, coin: 120, sell: 400, bust: 1100, win: 1300, wheel: 2300, down: 500, off: 500, warn: 1150, again: 280, last: 1300, keep: 200, used: 320, ch: 250, chr: 1900, auc: 300, bidr: 1300, fly: 420, none: 450, poor: 450, zero: 450, rest: 300, pass: 60, elim: 1700, risk: 1300, meta: 1500, rg: 1900, troca: 900, gira: 1000 };
  function dur(e, sp) { const k = e[0], d = k === 'move' ? (e[4] === 2 ? DUR.fly2 : DUR.step * e[5]) + 40 : DUR[k] || 0; return d / (sp || 1); }
  const E = Core.REG.magnata = { id: 'magnata', n: 'Magnata', ic: 'castle-turret', min: 2, max: 8, tag: 'Compre, construa e quebre os amigos', col: '#e5803c', MODES, modes: MODES, CHAOS, ally, sideNet, elimNow, needBot: c => c.mode === 'chefe', DUR, INFL, needTri, needRes, board: M.board, SCHEMA, DEF, PRESETS, SPECS, GAMES, EVENTS, WHEEL, M, sanitize, cleanText, tileName, create, act, lastRound, actors, bot, auto, pack, unpack, revive, dur, isProp, base, levelCost, invested, rentOf, takePrice, sellValue, owned, net, liquid, alive, ranking, goals, monopoly, maxLevel, zone };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.RMEngine = E;
})(typeof self !== 'undefined' ? self : this);
