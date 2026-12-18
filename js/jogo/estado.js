// Estado do jogo em andamento (G): mundo montado a partir do save, nave montada (rebuildShip) e geração do campo.
// Expõe: G, mode, setFrom, cam, P0, rebuildShip, startWorld, ZT, genSector, spawnBox, cargoM
let G=null,mode='start',setFrom='start';
const cam={x:C.dock.x,y:C.dock.y};
const P0=()=>({thrust:C.thrust,range:360,rate:6,dmg:1,fuelMax:C.fuel,hullMax:C.hull,slots:C.slots,maxFrag:C.maxFrag,cap:C.cap,crackV:C.crackV,fluxN:C.fluxN,brakeCost:C.brakeCost,magnet:0,damp:0,sorte:0,critB:0,pierce:0,splash:0,harp:0,reel:260,ropeX:260,ms:0,msN:1,seek:1,bty:1,beam:0,bpierce:0,cutN:0,cutKeep:0,pulse:0,pcone:.6,push:0,deflect:0,ram:0,prowA:0,ramMin:60,shock:0,pass:0,dash:0,dashF:0,dashSh:0,veinB:0,mapE:0,mapO:0,mapB:0,ins:0,nanoK:1});
/* monta a nave escolhida no Hangar: base, nível, árvore e Oficina. Chamada ao iniciar e ao trocar de nave ou comprar upgrade */
function rebuildShip(){const sid=SHIPS[M.sel]&&M.s[M.sel].un?M.sel:'pardal';sanitizeAlt(sid);G.shipId=sid;G.shipLv=M.s[sid].lv;G.tree=(M.s[sid].tree||[]).slice();TREE=SHIPS[sid].tree;TNODES=TREE.flatMap(t=>t.nodes);
 const P=P0();if(S.f.hangar){const SH0=SHIPS[sid];SH0.base(P);SH0.bonus(P,G.shipLv||1)}
 Object.assign(G,{shieldMax:0,shieldRegen:0,drones:0,droneRate:1,luck:0,noCrack:false});for(const id of G.tree){const nd=TNODES.find(n=>n.id===id);if(nd)nd.f(P)}ofApply(P);
 G.P=P;const s=G.ship;s.hull=Math.min(s.hull,P.hullMax);s.fuel=Math.min(s.fuel,P.fuelMax);G.shield=G.shieldMax;G.insure=P.ins;r3Purge()}
function startWorld(){if(!sessOn&&typeof tD==='function'){sessOn=true;tD().sess++;saveT()}
 G={t:0,tree:[],bodies:[],ship:{x:C.dock.x,y:C.dock.y,vx:0,vy:0,ang:0,fuel:1e9,hull:1e9,thr:0,brk:false,touch:false,dead:0},hooked:[],bin:{},binT:0,flux:0,fluxT:0,meteors:[],pirates:[],eshots:[],missiles:[],pulses:[],beam:null,dashT:0,wave:0,waveWarn:0,waveCd:8,pending:null,pendingN:0,curN:0,shots:[],fireCd:0,missSince:0,aim:{x:1,y:0,on:false},parts:[],texts:[],bigMap:0,sh:{on:false,next:0,start:0,end:0},unAcc:{},unloading:false,tripCracks:0,lastDrop:-1e9,luckSeq:null,lucky:null,rings:[],slowT:0,shield:0,insure:0,droneCd:0,boxQ:0,trip:{},lastTrip:{},nextMet:0,inDock:true,shake:0,moveT:0,
  flags:{hooked:false},stats:{trips:[],breaks:0,clean:0,shots:0,hits:0,cracks:0,lost:0,deaths:0,fluxes:0,rescues:0,towSpend:0,anchors:0,showers:0,lucky:[0,0,0,0],pirDrops:0,throwDel:0,throwDist:0,kinBreaks:0,kinKills:0,blocks:0,perfect:0,dodges:0,intact:0,crits:0,veins:0,boxes:0,metBroken:0,wrecks:0,pirates:0,waves:0,bounty:0,repair:0,cryD:0,iriD:0,adV:0,adRev:0,adAb:0,adCr:0},adUse:{},adSeen:{}};
 Object.defineProperty(G,'credits',{get:()=>M.cr,set:v=>{M.cr=v}});
 rebuildShip();const s=G.ship;s.fuel=G.P.fuelMax;s.hull=G.P.hullMax;G.sec=mkSector(M.ws||(M.ws=GEN.randSeed()));saveM();
 cam.x=C.dock.x;cam.y=C.dock.y;G.sh={on:false,next:shRnd(S.r.shGapMin,S.r.shGapMax),start:0,end:0};ntReset();genSector();if(S.f.box)for(let i=0;i<S.r.contN;i++)spawnBox()}
const ZT={1:{sm:.45,md:.85,big:[70,100],dr:12,sp:.25},2:{sm:.35,md:.75,big:[75,125],dr:18,sp:.35},3:{sm:.2,md:.6,big:[85,150],dr:26,sp:.5}};
function genSector(){let n=0,tries=0;while(n<170&&tries<9000){tries++;const x=rnd(150,C.WW-150),y=rnd(150,C.WH-150),d=dockD(x,y);if(d<420)continue;const T=ZT[zoneOf(d)],q=Math.random(),r=q<T.sm?rnd(18,32):q<T.md?rnd(34,56):rnd(T.big[0],T.big[1]);if(G.bodies.some(b=>Math.abs(b.x-x)<b.R+r+30&&Math.hypot(b.x-x,b.y-y)<b.R+r+30))continue;G.bodies.push(mkBody(rockPoly(r),x,y,rnd(-T.dr,T.dr),rnd(-T.dr,T.dr),rnd(0,6.28),rnd(-T.sp,T.sp),pickMat(r>60,d),false));n++}}
function spawnBox(x,y,vx=0,vy=0){if(x==null){let t=0;do{x=rnd(150,C.WW-150);y=rnd(150,C.WH-150);t++}while(t<200&&(dockD(x,y)<1200||Math.random()>dockD(x,y)/5000))}
 const b=mkBody([[-24,-17],[24,-17],[24,17],[-24,17]],x,y,vx||rnd(-8,8),vy||rnd(-8,8),rnd(0,6.28),rnd(-.3,.3),'box',true);b.hp=b.hpMax=1e9;G.bodies.push(b);return b}
const cargoM=()=>G.hooked.reduce((a,b)=>a+b.m,0);
