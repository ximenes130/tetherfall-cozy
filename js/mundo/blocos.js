// Blocos do cinturão: geração pela semente, carga e descarga em volta da nave, save compacto e progresso de limpeza.
// Expõe: ZT, CHL, chK, chOf, mkBox, chGen, chMake, chBox, rd2, chPack, chUnpack, chMassOf, chProg, chBodies, chKeep, chLoad, chUnload,
//   chPut, chDrop, chFlush, chReset, stepWorld
/* tamanhos e deriva por riqueza do trecho (0 a 2) */
const ZT=[
  {sm:.45,md:.85,big:[70,100],dr:4,sp:.25},
  {sm:.35,md:.75,big:[75,125],dr:5,sp:.35},
  {sm:.2,md:.6,big:[85,150],dr:6,sp:.5}
];
const CHL={};
const chK=(cx,cy)=>cx+','+cy;
const chOf=(x,y)=>chK(Math.max(0,Math.min(BT.nx-1,Math.floor(x/BS))),Math.max(0,Math.min(BT.ny-1,Math.floor(y/BS))));
/* contêiner (k: escala; a encomenda pesada é maior) */
function mkBox(x,y,vx,vy,a,va,k){k=k||1;const b=mkBody([[-24*k,-17*k],[24*k,-17*k],[24*k,17*k],[-24*k,17*k]],x,y,vx,vy,a,va,'box',true);b.hp=b.hpMax=1e9;if(k!==1)b.bk=k;return b}
/* mesmo bloco, mesma semente, mesmos corpos: bloco nunca mexido não vai para o save. Só a doca inicial abre clareira: posto novo não muda a geração */
function chGen(cx,cy){const k=chK(cx,cy),R=GEN.mkRng(BT.seed+'|ch'+k),rg=regAt(cx*BS+BS/2),T=ZT[rg.rich],g=S.f.scene?rg.vis.rk:null,x0=cx*BS,y0=cy*BS,N=Math.round(S.r.chN*(.85+.15*rg.rich)),D0=BT.docks[0],out=[];
 for(let t=0;out.length<N&&t<400;t++){const q=R(),r=q<T.sm?R.f(18,32):q<T.md?R.f(34,56):R.f(T.big[0],T.big[1]),x=R.f(x0+r+12,x0+BS-r-12),y=R.f(y0+r+12,y0+BS-r-12);
  if(Math.hypot(D0.x-x,D0.y-y)<420+r||out.some(b=>Math.hypot(b.x-x,b.y-y)<b.R+r+30))continue;
  out.push(mkBody(rockPoly(r,R,g),x,y,R.f(-T.dr,T.dr),R.f(-T.dr,T.dr),R.f(0,6.28),R.f(-T.sp,T.sp),pickMat(r>60,richD(x,y),R),false))}
 const B=GEN.mkRng(BT.seed+'|bx'+k);if(S.f.box&&B()<S.r.boxP/100*rg.bxK)for(let t=0;t<30;t++){const x=B.f(x0+60,x0+BS-60),y=B.f(y0+60,y0+BS-60);if(Math.hypot(D0.x-x,D0.y-y)<1200||out.some(b=>Math.hypot(b.x-x,b.y-y)<b.R+60))continue;out.push(mkBox(x,y,B.f(-6,6),B.f(-6,6),B.f(0,6.28),B.f(-.3,.3)));break}
 for(const b of out){b.g=k;b.ox=b.x;b.oy=b.y}return out}
/* bloco gerado de novo: corpos da semente mais os segredos que caem nele */
const chMake=(cx,cy)=>sgAdd(chGen(cx,cy),cx,cy);
/* o bloco guarda um contêiner fechado? Carregado: olha os corpos; salvo: o save; nunca mexido: o mesmo sorteio de chGen (a posição pode falhar em bloco muito cheio, então é estimativa) */
function chBox(cx,cy){const k=chK(cx,cy);if(CHL[k])return G.bodies.some(b=>b.mat==='box'&&!b.sg&&!b.pk&&chOf(b.x,b.y)===k);if(BT.ch[k])return BT.ch[k].some(o=>o.m==='box'&&!o.s&&!o.pk);
 const rg=regAt(cx*BS+BS/2),B=GEN.mkRng(BT.seed+'|bx'+k);return S.f.box&&B()<S.r.boxP/100*rg.bxK}
