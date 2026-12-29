/* Plantão Verde — estufa de três canteiros, do primeiro broto à feira. */
(function (root) {
  'use strict';
  const nomes = ['Oeste', 'Centro', 'Leste'];
  const itens = {
    broto:{n:'Brotando',ic:'plant',col:'#358137'}, agua:{n:'Água',ic:'drop',col:'#1474c8'}, adubo:{n:'Adubo',ic:'leaf',col:'#23763b'},
    joana:{n:'Joaninha',ic:'bug',col:'#c3373f'}, cenoura:{n:'Cenoura',ic:'carrot',col:'#c65719'},
  };
  const local = ['agua','adubo','joana'];
  const janela = c => ({leve:200, normal:126, turbo:84})[c.mode];
  const broto = (c,i) => ({fase:'agua',fim:0,praga:(c.seed+i+c.score)%3===0});
  function muda(c,p,i) {
    const h = c.hand[p];
    if (i < 3) {
      if (h === 'cenoura') return 'Entregue na feira';
      c.hand[p] = local[i];
      return 'Leve ao canteiro';
    }
    if (i === 6) {
      if (h !== 'cenoura') return 'Traga uma cenoura';
      c.hand[p] = '';
      c.score++;
      return 'Colheita entregue!';
    }
    const b = c.x[i-3];
    if (b.fase === 'cresce') return 'Espere crescer';
    if (b.fase === 'cenoura') {
      if (h) return 'Esvazie as mãos';
      c.hand[p] = 'cenoura';
      c.x[i-3] = broto(c,i-3);
      return 'Corra até a feira';
    }
    if (h !== b.fase) return 'Falta ' + itens[b.fase].n.toLowerCase();
    c.hand[p] = '';
    if (h === 'agua') { b.fase = b.praga ? 'joana' : 'adubo'; return b.praga ? 'Ataque de pulgões!' : 'Agora falta adubo'; }
    if (h === 'joana') { b.fase = 'adubo'; return 'Livre dos pulgões'; }
    b.fase = 'cresce'; b.fim = c.t + 28;
    return 'Já está crescendo';
  }
  function bot(c,p) {
    const h = c.hand[p];
    if (h === 'cenoura') return 6;
    // Reserva os canteiros atendidos por outro colega e prioriza colheitas maduras.
    const livre = (b,i) => !c.dest.some((d,q)=>q!==p && d===i+3);
    const fila = [0,1,2].filter(i=>livre(c.x[i],i))
      .sort((a,b)=>c.x[a].fim-c.x[b].fim);
    const faz = fase => fila.find(i=>c.x[i].fase===fase);
    if (h) return faz(h) == null ? -2 : 3+faz(h);
    if (faz('cenoura') != null) return faz('cenoura')+3;
    for (const id of ['joana','adubo','agua']) {
      const vagas = fila.filter(i=>c.x[i].fase===id).length;
      const aCaminho = c.dest.filter((d,q)=>q!==p && (d===local.indexOf(id) || (d<0 && c.hand[q]===id))).length;
      if (vagas > aCaminho) return local.indexOf(id);
    }
    return -1;
  }
  function mini(k,id,x=0,y=0,z=0) {
    if (id==='cenoura') {
      k.cyl(.18,.03,.44,'#ff7a20',x,y,z);
      for (const d of [-1,0,1]) k.beam([x,y+.36,z],[x+d*.17,y+.65-Math.abs(d)*.07,z+d*.08],.055,'#65c335');
    } else if (id==='agua') {
      k.sph(.24,'#25bfff',x,y+.23,z);
      k.cone(.2,.4,'#25bfff',x,y+.24,z);
      k.sph(.06,'#c8f8ff',x-.11,y+.35,z+.13);
    } else if (id==='joana') {
      k.sph(.28,'#f53c30',x,y+.18,z,1,.7,1);
      k.sph(.15,'#302736',x,y+.13,z+.21);
      for(const d of [-1,1]) {
        k.sph(.063,'#302736',x+d*.13,y+.34,z-.01);
        k.sph(.033,'#fff4e8',x+d*.065,y+.2,z+.32);
      }
    } else {
      k.cyl(.21,.28,.38,'#daaa65',x,y,z,8);
      k.cyl(.21,.14,.12,'#f5cb81',x,y+.38,z,8);
      k.sph(.12,'#38a454',x,y+.2,z+.22,1,1,.4);
      k.cyl(.16,.17,.05,'#62412c',x,y+.47,z);
    }
  }
  const D = {
    id:'horta', n:'Plantão Verde', ic:'plant', col:'#156d4a', tag:'Salvem a horta e abasteçam a feira',
    skin:'serra', floor:['#bddf88','#d6ec9e'], goal:7, unit:'cenouras',
    intro:'Leve água e depois adubo ao mesmo canteiro. Solte joaninhas se houver pulgões. Colha de mãos livres e leve à feira.',
    how:[
      ['drop','Reguem os brotos','Cada canteiro indica a próxima tarefa. Levem água e depois adubo. Enquanto um broto cresce, cuidem dos outros.'],
      ['bug','Combatam os pulgões','Se surgirem pulgões, levem uma joaninha para limpar as folhas. O crescimento fica parado até a ajuda chegar.'],
      ['basket','Corram para a feira','Toquem no canteiro maduro com as mãos vazias para colher. Levem a cenoura à feira. Se ela murchar no pé, reguem o próximo broto.'],
    ],
    stations:[
      {slot:7,...itens.agua},{slot:8,...itens.adubo},{slot:9,...itens.joana},
      ...nomes.map((n,slot)=>({slot,n,ic:'plant',col:'#398339'})),
      {slot:6,n:'Feira',ic:'basket',col:'#ad5127'},
    ],
    items:itens,
    init(c) { c.x = nomes.map((_,i)=>broto(c,i)); c.x[1].fase = 'adubo'; },
    tick(c) {
      c.x.forEach((b,i)=>{
        if (!b.fim || c.t < b.fim) return;
        if (b.fase==='cresce') { b.fase='cenoura'; b.fim = c.t+janela(c); }
        else c.x[i] = broto(c,i);
      });
    },
    use:muda, bot,
    orders(c) {
      return c.x.map((b,i)=>({n:nomes[i],items:[b.fase==='cresce'?'broto':b.fase],
        left:b.fase==='cenoura'?(b.fim-c.t)/janela(c):undefined}));
    },
    label(c,i) {
      const b=c.x[i-3];
      if (!b) return null;
      if (b.fase==='cenoura') return {text:'Colher!',f:(b.fim-c.t)/janela(c),hot:b.fim-c.t<40};
      if (b.fase==='cresce') return {text:'Brotando',f:1-(b.fim-c.t)/28};
      return {text:itens[b.fase].n,hot:b.fase==='joana'};
    },
    propKey(c,i) { return c.x[i-3]?.fase; },
    prop(k,i,c) {
      if (i===0) {
        k.cyl(.63,.54,.66,'#976042',0,0,0,14);
        for(const y of [.1,.5]) k.cyl(.63,.63,.07,'#47516e',0,y,0,14);
        k.cyl(.56,.56,.06,'#3baff3',0,.64,0,14);
        mini(k,'agua',0,.75);
      } else if (i<3) {
        for(const x of [-.4,.4]) for(const z of [-.3,.3]) mini(k,local[i],x,.03,z);
      } else if (i===6) {
        for(const x of [-.7,.7]) k.box(.1,1,.1,'#815130',x,0,-.35);
        for(let j=-3;j<=3;j++) k.box(.25,.1,1.19,j%2?'#eb5344':'#fff1cf',j*.25,.98,0,0,.19);
        for(const x of [-.5,0,.5]) mini(k,'cenoura',x,.05,.22);
        k.box(1.65,.16,.12,'#cc8741',0,.12,.56);
      } else {
        const b=c.x[i-3];
        k.box(1.66,.25,1.23,'#ac6738',0,0,0);
        k.box(1.52,.08,1.07,'#694327',0,.23,0);
        for(const x of [-.5,0,.5]) {
          if (b.fase==='cenoura') mini(k,'cenoura',x,.29);
          else {
            for(const d of [-1,1]) k.ico(.24,d<0?'#3b9e45':'#73cc40',x+d*.08,.43,d*.12,.62,b.fase==='cresce'?1.55:.85,1.25);
            if (b.fase==='joana') k.sph(.12,'#6b427e',x,.59,.19);
          }
        }
      }
    },
    drawItem(k,id) { mini(k,id); },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports=D;
  else root.RMCoop.add(D);
})(typeof self !== 'undefined' ? self : this);
