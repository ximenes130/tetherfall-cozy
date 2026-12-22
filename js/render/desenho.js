// Desenho básico no canvas: estrelas, polígonos, setas de borda, barras, radar e cena da tela de abertura.
// Expõe: stars, drawStars, poly, edgeArrow, bar, RAD, drawRadar, ATR, atrBz, atrBg, atrDock, atrTow, drawAttract
const stars=[0,1,2].map(l=>Array.from({length:90},()=>({x:Math.random()*2000,y:Math.random()*2000,s:.6+l*.5,f:.15+l*.25})));
function drawStars(){for(const L of stars)for(const st of L){const x=((st.x-cam.x*st.f)%W+W)%W,y=((st.y-cam.y*st.f)%H+H)%H;ctx.fillStyle=`rgba(200,215,255,${.25+st.s*.25})`;ctx.fillRect(x,y,st.s,st.s)}}
function poly(b){ctx.beginPath();const c=Math.cos(b.a),s=Math.sin(b.a);b.v.forEach((p,i)=>{const x=b.x+p[0]*c-p[1]*s,y=b.y+p[0]*s+p[1]*c;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath()}
function edgeArrow(wx,wy,col,label){const sx=(wx-cam.x)*VS+W/2,sy=(wy-cam.y)*VS+H/2;if(sx>0&&sx<W&&sy>0&&sy<H)return;const an=Math.atan2(sy-H/2,sx-W/2),m=46,rx=W/2-m,ry=H/2-m,k=Math.min(rx/Math.abs(Math.cos(an)||1e-6),ry/Math.abs(Math.sin(an)||1e-6)),x0=0,x=W/2+Math.cos(an)*k;let y=H/2+Math.sin(an)*k;if(x<260&&y<140)y=140;if(x>W-230&&y<130)y=130;
 ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-9);ctx.lineTo(-8,9);ctx.closePath();ctx.fill();ctx.restore();ctx.fillStyle=col;ctx.font='600 12px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(label,x-Math.cos(an)*24,y-Math.sin(an)*24+4)}
function bar(x,y,w,v,max,col,label){ctx.fillStyle='#ffffff18';ctx.fillRect(x,y,w,8);ctx.fillStyle=v/max<.25?'#ff5a4f':col;ctx.fillRect(x,y,w*Math.max(0,v/max),8);ctx.fillStyle=v/max<.25?'#ff8a80':'#a199bd';ctx.font='12px "Chakra Petch",sans-serif';ctx.textAlign='left';ctx.fillText(label,x+w+8,y+8)}
const RAD={x:0,y:0,r:46};
function drawRadar(s,d){const r=RAD.r=Math.max(36,Math.min(48,H*.12)),cx=RAD.x=W-44-24-r,cy=RAD.y=10+r,RW=2000,k=r/RW;
 ctx.save();ctx.fillStyle='#120f1da6';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.clip();
 for(const b of G.bodies){const dx=(b.x-s.x)*k,dy=(b.y-s.y)*k;if(dx*dx+dy*dy>r*r)continue;const P=G.P,bx=b.mat==='box'&&P.mapB,col=P.mapO&&b.rev&&b.mat!=='box'&&b.mat!=='rock',sp=bx||col&&(b.mat==='wreck'||b.mat==='iri'||b.mat==='cry');ctx.fillStyle=b.hk?'#fff':b.pk?PKM.c:bx?'#ffd166':col?MATS[b.mat].c:'#6e665d88';const q=bx||b.pk?4:sp?2.6:Math.max(1.2,b.R*k*1.4);ctx.fillRect(cx+dx-q/2,cy+dy-q/2,q,q)}
 for(const m of G.meteors){ctx.fillStyle='#ffcf7a';ctx.fillRect(cx+(m.x-s.x)*k-1,cy+(m.y-s.y)*k-1,2,2)}
 sgRadar(s,RW,(x,y)=>[cx+(x-s.x)*k,cy+(y-s.y)*k],2.6);mcRadar(s,RW,(x,y)=>[cx+(x-s.x)*k,cy+(y-s.y)*k],2.6);
 if(G.P.mapE)for(const m of G.missiles){ctx.fillStyle='#ff3355';ctx.fillRect(cx+(m.x-s.x)*k-1.5,cy+(m.y-s.y)*k-1.5,3,3)}
 for(const p of G.pirates){if(p.gone||!p.toll)continue;const dx=(p.x-s.x)*k,dy=(p.y-s.y)*k,dl=Math.hypot(dx,dy),q=dl>r-6?(r-6)/dl:1;ctx.save();ctx.translate(cx+dx*q,cy+dy*q);ctx.rotate(.785);ctx.fillStyle='#ffd166';ctx.fillRect(-3.2,-3.2,6.4,6.4);ctx.strokeStyle='#0a0812';ctx.lineWidth=1;ctx.strokeRect(-3.2,-3.2,6.4,6.4);ctx.restore()}
 for(const p of G.pirates){if(p.gone||p.toll||!G.P.mapE)continue;ctx.fillStyle=PT[p.t].col;const q=p.t==='boss'?5:3.5;ctx.fillRect(cx+(p.x-s.x)*k-q/2,cy+(p.y-s.y)*k-q/2,q,q)}
 const ddx=(d.x-s.x)*k,ddy=(d.y-s.y)*k,dd=Math.hypot(ddx,ddy);ctx.fillStyle='#22e6ff';if(dd<r-4)ctx.fillRect(cx+ddx-3,cy+ddy-3,6,6);
 ctx.restore();ctx.strokeStyle='#ffffff40';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
 if(dd>=r-4){const a=Math.atan2(ddy,ddx);ctx.save();ctx.translate(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6));ctx.rotate(a);ctx.fillStyle='#22e6ff';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-4,-5);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.save();ctx.translate(cx,cy);ctx.rotate(s.ang);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-4,3.5);ctx.lineTo(-4,-3.5);ctx.closePath();ctx.fill();ctx.restore();
 const rg=regAt(s.x),w=matW(richD(s.x,s.y),false);ctx.textAlign='right';ctx.font='700 11px "Chakra Petch",sans-serif';ctx.fillStyle=rg.rich===2?'#ff5fd2':rg.rich?'#c3a6ff':'#a199bd';ctx.fillText(`Trecho ${rg.i+1} · Ir ${Math.round(w[2])}% · Cr ${Math.round(w[3])}%`,cx-r-8,cy-4);
 ctx.font='600 10px "Chakra Petch",sans-serif';ctx.fillStyle=rg.per?'#ff5a4fcc':'#7fe08acc';ctx.fillText(PERN[rg.per]+trTxt(rg.i),cx-r-8,cy+10);ctx.fillStyle='#a199bd99';ctx.fillText('toque no radar: arredores',cx-r-8,cy+23)}
