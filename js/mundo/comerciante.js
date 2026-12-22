// Comerciante itinerante: salta entre os trechos do meio por tempo de voo, loja de vagas sorteadas, boato e marcas no mapa.
// Expõe: MCN, MCC, MCK, mcOn, mcName, mcRange, mcShuf, mcReg, mcStop, mcOre, mcQ, mcPeca, mcItems, mcSync, mcLeft, mcNear,
//   mcSeen, mcPcOk, mcBuy, mcTxt, stepMc, drawMc, mcRadar
const MCN={t:['Regatão','Mascate','Caixeiro','Bufarinheiro'],n:['Ilsa','Odo','Brisa','Tarsis','Nilo','Vera','Kael','Juno']};
/* cor própria, fora das cores de minério */
const MCC='#ff8fa3';
/* tipos de vaga e peso no sorteio */
const MCK=[
 ['venda',3],
 ['compra',3],
 ['peca',2],
 ['carta',1],
 ['caixa',1]
];
const mcOn=()=>!!(S.f.mc&&BT&&regN()>1);
const mcName=()=>{const r=GEN.mkRng(BT.seed+'|mcn');return MCN.t[r()*MCN.t.length|0]+' '+MCN.n[r()*MCN.n.length|0]};
/* trechos do meio: mcLo a mcHi (contados de 1), dentro do cinturão e nunca o primeiro */
function mcRange(){const n=regN(),lo=Math.max(1,Math.min(n-1,S.r.mcLo-1));return[lo,Math.max(lo,Math.min(n-1,S.r.mcHi-1))]}
/* volta v: os trechos do meio embaralhados pela semente */
function mcShuf(v){const[lo,hi]=mcRange(),L=[],r=GEN.mkRng(BT.seed+'|mcp'+v);for(let i=lo;i<=hi;i++)L.push(i);for(let j=L.length-1;j>0;j--){const k=r()*(j+1)|0;[L[j],L[k]]=[L[k],L[j]]}return L}
/* sem repetir trecho na virada da volta: com dois trechos, alterna; com mais, troca os dois primeiros se o primeiro repete o último da volta anterior */
function mcReg(v){const L=mcShuf(v);if(L.length===2)return L.sort((a,b)=>a-b);if(v>0&&L.length>2&&L[0]===mcShuf(v-1)[L.length-1])[L[0],L[1]]=[L[1],L[0]];return L}
/* parada n: trecho e ponto, longe do posto e dos segredos do trecho */
function mcStop(n){const[lo,hi]=mcRange(),len=hi-lo+1,i=mcReg(Math.floor(n/len))[n%len],rg=regGet(i),R=GEN.mkRng(BT.seed+'|mc'+n),Y=BT.ny*BS,P=postAt(i),sg=sgOf(i);let x=0,y=0;
 for(let t=0;t<30;t++){x=R.f(rg.x0+300,rg.x1-300);y=R.f(400,Y-400);if(Math.hypot(x-P.x,y-P.y)>700&&sg.every(o=>Math.hypot(o.x-x,o.y-y)>700))break}return{n,i,x:Math.round(x),y:Math.round(y)}}
/* minério da vaga: gelo, irídio e cristal com os pesos das encomendas, mais sucata */
function mcOre(r,i){const m=['ice','iri','cry','suc'],w=[1,.35+.15*i,.12*i,.5];let u=r()*w.reduce((a,b)=>a+b,0),k=0;while(k<3&&(u-=w[k])>=0)k++;return m[k]}
function mcQ(r,m,i){const x=(90+60*i)*r.f(.7,1.3)/ORE[m].p;return x>20?Math.round(x/5)*5:Math.max(2,Math.round(x))}
/* peça com desconto: um nível de Doca 7 ou de peça que a nave em uso pode instalar, pelo custo de hoje menos mcD% */
function mcPeca(r){if(!G)return null;const L=upFree();if(!L.length)return null;const o=L[r()*L.length|0],c=nodeC(o),k=1-S.r.mcD/100,d={};for(const x in c)d[x]=x==='cr'?r5(c[x]*k):Math.max(1,Math.ceil(c[x]*k));
 return{k:'peca',id:o.id,fr:!!o.fr,sh:G.shipId,lv:ndLv(o)+1,nm:o.n,c:d}}
