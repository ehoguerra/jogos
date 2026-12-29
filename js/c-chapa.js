/* Chapa Quente — lanches feitos em equipe. */
(function (root) {
  'use strict';

  // Miniaturas. O pão e os recheios usados nos balcões também formam
  // o sanduíche, para dar para reconhecer o pedido de cima.
  function pao(k, x, y, z, s) {
    const r = 0.38 * s;
    k.cyl(r, r * 0.97, 0.09 * s, '#ffdf92', x, y, z, 18)
      .sph(r, '#ed9229', x, y + 0.09 * s, z, 1, 0.58, 1, 16);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = i < 3 ? 0.27 : 0.66, h = 0.58 * Math.sqrt(1 - d * d);
      k.sph(s * 0.022, '#fff1ba', x + d * r * Math.cos(a), y + 0.09 * s + r * h, z + d * r * Math.sin(a), 0.9, 0.72, 1.65, 6);
    }
  }
  function carne(k, x, y, z, s, ponto) {
    const crua = ponto === 0, topo = ['#fc6a6c', '#a34d24', '#372735'][ponto];
    k.cyl(0.36 * s, 0.38 * s, 0.12 * s, ['#be3e4c', '#6c321d', '#1f1724'][ponto], x, y, z, 16)
      .cyl(0.34 * s, 0.36 * s, 0.04 * s, topo, x, y + 0.12 * s, z, 16);
    for (let i = -2; i <= 2; i++) {
      if (crua) k.sph(0.032 * s, '#ffc6bb', x + i * 0.11 * s, y + 0.16 * s, z + Math.sin(i * 4) * s * 0.13, 1.3, 0.4, 0.9, 6);
      else k.box((0.58 - i * i * 0.046) * s, 0.014 * s, 0.038 * s, ponto === 1 ? '#56221b' : '#1f1724', x, y + 0.16 * s, z + i * 0.11 * s);
    }
  }
  function salada(k, x, y, z, s) {
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      k.ico(0.2 * s, i % 2 ? '#56b42a' : '#96d942', x + Math.cos(a) * 0.24 * s, y + 0.06 * s, z + Math.sin(a) * 0.24 * s, 1, 0.35, 1);
    }
    for (const i of [-1, 1]) {
      const cx = x + i * 0.15 * s, cy = y + (i === -1 ? 0.095 : 0.15) * s;
      k.cyl(0.22 * s, 0.21 * s, 0.055 * s, '#ed2c27', cx, cy, z, 12)
        .cyl(0.165 * s, 0.165 * s, 0.01 * s, '#ff7453', cx, cy + 0.055 * s, z, 12);
      for (const d of [-1, 0, 1]) k.cyl(0.023 * s, 0.023 * s, 0.01 * s, '#ffe5a4', cx + d * 0.08 * s, cy + 0.065 * s, z + (d ? -0.04 : 0.075) * s, 6);
    }
  }
  function queijo(k, x, y, z, s) {
    k.box(0.68 * s, 0.07 * s, 0.68 * s, '#ffce26', x, y, z, 0.38);
    for (const [dx, dz] of [[-0.2, 0], [0.1, -0.19], [0.13, 0.12]]) {
      k.cyl(0.064 * s, 0.064 * s, 0.012 * s, '#e5970f', x + dx * s, y + 0.07 * s, z + dz * s, 10);
    }
  }

  const RECEITAS = [
    ['Simples', ['pao', 'bife']],
    ['Dueto', ['pao', 'queijo']],
    ['Natural', ['pao', 'salada', 'queijo']],
    ['X-Salada', ['pao', 'bife', 'salada']],
    ['Completo', ['pao', 'bife', 'salada', 'queijo']],
    ['X-Queijo', ['pao', 'bife', 'queijo']],
  ];
  const NOME = ['A', 'B'], COR = ['#7042c7', '#1768b2'], LANCHE = ['pratoA', 'pratoB'];
  const CRUA = 0, CHAPA = 1, MESA = [5, 7], SERVIR = 6;
  const FONTE = ['crua', '', 'pao', 'queijo', 'salada'];
  const ILHA = [
    { slot: 0, n: 'Carne', ic: 'circle', col: '#c12d49' },
    { slot: 1, n: 'Chapa', ic: 'fire', col: '#de4c12' },
    { slot: 2, n: 'Pão', ic: 'cookie', col: '#aa5d14' },
    { slot: 3, n: 'Queijo', ic: 'stack', col: '#de9412' },
    { slot: 4, n: 'Salada', ic: 'leaf', col: '#2a923f' },
    { slot: 7, n: 'Mesa A', ic: 'fork-knife', col: COR[0] },
    { slot: 8, n: 'Servir', ic: 'storefront', col: '#cc3334' },
    { slot: 9, n: 'Mesa B', ic: 'fork-knife', col: COR[1] },
  ];
  // Décimos de segundo para grelhar, para retirar a carne e para montar o lanche.
  const TEMPO = {
    leve:   { ponto: 25, queima: 120, pedido: 380 },
    normal: { ponto: 28, queima: 82, pedido: 290 },
    turbo:  { ponto: 23, queima: 50, pedido: 200 },
  };
  const ingredientes = o => RECEITAS[o.r][1];
  const pronto = o => o.feito.every(Boolean);
  const precisa = (o, id) => {
    const j = ingredientes(o).indexOf(id);
    return j >= 0 && !o.feito[j];
  };
  function pedido(c, r, extra = 0) {
    const itens = RECEITAS[r][1];
    const prazo = TEMPO[c.mode].pedido + (itens.length - 2) * 25 + extra;
    return { r, feito: itens.map(() => false), prazo, ate: c.t + prazo };
  }
  function troca(c, m) {
    const x = c.x;
    // Evita repetir a receita anterior ou pedir dois lanches iguais ao mesmo tempo.
    let r;
    do { x.fila = (x.fila + 5) % RECEITAS.length; r = x.fila; } while (x.pedidos.some(o => o.r === r));
    x.pedidos[m] = pedido(c, r);
  }
  // 0 = livre, 1 = grelhando, 2 = no ponto, 3 = queimou.
  function calor(c) {
    if (c.x.chapa < 0) return 0;
    const d = c.t - c.x.chapa, a = TEMPO[c.mode];
    return d < a.ponto ? 1 : d < a.ponto + a.queima ? 2 : 3;
  }
  function grelha(c, p) {
    const h = c.hand[p], fase = calor(c);
    if (h && h !== 'crua') return 'Use só carne crua aqui';
    if (fase === 1) return 'Ainda está grelhando';
    if (fase === 2) {
      // Quem traz outra carne pode trocar as duas de uma vez.
      c.x.chapa = h ? c.t : -1;
      c.hand[p] = 'bife';
      return h ? 'Troca feita! Leve o bife' : 'Bife no ponto!';
    }
    if (h) {
      c.x.chapa = c.t; c.hand[p] = '';
      return 'De olho na chapa!';
    }
    if (fase === 3) { c.x.chapa = -1; return 'Chapa limpa!'; }
    return 'Traga carne crua';
  }
  function montagem(c, p, m) {
    const h = c.hand[p], o = c.x.pedidos[m];
    if (pronto(o)) {
      if (c.hand.includes(LANCHE[m])) return 'Já saiu para entrega';
      if (h) return 'Retire com as mãos livres';
      c.hand[p] = LANCHE[m];
      return 'Leve ao balcão Servir';
    }
    if (!h) return 'Falta ' + D.items[ingredientes(o)[o.feito.indexOf(false)]].n.toLowerCase();
    if (!precisa(o, h)) {
      if (precisa(c.x.pedidos[1 - m], h)) return 'Leve à mesa ' + NOME[1 - m];
      return 'Veja os pedidos no alto';
    }
    o.feito[ingredientes(o).indexOf(h)] = true;
    c.hand[p] = '';
    return pronto(o) ? 'Pronto! Retire na mesa ' + NOME[m] : 'Na mesa ' + NOME[m] + '!';
  }
  function use(c, p, i) {
    const h = c.hand[p], m = LANCHE.indexOf(h);
    if (m >= 0) {
      if (i !== SERVIR) return 'Vá até Servir';
      c.hand[p] = ''; c.score++;
      troca(c, m);
      return 'Lanche entregue!';
    }
    if (i === CHAPA) return grelha(c, p);
    if (h === 'crua') return 'Leve a carne à chapa';
    if (MESA.includes(i)) return montagem(c, p, MESA.indexOf(i));
    if (i === SERVIR) return 'Busque um lanche pronto';
    if (h) return 'Leve o item à mesa';
    c.hand[p] = FONTE[i];
    return i === CRUA ? 'Agora leve à chapa' : D.items[FONTE[i]].n + ' na mão!';
  }

  function bot(c, p) {
    const h = c.hand[p], fase = calor(c), pedidos = c.x.pedidos;
    const aCaminho = (i, id) => c.dest.some((d, q) => q !== p && d === i && c.hand[q] === id);
    // Termina o lanche mais adiantado. Em caso de empate, prefere o mais urgente.
    const peso = o => o.feito.filter(v => !v).length * 45 + o.ate - c.t;
    const ordem = peso(pedidos[0]) <= peso(pedidos[1]) ? [0, 1] : [1, 0];
    if (LANCHE.includes(h)) return SERVIR;
    if (h === 'crua') return fase === 1 ? -1 : CHAPA;
    if (h) {
      const m = ordem.find(j => precisa(pedidos[j], h) && !aCaminho(MESA[j], h));
      return m == null ? -2 : MESA[m];
    }
    const faltaBife = pedidos.some(o => precisa(o, 'bife')) && !c.hand.includes('bife');
    if (fase === 2 && faltaBife && !aCaminho(CHAPA, '') && !aCaminho(CHAPA, 'crua')) return CHAPA;
    for (const m of ordem) {
      if (pronto(pedidos[m]) && !c.hand.includes(LANCHE[m]) && !aCaminho(MESA[m], '')) return MESA[m];
    }
    if (faltaBife && (fase === 0 || fase === 3) && !c.hand.includes('crua') && !aCaminho(CRUA, '')) return CRUA;
    // Uma unidade reservada para cada colega que já saiu para buscar o ingrediente.
    const disponivel = {};
    for (const id of ['pao', 'salada', 'queijo']) {
      const fonte = FONTE.indexOf(id);
      disponivel[id] = c.hand.filter((v, q) => v === id || (!v && c.dest[q] === fonte)).length;
    }
    for (const m of ordem) for (const id of ingredientes(pedidos[m])) {
      if (id === 'bife' || !precisa(pedidos[m], id)) continue;
      if (!disponivel[id]) return FONTE.indexOf(id);
      disponivel[id]--;
    }
    if (fase === 3 && !aCaminho(CHAPA, '')) return CHAPA;
    if (fase === 1 && faltaBife && c.t - c.x.chapa + 8 >= TEMPO[c.mode].ponto && !aCaminho(CHAPA, '')) return CHAPA;
    return -1;
  }

  function label(c, i) {
    if (i === CHAPA) {
      const d = c.t - c.x.chapa, a = TEMPO[c.mode], f = calor(c);
      if (!f) return { text: 'Livre' };
      if (f === 1) return { text: Math.ceil((a.ponto - d) / 10) + ' s', f: d / a.ponto };
      if (f === 2) {
        const resto = a.queima + a.ponto - d;
        return { text: resto > 25 ? 'No ponto!' : 'Tire já!', f: resto / a.queima, hot: resto <= 25 };
      }
      return { text: 'Limpar!', hot: true };
    }
    const m = MESA.indexOf(i);
    if (m < 0) return null;
    const o = c.x.pedidos[m];
    if (pronto(o)) return { text: c.hand.includes(LANCHE[m]) ? 'Saiu' : 'Retire!' };
    return { text: RECEITAS[o.r][0], hot: o.ate - c.t < 50 };
  }
  function orders(c) {
    return c.x.pedidos.map((o, m) => {
      const n = NOME[m] + ' · ';
      if (pronto(o)) return { n: n + (c.hand.includes(LANCHE[m]) ? 'Servir' : 'Retirar'), items: [LANCHE[m]] };
      return { n: n + RECEITAS[o.r][0], items: ingredientes(o), left: (o.ate - c.t) / o.prazo, done: o.feito };
    });
  }

  function drawItem(k, id) {
    if (id === 'pao') return pao(k, 0, 0.12, 0, 0.9);
    if (id === 'crua' || id === 'bife') return carne(k, 0, 0, 0, 0.9, id === 'crua' ? 0 : 1);
    if (id === 'salada') return salada(k, 0, 0.01, 0, 0.8);
    if (id === 'queijo') return queijo(k, 0, 0, 0, 0.79);
    const cor = COR[LANCHE.indexOf(id)];
    k.cyl(0.35, 0.3, 0.08, cor, 0, 0, 0, 16)
      .sph(0.31, '#ffdf8e', 0, 0.09, 0, 1, 0.29, 1, 14);
    salada(k, 0, 0.14, 0, 0.74);
    pao(k, 0, 0.28, 0, 0.82);
    k.cyl(0.028, 0.028, 0.12, cor, 0, 0.52, 0, 6);
  }
  function prato(k, c, m) {
    const o = c.x.pedidos[m];
    k.cyl(0.62, 0.56, 0.09, COR[m], 0, 0, 0, 20)
      .cyl(0.56, 0.53, 0.04, '#fffbe6', 0, 0.09, 0, 20);
    if (c.hand.includes(LANCHE[m])) return;
    const tem = id => o.feito[ingredientes(o).indexOf(id)];
    let y = 0.13;
    if (tem('pao')) {
      k.cyl(0.42, 0.41, 0.11, '#ed9229', 0, y, 0, 16).cyl(0.42, 0.42, 0.045, '#ffdf92', 0, y + 0.11, 0, 16);
      y += 0.15;
    }
    if (tem('bife')) { carne(k, 0, y, 0, 1.08, 1); y += 0.17; }
    if (tem('queijo')) { queijo(k, 0, y, 0, 1.03); y += 0.07; }
    if (tem('salada')) { salada(k, 0, y, 0, 1.12); y += 0.2; }
    if (pronto(o)) {
      pao(k, 0, y, 0, 1.12);
      k.cyl(0.021, 0.021, 0.21, '#8d501f', 0, y + 0.31, 0, 6)
        .box(0.22, 0.14, 0.035, COR[m], 0.11, y + 0.38, 0);
    }
  }
  function fogao(k, f) {
    k.box(1.74, 0.25, 1.2, '#404259', 0, 0, 0).box(1.64, 0.04, 1.1, '#1c2030', 0, 0.25, 0);
    for (const s of [-1, 1]) {
      k.cyl(0.09, 0.09, 0.07, '#ff6847', s * 0.51, 0.115, 0.61, 12, Math.PI / 2);
      k.box(0.06, 0.17, 1.1, '#9698a5', s * 0.84, 0.18, 0);
    }
    for (let j = -5; j <= 5; j++) k.box(0.055, 0.05, 1, f ? '#e14c24' : '#77788a', 0.14 * j, 0.29, 0);
    if (!f) return;
    carne(k, 0, 0.34, 0, 1.17, f - 1);
    for (const x of [-0.38, 0.21]) {
      const cor = f === 3 ? '#605367' : '#fff4dc';
      k.beam([x, 0.58, -0.18], [x + 0.1, 0.76, -0.18], 0.038, cor)
        .beam([x + 0.1, 0.76, -0.18], [x, 0.91, -0.18], 0.033, cor);
    }
  }
  function prop(k, i, c) {
    if (i === CHAPA) return fogao(k, calor(c));
    if (MESA.includes(i)) return prato(k, c, MESA.indexOf(i));
    if (i === SERVIR) {
      // Campainha de retirada e dois frascos de molho.
      k.cyl(0.44, 0.45, 0.11, '#402943', -0.26, 0, 0.14, 16)
        .cyl(0.35, 0.41, 0.12, '#ffae19', -0.26, 0.11, 0.14, 16)
        .cyl(0.3, 0.35, 0.12, '#ffbf26', -0.26, 0.23, 0.14, 16)
        .cyl(0.17, 0.3, 0.1, '#ffc844', -0.26, 0.35, 0.14, 16)
        .cyl(0.045, 0.045, 0.1, '#653920', -0.26, 0.45, 0.14, 10)
        .cyl(0.12, 0.12, 0.065, '#ffe8a7', -0.26, 0.55, 0.14, 12);
      for (const s of [-1, 1]) {
        const x = 0.42 + s * 0.21;
        k.cyl(0.16, 0.18, 0.48, s < 0 ? '#e22e29' : '#ffaf14', x, 0, -0.32, 12)
          .cyl(0.17, 0.17, 0.13, '#fff3cd', x, 0.17, -0.32, 12)
          .cyl(0.045, 0.14, 0.21, '#fff3cd', x, 0.48, -0.32, 12);
      }
      return;
    }
    k.box(1.64, 0.09, 1.15, '#a56636', 0, 0, 0).box(1.56, 0.045, 1.07, '#ebbd78', 0, 0.09, 0);
    for (const s of [-1, 1]) {
      if (i === CRUA) {
        for (let j = 0; j < (s < 0 ? 2 : 3); j++) carne(k, s * 0.39, 0.14 + j * 0.16, s * 0.11, 0.97, 0);
      } else if (i === 2) {
        pao(k, 0.39 * s, 0.14, 0.1 * s, 1);
      } else if (i === 3) {
        for (let j = 0; j < (s < 0 ? 3 : 5); j++) queijo(k, 0.38 * s, 0.14 + j * 0.085, 0, 0.82);
      } else {
        salada(k, 0.39 * s, 0.15, s * 0.1, 0.96);
      }
    }
  }
  const D = {
    id: 'chapa', n: 'Chapa Quente', ic: 'cooking-pot', col: '#c33a27', tag: 'Revezem a chapa e sirvam os lanches',
    skin: 'orla', floor: ['#ffe4b3', '#fff5d7'], goal: 5, perExtra: 0.4, unit: 'lanches',
    intro: 'Levem carne à chapa. Juntem o bife e o pão na mesa A, retirem o lanche e levem até Servir.',
    how: [
      ['fire', 'De olho na chapa', 'Leve carne crua à chapa. Quando aparecer “No ponto!”, volte para buscar o bife. Se queimar, limpe a chapa ou coloque outra carne.'],
      ['fork-knife', 'Montem os pedidos', 'Levem os ingredientes de cada pedido à mesa A ou B em qualquer ordem. Dividam as tarefas. Se o prazo acabar, o pedido muda.'],
      ['storefront', 'Sirvam os lanches', 'Com as mãos livres, toque de novo na mesa pronta para retirar o lanche. Leve até Servir. Qualquer colega pode fazer a entrega.'],
    ],
    stations: ILHA,
    items: {
      crua: { n: 'Crua', ic: 'circle', col: '#ce2c47' },
      pao: { n: 'Pão', ic: 'cookie', col: '#a96322' },
      bife: { n: 'Bife', ic: 'fire', col: '#cf441a' },
      queijo: { n: 'Queijo', ic: 'stack', col: '#c0800c' },
      salada: { n: 'Salada', ic: 'leaf', col: '#22853b' },
      pratoA: { n: 'Lanche A', ic: 'fork-knife', col: COR[0] },
      pratoB: { n: 'Lanche B', ic: 'fork-knife', col: COR[1] },
    },
    init(c) { c.x = { chapa: -1, fila: (c.seed >>> 0) % RECEITAS.length, pedidos: [pedido(c, 0), pedido(c, 2, 70)] }; },
    tick(c) {
      // Depois da montagem o prato não vence. Se alguém o descartar,
      // volta à mesa automaticamente e outra pessoa pode fazer a entrega.
      c.x.pedidos.forEach((o, m) => { if (!pronto(o) && o.ate <= c.t) troca(c, m); });
    },
    use, bot, orders, label, prop, drawItem,
    propKey(c, i) {
      if (i === CHAPA) return String(calor(c));
      const m = MESA.indexOf(i);
      if (m < 0) return '';
      const o = c.x.pedidos[m];
      return c.hand.includes(LANCHE[m]) ? 'saiu' : o.r + ':' + o.feito.map(Number).join('');
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.RMCoop.add(D);
})(typeof self !== 'undefined' ? self : this);
