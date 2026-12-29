/* Campeonato da sala. O rascunho só vive durante a configuração desta sala. */
(function (root) {
  'use strict';
  const style = document.createElement('style');
  style.textContent = `
.vc,.vc-stack{display:grid;gap:10px;align-content:start}
.vc{gap:15px;overflow-wrap:anywhere;line-height:1.3}
.vc-head,.vc-line,.vc-player,.vc-side,.vc-name,.vc-result,.vc-actions,.vc-btn,.vc-logo,.vc-tags,.vc-tag{display:flex;align-items:center;gap:8px}
.vc-head{padding:12px;border-radius:18px;background:#fff3c7;gap:12px}
.vc-logo{width:44px;height:44px;background:var(--sun);box-shadow:0 3px 0 var(--sun2);justify-content:center;border-radius:14px;flex:none;color:#6c3907;font-size:23px;transform:rotate(-6deg)}
.vc-head>label,.vc-grow{flex:1}
.vc-head>label{display:grid;gap:4px;font-size:14px;font-weight:800}
.vc-head .in{border-color:#eacc77}
.vc-head strong,.vc-label{display:block;font:20px/1.12 var(--d)}
.vc small{color:var(--mut);display:block;font-size:14px}
.vc-line{justify-content:space-between;flex-wrap:wrap}
.vc-line>b{font-size:15px;font-weight:800}
.vc .seg button,.vc-btn{display:flex;align-items:center;justify-content:center;gap:6px}
.vc .seg button{padding:4px 6px}
.vc-btn{background:var(--soft);border-radius:11px;min-height:42px;min-width:42px;padding:6px 10px;font-weight:800;font-size:14px}
.vc-btn:active{transform:translateY(1px)}
.vc-btn:disabled{opacity:.32;cursor:default}
.vc-btn.vc-cut{color:#b52537}
.vc .vc-modes{grid-template-columns:repeat(2,1fr)}
.vc .vc-nt{grid-template-columns:repeat(3,44px)}
.vc-names{display:grid;gap:8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,208px),1fr))}
.vc-name{border:2px solid var(--line);border-radius:12px;overflow:hidden;gap:0}
.vc-name .in{border:0;border-radius:0}
.vc-name:focus-within{outline:3px solid #1f7ae0;outline-offset:1px}
.vc-name .in:focus{outline:none}
.vc-team,.vc-num{display:inline-flex;align-items:center;justify-content:center;color:white;background:var(--tc);font:17px var(--d);width:31px;height:31px;flex:none;border-radius:10px}
.vc-name .vc-team{height:46px;width:38px;border-radius:0}
.vc-player{font-weight:800;font-size:15px}
.vc-player .av,.vc-result .av{height:34px;width:34px;border-radius:11px;flex:none}
.vc-player>b{flex:1}
.vc-player select{width:48%;border-left:6px solid var(--tc)}
.vc-actions{gap:6px;flex-wrap:wrap}
.vc-actions>button{flex:1;padding:6px;white-space:nowrap}
.vc-actions .vc-cut{white-space:normal;flex:2}
.vc-actions .i,.vc-btn .i{width:18px;height:18px}
.vc-note{font-size:14px;line-height:1.35;color:var(--mut)}
.vc-step{background:var(--soft);border-radius:15px;display:grid;align-items:center;grid-template-columns:auto minmax(0,1fr) 92px auto;padding:7px;gap:5px 7px}
.vc-step .vc-num{width:36px;height:42px;flex-direction:column;font:13px var(--d);gap:1px}
.vc-step .vc-num svg{width:19px;height:19px}
.vc-step .in,.vc-player .in{padding:6px 4px;min-height:44px}
.vc-side{gap:3px}
.vc-side .vc-btn{background:#fff;padding:0}
.vc-step small{grid-column:2/-1}
.vc-step.vc-over{box-shadow:inset 0 0 0 2px #d8424d}
.vc-add{background:#e4f6ed;color:#096136;min-height:45px}
.vc-warn{display:flex;align-items:flex-start;font-size:14px;gap:7px;color:#784606;background:#fff4d7;padding:10px;border-radius:12px}
.vc-warn.vc-error{background:#ffeaeb;color:#a11d30}
.vc-rule{border-radius:13px;background:var(--soft);padding:0 11px;font-size:14px}
.vc summary{cursor:pointer}
.vc-rule>summary{font-weight:800;padding:12px 0}
.vc-rule .vc-stack{padding:0 0 12px}
.vc-tags{flex-wrap:wrap;gap:6px}
.vc-tag{font-weight:800;font-size:14px;max-width:100%;line-height:1.2;gap:5px;border:1px solid var(--line);border-radius:11px;padding:5px 7px}
.vc-tag>b,.vc-game>svg{color:var(--tc)}
.vc-tag.on{border-color:var(--tc);box-shadow:inset 0 0 0 1px var(--tc)}
.vc-tag .vc-team{width:23px;height:23px;font-size:14px;border-radius:7px}
.vc-next{position:sticky;bottom:-17px;background:white;padding:7px 0 6px;display:flex;align-items:center;gap:8px}
.vc-next>:first-child{flex:1}
.vc-next>.btn{font-size:16px;padding:6px 10px;min-height:44px}
.vc-next .note{font-size:13px}
.vc-score{gap:8px;font-size:14px;font-variant-numeric:tabular-nums}
.vc-score .vc-head{gap:9px}
.vc-score .vc-logo{height:37px;width:37px;font-size:20px}
.vc-score .vc-head strong{font-size:19px}
.vc-score .vc-head small{color:#765019}
.vc-rank{background:var(--soft);border-radius:12px}
.vc-rank.vc-lead{background:#fff4cc}
.vc-result{gap:6px;padding:7px 8px;list-style:none;min-height:48px}
.vc-result::-webkit-details-marker{display:none}
.vc-result::after{content:'▾';color:var(--mut);font-size:16px}
.vc-rank[open]>.vc-result::after{transform:rotate(180deg)}
.vc-result b{font-size:15px}
.vc-result .vc-pos{font:16px var(--d);min-width:20px;color:var(--mut)}
.vc-result strong{text-align:right;font:18px/1.1 var(--d);flex:none}
.vc-result strong small{font:800 13px/1.15 "Nunito Sans",sans-serif;color:#0c7442}
.vc-result .vc-grow small{font-size:13px;font-weight:600}
.vc-game{display:flex;gap:6px;align-items:center;padding:8px 10px;border-top:1px solid #2b1a2e17}
.vc-game b{margin-left:auto;white-space:nowrap}
@media(max-width:610px){
.vc-step{grid-template-columns:36px minmax(0,1fr) 88px;gap:5px}
.vc-step small{grid-column:1/3;grid-row:2;align-self:center;padding-left:4px;max-width:calc(100% - 42px)}
.vc-side{grid-row:2;grid-column:2/4;justify-self:end}
.vc-head{padding:10px;gap:9px}
.vc-head .in{padding:5px 8px}
}
@media(max-width:370px){
.vc .vc-actions .vc-btn{font-size:13px;gap:4px}
.vc-step{grid-template-columns:31px minmax(0,1fr) 79px}
.vc-step .vc-num{width:31px}
.vc-step .in{padding:6px 1px}
.vc-step small{max-width:calc(100% - 48px);font-size:13px}
.vc-score .vc-result .av,.vc-score .vc-team{height:29px;width:29px}
.vc-player select{width:50%}
}
`;
  document.head.appendChild(style);

  const colors = ['#c2410c', '#0f766e', '#6d28d9', '#a16207'];
  const defaults = ['Coral', 'Turquesa', 'Violeta', 'Ouro'];
  const nome = 'Copa da Turma', max = 8;
  const flag = i => `<span class="vc-team" style="--tc:${colors[i]}">${'ABCD'[i]}</span>`;
  const opt = (v, text, selected, disabled) => `<option value="${v}"${v === selected ? ' selected' : ''}${disabled ? ' disabled' : ''}>${text}</option>`;
  const pts = x => String(x || 0).replace('.', ',') + (x === 1 ? ' pt' : ' pts');
  const teamName = (d, i) => d.nomes[i].trim() || defaults[i];
  const count = n => n + (n === 1 ? ' etapa' : ' etapas');
  const player = q => JSON.stringify([q.id, q.c]);
  const presets = { festa: ['quiz', 'pane', 'party'], acao: ['neon', 'mira', 'briga'] };
  const key = cup => cup && JSON.stringify([cup.custom, cup.nome, cup.l, cup.v, cup.nt, cup.nomes]);
  let draft = null;

  function assign(d, r, reset) {
    const teams = new Map(), sizes = Array(d.nt).fill(0);
    if (!reset) for (const q of r.seats) {
      const id = player(q), t = d.teams.get(id);
      if (t >= 0 && t < d.nt) { teams.set(id, t); sizes[t]++; }
    }
    for (const q of r.seats) {
      const id = player(q);
      if (teams.has(id)) continue;
      const t = sizes.indexOf(Math.min(...sizes));
      teams.set(id, t); sizes[t]++;
    }
    d.teams = teams;
  }
  function prepare(r, A) {
    const c = r.cup, saved = c && c.custom;
    if (!draft || draft.session !== A.session || draft.key !== key(c)) {
      const games = [r.g, 'briga', 'party', 'quiz'].filter((g, i, a) => a.indexOf(g) === i && A.REG[g].max >= r.seats.length);
      const l = c ? c.l : games.slice(0, 3);
      draft = {
        session: A.session, key: key(c), nome: saved ? c.nome : nome, nt: saved ? c.nt : 0,
        nomes: defaults.map((x, i) => saved && c.nomes[i] || x),
        teams: new Map(r.seats.map(q => [player(q), q.eq])),
        rounds: l.map((g, i) => ({ g, v: saved ? c.v[i] : 10 })),
      };
    }
    if (draft.nt) assign(draft, r);
    return draft;
  }
  function rules() {
    return `<details class="vc-rule"><summary>Como os pontos são distribuídos?</summary>
      <div class="vc-stack"><p>O 1º lugar leva o valor da etapa. O 2º recebe 60%, o 3º recebe 40% e o 4º e o 5º recebem 20% cada. Os demais ficam sem pontos.</p>
      <p>Em uma etapa de 10 pontos, a ordem fica em 10, 6, 4, 2 e 2. Se o jogo terminar empatado, todos ganham 40%.</p>
      <p>Nos cooperativos, a turma toda recebe o valor da etapa se vencer. Se perder, ninguém pontua.</p>
      <p>Quando o próprio jogo divide os participantes em times, o time vencedor recebe 100% e os demais, 20%. Em caso de empate, todos recebem 40%.</p>
      <p>Em equipes, vale a média dos pontos dos integrantes. Com dois times de mesmo tamanho, os jogos compatíveis colocam as equipes frente a frente.</p></div></details>`;
  }
  function limits(d, r) {
    const { min, max, par } = root.RMCopa.limites({ nt: d.nt, l: d.rounds.map(x => x.g) });
    let error = '', hint = '';
    if (r.seats.length > max) error = `A sala tem ${r.seats.length} jogadores. Troque as etapas marcadas ou reduza a sala para ${max} pessoas.`;
    else if (min > max) error = `Você precisa de ${min} jogadores, mas há etapas para até ${max}. Troque as etapas marcadas ou reduza o número de equipes.`;
    else if (r.seats.length < min) hint = `Pode salvar agora. Antes de começar, complete a sala com pelo menos ${min} jogadores.`;
    else if (par && r.seats.length % 2) hint = 'O Truco precisa de um número par de jogadores. Ajuste a sala antes de começar.';
    else if (d.nt > new Set(d.teams.values()).size) hint = 'Há equipes sem jogadores. Distribua os participantes ou convide mais gente antes de começar.';
    return { min, max, error, hint };
  }
  function teams(d, r, A) {
    const { ic, esc, av } = A;
    return `<div class="vc-stack">
      <div class="vc-line"><b>Equipes</b><div class="seg vc-nt">${[2, 3, 4].map(i => `<button data-nt="${i}" aria-pressed="${d.nt === i}">${i}</button>`).join('')}</div></div>
      <div class="vc-names">${d.nomes.slice(0, d.nt).map((s, i) => `<label class="vc-name">${flag(i)}<input class="in" id="vc-name-${i}" data-team-name="${i}" aria-label="Nome da equipe ${'ABCD'[i]}" value="${esc(s)}" placeholder="${defaults[i]}" maxlength="16"></label>`).join('')}</div>
      <div class="vc-line"><b>Quem joga com quem</b><button class="vc-btn" data-vc="balance">${ic('arrows-left-right')}Equilibrar</button></div>
      ${r.seats.map((q, i) => {
        const t = d.teams.get(player(q));
        return `<label class="vc-player">${av(q)}<b>${esc(q.n)}</b><select class="in" style="--tc:${colors[t]}" data-assign="${i}" aria-label="Equipe de ${esc(q.n)}">${Array.from({ length: d.nt }, (_, j) => opt(j, 'ABCD'[j] + ' · ' + esc(teamName(d, j)), t)).join('')}</select></label>`;
      }).join('')}
      <small>Vale a média de pontos dos integrantes de cada equipe.</small></div>`;
  }
  function editor(d, r, A) {
    const { ic, esc, REG, SEC } = A, n = r.seats.length, { min, max: cap, error, hint } = limits(d, r);
    const btn = (k, label, icon, disabled) => `<button class="vc-btn${k === 'del' ? ' vc-cut' : ''}" data-vc="${k}" aria-label="${label}" title="${label}" ${disabled ? 'disabled' : ''}>${ic(icon)}</button>`;
    const steps = d.rounds.map(({ g, v }, i) => {
      const e = REG[g], over = e.max < Math.max(n, min);
      const options = SEC.map(([group, games]) => `<optgroup label="${esc(group)}">${games.map(id => {
        const q = REG[id], disabled = q.max < n;
        return opt(id, esc(q.n) + (disabled ? ` (até ${q.max})` : ''), g, disabled && id !== g);
      }).join('')}</optgroup>`).join('');
      const points = Array.from({ length: 10 }, (_, j) => opt((j + 1) * 5, pts((j + 1) * 5), v)).join('');
      return `<div class="vc-step${over ? ' vc-over' : ''}" data-step="${i}">
        <span class="vc-num" style="--tc:${e.col}">${ic(e.ic)}${i + 1}ª</span>
        <select class="in" id="vc-g-${i}" aria-label="Jogo da etapa ${i + 1}" data-game="${i}">${options}</select>
        <select class="in" id="vc-v-${i}" aria-label="Pontos da etapa ${i + 1}" data-pts="${i}">${points}</select>
        <div class="vc-side">${btn('up', 'Subir etapa ' + (i + 1), 'arrow-fat-up', i === 0)}${btn('down', 'Descer etapa ' + (i + 1), 'arrow-fat-down', i + 1 === d.rounds.length)}${btn('del', 'Excluir etapa ' + (i + 1), 'trash', d.rounds.length === 1)}</div>
        <small>${e.min === e.max ? e.min : e.min + ' a ' + e.max} jogadores${e.coop ? ' · Cooperativo' : e.par ? ' · Número par' : ''}</small>
      </div>`;
    }).join('');
    return `<div class="vc-head"><span class="vc-logo">${ic('trophy')}</span><label>Nome do campeonato<input id="vc-title" class="in" maxlength="24" placeholder="${nome}" value="${esc(d.nome)}"></label></div>
      <div class="seg vc-modes"><button data-nt="0" aria-pressed="${!d.nt}">${ic('user')}Individual</button><button data-nt="${d.nt || 2}" aria-pressed="${!!d.nt}">${ic('users-three')}Em equipes</button></div>
      ${d.nt ? teams(d, r, A) : ''}
      <div class="vc-stack">
        <div class="vc-line"><span class="vc-label">Etapas</span><b>${d.rounds.length} de ${max} · ${pts(d.rounds.reduce((s, x) => s + x.v, 0))}</b></div>
        <div class="vc-actions"><button class="vc-btn" data-vc="random">${ic('dice-five')}Sortear</button><button class="vc-btn" data-vc="acao">${ic('sword')}Ação</button><button class="vc-btn" data-vc="festa">${ic('sparkle')}Festa</button></div>
        <small>Escolha os jogos na ordem que quiser. Cada valor é o prêmio do 1º lugar.</small>
        ${steps}
        ${d.rounds.length < max ? `<button class="vc-add vc-btn" data-vc="add">${ic('plus')}Adicionar etapa</button>` : ''}
        ${error || hint ? `<div role="status" class="vc-warn${error ? ' vc-error' : ''}">${ic('warning')}<span>${error || hint}</span></div>` : `<small>Campeonato para ${min === cap ? min : min + ' a ' + cap} jogadores.</small>`}
      </div>
      ${rules()}`;
  }
  const cancel = '<button class="vc-btn vc-cut" data-cup="0">Cancelar campeonato</button>';
  function form(r, own, A) {
    if (!own || r.cup?.i > 0) {
      const c = r.cup;
      return (c?.custom ? resumo(r, own, A) : '<p class="note">O anfitrião pode montar o campeonato nesta aba.</p>') +
        '<div class="vc-stack">' + r.seats.map(q => `<div class="vc-player">${A.av(q)}<b>${A.esc(q.n)}</b>${c?.nt ? flag(q.eq) + A.esc(c.nomes[q.eq]) : ''}</div>`).join('') + '</div>';
    }
    return `<div class="vc" id="vc-editor">${editor(prepare(r, A), r, A)}</div>${r.cup ? cancel : ''}`;
  }
  function bind(r, own, A, el) {
    if (!own) return;
    const go = el.querySelector('#go'), box = el.querySelector('#vc-editor');
    if (!go) return;
    if (!box) { go.textContent = 'Voltar aos jogadores'; go.onclick = A.back; return; }
    const d = draft;
    const refresh = focus => {
      const open = box.querySelector('details')?.open;
      box.innerHTML = editor(d, r, A);
      box.querySelector('details').open = !!open;
      if (focus) box.querySelector(focus)?.focus({ preventScroll: true });
    };
    const pickGame = used => {
      const seats = Math.max(2, d.nt, r.seats.length);
      const ids = A.SEC.flatMap(x => x[1]).filter(id => {
        const e = A.REG[id];
        return e.min <= seats && seats <= e.max && !(e.par && seats % 2);
      });
      const fresh = ids.filter(id => !used.includes(id));
      const pool = fresh.length ? fresh : ids;
      return pool[Math.floor(Math.random() * pool.length)];
    };
    box.oninput = ({ target: t }) => {
      if (t.id === 'vc-title') d.nome = t.value;
      if (t.dataset.teamName != null) {
        const i = +t.dataset.teamName;
        d.nomes[i] = t.value;
        for (const select of box.querySelectorAll('[data-assign]')) select.options[i].textContent = 'ABCD'[i] + ' · ' + teamName(d, i);
      }
    };
    box.onchange = ({ target: t }) => {
      const { game, pts, assign } = t.dataset;
      if (game != null) d.rounds[+game].g = t.value;
      else if (pts != null) d.rounds[+pts].v = +t.value;
      else if (assign != null) d.teams.set(player(r.seats[+assign]), +t.value);
      else return;
      refresh(t.id ? '#' + t.id : `[data-assign="${assign}"]`);
    };
    box.onclick = e => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const { vc, nt } = b.dataset, i = +b.closest('[data-step]')?.dataset.step;
      let focus;
      if (nt != null) {
        if (d.nt === +nt) return;
        d.nt = +nt;
        if (d.nt) assign(d, r, true);
      } else if (vc === 'balance') assign(d, r, true);
      else if (vc === 'random') {
        const used = [];
        for (const x of d.rounds) { x.g = pickGame(used); used.push(x.g); }
      } else if (presets[vc]) d.rounds = presets[vc].map((g, j) => ({ g, v: d.rounds[j]?.v || 10 }));
      else if (vc === 'add' && d.rounds.length < max) {
        d.rounds.push({ g: pickGame(d.rounds.map(x => x.g)), v: 10 });
        focus = '#vc-g-' + (d.rounds.length - 1);
      } else if (vc === 'del' && d.rounds.length > 1) d.rounds.splice(i, 1);
      else if (vc === 'up' || vc === 'down') {
        const j = i + (vc === 'up' ? -1 : 1);
        [d.rounds[i], d.rounds[j]] = [d.rounds[j], d.rounds[i]];
        focus = '#vc-g-' + j;
      } else return;
      refresh(focus);
      if (focus) box.querySelector(focus)?.closest('[data-step]')?.scrollIntoView({ block: 'nearest' });
    };
    el.querySelector('[data-cup="0"]')?.addEventListener('click', () => { draft = null; }, { capture: true });
    go.onclick = () => {
      const { error } = limits(d, r);
      if (error) {
        box.querySelector('.vc-over')?.scrollIntoView({ block: 'center' });
        return A.toast(error);
      }
      draft = null;
      A.save({
        custom: 1, nome: d.nome.trim().slice(0, 24) || nome, nt: d.nt,
        l: d.rounds.map(x => x.g), v: d.rounds.map(x => x.v),
        nomes: Array.from({ length: d.nt }, (_, i) => teamName(d, i).slice(0, 16)),
        teams: r.seats.map(q => d.nt ? d.teams.get(player(q)) : -1),
      });
    };
  }

  function resumo(r, own, A) {
    const { ic, esc, REG } = A, c = r.cup;
    return `<div class="vc vc-stack">
      <div class="vc-head"><span class="vc-logo">${ic('trophy')}</span><div class="vc-grow"><strong>${esc(c.nome)}</strong><small>${count(c.l.length)} · ${pts(c.v.reduce((a, b) => a + b, 0))} · ${c.nt ? c.nt + ' equipes' : 'Individual'}</small></div></div>
      <div class="vc-tags">${c.l.map((g, i) => {
        const e = REG[g];
        return `<span class="vc-tag${i === c.i ? ' on' : ''}" style="--tc:${e.col}"><b>${ic(e.ic)}</b>${i + 1}. ${esc(e.n)} · ${pts(c.v[i])}</span>`;
      }).join('')}</div>
      ${c.nt ? `<div class="vc-tags">${c.nomes.map((s, i) => `<span class="vc-tag">${flag(i)}${esc(s)}</span>`).join('')}</div>` : ''}
      ${own ? `<div class="vc-actions">${c.i === 0 ? '<button class="vc-btn" data-tab="Campeonato">Editar</button>' : ''}${cancel}</div>` : ''}
    </div>`;
  }

  function placar(r, A) {
    const { esc, ic, REG } = A, c = r.cup, last = c.i + 1 === c.l.length;
    const order = root.RMCopa.classificacao(r), winners = order.filter(q => q.pt === order[0].pt);
    const top = last ? (winners.length > 1 ? 'Empate' : 'Vitória') : `Etapa ${c.i + 1} de ${c.l.length}`;
    const list = rows => rows.map(q => {
      const pos = rows.findIndex(x => x.pt === q.pt) + 1;
      const face = q.p < 0 ? flag(q.eq) : A.av(r.seats[q.p]);
      const eq = q.p >= 0 && c.nt ? `<small>${esc(c.nomes[q.eq])}</small>` : '';
      return `<details class="vc-rank${pos === 1 ? ' vc-lead' : ''}">
        <summary class="vc-result"><span class="vc-pos">${pos}º</span>${face}<span class="vc-grow"><b>${esc(q.n)}</b>${eq}</span><strong>${pts(q.pt)}<small>+${pts(q.parciais[c.i])}</small></strong></summary>
        ${q.parciais.map((p, i) => {
          const e = REG[c.l[i]];
          return `<div class="vc-game" style="--tc:${e.col}">${ic(e.ic)}<span>${i + 1}. ${esc(e.n)}</span><b>${String(p).replace('.', ',')} / ${pts(c.v[i])}</b></div>`;
        }).join('')}
      </details>`;
    }).join('');
    return `<section class="vc vc-score">
      <div class="vc-head"><span class="vc-logo">${ic(last ? 'trophy' : 'medal')}</span><div class="vc-grow"><small>${esc(c.nome)} · ${top}</small>
        <strong>${last ? winners.map(q => esc(q.n)).join(' · ') : 'Classificação geral'}</strong></div></div>
      <small>${c.nt ? 'Média por equipe. ' : ''}Toque no nome para ver os pontos por etapa.</small>
      ${list(order)}
      ${c.nt ? `<details class="vc-rule"><summary>Classificação individual</summary><div class="vc-stack">${list(r.seats.map((q, p) => ({ ...q, p })).sort((a, b) => b.pt - a.pt))}</div></details>` : ''}
    </section>`;
  }
  root.RMCopaView = { form, bind, resumo, placar };
})(self);
