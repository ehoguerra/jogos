/* Rolê — minijogos dos desafios. Cada um devolve de 0 a 1000 pontos. */
(function (root) {
  'use strict';
  const M = root.RMMaps, X = root.RMSfx; const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rng = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; const wait = ms => new Promise(r => setTimeout(r, ms));
  const INFO = {
    quiz: ['Pergunta relâmpago', 'Acerte. Quanto mais rápido, mais pontos.'], reflexo: ['Reflexo', 'Toque assim que o painel ficar verde. Antes disso, zera.'], memoria: ['Memória', 'Repita a sequência de cores.'],
    mira: ['Na mosca', 'Pare o ponteiro no verde. São 3 tentativas.'], conta: ['Caixa rápido', 'Resolva o máximo de contas em 10 segundos.'],
    toque: ['Dedo nervoso', 'Toque o mais rápido que der, por 5 segundos.'], ordem: ['Em ordem', 'Toque os números de 1 a 12, em ordem.'], cores: ['Cor ou palavra', 'A palavra diz a cor em que está escrita?'],
    crono: ['Cinco cravados', 'Pare o cronômetro em 5,00. Ele some no meio.'], intruso: ['Intruso', 'Ache o desenho diferente. Fica cada vez mais cheio.'],
  };
  // box: elemento; alive(): falso quando a rodada acabou lá fora
  async function run(kind, o, box, alive) {
    const r = rng(o.sd || 1), t0 = performance.now(), T = (n, c, t) => { const b = document.createElement(n); if (c) b.className = c; if (t != null) b.textContent = t; return b; };
    box.replaceChildren();
    if (kind === 'quiz') {
      const [q, a] = M.MAPS[o.map].quiz[o.q] || M.MAPS[o.map].quiz[0], ix = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1));[ix[i], ix[j]] = [ix[j], ix[i]]; }
      box.append(T('p', 'q', q)); const g = T('div', 'ans'); box.append(g);
      return new Promise(ok => ix.forEach(i => { const b = T('button', '', a[i]); b.onclick = () => { if (g.dataset.d) return; g.dataset.d = 1; const s = i === 0 ? Math.round(1000 - Math.min(600, (performance.now() - t0) / 10000 * 700)) : 0; b.className = i ? 'n' : 'y'; g.children[ix.indexOf(0)].className = 'y'; X.play(i ? 'no' : 'ok'); setTimeout(() => ok(s), 900); }; g.append(b); }));
    }
    if (kind === 'reflexo') {
      const p = T('button', 'pad', 'Espere…'); box.append(p); const d = 1100 + r() * 2100; let go = 0;
      return new Promise(ok => { const tm = setTimeout(() => { go = performance.now(); p.className = 'pad go'; p.textContent = 'Já!'; X.play('tick'); }, d); const f = e => { e.preventDefault(); p.onpointerdown = p.onkeydown = null; if (!go) { clearTimeout(tm); p.className = 'pad bad'; p.textContent = 'Cedo demais'; X.play('no'); return setTimeout(() => ok(0), 900); } const ms = performance.now() - go; p.textContent = Math.round(ms) + ' ms'; X.play('ok'); setTimeout(() => ok(Math.max(50, Math.round(1100 - ms))), 900); }; p.onpointerdown = f; p.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') f(e); }; });
    }
    if (kind === 'memoria') {
      const msg = T('p', 'q', 'Observe'), g = T('div', 'sim'), cs = ['#d92f36', '#1f7ae0', '#17a05d', '#f59b0b'], bs = cs.map((c, i) => { const b = T('button'); b.style.setProperty('--c', c); b.setAttribute('aria-label', ['Vermelho', 'Azul', 'Verde', 'Laranja'][i]); return b; }); g.append(...bs); box.append(msg, g); const seq = []; let pts = 0;
      const lit = async (i, ms) => { bs[i].classList.add('l'); X.play('beep', i); await wait(ms); bs[i].classList.remove('l'); };
      for (let n = 3; n <= 6; n++) {
        while (seq.length < n) seq.push(Math.floor(r() * 4)); msg.textContent = 'Observe'; bs.forEach(b => { b.onclick = null; }); await wait(300); for (const i of seq) { if (!alive()) return pts; await lit(i, 230); await wait(70); } msg.textContent = 'Sua vez';
        const good = await new Promise(ok => { let k = 0; bs.forEach((b, i) => { b.onclick = () => { lit(i, 140); if (i !== seq[k]) return ok(false); pts += 45; o.pts = pts; if (++k === n) ok(true); }; }); }); if (!good) { X.play('no'); msg.textContent = 'Errou'; bs.forEach(b => { b.onclick = null; }); await wait(800); return pts; } X.play('ok'); await wait(300);
      } return Math.min(1000, pts + 190);
    }
    if (kind === 'mira') {
      const msg = T('p', 'q', 'Pare no verde'), a = T('div', 'aim'), i = T('i'), b = T('button', 'btn p', 'Parar'); a.append(i); box.append(msg, a, b); let sum = 0;
      for (let n = 0; n < 3; n++) { const sp = 1.25 + n * 0.4 + r() * 0.25, ph = r() * 6; let x = 0, on = 1, s0 = performance.now(); b.textContent = 'Parar (' + (n + 1) + ' de 3)'; const f = () => { if (!on) return; x = (Math.sin((performance.now() - s0) / 1000 * sp * 2.4 + ph) + 1) / 2; i.style.left = x * 100 + '%'; requestAnimationFrame(f); }; f(); await new Promise(ok => { b.onpointerdown = e => { e.preventDefault(); ok(); }; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); ok(); } }; }); on = 0; b.onpointerdown = b.onkeydown = null; const s = Math.max(0, Math.round(1000 - Math.abs(x - 0.5) * 2600)); sum += s; o.pts = Math.round(sum / 3); msg.textContent = s > 900 ? 'Na mosca!' : s > 600 ? 'Quase' : s > 200 ? 'Passou perto' : 'Longe'; X.play(s > 600 ? 'ok' : 'no'); await wait(480); } return Math.round(sum / 3);
    }
    if (kind === 'conta') {
      const q = T('p', 'big'), g = T('div', 'sim'), msg = T('p', 'note', ''); box.append(q, g, msg); let n = 0, end = performance.now() + 10000;
      return new Promise(ok => { const next = () => { const L = Math.max(0, n), A = 3 + Math.floor(r() * (12 + L * 3)), B = 2 + Math.floor(r() * (9 + L * 2)), op = r() < 0.55, v = op ? A + B : Math.max(A, B) - Math.min(A, B); q.textContent = (op ? A + ' + ' + B : Math.max(A, B) + ' − ' + Math.min(A, B)); const set = new Set([v]); while (set.size < 4) { const d = v + (Math.floor(r() * 9) - 4 || 10); if (d >= 0) set.add(d); } const a = [...set].sort(() => r() - 0.5); g.className = 'ans sim'; g.replaceChildren(...a.map(x => { const b = T('button', '', x); b.style.cssText = 'height:62px;opacity:1;background:var(--soft);font-size:24px'; b.onclick = () => { if (x === v) { n++; X.play('ok'); } else { n = Math.max(-2, n - 0.5); X.play('no'); } next(); }; return b; })); }; next(); const iv = setInterval(() => { const s = Math.ceil((end - performance.now()) / 1000); msg.textContent = Math.max(0, s) + ' s · ' + Math.max(0, Math.floor(n)) + ' certas'; if (s <= 0 || !alive()) { clearInterval(iv); ok(Math.max(0, Math.min(1000, Math.round(n * 125)))); } }, 100); });
    }
    if (kind === 'toque') {
      const b = T('button', 'pad go', 'Toque!'), msg = T('p', 'note', '5 s'); box.append(b, msg); let n = 0, t1 = 0; const S = () => Math.min(1000, Math.round(n * 25));
      return new Promise(ok => { const hit = () => { if (!t1) t1 = performance.now(); if (performance.now() - t1 > 5000) return; n++; o.pts = S(); b.textContent = n; b.style.transform = `scale(${n % 2 ? 0.965 : 1})`; if (n % 5 === 0) X.play('beep', n / 5 % 4 | 0); }; b.onpointerdown = e => { e.preventDefault(); hit(); }; b.onkeydown = e => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); hit(); } }; const iv = setInterval(() => { const s = t1 ? 5 - (performance.now() - t1) / 1000 : 5; msg.textContent = Math.max(0, s).toFixed(1).replace('.', ',') + ' s'; if (s <= 0 || !alive()) { clearInterval(iv); b.onpointerdown = b.onkeydown = null; b.className = 'pad'; X.play('ok'); setTimeout(() => ok(S()), 700); } }, 60); });
    }
    if (kind === 'ordem') {
      const g = T('div', 'grid12'), a = Array.from({ length: 12 }, (_, i) => i + 1); for (let i = 11; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } let k = 1, bad = 0; box.append(g);
      return new Promise(ok => a.forEach(v => { const b = T('button', '', v); b.onpointerdown = e => { e.preventDefault(); if (b.dataset.d) return; if (v !== k) { bad++; b.className = 'n'; setTimeout(() => { if (!b.dataset.d) b.className = ''; }, 250); X.play('no'); return; } b.dataset.d = 1; b.className = 'y'; X.play('beep', k % 4); k++; o.pts = Math.round((k - 1) * 28); if (k > 12) { const s = (performance.now() - t0) / 1000 + bad * 0.7; X.play('ok'); setTimeout(() => ok(Math.max(360, Math.min(1000, Math.round(1250 - s * 62)))), 500); } }; b.onclick = e => { if (e.detail === 0) b.onpointerdown(e); }; g.append(b); }));
    }
    if (kind === 'cores') {
      const CS = [['Vermelho', '#d92f36'], ['Azul', '#1f7ae0'], ['Verde', '#138a4e'], ['Laranja', '#d97a00'], ['Roxo', '#7d3fe0']], w = T('p', 'big'), row = T('div', 'row'), y = T('button', 'btn g', 'Combina'), no = T('button', 'btn', 'Não combina'), msg = T('p', 'note', ''); row.append(no, y); box.append(w, row, msg); let n = 0, yes = 0; const end = performance.now() + 9000, S = () => Math.max(0, Math.min(1000, Math.round(n * 62)));
      return new Promise(ok => { const nx = () => { const A = Math.floor(r() * 5); yes = r() < 0.5; const B = yes ? A : (A + 1 + Math.floor(r() * 4)) % 5; w.textContent = CS[A][0]; w.style.color = CS[B][1]; }; nx(); const a = v => { if (v === yes) { n++; X.play('ok'); } else { n -= 1; X.play('no'); } o.pts = S(); nx(); }; y.onclick = () => a(true); no.onclick = () => a(false); const iv = setInterval(() => { const s = Math.ceil((end - performance.now()) / 1000); msg.textContent = Math.max(0, s) + ' s · ' + Math.max(0, n) + ' certas'; if (s <= 0 || !alive()) { clearInterval(iv); ok(S()); } }, 100); });
    }
    if (kind === 'crono') {
      const w = T('p', 'big', '0,00'), b = T('button', 'btn p', 'Parar'), msg = T('p', 'note', 'Pare em 5,00'); box.append(w, b, msg); const t1 = performance.now(); let on = 1; const f = () => { if (!on) return; const s = (performance.now() - t1) / 1000; w.textContent = s > 2 ? '?,??' : s.toFixed(2).replace('.', ','); if (s > 9 || !alive()) return b.onpointerdown && b.onpointerdown(); requestAnimationFrame(f); }; f();
      return new Promise(ok => { b.onpointerdown = e => { if (e && e.preventDefault) e.preventDefault(); if (!on) return; on = 0; b.onpointerdown = null; const s = (performance.now() - t1) / 1000, d = Math.abs(s - 5); w.textContent = s.toFixed(2).replace('.', ','); msg.textContent = d < 0.1 ? 'Cravou!' : d < 0.4 ? 'Quase' : s < 5 ? 'Cedo demais' : 'Passou'; X.play(d < 0.4 ? 'ok' : 'no'); setTimeout(() => ok(Math.max(0, Math.round(1000 - d * 420))), 1100); }; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); b.onpointerdown && b.onpointerdown(); } }; });
    }
    if (kind === 'intruso') {
      const P = [['smiley', 'robot'], ['star', 'sparkle'], ['house', 'house-simple'], ['cloud-rain', 'sun-horizon'], ['trophy', 'crown-simple'], ['key', 'ticket'], ['gift', 'piggy-bank'], ['mountains', 'cable-car']], g = T('div', 'intr'), msg = T('p', 'note', ''); box.append(g, msg); let n = 0, bad = 0; const end = performance.now() + 9500, S = () => Math.max(0, Math.min(1000, n * 105 - bad * 40)), ic = k => `<svg viewBox="0 0 256 256"><path d="${root.RMIcons[k] || ''}"/></svg>`;
      return new Promise(ok => { const nx = () => { const m = Math.min(6, 3 + (n >> 1)), t = m * m, k = Math.floor(r() * t), q = P[Math.floor(r() * P.length)], sw = r() < 0.5; g.style.setProperty('--k', m); g.replaceChildren(...Array.from({ length: t }, (_, i) => { const b = T('button'); b.innerHTML = ic(q[(i === k) !== sw ? 1 : 0]); b.setAttribute('aria-label', i === k ? 'Diferente' : 'Igual'); b.onpointerdown = e => { e.preventDefault(); if (i === k) { n++; X.play('ok'); o.pts = S(); nx(); } else { bad++; b.className = 'n'; X.play('no'); o.pts = S(); } }; return b; })); }; nx(); const iv = setInterval(() => { const s = Math.ceil((end - performance.now()) / 1000); msg.textContent = Math.max(0, s) + ' s · ' + n + (n === 1 ? ' achado' : ' achados'); if (s <= 0 || !alive()) { clearInterval(iv); ok(S()); } }, 100); });
    }
    return 0;
  }
  root.RMGames = { run, INFO, esc };
})(self);
