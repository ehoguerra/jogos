/* Uma pessoa contra a turma. Pisos, cenários e sinalização das três provas. */
(function (root) {
  'use strict';
  const T = root.THREE, { VIS, K:{ kit, add, inst, glow } } = root.RMArena;
  const { cl } = root.RMMini, pi = Math.PI;
  const ouro = '#ffd147', marfim = '#fffae6', noite = '#282344';
  const plano = (a,b) => new T.RingGeometry(a,b,40).rotateX(-pi/2);
  const bloco = (x,y,z) => new T.BoxGeometry(x,y,z);
  const brilho = new T.Color();
  function plataforma(a, largura, fundo, cor, tinta, pintar) {
    kit(a.g,k => {
      k.add(new T.RoundedBoxGeometry(largura+.45, .72, fundo+.45, 2, .18),cor,0,-.38,0);
      k.add(new T.RoundedBoxGeometry(largura+.4, .2, fundo+.4, 2, .09),tinta,0,-.12,0);
    },0);
    a.g.add(a.st.board(largura,fundo,70,c => {
      c.translate(50*largura,50*fundo);
      pintar(c);
    },.009));
  }
  function circulo(c,x,y,r,cor,linha=0) {
    c.beginPath(); c.arc(x,y,r,0,2*pi);
    if (linha) { c.strokeStyle=cor; c.lineWidth=linha; c.stroke(); }
    else { c.fillStyle=cor; c.fill(); }
  }
  function estrela(c,x,y,r,cor) {
    c.beginPath();
    for (let i=0;i<8;i++) {
      const a=i*pi/4, d=i%2?r*.32:r;
      c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    c.fillStyle=cor; c.fill();
  }

  VIS.holofote = a => {
    const {g,w,cols} = a, luz=w.P[w.one], roxo='#5846bf', rosa='#ff53ad', gelo='#69ffed';
    plataforma(a,10.5,8.8,noite,roxo,c => {
      c.fillStyle='#170f43'; c.fillRect(-525,-440,1050,880);
      const paleta=['#322675','#332572','#412678','#262266','#293179'];
      for(let x=-5;x<=5;x++) for(let z=-4;z<=4;z++) {
        c.fillStyle=paleta[(x*x+z*z+2)%5];
        c.fillRect(x*95.5-45,z*97.4-46,90,92);
        if (!((x-z)%3)) estrela(c,x*95,z*97,12,'#9788fa');
      }
      for (const lado of [-1,1]) {
        c.fillStyle=lado>0?rosa:gelo;
        c.fillRect(504*lado-4,-415,8,830);
        for(let i=0;i<5;i++) c.fillRect(-432+i*196,415*lado,84,5);
      }
      circulo(c,0,0,197,'#a687ff',4);
      circulo(c,0,0,174,'#d2a3ff',3);
      estrela(c,0,0,124,'#634396');
      estrela(c,0,0,80,'#433680');
    });
    // Alto-falantes e barras do equalizador dividem uma malha estática.
    kit(g,k=>{
      for(const s of [-1,1]){
        for(const x of [4.55,5.22]) {
          k.box(.64,1.54,.62,noite,s*x,0,-4.49);
          for(const y of [.39,1.06]) {
            k.cyl(.26,.26,.08,'#6a4a99',s*x,y,-4.17,14,pi/2);
            k.cyl(.19,.19,.07,'#171131',s*x,y,-4.11,14,pi/2);
            k.cyl(.09,.09,.07,s<0?gelo:rosa,s*x,y,-4.06,12,pi/2);
          }
        }
      }
      k.box(8.24,.86,.41,noite,0,0,-4.46);
      k.box(8.6,.14,.43,noite,0,.04,4.29);
    },0);
    const equalizador=inst(g,bloco(.26,1,.2).translate(0,.5,0),24,glow('#fff'));
    const medidor=inst(g,bloco(.37,.12,.32),20,glow('#fff'));
    for(let i=0;i<24;i++) equalizador.col(i,i<12?gelo:rosa);
    for(let i=0;i<20;i++) medidor.at(i,(i-9.5)*.42,.18,4.29);
    const facho=add(g,new T.CylinderGeometry(.11,1,2.95,32,1,true),glow('#ffed81',.17));
    const faixa=add(g,plano(0,1),glow('#ffe35f',.48));
    const borda=add(g,plano(.93,1),glow(marfim));
    const aro=add(g,plano(.965,1),glow(ouro,.54));
    const lampada=kit(g,k=>{
      k.cyl(.25,.35,.38,noite,0,0,0,12);
      k.cyl(.34,.29,.16,ouro,0,-.14,0,12);
      k.cyl(.31,.31,.14,cols[w.one],0,.22,0,12);
      k.sph(.16,marfim,0,.4,0);
    },0);
    const aviso=inst(g,plano(.41,.55),w.n,glow('#ff7662'));
    let ultima=-1;
    return {
      cam:{w:11.5,d:10.5,h:1.9,pit:1.04}, hide:p=>p.i===w.one,
      tick(t){
        const r=w.def.raio(w), pulso=w.def.pulso(w), {x,z}=luz;
        facho.position.set(x,1.53,z); facho.scale.set(r,1,r);
        lampada.position.set(x,3.02,z); lampada.rotation.y=t;
        for(const obj of [faixa,borda,aro]) {
          obj.position.set(x,obj===aro ? .037 : obj===borda ? .034 : .025,z);
          obj.scale.setScalar(obj===aro?2.23:r);
        }
        borda.material.color.set(marfim).lerp(brilho.set(ouro),pulso);
        for(const i of w.D.turma){
          const p=w.P[i];
          if (w.def.ativo(w,i)) aviso.at(i,p.x,.046,p.z,1+.07*Math.sin(18*t));
          else aviso.off(i);
        }
        for(let i=0;i<24;i++){
          const altura=.19+.29*(1+Math.sin(t*7+i*1.44))+.35*pulso;
          equalizador.at(i,(i-11.5)*.33,.09,-4.24,1,0,0,0,altura,1);
        }
        const carga=Math.floor(20*w.def.total(w)/w.D.meta);
        if (ultima!==carga) {
          if (ultima>=0 && a.on) a.A.X.play('tick');
          for(let i=0;i<20;i++) medidor.col(i,i<carga?ouro:'#504270');
          ultima=carga;
        }
      },
    };
  };

  VIS.muralha = a => {
    const {g,w,cols} = a, {turma,raio,voo}=w.D;
    const azul='#315fbf', agua='#66edff', pedra='#a798a9', rocha='#746681';
    plataforma(a,11.8,9.4,'#784438','#e9b977',c=>{
      c.fillStyle='#76be75'; c.fillRect(-590,-470,1180,940);
      for(let i=0;i<47;i++){
        c.fillStyle=i%2?'#5ca861':'#98d16c';
        c.fillRect((i*111)%1140-570,(i*71)%840-410,14,7);
      }
      c.fillStyle='#e7bd72'; c.fillRect(-590,-470,1180,194); c.fillRect(-590,185,1180,285);
      c.fillStyle='#3486bd'; c.fillRect(-590,-78,1180,125);
      c.fillStyle='#56b2de'; c.fillRect(-590,-66,1180,105);
      for(let i=0;i<18;i++){
        c.fillStyle='#9decfb'; c.fillRect(-580+(i*179)%1100,-55+(i*59)%90,40,6);
      }
      c.strokeStyle='#834933'; c.lineWidth=8; c.strokeRect(-81,-113,162,180);
      for(let i=0;i<6;i++){
        c.fillStyle=i%2?'#bc7042':'#e49e50'; c.fillRect(-84,-113+i*30,168,28);
      }
      c.fillStyle=marfim; c.fillRect(-525,-250,1050,6);
      for(let i=-5;i<=5;i++) c.fillRect(100*i-2,-249,4,21);
      for(const i of turma) {
        circulo(c,w.P[i].x*100,357,50,cols[i]);
        circulo(c,w.P[i].x*100,357,52,marfim,5);
      }
    });
    kit(g,k=>{
      k.box(10.9,.61,.64,rocha,0,0,-4.36);
      for(let i=-6;i<=6;i++) {
        k.box(.74,.47,.66,pedra,.78*i,.19,-4.36);
        k.box(.42,.28,.46,'#d6cad0',.78*i,.66,-4.36);
      }
      for(const s of [-1,1]){
        const x=s*5.4;
        k.cyl(.57,.66,1.68,pedra,x,0,-4.29,8);
        k.cyl(.66,.6,.2,rocha,x,1.6,-4.29,8);
        k.cone(.74,1.12,azul,x,1.8,-4.29,8);
        k.box(.18,.48,.12,noite,x,.7,-3.69);
        k.sph(.13,ouro,x,2.93,-4.29);
        k.box(.55,.3,.08,ouro,x-s*.27,2.95,-4.29);
        for(const f of [-1,1]) {
          k.cyl(.09,.09,.57,'#824f41',s*.95,0,f*.9-.22,8);
          k.sph(.13,'#f9d77a',s*.95,.55,f*.9-.22);
        }
      }
      for(const i of turma){
        const x=w.P[i].x;
        k.box(.67,.22,.62,'#854835',x,.09,2.33);
        k.box(.48,.15,.6,cols[i],x,.31,2.33);
        for(const s of [-1,1]) k.cyl(.19,.19,.14,'#552f2c',x+s*.32,.15,2.38,10,0,0,pi/2);
      }
    });
    const escudo=kit(g,k=>{
      k.box(raio*2,.27,.32,azul,0,.05,0);
      k.box(raio*2,.12,.35,agua,0,.32,0);
      k.box(raio*2,.09,.35,ouro,0,.43,0);
      for(const s of [-1,1]) k.box(.16,.72,.35,ouro,s*(raio-.08),0,0);
      k.box(.45,.45,.1,marfim,0,.09,.2,0,0,pi/4);
    });
    const bolas=inst(g,new T.IcosahedronGeometry(.26,1),5,new T.MeshLambertMaterial({color:'#fff'}));
    const cauda=inst(g,new T.SphereGeometry(.22,6,4),15,glow(ouro));
    const mira=inst(g,plano(.62,1),2*w.n,glow('#fff')), alvo=inst(g,plano(.8,1),5,glow('#ff452e'));
    const percurso=inst(g,bloco(.085,.05,.19),w.n*18,glow('#fff'));
    const preparados=inst(g,new T.IcosahedronGeometry(.245,1),w.n,glow('#fff'));
    for (const i of turma) {
      mira.col(i,cols[i]); mira.col(w.n+i,marfim);
      for(let j=0;j<9;j++) {
        percurso.col(9*i+j,cols[i]);
        percurso.col(9*(w.n+i)+j,marfim);
      }
    }
    let impacto=-10;
    return {
      cam:{w:12.4,d:10.6,h:2.4,pit:1.02},
      tick(t){
        const k=w.K, ultimo=k.eventos[k.eventos.length-1], recuo=ultimo && ultimo[2]?cl(1-(t-ultimo[1])*5,0,1):0;
        escudo.position.set(w.P[w.one].x,.015,-2.65-recuo*.28);
        for (const i of turma) {
          const p=w.P[i], falta=w.def.falta(w,i), local=a.on && a.A.isMine(i);
          const desta=local || falta < .67;
          preparados.at(i,p.x,.59,2.3,falta===Infinity?0:cl(1-falta/3.2,.2,1));
          preparados.col(i,falta<.75?ouro:noite);
          if (desta && falta<Infinity) {
            // Borda clara na mira local, inclusive para peões verdes sobre a grama.
            if (local) mira.at(w.n+i,p.sc,.04,-2.16,.52);
            mira.at(i,p.sc,.056,-2.16,local ? .44 : .33);
            const ang=Math.atan2(p.sc-p.x,-4.42);
            for(let j=0;j<9;j++){
              const u=(j+.5)/9, x=p.x+(p.sc-p.x)*u, z=2.2-4.36*u;
              if(local) percurso.at(9*(w.n+i)+j,x,.06,z,2.05,ang,0,0,.2,1.62);
              percurso.at(9*i+j,x,.084,z,local?1.36:.82,ang);
            }
          } else {
            mira.off(i);
            if (local) mira.off(w.n+i);
            for(let j=0;j<9;j++) {
              percurso.off(9*i+j);
              if(local) percurso.off(9*(w.n+i)+j);
            }
          }
        }
        for(let j=0;j<5;j++){
          const tiro=k.tiros[j];
          if(!tiro){
            bolas.off(j); alvo.off(j);
            for(let l=0;l<3;l++) cauda.off(j*3+l);
            continue;
          }
          const [i,dest,inicio]=tiro, x=w.P[i].x;
          const u=cl((t-inicio)/voo,0,1);
          bolas.col(j,cols[i]); alvo.at(j,dest,.05,-2.5,.62-u*.24);
          for(let l=0;l<4;l++){
            const v=cl(u-l*.055,0,1), y=.52+Math.sin(pi*v)*1.52;
            (l?cauda:bolas).at(l?j*3+l-1:j,x+(dest-x)*v,y,2.3-v*4.94,1-.19*l,t*8);
          }
        }
        for(const [x,tempo,salvo] of k.eventos) if (tempo>impacto) {
          impacto=tempo;
          if (a.on) {
            a.burst(x,.44,-2.53,salvo?agua:'#ff652d');
            a.A.X.play(salvo?'hit':'boom');
            if (!salvo) a.shake(.09);
          }
        }
      },
    };
  };
  VIS.cofres = a => {
    const {g,w,cols}=a, d=w.def, lat=i=>(i-1)*3.35;
    const cobre='#af5b26', bordo='#6a1749', rubi='#be3261', verde='#72fcce';
    plataforma(a,11.6,8.1, bordo,ouro,c=>{
      c.fillStyle='#3b173b'; c.fillRect(-580,-405,1160,810);
      c.fillStyle=bordo; c.fillRect(-557,-385,1114,770);
      c.strokeStyle='#e09e56'; c.lineWidth=4; c.strokeRect(-540,-365,1080,730);
      for(let i=0;i<13;i++) estrela(c,(i-6)*84,344,10,'#ff928a');
      for(let i=0;i<3;i++){
        const x=lat(i)*100;
        circulo(c,x,0,129,'#401534'); circulo(c,x,0,133,'#a95560',5);
        for (const lado of [-1,1]) estrela(c,x+lado*87,150,16,ouro);
        circulo(c,x,142,51,'#ffe19f'); circulo(c,x,142,53,ouro,5);
        c.fillStyle='#3b173b'; c.font='900 83px sans-serif';
        c.textAlign='center'; c.textBaseline='middle'; c.fillText(i+1,x,147);
      }
    });
    kit(g,k=>{
      for(const s of [-1,1]) {
        const x=s*5.4;
        for(const z of [-3.5,3.5]){
          k.cyl(.21,.25,1.55,cobre,x,0,z,10);
          k.cyl(.32,.34,.15,ouro,x,.05,z,10);
          k.cyl(.32,.25,.21,ouro,x,1.38,z,10);
          k.ico(.29,ouro,x,1.81,z);
        }
        for(let j=0;j<8;j++) {
          const xx=s*(1.75+j*.5);
          k.cyl(.34,.34,1.48+j*.15,j%2?bordo:rubi,xx,0,-3.9,9);
          k.sph(.33,ouro,xx,1.48+j*.15,-3.9,1,.4,1);
        }
      }
      k.cyl(.92,.96,.24,noite,0,.01,-2.75,24);
      k.cyl(.92,.92,.07,ouro,0,.25,-2.75,24);
    },0);
    const cofres=[0,1,2].map(()=>{
      const base=new T.Group(); g.add(base);
      kit(base,k=>{
        k.box(1.85,.73,1.24,cobre,0,0,0);
        k.box(1.86,.14,1.25,ouro,0,.04,0);
        k.box(1.9,.09,1.28,ouro,0,.68,0);
        k.box(1.69,.04,1.13,noite,0,.74,0);
        for (const x of [-.68,.68]) k.box(.16,.72,1.29,ouro,x,.02,0);
        k.box(.41,.4,.12,ouro,0,.35,.65);
        k.box(.09,.21,.13,noite,0,.43,.67);
      });
      const tampa=kit(base,k=>{
        k.add(new T.RoundedBoxGeometry(1.85,.43,1.25,2,.14),'#be602e',0,.21,.62);
        for (const x of [-.68,.68]) k.add(new T.RoundedBoxGeometry(.16,.5,1.29,2,.06),ouro,x,.21,.62);
        k.box(.45,.11,.37,ouro,0,.39,.62,pi/4);
        k.ico(.21,'#6ae8f4',0,.55,.62,1,.8,1);
      });
      tampa.position.set(0,.77,-.62);
      return {base,tampa};
    });
    const chave=kit(g,k=>{
      k.add(new T.TorusGeometry(.32,.12,8,24),ouro,-.59,0,0);
      k.box(1.21,.18,.19,ouro,.26,-.09,0);
      k.box(.19,.36,.19,ouro,.75,-.33,0);
      k.box(.16,.28,.19,ouro,.4,-.24,0);
      k.ico(.11,marfim,-.57,.37,0);
    },0);
    const focos=inst(g,plano(1.18,1.32),3,glow('#fff'));
    const pontos=inst(g,new T.SphereGeometry(.14,8,5),w.n,glow('#fff'));
    for(const i of w.D.turma) pontos.col(i,cols[i]);
    let anterior='', botoes;
    return {
      cam:{w:12.1,d:9,h:1.6,pit:.94},
      gy:p=>p.i===w.one ? .32 : 0,
      tick(t){
        const r=d.rodada(w), u=d.tempo(w), aberta=u<d.abrir || u>=d.revelar;
        const resp=d.chave(w), par=d.par(w), lista=w.K.trocas[r], atual=lista[lista.length-1];
        const v=atual?cl((u-atual[1])/w.D.duracao,0,1):1;
        const fase=aberta?(u<d.abrir?'memorize':'revela'):u<d.limite?'troca':'vota';
        // As duas caixas se cruzam em arcos opostos, sem se atravessar.
        cofres.forEach(({base,tampa},i)=>{
          const acesa=d.livre(w) && (i===par || i===(par+1)%3);
          const certa=aberta && i===resp;
          const lado=atual && v<1 ? i===atual[0]?1:i===(atual[0]+1)%3?-1:0 : 0;
          const outro=lado?(i+lado+3)%3:i;
          const h=lado*Math.sin(pi*v), x=lat(i)+(lat(outro)-lat(i))*(1-Math.cos(pi*v))/2;
          base.position.set(x,.04+Math.abs(h)*.36,h*1.03);
          base.rotation.z=h*.17;
          tampa.rotation.x=certa?1.36:0;
          if (certa || acesa) {
            focos.at(i,lat(i),.04,0,1+.04*Math.cos(10*t));
            focos.col(i,certa?verde:ouro);
          } else focos.off(i);
        });
        chave.visible=aberta;
        chave.position.set(lat(resp),1.7+.12*Math.cos(5*t),.12);
        chave.rotation.set(-.88,0,.28+.09*Math.sin(4*t),'YXZ');
        for (const i of w.D.turma) {
          const q=d.palpite(w,i);
          if (q>=0 && u>=d.limite) pontos.at(i,lat(q)+(w.D.turma.indexOf(i)-(w.m-2)/2)*.31,.23,2.22);
          else pontos.off(i);
        }
        if (!a.on || w.end) return;
        if (anterior !== fase) {
          anterior=fase;
          if (fase==='revela') { a.burst(lat(resp),1,0,ouro); a.A.X.play('ok'); }
          else a.A.X.play('tick');
        }
        const texto=fase==='memorize'?'Siga a chave!':fase==='troca'?'Trocas do mágico':
          fase==='vota'?'Qual cofre?':'Cofre '+(resp+1)+' · Grupo '+d.acertos(w)+'/'+(w.D.turma.length*3);
        a.say('<small>'+texto+'</small>');
        if (!a.ctl) return;
        if(!botoes) botoes=[...a.ctl.el.querySelectorAll('.cb')];
        botoes.forEach((b,j)=>{
          const i=a.pl[j], solo=i===w.one, n=d.palpite(w,i);
          const habilita=solo?d.livre(w):u<d.votar;
          const texto=solo? (u<d.abrir?'Aguarde':u<d.limite?'Trocar':'Observe') :
            n<0?'Escolher':'Cofre '+(n+1);
          if (b.textContent!==texto) b.textContent=texto;
          b.style.opacity=habilita?'1':'.52';
        });
      },
    };
  };
})(self);
