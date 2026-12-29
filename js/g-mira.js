/* Rolê — Mira Relâmpago. A tela envia só a mira e o instante do disparo.
   O anfitrião reconstitui os alvos, confere a recarga e calcula os pontos. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore;
  const { define, ri, rnd, pick, ev, win, COMMON } = C;
  const PENTE = 6, RECARGA = 700;
  const provas = {
    pendulo: { n: 'Pêndulo', d: 'Acompanhe o balanço dos discos.' },
    mergulho: { n: 'Mergulho', d: 'Os discos crescem ao se aproximar.' },
    precisao: { n: 'Precisão', d: 'O centro vale o triplo.' },
    turbo: { n: 'Turbo', d: 'Os discos trocam de lugar mais rápido.' },
  };
  const prova = S => S.cfg.mode === 'circuito' ? ['pendulo', 'mergulho', 'turbo', 'precisao'][(S.round - 1) % 4] : S.cfg.mode;

  // Três corredores em coordenadas de projeção. Cada disco tem uma única janela
  // de vida e o mesmo percurso para todos que disputam a série.
  function alvos(S, q, ms) {
    const k = prova(S), periodo = k === 'turbo' ? 900 : k === 'precisao' ? 1550 : 1280;
    const lista = [];
    for (let i = 0; i < 3; i++) {
      const t = ms / periodo + i * 0.27, j = Math.floor(t), u = t - j;
      if (q.baixa[i] === j) continue;
      const id = j * 3 + i, fase = ((S.sd + id * 137) % 360) * Math.PI / 180;
      const a = fase + u * (k === 'turbo' ? 5 : k === 'precisao' ? 1 : 3);
      const x = (i - 1) * 300 + 42 * Math.sin(a);
      const y = k === 'mergulho' ? -158 + 312 * u : 157 * Math.cos(a);
      const r = k === 'mergulho' ? 75 + 34 * u : 91 + 15 * Math.cos(a * 1.5);
      lista.push({ i, j, x: Math.round(x), y: Math.round(y), r: Math.round(r), ouro: (id + S.sd) % 5 === 0 });
    }
    return lista;
  }

  function zerar() {
    return { pt: 0, ac: 0, centro: 0, tiros: 0, seg: 0, melhor: 0, baixa: [-1, -1, -1], livre: 0, ultimo: null };
  }
  function tiro(S, q, ms, x, y) {
    if (!Number.isInteger(ms) || ms < q.livre || ms >= S.cfg.tempo * 1000 ||
        !Number.isInteger(x) || Math.abs(x) > 1000 || !Number.isInteger(y) || Math.abs(y) > 1000) return false;
    const d = a => (x - a.x) ** 2 + (y - a.y) ** 2;
    const alvo = alvos(S, q, ms).find(a => d(a) <= a.r ** 2);
    q.tiros++;
    q.livre = ms + (q.tiros % PENTE ? 155 : RECARGA);
    let valor = 0, centro = false;
    if (alvo) {
      q.baixa[alvo.i] = alvo.j;
      centro = d(alvo) <= (0.4 * alvo.r) ** 2;
      q.ac++; q.centro += +centro; q.seg++;
      q.melhor = Math.max(q.melhor, q.seg);
      const base = centro ? (prova(S) === 'precisao' ? 30 : 20) : 10;
      valor = base * (alvo.ouro ? 2 : 1) * combo(q);
      q.pt += valor;
    } else q.seg = 0;
    q.ultimo = { ms, x, y, valor, centro };
    return q.ultimo;
  }
  const combo = q => Math.min(4, 1 + Math.floor(q.seg / 3));
  function preparar(S) {
    if (!S.turn) S.sd = ri(S, 1000000);
    S.ph = { k: 'miraPronto', lim: 30 };
    S.mi = zerar();
    ev(S, 'turn', S.turn);
  }
  function fechar(S, p) {
    const q = S.mi, pl = S.pl[p];
    pl.pt += q.pt; pl.ac += q.ac; pl.centro += q.centro; pl.tiros += q.tiros;
    pl.melhor = Math.max(pl.melhor, q.melhor);
    ev(S, 'serie', p, q.pt, q.ac, q.tiros, q.centro, pl.pt);
    if (p + 1 === S.pl.length) {
      if (S.last || S.round >= S.cfg.rod) {
        let L = S.pl.map((_, i) => i);
        for (const campo of ['pt', 'centro', 'ac']) {
          const max = Math.max(...L.map(i => S.pl[i][campo]));
          L = L.filter(i => S.pl[i][campo] === max);
          if (L.length === 1) return win(S, L[0], campo);
        }
        return win(S, -1, 'igual');
      }
      S.round++; S.turn = 0;
    } else S.turn++;
    preparar(S);
  }

  const E = define({
    id: 'mira', n: 'Mira Relâmpago', ic: 'target', min: 2, max: 8,
    tag: 'FPS de alvos móveis e combos', col: '#096897',
    modes: [
      { k: 'circuito', n: 'Circuito', d: 'O desafio muda a cada série. Comece pelo pêndulo.', ic: 'shuffle' },
      { k: 'precisao', n: 'Precisão', d: 'Discos mais lentos. Acertar o centro vale o triplo.', ic: 'crosshair' },
      { k: 'turbo', n: 'Turbo', d: 'Os discos ficam menos de um segundo no ar.', ic: 'lightning' },
    ],
    schema: [['Estande', [
      { k: 'rod', l: 'Séries por pessoa', o: [1, 2, 3, 5], d: 2, f: 'n' },
      { k: 'tempo', l: 'Duração da série', o: [10, 15, 20], d: 15, f: 's' },
      ...COMMON().filter(f => f.k !== 'timer'),
    ]]],
    presets: {
      padrao: { n: 'Padrão', d: 'Duas séries de 15 s.', c: {} },
      rapido: { n: 'Tiro curto', d: 'Uma série de 10 s.', c: { rod: 1, tempo: 10 } },
      longo: { n: 'Maratona', d: 'Cinco séries de 20 s.', c: { rod: 5, tempo: 20 } },
    },
    dur: { serie: 1800, win: 1300, last: 1300 },
    create(S) {
      S.pl.forEach(p => Object.assign(p, { pt: 0, ac: 0, centro: 0, tiros: 0, melhor: 0 }));
      preparar(S);
    },
    act(S, p, a) {
      if (S.ph.k === 'miraPronto') {
        if (a.t === 'passar') return fechar(S, p);
        if (a.t !== 'pronto') return false;
        // Tempo da contagem e folga da rede. Disparar não reinicia o relógio.
        S.ph = { k: 'miraTiro', lim: S.cfg.tempo + 3 };
        ev(S, 'inicio', p);
        return;
      }
      if (a.t === 'fim') return fechar(S, p);
      return a.t === 'tiro' && !!tiro(S, S.mi, a.ms, a.x, a.y);
    },
    auto: S => ({ t: S.ph.k === 'miraPronto' ? 'passar' : 'fim' }),
    bot(S, p, lv) {
      if (S.ph.k === 'miraPronto') return { t: 'pronto' };
      const q = S.mi;
      let ms = q.livre + ri(S, 250) + [0, 540, 330, 130][lv];
      while (ms < S.cfg.tempo * 1000) {
        const L = alvos(S, q, ms);
        if (L.length) {
          const a = (lv > 1 && L.find(x => x.ouro)) || pick(S, L);
          const desvio = a.r * rnd(S) * [0, 1.55, 1.23, 1.08][lv], ang = rnd(S) * 2 * Math.PI;
          return { t: 'tiro', ms, x: Math.round(a.x + desvio * Math.cos(ang)), y: Math.round(a.y + desvio * Math.sin(ang)) };
        }
        ms += 100;
      }
      return { t: 'fim' };
    },
    botMs: S => S.ph.k === 'miraPronto' ? 450 : 85,
    think: S => S.ph.k === 'miraPronto' ? 1500 : 550,
    score: (S, p) => S.pl[p].pt + S.pl[p].centro / 1000 + S.pl[p].ac / 1000000,
  });
  Object.assign(E, {
    tiro, alvos, combo, PENTE, RECARGA, desafio: S => provas[prova(S)],
    HOW: { pt: 'Somou mais pontos', centro: 'Desempatou com mais acertos no centro', ac: 'Desempatou com mais acertos', igual: 'Mesmos pontos e acertos' },
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
