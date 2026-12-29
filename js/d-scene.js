/* Circuito em duplas. As marcas no chão e nos barcos usam as cores do
   placar. O controle de cada pessoa conserva a cor do seu próprio boneco. */
(function (root) {
  'use strict';
  const T = root.THREE, AR = root.RMArena, { kit, inst, glow } = AR.K;
  const { cl } = root.RMMini, tau = Math.PI*2;
  const branco = '#fffcf4', ouro = '#ffbf1f', tinta = '#242243';
  const cores = ['#c2410c','#0f766e','#6d28d9','#a16207'];
  const equipe = (a,j) => (a.tc || cores)[a.w.D.cores[j]] || cores[j];
  const estilo = document.createElement('style');
  estilo.textContent = `
#mg .duo-pista{position:relative;width:clamp(122px,42vw,260px);background:#222441;border:3px solid #fff;
  border-radius:24px;color:white;padding:8px;box-shadow:0 4px 0 #15163855;text-align:center}
#mg .duo-pista section{position:relative;height:22px;background:#5a597b;border-radius:18px}
#mg .duo-pista section span{position:absolute;inset:0 18% 0 36%;background:#2fd781;border-radius:4px}
#mg .duo-pista section span:before{content:'';position:absolute;inset:0 31.5%;background:#d6ff83}
#mg .duo-pista section i{position:absolute;top:50%;width:23px;height:23px;border:3px solid #27243e;
  background:white;transform:translate(-50%,-50%);border-radius:50%}
#mg .duo-pista strong{display:block;font:16px/1 var(--d);margin-bottom:5px}
#mg.duo-remo .uis.tc{padding-bottom:136px}
#mg.duo-remo .ctl:not(.kb) .cp .cbs{left:0;right:0;bottom:32px;justify-content:center;align-items:center;
  width:100%;flex-direction:row}
#mg.duo-remo .cp .cbs .cb{width:min(82%,210px);height:72px;border-radius:24px;font-size:23px}
#mg.duo-chave .uis .duo-senha{border-radius:18px;border:3px solid white;color:white;background:#20223d;
  box-shadow:0 3px 0 #19153766;display:flex;align-items:center;gap:8px;padding:4px 10px 4px 4px;font:17px/1 var(--d)}
#mg .duo-senha svg{width:44px;height:44px;padding:6px;background:var(--fundo);border-radius:13px}
#mg.duo-chave .uis.tc.pd{padding-bottom:198px;justify-content:space-around}
#mg.duo-chave .uis.tc.n2.pd{padding-bottom:184px}
#mg.duo-chave .n1 .dpd{transform:scale(.68);transform-origin:center bottom}
@media(orientation:portrait){
  #mg.duo-remo .uis.tc,#mg.duo-chave .uis.tc.pd{align-items:flex-end;justify-content:space-around;
    padding-inline:4px;padding-top:0}
  #mg.duo-chave .n1 .cp .dpd{left:50%;right:auto;bottom:20px;margin-left:-123px}
  #mg.duo-chave .n2 .cp .dpd{left:50%;right:auto;bottom:24px;margin-left:-86px}
}
#mg.duo-chave .n2 .cp .dpd{transform:scale(.86);transform-origin:center bottom}
@media(orientation:landscape){
  #mg.duo-remo .uis.tc,#mg.duo-chave .uis.tc.pd{align-items:flex-end;justify-content:flex-end;
    padding:0 10px 110px}
  #mg.duo-remo .uis.tc.n2,#mg.duo-chave .uis.tc.n2.pd{justify-content:space-between}
  #mg.duo-remo .duo-pista{width:clamp(120px,25vw,210px)}
  #mg.duo-remo .ctl:not(.kb) .cp .cbs{left:auto;right:10px;width:clamp(120px,25vw,210px);bottom:26px}
  #mg.duo-remo .ctl.n2 .cp:first-child .cbs{left:10px;right:auto}
  #mg.duo-remo .cp .cbs .cb{height:62px;width:100%}
  #mg.duo-chave .n1 .dpd{width:172px;height:172px;bottom:21px;right:8px;left:auto;margin:0}
  #mg.duo-chave .n1 .dpd button{width:60px;height:60px;border-radius:18px}
  #mg.duo-chave .n1 .dpd svg{width:30px;height:30px}
  #mg.duo-chave .n1 .dpd [data-d="0"],#mg.duo-chave .n1 .dpd [data-d="2"]{left:56px}
  #mg.duo-chave .n1 .dpd [data-d="1"],#mg.duo-chave .n1 .dpd [data-d="3"]{top:56px}
  #mg.duo-chave .n2 .cp .dpd,#mg.duo-chave .n1 .cp .dpd{left:auto;right:4px;bottom:22px;
    transform:scale(.82);transform-origin:right bottom;margin:0}
  #mg.duo-chave .n2 .cp:first-child .dpd{right:auto;left:4px;transform-origin:left bottom}
  #mg.duo-chave .uis.tc.pd,#mg.duo-chave .uis.tc.n2.pd{padding:0 16px 174px}
}
@media(max-height:340px) and (orientation:landscape){
  #mg.duo-chave .uis .duo-senha{font-size:14px}
  #mg .duo-senha svg{width:36px;height:36px}
}
`;
  document.head.appendChild(estilo);

  function piso(a,w,d,c1,c2,detalhes) {
    kit(a.g,k => {
      k.add(new T.RoundedBoxGeometry(w+.38,.74,d+.38,2,.17),tinta,0,-.4,0);
      k.add(new T.RoundedBoxGeometry(w+.44,.15,d+.44,1,.05),c1,0,-.38,0);
    },0);
    a.g.add(a.st.board(w,d,68,c => {
      c.translate(w*50,d*50);
      const gr = c.createRadialGradient(0,0,48,0,0,Math.max(w,d)*69);
      gr.addColorStop(0,c1); gr.addColorStop(1,c2);
      c.fillStyle = gr; c.fillRect(-w*50,-d*50,w*100,d*100);
      detalhes(c);
    },0));
  }

  AR.VIS.lume = a => {
    const { g,w } = a, n = w.D.grupos.length, m = w.D.voos.length;
    piso(a,11,11,'#36537e','#111a36', c => {
      const r = root.RMMini.rng(503);
      for (let i=0; i<65; i++) {
        const x = r()*1100-550, z = r()*1100-550;
        c.strokeStyle = '#ccfdff27'; c.lineWidth = 4;
        c.beginPath(); c.ellipse(x,z,15+r()*24,6,0,0,Math.PI); c.stroke();
      }
      c.strokeStyle = '#7ef4ec'; c.lineWidth = 6;
      c.beginPath(); c.roundRect(-538,-538,1076,1076,38); c.stroke();
    });
    kit(g,k => {
      for (let i=0; i<20; i++) {
        const a = i*tau/20, r = 5.72 / Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)));
        const x = Math.cos(a)*r, z = Math.sin(a)*r;
        k.cyl(.38,.32,.12,'#199681',x,-.12,z);
        if (i%2) {
          k.cyl(.12,.12,.53,'#8c54a5',x,0,z);
          k.sph(.19,'#ffcb75',x,.57,z,1,1.35,1,7);
        } else {
          for (let j=-1; j<=1; j++) k.cone(.13,.3,'#ff9db6',x+.15*j,0,z);
        }
      }
    },0);
    const fios = inst(g,new T.CylinderGeometry(.085,.085,1,7).rotateX(Math.PI/2),n,glow(branco));
    const contas = inst(g,new T.SphereGeometry(.082,7,5),3*n,glow(branco));
    const luzes = inst(g,new T.SphereGeometry(.28,10,7),m,glow(branco));
    const halos = inst(g,new T.SphereGeometry(.52,9,6),m,glow(branco,.22));
    const asas = inst(g,new T.SphereGeometry(.16,8,5),2*m,glow(branco));
    const cores = ['#ff764f','#55e7f7','#dc92ff','#ffe77a'];
    w.D.grupos.forEach((_,j) => fios.col(j,cores[w.D.cores[j]]));
    return {
      cam:{ w:12.6,d:12.1,h:1.5,pit:1.08 },
      tick(t) {
        w.D.grupos.forEach(([u,v],j) => {
          const p = w.P[u], q = w.P[v], dx = q.x-p.x, dz = q.z-p.z;
          const d = Math.hypot(dx,dz), y = .44+.04*j;
          fios.at(j,p.x+dx/2,y,p.z+dz/2,1,Math.atan2(dx,dz),0,0,1,d);
          for (let i=0; i<3; i++) {
            const f = ((i+t*.66+5)%3)/3;
            contas.at(j*3+i,p.x+dx*f,y+.04,p.z+dz*f,d < 1.45 ? 0 : 1);
          }
        });
        for (let i=0; i<m; i++) {
          const falta = w.K.volta[i]/1000-w.t;
          const f = w.def.vaga(w,i,t), y = .53+Math.sin(t*4+i)*.1;
          const cor = f.ouro ? '#ffbd16' : '#89ff9c';
          const b = !w.K.volta[i] ? 1 : cl(1-falta*3,0,1);
          const s = (f.ouro ? 1.34 : 1)*b;
          acender(i,f,cor,s,y,t);
        }
      },
    };
    function acender(i,f,cor,s,y,t) {
      luzes.col(i,cor); halos.col(i,cor);
      luzes.at(i,f.x,y,f.z,s);
      halos.at(i,f.x,y,f.z,s*(1+.15*Math.cos(t*7)));
      for (let l=0; l<2; l++) {
        const x = l ? 1 : -1;
        asas.at(2*i+l, f.x+x*s*.23,y+.14*s,f.z-.16*s,s*.7,-x*.72,Math.sin(22*t)*.67,0,s*.4,s*1.52);
      }
    }
  };

  AR.VIS.remo = a => {
    const { g,w } = a, n = w.D.grupos.length, largura = n*2.85+.6;
    piso(a,largura,13.2,'#3ecdea','#0070bd', c => {
      c.fillStyle = '#d1feff60';
      for (let j=0; j<9; j++) for (let i=0; i<13; i++) {
        c.beginPath(); c.ellipse((j-4)*107+Math.sin(i*3)*23,(i-6)*96+Math.cos(j*2)*17,24,4,0,0,tau);
        c.fill();
      }
      for (let i=0; i<2; i++) for (let j=0; j<24; j++) {
        c.fillStyle = (i+j)%2 ? branco : tinta;
        c.fillRect((j-12)*largura*100/24,-641+i*34,largura*100/24+1,34);
      }
    });
    kit(g,k => {
      for (let j=0; j<=n; j++) {
        const x = (j-n/2)*2.85;
        k.box(.055,.045,12.6,'#c3e7ff',x,0,0);
        for (let i=0; i<16; i++) k.sph(.1,i%2 ? branco : '#ed5a55',x,.04,(i-7.5)*.81,1,1,2.6,6);
      }
    },0);
    const canoas = w.D.grupos.map((par,j) => {
      const casco = kit(g,k => {
        k.sph(1,equipe(a,j),0,0,0,.62,.35,1.76,14);
        k.sph(1,branco,0,.15,0,.63,.22,1.73,14);
        k.sph(1,equipe(a,j),0,.22,0,.52,.18,1.56,14);
        k.sph(1,'#603e24',0,.29,0,.43,.13,1.31,14);
        k.box(.16,.06,.28,ouro,0,.28,-1.4);
      });
      const remos = par.map((_,s) => {
        const l = s ? -1 : 1;
        return kit(g,k => {
          k.beam([0,.67,0],[l*.96,.1,0],.046,'#a45a22');
          k.box(.23,.16,.4,ouro,l*.99,0,0);
          k.box(.24,.05,.26,branco,l*.99,.08,0);
        });
      });
      return { casco, remos };
    });
    const espuma = inst(g,new T.SphereGeometry(.09,6,4),n*8,glow('#daffff',.82));
    return {
      cam:{ w:largura+1, d:14.1, h:1.5, pit:1.04 }, sc:.89, lift:.16,
      tick(t) {
        canoas.forEach(({casco,remos},j) => {
          const [i] = w.D.grupos[j], x = w.P[i].x, z = w.D.proa[j];
          casco.position.set(x,.04+.03*Math.sin(t*5),z);
          casco.rotation.z = .045*Math.sin(4*t+j);
          remos.forEach((m,s) => {
            const q = w.D.grupos[j][s], ms = w.K.ms[q], l = s ? -1 : 1;
            const passo = ms === -1 ? 1 : cl((t-ms/1000)/.75,0,1);
            m.position.set(x,.12*Math.sin(passo*tau),w.P[q].z);
            m.rotation.y = l*.65*Math.sin(passo*tau);
          });
          for (let k=0; k<8; k++) {
            const d = (k*.25+t*1.4+10)%1;
            espuma.at(j*8+k,x+(k<4 ? 1 : -1)*(.48+.38*d),.06,z+.8+d*.98,1-d*.79);
          }
        });
      },
      ui(p,el,t) {
        if (!el.firstChild) {
          a.box.classList.add('duo-remo');
          el.classList.add('duo-pista');
          el.innerHTML = '<strong></strong><section><span></span><i></i></section>';
        }
        const j = w.def.ciclo(w,t), i = p.i, q = w.D.outro[i];
        const f = j < 0 ? 0 : w.def.fase(w,t,j), v = w.K.valor[i];
        let rotulo = 'No verde!';
        if (j >= 0 && w.K.vez[i] === j) {
          const juntos = v && w.K.vez[q] === j && w.K.valor[q];
          rotulo = juntos ? 'Juntos! +2' : v ? (v===2 ? 'Perfeito! +2' : 'Boa! +1') : 'Fora!';
          if (el._onda !== j) { a.A.X.play(v ? 'coin' : 'bad'); el._onda = j; }
        }
        const bolinha = el.lastChild.lastChild;
        bolinha.style.left = (f*100)+'%';
        bolinha.style.background = j >= 0 && w.K.vez[i] === j ? v ? '#ffdd48' : '#ff7278' : branco;
        if (el.firstChild.textContent !== rotulo) el.firstChild.textContent = rotulo;
      },
    };
  };

  AR.VIS.eclusa = a => {
    const { g,w } = a;
    const dirs = ['arrow-fat-up','arrow-right','arrow-fat-down','arrow-left'];
    const palavras = ['Cima','Direita','Baixo','Esquerda'], tons = ['#1764cf','#128347','#d12c84','#c26112'];
    const n = w.D.grupos.length, d = n>2 ? 9.6 : 5.6;
    piso(a,12,d,'#54609f','#28244b',c => {
      c.lineWidth = 3; c.strokeStyle = '#e4e1ff30';
      for (let i=-8; i<=8; i++) {
        c.beginPath(); c.moveTo(i*88,-490); c.lineTo(i*88,490); c.stroke();
        c.beginPath(); c.moveTo(-600,i*88); c.lineTo(600,i*88); c.stroke();
      }
    });
    const baus = w.D.grupos.map((par,j) => {
      const [x,z] = w.def.posicao(w,j), cor = equipe(a,j);
      kit(g,k => {
        k.add(new T.RoundedBoxGeometry(5.58,.22,3.7,2,.1),cor,x,.04,z);
        k.add(new T.RoundedBoxGeometry(5.36,.09,3.46,2,.04),'#ffe4a4',x,.16,z);
        k.box(2,.85,1.44,'#693f2d',x,.2,z);
        k.box(1.82,.54,1.5,'#bc6d31',x,.35,z);
        k.box(2,.11,1.5,ouro,x,.92,z);
        k.box(.52,.45,.14,ouro,x,.67,z+.8);
        k.cyl(.09,.09,.12,tinta,x,.84,z+.86,8,Math.PI/2);
        for (const l of [-1,1]) {
          k.box(.2,.88,1.5,ouro,x+l*.78,.22,z);
          k.box(.4,.36,.36,'#8a512e',x+l*2.28,.25,z-1.15);
        }
      },0);
      const tampa = kit(g,k => {
        k.sph(1,cor,0,0,.72,1.01,.58,.73,16);
        k.box(2.02,.17,1.48,'#794227',0,-.07,.72);
        for (const l of [-1,1]) k.sph(1,ouro,l*.73,0,.72,.14,.64,.78,12);
      });
      tampa.position.set(x,1.05,z-.72);
      return { tampa, x, z, par, ultimo:0 };
    });
    const sinais = inst(g,new T.SphereGeometry(.22,9,6),n*2,glow(branco));
    const bonus = inst(g,new T.OctahedronGeometry(.36),n,glow('#ffce18'));
    const moedas = inst(g,new T.CylinderGeometry(.21,.21,.085,12),n*6,glow(ouro));
    return {
      cam:{w:12.8,d:d+1,h:2,pit:.91}, lift:.18,
      tick(t) {
        baus.forEach(({ tampa, x, z, par, ultimo },j) => {
          const brilho = w.K.cofre[j]%4 === 3;
          const h = cl((w.K.abre[j]/1000-t)/.44,0,1);
          const ativo = w.K.abre[j] > 0 && h > 0;
          tampa.rotation.x = ativo ? Math.sin(h*Math.PI)*1.65 : 0;
          bonus.at(j,x,2.02+.12*Math.cos(t*4),z,brilho ? 1 : 0,t*2);
          if (w.K.cofre[j] > ultimo) {
            baus[j].ultimo = w.K.cofre[j];
            if (par.some(i => a.A.isMine(i))) a.A.X.play('coin');
          }
          for (let i=0; i<6; i++) {
            const b = tau*i/6, d = (1-h)*1.28;
            moedas.at(j*6+i,x+d*Math.sin(b),1.2+1.6*Math.sin(h*Math.PI),z+d*Math.cos(b),
              ativo ? Math.min(1,4*h) : 0,b,h*6);
          }
          par.forEach((i,s) => {
            sinais.col(j*2+s, w.K.ok[i] || ativo ? '#42ef9e' : w.K.espera[i] > t*1000 ? '#ff4f5e' : branco);
            sinais.at(j*2+s,x+(s ? 2.28 : -2.28),.71,z-1.15);
          });
        });
      },
      ui(p,el,t) {
        const i = p.i, j = w.D.par[i], ok = w.K.ok[i], erro = w.K.espera[i] > t*1000;
        const aberto = w.K.abre[j] > t*1000;
        const modo = t < 0 ? 'pronto' : aberto ? 'abriu' : ok ? 'ok' : erro ? 'erro' : 'seta';
        const k = w.def.seta(w,i), chave = modo + k;
        if (el._chave === chave) return;
        el._chave = chave;
        a.box.classList.add('duo-chave');
        el.classList.add('duo-senha');
        const [ic,txt,cor] = ({
          pronto: ['lock-simple','Prepare',tinta],
          abriu: ['coins', w.K.cofre[j]%4 ? '+1' : '+3','#117c50'],
          ok: ['check','Aguarde','#117c50'],
          erro: ['x','Ops!','#cc2339'],
          seta: [dirs[k],palavras[k],tons[k]],
        })[modo];
        el.style.setProperty('--fundo',cor);
        el.innerHTML = a.A.ic(ic) + '<span>'+txt+'</span>';
        if (erro || ok) a.A.X.play(erro ? 'bad' : 'tap');
      },
    };
  };
})(self);
