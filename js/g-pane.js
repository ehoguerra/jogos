/* Rolê — Pane na Fábrica. Cada pessoa recebe seu próprio painel.
   O servidor refaz os toques para contar os pontos, inclusive se o tempo acabar. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports;
  const { define, ri, rnd, pick, shuffle, ev, win, COMMON } = N_ ? require('./core.js') : root.RMCore;
  const PROVAS = {
    pressao: ['Pressão', 'speedometer', 'Trave na faixa verde. Quanto mais perto do centro, melhor.'],
    cabos: ['Fios cruzados', 'lightning', 'Toque no mesmo símbolo em cima e embaixo. São dois painéis.'],
    esteira: ['Na esteira', 'gear-six', 'Monte as peças iguais. Troque as diferentes.'],
    luzes: ['Apagão', 'lightbulb', 'Acenda tudo. Cada toque inverte a luz e as vizinhas em cruz.'],
  };
  const lista = n => Array.from({ length: n }, (_, i) => i);
  const dobro = S => S.cfg.fin && S.round === S.cfg.rod ? 2 : 1;
  // Cada bit representa uma lâmpada, em ordem de leitura. O botão também muda as vizinhas.
  const TUDO = 511, bits = x => x.toString(2).replace(/0/g, '').length;
  const cruz = lista(9).map(i => (1 << i) | (i > 2 ? 1 << (i - 3) : 0) | (i < 6 ? 1 << (i + 3) : 0)
    | (i % 3 ? 1 << (i - 1) : 0) | (i % 3 < 2 ? 1 << (i + 1) : 0));
  // Gere só painéis que podem ser resolvidos com dois (turbo, três) toques.
  const paineis = [[], []], solucao = {};
  for (let m = 1; m <= TUDO; m++) {
    const n = bits(m);
    const botoes = lista(9).filter(i => m & (1 << i));
    const inicial = botoes.reduce((l, i) => l ^ cruz[i], TUDO);
    solucao[inicial] = botoes;
    if ((n === 2 || n === 3) && bits(inicial) <= 4) paineis[n - 2].push(inicial);
  }

  function sorteia(S, g) {
    const turbo = S.cfg.mode === 'turbo';
    if (g === 'luzes') return pick(S, paineis[+turbo]);
    if (g === 'pressao') return shuffle(S, [135, 340, 565, 780]).map(x => x + ri(S, 86));
    if (g === 'cabos') {
      const nova = () => shuffle(S, lista(turbo ? 5 : 4));
      return lista(2).map(() => {
        const cima = nova(), baixo = nova();
        if (baixo.every((x, i) => x === cima[i])) baixo.reverse();
        return [cima, baixo];
      });
    }
    const n = turbo ? 16 : 10;
    return shuffle(S, lista(n)).map(i => {
      const x = ri(S, 5);
      return [x, i % 2 ? x : (x + 1 + ri(S, 4)) % 5];
    });
  }

  // O mesmo cálculo alimenta a prévia da tela, os bots e o resultado oficial.
  // Nos cabos, cada toque completo é o par de tomadas (índice superior × 10 + inferior).
  function calcula(g, d, a) {
    if (!Array.isArray(a) || a.length > 24 || !a.every(Number.isInteger)) return null;
    const n = a.length;
    if (g === 'pressao') {
      if (n > d.length || a.some(x => x < 0 || x > 1000)) return null;
      const ganhos = a.map((x, i) => Math.max(0, 25 - Math.round(Math.abs(d[i] - x) / 10)));
      return { pt: ganhos.reduce((r, x) => r + x, 0), fim: n === d.length, ganhos };
    }
    if (g === 'esteira') {
      if (n > d.length || a.some(x => x !== 0 && x !== 1)) return null;
      const acertos = a.filter((x, i) => x === +(d[i][0] === d[i][1])).length;
      return { pt: Math.round(100 * acertos / d.length), fim: n === d.length, acertos };
    }
    if (g === 'cabos') {
      const largura = d[0][0].length;
      let fios = [], pares = 0, pagina = 0;
      for (const x of a) {
        const i = Math.floor(x / 10), j = x % 10;
        if (pagina >= d.length || i < 0 || i >= largura || j >= largura || fios.some(f => f[0] === i || f[1] === j)) return null;
        if (d[pagina][0][i] === d[pagina][1][j]) { pares++; fios.push([i, j]); }
        if (fios.length === largura) { fios = []; pagina++; }
      }
      const pt = Math.max(0, Math.round(100 * pares / (largura * d.length)) - (n - pares) * 5);
      return { pt, fim: pagina === d.length || n === 24, pares, pagina, fios };
    }
    if (n > 12) return null;
    let luzes = d, melhor = bits(d);
    for (const x of a) {
      if (x < -1 || x > 8 || luzes === TUDO) return null;
      luzes = x === -1 ? d : luzes ^ cruz[x]; // -1 recomeça, mantendo o melhor resultado
      melhor = Math.max(melhor, bits(luzes));
    }
    const meta = solucao[d].length;
    const pt = luzes === TUDO ? 100 - 3 * (n - meta) : Math.round(70 * (melhor - bits(d)) / (8 - bits(d)));
    return { pt, fim: luzes === TUDO || n === 12, luzes, meta };
  }

  function rodada(S) {
    if (!S.fila.length) {
      S.fila = shuffle(S, Object.keys(PROVAS));
      if (S.fila[0] === S.prova) S.fila.push(S.fila.shift());
    }
    const g = S.prova = S.fila.shift();
    S.hands = S.pl.map(() => ({ d: sorteia(S, g), a: [] }));
    S.ph = { k: 'oficina', sim: 1, got: {}, lim: S.cfg.timer };
    ev(S, 'oficina', S.round, g);
  }

  function resultado(S) {
    const ganho = S.hands.map(h => calcula(S.prova, h.d, h.a).pt * dobro(S));
    S.pl.forEach((q, p) => { q.pt += ganho[p]; });
    ev(S, 'conserto', S.prova, ganho);
    if (!S.last && S.round < S.cfg.rod) { S.round++; return rodada(S); }
    const [a, b] = E.ranking(S), empatou = S.pl[a].pt === S.pl[b].pt;
    win(S, empatou ? -1 : a, empatou ? 'empate' : 'oficina');
  }

  function joga(S, p, lv) {
    const { d, a } = S.hands[p], g = S.prova, toques = a.slice();
    const erra = () => rnd(S) < [0, 0.38, 0.18, 0.045][lv];
    let r;
    while (!(r = calcula(g, d, toques)).fim) {
      const i = toques.length;
      if (g === 'pressao') {
        const erro = [0, 245, 145, 65][lv];
        toques.push(Math.max(0, Math.min(1000, d[i] + ri(S, 2 * erro + 1) - erro)));
      } else if (g === 'esteira') {
        toques.push(+(d[i][0] === d[i][1]) ^ +erra());
      } else if (g === 'cabos') {
        const [cima, baixo] = d[r.pagina], livres = lado => lista(cima.length).filter(x => !r.fios.some(f => f[lado] === x));
        const x = pick(S, livres(0)), y = erra() ? pick(S, livres(1)) : baixo.indexOf(cima[x]);
        toques.push(x * 10 + y);
      } else {
        if (erra()) { toques.push(ri(S, 9)); if (erra()) break; }
        else toques.push(pick(S, solucao[r.luzes]));
      }
    }
    return { t: 'fim', r: S.round, a: toques };
  }

  const E = define({
    id: 'pane', n: 'Pane na Fábrica', ic: 'gear-six', min: 2, max: 8, col: '#e25c22',
    tag: 'Conserte o robô em quatro provas contra o relógio',
    modes: [
      { k: 'turno', n: 'Turno', d: 'Quatro tipos de pane, em ordem sorteada. Cada conserto vale até 100 pontos.', ic: 'robot' },
      { k: 'turbo', n: 'Turbo', d: 'Mais fios, mais peças, luzes difíceis e ponteiro acelerado.', ic: 'speedometer' },
    ],
    schema: [['Oficina', [
      { k: 'rod', l: 'Provas', o: [4, 8, 12], d: 4, f: 'n' },
      { k: 'fin', l: 'Última prova em dobro', b: 1, d: 1 },
      { k: 'timer', l: 'Tempo por prova', o: [12, 15, 20, 30, 60], d: 20, f: 's' },
      ...COMMON(20).filter(x => x.k !== 'timer'),
    ]]],
    presets: {
      padrao: { n: 'Expediente', d: 'Uma de cada, com 20 segundos por prova.', c: {} },
      corrida: { n: 'Contra o relógio', d: 'Só 12 segundos por prova.', c: { timer: 12 } },
      longa: { n: 'Hora extra', d: 'Oito provas, todas com o mesmo valor.', c: { rod: 8, fin: 0 } },
    },
    dur: { oficina: 1150, conserto: 2400, win: 1300, last: 1300 },
    create(S) { S.pl.forEach(q => { q.pt = 0; }); S.fila = []; rodada(S); },
    act(S, p, a) {
      const h = S.hands[p];
      if (a.r !== S.round || (a.t !== 'fim' && a.t !== 'parcial') || !Array.isArray(a.a)
        || h.a.some((x, i) => x !== a.a[i]) || !calcula(S.prova, h.d, a.a)) return false;
      h.a = a.a.slice();
      if (a.t === 'parcial') return;
      S.ph.got[p] = 1;
      if (!E.actors(S).length) resultado(S);
    },
    bot: joga, auto: (S, p) => ({ t: 'fim', r: S.round, a: S.hands[p].a }),
    score: (S, p) => S.pl[p].pt, think: () => 8500,
  });
  Object.assign(E, {
    PROVAS, dobro, calcula, botMs: () => 2800 + Math.random() * 3200,
    hide: S => ({ h: S.hands }), unhide: (S, x) => { S.hands = x.h; }, peek: (S, p) => S.hands[p],
    mudo: a => a.t === 'parcial',
    HOW: { oficina: 'Marcou mais pontos na oficina', empate: 'Mesma pontuação na oficina' },
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
