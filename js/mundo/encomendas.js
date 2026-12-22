// Encomendas entre estações: frete de gelo, irídio ou cristal do estoque, levado numa caixa no cabo de uma estação a outra e pago em créditos no destino.
// Expõe: PKM, beltT, encSt, encDk, encOn, encNm, encGen, encOf, encPk, encDst, encHere, encTow, encTake, encEnd, encIn, encDrop, encWarn,
//   encLbl, encMap, encArrow
/* cores da caixa de encomenda: verde de estação, fora das cores dos minérios e do contêiner */
const PKM={c:'#b8ffcf',f:'#24503a'};
/* tempo de cinturão (s): só anda em voo, então ancorar e sair não renova os pedidos */
const beltT=()=>Object.values(BT.st.t).reduce((a,b)=>a+b,0);
/* estado das vagas da estação do trecho i (uma por trecho): fretes concluídos (n) e quando cada vaga reabre (t, em tempo de cinturão) */
const encSt=i=>{BT.enc=BT.enc||{};return BT.enc[i]||(BT.enc[i]={n:[],t:[]})};
/* trechos com estação (Doca 7 e postos), em ordem */
const encDk=()=>BT.docks.map(d=>regI(d.x)).sort((a,b)=>a-b);
/* liberadas com um posto em outro trecho além da Doca 7 */
const encOn=()=>!!(S.f.enc&&BT&&encDk().length>1);
function encNm(i){const d=postHas(i);return d?d.n||'Doca 7':'Trecho '+(i+1)}
/* pedido n da vaga v da estação i: destino entre as outras estações; minério e toneladas pelo trecho mais distante dos dois (cristal só do 2º em diante);
   pagamento com o prêmio encK sobre o preço do minério e encD% por trecho de distância */
function encGen(i,v,n){const D=encDk().filter(j=>j!==i);if(!D.length)return null;const r=GEN.mkRng(BT.seed+'|enr'+i+','+v+','+n),d=D[Math.floor(r()*D.length)],k=Math.max(i,d),w=[1,.35+.15*k,.12*k],u=r()*(w[0]+w[1]+w[2]),m=u<w[0]?'ice':u<w[0]+w[1]?'iri':'cry',x=(90+60*k)*r.f(.7,1.3)/ORE[m].p;
 const q=x>20?Math.round(x/5)*5:Math.max(2,Math.round(x));return{o:i,d,m,q,cr:r5(q*ORE[m].p*S.r.encK*(1+S.r.encD/100*Math.abs(d-i)))}}
/* vagas da estação i: o frete em rota (a), a espera até reabrir (w, em s) ou o pedido. Sem posto em outro trecho, nenhuma */
function encOf(i){if(!encOn())return[];const s=encSt(i),T=beltT(),A=BT.encA||[],L=[];for(let v=0;v<S.r.encN;v++){const a=A.find(e=>e.o===i&&e.v===v),w=(s.t[v]||0)-T;
 L.push(a?{v,a}:w>0?{v,w}:{v,...encGen(i,v,s.n[v]||0)})}return L}
const encPk=id=>(BT.encA||[]).find(e=>e.id===id);
/* estação de destino da caixa b */
function encDst(b){const a=b.pk&&encPk(b.pk);return a?postHas(a.d):null}
/* a peça pode ser entregue na doca atual: tudo, menos caixa de encomenda para outra estação (caixa sem frete sai em qualquer uma) */
const encHere=h=>!h.pk||!encPk(h.pk)||encDst(h)===C.dock;
const encTow=()=>!!(G&&G.hooked.some(h=>h.pk));
/* carrega o frete da vaga v: paga o minério do estoque, grava em BT.encA e põe a caixa ao lado da nave, já no cabo se couber. Devolve o frete, ou null sem estoque */
function encTake(i,v){const e=encOf(i)[v];if(!e||e.w||e.a||!e.m||!pay({[e.m]:e.q},'encomenda'))return null;const A=BT.encA||(BT.encA=[]),id=BT.encI=(BT.encI||0)+1,a={id,o:i,d:e.d,v,m:e.m,q:e.q,cr:e.cr};A.push(a);
 if(G){const s=G.ship,dk=postHas(a.d),sg=dk&&dk.x<s.x?-1:1,b=spawnBox(s.x+sg*80,s.y,s.vx,s.vy);b.pk=id;b.vx=s.vx;b.vy=s.vy;const P=G.P;if(G.hooked.length<P.slots&&b.m<=P.maxFrag&&cargoM()+b.m<=P.cap){b.hk=true;G.hooked.push(b)}}
 saveM();saveBT();return a}
/* fecha o frete a: sai da lista e a vaga espera encCd s de cinturão pelo próximo pedido */
function encEnd(a){BT.encA=BT.encA.filter(e=>e!==a);const s=encSt(a.o);s.n[a.v]=(s.n[a.v]||0)+1;s.t[a.v]=beltT()+S.r.encCd}
/* caixa numa estação: no destino, paga o frete menos as trincas e devolve os créditos; em outra, devolve false e ela segue no cabo. Caixa sem frete (desistido) some e devolve 0 */
function encIn(b){const a=encPk(b.pk);if(!a)return 0;if(regI(C.dock.x)!==a.d)return false;const cr=r5(a.cr*crackK(b));credit({cr},'encomenda');encEnd(a);G.stats.enc=(G.stats.enc||0)+1;
 floatT(C.dock.x,C.dock.y-60,`ENCOMENDA ENTREGUE: +${fmt(cr)} cr`,PKM.c);sfx('entrega_rara')||snd(990,.18,'triangle',.06,300);buzz(30);saveM();saveBT();return cr}
/* desiste do frete: tira a caixa de onde estiver (blocos carregados ou save), devolve o minério ao estoque e fecha a vaga com a espera normal */
function encDrop(id){const a=encPk(id);if(!a)return null;if(G){const b=G.bodies.find(b=>b.pk===id);if(b)removeBody(b)}for(const k in BT.ch)if(BT.ch[k].some(o=>o.pk===id))BT.ch[k]=BT.ch[k].filter(o=>o.pk!==id);
 const g={[a.m]:a.q};gGive(g);spend({[a.m]:-a.q},'encomenda');encEnd(a);saveM();saveBT();return a}
/* na estação errada com a caixa no cabo: lembra o destino, uma vez a cada 8 s */
function encWarn(){if((G.encW||0)>G.t)return;const h=G.hooked.find(h=>h.pk),a=h&&encPk(h.pk);if(!a)return;G.encW=G.t+8;feedP(`Encomenda para ${encNm(a.d)}: siga voando`,PKM.c)}
/* rótulo sobre a caixa no cabo */
function encLbl(h){const a=encPk(h.pk);return a?'Encomenda → '+encNm(a.d):'Encomenda'}
/* legenda do mapa: fretes a entregar no trecho i */
const encMap=i=>(BT.encA||[]).filter(a=>a.d===i).map(a=>`<small style="color:${PKM.c}">Encomenda a entregar: ${fmt(a.q)} t de ${ORE[a.m].n} de ${encNm(a.o)}</small>`).join('');
/* seta na borda da tela para o destino da caixa no cabo, com a distância */
function encArrow(s){if(s.dead)return;const h=G.hooked.find(h=>h.pk),d=h&&encDst(h);if(!d||d===C.dock&&G.inDock)return;const q=Math.hypot(d.x-s.x,d.y-s.y)/1000;edgeArrow(d.x,d.y,PKM.c,`${(d.n||'Doca 7').toUpperCase()} · ${q.toFixed(1).replace('.',',')} km`)}
