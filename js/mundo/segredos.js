// Segredos: sorteio por trecho, corpos nos blocos, gatilhos (recompensas e armadilhas), sinais na tela, diário e carta.
// Expõe: sgOn, sgOf, sgGen, sgGet, sgS, sgSt, sgFound, sgDone, sgBody, sgAdd, sgHook, sgRelease, sgBoom, sgBreak, sgIn,
//   sgCartaI, sgCarta, sgTxt, sgBoias, sgZona, sgWarp, stepSecrets, drawSecrets, sgDrawBody
/* segredo ligado: chave geral e a flag do tipo */
const sgOn=k=>!!(S.f.segredos&&(!k||S.f[SEG[k].f]));
/* segredos do trecho i, guardados no objeto do trecho */
function sgOf(i){if(i<0||i>=regN())return[];const rg=regGet(i);return rg.sg||(rg.sg=sgGen(rg))}
/* tipo e posição pela semente ('|sg'+trecho); quantos: sgN × (1 + 0,35 × trecho). Longe da Doca 7, do posto do trecho e uns dos outros */
function sgGen(rg){const i=rg.i,R=GEN.mkRng(BT.seed+'|sg'+i),n=Math.round(S.r.sgN*(1+.35*i)),bk=rg.vis&&rg.vis.bk,out=[];
 const ks=Object.keys(SEG).filter(k=>i>=SEG[k].i0&&(!SEG[k].per||rg.per)),ws=ks.map(k=>SEG[k].w*((SEG[k].bio||{})[bk]||1)),wt=ws.reduce((a,b)=>a+b,0);if(!ks.length)return out;
 const x0=i*BT.rw*BS,x1=Math.min(BT.nx,(i+1)*BT.rw)*BS,Y=BT.ny*BS,P=postAt(i),D0=BT.docks[0];
 for(let j=0;j<n;j++){let u=R()*wt,k=ks[ks.length-1];for(let q=0;q<ks.length;q++)if((u-=ws[q])<0){k=ks[q];break}
  let x=0,y=0;for(let t=0;t<30;t++){x=R.f(x0+200,x1-200);y=R.f(200,Y-200);if(Math.hypot(x-D0.x,y-D0.y)>1400&&Math.hypot(x-P.x,y-P.y)>600&&out.every(o=>Math.hypot(o.x-x,o.y-y)>900))break}
  const o={id:i+'.'+j,k,i,x:Math.round(x),y:Math.round(y)};if(k==='boias')o.pt=[[o.x,o.y],...[0,1,2].map(()=>[Math.round(R.f(x0+150,x1-150)),Math.round(R.f(150,Y-150))])];out.push(o)}
 return out}
function sgGet(id){const q=String(id).split('.').map(Number);return sgOf(q[0])[q[1]]||null}
/* estado em BT.sg[id]: f achado, d resolvido, n boias acesas (bits). sgS só lê; sgSt cria */
const sgS=id=>(BT.sg&&BT.sg[id])||{};
function sgSt(id){const g=BT.sg||(BT.sg={});return g[id]||(g[id]={})}
/* achado: conta no diário e na telemetria; o último achado de um trecho paga o diário completo */
function sgFound(o){const st=sgSt(o.id);if(st.f)return;st.f=1;const T=BT.st.sg||(BT.st.sg={});T[o.k]=(T[o.k]||0)+1;feedP(`Segredo: ${SEG[o.k].n}`,'#fff3c4');sfx('segredo')||[784,1175,1568].forEach((f,i)=>setTimeout(()=>snd(f,.12,'sine',.04),i*90));
 const L=sgOf(o.i).filter(q=>sgOn(q.k)),M2=BT.sgM||(BT.sgM={});if(M2[o.i]||!L.every(q=>sgS(q.id).f))return;M2[o.i]=1;const g={cr:r5(100*(o.i+1)),cry:o.i};credit(g,'segredo');band(`TRECHO ${o.i+1} MAPEADO`,'#fff3c4',2.6);feedP(`Diário do trecho completo: ${gTxt(g)}`,'#fff3c4');saveM()}
