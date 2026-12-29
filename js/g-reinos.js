/* Rolê — Reinos de Bolso. Escolhas simultâneas, três rotas e dois castelos. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports;
  const { define, rnd, pick, shuffle, ev, win, COMMON } = N_ ? require('./core.js') : root.RMCore;
  const TERRA = ['Bosque', 'Lago', 'Vulcão'];
  const PODER = {
    cura: 'Cura 2 de vida do seu castelo.',
    gelo: 'O rival nesta rota perde 2 de ataque agora.',
    luz: 'Dá 1 de vida aos seus outros bichos.',
    raio: 'Tira 1 de vida do castelo rival.',
  };
  const CARTAS = [
    ['Brotico', 2, 5, 'luz'], ['Chapéu', 2, 4, 'cura'], ['Zunido', 3, 2, 'raio'], ['Nevim', 2, 3, 'gelo'],
    ['Pinça', 2, 4, 'raio'], ['Gotinha', 1, 6, 'cura'], ['Lulito', 2, 3, 'gelo'], ['Marola', 3, 3, 'luz'],
    ['Fagulha', 3, 2, 'raio'], ['Caldeira', 1, 5, 'gelo'], ['Brasa', 3, 2, 'cura'], ['Pavio', 2, 5, 'luz'],
  ].map(([n, at, hp, poder], i) => ({ n, at, hp, poder, terra: Math.floor(i / 4) }));
  const indices = CARTAS.map((_, i) => i);
  const ataque = (b, terra) => Math.max(0, CARTAS[b.id].at + (CARTAS[b.id].terra === terra ? 1 : 0) - (b.gelo || 0));

  // Primeiro entram as duas criaturas. Só depois os poderes escolhem seus alvos.
  // Cada etapa devolve uma mesa nova, para a animação poder rever a anterior.
  const copia = pl => pl.map(q => ({ ...q, rotas: q.rotas.map(b => b && { ...b }) }));
  function invoca(pl, jogadas, limite) {
    const mesa = copia(pl);
    jogadas.forEach(({ id, r }, p) => { mesa[p].rotas[r] = { id, hp: CARTAS[id].hp }; });
    jogadas.forEach(({ id, r }, p) => {
      const q = mesa[p], rival = mesa[1 - p].rotas[r];
      switch (CARTAS[id].poder) {
        case 'cura': q.vida = Math.min(limite, q.vida + 2); break;
        case 'gelo': if (rival) rival.gelo = 2; break;
        case 'luz': q.rotas.forEach((b, i) => { if (b && i !== r) b.hp++; }); break;
      }
    });
    // Toda cura vem antes dos raios, independentemente da ordem de envio.
    jogadas.forEach(({ id }, p) => { if (CARTAS[id].poder === 'raio') mesa[1 - p].vida--; });
    return mesa;
  }
  function combate(pl, terras) {
    const fim = copia(pl);
    pl.forEach((q, p) => q.rotas.forEach((b, r) => {
      if (!b) return;
      const dano = ataque(b, terras[r]), alvo = fim[1 - p];
      if (alvo.rotas[r]) alvo.rotas[r].hp -= dano;
      else alvo.vida -= dano;
    }));
    fim.forEach(q => {
      q.vida = Math.max(0, q.vida);
      q.rotas.forEach((b, r) => {
        if (!b) return;
        if (b.hp <= 0) q.rotas[r] = null;
        else delete b.gelo;
      });
    });
    return fim;
  }
  const fase = S => ({ k: 'invoca', sim: 1, got: {}, lim: S.cfg.timer });
  function resolve(S) {
    const jogadas = S.stock.jogadas, inicio = invoca(S.pl, jogadas, S.cfg.vida);
    ev(S, 'duelo', S.terras, jogadas, inicio);
    S.pl = combate(inicio, S.terras);
    S.stock.jogadas = [];
    const [a, b] = S.pl.map(q => q.vida), caiu = !a || !b;
    if (caiu || S.last || S.round >= S.cfg.rod) {
      return win(S, a === b ? -1 : a > b ? 0 : 1, a === b ? 'igual' : caiu ? 'queda' : 'defesa');
    }
    S.round++;
    if (S.cfg.mode === 'giro') S.terras = [S.terras[2], S.terras[0], S.terras[1]];
    S.ph = fase(S);
  }

  // O bot só conhece a própria mão e o tabuleiro público. No nível difícil
  // pondera as respostas possíveis em cada rota, sem espiar a escolha do rival.
  function bot(S, p, lv) {
    const opcoes = S.hands[p].flatMap((id, i) => S.terras.map((_, r) => ({ id, i, r })));
    let melhor = pick(S, opcoes);
    if (lv > 1) {
      const respostas = lv === 2 ? [null] : S.terras.flatMap((_, r) => indices.map(id => ({ id, r })));
      const valor = q => q.vida + (S.last || S.round === S.cfg.rod ? 0 : q.rotas.reduce((v, b, r) => v + (b ? b.hp * 0.39 + ataque(b, S.terras[r]) * 0.65 : 0), 0));
      let max = -Infinity;
      for (const acao of opcoes) {
        let soma = 0;
        for (const resp of respostas) {
          const jogadas = [];
          jogadas[p] = acao;
          if (resp) jogadas[1 - p] = resp;
          const fim = combate(invoca(S.pl, jogadas, S.cfg.vida), S.terras);
          const a = fim[p], b = fim[1 - p];
          soma += !a.vida || !b.vida ? Math.sign(a.vida - b.vida) * 50 : valor(a) - valor(b);
        }
        const nota = soma / respostas.length + rnd(S) * (lv === 2 ? 3.5 : 0.35);
        if (nota > max) { max = nota; melhor = acao; }
      }
    }
    return { t: 'jogar', rodada: S.round, i: melhor.i, r: melhor.r };
  }
  const E = define({
    id: 'reinos', n: 'Reinos de Bolso', ic: 'castle-turret', min: 2, max: 2, col: '#6445ae',
    tag: 'Jogue criaturas e defenda o castelo em três rotas',
    modes: [
      { k: 'fixo', n: 'Terras fixas', d: 'Bosque, lago e vulcão ficam na mesma ordem até o fim.', ic: 'castle-turret' },
      { k: 'giro', n: 'Terras em giro', d: 'Os terrenos andam uma rota para a direita por rodada. Os bichos ficam.', ic: 'arrows-clockwise' },
    ],
    schema: [['Duelo', [
      { k: 'vida', l: 'Vida de cada castelo', o: [10, 16, 24], d: 16, f: 'n' },
      { k: 'rod', l: 'Limite de rodadas', o: [6, 10, 14], d: 10, f: 'n', h: 'No fim vence quem tiver mais vida no castelo.' },
      ...COMMON(30),
    ]]],
    presets: {
      padrao: { n: 'Padrão', d: '16 de vida e até 10 rodadas.', c: {} },
      curto: { n: 'Cerco relâmpago', d: '10 de vida e até 6 rodadas.', c: { vida: 10, rod: 6, timer: 15 } },
      longo: { n: 'Fortaleza', d: '24 de vida e até 14 rodadas.', c: { vida: 24, rod: 14 } },
    },
    dur: { duelo: 2400, win: 1300, last: 1300 },
    create(S) {
      S.pl.forEach(q => { q.vida = S.cfg.vida; q.rotas = [null, null, null]; });
      S.terras = [0, 1, 2];
      S.stock = { jogadas: [], montes: S.pl.map(() => shuffle(S, indices.slice()).concat(shuffle(S, indices.slice()))) };
      S.hands = S.stock.montes.map(m => m.splice(-4));
      S.ph = fase(S);
    },
    act(S, p, a) {
      const { i, r } = a, h = S.hands[p];
      if (a.t !== 'jogar' || a.rodada !== S.round || !Number.isInteger(i) || i < 0 || i >= h.length || !Number.isInteger(r) || r < 0 || r >= 3) return false;
      S.stock.jogadas[p] = { id: h[i], r };
      h[i] = S.stock.montes[p].pop();
      S.ph.got[p] = 1;
      if (S.ph.got[1 - p]) resolve(S);
    },
    bot, score: (S, p) => S.pl[p].vida,
  });
  Object.assign(E, {
    CARTAS, TERRA, PODER, ataque, combate,
    HOW: { igual: 'Os dois castelos terminaram com a mesma vida', queda: 'Derrubou o castelo rival', defesa: 'Terminou com mais vida no castelo' },
    hide: S => ({ h: S.hands, s: S.stock }),
    unhide(S, x) { S.hands = x.h; S.stock = x.s; },
    peek: (S, p) => S.hands[p],
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
