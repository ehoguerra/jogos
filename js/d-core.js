/* Provas em dupla. Cada membro controla o próprio boneco, mas os dois
   recebem a mesma marca. Só o líder confirma acertos e abre a próxima fase. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./p-core.js') : root.RMMini;
  const { def, send, go, box } = M.H, { cl } = M;
  const tau = Math.PI * 2;
  function pares(w) {
    // As vagas eliminadas no Último de pé não participam do pareamento.
    if (!w.tm) w.tm = w.P.map((_, i) => Math.floor(w.L.indexOf(i) / 2));
    const cores = [...new Set(w.L.map(i => w.tm[i]))];
    const grupos = cores.map(t => w.L.filter(i => w.tm[i] === t));
    const par = [], lado = [], outro = [];
    grupos.forEach((g, j) => g.forEach((i, s) => {
      par[i] = j; lado[i] = s; outro[i] = g[1-s];
    }));
    w.D = { grupos, cores, par, lado, outro };
    w.K = { pts: grupos.map(() => 0), revisao: 0 };
  }
  function pontos(w, p) { return w.K.pts[w.D.par[p.i]]; }
  const comum = {
    cat: 'duplas', kind: 'pts', min: 4, b: ['', ''], nc: 1, jp: 0,
    score: pontos, live: (w,p) => String(pontos(w,p)),
    filtra: () => false,
  };

  // Pacotes completos, inclusive os bloqueios curtos e posições dos alvos,
  // para poder trocar o líder. Ignora repetições e pacotes fora de ordem.
  function rede(...campos) {
    const chaves = ['pts', ...campos];
    return {
      kp(w) { return [++w.K.revisao, ...chaves.map(c => w.K[c].slice())]; },
      ks(w, dados) {
        if (!Number.isSafeInteger(dados[0]) || dados[0] <= w.K.revisao) return;
        for (let k = 0; k < chaves.length; k++) {
          const c = chaves[k], a = dados[k+1], min = c === 'vez' || c === 'ms' ? -1 : 0;
          if (!Array.isArray(a) || a.length !== w.K[c].length ||
              a.some(n => !Number.isSafeInteger(n) || n < min || n > 100000)) return;
        }
        w.K.revisao = dados[0];
        chaves.forEach((c,i) => { w.K[c] = dados[i+1].slice(); });
      },
    };
  }
  // Eventos do dono do controle. Os bots e usuários locais do líder não
  // precisam reenviar o toque na rede, apenas o resultado no próximo pacote.
  function toque(tipo) {
    return {
      filtra: (e, dono) => e[1] === tipo && Number.isInteger(e[2]) && dono(e[2]),
      emitir(w, i, ...args) {
        if (w.lead) this.on(w, [tipo, i, ...args]);
        else send(w, tipo, i, ...args);
      },
    };
  }

  // Laço de Luz. A rede captura no trecho entre os jogadores, longe das pontas.
  // A trajetória é a mesma em todos os aparelhos a partir do índice da captura.
  function vaga(w, j, t) {
    const alvo = w.D.voos[j][w.K.indice[j] % w.D.voos[j].length];
    const fase = t * w.hd + alvo.a;
    return { x: alvo.x + .47 * Math.sin(fase * 1.6), z: alvo.z + .41 * Math.cos(fase), ouro: alvo.ouro };
  }
  function distancia(p, q, f) {
    const dx = q.x-p.x, dz = q.z-p.z, d = Math.hypot(dx,dz);
    if (d < 1.45) return Infinity;
    const u = ((f.x-p.x)*dx+(f.z-p.z)*dz)/d;
    if (u < .6 || u > d-.6) return Infinity;
    return Math.abs(dx*(f.z-p.z)-dz*(f.x-p.x)) / d;
  }
  def('lume', {
    ...comum, ...rede('indice', 'volta'), n: 'Laço de Luz', ic: 'sparkle',
    d: 'Andem separados e passem o fio da dupla pelos vaga-lumes. O meio do fio pega, as pontas não. Dourados valem 3!',
    dur: 26, sp: 4.3, wall: box(5.05), vaga,
    init(w) {
      pares(w);
      const n = w.D.grupos.length;
      w.D.grupos.forEach((g,j) => {
        const a = tau*j/n + Math.PI/4;
        g.forEach((i,s) => {
          const p = w.P[i], d = s ? 1.45 : -1.45;
          p.x = Math.cos(a)*3.95 + Math.sin(a)*d;
          p.z = Math.sin(a)*3.95 - Math.cos(a)*d;
          p.a = Math.atan2(-p.x,-p.z);
        });
      });
      w.D.voos = Array.from({ length:n+2 }, (_,j) => Array.from({ length:24 }, (_,k) => ({
        x: w.r()*7.6-3.8, z: w.r()*7.6-3.8, a: w.r()*tau, ouro:(j+2*k)%5 === 0,
      })));
      w.K.indice = w.D.voos.map(() => 0);
      w.K.volta = w.D.voos.map(() => 0);
    },
    tick(w) {
      if (!w.lead || w.t < 0) return;
      w.D.voos.forEach((_,j) => {
        if (w.t*1000 < w.K.volta[j]) return;
        const f = vaga(w,j,w.t);
        let pegou = false;
        w.D.grupos.forEach(([a,b],t) => {
          if (distancia(w.P[a],w.P[b],f) < .5) {
            w.K.pts[t] += f.ouro ? 3 : 1;
            pegou = true;
          }
        });
        if (pegou) {
          w.K.indice[j]++;
          w.K.volta[j] = Math.round(w.t*1000)+850;
          w.fx.push(['coin',f.x,.5,f.z]);
        }
      });
    },
    bot(w,p) {
      // Procure um alvo perto da reta e siga para o lado oposto ao parceiro.
      const q = w.P[w.D.outro[p.i]], m = p.m;
      if (m.prox == null || w.t >= m.prox) {
        m.prox = w.t+.16+(1-p.k)*.47;
        let custo = Infinity;
        m.alvo = -1;
        w.D.voos.forEach((_,j) => {
          if (w.K.volta[j] > w.t*1000) return;
          const f = vaga(w,j,w.t+.2);
          const d = Math.hypot(f.x-p.x,f.z-p.z)+Math.hypot(f.x-q.x,f.z-q.z)
            + (1-p.k)*w.rr()*5 - (f.ouro ? 2 : 0);
          if (d < custo) { custo = d; m.alvo = j; }
        });
      }
      if (m.alvo < 0 || w.K.volta[m.alvo] > w.t*1000) return;
      const f = vaga(w,m.alvo,w.t+.18), dx = f.x-q.x, dz = f.z-q.z;
      const d = Math.max(.1, Math.hypot(dx,dz));
      const alvo = go(p, f.x+dx*1.3/d, f.z+dz*1.3/d);
      const v = .43+.48*p.k;
      return { x: alvo.x*v, z: alvo.z*v };
    },
  });

  // Regata. Uma remada por passagem. O instante do toque é medido no
  // aparelho que mostrou a faixa, com uma tolerância curta para a rede.
  function ciclo(w, t) {
    const ondas = w.D.ondas;
    if (t < ondas[0] || t >= ondas[ondas.length-1]) return -1;
    for (let i=1; i<ondas.length; i++) if (t < ondas[i]) return i-1;
    return -1;
  }
  const fase = (w, t, j) => (t-w.D.ondas[j]) / (w.D.ondas[j+1]-w.D.ondas[j]);
  function barcos(w, dt) {
    const n = w.D.grupos.length, limite = (w.D.ondas.length-1)*6;
    w.D.grupos.forEach((g,j) => {
      const x = (j-(n-1)/2)*2.85;
      const z = 4.65-9.3*(.36*cl(w.t/w.dur,0,1)+.64*w.K.pts[j]/limite);
      w.D.proa[j] += (z-w.D.proa[j])*Math.min(1,dt*6);
      g.forEach((i,s) => {
        const p = w.P[i];
        p.x = x; p.z = w.D.proa[j]+(s ? .59 : -.59); p.y = .29; p.a = Math.PI;
      });
    });
  }
  def('remo', {
    ...comum, ...rede('vez','valor','ms'), ...toque('remar'), n: 'Regata a Dois', ic: 'boat',
    d: 'Toque uma vez quando a bolinha entrar no verde. Bem no meio vale 2. Quando os dois acertam na mesma passagem, a canoa ganha mais 2!',
    dur: 23, stick: 0, b: ['Remar',''], ciclo, fase,
    init(w) {
      pares(w);
      const a = w.D.ondas = [.25];
      while (a[a.length-1] < w.dur-2) {
        const t = a[a.length-1], tempo = 1.55-.42*t/w.dur + (w.r()-.5)*.36;
        a.push(t + tempo / Math.sqrt(w.hd));
      }
      // A última faixa termina antes do relógio, para os pacotes em trânsito.
      const escala = (w.dur-.6)/a[a.length-1];
      a.forEach((t,i) => { a[i] = t*escala; });
      w.K.vez = w.P.map(() => -1); w.K.ms = w.P.map(() => -1);
      w.K.valor = w.P.map(() => 0);
      w.D.proa = w.D.grupos.map(() => 4.65);
      barcos(w,0);
    },
    move(w,p,dt,I) {
      if (!I.j || w.end) return;
      const ms = Math.round(w.t*1000), j = ciclo(w,ms/1000);
      if (j < 0 || p.m.remada === j || w.K.vez[p.i] >= j) return;
      p.m.remada = j;
      this.emitir(w,p.i,ms);
    },
    on(w,[tipo,i,ms]) {
      if (!w.lead || w.end || w.t < 0 || tipo !== 'remar' || !w.L.includes(i) ||
          !Number.isInteger(ms) || Math.abs(ms-w.t*1000) > 500) return;
      const t = ms/1000, j = ciclo(w,t), K = w.K;
      if (j < 0 || K.vez[i] >= j) return;
      const erro = Math.abs(fase(w,t,j)-.59);
      const valor = erro <= .085 ? 2 : erro <= .23 ? 1 : 0;
      K.vez[i] = j; K.valor[i] = valor; K.ms[i] = ms;
      const outro = w.D.outro[i];
      const juntos = valor && K.vez[outro] === j && K.valor[outro];
      K.pts[w.D.par[i]] += valor + (juntos ? 2 : 0);
    },
    tick: barcos,
    bot(w,p) {
      const j = ciclo(w,w.t);
      if (j < 0 || p.m.remada === j) return;
      if (p.m.onda !== j) {
        p.m.onda = j;
        p.m.mira = cl(.59 + (w.rr()-.5)*(1.4-1.13*p.k),.09,.95);
      }
      return { j: fase(w,w.t,j) >= p.m.mira };
    },
  });

  // Cofre Duplo. Cada pessoa tem uma fechadura e aguarda o parceiro.
  // O número do cofre impede reaproveitar uma seta na próxima combinação.
  const seta = (w,i) => w.D.senhas[w.K.cofre[w.D.par[i]] % w.D.senhas.length][w.D.lado[i]];
  function posicao(w,j) {
    const n = w.D.grupos.length;
    return [n === 3 && j === 2 ? 0 : j%2 ? 3 : -3, n < 3 ? 0 : j < 2 ? -2.3 : 2.3];
  }
  def('eclusa', {
    ...comum, ...rede('cofre','ok','espera','abre'), ...toque('chave'),
    n: 'Cofre Duplo', ic: 'key', dur: 24, pad: 1, stick: 0, seta, posicao,
    d: 'Cada um toca a seta que vê. As duas chaves certas abrem o cofre. Errou? Tente de novo após o vermelho. Com diamante, vale 3!',
    init(w) {
      pares(w);
      w.D.senhas = Array.from({length:96}, () => [Math.floor(w.r()*4),Math.floor(w.r()*4)]);
      w.K.cofre = w.D.grupos.map(() => 0);
      w.K.ok = w.P.map(() => 0); w.K.espera = w.P.map(() => 0);
      w.K.abre = w.D.grupos.map(() => 0);
      w.D.grupos.forEach((g,j) => {
        const [x,z] = posicao(w,j);
        g.forEach((i,s) => {
          const p = w.P[i];
          p.x = x + (s ? 1.68 : -1.68); p.z = z+.36;
          p.a = s ? -1.78 : 1.78;
        });
      });
    },
    move(w,p,dt,I) {
      const i = p.i, j = w.D.par[i], K = w.K;
      if (!Number.isInteger(I.d) || I.d < 0 || I.d > 3 || w.end || K.ok[i] ||
          w.t*1000 < Math.max(K.abre[j],K.espera[i]) || p.cd > 0) return;
      p.cd = .15;
      this.emitir(w,i,K.cofre[j],I.d);
    },
    on(w,[tipo,i,cofre,d]) {
      if (!w.lead || w.end || w.t < 0 || tipo !== 'chave' || !w.L.includes(i) ||
          !Number.isInteger(d) || d < 0 || d > 3) return;
      const j = w.D.par[i], K = w.K, agora = Math.round(w.t*1000);
      if (cofre !== K.cofre[j] || K.ok[i] || agora < Math.max(K.abre[j],K.espera[i])) return;
      if (d !== seta(w,i)) { K.espera[i] = agora + 550; return; }
      K.ok[i] = 1;
      const outro = w.D.outro[i];
      if (K.ok[outro]) {
        K.ok[i] = K.ok[outro] = 0;
        K.cofre[j]++;
        K.pts[j] += K.cofre[j]%4 === 0 ? 3 : 1;
        K.abre[j] = agora + 440;
      }
    },
    bot(w,p) {
      const i = p.i, j = w.D.par[i], K = w.K;
      if (K.ok[i] || Math.max(K.abre[j],K.espera[i]) > w.t*1000) return;
      if (p.m.quando == null) {
        p.m.quando = w.t + (.27+(1-p.k)*1.15+.3*w.rr())/w.hd;
      }
      if (w.t < p.m.quando) return;
      p.m.quando = null;
      return { d: (seta(w,i) + (w.rr() < .3+.68*p.k ? 0 : 1))%4 };
    },
  });
  if (node) module.exports = M;
})(typeof self !== 'undefined' ? self : this);