function sgDone(o){sgSt(o.id).d=1}
/* corpo do segredo: contêiner falso, nave abandonada (não quebra) ou rocha (geodo, instável) */
function sgBody(o){const R=GEN.mkRng(BT.seed+'|sgb'+o.id),rg=regGet(o.i),g=S.f.scene?rg.vis.rk:null;let b;
 if(o.k==='falso')b=mkBox(o.x,o.y,0,0,R.f(0,6.28),R.f(-.3,.3));
 else if(o.k==='nave'){b=mkBody(wreckPoly(60),o.x,o.y,0,0,R.f(0,6.28),R.f(-.12,.12),'wreck',true);b.hp=b.hpMax=1e9}
 else b=mkBody(rockPoly(o.k==='geodo'?46:40,R,g),o.x,o.y,R.f(-3,3),R.f(-3,3),R.f(0,6.28),R.f(-.3,.3),'rock',false);
 b.sg=o.id;return b}
/* bloco gerado de novo ganha os corpos dos segredos não resolvidos que caem nele; rochas sobrepostas são afastadas (dentro do bloco) */
function sgAdd(L,cx,cy){if(!sgOn())return L;const k=chK(cx,cy);for(const o of sgOf(Math.floor(cx/BT.rw))){if(SEG[o.k].c!=='corpo'||!sgOn(o.k)||sgS(o.id).d||chOf(o.x,o.y)!==k)continue;const b=sgBody(o);
  for(const q of L){const dx=q.x-b.x,dy=q.y-b.y,d=Math.hypot(dx,dy)||1,lim=b.R+q.R+30;if(d<lim){q.x=Math.max(cx*BS+q.R,Math.min((cx+1)*BS-q.R,b.x+dx/d*lim));q.y=Math.max(cy*BS+q.R,Math.min((cy+1)*BS-q.R,b.y+dy/d*lim));q.ox=q.x;q.oy=q.y}}
  b.g=k;b.ox=b.x;b.oy=b.y;L.push(b)}return L}
/* enganchou: contêiner falso vira mina (3 s), rocha instável começa a contar (6 s) */
function sgHook(b){if(!b.sg||!sgOn())return;const o=sgGet(b.sg);if(!o)return;sgFound(o);
 if(o.k==='falso'){b.fuse=3;band('CONTÊINER FALSO: SOLTE AGORA','#ff5a4f',2,true);sfx('armadilha')||snd(330,.3,'square',.05,-120)}
 else if(o.k==='instavel'&&!(b.fuse>0)){b.fuse=6;feedP('Rocha instável: solte antes que exploda','#ff5a4f');sfx('armadilha')||snd(330,.3,'square',.05,-120)}
 else if(o.k==='nave')feedP('Nave abandonada: leve até a doca','#ffb070')}
/* soltou a tempo: a mina se desarma (rende sucata) e a rocha instável se acalma. Chamada dentro do laço de release: não mexe em G.hooked */
function sgRelease(h){if(!(h.fuse>0))return;h.fuse=0;const o=sgGet(h.sg);if(!o)return;
 if(o.k==='falso'){const i=G.bodies.indexOf(h);if(i>=0)G.bodies.splice(i,1);const g={suc:5+2*o.i};credit(g,'segredo');burst(h.x,h.y,16,'#ffb000',140,.5,2);floatT(h.x,h.y-30,`Mina desarmada +${gTxt(g,'')}`,'#ffd166');sgDone(o)}
 else floatT(h.x,h.y-h.R-8,'A rocha estabilizou','#ffb000')}
/* o tempo acabou com a peça no cabo: explode, tira casco e trinca a carga perto. Nada sai do estoque */
function sgBoom(h){const o=sgGet(h.sg),i=o?o.i:regI(h.x),f=h.mat==='box';h.fuse=0;removeBody(h);boom(h.x,h.y,f?20+3*i:12+2*i,f?160:130);band(f?'A MINA EXPLODIU':'A ROCHA INSTÁVEL EXPLODIU','#ff5a4f',2);if(o)sgDone(o)}
/* quebrou no lugar: geodo solta um núcleo de cristal, rocha instável solta irídio */
function sgBreak(b){if(!sgOn())return;const o=sgGet(b.sg);if(!o)return;sgFound(o);sgDone(o);const geo=o.k==='geodo',mi=geo?12+2*o.i:8+2*o.i,r=Math.sqrt(mi*100/(Math.PI*.82));
 G.bodies.push(mkBody(rockPoly(r),b.x,b.y,b.vx,b.vy,rnd(0,6.28),rnd(-.5,.5),geo?'cry':'iri',true));
 if(geo)luckFx(b.x,b.y,2,'GEODO!','Um núcleo de cristal intacto','#ff5fd2');else floatT(b.x,b.y-b.R,'Irídio da rocha instável','#c3a6ff')}
