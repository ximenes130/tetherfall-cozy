// Piratas: tipos, composição e chegada das ondas, tiros, destroços, explosões e dano.
// Expõe: PT, waveComp, waveDesc, spawnWave, boom, metBreak, efire, mfire, wreckPoly, spawnWreck, laserBlock,
//   hitPirate
const PT={
  scout:{n:'Batedor',pl:'Batedores',hp:3,r:12,spd:250,col:'#ff5a4f',bounty:10},
  laser:{n:'Caçador',pl:'Caçadores',hp:7,r:16,spd:200,col:'#ff9a3c',bounty:25},
  missile:{n:'Fragata',pl:'Fragatas',hp:14,r:24,spd:140,col:'#e0559a',bounty:50},
  boss:{n:'Couraçado',pl:'Couraçados',hp:40,r:40,spd:95,col:'#ff3355',bounty:150}
};
function waveComp(n,z){const cnt=Math.min(7,1+Math.floor(n/2)+(z-1)),t=[];if(n>=6)t.push('boss');while(t.length<cnt){const r=Math.random();t.push(n>=4&&r<.22+.03*n?'missile':n>=2&&r<.62?'laser':'scout')}return t}
function waveDesc(t){const c={};for(const k of t)c[k]=(c[k]||0)+1;return['boss','missile','laser','scout'].filter(k=>c[k]).map(k=>`${c[k]} ${c[k]>1?PT[k].pl:PT[k].n}`).join(', ')}
/* com a escada, a vida e o dano crescem com o trecho (dzK% por trecho) */
function spawnWave(){const s=G.ship,n=G.pendingN,rg=regAt(s.x),fk=BT.dz?1+S.r.dzK/100*rg.i:1,k=(1+.15*(n-1))*fk,z=1+rg.per;G.pending.forEach((t,i)=>{const T=PT[t],an=rnd(0,6.28),d=rnd(650,850);const hp=Math.ceil(T.hp*k);
  G.pirates.push({t,x:Math.max(30,Math.min(C.WW-30,s.x+Math.cos(an)*d)),y:Math.max(30,Math.min(C.WH-30,s.y+Math.sin(an)*d)),vx:0,vy:0,hp,hpMax:hp,r:T.r*Math.min(1.5,1+.05*(n-1)),spd:T.spd*(z===3?1.1:1),dmgK:Math.min(2,1+.08*(n-1))*fk,cut:0,flee:false,life:0,hits:0,hcd:0,gcd:rnd(1,2.5),mcd:rnd(1.5,3),lz:0,lt:0,lcd:rnd(1,2.5),side:Math.random()<.5?-1:1,n,amb:!!G.pending.amb})});
 if(G.pending.includes('boss'))bossIntro(n);G.curN=n;G.stats.waves++;G.pending=null}
function boom(x,y,dmg,rad,safe){const s=G.ship;burst(x,y,22,'#ff9a3c',180,.6,3);sfx('explosao')||snd(80,.25,'sawtooth',.06,-30);if(safe)return;
 if(!s.dead){const d=Math.hypot(s.x-x,s.y-y);if(d<rad){const v=Math.round(dmg*(1-d/(rad*1.3)));hurt(v);G.shake=Math.min(14,G.shake+8);floatT(s.x,s.y-20,`−${v} casco`,'#ff5a4f');buzz(60)}}
 if(G.fluxT<=0)for(const h of G.hooked.slice())if(Math.hypot(h.x-x,h.y-y)<rad+h.cr)crack(h)}
function metBreak(m,shot){burst(m.x,m.y,16,'#ff9a3c',170,.6,3);G.stats.metBroken+=shot?1:0;
 const n=2+(Math.random()<.4?1:0),total=rnd(14,30),d=richD(m.x,m.y)+1500,got={},sp=Math.hypot(m.vx,m.vy)||1;
 for(let i=0;i<n;i++){const mi=total/n*rnd(.7,1.3),mat=pickMat(false,d),r=Math.sqrt(mi*100/(Math.PI*.82)),an=Math.atan2(m.vy,m.vx)+rnd(-1.2,1.2),v=rnd(30,70);
  const nb=mkBody(rockPoly(r),m.x+Math.cos(an)*r,m.y+Math.sin(an)*r,m.vx*.18+Math.cos(an)*v,m.vy*.18+Math.sin(an)*v,rnd(0,6.28),rnd(-1.2,1.2),mat,true);nb.fm=G.fluxT>0?G.P.fluxMult:1;nb.met=true;G.bodies.push(nb);got[mat]=(got[mat]||0)+1}
 const parts=['cry','iri','ice','rock'].filter(k=>got[k]).map(k=>`${got[k]} ${MATS[k].n}`);floatT(m.x,m.y-14,'Meteorito: '+parts.join(' · '),got.cry?'#ff5fd2':got.iri?'#c3a6ff':'#ffcf7a');if(got.cry)luckFx(m.x,m.y,got.cry>=2?2:1,got.cry>=2?'METEORITO DE CRISTAL':'Meteorito de cristal!',got.cry>=2?`${got.cry} cristais caíram do céu`:'','#ff5fd2');else if(shot)sfx('meteorito')||snd(820,.15,'triangle',.05,300)}
