/* Rolê — Boca Fechada: uma pessoa faz os outros adivinharem a palavra sem usar as proibidas da carta.
   A carta fica em S.stock e em S.hands (só de quem pode ver). As cartas são trocadas dentro da mesma fase,
   com eventos de duração 0, para o relógio da vez não recomeçar. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, B = N_ ? require('./w-boca.js') : root.RMBoca, { define, ri, rnd, pick, ev, win, teams, COMMON } = C;

  // ---------- Palavras: comparar dica, proibida e palpite ----------
  const nz = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), cola = s => nz(s).replace(/ /g, '');
  const limpa = (s, n) => (typeof s === 'string' ? s : '').slice(0, 300).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const LIGA = new Set('de da do das dos e o a os as um uma no na nos nas em com d'.split(' ')); // não contam em "leite condensado", "dor de cotovelo"
  // palavrinhas de toda frase: só contam se forem iguais à proibida ("para" não é "parar", "como" não é "comer")
  const OCAS = new Set('para pra pro pras pros por porque pelo pela ao aos como quando quem que qual se ou mas mais menos muito muita bem mal sem seu sua seus suas meu minha esse essa isso este esta isto ele ela eles elas voce voces gente onde nao sim tambem ate sobre todo toda todos todas tudo cada outra tem ter ser sao foi era vai pode quer so ja'.split(' '));
  const sing = t => t.length < 4 ? t : t.replace(/(oes|aes|aos)$/, 'ao').replace(/ns$/, 'm').replace(/([aeou])is$/, '$1l').replace(/([rzs])es$/, '$1').replace(/([aeiou])s$/, '$1');
  const formas = t => { const L = [t], e = (r, x) => { if (t.length > 2 && r.test(t)) L.push(t.replace(r, x)); }; e(/s$/, ''); e(/(oes|aes|aos)$/, 'ao'); e(/ns$/, 'm'); e(/([aeou])is$/, '$1l'); e(/eis$/, 'il'); e(/([rzs])es$/, '$1'); return L; }; // a palavra e os singulares possíveis
  // parentes que a terminação não entrega: "base forma forma"
  const IR = {}; `chuva chove chover chovendo choveu chovia chuvisco|sol ensolarado ensolarada|mar mare maresia maritimo maritima marinheiro marinha marinho|vento ventania ventilar|frio esfriar esfria|quente esquentar esquenta aquecer|gelo congelado congelar|dente dentadura dentario|luz iluminar iluminado|sal salgado salgada salgadinho
    gol golaco|casa casarao|foto fotografia fotografar fotografo|televisao tv teve|avo vovo vo|mae mamae|pai papai|gato gata|lobo loba|neto neta|rato rata|leao leoa|rei rainha|cantor cantar canta cantam cantando canto|garcom garconete|medico medicina|doente doenca|farmacia farmaceutico farmaceutica|crime criminoso criminosa|amor amar ama amado amada amo|amigo amizade|natal natalino
    subir sobe sobem sobes|fugir foge fogem fuga|dormir durmo durma dorminhoco|escrever escrita escrito escritor|dizer disse dito|fazer fez feito fiz|ver ve veem vejo veja vendo viu via visto vista|ler le leem leio leia lendo leu lia lido leitura leitor leitora|rir ri riem rindo riu riso risada|voo voar voa voam voando voou|cair queda|doer dor dores dolorido|miar miau|morrer morte morto|morto morte morrer morreu
    medo medroso medrosa|justica justo justa injusto injusta injustica|liberdade libertar liberto liberar livre|vergonha envergonhado envergonhada|tedio entediado entediada entediante|ansiedade ansioso ansiosa|infancia infantil|velhice velho velha velhinho velhinha envelhecer|memoria memorizar|heranca herdar herdeiro herdeira herdou|burocracia burocratico burocrata|coincidencia coincidir coincidiu|perdao perdoar perdoa perdoou perdoado|evolucao evoluir evoluiu|democracia democratico|aposentadoria aposentar aposentou|miopia miope|tradutor traduzir traduz traducao|poesia poema poetico poeta|novo novidade|danca dancarino dancarina|redonda arredondado arredondada`.split(/[|\n]/).forEach(l => { const [b, ...f] = l.trim().split(' '); f.forEach(x => (IR[x] = IR[x] || []).push(b)); });
  const FIM = new Set('zinho zinha inho inha mente eiro eira ista acao icao imento amento agem ador adora edor edora idor ando endo indo ado ada ido ida idao aria ario oso osa eza ura ao ona ar er ir am em ou ei eu iu al a e o'.split(' ')), CONJ = new Set('a as am ando ado ada ou ei ava avam ador adora aram e em endo eu ia iam i iu indo ido ida iram'.split(' '));
  const LONGO = new Set('ante ento enta udo uda'.split(' ')); // só com raiz de quatro letras ou mais: estudante, ciumento, sortudo
  const raiz = t => { const s = sing(t); for (let i = 3; i < s.length; i++) if (FIM.has(s.slice(i)) || (i > 3 && LONGO.has(s.slice(i)))) { const r = s.slice(0, i); return [i > 3 ? r.replace(/qu$/, 'c').replace(/(gu|j)$/, 'g') : r, s.slice(i)]; } return [s, '']; }; // barquinho e barco, foguinho e fogo
  const SOLTO = 'marido verao salada salao salario melao caminho carinho correio animado animada animar museu cimento timido perdao sabado sabao domingo estreia porcao'.split(' '), PRE = new Set('super mini micro auto des in re anti ultra mega hiper semi contra sobre sub pre'.split(' ')); // parecem da família, mas não são
  const curto = (v, t) => /^..[aei]r$/.test(v) && t.slice(0, 2) === v.slice(0, 2) && (CONJ.has(t.slice(2)) || (t.slice(2) === 'o' && v[2] === 'a')); // voar, voa, voando
  // o que já se sabe de cada palavra fica guardado: os bots conferem as mesmas o tempo todo
  const MEM = new Map(), ficha = t => { let f = MEM.get(t); if (!f) { if (MEM.size > 4000) MEM.clear(); const A = formas(t), d = t.match(/^(.+)z(?:inh[oa]|ao|ona|oes)s?$/), [r, fim] = raiz(t); MEM.set(t, f = { A, X: A.concat(A.flatMap(x => IR[x] || []), d ? [d[1]] : []), r, fim, solto: A.find(x => SOLTO.includes(x)) }); } return f; };
  const cruza = (L, M) => L.some(x => M.includes(x)), igual = (a, b) => a === b || cruza(formas(a), formas(b));
  // mesma palavra, plural, diminutivo ou da mesma família
  function deriva(a, b) {
    if (a === b) return true; const p = ficha(a), q = ficha(b); if (cruza(p.X, q.X) || p.A.some(x => curto(b, x)) || q.A.some(x => curto(a, x))) return true; if (a.length < 3 || b.length < 3) return false;
    if (p.solto || q.solto) return p.solto ? b.startsWith(p.solto.slice(0, -1)) : a.startsWith(q.solto.slice(0, -1)); if (p.r === q.r && (p.r.length > 3 || p.fim.length > 1 || q.fim.length > 1)) return true;
    let i = 0; while (i < a.length && a[i] === b[i]) i++; if (i > 4 && i >= 0.66 * Math.max(a.length, b.length)) return true; const [m, g] = a.length < b.length ? [a, b] : [b, a]; return m.length > 4 && g.endsWith(m) && PRE.has(g.slice(0, -m.length));
  }
  // devolve a palavra da carta que a dica usou, ou '' se a dica vale
  function proibe(c, x) {
    const T = nz(x).split(' ').filter(Boolean), J = T.join(''), solto = T.filter(t => t.length === 1).length > 2; if (!T.length) return '';
    const pega = (f, todas) => { const P = nz(f).split(' ').filter(t => !LIGA.has(t)), j = cola(f); if (j.length > 2 && (solto || P.length > 1) && J.includes(j)) return true; const bate = b => T.some(a => a === b || (!LIGA.has(a) && !OCAS.has(a) && deriva(a, b))); return todas ? P.every(bate) : P.some(bate); };
    return pega(c.w) ? c.w : c.x.find(f => pega(f, 1)) || '';
  }
  // uma letra de diferença (ou duas vizinhas trocadas)
  const perto = (a, b) => { const n = a.length, m = b.length; if (Math.abs(n - m) > 1) return false; let i = 0, j = 0; while (i < n && i < m && a[i] === b[i]) i++; while (j < n - i && j < m - i && a[n - 1 - j] === b[m - 1 - j]) j++; const x = n - i - j, y = m - i - j; return (x < 2 && y < 2) || (x === 2 && y === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]); };
  // dica escrita torta para escapar do bloqueio: número no lugar de letra, letra dobrada, de trás para a frente, quase igual
  const uma = x => /^[\p{L}\p{N}'’]+(?:-[\p{L}\p{N}'’]+){0,2}[.!?…]*$/u.test(x);
  const TROCA = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's' };
  function torta(c, x) {
    const l = String(x).replace(/[0134578@$]/g, q => TROCA[q]), um = l.replace(/([^rs])\1+|([rs])\2{2,}/gi, '$1$2'), T = nz(l).split(' ').filter(Boolean), P = [c.w].concat(c.x).map(cola).filter(t => t.length > 3); if (proibe(c, x) || proibe(c, l) || proibe(c, um)) return true; if (T.filter(t => t.length < 3).length > 1 && P.some(t => T.join('').includes(t))) return true;
    return T.some(t => P.some(q => [...t].reverse().join('') === q || (q.length > 4 && perto(t, q))));
  }
  const ABRE = /^(?:(?:e|eh|acho que|sera|so pode ser) )*(?:(?:o|a|os|as|um|uma) )?/, cheias = L => { const F = L.filter(t => !LIGA.has(t)); return F.length ? F : L; };
  const certa = (w, x) => { const T = cheias(nz(x).replace(ABRE, '').split(' ')), P = cheias(nz(w).split(' ')); return igual(T.join(''), P.join('')) || igual(cola(nz(x).replace(ABRE, '')), cola(w)) || (T.length >= P.length && T.length < P.length + 4 && P.every((t, i) => igual(T[i], t))); };
  const quase = (w, x) => { const a = nz(x).replace(ABRE, '').replace(/ /g, ''), b = cola(w); return b.length > 3 && perto(a, b); };

  // ---------- Quem é quem na vez ----------
  const mudo = S => S.cfg.mode === 'mudo', multi = S => !!S.mm && S.mm.some((x, i) => S.mm.indexOf(x) !== i), junto = S => !!S.mm && S.mm.filter(x => x === S.mm[S.turn]).length > 1;
  const oral = S => !!S.cfg.fala || junto(S); // dica falada: quem dá a dica marca o resultado
  const todos = S => S.pl.map((_, p) => p), chuta = S => todos(S).filter(p => p !== S.turn && (!S.tm || S.tm[p] === S.tm[S.turn])), rivais = S => S.tm ? todos(S).filter(p => S.tm[p] !== S.tm[S.turn]) : [], ve = (S, p) => p === S.turn || (!!S.tm && S.tm[p] !== S.tm[S.turn]);
  const gira = (L, k) => L.map((_, i) => L[(i + k) % L.length]);
  const vezes = S => S.cfg.rod || (S.pl.length < 5 ? 2 : 1), livre = S => mudo(S) && !oral(S) && S.dc.length > 2; // no Mudo, depois da terceira dica o pulo é de graça

  function vez(S) {
    const n = S.pl.length;
    if (S.qd >= S.nq || (S.last && (!S.tm || S.qd % 2 === 0))) { const v = S.tm ? S.tp : S.pl.map(q => q.pt * 1000 + q.ac), m = Math.max(...v), w = v.map((x, i) => x === m ? i : -1).filter(i => i >= 0), how = S.last ? 'tempo' : 'pontos'; if (w.length > 1 && S.tm && !S.ex && !S.last) { S.ex = 1; S.nq += 2; ev(S, 'desem'); } else return win(S, w.length > 1 ? -1 : S.tm ? todos(S).filter(p => S.tm[p] === w[0]).sort((a, b) => S.pl[b].pt - S.pl[a].pt)[0] : w[0], how); }
    const k = S.qd++; S.round = Math.floor(k / (S.tm ? 2 : n)) + 1; if (S.tm) { const T = todos(S).filter(p => S.tm[p] === (S.ini + k) % 2); S.turn = T[Math.floor(k / 2) % T.length]; } else S.turn = (S.ini + k) % n;
    S.hands = S.pl.map(() => ({})); S.stock = { i: -1 }; S.dc = []; S.hs = []; S.fl = []; S.cn = 0; S.pu = S.cfg.pul; S.gv = S.pl.map(() => 0); ev(S, 'quem', S.turn, S.qd); S.ph = { k: 'pre', lim: 12 }; if (!S.mm || multi(S)) S.ph.free = 1; // gente no mesmo aparelho: sem pressa para passar o celular
  }
  function carta(S) {
    const H = S.H, L = B.NIV[S.cfg.dif], us = H.us || (H.us = []); if (us.length > L.length - 6) us.splice(0, us.length - 5); let i; do i = pick(S, L); while (us.includes(i)); us.push(i); S.stock = { i }; const c = B.C[i];
    S.hands = S.pl.map((_, p) => ve(S, p) ? { w: c.w, x: c.x } : { q: '', k: 0 }); S.dc = []; S.fl = []; S.cn++; H.bt = {}; H.ou = {}; H.bd = 0; ev(S, 'carta', S.cn);
  }
  const palavra = S => B.C[S.stock.i].w;
  function acerta(S, p) {
    const d = S.turn, w = palavra(S), v = S.tm ? 1 : mudo(S) && !oral(S) ? Math.max(1, Math.min(3, 4 - S.dc.length)) : 2; if (p >= 0) { S.pl[p].pt += v; S.pl[p].ac++; S.gv[p] += v; } S.pl[d].pt++; S.gv[d]++; if (S.tm) S.tp[S.tm[d]]++;
    S.hs.push([w, 1, p]); ev(S, 'certo', p, w, v, d); carta(S);
  }
  function falou(S, q) { const d = S.turn, w = palavra(S), t = S.tm && S.tm[d], m = (S.tm ? S.tp[t] : S.pl[d].pt) > 0 ? 1 : 0; if (m) { if (S.tm) S.tp[t]--; S.pl[d].pt = Math.max(0, S.pl[d].pt - 1); S.gv[d]--; } S.hs.push([w, 3, q]); ev(S, 'proib', q, w, m, d); carta(S); }
  function fecha(S) { S.hs.push([palavra(S), 0, -1]); ev(S, 'fimv', S.turn, S.hs.slice(), S.gv.slice(), S.tm ? S.tp.slice() : 0); vez(S); }

  const E = define({
    id: 'boca', n: 'Boca Fechada', ic: 'prohibit', min: 3, max: 8, tag: 'Dê a dica sem falar a palavra proibida', col: '#c2452d',
    modes: [{ k: 'classico', n: 'Clássico', d: 'Cada um por si. Quem acerta ganha 2 pontos e quem deu a dica ganha 1.', ic: 'chat-circle' }, { k: 'times', n: 'Dois times', d: 'O seu time adivinha e o outro vigia a carta. A partir de 4 pessoas; com 3, vira cada um por si.', ic: 'users-three' }, { k: 'mudo', n: 'Quase mudo', d: 'Só três dicas de uma palavra cada. Acertar na primeira vale 3 pontos.', ic: 'speaker-slash' }],
    schema: [['Cartas', [{ k: 'dif', l: 'Nível das cartas', o: ['facil', 'medio', 'dificil', 'mix'], d: 'mix', f: 'dif' }, { k: 'fala', l: 'Dicas em voz alta', b: 1, d: 0, h: 'Para quem está na mesma sala: ninguém digita. Quem dá a dica fala e toca em quem acertou.' }]], ['Partida', [{ k: 'rod', l: 'Vezes que cada um dá as dicas', o: [0, 1, 2, 3], d: 0, f: 'autoz', h: 'Automático: duas até 4 pessoas, uma com mais gente.' }, { k: 'tempo', l: 'Tempo de cada vez', o: [30, 45, 60, 90], d: 60, f: 's' }, { k: 'pul', l: 'Pulos por vez', o: [0, 1, 2], d: 2, f: 'no' }, ...COMMON(0).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Padrão', d: 'Um minuto por vez, cartas misturadas.', c: {} }, criancas: { n: 'Para crianças', d: 'Cartas fáceis e mais tempo.', c: { dif: 'facil', tempo: 90 } }, sala: { n: 'Todo mundo junto', d: 'Dicas faladas em voz alta.', c: { fala: 1 } }, dificil: { n: 'Língua afiada', d: 'Cartas difíceis e um pulo só.', c: { dif: 'dificil', pul: 1 } } },
    dur: { quem: 1500, vai: 450, ult: 0, carta: 0, dica: 0, chu: 0, qs: 0, certo: 0, pulo: 0, proib: 0, falso: 0, fimv: e => 2900 + Math.min(8, e[2].length) * 330, desem: 1400, win: 1300, last: 1300 },
    create(S) { const n = S.pl.length; S.cfg.timer = 0; S.tm = S.cfg.mode === 'times' && n > 3 ? teams(S, 'metade') : null; S.pl.forEach(q => { q.pt = 0; q.ac = 0; }); S.tp = [0, 0]; S.ex = 0; S.qd = 0; S.nq = vezes(S) * (S.tm ? 2 * Math.ceil(n / 2) : n); S.ini = ri(S, S.tm ? 2 : n); vez(S); },
    actors: S => S.ph.k === 'dar' ? [S.turn].concat(gira(chuta(S), S.cn + S.dc.length), rivais(S)) : [S.turn], // a ordem gira para ninguém ter sempre a primeira chance
    act(S, p, a) {
      const h = S.ph; if (h.k === 'pre') { if (a.t !== 'vai') return false; ev(S, 'vai', p); S.H.ba = 0; S.ph = multi(S) ? { k: 'dar', got: {}, lim: S.cfg.tempo } : { k: 'dar', sim: 1, got: {}, lim: S.cfg.tempo, free: 1 }; carta(S); return; } if (h.k !== 'dar') return false;
      if (!h.sim) h.free = 1; // o relógio já foi armado; daqui em diante o fim do tempo não conta como ausência de ninguém
      if (a.t === 'tz') { if (!S.H.tz) return false; S.H.tz = 0; return fecha(S); } if (a.t === 'nop') return; const c = B.C[S.stock.i];
      if (p === S.turn) {
        if (a.t === 'dc') { const x = limpa(a.x, 60); if (!nz(x) || S.dc.length > 19 || (mudo(S) && (S.dc.length > 2 || !uma(x))) || proibe(c, x)) return false; S.dc.push(x); ev(S, 'dica', p, x); return; }
        if (a.t === 'pul') { if (!livre(S)) { if (S.pu < 1) return false; S.pu--; } S.hs.push([c.w, 2, -1]); ev(S, 'pulo', p, c.w); return carta(S); } if (a.t === 'fim') return fecha(S); if (!oral(S)) return false;
        S.H.bg = 0; /* é gente na cadeira */ if (a.t === 'pb') return falou(S, p); if (a.t !== 'ac') return false; if (S.tm && a.o == null) return acerta(S, -1); return Number.isInteger(a.o) && chuta(S).includes(a.o) ? acerta(S, a.o) : false;
      }
      if (S.tm && S.tm[p] !== S.tm[S.turn]) { if (a.t !== 'pb' || S.fl.includes(p)) return false; if (S.dc.length || !oral(S) || S.H.bg === S.qd ? !S.dc.some(x => torta(c, x)) : 0) { S.fl.push(p); ev(S, 'falso', p); return; } return falou(S, p); }
      if (a.t !== 'chu') return false; const x = limpa(a.x, 40); if (!nz(x)) return false; if (certa(c.w, x)) return acerta(S, p); const q = quase(c.w, x), m = S.hands[p]; m.q = q ? x : ''; m.k = (m.k || 0) + 1; ev(S, q ? 'qs' : 'chu', p, q ? '' : x);
    },
    bot(S, p, lv) {
      const H = S.H, no = { t: 'nop' }; if (S.ph.k === 'pre') { H.bg = S.qd; return { t: 'vai' }; } const c = B.C[S.stock.i], mu = mudo(S);
      if (p === S.turn) {
        H.bg = S.qd; H.ba = (H.ba || 0) + 1; if (H.ba > S.cfg.tempo / 3.4) return { t: 'fim' }; if (lv < 2 && rnd(S) < 0.25) return no; const L = c.d.filter(x => !S.dc.includes(x) && !(mu && /\s/.test(x)) && !proibe(c, x)), t = B.TIPO[c.k]; if (S.dc.length < (mu ? 3 : 5) && L.length) return { t: 'dc', x: pick(S, L) }; if (!mu && !S.dc.includes(t) && !proibe(c, t)) return { t: 'dc', x: t };
        H.bd = (H.bd || 0) + 1; return H.bd > 1 && (livre(S) || S.pu > 0) ? { t: 'pul' } : no;
      }
      if (S.tm && S.tm[p] !== S.tm[S.turn]) return !S.fl.includes(p) && rnd(S) < [0, 0.15, 0.35, 0.6][lv] && S.dc.some(x => torta(c, x)) ? { t: 'pb' } : no;
      let k = S.dc.length, f = 1; if (!k) { if (!oral(S) || H.bg === S.qd) return no; const O = H.ou || (H.ou = {}); k = Math.min(4, (O[p] = (O[p] || 0) + 1) - 2); if (k < 1) return no; f = 0.32; } // dica falada por gente: o bot chuta de ouvido
      const J = H.bt || (H.bt = {}), g = chuta(S).length, t = Math.min(0.8, [0, 0.1, 0.17, 0.27][lv] * (0.7 + 0.35 * k) * { facil: 1.2, medio: 1, dificil: 0.8 }[c.l] * (mu ? 1.35 : 1) * f * (J[p] === k ? 0.5 : 1)); if (rnd(S) < 1 - Math.pow(1 - t, 1 / g)) return { t: 'chu', x: c.w };
      if (J[p] === k || rnd(S) < 0.25) return no; J[p] = k; const O = B.C.filter(q => q.k === c.k && q !== c && !certa(c.w, q.w)); return { t: 'chu', x: pick(S, O).w };
    },
    auto(S) { if (S.ph.k === 'pre') return { t: 'vai' }; S.H.tz = 1; return { t: 'tz' }; }, // só o dono da sala chama: é o fim do tempo
    score: (S, p) => S.tm ? S.tp[S.tm[p]] : S.pl[p].pt, think: () => 6000,
  });
  Object.assign(E, {
    lastRound(S) { if (!S.last && !S.win) { S.last = 1; ev(S, 'ult'); } }, // sem o aviso comum: ele dura mais de um segundo e daria o tempo inteiro de novo para quem está na cadeira
    uma, proibe, torta, certa, quase, oral, poucas: mudo, multi, chuta, rivais, livre, nz, limpa, HOW: { pontos: 'Falou e adivinhou melhor', tempo: 'Tinha mais pontos quando o tempo acabou' },
    botMs: (S, p) => { const r = (a, b) => a + Math.random() * (b - a); return S.ph.k === 'pre' ? r(700, 1500) : p === S.turn ? (S.dc.length ? r(3500, 6000) : r(1400, 2400)) : r(2200, 6400); },
    hide: S => ({ h: S.hands, s: S.stock }), unhide: (S, x) => { S.hands = x.h; S.stock = x.s; if (S.ph.k === 'dar' && !S.ph.sim) delete S.ph.free; /* partida guardada no aparelho: a vez volta com relógio */ }, peek: (S, p) => S.hands[p],
  });
  if (N_) module.exports = E;
})(typeof self !== 'undefined' ? self : this);