/* chegou à doca: nave abandonada paga sucata e traz uma carta; geodo inteiro rende o núcleo; mina é desmontada */
function sgIn(h){if(!sgOn())return;const o=sgGet(h.sg);if(!o||sgS(o.id).d)return;sgFound(o);sgDone(o);const i=o.i;
 if(o.k==='nave'){const g={cr:r5(40+20*i),suc:15+4*i};credit(g,'segredo');band('NAVE ABANDONADA RECUPERADA','#ffb070',2.4);feedP(`Nave abandonada: ${gTxt(g)}`,'#ffb070');const c=sgCarta();if(c>=0)feedP(`Carta no porão: segredos do trecho ${c+1} no mapa`,'#fff3c4')}
 else if(o.k==='geodo'){const g={cry:12+2*i};credit(g,'segredo');feedP(`Geodo aberto na doca: ${gTxt(g)}`,'#ff5fd2')}
 else if(o.k==='falso'){h.fuse=0;feedP('Mina desmontada na doca','#ffb000')}}
/* carta: o trecho mais próximo à frente (depois os de trás) com segredo ainda não achado e sem carta */
function sgCartaI(){if(!sgOn()||!S.f.sgCarta)return-1;const c=G?regI(G.ship.x):0,N=[...Array(regN()).keys()],ord=N.filter(i=>i>c).concat(N.filter(i=>i<=c).reverse());
 return ord.find(i=>!(BT.sgC&&BT.sgC[i])&&sgOf(i).some(q=>sgOn(q.k)&&!sgS(q.id).f))??-1}
function sgCarta(){const i=sgCartaI();if(i>=0)(BT.sgC||(BT.sgC={}))[i]=1;return i}
/* diário no mapa: achados do trecho, selo do trecho completo e carta */
function sgTxt(i,seen){if(!sgOn())return'';const L=sgOf(i).filter(q=>sgOn(q.k)),c=BT.sgC&&BT.sgC[i];if(!L.length||(!seen&&!c))return'';
 return` · segredos ${L.filter(q=>sgS(q.id).f).length} de ${L.length}${BT.sgM&&BT.sgM[i]?' ★':''}${c?' · carta':''}`}
/* boias: perto de cada uma, ela acende; as quatro acesas abrem um contêiner */
function sgBoias(o,s){const st=sgSt(o.id);o.pt.forEach(([x,y],j)=>{if(st.n>>j&1||Math.hypot(s.x-x,s.y-y)>70)return;st.n=(st.n|0)|1<<j;sgFound(o);const c=[0,1,2,3].filter(q=>st.n>>q&1).length;floatT(x,y-24,`Boia ${c}/4`,'#fff3c4');sfx('premio')||snd(600+c*120,.14,'triangle',.05,200);
  if(c===4){sgDone(o);luckyStart(x,y,0,0,true,'CONSTELAÇÃO!','As quatro boias abriram um esconderijo','#fff3c4')}})}
