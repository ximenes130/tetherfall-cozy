// Armas: tiro, arpão, feixe, pulso, investida, mísseis guiados, crítico, quebra de rochas e Fluxo (carga e ativação manual).
// Expõe: inPoly, dronePos, critRoll, splash, magCollect, fire, msMouse, msLock, msSteer, beamStep, pulseFire,
//   dashFire, ram, fire0, shatter, fluxGo, fluxTick
function inPoly(b,x,y){const q=toLocal(b,x,y),v=b.v;let pos=false,neg=false;for(let i=0;i<v.length;i++){const a=v[i],c=v[(i+1)%v.length],cr=(c[0]-a[0])*(q[1]-a[1])-(c[1]-a[1])*(q[0]-a[0]);if(cr>0)pos=true;else if(cr<0)neg=true;if(pos&&neg)return false}return true}
function dronePos(i){const s=G.ship,a=G.t*2.2+i*6.283/Math.max(1,G.drones);return[s.x+Math.cos(a)*36,s.y+Math.sin(a)*36]}
function critRoll(sh){if(!S.f.crit)return 1;if(sh.cr!=null)return sh.cr;const ch=(S.r.crit+(G.P.critB||0)+SORTE()*.1)/100;sh.cr=Math.random()<ch?S.r.critMult:1;if(sh.cr>1){burst(sh.x,sh.y,10,'#ffd166',170,.4,3);floatT(sh.x,sh.y-8,'CRÍTICO','#ffd166');sfx('critico')||snd(1760,.06,'triangle',.04,400);G.stats.crits++}return sh.cr}
function splash(x,y,dmg,skip){burst(x,y,12,'#ffb347',140,.35,2);for(const b of G.bodies.slice()){if(b===skip||b.hk||b.mat==='box'||b.hp<=0)continue;if(Math.hypot(b.x-x,b.y-y)<G.P.splash+b.cr*.5){b.hp-=dmg;if(b.hp<=0)shatter(b,false)}}for(const pq of G.pirates)if(!pq.gone&&Math.hypot(pq.x-x,pq.y-y)<G.P.splash+pq.r)hitPirate(pq,.5)}
function magCollect(b){const s=G.ship,c=MATS[b.mat].c;for(let i=0;i<14;i++){const a=rnd(0,6.28),r=b.R*rnd(.2,1.1),out=rnd(40,110);G.parts.push({x:b.x+Math.cos(a)*r,y:b.y+Math.sin(a)*r,vx:Math.cos(a)*out,vy:Math.sin(a)*out,life:1.2,max:1.2,c:i%3?c:'#bff4ff',s:3.4,home:true,sp:rnd(160,240)})}
 G.rings.push({x:s.x,y:s.y,r:6,life:.35,max:.35,c:'#7fd8ff'});if((G.magSnd||0)<G.t){G.magSnd=G.t+.12;sfx('ima')||snd(1250+Math.random()*250,.07,'sine',.035,500)}buzz(8)}
function fire(ax,ay){const s=G.ship,P=G.P;
 if(P.pulse){pulseFire(ax,ay);return}
 if(P.ram)return dashFire(ax,ay);
 if(P.ms){const n=P.msN,hx=Math.cos(s.ang),hy=Math.sin(s.ang);for(let i=0;i<n;i++){const a=s.ang+rnd(-.6,.6),dx=Math.cos(a),dy=Math.sin(a),v=rnd(230,320);G.shots.push({x:s.x+hx*14+dx*4,y:s.y+hy*14+dy*4,vx:dx*v+s.vx*.5,vy:dy*v+s.vy*.5,life:P.range/420*1.5,pierce:0,last:0,ms:true,rt:rnd(.04,.12),t0:G.t})}G.stats.shots++;sfx('missil')||snd(520,.08,'sawtooth',.025,-250);return}
 fire0(ax,ay)}
/* Vespa no desktop: mísseis preferem o alvo mais próximo do cursor */
const msMouse=()=>!isTouch&&inp.mouse&&G?s2w(inp.mouse.x,inp.mouse.y):null;
function msLock(){const mw=msMouse(),s=G.ship;if(!mw)return null;let best=null,bd=1e9;const R0=G.P.range*1.2,c=(x,y,r)=>{if(Math.hypot(x-s.x,y-s.y)>R0)return;const d=Math.hypot(x-mw[0],y-mw[1]);if(d<bd){bd=d;best={x,y,r}}};
 for(const q of G.pirates)if(!q.gone&&!q.flee)c(q.x,q.y,q.r);for(const m of G.missiles)if(!m.dead)c(m.x,m.y,10);for(const m of G.meteors)if(m.life>0)c(m.x,m.y,m.r);for(const b of G.bodies)if(!b.hk&&b.mat!=='box'&&b.mat!=='wreck')c(b.x,b.y,b.cr);return best}
