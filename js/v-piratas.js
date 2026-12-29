/* Baú Pirata — a joia muda a cada leilão. A mão só aparece para quem está jogando. */
(function(root) {
  'use strict';
  const {VW,HOWTO}=root.RMViews, E=root.RMCore.REG.piratas;
  const corais=['#ff5c54','#369cff','#00dc88','#ed1a68','#ffc01c'];
  const ouro='#ffbc24', brilho='#ffeb80', madeira='#893e30';
  function ilha(g) {
    const k=new root.RMScenery.Kit();
    k.cyl(5.56,5.96,.13,'#9df9ea',0,-.61,0,42)
      .cyl(4.85,5.57,.47,'#f3be64',0,-.48,0,42)
      .cyl(4.77,4.88,.08,'#ffe2a1',0,-.08,0,42);
    for (const lado of [-1,1]) {
      const x=lado*3.44,z=-2.22;
      for(let i=0;i<7;i++) k.cyl(.17,.22,.38,i%2?'#bd7443':'#aa603e',x+lado*i*.073,i*.34,z,9,0,0,-lado*.21);
      for(let i=0;i<9;i++){
        const a=2*Math.PI*i/9;
        k.ico(1,i%2?'#02aa79':'#59d558',x+lado*.49+.74*Math.sin(a),2.48+(i%2)*.16,z+.74*Math.cos(a),.37,.14,1.02,a);
      }
      k.sph(.23,madeira,x+.46*lado,2.28,z+.25).sph(.2,madeira,x+.1*lado,2.28,z+.19);
      for(let i=0;i<5;i++) k.ico(.26,i%2?'#faac73':'#fff4c5',lado*(3.7+.52*Math.cos(i)),.03,Math.sin(i)*1.75,1,.55,.68,i);
    }
    // Remates metálicos, laterais e tampa do baú aberto.
    k.box(3.3,.22,2,madeira,0,.01,0).box(3.3,.17,2,ouro,0,.23,0)
      .box(3.3,.84,1.94,'#662b32',0,.4,0)
      .box(3.37,.17,2.04,ouro,0,1.24,0)
      .box(3.36,1.46,.37,madeira,0,1.22,-1.2,0,-.34)
      .box(3.41,.16,.41,ouro,0,2.54,-1.44,0,-.34);
    for(let i=0;i<3;i++) k.box(3.31,.23,1.97,i===1?'#cd6738':'#ab512b',0,.42+.27*i,0);
    for(const x of [-1.38,1.38]) {
      k.box(.31,1.23,2.05,ouro,x,.18,0).box(.31,1.5,.42,ouro,x,1.18,-1.2,0,-.34);
      for(const y of [.6,1.03]) k.sph(.068,brilho,x,y,1.04);
    }
    k.box(.55,.61,.23,ouro,0,.79,1.04).sph(.11,'#402638',0,1.15,1.17)
      .box(.12,.18,.045,'#402638',0,.93,1.16);
    for(let i=0;i<68;i++) {
      const a=i*2.4, r=Math.sqrt((i%34)/34);
      const dentro=i<34;
      const x=dentro?1.46*r*Math.cos(a):1.94*(i%2?1:-1)+.88*Math.cos(i*2);
      const z=dentro ? .68*r*Math.sin(a):1.33+.54*Math.sin(i*2);
      k.cyl(.21,.21,.094,i%3?ouro:brilho,x,dentro?1.4+(1-r)*.39:i%5*.061,z,12,.15*Math.sin(i));
    }
    g.add(k.mesh());
  }
  VW.piratas=A=>{
    const st=A.st;
    let pedras, tk;
    return {
      keep:1,
      build(S) {
        const PS=root.RMPScene;
        const g=st.setTable(S.cfg,A.light(),11,10,{bare:1,none:1,skin:PS.SK.orla});
        PS.back('orla',g,st,-.59);
        ilha(g);
        pedras=corais.map(c=>{
          const k=new root.RMScenery.Kit();
          k.cyl(.84,.01,.92,c,0,-.92,0,7).cyl(.51,.84,.38,c,0,0,0,7);
          const m=k.mesh();
          g.add(m);
          return m;
        });
        const n=S.pl.length;
        tk=S.pl.map((_,p)=>{
          const a=2*Math.PI*(p-A.me()+.5)/n;
          const t=st.token(A.look(p),A.cols()[p],2.43,1);
          t.position.set(3.69*Math.sin(a),.02,3.67*Math.cos(a));
          t.m.rotation.y=-.5*Math.sin(a);
          g.add(t);
          return t;
        });
        st.tv={t:[0,.72,0],az:0,pit:.69,w:10.3,d:9.2,h:3.4,up:1};
        let t=0;
        st.ticks.push(dt=>{
          t+=dt;
          for(const m of pedras) if (m.visible) {
            m.rotation.y=t*1.63;
            m.position.y=3.11+.14*Math.sin(t*2.7);
          }
        });
      },
      sync(S){ pedras.forEach((m,i)=>{m.visible=i===S.joia;}); },
      bob:p=>[tk[p]],
      score:(S,p)=>String(S.pl[p].pt),unit:()=>'pts',
      res:(S,p)=>S.pl[p].pt+' pts · '+S.pl[p].baus+(S.pl[p].baus===1?' baú':' baús'),
      hold:(S,p)=>S.ph.got?.[p]?A.ic('check'):'',
      roundName:S=>'Leilão '+S.round+' de '+S.cfg.rod,
      idle:()=>'escolhe um lance',
      prog(){},
      async ask(S,h,p) {
        if(A.mine().length>1) {
          await A.handoff(p,'Escolha seu lance em segredo.');
          A.hide();
          if(!A.still(S)) return;
        }
        const mao=A.hand(p), baixo=E.inversa(S);
        if(!mao) return A.panel(A.head(p,'Aguardando as cartas',''));
        const cartas=[1,2,3,4,5,6].map(v=>
          `<button data-lance="${v}" aria-label="Lance ${v}" ${mao.includes(v)?'':'disabled'}>${v}</button>`).join('');
        A.panel(`<div class="bau ${baixo?'mare':''}">
          ${A.head(p,E.tesouros[S.joia]+' · '+E.valor(S)+' pts'+(S.acumulado?' acumulados':''),'')}
          <p>Vence o <b>${baixo?'menor':'maior'} lance.</b> Repetidos se anulam.</p>
          <div class="bau-mao">${cartas}</div></div>`);
        A.$$('#pan [data-lance]:enabled').forEach(b=>b.onclick=()=>{
          A.X.play('card');
          A.done('Lance enviado!');
          A.act({t:'lance',v:Number(b.dataset.lance),r:S.round,p});
        });
      },
      async play([,tipo,p,cartas,pt,baixo,acum]) {
        if(tipo!=='lances') return;
        const fila=cartas.map((_,i)=>i).sort((a,b)=>(baixo?1:-1)*(cartas[a]-cartas[b]));
        A.X.play(p<0?'no':'ok');
        const linhas=fila.map(i=>{
          const v=cartas[i], igual=cartas.indexOf(v)!==cartas.lastIndexOf(v);
          return `<div class="${igual?'repetido':p===i?'ganhou':''}"><em>${v}</em>${A.av(i)}<b>${A.esc(A.nm(i))}</b><span>${igual?'Anulado':p===i?'+'+pt+' pts':''}</span></div>`;
        }).join('');
        const titulo=p<0?(acum?'Acumulou '+pt+' pontos!':'Nenhum lance único'):A.esc(A.nm(p))+' levou o baú!';
        await A.flash(`<div class="card gm bau-placar"><h2>${titulo}</h2>
           <p class="note">${baixo?'Menor':'Maior'} lance sem repetição</p><div class="rk">${linhas}</div></div>`,3200);
      },
    };
  };
  HOWTO.piratas=[
    ['diamond','Leve os tesouros','A joia de cada rodada vale de 3 a 7 pontos. Vence quem juntar mais pontos. Em caso de empate, vence quem levou mais baús.'],
    ['cards','Dê seu lance','Toque em uma carta. Todos escolhem em segredo e cada número só pode ser usado uma vez a cada cinco rodadas.'],
    ['hand-coins','Fuja dos repetidos','O maior lance único vence. Com 6, 6 e 3, o 3 leva o baú. Se todos se anularem, os pontos passam para o próximo baú, se houver.'],
    ['waves','Maré virada','Neste modo, nas rodadas pares ganha o menor lance único. O painel fica roxo para avisar.'],
  ];
})(self);
