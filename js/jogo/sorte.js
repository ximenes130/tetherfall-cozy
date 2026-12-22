// Sorte: efeitos por raridade, contêiner pirata e abertura de contêineres.
// Expõe: LT, luckFx, domLuck, luckyStart, luckyReveal, boxIn, prizeCount, upFree, makePrize, boxTimers, openBox, initSorte
const LT={1:{rings:1,parts:28,shake:4,vib:30,slow:0,notes:[880,1318]},2:{rings:2,parts:60,shake:8,vib:[30,40,50],slow:0,notes:[659,880,1046,1318]},3:{rings:3,parts:110,shake:13,vib:[40,40,90],slow:0,notes:[523,659,784,1046,1318,1568]}};
function luckFx(x,y,tier,title,sub,col='#ffd166'){const L=LT[tier];for(let i=0;i<L.rings;i++)G.rings.push({x,y,r:8,life:.7+i*.3,max:.7+i*.3,c:col});burst(x,y,L.parts,col,160+tier*70,.7+tier*.2,2+tier*.6);if(tier>=2)burst(x,y,L.parts/2,'#fff3c4',140+tier*40,.8,3);
 G.shake=Math.max(G.shake,L.shake);buzz(L.vib);if(!sfx('sorte'+tier)){L.notes.forEach((f,i)=>setTimeout(()=>snd(f,.16+tier*.03,'triangle',.05),i*70));if(tier===3)setTimeout(()=>snd(2093,.5,'sine',.05,-200),L.notes.length*70)}
 if(tier>=2)G.lucky={t:tier===3?2.2:1.4,max:tier===3?2.2:1.4,title,sub,tier,col};else if(title)floatT(x,y-34,title,col);G.stats.lucky[tier]++}
function domLuck(el,tier,col='#ffd166',sound=true){if(!el)return;el.classList.remove('lk1','lk2','lk3');void el.offsetWidth;el.style.setProperty('--lk',col+'99');el.classList.add('lk'+tier);
 if(sound){sfx('sorte'+tier)||LT[tier].notes.forEach((f,i)=>setTimeout(()=>snd(f,.16+tier*.03,'triangle',.05),i*70));buzz(LT[tier].vib)}
 if(tier===3&&!RM){const cs=['#ffd166','#ff5fd2','#22e6ff','#c3a6ff','#fff3c4'];for(let i=0;i<46;i++){const c=document.createElement('i');c.className='conf';c.style.left=rnd(0,100)+'vw';c.style.background=cs[i%5];c.style.setProperty('--dx',rnd(-120,120)+'px');c.style.setProperty('--rt',rnd(-900,900)+'deg');c.style.animationDuration=rnd(1.4,2.6)+'s';c.style.animationDelay=rnd(0,.4)+'s';document.body.appendChild(c);setTimeout(()=>c.remove(),3200)}}}
function luckyStart(x,y,vx,vy,box=true,title='SORTE!',sub='Um pirata deixou um contêiner raro',col='#ffd166'){G.luckSeq={x,y,vx,vy,t:.45,box,title,sub,col};for(let i=0;i<36;i++){const a=i/36*6.283,r=rnd(90,130);G.parts.push({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,vx:-Math.cos(a)*r/.45,vy:-Math.sin(a)*r/.45,life:.45,max:.45,c:'#ffe7a3',s:3})}sfx('caixa_abre')||snd(392,.45,'sine',.05,600)}
function luckyReveal(){const q=G.luckSeq;G.luckSeq=null;if(q.box){const b=spawnBox(q.x,q.y,q.vx,q.vy);b.lucky=true}luckFx(q.x,q.y,3,q.title,q.sub,q.col)}
/* contêiner que chega à doca entra na fila com o trecho de origem; com o prêmio pela distância, cada trecho soma boxFr pontos em 5 prêmios e o dobro em 3 */
function boxIn(b){G.boxQ++;G.stats.boxes++;(G.boxR||(G.boxR=[])).push(b.ri??regI(b.x))}
function prizeCount(ri=0){const L=SORTE(),f=S.f.fronteira?S.r.boxFr*ri:0,p5=(S.r.p5+.2*L+f)/100,p3=(S.r.p3+.5*L+2*f)/100,r=Math.random();return r<p5?5:r<p5+p3?3:1}
/* níveis que dá para ganhar ou comprar fora da Oficina: Doca 7 ou peça que a nave em uso já pode instalar (encaixe aberto, pré-requisito pronto, sem escolha exclusiva nem peça de ponta) */
function upFree(){const rq=n=>!n.req||!TNODES.some(q=>q.id===n.req&&ndOn(q))||tLv(n.req)>0;
 return[...OF.filter(o=>ofOn(o)&&ofLv(o.id)<ofMax(o)),...TNODES.filter(n=>!n.fr&&!n.alt&&!n.pt&&ndOn(n)&&lvReq(n)<=shipLv()&&ndLv(n)<nMax(n)&&rq(n))]}