const rd2=v=>Math.round(v*100)/100;
/* corpo compacto: vértices inteiros, posição, ângulo, material e o que mudou (revelado, trincas, vida, Fluxo, baú, segredo, frete da encomenda) */
const chPack=b=>{const o={v:b.v.flat().map(q=>Math.round(q)),x:Math.round(b.x),y:Math.round(b.y),a:rd2(b.a%6.2832),m:b.mat};if(b.rev)o.r=1;if(b.cracks){o.c=b.cracks;o.ca=b.ca.map(rd2)}if(b.hp<b.hpMax)o.h=rd2(b.hp);if(b.fm!==1)o.f=rd2(b.fm);if(b.lucky)o.l=1;if(b.ri!=null)o.ri=b.ri;if(b.sg)o.s=b.sg;if(b.pk)o.pk=b.pk;return o};
function chUnpack(o){const v=[];for(let i=0;i<o.v.length;i+=2)v.push([o.v[i],o.v[i+1]]);const va=(Math.random()-.5)*.3,b=o.m==='box'?mkBox(o.x,o.y,0,0,o.a,va,o.v[2]/24):mkBody(v,o.x,o.y,0,0,o.a,va,o.m,!!o.r);
 if(o.c){b.cracks=o.c;b.ca=o.ca||[]}if(o.h!=null)b.hp=o.h;if(o.f)b.fm=o.f;if(o.l)b.lucky=true;if(o.ri!=null)b.ri=o.ri;if(o.s){b.sg=o.s;if(o.m==='wreck')b.hp=b.hpMax=1e9}if(o.pk)b.pk=o.pk;return b}
/* massa que conta para limpar: rochas e minérios (contêiner e destroço não) */
const chMassOf=L=>L.reduce((a,b)=>a+(b.mat==='box'||b.mat==='wreck'?0:b.m),0);
const chProg=(k,m)=>{const m0=BT.m0[k]||0;return m0?cl01((1-m/m0)/(1-S.r.chClr/100)):1};
const chBodies=(k,hk)=>G.bodies.filter(b=>(hk||!b.hk)&&chOf(b.x,b.y)===k);
const chKeep=(k,L)=>!!BT.ch[k]||L.length!==CHL[k].n||L.some(b=>b.g!==k||b.hp<b.hpMax||b.cracks||(b.rev&&b.mat!=='box')||Math.hypot(b.x-b.ox,b.y-b.oy)>40);
function chLoad(cx,cy){const k=chK(cx,cy);if(CHL[k])return;const sv=BT.ch[k],L=sv?sv.map(chUnpack):chMake(cx,cy);if(BT.m0[k]==null)BT.m0[k]=Math.round(chMassOf(L));CHL[k]={n:L.length};for(const b of L)G.bodies.push(b)}
function chUnload(k){const L=chBodies(k,false);if(chKeep(k,L))BT.ch[k]=L.map(chPack);BT.p[k]=chProg(k,chMassOf(L));chDrop(new Set(L));delete CHL[k]}
/* corpo que saiu dos blocos carregados vai para o save do bloco onde está */
function chPut(b){const k=chOf(b.x,b.y);if(!BT.ch[k]){const[cx,cy]=k.split(',').map(Number),L=chMake(cx,cy);if(BT.m0[k]==null)BT.m0[k]=Math.round(chMassOf(L));BT.ch[k]=L.map(chPack)}BT.ch[k].push(chPack(b))}
function chDrop(set){if(!set.size)return;const keep=G.bodies.filter(b=>!set.has(b));G.bodies.length=0;for(const b of keep)G.bodies.push(b)}
/* grava os blocos carregados (com a carga presa) e a nave, sem descarregar nada */
function chFlush(){for(const k in CHL){const L=chBodies(k,true);if(chKeep(k,L))BT.ch[k]=L.map(chPack);BT.p[k]=chProg(k,chMassOf(L))}const s=G.ship;BT.ship={x:Math.round(s.x),y:Math.round(s.y),f:Math.round(s.fuel),h:Math.round(s.hull)};if(G.binT>0)BT.ship.n={b:G.bin,t:G.binT,u:G.unAcc};const cg=G.cour.filter(d=>d.st===1&&d.t>0);if(cg.length)BT.ship.c=cg.map(d=>d.g)}
function chReset(){for(const k in CHL)delete CHL[k]}
/* a cada 0,5 s: carrega o raio 1 em volta da nave, descarrega além do raio 2, atualiza o progresso, a doca, o trecho e o tempo; avisa quando o cinturão fica limpo */
function stepWorld(dt){if(!BT)return;G.wT=(G.wT||0)-dt;if(G.wT>0)return;G.wT=.5;const s=G.ship,cx=Math.floor(s.x/BS),cy=Math.floor(s.y/BS),ri=regI(s.x);if(dt)BT.st.t[ri]=(BT.st.t[ri]||0)+.5;
 for(let x=cx-1;x<=cx+1;x++)for(let y=cy-1;y<=cy+1;y++)if(x>=0&&y>=0&&x<BT.nx&&y<BT.ny)chLoad(x,y);
 for(const k in CHL){const[x,y]=k.split(',').map(Number);if(Math.max(Math.abs(x-cx),Math.abs(y-cy))>2)chUnload(k)}
 const ms={},out=new Set();for(const b of G.bodies){const k=chOf(b.x,b.y);if(!CHL[k]&&!b.hk){chPut(b);out.add(b)}else if(b.mat!=='box'&&b.mat!=='wreck')ms[k]=(ms[k]||0)+b.m}chDrop(out);
 for(const k in CHL)BT.p[k]=chProg(k,ms[k]||0);
 dockSync();regSync();if(G.t-(G.wSave||0)>30){G.wSave=G.t;saveBT()}if(!BT.end&&mode==='play'&&beltPct()>=1){BT.end=1;saveBT();openEnd()}}
