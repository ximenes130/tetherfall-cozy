// Cabo e doca: prender, soltar, trincar, dano na nave, entregar e ancorar.
// Expõe: removeBody, detach, harpHook, hurt, crack, crackSplit, boxRi, candidate, hook, release, kinetic, credit, frete, throwDeliver,
//   deliver, anchor
function removeBody(b){const i=G.bodies.indexOf(b);if(i>=0)G.bodies.splice(i,1);detach(b)}
function detach(b){const i=G.hooked.indexOf(b);if(i>=0)G.hooked.splice(i,1);b.hk=false;b.reel=0}
function harpHook(b){const P=G.P,s=G.ship;if(G.hooked.length>=P.slots||b.m>P.maxFrag||cargoM()+b.m>P.cap)return false;b.hk=true;b.thrown=0;b.reel=Math.hypot(b.x-s.x,b.y-s.y);boxRi(b);G.hooked.push(b);sgHook(b);G.flags.hooked=true;floatT(b.x,b.y-b.R-6,'Arpoado!','#ffb070');sfx('gancho')||snd(420,.08,'triangle',.05,-200);buzz(15);return true}
function hurt(v){const s=G.ship;if(G.dashT>0&&G.P.dashSh&&v>0){floatT(s.x,s.y-20,'bloqueado','#7fe08a');return}G.lastHurt=G.t;if(G.shield>0&&v>0){const a=Math.min(G.shield,v);G.shield-=a;v-=a;burst(s.x,s.y,6,'#9ff6ff',120,.3,2)}s.hull-=v}
/* a caixa de encomenda trinca (menos frete), mas para antes de se partir */
function crack(b){if(b.cc>0||G.noCrack||(b.mat==='box'&&!b.pk)||(b.pk&&b.cracks>=S.r.crackMax-1))return;if(b.hk)G.tripCracks++;if(G.insure>0){G.insure--;b.cc=.35;floatT(b.x,b.y-b.R,`Seguro: trinca anulada (${G.insure})`,'#22e6ff');return}b.cc=.35;b.cracks++;b.ca.push(rnd(0,6.28));G.stats.cracks++;sfx('trinca')||snd(180,.12,'sawtooth',.05,-80);buzz(30);
 if(b.cracks>=S.r.crackMax){burst(b.x,b.y,24,MATS[b.mat].c,160,.9,3);G.stats.lost++;removeBody(b);if(b.sg)sgBreak(b);else if(S.f.crackSplit&&b.m>=6)crackSplit(b);else floatT(b.x,b.y,'Quebrou','#ff5a4f')}else floatT(b.x,b.y-b.R,`Trinca −${b.pk?encCL(b):S.r.crackLoss}%`,'#ffb000')}
/* a peça partida vira 2 ou 3 fragmentos soltos do mesmo minério, com 70% da massa: dá para buscar de novo */
function crackSplit(b){const n=b.m<20?2:3;for(let i=0;i<n;i++){const mi=b.m*.7/n,r=Math.sqrt(mi*100/(Math.PI*.82)),an=i/n*6.283+rnd(-.4,.4),sp=rnd(30,60),nb=mkBody(rockPoly(r),b.x+Math.cos(an)*b.R*.4,b.y+Math.sin(an)*b.R*.4,b.vx*.3+Math.cos(an)*sp,b.vy*.3+Math.sin(an)*sp,rnd(0,6.28),rnd(-1,1),b.mat,true);nb.fm=b.fm;G.bodies.push(nb)}floatT(b.x,b.y,'Partiu: busque os pedaços','#ffb000')}
/* contêiner enganchado guarda o trecho de origem, que melhora o prêmio */
const boxRi=b=>{if(b.mat==='box'&&!b.pk&&b.ri==null)b.ri=regI(b.x)};
function candidate(){const s=G.ship;let best=null,bd=1e9;for(const b of G.bodies){if(b.hk)continue;const d=Math.hypot(b.x-s.x,b.y-s.y)-b.cr;if(d<C.hookR&&d<bd){bd=d;best=b}}return best}
function hook(){if(mode!=='play'||G.ship.dead)return;if(G.hooked.length>=G.P.slots){btnNo('bHook','Gancho cheio: solte um fragmento','hookfull');return}const b=candidate();if(!b){btnNo('bHook','Nada ao alcance do gancho','hooknone');return}
 if(b.m>G.P.maxFrag){floatT(b.x,b.y-b.cr-6,`${b.m|0}/${G.P.maxFrag} t · atire para dividir`,'#ff8a80');btnNo('bHook','Pesado demais: atire para dividir','heavy');return}
 if(cargoM()+b.m>G.P.cap){floatT(G.ship.x,G.ship.y-34,`carga máx ${G.P.cap} t`,'#ff8a80');btnNo('bHook','Acima da capacidade de carga','cap');return}
 b.hk=true;boxRi(b);G.hooked.push(b);sgHook(b);G.flags.hooked=true;sfx('gancho_extra')||snd(520,.07,'triangle',.05,200);buzz(15)}
