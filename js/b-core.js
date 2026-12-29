/* Briga de Mola. O líder arbitra quem segura quem. Cada participante
   simula o próprio movimento e recebe o impulso na hora de ser solto. */
(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const M = node ? require('./p-core.js') : root.RMMini;
  const { def, send, near, go, chance, walk, bump, knock } = M.H;
  const raio = t => Math.max(2.2,5.4-Math.max(0,t-6)*.145);
  const fluxo = (t,x) => (x<0 ? 1 : -1) * (1.8 + Math.max(0,t)*.075) * Math.tanh(Math.sin(t*.92+1)*4);
  const molas = t => [0,1,2].map(i=>{
    const a = Math.max(0,t)*.57 + i*Math.PI*2/3;
    return [2.25*Math.sin(a),2.25*Math.cos(a)];
  });
  const dono = (w,i) => w.K.preso.indexOf(i);
  const placar = (w,p) => p.al ? 9000 + p.hp*100 + w.K.pontos[p.i] : Math.max(0, Math.round(p.out * 100));
  function soltar(w,i) {
    const j = w.K.preso[i];
    w.K.preso[i] = -1;
    w.D.trava[i] = w.t + .83;
    if (j>=0) w.D.trava[j] = w.t + .52;
  }
  function lancar(w,i,escapou) {
    const p = w.P[i], j = w.K.preso[i], q = w.P[j];
    if (!q) return;
    const tempo = w.t-w.K.inicio[i];
    soltar(w,i);
    const a = p.a, vx = Math.sin(a), vz = Math.cos(a);
    if (escapou) {
      send(w,'h',i,-vx*5,3,-vz*5,.29,j);
      send(w,'h',j,vx*2.2,4,vz*2.2,.1,i);
    } else {
      const v = Math.min(12.4,8.6 + 2.15*tempo + w.t*.09);
      send(w,'h',j,vx*v,5.15,vz*v,.48,i);
      w.K.pontos[i]++;
      w.fx.push(['dash',p.x,p.y+.4,p.z,p.i]);
    }
    p.cd = .83;
    p.sp = 1;
  }
  function agarrar(w,i) {
    const p = w.P[i], k = w.K;
    if (!p.al || p.st || dono(w,i)>=0 || w.D.trava[i]>w.t) return;
    if (k.preso[i]>=0) return lancar(w,i,false);
    w.D.trava[i] = w.t + .32;
    const [q,d] = near(w,p,q=>M.foe(w,i,q.i) && q.inv<=0 && dono(w,q.i)<0 &&
      Math.abs(p.y-q.y)<1.22 && q.y>-.25);
    if (!q || d>1.55) return;
    const a = Math.atan2(q.x-p.x,q.z-p.z);
    if (k.preso[q.i]>=0) {
      // Interromper o agarrão de um rival salva o colega que estava preso.
      soltar(w,q.i);
      send(w,'h',q.i,Math.sin(a)*8,3.6,Math.cos(a)*8,.36,i);
      return;
    }
    p.a = a;
    k.preso[i] = q.i;
    k.inicio[i] = w.t;
    k.fuga[i] = 0;
    w.fx.push(['hit',q.x,q.y+.54,q.z]);
  }
  const luta = {
    kind:'surv', duel:1, dur:36, hp:3, sp:4.45, sr:3.52, jp:7.3, fall:-1.6, b:['Pular','Agarrar'],
    raio, fluxo, molas,
    init(w) {
      w.K = {preso:w.P.map(()=>-1),inicio:w.P.map(()=>0),pontos:w.P.map(()=>0),fuga:w.P.map(()=>0)};
      w.D = {trava:w.P.map(()=>0)};
    },
    back(w,p) {
      if (--p.hp<=0) return M.H.die(w,p);
      const a = p.ix * Math.PI*2 / w.m + .4;
      M.H.back(w,p,Math.sin(a)*1.08,Math.cos(a)*1.08,1.65);
      p.a = a + Math.PI;
      p.cd = .5;
    },
    act(w,p) {
      if (p.y<-.2 || w.t<0) return;
      const i=p.i;
      p.inv=0;
      p.cd=.36;
      if (w.K.preso[i]<0) {
        const [q,d] = near(w,p,q=>M.foe(w,i,q.i));
        if (q && d>1.55 && p.gr) {
          // Uma investida curta ajuda a alcançar o adversário no celular.
          p.a=Math.atan2(q.x-p.x,q.z-p.z);
          p.vx=Math.sin(p.a)*6.6; p.vz=Math.cos(p.a)*6.6; p.ds=.15;
          w.fx.push(['dash',p.x,p.y,p.z,p.i]);
        }
      }
      send(w,'pega',i);
    },
    filtra: (e,ok,lead) => e[1]==='h' ? lead : ['pega','fuga'].includes(e[1]) && Number.isInteger(e[2]) && ok(e[2]),
    on(w,[tipo,i]) {
      if (!w.lead || !w.L.includes(i) || w.t<0 || w.end) return;
      if (tipo==='pega') agarrar(w,i);
      if (tipo==='fuga') {
        const k=dono(w,i);
        if (k>=0 && ++w.K.fuga[k]>=2) lancar(w,k,true);
      }
    },
    move(w,p,dt,I) {
      if (w.end) return;
      if (dono(w,p.i)>=0) {
        if (I.j) send(w,'fuga',p.i);
        return;
      }
      p.sp = w.K.preso[p.i]>=0 ? .68 : 1;
      walk(w,p,dt,I);
      if (p.al) bump(w,p);
    },
    each(w,p,dt) {
      if (dono(w,p.i)>=0 || !p.gr) return;
      if (w.id==='carga') p.z += fluxo(w.t,p.x)*dt;
      if (w.id==='molas') for (const [x,z] of molas(w.t)) {
        const dx=p.x-x, dz=p.z-z, r=Math.hypot(dx,dz);
        if (r<.98) {
          const a=Math.atan2(dx,dz);
          knock(w,p,Math.sin(a)*8.5,6.3,Math.cos(a)*8.5,.32,-1);
        }
      }
    },
    tick(w) {
      for (const i of w.L) {
        const p=w.P[i], q=w.P[w.K.preso[i]];
        if (!q) continue;
        if (!p.al || !q.al || p.st>0) { if (w.lead) soltar(w,i); continue; }
        if (w.lead && w.t-w.K.inicio[i]>=1.55) { lancar(w,i,false); continue; }
        q.x=p.x+Math.sin(p.a)*.69; q.z=p.z+Math.cos(p.a)*.69;
        q.y=p.y+.74+.065*Math.sin(13*w.t);
        q.gr=0; q.co=0; q.a=p.a+Math.PI; q.vx=q.vz=q.vy=0;
      }
    },
    bot(w,p,dt) {
      const m=p.m, k=w.K, i=p.i;
      if (dono(w,i)>=0) return {x:0,z:0,j:chance(w,p,dt,1.7*p.k)};
      const r=Math.hypot(p.x,p.z);
      if (k.preso[i]>=0) {
        const a = r>.65 ? Math.atan2(p.x,p.z) : p.a;
        const tempo = w.t-k.inicio[i];
        return {x:Math.sin(a),z:Math.cos(a),a:tempo>.46 && (r>2.85 || tempo>1.1)};
      }
      const [q,d]=near(w,p,q=>M.foe(w,i,q.i));
      if (!q) return go(p,0,0);
      const a = go(p,q.x,q.z,.86);
      if (d<1.5 && p.cd<=0 && chance(w,p,dt,3+9*p.k*p.k)) a.a=1;
      if (w.id==='molas' && p.gr && molas(w.t+.38).some(([x,z])=>Math.hypot(x-p.x-p.vx*.34,z-p.z-p.vz*.34)<1.2)) {
        if (chance(w,p,dt,6*p.k)) a.j=1;
      }
      if (w.id==='carga' && p.gr) a.z -= fluxo(w.t,p.x)*p.k/4;
      if (w.id==='boia' && r>raio(w.t)-.28 && d>1.6) return go(p,0,0);
      if (d<2.4 && d>1.5 && p.gr && w.t>(m.salto||0) && chance(w,p,dt,.8*p.k)) {a.j=1;m.salto=w.t+2;}
      return a;
    },
    live(w,p) { return !p.al ? 'fora' : dono(w,p.i)>=0 ? 'pule!' : w.K.preso[p.i]>=0 ? 'lance!' : '♥'.repeat(M.cl(p.hp,0,3)); },
    score(w,p) { return w.K.final ? w.K.final[p.i] : placar(w,p); },
    kp(w) {
      if (w.end && !w.K.final) w.K.final=w.P.map(p=>placar(w,p));
      return [w.K.preso,w.K.inicio.map(t=>Math.round(t*100)),w.K.pontos,w.K.fuga,w.K.final];
    },
    ks(w,k) {
      if (w.K.final || k.length<4 || !k.slice(0,4).every(a=>Array.isArray(a) && a.length===w.n && a.every(Number.isInteger))) return;
      if (!k[0].every((v,i)=>v===-1 || (v!==i && w.L.includes(v) && k[0][v]===-1))) return;
      const alvos=k[0].filter(i=>i>=0);
      if (new Set(alvos).size!==alvos.length || !k[2].every(x=>x>=0 && x<=99) ||
        !k[3].every(x=>x>=0 && x<=2)) return;
      if (k[4]!=null && (!Array.isArray(k[4]) || k[4].length!==w.n ||
        !k[4].every(x=>Number.isInteger(x) && x>=0 && x<=9399))) return;
      w.K.preso=k[0].slice(); w.K.inicio=k[1].map(t=>t/100); w.K.pontos=k[2].slice(); w.K.fuga=k[3].slice();
      if (k[4]) w.K.final=k[4].slice();
    },
  };
  const guia = 'Três vidas! Chegue perto e toque em Agarrar. Mire com a alavanca e toque de novo para lançar. Preso? Pule duas vezes!';
  def('boia',{...luta,n:'Boia à deriva',ic:'waves',d:guia+' A boia encolhe.',ground:(w,x,z)=>Math.hypot(x,z)<=raio(w.t)?0:null});
  def('carga',{...luta,n:'Carga solta',ic:'factory',d:guia+' Cuidado com as esteiras.',ground:(w,x,z)=>Math.max(Math.abs(x),Math.abs(z))<=5?0:null});
  def('molas',{...luta,n:'Trinca de molas',ic:'spiral',d:guia+' Salte sobre as molas.',ground:(w,x,z)=>Math.hypot(x,z)<=5.1?0:null});
  if (node) module.exports=M;
})(typeof self !== 'undefined' ? self : this);
