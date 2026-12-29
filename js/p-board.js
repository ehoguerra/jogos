/* Rolê Party — regras do tabuleiro: caminhos, estrelas, itens, vida, obras, perigos do mapa e minijogos.
   O resultado de cada minijogo chega pronto do líder da sala; o resto é decidido aqui. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, PM = N_ ? require('./p-maps.js') : root.RMPMaps, MG = N_ ? require('./circuitos.js') : root.RMMini, QM = N_ ? require('./maps.js') : root.RMMaps;
  const { define, ri, rnd, pick, shuffle, ev, alive, win, die, teams, COMMON } = C;
  // c preço · w arma · tg alvo: 'um' qualquer, 'perto' por perto · v valor para o bot
  const IT = {
    luva: { n: 'Luva de boxe', d: 'Soco em quem estiver perto: 4 de dano e 2 casas para trás.', ic: 'hand-fist', c: 5, w: 1, tg: 'perto' },
    rojao: { n: 'Rojão teleguiado', d: 'Vai atrás de quem você escolher: 3 de dano.', ic: 'rocket-launch', c: 6, w: 1, tg: 'um' },
    bigorna: { n: 'Bigorna', d: 'Cai na cabeça de alguém: 5 de dano.', ic: 'anvil', c: 9, w: 1, tg: 'um' },
    enxame: { n: 'Enxame', d: 'Abelhas em todos que estiverem perto: 2 de dano e 2 moedas.', ic: 'bug', c: 6, w: 1 },
    mina: { n: 'Torta-bomba', d: 'Fica escondida na sua casa. Quem passar leva 4 de dano.', ic: 'cake', c: 5, w: 1 },
    casca: { n: 'Casca de banana', d: 'Fica na sua casa. Quem passar escorrega e para ali.', ic: 'carrot', c: 3 },
    pastel: { n: 'Pastel de feira', d: 'Recupera 5 de vida.', ic: 'cooking-pot', c: 4 },
    turbo: { n: 'Tênis turbo', d: 'Rola dois dados nesta vez.', ic: 'sneaker-move', c: 5 },
    viciado: { n: 'Dado viciado', d: 'Você escolhe o número.', ic: 'dice-five', c: 7, num: 1 },
    ima: { n: 'Ímã de moedas', d: 'Puxa 3 moedas de cada um.', ic: 'magnet', c: 7 },
    escudo: { n: 'Guarda-chuva', d: 'Segura o próximo ataque.', ic: 'umbrella', c: 4 },
    troca: { n: 'Troca-troca', d: 'Troca de lugar com quem você escolher.', ic: 'swap', c: 8, tg: 'um' },
    nuvem: { n: 'Nuvem carregada', d: 'A pessoa só tira de 1 a 3 no próximo dado.', ic: 'cloud-lightning', c: 4, tg: 'um' },
    carona: { n: 'Carona', d: 'Deixa você 2 casas antes da estrela.', ic: 'taxi', c: 12 },
    urubu: { n: 'Urubu ladrão', d: 'Rouba uma estrela de quem você escolher. Ele cobra 15 moedas.', ic: 'bird', c: 14, tg: 'um' },
  };
  const ITS = Object.keys(IT), WAR = ITS.filter(k => IT[k].w);
  const OB = { ponte: { n: 'Ponte', d: 'Abre um atalho novo no mapa.', ic: 'bridge' }, fonte: { n: 'Fonte de moedas', d: 'Quem parar ganha 6; você ganha 2.', ic: 'coins' }, canhao: { n: 'Canhão', d: 'Atira sozinho em um rival por perto a cada rodada.', ic: 'cannon' }, barraca: { n: 'Barraca', d: 'Vira loja, e você leva 3 moedas por venda.', ic: 'storefront' }, posto: { n: 'Posto de saúde', d: 'Cura quem parar e devolve quem for nocauteado.', ic: 'first-aid-kit' } };
  const FX = { pix: ['Pix errado', 'Caiu na sua conta: 8 moedas.'], boleto: ['Boleto surpresa', 'Lá se vai um terço das moedas.'], vaquinha: ['Vaquinha', 'Cada um manda 2 moedas para você.'], carona: ['Pegou carona', 'Parou 3 casas antes da estrela.'], troca: ['Trocaram as malas', 'Troca de lugar com quem está na frente.'], presente: ['Amigo oculto', 'Você ganhou dois itens.'], benzeu: ['Foi benzido', 'Vida cheia e um guarda-chuva.'], chuva: ['Chuva de moedas', 'Todo mundo ganha 4.'], marimbondo: ['Casa de marimbondo', '3 de dano.'], mudou: ['A estrela mudou', 'Foi parar em outro lugar.'], dobro: ['Dobrou a aposta', 'Dobra suas moedas, até mais 10.'], furto: ['Mão leve', 'Você pega um item de outra pessoa.'] };
  const BON = { mg: ['Craque', 'mais minijogos vencidos'], an: ['Andarilho', 'mais casas andadas'], dm: ['Brigão', 'mais dano causado'], az: ['Pé-frio', 'mais casas ruins'], iu: ['Sacoleiro', 'mais itens usados'], ob: ['Mestre de obras', 'mais obras feitas'] };
  const HP = S => S.cfg.hp, board = S => !['copa', 'vidas'].includes(S.cfg.mode), hasStar = S => ['festa', 'equipes'].includes(S.cfg.mode);
  const MP = S => PM.MAPS[S.cfg.pm], foes = (S, p) => alive(S).filter(q => q !== p && !(S.tm && S.tm[q] === S.tm[p])), mul = S => S.fin ? 2 : 1;
  const give = (S, p, v) => { const q = S.pl[p], d = Math.max(-q.co, v); q.co += d; return d; };
  const euc = (S, a, b) => { const X = MP(S).X; return Math.hypot(X[a][0] - X[b][0], X[a][1] - X[b][1]); }, NEAR = 6.2;
  const val = (S, p) => { const q = S.pl[p], m = S.cfg.mode; if (m === 'copa') return q.co; if (m === 'vidas') return q.out ? q.ot : 1e4 + q.hp * 10 + q.mg; if (m === 'corrida') return q.lap * 1000 - PM.dist(MP(S), 0, S.ob)[q.pos] % 999 + (q.ex || 0) * 1000; return q.st * 1000 + (m === 'pancada' ? q.dm + q.co * 0.01 : q.co); };
  const rankOf = S => S.pl.map((_, i) => i).sort((a, b) => val(S, b) - val(S, a) || a - b), tval = (S, p) => S.tm ? S.pl.reduce((a, _, q) => a + (S.tm[q] === S.tm[p] ? val(S, q) : 0), 0) / S.tm.filter(t => t === S.tm[p]).length : val(S, p);
  const at = (S, n) => { const o = S.ob.find(x => x[0] !== 'ponte' && x[1] === n); return o ? o[0] : MP(S).T[n]; }, owner = (S, n) => { const o = S.ob.find(x => x[0] !== 'ponte' && x[1] === n); return o ? o[2] : -1; };

  // ---------- estrelas, itens e vida ----------
  function newStar(S, old) {
    const M = MP(S), pos = alive(S).map(p => S.pl[p].pos);
    // O índice de uma ponte identifica o projeto, não uma casa ocupada.
    const livres = M.T.flatMap((t, i) => 'mpis'.includes(t) && !S.star.includes(i) && i !== old &&
      !S.ob.some(o => o[0] !== 'ponte' && o[1] === i) ? [i] : []);
    let candidatas = livres.filter(i => pos.every(a => PM.dist(M, i, S.ob)[a] > 5));
    if (!candidatas.length) candidatas = livres.filter(i => !pos.includes(i));
    // Em tabuleiro compacto, ainda pode haver oito jogadores e três estrelas.
    if (!candidatas.length) candidatas = livres;
    const perto = candidatas.filter(i => pos.filter(a => PM.dist(M, i, S.ob)[a] < 15).length >= Math.ceil(pos.length / 2));
    const n = pick(S, perto.length > 1 ? perto : candidatas), k = S.star.indexOf(old);
    if (k >= 0) S.star[k] = n;
    else S.star.push(n);
    return n;
  }
  const starD = (S, i) => Math.min(...S.star.map(s => PM.dist(MP(S), s, S.ob)[i]).concat(999));
  function draw(S, p) { const q = S.pl[p]; if (q.it.length >= 3) return null; let L = S.cfg.its; if (!S.cfg.arm && S.cfg.mode !== 'pancada') L = L.filter(k => !IT[k].w); if (!hasStar(S)) L = L.filter(k => !['carona', 'urubu'].includes(k)); if (!L.length) return null; const last = rankOf(S).indexOf(p) >= S.pl.length - Math.ceil(S.pl.length / 3); const bag = L.flatMap(k => Array(IT[k].c > 10 ? (last ? 3 : 1) : IT[k].c > 6 ? (last ? 5 : 3) : 6).fill(k)), k = pick(S, bag); q.it.push(k); return k; }
  function hurt(S, q, d, by, src) { const t = S.pl[q]; if (S.cfg.mode === 'pancada' && by >= 0) d += 1; if (t.sh) { t.sh = 0; ev(S, 'bloq', q); return 0; } t.hp = Math.max(0, t.hp - d); if (by >= 0) S.pl[by].dm += d; ev(S, 'dano', q, d, by, src); if (t.hp <= 0) knock(S, q, by); return d; }
  function knock(S, q, by) {
    const t = S.pl[q], M = MP(S), l = Math.min(t.co, 10); t.co -= l; let g = 0, s = 0; if (by >= 0) { const b = S.pl[by]; g = Math.max(S.cfg.mode === 'pancada' ? 5 : Math.ceil(l / 2)); b.co += g; b.ko++; if (S.cfg.mode === 'pancada') { b.st++; s = 1; } else if (S.cfg.kos && t.st > 0) { t.st--; b.st++; s = 2; } }
    const H = M.X.map((_, i) => i).filter(i => at(S, i) === 'c' || at(S, i) === 'posto'); let h = 0; H.forEach(i => { if (euc(S, i, t.pos) < euc(S, h, t.pos) || !h) h = i; }); t.pos = h; t.hp = HP(S); t.nv = 0; ev(S, 'ko', q, by, l, g, s, h);
  }
  const usable = (S, p, k, q) => { if (!IT[k]) return false; const F = foes(S, p); if (IT[k].tg) { if (!F.includes(q)) return false; if (IT[k].tg === 'perto' && euc(S, S.pl[p].pos, S.pl[q].pos) > NEAR) return false; if (k === 'urubu' && (S.pl[q].st < 1 || S.pl[p].co < 15)) return false; if (k === 'troca' && S.pl[q].pos === S.pl[p].pos) return false; } if (k === 'enxame' && !F.some(x => euc(S, S.pl[p].pos, S.pl[x].pos) <= NEAR)) return false; if (k === 'carona' && !S.star.length) return false; if (k === 'pastel' && S.pl[p].hp >= HP(S)) return false; if (k === 'escudo' && S.pl[p].sh) return false; return true; };
  const targets = (S, p, k) => IT[k].tg ? foes(S, p).filter(q => usable(S, p, k, q)) : [];
  const prev = (S, i) => { const M = MP(S); for (let j = 0; j < M.X.length; j++) if (M.nx[j][0] === i || (j >= M.N && M.nx[j].includes(i) && i >= M.N)) return j; for (let j = 0; j < M.X.length; j++) if (M.nx[j].includes(i)) return j; return i; }, behind = (S, i, n) => { while (n-- > 0) i = prev(S, i); return i; };
  // casa que fica n antes da estrela mais perto da pessoa
  const before = (S, p, n) => { const s = S.star.slice().sort((a, b) => PM.dist(MP(S), a, S.ob)[S.pl[p].pos] - PM.dist(MP(S), b, S.ob)[S.pl[p].pos])[0]; return behind(S, s, n); };
  function useItem(S, p, i, q, n) {
    const P = S.pl[p], k = P.it[i]; if (!k || !usable(S, p, k, q)) return false; P.it.splice(i, 1); P.iu++; const T = q >= 0 && S.pl[q];
    if (k === 'luva') { ev(S, 'item', p, k, q); const h = P.dm; if (hurt(S, q, 4, p, k) && T.hp < HP(S) && P.dm > h) { const a = T.pos; T.pos = behind(S, a, 2); ev(S, 'empurra', q, T.pos); } }
    else if (k === 'rojao' || k === 'bigorna') { ev(S, 'item', p, k, q); hurt(S, q, k === 'rojao' ? 3 : 5, p, k); }
    else if (k === 'enxame') { const F = foes(S, p).filter(x => euc(S, P.pos, S.pl[x].pos) <= NEAR); ev(S, 'item', p, k, F); F.forEach(x => { const v = -give(S, x, -2); P.co += v; hurt(S, x, 2, p, k); }); }
    else if (k === 'mina' || k === 'casca') { S.tr = S.tr.filter(t => t[1] !== P.pos); S.tr.push([k, P.pos, p]); if (S.tr.length > 8) S.tr.shift(); ev(S, 'item', p, k, -1, P.pos); }
    else if (k === 'pastel') { const v = Math.min(5, HP(S) - P.hp); P.hp += v; ev(S, 'item', p, k, -1, v); }
    else if (k === 'turbo') { P.tb = 1; ev(S, 'item', p, k, -1); }
    else if (k === 'viciado') { P.fx = Math.max(1, Math.min(S.cfg.dado, n | 0 || S.cfg.dado)); ev(S, 'item', p, k, -1, P.fx); }
    else if (k === 'ima') { let v = 0; foes(S, p).forEach(x => { v -= give(S, x, -3); }); P.co += v; ev(S, 'item', p, k, -1, v); }
    else if (k === 'escudo') { P.sh = 1; ev(S, 'item', p, k, -1); }
    else if (k === 'troca') { const a = P.pos; P.pos = T.pos; T.pos = a; ev(S, 'item', p, k, q, P.pos, T.pos); }
    else if (k === 'nuvem') { T.nv = 1; ev(S, 'item', p, k, q); }
    else if (k === 'carona') { P.pos = before(S, p, 2); ev(S, 'item', p, k, -1, P.pos); }
    else if (k === 'urubu') { P.co -= 15; T.st--; P.st++; ev(S, 'item', p, k, q); }
    return true;
  }

  // ---------- torres de blocos ----------
  // Uma torre por pessoa. O índice do dono aponta para [casa, andares].
  const terreno = (S, n) => S.torres ? S.torres.findIndex(t => t && t[0] === n) : -1;
  const rival = (S, p, x) => x >= 0 && x !== p && (!S.tm || S.tm[p] !== S.tm[x]);
  const tarifa = (S, x) => 2 * S.torres[x][1];
  // Busca em largura, inclusive nos atalhos que outros jogadores construíram.
  function blocos(S, p) {
    if (!S.torres || !S.pl[p].bl) return [];
    const M = MP(S), torre = S.torres[p], L = [], fila = [[S.pl[p].pos, 0]], vistos = new Set();
    let livre, inimiga;
    for (const [n, d] of fila) {
      if (vistos.has(n)) continue;
      vistos.add(n);
      const x = terreno(S, n);
      if (!livre && x < 0 && 'mpis'.includes(M.T[n])) livre = { k: torre ? 'mover' : 'erguer', n, d, x: p };
      if (!inimiga && rival(S, p, x)) inimiga = { k: 'quebrar', n, d, x };
      if (livre && inimiga) break;
      if (d < 6) for (const j of PM.next(M, n, S.ob)) fila.push([j, d + 1]);
    }
    if (torre && torre[1] < 3) L.push({ k: 'subir', n: torre[0], x: p });
    if (inimiga) L.push(inimiga);
    if (livre) L.push(livre);
    L.push({ k: 'saltar' });
    return L;
  }
  function construir(S, pedidos) {
    // No modo simultâneo o alvo é escolhido antes da primeira ação. Uma torre
    // que fugiu do ataque não expõe a próxima e o jogador conserva o bloco.
    const feitos = [];
    for (const [p, o] of pedidos) {
      if (!o) continue;
      const q = S.pl[p], { k, x } = o, t = S.torres[x];
      let n = o.n, h = t ? t[1] : 0;
      if (k === 'saltar') q.bn = (q.bn || 0) + 2;
      else {
        if ((k === 'quebrar' && (!t || t[0] !== n)) || ((k === 'subir' || k === 'mover') && !t)) {
          feitos.push([p, 'escapou']);
          continue;
        }
        if (k === 'quebrar') {
          h--; q.co += 2;
        } else if (k === 'subir') {
          h++; q.ob++;
        } else {
          // Dois pedidos no mesmo lote vão para as próximas casas livres.
          if (terreno(S, n) >= 0) {
            const prox = blocos(S, p).find(a => a.k === 'erguer' || a.k === 'mover');
            if (!prox) { feitos.push([p, 'escapou']); continue; }
            n = prox.n;
          }
          if (!h) { h = 1; q.ob++; }
        }
        S.torres[x] = h ? [n, h] : null;
      }
      q.bl--;
      feitos.push(k === 'saltar' ? [p, k] : [p, k, x, n, h]);
    }
    if (feitos.length) ev(S, 'blocos', feitos);
  }
  // A prévia para no próximo cruzamento, onde a pessoa poderá mudar o caminho.
  function trecho(S, p, n, passos) {
    const M = MP(S);
    let taxa = 0;
    for (let i = 1; i <= passos; i++) {
      const x = terreno(S, n);
      if (!taxa && !S.mv?.pagou && rival(S, p, x)) taxa = tarifa(S, x);
      if (i === passos) return { taxa, n, aviso: !!S.hz?.z.includes(n) };
      const o = PM.next(M, n, S.ob);
      if (o.length > 1) return { taxa };
      n = o[0];
    }
    return { taxa };
  }
  function botBloco(S, p, lv) {
    const q = S.pl[p];
    if (!q.bl) return '';
    const op = blocos(S, p), t = S.torres[p], D = MP(S);
    if (lv === 1) return rnd(S) < .5 ? pick(S, op).k : '';
    const ataque = op.find(a => a.k === 'quebrar');
    if (ataque && (ataque.d <= 3 || tarifa(S, ataque.x) >= 4)) return 'quebrar';
    const dist = hasStar(S) && q.co >= S.cfg.cost ? starD(S, q.pos) : 99;
    if (dist > S.cfg.dado && dist <= S.cfg.dado + 2 || S.cfg.mode === 'corrida') return 'saltar';
    const fluxo = n => foes(S, p).filter(x => {
      const d = PM.dist(D, n, S.ob)[S.pl[x].pos];
      return d > 0 && d <= S.cfg.dado;
    }).length;
    const alvo = op.find(a => a.k === 'mover' || a.k === 'erguer');
    if (alvo && !S.hz?.z.includes(alvo.n) && (!t || fluxo(alvo.n) > fluxo(t[0]))) return alvo.k;
    if (t && t[1] < 3 && (fluxo(t[0]) || S.R - S.round >= 3)) return 'subir';
    if (ataque) return 'quebrar';
    return S.round === S.R || q.bl >= 2 ? 'saltar' : '';
  }

  // ---------- andar ----------
  function roll(S, p) { const q = S.pl[p], F = S.cfg.dado; let L; if (q.fx) L = [q.fx]; else if (q.nv) L = [1 + ri(S, 3)]; else L = [die(S, p, 1, F)]; if (q.tb) L.push(q.nv ? 1 + ri(S, 3) : die(S, p, 1, F)); if (q.bn) L.push(q.bn); q.fx = q.nv = q.tb = q.bn = 0; return L; }
  // escolha da saída numa bifurcação: 0 estrela, 1 caminho principal, 2 atalho
  function route(S, p, o, r) { if (r === 1) return o[0]; if (r === 2) return o[o.length - 1]; const f = S.star.length ? i => starD(S, i) : i => PM.dist(MP(S), 0, S.ob)[i]; return o.slice().sort((a, b) => f(a) - f(b))[0]; }
  // um passo; devolve o que interrompeu: 'fim' da corrida, 'pare', ''
  function pass(S, p, n, w) {
    const q = S.pl[p]; q.pos = n; q.an++; w.path.push(n); if (n === 0) { q.lap++; if (S.cfg.mode !== 'corrida') w.go = (w.go || 0) + 1; }
    // Um único pedágio por jogada, mesmo que o caminho tenha bifurcações.
    const x = terreno(S, n);
    if (!w.pagou && rival(S, p, x)) {
      const v = -give(S, p, -tarifa(S, x));
      w.pagou = 1;
      if (v) { S.pl[x].co += v; w.taxa = [p, x, v, n]; }
    }
    if (S.star.includes(n)) w.star.push(n); if (['l', 'barraca'].includes(at(S, n))) w.shop = n; const t = S.tr.findIndex(x => x[1] === n && x[2] !== p && !(S.tm && S.tm[x[2]] === S.tm[p])); if (t >= 0) { w.trap = S.tr[t]; S.tr.splice(t, 1); return 'pare'; } return S.cfg.mode === 'corrida' && q.lap >= S.cfg.vol ? 'fim' : '';
  }
  const flush = (S, w) => {
    if (w.path.length > 1) ev(S, 'andam', [[w.p, w.d, w.path]]);
    if (w.taxa) { ev(S, 'pedagio', [w.taxa]); w.taxa = null; }
    w.d = null; w.path = [S.pl[w.p].pos];
  };
  function buy(S, p, n) { const q = S.pl[p]; if (q.co < S.cfg.cost) return ev(S, 'semgrana', p); q.co -= S.cfg.cost; q.st++; ev(S, 'estrela', p, n, S.cfg.cost); return true; }
  function trap(S, p, w) { const [k, n, o] = w.trap; w.trap = null; ev(S, 'arapuca', p, k, n, o); hurt(S, p, k === 'mina' ? 4 : 1, o, k); }
  function walk(S) { // modo em fila
    const w = S.mv, p = w.p, q = S.pl[p]; while (w.r > 0) {
      const o = PM.next(MP(S), q.pos, S.ob); let n = o[0]; if (o.length > 1) { if (w.ch == null) { flush(S, w); S.ph = { k: 'rota', r: w.r, o }; return; } n = w.ch; w.ch = null; } w.r--; const s = pass(S, p, n, w);
      if (w.go) { flush(S, w); q.co += 5; ev(S, 'caem', [[p, 'g', 5]]); w.go = 0; } if (w.star.length) { flush(S, w); w.star = []; if (buy(S, p, n)) ev(S, 'nova', newStar(S, n)); }
      if (s === 'pare') { flush(S, w); const m = w.trap[0], pos = q.pos; trap(S, p, w); if (m === 'casca' || q.pos !== pos) { S.mv = null; return after(S, p, null); } } if (s === 'fim') { flush(S, w); S.mv = null; q.ex = w.r; return finish(S); }
    } flush(S, w); S.mv = null; const L = []; land(S, p, L); if (L.length) ev(S, 'caem', L); extra(S, p); after(S, p, w.shop);
  }
  // casa onde parou: junta o que é simples numa lista; o resto vira evento próprio em extra()
  function land(S, p, L) {
    const q = S.pl[p], n = q.pos, t = at(S, n), k = mul(S); if (t === 'm') L.push([p, 'm', give(S, p, 3 * k)]); if (t === 'p') { q.az++; L.push([p, 'p', give(S, p, -3 * k)]); } if (t === 'c' || t === 'posto') { const v = Math.min(5, HP(S) - q.hp); q.hp += v; L.push([p, 'c', v]); if (t === 'c') q.co += 2; } if (t === 'fonte') { const o = owner(S, n); give(S, p, 6); if (o !== p) give(S, o, 2); L.push([p, 'fonte', 6, o]); } if (t === 'i') { const x = draw(S, p); if (x) L.push([p, 'i', x]); else L.push([p, 'm', give(S, p, 4)]); } if (t === 'x') q.az++;
  }
  function extra(S, p) {
    const q = S.pl[p], n = q.pos, t = at(S, n), M = MP(S); if (t === 'x') { ev(S, 'espinho', p); hurt(S, p, 3, -1, 'x'); } if (t === 'e') { q.pos = M.lk[n]; q.co += 2; ev(S, 'liga', p, n, q.pos); } if (t === 's') surprise(S, p);
    if (S.cfg.mode === 'pancada') foes(S, p).filter(x => S.pl[x].pos === n).slice(0, 1).forEach(x => { ev(S, 'trombada', p, x); hurt(S, x, 3, p, 'trombada'); });
  }
  function surprise(S, p) {
    const q = S.pl[p], R = rankOf(S), F = foes(S, p), low = R.indexOf(p) >= S.pl.length / 2; let L = ['pix', 'vaquinha', 'presente', 'chuva', 'dobro', low ? 'pix' : 'boleto', low ? 'troca' : 'marimbondo', 'benzeu']; if (S.star.length) L.push('mudou', low ? 'carona' : 'mudou'); if (F.some(x => S.pl[x].it.length) && q.it.length < 3) L.push('furto'); if (q.co < 3) L = L.filter(k => !['dobro', 'boleto'].includes(k)); const k = pick(S, L); let v = 0, x = -1;
    if (k === 'pix') v = give(S, p, 8 * mul(S)); if (k === 'boleto') v = give(S, p, -Math.floor(q.co / 3)); if (k === 'vaquinha') { F.forEach(y => { v -= give(S, y, -2); }); q.co += v; } if (k === 'dobro') v = give(S, p, Math.min(10, q.co)); if (k === 'chuva') alive(S).forEach(y => { S.pl[y].co += 4; }); if (k === 'benzeu') { q.hp = HP(S); q.sh = 1; } if (k === 'presente') { draw(S, p); draw(S, p); }
    if (k === 'carona') { q.pos = before(S, p, 3); v = q.pos; } if (k === 'troca') { x = R.find(y => F.includes(y)); const a = q.pos; q.pos = S.pl[x].pos; S.pl[x].pos = a; v = q.pos; } if (k === 'mudou') { v = newStar(S, S.star[0]); } if (k === 'furto') { x = pick(S, F.filter(y => S.pl[y].it.length)); v = S.pl[x].it.splice(ri(S, S.pl[x].it.length), 1)[0]; q.it.push(v); }
    ev(S, 'fx', p, k, v, x); if (k === 'marimbondo') hurt(S, p, 3, -1, 'fx');
  }
  // o que ainda falta decidir depois de parar: loja, obra, duelo
  function pending(S, p, shop) {
    const q = S.pl[p], n = q.pos, t = at(S, n), o = []; if (shop != null && S.cfg.loja && q.it.length < 3) { let L = S.cfg.its.filter(k => (S.cfg.arm || S.cfg.mode === 'pancada' || !IT[k].w) && (hasStar(S) || !['carona', 'urubu'].includes(k))); shuffle(S, L); L = L.slice(0, 4).sort((a, b) => IT[a].c - IT[b].c); if (L.length && q.co >= IT[L[0]].c) o.push(['loja', L, owner(S, shop)]); }
    if (t === 'o' && S.cfg.obras) { const M = MP(S), B = M.sl.map((_, j) => j).filter(j => !S.ob.some(x => x[0] === 'ponte' && x[1] === j)), L = shuffle(S, ['fonte', 'barraca', 'posto'].concat(S.cfg.arm ? ['canhao'] : [])).filter(k => k !== 'barraca' || S.cfg.loja).slice(0, B.length ? 2 : 3).map(k => [k, n]); if (B.length) L.unshift(['ponte', pick(S, B)]); o.push(['obra', L]); } else if (t === 'o') { q.co += 3; ev(S, 'caem', [[p, 'm', 3]]); }
    if (t === 'd') { const F = foes(S, p).filter(x => S.pl[x].co > 0); if (S.cfg.duelo && F.length && q.co > 0 && duelGames(S).length) o.push(['duelo', F]); else { q.co += 4; ev(S, 'caem', [[p, 'm', 4]]); } } return o;
  }
  function after(S, p, shop) { S.pd = pending(S, p, shop).map(o => [p, ...o]); settle(S); }
  // resolve as pendências: lojas e obras de todos ao mesmo tempo, duelos por último, um de cada vez
  function settle(S) { if (S.win) return; const f = {}; S.pd = S.pd.filter(x => { if (f[x[0]] || x[1] === 'duelo') return true; f[x[0]] = x.slice(1); return false; }); if (Object.keys(f).length) { S.ph = { k: 'esc', sim: 1, got: {}, o: f }; return; } const d = S.pd.shift(); if (d) { S.ph = { k: 'esc', sim: 1, got: {}, o: { [d[0]]: d.slice(1) } }; return; } endTurn(S); }
  function choose(S, p, c) {
    const [k, L, ow] = S.ph.o[p], q = S.pl[p]; c = Number.isInteger(c) && c >= 0 && c < L.length ? c : -1;
    if (k === 'loja' && c >= 0) { const it = L[c]; if (q.co < IT[it].c || q.it.length >= 3) return false; q.co -= IT[it].c; q.it.push(it); if (ow >= 0 && ow !== p) S.pl[ow].co += 3; ev(S, 'comprou', p, it, IT[it].c, ow); }
    if (k === 'obra') { const o = L[Math.max(0, c)]; if (!S.ob.some(x => x[0] === o[0] && x[1] === o[1]) && !(o[0] !== 'ponte' && S.ob.some(x => x[0] !== 'ponte' && x[1] === o[1]))) { S.ob.push([o[0], o[1], p]); q.ob++; ev(S, 'obra', p, o[0], o[1]); } }
    S.ph.got[p] = c; if (k === 'duelo') { const x = L[Math.max(0, c)], v = Math.min(10, q.co, S.pl[x].co); S.dl = [p, x, v]; ev(S, 'duelo', p, x, v); return mini(S, { g: pickDuel(S), in: [p, x] }); }
    if (Object.keys(S.ph.o).every(x => x in S.ph.got)) settle(S);
  }

  // ---------- rodada ----------
  function begin(S) { const p = S.od[S.oi]; if (p == null) return endBoard(S); S.turn = p; S.mv = null; S.ph = { k: 'vez', u: 0 }; ev(S, 'vez', p); }
  function endTurn(S) { if (S.jt) return endBoard(S); S.oi++; begin(S); }
  function round(S) {
    ev(S, 'rodada', S.round, S.R); if (!board(S)) return vote(S);
    if (S.torres && S.round > 1 && S.round % 2) S.pl.forEach(q => { q.bl = Math.min(3, q.bl + 1); });
    if (S.cfg.vira && S.R >= 5 && S.round === S.R - 2 && !S.fin && S.cfg.mode !== 'corrida') { S.fin = 1; ev(S, 'final'); }
    S.ob.filter(o => o[0] === 'canhao').forEach(o => { const F = foes(S, o[2]).filter(x => euc(S, o[1], S.pl[x].pos) < 7.5); if (F.length) { const x = pick(S, F); ev(S, 'canhao', o[1], x, o[2]); hurt(S, x, 2, o[2], 'canhao'); } });
    if (S.hz && S.hz.t === S.round) hazard(S); if (S.cfg.hz && (!S.hz || S.hz.t < S.round + 1) && S.round + 1 <= S.R) { const g = [0, 5, 3, 2][S.cfg.hz]; if ((S.round + 1) % g === 0) { const h = MP(S).hz, z = h.all ? [] : h.rnd ? shuffle(S, MP(S).X.map((_, i) => i)).slice(0, h.rnd) : pick(S, h.z).slice(); S.hz = { t: S.round + 1, z }; ev(S, 'aviso', h.k); } }
    if (S.cfg.mode === 'pancada') { const L = alive(S).filter(p => S.pl[p].it.length < 2).map(p => { const k = pick(S, WAR); S.pl[p].it.push(k); return [p, 'i', k]; }); if (L.length) ev(S, 'caem', L); }
    if (S.win) return; S.jt = S.cfg.turno === 'junto' || (S.cfg.turno === 'auto' && S.pl.length > 4) ? 1 : 0; if (S.jt) S.ph = { k: 'jt', sim: 1, got: {} }; else { S.oi = 0; begin(S); }
  }
  function hazard(S) {
    const h = MP(S).hz, M = MP(S), z = S.hz.z, V = alive(S).filter(p => z.includes(S.pl[p].pos)); ev(S, 'perigo', h.k, V);
    const efeitos = [];
    for (const p of V) {
      const q = S.pl[p];
      const mover = n => { q.pos = n; ev(S, 'empurra', p, n); };
      if (h.k === 'mare') {
        mover(behind(S, q.pos, 2));
        efeitos.push([p, 'p', give(S, p, -2)]);
      } else if (h.k === 'espinhos') {
        hurt(S, p, 1 + q.it.length, -1, 'hz');
      } else if (h.k === 'gelo') {
        let n = q.pos;
        for (let i = 0; i < 3; i++) n = M.nx[n][0];
        mover(n);
      } else if (h.k === 'expresso') {
        // Os dois trechos terminam antes da respectiva plataforma.
        const estacoes = Object.keys(M.lk).map(Number);
        mover(estacoes.find(i => i > q.pos) ?? estacoes[0]);
        efeitos.push([p, 'p', give(S, p, -3)]);
      } else if (h.k === 'cipos') {
        const trilha = M.br.find(([, , inicio, n]) => q.pos >= inicio && q.pos < inicio + n);
        if (!trilha) continue;
        mover(trilha[0]);
        const cura = Math.min(2, HP(S) - q.hp);
        q.hp += cura;
        efeitos.push([p, 'c', cura]);
      }
    }
    if (efeitos.length) ev(S, 'caem', efeitos);
    if (h.k === 'vento') V.forEach(p => { S.pl[p].pos = behind(S, S.pl[p].pos, 3); ev(S, 'empurra', p, S.pl[p].pos); });
    if (M.id === 'blocos' && S.torres) {
      const perdas = [];
      S.torres.forEach((t, p) => {
        if (!t || !z.includes(t[0])) return;
        const [n, h] = t;
        S.torres[p] = h > 1 ? [n, h - 1] : null;
        perdas.push([p, 'vento', p, n, h - 1]);
      });
      if (perdas.length) ev(S, 'blocos', perdas);
    }
    if (h.k === 'onda') V.forEach(p => { give(S, p, -4); hurt(S, p, 2, -1, 'hz'); }); if (h.k === 'lava') V.forEach(p => hurt(S, p, 4, -1, 'hz'));
    if (h.k === 'fantasma') { const r = alive(S).slice().sort((a, b) => S.pl[b].co - S.pl[a].co)[0], v = -give(S, r, -8), a = shuffle(S, alive(S).slice()).slice(0, 2); ev(S, 'assombra', r, v, a[0], a[1]); if (a.length > 1) { const t = S.pl[a[0]].pos; S.pl[a[0]].pos = S.pl[a[1]].pos; S.pl[a[1]].pos = t; } }
    if (h.k === 'grav') { const P = Object.keys(M.lk).map(Number); V.forEach(p => { S.pl[p].pos = pick(S, P); ev(S, 'empurra', p, S.pl[p].pos, 1); }); }
    if (h.k === 'esteira') { const f = rnd(S) < 0.5; V.forEach(p => { let n = S.pl[p].pos; if (f) for (let k = 0; k < 4; k++) n = M.nx[n][0]; else n = behind(S, n, 4); S.pl[p].pos = n; ev(S, 'empurra', p, n); }); } S.hz.z = [];
  }
  // todos andam ao mesmo tempo
  function together(S) {
    const g = S.ph.got, W = [], O = S.od.filter(p => p in g);
    if (S.torres) construir(S, O.filter(p => g[p].b).map(p => [p, blocos(S, p).find(a => a.k === g[p].b)]));
    O.forEach(p => { const a = g[p]; if (a.it >= 0) useItem(S, p, a.it, a.q, a.n); }); if (S.win) return; const st = S.star.slice(), hit = {};
    O.forEach(p => { const q = S.pl[p], d = roll(S, p), w = { p, d, r: d.reduce((a, b) => a + b, 0), path: [q.pos], star: [], shop: null }; while (w.r > 0) { const o = PM.next(MP(S), q.pos, S.ob), n = o.length > 1 ? route(S, p, o, g[p].r) : o[0]; w.r--; const s = pass(S, p, n, w); if (s === 'pare') { w.st = w.trap; w.trap = null; if (w.st[0] === 'casca') break; } if (s === 'fim') { q.ex = w.r + rnd(S) * 0.5; break; } } W.push(w); });
    ev(S, 'andam', W.map(w => [w.p, w.d, w.path]));
    const taxas = W.filter(w => w.taxa).map(w => w.taxa);
    if (taxas.length) ev(S, 'pedagio', taxas);
    const L = []; W.forEach(w => { if (w.go) { S.pl[w.p].co += 5 * w.go; L.push([w.p, 'g', 5 * w.go]); } }); W.forEach(w => w.star.forEach(n => { if (buy(S, w.p, n)) hit[n] = 1; })); for (const n in hit) ev(S, 'nova', newStar(S, +n));
    if (S.cfg.mode === 'corrida' && S.pl.some(q => q.lap >= S.cfg.vol)) return finish(S); W.forEach(w => { if (w.st) { const c = w.st[0] === 'casca', pos = S.pl[w.p].pos; w.trap = w.st; trap(S, w.p, w); w.no = c || S.pl[w.p].pos !== pos; } }); W.forEach(w => { if (!w.no) land(S, w.p, L); }); if (L.length) ev(S, 'caem', L); W.forEach(w => { if (!w.no) extra(S, w.p); }); S.pd = []; let d = 0; W.forEach(w => { if (w.no) return; pending(S, w.p, w.shop).forEach(o => { if (o[0] === 'duelo' && d++) { S.pl[w.p].co += 4; return; } S.pd.push([w.p, ...o]); }); }); settle(S);
  }
  function endBoard(S) { const f = S.cfg.mode === 'pancada' && S.cfg.fq === 1 ? 2 : S.cfg.fq; if (f && S.round % f === 0) return vote(S); S.od = rankOf(S).reverse(); nextRound(S); }

  // ---------- minijogos ----------
  const fits = (S,g,n) => MG.cabe(g,n);
  const duelGames = S => S.cfg.mgs.filter(g => MG.DEF[g].duel && fits(S, g, 2)), deck = S => { const n = alive(S).length, L = S.cfg.mgs.filter(g => fits(S, g, n)); return L.length ? L : ['moedas', 'sumo', 'gelo']; };
  function pickGame(S, k = 1) { const L = deck(S); let B = (S.H.mb || []).filter(g => L.includes(g)); const out = []; for (let i = 0; i < k; i++) { if (!B.length) B = shuffle(S, L.filter(g => !out.includes(g) && (g !== S.lg || L.length < 2))); if (!B.length) break; out.push(B.pop()); } S.H.mb = B; return out; }
  const pickDuel = S => { const L = duelGames(S); return pick(S, L.length > 1 ? L.filter(g => g !== S.lg) : L); };
  function vote(S) { if (S.cfg.raio && rnd(S) < 0.34) return tap(S); if (S.cfg.voto || S.cfg.mode === 'copa') { const o = pickGame(S, 3); if (o.length > 1) { S.ph = { k: 'voto', sim: 1, got: {}, o, lim: 12 }; ev(S, 'voto'); return; } return mini(S, { g: o[0] }); } mini(S, { g: pickGame(S)[0] }); }
  function mini(S, m) {
    const d = MG.DEF[m.g], A = m.in || alive(S), n = A.length;
    if (!S.dl) S.lg = m.g;
    m.sd = 1 + ri(S, 999999);
    m.in = A;
    if (d.cat === 'duplas') {
      // Reaproveita pares do tabuleiro. Nas outras modalidades sorteia só entre os ativos.
      const pares = S.tm && A.every(i=>A.filter(j=>S.tm[j]===S.tm[i]).length===2);
      if (pares) m.tm=S.tm.slice();
      else {
        m.tm=S.pl.map(()=>-1);
        shuffle(S,A.slice()).forEach((p,i)=>m.tm[p]=i% (n/2));
      }
    }
    if (d.cat === 'times' && n>2) {
      if (S.tm && !m.d && new Set(S.tm).size===2 && Math.abs(S.tm.filter(x=>x).length*2-S.tm.length)<2) m.tm=S.tm.slice();
      else {
        m.tm=S.pl.map(()=>0);
        shuffle(S,A.slice()).forEach((p,i)=>m.tm[p]=i%2);
      }
    }
    if (d.cat === 'um') {
      let B = (S.H.ob || []).filter(p => A.includes(p));
      if (!B.length) B = shuffle(S, A.slice());
      m.one = B.pop(); S.H.ob = B;
    }
    S.ph = { k: 'br', sim: 1, got: {}, m, lim: S.cfg.expl || 0 };
    ev(S, 'br', m.g);
  }
  function play(S) { const m = S.ph.m; S.ph = { k: 'mg', rt: 1, m, lim: MG.DEF[m.g].dur + 16 }; ev(S, 'mg', m.g); }
  const PAY = n => n < 3 ? [10, 3] : n < 4 ? [10, 6, 3] : [10, 7, 5, 4, 3, 2, 1, 1];
  function result(S, s) {
    const m = S.ph.m, d = MG.DEF[m.g], A = m.in, pares=d.cat==='duplas';
    const nota = p => Number.isFinite(+s[p]) ? Math.max(-1, Math.min(1e6, +s[p])) : 0;
    const notas = A.map(p=>pares ? A.filter(i=>m.tm[p]===m.tm[i]).reduce((v,i)=>v+nota(i),0)/2 : nota(p));
    const sc = p => notas[A.indexOf(p)], r=A.slice().sort((a,b)=>sc(b)-sc(a)), pl={};
    r.forEach((p,i)=>{ pl[p]=i && sc(r[i-1])===sc(p) ? pl[r[i-1]] : pares ? i/2 : i; });
    if (S.dl) { const [a, b, v] = S.dl; S.dl = null; const w = pl[a] === pl[b] ? -1 : pl[a] < pl[b] ? a : b, l = w === a ? b : a; if (w >= 0) { const x = -give(S, l, -v); S.pl[w].co += x; S.pl[w].mg++; } ev(S, 'dlr', w, l, v); return settle(S); }
    const P = PAY(pares ? A.length/2 : A.length), grp = d.cat === 'times' || d.cat === 'um', out = r.map(p => { const top = sc(p) === sc(r[0]); let v = grp ? (sc(r[0]) === 500 ? 5 : top || sc(p) >= 900 ? (p === m.one ? 12 : 8) : 2) : pares && sc(r[0])===sc(r[r.length-1]) ? 5 : P[pl[p]]; if (S.cfg.mode === 'copa' && S.round >= S.R - 1 && S.R > 3) v *= 2; return [p, Math.round(sc(p)), v, pl[p]]; }); out.forEach(([p, , v, k]) => { S.pl[p].co += v; if (k === 0) S.pl[p].mg++; if (S.cfg.mode === 'corrida') S.pl[p].bn = Math.max(0, 3 - k); }); const lp = r[r.length - 1]; ev(S, 'mgr', m.g, out); if (board(S) && r.length > 2 && !grp && !pares) { const x = draw(S, lp); if (x) ev(S, 'caem', [[lp, 'i', x]]); } S.od = r.concat(alive(S).filter(p => !r.includes(p)));
    if (S.cfg.mode === 'vidas') { const lo = sc(r[r.length - 1]); if (lo < sc(r[0])) { const L = r.filter(p => sc(p) === lo); L.forEach(p => { S.pl[p].hp--; }); ev(S, 'vida', L); if (alive(S).every(p => S.pl[p].hp <= 0)) L.forEach(p => { S.pl[p].hp = 1; }); else L.forEach(p => { if (S.pl[p].hp <= 0) { S.pl[p].out = 1; S.pl[p].ot = S.round; ev(S, 'fora', p); } }); } if (alive(S).length < 2) return finish(S); } nextRound(S);
  }
  // relâmpago: os minijogos de toque dos outros jogos da sala
  function tap(S) { const G = ['reflexo', 'memoria', 'mira', 'conta', 'toque', 'ordem', 'cores', 'crono', 'intruso', 'quiz']; if (!S.H.gs || !S.H.gs.length) S.H.gs = shuffle(S, G.slice()); const g = S.H.gs.pop(); S.ph = { k: 'ch', g, q: g === 'quiz' ? ri(S, QM.MAPS[S.cfg.map].quiz.length) : -1, sd: 1 + ri(S, 99999), by: -1, sim: 1, got: {} }; ev(S, 'ch', g); }
  function endTap(S) { const g = S.ph.got, r = alive(S).sort((a, b) => (g[b] || 0) - (g[a] || 0)), P = PAY(r.length), out = []; r.forEach((p, i) => { const s = Math.round(g[p] || 0), v = i && Math.round(g[r[i - 1]] || 0) === s ? out[i - 1][2] : s > 0 ? P[i] || 1 : 0; S.pl[p].co += v; if (!i && s) S.pl[p].mg++; out.push([p, s, v]); }); ev(S, 'chr', out); S.od = r; nextRound(S); }
  function nextRound(S) { if (S.win) return; if (S.round < S.R && !S.last) { S.round++; return round(S); } finish(S); }
  function finish(S) {
    if (hasStar(S) && S.cfg.bon) { const K = shuffle(S, Object.keys(BON)); let n = S.cfg.bon; K.forEach(k => { if (!n) return; const m = Math.max(...S.pl.map(q => q[k])), w = S.pl.map((_, i) => i).filter(p => S.pl[p][k] === m); if (m < 1 || w.length > 2) return; n--; w.forEach(p => { S.pl[p].st++; }); ev(S, 'bonus', k, w); }); }
    const r = S.pl.map((_, i) => i).sort((a, b) => tval(S, b) - tval(S, a) || val(S, b) - val(S, a)); win(S, r[0], S.cfg.mode);
  }

  const MODES = [{ k: 'festa', n: 'Festa completa', d: 'Tabuleiro, itens e minijogos. Quem juntar mais estrelas vence.', ic: 'star' }, { k: 'equipes', n: 'Equipes', d: 'Duplas ou dois times somam as estrelas.', ic: 'users-three' }, { k: 'pancada', n: 'Pancadaria', d: 'Sem estrela no mapa: cada nocaute vale uma.', ic: 'hand-fist' }, { k: 'corrida', n: 'Corrida maluca', d: 'Primeiro a completar as voltas. Minijogo dá impulso no dado.', ic: 'flag-checkered' }, { k: 'copa', n: 'Copa dos minijogos', d: 'Só minijogos, com votação. As duas últimas valem o dobro.', ic: 'trophy' }, { k: 'vidas', n: 'Último de pé', d: 'Só minijogos: quem fica em último perde uma vida.', ic: 'heart' }];
  const E = define({
    id: 'party', n: 'Rolê Party', ic: 'confetti', min: 2, max: 8, tag: 'Tabuleiro 3D, itens e minijogos em tempo real', col: '#e0559a', modes: MODES,
    schema: [
      ['Partida', [{ k: 'rod', l: 'Rodadas', o: [3, 5, 8, 10, 12, 15, 20, 25, 30, 40, 50], d: 10, f: 'n' }, { k: 'turno', l: 'Ordem das jogadas', o: ['auto', 'fila', 'junto'], d: 'auto', f: 'turno', h: 'Automático: um por vez até 4 pessoas, todos juntos a partir de 5.' }, { k: 'cost', l: 'Preço da estrela', o: [10, 15, 20, 30], d: 20, f: 'moe' }, { k: 'ns', l: 'Estrelas no mapa', o: [0, 1, 2, 3], d: 0, f: 'auto', h: 'Automático: uma até 4 pessoas, duas a partir de 5.' }, { k: 'bon', l: 'Estrelas bônus no fim', o: [0, 1, 2, 3], d: 2, f: 'n', h: 'Sorteadas entre craque, andarilho, brigão, pé-frio, sacoleiro e mestre de obras.' }, { k: 'ini', l: 'Moedas no começo', o: [0, 5, 10, 20, 50], d: 10, f: 'n' }, { k: 'vira', l: 'Reta final em dobro', b: 1, d: 1, h: 'Nas três últimas rodadas, as casas de moeda valem o dobro.' }, { k: 'eq', l: 'Equipes', o: ['dois', 'duo'], d: 'dois', f: 'eq' }, { k: 'vol', l: 'Voltas da corrida', o: [1, 2, 3, 4], d: 2, f: 'n' }, { k: 'vid', l: 'Vidas do último de pé', o: [1, 2, 3, 5], d: 2, f: 'n' }, ...COMMON(15)]],
      ['Tabuleiro', [
        { k: 'torres', l: 'Torres de blocos', o: ['Nunca', 'Só na Vila', 'Sempre'], d: 'Só na Vila', f: 'n', h: 'Monte uma torre e cobre 2 moedas por andar dos rivais que passarem. Cada um paga uma vez por jogada. Vale só nos modos com tabuleiro.' },
        { k: 'dado', l: 'Dado', o: [6, 8, 10], d: 8, f: 'dado' }, { k: 'hz', l: 'Perigos do mapa', o: [0, 1, 2, 3], d: 2, f: 'freq' }, { k: 'obras', l: 'Obras que mudam o mapa', b: 1, d: 1 }, { k: 'loja', l: 'Lojas', b: 1, d: 1 }, { k: 'duelo', l: 'Casas de duelo', b: 1, d: 1 }]],
      ['Itens e pancada', [{ k: 'arm', l: 'Armas', b: 1, d: 1 }, { k: 'hp', l: 'Vida de cada um', o: [5, 10, 15, 20], d: 10, f: 'n' }, { k: 'kos', l: 'Nocaute rouba estrela', b: 1, d: 0 }, { k: 'iti', l: 'Itens no começo', o: [0, 1, 2, 3], d: 1, f: 'n' }]],
      ['Minijogos', [{ k: 'fq', l: 'Minijogo a cada', o: [1, 2, 3, 0], d: 1, f: 'fq' }, { k: 'ritmo', l: 'Intensidade', o: [0.85, 1, 1.25], d: 1, f: 'ritmo' }, { k: 'expl', l: 'Tempo da explicação', o: [6, 10, 15, 25, 0], d: 15, f: 's', h: 'Começa antes se todo mundo tocar em Pronto. Sem limite: espera todos.' }, { k: 'voto', l: 'Votar no próximo minijogo', b: 1, d: 0 }, { k: 'raio', l: 'Incluir os de toque', b: 1, d: 0, h: 'Quiz, reflexo, memória e os outros minijogos rápidos da sala.' }]],
    ],
    presets: {
      farolRapido: { n: 'Volta no Farol', d: '5 rodadas na ilhota, dado de 6 e estrela a 10.', c: { pm: 'farol', rod: 5, cost: 10, dado: 6, bon: 1, expl: 10 } },
      expedicao: { n: 'Expedição', d: '30 rodadas nas ruínas, duas estrelas e minijogo a cada duas rodadas.', c: { pm: 'selva', rod: 30, ns: 2, dado: 10, fq: 2, bon: 3 } },
      construtores: { n: 'Construtores', d: 'Vila dos Blocos, torres e hélice gigante. Oito rodadas.', c: { pm: 'blocos', torres: 'Só na Vila', rod: 8, hz: 3, cost: 15 } }, padrao: { n: 'Padrão', d: '10 rodadas, tudo ligado.', c: {} }, rapida: { n: 'Rapidinha', d: '5 rodadas, estrela a 15.', c: { rod: 5, cost: 15, expl: 10, bon: 1 } }, caos: { n: 'Caos total', d: 'Três estrelas, itens cheios, perigo toda hora.', c: { ns: 3, iti: 3, hz: 3, dado: 10, kos: 1, cost: 15 } }, familia: { n: 'Em família', d: 'Sem armas, minijogos mais calmos.', c: { arm: 0, ritmo: 0.85, hz: 1, expl: 25 } }, longa: { n: 'Festona', d: '20 rodadas.', c: { rod: 20, bon: 3 } } },
    dur: { blocos: 1050, pedagio: 950, rodada: 900, final: 1500, vez: 500, andam: e => 700 + 260 * Math.max(...e[1].map(m => m[2].length)), caem: 900, estrela: 2200, nova: 1500, semgrana: 700, item: 1500, dano: 750, bloq: 700, ko: 1700, empurra: 500, arapuca: 900, espinho: 500, liga: 1500, fx: 2000, trombada: 700, comprou: 700, obra: 1700, duelo: 1300, canhao: 1000, aviso: 1500, perigo: 1900, assombra: 1700, voto: 300, br: 300, mg: 300, mgr: 3600, dlr: 2000, vida: 1100, fora: 900, ch: 250, chr: 2100, bonus: 1900, win: 1500, last: 1300 },
    create(S) {
      const c = S.cfg;
      // A corrida acaba na linha de chegada. A margem de segurança comporta
      // duas vezes o percurso pelo anel externo, com a média do dado escolhido.
      const corrida = Math.max(40, Math.ceil(MP(S).N * c.vol * 4 / (c.dado + 1)));
      S.R = c.mode === 'corrida' ? corrida : c.mode === 'vidas' ? 40 : c.rod;
      S.tm = c.mode === 'equipes' ? teams(S, c.eq === 'duo' ? 'duo' : 'metade') : null; S.star = []; S.ob = []; S.tr = []; S.pd = []; S.hz = null; S.fin = 0; S.dl = null; S.mv = null; S.oi = 0; S.lg = ''; S.od = shuffle(S, S.pl.map((_, i) => i));
      if (board(S) && (c.torres === 'Sempre' || c.torres === 'Só na Vila' && c.pm === 'blocos')) {
        S.torres = S.pl.map(() => null);
        S.pl.forEach(q => { q.bl = 2; });
      }
      S.pl.forEach(q => Object.assign(q, { co: board(S) ? c.ini : 0, st: 0, pos: 0, hp: c.mode === 'vidas' ? c.vid : c.hp, it: [], sh: 0, mg: 0, an: 0, dm: 0, ko: 0, az: 0, iu: 0, ob: 0, lap: 0 })); if (board(S)) { S.pl.forEach((_, p) => { for (let k = 0; k < c.iti; k++) draw(S, p); }); if (hasStar(S)) for (let k = 0; k < (c.ns || (S.pl.length > 4 ? 2 : 1)); k++) newStar(S); } round(S);
    },
    actors(S) { const h = S.ph; if (h.k === 'esc') return Object.keys(h.o).map(Number).filter(p => !(p in h.got)); if (h.k === 'mg') return h.m.in.slice(); if (h.k === 'br') return h.m.in.filter(p => !(p in h.got)); if (h.sim) return alive(S).filter(p => !(p in h.got)); return [S.turn]; },
    act(S, p, a) {
      const h = S.ph, all = L => L.every(q => q in h.got); if (h.k === 'vez') { if (a.t === 'it' && !h.u) { if (!Number.isInteger(a.i) || !useItem(S, p, a.i, a.q == null ? -1 : a.q | 0, a.n)) return false; if (S.ph === h) h.u = 1; return; } if (a.t !== 'go') return false;
        if (a.b) {
          const o = blocos(S, p).find(b => b.k === a.b);
          if (h.u || !o) return false;
          construir(S, [[p, o]]);
        }
        const d = roll(S, p); S.mv = { p, d, r: d.reduce((x, y) => x + y, 0), path: [S.pl[p].pos], star: [], shop: null }; walk(S); return; }
      if (h.k === 'rota' && a.t === 'rota' && h.o.includes(a.n)) { S.mv.ch = a.n; walk(S); return; } if (h.k === 'jt' && a.t === 'jt') {
        if (a.b && (a.it >= 0 || !blocos(S, p).some(o => o.k === a.b))) return false;
        h.got[p] = { b: a.b || '', it: Number.isInteger(a.it) && S.pl[p].it[a.it] ? a.it : -1, q: a.q == null ? -1 : a.q | 0, n: a.n | 0, r: [1, 2].includes(a.r) ? a.r : 0 }; if (all(alive(S))) together(S); return; } if (h.k === 'esc' && a.t === 'esc') return choose(S, p, a.c);
      if (h.k === 'br' && a.t === 'ok') { h.got[p] = 1; if (all(h.m.in)) play(S); return; } if (h.k === 'mg' && a.t === 'mg' && Array.isArray(a.s)) return result(S, a.s); if (h.k === 'voto' && a.t === 'voto') { h.got[p] = Math.max(0, Math.min(h.o.length - 1, a.c | 0)); if (all(alive(S))) { const v = h.o.map((_, i) => Object.values(h.got).filter(x => x === i).length), m = Math.max(...v); mini(S, { g: pick(S, h.o.filter((_, i) => v[i] === m)) }); } return; }
      if (h.k === 'ch' && a.t === 'ch') { h.got[p] = Math.max(0, Math.min(1000, +a.s || 0)); if (all(alive(S))) endTap(S); return; } return false;
    },
    bot(S, p, lv) {
      const h = S.ph, q = S.pl[p]; if (h.k === 'br') return { t: 'ok' }; if (h.k === 'voto') return { t: 'voto', c: ri(S, h.o.length) }; if (h.k === 'ch') return { t: 'ch', s: Math.max(0, Math.min(1000, [0, 380, 560, 720][lv] + (rnd(S) - 0.5) * 520)) }; if (h.k === 'mg') return { t: 'mg', s: S.pl.map(() => ri(S, 1000)) };
      if (h.k === 'vez' || h.k === 'jt') {
        if (h.u) return { t: 'go' };
        const b = botBloco(S, p, lv), item = botItem(S, p, lv);
        const urgent = item && ['urubu', 'carona', 'viciado'].includes(q.it[item[0]]);
        const u = !b || urgent || item && b !== 'quebrar' && rnd(S) < .38 ? item : null;
        if (h.k === 'vez') return u ? { t: 'it', i: u[0], q: u[1], n: u[2] } : { t: 'go', b };
        return { t: 'jt', b: u ? '' : b, it: u ? u[0] : -1, q: u ? u[1] : -1, n: u ? u[2] : 0, r: hasStar(S) && q.co < S.cfg.cost - 6 ? ri(S, 3) : 0 }; }
      if (h.k === 'rota') {
        if (!S.torres || lv === 1) return { t: 'rota', n: route(S, p, h.o, lv === 1 || (hasStar(S) && q.co < S.cfg.cost - 8) ? ri(S, 3) : 0) };
        const valor = n => {
          const a = trecho(S, p, n, h.r), estrela = hasStar(S), d = estrela ? starD(S, n) : PM.dist(MP(S), 0, S.ob)[n];
          const compra = estrela && q.co - a.taxa >= S.cfg.cost && d < h.r;
          return d * (estrela && q.co < S.cfg.cost ? .25 : 1) + a.taxa + (a.aviso ? 3 : 0) - (compra ? 20 : 0);
        };
        return { t: 'rota', n: h.o.slice().sort((a, b) => valor(a) - valor(b))[0] };
      }
      const [k, L] = h.o[p]; if (k === 'loja') { const near1 = hasStar(S) && q.co >= S.cfg.cost && starD(S, q.pos) < 12; let b = -1, bv = 0; L.forEach((x, i) => { if (IT[x].c > q.co || (near1 && q.co - IT[x].c < S.cfg.cost)) return; const v = { carona: q.co - IT[x].c >= S.cfg.cost - 4 ? 9 : 2, urubu: q.co > 29 && foes(S, p).some(y => S.pl[y].st) ? 10 : 0, viciado: 5, turbo: 5, bigorna: 5, luva: 4, rojao: 5, enxame: 4, mina: 3, casca: 2.5, pastel: q.hp < 6 ? 6 : 1, ima: 5, escudo: 4, troca: 3, nuvem: 3 }[x] + rnd(S) * 3 - IT[x].c * 0.3; if (v > bv) { bv = v; b = i; } }); return { t: 'esc', c: b }; }
      if (k === 'obra') return { t: 'esc', c: ri(S, L.length) }; return { t: 'esc', c: L.indexOf(L.slice().sort((a, b) => S.pl[b].co - S.pl[a].co)[lv > 1 ? 0 : ri(S, L.length)]) };
    },
    auto(S, p) { const h = S.ph; if (h.k === 'vez') return { t: 'go' }; if (h.k === 'jt') return { t: 'jt', it: -1, r: 0 }; if (h.k === 'rota') return { t: 'rota', n: route(S, p, h.o, 0) }; if (h.k === 'esc') return { t: 'esc', c: h.o[p][0] === 'loja' ? -1 : 0 }; if (h.k === 'ch') return { t: 'ch', s: 0 }; return E.bot(S, p, 1); },
    score: val,
  });
  function botItem(S, p, lv) {
    const q = S.pl[p]; if (!q.it.length || rnd(S) > [0, 0.45, 0.75, 0.95][lv]) return null; const F = foes(S, p), lead = rankOf(S).find(x => F.includes(x)), sd = hasStar(S) ? starD(S, q.pos) : 99, rich = q.co >= S.cfg.cost; let b = null, bv = 1;
    q.it.forEach((k, i) => { const T = targets(S, p, k); let v = 0, t = -1, n = 0; if (IT[k].tg && !T.length) return; if (IT[k].w && IT[k].tg) { t = T.slice().sort((a, c) => (S.pl[a].hp - S.pl[c].hp) + (a === lead ? -2 : 0) - (c === lead ? -2 : 0) + (rnd(S) - 0.5) * 3)[0]; v = 3 + (S.pl[t].hp <= { luva: 4, rojao: 3, bigorna: 5 }[k] ? 5 : 0) + rnd(S) * 2; } else if (!usable(S, p, k, -1) && !IT[k].tg) return;
      if (k === 'enxame') v = 1.5 * F.filter(x => euc(S, q.pos, S.pl[x].pos) <= NEAR).length + rnd(S); if (k === 'mina' || k === 'casca') v = 1.4 + rnd(S) * 1.6; if (k === 'pastel') v = q.hp <= HP(S) - 5 ? 5 : 0; if (k === 'turbo') v = rich ? 4 : 1 + rnd(S) * 2; if (k === 'viciado') { if (rich && sd <= S.cfg.dado) { v = 9; n = sd; } else { v = 1.2; n = S.cfg.dado; } if (S.cfg.mode === 'corrida') { v = 3; n = S.cfg.dado; } } if (k === 'ima') v = F.reduce((a, x) => a + Math.min(3, S.pl[x].co), 0) / 2; if (k === 'escudo') v = q.hp < HP(S) * 0.7 ? 3.5 : 1.5;
      if (k === 'troca') { const f = hasStar(S) ? x => starD(S, S.pl[x].pos) : x => -val(S, x); t = T.slice().sort((a, c) => f(a) - f(c))[0]; v = hasStar(S) ? (rich && sd > 10 && f(t) < 8 ? 6 : 0) : (rankOf(S)[0] !== p ? 5 : 0); } if (k === 'nuvem') { t = T.includes(lead) ? lead : T[0]; v = 2 + rnd(S); } if (k === 'carona') v = rich && sd > 6 ? 10 : 0; if (k === 'urubu') { t = T.slice().sort((a, c) => S.pl[c].st - S.pl[a].st)[0]; v = 11; } if (v > bv) { bv = v; b = [i, t, n]; } }); return b;
  }
  // mapa, minijogos e itens ligados entram na configuração
  const san = E.sanitize; Object.assign(E.DEF, { pm: 'blocos', mgs: MG.ORD.slice(), its: ITS.slice() });
  E.sanitize = c => { const r = san(c); c = c && typeof c === 'object' ? c : {}; r.pm = PM.ORDER.includes(c.pm) ? c.pm : E.DEF.pm; r.mgs = Array.isArray(c.mgs) ? MG.ORD.filter(g => c.mgs.includes(g)) : MG.ORD.slice(); if (!r.mgs.length) r.mgs = ['moedas']; r.its = Array.isArray(c.its) ? ITS.filter(g => c.its.includes(g)) : ITS.slice(); return r; };
  E.create = (cfg, seats, seed) => { const S = { cfg: E.sanitize(cfg), pl: seats.map(() => ({ out: 0 })), turn: 0, round: 1, ph: { k: '' }, win: null, tm: null, log: [], en: 0, H: { seed: (seed >>> 0) || 1, bag: {} } }; E._c(S); return S; };
  Object.assign(E, { blocos, terreno, tarifa, trecho, IT, ITS, WAR, OB, FX, BON, usable, targets, route, starD, at, owner, val, rankOf, NEAR, euc, board, hasStar, MP, foes, HOW: { festa: 'Mais estrelas no fim da festa', equipes: 'A equipe com mais estrelas', pancada: 'Mais nocautes', corrida: 'Primeiro a completar as voltas', copa: 'Mais pontos nos minijogos', vidas: 'Último de pé' } });
  if (N_) module.exports = { PARTY: E };
})(typeof self !== 'undefined' ? self : this);