function msSteer(sh,dt){const P=G.P;sh.rt-=dt;
 const alive=t=>t&&(t.k==='p'?!t.o.gone:t.k==='m'?!t.o.dead:t.k==='t'?t.o.life>0:(!t.o.hk&&G.bodies.includes(t.o)));
 if(sh.rt<=0||!alive(sh.tg)){sh.rt=.2;sh.tg=null;let bd=1e9;const sp0=Math.hypot(sh.vx,sh.vy)||1,fx=sh.vx/sp0,fy=sh.vy/sp0,R0=P.range,mw=msMouse();
  const cand=(x,y,k,o,w)=>{const dx=x-sh.x,dy=y-sh.y,d=Math.hypot(dx,dy)||1;if(d>R0||(dx*fx+dy*fy)/d<(mw||G.t-(sh.t0||0)<.35?-.3:.2))return;const sc=mw?Math.hypot(x-mw[0],y-mw[1]):d*w;if(sc<bd){bd=sc;sh.tg={k,o}}};
  for(const q of G.pirates)if(!q.gone&&!q.flee)cand(q.x,q.y,'p',q,.4);for(const m of G.missiles)if(!m.dead)cand(m.x,m.y,'m',m,.5);for(const m of G.meteors)if(m.life>0)cand(m.x,m.y,'t',m,.7);for(const b of G.bodies)if(!b.hk&&b.mat!=='box'&&b.mat!=='wreck')cand(b.x,b.y,'b',b,1)}
 const sp=Math.hypot(sh.vx,sh.vy)||1;let a=Math.atan2(sh.vy,sh.vx);
 if(sh.tg){const o=sh.tg.o,want=Math.atan2(o.y-sh.y,o.x-sh.x),da=Math.atan2(Math.sin(want-a),Math.cos(want-a)),mx=4.2*P.seek*dt;a+=Math.max(-mx,Math.min(mx,da))}
 const ns=Math.min(560,sp+700*dt);sh.vx=Math.cos(a)*ns;sh.vy=Math.sin(a)*ns;
 if(Math.random()<.2)G.parts.push({x:sh.x-Math.cos(a)*6,y:sh.y-Math.sin(a)*6,vx:rnd(-15,15),vy:rnd(-15,15),life:.25,max:.25,c:'#ffb347',s:2})}
function beamStep(dt,ax,ay){const s=G.ship,P=G.P,R0=P.range,a=[s.x,s.y],e=[s.x+ax*R0,s.y+ay*R0],hits=[];
 const cc=(x,y,r,k,o)=>{const t=(x-s.x)*ax+(y-s.y)*ay;if(t<-r||t>R0+r)return;const d=distSeg(x,y,a,e);if(d<r)hits.push({t:Math.max(0,t-Math.sqrt(Math.max(0,r*r-d*d))),k,o})};
 for(const m of G.meteors)if(m.life>0)cc(m.x,m.y,m.r,'met',m);for(const m of G.missiles)if(!m.dead)cc(m.x,m.y,8,'mis',m);for(const q of G.pirates)if(!q.gone)cc(q.x,q.y,q.r,'pir',q);for(const b of G.bodies)if(!b.hk&&b.mat!=='box')cc(b.x,b.y,b.cr*.85,'b',b);
 hits.sort((u,v)=>u.t-v.t);const n=Math.min(hits.length,1+(P.bpierce||0)),last=n?hits[n-1].t:R0;G.beam={x:s.x+ax*(n&&n>P.bpierce?last:R0),y:s.y+ay*(n&&n>P.bpierce?last:R0),t:G.t};
 if((G.bsnd||0)<G.t){G.bsnd=G.t+.11;sfx('feixe')||snd(150+Math.random()*40,.1,'sawtooth',.012)}
 const dps=P.dmg*P.rate*dt;
 for(let i=0;i<n;i++){const h=hits[i],o=h.o,hx=s.x+ax*h.t,hy=s.y+ay*h.t;if(Math.random()<.35)G.parts.push({x:hx,y:hy,vx:rnd(-90,90)-ax*60,vy:rnd(-90,90)-ay*60,life:.25,max:.25,c:i?'#ffd0a0':'#ffb08a',s:2});
  if(h.k==='met'){o.hp-=dps;if(o.hp<=0){o.life=0;metBreak(o,true)}}
  else if(h.k==='mis'){o.dead=true;boom(o.x,o.y,o.dmg*.6,60)}
  else if(h.k==='pir')hitPirate(o,P.rate*dt);
  else{o.hp-=dps;o.vx+=ax*8*dt;o.vy+=ay*8*dt;if(o.hp<=0){G.cutN=P.cutN;shatter(o,false);G.cutN=0;G.stats.hits++}}}}
