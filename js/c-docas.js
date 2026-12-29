/* Rolê — Docas a Mil. Dois cargueiros, um farol e uma equipe. */
(function (root) {
  'use strict';

  const CARGAS = ['laranja', 'peixe', 'flor'], FAROL = 5;
  const pronto = b => b.carga.length === b.pedido.length;
  const falta = b => b.pedido.filter(id => !b.carga.includes(id));
  const barcos = c => c.x.barcos;
  const segundos = (c, b) => Math.ceil((b.fim - c.t) / 10) + 's';

  // Cada cais tem seu próprio prazo. Um navio completo ainda precisa do farol.
  function atracar(c, i, atrasou) {
    const x = c.x, primeira = !x.barcos[i];
    const sorte = () => (x.r = x.r * 48271 % 2147483647) / 2147483647;
    let pedido;
    if (primeira) pedido = i ? ['flor', 'laranja'] : ['laranja', 'peixe'];
    else {
      const outro = x.barcos[1 - i].pedido;
      const qtd = c.mode === 'leve' ? 2 : sorte() < (c.mode === 'turbo' ? .5 : .25) ? 3 : 2;
      // Permutar dois tipos de carga diferentes, evitando dois pedidos iguais.
      let a = Math.floor(sorte() * 3);
      if (qtd === 2 && outro.includes(CARGAS[a]) && outro.includes(CARGAS[(a + 1) % 3])) a = (a + 1) % 3;
      pedido = Array.from({ length: qtd }, (_, j) => CARGAS[(a + j) % 3]);
    }
    const prazo = ({ leve: 320, normal: 205, turbo: 150 })[c.mode] + (pedido.length - 2) * 50 + (i ? 30 : 0);
    x.barcos[i] = { pedido, carga: [], prazo, fim: c.t + prazo, perdeu: atrasou ? c.t + 15 : 0 };
  }
  function usar(c, p, i) {
    if (i < 3) {
      const id = CARGAS[i], antes = c.hand[p];
      c.hand[p] = id;
      return (antes === id ? 'Já leva ' : antes ? 'Trocou por ' : 'Pegou ') + id;
    }
    if (i === FAROL) {
      const prontos = barcos(c).map(pronto);
      if (!prontos.some(Boolean)) return 'Complete um barco primeiro';
      prontos.forEach((ok, j) => { if (ok) { c.score++; atracar(c, j, false); } });
      if (prontos.every(Boolean)) { c.score++; return 'Comboio! +3 selos'; }
      return 'Barco a caminho! +1 selo';
    }
    const b = barcos(c)[i - 3], id = c.hand[p];
    if (pronto(b)) return 'Pronto! Acione o farol';
    if (!falta(b).includes(id)) return 'Falta ' + falta(b).join(', ');
    b.carga.push(id); c.hand[p] = '';
    return pronto(b) ? 'Pronto! Acione o farol' : 'Embarcou ' + id;
  }

  function bot(c, p) {
    const B = barcos(c), mao = c.hand[p], completos = B.filter(pronto);
    const urgente = completos.some(b => Math.min(b.fim, c.end) - c.t <= 45);
    if (completos.length === 2 || urgente) return c.dest.includes(FAROL) ? -1 : FAROL;

    // Descontar primeiro os volumes a caminho do cais certo. Se houver dois
    // barcos pedindo o mesmo item, a segunda pessoa cobre o outro cais.
    const pendentes = B.map(falta), fila = [0, 1].sort((a, b) => B[a].fim - B[b].fim);
    for (let j = 0; j < c.n; j++) {
      const i = c.dest[j] - 3;
      if (j !== p && pendentes[i]) pendentes[i] = pendentes[i].filter(id => id !== c.hand[j]);
    }
    const destino = fila.find(i => pendentes[i].includes(mao));
    if (destino != null) return destino + 3;

    // Reservar o que os colegas já estão buscando. Quem está com uma
    // carga obsoleta pode trocar o item na fonte em vez de ficar parado.
    for (let j = 0; j < c.n; j++) {
      if (j === p || pendentes[c.dest[j] - 3]) continue;
      const id = CARGAS[c.dest[j]] || c.hand[j];
      const i = fila.find(i => pendentes[i].includes(id));
      if (i != null) pendentes[i] = pendentes[i].filter(v => v !== id);
    }
    for (const i of fila) if (pendentes[i].length) {
      const livre = pendentes[i].find(id => !c.dest.includes(CARGAS.indexOf(id)));
      return CARGAS.indexOf(livre || pendentes[i][0]);
    }
    return -1;
  }

  const marinho = '#153354', gelo = '#f4fbff', amarelo = '#ffcd36', vermelho = '#ef513e';
  const cores = ['#ff981f', '#3ecaf5', '#fa4e9c'];
  function mercadoria(k, i, x, y, z, s) {
    if (i === 0) {
      k.sph(.253 * s, cores[i], x, y + .244 * s, z, 1, .96, 1, 10);
      k.sph(.1 * s, '#3d9c38', x + .089 * s, y + .49 * s, z, 1.18, .48, .63, 7);
      k.sph(.046 * s, '#ffe578', x - .088 * s, y + .438 * s, z + .121 * s, 1, .46, .8, 6);
    } else if (i === 1) {
      k.sph(.168 * s, cores[i], x - .066 * s, y + .16 * s, z, 1.56, .95, 1.1, 9);
      for (const d of [-1, 1]) {
        k.sph(.086 * s, '#116eaf', x + .236 * s, y + .16 * s, z + d * .071 * s, 1.18, .58, 1.1, 6);
        k.sph(.041 * s, marinho, x - .178 * s, y + .285 * s, z + d * .083 * s, 1, .84, 1, 7);
      }
    } else {
      for (let j = 0; j < 5; j++) {
        const a = j * 2 * Math.PI / 5;
        k.sph(.146 * s, cores[i], x + Math.cos(a) * .173 * s, y + .124 * s, z + Math.sin(a) * .173 * s, 1, .82, 1, 7);
      }
      k.sph(.116 * s, amarelo, x, y + .231 * s, z, 1, .87, 1, 8);
    }
  }

  function banca(k, i) {
    k.box(1.57, .225, 1.04, '#8b4a2c', 0, 0, 0);
    for (const d of [-1, 1]) {
      k.box(.083, .35, 1.12, '#e6a25a', d * .768, 0, 0);
      for (const y of [.025, .2]) k.box(1.57, .14, .067, '#f4bd74', 0, y, d * .531);
      for (const z of [-.56, .56]) k.box(.093, .375, .068, marinho, d * .664, 0, z);
    }
    const n = i === 0 ? 3 : 2;
    for (let j = 0; j < n * 2; j++) {
      const x = ((j % n + .5) / n - .5) * 1.46;
      mercadoria(k, i, x, .236, j < n ? -.246 : .246, i === 1 ? 1 : .84);
    }
  }
  function barco(k, b, cor, T) {
    k.box(1.71, .056, 1.23, '#50d7ea', 0, 0, 0);
    for (const d of [-1, 1]) {
      k.sph(.12, gelo, .51 * d, .055, d * .531, 1.6, .23, .28, 7);
      k.sph(.097, gelo, .157 * d, .055, d * .531, 1.05, .23, .28, 7);
    }
    const casco = (r, base, y, h, c) => k.add(new T.CylinderGeometry(r, base, h, 12), c, 0, y + h / 2, 0, 0, 0, 0, 1, 1, .56);
    casco(.85, .639, .058, .2, marinho); casco(.86, .85, .258, .14, cor); casco(.85, .85, .398, .068, gelo);
    k.box(.395, .3, .55, gelo, -.372, .465, 0);
    k.box(.405, .122, .558, '#2095c0', -.372, .612, 0);
    k.box(.456, .073, .627, cor, -.372, .766, 0);
    k.cyl(.084, .092, .17, marinho, -.4, .838, 0, 9).cyl(.095, .095, .069, amarelo, -.4, 1.005, 0, 9);
    for (const d of [-1, 1]) {
      k.sph(.105, marinho, -.277, .232, .425 * d, 1, 1, .54, 9);
      k.sph(.105, marinho, .277, .232, .425 * d, 1, 1, .54, 9);
    }
    b.carga.forEach((id, j) => {
      const x = j === 2 ? .468 : .064, z = j === 2 ? 0 : j ? -.164 : .164;
      k.box(.321, .269, .289, cores[CARGAS.indexOf(id)], x, .466, z);
      k.box(.061, .28, .296, '#ffe9c2', x, .466, z);
    });
  }

  function farol(k, B) {
    const prontoUm = B.some(pronto);
    k.cyl(.41, .484, .09, marinho, 0, 0, 0, 14);
    for (let j = 0; j < 4; j++) k.cyl(.287 - .023 * j, .31 - .023 * j, .145, j % 2 ? gelo : vermelho, 0, .09 + j * .145, 0, 14);
    k.cyl(.307, .252, .083, marinho, 0, .67, 0, 14);
    k.cyl(.178, .178, .25, prontoUm ? '#fff68a' : '#93c0d7', 0, .75, 0, 12);
    for (const d of [-1, 1]) k.cyl(.024, .024, .26, marinho, d * .177, .75, 0, 6);
    k.cone(.275, .157, vermelho, 0, 1, 0, 12);
    k.sph(.057, amarelo, 0, 1.145, 0, 1, 1, 1, 7);
    k.box(.132, .213, .074, marinho, 0, .09, .265);
    B.forEach((b, i) => {
      const x = i ? .636 : -.636;
      k.cyl(.153, .18, .22, i ? '#1463ca' : vermelho, x, 0, 0, 10);
      k.sph(.159, pronto(b) ? amarelo : marinho, x, .214, 0, 1, .74, 1, 8);
      if (pronto(b)) k.box(.41, .09, .09, amarelo, x, .851, 0);
    });
  }

  const D = {
    id: 'docas', n: 'Docas a Mil', ic: 'boat', col: '#00798a',
    tag: 'Carreguem barcos e formem comboios', skin: 'orla', floor: ['#f7c788', '#f3b975'],
    goal: 10, unit: 'selos',
    intro: 'Pegue uma carga, leve ao barco que pediu e acione o farol. Dois barcos juntos rendem 3 selos!',
    how: [
      ['basket', 'Separem as cargas', 'Os pedidos no alto mostram o que cada barco precisa. Pegue laranja, peixe ou flor nas bancas de baixo. Uma carga por vez.'],
      ['boat', 'Carreguem os barcos', 'Leve a carga ao barco que pediu. A ordem é livre. Para trocar o que está na mão, vá a outra banca.'],
      ['lighthouse', 'Despachem pelo farol', 'Acione o farol antes que o prazo acabe. Um barco completo rende 1 selo. Dois juntos rendem 3. Quem perde o prazo parte sem dar selos.'],
    ],
    stations: [
      { slot: 7, n: 'Laranja', ic: 'orange', col: '#dd7415' },
      { slot: 8, n: 'Peixe', ic: 'fish', col: '#0d8cae' },
      { slot: 9, n: 'Flor', ic: 'flower', col: '#d23986' },
      { slot: 0, n: 'Coral', ic: 'boat', col: '#d84032' },
      { slot: 2, n: 'Azul', ic: 'boat', col: '#1463ca' },
      { slot: 1, n: 'Farol', ic: 'lighthouse', col: '#215365' },
    ],
    items: {
      laranja: { n: 'Laranja', ic: 'orange', col: '#dd7415' },
      peixe: { n: 'Peixe', ic: 'fish', col: '#0d8cae' },
      flor: { n: 'Flor', ic: 'flower', col: '#d23986' },
    },
    init(c) {
      c.x = { r: (c.seed >>> 0) % 2147483647 || 1, barcos: [] };
      atracar(c, 0, false); atracar(c, 1, false);
    },
    tick(c) {
      barcos(c).forEach((b, i) => { if (c.t >= b.fim) atracar(c, i, true); });
    },
    use: usar, bot,
    orders(c) {
      return barcos(c).map((b, i) => ({
        n: D.stations[i + 3].n + ' · ' + segundos(c, b), left: (b.fim - c.t) / b.prazo,
        items: b.pedido.slice(), done: b.pedido.map(id => b.carga.includes(id)),
      }));
    },
    label(c, i) {
      if (i < 3) return null;
      if (i === FAROL) {
        const n = barcos(c).filter(pronto).length;
        return { text: ['Aguardando', 'Zarpar!', 'Comboio!'][n] };
      }
      const b = barcos(c)[i - 3], s = segundos(c, b);
      const text = pronto(b) ? 'Farol! ' + s : b.perdeu > c.t ? 'Novo barco' : b.carga.length + '/' + b.pedido.length + ' · ' + s;
      return { text, f: (b.fim - c.t) / b.prazo, hot: b.fim - c.t <= 50 };
    },
    prop(k, i, c, T) {
      if (i < 3) banca(k, i);
      else if (i === FAROL) farol(k, barcos(c));
      else barco(k, barcos(c)[i - 3], D.stations[i].col, T);
    },
    propKey(c, i) {
      if (i < 3) return '';
      if (i === FAROL) return barcos(c).map(pronto).join();
      return barcos(c)[i - 3].carga.join();
    },
    drawItem(k, id) { mercadoria(k, CARGAS.indexOf(id), 0, 0, 0, 1); },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = D; else root.RMCoop.add(D);
})(typeof self !== 'undefined' ? self : this);
