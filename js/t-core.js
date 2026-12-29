/* Rolê Party — três provas de equipe. O líder apura o resultado comum.
   Os números dos assentos podem ter lacunas em Último de pé. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./p-core.js') : root.RMMini;
  const { def, send, go } = M.H, { cl } = M;
  const times = [0, 1], lado = t => t ? 1 : -1;
  const vetor = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
  const ms = t => Math.round(t * 1000);
  const base = {
    cat: 'times', min: 4, kind: 'pts', b: ['', ''], jp: 0, nc: 1,
    filtra: () => false,
    live: (w, p) => String(w.K.pontos[w.tm[p.i]]),
    score(w, p) {
      const [a, b] = w.K.pontos;
      return a === b ? 500 : (a > b ? 0 : 1) === w.tm[p.i] ? 1000 : 0;
    },
    // O relógio evita reverter um ponto quando chega um pacote antigo.
    kp(w) { return [ms(w.t), w.K.pontos.slice(), ...this.dados(w)]; },
    ks(w, k) {
      if (w.end || !Array.isArray(k) || !Number.isFinite(k[0]) || k[0] < w.D.ultimo || !vetor(k[1], 2) ||
          !k[1].every(x => Number.isInteger(x) && x >= 0 && x <= 10000) || !this.receber(w, k)) return;
      w.D.ultimo = k[0];
      w.K.pontos = k[1].slice();
    }
  };
  function iniciar(w, colocar) {
    if (!w.tm) w.tm = w.P.map(p => w.L.indexOf(p.i) % 2);
    w.K.pontos = [0, 0];
    w.D.ultimo = -Infinity;
    w.D.grupo = times.map(t => w.L.filter(i => w.tm[i] === t));
    w.D.grupo.forEach((g, t) => g.forEach((i, j) => {
      const p = w.P[i];
      p.a = 0;
      colocar(p, t, j, g.length);
    }));
  }

  // Até quatro estrelas por metade. O mesmo desenho aparece espelhado nas
  // duas pistas. O próximo conjunto sempre exige sair das casas anteriores.
  const casas = 10;
  const astros = times.map(t => Array.from({ length: casas }, (_, j) =>
    [lado(t) * (1.53 + 2.51 * (j % 2)), 2.05 * (Math.floor(j / 2) - 2)]));
  function desenhos(w, n) {
    const r = M.rng(w.seed ^ 401), lista = [];
    let anterior = 0;
    for (let k = 0; k < 64; k++) {
      const livres = [];
      for (let j = 0; j < casas; j++) if (!(anterior & (1 << j))) livres.push(j);
      let mask = 0;
      for (let j = 0; j < n; j++) mask |= 1 << livres.splice(Math.floor(r() * livres.length), 1)[0];
      lista.push(mask);
      anterior = mask;
    }
    return lista;
  }
  function estrela(w, i) {
    const p = w.P[i], t = w.tm[i];
    return astros[t].findIndex(([x, z]) => (p.x - x) ** 2 + (p.z - z) ** 2 < .96 ** 2);
  }
  const alvos = (w, t) => w.D.desenhos[t][w.K.rodada[t] % 64];
  def('constela', {
    ...base, n: 'Liga as Estrelas', ic: 'sparkle', dur: 31, sp: 5.7, astros, estrela, alvos,
    d: 'Parem nas estrelas até ficarem verdes. Completar o desenho vale 1 ponto. Se todos estiverem em estrelas diferentes no fim, vale 2!',
    init(w) {
      iniciar(w, (p, t, j, n) => {
        p.x = lado(t) * 2.77;
        p.z = (j - (n - 1) / 2) * 1.4;
      });
      w.D.desenhos = w.D.grupo.map(g => desenhos(w, g.length));
      // Um ponto a mais para acender em grupos ímpares. A espera um
      // pouco menor por estrela compensa o percurso extra da equipe maior.
      w.D.carga = w.D.grupo.map(g => 2 * g.length > w.m ? .30 : .38);
      w.K.rodada = [0, 0];
      w.K.acesas = [0, 0];
      w.K.tempo = Array(2 * casas).fill(0);
      w.K.pausa = [0, 0];
    },
    wall(w, p) {
      const s = lado(w.tm[p.i]);
      p.x = s * cl(s * p.x, .65, 4.96);
      p.z = cl(p.z, -4.75, 4.75);
    },
    tick(w, dt) {
      if (!w.lead || w.t < 0) return;
      const K = w.K;
      for (const t of times) {
        if (K.pausa[t] > w.t) continue;
        const alvo = alvos(w, t);
        let ocupadas = 0;
        for (const i of w.D.grupo[t]) {
          const j = estrela(w, i);
          if (j >= 0) ocupadas |= 1 << j;
        }
        for (let j = 0; j < casas; j++) {
          const bit = 1 << j, idx = casas * t + j;
          if (!(alvo & bit) || (K.acesas[t] & bit)) continue;
          K.tempo[idx] = ocupadas & bit ? K.tempo[idx] + dt : 0;
          if (K.tempo[idx] >= w.D.carga[t]) {
            K.acesas[t] |= bit;
            K.tempo[idx] = 0;
          }
        }
        if (K.acesas[t] === alvo) {
          K.pontos[t] += (ocupadas & alvo) === alvo ? 2 : 1;
          K.pausa[t] = w.t + .57;
          K.acesas[t] = 0;
          K.rodada[t]++;
        }
      }
    },
    dados(w) {
      const k = w.K;
      return [k.rodada.slice(), k.acesas.slice(), k.tempo.map(ms), k.pausa.map(ms)];
    },
    receber(w, [, , rodada, acesas, tempo, pausa]) {
      if (!vetor(rodada, 2) || !rodada.every(x => Number.isInteger(x) && x >= 0) ||
          !vetor(acesas, 2) || !vetor(tempo, 2 * casas) || !vetor(pausa, 2)) return;
      Object.assign(w.K, { rodada: rodada.slice(), acesas: acesas.slice(),
        tempo: tempo.map(t => t / 1000), pausa: pausa.map(t => t / 1000) });
      return true;
    },
    bot(w, p) {
      const t = w.tm[p.i], g = w.D.grupo[t], K = w.K, m = p.m;
      if (m.r !== K.rodada[t]) {
        m.r = K.rodada[t];
        m.espera = Math.max(w.t, K.pausa[t]) + .16 + Math.max(0, 1 - p.k) * (.7 + 1.5 * w.rr());
        m.dest = -1;
      }
      if (w.t < m.espera) return;
      const livres = alvos(w, t) & ~K.acesas[t], j = estrela(w, p.i);
      if (j >= 0 && (alvos(w, t) & (1 << j)) &&
          !g.some(i => i < p.i && estrela(w, i) === j)) {
        // Se alguém ficou para trás, um companheiro pode concluir o traço.
        if (!(K.acesas[t] & (1 << j)) || w.t < m.espera + 1.9) return;
      }
      if (m.dest < 0 || !(livres & (1 << m.dest)) || w.t > m.rever) {
        m.dest = -1;
        m.rever = w.t + .31;
        let menor = Infinity;
        for (let a = 0; a < casas; a++) {
          if (!(livres & (1 << a))) continue;
          const [x, z] = astros[t][a];
          let custo = Math.hypot(p.x - x, p.z - z);
          for (const i of g) {
            if (i === p.i) continue;
            const outro = w.P[i];
            if (estrela(w, i) === a || (outro.m.r === m.r && outro.m.dest === a)) custo += 10;
          }
          if (custo < menor) { menor = custo; m.dest = a; }
        }
      }
      if (m.dest >= 0) return go(p, ...astros[t][m.dest], .36);
    }
  });

  // A corda gira com período variável. O salto é local para responder sem
  // atraso. O líder recebe o instante de saída e apura cada volta uma vez.
  const acerto = d => d >= .06 && d <= .65;
  def('cordao', {
    ...base, n: 'Pula Corda', ic: 'rabbit', dur: 26, b: ['Pular', ''], stick: 0, acerto,
    d: 'Toque em Pular quando a corda ficar verde. Cada acerto ajuda o time. Saltos juntos dão bônus. O ritmo muda!',
    init(w) {
      iniciar(w, (p, t, j, n) => {
        p.x = (j - (n - 1) / 2) * 1.71;
        p.z = lado(t) * 2;
      });
      const lista = w.D.passagens = [];
      for (let at = 1.88; at < w.dur - .65;) {
        lista.push(at);
        at += Math.max(1.05, (1.86 - at * .025 + .36 * (w.r() - .5)) / w.hd);
      }
      w.K.salto = w.P.map(() => -9);
      w.K.volta = 0;
      w.K.credito = [0, 0];
      w.K.acertos = w.P.map(() => 0);
    },
    move(w, p, dt, I) {
      if (I.j && p.gr && !w.end) {
        send(w, 'pulo', p.i, ms(w.t));
        p.vy = 8.55;
        p.gr = 0;
        w.fx.push(['jump', p.x, 0, p.z, p.i]);
      }
      p.vy -= 24 * dt;
      p.y += p.vy * dt;
      if (p.y <= 0) { p.y = p.vy = 0; p.gr = 1; }
    },
    filtra: (e, dono) => e[1] === 'pulo' && Number.isInteger(e[2]) && dono(e[2]),
    on(w, [k, i, t]) {
      if (!w.lead || w.end || k !== 'pulo' || !w.L.includes(i) || !Number.isInteger(t)) return;
      const inicio = t / 1000;
      if (inicio < 0 || inicio < w.t - .7 || inicio > w.t + .27 || inicio - w.K.salto[i] < .66) return;
      w.K.salto[i] = inicio;
      const d = w.D.passagens[w.K.volta] - inicio;
      if (acerto(d)) w.K.acertos[i] = w.K.volta + 1;
    },
    tick(w) {
      const K = w.K, T = w.D.passagens[K.volta];
      if (!w.lead || T == null || w.t < T + .35) return;
      for (const t of times) {
        const g = w.D.grupo[t], n = g.length;
        const acertos = g.filter(i => K.acertos[i] === K.volta + 1).length;
        // Mesma pontuação máxima em times de tamanhos diferentes. A fração
        // de pares em sincronia rende um extra de até um terço dos 6 pontos.
        const juntos = acertos * (acertos - 1) / Math.max(1, n * (n - 1));
        // Acumule em doze avos. Arredondar a cada volta penalizaria
        // um trio quando acerta um ou dois pulos.
        K.credito[t] += Math.round(12 * (4 * acertos / n + 2 * juntos));
        K.pontos[t] = Math.round(K.credito[t] / 12);
      }
      K.volta++;
    },
    dados(w) { return [w.K.volta, w.K.salto.map(ms), w.K.acertos.slice(), w.K.credito.slice()]; },
    receber(w, [, , volta, salto, acertos, credito]) {
      if (!Number.isInteger(volta) || volta < 0 || volta > w.D.passagens.length ||
          !vetor(salto, w.n) || !vetor(acertos, w.n) || !vetor(credito, 2)) return;
      Object.assign(w.K, { volta, salto: salto.map(t => t / 1000), acertos: acertos.slice(), credito: credito.slice() });
      return true;
    },
    bot(w, p) {
      const T = w.D.passagens[w.K.volta], m = p.m;
      if (T == null) return;
      if (T !== m.T) {
        m.T = T;
        m.pular = w.rr() < p.k ? T - .34 + (w.rr() - .5) * .44 : T - .02;
      }
      if (w.t >= m.pular) { m.pular = Infinity; return { j: 1 }; }
    }
  });

  // Cada integrante movimenta só sua fileira vertical. A pressão em cada
  // trilho depende da proporção do time ali, inclusive com cinco ou sete.
  const faixa = p => cl(Math.round(p.z / 3) + 1, 0, 2);
  const LIM = 2.86;
  def('bastioes', {
    ...base, n: 'Três Fronteiras', ic: 'castle-turret', dur: 32, faixa, limite: LIM,
    d: 'Mova para cima e para baixo. Seu time empurra a bola da sua faixa. Levem as bolas até o outro lado. A dourada vale 2!',
    init(w) {
      iniciar(w, (p, t, j, n) => {
        p.x = lado(t) * (3.44 + .82 * j);
        p.z = (Math.round(2 * j / Math.max(1, n - 1)) - 1) * 3;
        p.a = -lado(t) * 1.36;
      });
      Object.assign(w.K, { bola: [0, 0, 0], vel: [0, 0, 0], pausa: [0, 0, 0], ouro: Math.floor(w.r() * 3) });
    },
    move(w, p, dt, I) {
      if (w.t < 0 || w.end) return;
      p.vz = I.z ? I.z * 7.8 : cl(((faixa(p) - 1) * 3 - p.z) * 16, -7.8, 7.8);
      p.z = cl(p.z + p.vz * dt, -3, 3);
      if (Math.abs(p.z) >= 3) p.vz = 0;
    },
    tick(w, dt) {
      if (!w.lead || w.t < 0) return;
      const { bola, vel, pausa, pontos } = w.K, grupo = w.D.grupo;
      const pressao = [0, 0, 0];
      for (const t of times) {
        const g = grupo[t];
        for (let j = 0; j < 3; j++) {
          let n = 0;
          for (const i of g) if (faixa(w.P[i]) === j) n++;
          const f = n / g.length;
          // Se o time tem um integrante a mais, ele precisa se dividir mais
          // para igualar uma faixa. Compensação só quando o time se divide.
          const dividido = 2 * g.length > w.m ? .10 * f * (1 - f) / (g.length - 1) : 0;
          pressao[j] -= lado(t) * (f + dividido);
        }
      }
      const ouro = w.K.ouro;
      for (let j = 0; j < 3; j++) {
        if (w.t < pausa[j]) continue;
        vel[j] += (pressao[j] * Math.max(3.45, .72 * w.m) * w.hd - vel[j]) * Math.min(1, dt * 4.2);
        bola[j] += vel[j] * dt;
        if (Math.abs(bola[j]) >= LIM) {
          pontos[bola[j] > 0 ? 0 : 1] += j === ouro ? 2 : 1;
          if (j === ouro) w.K.ouro = (j + 1) % 3;
          bola[j] = vel[j] = 0;
          pausa[j] = w.t + .81;
        }
      }
    },
    dados(w) {
      const k = w.K;
      return [k.bola.map(ms), k.vel.map(ms), k.pausa.map(ms), k.ouro];
    },
    receber(w, [, , bola, vel, pausa, ouro]) {
      if (!vetor(bola, 3) || !vetor(vel, 3) || !vetor(pausa, 3) || ![0, 1, 2].includes(ouro)) return;
      Object.assign(w.K, { bola: bola.map(x => x / 1000), vel: vel.map(x => x / 1000),
        pausa: pausa.map(x => x / 1000), ouro });
      return true;
    },
    bot(w, p) {
      const m = p.m, t = w.tm[p.i], K = w.K;
      if (!m.ate || w.t > m.ate) {
        m.ate = w.t + .8 + w.rr() * 1.5 + (1 - p.k);
        let melhor = -Infinity;
        for (let j = 0; j < 3; j++) {
          const aliados = w.D.grupo[t].filter(i => i !== p.i && faixa(w.P[i]) === j).length;
          const prioridade = (K.ouro === j ? .9 : 0) + .57 * Math.abs(K.bola[j]) - .79 * aliados
            - Math.max(0, K.pausa[j] - w.t) + w.rr() * (3 - 1.74 * p.k);
          if (prioridade > melhor) { melhor = prioridade; m.alvo = j; }
        }
      }
      return { z: cl(((m.alvo - 1) * 3 - p.z) * 2, -1, 1) };
    }
  });
  if (node) module.exports = M;
})(typeof self !== 'undefined' ? self : this);