function pulseFire(ax,ay){const s=G.ship,P=G.P,R0=P.range,ca=Math.cos(P.pcone);G.pulses.push({x:s.x,y:s.y,a:Math.atan2(ay,ax),w:P.pcone,r:R0,life:.32,max:.32});G.stats.shots++;
 const k=(x,y,r)=>{const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy)||1;if(d-r>R0)return 0;if(P.pcone<3.1&&(dx*ax+dy*ay)/d<ca&&d>r+C.shipR+6)return 0;return 1-Math.min(1,Math.max(0,d-r)/R0)*.5};
 let n=0;for(const b of G.bodies.slice()){if(b.hk)continue;const f=k(b.x,b.y,b.cr);if(!f)continue;const dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy)||1,imp=P.push*f/Math.max(1,b.m/10);b.vx+=dx/d*imp;b.vy+=dy/d*imp;if(b.mat!=='box'){b.hp-=P.dmg*f;n++;if(b.hp<=0)shatter(b,false)}}
 for(const m of G.meteors){if(m.life<=0)continue;const f=k(m.x,m.y,m.r);if(!f)continue;m.hp-=P.dmg*f;if(m.hp<=0){m.life=0;metBreak(m,true)}}
 for(const q of G.pirates){if(q.gone)continue;const f=k(q.x,q.y,q.r);if(!f)continue;const dx=q.x-s.x,dy=q.y-s.y,d=Math.hypot(dx,dy)||1;q.vx+=dx/d*P.push*f*.8;q.vy+=dy/d*P.push*f*.8;hitPirate(q,f)}
 if(P.deflect){for(const e of G.eshots)if(!e.dead&&k(e.x,e.y,3)){e.dead=true;burst(e.x,e.y,4,'#9b8cff',80,.25,2)}for(const m of G.missiles)if(!m.dead&&k(m.x,m.y,8)){m.dead=true;burst(m.x,m.y,10,'#9b8cff',120,.35,2)}}
 if(n)G.stats.hits++;G.shake=Math.min(8,G.shake+2);sfx('pulso')||snd(85,.22,'sine',.07,-40);buzz(20)}
function dashFire(ax,ay){const s=G.ship,P=G.P;if(s.fuel<P.dashF){floatT(s.x,s.y-24,'sem combustível para investir','#ff8a3d');return false}
 s.fuel-=P.dashF;s.vx+=ax*P.dash;s.vy+=ay*P.dash;s.ang=Math.atan2(ay,ax);G.dashT=.45;G.stats.shots++;burst(s.x-ax*12,s.y-ay*12,14,'#7fe08a',160,.4,2.5);sfx('investida')||snd(160,.2,'sawtooth',.05,240);buzz(25)}
function ram(b,v,svx,svy){const s=G.ship,P=G.P;if(G.t-(b.ramT||-9)<.15)return;b.ramT=G.t;const dmg=P.dmg*(v/100)*(G.dashT>0?1.5:1);b.hp-=dmg;G.stats.hits++;
 burst(b.x+(s.x-b.x)*.5,b.y+(s.y-b.y)*.5,12,'#c9cfdc',160,.35,2.5);floatT(b.x,b.y-b.R,`impacto −${Math.round(dmg)}`,'#7fe08a');G.shake=Math.min(10,G.shake+dmg*.4);sfx('golpe')||snd(110,.12,'square',.06,-60);buzz(30);
 if(P.shock){G.rings.push({x:b.x,y:b.y,r:6,life:.3,max:.3,c:'#7fe08a'});const sp=G.P.splash;G.P.splash=P.shock;splash(b.x,b.y,dmg*.5,b);G.P.splash=sp}
 if(b.hp<=0){shatter(b,false);if(P.pass){s.vx=svx*.85;s.vy=svy*.85}}}