/* zonas: fonte termal reabastece devagar, sinal falso chama emboscada, fenda leva longe */
function sgZona(o,s,dt){const d=Math.hypot(s.x-o.x,s.y-o.y);if(d>1000)return;
 if(o.k==='termal'){if(d<140){sgFound(o);if(s.fuel<G.P.fuelMax&&Math.hypot(s.vx,s.vy)<90){s.fuel=Math.min(G.P.fuelMax,s.fuel+30*dt);G.refuelT=.3}}return}
 if(o.k==='isca'){G.iscaT=(G.iscaT||0)-dt;if(d<900&&G.iscaT<=0){G.iscaT=3.5;sfx('isca')||[660,700,610].forEach((f,i)=>setTimeout(()=>snd(f,.12,'square',.03),i*150))}
  if(d<240&&!G.pending){const rg=regAt(s.x),n=Math.min(7,2+rg.i);G.pending=waveComp(n,1+rg.per);G.pending.amb=true;G.pendingN=n;G.waveWarn=1.2;band('EMBOSCADA: O SINAL ERA ISCA','#ff5a4f',2.4,true);sgFound(o);sgDone(o)}return}
 if(o.k==='fenda'&&d<70)sgWarp(o,s)}
/* fenda: leva a um bloco ainda não visitado do trecho ou do seguinte; cada peça presa tem 50% de ficar para trás */
function sgWarp(o,s){const L=[],A=[];for(const i of[o.i,o.i+1])if(i<regN())for(let cx=i*BT.rw;cx<Math.min(BT.nx,(i+1)*BT.rw);cx++)for(let cy=0;cy<BT.ny;cy++){const q=[cx,cy];A.push(q);if(BT.p[cx+','+cy]==null&&Math.abs(cx*BS+BS/2-s.x)>BS*1.5)L.push(q)}
 const[cx,cy]=(L.length?L:A)[Math.random()*(L.length||A.length)|0],tx=cx*BS+BS/2,ty=cy*BS+BS/2;let lost=0;
 for(const h of G.hooked.slice()){if(Math.random()<.5){detach(h);lost++}else{h.x+=tx-s.x;h.y+=ty-s.y}}
 burst(s.x,s.y,40,'#f1ecff',220,.8,3);s.x=tx;s.y=ty;cam.x=tx;cam.y=ty;G.wT=0;sgFound(o);sgDone(o);burst(tx,ty,40,'#f1ecff',220,.8,3);band('A FENDA TE LEVOU','#f1ecff',2.4);
 if(lost)feedP(`${lost} peça${lost>1?'s ficaram':' ficou'} do outro lado da fenda`,'#ffb000');sfx('viagem')||snd(520,.25,'triangle',.05,400)}
// Etapa da simulação: pavio das peças presas e zonas dos trechos em volta da nave.
function stepSecrets(dt,s){if(!sgOn()||!BT)return;
 for(const h of G.hooked.slice())if(h.fuse>0&&(h.fuse-=dt)<=0)sgBoom(h);
 if(s.dead)return;const c=regI(s.x);
 for(let i=Math.max(0,c-1);i<=Math.min(regN()-1,c+1);i++)for(const o of sgOf(i)){if(SEG[o.k].c!=='zona'||!sgOn(o.k)||(o.k!=='termal'&&sgS(o.id).d))continue;if(o.k==='boias')sgBoias(o,s);else sgZona(o,s,dt)}}