function efire(p,tx,ty,dmg,v,spread){const a=Math.atan2(ty-p.y,tx-p.x)+spread+rnd(-.05,.05);G.eshots.push({x:p.x+Math.cos(a)*p.r,y:p.y+Math.sin(a)*p.r,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.6,dmg});sfx('tiro_pirata')||snd(520,.04,'square',.015,-200)}
function mfire(p){const a=Math.atan2(G.ship.y-p.y,G.ship.x-p.x)+rnd(-.6,.6);G.missiles.push({x:p.x+Math.cos(a)*p.r,y:p.y+Math.sin(a)*p.r,a,sp:90,life:6.5,dmg:22*p.dmgK});sfx('missil_pirata')||snd(240,.3,'sawtooth',.03,300)}
function wreckPoly(r){const n=5+(Math.random()*2|0),pts=[];for(let i=0;i<n;i++){const an=i/n*6.283+rnd(-.35,.35),rr=r*rnd(.55,1.05);pts.push([Math.cos(an)*rr*1.25,Math.sin(an)*rr*.8])}const h=hull(pts),ac=polyAC(h);return h.map(p=>[p[0]-ac.cx,p[1]-ac.cy])}
function spawnWreck(pq){const W={scout:[1,1,10,14],laser:[1,2,12,18],missile:[2,2,15,22],boss:[4,4,20,30]}[pq.t],n=W[0]+(Math.random()*(W[1]-W[0]+1)|0),k=1+.08*(pq.n-1);
 for(let i=0;i<n;i++){const mi=rnd(W[2],W[3])*k,r=Math.sqrt(mi*100/1.25),an=rnd(0,6.28),v=rnd(30,60);
  const nb=mkBody(wreckPoly(r),pq.x+Math.cos(an)*pq.r*.5,pq.y+Math.sin(an)*pq.r*.5,pq.vx*.3+Math.cos(an)*v,pq.vy*.3+Math.sin(an)*v,rnd(0,6.28),rnd(-1.5,1.5),'wreck',true);nb.hp=nb.hpMax=nb.hp*3;G.bodies.push(nb)}
 if(!G.flags.wreckTip){G.flags.wreckTip=true;feedP('Destroço pirata: reboque até a doca','#ffd166')}}
function laserBlock(p){if(!S.f.cover)return null;let best=null;const a=[p.x,p.y],e=[p.x+p.ldx*720,p.y+p.ldy*720];for(const b of G.bodies){if(b.mat==='box'||b.cr<18)continue;const d=distSeg(b.x,b.y,a,e);if(d<b.cr*.8){const t=(b.x-p.x)*p.ldx+(b.y-p.y)*p.ldy;if(t>0&&(!best||t<best.d))best={b,d:Math.max(0,t-b.cr*.6)}}}return best}
function hitPirate(pq,mult=1){if(pq.gone)return;if(pq.toll){pq.aggro=true;pq.ooc=0}pq.hp-=G.P.dmg*mult;burst(pq.x,pq.y,5,PT[pq.t].col,100,.3,2);if(pq.hp<=0){const T=PT[pq.t],bty=Math.round(T.bounty*(1+.1*(pq.n-1))*(G.P.bty||1)*(pq.amb?2:1));burst(pq.x,pq.y,30+pq.r,T.col,220,.9,3);pq.gone=true;G.stats.pirates++;if(pq.toll){G.tollOn=false;band('COBRADOR ABATIDO · PEDÁGIO SUSPENSO','#ffd166',2.4)}G.credits+=bty;G.stats.bounty+=bty;floatT(pq.x,pq.y,`${T.n} abatido +${bty} cr`,'#ffb000');if(pq.t==='boss'&&G.boss)band(`${G.boss.name.toUpperCase()} FORA DE COMBATE`,'#ff2bd6',2.4);spawnWreck(pq);sfx('pirata_cai')||snd(90,.3,'sawtooth',.06,-40);buzz(30);if(S.f.box&&G.t-G.lastDrop>=S.r.dropCd&&Math.random()<S.r.dropP/100*({scout:1,laser:1.5,missile:2.5,boss:8}[pq.t])*(1+SORTE()/100)){G.lastDrop=G.t;G.stats.pirDrops++;luckyStart(pq.x,pq.y,pq.vx*.3,pq.vy*.3)}}}
