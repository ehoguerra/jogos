/* Rolê — Poção em Dobro. As duas cargas precisam brilhar ao mesmo tempo.
   A mistura permanece no caldeirão se a chama se apagar. */
(function (root) {
  'use strict';
  const ING = ['flor', 'gema', 'folha'], ASTROS = ['Sol', 'Lua'];
  const SOL = '#ffac21', LUA = '#78d9ff', OURO = '#efb644', FERRO = '#403254';
  const ITEMS = {
    flor: { n: 'Flor', ic: 'flower', col: '#d84382' },
    gema: { n: 'Gema', ic: 'diamond', col: '#087ebe' },
    folha: { n: 'Folha', ic: 'leaf', col: '#298557' },
  };
  const janela = c => ({ leve: 90, normal: 55, turbo: 32 })[c.mode];
  const faltam = (x, l) => x.pedidos[l].filter(id => !x.dados[l].includes(id));
  const pronto = x => !!(x.aceso[0] && x.aceso[1]);
  const frio = (x, l) => !x.aceso[l] && !faltam(x, l).length;
  const podeAcender = (x, l, p) => !x.aceso[1 - l] || x.donos[1 - l] !== p;
  const lados = [0, 1];

  function receita(c) {
    // Rodízio dos seis pares possíveis. Equipes grandes dividem ingredientes extras.
    const n = ((c.seed >>> 0) % 6 + c.score * 5) % 6, a = n % 3, b = (a + 1 + (n >= 3 ? 1 : 0)) % 3;
    const pedidos = [[ING[a]], [ING[b]]];
    if (c.n >= 3 || c.score % 3 === 2) pedidos[c.score % 2].push(ING[3 - a - b]);
    if (c.n >= 4) pedidos[1 - c.score % 2].push(ING[3 - a - b]);
    c.x = { pedidos, dados: [[], []], aceso: [0, 0], donos: [-1, -1] };
  }

  function usar(c, p, i) {
    const x = c.x, item = c.hand[p];
    if (i === 5) {
      if (!pronto(x)) {
        // Dois colegas podem correr ao altar e chegar com poucos instantes de diferença.
        if (c.score && x.dados.every(a => !a.length)) return 'Vejam os novos pedidos!';
        const apagado = lados.find(l => frio(x, l));
        return apagado != null ? 'Reacenda ' + ASTROS[apagado] : 'Acenda Sol e Lua';
      }
      c.score++;
      receita(c);
      return 'Feitiço lançado!';
    }
    if (pronto(x)) return 'Agora, vá ao altar!';
    if (i < 3) {
      c.hand[p] = ING[i]; // pegar outro ingrediente permite corrigir uma escolha
      const destino = lados.filter(l => faltam(x, l).includes(ING[i]));
      return destino.length ? 'Leve ' + destino.map(l => l ? 'à Lua' : 'ao Sol').join(' ou ') : 'Confira os pedidos';
    }

    const l = i - 3, nome = ASTROS[l], lista = faltam(x, l);
    if (x.aceso[l]) return nome + ' já está brilhando';
    if (lista.length) {
      if (!lista.includes(item)) return nome + ' pede ' + lista.map(id => ITEMS[id].n).join(' e ');
      x.dados[l].push(item);
      c.hand[p] = '';
      const falta = faltam(x, l);
      if (falta.length) return 'Falta ' + ITEMS[falta[0]].n;
    }
    // A mesma pessoa pode levar tudo, mas o colega precisa acender o segundo caldeirão.
    if (!podeAcender(x, l, p)) return 'Outra pessoa acende ' + nome;
    x.donos[l] = p;
    x.aceso[l] = c.t + janela(c);
    return pronto(x) ? 'Dupla pronta! Ao altar!' : nome + ' brilhou!';
  }

  function destino(c, p) {
    const x = c.x, ordem = p % 2 ? [1, 0] : lados;
    const indo = i => c.dest.some((d, q) => q !== p && d === i);
    if (pronto(x)) return indo(5) ? -1 : 5;
    // Se outra pessoa já leva este ingrediente ao mesmo lugar, tente o outro lado.
    const falta = lados.map(l => faltam(x, l));
    for (const l of ordem) {
      if (falta[l].includes(c.hand[p]) && !c.dest.some((d, q) => q !== p && d === l + 3 && c.hand[q] === c.hand[p])) return l + 3;
    }
    // Conte também quem está no caminho da fonte. Duas bancadas podem pedir a mesma folha.
    for (const l of ordem) for (const id of falta[l]) {
      const i = ING.indexOf(id);
      const pedidos = falta.filter(a => a.includes(id)).length;
      const reservados = c.hand.filter((obj, q) => q !== p && (obj === id || c.dest[q] === i)).length;
      if (reservados < pedidos) return i;
    }
    for (const l of ordem) if (frio(x, l) && podeAcender(x, l, p) && !indo(l + 3)) return l + 3;
    return -1;
  }

  function cristal(k, x, y, z, s, col) {
    k.cyl(.98 * s, .52 * s, .6 * s, col, x, y, z, 6)
      .cyl(.03 * s, .98 * s, 1.35 * s, col, x, y + .6 * s, z, 6);
  }

  // Flores, cristais e ramos mantêm a mesma silhueta na bancada e na mão.
  function ingrediente(k, id, T, x = 0, y = 0, z = 0, s = 1) {
    if (id === 'flor') {
      for (let j = 0; j < 6; j++) {
        const a = Math.PI * j / 3;
        k.sph(.145 * s, j % 2 ? '#ff5d98' : '#ff90bd', x + Math.cos(a) * .205 * s, y + .21 * s, z + Math.sin(a) * .205 * s, 1, 1.28, 1, 8);
      }
      k.sph(.17 * s, '#ffe87a', x, y + .355 * s, z, 1, 1, 1, 10);
    } else if (id === 'gema') {
      cristal(k, x - .07 * s, y, z - .06 * s, .26 * s, '#42dcff');
      cristal(k, x + .18 * s, y, z + .035 * s, .157 * s, '#92eefb');
      cristal(k, x - .14 * s, y, z + .19 * s, .127 * s, '#009ccf');
    } else {
      for (const j of [-1, 0, 1]) {
        const a = [x, y + .045 * s, z + .12 * s], b = [x + j * .25 * s, y + (j ? .3 : .51) * s, z - .12 * s];
        k.beam(a, b, .045 * s, '#218868', 6);
        const meio = b.map((v, h) => v * .7 + a[h] * .3);
        k.add(new T.SphereGeometry(.139 * s, 9, 7), j ? '#4ccd78' : '#adea57', ...meio, -.39, 0, -j * .76, .86, 1.56, .64);
      }
    }
  }

  function caldeirao(k, l, aceso, T) {
    const cor = l ? LUA : SOL;
    for (const s of [-1, 1]) {
      k.sph(.118, FERRO, s * .32, .12, .19);
      k.add(new T.TorusGeometry(.122, .041, 5, 12), OURO, s * .616, .47, 0);
    }
    k.sph(.588, FERRO, 0, .39, 0, 1, .61, 1, 16)
      .cyl(.47, .47, .13, '#744f86', 0, .535, 0, 16)
      .cyl(.538, .538, .09, OURO, 0, .61, 0, 20)
      .cyl(.455, .455, .038, aceso ? cor : '#543970', 0, .678, 0, 18);
    if (aceso) {
      k.sph(.098, cor, -.22, .84, .12).sph(.089, cor, .17, 1.04, -.13)
        .sph(.055, '#ffffff', .085, .816, .17);
      for (const s of [-1, 1]) k.cone(.137, .38, cor, s * .595, .04, .185);
    }
    if (!l) {
      for (let j = 0; j < 4; j++) {
        const a = j * Math.PI / 4, u = Math.sin(a) * .218, v = Math.cos(a) * .218;
        k.beam([-u, .39 - v, .59], [u, .39 + v, .59], .032, cor);
      }
      k.sph(.132, '#ffdf63', 0, .39, .612, 1, 1, .44);
    } else {
      k.sph(.187, cor, 0, .39, .59, 1, 1, .27);
      k.sph(.145, FERRO, .073, .457, .626, 1, 1, .21);
    }
  }

  function altar(k, ativo, T) {
    const capa = '#843560', papel = '#fff0c4', brilho = ativo ? '#8afed9' : '#c687fa';
    k.cyl(.56, .64, .11, FERRO, 0, 0, 0, 12).cyl(.58, .58, .06, OURO, 0, .11, 0, 12);
    for (const s of [-1, 1]) {
      // Livro aberto, páginas inclinadas e runas nas duas folhas.
      k.box(.65, .09, .89, capa, .32 * s, .19, 0, 0, 0, s * .15)
        .box(.6, .1, .82, papel, .305 * s, .275, 0, 0, 0, s * .15);
      for (let j = 0; j < 4; j++) k.box(.31, .018, .033, '#884356', s * .33, .381, j * .135 - .155, 0, 0, s * .15);
      k.cyl(.063, .09, .34, papel, .72 * s, 0, -.38).sph(.065, ativo ? brilho : SOL, s * .72, .418, -.38, 1, 1.45, 1, 7);
    }
    k.add(new T.OctahedronGeometry(ativo ? .31 : .21), brilho, 0, .83, -.07, 0, .45, 0, 1, 1.4, 1);
    if (ativo) k.add(new T.TorusGeometry(.38, .034, 6, 18), '#fff1ab', 0, .83, -.07, 1.22, 0, .3);
  }

  const D = {
    id: 'pocao', n: 'Poção em Dobro', ic: 'flask', col: '#8248b6', tag: 'Una Sol e Lua para lançar feitiços',
    skin: 'castelo', floor: ['#d8c6ed', '#f0e4fe'], goal: 5, perExtra: .15, unit: 'feitiços',
    intro: 'Levem os itens pedidos. Uma pessoa acende o Sol, outra acende a Lua. Com os dois acesos, vão ao altar!',
    how: [
      ['flower', 'Dividam os ingredientes', 'Os cartões mostram o que vai em cada caldeirão. Peguem os ingredientes e levem ao Sol ou à Lua, em qualquer ordem.'],
      ['moon', 'Um para cada pessoa', 'O último ingrediente acende o caldeirão. Outra pessoa precisa acender o segundo. Se um apagar, toquem nele de novo. Os ingredientes continuam lá.'],
      ['sparkle', 'Corram para o altar', 'Com os dois acesos, uma pessoa toca no altar para lançar o feitiço. Confiram os próximos pedidos e repitam até bater a meta.'],
    ],
    stations: [
      ...ING.map((id, slot) => ({ slot, ...ITEMS[id] })),
      { slot: 5, n: 'Sol', ic: 'sun', col: '#d66b25' },
      { slot: 6, n: 'Lua', ic: 'moon', col: '#5161c2' },
      { slot: 8, n: 'Altar', ic: 'sparkle', col: '#963d8c' },
    ],
    items: ITEMS, init: receita, use: usar, bot: destino,
    tick(c) {
      const x = c.x;
      if (pronto(x)) return; // o par já sincronizado fica estável até alguém lançar
      for (const l of lados) if (x.aceso[l] && c.t >= x.aceso[l]) x.aceso[l] = 0;
    },
    orders(c) {
      const x = c.x;
      if (pronto(x)) return [{ n: 'Ao altar!', items: [] }];
      return lados.map(l => {
        const pedido = { n: (frio(x, l) ? 'Acenda ' : '') + ASTROS[l], items: x.pedidos[l], done: x.pedidos[l].map(id => x.dados[l].includes(id)) };
        if (x.aceso[l]) pedido.left = (x.aceso[l] - c.t) / janela(c);
        return pedido;
      });
    },
    label(c, i) {
      const x = c.x;
      if (i < 3) return null;
      if (i === 5) return pronto(x) ? { text: 'Lançar!' } : { text: 'Sol + Lua' };
      const l = i - 3;
      if (pronto(x)) return { text: 'Aceso' };
      if (frio(x, l)) return { text: x.donos[l] < 0 ? 'Acenda!' : 'Reacenda!', hot: true };
      if (!x.aceso[l]) return { text: faltam(x, l).map(id => ITEMS[id].n).join('+') };
      const f = (x.aceso[l] - c.t) / janela(c);
      return { text: 'Aceso', f, hot: f < .35 };
    },
    propKey(c, i) { return i === 5 ? String(pronto(c.x)) : i < 3 ? '' : String(!!c.x.aceso[i - 3]); },
    prop(k, i, c, T) {
      if (i === 5) return altar(k, pronto(c.x), T);
      if (i >= 3) return caldeirao(k, i - 3, c.x.aceso[i - 3], T);
      k.cyl(.566, .45, .25, '#925039', 0, .018, 0, 12)
        .cyl(.58, .58, .062, OURO, 0, .246, 0, 12)
        .cyl(.512, .512, .052, FERRO, 0, .272, 0, 12);
      ingrediente(k, ING[i], T, 0, .315, -.075, 1.6);
    },
    drawItem(k, id, T) { ingrediente(k, id, T); },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
  else root.RMCoop.add(D);
})(typeof self !== 'undefined' ? self : this);
