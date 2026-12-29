/* Rolê — Cobaias: provas mortais e rápidas numa fábrica, no espírito do Machine Party.
   As provas ficam em f-core.js e rodam em tempo real; aqui está só a partida: sorteio, pontos, vidas e sabotagem. */
(function (root) {
  'use strict';
  const N_ = typeof module !== 'undefined' && module.exports, C = N_ ? require('./core.js') : root.RMCore, M = N_ ? require('./f-core.js') : root.RMMini, { define, ri, rnd, pick, shuffle, ev, alive, win, teams, COMMON } = C;
  const SAB = { turbo: ['Turbo', 'Tudo 25% mais rápido.', 'lightning'], apagao: ['Apagão', 'Luz só em volta de você.', 'moon'], espelho: ['Espelho', 'A alavanca funciona ao contrário.', 'arrows-left-right'] }, SK = Object.keys(SAB), PAY = n => n < 3 ? [10, 4] : n < 4 ? [10, 6, 3] : [10, 7, 5, 4, 3, 2, 1, 0];
  const serve = (S, g) => { const d = M.DEF[g], n = alive(S).length; return n >= d.min && d.cat !== 'times' && d.cat !== 'duplas' && !(d.cat === 'um' && (n < 3 || S.cfg.mode === 'vidas')); };
  const deck = S => (S.cfg.prov === 'tudo' ? M.ORD : M.FAB).filter(g => serve(S, g)), alav = g => { const d = M.DEF[g]; return d.stick !== 0 && !d.pad; }; // espelho só faz sentido com alavanca
  function tira(S, k) { const L = deck(S), out = []; let B = (S.H.mb || []).filter(g => L.includes(g)); for (let i = 0; i < k; i++) { if (!B.length) B = shuffle(S, L.filter(g => !out.includes(g) && (g !== S.lg || L.length < 2))); if (!B.length) break; out.push(B.pop()); } S.H.mb = B; return out; }
  function rodada(S) { ev(S, 'rodada', S.round, S.R); if (S.cfg.mode === 'vinganca' && S.lp >= 0 && !S.pl[S.lp].out) { S.turn = S.lp; S.ph = { k: 'esc', o: tira(S, 3), lim: 20 }; ev(S, 'esc', S.lp); return; } const g = tira(S, 1)[0], f = [0, 0.3, 1][S.cfg.sab], L = SK.filter(s => s !== 'espelho' || alav(g)); mini(S, g, S.round > 1 && rnd(S) < f ? pick(S, L) : ''); }
  function mini(S, g, sb) { const A = alive(S), m = { g, sd: 1 + ri(S, 999999), in: A }; if (sb && (sb !== 'espelho' || alav(g))) { m.sb = sb; ev(S, 'sab', sb); } if (M.DEF[g].cat === 'um') { let B = (S.H.ob || []).filter(p => A.includes(p)); if (!B.length) B = shuffle(S, A.slice()); m.one = B.pop(); S.H.ob = B; } S.lg = g; S.ph = { k: 'br', sim: 1, got: {}, m, lim: S.cfg.expl || 0 }; ev(S, 'br', g); }
  function result(S, s) {
    const m = S.ph.m, d = M.DEF[m.g], A = m.in, sc = p => { const v = +s[p]; return isFinite(v) ? Math.max(-1, Math.min(1e6, v)) : 0; }, r = A.slice().sort((a, b) => sc(b) - sc(a)), pl = {}; r.forEach((p, i) => { pl[p] = i && sc(r[i - 1]) === sc(p) ? pl[r[i - 1]] : i; });
    const P = PAY(A.length), um = d.cat === 'um', x = S.cfg.fin && S.round >= S.R && S.cfg.mode !== 'vidas' ? 2 : 1, out = r.map(p => [p, Math.round(sc(p)), S.cfg.mode === 'vidas' ? 0 : x * (um ? (sc(p) >= 1000 ? (p === m.one ? 10 : 8) : 2) : P[pl[p]]), pl[p]]);
    out.forEach(([p, , v, k]) => { S.pl[p].pt += v; if (!k) S.pl[p].mg++; }); ev(S, 'mgr', m.g, out); const lo = sc(r[r.length - 1]), W = r.filter(p => sc(p) === lo); S.lp = lo < sc(r[0]) ? pick(S, W) : -1;
    if (S.cfg.mode === 'vidas') { if (lo < sc(r[0])) { W.forEach(p => { S.pl[p].hp--; }); ev(S, 'vida', W); if (alive(S).every(p => S.pl[p].hp <= 0)) W.forEach(p => { S.pl[p].hp = 1; }); else W.forEach(p => { if (S.pl[p].hp <= 0) { S.pl[p].out = 1; S.pl[p].ot = S.round; ev(S, 'fora', p); } }); } if (alive(S).length < 2 || S.round >= 40) return fim(S); }
    else if (S.round >= S.R) return fim(S); if (S.last) return fim(S); S.round++; rodada(S);
  }
  const soma = (S, p) => S.tm ? S.pl.reduce((a, q, i) => a + (S.tm[i] === S.tm[p] ? q.pt : 0), 0) : S.pl[p].pt, val = (S, p) => S.cfg.mode === 'vidas' ? (S.pl[p].out ? S.pl[p].ot - 100 : S.pl[p].hp * 100 + S.pl[p].mg) : soma(S, p) * 1000 + S.pl[p].pt * 10 + S.pl[p].mg;
  function fim(S) { const r = S.pl.map((_, i) => i).sort((a, b) => val(S, b) - val(S, a)); win(S, r[0], S.cfg.mode); }
  const COB = define({
    id: 'cobaia', n: 'Cobaias', ic: 'factory', min: 2, max: 8, tag: 'Provas mortais em tempo real numa fábrica maluca', col: '#b3422c',
    modes: [{ k: 'turno', n: 'Turno completo', d: 'Pontos pela colocação em cada prova. A última vale o dobro.', ic: 'clock' }, { k: 'vidas', n: 'Último vivo', d: 'Quem fica em último na prova perde uma vida. Sobra um.', ic: 'heart' }, { k: 'vinganca', n: 'Vingança', d: 'O último colocado escolhe a próxima prova e a sabotagem.', ic: 'fire' }, { k: 'equipes', n: 'Equipes', d: 'Dois times somam os pontos de todo mundo.', ic: 'users-three' }],
    schema: [['Fábrica', [{ k: 'rod', l: 'Provas na partida', o: [3, 5, 7, 10, 13, 20], d: 7, f: 'n' }, { k: 'vid', l: 'Vidas (Último vivo)', o: [2, 3, 4, 5], d: 3, f: 'n' }, { k: 'prov', l: 'Quais provas', o: ['fab', 'tudo'], d: 'fab', f: 'prov', h: 'São 13 da fábrica. Misturando, entram também os minijogos do Rolê Party.' }, { k: 'sab', l: 'Sabotagem', o: [0, 1, 2], d: 1, f: 'sab', h: 'Turbo, apagão ou controle espelhado, por sorteio.' }, { k: 'fin', l: 'Última prova em dobro', b: 1, d: 1 }]], ['Ritmo', [{ k: 'ritmo', l: 'Intensidade', o: [0.85, 1, 1.25], d: 1, f: 'ritmo' }, { k: 'expl', l: 'Tempo da explicação', o: [6, 10, 15, 25, 0], d: 15, f: 's', h: 'Começa antes se todo mundo tocar em Pronto. Sem limite: espera todos.' }, ...COMMON(0).filter(x => x.k !== 'timer')]]],
    presets: { padrao: { n: 'Turno normal', d: '7 provas, sabotagem de vez em quando.', c: {} }, rapida: { n: 'Hora extra', d: '3 provas e tchau.', c: { rod: 3, expl: 10 } }, tudo: { n: 'Todas as provas', d: 'As 13 da fábrica em sequência.', c: { rod: 13 } }, caos: { n: 'Pane geral', d: 'Mais rápido e sempre com sabotagem.', c: { ritmo: 1.25, sab: 2, rod: 10 } } },
    dur: { rodada: 900, esc: 500, sab: 1700, br: 300, mg: 300, mgr: 3600, vida: 1200, fora: 1000, win: 1500, last: 1300 },
    create(S) { S.R = S.cfg.mode === 'vidas' ? 40 : S.cfg.rod; S.tm = S.cfg.mode === 'equipes' ? teams(S, 'metade') : null; S.lp = -1; S.lg = ''; S.pl.forEach(q => { q.pt = 0; q.mg = 0; q.hp = S.cfg.vid; }); rodada(S); },
    actors(S) { const h = S.ph; if (h.k === 'mg') return h.m.in.slice(); if (h.k === 'br') return h.m.in.filter(p => !(p in h.got)); return [S.turn]; },
    act(S, p, a) {
      const h = S.ph; if (h.k === 'br' && a.t === 'ok') { h.got[p] = 1; if (h.m.in.every(q => q in h.got)) { S.ph = { k: 'mg', rt: 1, m: h.m, lim: M.DEF[h.m.g].dur + 18 }; ev(S, 'mg', h.m.g); } return; }
      if (h.k === 'mg' && a.t === 'mg' && Array.isArray(a.s)) return result(S, a.s); if (h.k === 'esc' && a.t === 'esc') { const g = Number.isInteger(a.c) && h.o[a.c]; if (!g) return false; return mini(S, g, SK.includes(a.sb) ? a.sb : ''); } return false;
    },
    bot(S, p) { const h = S.ph; if (h.k === 'br') return { t: 'ok' }; if (h.k === 'mg') return { t: 'mg', s: S.pl.map(() => ri(S, 1000)) }; const c = ri(S, h.o.length); return { t: 'esc', c, sb: pick(S, SK.filter(s => s !== 'espelho' || alav(h.o[c]))) }; },
    score: (S, p) => val(S, p), think: S => S.ph.k === 'mg' ? 32000 : 6000,
  });
  Object.assign(COB, { SAB, alav, soma, HOW: { turno: 'Fez mais pontos no turno', vidas: 'Foi a última cobaia viva', vinganca: 'Fez mais pontos no meio da vingança', equipes: 'A equipe somou mais pontos' } });
  if (N_) module.exports = COB;
})(typeof self !== 'undefined' ? self : this);
