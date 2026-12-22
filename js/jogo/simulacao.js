// Simulação de um passo da partida (step), dividida em etapas, e partículas (fx).
// Expõe: step, stepShip, stepBodies, stepContact, stepDock, stepShots, stepPirates, stepEnemyFire,
//   stepMeteors, fx
function step(dt,I){const s=G.ship,P=G.P,B=G.bodies;G.t+=dt;G.dtL=dt;s.touch=false;s.thr=0;s.brk=false;
 if(s.dead>0){s.dead-=dt;if(s.dead<=0)Object.assign(s,{x:C.dock.x,y:C.dock.y,vx:0,vy:0,fuel:P.fuelMax,hull:Math.round(P.hullMax*.4),dead:0})}
 stepShip(dt,I,s,P,B);stepBodies(dt,P,B);stepContact(dt,s,P,B);stepDock(dt,s,P);stepMc(dt,s);stepCollect(dt,s,P,B);stepSecrets(dt,s);stepEnc(dt,s);stepTraits(dt,s);stepShots(dt,I,s,P,B);stepPirates(dt,s,P);stepEnemyFire(dt,s,P,B);stepMeteors(dt,s,B);stepWorld(dt)}
// Nave: propulsão, freio, gravidade, limites do mapa e tração do cabo.
function stepShip(dt,I,s,P,B){
 const cm=cargoM();
 if(!s.dead){
  if(I.m>.05&&s.fuel>0){const acc=P.thrust*100/(100+cm*P.cargoK);s.vx+=I.x*acc*dt;s.vy+=I.y*acc*dt;s.fuel=Math.max(0,s.fuel-C.thrustCost*I.m*dt*(G.fuelK||1));s.thr=I.m;G.moveT+=dt;
   const ta=Math.atan2(I.y,I.x);let da=ta-s.ang;da=Math.atan2(Math.sin(da),Math.cos(da));s.ang+=da*Math.min(1,dt*12)}
  const sp=Math.hypot(s.vx,s.vy);
  if((I.brake||(S.autoBrake&&I.m<=.05&&sp>5))&&s.fuel>0&&sp>1){const dv=Math.min(sp,C.brakeDec*dt);s.vx-=s.vx/sp*dv;s.vy-=s.vy/sp*dv;s.fuel=Math.max(0,s.fuel-P.brakeCost*dt*(G.fuelK||1));s.brk=true}
  if(S.gravity)for(const b of B){if(b.m<140)continue;const dx=b.x-s.x,dy=b.y-s.y,d2=dx*dx+dy*dy;if(d2>202500)continue;const a=2200*b.m/(d2+3000),d=Math.sqrt(d2);s.vx+=dx/d*a*dt;s.vy+=dy/d*a*dt}
  const sp2=Math.hypot(s.vx,s.vy);if(sp2>C.maxV){s.vx*=C.maxV/sp2;s.vy*=C.maxV/sp2}
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.x<20||s.x>C.WW-20){s.vx*=-.5;s.x=Math.max(20,Math.min(C.WW-20,s.x))}if(s.y<20||s.y>C.WH-20){s.vy*=-.5;s.y=Math.max(20,Math.min(C.WH-20,s.y))}
  for(const h of G.hooked.slice()){if(h.reel)h.reel=Math.max(0,h.reel-P.reel*dt);const A=s,am=A===s?C.shipM:A.m,dx=h.x-A.x,dy=h.y-A.y,d=Math.hypot(dx,dy)||1,L=Math.max((A===s?55:A.cr+25)+h.cr,h.reel||0),ext=d-L;if(ext<=0)continue;
   if(ext>P.ropeX&&!G.noCrack){detach(h);band('CABO ROMPEU','#ff5a4f',1.6,true);sfx('cabo_rompe')||snd(200,.15,'square',.05,-150);continue}
   const nx=dx/d,ny=dy/d,rel=(h.vx-A.vx)*nx+(h.vy-A.vy)*ny,f=18*ext+5*rel;if(f<=0)continue;const tot=am+h.m;
   h.vx-=nx*f*(am/tot)*dt;h.vy-=ny*f*(am/tot)*dt;A.vx+=nx*f*(h.m/tot)*dt;A.vy+=ny*f*(h.m/tot)*dt}}
}
// Asteroides: movimento, deriva amortecida, bordas, afastamento da doca e colisões entre eles.
function stepBodies(dt,P,B){const dk=1-S.r.drift/100*dt;
 for(const b of B){if(!b.hk&&!(b.thrown>0)){b.vx*=dk;b.vy*=dk}b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.va*dt;if(b.cc>0)b.cc-=dt;
  if(b.x<b.cr||b.x>C.WW-b.cr){b.vx*=-.6;b.x=Math.max(b.cr,Math.min(C.WW-b.cr,b.x))}if(b.y<b.cr||b.y>C.WH-b.cr){b.vy*=-.6;b.y=Math.max(b.cr,Math.min(C.WH-b.cr,b.y))}
  if(!b.hk&&!(b.thrown>0&&S.f.throw)&&!(G.t-(b.trk||-9)<.2)){const dx=b.x-C.dock.x,dy=b.y-C.dock.y,d=Math.hypot(dx,dy)||1,lim=C.dock.r+b.cr+20;if(d<lim){b.x=C.dock.x+dx/d*lim;b.y=C.dock.y+dy/d*lim;b.vx+=dx/d*10;b.vy+=dy/d*10}}}
 B.sort((u,w)=>u.x-w.x);let mcr=0;for(const b of B)if(b.cr>mcr)mcr=b.cr;
 for(let i=0;i<B.length;i++){const a=B[i];for(let j=i+1;j<B.length;j++){const b=B[j],rr=a.cr+b.cr,dx=b.x-a.x;if(dx>a.cr+mcr)break;if(dx>rr||dx<-rr)continue;const dy=b.y-a.y;if(dy>rr||dy<-rr)continue;const d2=dx*dx+dy*dy;if(d2>=rr*rr)continue;
  const d=Math.sqrt(d2)||1,nx=dx/d,ny=dy/d,pen=rr-d,im=1/a.m+1/b.m;a.x-=nx*pen*(1/a.m)/im;a.y-=ny*pen*(1/a.m)/im;b.x+=nx*pen*(1/b.m)/im;b.y+=ny*pen*(1/b.m)/im;
  const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<0){const jj=-1.3*vn/im;a.vx-=jj*nx/a.m;a.vy-=jj*ny/a.m;b.vx+=jj*nx/b.m;b.vy+=jj*ny/b.m;
   const ev=-vn*(a.hk&&b.hk&&S.f.damp&&P.damp?1-S.r.dampK/100:1);if(ev>P.crackV&&G.fluxT<=0){if(a.hk)crack(a);if(b.hk)crack(b)}
   if(S.f.kin&&-vn>120){const th=a.thrown>0?a:b.thrown>0?b:null,tg=th===a?b:a;if(th&&!tg.hk&&tg.mat!=='box'){tg.hp-=kinetic(th,-vn);burst(tg.x,tg.y,8,'#9ff6ff',120,.35,2);if(tg.hp<=0){G.stats.kinBreaks++;floatT(tg.x,tg.y-tg.R,'QUEBRA CINÉTICA','#9ff6ff');if(G.fluxT<=0)G.flux=Math.min(P.fluxN,G.flux+1);shatter(tg,false)}}}}}}
}
// Nave contra asteroides (impacto, investida), nanorrobôs coletores e morte.
function stepContact(dt,s,P,B){
 if(!s.dead)for(const b of B){const dx=b.x-s.x,dy=b.y-s.y,rr=C.shipR+b.cr;if(Math.abs(dx)>rr||Math.abs(dy)>rr)continue;const d2=dx*dx+dy*dy;if(d2>=rr*rr)continue;
  const d=Math.sqrt(d2)||1,nx=dx/d,ny=dy/d,pen=rr-d;if(!b.hk)s.touch=true;const tot=C.shipM+b.m;s.x-=nx*pen*b.m/tot;s.y-=ny*pen*b.m/tot;b.x+=nx*pen*C.shipM/tot;b.y+=ny*pen*C.shipM/tot;
  const vn=(b.vx-s.vx)*nx+(b.vy-s.vy)*ny;if(vn<0){const im=1/C.shipM+1/b.m,jj=-1.4*vn/im,svx=s.vx,svy=s.vy;s.vx-=jj*nx/C.shipM;s.vy-=jj*ny/C.shipM;b.vx+=jj*nx/b.m;b.vy+=jj*ny/b.m;
   const front=P.ram&&(Math.cos(s.ang)*nx+Math.sin(s.ang)*ny)>=Math.cos(P.prowA);
   if(front&&!b.hk){if(b.mat!=='box'&&-vn>P.ramMin)ram(b,-vn,svx,svy)}else if(!b.hk&&-vn>110){hurt((-vn-110)*.15);G.shake=Math.min(12,G.shake+(-vn-110)*.05);sfx('impacto')||snd(120,.1,'square',.05,-50);buzz(40)}}}
 if(P.magnet&&!s.dead){const mth=magM(P.magnet),mr=magR(P.magnet),acc=140+50*P.magnet;for(const b of B.slice()){if(b.hk||b.sg||b.m>mth||b.mat==='box'||b.thrown>0)continue;if(G.binT+b.m>binCap()&&!nanoSend()){if((G.nanoFull||0)<G.t&&Math.hypot(s.x-b.x,s.y-b.y)<mr){G.nanoFull=G.t+4;floatT(s.x,s.y-36,'Compartimento dos nanorrobôs cheio: descarregue na doca','#7fd8ff')}continue}const dx=s.x-b.x,dy=s.y-b.y,d=Math.hypot(dx,dy);if(d>mr)continue;b.mg=G.t;b.vx+=dx/d*acc*dt;b.vy+=dy/d*acc*dt;if(d<C.shipR+b.cr+4){b.rev=true;gAdd(G.bin,gainOf(b),1-S.r.nanoPen/100);G.binT+=b.m;floatT(b.x,b.y,'+nano','#7fd8ff');G.bodies.splice(G.bodies.indexOf(b),1);magCollect(b)}}}
 if(!s.dead&&s.hull<=0)killShip();
}
// Doca: reabastecimento, entrega, descarga dos nanorrobôs e alerta de combustível.
function stepDock(dt,s,P){
 G.inDock=!s.dead&&Math.hypot(s.x-C.dock.x,s.y-C.dock.y)<C.dock.r;
 if(G.inDock){if(s.fuel<P.fuelMax){s.fuel=Math.min(P.fuelMax,s.fuel+90*dt);G.refuelT=.3}if(G.hooked.some(encHere)){const hadBox=G.hooked.some(h=>h.mat==='box'&&!h.pk);deliver();if(hadBox)feedP('Contêiner na doca: ancore para abrir','#ffd166')}else if(G.hooked.length)encWarn()}
 G.unloading=false;if(G.inDock&&G.binT>0){if(Math.hypot(s.vx,s.vy)<40){G.unloading=true;const t=Math.min(G.binT,S.r.nanoRate*dt),g=gAdd({},G.bin,t/G.binT);gAdd(G.bin,g,-1);G.binT-=t;credit(g,'nano');gAdd(G.unAcc,g);if(Math.random()<.4){const a=rnd(0,6.28);G.parts.push({x:s.x+Math.cos(a)*12,y:s.y+Math.sin(a)*12,vx:Math.cos(a)*rnd(60,120),vy:Math.sin(a)*rnd(60,120),life:.6,max:.6,c:'#7fd8ff',s:2.6})}
   if(G.binT<=.001){G.bin={};G.binT=0;floatT(s.x,s.y-40,`Nano descarregado: ${gTxt(G.unAcc)}`,'#7fd8ff');sfx('nano_descarga')||snd(880,.12,'triangle',.05,300);buzz(20);G.unAcc={}}}}
 {const fr=s.fuel/P.fuelMax,lv=s.dead||G.inDock?0:fr<=0?3:fr<.1?2:fr<.25?1:0;if(lv>(G.fuelLv||0)){if(lv===1){feedP('Combustível baixo: volte à doca','#ffb000');buzz([60,60,60])}else if(lv===2){band('COMBUSTÍVEL CRÍTICO','#ff5a4f',2,true);buzz([90,50,90,50,90])}else{buzz(250)}}G.fuelLv=lv;
  if(lv&&lv<3){G.fuelBeep=(G.fuelBeep||0)-dt;if(G.fuelBeep<=0){G.fuelBeep=lv===2?1.1:2.4;if(!sfx(lv===2?'combustivel2':'combustivel1')){snd(lv===2?660:520,.09,'square',.035);setTimeout(()=>snd(lv===2?440:390,.09,'square',.035),110)}}}}
}
// Tiros do jogador e dos drones, escudo, investida e peças arremessadas.
function stepShots(dt,I,s,P,B){
 G.aim.x=I.ax;G.aim.y=I.ay;G.aim.on=!!(I.ax||I.ay);
 if(G.fireCd>0)G.fireCd-=dt;
 if(P.beam){if(I.fire&&!s.dead&&!(G.solarT>0)&&(I.ax||I.ay))beamStep(dt,I.ax,I.ay)}else if(I.fire&&!s.dead&&!(G.solarT>0)&&G.fireCd<=0&&(I.ax||I.ay)){if(fire(I.ax,I.ay)!==false)G.fireCd=1/P.rate}
 if(G.dashT>0){G.dashT-=dt;if(Math.random()<.6)G.parts.push({x:s.x-Math.cos(s.ang)*12,y:s.y-Math.sin(s.ang)*12,vx:rnd(-30,30),vy:rnd(-30,30),life:.35,max:.35,c:'#7fe08a',s:3})}
 if(G.pulses.length){for(const q of G.pulses)q.life-=dt;G.pulses=G.pulses.filter(q=>q.life>0)}
 if(G.shieldRegen&&G.t-G.lastHurt>3&&G.shield<G.shieldMax&&!(G.solarT>0))G.shield=Math.min(G.shieldMax,G.shield+G.shieldRegen*dt);
 if(G.drones&&!s.dead){G.droneCd-=dt;if(G.droneCd<=0){G.droneCd=.9/(G.drones*G.droneRate);const k=G.dn=((G.dn|0)+1)%G.drones,dp=dronePos(k);let best=null,bd=320;
   const cand=(x,y)=>{const d=Math.hypot(x-dp[0],y-dp[1]);if(d<bd){bd=d;best=[x,y]}};for(const q of G.pirates)if(!q.gone&&!q.flee)cand(q.x,q.y);for(const m of G.missiles)cand(m.x,m.y);for(const m of G.meteors)cand(m.x,m.y);
   if(best){const dx=best[0]-dp[0],dy=best[1]-dp[1],d=Math.hypot(dx,dy)||1;G.shots.push({x:dp[0],y:dp[1],vx:dx/d*C.shotV,vy:dy/d*C.shotV,life:.55,drone:true});sfx('tiro_drone')||snd(1500,.02,'square',.008,-600)}}}
 for(const sh of G.shots){if(sh.ms)msSteer(sh,dt);sh.x+=sh.vx*dt;sh.y+=sh.vy*dt;sh.life-=dt;if(sh.life<=0){sh.dead=true;if(!sh.drone)G.missSince++;continue}
  let hit=false;for(const mt of G.meteors){if(mt.life>0&&Math.hypot(sh.x-mt.x,sh.y-mt.y)<mt.r+4){hit=true;mt.hp-=P.dmg*critRoll(sh);burst(sh.x,sh.y,4,'#ffcf7a',90,.25,2);if(mt.hp<=0){mt.life=0;metBreak(mt,true)}break}}
  if(!hit)for(const m of G.missiles){if(!m.dead&&Math.hypot(sh.x-m.x,sh.y-m.y)<10){m.dead=true;boom(m.x,m.y,m.dmg*.6,60);hit=true;break}}
  if(!hit)for(const pq of G.pirates){if(!pq.gone&&Math.hypot(sh.x-pq.x,sh.y-pq.y)<pq.r+4){hitPirate(pq,critRoll(sh));hit=true;break}}
  if(!hit)for(const b of B){if(b.hk||(b.mat==='box'&&!sh.hp)||b.id===sh.last)continue;if(Math.abs(sh.x-b.x)>b.R||Math.abs(sh.y-b.y)>b.R)continue;if(inPoly(b,sh.x,sh.y)){hit=true;if(sh.hp&&harpHook(b))break;if(b.mat==='box')break;const cm=critRoll(sh);b.hp-=P.dmg*cm;if(P.splash)splash(sh.x,sh.y,P.dmg*cm*.5,b);b.vx+=sh.vx/C.shotV*12/Math.sqrt(b.m);b.vy+=sh.vy/C.shotV*12/Math.sqrt(b.m);burst(sh.x,sh.y,3,'#ffe9a8',80,.25,2);if(b.hp<=0)shatter(b,cm>1);if(sh.pierce>0){sh.pierce--;sh.last=b.id;sh.cr=null;hit='pierce'}break}}
  if(hit){if(hit!=='pierce')sh.dead=true;if(!sh.drone)G.stats.hits++}}
 if(G.shots.some(q=>q.dead))G.shots=G.shots.filter(q=>!q.dead);
 for(const b of B.slice()){if(!(b.thrown>0))continue;b.thrown-=dt;const sp=Math.hypot(b.vx,b.vy);if(sp<70)b.thrown=0;
  if(S.f.throw&&dockD(b.x,b.y)<C.dock.r+b.cr*.5&&encHere(b)){throwDeliver(b);continue}
  if(S.f.kin)for(const pq of G.pirates){if(pq.gone||Math.hypot(pq.x-b.x,pq.y-b.y)>pq.r+b.cr)continue;const rv=Math.hypot(b.vx-pq.vx,b.vy-pq.vy),dm=kinetic(b,rv)/G.P.dmg;const was=pq.hp;hitPirate(pq,dm);b.vx*=.4;b.vy*=.4;b.thrown=0;floatT(pq.x,pq.y-pq.r-10,`Impacto −${Math.round(dm*G.P.dmg)}`,'#9ff6ff');if(pq.gone&&was>0){G.stats.kinKills++;const T=PT[pq.t],extra=Math.round(T.bounty*(1+.1*(pq.n-1)));G.credits+=extra;G.stats.bounty+=extra;floatT(pq.x,pq.y-pq.r-30,`ABATE CINÉTICO +${extra} cr`,'#9ff6ff')}break}}
}
// Ondas (só em trecho com perigo; nunca perto da doca nem do comerciante) e comportamento dos piratas (perseguição, laser, mísseis, corte do cabo).
function stepPirates(dt,s,P){
 const cm2=cargoM(),sd=dockD(s.x,s.y),rg=regAt(s.x),z=1+rg.per,safe=sd<C.dock.r*4||!rg.per||mcNear(s,4);
 const pirOk=(pp,cc)=>pp===2||(pp===1&&cc>.3*P.cap);
 if(G.waveCd>0)G.waveCd-=dt;
 const active=G.pirates.filter(q=>!q.flee&&!q.gone&&!q.toll).length;
 if(!s.dead&&!safe&&!G.pending&&G.waveCd<=0&&active===0&&pirOk(rg.per,cm2)){const n=Math.min(G.wave+1,2+rg.i+2*rg.per);G.pending=waveComp(n,z);G.pendingN=n;G.waveWarn=5;buzz(40);if(!sfx('alerta_onda')){snd(880,.15,'square',.05);setTimeout(()=>snd(880,.15,'square',.05),220);setTimeout(()=>snd(660,.25,'square',.05),440)}}
 if(G.pending){G.waveWarn-=dt;if(G.waveWarn<=0){if(!s.dead&&!safe){spawnWave();G.wave++;G.waveCd=z===3?8:12}else{G.pending=null;G.waveCd=3}}}
 for(const p of G.pirates){if(p.gone)continue;const T=PT[p.t];p.life+=dt;if(p.hcd>0)p.hcd-=dt;p.gcd-=dt;p.mcd-=dt;
  if(!p.flee&&!p.toll&&(s.dead||safe||p.life>50||(p.t==='scout'&&p.hits>=3))){p.flee=true;p.lz=0}
  const dxs=s.x-p.x,dys=s.y-p.y,ds=Math.hypot(dxs,dys)||1;let tx,ty,spd=p.spd;
  if(p.flee){tx=p.x-dxs/ds*200;ty=p.y-dys/ds*200;spd=Math.max(300,p.spd);if(ds>1500)p.gone=true}
  else if(p.toll&&p.ts!=='fight'){p.ga+=dt*.35;const back=Math.hypot(p.px-p.x,p.py-p.y)>60;tx=p.px+(back?0:Math.cos(p.ga)*40);ty=p.py+(back?0:Math.sin(p.ga)*40);spd=back?p.spd*1.4:28;p.lz=0}
  else if(p.t==='scout'){
   if(G.hooked.length){const h=G.hooked[0];tx=(s.x+h.x)/2;ty=(s.y+h.y)/2;let near=null;for(const hh of G.hooked)if(distSeg(p.x,p.y,[s.x,s.y],[hh.x,hh.y])<26){near=hh;break}
    if(near){p.cut+=dt;if(p.cut>1.2){detach(near);band('PIRATAS CORTARAM O CABO','#ff5a4f',1.8,true);sfx('cabo_cortado')||snd(160,.2,'sawtooth',.06,-100);p.cut=0}}else p.cut=Math.max(0,p.cut-dt)}
   else{tx=s.x;ty=s.y;p.cut=0}
   if(ds<460&&p.gcd<=0){efire(p,s.x+s.vx*.3,s.y+s.vy*.3,4*p.dmgK,430,.06);p.gcd=1.4}}
  else{const want=p.t==='laser'?300:p.t==='missile'?470:380,ox=-dys/ds,oy=dxs/ds;tx=s.x-dxs/ds*want+ox*140*p.side;ty=s.y-dys/ds*want+oy*140*p.side;
   if(p.t==='laser'){
    if(p.lz===0){p.lcd-=dt;if(p.lcd<=0&&ds<650){p.lz=1;p.lt=.9;const ax=s.x+s.vx*.25-p.x,ay=s.y+s.vy*.25-p.y,ad=Math.hypot(ax,ay)||1;p.ldx=ax/ad;p.ldy=ay/ad;sfx('laser_carga')||snd(300,.9,'sine',.025,500)}}
    if(p.lz){const bl=laserBlock(p);p.llen=bl?bl.d:(p.lz===2&&p.lblk?p.llen:720);if(p.lz===2&&bl&&!p.lblk){p.lblk=true;const b=bl.b;b.hp-=12*p.dmgK;burst(b.x,b.y,14,'#ffd0c8',160,.5,3);if(b.hk)crack(b);if(distSeg(s.x,s.y,[p.x,p.y],[p.x+p.ldx*720,p.y+p.ldy*720])<C.shipR+7){G.stats.dodges++;floatT(s.x,s.y-30,'DESVIO!','#9ff6ff');if(G.fluxT<=0)G.flux=Math.min(P.fluxN,G.flux+1)}if(b.hp<=0&&!b.hk){floatT(b.x,b.y-b.R,'O laser abriu o asteroide','#ffd0c8');shatter(b,false)}}}
    if(p.lz===1){p.lt-=dt;spd*=.3;if(p.lt<=0){p.lz=2;p.lt=.35;p.lhit=false;p.lblk=false;sfx('laser_dispara')||snd(180,.35,'sawtooth',.05,-60)}}
    else if(p.lz===2){p.lt-=dt;spd=0;if(!p.lhit&&!p.lblk&&!s.dead&&distSeg(s.x,s.y,[p.x,p.y],[p.x+p.ldx*p.llen,p.y+p.ldy*p.llen])<C.shipR+7){const v=Math.round(18*p.dmgK);hurt(v);p.lhit=true;G.shake=Math.min(14,G.shake+7);floatT(s.x,s.y-20,`−${v} casco`,'#ff5a4f');buzz(50)}if(p.lt<=0){p.lz=0;p.lcd=3}}}
   else if(p.t==='missile'){if(p.mcd<=0&&ds<850){mfire(p);p.mcd=4.5}}
   else{if(p.gcd<=0&&ds<600){for(let k=-2;k<=2;k++)efire(p,s.x,s.y,5*p.dmgK,400,k*.12);p.gcd=2}if(p.mcd<=0&&ds<850){mfire(p);mfire(p);p.mcd=5}}}
  const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy)||1;p.vx+=(dx/d*spd-p.vx)*2*dt;p.vy+=(dy/d*spd-p.vy)*2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(!s.dead&&p.hcd<=0&&P.ram&&Math.hypot(p.x-s.x,p.y-s.y)<C.shipR+p.r&&(Math.cos(s.ang)*(p.x-s.x)+Math.sin(s.ang)*(p.y-s.y))/(Math.hypot(p.x-s.x,p.y-s.y)||1)>=Math.cos(P.prowA)){const rv=Math.hypot(s.vx-p.vx,s.vy-p.vy),mu=Math.max(.5,rv/100)*(G.dashT>0?1.5:1);hitPirate(p,mu);p.hcd=.8;const dx2=p.x-s.x,dy2=p.y-s.y,d2=Math.hypot(dx2,dy2)||1;p.vx=dx2/d2*320;p.vy=dy2/d2*320;s.vx*=.6;s.vy*=.6;G.shake=8;floatT(p.x,p.y-p.r-8,`impacto −${Math.round(mu*P.dmg)}`,'#7fe08a');sfx('golpe')||snd(110,.12,'square',.06,-60);buzz(35)}
  if(!s.dead&&p.hcd<=0&&Math.hypot(p.x-s.x,p.y-s.y)<C.shipR+p.r){const dmg=Math.round((p.t==='scout'?10:6)*p.dmgK);hurt(dmg);p.hits++;p.hcd=.8;const dx2=p.x-s.x,dy2=p.y-s.y,d2=Math.hypot(dx2,dy2)||1;p.vx=dx2/d2*300;p.vy=dy2/d2*300;s.vx-=dx2/d2*60;s.vy-=dy2/d2*60;G.shake=7;floatT(s.x,s.y-20,`−${dmg} casco`,'#ff5a4f');sfx('dano')||snd(140,.08,'square',.05);buzz(40)}}
 if(G.pirates.some(q=>q.gone))G.pirates=G.pirates.filter(q=>!q.gone);
}
// Tiros e mísseis inimigos.
function stepEnemyFire(dt,s,P,B){
 for(const e of G.eshots){e.x+=e.vx*dt;e.y+=e.vy*dt;e.life-=dt;if(e.life<=0){e.dead=true;continue}
  if(!s.dead&&Math.hypot(e.x-s.x,e.y-s.y)<C.shipR+3){const v=Math.round(e.dmg);hurt(v);e.dead=true;G.shake=Math.min(12,G.shake+3);burst(e.x,e.y,5,'#ff5a4f',90,.3,2);sfx('dano',{v:.6})||snd(160,.05,'square',.04);continue}
  for(const b of B){if(Math.abs(e.x-b.x)>b.cr||Math.abs(e.y-b.y)>b.cr)continue;if(Math.hypot(e.x-b.x,e.y-b.y)<b.cr){e.dead=true;burst(e.x,e.y,3,'#ff9a8a',60,.25,2);if(b.hk&&S.f.shieldc){G.stats.blocks++;burst(e.x,e.y,6,'#9ff6ff',90,.3,2);if((G.blkT|0)<G.t){G.blkT=G.t+.6;floatT(b.x,b.y-b.R,'Bloqueio','#9ff6ff')}}break}}}
 if(G.eshots.some(q=>q.dead))G.eshots=G.eshots.filter(q=>!q.dead);
 for(const m of G.missiles){m.life-=dt;if(!s.dead){const want=Math.atan2(s.y-m.y,s.x-m.x);let da=want-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.a+=Math.max(-2.3*dt,Math.min(2.3*dt,da))}
  const sp=Math.min(250,m.sp+=120*dt);m.x+=Math.cos(m.a)*sp*dt;m.y+=Math.sin(m.a)*sp*dt;
  if(m.life<=0){m.dead=true;boom(m.x,m.y,m.dmg*.5,50);continue}
  if(!s.dead&&Math.hypot(m.x-s.x,m.y-s.y)<C.shipR+8){m.dead=true;boom(m.x,m.y,m.dmg,75);continue}
  for(const b of B){if(Math.abs(m.x-b.x)>b.cr||Math.abs(m.y-b.y)>b.cr)continue;if(Math.hypot(m.x-b.x,m.y-b.y)<b.cr){m.dead=true;const perf=b.hk&&S.f.shieldc&&!s.dead&&Math.hypot(m.x-s.x,m.y-s.y)<130;if(perf){boom(m.x,m.y,0,75,true);G.stats.perfect++;if(G.fluxT<=0)G.flux=Math.min(P.fluxN,G.flux+1);floatT(b.x,b.y-b.R-10,'BLOQUEIO PERFEITO','#9ff6ff');sfx('bloqueio')||snd(1200,.15,'triangle',.06,500);buzz(40)}else boom(m.x,m.y,m.dmg,75);break}}}
 if(G.missiles.some(q=>q.dead))G.missiles=G.missiles.filter(q=>!q.dead);
}
// Chuva de meteoros, conforme o trecho: 0 sem meteoros, 1 raros (chuvas com o dobro do intervalo, avulsos pela metade), 2 frequentes.
function stepMeteors(dt,s,B){
 const SH=G.sh,mt=regAt(s.x).met;
 if(!mt&&!SH.on)SH.next=Math.max(SH.next,G.t+10);
 if(!SH.on&&G.t>=SH.next){SH.on=true;SH.start=G.t;SH.end=G.t+shRnd(S.r.shDurMin,S.r.shDurMax);G.nextMet=0;G.stats.showers++;sfx('chuva_inicio')||snd(140,.6,'sawtooth',.05,-60);buzz([80,40,80])}
 if(SH.on&&(G.t>=SH.end||!mt)){SH.on=false;SH.next=G.t+shRnd(S.r.shGapMin,S.r.shGapMax)*(mt===1?2:1);feedP('A chuva de meteoros passou','#a199bd')}
 let spawnMet=false;if(mt&&SH.on){G.nextMet-=dt;if(G.nextMet<=0){const pr=(G.t-SH.start)/Math.max(1,SH.end-SH.start);G.nextMet=1.25-.85*Math.sin(Math.PI*Math.min(1,pr));spawnMet=true}}else if(mt&&Math.random()<S.r.metAmb/60*dt*(mt===1?.5:1))spawnMet=true;
 if(spawnMet){{const an=rnd(0,6.28),x=s.x+Math.cos(an)*700,y=s.y+Math.sin(an)*700,tx=s.x+rnd(-260,260),ty=s.y+rnd(-260,260),d=Math.hypot(tx-x,ty-y),v=rnd(300,440);G.meteors.push({x,y,vx:(tx-x)/d*v,vy:(ty-y)/d*v,r:rnd(9,16),life:5,hp:Math.random()<.5?1:2})}}
 for(const m of G.meteors){m.x+=m.vx*dt;m.y+=m.vy*dt;m.life-=dt;
  if(!s.dead&&Math.hypot(m.x-s.x,m.y-s.y)<C.shipR+m.r){hurt(18);G.shake=10;m.life=0;floatT(s.x,s.y-20,'−18 casco','#ff5a4f');sfx('meteoro')||snd(100,.15,'sawtooth',.06,-40);buzz(60);metBreak(m,false);continue}
  for(const b of B){if(Math.abs(m.x-b.x)>b.cr+m.r||Math.abs(m.y-b.y)>b.cr+m.r)continue;if(Math.hypot(m.x-b.x,m.y-b.y)<b.cr+m.r){if(b.hk&&G.fluxT<=0)crack(b);m.life=0;metBreak(m,false);break}}}
 G.meteors=G.meteors.filter(m=>m.life>0);
}
function fx(dt){const sh=G.ship;for(const q of G.parts){if(q.home){const dx=sh.x-q.x,dy=sh.y-q.y,d=Math.hypot(dx,dy);if(d<9||sh.dead){q.life=0;continue}q.sp=Math.min(900,q.sp*(1+3*dt));const k=Math.min(1,dt*9);q.vx+=(dx/d*q.sp-q.vx)*k;q.vy+=(dy/d*q.sp-q.vy)*k}else{q.vx*=.98;q.vy*=.98}q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt}
 if(G.P.magnet&&!sh.dead)for(const b of G.bodies)if(b.mg&&G.t-b.mg<.1&&Math.random()<.6){const a=rnd(0,6.28),r=b.R*rnd(.3,1);G.parts.push({x:b.x+Math.cos(a)*r,y:b.y+Math.sin(a)*r,vx:rnd(-20,20),vy:rnd(-20,20),life:1.2,max:1.2,c:b.rev?MATS[b.mat].c:'#9fdcff',s:3,home:true,sp:rnd(90,150)})}G.parts=G.parts.filter(q=>q.life>0);
 for(const t of G.texts){t.y-=30*dt;t.life-=dt}G.texts=G.texts.filter(t=>t.life>0);
 const s=G.ship;if(s.thr&&!s.dead&&Math.random()<.7)G.parts.push({x:s.x-Math.cos(s.ang)*12,y:s.y-Math.sin(s.ang)*12,vx:-Math.cos(s.ang)*120+rnd(-30,30),vy:-Math.sin(s.ang)*120+rnd(-30,30),life:.3,max:.3,c:trailC(),s:2.5});
 for(const m of G.missiles)if(Math.random()<.8)G.parts.push({x:m.x-Math.cos(m.a)*7,y:m.y-Math.sin(m.a)*7,vx:rnd(-20,20),vy:rnd(-20,20),life:.35,max:.35,c:'#ffb38a',s:2});
 if(s.brk&&!s.dead&&Math.random()<.5){const sp=Math.hypot(s.vx,s.vy)||1;G.parts.push({x:s.x+s.vx/sp*14,y:s.y+s.vy/sp*14,vx:s.vx/sp*90+rnd(-40,40),vy:s.vy/sp*90+rnd(-40,40),life:.25,max:.25,c:'#cfe8ff',s:2})}
 }

