/* Rolê — conta simples e ranking (telas). O servidor guarda e pontua: ver contas.js. */
(function (root) {
  'use strict';
  root.RMConta = K => {
    const { $, $$, ic, av, esc, modal, hide, toast, N, set, save, REG, ORDER, press } = K, st = N.store; let cu = null, per = 'sem', jogo = '', vez = 0;
    const ficha = () => (st.get('rm_conta') || {}).t || '', nome = () => ficha() ? (st.get('rm_conta') || {}).n || '' : '';
    async function api(u, b, lento) {
      let r, j; const h = { ...(ficha() ? { authorization: 'Bearer ' + ficha() } : {}), ...(b ? { 'content-type': 'application/json' } : {}) };
      try { r = await fetch('api/' + u, { method: b ? 'POST' : 'GET', headers: h, cache: 'no-store', ...(b ? { body: JSON.stringify(b) } : {}) }); j = await r.json(); } catch (e) { throw new Error('Sem conexão com o servidor.'); }
      if (r.status === 401 && ficha() && u !== 'conta/entrar') { st.set('rm_conta', null); cu = null; } if (!r.ok) throw Object.assign(new Error(j.err || 'Não deu certo.'), { c: r.status }); return j;
    }
    const visual = () => ({ t: set.me.t, k: set.me.k, c: set.me.c }), manda = () => { if (ficha()) api('conta/visual', { p: visual() }).catch(() => { }); };
    const dentro = (r, novo) => { st.set('rm_conta', { t: r.t, n: r.u.n }); cu = r.u; set.me = novo ? { ...set.me, n: r.u.n } : { n: r.u.n, c: r.u.l.c, t: r.u.l.t, k: r.u.l.k }; save(); };
    const tela = (t, volta) => { const s = $('#screen'); $('#home').hidden = true; s.hidden = false; s.className = 'full'; s.innerHTML = `<div class="hd"><button class="ib" id="bk" aria-label="Voltar">${ic('arrow-left')}</button><h2>${t}</h2></div><div class="bd" id="cb"></div>`; $('#bk').onclick = volta; return $('#cb'); };
    const pt = n => n + (n === 1 ? ' ponto' : ' pontos'), vit = r => `${r.v} ${r.v === 1 ? 'vitória' : 'vitórias'} em ${r.j} ${r.j === 1 ? 'partida' : 'partidas'}`;

    // ---------- Entrar e criar ----------
    function entrar(volta, criar = 1, n0) {
      K.tela('conta'); const b = tela(criar ? 'Criar conta' : 'Entrar', volta), ap = n0 != null ? n0 : set.me.n;
      b.innerHTML = `<div class="seg" id="cm"><button data-v="1" aria-pressed="${!!criar}">Criar conta</button><button data-v="0" aria-pressed="${!criar}">Já tenho</button></div><form class="cta" id="cf"><label>Apelido<input class="in" id="cn" name="username" maxlength="16" autocomplete="username" autocapitalize="words" value="${esc(ap)}" required></label><label>Senha<span class="snh"><input class="in" id="cs" name="password" type="password" maxlength="72" autocomplete="${criar ? 'new-password' : 'current-password'}" required><button type="button" class="ib" id="cv" aria-label="Mostrar a senha" aria-pressed="false">${ic('eye')}</button></span></label><p class="erro" id="ce" role="alert" hidden></p><button class="btn p" id="cg">${criar ? 'Criar conta' : 'Entrar'}</button></form><p class="note">${criar ? 'A conta guarda seu boneco e seus pontos no ranking. Não pedimos e-mail, então anote a senha: sem ela, só quem cuida do site consegue trocar.' : 'Esqueceu a senha? Peça uma nova a quem cuida do site.'}</p>`;
      $$('#cm button').forEach(x => { x.onclick = () => entrar(volta, +x.dataset.v, $('#cn').value); }); $('#cv').onclick = e => { const i = $('#cs'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; e.currentTarget.setAttribute('aria-pressed', v); e.currentTarget.innerHTML = ic(v ? 'eye-slash' : 'eye'); };
      const erro = m => { const e = $('#ce'); if (e) { e.textContent = m; e.hidden = !m; } };
      $('#cf').onsubmit = async e => { e.preventDefault(); const n = $('#cn').value.trim(), s = $('#cs').value, g = $('#cg'); if (criar && s.length < 6) return erro('A senha precisa de 6 letras ou números, no mínimo.'); erro(''); g.disabled = true; try { dentro(await api(criar ? 'conta/criar' : 'conta/entrar', { n, s, p: visual() }), criar); toast(criar ? 'Conta criada!' : 'Olá de volta, ' + cu.n + '!'); volta(); } catch (x) { erro(x.message); if (g.isConnected) g.disabled = false; } };
    }

    // ---------- Minha conta ----------
    function minha(volta) {
      modal(`<div class="st">${av(set.me)}<div><h2>${esc(nome())}</h2><p class="note">${cu ? `${pt(cu.p)}, ${vit(cu)}` : ''}</p></div></div><button class="btn" id="c1">${ic('key')}Trocar a senha</button><button class="btn" id="c2">${ic('sign-out')}Sair da conta</button><button class="btn s" id="c3">${ic('trash')}Apagar a conta</button><button class="btn p" data-x>Fechar</button>`, { nofocus: 1 });
      $('#c1').onclick = () => senha(volta); $('#c2').onclick = async () => { await api('conta/sair', {}).catch(() => { }); st.set('rm_conta', null); cu = null; hide(); toast('Você saiu da conta.'); volta(); }; $('#c3').onclick = () => apagar(volta);
    }
    const pede = (t, txt, campos, bt, cls, f) => { modal(`<h2>${t}</h2>${txt ? `<p>${txt}</p>` : ''}<form class="cta" id="cf">${campos.map(([id, l, ac]) => `<label>${l}<input class="in" id="${id}" type="password" maxlength="72" autocomplete="${ac}" required></label>`).join('')}<p class="erro" id="ce" role="alert" hidden></p><button class="btn ${cls}" id="cg">${bt}</button><button type="button" class="btn s" data-x>Cancelar</button></form>`); $('#cf').onsubmit = async e => { e.preventDefault(); const g = $('#cg'), er = $('#ce'); er.hidden = true; g.disabled = true; try { await f(); } catch (x) { er.textContent = x.message; er.hidden = false; g.disabled = false; } }; };
    const senha = volta => pede('Trocar a senha', 'Os outros aparelhos saem da conta.', [['s1', 'Senha atual', 'current-password'], ['s2', 'Senha nova', 'new-password']], 'Trocar', 'p', async () => { const r = await api('conta/senha', { s: $('#s1').value, nova: $('#s2').value }); st.set('rm_conta', { t: r.t, n: r.u.n }); cu = r.u; hide(); toast('Senha trocada.'); volta(); });
    const apagar = volta => pede('Apagar a conta?', 'Seus pontos somem do ranking e não dá para desfazer.', [['s1', 'Confirme com a senha', 'current-password']], 'Apagar para sempre', 'r', async () => { await api('conta/apagar', { s: $('#s1').value }); st.set('rm_conta', null); cu = null; hide(); toast('Conta apagada.'); volta(); });

    // ---------- Ranking ----------
    const linha = (r, eu) => `<div class="${eu ? 'eu' : ''}"><em>${r.o}</em>${av(r.l)}<b>${esc(r.n)}<small>${vit(r)}</small></b><span>${r.p}</span></div>`;
    function ranking(volta) {
      K.tela('ranking'); const b = tela('Ranking', volta), eu = () => ranking(volta);
      b.innerHTML = `<div id="cq"></div><div class="seg" id="rp">${[['sem', 'Esta semana'], ['tudo', 'Desde sempre']].map(([k, t]) => `<button data-v="${k}" aria-pressed="${k === per}">${t}</button>`).join('')}</div><select class="in" id="rg" aria-label="Jogo"><option value="">Todos os jogos</option>${ORDER.map(g => `<option value="${g}" ${g === jogo ? 'selected' : ''}>${REG[g].n}</option>`).join('')}</select><div class="rk rkg" id="rl" aria-live="polite"></div><p class="note">Vale partida online entre pessoas com conta: 3 pontos por pessoa que você vencer e 1 por jogar até o fim. Robôs não contam. A semana começa na segunda.</p>`;
      const quem = () => { const q = $('#cq'); if (!q) return; const h = ficha() ? `<button class="me cq" id="cx">${av(set.me)}<span style="flex:1"><b>${esc(nome())}</b><small>${cu ? `${pt(cu.p)} no total` : 'Minha conta'}</small></span>${ic('gear-six')}</button>` : `<div class="cq cv"><p><b>Entre no ranking.</b> Crie uma conta com apelido e senha.</p><div class="row"><button class="btn p" id="c5">Criar conta</button><button class="btn" id="c6">Entrar</button></div></div>`; if (q._h === h) return; q._h = h; q.innerHTML = h; if ($('#cx')) $('#cx').onclick = () => minha(eu); if ($('#c5')) { $('#c5').onclick = () => entrar(eu, 1); $('#c6').onclick = () => entrar(eu, 0); } };
      const lista = async () => { const v = ++vez, l = $('#rl'); l.innerHTML = '<p class="note">Carregando…</p>'; try { const r = await api(`ranking?p=${per}&g=${jogo}`); if (v !== vez || !l.isConnected) return; const m = nome(); l.innerHTML = r.l.length ? r.l.map(x => linha(x, x.n === m)).join('') + (r.eu && !r.l.some(x => x.n === m) ? linha(r.eu, 1) : '') : `<p class="vaz">${ic('trophy')}Ninguém pontuou ${per === 'sem' ? 'nesta semana' : 'ainda'}${jogo ? ' em ' + REG[jogo].n : ''}. Chame alguém para uma sala online.</p>`; } catch (e) { if (v === vez && l.isConnected) l.innerHTML = `<p class="note">${esc(e.message)}</p>`; } };
      $$('#rp button').forEach(x => { x.onclick = () => { per = x.dataset.v; press($('#rp'), x); lista(); }; }); $('#rg').onchange = e => { jogo = e.target.value; lista(); }; quem(); lista(); atualiza().then(quem);
    }
    async function atualiza() { if (!ficha()) return; try { const r = await api('conta'); cu = r.u; } catch (e) { if (e.c === 401) toast('Entre de novo na sua conta.'); } }
    return { ficha, nome, entrar, ranking, manda, pt };
  };
})(self);
