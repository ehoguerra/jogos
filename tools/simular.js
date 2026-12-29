// Simula partidas entre bots para conferir o equilíbrio de qualquer jogo.
// Uso: node tools/simular.js <jogo> <partidas> <jogadores> '{"mode":"dupla"}' <nível de cada bot, ex. 2,2,3,1>
// Jogos: magnata, festa, ludo, conquista, sobe, domino, damas, quatro, velha, velhona, bar, cartas, stop, sinuca, roleta
for(const f of ['engine','g-race','g-war','g-table','g-party','g-velha','g-bar','g-words','g-pool','g-cobaia','g-cano','g-truco','g-fala','g-naval','g-disse','g-xadrez','g-bozo','g-pontos','g-quiz','g-boca','g-vinteum','g-giro','g-poquer','g-pife','g-bingo'])try{require('../js/'+f+'.js')}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
const {REG}=require('../js/core.js'),E=REG[process.argv[2]],N=+process.argv[3]||500,np=+process.argv[4]||E.max,over=JSON.parse(process.argv[5]||'{}'),lv=(process.argv[6]||'').split(',').map(Number);
const wins=Array(np).fill(0),how={},rd=[],mn=[];let stuck=0,mx=0,emp=0,ac=0;const t00=Date.now();
for(let g=0;g<N;g++){const S=E.create({...over},Array(np).fill({}),(g*2654435761+11)>>>0);let n=0,seen=0,t=0,lp=null;const lim=S.cfg.clock*60000;
 while(S.ph.k!=='over'&&n++<30000){const a=E.actors(S);if(!a.length){stuck++;console.log('sem atores',S.ph);break}const p=S.ph.free?a[Math.floor(Math.random()*a.length)]:a[0];if(S.ph!==lp){lp=S.ph;t+=S.ph.sim?(S.ph.k==='ch'?9000:2500):(E.think?E.think(S):2200)}const b=E.bot(S,p,p===S.boss?3:lv[p]||S.cfg.bot);if(!E.act(S,p,b)){stuck++;console.log('recusou',JSON.stringify(S.ph).slice(0,200),JSON.stringify(b));break}
  for(const e of S.log)if(e[0]>seen){t+=E.dur(e.slice(1),S.cfg.speed);seen=e[0]}if(lim&&t>lim)E.lastRound(S);
  if(g<25){const o=E.pack(S),s=JSON.stringify(o);mx=Math.max(mx,s.length);const u=E.unpack(JSON.parse(s),S.cfg);if(JSON.stringify(E.pack(u))!==s){console.log('pack difere');process.exit(1)}}}
 if(n>=30000){stuck++;console.log('infinita',JSON.stringify(S.ph).slice(0,150))}ac+=n;if(S.win){if(S.win.p<0)emp++;else if(S.tm)S.tm.forEach((x,i)=>{if(x===S.win.t)wins[i]++});else wins[S.win.p]++;how[S.win.how]=(how[S.win.how]||0)+1;rd.push(S.round);mn.push(t/60000)}}
rd.sort((a,b)=>a-b);mn.sort((a,b)=>a-b);const q=(a,f)=>+(a[Math.floor(a.length*f)]||0).toFixed(1);
console.log(JSON.stringify({g:process.argv[2],np,win:wins.map(w=>+(100*w/N).toFixed(1)),emp:+(100*emp/N).toFixed(1),how:Object.fromEntries(Object.entries(how).map(([k,v])=>[k,+(100*v/N).toFixed(0)])),rod:[q(rd,.1),q(rd,.5),q(rd,.9)],min:[q(mn,.1),q(mn,.5),q(mn,.9)],stuck,pack:mx,ms:+((Date.now()-t00)/ac).toFixed(3)}));
