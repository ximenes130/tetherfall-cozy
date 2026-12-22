// Coleta automática comprada na Oficina ou na árvore: cápsula do nano, drones coletores, raio trator da doca e rota comercial.
// Expõe: binCap, nanoSend, cdPos, cdSync, stepCD, stepTrator, rotaTr, stepRota, stepCollect
/* compartimento: o dos nanorrobôs ou, sem eles, o menor, que vem com o drone coletor */
const binCap=()=>nanoCap(Math.max(G.P.magnet,G.P.cdN?1:0));
/* cápsula: com o compartimento cheio, manda tudo à doca com perda. false sem a compra, vazio ou em espera */
function nanoSend(){const P=G.P,s=G.ship;if(!P.caps||G.binT<=0||G.t<G.capsT||s.dead)return false;const g=gAdd({},G.bin,1-capsK(P.caps)/100);G.bin={};G.binT=0;G.unAcc={};G.capsT=G.t+S.r.capsCd;credit(g,'capsula');G.stats.caps=(G.stats.caps||0)+1;
 const a=Math.atan2(C.dock.y-s.y,C.dock.x-s.x);for(let i=0;i<18;i++){const v=rnd(260,420);G.parts.push({x:s.x,y:s.y,vx:Math.cos(a)*v+rnd(-30,30),vy:Math.sin(a)*v+rnd(-30,30),life:.9,max:.9,c:'#7fd8ff',s:3})}
 floatT(s.x,s.y-40,`Cápsula enviada: ${gTxt(g)||'vazia'}`,'#7fd8ff');sfx('capsula')||snd(980,.12,'triangle',.05,-300);buzz(20);return true}
/* posição de descanso do drone coletor: em volta da nave, mais longe que os drones de escolta */
function cdPos(i,n){const s=G.ship,a=G.t*1.3+i*6.283/Math.max(1,n)+Math.PI;return[s.x+Math.cos(a)*50,s.y+Math.sin(a)*50]}
/* um drone por P.cdN; recriados quando o número muda (compra, troca de nave, flag) */
function cdSync(){const n=G.P.cdN||0;if(G.cd.length===n)return;for(const d of G.cd)if(d.b)d.b.cdR=0;G.cd=Array.from({length:n},(_,i)=>{const p=cdPos(i,n);return{x:p[0],y:p[1],b:null,st:0}})}
/* drone coletor: livre (0) escolhe a peça solta mais próxima que cabe; indo (1) voa até ela; voltando (2) traz a peça até a nave e põe no compartimento */
function stepCD(dt,s,P,B){const n=G.cd.length;if(!n)return;const cap=binCap();let res=0;for(const d of G.cd)if(d.b)res+=d.b.m;
 for(let i=0;i<n;i++){const d=G.cd[i];
  if(d.b&&(s.dead||d.b.hk||d.b.thrown>0||!B.includes(d.b)||(d.st===1&&Math.hypot(d.b.x-s.x,d.b.y-s.y)>900))){res-=d.b.m;d.b.cdR=0;d.b=null;d.st=0}
  if(d.st===0&&!s.dead){let best=null,bd=420;for(const b of B){if(b.hk||b.cdR||b.sg||b.mat==='box'||b.thrown>0||b.m>P.cdM||G.binT+res+b.m>cap)continue;const q=Math.hypot(b.x-s.x,b.y-s.y);if(q<bd){bd=q;best=b}}
   if(best){best.cdR=1;d.b=best;d.st=1;res+=best.m}}
  let tx,ty,sp;if(d.st===1){tx=d.b.x;ty=d.b.y;sp=300}else if(d.st===2){tx=s.x;ty=s.y;sp=Math.max(280,Math.hypot(s.vx,s.vy)+140)}else{const p=cdPos(i,n);d.x+=(p[0]-d.x)*Math.min(1,dt*6);d.y+=(p[1]-d.y)*Math.min(1,dt*6);continue}
  const dx=tx-d.x,dy=ty-d.y,q=Math.hypot(dx,dy)||1,mv=Math.min(q,sp*dt);d.x+=dx/q*mv;d.y+=dy/q*mv;
  if(d.st===1&&q<d.b.cr+8)d.st=2;
  else if(d.st===2){const b=d.b;b.x=d.x;b.y=d.y;b.vx=s.vx;b.vy=s.vy;
   if(q<C.shipR+b.cr+6){if(G.binT+b.m>cap&&!nanoSend()){if((G.nanoFull||0)<G.t){G.nanoFull=G.t+4;floatT(s.x,s.y-36,'Compartimento cheio: descarregue na doca','#7fd8ff')}continue}
    b.rev=true;gAdd(G.bin,gainOf(b),1-S.r.nanoPen/100);G.binT+=b.m;floatT(b.x,b.y,'+drone','#b8ffcf');magCollect(b);B.splice(B.indexOf(b),1);res-=b.m;d.b=null;d.st=0;G.stats.cdGet=(G.stats.cdGet||0)+1}}}}