function release(){if(!G.hooked.length)return;const s=G.ship;for(const h of G.hooked){sgRelease(h);h.hk=false;h.reel=0;if(S.f.throw||S.f.kin){const rvx=h.vx-s.vx,rvy=h.vy-s.vy;h.vx+=rvx*.25;h.vy+=rvy*.25;if(Math.hypot(h.vx,h.vy)>90){h.thrown=4;h.tx0=h.x;h.ty0=h.y}}}G.hooked=[];sfx('soltar')||snd(300,.08,'triangle',.04,-120)}
function kinetic(b,spd){return spd*b.m/320*S.r.kinK}
/* soma o ganho no save, na viagem atual (menos rota comercial, encomenda e comerciante, que não são da viagem) e na origem (src: cabo, arremesso, nano, capsula, trator, rota, encomenda, comerciante, fronteira, descoberta) */
function credit(g,src){src=src||'outro';gGive(g);if(src!=='rota'&&src!=='encomenda'&&src!=='comerciante'&&G)gAdd(G.trip,g);if(BT){gAdd(BT.st.g,g);const o=BT.st.o||(BT.st.o={});gAdd(o[src]||(o[src]={}),g)}}
/* frete de fronteira: entrega numa doca do trecho i rende frK% × i a mais, creditado à parte (origem fronteira) e somado a g para o aviso */
function frete(g){const k=S.f.fronteira&&BT?S.r.frK/100*regI(C.dock.x):0;if(k<=0||!gVal(g))return 0;const x=gAdd({},g,k);credit(x,'fronteira');gAdd(g,x);floatT(C.dock.x,C.dock.y-92,`FRETE DE FRONTEIRA +${Math.round(k*100)}%`,'#b8ffcf');return k}
function throwDeliver(b){if(b.pk){encIn(b);removeBody(b);burst(C.dock.x,C.dock.y,26,PKM.c,200,.8,3);return}if(b.mat==='cry')G.stats.cryD++;if(b.mat==='iri')G.stats.iriD++;const dist=Math.hypot(b.x-b.tx0,b.y-b.ty0),bon=Math.min(S.r.thrCap,Math.floor(dist/500)*S.r.thrB)/100,g=gAdd({},gainOf(b),1+bon);
 if(b.sg)sgIn(b);else if(b.mat==='box')boxIn(b);if(b.mat==='wreck')G.stats.wrecks++;
 credit(g,'arremesso');frete(g);G.stats.throwDel++;G.stats.throwDist+=dist;removeBody(b);burst(C.dock.x,C.dock.y,26,'#22e6ff',200,.8,3);
 floatT(C.dock.x,C.dock.y-60,`ENTREGA À DISTÂNCIA${bon?` +${Math.round(bon*100)}%`:''}${b.mat==='box'?': contêiner na doca':': '+gTxt(g)}`,'#22e6ff');sfx('entrega')||[660,880,1100].forEach((f,i)=>setTimeout(()=>snd(f,.12,'triangle',.05),i*80));buzz(40)}
/* entrega a carga presa; a caixa de encomenda só sai do cabo na estação do destino */
function deliver(){const keep=[];for(const h of G.hooked.filter(h=>h.pk)){if(encIn(h)===false)keep.push(h);else{const i=G.bodies.indexOf(h);if(i>=0)G.bodies.splice(i,1)}}G.hooked=G.hooked.filter(h=>!h.pk);
 const g={},nh=G.hooked.length,intact=S.f.damp&&nh>=2&&G.tripCracks===0;let rare=false;for(const h of G.hooked){h.rev=true;if(h.mat==='cry')G.stats.cryD++;if(h.mat==='iri')G.stats.iriD++;if(h.sg)sgIn(h);else if(h.mat==='box')boxIn(h);if(h.mat==='iri'||h.mat==='cry')rare=true;if(h.mat==='wreck')G.stats.wrecks++;gAdd(g,gainOf(h));const i=G.bodies.indexOf(h);if(i>=0)G.bodies.splice(i,1)}
 G.hooked=keep;if(intact){const ik=1+(S.r.intact+G.P.intB)/100;for(const k in g)g[k]*=ik;G.stats.intact++;floatT(G.ship.x,G.ship.y-74,`ENTREGA INTACTA ×${String(ik).replace('.',',')}`,'#9ff6ff')}G.tripCracks=0;credit(g,'cabo');frete(g);const v=gVal(g);if(nh)G.stats.trips.push(v);if(nh)floatT(G.ship.x,G.ship.y-30,gTxt(g)||'entregue','#22e6ff');
 if(nh)sfx(rare?'entrega_rara':'entrega')||snd(rare?990:740,.18,'triangle',.06,300);return g}
/* na doca: entrega, reabastece e abre o menu. No alcance do comerciante (fora da doca): só abre a loja */
function anchor(){if(mode!=='play'||!G||!(G.inDock||G.inMc)||G.ship.dead)return;const s=G.ship;if(Math.hypot(s.vx,s.vy)>S.r.dockV){G.dockWarn=G.t;btnNo('bDock',G.inDock?'Rápido demais: freie para ancorar':'Rápido demais: freie para negociar','dockfast');return}
 if(!G.inDock){s.vx=s.vy=0;openMc();return}
 s.vx=s.vy=0;s.fuel=G.P.fuelMax;G.fuelK=1;G.shield=G.shieldMax;G.insure=G.P.ins;roboFix();if(G.hooked.some(encHere))deliver();G.lastTrip=G.trip;G.trip={};G.stats.anchors++;M.n=(M.n||0)+1;saveM();saveBT();sfx('ancora')||snd(440,.1,'triangle',.04,160);buzz(15);
 if(G.boxQ>0)openBox();else openDock()}