/* vagas da parada n no trecho i: tipo pelo peso; peça sem opção vira compra; carta sem trecho a revelar vira venda */
function mcItems(n,i){const r=GEN.mkRng(BT.seed+'|mci'+n),wt=MCK.reduce((a,q)=>a+q[1],0),L=[];
 for(let j=0;j<S.r.mcN;j++){let u=r()*wt,k=MCK[MCK.length-1][0];for(const q of MCK)if((u-=q[1])<0){k=q[0];break}
  if(k==='peca'){const p=mcPeca(r);if(p){L.push(p);continue}k='compra'}
  if(k==='carta'&&!(sgOn()&&S.f.sgCarta&&sgCartaI()>=0))k='venda';
  if(k==='venda'||k==='compra'){const m=mcOre(r,i),q=mcQ(r,m,i);L.push({k,m,q,cr:r5(q*ORE[m].p*(k==='venda'?S.r.mcV:S.r.mcC))});continue}
  L.push({k,cr:r5(k==='carta'?150+50*i:120+40*i)})}return L}
/* parada atual em BT.mc (trecho, ponto, vagas, vendidas s em bits, vista na parada v); ao trocar, avisa a partida se a nave estiver perto */
function mcSync(){if(!mcOn())return null;const n=Math.floor(beltT()/S.r.mcT);let m=BT.mc;if(m&&m.n===n)return m;if(!G)return m||null;
 if(m&&!G.ship.dead&&Math.hypot(G.ship.x-m.x,G.ship.y-m.y)<1400){burst(m.x,m.y,40,MCC,220,.8,3);band('O COMERCIANTE PARTIU',MCC,2.4);sfx('viagem')||snd(520,.25,'triangle',.05,400)}
 const p=mcStop(n);BT.mc=m=Object.assign(p,{it:mcItems(n,p.i),s:0,v:-1});return m}
/* s de voo até a próxima parada */
const mcLeft=()=>(BT.mc.n+1)*S.r.mcT-beltT();
function mcNear(s,k){const m=mcOn()&&BT.mc;return!!m&&Math.hypot(s.x-m.x,s.y-m.y)<S.r.mcR*(k||1)}
/* visto nesta parada: só assim aparece no mapa, no minimapa e no radar */
const mcSeen=()=>{const m=mcOn()&&BT.mc;return!!m&&m.v===m.n};
/* a peça ainda é a mesma oferecida: nível seguinte ao instalado e, se for da nave, a nave em uso */
function mcPcOk(e){if(e.fr){const o=OF.find(q=>q.id===e.id);return!!o&&ofOn(o)&&ofLv(o.id)===e.lv-1}if(G.shipId!==e.sh)return false;const o=TNODES.find(q=>q.id===e.id);return!!o&&ndOn(o)&&tLv(o.id)===e.lv-1&&tLv(o.id)<nMax(o)}
/* fecha o negócio da vaga j: paga, recebe e marca vendida. Devolve a vaga, ou null (vendida, sem saldo ou peça que já não serve) */
function mcBuy(j){const m=mcOn()&&BT.mc,e=m&&m.it[j];if(!e||m.s>>j&1)return null;
 if(e.k==='compra'){if(!pay({[e.m]:e.q},'comerciante'))return null;credit({cr:e.cr},'comerciante')}
 else if(e.k==='venda'){if(!pay({cr:e.cr},'comerciante'))return null;credit({[e.m]:e.q},'comerciante')}
 else if(e.k==='peca'){if(!mcPcOk(e)||!pay(e.c,'comerciante'))return null;if(e.fr)M.up[e.id]=e.lv;else M.s[e.sh].tree.push(e.id);rebuildShip()}
 else if(e.k==='carta'){if(sgCartaI()<0||!pay({cr:e.cr},'comerciante'))return null;const i=sgCarta();feedP(`Carta: segredos do trecho ${i+1} no mapa`,'#fff3c4')}
 else if(e.k==='caixa'){if(!pay({cr:e.cr},'comerciante'))return null;G.boxQ++;G.stats.boxes++;(G.boxR||(G.boxR=[])).push(m.i)}
 m.s|=1<<j;G.stats.mc=(G.stats.mc||0)+1;saveM();saveBT();return e}
