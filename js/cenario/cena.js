// Cena do setor a cada quadro: fundo, eventos, partículas de ambiente, detalhes das rochas e cartões-postais.
// Expõe: SCN, scRel, drawBG, drawScene, drawAurora, scEvents, scFG, bodyDet, PCD, w, h, c
const SCN={nx:{},ev:[],pk:'',parts:[],lt:0,spr:null};
/* posição da câmera dentro do trecho (de -0,5 a 0,5) para a paralaxe do fundo */
function scRel(sec){const x0=sec&&sec.x1?sec.x0:0,x1=sec&&sec.x1?sec.x1:C.WW,kx=(cam.x-x0)/(x1-x0)-.5,ky=cam.y/C.WH-.5;return[kx<-.5?-.5:kx>.5?.5:kx,ky<-.5?-.5:ky>.5?.5:ky]}
function drawBG(sec){const bg=scBG(sec),[kx,ky]=scRel(sec);ctx.drawImage(bg.c,-bg.PX-kx*bg.PX*1.6,-bg.PX-ky*bg.PX*1.6,bg.cw,bg.ch)}
function drawScene(){const sec=G.sec,V=sec.vis,B=V.B,[kx,ky]=scRel(sec),t=G.t,amb=S.f.ambient&&!RM,A=ctx.globalAlpha;
 drawBG(sec);
 if(amb){if(B.ev.includes('aurora'))drawAurora(V,t);scEvents(V,t)}
 /* estruturas: paralaxe 0,05 do mundo, limitadas à faixa da tela */
 if(!sec._st){sec._st=V.st.map(s=>{const sz=Math.min(W,H)*.22*s.s;let c=null;if(s.k!=='elevator')try{c=structPaint(s,V,sz)}catch(e){c=null}return{...s,c}})}
 const SP=150;ctx.save();ctx.globalAlpha=.72*A;for(const s of sec._st){const X=s.u*W-kx*SP*2,Y=s.v*H-ky*SP*2,rot=s.a+(amb?t*s.va:0);
  if(s.k==='elevator'){const lc=rgbOf(B.lc);ctx.save();ctx.translate(X,Y);ctx.rotate(s.a*.25);ctx.strokeStyle=`rgba(${lc},.16)`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-H*2);ctx.lineTo(0,H*2);ctx.stroke();ctx.strokeStyle='#ffffff10';ctx.lineWidth=6;ctx.stroke();
   ctx.fillStyle=`rgb(${B.bg[0]*2+18},${B.bg[1]*2+16},${B.bg[2]*2+22})`;ctx.fillRect(-14,-10,28,20);ctx.strokeStyle=`rgba(${lc},.35)`;ctx.lineWidth=1;ctx.strokeRect(-14,-10,28,20);
   for(let i=0;i<3;i++){const yy=((t*(18+i*7)+i*H*.7)%(H*2.4))-H*1.2;ctx.fillStyle='#ffffff20';ctx.fillRect(-4,yy-3,8,6);if(amb&&(t*2+i)%1<.5){ctx.fillStyle='#ff5a4f';ctx.fillRect(-1,yy-1,2,2)}}ctx.restore();continue}
  if(!s.c)continue;ctx.save();ctx.translate(X,Y);ctx.rotate(rot);ctx.drawImage(s.c,-s.c.width/2,-s.c.height/2);ctx.restore()}
 if(amb&&B.ev.includes('traffic')){const r=GEN.mkRng(V.seed+'|tr');for(let i=0;i<5;i++){const ly=r.f(.15,.85)*H-ky*SP,sp=r.f(8,22)*(r()<.5?-1:1),ph=r.f(0,2000),xx=(((t*sp+ph)%(W+200))+W+200)%(W+200)-100-kx*SP;ctx.fillStyle='#ffffff55';ctx.fillRect(xx,ly,1.6,1.6);if((t*1.5+i*.3)%1<.25){ctx.fillStyle='#ff5a4fcc';ctx.fillRect(xx+(sp>0?-3:3),ly,1.4,1.4)}}}
 ctx.restore()}
function drawAurora(V,t){const c=rgbOf(V.B.sky[0]),c2=rgbOf(V.B.sky[1]);ctx.save();ctx.globalCompositeOperation='lighter';
 for(let b=0;b<2;b++){const y0=H*(.1+b*.09),hh=H*(.16+b*.05),g=ctx.createLinearGradient(0,y0-hh*.2,0,y0+hh);const cc=b?c2:c;g.addColorStop(0,`rgba(${cc},0)`);g.addColorStop(.3,`rgba(${cc},${.07+.03*Math.sin(t*.7+b)})`);g.addColorStop(1,`rgba(${cc},0)`);ctx.fillStyle=g;ctx.beginPath();
  const N=28;for(let i=0;i<=N;i++){const xx=i/N*W,yy=y0+Math.sin(i*.45+t*.35+b*2)*H*.035+Math.sin(i*.17-t*.22)*H*.05;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}for(let i=N;i>=0;i--){const xx=i/N*W,yy=y0+hh+Math.sin(i*.3+t*.3+b)*H*.04;ctx.lineTo(xx,yy)}ctx.closePath();ctx.fill()}ctx.restore()}