/* prêmio de Oficina: um nível de upFree */
function makePrize(){const r=Math.random(),k=1+SORTE()/100,of=upFree();
 if(r<.08&&of.length){const o=of[Math.random()*of.length|0],L=ndLv(o)+1;return{ic:ndIc(o),col:'#ffd166',t:`${o.n} ${L}`,sub:o.fr?'Doca 7 grátis':'Peça grátis',big:1,go:()=>{if(o.fr)M.up[o.id]=L;else M.s[G.shipId].tree.push(o.id);rebuildShip()}}}
 if(r<.12&&sgCartaI()>=0)return{ic:{ic:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>'},col:'#fff3c4',t:'Carta',sub:'Segredos no mapa',go:()=>{const i=sgCarta();if(i>=0)feedP(`Carta: segredos do trecho ${i+1} no mapa`,'#fff3c4')}};
 if(r<.45){const v=r5(rnd(60,160)*k);return{ic:MI('coin'),col:'#ffd166',t:`+${fmt(v)} cr`,sub:'Créditos',go:()=>gGive({cr:v})}}
 if(r<.85){const m=r<.62?'ice':r<.77?'iri':'cry',v=Math.round({ice:rnd(20,50),iri:rnd(5,15),cry:rnd(1,4)}[m]*k);return{ic:{ic:'<path d="M6 3h12l4 6-10 12L2 9z"/>'},col:ORE[m].c,t:`+${v} t`,sub:ORE[m].n[0].toUpperCase()+ORE[m].n.slice(1),go:()=>gGive({[m]:v})}}
 const v=Math.round(rnd(5,14)*k);return{ic:MI('gear'),col:'#ffb070',t:`+${v}`,sub:'Sucata',go:()=>gGive({suc:v})}}
let boxTimers=[];
function openBox(){G.boxQ--;const ri=(G.boxR||[]).shift()||0,n=prizeCount(ri),pr=[];while(pr.length<n)pr.push(makePrize());
 $('boxTitle').textContent='Contêiner aberto';$('boxSub').textContent=[S.f.sorte&&SORTE()>0?`Sorte ${Math.round(SORTE())}`:'',S.f.fronteira&&ri?`Contêiner do trecho ${ri+1}`:''].filter(Boolean).join(' · ').replace(/(.+)/,'$1: mais chance de 3 ou 5 prêmios.')||'1, 3 ou 5 prêmios.';
 const box=$('boxSlots');box.innerHTML=Array.from({length:5},(_,i)=>`<div class="slot spin" id="sl${i}"><i></i><b>?</b><small></small></div>`).join('');$('bBoxOk').disabled=true;setMode('box');
 const pool=[...OF,...XIC.slice(2)];let tick=setInterval(()=>{for(let i=0;i<5;i++){const el=$('sl'+i);if(el&&el.classList.contains('spin'))el.querySelector('i').innerHTML=svgIc(pool[Math.random()*pool.length|0],'#a199bd')}},90);boxTimers.push(tick);
 pr.forEach((q,i)=>boxTimers.push(setTimeout(()=>{const el=$('sl'+i);el.className='slot on';el.style.borderColor=q.col;el.innerHTML=`<i>${svgIc(q.ic,q.col)}</i><b>${q.t}</b><small style="color:${q.col}">${q.sub}</small>`;q.go();saveM();sfx('premio',{rate:2**([0,2,5,7,10,12,14,17][i%8]/12)})||snd(600+i*180,.14,'triangle',.06,200);buzz(20);if(q.big)domLuck(el,2,q.col,true)},600+i*380)));
 boxTimers.push(setTimeout(()=>{clearInterval(tick);for(let i=n;i<5;i++){const el=$('sl'+i);el.className='slot off';el.innerHTML='<i></i><b>vazio</b><small></small>'}const card=$('ovBox').querySelector('.card');if(n===5){domLuck(card,3);G.stats.lucky[3]++}else if(n===3){domLuck(card,2);G.stats.lucky[2]++}$('boxTitle').textContent=n===5?'Contêiner lendário: 5 prêmios!':n===3?'3 prêmios':'1 prêmio';$('bBoxOk').disabled=false},600+n*380))}
// Botão do contêiner. Chamada por main.js.
function initSorte(){
$('bBoxOk').addEventListener('click',()=>{for(const t of boxTimers){clearTimeout(t);clearInterval(t)}boxTimers=[];if(G.boxQ>0)openBox();else if(G.boxBack){const f=G.boxBack;G.boxBack=null;f()}else openDock()});
}