function fire0(ax,ay){const s=G.ship,P=G.P,nx=s.x+ax*16,ny=s.y+ay*16,v=P.harp?C.shotV*.8:C.shotV;G.shots.push({x:nx,y:ny,vx:ax*v+s.vx*.5,vy:ay*v+s.vy*.5,life:P.range/v,pierce:P.pierce,last:0,hp:!!P.harp});G.stats.shots++;if(P.harp)sfx('tiro_arpao')||snd(240,.09,'sawtooth',.03,-90);else sfx('tiro')||snd(1100,.03,'square',.012,-500)}
function shatter(b,crit){const P=G.P,clean=G.missSince===0&&!G.ship.touch;G.missSince=0;
 if(G.fluxT<=0&&clean)G.flux=Math.min(P.fluxN,G.flux+1);
 G.stats.breaks++;if(clean)G.stats.clean++;
 removeBody(b);burst(b.x,b.y,18,b.rev?MATS[b.mat].c:'#8a8178',150,.7,3);if(b.sg)sgBreak(b);
 let d=richD(b.x,b.y),total=b.m*rnd(.75,.9),maxN=Math.min(6,2+Math.floor(b.m/35));
 let n=b.m<8?0:2+Math.floor(Math.random()*(maxN-1));
 const vt=Math.max(0,Math.min(1,(d-500)/3800)),vein=S.f.vein&&!b.rev&&b.m>=15&&Math.random()<(S.r.veinBase+S.r.veinFar*vt)/100*(1+SORTE()/100)*(1+(G.cutN?P.veinB:0));
 if(vein){n=8+(Math.random()*5|0);total=b.m*1.2+30;d+=3000;G.stats.veins++;burst(b.x,b.y,30,'#ff5fd2',120,.6,3);luckyStart(b.x,b.y,0,0,false,'VEIO-MÃE!','Um asteroide cheio de minério raro','#ff5fd2')}
 if(G.cutN&&!vein){n=b.m<8?0:Math.min(G.cutN,Math.max(2,Math.floor(b.m/6)));total=b.m*P.cutKeep}
 const w=Array.from({length:n},()=>rnd(.4,1.6)),ws=w.reduce((a,c)=>a+c,0),got={};
 for(let i=0;i<n;i++){const mi=total*w[i]/ws;if(mi<3){burst(b.x,b.y,4,'#8a8178',80,.4,2);continue}
  const mat=b.rev?b.mat:pickMat(b.big,d),r=Math.sqrt(mi*100/(Math.PI*.82)),an=i/n*6.283+rnd(-.4,.4),off=b.R*.45,sp=rnd(40,90);
  const nb=mkBody(rockPoly(r),b.x+Math.cos(an)*off,b.y+Math.sin(an)*off,b.vx+Math.cos(an)*sp,b.vy+Math.sin(an)*sp,rnd(0,6.28),rnd(-1,1),mat,true);
  nb.fm=Math.max(b.fm,G.fluxT>0?P.fluxMult:1)*(crit?1.25:1);G.bodies.push(nb);got[mat]=(got[mat]||0)+1}
 const order=['cry','iri','ice','rock'],parts=order.filter(k=>got[k]).map(k=>`${got[k]} ${MATS[k].n}`);
 if(!b.rev&&parts.length){const top=got.cry?'#ff5fd2':got.iri?'#c3a6ff':got.ice?'#7fd8ff':'#c9bfb0';floatT(b.x,b.y-b.R,parts.join(' · ')+(crit?' · crítico ×1,25':''),top);if(!vein){if(got.cry>=2)luckFx(b.x,b.y,2,'JACKPOT DE CRISTAL',`${got.cry} cristais num asteroide só`,'#ff5fd2');else if(got.cry)luckFx(b.x,b.y,1,'Cristal!','','#ff5fd2');else if(got.iri>=2)luckFx(b.x,b.y,1,'Irídio duplo!','','#c3a6ff');else if(got.iri)sfx('iridio')||snd(990,.18,'triangle',.05,200)}}
 sfx(clean?'quebra':'quebra_suja')||snd(clean?700:420,.12,'sawtooth',.05,-300);buzz(15)}
/* Fluxo: só liga quando o jogador manda (botão FLUXO ou tecla R), com a barra cheia */
function fluxGo(){if(mode!=='play'||!S.f.fluxo||!G||G.ship.dead||G.fluxT>0)return false;const P=G.P;if(G.flux<P.fluxN){btnNo('bFlux','Fluxo carregando: quebre sem errar tiro','fluxno');return false}
 G.fluxT=P.fluxDur;G.flux=0;G.fluxRdy=0;G.stats.fluxes++;band(`FLUXO ×${fmtV(P.fluxMult)} · CARGA SEM TRINCA`,'#22e6ff',1.8);sfx('fluxo')||snd(660,.4,'sine',.06,600);buzz(30);return true}
/* tempo real: conta o Fluxo, guarda a Retenção quando acaba e avisa uma vez quando a barra enche */
function fluxTick(rdt){const P=G.P;if(G.fluxT>0){G.fluxT-=rdt;if(G.fluxT<=0)G.flux=Math.min(P.fluxN,P.fluxKeep)}
 if(S.f.fluxo&&G.fluxT<=0&&G.flux>=P.fluxN&&!G.fluxRdy&&!G.ship.dead){G.fluxRdy=1;floatT(G.ship.x,G.ship.y-34,isTouch?'FLUXO PRONTO: toque FLUXO':'FLUXO PRONTO: aperte R','#22e6ff');sfx('ui_confirma')||snd(880,.12,'triangle',.05,300)}}
