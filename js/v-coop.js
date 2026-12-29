/* Cooperativos — as etiquetas seguem as bancadas em 3D. Os pedidos e o
   inventário ficam fora da área de jogo mesmo com o celular deitado. */
(function (root) {
  'use strict';
  const { VW, HOWTO } = root.RMViews, { spots } = root.RMCoop;
  const T = root.THREE, PS = root.RMPScene, { Kit } = root.RMScenery;
  const style = document.createElement('style');
  style.textContent = `
body.co-on #hud{display:none}
.rk.co-results div{grid-template-columns:40px 1fr 25px;background:#fff1c5}
.rk.co-results div span:last-child{color:#936216;font-size:23px}
#coop{position:fixed;inset:0;z-index:6;touch-action:none;--sombra:0 3px 0 #281a3290,0 5px 10px #1b142d25;--gap:clamp(6px,1.25vw,14px);--cw:min(26vw,125px)}
#coop button{touch-action:manipulation}
#coop .co-top,#coop .co-bottom{position:absolute;left:50%;transform:translateX(-50%);width:min(100%,680px);padding:var(--gap);display:grid;gap:var(--gap)}
#coop .co-top{top:env(safe-area-inset-top,0px)}
#coop .co-bottom{bottom:env(safe-area-inset-bottom,0px)}
.co-bar,.co-orders,.co-crew,.co-notice,.co-item,.co-label>span,.co-sub,.co-discard{display:flex;align-items:center;justify-content:center;gap:5px}
.co-bar,.co-orders,.co-crew,.co-notice{gap:var(--gap)}
.co-pill,.co-ticket,.co-player,.co-label,.co-discard,.co-feedback{background:#fff;border-radius:15px;box-shadow:var(--sombra)}
.co-bar .co-pill{display:flex;align-items:center;justify-content:center;gap:6px;font:19px var(--d);min-height:44px;white-space:nowrap}
.co-bar .co-menu{width:44px;flex:none}
.co-goal{flex:1;padding:0 6px}
.co-goal .i{color:var(--accent)}
.co-bar .co-time{background:var(--ink);color:#fff;width:92px;font-variant-numeric:tabular-nums}
.co-bar .co-time.warn{background:#bf2539}
.co-ticket{flex:1;padding:6px 6px 7px;text-align:center;position:relative;overflow:hidden;align-self:stretch}
.co-ticket b{font:17px var(--d);display:block}
.co-items{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 7px;margin-top:3px}
.co-item{font-size:13px;font-weight:800;gap:2px;line-height:17px}
.co-item .i,.co-label .i{color:var(--tone)}
.co-item.done{color:#147541;text-decoration:line-through}
.co-item.done .i{color:#147541}
.co-meter{display:block;height:5px;position:absolute;inset:auto 0 0;background:#ddd6e2;overflow:hidden}
.co-meter i{display:block;background:#20985a;height:100%;transform-origin:left;transition:transform .13s linear}
.co-meter.low i{background:#e63c30}
.co-player{flex:1;display:grid;grid-template-columns:auto 1fr;gap:1px 7px;align-items:center;min-height:54px;text-align:left;padding:6px 9px;border:3px solid #fff}
.co-player .av{grid-row:span 2;width:32px;height:32px}
.co-player b,.co-player small,.co-feedback{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.co-player b{font:16px var(--d)}
.co-player small{display:flex;align-items:center;gap:4px;font-size:13px;font-weight:800}
.co-player[aria-pressed=true]{border-color:var(--person);background:#fffadf}
.co-player[disabled]{opacity:1;cursor:default}
.co-discard{min-height:46px;font-weight:800;color:#b72a33;padding:6px 13px}
.co-discard:disabled{opacity:.6}
.co-feedback{flex:1;background:var(--ink);color:white;font-weight:800;font-size:15px;padding:11px 6px;text-align:center;line-height:22px}
.co-spot{position:absolute;top:0;left:0;width:var(--cw);height:var(--ch,78px);display:flex;justify-content:center;align-items:flex-end;will-change:transform}
.co-spot.above{align-items:flex-start}
.co-label{position:relative;overflow:hidden;padding:5px 7px;border-radius:12px;font:clamp(14px,2.8vw,19px)/1.1 var(--d);transition:background .12s;max-width:100%}
.co-label>span{white-space:nowrap;gap:3px}
.co-spot.chosen .co-label,.co-spot:active .co-label{background:var(--sun);outline:3px solid var(--person)}
.co-spot.warn .co-label{background:#ffe2da;color:#a01c26}
.co-sub{font:800 clamp(11px,2vw,14px)/1.25 "Nunito Sans",sans-serif}
.co-sub:not(:empty){margin-top:2px;padding-bottom:2px}
.co-label:has(.co-meter:not([hidden])){padding-bottom:8px}
@media(max-height:355px) and (orientation:landscape){.co-crew.many .co-player{min-height:44px;padding:1px 4px}.co-sub{line-height:1.05}}
@media(max-width:500px),(max-height:525px){
 .co-label{font-size:14px;padding:5px 4px}.co-player{padding:4px 5px;gap:1px 4px}.co-player b,.co-ticket b{font-size:15px}
 .co-feedback{font-size:13px;line-height:17px;white-space:normal;padding:6px;min-height:44px;display:grid;place-items:center}
 .co-item,.co-player small{font-size:12px}.co-discard{padding:5px 8px;font-size:13px}
 .co-sub{font-size:11px}.co-items{gap:2px 5px}.co-ticket{padding:4px 3px 8px}
 .co-bar .co-pill{font-size:17px}.co-goal b{font-weight:400}.co-bar .co-time{width:76px}
}
@media(max-width:500px) and (orientation:portrait){
 .co-crew.many .av{display:none}.co-crew.many .co-player{grid-template-columns:1fr;text-align:center}.co-crew.many small{justify-content:center}
}
@media(max-width:350px){.co-label .i,.co-crew.many small .i{display:none}.co-discard .i{display:none}}
@media(orientation:landscape) and (max-height:525px){
 #coop{--gap:5px;--cw:min(14vw,25vh,115px)}
 #coop .co-top,#coop .co-bottom{width:clamp(124px,22.5vw,190px);top:50%;bottom:auto;transform:translateY(-50%);max-height:100%;overflow:auto;touch-action:pan-y;padding-bottom:8px}
 #coop .co-top{left:env(safe-area-inset-left,0px)}#coop .co-bottom{right:env(safe-area-inset-right,0px);left:auto}
 .co-orders,.co-crew,.co-notice{flex-direction:column;align-items:stretch}.co-ticket,.co-player{flex:none}
 .co-bar{flex-wrap:wrap}.co-goal{flex-basis:100%}.co-bar .co-goal{min-height:32px;font-size:15px;white-space:normal;line-height:1.05;text-align:center}.co-goal .i{display:none}
 .co-bar .co-time{flex:1}.co-player{min-height:43px}.co-player .av{width:26px;height:26px}.co-player b{font-size:13px}
 .co-discard{min-height:44px}.co-feedback{font-size:12px;line-height:15px}
 .co-label{font-size:13px}.co-sub{font-size:11px}.co-label .i{display:none}
}
`;
  document.head.appendChild(style);

  function setup(st,D,S,light) {
    const g = st.setTable(S.cfg,light,11,11,{bare:1,none:1,skin:PS.SK[D.skin]});
    PS.back(D.skin,g,st);
    const k = new Kit();
    k.add(new T.RoundedBoxGeometry(11,.72,11,3,.27),'#593750',0,-.48,0);
    k.add(new T.RoundedBoxGeometry(10.95,.24,10.95,3,.11),D.col,0,-.12,0);
    g.add(st.board(10.6,10.6,80,ctx=>{
      ctx.fillStyle = '#fffde8';
      ctx.fillRect(0,0,1060,1060);
      for (let x=0;x<10;x++) for (let y=0;y<10;y++) {
        ctx.fillStyle = D.floor[(x+y)%2];
        ctx.fillRect(x*106+1,y*106+1,104,104);
      }
      ctx.strokeStyle = D.col;
      ctx.lineWidth = 9;
      ctx.strokeRect(9,9,1042,1042);
      ctx.globalAlpha=.19;
      ctx.setLineDash([25,14]);
      ctx.strokeRect(236,236,588,588);
      ctx.beginPath();ctx.arc(530,530,130,0,Math.PI*2);ctx.stroke();
    }));
    for (const a of D.stations) {
      const [x,z] = spots[a.slot];
      k.add(new T.RoundedBoxGeometry(1.85,.62,1.41,2,.11),a.col,x,.37,z);
      k.add(new T.RoundedBoxGeometry(1.97,.19,1.55,2,.08),'#fff7e8',x,.75,z);
      k.box(1.3,.12,.03,'#ffe5b8',x,.38,z+.7);
    }
    g.add(k.mesh());
    st.tv = {t:[0,.54,0],az:0,pit:1.02,w:10.95,d:10.7,h:1.5,up:1};
    return g;
  }

  function view(A,D) {
    const st = A.st, {ic,esc} = A, mine = A.mine(), cols = A.cols();
    let c, g, crew, ui, active = mine[0], lastOrders, layout, buttons;
    const props = [], carried = [], point = new T.Vector3();
    const find = sel => ui.querySelector(sel);
    const meter = '<span class="co-meter" hidden><i></i></span>';
    function fill(bar,f) {
      bar.hidden = f == null;
      if (f == null) return;
      bar.classList.toggle('low',f<.27);
      bar.firstChild.style.transform = 'scaleX('+Math.min(1,Math.max(0,f))+')';
    }
    function requests() {
      const orders = D.orders(c);
      const key = JSON.stringify(orders.map(({n,items,done})=>[n,items,done]));
      const tickets = find('.co-orders');
      if (key !== lastOrders) {
        lastOrders = key;
        tickets.innerHTML = orders.map(o=>`<div class="co-ticket"><b>${esc(o.n)}</b>
          <div class="co-items">${o.items.map((id,i)=>{
            const it = D.items[id], ok = o.done && o.done[i];
            return `<span class="co-item${ok?' done':''}" style="--tone:${it.col}">${ic(ok?'check':it.ic)}${esc(it.n)}</span>`;
          }).join('')}</div>${meter}</div>`).join('');
      }
      orders.forEach((o,i)=>fill(tickets.children[i].lastElementChild,o.left));
    }
    function paint() {
      requests();
      const secs = Math.ceil((c.end-c.t)/10), time = find('.co-time');
      time.classList.toggle('warn',secs<=10);
      find('.co-time b').textContent = Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0');
      find('.co-goal b').textContent = c.score+'/'+c.goal+' '+D.unit;
      buttons.forEach((el,i)=>{
        const label = D.label(c,i);
        el.classList.toggle('chosen',c.dest[active]===i);
        el.classList.toggle('warn',!!label?.hot);
        const sub = el.querySelector('.co-sub'), text = label?.text || '';
        if (sub.textContent!==text) sub.textContent = text;
        fill(el.querySelector('.co-meter'),label?.f);
      });
      Array.from(find('.co-crew').children).forEach((el,p)=>{
        el.setAttribute('aria-pressed',p===active);
        const it = D.items[c.hand[p]], sub = el.querySelector('small');
        const dest = D.stations[c.dest[p]];
        const msg = it ? ic(it.ic)+esc(it.n) : dest ? ic('person-simple-run')+esc(dest.n) : 'Livre';
        if (el.lastMsg !== msg) { sub.innerHTML = msg; el.lastMsg = msg; }
      });
      const dest = D.stations[c.dest[active]];
      const feedback = find('.co-feedback');
      const message = !mine.length ? 'Assistindo à equipe' : dest ? 'A caminho de '+dest.n :
        c.note[active] || (mine.length>1 ? 'Escolha quem vai e toque no destino' : 'Toque em uma bancada');
      if (feedback.textContent!==message) feedback.textContent = message;
      find('.co-discard').disabled = !c.hand[active];
      ui.style.setProperty('--person',cols[active] || D.col);
    }
    function select(p) {
      if (mine.includes(p)) { active=p; paint(); A.X.play('tap'); }
    }
    function send(i) {
      if (active==null || !ui || !A.now() || A.now().win) return;
      A.X.play('tap');
      A.act(i===-1 ? {t:'soltar',p:active} : {t:'ir',i,p:active});
    }
    function keys(e) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !document.querySelector('#ov').hidden) return;
      const i = '1234567890'.indexOf(e.key), p = 'qwer'.indexOf(e.key.toLowerCase());
      if (i>=0 && i<D.stations.length) send(i);
      else if (p>=0) select(mine[p]);
      else if (e.key==='Backspace' && c.hand[active]) send(-1);
    }
    function open() {
      if (ui) return;
      lastOrders = layout = null;
      ui = document.createElement('div');
      ui.id = 'coop';
      ui.style.setProperty('--accent',D.col);
      ui.innerHTML = `<div class="co-top">
        <div class="co-bar">
          <div class="co-pill co-goal">${ic(D.ic)}<b></b></div>
          <div class="co-pill co-time">${ic('timer')}<b></b></div>
          <button class="co-pill co-menu" aria-label="Menu da partida">${ic('list')}</button>
        </div>
        <div class="co-orders"></div>
      </div>
      <div class="co-bottom">
        <div class="co-notice"><div class="co-feedback" role="status"></div>
          <button class="co-discard" ${mine.length?'':'hidden'}>${ic('trash')}Descartar</button>
        </div>
        <div class="co-crew ${c.n>2?'many':''}">${crew.map((_,p)=>`<button style="--person:${cols[p]}" class="co-player" ${mine.includes(p)?'':'disabled'}>
          ${A.av(p)}<b>${mine.length===1 && mine[0]===p ? 'Você' : esc(A.nm(p))}</b><small></small>
        </button>`).join('')}</div>
      </div>`;
      buttons = D.stations.map((a,i)=>{
        const el = document.createElement('button');
        el.className = 'co-spot'+(a.slot<5?' above':'');
        el.style.setProperty('--tone',a.col);
        el.disabled = !mine.length;
        el.title = a.n+' ('+((i+1)%10)+')';
        el.innerHTML = `<span class="co-label"><span>${ic(a.ic)}${esc(a.n)}</span><span class="co-sub"></span>${meter}</span>`;
        el.onclick = ()=>send(i);
        ui.appendChild(el);
        return el;
      });
      find('.co-menu').onclick = A.menu;
      find('.co-discard').onclick = ()=>send(-1);
      Array.from(find('.co-crew').children).forEach((el,p)=>{el.onclick=()=>select(p);});
      document.body.classList.add('co-on');
      document.body.appendChild(ui);
      addEventListener('keydown',keys);
      paint();
      fit();
    }
    function close() {
      if (!ui) return;
      removeEventListener('keydown',keys);
      ui.remove(); ui = null;
      document.body.classList.remove('co-on');
      st.topPad = st.panel = st.inR = st.inL = 0;
    }
    // Reserva a área real dos painéis. No modo paisagem as duas colunas
    // deixam a altura inteira da tela livre para as bancadas.
    function fit() {
      const top = find('.co-top').getBoundingClientRect(), bottom = find('.co-bottom').getBoundingClientRect();
      const side = top.right < bottom.left;
      st.topPad = side ? 0 : top.bottom;
      st.panel = side ? 0 : st.h-bottom.top;
      st.inL = side ? top.right : 0;
      st.inR = side ? st.w-bottom.left : 0;
      const key = [st.w,st.h,st.inL,st.inR,st.topPad,st.panel].join('/');
      if (key === layout) return;
      layout = key;
      st.tv.pit = side ? 1.13 : 1.02;
      st.sideN = st.inR-st.inL;
      st.panelNow = st.panel;
      st.aim(true);
    }
    function align() {
      fit();
      // Divide as fileiras pelo ponto médio entre as bancadas, deixando
      // uma folga de toque inclusive nas quinas e sob a perspectiva.
      const center = (x,z) => {
        point.set(x,1,z).project(st.cam);
        return [(1+point.x)*st.w/2,(1-point.y)*st.h/2];
      };
      const rows = [-4,-1.4,1.4,4].map(z=>center(0,z)[1]);
      const h = Math.min(67,Math.max(28,(rows[3]-rows[0])*.15));
      const upper = st.topPad+3, lower = st.h-st.panel-5;
      D.stations.forEach((a,i)=>{
        const slot=a.slot, row=slot<3?0:slot<5?1:slot<7?2:3;
        const [x,z] = spots[slot], [px,py] = center(x,z);
        const w = Math.floor(Math.max(48,Math.min(130,center(3,z)[0]-center(0,z)[0]-3)));
        const left = Math.max(st.inL+2,Math.min(st.w-st.inR-w-2,px-w/2));
        const offset = (row===0?-.25:row===3?.32:0)*h;
        const from = row===0 ? upper : Math.max(upper,(py+rows[row-1])/2+1);
        const to = row===3 ? lower : Math.min(lower,(py+rows[row+1])/2-1);
        const top = Math.round(Math.max(from,py-h+offset));
        const height = Math.round(Math.min(to,py+h+offset))-top;
        const el=buttons[i];
        const box = [Math.round(left),top,w,height].join(',');
        if (el.box === box) return;
        el.box = box;
        el.style.width = w+'px';
        el.style.height = Math.max(44,height)+'px';
        el.style.transform = 'translate('+Math.round(left)+'px,'+top+'px)';
      });
    }
    function updateMesh(list,i,key,parent,x,y,z,draw) {
      const old = list[i];
      if (old && old.key === key) return;
      if (old?.mesh) { parent.remove(old.mesh); old.mesh.geometry.dispose(); }
      const k = new Kit();
      draw(k);
      const mesh = k.p.length ? k.mesh() : null;
      if (mesh) { mesh.position.set(x,y,z); parent.add(mesh); }
      list[i] = {key,mesh};
      st.shadow();
    }
    function animate(dt) {
      if (ui) align();
      const t = performance.now()/1000;
      crew.forEach((tk,p)=>{
        const dx = c.pos[p][0]/100-tk.position.x, dz = c.pos[p][1]/100-tk.position.z;
        const walking = Math.hypot(dx,dz)>.045;
        const f = 1-Math.exp(-dt*15);
        tk.position.x += dx*f;
        tk.position.z += dz*f;
        tk.m.rotation.y = walking ? Math.atan2(dx,dz) : Math.sin(t*1.6+p)*.3;
        tk.m.position.y = tk.y0 + (walking ? .16*Math.abs(Math.sin(t*14)) : .03*Math.sin(t*3+p));
        if (carried[p]?.mesh) carried[p].mesh.position.y = 1.67 + Math.sin(t*4+p)*.08;
      });
    }
    return {
      build(S) {
        c = S.c;
        g = setup(st,D,S,A.light());
        crew = S.pl.map((_,p)=>{
          const tk = st.token(A.look(p),cols[p],2.1,1);
          tk.position.set(c.pos[p][0]/100,.055,c.pos[p][1]/100);
          g.add(tk);
          return tk;
        });
        st.ticks.push(animate);
      },
      sync(S) {
        if (ui && S.c.score>c.score) A.X.play('up');
        c=S.c;
        D.stations.forEach((a,i)=>{
          const [x,z] = spots[a.slot];
          updateMesh(props,i,D.propKey?.(c,i),g,x,.85,z,k=>D.prop(k,i,c,T));
        });
        crew.forEach((tk,p)=>{
          const id = c.hand[p];
          updateMesh(carried,p,id,tk,0,1.67,0,k=>{if(id) D.drawItem(k,id,T);});
        });
        if (S.win) close();
        else if (ui) paint();
      },
      live(S,h) {
        if (h.k==='servico') { open(); return true; }
        if (h.k!=='preparo') return false;
        const waiting = mine.filter(p=>!(p in h.got));
        const text = waiting.length ? (mine.length>1 ? 'Toquem em um colega e depois no destino.' : 'Toque no destino para andar e usar.') :
          'Aguardando a equipe · '+Object.keys(h.got).length+'/'+c.n;
        A.panel(`<h3>${ic(D.ic)} ${D.n} · ${c.goal} ${D.unit} em ${S.cfg.tempo} s</h3><p>${esc(D.intro)}</p>
          <p class="note">${text}</p>${waiting.length ? `<button class="btn p" id="co-ready">${ic('check')}${mine.length>1?'Equipe pronta':'Estou pronto'}</button>` : ''}`);
        if (waiting.length) A.$('#co-ready').onclick = ()=>waiting.forEach(p=>A.act({t:'pronto',p}));
        return true;
      },
      free:close, play(){}, bob:()=>[], score:S=>S.c.score, roundName:()=>D.n, res:S=>S.c.score+' / '+S.c.goal,
    };
  }
  for (const E of Object.values(root.RMCore.REG)) {
    const D = E.coop;
    if (!D) continue;
    VW[D.id] = A=>view(A,D);
    HOWTO[D.id] = [['hand-tap','Trabalhem juntos','Toque em uma bancada para ir até ela e agir. Para desviar, toque em outra. No mesmo aparelho, escolha o personagem pelo retrato.'],...D.how];
  }
})(self);
