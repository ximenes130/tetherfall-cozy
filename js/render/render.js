// Desenho de um quadro (render), dividido em camadas.
// Expõe: hudTop, render, drawField, drawBodies, drawTether, drawHostiles, drawPlayer, drawEffects, drawIntro,
//   drawHudTop, drawMinimap, drawTouch, syncHud, fluxBtn
/* progresso no topo: trecho da nave e cinturão inteiro (com o setor fixado pelos testes, só o nome) */
const hudTop=()=>{if(!BT||G.secLock)return G.sec?G.sec.name:'';const i=regI(G.ship.x);return`Trecho ${i+1} · ${Math.floor(regPct(i)*100)}% · Cinturão ${Math.floor(beltPct()*100)}%`};
function render(){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#0a0812';ctx.fillRect(0,0,W,H);
 if(!G){drawAttract();return}
 const s=G.ship,P=G.P;
 drawField(s,P);drawSecrets(s);drawMc(s);drawBodies(s);drawTether(s,P);drawHostiles();drawPlayer(s,P);drawEffects(s,P);drawTraits(s);drawIntro();drawHudTop(s,P);drawMinimap(s,P);drawTraitHud();drawTouch();syncHud(s);}
// Câmera, cenário (com transição entre trechos), borda do mapa, postos e linha de mira.
function drawField(s,P){
 const I=G.intro;if(I){const k=cl01((G.t-I.t0)/I.d);cam.x=s.x;cam.y=s.y-I.dy*(1-k)**3;if(k>=1)G.intro=null}else{cam.x+=(s.x+s.vx*.25-cam.x)*.12;cam.y+=(s.y+s.vy*.25-cam.y)*.12}sceneSync();if(scOn()){const q=G.secLock?null:G.secP,k=q?cl01((G.t-G.secF)/1.5):1;if(k<1){drawBG(q);ctx.globalAlpha=k}drawScene();ctx.globalAlpha=1}else drawNeb();drawStars();
 const sh=S.shakeOn&&!RM?G.shake:0,shx=rnd(-sh,sh),shy=rnd(-sh,sh);G.shake*=.88;
 ctx.setTransform(DPR*VS,0,0,DPR*VS,DPR*(W/2-cam.x*VS+shx),DPR*(H/2-cam.y*VS+shy));
 ctx.strokeStyle='#ff5a4f55';ctx.lineWidth=3;ctx.strokeRect(0,0,C.WW,C.WH);
 for(const d of BT.docks){if(Math.abs(d.x-cam.x)>W/VS+300||Math.abs(d.y-cam.y)>H/VS+300)continue;if(S.f.lowpoly&&!G.dock0&&d===BT.docks[0])drawHangarSt(d);
  ctx.fillStyle='#22e6ff14';ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,7);ctx.fill();ctx.strokeStyle='#22e6ffaa';ctx.lineWidth=2;ctx.setLineDash([10,8]);ctx.stroke();ctx.setLineDash([]);
  if(d===C.dock&&G.t-(G.dockWarn??-9)<1.2){const k=(G.t-G.dockWarn)/1.2;ctx.strokeStyle=`rgba(255,90,79,${1-k})`;ctx.lineWidth=4;ctx.beginPath();ctx.arc(d.x,d.y,d.r*(.85+.25*k),0,7);ctx.stroke()}if(S.f.lowpoly)drawDock(d);else{ctx.fillStyle='#1b2a3d';ctx.fillRect(d.x-26,d.y-26,52,52);ctx.strokeStyle='#22e6ff';ctx.strokeRect(d.x-26,d.y-26,52,52);ctx.fillStyle='#22e6ff';ctx.font='700 16px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText((d.n||'Doca').toUpperCase(),d.x,d.y-38)}}
 if(G.aim.on&&(inp.aim||(inp.mouse&&inp.mouse.down))&&!s.dead){ctx.strokeStyle='#22e6ff1c';ctx.lineWidth=1.5;ctx.setLineDash([6,8]);ctx.beginPath();ctx.arc(s.x,s.y,P.range,0,7);ctx.stroke();ctx.setLineDash([])}
}
// Asteroides visíveis, trincas, vida e peças arremessadas.
function drawBodies(s){
 const vx0=cam.x-W/2/VS-160,vx1=cam.x+W/2/VS+160,vy0=cam.y-H/2/VS-160,vy1=cam.y+H/2/VS+160;
 for(const b of G.bodies){if(b.x<vx0||b.x>vx1||b.y<vy0||b.y>vy1)continue;const M=b.pk?PKM:MATS[b.mat];if(S.f.lowpoly&&b.mat!=='box')facetBody(b);else{poly(b);ctx.fillStyle=b.rev?M.f:'#34302c';ctx.fill()}poly(b);if(b.mat==='box'){ctx.save();ctx.translate(b.x,b.y);ctx.rotate(b.a);if(b.bk)ctx.scale(b.bk,b.bk);ctx.strokeStyle=b.pk?PKM.c+'99':'#ffd16699';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(24,0);ctx.moveTo(-8,-17);ctx.lineTo(-8,17);ctx.moveTo(8,-17);ctx.lineTo(8,17);ctx.stroke();ctx.restore();const fk=!!b.sg,on=fk?Math.sin(G.t*7.3)+Math.sin(G.t*2.9)>.9:(G.t*3|0)%2;ctx.fillStyle=b.pk?(on?'#eafff0':PKM.c):on?'#fff3c4':fk?'#d9a13a':'#ffd166';ctx.shadowColor=b.pk?PKM.c:'#ffd166';ctx.shadowBlur=on?18:6;ctx.beginPath();ctx.arc(b.x,b.y,4,0,7);ctx.fill();ctx.shadowBlur=0;poly(b)}
  if(b.mat==='wreck'){ctx.save();ctx.clip();ctx.strokeStyle='#ffb07050';ctx.lineWidth=3;ctx.beginPath();for(let k=-3;k<=3;k++){const o=k*b.R*.45;ctx.moveTo(b.x+o-b.R,b.y-b.R);ctx.lineTo(b.x+o+b.R,b.y+b.R)}ctx.stroke();ctx.restore();poly(b)}
  if(b.rev&&b.mat==='cry'){ctx.shadowColor=M.c;ctx.shadowBlur=14}ctx.strokeStyle=b.hk?'#ffffff':b.rev?M.c:'#5e574f';ctx.lineWidth=b.hk?2.5:1.5;ctx.stroke();ctx.shadowBlur=0;if(b.sg)sgDrawBody(b);
  if(b.cracks){ctx.strokeStyle='#ffb000';ctx.lineWidth=1.5;for(const an of b.ca){const a2=an+b.a;ctx.beginPath();ctx.moveTo(b.x-Math.cos(a2)*b.R*.7,b.y-Math.sin(a2)*b.R*.7);ctx.lineTo(b.x+Math.cos(a2+.3)*b.R*.2,b.y+Math.sin(a2+.3)*b.R*.2);ctx.lineTo(b.x+Math.cos(a2)*b.R*.7,b.y+Math.sin(a2)*b.R*.7);ctx.stroke()}}
  if(!b.rev&&b.R>14){ctx.fillStyle='#8a817866';ctx.font=`700 ${Math.min(40,b.R*.7)|0}px "Chakra Petch",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('?',b.x,b.y);ctx.textBaseline='alphabetic'}
  if(b.hp<b.hpMax&&!b.hk){const w=Math.max(24,b.R);ctx.fillStyle='#00000099';ctx.fillRect(b.x-w/2,b.y-b.R-12,w,4);ctx.fillStyle='#ffe9a8';ctx.fillRect(b.x-w/2,b.y-b.R-12,w*b.hp/b.hpMax,4)}
  if(S.hitbox){ctx.strokeStyle='#ff00ff66';ctx.lineWidth=1;ctx.beginPath();ctx.arc(b.x,b.y,b.cr,0,7);ctx.stroke()}}
 if(S.f.throw&&!s.dead){const dk=C.dock;for(const h of [...G.hooked,...G.bodies.filter(b=>b.thrown>0)]){const sp=Math.hypot(h.vx,h.vy);if(sp<150)continue;const ex=h.x+h.vx*1.6,ey=h.y+h.vy*1.6,hitD=distSeg(dk.x,dk.y,[h.x,h.y],[ex,ey])<dk.r;ctx.strokeStyle=hitD?'#22e6ffcc':'#ffffff26';ctx.lineWidth=hitD?2.5:1.5;ctx.setLineDash([4,8]);ctx.beginPath();ctx.moveTo(h.x,h.y);ctx.lineTo(ex,ey);ctx.stroke();ctx.setLineDash([]);if(hitD&&h.hk){ctx.fillStyle='#22e6ff';ctx.font='700 13px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText('SOLTE AGORA',h.x,h.y+h.R+18)}}
  for(const b of G.bodies)if(b.thrown>0){ctx.strokeStyle='#9ff6ff88';ctx.lineWidth=2;poly(b);ctx.stroke()}}
}
// Cabo, rótulos da carga e alvo do gancho.
function drawTether(s,P){
 if(!s.dead){for(const h of G.hooked){const A=s,dd=Math.hypot(h.x-A.x,h.y-A.y),ext=Math.max(0,dd-Math.max((A===s?55:A.cr+25)+h.cr,h.reel||0)),t=Math.min(1,ext/200);ctx.strokeStyle=`rgb(${200+55*t|0},${230-180*t|0},${255-200*t|0})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(A.x,A.y);ctx.lineTo(h.x,h.y);ctx.stroke();
   ctx.fillStyle='#f1ecff';ctx.font='600 13px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(h.rev?(h.pk?encLbl(h):h.mat==='box'?'Contêiner':gTxt(gainOf(h))+(h.fm>1?' ×1,5':'')):`${h.m|0} t ?`,h.x,h.y-h.R-6)}
  const cd=candidate();if(cd){const ok=cd.m<=P.maxFrag&&G.hooked.length<P.slots&&cargoM()+cd.m<=P.cap;ctx.strokeStyle=ok?'#22e6ff':'#ffb000';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(cd.x,cd.y,cd.cr+8,0,7);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle=ok?'#22e6ff':'#ffb000';ctx.font='600 12px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(ok?`${cd.mat==='wreck'?'Destroço · ':''}${cd.pk?'Encomenda · ':cd.mat==='box'?'Contêiner · ':''}${cd.m|0} t · GANCHO`:cd.m>P.maxFrag?(cd.rev?`${cd.m|0} t · atire para dividir`:`${cd.m|0} t · atire para abrir`):'sem espaço',cd.x,cd.y+cd.cr+22)}}
}
// Meteoros, piratas, tiros e mísseis inimigos.
function drawHostiles(){
 for(const m of G.meteors){if(S.f.lowpoly)meteorFire(m,G.t);else{ctx.strokeStyle='#ff9a3c66';ctx.lineWidth=m.r;ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(m.x-m.vx*.08,m.y-m.vy*.08);ctx.stroke()}if(S.f.lowpoly){if(!m.v)m.v=rockPoly(m.r);facetPoly({x:m.x,y:m.y,a:G.t*2,v:m.v,R:m.r},'#5e3c28','#ff8a3d',1)}else{ctx.fillStyle='#7a5a3a';ctx.strokeStyle='#ffcf7a';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(m.x,m.y,m.r,0,7);ctx.fill();ctx.stroke()}}
 for(const p of G.pirates){if(p.gone)continue;const T=PT[p.t];
  if(p.lz===1){ctx.strokeStyle=`rgba(255,90,79,${.35+.4*Math.sin(G.t*40)**2})`;ctx.lineWidth=1.5;ctx.setLineDash([10,8]);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.ldx*(p.llen||720),p.y+p.ldy*(p.llen||720));ctx.stroke();ctx.setLineDash([])}
  else if(p.lz===2){ctx.strokeStyle='#ffd0c8';ctx.lineWidth=7;ctx.shadowColor='#ff5a4f';ctx.shadowBlur=18;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.ldx*(p.llen||720),p.y+p.ldy*(p.llen||720));ctx.stroke();ctx.shadowBlur=0;if(p.llen<720){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x+p.ldx*p.llen,p.y+p.ldy*p.llen,7,0,7);ctx.fill()}}
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.lz?Math.atan2(p.ldy,p.ldx):Math.atan2(p.vy,p.vx));ctx.globalAlpha=p.flee?.5:1;if(!pir3(p)){ctx.fillStyle=T.col;ctx.strokeStyle='#1a0a0d';ctx.lineWidth=2;const r=p.r;ctx.beginPath();
  if(p.t==='scout'){ctx.moveTo(r*1.3,0);ctx.lineTo(0,-r*.9);ctx.lineTo(-r,0);ctx.lineTo(0,r*.9)}
  else if(p.t==='laser'){ctx.moveTo(r*1.5,0);ctx.lineTo(-r*.4,-r*.8);ctx.lineTo(-r,-r*.3);ctx.lineTo(-r,r*.3);ctx.lineTo(-r*.4,r*.8)}
  else{const n=p.t==='boss'?8:6;for(let i=0;i<n;i++){const a=i/n*6.283;ctx.lineTo(Math.cos(a)*r*(i%2?.8:1.05),Math.sin(a)*r*(i%2?.8:1.05))}}
  ctx.closePath();ctx.fill();ctx.stroke();if(p.t!=='scout'){ctx.fillStyle='#ffe0d0';ctx.beginPath();ctx.arc(r*.35,0,r*.18,0,7);ctx.fill()}}ctx.restore();ctx.globalAlpha=1;
  if(p.hp<p.hpMax){const w=Math.max(26,p.r*2);ctx.fillStyle='#00000099';ctx.fillRect(p.x-w/2,p.y-p.r-12,w,4);ctx.fillStyle=T.col;ctx.fillRect(p.x-w/2,p.y-p.r-12,w*p.hp/p.hpMax,4)}
  if(p.cut>0){ctx.strokeStyle='#ff5a4f';ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,p.r+10,-1.57,-1.57+6.28*p.cut/1.2);ctx.stroke()}}
 ctx.fillStyle='#ff6b5e';for(const e of G.eshots){ctx.beginPath();ctx.arc(e.x,e.y,3.2,0,7);ctx.fill()}
 for(const m of G.missiles){ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.a);ctx.fillStyle=(G.t*8|0)%2?'#ff3355':'#ffd0c8';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-4);ctx.lineTo(-6,4);ctx.closePath();ctx.fill();ctx.restore()}
}
// Nave do jogador, arcos de casco e combustível, drones (escolta e coletores), escudo, ímã e raio trator.
function drawPlayer(s,P){
 if(!s.dead){ctx.strokeStyle='#ffffff30';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+s.vx*.4,s.y+s.vy*.4);ctx.stroke();
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.ang);shipDraw(ctx,S.f.hangar?G.shipId:'pardal',S.f.hangar?G.shipLv:1,{flux:G.fluxT>0,thr:s.thr,t:G.t,uid:'me'});ctx.restore();
  if(G.aim.on){ctx.strokeStyle='#ffe9a8';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x+G.aim.x*15,s.y+G.aim.y*15);ctx.stroke()}
  if(S.hitbox){ctx.strokeStyle='#ff00ff';ctx.beginPath();ctx.arc(s.x,s.y,C.shipR,0,7);ctx.stroke()}}
 r3Flush(ctx);if(!s.dead)lowArcs(s,P);
 if(P.ms&&!s.dead&&mode==='play'){const lk=msLock();if(lk){const r=lk.r+10,a0=G.t*2.5;ctx.strokeStyle='#ff2bd6';ctx.lineWidth=2;for(let i=0;i<4;i++){const a=a0+i*1.5708;ctx.beginPath();ctx.arc(lk.x,lk.y,r,a-.35,a+.35);ctx.stroke()}ctx.fillStyle='#ff2bd6';ctx.beginPath();ctx.arc(lk.x,lk.y,2.5,0,7);ctx.fill()}}
 if(!s.dead)for(let i=0;i<G.drones;i++){const dp=dronePos(i);ctx.fillStyle='#120f1d';ctx.strokeStyle='#22e6ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(dp[0],dp[1],5,0,7);ctx.fill();ctx.stroke()}
 if(!s.dead)for(const d of G.cd){if(d.b){ctx.strokeStyle='#b8ffcf88';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(d.x,d.y);ctx.lineTo(d.b.x,d.b.y);ctx.stroke()}ctx.fillStyle='#120f1d';ctx.strokeStyle='#b8ffcf';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(d.x,d.y-6);ctx.lineTo(d.x+6,d.y);ctx.lineTo(d.x,d.y+6);ctx.lineTo(d.x-6,d.y);ctx.closePath();ctx.fill();ctx.stroke()}
 for(const d of G.cour){if(d.st===0&&s.dead)continue;ctx.save();ctx.translate(d.x,d.y);ctx.rotate(d.a||0);ctx.fillStyle='#120f1d';ctx.strokeStyle='#7fd8ff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(0,7);ctx.lineTo(-10,0);ctx.lineTo(0,-7);ctx.closePath();ctx.fill();ctx.stroke();ctx.beginPath();ctx.moveTo(-10,-5);ctx.lineTo(-14,-5);ctx.moveTo(-10,5);ctx.lineTo(-14,5);ctx.stroke();
  if(d.st===1){const pu=.6+.4*Math.sin(G.t*8);ctx.fillStyle=`rgba(127,216,255,${.25*pu})`;ctx.fillRect(-6,-6,12,12);ctx.fillStyle='#7fd8ff';ctx.fillRect(-3.5,-3.5,7,7)}ctx.restore()}
 if(!s.dead){const fr=s.fuel/P.fuelMax;if(fr<.3&&!G.inDock){const pu=.5+.5*Math.sin(G.t*(fr<.1?10:5));ctx.strokeStyle='#ffffff22';ctx.lineWidth=4;ctx.beginPath();ctx.arc(s.x,s.y,28,-1.57,4.71);ctx.stroke();ctx.strokeStyle=fr<.1?`rgba(255,90,79,${.5+.5*pu})`:`rgba(255,160,60,${.5+.5*pu})`;ctx.beginPath();ctx.arc(s.x,s.y,28,-1.57,-1.57+6.283*Math.max(.02,fr));ctx.stroke();ctx.fillStyle=ctx.strokeStyle;ctx.font='700 11px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(s.fuel<=0?'SEM COMBUSTÍVEL':fr<.1?'COMBUSTÍVEL CRÍTICO':'COMBUSTÍVEL BAIXO',s.x,s.y+44)}
  if(G.refuelT>0&&Math.random()<.5)G.parts.push({x:C.dock.x+rnd(-20,20),y:C.dock.y+rnd(-20,20),vx:0,vy:0,life:.8,max:.8,c:'#ffb000',s:2.4,home:true,sp:120})}
 if(!s.dead&&G.inDock&&G.binT>0){const cap=Math.max(1,G.binT+((G.unAcc||0)>0?1:0));ctx.font='700 12px "Chakra Petch",sans-serif';ctx.textAlign='center';if(G.unloading){ctx.strokeStyle='#7fd8ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(s.x,s.y,24,-1.57,-1.57+6.283*((G.t*1.5)%1));ctx.stroke();ctx.fillStyle='#7fd8ff';ctx.fillText(`Descarregando nano: ${Math.ceil(G.binT)} t restantes`,s.x,s.y+46)}else{ctx.fillStyle=(G.t*3|0)%2?'#7fd8ff':'#f1ecff';ctx.fillText('Pare a nave para descarregar o nano',s.x,s.y+46)}}
 if(G.shield>0&&!s.dead){ctx.strokeStyle=`rgba(159,246,255,${.25+.35*G.shield/Math.max(1,G.shieldMax)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(s.x,s.y,22,0,7);ctx.stroke()}
 if(!s.dead&&G.P.magnet){ctx.strokeStyle='#7fd8ff55';ctx.lineWidth=1;for(const b of G.bodies)if(b.mg&&G.t-b.mg<.1){ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
 if(P.trat){const dk=C.dock;ctx.lineCap='round';for(const b of G.bodies){if(!(G.t-(b.trk||-9)<.1))continue;const dx=b.x-dk.x,dy=b.y-dk.y,d=Math.hypot(dx,dy)||1,pu=.75+.25*Math.sin(G.t*9+(b.id|0));
   ctx.beginPath();ctx.moveTo(dk.x+dx/d*24,dk.y+dy/d*24);ctx.lineTo(b.x,b.y);ctx.strokeStyle=`rgba(159,246,255,${.16*pu})`;ctx.lineWidth=10;ctx.stroke();ctx.strokeStyle=`rgba(159,246,255,${.6*pu})`;ctx.lineWidth=3;ctx.stroke();
   ctx.strokeStyle='#effeff';ctx.lineWidth=1.2;ctx.setLineDash([6,10]);ctx.lineDashOffset=G.t*90;ctx.stroke();ctx.setLineDash([]);ctx.lineDashOffset=0;
   ctx.strokeStyle=`rgba(159,246,255,${.5*pu})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(b.x,b.y,b.cr+5,0,7);ctx.stroke()}ctx.lineCap='butt'}
}
// Anéis, feixes de sorte, partículas, tiros e textos flutuantes.
function drawEffects(s,P){
 for(const r of G.rings){ctx.globalAlpha=Math.max(0,r.life/r.max);ctx.strokeStyle=r.c||'#ffd166';ctx.lineWidth=4;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,7);ctx.stroke()}ctx.globalAlpha=1;
 for(const b of G.bodies){if(!b.lucky||b.hk)continue;const pu=.55+.45*Math.sin(G.t*6),gr=ctx.createLinearGradient(b.x,b.y,b.x,b.y-260);gr.addColorStop(0,`rgba(255,209,102,${.55*pu})`);gr.addColorStop(1,'rgba(255,209,102,0)');ctx.fillStyle=gr;ctx.fillRect(b.x-16,b.y-260,32,260);ctx.strokeStyle=`rgba(255,231,163,${pu})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(b.x,b.y,34+6*pu,0,7);ctx.stroke()}
 for(const q of G.parts){ctx.globalAlpha=Math.max(0,q.life/q.max);ctx.fillStyle=q.c;ctx.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s)}ctx.globalAlpha=1;
 ctx.fillStyle='#ffe9a8';if(G.beam&&G.t-G.beam.t<.06&&!s.dead){ctx.lineCap='round';ctx.strokeStyle='#ff7a5955';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(G.beam.x,G.beam.y);ctx.stroke();ctx.strokeStyle='#ffb08a';ctx.lineWidth=3.5;ctx.stroke();ctx.strokeStyle='#fff3e8';ctx.lineWidth=1.2;ctx.stroke();ctx.lineCap='butt'}
 for(const q of G.pulses){const k=1-q.life/q.max;ctx.globalAlpha=Math.max(0,q.life/q.max)*.85;ctx.strokeStyle='#b9adff';ctx.lineWidth=5;ctx.beginPath();ctx.arc(q.x,q.y,20+q.r*k,q.a-q.w,q.a+q.w);ctx.stroke();ctx.lineWidth=2;ctx.beginPath();ctx.arc(q.x,q.y,10+q.r*k*.7,q.a-q.w,q.a+q.w);ctx.stroke()}ctx.globalAlpha=1;ctx.fillStyle='#ffe9a8';
 for(const sh of G.shots){if(sh.ms){ctx.save();ctx.translate(sh.x,sh.y);ctx.rotate(Math.atan2(sh.vy,sh.vx));ctx.fillStyle='#ff5f8f';ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-4,3.2);ctx.lineTo(-4,-3.2);ctx.closePath();ctx.fill();ctx.fillStyle='#ffd08a';ctx.fillRect(-7,-1.2,3,2.4);ctx.restore();ctx.fillStyle='#ffe9a8'}else if(sh.hp){ctx.strokeStyle='#cfe8ff77';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(sh.x,sh.y);ctx.stroke();ctx.save();ctx.translate(sh.x,sh.y);ctx.rotate(Math.atan2(sh.vy,sh.vx));ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-4,5);ctx.lineTo(-1,0);ctx.lineTo(-4,-5);ctx.closePath();ctx.fill();ctx.restore();ctx.fillStyle='#ffe9a8'}else ctx.fillRect(sh.x-2.5,sh.y-2.5,5,5)}
 if(G.aim.on&&!s.dead){ctx.strokeStyle='#ffe9a855';ctx.lineWidth=1.5;ctx.setLineDash([4,10]);ctx.beginPath();ctx.moveTo(s.x+G.aim.x*18,s.y+G.aim.y*18);ctx.lineTo(s.x+G.aim.x*P.range,s.y+G.aim.y*P.range);ctx.stroke();ctx.setLineDash([])}
 ctx.lineJoin='round';for(const t of G.texts){ctx.globalAlpha=Math.min(1,t.life);ctx.font='700 14px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.lineWidth=3.5;ctx.strokeStyle='#0a0812d0';ctx.strokeText(t.txt,t.x,t.y);ctx.fillStyle=t.c;ctx.fillText(t.txt,t.x,t.y)}ctx.globalAlpha=1;
}
// Abertura: véu ameixa que clareia enquanto a câmera desce até a nave (G.intro, criado em playGame).
function drawIntro(){const I=G.intro;if(!I)return;const k=cl01((G.t-I.t0)/I.d);r3Flush(ctx);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle=`rgba(13,10,20,${.85*(1-k)*(1-k)})`;ctx.fillRect(0,0,W,H)}
// HUD: bordas de alerta, sorte, cartão, tempo, Fluxo, faixas e ondas.
function drawHudTop(s,P){
 r3Flush(ctx);ctx.setTransform(DPR,0,0,DPR,0,0);scFG();
 const SH=G.sh,warnIn=SH.on?0:SH.next-G.t;
 if(SH.on||warnIn<=8){const a=SH.on?.35+.2*Math.sin(G.t*6):.25*Math.abs(Math.sin(G.t*5));ctx.strokeStyle=`rgba(255,90,79,${a})`;ctx.lineWidth=12;ctx.strokeRect(0,0,W,H)}
 if(G.fluxT>0){ctx.strokeStyle='rgba(34,230,255,.35)';ctx.lineWidth=8;ctx.strokeRect(4,4,W-8,H-8)}
 if(G.lucky){const L=G.lucky,p=1-L.t/L.max,a=p>.8?(1-p)/.2:1,sc2=p<.12?.4+p/.12*.9:1.3-Math.min(.3,(p-.12)*1.5);const L3=L.tier===3,cc=L.col||'#ffd166';ctx.save();ctx.globalAlpha=a*(L3?.35:.16);const vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(255,209,102,0)');vg.addColorStop(1,cc);ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=a;ctx.translate(W/2,H*.32);const s3=L3?sc2:.85+.15*sc2;ctx.scale(s3,s3);ctx.textAlign='center';ctx.shadowColor='#ffb347';ctx.shadowBlur=24;ctx.shadowColor=cc;ctx.fillStyle=cc;ctx.font=`700 ${L3?46:32}px "Chakra Petch",sans-serif`;ctx.fillText(L.title,0,0);ctx.shadowBlur=0;ctx.fillStyle='#fff3c4';ctx.font='600 15px "Chakra Petch",sans-serif';if(L.sub)ctx.fillText(L.sub,0,L3?26:22);ctx.restore()}
 const x0=12,y0=10,cb=hudCard(x0,y0,s,P);{let fy=cb+8;for(const id of['brief','bossT']){const el=$(id);if(el&&el.classList.contains('show')&&isTouch){const r=el.getBoundingClientRect();fy=Math.max(fy,r.bottom+6)}}drawFeed(x0,fy)}
 ctx.textAlign='center';ctx.fillStyle='#f1ecff';ctx.font='700 17px "Pixelify Sans","Chakra Petch",sans-serif';ctx.fillText(hudTop(),W/2,y0+22,W*.4);
 if(S.f.fluxo){const N=P.fluxN,sw=14,gx=W/2-(N*(sw+3))/2;for(let i=0;i<N;i++){ctx.fillStyle=G.fluxT>0?'#22e6ff':i<G.flux?'#22e6ff':'#ffffff22';ctx.fillRect(gx+i*(sw+3),y0+34,sw,6)}
  ctx.font='600 12px "Chakra Petch",sans-serif';ctx.fillStyle=G.fluxT>0||G.flux>=N?'#22e6ff':'#a199bd';ctx.fillText(G.fluxT>0?`FLUXO ${G.fluxT.toFixed(1)} s · ×${fmtV(P.fluxMult)}`:G.flux>=N?(isTouch?'Fluxo pronto: toque FLUXO':'Fluxo pronto: aperte R'):'Fluxo',W/2,y0+54)}
 const bandOn=drawBand(y0+76);if(!SH.on&&warnIn<=8&&warnIn>0){ctx.textAlign='center';ctx.fillStyle='#ff5a4f';ctx.font='700 15px "Pixelify Sans","Chakra Petch",sans-serif';ctx.fillText(`CHUVA DE METEOROS EM ${Math.ceil(warnIn)} s`,W/2,y0+(bandOn?102:76))}
 else if(SH.on){ctx.textAlign='center';ctx.fillStyle='#ff5a4f';ctx.font='700 14px "Chakra Petch",sans-serif';ctx.fillText('CHUVA DE METEOROS · duração imprevisível',W/2,y0+(bandOn?102:76))}
 {const act=G.pirates.filter(q=>!q.flee&&!q.toll).length;ctx.font='700 14px "Chakra Petch",sans-serif';ctx.fillStyle='#ff5a4f';if(G.pending)ctx.fillText(`ONDA ${G.pendingN} EM ${Math.ceil(G.waveWarn)} s · ${waveDesc(G.pending)}`,W/2,y0+(bandOn?112:90),W*.5);else if(act)ctx.fillText(`ONDA ${G.curN} · ${act} pirata${act>1?'s':''}`,W/2,y0+(bandOn?112:90))}
}
// Minimapa e setas para doca, destino da encomenda, comerciante e piratas fora da tela.
function drawMinimap(s,P){
 const d=C.dock,rg=regAt(s.x);
 const big=isTouch&&G.bigMap>0;if(!isTouch||big){const VW=Math.min(C.WW,C.WH*1.45),vx=Math.max(0,Math.min(C.WW-VW,s.x-VW/2)),mw=big?Math.min(W*.5,H*.62*1.45):150,mh=mw*C.WH/VW,mx=big?(W-mw)/2-60:W-44-24-mw,my=10,k=mw/VW,X=x=>mx+(x-vx)*k,Y=y=>my+y*k;G.mm=[mx,my,mw,mh];if(big){ctx.fillStyle='#0a0812aa';ctx.fillRect(0,0,W,H)}ctx.fillStyle='#120f1dcc';ctx.fillRect(mx,my,mw,mh);ctx.strokeStyle='#ffffff30';ctx.lineWidth=1;ctx.strokeRect(mx,my,mw,mh);
 /* janela em volta da nave: blocos pelo progresso, fronteiras de trecho, corpos carregados */
 ctx.save();ctx.beginPath();ctx.rect(mx,my,mw,mh);ctx.clip();for(let cx=Math.floor(vx/BS);cx<Math.ceil((vx+VW)/BS);cx++)for(let cy=0;cy<BT.ny;cy++){const p=BT.p[cx+','+cy];if(p==null)continue;ctx.fillStyle=p>=1?'#22e6ff26':`rgba(255,255,255,${.03+.07*p})`;ctx.fillRect(X(cx*BS)+.5,Y(cy*BS)+.5,BS*k-1,BS*k-1)}
 ctx.strokeStyle='#ffffff55';ctx.setLineDash([3,3]);for(let i=1;i<regN();i++){const x=i*BT.rw*BS;if(x>vx&&x<vx+VW){ctx.beginPath();ctx.moveTo(X(x),my);ctx.lineTo(X(x),my+mh);ctx.stroke()}}ctx.setLineDash([]);
 for(const b of G.bodies){const bx=b.mat==='box'&&P.mapB,col=P.mapO&&b.rev&&b.mat!=='box';ctx.fillStyle=b.hk?'#ffffff':b.pk?PKM.c:bx?'#ffd166':col?MATS[b.mat].c:'#6e665d';const r=bx||b.pk?5:Math.max(1,b.R*k);ctx.fillRect(X(b.x)-r/2,Y(b.y)-r/2,r,r)}sgRadar(s,VW,(x,y)=>[X(x),Y(y)],3);mcRadar(s,VW,(x,y)=>[X(x),Y(y)],3);ctx.restore();
 {const w=matW(richD(s.x,s.y),false);ctx.textAlign='right';ctx.font='600 12px "Chakra Petch",sans-serif';ctx.fillStyle=rg.rich===2?'#ff5fd2':rg.rich?'#c3a6ff':'#a199bd';const inT=isTouch,y1=inT?my+mh-19:my+mh+16,y2=inT?my+mh-6:my+mh+32,xr=inT?mx+mw-5:mx+mw;if(inT){ctx.font='600 10px "Chakra Petch",sans-serif';const fc=ctx.fillStyle;ctx.fillStyle='#0a0812cc';ctx.fillRect(mx+1,my+mh-30,mw-2,29);ctx.fillStyle=fc}ctx.fillText(`Trecho ${rg.i+1} · Irídio ${Math.round(w[2])}% · Cristal ${Math.round(w[3])}%`,xr,y1,mw-8);ctx.fillStyle=rg.per?'#ff5a4fcc':'#7fe08acc';ctx.fillText(`${PERN[rg.per]} · ${METN[rg.met]}${trTxt(rg.i)}`,xr,y2,mw-8)}
 ctx.save();ctx.beginPath();ctx.rect(mx,my,mw,mh);ctx.clip();ctx.fillStyle='#22e6ff';for(const q of BT.docks)ctx.fillRect(X(q.x)-3,Y(q.y)-3,6,6);ctx.fillStyle='#7fd8ff';for(const d of G.cour)if(d.st)ctx.fillRect(X(d.x)-2,Y(d.y)-2,4,4);if(P.mapE)for(const p of G.pirates){ctx.fillStyle=PT[p.t].col;const q=p.t==='boss'?6:4;ctx.fillRect(X(p.x)-q/2,Y(p.y)-q/2,q,q)}
 ctx.fillStyle='#ffffff';ctx.fillRect(X(s.x)-2,Y(s.y)-2,4,4);ctx.strokeStyle='#ffffff50';ctx.strokeRect(X(cam.x-W/2/VS),Y(cam.y-H/2/VS),W/VS*k,H/VS*k);ctx.restore();if(big){ctx.fillStyle='#a199bd';ctx.font='600 12px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText('Arredores · mapa completo na doca ou na pausa · toque para fechar',W/2,my+mh+18)}}else drawRadar(s,d);
 if(!s.dead&&!G.inDock){const lowF=s.fuel/P.fuelMax<.25;edgeArrow(d.x,d.y,lowF?((G.t*4|0)%2?'#ff8a3d':'#ffb000'):'#22e6ff','DOCA')}for(const b of G.bodies)if(b.lucky&&!b.hk)edgeArrow(b.x,b.y,'#ffd166','BAÚ');if(mcSeen()&&!s.dead&&Math.hypot(BT.mc.x-s.x,BT.mc.y-s.y)<3000)edgeArrow(BT.mc.x,BT.mc.y,MCC,'COMERCIANTE');if(!(G.storm>0))for(const p of G.pirates)if(!p.flee&&!p.gone)edgeArrow(p.x,p.y,PT[p.t].col,PT[p.t].n.toUpperCase());for(const m of G.missiles)if(Math.hypot(m.x-s.x,m.y-s.y)<900)edgeArrow(m.x,m.y,'#ff3355','MÍSSIL');encArrow(s);
}
// Joystick e botão de mira no toque.
function drawTouch(){
 const j=inp.joy;if(j){ctx.strokeStyle='#ffffff40';ctx.lineWidth=2;ctx.beginPath();ctx.arc(j.ox,j.oy,55,0,7);ctx.stroke();const dx=j.cx-j.ox,dy=j.cy-j.oy,dd=Math.hypot(dx,dy),c=Math.min(1,55/(dd||1));ctx.fillStyle='#22e6ff66';ctx.beginPath();ctx.arc(j.ox+dx*c,j.oy+dy*c,22,0,7);ctx.fill()}
 else if(isTouch&&mode==='play'){ctx.fillStyle='#ffffff14';ctx.beginPath();ctx.arc(110,H-110,55,0,7);ctx.fill();ctx.fillStyle='#ffffff50';ctx.font='12px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText('pilotar',110,H-106)}
 if(isTouch&&mode==='play'){const a=inp.aim&&inp.aim.fixed?inp.aim:null,on=!!a;ctx.fillStyle=on?'#ffe9a822':'#120f1db3';ctx.strokeStyle=on?'#ffe9a8':'#ffe9a866';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(STK.x,STK.y,STK.r,0,7);ctx.fill();ctx.stroke();
  let kx=STK.x,ky=STK.y;if(a){const dx=a.cx-STK.x,dy=a.cy-STK.y,d=Math.hypot(dx,dy),c=Math.min(1,STK.r*.7/(d||1));kx+=dx*c;ky+=dy*c}
  ctx.fillStyle=on?'#ffe9a8':'#ffe9a855';ctx.beginPath();ctx.arc(kx,ky,STK.r*.38,0,7);ctx.fill();ctx.strokeStyle=on?'#120f1d':'#120f1daa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(kx,ky,STK.r*.18,0,7);ctx.moveTo(kx-STK.r*.3,ky);ctx.lineTo(kx+STK.r*.3,ky);ctx.moveTo(kx,ky-STK.r*.3);ctx.lineTo(kx,ky+STK.r*.3);ctx.stroke();
  if(!on){ctx.fillStyle='#ffe9a8aa';ctx.font='700 11px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText(G.P.ram?'INVESTIR':G.P.beam?'LASER':G.P.pulse?'PULSO':G.P.ms?'MÍSSEIS':G.P.harp?'ARPÃO':'ATIRAR',STK.x,STK.y+STK.r+14)}}
}
// Dicas de controle e botões em HTML (socorro, reparo, anúncio, ancorar ou negociar).
function syncHud(s){
 drawCoach();
 $('bSos').style.display=mode==='play'&&!s.dead&&!G.inDock&&s.fuel<=0?'block':'none';if(s.fuel<=0&&!G.inDock){const tc=towCost(s.x,s.y);if(G._tc!==tc){G._tc=tc;$('bSos').textContent=tc?`Socorro: voltar à doca (−${fmt(tc)} cr)`:'Socorro: voltar à doca'}}$('bRep').style.display='none';const cd2=mode==='play'&&(G.inDock||G.inMc)&&!s.dead,bd=$('bDock');bd.style.display=cd2?'flex':'none';if(cd2)dockBtn(bd,s);fluxBtn(s)
}
/* botão FLUXO: só mexe no DOM quando o estado muda (oculto, carregando, pronto, ativo) */
function fluxBtn(s){const P=G.P,on=S.f.fluxo&&mode==='play'&&!s.dead,st=!on?'off':G.fluxT>0?'act':G.flux>=P.fluxN?'rdy':'dim',k=st==='dim'?Math.round(G.flux/P.fluxN*20)/20:1,key=st+k;if(G._fxs===key)return;G._fxs=key;
 const b=$('bFlux');b.classList.remove('off','act','rdy','dim');b.classList.add(st);b.style.setProperty('--k',k)}

