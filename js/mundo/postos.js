// Postos ao longo do cinturão: um lugar fixo por trecho, custo em minérios, construção e viagem rápida entre postos.
// Expõe: regGet, postAt, postC, postHas, postOk, buildPost, travelTo
const regGet=i=>regAt(i*BT.rw*BS);
/* no meio do trecho e da faixa */
const postAt=i=>{const rg=regGet(i);return{x:Math.round((rg.x0+rg.x1)/2),y:Math.round(BT.ny*BS/2)}};
const postC=i=>({cr:r5((300+200*i)*cK()),ice:Math.ceil((30+15*i)*cK()),iri:Math.ceil(10*i*cK())});
const postHas=i=>BT.docks.find(d=>regI(d.x)===i);
/* só dá para construir em trecho já visitado (algum bloco carregado) */
const postOk=i=>Object.keys(BT.p).some(k=>Math.floor(+k.split(',')[0]/BT.rw)===i);
function buildPost(i){if(postHas(i)||!postOk(i)||!pay(postC(i),'posto'))return false;const p=postAt(i),d={x:p.x,y:p.y,r:120,n:'Posto '+(i+1)};BT.docks.push(d);
 /* afasta as rochas carregadas do lugar; as dos blocos ainda guardados a doca empurra quando a nave chega */
 if(G)for(const b of G.bodies){const dx=b.x-d.x,dy=b.y-d.y,q=Math.hypot(dx,dy)||1,lim=d.r+b.cr+40;if(q<lim&&!b.hk){b.x=d.x+dx/q*lim;b.y=d.y+dy/q*lim}}
 saveM();saveBT();return true}
/* viagem rápida de doca a doca: a carga já foi entregue ao ancorar. A caixa de encomenda no cabo não viaja: recusa */
function travelTo(d){if(encTow())return false;const s=G.ship;Object.assign(s,{x:d.x,y:d.y,vx:0,vy:0});G.inDock=true;C.dock=d;cam.x=d.x;cam.y=d.y;G.wT=0;stepWorld(0);saveBT();return true}
