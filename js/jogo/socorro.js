// Socorro: nave destruída ou sem combustível volta à doca (grátis por padrão); a carga fica no espaço. Reparo do casco.
// Expõe: killShip, payTow, towCost, rescue, doRescue, repCost, repair, paintRep
function killShip(){const s=G.ship;burst(s.x,s.y,40,'#ffb000',220,1,3);G.shake=14;sfx('nave_destruida')||snd(70,.5,'sawtooth',.08,-30);buzz(120);
 const tc=towCost(s.x,s.y);for(const h of G.hooked){h.hk=false;h.reel=0}G.hooked=[];G.stats.deaths++;s.dead=1.4;payTow('dead',tc)}
function payTow(kind,tc){const p=Math.min(tc,Math.max(0,G.credits));G.credits-=p;G.stats.towSpend+=p;const c=p?` (−${fmt(p)} cr)`:'';feedP(kind==='dead'?`Casco destruído: rebocado até a doca${c}. A carga ficou onde estava.`:`Rebocado até a doca${c}. A carga ficou onde estava.`,'#ffd166')}
const towCost=(x,y)=>Math.round(S.r.towBase+S.r.towK*dockD(x,y)/1000);
function rescue(){if(mode!=='play')return;const s=G.ship,tc=towCost(s.x,s.y);doRescue();payTow('fuel',tc)}
function doRescue(){const s=G.ship;for(const h of G.hooked){h.hk=false;h.reel=0}G.hooked=[];G.stats.rescues++;Object.assign(s,{x:C.dock.x,y:C.dock.y,vx:0,vy:0,fuel:G.P.fuelMax})}

function repCost(){const s=G.ship,miss=Math.ceil(G.P.hullMax-s.hull);return{miss,cost:miss*S.r.repair}}
function repair(){const s=G.ship,{miss}=repCost();if(miss<1)return;const afford=G.credits>0?Math.floor(G.credits/Math.max(.01,S.r.repair)):0,pts=Math.min(miss,afford);
 if(pts<=0){toast(`Créditos insuficientes: reparo custa ${S.r.repair} cr por ponto`,1);return}
 G.credits-=pts*S.r.repair;spend({cr:pts*S.r.repair},'reparo');s.hull=Math.min(G.P.hullMax,s.hull+pts);G.stats.repair+=pts*S.r.repair;sfx('reparo')||snd(420,.12,'triangle',.05,240);saveM();
 toast(pts<miss?`Reparo parcial: +${pts} de casco (−${fmt(pts*S.r.repair)} cr)`:`Casco reparado (−${fmt(pts*S.r.repair)} cr)`);paintRep();if(mode==='dock')paintDock()}
function paintRep(){if(!G)return;const{miss,cost}=repCost(),t=miss>0?`Reparar casco: ${fmt(cost)} cr (${String(S.r.repair).replace('.',',')} cr/pt)`:'';$('bRep').textContent=t;$('bRepM').textContent=t;$('bRepM').style.display=miss>0?'':'none'}
