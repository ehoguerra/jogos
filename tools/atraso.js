// três aparelhos simulados com atraso: compara posições, quem está vivo e o placar final
require('../js/n-core.js');
require('../js/b-core.js');
const M=require('../js/p-core.js');const ids=process.argv[2]&&process.argv[2]!=='*'?process.argv[2].split(','):M.ORD,LAT=+process.argv[3]||90,HZ=12,N=+process.argv[4]||6;
for(const id of ids){const d=M.DEF[id],n=6;if(n<d.min)continue;let pe=[],al=0,tot=0,win=0,sc=0,g=0,big=0,dbl=0;for(let r=0;r<N;r++){const tm=d.cat==='times'?[0,1,0,1,0,1]:null,o={tm,one:d.cat==='um'?r%n:null,lv:2};const W=[0,1,2].map(k=>M.world(id,r*31+7,n,{...o,lead:k===0}));const own=i=>i<4?0:i-3;W.forEach((w,k)=>w.P.forEach((p,i)=>{p.own=own(i)===k?1:0}));const Q=[];let t=0,k=0;const off=[0,.05,-.04];
 while(!(W.every(w=>w.end))&&t<90){t+=1/60;k++;W.forEach((w,a)=>{w.P.forEach(p=>{});const od=w.def.rem;w.def.rem=undefined;for(const p of w.P)if(!p.own)M.glide(w,p,1/60);M.tick(w,1/60);w.fx.length=0;w.def.rem=od;});
  if(k%5===0)W.forEach((w,a)=>{const m=JSON.stringify(M.pack(w));big=Math.max(big,m.length);W.forEach((x,b)=>{if(b!==a)Q.push([t+(LAT+Math.random()*LAT*.7)/1000,b,a,m])})});
  for(let i=Q.length-1;i>=0;i--)if(Q[i][0]<=t){const [,b,a,m]=Q.splice(i,1)[0],o2=JSON.parse(m);if(a===0){const T=o2.t/100+.07;W[b].t+=(T-W[b].t)*.12}M.unpack(W[b],o2,'d'+a,i=>own(i)===a)}
  if(t>4&&k%12===0&&!W[0].end)for(let i=0;i<n;i++){const a=W[own(i)].P[i],b=W[(own(i)+1)%3].P[i];tot++;if(a.al!==b.al)al++;else if(a.al&&a.y>-1)pe.push(Math.hypot(a.x-b.x,a.z-b.z))}}
 const s=W.map(w=>w.P.map((_,i)=>M.score(w,i)));const top=q=>q.map((v,i)=>v===Math.max(...q)?i:'').join('');if(s.every(v=>top(v)===top(s[0])))win++;g++}
 pe.sort((a,b)=>a-b);console.log(id.padEnd(10),'pos mediana',(pe[pe.length>>1]||0).toFixed(2),'p95',(pe[Math.floor(pe.length*.95)]||0).toFixed(2),'vivo difere',(100*al/tot).toFixed(1)+'%','mesmo vencedor',win+'/'+g,'pacote',big)}
