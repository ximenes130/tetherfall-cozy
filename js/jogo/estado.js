// Estado do jogo em andamento (G): mundo montado a partir do save, nave montada (rebuildShip) e retomada do cinturão salvo.
// Expõe: G, mode, setFrom, cam, P0, shipP, rebuildShip, startWorld, spawnBox, cargoM
let G=null,mode='start',setFrom='start';
const cam={x:C.dock.x,y:C.dock.y};
const P0=()=>({thrust:C.thrust,range:360,rate:6,dmg:1,fuelMax:C.fuel,hullMax:C.hull,slots:C.slots,maxFrag:C.maxFrag,cap:C.cap,crackV:S.r.crackV,fluxN:C.fluxN,fluxDur:C.fluxDur,fluxMult:C.fluxMult,fluxSlow:1,fluxKeep:0,fluxOver:0,brakeCost:C.brakeCost,magnet:0,damp:0,sorte:0,critB:0,pierce:0,splash:0,harp:0,reel:260,ropeX:260,ms:0,msN:1,seek:1,bty:1,beam:0,bpierce:0,cutN:0,cutKeep:0,pulse:0,pcone:.6,push:0,deflect:0,ram:0,prowA:0,ramMin:60,shock:0,pass:0,dash:0,dashF:0,dashSh:0,veinB:0,mapE:0,mapO:0,mapB:0,ins:0,nanoK:1,cargoK:1,cdN:0,cdM:0,trat:0,caps:0,courN:0,shield:0,shRegen:0,drones:0,luck:0,varre:0,det:0,intB:0});
/* atributos de uma nave sem mexer no jogo: base, nível, peças instaladas (tree) e Doca 7 (up, padrão M.up). A Oficina usa para mostrar antes e depois */
function shipP(id,tree,up){const P=P0(),sh=SHIPS[id],ns=sh.tree.flatMap(t=>t.nodes);if(S.f.hangar){sh.base(P);sh.bonus(P,M.s[id].lv||1)}
 for(const x of tree){const nd=ns.find(n=>n.id===x&&!n.fr);if(nd&&ndOn(nd))nd.f(P)}if(P.fluxOver)P.fluxDur/=2;ofApply(P,up);return P}
/* monta a nave escolhida no Hangar. Chamada ao iniciar e ao trocar de nave ou comprar upgrade */
function rebuildShip(){const sid=SHIPS[M.sel]&&M.s[M.sel].un?M.sel:'pardal';evFix(sid);sanitizeAlt(sid);G.shipId=sid;G.shipLv=M.s[sid].lv;G.tree=(M.s[sid].tree||[]).slice();TREE=SHIPS[sid].tree;TNODES=TREE.flatMap(t=>t.nodes);
 const P=shipP(sid,G.tree);Object.assign(G,{shieldMax:P.shield,shieldRegen:P.shRegen,drones:P.drones,droneRate:1,luck:P.luck,noCrack:false});
 G.P=P;const s=G.ship;s.hull=Math.min(s.hull,P.hullMax);s.fuel=Math.min(s.fuel,P.fuelMax);G.shield=G.shieldMax;G.insure=P.ins;cdSync();courSync();r3Purge()}
function startWorld(){if(!sessOn&&typeof tD==='function'){sessOn=true;tD().sess++;saveT()}
 G={t:0,tree:[],bodies:[],ship:{x:C.dock.x,y:C.dock.y,vx:0,vy:0,ang:0,fuel:1e9,hull:1e9,thr:0,brk:false,touch:false,dead:0},hooked:[],bin:{},binT:0,flux:0,fluxT:0,meteors:[],pirates:[],eshots:[],missiles:[],pulses:[],beam:null,dashT:0,wave:0,waveWarn:0,waveCd:8,pending:null,pendingN:0,curN:0,shots:[],fireCd:0,missSince:0,aim:{x:1,y:0,on:false},parts:[],texts:[],bigMap:0,sh:{on:false,next:0,start:0,end:0},unAcc:{},unloading:false,tripCracks:0,lastDrop:-1e9,luckSeq:null,lucky:null,rings:[],slowT:0,shield:0,insure:0,droneCd:0,boxQ:0,trip:{},lastTrip:{},nextMet:0,inDock:true,shake:0,moveT:0,cd:[],cour:[],rotaT:0,
  flags:{hooked:false},stats:{trips:[],breaks:0,clean:0,shots:0,hits:0,cracks:0,lost:0,deaths:0,fluxes:0,rescues:0,towSpend:0,anchors:0,showers:0,lucky:[0,0,0,0],pirDrops:0,throwDel:0,throwDist:0,kinBreaks:0,kinKills:0,blocks:0,perfect:0,dodges:0,intact:0,crits:0,veins:0,boxes:0,metBroken:0,wrecks:0,pirates:0,waves:0,bounty:0,repair:0,robo:0,cryD:0,iriD:0,adV:0,adRev:0,adAb:0,adCr:0},adUse:{},adSeen:{}};
 Object.defineProperty(G,'credits',{get:()=>M.cr,set:v=>{M.cr=v}});
 if(!BT)loadBT();chReset();rebuildShip();const s=G.ship,q=BT.ship,d0=BT.docks[0];Object.assign(s,q?{x:q.x,y:q.y,fuel:Math.min(q.f,G.P.fuelMax),hull:Math.max(1,Math.min(q.h,G.P.hullMax))}:{x:d0.x,y:d0.y,fuel:G.P.fuelMax,hull:G.P.hullMax});if(q&&q.n)Object.assign(G,{bin:q.n.b,binT:q.n.t,unAcc:q.n.u||{}});
 C.dock=nearDock(s.x,s.y);cam.x=s.x;cam.y=s.y;G.sec=regAt(s.x);G.sh={on:false,next:shRnd(S.r.shGapMin,S.r.shGapMax),start:0,end:0};ntReset();if(q&&q.c){const g={};for(const x of q.c)gAdd(g,x);credit(g,'capsula');feedP(`Courier entregou enquanto você estava fora: ${gTxt(g)}`,'#7fd8ff')}stepWorld(0);G.inDock=Math.hypot(s.x-C.dock.x,s.y-C.dock.y)<C.dock.r;saveBT()}
function spawnBox(x,y,vx,vy){const b=mkBox(x,y,vx||rnd(-8,8),vy||rnd(-8,8),rnd(0,6.28),rnd(-.3,.3));G.bodies.push(b);return b}
const cargoM=()=>G.hooked.reduce((a,b)=>a+b.m,0);
