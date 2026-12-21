// Cinturão contínuo: save do mundo (BT), trechos com identidade e regras, riqueza por posição, progresso e postos.
// Expõe: BS, BT, REG, BT0, loadBT, saveBT, dropBT, regN, regI, regAt, mkRegion, richD, chCount, regPct, beltPct,
//   regSync, regTrim, nearDock, dockSync, PERN, METN, RICHN, initCinturao
const BS=1600;
let BT=null;
const REG=[];
/* tamanho lido dos PARS só ao criar: mudar depois não estraga o cinturão salvo */
const BT0=()=>({v:1,seed:GEN.randSeed(),nx:S.r.beltW,ny:S.r.beltH,rw:S.r.regW,ch:{},p:{},m0:{},ship:null,st:{t:{},g:{},s:{},o:{},rt:{}},docks:[{x:BS/2,y:S.r.beltH*BS/2,r:120,n:'Doca 7'}]});
function loadBT(){const b=ldJ('tf_belt',null);BT=b&&b.v===1?b:BT0();BT.st=BT.st||{t:{},g:{},s:{}};BT.st.o=BT.st.o||{};BT.st.rt=BT.st.rt||{};REG.length=0;C.WW=BT.nx*BS;C.WH=BT.ny*BS;C.dock=BT.docks[0]}
function saveBT(){if(!BT)return;if(G&&typeof chFlush==='function')chFlush();svJ('tf_belt',BT)}
function dropBT(){BT=null;REG.length=0;svJ('tf_belt',null)}
const regN=()=>Math.ceil(BT.nx/BT.rw);
const regI=x=>Math.max(0,Math.min(regN()-1,Math.floor(x/(BT.rw*BS))));
const regAt=x=>{const i=regI(x);return REG[i]||(REG[i]=mkRegion(i))};
/* trecho: setor visual (bioma, facção), nome sem repetição, perigo (piratas), meteoros e riqueza, de 0 a 2. O primeiro é sempre calmo */
function mkRegion(i){const r=GEN.mkRng(BT.seed+'|rgx'+i),q=()=>{const u=r();return u<.45-.03*i?0:u<.8-.02*i?1:2},per=i?q():0,met=i?q():0,rich=Math.min(2,per+(r()<.3?1:0));
 const o=GEN.mkRng(BT.seed+'|nm')()*SECN.length|0;return Object.assign(mkSector(BT.seed+'|rg'+i),{name:SECN[(o+i)%SECN.length]+' '+r.i(2,98),i,x0:i*BT.rw*BS,x1:Math.min(BT.nx,(i+1)*BT.rw)*BS,per,met,rich})}
/* distância equivalente para matW: cresce ao longo do cinturão, com a riqueza do trecho e no miolo da faixa */
function richD(x,y){const rg=regAt(x),t=.05+.65*rg.i/Math.max(1,regN()-1)+.12*rg.rich+.08*(1-2*Math.abs(y/C.WH-.5));return 500+3800*cl01(t)}
const chCount=i=>(Math.min(BT.nx,(i+1)*BT.rw)-i*BT.rw)*BT.ny;
function regPct(i){let s=0;for(let cx=i*BT.rw;cx<Math.min(BT.nx,(i+1)*BT.rw);cx++)for(let cy=0;cy<BT.ny;cy++)s+=BT.p[cx+','+cy]||0;return s/chCount(i)}
const beltPct=()=>{let s=0;for(const k in BT.p)s+=BT.p[k];return s/(BT.nx*BT.ny)};
/* trecho da câmera vira o setor atual (G.sec), com folga de 300 na fronteira e transição suave no cenário */
function regSync(){if(!G||G.secLock||!BT)return;const i=regI(cam.x),c=G.sec;if(c&&c.i===i)return;if(c&&c.i!=null&&Math.abs(cam.x-(c.i<i?c.x1:c.x0))<300)return;
 G.secP=c&&c.vis?c:null;G.secF=G.t;G.sec=regAt(cam.x);regTrim();if(c){briefShow();sfx('trecho_novo')||snd(520,.2,'triangle',.04,200)}}
/* só o trecho atual e o anterior guardam fundo em cache */
function regTrim(){for(const r of REG)if(r&&r!==G.sec&&r!==G.secP){delete r._bg;delete r._sky;delete r._st;delete r._hg;delete r._neb}}
function nearDock(x,y){let best=BT.docks[0],bd=1e18;for(const d of BT.docks){const q=(d.x-x)**2+(d.y-y)**2;if(q<bd){bd=q;best=d}}return best}
function dockSync(){const s=G.ship,d=nearDock(s.x,s.y);if(d!==C.dock)C.dock=d}
const PERN=['calmo','piratas com carga','piratas sempre'];
const METN=['sem meteoros','meteoros raros','meteoros frequentes'];
const RICHN=['minério comum','rico em minério','muito rico'];
function initCinturao(){addEventListener('pagehide',saveBT);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveBT()})}
