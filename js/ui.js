/* Rolê — interface: menu, sala, painel de jogo e reprodução dos eventos na cena. */
(function (root) {
  'use strict';
  const E = root.RMEngine, M = root.RMMaps, N = root.RMNet, G = root.RMGames, X = root.RMSfx, { Stage, fmt } = root.RMStage, { COLORS, RoomHost, EMOTES, LIMIT, MAX } = root.RMHost, Ch = root.RMChars, esc = G.esc, { REG, eng } = root.RMHost, { VW, HOWTO } = root.RMViews, $ = (q, r) => (r || document).querySelector(q), $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const ic = n => `<svg class="i" viewBox="0 0 256 256" aria-hidden="true"><path d="${root.RMIcons[n] || ''}"/></svg>`;
  const face = (s, z) => stage ? `<img src="${stage.thumb({ t: s.t, k: s.k }, COLORS[s.c])}" alt="" ${z || ''}>` : '', av = s => `<span class="av" style="background:${COLORS[s.c]}">${face(s)}</span>`;
  const LVN = { friburgo: ['', 'Chalé', 'Vila', 'Pousada', 'Castelo'], rio: ['', 'Casa', 'Sobrado', 'Prédio', 'Marco'], mundo: ['', 'Casa', 'Bloco', 'Torre', 'Marco'] }, LVI = ['', 'house', 'buildings', 'building', 'castle-turret'];
  const EMP = { tempo: 'O tempo acabou com empate na frente', pontos: 'Ninguém ficou na frente sozinho', votos: 'Ninguém ficou na frente sozinho' }; // no empate, o motivo de vitória não serve
  const HOW = { bust: 'Quebrou todos os rivais', tri: 'Fechou as cores completas', line: 'Vitória de linha: um lado inteiro', res: 'Fechou os passeios', time: 'Maior patrimônio no fim do tempo', elim: 'Sobrou até o fim', meta: 'Bateu a meta de patrimônio' }, TN = ['A', 'B', 'C', 'D'], SEC = [['Cooperativos', ['chapa', 'docas', 'pocao', 'horta']], ['Circuitos', ['parceria','torcida','chefao','festival']], ['Ação e PvP', ['briga', 'neon', 'mira']], ['Festa e blefe', ['party', 'pane', 'cobaia', 'botao', 'cano', 'bar', 'impostor', 'rabisco', 'disse', 'quiz', 'boca', 'cartas', 'fdp', 'stop', 'festa']], ['Mesa de bar', ['truco', 'ultima', 'bozo', 'sinuca', 'roleta', 'domino']], ['Cartas e fichas', ['piratas','reinos', 'poquer', 'vinteum', 'pife', 'giro', 'bingo']], ['Tabuleiro', ['magnata', 'ludo', 'conquista', 'sobe', 'naval', 'xadrez']], ['Rapidinhos', ['velha', 'velhona', 'pontos', 'quatro', 'damas']]].map(([n, L]) => [n, L.filter(g => g === 'magnata' || (REG[g] && root.RMViews.VW[g]))]).filter(x => x[1].length), ORDER = SEC.flatMap(x => x[1]), NB = { briga: 2, chapa: 1, docas: 1, pocao: 1, horta: 1, reinos: 1, mira: 1, neon: 1, xadrez: 1, naval: 1, damas: 1, quatro: 1, velha: 1, velhona: 1, sinuca: 1 }, DEMO = { parceria:0, torcida:0, chefao:0, festival:0, piratas:0, briga: 0, chapa: 0, docas: 0, pocao: 0, horta: 0, neon: 0, mira: 4, pane: 4, reinos: 12, vinteum: 6, giro: 5, poquer: 10, pife: 12, bingo: 14, disse: 0, xadrez: 14, bozo: 6, pontos: 16, quiz: 3, boca: 3, cano: 6, botao: 5, truco: 3, ultima: 9, impostor: 5, rabisco: 9, naval: 30, magnata: 90, ludo: 60, sobe: 22, conquista: 60, domino: 13, damas: 14, quatro: 22, festa: 18, party: 64, velha: 5, velhona: 14, bar: 5, cartas: 3, fdp: 3, stop: 0, sinuca: 2, roleta: 3 };
  const filtros = [SEC[0], ['Novos', ['party','parceria','torcida','chefao','festival','piratas','briga', 'neon', 'mira', 'pane', 'reinos'].filter(g => ORDER.includes(g))], ...SEC.slice(1)];
  const st0 = N.store.get('rm_set') || {}, set = { q: st0.q || 'auto', light: st0.light || 'dia', snd: st0.snd !== false, me: { n: '', c: Math.floor(Math.random() * 8), ...RoomHost.look(st0.me || { t: Math.floor(Math.random() * 7) }), ...(st0.me ? { n: st0.me.n || '', c: st0.me.c % 8 } : {}) }, map: M.MAPS[st0.map] ? st0.map : 'friburgo', game: REG[st0.game] ? st0.game : 'chapa', cfgs: st0.cfgs || { magnata: st0.cfg || {} } }, save = () => N.store.set('rm_set', set), stat = N.store.get('rm_st') || {}, dkOf = (g, c) => g + c.map + (c.size || c.pm) + (['velha', 'velhona', 'sinuca', 'bar', 'neon', 'briga','parceria','torcida','chefao','festival', 'reinos'].includes(g) ? c.mode : ''); let cat = -1;
  // Um link pode abrir direto na prévia de um jogo do catálogo.
  const jogoLink = new URLSearchParams(location.search).get('jogo');
  if (ORDER.includes(jogoLink)) {
    set.game = jogoLink;
    cat = filtros.slice(0, 2).findIndex(f => f[1].includes(jogoLink));
  }
  let stage, ses = null, net, netP = null, tab = 'Jogadores', screen = 'home', demoR = null, dm = 0, view = null;
  const PMP = root.RMPMaps, PT = REG.party, MD = root.RMMini.DEF, drop = () => { if (view && view.free) view.free(); view = null; };
  const mapaLink = new URLSearchParams(location.search).get('mapa');
  if (jogoLink === 'party' && PMP.ORDER.includes(mapaLink)) set.cfgs.party = { ...set.cfgs.party, pm:mapaLink };
  const provas = root.RMMini;
  const antigas = provas.ORD.filter(g=>!provas.NOVOS.includes(g));
  // Uma seleção manual deve continuar intacta mesmo após atualizar o app.
  if (set.cfgs.party?.mgs?.length===antigas.length && antigas.every(g=>set.cfgs.party.mgs.includes(g)) && !st0.provas59)
    set.cfgs.party.mgs=provas.ORD.slice();
  set.provas59=true;
  const minhaProva = new URLSearchParams(location.search).get('prova');
  if (REG[jogoLink]?.circuito?.provas.includes(minhaProva))
    set.cfgs[jogoLink]={...set.cfgs[jogoLink],mode:minhaProva};
  const myCfg = (g = set.game) => ({ ...(set.cfgs[g] || {}), map: set.map });
  X.set(set.snd); addEventListener('pointerdown', () => X.start(), { capture: true }); addEventListener('keydown', () => X.start(), { capture: true });

  // ---------- Janelas ----------
  const ov = $('#ov'); let ovT = 0, ovClose = null;
  function modal(html, o = {}) { clearTimeout(ovT); ov.className = o.clear ? 'clear' : ''; ov.innerHTML = o.raw ? html : `<div class="card ${o.cls || ''}">${html}</div>`; ov.hidden = false; ovClose = o.lock ? null : () => { hide(); if (o.onclose) o.onclose(); }; $$('[data-x]', ov).forEach(b => { b.onclick = () => ovClose && ovClose(); }); if (!o.clear && !o.auto) { const f = ov.querySelector('button,input'); if (f && !o.nofocus) f.focus({ preventScroll: true }); } return ov; }
  function hide() { clearTimeout(ovT); ov.hidden = true; ov.innerHTML = ''; ovClose = null; }
  ov.addEventListener('pointerdown', e => { if (e.target === ov && ovClose) ovClose(); }); addEventListener('keydown', e => { if (e.key === 'Escape' && ovClose) ovClose(); });
  let tt = 0; function toast(m, cima) { const t = $('#toast'); t.classList.toggle('cima', !!cima); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => { t.hidden = true; }, 2600); }
  const press = (g, b) => $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));

  const CONTA = root.RMConta({ $, $$, ic, av, esc, modal, hide, toast, N, set, save, REG, ORDER, press, tela: s => { screen = s; } });

  const celular = root.RMCelular;
  const instalar = ic('download-simple') + '<span>Instalar</span>';
  const ampliar = '<button class="btn s" data-ampliar></button>';
  $('#instalar').innerHTML = instalar;
  $('#graficos button').onclick = () => location.reload();
  celular.iniciar({ ic, toast, modal, hide, store:N.store });

  // ---------- Início ----------
  function theme(m) { const c = { friburgo: ['#17a05d', '#0e6b41'], rio: ['#0f86c4', '#0b5f94'], mundo: ['#2c5fc4', '#1f3f8a'] }[m]; document.documentElement.style.setProperty('--map', c[0]); document.documentElement.style.setProperty('--map2', c[1]); }
  // O desenho usa as mesmas casas e bifurcações da partida.
  const tamanhoDoMapa = m => m.X.length <= 30 ? 'Curto' : m.X.length >= 55 ? 'Grande' : 'Médio';
  const opcoesDeMapa = () => PMP.ORDER.slice().sort((a,b) => PMP.MAPS[a].X.length - PMP.MAPS[b].X.length);
  const miniaturas = {};
  function miniMapa(m) {
    if (miniaturas[m.id]) return miniaturas[m.id];
    const [w,d] = m.area || [27,19.5], k = Math.min(112/w,74/d);
    const pontos = m.X.map(([x,z]) => [Math.round(60+x*k),Math.round(40+z*k)]);
    const trilha = m.nx.map((dest,i) => dest.map(j => 'M'+pontos[i]+'L'+pontos[j]).join('')).join('');
    const especiais = {g:'#fff',e:'#ffea56',c:'#69f9a7',d:'#ffa6b4',l:'#ffbf4f'};
    const casas = pontos.map(([x,y],i) => {
      const cor = especiais[m.T[i]];
      return '<circle cx="'+x+'" cy="'+y+'" r="'+(cor ? 3.2 : 1.65)+'" fill="'+(cor || 'white')+'"/>';
    }).join('');
    return miniaturas[m.id] = '<svg class="mapinha" viewBox="0 0 120 80" aria-hidden="true"><path d="'+trilha+'" stroke="#2b1a2e66" stroke-width="4.7" stroke-linecap="round"/>'+casas+'</svg>';
  }
  function listaMapas(atual, modalMapa) {
    return '<div class="lista-mapas" '+(modalMapa ? '' : 'data-k="pm"')+'>'+opcoesDeMapa().map(k => {
      const m = PMP.MAPS[k];
      return `<button type="button" data-v="${k}" aria-pressed="${k===atual}" style="--tom:${m.col}">
        <span class="trajeto">${miniMapa(m)}${ic('check')}</span>
        <span><b>${m.n}</b><small>${tamanhoDoMapa(m)} · ${m.X.length} casas</small></span>
      </button>`;
    }).join('')+'</div>';
  }
  function mapaInicial() {
    const atual = PT.sanitize(set.cfgs.party).pm, m = PMP.MAPS[atual];
    const box = $('#maps'), ordem = opcoesDeMapa();
    const trocar = k => {
      X.play('tap');
      set.cfgs.party = { ...set.cfgs.party, pm:k };
      save(); mapaInicial(); demo();
    };
    box.className = 'escolher-mapa';
    box.style.setProperty('--tom', m.col);
    box.innerHTML = `<button aria-label="Mapa anterior">${ic('arrow-left')}</button>
      <button id="todosMapas" aria-label="Escolher mapa, ${m.n}">${ic(m.ic)}
        <span><b>${m.n}</b><small>${tamanhoDoMapa(m)} · ${m.X.length} casas</small></span>${ic('dots-nine')}
      </button><button aria-label="Próximo mapa">${ic('arrow-right')}</button>`;
    const ir = passo => trocar(ordem[(ordem.indexOf(atual)+passo+ordem.length)%ordem.length]);
    box.firstElementChild.onclick = () => ir(-1);
    box.lastElementChild.onclick = () => ir(1);
    $('#todosMapas').onclick = () => {
      const pick = modal(`<div class="mapas-topo"><h2>Escolher mapa</h2><button class="ib" data-x aria-label="Fechar">${ic('x')}</button></div>
        ${listaMapas(atual,true)}`,{cls:'mapas-card',nofocus:1});
      $$('.lista-mapas button',pick).forEach(b => { b.onclick = () => { hide(); trocar(b.dataset.v); }; });
    };
  }

  function provaInicial(g) {
    const e=REG[g], atual=e.sanitize(set.cfgs[g]).mode, i=e.modes.findIndex(m=>m.k===atual);
    const m=e.modes[i], box=$('#maps'), nome=e.circuito?'prova':'modo';
    const detalhe=!e.circuito ? 'Leilão' : i===0 ? '3 provas' : Math.round(MD[m.k].dur)+' s';
    const lugares=e.par?'4, 6 ou 8':e.min+' a '+e.max;
    const trocar=k=>{
      X.play('tap');
      set.cfgs[g]={...set.cfgs[g],mode:k};
      save(); provaInicial(g); demo();
    };
    box.className='escolher-mapa';
    box.style.setProperty('--tom',e.col);
    box.innerHTML=`<button aria-label="Anterior">${ic('arrow-left')}</button>
      <button id="todosMapas" aria-label="Escolher ${nome}, ${m.n}">${ic(m.ic)}
        <span><b>${m.n}</b><small>${detalhe} · ${lugares} pessoas</small></span>${ic('dots-nine')}
      </button><button aria-label="Próxima">${ic('arrow-right')}</button>`;
    box.firstElementChild.onclick=()=>trocar(e.modes[(i+e.modes.length-1)%e.modes.length].k);
    box.lastElementChild.onclick=()=>trocar(e.modes[(i+1)%e.modes.length].k);
    $('#todosMapas').onclick=()=>{
      const pick=modal(`<div class="mapas-topo"><h2>Escolher ${nome}</h2><button class="ib" data-x aria-label="Fechar">${ic('x')}</button></div>
        <div class="md">${e.modes.map(q=>`<button data-v="${q.k}" aria-pressed="${atual===q.k}" style="--c:${e.col}">${ic(q.ic)}<span><b>${q.n}</b><small>${q.d}</small></span></button>`).join('')}</div>`,{nofocus:1});
      $$('.md button',pick).forEach(b=>b.onclick=()=>{hide();trocar(b.dataset.v);});
    };
  }

  function home() {
    screen = 'home'; $('#screen').hidden = true; $('#hud').hidden = true; $('#home').hidden = false; hide(); theme(set.map);
    $('#me').innerHTML = av(set.me) + `<span style="flex:1"><b>${esc(set.me.n || 'Escolha seu nick')}</b><small>${Ch.CH[set.me.t][1]} · toque para personalizar</small></span>` + ic('t-shirt'); $('#me').onclick = () => profile(home); const bK = $('#bRank'); bK.innerHTML = ic('trophy') + 'Ranking'; bK.onclick = () => { X.play('tap'); CONTA.ranking(home); }; getNet().then(n => { bK.hidden = !navigator.onLine || !(n && n.kind === 'ws'); });
    const cats = $('#cats'), list = () => { const L = cat < 0 ? ORDER : filtros[cat][1]; $('#games').classList.toggle('novos', cat === 0 || cat === 1); $('#games').innerHTML = L.map(g => `<button data-g="${g}" aria-pressed="${g === set.game}" style="--c:${REG[g].col}">${ic(REG[g].ic)}<b>${REG[g].n}</b></button>`).join(''); bindG(); }, gn = () => { const e = REG[set.game]; $('#gname').textContent = e.n; $('#gtag').textContent = `${e.tag}. ${e.min === e.max ? e.max : e.min + ' a ' + e.max} jogadores.${stat[set.game] ? ` Você ganhou ${stat[set.game].v} de ${stat[set.game].j}.` : ''}`; };
    const bindG = () => $$('#games button').forEach(b => { b.onclick = () => { X.play('tap'); set.game = b.dataset.g; save(); press($('#games'), b); b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); gn(); maps(); demo(); }; if (b.dataset.g === set.game) b.scrollIntoView({ inline: 'center', block: 'nearest' }); });
    const maps = () => { if (set.game === 'party') return mapaInicial(); if (REG[set.game].circuito || set.game==='piratas') return provaInicial(set.game); $('#maps').className = 'maps slim';
    $('#maps').innerHTML = Object.entries(M.MAPS).map(([k, m]) => `<button class="${k}" data-m="${k}" aria-pressed="${k === set.map}">${ic({ friburgo: 'mountains', rio: 'sun-horizon', mundo: 'globe-hemisphere-west' }[k])}${k === 'rio' ? 'Rio' : k === 'friburgo' ? 'Friburgo' : 'Mundo'}</button>`).join('');
    $$('#maps button').forEach(b => { b.onclick = () => { X.play('tap'); set.map = b.dataset.m; save(); press($('#maps'), b); theme(set.map); demo(); }; }); }; maps();
    const pickG = g => { set.game = g; save(); list(); gn(); maps(); demo(); }; if (cat >= 0 && !filtros[cat][1].includes(set.game)) cat = -1; cats.innerHTML = `<button data-c="-1" aria-pressed="${cat < 0}">Todos</button>${filtros.map((x, i) => `<button data-c="${i}" aria-pressed="${cat === i}">${x[0]}</button>`).join('')}<button data-c="r">${ic('dice-five')}Surpresa</button>`;
    $$('button', cats).forEach(b => { b.onclick = () => { if (b.dataset.c === 'r') { X.play('card'); const o = (cat < 0 ? ORDER : filtros[cat][1]).filter(g => g !== set.game); return pickG(o[Math.floor(Math.random() * o.length)]); } X.play('tap'); cat = +b.dataset.c; press(cats, b); if (cat >= 0 && !filtros[cat][1].includes(set.game)) return pickG(filtros[cat][1][0]); list(); }; }); list(); gn();
    const sv = N.store.get('rm_save'), rm = N.store.get('rm_room'), bR = $('#bResume'); bR.hidden = !(sv && sv.G) && !rm; if (rm) { bR.textContent = 'Voltar para a sala ' + rm.toUpperCase(); bR.onclick = () => joinRoom(rm); } else if (sv && sv.G) { bR.textContent = `Continuar ${eng(sv.R.g).n} (rodada ${sv.G.r || sv.G.round || 1})`; bR.onclick = () => begin(new N.LocalSession(set.me, 'magnata', {}, sv)); }
    $('#bBots').onclick = () => named(() => { const s = new N.LocalSession(set.me, set.game, myCfg()); for (let i = 0; i < (NB[set.game] || 3); i++) s.send({ t: 'bot' }); begin(s); });
    $('#bOnline').onclick = () => navigator.onLine === false ? toast('Sem conexão. Você ainda pode jogar com bots ou no mesmo aparelho.', true) : named(online);
    celular.atualizar();
    $('#quad').innerHTML = [['users-three', 'Mesmo aparelho'], ['question', 'Como jogar'], ['gear-six', 'Ajustes'], [set.snd ? 'speaker-high' : 'speaker-slash', set.snd ? 'Som ligado' : 'Sem som']].map(([i, t]) => `<button>${ic(i)}${t}</button>`).join('');
    const q = $$('#quad button'); q[0].onclick = () => named(() => { const s = new N.LocalSession(set.me, set.game, myCfg()); s.send({ t: 'human' }); const e = REG[set.game]; if(e.circuito) for(let i=2;i<e.min;i++) s.send({ t:'bot' }); begin(s); }); q[1].onclick = () => how(set.game); q[2].onclick = settings; q[3].onclick = () => { set.snd = !set.snd; X.set(set.snd); save(); home2(); }; demo();
  }
  function named(f) { if (set.me.n) return f(); profile(ok => { if (ok) f(); else home(); }); }
  // quanto da tela o menu ocupa: embaixo no celular em pé, ao lado no deitado e no computador
  function menuW() {
    const dress = screen === 'dress', f = $(dress ? '#dress .sheet' : '#home .sheet');
    const lado = innerWidth >= 900 && innerHeight > 520 ? 440 : innerHeight <= 520 && innerWidth > innerHeight ? f.offsetWidth : 0;
    stage.sideW = lado;
    stage.panel = lado ? 0 : f.offsetHeight;
    if (!dress) {
      const nome = $('#gname');
      nome.style.fontSize = '';
      if (nome.scrollWidth > nome.clientWidth && nome.clientWidth) {
        const tamanho = parseFloat(getComputedStyle(nome).fontSize);
        nome.style.fontSize = Math.max(18, Math.floor(tamanho * nome.clientWidth / nome.scrollWidth)) + 'px';
      }
      stage.topPad = $('#home h1').getBoundingClientRect().bottom + 6;
      const maps = $('#maps'), op = $('[aria-pressed=true]', maps);
      if (op && maps.scrollWidth > maps.clientWidth) {
        maps.scrollLeft += op.getBoundingClientRect().left - maps.getBoundingClientRect().left + (op.offsetWidth - maps.clientWidth)/2;
      }
    } else stage.topPad = lado ? 10 : $('#dress .top').getBoundingClientRect().bottom + 6;
  }
  // mesa de exemplo atrás do menu
  function demo(g = set.game, cfg0) {
    if (!stage) return; stage.dress(null); stage.setPawns([]); stage.mark([]); stage.active = null; stage.setView('menu'); drop(); const mg = g === 'magnata', e = REG[g], n0 = Math.min(e.max, 4), cfg = e.sanitize({ ...(cfg0 || set.cfgs[g] || {}), map: cfg0 ? cfg0.map : set.map }); if (g === 'festa') cfg.mode = 'normal';
    const S = e.create(cfg, Array(n0).fill({}), 77); let n = 0; const lim = DEMO[g]; while ((n++ < lim || (['br', 'mg'].includes(S.ph.k) && n < 200)) && S.ph.k !== 'over') { const p = e.actors(S)[0]; e.act(S, p, e.bot(S, p, g === 'damas' ? 1 : 2)); }
    if (mg) { stage.setMap(cfg, set.light); stage.sync(S, COLORS); } else { const L = [set.me, { t: 6, c: 1, k: [0, 3, 0, 0] }, { t: 11, c: 2, k: [0, 0, 2, 0] }, { t: 17, c: 3, k: [0, 5, 0, 0] }], us = new Set(); demoR = { g, cfg, seats: L.slice(0, n0).map((q, i) => { let c = q.c; while (us.has(c)) c = (c + 1) % 8; us.add(c); return { ...q, c, n: '', id: 'd' + i }; }) }; dm = 1; try { view = VW[g](A); view.build(S); view.sync(S, true); } finally { dm = 0; } }
    menuW(); stage.sideN = stage.sideW; stage.aim(true); stage.panelNow = stage.panel; stage.dk = dkOf(g, cfg);
  }
  // Provador: boneco grande em 3D em cima, opções embaixo
  const DT = ['Boneco', 'Skin', 'Chapéu', 'Rosto', 'Costas', 'Cor'];
  function profile(done, seat) {
    const d = { n: set.me.n, c: set.me.c, t: set.me.t, k: set.me.k.slice(), ...(seat || {}) }; d.k = d.k.slice(); let tb = 0; const back = screen; screen = 'dress'; hide(); $('#home').hidden = true; $('#screen').hidden = true; const box = $('#dress'); box.hidden = false; stage.mark([]); const pan0 = [stage.panel, stage.topPad, stage.sideW];
    box.innerHTML = `<div class="top"><button class="ib" id="dx" aria-label="Cancelar">${ic('x')}</button><div class="nk"><input class="in" id="pname" maxlength="16" autocomplete="nickname" value="${esc(d.n)}" placeholder="Seu nick" aria-label="Seu nick"><button class="ib" id="dn" aria-label="Sortear um nick">${ic('dice-five')}</button></div></div><div class="sheet"><div class="cap"><h2 id="dt"></h2><p id="dd"></p></div><div class="tabs2" role="tablist">${DT.map(t => `<button role="tab">${t}</button>`).join('')}</div><div class="opts" id="do"></div><div class="row"><button class="btn" id="dr" style="flex:.8">${ic('dice-five')}Sortear</button><button class="btn p" id="pok">Pronto</button></div></div>`;
    if (!seat && CONTA.nome()) { const i = $('#pname'); i.readOnly = true; i.value = CONTA.nome(); $('#dn').hidden = true; i.onclick = () => toast('Este é o apelido da sua conta.'); }
    const pv = now => { stage.dress(d, COLORS[d.c], now); $('#dt').textContent = Ch.CH[d.t][1]; $('#dd').textContent = Ch.CH[d.t][2]; }, opts = () => {
      $$('.tabs2 button', box).forEach((b, i) => b.setAttribute('aria-selected', i === tb)); const o = $('#do'), L = tb === 5 ? COLORS.map((c, i) => [i === d.c, 'Cor ' + (i + 1), c, null]) : tb === 0 ? Ch.CH.map((c, i) => [i === d.t, c[1], COLORS[d.c], { t: i, k: [d.k[0], d.k[1], d.k[2], d.k[3]] }]) : Ch.PARTS[tb - 1].map((x, i) => [i === d.k[tb - 1], x[0], COLORS[d.c], { t: d.t, k: d.k.map((v, j) => j === tb - 1 ? i : v) }]);
      o.innerHTML = L.map(([on, n, c, l], i) => `<button data-i="${i}" aria-pressed="${on}"><span style="background:${c}">${l ? `<img alt="" data-l="${esc(JSON.stringify(l))}">` : ''}</span>${n.length > 11 ? `<small style="font-size:.86em;letter-spacing:-.02em">${n}</small>` : n}</button>`).join(''); const col = COLORS[d.c], im = $$('img', o); let i = 0; const my = o._r = {}; const step = () => { if (o._r !== my || !o.isConnected) return; const t0 = performance.now(); while (i < im.length && performance.now() - t0 < 10) { im[i].src = stage.thumb(JSON.parse(im[i].dataset.l), col); i++; } if (i < im.length) requestAnimationFrame(step); }; step();
      $$('button', o).forEach(b => { b.onclick = () => { const v = +b.dataset.i; X.play('tap'); if (tb === 5) d.c = v; else if (tb === 0) d.t = v; else d.k[tb - 1] = v; press(o, b); pv(); }; }); const on = $('[aria-pressed=true]', o); if (on) on.scrollIntoView({ block: 'nearest' });
    };
    $$('.tabs2 button', box).forEach((b, i) => { b.onclick = () => { tb = i; X.play('tap'); $('#do').scrollTop = 0; opts(); }; });
    $('#dn').onclick = () => { X.play('tap'); let n; do n = Ch.NICKS[Math.floor(Math.random() * Ch.NICKS.length)]; while (n === $('#pname').value); $('#pname').value = n; };
    $('#dr').onclick = () => { X.play('card'); const l = RoomHost.randomLook(); d.t = l.t; d.k = l.k; opts(); pv(); };
    const end = save_ => { d.n = E.cleanText($('#pname').value, 16) || (save_ ? Ch.NICKS[Math.floor(Math.random() * Ch.NICKS.length)] : ''); box.hidden = true; box.innerHTML = ''; stage.dress(null); [stage.panel, stage.topPad, stage.sideW] = pan0; stage.sideN = stage.sideW; stage.setView('menu'); stage.aim(true); screen = back; if (save_ && !seat) { set.me = { n: d.n, c: d.c, t: d.t, k: d.k }; save(); CONTA.manda(); } done(save_ ? d : null); };
    $('#pok').onclick = () => { X.play('ok'); end(true); }; $('#dx').onclick = () => end(false); $('#pname').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
    const fit = () => { menuW(); stage.sideN = stage.sideW; }; opts(); fit(); pv(1); stage.panelNow = stage.panel;
  }
  const segH = (id, opts, v) => `<div class="seg" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" aria-pressed="${String(k) === String(v)}">${l}</button>`).join('')}</div>`;
  function settings() {
    modal(`<h2>Ajustes</h2><div class="opt"><span class="l">Luz do cenário</span>${segH('sl', [['dia', 'Dia'], ['tarde', 'Tarde'], ['noite', 'Noite']], set.light)}</div><div class="opt"><span class="l">Qualidade gráfica</span>${segH('sq', [['auto', 'Auto'], ['baixa', 'Leve'], ['media', 'Média'], ['alta', 'Alta']], set.q)}<small>No Auto, a resolução e as sombras baixam sozinhas se o aparelho engasgar.</small></div><button class="sw" role="switch" id="ss" aria-checked="${set.snd}"><span>Sons</span><i></i></button><button class="sw" role="switch" id="dicas-giro"><span>Dicas de rotação</span><i></i></button>
      <div class="row opcoes-app">${ampliar}<button class="btn s" data-instalar>${instalar}</button></div>
      <p class="estado-app" data-app-status></p><button class="btn p" data-x>Fechar</button>`, { cls:'ajustes' });
    celular.ajustes();
    $$('#sl button').forEach(b => { b.onclick = () => { set.light = b.dataset.v; save(); press($('#sl'), b); stage.setLight(set.light); }; }); $$('#sq button').forEach(b => { b.onclick = () => { set.q = b.dataset.v; save(); press($('#sq'), b); stage.quality(set.q); }; }); $('#ss').onclick = e => { set.snd = !set.snd; X.set(set.snd); save(); e.currentTarget.setAttribute('aria-checked', set.snd); if (screen === 'home') home2(); };
  }
  const home2 = () => { const b = $$('#quad button')[3]; if (b) b.innerHTML = ic(set.snd ? 'speaker-high' : 'speaker-slash') + (set.snd ? 'Som ligado' : 'Sem som'); };
  function how(g) {
    g = typeof g === 'string' ? g : ses ? R().g : set.game; const r = HOWTO[g] ? HOWTO[g].map((x, i) => [x[0], ['#d92f36', '#17a05d', '#1f7ae0', '#d99a00'][i], x[1], x[2]]) : [['dice-five', '#d92f36', 'Role e ande', 'Segure o botão e solte na zona baixa, média ou alta para puxar o resultado. Dobradinha joga de novo; três seguidas prendem.'], ['house', '#17a05d', 'Compre e construa', 'Todo mundo larga com casas sorteadas e o relógio corre. Caiu numa livre? Compre já com até 3 níveis. Volte nela com nível 3 para erguer o marco, que não pode ser tomado.'], ['swap', '#1f7ae0', 'Tome dos rivais', 'Pagou aluguel e sobrou dinheiro? Pode comprar a casa do rival pelo dobro do que ele investiu.'], ['music-notes', '#e0489b', 'Festival', 'Escolha uma casa sua para multiplicar o aluguel. A cada novo festival o multiplicador cresce.'], ['lightning', '#e5803c', 'Desafios e eventos', 'Minijogos que todos disputam ao mesmo tempo, cartas, roda da fortuna, leilão às cegas e eventos que mudam a rodada.'], ['trophy', '#d99a00', 'Vença de 5 jeitos', 'Quebre todos, complete 3 cores, domine um lado inteiro, feche os 4 passeios ou tenha o maior patrimônio no fim. Com 5 ou mais na mesa, bastam 2 cores ou 3 passeios.'], ['scales', '#7d3fe0', 'Feito para ser justo', 'Ordem e casas da largada sorteadas e compensadas, dados de saco equilibrado, ajuda para quem está em último. Tudo dá para mudar.']]; r.push(['sparkle', '#7d3fe0', 'Modos', REG[g].modes.map(m => m.n + ': ' + m.d).join(' ')]);
    modal(`<h2>${REG[g].n}</h2><div class="how">${r.map(([i, c, t, d]) => `<div><span class="av" style="--c:${c}">${ic(i === 'swap' ? 'arrows-clockwise' : i)}</span><span><b>${t}</b><p>${d}</p></span></div>`).join('')}</div>${REG[g].cred ? `<p class="note">${REG[g].cred}</p>` : ''}<button class="btn p" data-x>Entendi</button>`, { nofocus: 1 });
  }

  // ---------- Online ----------
  function getNet() { return netP || (netP = N.detect().then(n => { net = n; if (!n) netP = null; return n; }).catch(() => { netP = null; return null; })); }
  let offList = null; const stopList = () => { if (offList) { offList(); offList = null; } };
  async function online() {
    screen = 'online'; $('#home').hidden = true; const s = $('#screen'); s.hidden = false; s.className = 'full'; stopList();
    s.innerHTML = `<div class="hd"><button class="ib" id="bk" aria-label="Voltar">${ic('arrow-left')}</button><h2>Jogar online</h2></div><div class="bd" id="ob"><p class="note">Conectando…</p></div>`; $('#bk').onclick = () => { stopList(); home(); };
    const n = await getNet(); if (screen !== 'online') return; const ob = $('#ob');
    if (navigator.onLine === false || !n) { ob.innerHTML = `<h3>Online indisponível aqui</h3><p class="note">Para entrar em salas, verifique a conexão e tente de novo. Você também pode jogar com bots ou com amigos no mesmo aparelho.</p><button class="btn p" id="again">Tentar de novo</button><button class="btn" id="lb">Jogar com bots</button>`; $('#again').onclick = online; $('#lb').onclick = () => { home(); $('#bBots').click(); }; return; }
    ob.innerHTML = `<div class="row"><button class="btn p" id="mk">Criar sala privada</button><button class="btn g" id="mkp">Criar sala aberta</button></div><h3>Entrar com código</h3><form class="join" id="jf"><input class="in" id="jc" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="ABCDE" aria-label="Código da sala"><button class="btn p">Entrar</button></form><h3>Salas abertas agora</h3><div class="rooms" id="rl"></div>${n.kind === 'ws' && !CONTA.nome() ? `<div class="cv"><p><b>Você está como visitante.</b> Com uma conta, as partidas online valem pontos no ranking.</p><button class="btn" id="mkc">Criar conta ou entrar</button></div>` : ''}`; if ($('#mkc')) $('#mkc').onclick = () => { stopList(); CONTA.entrar(online, 1); };
    $('#mk').onclick = () => createRoom(0); $('#mkp').onclick = () => createRoom(1); $('#jf').onsubmit = e => { e.preventDefault(); const c = $('#jc').value.trim(); if (/^[a-z]{5}$/i.test(c)) joinRoom(c); else toast('O código tem 5 letras.'); };
    offList = await n.list(a => { const rl = $('#rl'); if (!rl) return; rl.innerHTML = a.length ? a.slice(0, 20).map(r => `<button data-c="${esc(String(r.c).slice(0, 5))}"><span class="av" style="background:var(--map)">${ic('users-three')}</span><span style="flex:1"><b>Sala de ${esc(E.cleanText(r.o, 14) || 'alguém')}</b><span class="note">${eng(r.g).n} · ${+r.n || 1} ${+r.n > 1 ? 'pessoas' : 'pessoa'}</span></span>${ic('caret-right')}</button>`).join('') : '<p class="note">Nenhuma no momento. Crie uma sala aberta e ela aparece aqui para os outros.</p>'; $$('button', rl).forEach(b => { b.onclick = () => joinRoom(b.dataset.c); }); });
    if (screen !== 'online') stopList();
  }
  async function createRoom(pub) { busy('Criando a sala'); try { const s = await net.create(set.me, set.game, myCfg(), pub); hide(); stopList(); N.store.set('rm_room', s.code); begin(s); } catch (e) { hide(); toast(e.message || 'Não deu para criar a sala.'); } }
  async function joinRoom(c) { busy('Entrando na sala ' + c.toUpperCase()); const n = await getNet(); if (!n || navigator.onLine === false) { hide(); return online(); } try { const s = await n.join(c, set.me); hide(); stopList(); N.store.set('rm_room', c.toLowerCase()); begin(s); } catch (e) { hide(); N.store.set('rm_room', null); toast(e.message || 'Não deu para entrar.'); if (screen === 'home') home(); } }
  function busy(t) { modal(`<h2>${esc(t)}…</h2><p class="note">Pode levar alguns segundos.</p>`, { lock: 1 }); }
  function begin(s) {
    ses = s; if (s.host && s.kind === 'local') s.host.hold = () => screen === 'game' && (stage.lost || document.hidden || run > 0 || (!ov.hidden && (!!ov.dataset.ev || !!s.host.E.coop))); V = null; seen = -1; logs = []; stage.flush(); drop(); $('#home').hidden = true; s.on('state', onState); s.on('status', m => { const n = $('#net'); n.textContent = m; n.hidden = !m; }); tab = 'Jogadores'; onState();
  }
  function quit() { if (ses) { ses.on('state', null); ses.on('status', null); ses.leave(); if (ses.kind === 'online') N.store.set('rm_room', null); else if (R() && R().st !== 'game') N.store.set('rm_save', null); } $('#net').hidden = true; drop(); ses = null; run = 0; queue = []; stage.flush(); stage.mark([]); clearInterval(tbI); home(); }

  // ---------- Sala / configuração ----------
  const R = () => ses && !dm ? ses.R : demoR, EG = () => eng(R().g), isM = () => R().g === 'magnata', tabsOf = r => ['Jogadores', 'Campeonato', ...(r.cup ? [] : ['Jogo']), 'Modo', ...(REG[r.g].circuito || r.g==='piratas' ? [] : ['Mapa']), 'Regras'].concat(r.g === 'magnata' ? ['Casas', 'Desafios', 'Nomes'] : r.g === 'festa' ? ['Minijogos'] : r.g === 'party' ? ['Minijogos', 'Itens'] : []);
  const FM = { subc: v => v > 90 ? 'nunca' : v + 'ª carga', subs: v => v > 90 ? 'nunca' : v + 'ª sala', autoz: v => v || 'Auto', dif: v => ({ facil: 'Fáceis', medio: 'Médias', dificil: 'Difíceis', mix: 'Mistas' }[v]), mar: v => v + ' por ' + v, m: v => fmt(v).replace(/^0 mil$/, 'nada'), '%': v => v + '%', '%o': v => v ? v + '%' : 'não', x: v => String(v).replace('.', ',') + 'x', xo: v => v ? String(v).replace('.', ',') + 'x' : 'não', n: v => v, no: v => v || 'sem', min: v => v ? v + ' min' : 'sem relógio', dr: v => v === 'a' ? 'Auto' : v === 0 ? 'não' : v, s: v => v ? v + ' s' : 'livre', r: v => v ? (v === 1 ? 'toda rodada' : v + ' rodadas') : 'nunca', dice: v => ({ eq: 'Equilibrado', puro: 'Puro acaso' }[v]), bot: v => ['', 'Fácil', 'Normal', 'Difícil'][v], exit: v => ({ 6: 'só 6', 2: '1 ou 6', 0: 'qualquer' }[v]), inf: v => v || 'sem limite', pa: v => v === 'a' ? 'Auto' : v ? v + '%' : 'não', conta: v => ({ bat: 'Batida', soma: 'Soma' }[v]), rod: v => v === 'a' ? 'Auto' : v + (v > 1 ? ' rodadas' : ' rodada'), moe: v => v + ' moedas', tms: v => ({ duo: 'Pares', metade: 'Dois times' }[v]), brl: v => ({ cah: 'Oficial', role: 'Do Rolê', tudo: 'Os dois' }[v]), rk: v => v === 'a' ? 'Auto' : v === 1 ? 'toda rodada' : v + ' rodadas', turno: v => ({ auto: 'Automático', fila: 'Um por vez', junto: 'Todos juntos' }[v]), auto: v => v || 'Auto', mira: v => ['Sem linha', 'Curta', 'Completa'][v], eq: v => ({ dois: 'Dois times', duo: 'Duplas' }[v]), dado: v => '1 a ' + v, freq: v => ['Nunca', 'Raro', 'Normal', 'Direto'][v], fq: v => v ? (v === 1 ? 'toda rodada' : v + ' rodadas') : 'nunca', ritmo: v => ({ 0.85: 'Calmo', 1: 'Normal', 1.25: 'Frenético' }[v]), prov: v => ({ fab: 'Só da fábrica', tudo: 'Misturar tudo' }[v]), sab: v => ['Nunca', 'Às vezes', 'Sempre'][v] };
  const CH = { quiz: 'Perguntas', reflexo: 'Reflexo', memoria: 'Memória', mira: 'Na mosca', conta: 'Contas', toque: 'Dedo nervoso', ordem: 'Em ordem', cores: 'Cor ou palavra', crono: 'Cinco cravados', intruso: 'Intruso' };
  const cupApi = () => ({
    ic, esc, av, REG, SEC, session:ses, toast,
    save(dados) { tab='Jogadores'; X.play('ok'); ses.send({...dados,t:'cup'}); },
    back() { tab='Jogadores'; lobby(); },
  });
  function lobby() {
    const r = R(), own = ses.isOwner(), s = $('#screen'), on = ses.kind === 'online', keep = $('.bd', s) ? $('.bd', s).scrollTop : 0, was = s.dataset.tab; screen = 'lobby'; $('#hud').hidden = true; s.hidden = false; s.className = 'full' + (own ? '' : ' ro'); theme(r.cfg.map); s.dataset.tab = tab;
    if (stage.dk !== dkOf(r.g, r.cfg) || (r.g === 'magnata') === !!stage.tbl) demo(r.g, r.cfg); if (stage.mode !== 'menu') stage.setView('menu'); if (!tabsOf(r).includes(tab)) tab = 'Jogadores'; const TABS = tabsOf(r), e0 = eng(r.g), few = r.seats.length < e0.min;
    const torneio = tab==='Campeonato', pendencia=root.RMCopa.pendencia(r);
    const faltam = e0.min-r.seats.length;
    const goLabel = torneio ? 'Salvar campeonato' : pendencia ? 'Ajuste os participantes' : few ?
      (faltam>1 ? `Faltam pelo menos ${faltam} jogadores` : 'Falta pelo menos 1 jogador') :
      r.cup?.custom ? 'Começar campeonato' : r.cup ? 'Começar a noite de jogos' : 'Começar '+e0.n;
    const foc = document.activeElement && document.activeElement.id;
    s.innerHTML = `<div class="hd"><button class="ib" id="bk" aria-label="Sair">${ic('arrow-left')}</button><h2>${on ? 'Sala' : 'Nova partida'}</h2><button class="ib" data-ampliar></button>${on ? `<button class="code" id="cp" aria-label="Copiar código">${esc((ses.code || r.code).toUpperCase())}${ic('copy')}</button>` : ''}</div><div class="tabs" role="tablist">${TABS.map((t, i) => `<button role="tab" aria-selected="${t === tab}">${t}</button>`).join('')}</div><div class="bd">${{ Jogadores: tPlayers, Campeonato: () => root.RMCopaView.form(r,own,cupApi()), Jogo: tGame, Modo: tMode, Mapa: tMap, Regras: tRules, Casas: tSpec, Desafios: tChal, Minijogos: r.g === 'party' ? tPMini : tMini, Itens: tItens, Nomes: tNames }[tab](r, own, on)}</div><div class="ft">${own ? `<button class="btn p" id="go" ${!torneio && (few || pendencia) ? 'disabled' : ''}>${esc(goLabel)}</button>` : `<p class="note" style="text-align:center">Esperando <b>${esc((r.seats.find(x => x.id === r.own) || {}).n || 'o anfitrião')}</b> começar.</p>`}</div>`;
    if (tab === 'Jogadores') celular.dica($('.bd', s), r.g, ses.mine().length);
    celular.atualizar();
    if (String(was) === String(tab)) $('.bd', s).scrollTop = keep; if (foc && $('#' + CSS.escape(foc))) $('#' + CSS.escape(foc)).focus({ preventScroll: true });
    $('#bk').onclick = quit; $$('.tabs button', s).forEach((b, i) => { b.onclick = () => { tab = TABS[i]; X.play('tap'); lobby(); }; if (TABS[i] === tab) b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); });
    if ($('#cp')) $('#cp').onclick = async () => { try { await navigator.clipboard.writeText((ses.code || r.code).toUpperCase()); toast('Código copiado'); } catch (e) { toast('Código: ' + (ses.code || r.code).toUpperCase()); } };
    if ($('#inv')) $('#inv').onclick = async () => { const c = (ses.code || r.code).toLowerCase(), u = `${location.origin}/?sala=${c}`; try { if (navigator.share && innerWidth < 900) await navigator.share({ title: 'Rolê de Tabuleiro', text: `Bora jogar ${r.cup?.nome || e0.n}? Sala ${c.toUpperCase()}`, url: u }); else { await navigator.clipboard.writeText(u); toast('Link copiado. É só mandar.'); } } catch (e) { if (!e || e.name !== 'AbortError') toast('Link: ' + u); } };
    if ($('#go')) $('#go').onclick = () => { X.play('ok'); ses.send({ t: 'start' }); };
    const cfg = c => { X.play('tap'); ses.send({ t: 'cfg', c }); set.cfgs[r.g] = { ...R().cfg, ...c }; if (c.map) set.map = c.map; save(); };
    $$('[data-tab]', s).forEach(b => { b.onclick = () => { X.play('tap'); tab = b.dataset.tab; lobby(); }; });
    $$('[data-act]', s).forEach(b => { b.onclick = () => { const a = b.dataset.act, i = +b.dataset.i; X.play('tap'); if (a === 'bot' || a === 'human') ses.send({ t: a }); if (a === 'kick') ses.send({ t: 'kick', i }); if (a === 'pub') ses.send({ t: 'pub', v: !r.pub }); if (a === 'prof') editSeat(i); }; });
    if (!own) return;
    $$('[data-g]', s).forEach(b => { b.onclick = () => { X.play('tap'); const g = b.dataset.g; if (g === r.g) { tab = 'Modo'; return lobby(); } set.game = g; save(); tab = 'Modo'; ses.send({ t: 'game', g, c: set.cfgs[g] || {} }); }; }); $$('[data-cup]', s).forEach(b => { b.onclick = () => { X.play('tap'); tab='Jogadores'; ses.send({ t: 'cup', n: +b.dataset.cup }); }; });
    $$('[data-k]', s).forEach(b => { const k = b.dataset.k; if (b.classList.contains('sw')) b.onclick = () => cfg({ [k]: r.cfg[k] ? 0 : 1 }); else $$('button', b).forEach(q => { q.onclick = () => { const v = q.dataset.v; if (k === 'pm') $('.bd',s).scrollTop = 0; cfg({ [k]: k === 'map' || k === 'mode' || isNaN(+v) ? v : +v }); }; }); });
    $$('[data-pre]', s).forEach(b => { b.onclick = () => {
      const e = EG(), preset = e.PRESETS[b.dataset.pre].c;
      const keep = { map: r.cfg.map, mode: modoPreset(r.cfg, preset), bot: r.cfg.bot };
      if (r.cfg.pm) Object.assign(keep, { pm: preset.pm || r.cfg.pm, mgs: r.cfg.mgs, its: r.cfg.its });
      if (r.cfg.names) keep.names = r.cfg.names;
      cfg({ ...e.DEF, ...preset, ...keep });
    }; });
    $$('[data-sp]', s).forEach(b => { b.onchange = () => { const v = r.cfg.spec.slice(); v[+b.dataset.sp] = b.value; cfg({ spec: v }); }; });
    $$('[data-provas]',s).forEach(b=>b.onclick=()=>{
      const mgs=grupoProvas(b.dataset.provas);
      if (mgs.length) cfg({mgs,raio:0,fq:r.cfg.fq||1});
    });
    $$('[data-set]', s).forEach(b => { b.onclick = () => { const [k, v] = b.dataset.set.split(':'), a = r.cfg[k]; const n = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; if ((k === 'chs' || k === 'mgs') && !n.length) return toast('Deixe pelo menos um minijogo.'); cfg({ [k]: n }); }; });
    $$('[data-all]', s).forEach(b => { b.onclick = () => { const [k, c] = b.dataset.all.split(':'), G0 = k === 'its' ? PT.ITS : Object.keys(MD).filter(g => MD[g].cat === c), a = r.cfg[k], on = G0.every(g => a.includes(g)); let n = on ? a.filter(g => !G0.includes(g)) : [...new Set([...a, ...G0])]; if (k === 'mgs' && !n.length) return toast('Deixe pelo menos uma prova.'); cfg({ [k]: n }); }; });
    $$('[data-nm]', s).forEach(b => { b.onchange = () => { const n = { ...r.cfg.names }, v = E.cleanText(b.value, 22); if (v && v !== M.place(r.cfg.map, BD().L.find(t => t.id === +b.dataset.nm))[0]) n[b.dataset.nm] = v; else delete n[b.dataset.nm]; cfg({ names: n }); }; }); if ($('#nr')) $('#nr').onclick = () => cfg({ names: {} });
    if (torneio) root.RMCopaView.bind(r,own,cupApi(),s);
  }
  function editSeat(i) { const s = R().seats[i], first = ses.mine()[0] === i; profile(d => { if (d) { const p = { n: d.n, c: d.c, t: d.t, k: d.k }; if (first) { set.me = p; save(); } ses.send({ t: 'prof', i, p }); } if (ses) { screen = 'lobby'; onState(); } }, { n: s.n, c: s.c, t: s.t, k: s.k }); }
  const field = (x, c) => x.b ? `<div class="opt"><button class="sw" role="switch" data-k="${x.k}" aria-checked="${!!c[x.k]}"><span>${x.l}</span><i></i></button>${x.h ? `<small>${x.h}</small>` : ''}</div>` : `<div class="opt"><span class="l">${x.l}</span><div class="seg" data-k="${x.k}">${(x.oo || x.o).map(v => `<button data-v="${v}" aria-pressed="${v === c[x.k]}">${FM[x.f](v)}</button>`).join('')}</div>${x.h ? `<small>${x.h}</small>` : ''}</div>`;
  const duracaoParty = c => c.mode === 'corrida' ? 'vol' : c.mode === 'vidas' ? 'vid' : 'rod';
  const resumoParty = c => {
    const k = duracaoParty(c), unidade = { vol:'volta', vid:'vida', rod:'rodada' }[k];
    return c[k]+' '+unidade+(c[k] === 1 ? '' : 's');
  };
  const grp = (n, c, only) => {
    const e = EG(), g = e.SCHEMA.find(q => q[0] === n);
    return g[1].filter(x => {
      if (only && !only.includes(x.k)) return false;
      if (e === PT && ['vol','vid','rod'].includes(x.k)) return x.k === duracaoParty(c);
      return true;
    }).map(x => field(x, c)).join('');
  };
  function tPlayers(r, own, on) {
    const mine = ses.mine(), e = eng(r.g), md = e.modes.find(m => m.k === r.cfg.mode) || e.modes[0], over_ = r.seats.length - e.max;
    const aviso = root.RMCopa.pendencia(r);
    const convite = own && !r.cup ? `<button class="btn s torneio-btn" data-tab="Campeonato">${ic('trophy')}Criar campeonato${ic('caret-right')}</button>` : '';
    const mapa = r.g === 'party' ? `<button class="atalho-mapa" data-tab="Mapa">${ic(PMP.MAPS[r.cfg.pm].ic)}
      <span>${PMP.MAPS[r.cfg.pm].n}<small>${PMP.MAPS[r.cfg.pm].X.length} casas · ${resumoParty(r.cfg)}</small></span>${ic('caret-right')}</button>` : '';
    const sugestao=r.g==='party' && r.seats.length>=2 && !r.cfg.mgs.some(g=>provas.cabe(g,r.seats.length))
      ? '<button class="btn s" data-tab="Minijogos">Rever provas para '+r.seats.length+' pessoas</button>' : '';
    const dois=r.cfg.juntos!=null && !r.cup?.nt && r.seats.filter(s=>!s.b).length===2;
    const regras=e.circuito ? '<p class="note">'+e.circuito.regra+'</p>'+
      (dois ? field(e.SCHEMA[0][1].find(x=>x.k==='juntos'),r.cfg) : '') : '';
    return convite + (aviso ? `<p class="erro">${esc(aviso)}</p>` : '') + (r.cup ? cupBar(r) : `<button class="gb" data-tab="Jogo" style="--c:${e.col}">${ic(e.ic)}<span><b>${e.n}</b><small>${md.n}</small></span>${own ? '<u>Trocar</u>' : ''}</button>`) + mapa + sugestao + regras + r.seats.map((q, i) => `<div class="seat">${av(q)}<span class="nm">${esc(q.n)}${q.u ? `<i class="cta1" title="Tem conta">${ic('seal-check')}</i>` : ''}<small>${q.b ? 'Bot ' + FM.bot(r.cfg.bot).toLowerCase() : mine.includes(i) ? (on || i === mine[0] ? 'Você' : 'Neste aparelho') + (on && q.id === r.own ? ', anfitrião' : '') : q.id === r.own ? 'Anfitrião' : 'Na sala'}${r.cup?.nt ? ' · '+esc(r.cup.nomes[q.eq] || '') : ''}${q.w ? ` · ${q.w} ${q.w > 1 ? 'vitórias' : 'vitória'}` : ''}</small></span>${mine.includes(i) ? `<button class="ib" data-act="prof" data-i="${i}" aria-label="Editar">${ic('pencil-simple')}</button>` : ''}${own && !(q.id === r.own && i === r.seats.findIndex(z => z.id === r.own)) ? `<button class="ib" data-act="kick" data-i="${i}" aria-label="Remover">${ic('x')}</button>` : ''}</div>`).join('') + (e.par && r.seats.length % 2 && over_ < 0 ? `<p class="note">${e.n} é jogado em duplas. Com número ímpar, entra mais um bot.</p>` : '') + (over_ > 0 ? `<p class="note">Neste jogo ${e.max === 2 ? 'jogam 2' : 'jogam até ' + e.max}. Os bots saem primeiro; se ainda sobrar gente, ela assiste e entra na próxima.</p>` : '') + (own && r.seats.length < MAX ? `<div class="row"><button class="btn s" data-act="bot">${ic('robot')}Adicionar bot</button>${on ? '' : `<button class="btn s" data-act="human">${ic('user')}Pessoa aqui</button>`}</div>` : '') + (on ? '<claude-share hidden><button class="btn g s" style="width:100%">Compartilhar esta página</button></claude-share>' + (net && net.kind === 'ws' ? `<button class="btn g s" id="inv">${ic('share-network')}Convidar com link</button>` : '') : '') + (on ? (own ? `<div class="opt"><button class="sw" role="switch" data-act="pub" aria-checked="${!!r.pub}"><span>Aparecer em Salas abertas</span><i></i></button></div>` : '') + `<p class="note">${net && net.kind === 'claude' ? 'Quem vai jogar abre esta mesma página, toca em Jogar online e digita o código. A pessoa precisa ter acesso à página, pelo botão Compartilhar.' : 'Mande o link ou o código de 5 letras. Quem cair pode voltar pelo mesmo aparelho; enquanto isso, um bot segura o lugar.'}</p>` : '') + grp(isM() ? 'Justiça' : 'Bots', r.cfg, ['bot']);
  }
  const cupBar = r => r.cup.custom ? root.RMCopaView.resumo(r,ses.isOwner(),cupApi()) : `<div class="cup"><h3>Noite de jogos</h3><div>${r.cup.l.map((g, i) => `<span class="${i < r.cup.i ? 'k' : i === r.cup.i ? 'on' : ''}" style="--c:${REG[g].col}">${ic(REG[g].ic)}${REG[g].n}</span>`).join('')}</div><p>5 pontos para o 1º, 3 para o 2º, 2 para o 3º.</p>${ses.isOwner() ? '<button class="btn s" data-cup="0">Cancelar a noite</button>' : ''}</div>`;
  const tGame = (r, own) => `<div class="gg">${SEC.map(([t, L]) => `<h3>${t}</h3>` + L.map(g => { const e = REG[g]; return `<button data-g="${g}" aria-pressed="${g === r.g && !r.cup}" style="--c:${e.col}">${ic(e.ic)}<b>${e.n}</b><small>${e.tag}</small><em>${e.min === e.max ? e.max : e.min + ' a ' + e.max}</em></button>`; }).join('')).join('')}</div>` + (r.cup ? cupBar(r) : own ? `<h3>Noite de jogos</h3><p class="note">Sorteia vários jogos em sequência, em versão rápida. Cada colocação vale pontos e o placar decide quem leva a noite.</p><div class="row"><button class="btn s" data-cup="3">3 jogos</button><button class="btn s" data-cup="5">5 jogos</button><button class="btn s" data-cup="8">8 jogos</button></div>` : '');
  // Os atalhos com mapa e estrelas precisam de um modo com tabuleiro e rodadas.
  const modoPreset = (c, p) => p.pm && !['festa','equipes'].includes(c.mode) ? 'festa' : c.mode;
  const tMode = r => { const e = eng(r.g), x = { dupla: ['times'], elim: ['elimK'], meta: ['goal'], chefe: ['boss'], equipes: ['eq'], corrida: ['vol'], vidas: ['vid'] }[r.cfg.mode]; return `<div class="md" data-k="mode">${e.modes.map(m => `<button data-v="${m.k}" aria-pressed="${m.k === r.cfg.mode}" style="--c:${e.col}">${ic(m.ic)}<span><b>${m.n}</b><small>${m.d}</small></span></button>`).join('')}</div>${r.g === 'magnata' && x ? grp('Modo de jogo', r.cfg, x) : r.g === 'party' && x ? grp('Partida', r.cfg, x) : ''}<h3>Estilo de partida</h3><div class="pre">${Object.entries(e.PRESETS).map(([k, p]) => `<button data-pre="${k}" aria-pressed="${same(r.cfg, p.c)}"><b>${p.n}</b><span>${modoPreset(r.cfg,p.c) !== r.cfg.mode ? 'Troca para Festa completa. ' : ''}${p.d}</span></button>`).join('')}</div>`; };
  const chsList = r => E.GAMES.map(g => `<button class="sw" role="switch" data-set="chs:${g}" aria-checked="${r.cfg.chs.includes(g)}"><span>${CH[g]}<br><span class="note" style="font-weight:500">${G.INFO[g][1]}</span></span><i></i></button>`).join(''), tMini = r => `<p class="note">Desligue os que a turma não gosta.</p>${chsList(r)}`;
  const same = (c, p) => { if (p.pm && (c.pm !== p.pm || modoPreset(c,p) !== c.mode)) return false; const d = { ...EG().DEF, ...p }; return Object.keys(d).every(k => ['map', 'names', 'bot', 'mode', 'pm', 'mgs', 'its', 'eq', 'vid'].includes(k) || (k==='vol' && EG()===PT) || JSON.stringify(d[k]) === JSON.stringify(c[k])); };
  const tItens = r => `<p class="note">O que pode aparecer nas casas de presente e nas lojas.</p><button class="btn s" data-all="its:x">${PT.ITS.every(k => r.cfg.its.includes(k)) ? 'Desligar todos' : 'Ligar todos'}</button>` + PT.ITS.map(k => `<button class="sw" role="switch" data-set="its:${k}" aria-checked="${r.cfg.its.includes(k)}">${ic(PT.IT[k].ic)}<span>${PT.IT[k].n} <small class="note">${PT.IT[k].c} moedas</small><br><span class="note" style="font-weight:500">${PT.IT[k].d}</span></span><i></i></button>`).join('') + grp('Itens e pancada', r.cfg);
  const CT={duplas:'Duplas',times:'Times',um:'Um contra todos',todos:'Todos contra todos',fab:'Provas da fábrica'};
  const grupoProvas=k=>k==='novas' ? provas.NOVOS.slice() : k==='tudo' ? provas.ORD.slice() :
    MD[k] ? [k] : provas.ORD.filter(g=>MD[g].cat===k);
  function tPMini(r) {
    const {mgs}=r.cfg, n=r.seats.length;
    const disponiveis=mgs.filter(g=>provas.cabe(g,n)).length;
    const filtros=[['novas','Só as novas','star'],['tudo','Todas','dice-five'],['duplas','Duplas','handshake'],
      ['times','Times','flag-banner'],['um','1 contra todos','crown-simple'],['todos','Cada um por si','lightning']];
    const atalhos=filtros.map(([k,nome,icone])=>{
      const xs=grupoProvas(k), marcado=xs.length===mgs.length && xs.every(g=>mgs.includes(g));
      return `<button data-provas="${k}" aria-pressed="${marcado}">${ic(icone)}${nome}</button>`;
    }).join('');
    const aviso=n<2 ? 'Adicione participantes para ver as provas disponíveis.' :
      !disponiveis ? 'A seleção não serve para '+n+' pessoas. Serão usadas três provas individuais. Para duplas, jogue com 4, 6 ou 8 pessoas.' :
      disponiveis+' de '+mgs.length+' selecionadas servem para '+n+' pessoas. Duplas exigem 4, 6 ou 8.';
    const grupos=Object.entries(CT).map(([k,nome])=>{
      const xs=grupoProvas(k).sort((a,b)=>Number(provas.NOVOS.includes(b))-Number(provas.NOVOS.includes(a)));
      const ativas=xs.filter(g=>mgs.includes(g)).length;
      return `<div class="provas-titulo"><h3>${nome} · ${ativas}/${xs.length}</h3>
        <button data-all="mgs:${k}">${ativas===xs.length?'Desligar':'Ligar'} grupo</button></div>`
        + xs.map(g=>{
          const d=MD[g], nova=provas.NOVOS.includes(g);
          const lugares=k==='duplas'?'4, 6 ou 8':(k==='um'?Math.max(3,d.min):d.min)+' a '+d.max;
          return `<div class="prova-opcao"><button class="sw" role="switch" data-set="mgs:${g}" aria-checked="${mgs.includes(g)}">
            ${ic(d.ic)}<span>${d.n} ${nova?'<em>Nova</em>':''}<small>${lugares} pessoas · ${Math.round(d.dur)} s</small></span><i></i></button>
            <div><small>${d.d}</small><button data-provas="${g}" aria-label="Jogar só ${d.n}" aria-pressed="${mgs.length===1 && mgs[0]===g}">Só esta</button></div></div>`;
        }).join('');
    }).join('');
    return `<div class="provas-titulo"><h3>Escolha as provas</h3><b>${mgs.length} / ${provas.ORD.length}</b></div>
      <div class="provas-filtros">${atalhos}</div><p class="${!disponiveis && n>=2?'erro':'note'}">${aviso}</p>
      ${grupos}${grp('Minijogos',r.cfg)}`;
  }
  function escolherTabuleiro(r) {
    const m = PMP.MAPS[r.cfg.pm];
    const duracao = grp('Partida',r.cfg,[duracaoParty(r.cfg)]);
    return `<div class="mapa-atual" style="--tom:${m.col}">
      <h3>${ic(m.ic)}${m.n}</h3><p>${m.X.length} casas · ${m.d}</p>
      <p><b>${m.hz.n}.</b> ${m.hz.d}</p><p><b>${m.ln[0]}.</b> ${m.ln[1]}</p></div>
      ${duracao}<h3>Tabuleiros</h3>${listaMapas(m.id,false)}${grp('Tabuleiro',r.cfg)}`;
  }
  const tMap = (r) => r.g === 'party' ? escolherTabuleiro(r) : `<div class="maps" data-k="map">${Object.entries(M.MAPS).map(([k, m]) => `<button class="${k}" data-v="${k}" aria-pressed="${k === r.cfg.map}">${ic({ friburgo: 'mountains', rio: 'sun-horizon', mundo: 'globe-hemisphere-west' }[k])}${m.n}</button>`).join('')}</div><h3>${M.MAPS[r.cfg.map].n}</h3><p class="note">${M.MAPS[r.cfg.map].sub}</p>${r.g !== 'magnata' ? '<p class="note">O mapa muda o cenário em volta da mesa e as perguntas do quiz.</p>' : `${E.SCHEMA[1][1].filter(x => x.k === 'size').map(x => field(x, r.cfg)).join('')}<div class="rk">${BD().GI.map(i => [BD().GROUPS[i], i]).map(([g, i]) => `<div style="grid-template-columns:14px 1fr;background:var(--soft)"><i style="background:${M.GROUP_COLORS[i]};width:14px;height:30px;border-radius:5px"></i><span style="font:700 15px/1.3 'Nunito Sans',sans-serif">${g.map(j => esc(E.tileName(r.cfg, j))).join(', ')}</span></div>`).join('')}</div>`}`;
  const tRules = r => r.g !== 'magnata' ? EG().SCHEMA.filter(x => x[0] !== 'Bots').map(x => `<h3>${x[0]}</h3>${grp(x[0], r.cfg)}`).join('') : ['Tamanho e duração', 'Dinheiro', 'Construção e compra', 'Dados e movimento', 'Vitória e ritmo', 'Justiça'].map(n => `<h3>${n}</h3>${grp(n, r.cfg, n === 'Justiça' ? ['seat', 'help', 'atk', 'hold'] : null)}`).join('');
  const POS = () => BD().L.map((t, i) => t.t === 's' ? `${Math.floor(i / BD().P) + 1}º lado, casa ${i % BD().P}` : 0).filter(Boolean);
  const tSpec = (r, own) => `<p class="note">Escolha o que existe em cada uma das ${BD().nSpec} casas especiais.</p><div class="sp">${r.cfg.spec.slice(0, BD().nSpec).map((k, i) => `<span class="av" style="background:${M.SPECIAL[k].col}">${ic(M.SPECIAL[k].ic)}</span><select data-sp="${i}" id="sp${i}" aria-label="${POS()[i]}" ${own ? '' : 'disabled'}>${E.SPECS.map(q => `<option value="${q}" ${q === k ? 'selected' : ''}>${POS()[i]}: ${M.SPECIAL[q].n}</option>`).join('')}</select>`).join('')}</div>${[...new Set(r.cfg.spec.slice(0, BD().nSpec))].map(k => `<p class="note"><b>${M.SPECIAL[k].n}.</b> ${M.SPECIAL[k].d}</p>`).join('')}${grp('Casas especiais', r.cfg)}`;
  const tChal = r => `<h3>Minijogos dos desafios</h3>${chsList(r)}${grp('Desafios e eventos', r.cfg)}<h3>Eventos que podem cair</h3>${E.EVENTS.map(k => `<button class="sw" role="switch" data-set="evs:${k}" aria-checked="${r.cfg.evs.includes(k)}"><span>${M.MAPS[r.cfg.map].events[k][0]}<br><span class="note" style="font-weight:500">${M.MAPS[r.cfg.map].events[k][1]}</span></span><i></i></button>`).join('')}`;
  const tNames = (r, own) => `<p class="note">Troque os nomes das casas e faça o seu próprio mapa: a rua da família, o escritório, a faculdade.</p><div class="nms">${BD().PROPS.map(i => [i, BD().L[i].id]).map(([i, id]) => `<label><i style="background:${BD().L[i].t === 'r' ? '#22b8cf' : M.GROUP_COLORS[BD().L[i].g]}"></i><input data-nm="${id}" id="nm${id}" maxlength="22" value="${esc(E.tileName(r.cfg, i))}" aria-label="Casa ${i}" ${own ? '' : 'disabled'}></label>`).join('')}</div>${own ? '<button class="btn s" id="nr">Voltar aos nomes originais</button>' : ''}`;

  // ---------- Partida ----------
  let V = null, seen = -1, queue = [], run = 0, runN = 0, logs = [], F = null, gk = '', tbI = 0, readyAt = 0, sel = null, emN = 0, chRun = '', logN = 0, gid = '', stN = 0;
  function onState() {
    const r = R(); if (!r) return; if (screen === 'dress') { if (r.st === 'lobby') return; const x = $('#dx'); if (x) x.click(); return; } if (r.st === 'lobby' || !ses.G) { V = null; seen = -1; queue = []; run = -1; stage.flush(); chRun = ''; if (screen !== 'lobby') { hide(); } return lobby(); }
    let S; try { S = EG().unpack(ses.G, r.cfg); } catch (e) { return; } F = S; F.tl = ses.G.tl; if (ses.G._r != null && ses.G._f == null) ses.G._f = performance.now() + ses.G._r * 1000; { const f = ses.G._f, tl = F.tl; Object.defineProperty(F, 'resta', { get: () => f == null ? null : Math.max(0, Math.min(tl, (f - performance.now()) / 1000)) }); } // S.resta: quantos segundos faltam de verdade, mesmo para quem reconectou if (ses.G.ck != null) { ckL = ses.G.ck; ckT = performance.now(); } const em = ses.G.em; if (em && em[0] !== emN) { emN = em[0]; if (screen === 'game') bubble(em[1], EMOTES[em[2]]); }
    const g2 = r.g + r.seats.map(s => s.id).join(); if (screen !== 'game' || g2 !== gid) { gid = g2; enter(r, S); }
    const fresh = S.log.filter(e => e[0] > seen); if (V && fresh.length && fresh[0][0] > seen + 1 && seen >= 0) { V = null; }
    if (!V || document.hidden || queue.length + fresh.length > 45) { snap(S); return; }
    seen = S.en; fresh.forEach(e => queue.push(e)); if (!run) { run = ++runN; pump(run); } else if (!queue.length) settle();
  }
  function enter(r, S) {
    screen = 'game'; document.documentElement.dataset.g = r.g; $('#screen').hidden = true; $('#home').hidden = true; $('#hud').hidden = false; hide(); theme(r.cfg.map); V = null; seen = -1; logs = []; gk = ''; sentK = ''; run = 0; queue = []; stage.sp = r.cfg.speed || 1; stage.dk = ''; stN = S.win ? 1 : 0; drop();
    if (r.g === 'magnata') { view = null; stage.setMap(r.cfg, set.light); stage.setPawns(r.seats.map(s => ({ l: s, c: COLORS[s.c] }))); stage.setView('follow'); if (S.en < 8) { V = E.unpack(ses.G, r.cfg); V.log = []; seen = 0; stage.sync(V, cols()); stage.follow = S.turn; stage.aim(true); } }
    else { stage.setPawns([]); drop(); view = VW[r.g](A); V = EG().unpack(ses.G, r.cfg); view.build(V); view.sync(V, true); stage.setView('follow'); if (S.en < 8) { V.log = []; seen = 0; } else V = null; panel(`<div class="st"><span class="av" style="background:${EG().col}">${ic(EG().ic)}</span><h3 class="sx" style="flex:1">${EG().n}</h3></div>`, 1); hud(); stage.aim(true); }
    $('#side').innerHTML = `<button id="sc" aria-label="Ver tabuleiro inteiro">${ic('map-trifold')}</button><button id="se" aria-label="Reações">${ic('smiley')}</button><button id="sm" aria-label="Menu da partida">${ic('list')}</button>`;
    upB = !!(view && stage.tv && stage.tv.up); $('#sc').hidden = upB; viP = 0; stage.onPerto = verPerto; cantos(); $('#sc').onclick = () => { X.play('tap'); if (stage.zo) stage.perto(null); else stage.setView(stage.mode === 'over' ? 'follow' : 'over'); }; $('#se').onclick = () => { $('#emo').hidden = !$('#emo').hidden; }; $('#emo').innerHTML = EMOTES.map((t, i) => `<button data-e="${i}">${t}</button>`).join(''); $$('#emo button').forEach(b => { b.onclick = () => { $('#emo').hidden = true; const m = ses.mine(); ses.send({ t: 'emo', e: +b.dataset.e, p: m.includes(F.turn) ? F.turn : m[0] }); }; }); $('#se').hidden = !mine().length; $('#sm').onclick = menu;
  }
  const BD = () => E.board(R().cfg.size), cols = () => R().seats.map(s => COLORS[s.c]), nm = p => R().seats[p] ? R().seats[p].n : '?', tn = i => E.tileName(R().cfg, i), mine = () => ses.mine();
  // pula direto para o estado atual (página escondida ou atrasada); com run em 0, settle mostra a decisão ou o fim
  function snap(S) { run = 0; queue = []; stage.flush(); V = EG().unpack(ses.G, R().cfg); seen = S.en; if (view) { view.sync(V, true); stage.bob = view.bob(V.turn); if (ov.dataset.ev) { hide(); delete ov.dataset.ev; } hud(); settle(); return; } stage.sync(V, cols()); V.pl.forEach((q, i) => { const p = stage.pawns[i]; if (q.out) { p.out = 1; p.g.visible = false; } else stage.place(p, q.pos, 1); }); stage.follow = V.turn; S.log.forEach(line); if (ov.dataset.ev) { hide(); delete ov.dataset.ev; } hud(); settle(); }
  async function pump(my) { while (queue.length && my === run) { const e = queue.shift(); stage.sp = (R().cfg.speed || 1) * (ses.kind === 'online' && queue.length > 9 ? 2.6 : 1); // atrasou em relação à sala: acelera
      try { await play(e); } catch (x) { console.error(x); } if (my !== run) return; hud(); } if (my !== run) return; run = 0; V = EG().unpack(ses.G, R().cfg); if (view) view.sync(V); else stage.sync(V, cols()); hud(); settle(); }
  const wait = ms => new Promise(r => setTimeout(r, document.hidden ? 0 : ms / stage.sp)), D = E.DUR;

  function say(p, t) { logs.push([p, t]); if (logs.length > 80) logs.shift(); }
  function line(e) { // texto do histórico; um por evento
    const [n, k, p, a, b, c] = e; if (n <= logN && n > logN - 60 && V) return; logN = n; const q = i => i >= 0 ? nm(i) : i === -2 ? 'cofrinho' : 'banco';
    const T = { round: () => say(-1, 'Rodada ' + p), dice: () => say(p, `${nm(p)} tirou ${a} e ${b}`), buy: () => say(p, `${nm(p)} comprou ${tn(a)} por ${fmt(c)}`), up: () => say(p, `${nm(p)} ergueu ${tn(a)} ao nível ${b}`), pay: () => say(p, `${nm(p)} pagou ${fmt(b)} para ${q(a)}`), get: () => say(p, `${nm(p)} recebeu ${fmt(a)}`), take: () => say(p, `${nm(p)} tomou ${tn(b)} de ${nm(a)} por ${fmt(c)}`), card: () => say(p, `${nm(p)}: ${M.MAPS[R().cfg.map].cards[a][0]}`), jail: () => say(p, `${nm(p)} ficou ${M.MAPS[R().cfg.map].jail}`), fest: () => say(p, `${nm(p)} levou o festival para ${tn(a)} (${b}x)`), ev: () => say(-1, M.MAPS[R().cfg.map].events[p][0] + ': ' + M.MAPS[R().cfg.map].events[p][1]), coin: () => say(p, `${nm(p)} achou ${fmt(b)}`), sell: () => say(p, `${nm(p)} vendeu ${a.map(tn).join(', ')}`), bust: () => say(p, `${nm(p)} quebrou`), bidr: () => say(p, p < 0 ? 'Leilão sem lances' : `${nm(p)} arrematou ${tn(b)} por ${fmt(a)}`), off: () => say(p, `${nm(p)} apagou ${tn(a)}`), down: () => say(p, `${nm(p)} rebaixou ${tn(a)}`), win: () => say(p, `${nm(p)} venceu. ${HOW[a]}`) };
    if (T[k]) T[k]();
  }
  // toca um evento na cena e atualiza o estado visual V
  async function play(e) {
    if (view) return playV(e); const k = e[1], p = e[2], a = e[3], b = e[4], c = e[5], P = V.pl[p], map = M.MAPS[R().cfg.map]; line(e);
    const cash = (q, d) => { if (V.pl[q]) V.pl[q].cash += d; };
    if (k === 'round') { V.round = p; V.rg = null; V.rk = null; return wait(D.round); }
    if (k === 'deal') { p.forEach(([q, i]) => { V.ti[i] = { o: q, l: 1, off: 0 }; }); stage.setView('over'); stage.sync(V, cols(), 1); X.play('up'); status('Casas da largada sorteadas', -1); await wait(D.deal); stage.setView('follow'); return; }
    if (k === 'elim') { V.ti.forEach((t, i) => { if (t.o === p) V.ti[i] = { o: -1, l: 0, off: 0 }; }); V.pl[p].cash = 0; V.pl[p].out = 1; stage.sync(V, cols()); stage.follow = p; stage.drop(p); X.play('bad'); return flash(`<div class="ban">${av(R().seats[p])}<div><h2>${esc(nm(p))} foi eliminado</h2><p>Menor patrimônio da rodada. As casas voltaram ao banco.</p></div></div>`, D.elim, 1); }
    if (k === 'risk') { V.rk = p; hud(); X.play('no'); return flash(`<div class="ban">${ic('skull')}<div><h2>Rodada de eliminação</h2><p>${esc(nm(p))} está em último. Quem terminar assim sai.</p></div></div>`, D.risk, 1); }
    if (k === 'meta') { V.mt = p; X.play('ev'); return flash(`<div class="ban">${ic('flag-checkered')}<div><h2>${esc(nm(p))} bateu a meta!</h2><p>Se ninguém passar até o fim da rodada, acabou.</p></div></div>`, D.meta, 1); }
    if (k === 'rg') { V.rg = p; const q = E.CHAOS[p]; stage.sync(V, cols()); hud(); X.play('ev'); return flash(`<div class="ban">${ic(q[2])}<div><h2>${q[0]}</h2><p>${q[1]}</p></div></div>`, D.rg, 1); }
    if (k === 'troca') { X.play('fly'); stage.setView('over'); const a0 = p.map(([q]) => stage.pawns[q].g.position.clone()); p.forEach(([q, i]) => { V.pl[q].pos = i; V.pl[q].jail = 0; stage.pawns[q].i = i; }); p.forEach(([q, i]) => stage.place(stage.pawns[q], i, 1)); const a1 = p.map(([q]) => stage.pawns[q].g.position.clone()); await stage.anim(760, u => p.forEach(([q], n) => { const g = stage.pawns[q].g; g.position.lerpVectors(a0[n], a1[n], u); g.position.y += Math.sin(u * Math.PI) * 2.2; })); stage.setView('follow'); return; }
    if (k === 'gira') { p.forEach(([i, q]) => { V.ti[i] = { ...V.ti[i], o: q, off: 0 }; }); stage.setView('over'); stage.sync(V, cols(), 1); X.play('up'); status('Cada um passou uma casa adiante', -1); await wait(D.gira); stage.setView('follow'); return; }
    if (k === 'turn') { V.turn = p; stage.active = p; stage.follow = p; stage.focus = null; stage.mark([]); if (stage.mode === 'over' && !stage.keepOver) stage.setView('follow'); hud(); status(`Vez de ${nm(p)}`, p); if (mine().includes(p)) X.play('turn'); return wait(D.turn); }
    if (k === 'dice') { stage.onDie = () => X.play('die'); await stage.roll(a, b, stage.pawns[p].i < 0 ? 0 : stage.pawns[p].i); status(`${nm(p)} tirou ${a + b}${a === b ? ', dobradinha!' : ''}`, p); return wait(D.dice - 720); }
    if (k === 'move') { if (c === 2) X.play('fly'); await stage.walk(p, a, b, c, e[6], () => X.play('step')); P.pos = b; return; }
    if (k === 'get') { cash(p, a); stage.coinFly(b === 'sal' || b === 'salx' ? { i: 0 } : {}, { p }, 10); stage.float({ p }, '+' + fmt(a), 'up'); X.play('coin'); if (b === 'pot') { V.pot = 0; status(`${nm(p)} levou o cofrinho!`, p); } if (b === 'salx') status(`Salário com ajuda para ${nm(p)}`, p); return wait(D.get); }
    if (k === 'pay') { cash(p, -b); if (a >= 0) cash(a, b); else if (a === -2 && V.cfg.pot) V.pot += b; stage.float({ p }, '−' + fmt(b), 'dn'); stage.coinFly({ p }, a >= 0 ? { p: a } : {}, 6 + b / 60); X.play('pay'); if (a >= 0) { status(`${nm(p)} pagou ${fmt(b)} para ${nm(a)}`, p); setTimeout(() => stage.float({ p: a }, '+' + fmt(b), 'up'), 280); } return wait(D.pay); }
    if (k === 'buy' || k === 'up') { cash(p, k === 'buy' || c ? -c : 0); V.ti[a] = { ...V.ti[a], o: k === 'buy' ? p : V.ti[a].o, l: b }; if (c) stage.float({ i: a }, '−' + fmt(c), 'dn'); stage.sync(V, cols(), 1); X.play(b > 2 ? 'up' : k); status(`${nm(p)} ${k === 'buy' ? 'comprou' : 'melhorou'} ${tn(a)}`, p); return wait(D.buy); }
    if (k === 'take') { cash(p, -c); cash(a, c); V.ti[b].o = p; stage.sync(V, cols(), 1); stage.coinFly({ p }, { p: a }, 16); X.play('buy'); status(`${nm(p)} tomou ${tn(b)} de ${nm(a)}`, p); return wait(D.take); }
    if (k === 'coin') { cash(p, b); delete V.coins[a]; stage.sync(V, cols()); stage.float({ i: a }, '+' + fmt(b), 'up'); X.play('coin'); return wait(D.coin); }
    if (k === 'coins') { V.coins = { ...p }; stage.sync(V, cols()); X.play('coin'); return wait(D.coins); }
    if (k === 'card') { X.play('card'); const cd = map.cards[a], col = { apagao: '#5b6478', rebaixa: '#d92f36', passe: '#17a05d', meia: '#17a05d', livre: '#17a05d' }[a] || '#ff8a3c', icn = { ganha: 'coins', perde: 'warning', aniver: 'gift', start: 'flag-checkered', jail: map.corners[1][1], fly: map.corners[3][1], volta: 'arrow-left', obra: 'hammer', justica: 'scales', passe: 'ticket', meia: 'percent', livre: 'key', apagao: 'lightning-slash', rebaixa: 'arrow-fat-down' }[a]; return flash(`<div class="card tk" style="--c:${col}"><div class="top">${ic(icn)}<h2>${cd[0]}</h2></div><div class="bot"><p>${cd[1]}</p><p class="note">${esc(nm(p))}</p></div></div>`, D.card); }
    if (k === 'keep') { P[a] = 1; return wait(D.keep); } if (k === 'used') { P[a] = 0; status(`${nm(p)} usou ${map.cards[a][0]}`, p); X.play('ok'); return wait(D.used); }
    if (k === 'jail') { P.jail = V.cfg.jail; X.play('bad'); status(`${nm(p)} ficou ${map.jail}`, p); return wait(D.jail); }
    if (k === 'free') { P.jail = 0; status(`${nm(p)} está livre`, p); X.play('ok'); return wait(D.free); } if (k === 'stay') { P.jail = a; status(`${nm(p)} continua ${map.jail}`, p); return wait(D.stay); }
    if (k === 'fest') { V.fest = { i: a, m: b }; stage.focus = a; stage.sync(V, cols()); stage.puff(a); X.play('ev'); status(`${tn(a)} recebe ${map.fest}: aluguel ${b}x`, p); await wait(D.fest); stage.focus = null; return; }
    if (k === 'ev') { if (['salario', 'feriado', 'obras', 'temporal', 'boom'].includes(p)) V.ev = { k: p, a, r: p === 'salario' || p === 'obras' ? 1 : 2 }; stage.sync(V, cols()); X.play('ev'); const m = map.events[p], x = p === 'boom' ? ' ' + BD().GROUPS[a].map(tn).join(', ') + '.' : p === 'temporal' ? ' De ' + tn(BD().SIDES[a][0]) + ' a ' + tn(BD().SIDES[a][BD().SIDES[a].length - 1]) + '.' : ''; return flash(`<div class="ban">${ic({ salario: 'coins', feriado: 'sun', obras: 'hammer', temporal: 'cloud-rain', boom: 'fire', chuva: 'hand-coins', rateio: 'scales', relampago: 'lightning' }[p])}<div><h2>${m[0]}</h2><p>${esc(m[1] + x)}</p></div></div>`, D.ev, 1); }
    if (k === 'sell') { a.forEach(i => { V.ti[i] = { o: -1, l: 0, off: 0 }; }); cash(p, b); stage.sync(V, cols()); X.play('pay'); return wait(D.sell); }
    if (k === 'bust') { V.ti.forEach((t, i) => { if (t.o === p) V.ti[i] = { o: -1, l: 0, off: 0 }; }); if (a >= 0) cash(a, b); P.cash = 0; P.out = 1; stage.sync(V, cols()); stage.drop(p); X.play('bad'); status(`${nm(p)} quebrou`, p); return wait(D.bust); }
    if (k === 'off') { V.ti[a].off = 3; stage.focus = a; stage.sync(V, cols()); X.play('bad'); status(`${tn(a)} sem luz por 2 rodadas`, p); await wait(D.off); stage.focus = null; return; }
    if (k === 'down') { V.ti[a].l = b; stage.focus = a; stage.sync(V, cols(), 1); X.play('bad'); status(`${tn(a)} perdeu um nível`, p); await wait(D.down); stage.focus = null; return; }
    if (k === 'warn') { X.play('no'); return flash(`<div class="ban">${ic('warning')}<div><h2>${esc(nm(p))} está a 1 casa de vencer</h2><p>${b < 0 ? 'Falta um passeio' : 'Falta ' + esc(tn(b))}</p></div></div>`, D.warn, 1); }
    if (k === 'wheel') return wheel(p, a);
    if (k === 'ch') { status('Desafio para todos', p); return wait(D.ch); } if (k === 'chr') return chResult(p);
    if (k === 'auc') { stage.focus = a; status(`Leilão: ${tn(a)}`, p); return wait(D.auc); }
    if (k === 'bidr') { hide(); X.play(p < 0 ? 'no' : 'ok'); stage.focus = null; return flash(`<div class="ban">${ic('gavel')}<div><h2>${p < 0 ? 'Ninguém deu lance' : esc(nm(p)) + ' arrematou'}</h2><p>${esc(tn(b))}${p < 0 ? '' : ' por ' + fmt(a)}</p></div></div>`, D.bidr, 1); }
    if (k === 'last') { V.last = 1; X.play('ev'); return flash(`<div class="ban">${ic('timer')}<div><h2>Última rodada!</h2><p>O tempo acabou. Quem tiver mais patrimônio vence.</p></div></div>`, D.last, 1); }
    if (k === 'again') { status(`${nm(p)} joga de novo`, p); return wait(D.again); } if (k === 'fly') { P.fly = 1; status(`${nm(p)} escolhe o destino na próxima vez`, p); X.play('fly'); return wait(D.fly); }
    if (k === 'zero') { status('Sem aluguel aqui hoje', p); return wait(D.zero); } if (k === 'poor') { status(`${nm(p)} não tem dinheiro para ${tn(a)}`, p); return wait(D.poor); } if (k === 'none') { status(`${nm(p)} ainda não tem casas`, p); return wait(D.none); } if (k === 'rest') { status('Casa de descanso', p); return wait(D.rest); }
    if (k === 'win') { V.win = { p, how: a }; stage.follow = p; stage.confetti(); X.play('win'); return wait(D.win); }
  }
  async function flash(h, ms, clear) { modal(h, { raw: 1, lock: 1, clear, auto: 1 }); ov.dataset.ev = 1; let f; await Promise.race([wait(ms), new Promise(r => { setTimeout(() => { f = r; addEventListener('pointerdown', r); }, 250); })]); removeEventListener('pointerdown', f); if (ov.dataset.ev) { delete ov.dataset.ev; hide(); } }
  async function wheel(p, w) {
    const L = { m100: '100 mil', m200: '200 mil', m300: '300 mil', m150: '150 mil', meia: 'Meia', obra: 'Obra grátis', again: 'Joga de novo', passe: 'Passe livre' }, cs = ['#e5383b', '#ffc928', '#1f7ae0', '#17a05d', '#e0489b', '#ff8a3c', '#8a4fd0', '#22b8cf'];
    const seg = E.WHEEL.map((k, i) => { const a = (i - 0.5) * 45 * Math.PI / 180, b = (i + 0.5) * 45 * Math.PI / 180, f = (r, t) => `${(150 + r * Math.sin(t)).toFixed(1)} ${(150 - r * Math.cos(t)).toFixed(1)}`; return `<path d="M150 150L${f(138, a)}A138 138 0 0 1 ${f(138, b)}Z" fill="${cs[i]}"/><text transform="rotate(${i * 45} 150 150)" x="150" y="58" text-anchor="middle" font-family="Lilita One" font-size="17" fill="${i === 1 ? '#2b1a2e' : '#fff'}">${L[k].split(' ').map((x, j) => `<tspan x="150" dy="${j ? 17 : 0}">${x}</tspan>`).join('')}</text>`; }).join('');
    modal(`<div class="card gm"><h2>Roda da fortuna</h2><svg id="wheel" viewBox="0 0 300 300"><circle cx="150" cy="150" r="148" fill="#2b1a2e"/><g id="wg">${seg}</g><circle cx="150" cy="150" r="22" fill="#fff"/><path d="M150 34L134 2h32Z" fill="#2b1a2e" stroke="#fff" stroke-width="4"/></svg><p class="q" id="wl">${esc(nm(p))}</p></div>`, { raw: 1, lock: 1, auto: 1 }); ov.dataset.ev = 1;
    const g = $('#wg'), end = 360 * 5 - w * 45 + (Math.random() - 0.5) * 26; let last = 0; await stage.anim(1600, u => { const v = end * (1 - Math.pow(1 - u, 3)); g.setAttribute('transform', `rotate(${v} 150 150)`); if (Math.floor(v / 45) !== last) { last = Math.floor(v / 45); X.play('tick'); } }); const wl = $('#wl'); if (wl) wl.textContent = L[E.WHEEL[w]]; X.play('ok'); await wait(D.wheel - 1620); delete ov.dataset.ev; hide();
  }
  // eventos comuns aos outros jogos; o resto fica com a vista
  async function playV(e) {
    const [, k, p, a] = e, dr = EG().dur;
    if (k === 'turn') { V.turn = p; stage.bob = view.bob(p); stage.spots([]); stage.onRay = null; hud(); status(`Vez de ${nm(p)}`, p); if (mine().includes(p)) X.play('turn'); return wait(dr[k]); }
    if (k === 'ch') { status('Minijogo para todos', -1); return wait(250); } if (k === 'chr') { p.forEach(([q, , v]) => { V.pl[q].co += v; }); await chResult(p); if (view.after) view.after(); return; }
    if (k === 'last') { V.last = 1; X.play('ev'); return A.ban('timer', 'Última rodada!', 'O tempo acabou. Quem estiver na frente vence.', 1300); }
    if (k === 'win') { V.win = { p, how: a }; stage.spots([]); if (p >= 0) { stage.bob = view.bob(p); stage.confetti(); } X.play('win'); return wait(1300); }
    return view.play(e);
  }
  // o que cada vista pode usar
  const A = {
    get st() { return stage; }, menu, light: () => set.light, me: () => { const m = ses && !dm ? mine() : [0]; return m.length ? m[0] : 0; }, look: p => R().seats[p], cols: () => cols(), nm: p => nm(p), mine: () => ses && !dm ? mine() : [], isMine: p => ses && !dm ? mine().includes(p) : false, av: p => av(R().seats[p]), ic, esc, X, $: q => $('#pan ' + q) || $('#ov ' + q) || $(q), $$, head: (p, t, d) => head(p, t, d), you: p => you(p), act: a => act(a), done: t => { const k = gk; if (view && view.keep) { sentK = k; sentT = performance.now(); } setTimeout(() => { if (gk === k) { sentK = ''; settle(); } }, 3500); done(t); }, hide,
    status: (t, p) => { say(p, t); status(t, p); }, wait: ms => wait(ms), ban: (i, t, d, ms) => { say(-1, t); return flash(`<div class="ban">${ic(i)}<div><h2>${esc(t)}</h2><p>${esc(d)}</p></div></div>`, ms, 1); }, flash: (h, ms) => flash(h, ms),
    lead: () => !!ses && !dm && (ses.kind === 'local' || R().ld === N.id()), ld: () => ses && ses.kind === 'online' ? R().ld : N.id(), seat: i => R().seats[i] || { b: 1 }, online: () => !!ses && ses.kind === 'online', rt: p => { if (ses) ses.rt(p); }, onRt: f => { if (ses) ses.on('rt', f); }, result: (sd, s) => { if (ses) ses.send({ t: 'act', sd, a: { t: 'mg', s } }); }, now: () => F, toast: t => toast(t), back: () => { if (ses) ses.send({ t: 'hello' }); },
    panel: h => { panel(h); keepT(); }, fit: () => medir(), tick: () => keepT(), roll: () => `<button class="btn p" id="roll"><i></i><span>${ic('dice-five')}Rolar</span></button>`, bindRoll: () => bindRoll(1), still: S => screen === 'game' && F && F.en === S.en,
    handoff: (p, t) => handoff(p, t), hand: p => { const g = ses && ses.G; if (!g) return null; if (g.y) return g.y[p] || null; if (g.x) { if (g.x !== hx) { hx = g.x; hd = JSON.parse(root.RMHost.mask(g.x, R().code)); } return hd.h[p]; } return null; },
  }; let hx = '', hd = null, sentK = '', sentT = 0;
  function chResult(rank) { chRun = ''; X.play('ev'); const u = view && view.unitC ? view.unitC() : ''; return flash(`<div class="card gm"><h2>Resultado</h2><div class="rk">${rank.map(([p, s, v], i) => `<div><em>${i + 1}</em>${av(R().seats[p])}<b>${esc(nm(p))}</b><span>${v == null ? s : `+${v} <small>${u}</small>`}</span></div>`).join('')}</div></div>`, D.chr); }
  function bubble(p, t) { const c = $$('#pls .pl')[p]; if (!c) return; const b = document.createElement('div'); b.className = 'bub'; b.textContent = t; c.appendChild(b); X.play('tap'); setTimeout(() => b.remove(), 3000); }

  // ---------- HUD ----------
  function hud() {
    const r = R(), S = V; if (!S || screen !== 'game' || (EG().coop && S.ph.k === 'servico')) return; const n = r.seats.length, el = $('#pls'); el.style.setProperty('--m', n); el.style.setProperty('--n', n > 6 ? 4 : n > 4 ? 3 : n); const lead = EG().coop ? -1 : EG().ranking(S)[0], my = mine(), actv = i => S.ph && S.ph.sim ? 0 : i === S.turn, tg = i => EG().coop ? '' : S.boss >= 0 ? (i === S.boss ? `<i class="tm b">${ic('robot')}</i>` : '') : S.tm ? `<i class="tm t${S.tm[i]}">${TN[S.tm[i]]}</i>` : '';
    if (el.children.length !== n) el.innerHTML = r.seats.map(() => '<button class="pl"><span></span><b></b><i class="hold"></i><u></u></button>').join('');
    r.seats.forEach((s, i) => { const c = el.children[i], q = S.pl[i]; c.style.setProperty('--c', COLORS[s.c]); c.className = 'pl' + (actv(i) && !S.win ? ' on' : '') + (q.out ? ' out' : '') + (my.includes(i) && my.length < n ? ' mn' : ''); const h = `${tg(i)}${i === lead && !q.out ? ic('crown-simple') : ''}${q.jail ? ic('lock-simple') : ''}${!s.b && (!s.on || s.afk) ? ic('wifi-slash') : ''}<em>${esc(s.n)}</em>`; if (c._h !== h) { c._h = h; c.children[0].innerHTML = h; } const m = view ? (q.out && view.outT ? view.outT : `${view.score(S, i)}${view.unit && n < 4 ? ` <small>${um(view.score(S, i), view.unit(S, i))}</small>` : ''}`) : q.out ? (S.cfg.mode === 'elim' ? 'saiu' : 'quebrou') : fmt(q.cash); if (c._m !== m) { c._m = m; c.children[1].innerHTML = m; } const o = view ? (view.hold ? view.hold(S, i) : '') : (q.passe ? ic('ticket') : '') + (q.meia ? ic('percent') : '') + (q.livre ? ic('key') : ''); if (c._o !== o) { c._o = o; c.children[2].innerHTML = o; } const hb = view && view.bar ? view.bar(S, i) : -1; c.classList.toggle('hpb', hb >= 0); if (hb >= 0) { c.style.setProperty('--hp', Math.max(0, Math.min(1, hb))); c.style.setProperty('--hc', hb > 0.5 ? '#17a05d' : hb > 0.25 ? '#f59b0b' : '#d92f36'); } const fk = [s.t, s.c, s.k].join(); if (c._f !== fk) { c._f = fk; c.children[3].innerHTML = face(s); } c.onclick = () => player(i); });
    if (view) { $('#info').innerHTML = `${r.cfg.clock ? `<span id="ck">${ic('timer')}<b></b></span>` : ''}<span>${ic('flag-checkered')}${view.roundName ? view.roundName(S) : 'Rodada ' + S.round}</span>${(view.info ? view.info(S) : []).map(([i, t]) => `<span>${ic(i)}${esc(t)}</span>`).join('')}${r.cup ? `<span>${ic('trophy')}Jogo ${r.cup.i + 1} de ${r.cup.l.length}</span>` : ''}${my.length ? '' : `<span>${ic('eye')}Assistindo</span>`}`; clockTick(); const ph = el.offsetHeight; document.documentElement.style.setProperty('--ph', ph + 'px'); const inf = $('#info'); cantos(); stage.topPad = deit() ? 34 : innerWidth < 1000 ? upB || baixa() ? Math.max(ph + 54, inf.offsetTop + inf.offsetHeight + 4) : ph + 40 : 44; return; }
    const rg = S.rg && E.CHAOS[S.rg], md = S.cfg.mode, ev = S.ev && M.MAPS[r.cfg.map].events[S.ev.k], inf = r.cfg.infl && S.round >= E.INFL ? (S.round - E.INFL + 1) * r.cfg.infl : 0; $('#info').innerHTML = `${r.cfg.clock ? `<span id="ck">${ic('timer')}<b></b></span>` : ''}<span>${ic('flag-checkered')}Rodada ${S.round}${r.cfg.rounds ? ' de ' + r.cfg.rounds : ''}</span>${S.pot ? `<span>${ic('piggy-bank')}${fmt(S.pot)}</span>` : ''}${ev ? `<span>${ic('sparkle')}${ev[0]}</span>` : ''}${inf ? `<span>${ic('percent')}Aluguel +${inf}%</span>` : ''}${rg ? `<span>${ic(rg[2])}${rg[0]}</span>` : ''}${md === 'meta' ? `<span>${ic('trophy')}Meta ${fmt(S.cfg.goal)}</span>` : ''}${md === 'elim' && E.elimNow(S) ? `<span class="hot">${ic('skull')}Eliminação agora</span>` : ''}${S.boss >= 0 ? `<span>${ic('robot')}Chefão ${fmt(E.sideNet(S, S.boss))}, equipe ${fmt(E.sideNet(S, S.boss ? 0 : 1))}</span>` : ''}${r.cup ? `<span>${ic('trophy')}Jogo ${r.cup.i + 1} de ${r.cup.l.length}</span>` : ''}${my.length ? '' : `<span>${ic('eye')}Assistindo</span>`}`;
    clockTick(); const ph = el.offsetHeight; document.documentElement.style.setProperty('--ph', ph + 'px'); cantos(); stage.topPad = deit() ? 34 : innerWidth < 1000 ? ph + 40 : 40;
  }
  let ckL = 0, ckT = 0; setInterval(() => clockTick(), 500);
  function clockTick() { const e = document.querySelector('#ck b'); if (!e || !ses || !ses.G) return; if (F && F.last) { e.textContent = 'Última rodada'; e.parentNode.classList.add('hot'); return; } const ms = ses.host && ses.kind === 'local' ? ses.host.ck : ckL - (performance.now() - ckT), t = Math.max(0, Math.ceil(ms / 1000)); e.textContent = Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); e.parentNode.classList.toggle('hot', t < 60); }
  const um = (v, u) => String(v) === '1' && u ? u.replace(/^(ponto|voto|ficha|gatilho|pt)s$/, '$1') : u; // 1 ponto, 2 pontos
  function panel(h, mini) { const p = $('#pan'); p.className = mini ? 'mini' : ''; p.innerHTML = '<div id="tb"><i></i></div>' + h;
    $('#hud').classList.toggle('mira-ativa', !!$('.mi-live', p));
    medir(); return p; }
  // área livre para a mesa: com o celular deitado o painel vira uma coluna à direita e o placar outra à esquerda
  const deit = () => innerHeight <= 520 && innerWidth > innerHeight && innerWidth < 1000;
  // botões do canto: em tela baixa eles sobem (em pé) ou descem para baixo do placar (deitado), para nunca cobrir uma casa do tabuleiro
  // tabuleiro aproximado: o botão do mapa vira "ver tudo"
  let viP = 0; const verPerto = z => { const b = $('#sc'); if (!b) return; b.hidden = !z && upB; b.classList.toggle('lup', z); b.innerHTML = ic(z ? 'magnifying-glass-minus' : 'map-trifold'); b.setAttribute('aria-label', z ? 'Ver o tabuleiro todo' : 'Ver tabuleiro inteiro'); if (z) { X.play('tap'); if (viP++ < 2) toast('Cheguei perto. Agora toque na casa.', 1); } };
  let upB = false; const baixa = () => !!view && innerHeight <= 700 && innerWidth < innerHeight && innerWidth < 600;
  function cantos() { const e = $('#pls'), h = $('#hud'), d = deit() && !document.body.classList.contains('xdz') && e.offsetTop + e.offsetHeight + 52 <= innerHeight, up = upB || baixa(), k = (view ? 'r' : '') + (up ? ' up' : '') + (d ? ' esq' : ''), s = $('#side'); if (s.className !== k) s.className = k; h.classList.toggle('tup', up); h.classList.toggle('tres', up && !upB); h.classList.toggle('esq', d); }
  function medir() { const p = $('#pan'), d = deit(), ph = d ? 0 : p.offsetHeight; document.documentElement.style.setProperty('--pan', ph + 'px'); stage.panel = ph + (innerWidth >= 1000 ? 16 : 0); stage.inR = d ? p.offsetWidth : 0; stage.inL = d ? $('#pls').offsetWidth + 10 : 0; }
  function status(t, p) { if (screen !== 'game') return; const q = p >= 0 && R().seats[p]; if ($('#pan.mini .sx') && !$('#pan .dn')) { $('#pan .sx').textContent = t; const a = $('#pan .av'); if (a) a.outerHTML = q ? av(q) : `<span class="av" style="background:var(--map)">${ic(view ? EG().ic : 'dice-five')}</span>`; return; } panel(`<div class="st">${q ? av(q) : `<span class="av" style="background:var(--map)">${ic(view ? EG().ic : 'dice-five')}</span>`}<h3 class="sx" style="flex:1">${esc(t)}</h3></div>${view && view.idlePanel && F ? view.idlePanel(F) : ''}`, 1); }
  let tbE = 0, tbS = 0, tbK = ''; const keepT = () => { const my = $('#tb i'); if (my) my.dataset.my = 1; if (tbK === gk && tbE > performance.now()) timer(tbS, tbE); else { timer(F.tl); tbK = gk; } };
  function timer(s, end) { clearInterval(tbI); const t = $('#tb'); if (!t) return; if (!s) { t.hidden = true; return; } const e = end || performance.now() + (F && F.resta != null && s === F.tl ? F.resta : s) * 1000, i = t.firstChild; tbE = e; tbS = s; let lt = 99; const f = () => { const u = Math.max(0, (e - performance.now()) / (s * 1000)); if (!i.isConnected) return clearInterval(tbI); i.style.transform = `scaleX(${u})`; i.style.background = u < 0.25 ? 'var(--bad)' : ''; const l = Math.ceil(u * s); if (l < 6 && l !== lt && l > 0 && i.dataset.my) X.play('tick'); lt = l; }; f(); tbI = setInterval(f, 100); }

  // ---------- Decisões ----------
  const act = a => { const m = mine(), p = a.p != null ? a.p : F.turn; delete a.p; ses.send({ t: 'act', p: m.includes(p) ? p : m[0], n: F.en, a }); };
  const done = t => { stage.mark([]); stage.onTile = tileInfo; stage.onRay = null; if (stage.mode === 'over' && stage.autoOver) { stage.autoOver = 0; stage.setView('follow'); } status(t || 'Só um instante…', F.turn); clearInterval(tbI); };
  function settle() { // fila vazia: mostra o que falta decidir
    if (!ses || !ses.G || screen !== 'game' || run) return; const S = F, h = S.ph, m = mine(), who = EG().actors(S).filter(p => m.includes(p)), p = who[0], kp = !!(view && view.keep && h.sim && p != null), key = S.en + h.k + (p != null ? p : '') + (h.k === 'ch' || h.k === 'bid' || (h.sim && !kp) ? Object.keys(h.got).join() : ''); if (!view) stage.onTile = tileInfo;
    if (gk === key && kp && !$('#pan.mini') && view.prog) return view.prog(S, h); if (gk === key && (!$('#pan.mini') || (kp && sentK === key && performance.now() - sentT < 2500))) return; gk = key; stage.active = S.turn; stage.follow = S.turn; sel = null; if (h.k !== 'bid') stage.focus = null;
    if (S.win) return over(S); if (view && view.live && view.live(S, h)) return;
    if (m.length && R().seats[m[0]].afk) { panel(`<div class="st">${av(R().seats[m[0]])}<div style="flex:1"><h3>Você ficou ausente</h3><p>Um bot está jogando no seu lugar.</p></div><button class="btn p s" id="bak">Voltei</button></div>`); $('#bak').onclick = () => { ses.send({ t: 'hello' }); gk = ''; status('Voltando…', m[0]); }; return; }
    if (h.k === 'ch') return challenge(S, h, p); if (h.k === 'bid') return auction(S, h, p); if (!ov.hidden && !ovClose) hide();
    if (view) { stage.onRay = null; stage.bob = h.sim ? [] : view.bob(S.turn); if (p != null) return view.ask(S, h, p); stage.spots([]); if (h.sim) panel(`<div class="st"><span class="av" style="background:var(--map)">${ic('clock')}</span><h3 class="sx" style="flex:1">Esperando os outros</h3></div>${doneList(S, h)}`, 1); else { const ex = view.idlePanel ? view.idlePanel(S) : ''; panel(`<div class="st">${av(R().seats[S.turn])}<h3 class="sx" style="flex:1">${esc(nm(S.turn))} ${view.idle(S, h)}</h3></div>${ex}`, 1); } return timer(S.tl); }
    if (p == null) { const w = h.k === 'debt' ? h.p : S.turn, t = { roll: 'vai jogar', jail: 'está ' + M.MAPS[R().cfg.map].jail, buy: 'pensa em comprar ' + (h.i != null ? tn(h.i) : ''), build: 'pensa em construir', rent: 'vai pagar aluguel', take: 'pensa em tomar ' + (h.i != null ? tn(h.i) : ''), pick: 'está escolhendo uma casa', debt: 'precisa vender para pagar' }[h.k]; status(`${nm(w)} ${t}`, w); return timer(S.tl); }
    const D = { roll: dRoll, jail: dJail, buy: dBuy, build: dBuy, rent: dRent, take: dTake, pick: dPick, debt: dDebt }[h.k]; if (D) { D(S, h, p); const i = $('#tb i'); if (i) i.dataset.my = 1; timer(S.tl); }
  }
  const head = (p, t, d) => `<div class="st">${av(R().seats[p])}<div><h3>${esc(t)}</h3>${d ? `<p>${esc(d)}</p>` : ''}</div></div>`;
  const you = p => mine().length > 1 ? nm(p) + ', sua vez' : 'Sua vez';
  function rollBtn() { const c = R().cfg; return `<button class="btn p ${c.aim ? 'h' : ''}" id="roll"><i></i><span>${ic('dice-five')}Rolar dados</span></button>${c.aim ? '<div class="zn"><span>2 a 5</span><span>6 a 8</span><span>9 a 12</span></div>' : ''}`; }
  function bindRoll(card) {
    const b = $('#roll'), bar = b.firstChild, c = R().cfg; let t0 = 0, raf = 0, v = 0, sent = 0; const go = aim => { if (sent) return; sent = 1; cancelAnimationFrame(raf); X.play('tap'); act({ t: 'roll', aim }); done('Rolando…'); };
    if (!c.aim || card) { b.onclick = () => go(-1); return; }
    const f = () => { const t = (performance.now() - t0) / 780, w = t % 2; v = w < 1 ? w : 2 - w; bar.style.transform = `scaleX(${v})`; raf = requestAnimationFrame(f); };
    b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } t0 = performance.now(); f(); }; b.onpointerup = () => { if (t0) go(performance.now() - t0 < 170 ? -1 : v < 0.333 ? 0 : v < 0.667 ? 1 : 2); }; b.onpointercancel = () => { t0 = 0; cancelAnimationFrame(raf); bar.style.transform = ''; }; b.oncontextmenu = e => e.preventDefault(); b.onclick = e => { if (e.detail === 0) go(-1); };
  }
  function dRoll(S, h, p) { panel(head(p, you(p), R().cfg.aim ? 'Segure para medir a força e solte na zona que quiser.' : tn(S.pl[p].pos)) + rollBtn()); bindRoll(); }
  function dJail(S, h, p) { const P = S.pl[p], c = R().cfg; panel(head(p, 'Você está ' + M.MAPS[c.map].jail, `Dobradinha solta na hora. Sai sozinho em ${P.jail} ${P.jail > 1 ? 'rodadas' : 'rodada'}.`) + rollBtn().replace('btn p h', 'btn p').replace(/<div class="zn">.*/, '') + `<div class="row"><button class="btn s" id="jp" ${P.cash < c.jfee ? 'disabled' : ''}>Pagar ${fmt(c.jfee)}</button>${P.livre ? `<button class="btn g s" id="jc">${ic('key')}Usar carta</button>` : ''}</div>`); bindRoll(1); $('#jp').onclick = () => { act({ t: 'jail', how: 'pay' }); done(); }; if ($('#jc')) $('#jc').onclick = () => { act({ t: 'jail', how: 'card' }); done(); }; }
  function dBuy(S, h, p) {
    const i = h.i, cur = S.ti[i].l, cash = S.pl[p].cash, r = BD().L[i].t === 'r', map = R().cfg.map, col = r ? '#0c93a8' : M.GROUP_COLORS[BD().L[i].g], ls = []; for (let l = cur + 1; l <= Math.max(h.max, cur === 3 ? 4 : r ? 1 : 3); l++) ls.push(l); let l0 = 0; ls.forEach(l => { if (l <= h.max && cash >= E.levelCost(S, i, cur, l)) l0 = l; });
    const sh = E.goals(S, p).find(g => g.miss.includes(i) && g.n <= 2), hint = sh ? (sh.n === 1 ? 'Com esta você vence a partida!' : `Falta só mais uma para a ${{ res: 'vitória dos passeios', line: 'vitória de linha', tri: 'vitória das cores' }[sh.how]}.`) : h.k === 'buy' && !r && BD().GROUPS[BD().L[i].g].filter(j => j !== i).every(j => S.ti[j].o === p) ? 'Completa a cor: aluguel ' + FM.x(R().cfg.mono) + ' em todas.' : `Você tem ${fmt(cash)}.`;
    panel(head(p, (h.k === 'buy' ? 'Comprar ' : 'Construir em ') + tn(i), hint) + `<div class="lv" style="--k:${ls.length};--c:${col}">${ls.map(l => `<button data-l="${l}" aria-pressed="${l === l0}" ${l > h.max || cash < E.levelCost(S, i, cur, l) ? 'disabled' : ''}>${ic(r ? 'umbrella' : LVI[l])}<b>${r ? M.MAPS[map].resort : LVN[map][l]}</b><small>custa ${fmt(E.levelCost(S, i, cur, l))}<br>${l > h.max && l < 4 ? 'na 2ª volta' : 'cobra ' + fmt(E.rentOf(S, i, l, p))}</small></button>`).join('')}</div><div class="row"><button class="btn" id="no" style="flex:.7">Passar</button><button class="btn p" id="ok"></button></div>`);
    let l = l0; const lab = () => { $('#ok').textContent = (h.k === 'buy' ? 'Comprar por ' : 'Construir por ') + fmt(E.levelCost(S, i, cur, l)); }; lab(); $$('.lv button').forEach(b => { b.onclick = () => { l = +b.dataset.l; press($('.lv'), b); X.play('tap'); lab(); }; }); $('#ok').onclick = () => { act({ t: 'lvl', l }); done(); }; $('#no').onclick = () => { act({ t: 'lvl', l: 0 }); done(); };
  }
  function dRent(S, h, p) { const P = S.pl[p], c = M.MAPS[R().cfg.map].cards; panel(head(p, `Aluguel de ${fmt(h.amt)}`, `${tn(h.i)} é de ${nm(h.to)}. Quer usar uma carta?`) + `<div class="row">${P.passe ? `<button class="btn g s" data-u="passe">${ic('ticket')}Sai de graça</button>` : ''}${P.meia ? `<button class="btn g s" data-u="meia">${ic('percent')}Pagar metade</button>` : ''}</div><button class="btn p" data-u="">Pagar ${fmt(h.amt)}</button>`); $$('[data-u]').forEach(b => { b.onclick = () => { act({ t: 'rent', use: b.dataset.u || null }); done(); }; }); }
  function dTake(S, h, p) { const g = E.goals(S, p).some(x => x.n === 1 && x.miss.includes(h.i)); panel(head(p, `Tomar ${tn(h.i)} de ${nm(h.to)}?`, g ? 'Com esta casa você vence a partida!' : `Nível ${S.ti[h.i].l}, passaria a render ${fmt(E.rentOf(S, h.i, S.ti[h.i].l, p))}. Você tem ${fmt(S.pl[p].cash)}.`) + `<div class="row"><button class="btn" id="no" style="flex:.7">Deixar</button><button class="btn p" id="ok">Comprar por ${fmt(h.amt)}</button></div>`); $('#ok').onclick = () => { act({ t: 'take', yes: 1 }); done(); }; $('#no').onclick = () => { act({ t: 'take', yes: 0 }); done(); }; }
  function dPick(S, h, p) {
    const w = h.w, map = M.MAPS[R().cfg.map], T = { voo: ['Para onde você vai?', 'Toque numa casa do tabuleiro ou na lista.', S.cfg.flyc ? `Viajar por ${fmt(S.cfg.flyc)}` : 'Viajar'], fest: [`Onde vai ser ${map.fest}?`, `O aluguel escolhido fica ${Math.min(S.cfg.fest, S.casts + 2)}x.`, 'Escolher'], obra: ['Parou na Partida: construa um nível', 'Escolha uma casa sua.', 'Construir'], atalho: ['Atalho: avance de 1 a 6', 'Escolha onde parar.', 'Ir'], apagao: ['Apagar qual casa rival?', '2 rodadas sem cobrar aluguel.', 'Apagar'], rebaixa: ['Rebaixar qual casa rival?', 'Ela perde um nível.', 'Rebaixar'] }[w];
    const sub = i => { const t = S.ti[i]; if (!E.isProp(S, i)) return BD().L[i].t === 's' ? 'especial' : 'canto'; if (w === 'obra') return 'custa ' + fmt(E.levelCost(S, i, t.l, t.l + 1)); if (t.o < 0) return 'livre, ' + fmt(E.levelCost(S, i, 0, 1)); return (t.o === p ? 'sua, ' : nm(t.o) + ', ') + fmt(E.rentOf(S, i)); }, col = i => { const L = BD().L[i]; return L.t === 'c' ? M.GROUP_COLORS[L.g] : L.t === 'r' ? '#22b8cf' : L.t === 's' ? M.SPECIAL[S.cfg.spec[L.s]].col : '#6d7a94'; };
    const ids = h.ids.slice(); if (w !== 'atalho') ids.sort((a, b) => (E.isProp(S, b) ? E.rentOf(S, b) + (S.ti[b].o === p ? 1e5 : 0) + E.base(S, b) : 0) - (E.isProp(S, a) ? E.rentOf(S, a) + (S.ti[a].o === p ? 1e5 : 0) + E.base(S, a) : 0));
    panel(head(p, T[0], T[1]) + `<div class="hs">${ids.map(i => `<button data-i="${i}" style="--c:${col(i)}"><b>${esc(tn(i))}</b><small>${esc(sub(i))}</small></button>`).join('')}</div><div class="row">${w === 'atalho' ? '' : `<button class="btn" id="no" style="flex:.7">${w === 'voo' ? 'Rolar dados' : 'Não usar'}</button>`}<button class="btn p" id="ok" disabled>${T[2]}</button></div>`);
    stage.mark(h.ids); if (w !== 'atalho') { stage.autoOver = 1; stage.setView('over'); } const choose = (i, sc) => { if (!h.ids.includes(i)) return i >= 0 && tileInfo(i); sel = i; X.play('tap'); const b = $(`.hs [data-i="${i}"]`); press($('.hs'), b); if (sc) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); stage.mark([i]); $('#ok').disabled = false; }; stage.onTile = i => choose(i, 1); $$('.hs button').forEach(b => { b.onclick = () => choose(+b.dataset.i); });
    $('#ok').onclick = () => { act({ t: 'pick', i: sel }); done(); }; if ($('#no')) $('#no').onclick = () => { act({ t: 'pick', i: null }); done(); };
  }
  function dDebt(S, h, p) {
    const P = S.pl[p], own = E.owned(S, p).sort((a, b) => E.sellValue(S, a) - E.sellValue(S, b)), pickd = new Set(E.bot({ ...S, H: { seed: 1, bags: {} } }, p, 3).ids); const val = () => P.cash + [...pickd].reduce((s, i) => s + E.sellValue(S, i), 0);
    panel(head(p, `Você deve ${fmt(h.amt)}`, `Tem ${fmt(P.cash)}. Escolha o que vender ao banco.`) + `<div class="hs">${own.map(i => `<button data-i="${i}" aria-pressed="${pickd.has(i)}" style="--c:${BD().L[i].t === 'r' ? '#22b8cf' : M.GROUP_COLORS[BD().L[i].g]}"><b>${esc(tn(i))}</b><small>vale ${fmt(E.sellValue(S, i))}</small></button>`).join('')}</div><button class="btn p" id="ok"></button>`);
    const lab = () => { const v = val(), ok = $('#ok'); ok.disabled = v < h.amt; ok.textContent = v < h.amt ? 'Faltam ' + fmt(h.amt - v) : `Vender e pagar (sobra ${fmt(v - h.amt)})`; }; lab(); $$('.hs button').forEach(b => { b.onclick = () => { const i = +b.dataset.i; pickd.has(i) ? pickd.delete(i) : pickd.add(i); b.setAttribute('aria-pressed', pickd.has(i)); X.play('tap'); lab(); }; }); $('#ok').onclick = () => { act({ t: 'sell', ids: [...pickd], p }); done(); };
  }
  const doneList = (S, h) => `<div class="dn">${E.alive(S).filter((p, i, a) => !h.sim || p in h.got || EG().actors(S).includes(p)).map(p => `<span class="${p in h.got ? 'k' : ''}">${ic('check')}${esc(nm(p))}</span>`).join('')}</div>`;
  const handoff = (p, t) => new Promise(ok => { if (mine().filter(q => !F.pl[q].out).length < 2) return ok(); modal(`<h2>Passe para ${esc(nm(p))}</h2><p>${t}</p><button class="btn p" id="ho">Estou pronto</button>`, { lock: 1 }); $('#ho').onclick = ok; });
  async function challenge(S, h, p) {
    const id = h.sd + '-' + p; if (p == null) { if (chRun !== 'w' + h.sd) { status('Aguardando o fim do desafio', h.by == null ? -1 : h.by); } chRun = 'w' + h.sd; modal(`<h2>${G.INFO[h.g][0]}</h2><p>Esperando os outros terminarem.</p>${doneList(S, h)}`, { cls: 'gm', lock: 1 }); return; }
    if (chRun === id) { const d = $('#ov .dn'); if (d) d.outerHTML = doneList(S, h); return; } chRun = id; status(`${nm(p)} no desafio`, p); await handoff(p, 'É a sua vez no desafio.'); if (chRun !== id) return; const I = G.INFO[h.g], prize = R().cfg.chp;
    modal(`<h2>${I[0]}</h2><p>${I[1]}</p><p class="note">${view ? view.prize(S, p) : `1º ganha ${fmt(prize)}${h.by === p ? ', e mais metade porque a casa é sua' : ''}.`}</p><div id="gb"><div class="big" id="cd">2</div></div>${doneList(S, h)}`, { cls: 'gm', lock: 1, nofocus: 1 }); for (let c = 2; c > 0; c--) { const e = $('#cd'); if (!e || chRun !== id) return; e.textContent = c; X.play('tick'); await new Promise(r => setTimeout(r, 480)); }
    const box = $('#gb'); if (!box || chRun !== id) return; const alive = () => chRun === id && box.isConnected; let s = 0; try { const o = { sd: h.sd, q: h.q, map: R().cfg.map, pts: 0 }; s = await Promise.race([G.run(h.g, o, box, alive), new Promise(r => setTimeout(() => r(o.pts), LIMIT[h.g] * 1000))]); } catch (e) { console.error(e); } if (!ses || chRun !== id) return; act({ t: 'ch', s, p });
  }
  async function auction(S, h, p) {
    if (p == null) { panel(`<div class="st">${av(R().seats[S.turn])}<h3 class="sx" style="flex:1">Aguardando os outros lances</h3></div>${doneList(S, h)}`, 1); return timer(0); } if (mine().filter(q => !S.pl[q].out).length > 1) { await handoff(p, 'O lance é secreto.'); hide(); if (gk.indexOf(S.en + 'bid') !== 0) return; }
    const cash = S.pl[p].cash, b = E.base(S, h.i), mx = Math.min(cash, Math.max(h.min, b * 4)); stage.focus = h.i;
    if (cash < h.min) { panel(head(p, 'Leilão: ' + tn(h.i), `O lance mínimo é ${fmt(h.min)} e você tem ${fmt(cash)}.`) + '<button class="btn p" id="ok">Assistir</button>'); $('#ok').onclick = () => { act({ t: 'bid', v: 0, p }); }; return timer(S.tl); }
    panel(head(p, 'Leilão: ' + tn(h.i), `Lance secreto. Preço normal ${fmt(b)}, você tem ${fmt(cash)}.`) + `<div class="big" id="bv"></div><input type="range" id="br" min="${h.min}" max="${mx}" step="5" value="${Math.min(mx, b)}" aria-label="Valor do lance"><div class="row"><button class="btn" id="no" style="flex:.7">Não quero</button><button class="btn p" id="ok">Dar lance</button></div>`); const r = $('#br'), f = () => { $('#bv').textContent = fmt(+r.value); }; f(); r.oninput = f; $('#ok').onclick = () => { act({ t: 'bid', v: +r.value, p }); }; $('#no').onclick = () => { act({ t: 'bid', v: 0, p }); }; const i = $('#tb i'); if (i) i.dataset.my = 1; timer(S.tl);
  }

  // ---------- Fim e consultas ----------
  function over(S) {
    stage.mark([]); const w = S.win, r = R(), e = EG(), rank = e.ranking(S), own = ses.isOwner(), rkp = my => my.length && r.seats[my[0]] && r.seats[my[0]].rp > 0 ? `<p class="rkp">${ic('trophy')}+${CONTA.pt(r.seats[my[0]].rp)} no ranking</p>` : '', my = mine(), emp = w.p < 0, tw = !emp && S.tm ? S.tm[w.p] : -1, won = p => !emp && (tw >= 0 ? S.tm[p] === tw : p === w.p), meu = my.length === 1 && won(my[0]); N.store.set('rm_save', null); if (!stN && my.length === 1) { stN = 1; const q = stat[r.g] || (stat[r.g] = { j: 0, v: 0 }); q.j++; if (meu) q.v++; N.store.set('rm_st', stat); }
    const who = e.coop ? (emp ? 'Tempo esgotado' : 'Meta cumprida!') : emp ? 'Empate!' : S.boss >= 0 ? (w.p === S.boss ? 'O chefão venceu!' : meu ? 'Vocês derrubaram o chefão!' : 'A equipe derrubou o chefão!') : tw >= 0 ? (r.cup?.nt && r.seats.every((s,p)=>s.eq===S.tm[p]) ? esc(r.cup.nomes[tw]) + ' venceu!' : meu ? `Seu time venceu!` : `Time ${TN[tw]} venceu!`) : meu ? 'Você venceu!' : esc(nm(w.p)) + ' venceu!', how = e.coop ? `A equipe fez ${S.c.score} de ${S.c.goal} ${e.coop.unit} em ${Math.ceil(S.c.t / 10)} s` : emp && EMP[w.how] || (view ? (e.HOW[w.how] || '') : HOW[w.how]); status(emp && !e.coop ? 'Empate' : who.replace(/&[^;]+;/g, ''), w.p);
    const val = p => view ? (S.pl[p].out && view.outT ? view.outT : view.res(S, p)) : S.pl[p].out ? (r.cfg.mode === 'elim' ? 'saiu' : 'quebrou') : fmt(E.net(S, p)), row = (p, i, v) => `<div><em>${i + 1}</em>${av(r.seats[p])}<b>${S.tm && !(S.boss >= 0) ? `<i class="tm t${S.tm[p]}">${TN[S.tm[p]]}</i>` : ''}${esc(nm(p))}</b><span>${v}</span></div>`, cup = r.cup, last = cup && cup.i + 1 >= cup.l.length, all = cup ? r.seats.map((s, i) => [s, i]).sort((a, b) => (b[0].pt || 0) - (a[0].pt || 0)) : [];
    const btn = !own ? `<p class="note">${cup?.custom ? (last ? 'Campeonato encerrado.' : 'Aguardando o anfitrião iniciar a próxima etapa.') : cup ? 'O próximo jogo começa já.' : 'O anfitrião pode abrir a revanche ou trocar de jogo.'}</p><button class="btn" id="ex">Sair</button>` : cup ? `<button class="btn p" id="nx">${last ? (cup.custom ? 'Encerrar campeonato' : 'Encerrar a noite') : 'Próximo: ' + REG[cup.l[cup.i + 1]].n}</button><button class="btn s" id="ex">Sair</button>` : '<button class="btn p" id="rv">Revanche</button><div class="row"><button class="btn s" id="gm">Trocar de jogo</button><button class="btn s" id="cg">Mudar regras</button></div><button class="btn s" id="ex">Sair</button>';
    setTimeout(() => {
      if (screen !== 'game' || !F || !F.win) return;
      const podium = e.coop ? r.seats.map((s,p) =>
        `<div>${av(s)}<b>${esc(nm(p))}</b><span>${ic(emp ? 'handshake' : 'medal')}</span></div>`
      ).join('') : rank.map((p,i)=>row(p,i,val(p))).join('');
      const partida = `<h2>${who}</h2><p>${how}${view ? '' : `, na rodada ${S.round}`}.</p>
        <div class="rk${e.coop ? ' co-results' : ''}">${podium}</div>`;
      if (cup?.custom) {
        const detalhe = `<details class="vc-rule"><summary>${esc(e.n)} · ${who}</summary>
          <div class="vc-stack"><p>${how}.</p><div class="rk${e.coop ? ' co-results' : ''}">${podium}</div></div></details>`;
        modal(`${root.RMCopaView.placar(r,cupApi())}${detalhe}${rkp(my)}<div class="vc-next">${btn}</div>`, {lock:1});
      } else {
        const noite = cup ? `<h3>${last ? 'Placar final da noite' : `Placar da noite, ${cup.i + 1} de ${cup.l.length}`}</h3>
          <div class="rk">${all.map(([s,p],i)=>row(p,i,(s.pt || 0)+' pts').replace(/<i class="tm.*?<\/i>/,'')).join('')}</div>` : '';
        modal(partida+noite+rkp(my)+btn,{lock:1});
      }
      if (last) stage.confetti();
      const on = (q,f)=>{ if ($(q)) $(q).onclick=f; };
      on('#rv',()=>ses.send({t:'again',go:1}));
      on('#cg',()=>{tab='Regras'; ses.send({t:'again'});});
      on('#gm',()=>{tab='Jogo'; ses.send({t:'again'});});
      on('#nx',()=>ses.send({t:'next'}));
      $('#ex').onclick=quit;
    },600);
  }
  function tileInfo(i) {
    if (i < 0 || !V || view || (!ov.hidden && !ovClose)) return; X.play('tap'); const L = BD().L[i], c = R().cfg, map = M.MAPS[c.map], S = V, t = S.ti[i]; let h;
    if (E.isProp(S, i)) { const r = L.t === 'r', col = r ? '#0c93a8' : M.GROUP_COLORS[L.g], g = r ? BD().RESORTS : BD().GROUPS[L.g]; h = `<div class="thd" style="--c:${col}"><h2>${esc(tn(i))}</h2><p>${r ? map.resort : map.groups[L.g][0]} · ${t.o < 0 ? 'livre' : 'de ' + esc(nm(t.o))}</p></div><table>${r ? [1, 2, 3, 4].map(n => `<tr><td>Dono de ${n} ${n > 1 ? map.resorts.toLowerCase() : map.resort.toLowerCase()}</td><td>${fmt(Math.round([0, 70, 140, 260, 420][n] * c.rent / 100 / 5) * 5)}</td></tr>`).join('') : [1, 2, 3, 4].map(l => `<tr class="${t.o >= 0 && t.l === l ? 'cur' : ''}"><td>${LVN[c.map][l]}</td><td>custa ${fmt(E.levelCost({ ...S, ev: null }, i, l - 1, l))}, cobra ${fmt(E.rentOf(S, i, l, t.o >= 0 ? t.o : 99))}</td></tr>`).join('')}</table>${t.o >= 0 && t.l < 4 && !r && c.take ? `<p class="note">Compra forçada: <b>${fmt(E.takePrice(S, i))}</b></p>` : ''}<p class="note">${r ? 'Os outros' : 'Mesma cor'}: ${g.filter(j => j !== i).map(j => `<b>${esc(tn(j))}</b> (${S.ti[j].o < 0 ? 'livre' : esc(nm(S.ti[j].o))})`).join(', ')}.</p>`; }
    else { const s = L.t === 's' ? M.SPECIAL[c.spec[L.s]] : null, D = { start: ['#17a05d', `Passou, recebe ${fmt(c.salary)}. Parou em cima, constrói um nível${c.pot ? ' e leva o cofrinho' : ''}.`], jail: ['#6d7a94', `Fica preso até ${c.jail} rodadas. Sai com dobradinha, ${fmt(c.jfee)} ou carta.`], fest: ['#e0489b', `Escolha uma casa sua: aluguel multiplicado, até ${c.fest}x.`], fly: ['#1f7ae0', `Na próxima vez, vá para qualquer casa livre ou sua${c.flyc ? ' por ' + fmt(c.flyc) : ''}.`] }[L.t]; h = `<div class="thd" style="--c:${s ? s.col : D[0]}"><h2>${esc(tn(i))}</h2></div><p>${s ? s.d : D[1]}</p>`; }
    modal(h + '<button class="btn" data-x>Fechar</button>', { nofocus: 1 });
  }
  function player(i) {
    if (!V || (!ov.hidden && !ovClose)) return; if (view) { const s = R().seats[i]; return modal(`<div class="thd" style="--c:${COLORS[s.c]}"><div class="st">${av(s)}<div><h2>${esc(s.n)}</h2><p style="color:#fff">${V.pl[i].out && view.outT ? view.outT : view.res(V, i)}</p></div></div></div><p class="note">${s.b ? 'Bot' : 'Pessoa'}${V.tm ? ', time ' + TN[V.tm[i]] : ''}${s.w ? `, ${s.w} ${s.w > 1 ? 'vitórias' : 'vitória'} nesta sala` : ''}.</p>${view.det ? view.det(V, i) : ''}<button class="btn" data-x>Fechar</button>`, { nofocus: 1 }); }
    const S = V, s = R().seats[i], P = S.pl[i], c = M.MAPS[R().cfg.map].cards, g = E.goals(S, i).sort((a, b) => a.n - b.n)[0];
    modal(`<div class="thd" style="--c:${COLORS[s.c]}"><div class="st">${av(s)}<div><h2>${esc(s.n)}</h2><p style="color:#fff">${P.out ? 'Fora da partida' : 'Patrimônio ' + fmt(E.net(S, i))}</p></div></div></div>${P.out ? '' : `<div class="hs" style="flex-wrap:wrap;max-height:40vh;overflow-y:auto">${E.owned(S, i).map(j => `<button data-j="${j}" style="--c:${BD().L[j].t === 'r' ? '#22b8cf' : M.GROUP_COLORS[BD().L[j].g]}"><b>${esc(tn(j))}</b><small>cobra ${fmt(E.rentOf(S, j))}</small></button>`).join('') || '<p class="note">Ainda sem casas.</p>'}</div>${['passe', 'meia', 'livre'].filter(k => P[k]).map(k => `<p class="note"><b>${c[k][0]}.</b> ${c[k][1].replace('Guarde: ', '')}</p>`).join('')}${g && g.n <= 3 ? `<p class="note">Mais perto da ${{ res: 'vitória dos passeios', line: 'vitória de linha', tri: 'vitória das cores' }[g.how]}. Falta ${g.n < g.miss.length ? g.n + ' de ' : ''}${g.miss.map(j => `<b>${esc(tn(j))}</b>`).join(', ')}.</p>` : ''}`}<button class="btn" data-x>Fechar</button>`, { nofocus: 1 }); $$('[data-j]', ov).forEach(b => { b.onclick = () => tileInfo(+b.dataset.j); });
  }
  function menu() { modal(`<div class="menu-partida"><h2>Partida</h2>${ampliar}</div><div class="log">${logs.slice().reverse().map(([p, t]) => `<div style="--c:${p >= 0 && R().seats[p] ? COLORS[R().seats[p].c] : '#cbbfc8'}">${esc(t)}</div>`).join('')}</div><div class="row"><button class="btn s" id="m1">Ajustes</button><button class="btn s" id="m2">Como jogar</button></div><div class="row"><button class="btn r s" id="m3">Sair da partida</button><button class="btn p s" data-x>Voltar</button></div>`, { nofocus: 1 }); celular.atualizar(); $('#m1').onclick = settings; $('#m2').onclick = () => how(R().g); $('#m3').onclick = () => { const l = ses.kind === 'local'; if (l) { const s = ses; N.store.set('rm_save', { R: s.host.R, G: s.host.G() }); } modal(`<h2>Sair agora?</h2><p>${l ? 'A partida fica salva neste aparelho.' : 'Um bot assume o seu lugar.'}</p><div class="row"><button class="btn r" id="y">Sair</button><button class="btn p" data-x>Ficar</button></div>`); $('#y').onclick = quit; }; }

  // ---------- Partida! ----------
  (async () => {
    if (document.fonts?.load) {
      const fontes = Promise.all([document.fonts.load('40px "Lilita One"', 'Rolê'), document.fonts.load('16px "Nunito Sans"')]);
      await Promise.race([fontes.catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
    }
    await N.ready;
    try { stage = new Stage($('#c'), $('#floats'), set.q); }
    catch (e) {
      console.error(e);
      $('#boot i').hidden = true;
      $('#bootmsg').innerHTML = 'O jogo precisa de WebGL 2 para abrir o 3D. Feche outras abas, atualize o navegador e tente novamente.<button class="btn p">Tentar de novo</button>';
      $('#bootmsg button').onclick = () => location.reload();
      return;
    }
    if (root.ResizeObserver) {
      const tamanho = new ResizeObserver(() => { if (screen === 'home') menuW(); });
      tamanho.observe($('#home .sheet'));
    }
    addEventListener('online', () => {
      if (screen === 'home') getNet().then(n => { $('#bRank').hidden = n?.kind !== 'ws'; });
    });
    home(); root.RM = { stage, get ses() { return ses; }, get V() { return V; }, get F() { return F; }, settle, get run() { return run; }, get view() { return view; }, REG, set }; requestAnimationFrame(() => { const b = $('#boot'); b.style.opacity = 0; setTimeout(() => b.remove(), 450); }); getNet(); { const m = /[?&]sala=([a-z]{5})\b/i.exec(location.search); if (m) { try { history.replaceState(null, '', location.pathname); } catch (e) { } named(() => joinRoom(m[1])); } }
    addEventListener('resize', () => { if (screen === 'home') menuW(); else if (screen === 'dress') { menuW(); stage.sideN = stage.sideW; } else if (screen === 'game') { hud(); medir(); } }); document.addEventListener('visibilitychange', () => { if (!document.hidden && screen === 'game' && ses && ses.G) { V = null; gk = ''; onState(); } });
    addEventListener('keydown', e => { if (e.target.matches && e.target.matches('input,select')) return; if (e.code === 'Space' && $('#roll') && !$('#mg') && ov.hidden && document.activeElement !== $('#roll')) { e.preventDefault(); $('#roll').click(); } });
  })();
})(self);