let ATR=null;
/* abertura: noite estrelada, doca acesa e a nave rebocando gelo sem pressa (posições em fração da tela) */
function atrBz(a,b,c,d,u){const v=1-u,A=v*v*v,B=3*v*v*u,C=3*v*u*u,D=u*u*u;return[A*a[0]+B*b[0]+C*c[0]+D*d[0],A*a[1]+B*b[1]+C*c[1]+D*d[1]]}
/* fundo em cache por tamanho de tela: céu ameixa, brilho quente, estrelas fixas e planeta em crescente com anel */
function atrBg(){const k=W+'x'+H+'@'+DPR;if(ATR.bg&&ATR.bg.k===k)return ATR.bg.c;const q=Math.min(DPR,1.5),c=document.createElement('canvas');c.width=W*q|0;c.height=H*q|0;const x=c.getContext('2d'),R=Math.max(W,H)*.32,px=W*.98,py=H*1.02;x.scale(q,q);
 let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d0a14');g.addColorStop(.62,'#160f20');g.addColorStop(1,'#2a1a2c');x.fillStyle=g;x.fillRect(0,0,W,H);
 for(const[cx,cy,r,col]of[[.28,1.05,.95,'#ffb86b'],[.72,.95,.8,'#f4a6b8']]){g=x.createRadialGradient(W*cx,H*cy,0,W*cx,H*cy,H*r);g.addColorStop(0,col+'24');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(0,0,W,H)}
 for(let i=0;i<170;i++){const s=Math.random(),z=s>.8?1.6:1;x.fillStyle=s>.9?'#ffe2b3':'#d8d0f0';x.globalAlpha=.15+s*.45;x.fillRect(Math.random()*W,Math.random()*H,z,z)}x.globalAlpha=1;
 const ring=(a0,a1)=>{x.save();x.translate(px,py);x.rotate(-.3);x.scale(1,.2);x.strokeStyle='#ffe2b34d';x.lineWidth=R*.05;x.beginPath();x.arc(0,0,R*1.45,a0,a1);x.stroke();x.strokeStyle='#ffcf8a26';x.lineWidth=R*.1;x.beginPath();x.arc(0,0,R*1.62,a0,a1);x.stroke();x.restore()};
 ring(Math.PI,Math.PI*2);g=x.createRadialGradient(px,py,R*.96,px,py,R*1.14);g.addColorStop(0,'#ffb86b40');g.addColorStop(1,'#ffb86b00');x.fillStyle=g;x.beginPath();x.arc(px,py,R*1.14,0,7);x.fill();
 x.save();x.beginPath();x.arc(px,py,R,0,7);x.clip();g=x.createRadialGradient(px-R*.5,py-R*.6,R*.05,px-R*.1,py-R*.1,R*1.1);g.addColorStop(0,'#d9976f');g.addColorStop(.42,'#7a4452');g.addColorStop(1,'#140d1c');x.fillStyle=g;x.fillRect(px-R,py-R,R*2,R*2);
 x.globalAlpha=.1;for(let i=0;i<7;i++){x.fillStyle=i%2?'#ffcf8a':'#f4a6b8';x.fillRect(px-R,py-R*(.92-i*.2),R*2,R*.06)}x.globalAlpha=1;x.restore();
 x.strokeStyle='#ffe2b380';x.lineWidth=2;x.beginPath();x.arc(px,py,R-1,Math.PI*1.05,Math.PI*1.45);x.stroke();ring(0,Math.PI);
 ATR.bg={k,c};return c}