function scEvents(V,t){const B=V.B,nx=SCN.nx;if(SCN.vk!==V.seed){SCN.vk=V.seed;SCN.nx={};SCN.ev=[]}
 const due=(k,a,b)=>{if(!B.ev.includes(k))return false;if(nx[k]==null||nx[k]>t+b)nx[k]=t+rnd(a*.3,a);if(t>=nx[k]){nx[k]=t+rnd(a,b);return true}return false};
 if(due('comet',18,42)){const fromL=Math.random()<.5,y=rnd(.05,.5)*H,a=fromL?rnd(.15,.45):Math.PI-rnd(.15,.45);SCN.ev.push({k:'comet',t0:t,d:rnd(2.6,4),x:fromL?-60:W+60,y,dx:Math.cos(a),dy:Math.sin(a),sp:rnd(160,260)})}
 if(due('lightning',6,14)){const x0=rnd(.1,.9)*W,y0=rnd(.08,.6)*H,pts=[[x0,y0]];let a=rnd(0,6.283);for(let i=0;i<9;i++){a+=rnd(-.9,.9);const p=pts[pts.length-1];pts.push([p[0]+Math.cos(a)*rnd(12,30),p[1]+Math.sin(a)*rnd(12,30)])}SCN.ev.push({k:'bolt',t0:t,d:.45,pts,br:pts.slice(3,6).map(p=>[p,[p[0]+rnd(-28,28),p[1]+rnd(-28,28)]])})}
 SCN.ev=SCN.ev.filter(e=>t-e.t0<e.d&&t>=e.t0);
 for(const e of SCN.ev){const k=(t-e.t0)/e.d;if(e.k==='comet'){const hx=e.x+e.dx*e.sp*(t-e.t0),hy=e.y+e.dy*e.sp*(t-e.t0),al=Math.sin(k*Math.PI),L=90,g=ctx.createLinearGradient(hx,hy,hx-e.dx*L,hy-e.dy*L),sc=rgbOf(B.star);g.addColorStop(0,`rgba(${sc},${.7*al})`);g.addColorStop(1,`rgba(${sc},0)`);ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx-e.dx*L,hy-e.dy*L);ctx.stroke();ctx.fillStyle=`rgba(255,255,255,${.85*al})`;ctx.fillRect(hx-1,hy-1,2.4,2.4)}
  else{const al=k<.15?1:Math.max(0,1-(k-.15)/.85)*((t*30|0)%3?1:.4),c=rgbOf(B.sky[2]);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=`rgba(${rgbOf(B.sky[0])},${.07*al})`;ctx.fillRect(0,0,W,H);ctx.beginPath();e.pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));for(const[a,b]of e.br){ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}ctx.lineJoin='round';ctx.strokeStyle=`rgba(${c},${.2*al})`;ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle=`rgba(255,255,255,${.8*al})`;ctx.lineWidth=1.5;ctx.stroke();ctx.restore()}}}

