/* Desafios individuais. Os alvos e as janelas de tempo são os mesmos
   em todos os aparelhos. Cada gesto é medido no aparelho que o recebeu. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./p-core.js') : root.RMMini;
  const { def, go, box } = M.H;
  const tau = Math.PI * 2;
  const comum = {
    kind:'pts', maxPts:40, duel:1, stick:0, jp:0, nc:1, filtra:()=>false,
    score: (w,p) => w.K.final ? w.K.final[p.i] : Math.round(p.sc),
    live(w,p) { return String(this.score(w,p)); },
    tick(w) {
      if (w.lead && w.t >= w.dur) w.K.final = w.P.map(p => Math.round(p.sc));
    },
    kp: w => w.K.final || [],
    ks(w,k) {
      if (!w.K.final && k.length === w.n && k.every(s => Number.isInteger(s) && s >= 0 && s <= w.def.maxPts))
        w.K.final = k.slice();
    },
  };
  function premio(w,p,n) {
    p.sc += n;
    p.m.ganho = n;
    p.m.quando = w.t;
    w.fx.push([n ? 'coin' : 'hit',p.x,p.y+.6,p.z,p.i]);
  }
  // O ponteiro dá uma volta por fatia. Nunca há uma segunda chance
  // na mesma volta e o centro do alvo sempre fica longe da emenda.
  const volta = w => Math.min(7, Math.max(0,Math.floor(w.t / 3)));
  const pos = w => (Math.max(0,w.t) / 3 - volta(w)) * tau;
  def('fatia',{
    ...comum, n:'Fatia Perfeita', ic:'cake', b:['Cortar',''], dur:24, sr:4.45,
    d:'Toque quando o ponteiro passar pelo verde. O centro dourado vale 5, o verde vale 2. Um corte por volta!',
    volta, pos,
    init(w) {
      w.D.alvos = Array.from({length:8},(_,i)=>({a:tau*(.31+w.r()*.49), r:(.82-i*.046)/w.hd}));
    },
    move(w,p,dt,I) {
      if (w.t < 0 || w.end) return;
      const i=volta(w), alvo=w.D.alvos[i];
      p.y = Math.max(0, p.y-dt*2);
      if (I.j && p.m.corte !== i) {
        const erro=Math.abs(pos(w)-alvo.a);
        p.m.corte=i;
        p.y=.48;
        premio(w,p,erro < alvo.r*.37 ? 5 : erro < alvo.r ? 2 : 0);
      }
    },
    bot(w,p) {
      const i=volta(w);
      if (p.m.mira!==i) {
        p.m.mira=i;
        p.m.alvo=w.D.alvos[i].a+(w.rr()-.5)*(2.35-1.7*p.k);
      }
      return {j:pos(w)>=p.m.alvo};
    },
  });
  // Gravidade constante em cada descida. Soltar cedo demais aumenta
  // a velocidade de impacto, segurar até o fim perde o pouso.
  const fase = w => Math.min(3,Math.floor(Math.max(0,w.t)/5));
  const grav = w => (3.7+fase(w)*.43)*w.hd;
  def('pouso',{
    ...comum, n:'Pouso Lunar', ic:'rocket-launch', maxPts:20, b:['Frear',''], seg:1, dur:20, fase, grav,
    d:'Segure para frear e solte para descer. Encoste na base em até 5 segundos. Luz verde vale 5 pontos, amarela vale 2.',
    spawn(w,p,k,n) {
      p.x=(k-(n-1)/2)*1.55; p.y=5.65; p.z=0; p.gr=0; p.a=0;
    },
    move(w,p,dt,I) {
      if (w.t<0 || w.end) return;
      const i=fase(w), m=p.m;
      if (m.etapa!==i) {
        m.etapa=i; p.y=5.65; p.vy=0; p.gr=0; p.ca=0;
      }
      if (p.gr) return;
      p.ca=I.h ? 1 : 0;
      p.vy=M.cl(p.vy+grav(w)*dt*(p.ca?1.65:-1),-9,1.75);
      p.y=Math.min(5.65,p.y+p.vy*dt);
      if (p.y>=5.65) p.vy=0;
      if (p.y<=0) {
        premio(w,p,p.vy>=-1.65 ? 5 : p.vy>=-3.15 ? 2 : 0);
        p.y=0; p.vy=0; p.gr=1; p.ca=0;
      } else if (w.t-i*5>4.74) {
        premio(w,p,0);
        p.gr=1; p.ca=0;
      }
    },
    bot(w,p) {
      const m=p.m;
      if (m.guia!==fase(w)) {
        m.guia=fase(w); m.erro=.48+w.rr()*(1.15+6.2*(1-p.k));
      }
      const segura=Math.max(0,p.y);
      return {h:-p.vy>Math.sqrt(2*grav(w)*1.45*segura+m.erro*m.erro)};
    },
  });
  // Cada pérola existe para todos durante 2,8 s. A próxima aparece
  // em forma de anel, para que ninguém precise adivinhar o destino.
  const vez = w => Math.min(8,Math.floor(Math.max(0,w.t)/2.8));
  def('perolas',{
    ...comum, n:'Maré de Pérolas', ic:'waves', maxPts:90, b:['',''], stick:1, dur:25.2, sr:1.55,
    sp:4.8, wall:box(4.75), vez,
    d:'Arraste o controle até a pérola. Chegue cedo para ganhar até 10 pontos! O anel mostra onde vai aparecer a próxima.',
    init(w) {
      const a=w.r()*tau;
      let b=a;
      w.D.pontos=Array.from({length:9},(_,i)=>{
        if (i) b+=(1.3+w.r()*1.65)*(w.r()<.5?1:-1);
        return [Math.cos(b)*3.85,Math.sin(b)*3.85];
      });
    },
    each(w,p) {
      const i=vez(w), [x,z]=w.D.pontos[i];
      if (p.m.ja!==i && Math.hypot(p.x-x,p.z-z)<.98) {
        p.m.ja=i;
        // Um ponto a menos a cada quarto de segundo. Mesmo no fim dá para pontuar.
        premio(w,p,Math.max(1,10-Math.floor((w.t-i*2.8)*4)));
      }
    },
    bot(w,p) {
      const i=vez(w), adiantou=p.m.ja===i && p.k>.68 && w.t-i*2.8>2.42;
      const [x,z]=w.D.pontos[Math.min(i+(adiantou?1:0),8)];
      // Distribui os bots à volta da concha para deixar visíveis os demais.
      const a=tau*p.i/w.n;
      const v=go(p,x+.74*Math.cos(a),z+.74*Math.sin(a));
      if (w.t-i*2.8 < .75*(1.02-p.k) && !adiantou) return {x:0,z:0};
      return {x:v.x*p.k,z:v.z*p.k};
    },
  });
  if (node) module.exports=M;
})(typeof self!=='undefined'?self:this);
