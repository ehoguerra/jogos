/* Festa Relâmpago. O mostrador do bolo, as luzes de pouso e a próxima
   pérola leem diretamente as mesmas medidas usadas pelo motor. */
(function(root){
  'use strict';
  const T=root.THREE, {VIS,K}=root.RMArena, {kit,add,inst,glow}=K;
  const tau=2*Math.PI, creme='#fff3cf', noite='#253052', ouro='#ffcc3c';
  const premio=(p,t)=> t-p.m.quando < .75 ? (p.m.ganho?'+'+p.m.ganho:'Ops!') : '';
  function faixa(el,texto,cor) {
    if (el._frase===texto && el._cor===cor) return;
    el._cor=cor;
    el._frase=texto;
    el.className='placa-relampago';
    el.textContent=texto;
    el.style.background=cor||noite;
  }
  VIS.fatia=({g,w})=>{
    kit(g,k=>{
      k.cyl(5.35,5.19,.75,'#944caf',0,-.76,0,56)
        .cyl(5.25,5.36,.19,'#ffd6cb',0,-.18,0,56)
        .cyl(3.67,3.62,.26,'#bb6838',0,0,0,56)
        .cyl(3.67,3.67,.17,creme,0,.26,0,56)
        .cyl(3.67,3.67,.26,'#c17738',0,.43,0,56)
        .cyl(3.71,3.69,.15,'#ff6592',0,.69,0,56);
      for(let i=0;i<32;i++){
        const a=i*tau/32, x=Math.sin(a),z=Math.cos(a);
        k.sph(.34,creme,x*3.41,.83,z*3.41,1,.84,1,7);
        if (!(i%4)) {
          k.sph(.23,'#db1c46',x*3.41,1.12,z*3.41);
          k.beam([x*3.41,1.25,z*3.41],[x*3.25,1.59,z*3.41],.04,'#358547');
        }
        k.box(.1,.04,i%4===0?.46:.21,creme,x*2.85,.86,z*2.85,a);
      }
      k.cyl(.47,.6,.24,'#ffce45',0,1,0,24);
    });
    const ponteiro=kit(g,k=>k.box(.29,.13,3,noite,0,.96,1.48)
      .box(.1,.04,2.85,'#fff',0,1.09,1.48)
      .sph(.28,'#d61f48',0,1.32,0));
    // Setores unidos ao topo. A rotação segue a convenção XZ do ponteiro.
    const setor=(cor,y)=>add(g,new T.BufferGeometry(),glow(cor),0,y,0);
    const verde=setor('#0acf98',.88), meio=setor('#ffdd38',.90);
    let atual=-1;
    return {
      cam:{w:11.6,d:11.6,h:1.6,pit:1.23},sc:.94,
      tick(){
        const i=w.def.volta(w);
        if (i!==atual) {
          atual=i;
          const alvo=w.D.alvos[i];
          for(const m of [verde,meio]){
            const r=alvo.r*(m===meio ? .37 : 1);
            m.geometry.dispose();
            m.geometry=new T.RingGeometry(.42,3.04,32,1,alvo.a-r-Math.PI/2,2*r).rotateX(-Math.PI/2);
          }
        }
        ponteiro.rotation.y=w.def.pos(w);
      },
      ui(p,el,t) {
        const i=w.def.volta(w), aviso=premio(p,t);
        faixa(el,aviso || (p.m.corte===i ? 'Aguarde' : 'Corte '+(i+1)+'/8'),aviso ? (p.m.ganho?'#096948':'#a02f4b'):noite);
      }
    };
  };

  VIS.pouso=({g,w,cols})=>{
    const largura=Math.max(w.m*1.55+1,9);
    kit(g,k=>{
      k.box(largura,.7,3.8,'#687a9d',0,-.8,0).box(largura,.14,3.84,'#b8c7da',0,-.19,0);
      for(const i of w.L){
        const x=w.P[i].x;
        k.cyl(.73,.77,.14,noite,x,-.15,0,8)
          .cyl(.58,.62,.09,cols[i],x,-.08,0,8);
        for(const l of [-1,1]) {
          k.box(.06,6.5,.06,'#8f9abf',x+.74*l,0,-.82);
          for(let j=1;j<7;j++) k.box(.16,.06,.11,creme,x+.74*l,j,-.82);
        }
      }
      for(let i=0;i<22;i++) k.ico(.15+.18*(i%3),'#8694b0',Math.cos(i*6.59)*largura*.45,-.08,-1.68,.93,1.5,.88,i);
    });
    const bases=inst(g,new T.CylinderGeometry(.53,.35,.38,8),w.n,glow('#fff'));
    const chamas=inst(g,new T.ConeGeometry(.32,1.16,9).rotateZ(Math.PI),w.n,glow('#ffad22'));
    const semaforo=p=>p.vy>=-1.65 ? '#37ef99' : p.vy>=-3.15 ? ouro : '#ff5043';
    return {
      cam:{w:largura+.4,d:4.2,h:8.45,pit:.32,t:[0,3.4,0]},sc:.83,lift:.33,
      tick(t){
        for (const i of w.L) {
          const p=w.P[i];
          bases.at(i,p.x,p.y+.16,p.z);
          bases.col(i,p.gr && p.m.ganho===0 ? '#ff5043' : semaforo(p));
          if (p.ca && !p.gr) chamas.at(i,p.x,p.y-.55,0,1,0,0,0,.81+.16*Math.sin(46*t));
          else chamas.off(i);
        }
      },
      ui(p,el,t) {
        const i=w.def.fase(w), faltam=Math.max(0,Math.ceil((i+1)*5-t));
        const msg=p.gr ? premio(p,t)||'Aguarde' : p.vy>=-1.65 ? 'Suave' : p.vy>=-3.15 ? 'Atenção' : 'Freie!';
        faixa(el,msg+' · '+Math.min(5,faltam)+'s',p.gr ? noite : p.vy>=-1.65?'#096948':p.vy>=-3.15?'#995300':'#ab2d42');
      }
    };
  };

  VIS.perolas=({g,w})=>{
    kit(g,k=>{
      k.add(new T.RoundedBoxGeometry(10.65,.64,10.65,3,.3),'#125479',0,-.37,0)
        .add(new T.RoundedBoxGeometry(10.48,.24,10.48,3,.11),'#22bdb9',0,-.13,0);
      for (let i=0;i<38;i++) {
        const x=Math.sin(i*41.9)*4.7,z=Math.cos(i*2.1)*4.65;
        k.box(.45,.015,.065,'#7dece1',x,0,z,.25);
      }
      for(const l of [-1,1]) for(const m of [-1,1]) {
        const x=l*4.92,z=m*4.92;
        k.cyl(.26,.29,.7,'#a36140',x,-.2,z,9).cyl(.29,.28,.2,creme,x,.26,z);
        k.add(new T.TorusGeometry(.45,.15,6,18),'#ed5d4c',x,.1,z,Math.PI/2);
      }
    });
    const perola=kit(g,k=>{
      for (let i=-3;i<=3;i++) k.sph(.42,'#fd83ad',i*.16,.12,.06*Math.abs(i),.51,.47,1.44,7);
      k.sph(.54,'#fff5de',0,.83,0).sph(.14,'#fff',-.2,1.28,.18);
    });
    const anel=(cor,r)=>add(g,new T.RingGeometry(r-.105,r,40).rotateX(-Math.PI/2),glow(cor));
    const prox=anel(creme,.75), agora=anel(ouro,1.02);
    return {
      cam:{w:11.6,d:11.6,h:1.8,pit:1.12},
      tick(t) {
        const i=w.def.vez(w), [x,z]=w.D.pontos[i];
        perola.position.set(x,.1+.12*Math.sin(6*t),z);
        agora.position.set(x,.034,z);
        prox.visible=i<8;
        if (prox.visible) {
          const [nx,nz]=w.D.pontos[i+1];
          prox.position.set(nx,.03,nz);
          prox.scale.setScalar(.78+.16*Math.sin(8*t));
        }
      },
      ui(p,el,t) {
        const i=w.def.vez(w);
        faixa(el,premio(p,t) || (p.m.ja!==i?'Pérola '+(i+1)+'/9':i===8?'Feito!':'Vá ao anel'),p.m.ja===i?'#096948':noite);
      }
    };
  };
})(self);
