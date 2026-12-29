/* Rolê — lápis: traços codificados em texto, pintura no canvas e desenho com o dedo. Usado no Rabisco e no Disse me Disse. */
(function (root) {
  'use strict';
  const { LX, LY, CORES, LARG, dec, traco } = root.RMCore.REG.rabisco;
  const pts = s => { const L = []; for (let i = 2; i + 1 < s.length; i += 2) L.push([dec(s, i), dec(s, i + 1)]); return L; };
  const risca = (c, k, w, L, f) => { if (!L.length) return; c.strokeStyle = c.fillStyle = CORES[k]; c.lineWidth = LARG[w] * f; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (L.length < 2 || (L.length === 2 && L[0][0] === L[1][0] && L[0][1] === L[1][1])) { c.arc(L[0][0] * f, L[0][1] * f, LARG[w] * f / 2, 0, 7); c.fill(); return; } c.moveTo(L[0][0] * f, L[0][1] * f); for (let i = 1; i < L.length - 1; i++) c.quadraticCurveTo(L[i][0] * f, L[i][1] * f, (L[i][0] + L[i + 1][0]) / 2 * f, (L[i][1] + L[i + 1][1]) / 2 * f); c.lineTo(L[L.length - 1][0] * f, L[L.length - 1][1] * f); c.stroke(); };
  // papel e todos os traços; ex = traços ainda em andamento {c, w, l}
  const tudo = (c, f, TR, ex) => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, LX * f, LY * f); TR.forEach(s => risca(c, dec(s, 0), dec(s, 1), pts(s), f)); (ex || []).forEach(q => { if (q && q.l.length) risca(c, q.c, q.w, q.l, f); }); };
  // tira pontos que não mudam a forma (Douglas-Peucker)
  const ds = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  const fino = (L, e) => { if (L.length < 3) return L; let m = 0, k = 0; for (let i = 1; i < L.length - 1; i++) { const d = ds(L[i], L[0], L[L.length - 1]); if (d > m) { m = d; k = i; } } return m > e ? fino(L.slice(0, k + 1), e).slice(0, -1).concat(fino(L.slice(k), e)) : [L[0], L[L.length - 1]]; };
  // o desenho aparecendo traço a traço; devolve Promise
  const anima = (cv, fundo, TR, ms) => new Promise(ok => { const c = cv.getContext('2d'), f = cv.width / LX, P = TR.map(s => ({ c: dec(s, 0), w: dec(s, 1), l: pts(s) })), N = P.reduce((a, q) => a + q.l.length, 0) || 1, t0 = performance.now(); const passo = () => { const u = document.hidden ? 1 : Math.min(1, (performance.now() - t0) / ms); let n = Math.ceil(N * u); tudo(c, f, fundo, P.map(q => { const k = Math.min(n, q.l.length); n -= k; return { ...q, l: q.l.slice(0, k) }; })); if (u < 1 && cv.isConnected) requestAnimationFrame(passo); else ok(); }; passo(); });
  /* desenhar com o dedo. o = { tr: lista de traços, fundo: traços de baixo, cor(), lg(), max: letras no total, mudou() } */
  function pena(cv, o) {
    let id = null, r, meu = null, raf = 0; const c = cv.getContext('2d'), pinte = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; tudo(c, cv.width / LX, (o.fundo || []).concat(o.tr), [meu]); }); };
    const P = v => [Math.max(0, Math.min(LX - 1, (v.clientX - r.left) / r.width * LX)), Math.max(0, Math.min(LY - 1, (v.clientY - r.top) / r.height * LY))], cheio = () => o.tr.reduce((a, s) => a + s.length, 0) > o.max;
    const fim = v => { if (v.pointerId !== id) return; id = null; const m = meu; meu = null; if (!m) return; let L = m.l; if (L.length < 2) L = [L[0], L[0]]; L = fino(L, 0.7); for (let i = 0; i < L.length - 1 || i === 0; i += 300) o.tr.push(traco(m.c, m.w, L.slice(i, i + 301))); pinte(); o.mudou(); };
    cv.addEventListener('pointerdown', v => { if (id != null || o.preso) return; if (cheio()) return o.cheio && o.cheio(); v.preventDefault(); id = v.pointerId; r = cv.getBoundingClientRect(); try { cv.setPointerCapture(id); } catch (e) { } meu = { c: o.cor(), w: o.lg(), l: [P(v)] }; pinte(); });
    cv.addEventListener('pointermove', v => { if (v.pointerId !== id || !meu) return; v.preventDefault(); const L = v.getCoalescedEvents ? v.getCoalescedEvents() : [v]; (L.length ? L : [v]).forEach(q => { const a = P(q), z = meu.l[meu.l.length - 1]; if (Math.hypot(a[0] - z[0], a[1] - z[1]) > 0.8) meu.l.push(a); }); pinte(); });
    cv.addEventListener('pointerup', fim); cv.addEventListener('pointercancel', fim); pinte(); return { pinte, solta: () => { if (id != null) fim({ pointerId: id }); } };
  }
  root.RMLapis = { pts, risca, tudo, fino, anima, pena };
})(self);