/* boato no mapa do cinturão */
function mcTxt(){const m=mcSync();if(!m)return'';const t=Math.max(1,Math.ceil(mcLeft()/60));return`Boato: o ${mcName()} negocia no trecho ${m.i+1} · parte em ~${t} min de voo`}
// Etapa da simulação: parada atual, primeira vista, alcance para negociar e rochas afastadas do comerciante.
function stepMc(dt,s){G.inMc=false;if(!mcOn())return;const m=mcSync();if(!m)return;
 if(m.v!==m.n&&!s.dead&&Math.abs(m.x-s.x)<W/2/VS+100&&Math.abs(m.y-s.y)<H/2/VS+100){m.v=m.n;feedP(`Comerciante à vista: ${mcName()}`,MCC);sfx('comerciante')||snd(660,.12,'triangle',.05,200)}
 G.inMc=!s.dead&&!G.inDock&&mcNear(s);const R=S.r.mcR+20;
 for(const b of G.bodies){if(b.hk||b.thrown>0)continue;const dx=b.x-m.x,dy=b.y-m.y,lim=R+b.cr;if(Math.abs(dx)>lim||Math.abs(dy)>lim)continue;const d=Math.hypot(dx,dy)||1;if(d<lim){b.x=m.x+dx/d*lim;b.y=m.y+dy/d*lim;b.vx+=dx/d*10;b.vy+=dy/d*10}}}
// Camada do desenho: anel de negociação, nave do comerciante (3D, ou 2D de reserva; comprimento L, independente do raio de negociação) e nome.
function drawMc(s){if(!mcOn())return;const m=BT.mc;if(!m||Math.abs(m.x-cam.x)>W/VS+300||Math.abs(m.y-cam.y)>H/VS+300)return;const r=S.r.mcR,a=G.t*.05,L=210;
 ctx.fillStyle=MCC+'12';ctx.beginPath();ctx.arc(m.x,m.y,r,0,7);ctx.fill();ctx.strokeStyle=MCC+(G.inMc?'ee':'88');ctx.lineWidth=2;ctx.setLineDash([6,10]);ctx.lineDashOffset=-G.t*8;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
 ctx.save();ctx.translate(m.x,m.y);ctx.rotate(a);const sp={tipo:'cargueiro',nivel:8,faccao:'coalizao',asa:'auto',pers:60,det:40,des:20,seed:BT.seed+'|mc',drill:0};
 if(!r3Q(ctx,specKey(sp),sp,L,{uid:'mc',glow:MCC})){ctx.scale(L/54,L/54);drawShip(ctx,'cargueiro',8,{})}ctx.restore();
 for(let q=0;q<2;q++){const k=q?-1:1,lx=m.x+Math.cos(a+k*1.9)*L*.45,ly=m.y+Math.sin(a+k*1.9)*L*.45;if((G.t*1.3+q*.5)%1<.2){ctx.fillStyle=MCC;ctx.shadowColor=MCC;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(lx,ly,3,0,7);ctx.fill();ctx.shadowBlur=0}}
 ctx.fillStyle=MCC;ctx.font='700 14px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(mcName().toUpperCase(),m.x,m.y-r-12);
 if(G.inMc&&mode==='play'){ctx.fillStyle='#f1ecff';ctx.font='600 12px "Chakra Petch",sans-serif';ctx.fillText('freie e toque NEGOCIAR',m.x,m.y+r+20)}}
/* marca no minimapa e no radar, depois de visto nesta parada */
function mcRadar(s,R,map,q){if(!mcSeen())return;const m=BT.mc;if(Math.abs(m.x-s.x)>R||Math.abs(m.y-s.y)>R)return;const[x,y]=map(m.x,m.y);ctx.fillStyle=MCC;ctx.beginPath();ctx.arc(x,y,q*1.3,0,7);ctx.fill()}
