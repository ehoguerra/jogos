/* Três provas de um contra todos. O líder arbitra luz, impactos e votos.
   Cada aparelho envia o controle do próprio personagem. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./p-core.js') : root.RMMini;
  const { def, go, steer, send } = M.H, { cl } = M;
  const comum = {
    cat:'um', min:3, kind:'pts', nc:1, jp:0, b:['',''],
    filtra: () => false,
    score(w,p) {
      const v = this.vantagem(w);
      return v === 0 ? 500 : (v > 0) === (p.i === w.one) ? 1000 : 0;
    },
  };
  // A lista de participantes pode encolher em Último de pé. A numeração
  // dos assentos permanece a mesma durante toda a partida.
  function equipe(w) {
    if (!w.L.includes(w.one)) w.one = w.L[0];
    return w.L.filter(i => i !== w.one);
  }
  const valido = (k, n) => Array.isArray(k) && k.length === n && k.every(Number.isFinite);

  // Pista de dança. A luz pulsa no ritmo indicado pela borda externa.
  def('holofote', {
    ...comum, n:'Fuga do Holofote', ic:'lightbulb', dur:24, sp:4.25,
    d:'Mova a luz com a alavanca e ilumine a turma até encher a barra. Os outros fogem do círculo, que cresce a cada pulso.',
    init(w) {
      const turma = equipe(w), guia = w.P[w.one];
      guia.x = guia.z = 0;
      guia.sp = .91;
      const fase = w.r()*6.28;
      turma.forEach((i,n) => {
        const a = fase + 2*Math.PI*n/turma.length, p = w.P[i];
        p.x = 3.6*Math.sin(a); p.z = 3.3*Math.cos(a);
      });
      // A meta considera a soma do tempo sob a luz, inclusive quando ela
      // cobre vários jogadores. Valores em segundos para salas de 3 a 8.
      w.D = { turma, meta:[14.6, 15.3, 17.6, 20.4, 23.7, 25.7][w.m-3] };
      w.K = { luz:w.P.map(() => 0) };
    },
    wall(w,p) { p.x = cl(p.x,-4.6,4.6); p.z = cl(p.z,-3.7,3.7); },
    // A luz atravessa personagens, mas os corredores não podem se esconder
    // uns dentro dos outros nos cantos da pista.
    each(w,p) {
      if (p.i===w.one) return;
      for (const i of w.D.turma) {
        if (i===p.i) continue;
        const q = w.P[i], x=p.x-q.x, z=p.z-q.z, d=Math.hypot(x,z);
        if (d>=.85) continue;
        const f=(.85-d)*.6;
        p.x += f*(d ? x/d : i<p.i ? 1 : -1);
        p.z += f*(d ? z/d : 0);
      }
      this.wall(w,p);
    },
    pulso(w) {
      const t = (Math.max(0,w.t)*w.hd) % 3.5;
      return cl(Math.min((t-2.15)*2.7,(3.5-t)*2.1),0,1);
    },
    raio(w) { return 1.28 + .95*this.pulso(w); },
    total(w) { return w.D.turma.reduce((s,i) => s + w.K.luz[i],0); },
    ativo(w,i) {
      const p = w.P[i], l = w.P[w.one];
      return Math.hypot(p.x-l.x, p.z-l.z) <= this.raio(w);
    },
    tick(w,dt) {
      if (!w.lead || w.t < 0) return;
      for (const i of w.D.turma) if (this.ativo(w,i)) w.K.luz[i] += dt;
    },
    vantagem(w) { return this.total(w) >= w.D.meta ? 1 : -1; },
    over(w) { return this.vantagem(w) > 0; },
    live(w,p) {
      if (p.i !== w.one) return this.ativo(w,p.i) ? 'Luz!' : 'Livre';
      return Math.min(100,Math.floor(100*this.total(w)/w.D.meta))+'%';
    },
    kp(w) {
      // Preservar a precisão do tempo evita divergências no último quadro.
      return [w.t, w.K.luz.slice()];
    },
    ks(w,k) {
      if (!Number.isFinite(k[0]) || k[0] <= (w.K.v ?? -9) || !valido(k[1],w.n)) return;
      w.K = { v:k[0], luz:k[1].map(t => cl(t,0,w.dur+1)) };
    },
    bot(w,p) {
      const l = w.P[w.one];
      if (p === l) {
        const m = p.m;
        if (!(w.t < m.rever)) {
          m.rever = w.t + .12 + (1-p.k)*.45;
          let melhor = Infinity;
          for (const i of w.D.turma) {
            const q = w.P[i], d = Math.hypot(q.x-p.x,q.z-p.z) + w.rr()*(1-p.k)*2;
            if (d < melhor) {
              melhor = d;
              m.x = q.x + q.vx*.14*p.k;
              m.z = q.z + q.vz*.14*p.k;
            }
          }
        }
        return go(p,m.x,m.z,.22);
      }
      return steer(w,p,(x,z) => {
        const d = Math.hypot(l.x+l.vx*.1*p.k-x, l.z+l.vz*.1*p.k-z);
        const parede = Math.max(0, Math.abs(x)-3.65, Math.abs(z)-2.75);
        return 4/(.4+d) + parede*parede*.9;
      },.12,1.2);
    },
  });

  // Em cada salva todos disparam uma vez. Os alvos são independentes, o
  // lançamento é automático e o escudo só precisa se mover no eixo horizontal.
  def('muralha', {
    ...comum, n:'Defesa do Castelo', ic:'castle-turret', dur:27,
    d:'Deslize para os lados. O guardião bloqueia com o escudo. O grupo mira as pedras, que saem sozinhas. Derrubem a muralha antes do fim!',
    init(w) {
      const turma = equipe(w), guia = w.P[w.one], n = turma.length;
      guia.x = 0; guia.z = -3.25; guia.a = 0;
      const turno = turma.slice();
      for (let i=n-1;i>0;i--) {
        const j = Math.floor(w.r()*(i+1));
        [turno[i],turno[j]] = [turno[j],turno[i]];
      }
      turno.forEach((i,k) => {
        const p = w.P[i];
        p.x = (k-(n-1)/2)*Math.min(10/n,4);
        p.z = 3.5; p.sc = p.x; p.a = Math.PI;
      });
      const disparos = n*7, pausa = 22/disparos;
      w.D = { turma, turno, disparos, pausa, raio:1.18 + n*.055,
        voo:.95/w.hd, meta:Math.ceil(disparos*.33) };
      w.K = { tiros:[], prox:0, dano:0, salvo:0, eventos:[] };
    },
    hora(w,j) { return 2.7 + w.D.pausa*j; },
    falta(w,i) {
      const { turno, disparos } = w.D;
      const j = w.K.prox + (turno.indexOf(i) - w.K.prox % turno.length + turno.length) % turno.length;
      return j >= disparos ? Infinity : Math.max(0,this.hora(w,j) - w.t);
    },
    move(w,p,dt,I) {
      if (w.t < 0 || w.end) return;
      if (p.i === w.one) {
        p.x = cl(p.x + 7.6*dt*I.x,-4.65,4.65);
        p.vx = 7.6*I.x;
      } else {
        p.sc = cl(p.sc + dt*I.x*6.7,-4.6,4.6);
        p.a = Math.atan2(p.sc-p.x,-6.4);
      }
    },
    tick(w) {
      if (!w.lead || w.t < 0) return;
      const { turno, voo, raio, disparos } = w.D, k = w.K;
      if (k.prox < disparos && w.t >= this.hora(w,k.prox)) {
        const i = turno[k.prox++ % turno.length], p = w.P[i];
        k.tiros.push([i, cl(p.sc,-4.6,4.6), w.t]);
      }
      while (k.tiros.length && w.t >= k.tiros[0][2]+voo) {
        const [,x] = k.tiros.shift(), defesa = Math.abs(x-w.P[w.one].x) <= raio;
        if (defesa) k.salvo++; else k.dano++;
        k.eventos.push([x,w.t,+defesa]);
      }
      while (k.eventos.length && w.t-k.eventos[0][1] > .5) k.eventos.shift();
    },
    vantagem(w) { return w.K.dano >= w.D.meta ? -1 : 1; },
    over(w) {
      return w.K.dano >= w.D.meta || w.K.salvo > w.D.disparos-w.D.meta;
    },
    live(w,p) {
      if (p.i === w.one) return Math.max(0,w.D.meta-w.K.dano)+'♥';
      const f = this.falta(w,p.i);
      return f === Infinity ? '✓' : f < .35 ? 'Já!' : f.toFixed(1).replace('.',',');
    },
    kp(w) {
      const k = w.K;
      return [w.t,k.prox,k.dano,k.salvo,k.tiros,k.eventos];
    },
    ks(w,k) {
      const ok = a => Array.isArray(a) && a.length < 8 && a.every(t => valido(t,3));
      if (!Number.isFinite(k[0]) || k[0] <= (w.K.v ?? -9) ||
          !k.slice(1,4).every(v => Number.isInteger(v) && v>=0 && v<=w.D.disparos) ||
          !ok(k[4]) || !ok(k[5]) || !k[4].every(t => w.D.turma.includes(t[0]))) return;
      w.K = { v:k[0], prox:k[1], dano:k[2], salvo:k[3],
        tiros:k[4].map(t=>t.slice()), eventos:k[5].map(t=>t.slice()) };
    },
    bot(w,p) {
      const k = w.K, m = p.m;
      if (p.i === w.one) {
        const t = k.tiros[0];
        if (t && m.id !== t[2]) {
          m.id = t[2]; m.erro = (w.rr()-.5)*(1.25-p.k)*8.1;
          m.atraso = (.24+(1-p.k)*.58)*(.5+w.rr());
        }
        m.x = !t ? 0 : w.t > t[2]+m.atraso ? t[1]+m.erro : p.x;
      } else if (m.id == null || m.id !== k.prox && w.D.turno[(k.prox-1)%w.D.turma.length]===p.i) {
        m.id = k.prox;
        const lado = w.P[w.one].x > 0 ? -1 : 1;
        m.x = (w.rr() < .43+p.k*.37 ? lado : -lado) * (1.2+w.rr()*3.4);
      }
      const x = p.i === w.one ? p.x : p.sc;
      return { x:cl((m.x-x)*6,-1,1), z:0 };
    },
  });

  // Três rodadas de memória visual. A dupla em destaque é trocada por um
  // toque do ilusionista. O grupo pode ajustar o palpite até fechar a urna.
  const ciclo = 9, abrir = 1.6, limite = 4.8, votar = 7.1, revelar = 7.45;
  function rodada(w) { return cl(Math.floor(w.t/ciclo),0,2); }
  function tempo(w) { return w.t - ciclo*rodada(w); }
  function palpite(w,i) {
    const x = w.P[i].sc - 10*(1+rodada(w));
    return Number.isInteger(x) && x>=0 && x<=2 ? x : -1;
  }
  def('cofres', {
    ...comum, n:'Segredo dos Cofres', ic:'key', dur:27, stick:0,
    b:['Trocar',''], bO:['Escolher',''],
    d:'O mágico toca para trocar os cofres iluminados. O grupo segue a chave e toca para alternar entre 1, 2 e 3. Acertem a maioria dos palpites em três rodadas.',
    rodada, tempo, abrir, limite, votar, revelar, palpite,
    init(w) {
      const turma = equipe(w), guia = w.P[w.one];
      guia.x = 0; guia.y = .32; guia.z = -2.75; guia.a = 0;
      turma.forEach((i,k) => {
        const p = w.P[i];
        p.x = (k-(turma.length-1)/2)*Math.min(9/turma.length,3);
        p.z = 2.95; p.a = Math.PI;
      });
      w.D = { turma, alvo:[0,1,2].map(() => Math.floor(w.r()*3)), duracao:.54/w.hd };
      w.K = { trocas:[[],[],[]], placar:[] };
    },
    par(w) { return ((Math.floor((tempo(w)-abrir)/.49)+rodada(w))%3+3)%3; },
    chave(w) {
      let x = w.D.alvo[rodada(w)];
      for (const [a] of w.K.trocas[rodada(w)]) {
        const b = (a+1)%3;
        if (x===a) x=b; else if (x===b) x=a;
      }
      return x;
    },
    livre(w) {
      const t = tempo(w), lista = w.K.trocas[rodada(w)];
      return t >= abrir && t < limite && (!lista.length || t >= lista[lista.length-1][1]+w.D.duracao+.04);
    },
    move(w,p,dt,I) {
      if (w.t < 0 || w.end || !(I.j || I.a)) return;
      if (p.i !== w.one) {
        if (tempo(w) < votar) p.sc = 10*(1+rodada(w)) + (palpite(w,p.i)+1)%3;
      } else if (this.livre(w) && !p.cd) {
        p.cd = w.D.duracao+.04;
        send(w,'troca',p.i,rodada(w),this.par(w));
      }
    },
    filtra: (e,dono) => e[1]==='troca' && Number.isInteger(e[2]) && dono(e[2]),
    on(w,e) {
      const [acao,i,r,a] = e;
      if (!w.lead || w.end || acao !== 'troca' || i!==w.one || r!==rodada(w) ||
          !Number.isInteger(a) || a<0 || a>2 || !this.livre(w)) return;
      w.K.trocas[r].push([a,tempo(w)]);
    },
    tick(w) {
      if (!w.lead || tempo(w)<revelar || w.K.placar.length>rodada(w)) return;
      const certa = this.chave(w);
      w.K.placar.push(w.D.turma.filter(i => palpite(w,i) === certa).length);
    },
    acertos(w) { return w.K.placar.reduce((a,b)=>a+b,0); },
    vantagem(w) { return w.D.turma.length*3 - 2*this.acertos(w); },
    live(w,p) {
      if (p.i===w.one) return '★'+(rodada(w)+1);
      const n = palpite(w,p.i);
      return n<0 ? '–' : String(n+1);
    },
    kp(w) { return [w.t,w.K.trocas,w.K.placar]; },
    ks(w,k) {
      if (!Number.isFinite(k[0]) || k[0] <= (w.K.v ?? -9) ||
          !Array.isArray(k[1]) || k[1].length !== 3 ||
          !k[1].every(a => Array.isArray(a) && a.length <= 8 &&
            a.every(t => valido(t,2) && [0,1,2].includes(t[0]) && t[1]>=abrir && t[1]<limite)) ||
          !Array.isArray(k[2]) || k[2].length>3 ||
          !k[2].every(x => Number.isInteger(x) && x>=0 && x<=w.D.turma.length)) return;
      w.K = { v:k[0], trocas:k[1].map(a=>a.map(t=>t.slice())), placar:k[2].slice() };
    },
    bot(w,p) {
      const m = p.m, r = rodada(w), t = tempo(w);
      if (p.i === w.one) {
        if (this.livre(w) && w.rr() < .09+.17*p.k) return { j:1 };
      } else if (t > limite+w.D.duracao && t < votar) {
        if (m.r !== r) {
          m.r = r;
          const trocas = w.K.trocas[r].length;
          const segue = w.rr() < Math.max(0, .61+p.k*.43-trocas*.128);
          m.escolha = segue ? this.chave(w) : Math.floor(w.rr()*3);
          m.prox = t+w.rr()*.35;
        }
        if (palpite(w,p.i)!==m.escolha && t>=m.prox) {
          m.prox = t+.18;
          return { j:1 };
        }
      }
      return {};
    },
  });
  if (node) module.exports = M;
})(typeof self !== 'undefined' ? self : this);
