// Laço principal: layout dos controles, resize, frame, ganchos de teste (window.TF) e início.
// Expõe: STK, layoutCtl, resize, last, tickTimers, frame
const STK={x:0,y:0,r:58};
function layoutCtl(){if(!isTouch)return;document.body.classList.add('touch');const sr=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sar'))||0;STK.r=Math.max(46,Math.min(62,H*.15));STK.x=W-Math.max(18,sr)-STK.r-26;STK.y=H-Math.max(16,0)-STK.r-22;
 const R0=STK.r+56,pos={bHook:[-135,R0+4],bRel:[-95,R0+2],bBrake:[-175,R0],bFlux:[-58,R0]};for(const id in pos){const[a,r]=pos[id],el=$(id),rad=a*Math.PI/180;el.style.left=(STK.x+Math.cos(rad)*r)+'px';el.style.top=(STK.y+Math.sin(rad)*r)+'px'}}
function resize(){DPR=Math.min(devicePixelRatio||1,2);const vv=window.visualViewport;W=Math.round(vv?vv.width:innerWidth);H=Math.round(vv?vv.height:innerHeight);cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*DPR|0;cv.height=H*DPR|0;VS=Math.max(.45,Math.min(1.3,Math.min(H/700,W/1100)));layoutCtl();checkRot()}
addEventListener('resize',resize);if(window.visualViewport){visualViewport.addEventListener('resize',resize);visualViewport.addEventListener('scroll',resize)}addEventListener('orientationchange',()=>setTimeout(resize,250));resize();
let last=performance.now();
// Temporizadores de efeitos da partida (Fluxo, câmera lenta, sorte, anéis), em tempo real.
function tickTimers(rdt){fluxTick(rdt);if(G.slowT>0)G.slowT-=rdt;if(G.refuelT>0)G.refuelT-=rdt;if(G.bigMap>0)G.bigMap-=rdt;if(G.luckSeq){G.luckSeq.t-=rdt;if(G.luckSeq.t<=0)luckyReveal()}if(G.lucky){G.lucky.t-=rdt;if(G.lucky.t<=0)G.lucky=null}for(const r of G.rings){r.r+=420*rdt;r.life-=rdt}if(G.rings.length)G.rings=G.rings.filter(r=>r.life>0);}
function frame(now){const rdt=Math.min(.05,(now-last)/1000);last=now;
 if(G&&mode==='play'&&!$('ovRot').classList.contains('show')){tickTimers(rdt);const sc=(G.fluxT>0?G.P.fluxSlow:1),I=readInput();for(let i=0;i<4&&mode==='play';i++)step(rdt*sc/4,I);fx(rdt*sc)}
 musSync(rdt);if(mode==='hangar')drawHangar();if(mode==='tree')drawTreeBP();render();requestAnimationFrame(frame)}
window.TF={drawShip,R3,GEN,mkSector,BIO,postcard,SCN,astroSet,drawAstroSet,get SL(){return SL},band,feedP,get HG3(){return HG3},spawnWave,openHangar,openDock,openTree,openMap,openEnd,buildPost,travelTo,postC,postHas,startWorld,get BT(){return BT},BS,regAt,chGen,chK,stepWorld,nearDock,saveBT,rebuildShip,playGame,newBelt,anchor,deliver,gainOf,canPay,pay,OF,ofC,lvC,nodeC,get M(){return M},get G(){return G},C,get S(){return S},shatter,hook,crack,openBox,s2w,get mode(){return mode},step,nanoSend,binCap,stepCour,courSync,courV,courC,stepCollect,stepRota,TRN,rotaTr,chPack,chUnpack,CHL,ofLv,credit,AUD,sfx,musWant,musSync,MUS,SFXL,SHIPS,PEC,shipP,chBox,makePrize,evFix,pLvs,fluxGo,FLX,encOf,encGen,encTake,encIn,encDrop,encPk,encDst,encOn,encPay,encUrgK,stepEnc,ENX,mkBox,mcStop,mcReg,mcItems,mcSync,mcBuy,mcLeft,mcNear,mcSeen,mcTxt,mcName,mcPcOk,openMc,upFree,ofOn,cam,TRC,trOf,trAt,trTxt,stepTraits,mkRegion,regFind,dscG,frete,REG,SEG,sgOf,sgGet,sgS,sgFound,sgBody,sgAdd,chMake,sgHook,release,sgIn,stepSecrets,sgCarta,sgCartaI,sgTxt,sgMarks,waveComp,prizeCount,boxIn,regSeen,regN,regI,dropBT,loadBT,
 /* avança o tempo de cinturão (voo) em t segundos, no trecho 0 */
 voa:t=>{BT.st.t[0]=(BT.st.t[0]||0)+t},
 /* instala n níveis da peça id na nave em uso, sem pagar */
 instala:(id,n)=>{const t=M.s[G.shipId].tree;for(let i=0;i<(n||1);i++)t.push(id);rebuildShip()}};
initEntrada();initSorte();initFluxo();initArvore();initConfig();initHangar();initMapa();initLoja();initFim();initCinturao();initAnuncios();initTela();initAudio();
setMode('start');requestAnimationFrame(frame);