// Camada do desenho: boias (com a constelação), fonte termal, baliza e fenda, só no que está na tela.
function drawSecrets(s){if(!sgOn()||!BT)return;const c=regI(cam.x),vw=W/2/VS+220,vh=H/2/VS+220,on=(x,y)=>Math.abs(x-cam.x)<vw&&Math.abs(y-cam.y)<vh;
 for(let i=Math.max(0,c-1);i<=Math.min(regN()-1,c+1);i++)for(const o of sgOf(i)){if(SEG[o.k].c!=='zona'||!sgOn(o.k))continue;const st=sgS(o.id),x=o.x,y=o.y;
  if(o.k==='boias'){const lit=o.pt.filter((p,j)=>st.d||st.n>>j&1);if(lit.length>1){ctx.strokeStyle='#fff3c440';ctx.lineWidth=1.5;ctx.setLineDash([3,9]);ctx.beginPath();lit.forEach(([px,py],j)=>j?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.stroke();ctx.setLineDash([])}
   o.pt.forEach(([px,py],j)=>{if(!on(px,py))return;const l=st.d||st.n>>j&1;ctx.save();ctx.translate(px,py);ctx.rotate(.785);ctx.fillStyle=l?'#fff3c4':'#3a3646';ctx.strokeStyle='#a199bd';ctx.lineWidth=1.5;if(l){ctx.shadowColor='#ffe7a3';ctx.shadowBlur=16}ctx.fillRect(-7,-7,14,14);ctx.shadowBlur=0;ctx.strokeRect(-7,-7,14,14);ctx.restore();
    if(!l&&Math.sin(G.t*2+j*1.7)>.8){ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(px,py,2.5,0,7);ctx.fill()}});continue}
  if(!on(x,y))continue;
  if(o.k==='termal'){ctx.strokeStyle='#f1ecff1c';ctx.lineWidth=1.5;ctx.setLineDash([4,10]);ctx.beginPath();ctx.arc(x,y,140,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#3a352f';ctx.beginPath();ctx.ellipse(x,y+6,16,8,0,0,7);ctx.fill();
   for(let q=0;q<8;q++){const p=(G.t*.35+q/8)%1;ctx.fillStyle=`rgba(240,236,255,${.2*(1-p)})`;ctx.beginPath();ctx.arc(x+Math.sin(q*2.3+G.t*.7)*22*p,y-p*150,8+30*p,0,7);ctx.fill()}continue}
  if(st.d)continue;
  if(o.k==='isca'){ctx.strokeStyle='#8a8178';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y+16);ctx.lineTo(x,y-14);ctx.moveTo(x-10,y+16);ctx.lineTo(x+10,y+16);ctx.stroke();const p=(G.t%3.5)/3.5;ctx.strokeStyle=`rgba(255,138,128,${.4*(1-p)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-14,10+120*p,0,7);ctx.stroke();
   if(G.t*2.7%1<.22){ctx.fillStyle='#ff8a80';ctx.shadowColor='#ff8a80';ctx.shadowBlur=14;ctx.beginPath();ctx.arc(x,y-16,4,0,7);ctx.fill();ctx.shadowBlur=0}continue}
  ctx.fillStyle='#05030acc';ctx.beginPath();ctx.arc(x,y,58,0,7);ctx.fill();ctx.lineWidth=2;for(let q=0;q<4;q++){const a=G.t*(1+q*.35)+q*1.6;ctx.strokeStyle=`rgba(241,236,255,${.55-.1*q})`;ctx.beginPath();ctx.arc(x,y,60+q*11,a,a+2.1);ctx.stroke()}
  ctx.fillStyle='#ffffff';for(let q=0;q<6;q++){const a=-G.t*1.4+q*1.05,r=30+q*6;ctx.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r*.7,2,2)}}}
/* sinal no corpo: brilho de cristal no geodo, pulso vermelho na rocha instável, luz de emergência na nave e contagem do pavio */
function sgDrawBody(b){if(!sgOn())return;const o=sgGet(b.sg);if(!o||!sgOn(o.k))return;const t=(G.t+b.id*.37)%3.2;
 if(o.k==='geodo'&&t<.45){ctx.strokeStyle=`rgba(255,95,210,${.7-t*1.4})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(b.x-b.R*.3,b.y-b.R*.1);ctx.lineTo(b.x+b.R*.1,b.y+b.R*.15);ctx.moveTo(b.x+b.R*.05,b.y-b.R*.35);ctx.lineTo(b.x+b.R*.25,b.y-b.R*.05);ctx.stroke()}
 else if(o.k==='instavel'){const f=b.fuse>0;ctx.strokeStyle=`rgba(255,90,79,${.35+.3*Math.sin(G.t*(f?14:3))})`;ctx.lineWidth=f?3:2;ctx.beginPath();ctx.arc(b.x,b.y,b.R+4,0,7);ctx.stroke()}
 else if(o.k==='nave'&&G.t%1.2<.18){ctx.fillStyle='#ff5a4f';ctx.shadowColor='#ff5a4f';ctx.shadowBlur=12;ctx.beginPath();ctx.arc(b.x+Math.cos(b.a)*b.R*.5,b.y+Math.sin(b.a)*b.R*.5,3,0,7);ctx.fill();ctx.shadowBlur=0}
 if(b.fuse>0){ctx.fillStyle='#ff5a4f';ctx.font='700 15px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(String(Math.ceil(b.fuse)),b.x,b.y-b.R-12)}}
