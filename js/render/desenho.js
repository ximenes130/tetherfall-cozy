// Desenho básico no canvas: estrelas, polígonos, setas de borda, barras, radar e tela de abertura.
// Expõe: stars, drawStars, poly, edgeArrow, bar, RAD, drawRadar, ATR, drawAttract
const stars=[0,1,2].map(l=>Array.from({length:90},()=>({x:Math.random()*2000,y:Math.random()*2000,s:.6+l*.5,f:.15+l*.25})));
function drawStars(){for(const L of stars)for(const st of L){const x=((st.x-cam.x*st.f)%W+W)%W,y=((st.y-cam.y*st.f)%H+H)%H;ctx.fillStyle=`rgba(200,215,255,${.25+st.s*.25})`;ctx.fillRect(x,y,st.s,st.s)}}
function poly(b){ctx.beginPath();const c=Math.cos(b.a),s=Math.sin(b.a);b.v.forEach((p,i)=>{const x=b.x+p[0]*c-p[1]*s,y=b.y+p[0]*s+p[1]*c;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath()}
function edgeArrow(wx,wy,col,label){const sx=(wx-cam.x)*VS+W/2,sy=(wy-cam.y)*VS+H/2;if(sx>0&&sx<W&&sy>0&&sy<H)return;const an=Math.atan2(sy-H/2,sx-W/2),m=46,rx=W/2-m,ry=H/2-m,k=Math.min(rx/Math.abs(Math.cos(an)||1e-6),ry/Math.abs(Math.sin(an)||1e-6)),x0=0,x=W/2+Math.cos(an)*k;let y=H/2+Math.sin(an)*k;if(x<260&&y<140)y=140;if(x>W-230&&y<130)y=130;
 ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-9);ctx.lineTo(-8,9);ctx.closePath();ctx.fill();ctx.restore();ctx.fillStyle=col;ctx.font='600 12px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(label,x-Math.cos(an)*24,y-Math.sin(an)*24+4)}
function bar(x,y,w,v,max,col,label){ctx.fillStyle='#ffffff18';ctx.fillRect(x,y,w,8);ctx.fillStyle=v/max<.25?'#ff5a4f':col;ctx.fillRect(x,y,w*Math.max(0,v/max),8);ctx.fillStyle=v/max<.25?'#ff8a80':'#a199bd';ctx.font='12px "Chakra Petch",sans-serif';ctx.textAlign='left';ctx.fillText(label,x+w+8,y+8)}
const RAD={x:0,y:0,r:46};
function drawRadar(s,d){const r=RAD.r=Math.max(36,Math.min(48,H*.12)),cx=RAD.x=W-44-24-r,cy=RAD.y=10+r,RW=2000,k=r/RW;
 ctx.save();ctx.fillStyle='#120f1da6';ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.clip();
 for(const b of G.bodies){const dx=(b.x-s.x)*k,dy=(b.y-s.y)*k;if(dx*dx+dy*dy>r*r)continue;const P=G.P,bx=b.mat==='box'&&P.mapB,col=P.mapO&&b.rev&&b.mat!=='box'&&b.mat!=='rock',sp=bx||col&&(b.mat==='wreck'||b.mat==='iri'||b.mat==='cry');ctx.fillStyle=b.hk?'#fff':bx?'#ffd166':col?MATS[b.mat].c:'#6e665d88';const q=bx?4:sp?2.6:Math.max(1.2,b.R*k*1.4);ctx.fillRect(cx+dx-q/2,cy+dy-q/2,q,q)}
 for(const m of G.meteors){ctx.fillStyle='#ffcf7a';ctx.fillRect(cx+(m.x-s.x)*k-1,cy+(m.y-s.y)*k-1,2,2)}
 if(G.P.mapE)for(const m of G.missiles){ctx.fillStyle='#ff3355';ctx.fillRect(cx+(m.x-s.x)*k-1.5,cy+(m.y-s.y)*k-1.5,3,3)}
 for(const p of G.pirates){if(p.gone||!p.toll)continue;const dx=(p.x-s.x)*k,dy=(p.y-s.y)*k,dl=Math.hypot(dx,dy),q=dl>r-6?(r-6)/dl:1;ctx.save();ctx.translate(cx+dx*q,cy+dy*q);ctx.rotate(.785);ctx.fillStyle='#ffd166';ctx.fillRect(-3.2,-3.2,6.4,6.4);ctx.strokeStyle='#0a0812';ctx.lineWidth=1;ctx.strokeRect(-3.2,-3.2,6.4,6.4);ctx.restore()}
 for(const p of G.pirates){if(p.gone||p.toll||!G.P.mapE)continue;ctx.fillStyle=PT[p.t].col;const q=p.t==='boss'?5:3.5;ctx.fillRect(cx+(p.x-s.x)*k-q/2,cy+(p.y-s.y)*k-q/2,q,q)}
 const ddx=(d.x-s.x)*k,ddy=(d.y-s.y)*k,dd=Math.hypot(ddx,ddy);ctx.fillStyle='#22e6ff';if(dd<r-4)ctx.fillRect(cx+ddx-3,cy+ddy-3,6,6);
 ctx.restore();ctx.strokeStyle='#ffffff40';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
 if(dd>=r-4){const a=Math.atan2(ddy,ddx);ctx.save();ctx.translate(cx+Math.cos(a)*(r-6),cy+Math.sin(a)*(r-6));ctx.rotate(a);ctx.fillStyle='#22e6ff';ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-4,-5);ctx.lineTo(-4,5);ctx.closePath();ctx.fill();ctx.restore()}
 ctx.save();ctx.translate(cx,cy);ctx.rotate(s.ang);ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(5,0);ctx.lineTo(-4,3.5);ctx.lineTo(-4,-3.5);ctx.closePath();ctx.fill();ctx.restore();
 const rg=regAt(s.x),w=matW(richD(s.x,s.y),false);ctx.textAlign='right';ctx.font='700 11px "Chakra Petch",sans-serif';ctx.fillStyle=rg.rich===2?'#ff5fd2':rg.rich?'#c3a6ff':'#a199bd';ctx.fillText(`Trecho ${rg.i+1} · Ir ${Math.round(w[2])}% · Cr ${Math.round(w[3])}%`,cx-r-8,cy-4);
 ctx.font='600 10px "Chakra Petch",sans-serif';ctx.fillStyle=rg.per?'#ff5a4fcc':'#7fe08acc';ctx.fillText(PERN[rg.per],cx-r-8,cy+10);ctx.fillStyle='#a199bd99';ctx.fillText('toque no radar: arredores',cx-r-8,cy+23)}
let ATR=null;
function drawAttract(){const now=performance.now()/1000;
 if(!ATR){ATR={t:0,last:now,rocks:Array.from({length:9},(_,i)=>({v:rockPoly(rnd(18,58)),x:Math.random(),y:Math.random(),vx:rnd(-.005,.005),vy:rnd(-.0035,.0035),a:rnd(0,6),va:rnd(-.12,.12),c:i===2?'#c3a6ff':i===6?'#7fd8ff':null})),frag:rockPoly(18),pir:[],met:[],bolts:[],nextP:now+4,nextM:now+2.5}}
 const dt=Math.min(.05,now-ATR.last);ATR.last=now;ATR.t+=dt;const t=ATR.t;
 ctx.save();
 for(const r of ATR.rocks){r.x=((r.x+.1+r.vx*dt)%1.2+1.2)%1.2-.1;r.y=((r.y+.1+r.vy*dt)%1.2+1.2)%1.2-.1;r.a+=r.va*dt;const X=r.x*W,Y=r.y*H,c=Math.cos(r.a),sn=Math.sin(r.a);ctx.beginPath();r.v.forEach((q,i)=>{const x=X+q[0]*c-q[1]*sn,y=Y+q[0]*sn+q[1]*c;i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle=r.c?r.c+'22':'#2e2b28';ctx.fill();ctx.strokeStyle=r.c?r.c+'99':'#56504a';ctx.lineWidth=1.5;ctx.stroke()}
 // meteoros ocasionais
 if(now>ATR.nextM){ATR.nextM=now+rnd(5,11);const fromL=Math.random()<.5,y0=rnd(-.1,.4)*H;ATR.met.push({x:fromL?-40:W+40,y:y0,vx:(fromL?1:-1)*rnd(220,300),vy:rnd(70,130),r:rnd(5,9),life:9,tr:[]})}
 for(const m of ATR.met){m.x+=m.vx*dt;m.y+=m.vy*dt;m.life-=dt;m.tr.push([m.x,m.y]);if(m.tr.length>14)m.tr.shift();
  if(S.f.lowpoly){meteorFire(m,ATR.t);if(!m.v)m.v=rockPoly(m.r);facetPoly({x:m.x,y:m.y,a:ATR.t*2,v:m.v,R:m.r},'#5e3c28','#ff8a3d',1)}else{for(let i=1;i<m.tr.length;i++){const a=i/m.tr.length;ctx.strokeStyle=`rgba(255,154,60,${a*.5})`;ctx.lineWidth=m.r*a*1.3;ctx.beginPath();ctx.moveTo(m.tr[i-1][0],m.tr[i-1][1]);ctx.lineTo(m.tr[i][0],m.tr[i][1]);ctx.stroke()}
  ctx.fillStyle='#ffcf7a';ctx.beginPath();ctx.arc(m.x,m.y,m.r*.7,0,7);ctx.fill()}}
 ATR.met=ATR.met.filter(m=>m.life>0&&m.x>-80&&m.x<W+80&&m.y<H+80);
 // piratas ocasionais
 if(now>ATR.nextP){ATR.nextP=now+rnd(9,16);const fromL=Math.random()<.5,n=1+(Math.random()<.4?1:0),y0=rnd(.15,.85)*H;for(let i=0;i<n;i++)ATR.pir.push({x:(fromL?-30:W+30)-(fromL?1:-1)*i*46,y:y0+i*26,vx:(fromL?1:-1)*rnd(70,95),ph:rnd(0,6),cd:rnd(1,2.5),life:30})}
 for(const q of ATR.pir){q.x+=q.vx*dt;q.ph+=dt;q.life-=dt;const y=q.y+Math.sin(q.ph*.9)*14,a=q.vx>0?0:Math.PI;q.cd-=dt;if(q.cd<=0){q.cd=rnd(1.6,3);ATR.bolts.push({x:q.x,y,vx:Math.cos(a)*340,life:1.4})}
  if(!atrPir(q,y,a)){ctx.save();ctx.translate(q.x,y);ctx.rotate(a);ctx.fillStyle='#2a0d10';ctx.strokeStyle='#ff5a4f';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-9,-9);ctx.lineTo(-4,0);ctx.lineTo(-9,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#ff8a5a';ctx.beginPath();ctx.arc(-7,0,2.2,0,7);ctx.fill();ctx.restore()}}
 ATR.pir=ATR.pir.filter(q=>q.life>0&&q.x>-120&&q.x<W+120);
 ctx.fillStyle='#ff5a4f';for(const b of ATR.bolts){b.x+=b.vx*dt;b.life-=dt;ctx.fillRect(b.x-4,(b.y||0)-1,8,2)}ATR.bolts=ATR.bolts.filter(b=>b.life>0);
 // nave do jogador rebocando um fragmento, em órbita lenta
 const cx=W/2,cy=H*.52,R=Math.min(W,H)*.36,w=.22,sx=cx+Math.cos(t*w)*R,sy=cy+Math.sin(t*w)*R*.55,ang=Math.atan2(Math.cos(t*w)*R*.55,-Math.sin(t*w)*R),fx=sx-Math.cos(ang)*70,fy=sy-Math.sin(ang)*70;
 ctx.strokeStyle='#cfe8ff66';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(fx,fy);ctx.stroke();
 ctx.beginPath();ATR.frag.forEach((q,i)=>{const x=fx+q[0],y=fy+q[1];i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();ctx.fillStyle='#3a2f52';ctx.fill();ctx.strokeStyle='#c3a6ff';ctx.lineWidth=1.5;ctx.stroke();
 const sid=S.f.hangar&&M.s[M.sel]&&M.s[M.sel].un?M.sel:'pardal',slv=S.f.hangar?M.s[sid].lv:1;
 ctx.translate(sx,sy);ctx.rotate(ang);shipDraw(ctx,sid,slv,{thr:1,t,uid:'atr'});ctx.restore();r3Flush(ctx)}
