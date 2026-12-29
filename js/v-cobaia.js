/* Rolê — vista do Cobaias: o placar no galpão entre as provas e a abertura das arenas (f-arena.js). */
(function (root) {
  'use strict';
  const T = root.THREE, Sc = root.RMScenery, PS = root.RMPScene, MM = root.RMMini, AR = root.RMArena, { REG } = root.RMCore, { back: bk, ease } = root.RMStage, { VW, HOWTO, U } = root.RMViews, { pl, V3 } = U, { kit, glow } = AR.K;
  VW.cobaia = A => {
    const E = REG.cobaia, st = A.st; let V, tb, tk = [], col = [], lamp = [], ar = null, n, gap;
    const vid = () => V.cfg.mode === 'vidas', alt = p => vid() ? 0.7 : 0.5 + 2.7 * V.pl[p].pt / Math.max(14, ...V.pl.map(q => q.pt));
    const wipe = async f => { const w = document.createElement('div'); w.className = 'wipe'; document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('on')); await A.wait(260); try { f(); } finally { requestAnimationFrame(() => { w.classList.remove('on'); setTimeout(() => w.remove(), 320); }); } await A.wait(160); };
    const poe = now => { V.pl.forEach((q, p) => { const a = col[p].scale.y, b = alt(p), g = tk[p], out = q.out; lamp[p].forEach((m, i) => { m.visible = vid(); m.material = i < q.hp ? st._lOn || (st._lOn = glow('#ffd23f')) : st._lOff || (st._lOff = new T.MeshLambertMaterial({ color: '#3a3446' })); }); const set = h => { col[p].scale.y = Math.max(0.05, h); g.position.y = h + 0.02; }; g.visible = !out; if (now || Math.abs(a - b) < 0.01) return set(b); st.anim(700, u => set(a + (b - a) * bk(u))); }); st.shadow(); };
    const shut = () => { if (ar) { ar.close(); ar = null; } }, open = (S, m) => { if (ar && ar.m.sd === m.sd) return; shut(); try { ar = new AR.Arena(A, S, m, 'fabrica'); } catch (e) { console.error(e); ar = null; } };
    async function result(id, out) {
      const d = MM.DEF[id], w = ar && ar.w, um = d.cat === 'um', top = out[0], txt = p => { if (!w || d.kind === 'surv' && !d.score) return ''; const s = MM.live(w, p); return s === 'fora' ? '' : s; }, eq = out[1] && out[1][3] === 0; A.X.play('ev'); const me = out.find(r => A.isMine(r[0])); if (me && me[3] === 0 && !eq) st.confetti();
      await A.flash(`<div class="card gm"><h2>${um ? (out.filter(r => r[1] >= 1000).length > 1 ? 'Eles escaparam!' : A.esc(A.nm(top[0])) + ' venceu!') : eq ? 'Empate no topo' : A.esc(A.nm(top[0])) + ' sobreviveu melhor!'}</h2><p class="note">${d.n}</p><div class="rk">${out.map(([p, , v, k]) => `<div class="${A.isMine(p) ? 'eu' : ''}"><em>${k + 1}</em>${A.av(p)}<b>${A.esc(A.nm(p))}${txt(p) ? `<small>${txt(p)}</small>` : ''}</b><span>${vid() ? '' : `+${v} <small>pts</small>`}</span></div>`).join('')}</div></div>`, 3300);
      out.forEach(([p, , v]) => { V.pl[p].pt += v; }); if (ar) await wipe(shut); poe();
    }
    return {
      all: 1, bob: p => tk[p] ? [tk[p]] : [], unit: S => S.cfg.mode === 'vidas' ? '' : 'pts', free() { shut(); const w = document.querySelector('.wipe'); if (w) w.remove(); }, get arena() { return ar; },
      build(S) {
        V = S; n = S.pl.length; tk = []; col = []; lamp = []; tb = st.setTable(S.cfg, A.light(), 27, 19.5, { bare: 1, none: 1, skin: PS.SK.fabrica }); const bg = new T.Group(); tb.add(bg); PS.back('fabrica', bg, st, -4); gap = n > 5 ? 1.5 : 1.75; const W = n * gap + 1.4, cs = A.cols();
        kit(tb, k => { k.add(new T.RoundedBoxGeometry(W, 0.8, 3.4, 2, 0.15), '#39414f', 0, -0.42, 0).box(W - 0.3, 0.04, 3.1, '#6b7686', 0, -0.02, 0); const m = Math.round(W / 0.42); for (let i = 0; i < m; i++) k.box(W / m, 0.05, 0.26, i % 2 ? '#2b1a2e' : '#ffc928', (i - (m - 1) / 2) * W / m, 0.01, 1.55); k.box(W * 0.8, 2.3, 0.2, '#20252f', 0, 2.9, -2.6).box(W * 0.8 + 0.3, 0.16, 0.3, '#ffc928', 0, 5.2, -2.6).box(W * 0.8 + 0.3, 0.16, 0.3, '#ffc928', 0, 2.8, -2.6); for (const s of [-1, 1]) k.box(0.3, 5.4, 0.3, '#5c6675', s * W * 0.36, 0, -2.7); });
        S.pl.forEach((q, p) => { const x = (p - (n - 1) / 2) * gap, m = new T.Mesh(new T.CylinderGeometry(0.6, 0.66, 1, 24).translate(0, 0.5, 0), new T.MeshLambertMaterial({ color: cs[p] })); m.position.x = x; m.castShadow = m.receiveShadow = true; tb.add(m); col.push(m); const g = st.token(A.look(p), cs[p], 2.5, 0); g.position.set(x, 1, 0); g.m.rotation.y = 0.1; tb.add(g); tk.push(g); lamp.push(Array.from({ length: S.cfg.vid }, (_, i) => { const l = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), st.flat('#3a3446')); l.position.set(x + (i - (S.cfg.vid - 1) / 2) * 0.3, 0.16, 0.95); tb.add(l); return l; })); });
        st.tv = st.tvO = { t: [0, 2, 0], az: 0, pit: 0.24, w: W + 0.4, d: 2.4, h: 5, up: 1 };
      },
      sync(S, now) { V = S; if (ar && !(S.ph.m && S.ph.m.sd === ar.m.sd)) shut(); poe(now); if (ar) ar.S = S; },
      score: (S, p) => S.cfg.mode === 'vidas' ? `${S.pl[p].hp}${A.ic('heart')}` : String(S.tm ? E.soma(S, p) : S.pl[p].pt), hold: (S, p) => S.lp === p && S.cfg.mode === 'vinganca' ? A.ic('fire') : '', outT: 'fora',
      res: (S, p) => S.cfg.mode === 'vidas' ? (S.pl[p].out ? `saiu na prova ${S.pl[p].ot}` : pl(S.pl[p].hp, 'vida', 'vidas')) : pl(S.pl[p].pt, 'ponto', 'pontos'), roundName: S => S.cfg.mode === 'vidas' ? `Prova ${S.round}` : `Prova ${S.round} de ${S.R}`,
      async play(e) {
        const [, k, p, a] = e, X = A.X; if (k === 'rodada') { V.round = p; A.status(`Prova ${p}`, -1); X.play('turn'); return A.wait(850); } if (k === 'esc') { A.status(`${A.nm(p)} vai escolher a prova`, p); return A.wait(400); }
        if (k === 'sab') { X.play('alarme'); const s = E.SAB[p]; return A.ban(s[2], 'Sabotagem: ' + s[0], s[1], 1500); } if (k === 'br') { const S = A.now(), m = S && S.ph.m; if (m && !(ar && ar.m.sd === m.sd)) await wipe(() => open(S, m)); return; } if (k === 'mg') { if (ar) ar.start(); return; }
        if (k === 'mgr') return result(p, a); if (k === 'vida') { p.forEach(q => { V.pl[q].hp--; st.float({ v: tk[q].position.clone().setY(tk[q].position.y + 2) }, '−1 vida', 'dn'); const g = tk[q].m; st.anim(500, u => { g.rotation.z = Math.sin(u * 22) * 0.3 * (1 - u); }); }); X.play('bad'); poe(); return A.wait(1050); }
        if (k === 'fora') { X.play('boom'); const g = tk[p], c = col[p]; st.float({ v: g.position.clone().setY(3.4) }, 'Descartado!', 'dn'); await st.anim(760, u => { g.position.y = 0.7 - ease(u) * 5; c.scale.y = Math.max(0.02, 0.7 * (1 - u)); }); V.pl[p].out = 1; g.visible = false; return; }
      },
      after() { poe(); },
      live(S, h) {
        if (h.k !== 'br' && h.k !== 'mg') { if (ar) shut(); return false; } open(S, h.m); if (!ar) return false; ar.S = S; const m = A.mine(), z = m.length && A.seat(m[0]).afk; let b = ar.box.querySelector('.bk'); if (z && !b) { b = document.createElement('button'); b.className = 'btn p s bk'; b.textContent = 'Voltei'; b.onclick = () => { A.back(); b.remove(); }; ar.box.appendChild(b); } else if (!z && b) b.remove();
        if (h.k === 'br') { if (!ar.bf) ar.brief(L => L.forEach(p => A.act({ t: 'ok', p }))); ar.ready(h); } else ar.start(); return true;
      },
      ask(S, h, p) {
        let sb = 'turbo'; const pan = () => { A.panel(A.head(p, A.mine().length > 1 ? A.nm(p) + ', vingue-se' : 'Hora da vingança', 'Escolha a sabotagem e depois a próxima prova.') + `<div class="seg sbt">${Object.entries(E.SAB).map(([k, s]) => `<button data-s="${k}" aria-pressed="${k === sb}">${A.ic(s[2])}${s[0]}</button>`).join('')}</div><p class="note">${E.SAB[sb][1]}</p><div class="vt">${h.o.map((g, i) => `<button data-c="${i}" ${sb === 'espelho' && !E.alav(g) ? 'class="no"' : ''}>${A.ic(MM.DEF[g].ic)}<b>${MM.DEF[g].n}</b></button>`).join('')}</div>`); A.$$('.sbt button').forEach(b => { b.onclick = () => { sb = b.dataset.s; A.X.play('tap'); pan(); }; }); A.$$('.vt button').forEach(b => { b.onclick = () => { const g = h.o[+b.dataset.c]; if (sb === 'espelho' && !E.alav(g)) return A.toast('Nessa prova não há alavanca: escolha outra sabotagem.'); A.X.play('tap'); A.act({ t: 'esc', c: +b.dataset.c, sb, p }); A.done('Preparando a prova'); }; }); A.fit(); }; pan();
      },
      idle: () => 'está planejando a vingança',
    };
  };
  HOWTO.cobaia = [['factory', 'Você é a cobaia', 'Cada prova dura menos de um minuto e tem uma regra só. Errou, a máquina não perdoa.'], ['game-controller', 'Controles', 'No celular, alavanca à esquerda e botões à direita. Algumas provas são só tocar ou segurar. No teclado: WASD ou setas, Espaço e E.'], ['trophy', 'Pontos ou vidas', 'No Turno completo, a colocação dá pontos. No Último vivo, quem fica em último perde uma vida.'], ['fire', 'Sabotagem', 'Turbo, apagão ou controle espelhado. Na Vingança, quem ficou por último escolhe.']];
})(self);