/* raio trator: a doca mais próxima puxa até TRN peças soltas já quebradas (reveladas), as que já puxava e depois as mais próximas, e entrega ao tocar nela.
   Peça solta em movimento (arremessada) também entra, menos a que já vai acertar a doca, que fica com a entrega do arremesso. Peça pesada demais avisa uma vez.
   A velocidade é guiada rumo ao centro (a lateral some em ~0,25 s), sem órbita. Só nos blocos carregados, isto é, perto da nave */
function stepTrator(dt,s,P,B){if(!P.trat)return;const dk=C.dock,R=dk.r+TRR[P.trat],mm=TRM[P.trat],v=S.r.tratV,k=Math.min(1,dt*4),L=[];
 for(const b of B){if(b.hk||!b.rev||b.cdR||b.sg)continue;const d=Math.hypot(dk.x-b.x,dk.y-b.y),th=b.thrown>0;if(d>R+b.cr)continue;
  if(th&&distSeg(dk.x,dk.y,[b.x,b.y],[b.x+b.vx*1.6,b.y+b.vy*1.6])<dk.r)continue;
  if(b.m>mm){if(!b.trw&&!th){b.trw=1;floatT(b.x,b.y-b.R-6,`${b.m|0} t: pesada para o raio trator`,'#ffb000')}continue}
  L.push([b,d-(G.t-(b.trk||-9)<.1?1e5:0)])}
 L.sort((a,c)=>a[1]-c[1]);
 for(const[b]of L.slice(0,TRN[P.trat])){const dx=dk.x-b.x,dy=dk.y-b.y,d=Math.hypot(dx,dy)||1;
  b.trk=G.t;b.thrown=0;b.vx+=(dx/d*v-b.vx)*k;b.vy+=(dy/d*v-b.vy)*k;
  if(d<dk.r*.6){if(b.mat==='box'){boxIn(b);feedP('Contêiner na doca: ancore para abrir','#ffd166')}else{const g=gainOf(b);credit(g,'trator');feedP(`Raio trator: ${gTxt(g)||'entregue'}`,'#9ff6ff','trator')}
   burst(b.x,b.y,10,'#9ff6ff',120,.4,2);removeBody(b);G.stats.trat=(G.stats.trat||0)+1}}}
/* trechos da rota comercial: do 2º em diante, um por nível comprado */
function rotaTr(){if(!S.f.colRota||!BT)return[];const n=Math.min(ofLv('rota'),regN()-1),r=[];for(let i=1;i<=n;i++)r.push(i);return r}
/* a cada rotaCd s de jogo, cada drone cargueiro recolhe até rotaT t de peças soltas (reveladas, sem contêiner) dos blocos salvos e não carregados do seu trecho, da menor para a maior, e envia à doca */
function stepRota(dt){const tr=rotaTr();if(!tr.length)return;G.rotaT+=dt;if(G.rotaT<S.r.rotaCd)return;G.rotaT=0;
 for(const i of tr){const g={};let left=S.r.rotaT,tot=0;
  for(const k in BT.ch){if(left<1)break;if(CHL[k]||Math.floor(+k.split(',')[0]/BT.rw)!==i)continue;const L=BT.ch[k];if(!L.some(o=>o.r&&o.m!=='box'))continue;
   const U=L.map(chUnpack),pk=U.map((b,j)=>[b,j]).filter(([b])=>b.rev&&b.mat!=='box'&&!b.sg).sort((a,b)=>a[0].m-b[0].m),rm=new Set();
   for(const[b,j]of pk){if(b.m>left)break;left-=b.m;tot+=b.m;gAdd(g,gainOf(b));rm.add(j)}
   if(rm.size){BT.ch[k]=L.filter((_,j)=>!rm.has(j));BT.p[k]=chProg(k,chMassOf(U.filter((_,j)=>!rm.has(j))))}}
  if(tot>0){credit(g,'rota');const rt=BT.st.rt||(BT.st.rt={});rt[i]=(rt[i]||0)+tot;feedP(`Rota comercial · Trecho ${i+1}: ${gTxt(g)}`,'#b8ffcf','rota'+i)}}}
/* etapa da simulação, logo depois da doca */
function stepCollect(dt,s,P,B){stepCD(dt,s,P,B);stepTrator(dt,s,P,B);stepRota(dt)}