/* primeiro plano: partículas em espaço de tela com paralaxe 1,3; correnteza estica as partículas */
function scFG(){if(!S.f.ambient||RM||!scOn())return;const V=G.sec.vis,B=V.B,t=G.t,ty=B.part,dt=Math.min(.05,Math.max(0,t-SCN.lt));SCN.lt=t;
 if(SCN.pk!==V.seed){SCN.pk=V.seed;const r=GEN.mkRng(V.seed+'|part'),n=ty==='haze'?9:ty==='neon'?14:ty==='debris'?26:46;SCN.parts=Array.from({length:n},()=>({x:r(),y:r(),z:r.f(.7,1.3),s:r.f(.6,1.4),ph:r.f(0,6.283),vx:r.f(-6,6),vy:r.f(-6,6)}));
  if(ty==='haze'||ty==='neon'){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32),pc=rgbOf(B.pc);g.addColorStop(0,`rgba(${pc},1)`);g.addColorStop(ty==='neon'?.25:.5,`rgba(${pc},${ty==='neon'?.35:.4})`);g.addColorStop(1,`rgba(${pc},0)`);x.fillStyle=g;x.fillRect(0,0,64,64);SCN.spr=c}else SCN.spr=null}
 const fl=G.flow,fa=fl?Math.atan2(fl.vy,fl.vx):0,pad=60,WW=W+pad*2,HH=H+pad*2,pc=rgbOf(B.pc).join(','),cx=cam.x*VS*1.3,cy=cam.y*VS*1.3;
 ctx.save();if(ty==='haze'||ty==='neon'||ty==='ember')ctx.globalCompositeOperation='lighter';
 for(const p of SCN.parts){p.x+=(p.vx+(fl?fl.vx*.4:0)+(ty==='ember'?0:0))*dt/WW;p.y+=(p.vy+(fl?fl.vy*.4:0)-(ty==='ember'?10:0))*dt/HH;
  const sx=((p.x*WW-cx*p.z)%WW+WW)%WW-pad,sy=((p.y*HH-cy*p.z)%HH+HH)%HH-pad;
  if(ty==='haze'){const R=70+p.s*60;ctx.globalAlpha=.05+.02*Math.sin(t*.3+p.ph);ctx.drawImage(SCN.spr,sx-R,sy-R,R*2,R*2);continue}
  if(ty==='neon'){const R=6+p.s*5;ctx.globalAlpha=.25+.25*Math.sin(t*1.3+p.ph);ctx.drawImage(SCN.spr,sx-R,sy-R,R*2,R*2);continue}
  if(fl){const L=8+p.s*10;ctx.globalAlpha=.3;ctx.strokeStyle=`rgb(${pc})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-Math.cos(fa)*L,sy-Math.sin(fa)*L);ctx.stroke();continue}
  if(ty==='glitter'){const tw=Math.max(0,Math.sin(t*2.6+p.ph))**4;ctx.globalAlpha=.12+.7*tw;ctx.fillStyle=`rgb(${pc})`;const s=1+p.s*.8;ctx.fillRect(sx,sy,s,s);if(tw>.7){ctx.globalAlpha=.3*tw;ctx.fillRect(sx-2.5,sy+s/2-.4,s+5,.8);ctx.fillRect(sx+s/2-.4,sy-2.5,.8,s+5)}}
  else if(ty==='ember'){ctx.globalAlpha=.25+.3*Math.abs(Math.sin(t*4+p.ph));ctx.fillStyle=`rgb(${pc})`;ctx.fillRect(sx,sy,1.3+p.s*.6,1.3+p.s*.6)}
  else if(ty==='debris'){const a=t*.6*p.vx/6+p.ph,s=2+p.s*2.4;ctx.globalAlpha=.55;ctx.fillStyle='#3e3b38';ctx.beginPath();ctx.moveTo(sx+Math.cos(a)*s,sy+Math.sin(a)*s);ctx.lineTo(sx+Math.cos(a+2.3)*s*.7,sy+Math.sin(a+2.3)*s*.7);ctx.lineTo(sx+Math.cos(a+4)*s*.9,sy+Math.sin(a+4)*s*.9);ctx.closePath();ctx.fill();ctx.strokeStyle=`rgba(${rgbOf(B.lc)},.35)`;ctx.lineWidth=.8;ctx.stroke()}
  else{ctx.globalAlpha=.16+.1*Math.sin(t+p.ph);ctx.fillStyle=`rgb(${pc})`;ctx.beginPath();ctx.arc(sx,sy,.8+p.s*.9,0,7);ctx.fill()}}
 ctx.restore();ctx.globalAlpha=1;
 /* brilho da estrela durante a tempestade solar, vindo da direção da luz do setor */
 const z=G.solar;if(z&&(z.warn||G.solarT>0)){const k=G.solarT>0?1:cl01((t-(z.next-5))/5),sx=W/2+SL.x*W*.75,sy=H/2+SL.y*H*.95,g=ctx.createRadialGradient(sx,sy,0,sx,sy,Math.max(W,H)*.95),lc=rgbOf(B.lc);g.addColorStop(0,`rgba(${lc},${.3*k})`);g.addColorStop(.45,`rgba(${lc},${.08*k})`);g.addColorStop(1,`rgba(${lc},0)`);ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}}

/* detalhes de superfície por bioma nas rochas (nunca nas cores reservadas aos minérios) */
function bodyDet(b,V){if(b.rev&&b.mat!=='rock')return;const det=V.B.det;if(!b.dt){const n=det==='crater'?2+(b.R>40?2:0):det==='ice'?3:det==='plate'?2:det==='rust'?3:1;b.dt=Array.from({length:n},()=>[Math.random()*6.283,Math.random()*.55,.12+Math.random()*.16])}
 ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a||0);const R=b.R;
 if(det==='crater'){for(const[a,d,s]of b.dt){const x=Math.cos(a)*d*R,y=Math.sin(a)*d*R,r=s*R;ctx.fillStyle='#00000030';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.strokeStyle='#ffffff1c';ctx.lineWidth=1;const la=Math.atan2(SL.y,SL.x)-(b.a||0)+Math.PI;ctx.beginPath();ctx.arc(x,y,r,la-1.1,la+1.1);ctx.stroke()}}
 else if(det==='ice'){ctx.fillStyle='#f4fbff';for(const[a,d,s]of b.dt){const tw=.25+.45*Math.max(0,Math.sin(G.t*2+a*5));ctx.globalAlpha=tw;const x=Math.cos(a)*d*R,y=Math.sin(a)*d*R;ctx.fillRect(x-1,y-1,2,2)}ctx.globalAlpha=.18;ctx.beginPath();const la=Math.atan2(SL.y,SL.x)-(b.a||0);ctx.ellipse(Math.cos(la)*R*.38,Math.sin(la)*R*.38,R*.28,R*.14,la+1.57,0,7);ctx.fill()}
 else if(det==='rust'){ctx.strokeStyle='#8a4a3266';ctx.lineWidth=Math.max(1,R*.05);for(const[a,d]of b.dt){const x=Math.cos(a)*d*R,y=Math.sin(a)*d*R;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a+.6)*R*.35,y+Math.sin(a+.6)*R*.35);ctx.stroke()}}
 else if(det==='vein'){ctx.strokeStyle='#d8fff040';ctx.lineWidth=1;for(const[a,d]of b.dt){ctx.beginPath();ctx.moveTo(Math.cos(a)*R*.6,Math.sin(a)*R*.6);ctx.lineTo(Math.cos(a+.4)*R*d*.5,Math.sin(a+.4)*R*d*.5);ctx.lineTo(Math.cos(a+2.6)*R*.55,Math.sin(a+2.6)*R*.55);ctx.stroke()}}
 else if(det==='plate'){ctx.strokeStyle='#0000004a';ctx.lineWidth=1;for(const[a,d]of b.dt){const o=(d-.27)*R;ctx.beginPath();ctx.moveTo(-R*.6,o);ctx.lineTo(R*.6,o);ctx.stroke()}ctx.fillStyle='#ffffff26';ctx.fillRect(-R*.3,-R*.05,1.5,1.5);ctx.fillRect(R*.25,R*.12,1.5,1.5)}
 ctx.restore();ctx.globalAlpha=1}

/* cartão-postal do setor no quadro de contratos */
const PCD=new Map();function postcard(sec){const k=sec.seed;if(PCD.has(k))return PCD.get(k);const V=sec.vis,w=192,h=96,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 try{x.imageSmoothingEnabled=true;x.drawImage(skyPaint(96,48,V),0,0,w,h);const r=GEN.mkRng(k+'|pc'),sc=rgbOf(V.B.star).join(',');for(let i=0;i<60;i++){x.fillStyle=`rgba(${sc},${.2+r()*.5})`;x.fillRect(r()*w,r()*h,1,1)}
  if(V.at!=='none'){const R=Math.max(10,Math.round(V.as*h*.55));drawAstroSet(x,astroSet(V,R,1,null),V.ax*w,V.ay*h,1)}
  const rk=V.B.rock.map(rgbOf);for(let i=0;i<5;i++){const cx=r.f(.05,.95)*w,cy=r.f(.55,1)*h,R=r.f(5,13),n=V.rk.n,P=[];for(let j=0;j<n;j++){const a=j/n*6.283,rr=R*r.f(V.rk.j,1);P.push([cx+Math.cos(a)*rr*V.rk.e,cy+Math.sin(a)*rr])}
   for(let j=0;j<n;j++){const a=P[j],b=P[(j+1)%n],ex=b[0]-a[0],ey=b[1]-a[1],el=Math.hypot(ex,ey)||1,l=(ey/el)*V.lx+(-ex/el)*V.ly,f=.55+.5*Math.max(-.3,l);x.fillStyle=shc(rk[1],f*1.3);x.beginPath();x.moveTo(cx,cy);x.lineTo(...a);x.lineTo(...b);x.closePath();x.fill()}}
  const vg=x.createLinearGradient(0,h*.45,0,h);vg.addColorStop(0,'rgba(10,8,18,0)');vg.addColorStop(1,'rgba(10,8,18,.75)');x.fillStyle=vg;x.fillRect(0,0,w,h)}catch(e){}
 const u=c.toDataURL('image/jpeg',.82);PCD.set(k,u);if(PCD.size>24)PCD.delete(PCD.keys().next().value);return u}