/* doca da abertura: anel com janelas acesas e luzes de posição */
function atrDock(x,y,t){const R=Math.max(24,Math.min(W,H)*.075);ctx.save();ctx.translate(x,y);
 let g=ctx.createRadialGradient(0,0,R*.4,0,0,R*2.3);g.addColorStop(0,'#ffb86b30');g.addColorStop(1,'#ffb86b00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*2.3,0,7);ctx.fill();ctx.rotate(t*.05);
 ctx.lineWidth=R*.28;ctx.strokeStyle='#3a2c3e';ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.stroke();ctx.lineWidth=R*.06;ctx.strokeStyle='#5a4656';ctx.beginPath();ctx.arc(0,0,R*1.15,0,7);ctx.stroke();
 ctx.strokeStyle='#4a3a48';ctx.lineWidth=R*.08;ctx.beginPath();for(let i=0;i<4;i++){const a=i/4*6.283+.4;ctx.moveTo(Math.cos(a)*R*.3,Math.sin(a)*R*.3);ctx.lineTo(Math.cos(a)*R*.86,Math.sin(a)*R*.86)}ctx.stroke();
 for(let i=0;i<16;i++){const a=i/16*6.283;ctx.fillStyle=i*7%5?'#ffcf8a':'#4a3a48';ctx.beginPath();ctx.arc(Math.cos(a)*R,Math.sin(a)*R,R*.055,0,7);ctx.fill()}
 ctx.fillStyle='#2a1f2e';ctx.beginPath();ctx.arc(0,0,R*.34,0,7);ctx.fill();ctx.fillStyle='#ffe2b3';ctx.globalAlpha=RM?.85:.75+.25*Math.sin(t*1.3);ctx.beginPath();ctx.arc(0,0,R*.14,0,7);ctx.fill();
 for(let i=0;i<3;i++){const a=i/3*6.283;ctx.globalAlpha=RM?.8:.3+.7*(.5+.5*Math.sin(t*1.6-i*2.1));ctx.fillStyle='#f4a6b8';ctx.beginPath();ctx.arc(Math.cos(a)*R*1.15,Math.sin(a)*R*1.15,R*.07,0,7);ctx.fill()}
 ctx.globalAlpha=1;ctx.restore()}
/* ciclo do reboque: sai da doca, engata o gelo, volta rebocando e entrega */
function atrTow(dt,dk){const q=ATR.q,sl=RM?1.6:1,T={out:7,hook:1.4,tow:10,give:1.4,rest:1.6},p=a=>[a[0]*W,a[1]*H],ez=u=>u<.5?2*u*u:1-2*(1-u)*(1-u),sp=ATR.sp[q.i%ATR.sp.length],L=Math.max(56,Math.min(W,H)*.16);
 if(!q.ice)q.ice={v:rockPoly(22),x:sp[0],y:sp[1],a:0,R:22,fs:q.i%9,k:1};
 const I=q.ice,S0=p(sp),P0=p(q.s),P1=p([q.s[0]+.22,.95]),P2=p([sp[0]-.1,Math.min(.95,sp[1]+.2)]),dl=Math.hypot(P2[0]-S0[0],P2[1]-S0[1])||1,E=[S0[0]+(P2[0]-S0[0])/dl*L,S0[1]+(P2[1]-S0[1])/dl*L],Q2=p([.42,.98]),Q3=p([.23,.77]);
 q.t+=dt;const u=Math.min(1,q.t/(T[q.ph]*sl));let pos=Q3,ang=q.ang,thr=false;
 if(q.ph==='out'||q.ph==='tow'){const B=q.ph==='out'?[P0,P1,P2,E]:[E,P2,Q2,Q3],e=ez(u),n=atrBz(...B,Math.min(1,e+.01));pos=atrBz(...B,e);if(e<.99)ang=Math.atan2(n[1]-pos[1],n[0]-pos[0]);thr=u<.85}
 else if(q.ph==='hook'){pos=E;const da=Math.atan2(P2[1]-E[1],P2[0]-E[0])-q.a0;ang=q.a0+Math.atan2(Math.sin(da),Math.cos(da))*ez(u)}
 if(q.ph==='tow'){const k=Math.min(1,dt*2.2);I.x+=((pos[0]-Math.cos(ang)*L)/W-I.x)*k;I.y+=((pos[1]-Math.sin(ang)*L)/H-I.y)*k}
 if(q.ph==='give'){const k=Math.min(1,dt*3);I.x+=(dk[0]/W-I.x)*k;I.y+=(dk[1]/H-I.y)*k;I.k=1-ez(u)}
 I.a+=dt*(q.ph==='tow'?.5:.15);
 const cab=q.ph==='hook'?ez(u):q.ph==='tow'||q.ph==='give'&&u<.6?1:0,ix=I.x*W,iy=I.y*H;
 if(I.k>.02){ctx.save();ctx.translate(ix,iy);ctx.scale(I.k,I.k);const g=ctx.createRadialGradient(0,0,0,0,0,I.R*2.4);g.addColorStop(0,'#7fd8ff26');g.addColorStop(1,'#7fd8ff00');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,I.R*2.4,0,7);ctx.fill();facetPoly({x:0,y:0,a:I.a,v:I.v,R:I.R},MATS.ice.f,MATS.ice.c,I.fs);ctx.restore()}
 if(cab>0){const rx=pos[0]-Math.cos(ang)*12,ry=pos[1]-Math.sin(ang)*12,ex=rx+(ix-rx)*cab,ey=ry+(iy-ry)*cab;ctx.strokeStyle='#ffcf8acc';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(rx,ry);ctx.quadraticCurveTo((rx+ex)/2,(ry+ey)/2+8,ex,ey);ctx.stroke()}
 const sid=S.f.hangar&&M.s[M.sel]&&M.s[M.sel].un?M.sel:'pardal',slv=S.f.hangar?M.s[sid].lv:1,bob=q.ph==='give'||q.ph==='rest'?Math.sin(ATR.t*1.5)*2:0;
 ctx.save();ctx.translate(pos[0],pos[1]+bob);ctx.rotate(ang);shipDraw(ctx,sid,slv,{thr,t:ATR.t,uid:'atr'});ctx.restore();
 if(u>=1){q.t=0;if(q.ph==='out'){q.ph='hook';q.a0=ang}else if(q.ph==='hook')q.ph='tow';else if(q.ph==='tow')q.ph='give';else if(q.ph==='give'){q.ph='rest';for(let i=0;i<14;i++){const a=rnd(0,6.283),v=rnd(30,80);ATR.fx.push({x:dk[0],y:dk[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:i%3?'#ffcf8a':'#7fd8ff'})}}else{q.ph='out';q.i++;q.s=[Q3[0]/W,Q3[1]/H];q.ice=null}}
 q.ang=ang}
function drawAttract(){const now=performance.now()/1000;
 if(!ATR)ATR={t:0,last:now,nS:3,ss:[],fx:[],sp:[[.82,.26],[.88,.56],[.6,.88],[.72,.14],[.9,.8]],q:{ph:'out',t:0,i:0,s:[.23,.77],ice:null,ang:0},dr:[{r:1,t:0,T:9,tr:[]},{r:5,t:4.5,T:11,tr:[]}],
  rocks:Array.from({length:9},()=>({v:rockPoly(rnd(14,44)),x:Math.random(),y:Math.random(),vx:rnd(-.0025,.0025),vy:rnd(-.0018,.0018),a:rnd(0,6),va:rnd(-.08,.08),c:['#7a6d66','#6b5f5a','#857870'][Math.random()*3|0],fs:Math.random()*9|0})),
  st:Array.from({length:46},()=>({x:Math.random(),y:Math.random()*.8,s:Math.random()<.2?2.4:1.3,p:rnd(0,6),w:rnd(.4,1.3),c:Math.random()<.35?'#ffe2b3':'#f1ecff'}))};
 const dt=Math.min(.05,now-ATR.last);ATR.last=now;ATR.t+=dt;const t=ATR.t,PR=Math.max(W,H)*.33,dk=[W*.15,H*.74];
 ctx.drawImage(atrBg(),0,0,W,H);
 // estrelas que piscam devagar (não sobre o planeta)
 for(const s of ATR.st){const X=s.x*W,Y=s.y*H;if(Math.hypot(X-W*.98,Y-H*1.02)<PR)continue;ctx.globalAlpha=RM?.7:.3+.7*(.5+.5*Math.sin(t*s.w+s.p));ctx.fillStyle=s.c;ctx.fillRect(X-s.s/2,Y-s.s/2,s.s,s.s);if(s.s>2){ctx.globalAlpha*=.5;ctx.fillRect(X-s.s*1.6,Y-.5,s.s*3.2,1);ctx.fillRect(X-.5,Y-s.s*1.6,1,s.s*3.2)}}ctx.globalAlpha=1;
 // estrelas cadentes no lugar dos meteoros
 if(!RM&&t>ATR.nS){ATR.nS=t+rnd(6,12);const l=Math.random()<.5;ATR.ss.push({x:rnd(.15,.85)*W,y:rnd(.02,.3)*H,vx:(l?-1:1)*rnd(420,560),vy:rnd(140,220),l:.8})}
 for(const s of ATR.ss){s.x+=s.vx*dt;s.y+=s.vy*dt;s.l-=dt;const a=Math.sin(Math.PI*Math.max(0,s.l/.8)),n=Math.hypot(s.vx,s.vy),tx=s.x-s.vx/n*90,ty=s.y-s.vy/n*90,g=ctx.createLinearGradient(s.x,s.y,tx,ty);g.addColorStop(0,`rgba(255,241,220,${a})`);g.addColorStop(1,'rgba(255,207,138,0)');ctx.strokeStyle=g;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(tx,ty);ctx.stroke()}
 ATR.ss=ATR.ss.filter(s=>s.l>0);
 // rochas à deriva, em cinza quente
 for(const r of ATR.rocks){r.x=((r.x+.1+r.vx*dt)%1.2+1.2)%1.2-.1;r.y=((r.y+.1+r.vy*dt)%1.2+1.2)%1.2-.1;r.a+=r.va*dt;facetPoly({x:r.x*W,y:r.y*H,a:r.a,v:r.v,R:22},r.c,null,r.fs)}
 atrDock(dk[0],dk[1],t);
 // drones coletores indo e voltando da doca
 if(!RM)for(const d of ATR.dr){d.t+=dt;const r=ATR.rocks[d.r],k=(1-Math.cos(d.t*6.283/d.T))/2,X=dk[0]+(r.x*W-dk[0])*k,Y=dk[1]+(r.y*H-dk[1])*k-Math.sin(k*Math.PI)*30;d.tr.push([X,Y]);if(d.tr.length>10)d.tr.shift();
  for(let i=1;i<d.tr.length;i++){ctx.strokeStyle=`rgba(255,226,179,${i/d.tr.length*.4})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(d.tr[i-1][0],d.tr[i-1][1]);ctx.lineTo(d.tr[i][0],d.tr[i][1]);ctx.stroke()}
  ctx.fillStyle='#fff1dc';ctx.beginPath();ctx.arc(X,Y,2.2,0,7);ctx.fill()}
 atrTow(dt,dk);
 for(const f of ATR.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.96;f.vy*=.96;f.l-=dt*.8;ctx.globalAlpha=Math.max(0,f.l);ctx.fillStyle=f.c;ctx.fillRect(f.x-1.5,f.y-1.5,3,3)}ctx.globalAlpha=1;ATR.fx=ATR.fx.filter(f=>f.l>0);
 r3Flush(ctx)}
