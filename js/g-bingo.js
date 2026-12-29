/* Rolê — Bingo de quermesse: cartela de 1 a 75, bolas no ritmo do servidor, marcação sozinha ou no dedo. Tudo é público, não há segredo:
   a próxima bola só é sorteada na hora de sair. S.bl = bolas que já saíram; q.ct = cartelas (25 números, o meio é 0); q.mk = marcas de cada cartela (25 bits). */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, { define, ri, rnd, shuffle, ev, win, COMMON } = C;
  const LET = ['B', 'I', 'N', 'G', 'O'], letra = n => LET[Math.floor((n - 1) / 15)], MEIO = 1 << 12, CHEIA = (1 << 25) - 1;
  // linhas, colunas e diagonais
  const LIN = []; for (let i = 0; i < 5; i++) { let a = 0, b = 0; for (let j = 0; j < 5; j++) { a |= 1 << (i * 5 + j); b |= 1 << (j * 5 + i); } LIN.push(a, b); } LIN.push([0, 6, 12, 18, 24].reduce((a, i) => a | 1 << i, 0), [4, 8, 12, 16, 20].reduce((a, i) => a | 1 << i, 0));
  // prêmios: 0 quatro cantos, 1 linha, 2 cartela cheia
  const PREM = ['Quatro cantos', 'Linha', 'Cartela cheia'], ALVO = [[1 | 1 << 4 | 1 << 20 | 1 << 24], LIN, [CHEIA]], VALE = [1, 2, 3], bits = x => { let n = 0; while (x) { x &= x - 1; n++; } return n; };
  // bordões da quermesse, um para cada número
  const BORDAO = ('o primeiro da fila|par de chinelos|três pulinhos|os pés da mesa|bate aqui a mão|meia dúzia de ovos|a semana inteira|óculos deitado|quase, quase dez|nota de boletim|dois postes na rua|uma dúzia de pastéis|gato que cruzou a rua|véspera de festa|quinze minutinhos só|panela no fogo|sanfona afinada|já pode dirigir|lencinho no pescoço|todos os dedos|pião rodando|dois patos no lago|bandeirinha torta|o dia inteiro|um quarto de bolo|milho na brasa|chuva no arraial|fevereiro acabou|quase fim do mês|trinta e já foi|fogueira acesa|balde na pescaria|diga trinta e três|vento na barraca|canjica quentinha|três caixas de ovos|febre de bingo|bota apertada|quase quarentão|pé de moleque|paçoca esfarelou|sapato furado|chapéu de palha|par de cadeiras|meio tempo de jogo|dança da vassoura|pulou a fogueira|dois dias sem dormir|quase meio cento|meio cento de broa|mais um na quadrilha|baralho completo|correio elegante|bolo de fubá|curva fechada|cadeira de balanço|cocada na travessa|galinha no poleiro|último minuto|uma hora certinha|vizinha na janela|cuscuz na panela|carroça passando|tabuleiro de damas|vovó na pista|a estrada velha|botina engraxada|quentão sem álcool|de ponta-cabeça|cantou o galo|trio de violeiros|pipoca estourou|tropeçou na barraca|quase o maior de todos|o maior de todos').split('|');

  // ---------- Contas ----------
  const saiu = S => { const o = new Uint8Array(76); o[0] = 1; S.bl.forEach(n => { o[n] = 1; }); return o; };
  const certo = (ct, o) => ct.reduce((a, n, i) => o[n] ? a | 1 << i : a, 0); // casas da cartela que já foram chamadas
  const acha = (k, m) => ALVO[k].find(a => (m & a) === a) || 0, perto = (k, m) => Math.min(...ALVO[k].map(a => bits(a & ~m)));
  const vale = (S, k) => S.cfg.mode === 'festa' ? VALE[k] : 1, abertos = S => S.pm.filter(k => S.gn[k] == null);
  // quantos números faltam para o próximo prêmio aberto, na melhor cartela (pelas bolas chamadas)
  const falta = (S, p) => { const o = saiu(S), A = abertos(S); if (!A.length) return 0; return Math.min(...S.pl[p].ct.map(c => { const m = certo(c, o); return Math.min(...A.map(k => perto(k, m))); })); };
  const preso = (S, p) => Math.max(0, (S.pl[p].tv || 0) - S.bl.length);

  // ---------- Partida ----------
  function cartela(S) { const c = Array(25).fill(0); for (let k = 0; k < 5; k++) { const L = shuffle(S, Array.from({ length: 15 }, (_, i) => k * 15 + i + 1)); for (let r = 0; r < 5; r++) if (r !== 2 || k !== 2) c[r * 5 + k] = L[r]; } return c; }
  const espera = S => { S.ph = { k: S.jt === 0 ? 'bl' : 'br', sim: 1, got: {}, lim: S.cfg.rit }; if (S.jt === 0) S.ph.free = 1; }; // 'br' mantém o relógio com várias pessoas no mesmo aparelho; as duas fases não contam ausência
  function rodada(S) { S.rd++; S.round = S.rd; S.bl = []; S.gn = {}; S.gb = {}; S.pl.forEach(q => { q.ct = Array.from({ length: S.cfg.car }, () => cartela(S)); q.mk = q.ct.map(() => MEIO); q.tv = 0; }); ev(S, 'rod', S.rd); espera(S); }
  // várias pessoas com direito ao mesmo prêmio: cada uma tira uma pedra do saquinho e a maior leva
  function pedra(S, L) { if (L.length < 2) return null; const b = shuffle(S, Array.from({ length: 75 }, (_, i) => i + 1)); return L.map((p, i) => [p, b[i]]); }
  const maior = P => P.reduce((a, b) => b[1] > a[1] ? b : a)[0];
  function premia(S, k, L) { // L = [[pessoa, cartela, casas], …]
    const P = pedra(S, L.map(x => x[0])), p = P ? maior(P) : L[0][0], x = L.find(q => q[0] === p), v = vale(S, k); S.gn[k] = p; S.gb[k] = S.bl.length; S.pl[p].pt += v; S.pl[p].pr.push(k); ev(S, 'gan', p, k, x[1], x[2], v, P);
  }
  // confere as cartelas de todos pelo que já foi chamado; sobra = 1 encerra os prêmios que ninguém gritou
  function confere(S, sobra) { const o = saiu(S); for (const k of abertos(S)) { const L = []; S.pl.forEach((q, p) => { for (let c = 0; c < q.ct.length; c++) { const a = acha(k, certo(q.ct[c], o)); if (a) { L.push([p, c, a]); break; } } }); if (L.length) premia(S, k, L); else if (sobra) S.gn[k] = -1; } }
  const acabou = S => abertos(S).length === 0 || S.gn[2] != null;
  function fecha(S) {
    if (S.rd < S.cfg.rod && !S.last) return rodada(S); const m = Math.max(...S.pl.map(q => q.pt)), L = S.pl.map((q, i) => q.pt === m ? i : -1).filter(i => i >= 0); if (L.length < 2) return win(S, L[0], S.last && S.rd < S.cfg.rod ? 'tempo' : S.cfg.rod > 1 || S.cfg.mode === 'festa' ? 'pontos' : S.cfg.mode);
    const P = pedra(S, L); ev(S, 'des', P, maior(P)); win(S, maior(P), 'pedra');
  }
  function bola(S) {
    if (S.jt == null || !S.bl.length) { const m = S.mm; S.jt = m && m.some((x, i) => x !== i) ? 1 : 0; } // mais de uma pessoa no mesmo aparelho
    if (S.bl.length > 74) { confere(S, 1); return fecha(S); } const o = saiu(S), R = []; for (let n = 1; n < 76; n++) if (!o[n]) R.push(n); const n = R[ri(S, R.length)]; S.bl.push(n); ev(S, 'bola', n, S.bl.length); if (!S.cfg.dedo) { confere(S); if (acabou(S)) return fecha(S); } espera(S);
  }

  const E = define({
    id: 'bingo', n: 'Bingo', ic: 'ticket', min: 2, max: 8, tag: 'Bingo de quermesse, com bordão e tudo', col: '#b8562b',
    modes: [{ k: 'linha', n: 'Linha', d: 'Feche uma linha, coluna ou diagonal.', ic: 'line-segment' }, { k: 'cheia', n: 'Cartela cheia', d: 'Só vale com a cartela toda marcada.', ic: 'grid-nine' }, { k: 'festa', n: 'Festa', d: 'Três prêmios: quatro cantos vale 1, linha vale 2 e cartela cheia vale 3.', ic: 'confetti' }],
    schema: [['Bingo', [{ k: 'dedo', l: 'Marcar no dedo', b: 1, d: 1, h: 'Toque no número e depois em BINGO! antes dos outros. Desligado: a cartela se marca sozinha.' }, { k: 'car', l: 'Cartelas por pessoa', o: [1, 2, 3], d: 1, f: 'n' }, { k: 'rit', l: 'Tempo para marcar cada bola', o: [2, 4, 7, 11], d: 4, f: 's' }, { k: 'rod', l: 'Rodadas', o: [1, 3, 5], d: 1, f: 'n', h: 'Empatou nos pontos? Cada um tira uma pedra e a maior leva.' }, ...COMMON(20).slice(1)]]],
    presets: { padrao: { n: 'Padrão', d: 'Uma cartela, marcando no dedo.', c: {} }, vovo: { n: 'Sossegado', d: 'A cartela se marca sozinha.', c: { dedo: 0 } }, ligeiro: { n: 'Mão ligeira', d: 'Três cartelas e bolas rápidas.', c: { car: 3, rit: 2 } } },
    dur: { rod: 1500, bola: 1900, gan: e => 3600 + (e[6] ? 1500 : 0), erro: 0, des: 3400, win: 1300, last: 1300 },
    create(S) { S.pl.forEach(q => { q.pt = 0; q.pr = []; }); S.jt = null; S.pm = S.cfg.mode === 'festa' ? [0, 1, 2] : [S.cfg.mode === 'linha' ? 1 : 2]; S.rd = 0; S.hands = []; rodada(S); },
    act(S, p, a) {
      const q = S.pl[p], n = q.ct.length, val = m => Number.isInteger(m) && m >= 0 && m <= CHEIA;
      if (a.t === 'seg') return a.k === S.H.seed ? bola(S) : false; // só o servidor conhece este número: é o tempo da bola que acabou
      if (a.t === 'ok') { S.ph.got[p] = 1; if (S.pl.every((_, i) => S.ph.got[i])) bola(S); return; }
      if (!S.cfg.dedo) return false;
      if (a.t === 'mk') { if (!Number.isInteger(a.c) || a.c < 0 || a.c >= n || !val(a.m) || a.r !== S.rd) return false; q.mk[a.c] = a.m | MEIO; return; }
      if (a.t !== 'bingo' || !Array.isArray(a.m) || a.m.length !== n || !a.m.every(val) || a.r !== S.rd || preso(S, p)) return false; q.mk = a.m.map(m => m | MEIO);
      const o = saiu(S), L = []; for (const k of abertos(S)) for (let c = 0; c < n; c++) { const t = acha(k, q.mk[c] & certo(q.ct[c], o)); if (t) { L.push([k, c, t]); break; } }
      if (!L.length && S.pm.some(k => S.gb[k] === S.bl.length && S.gn[k] !== p && q.ct.some((x, c) => acha(k, q.mk[c] & certo(x, o))))) return false; // gritou certo, só que um instante depois: não trava
      if (!L.length) { q.tv = S.bl.length + 2; ev(S, 'erro', p); return; } for (const [k, c, t] of L) premia(S, k, [[p, c, t]]); if (acabou(S)) fecha(S);
    },
    bot(S, p, lv) {
      const q = S.pl[p]; if (!S.cfg.dedo || preso(S, p) || !S.bl.length) return { t: 'ok' }; const f = falta(S, p), o = saiu(S), m = q.ct.map(c => certo(c, o));
      if (f === 0) return rnd(S) < [0, 0.6, 0.86, 0.98][lv] ? { t: 'bingo', m, r: S.rd } : { t: 'ok' }; return lv === 1 && f === 1 && rnd(S) < 0.02 ? { t: 'bingo', m, r: S.rd } : { t: 'ok' };
    },
    auto: S => ({ t: 'seg', k: S.H.seed }), score: (S, p) => S.pl[p].pt * 100 - (S.bl.length ? Math.min(...S.pl[p].ct.map(c => perto(S.pm[S.pm.length - 1], certo(c, saiu(S))))) : 0), think: () => 4500,
  });
  Object.assign(E, {
    LET, letra, PREM, BORDAO, MEIO, CHEIA, ALVO, saiu, certo, acha, perto, falta, preso, abertos, vale, mudo: a => a.t === 'mk', hide: S => ({ h: [] }), unhide: S => { S.hands = []; }, peek: () => null,
    // demora do bot: quem tem prêmio na mão leva um tempo para achar o número e gritar
    botMs: (S, p) => { const t = S.cfg.rit * 1000, r = Math.random(); if (!S.cfg.dedo || !S.bl.length || falta(S, p)) return 300 + r * Math.min(1500, t * 0.4); const [a, b] = [0, [2600, 5200], [1900, 4200], [1300, 3000]][S.cfg.bot]; return Math.min(t + 600, a + r * (b - a)); },
    HOW: { linha: 'Fechou a linha primeiro', cheia: 'Encheu a cartela primeiro', pontos: 'Somou mais pontos', pedra: 'Tirou a pedra maior no desempate', tempo: 'Estava na frente quando o tempo acabou' },
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
