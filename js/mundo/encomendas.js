// Encomendas entre estações: frete de gelo, irídio ou cristal do estoque, levado numa caixa no cabo de uma estação a outra e pago em créditos no destino.
// Expõe: PKM, ENX, beltT, encSt, encDk, encOn, encNm, encGen, encOf, encPk, encDst, encHere, encTow, encTake, encEnd, encUrgK, encCL, encPay,
//   encIn, encDrop, encWarn, encXL, encXD, encXH, encLbl, encMap, encArrow, stepEnc
/* cores da caixa de encomenda: verde de estação, fora das cores dos minérios e do contêiner */
const PKM={c:'#b8ffcf',f:'#24503a'};
/* modificadores de frete, sorteados à parte ('|enx'): mais risco, frete maior (b: parâmetro do bônus; a urgente tem bônus que cai com o tempo) */
const ENX={
  urg:{n:'Urgente',c:'#ffb3a7',f:'encUrg',b:null},
  fra:{n:'Frágil',c:'#f1ecff',f:'encFra',b:'encFB'},
  vis:{n:'Visada',c:'#ff5a4f',f:'encVis',b:'encVB'},
  pes:{n:'Pesada',c:'#a199bd',f:'encPes',b:'encPB'}
};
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
   pagamento com o prêmio encK sobre o preço do minério e encD% por trecho de distância. Com chance encXP%, um modificador (x) entre os ligados;
   a visada só sai se o caminho cruza trecho com piratas e marca o ponto da emboscada (ax), longe das docas, num desses trechos */
function encGen(i,v,n){const D=encDk().filter(j=>j!==i);if(!D.length)return null;const r=GEN.mkRng(BT.seed+'|enr'+i+','+v+','+n),d=D[Math.floor(r()*D.length)],k=Math.max(i,d),w=[1,.35+.15*k,.12*k],u=r()*(w[0]+w[1]+w[2]),m=u<w[0]?'ice':u<w[0]+w[1]?'iri':'cry',x=(90+60*k)*r.f(.7,1.3)/ORE[m].p;
 const q=x>20?Math.round(x/5)*5:Math.max(2,Math.round(x)),X=GEN.mkRng(BT.seed+'|enx'+i+','+v+','+n),dir=Math.sign(d-i),pj=[];for(let j=Math.min(i,d);j<=Math.max(i,d);j++)if(regGet(j).per)pj.push(j);
 const K=Object.keys(ENX).filter(c=>S.f[ENX[c].f]&&(c!=='vis'||pj.length)),xm=X()<S.r.encXP/100&&K.length?K[Math.floor(X()*K.length)]:null,bk=xm&&ENX[xm].b?S.r[ENX[xm].b]/100:0;
 const e={o:i,d,m,q,cr:r5(q*ORE[m].p*S.r.encK*(1+S.r.encD/100*Math.abs(d-i))*(1+bk))};if(!xm)return e;e.x=xm;
 if(xm==='vis'){const j=pj[Math.floor(X()*pj.length)],sd=j===i?dir:j===d?-dir:X()<.5?-1:1;e.ax=Math.round((j+.5+sd*X.f(.2,.3))*BT.rw*BS)}return e}
/* vagas da estação i: o frete em rota (a), a espera até reabrir (w, em s) ou o pedido. Sem posto em outro trecho, nenhuma */
function encOf(i){if(!encOn())return[];const s=encSt(i),T=beltT(),A=BT.encA||[],L=[];for(let v=0;v<S.r.encN;v++){const a=A.find(e=>e.o===i&&e.v===v),w=(s.t[v]||0)-T;
 L.push(a?{v,a}:w>0?{v,w}:{v,...encGen(i,v,s.n[v]||0)})}return L}
const encPk=id=>(BT.encA||[]).find(e=>e.id===id);
/* estação de destino da caixa b */
function encDst(b){const a=b.pk&&encPk(b.pk);return a?postHas(a.d):null}
/* a peça pode ser entregue na doca atual: tudo, menos caixa de encomenda para outra estação (caixa sem frete sai em qualquer uma) */
const encHere=h=>!h.pk||!encPk(h.pk)||encDst(h)===C.dock;
const encTow=()=>!!(G&&G.hooked.some(h=>h.pk));
/* carrega o frete da vaga v: paga o minério do estoque, grava em BT.encA e põe a caixa ao lado da nave (maior na pesada), já no cabo se couber.
   A urgente guarda a saída (t0) e o tempo até o bônus zerar (ut); a visada, o ponto da emboscada (ax). Devolve o frete, ou null sem estoque */
function encTake(i,v){const e=encOf(i)[v];if(!e||e.w||e.a||!e.m||!pay({[e.m]:e.q},'encomenda'))return null;const A=BT.encA||(BT.encA=[]),id=BT.encI=(BT.encI||0)+1,a={id,o:i,d:e.d,v,m:e.m,q:e.q,cr:e.cr};A.push(a);
 if(e.x){a.x=e.x;if(e.x==='urg'){a.t0=beltT();a.ut=S.r.encUT*Math.abs(e.d-i)}if(e.ax!=null)a.ax=e.ax}
 if(G){const s=G.ship,dk=postHas(a.d),sg=dk&&dk.x<s.x?-1:1,b=mkBox(s.x,s.y,s.vx,s.vy,0,0,a.x==='pes'?Math.sqrt(S.r.encPM):1);b.x+=sg*(55+b.cr);b.pk=id;G.bodies.push(b);const P=G.P;if(G.hooked.length<P.slots&&b.m<=P.maxFrag&&cargoM()+b.m<=P.cap){b.hk=true;G.hooked.push(b)}}
 saveM();saveBT();return a}
/* fecha o frete a: sai da lista e a vaga espera encCd s de cinturão pelo próximo pedido */
function encEnd(a){BT.encA=BT.encA.filter(e=>e!==a);const s=encSt(a.o);s.n[a.v]=(s.n[a.v]||0)+1;s.t[a.v]=beltT()+S.r.encCd}
/* bônus da urgente agora (fração): encUB% na saída, caindo em linha reta até zero em ut s de voo */
const encUrgK=a=>a.x==='urg'?S.r.encUB/100*Math.max(0,1-(beltT()-a.t0)/a.ut):0;
/* perda por trinca da caixa (%): maior na frágil */
function encCL(b){const a=encPk(b.pk);return a&&a.x==='fra'?S.r.encFL:S.r.crackLoss}
/* frete a pagar pela caixa b: menos as trincas, mais o bônus da urgente */
const encPay=(a,b)=>r5(a.cr*Math.pow(1-encCL(b)/100,b.cracks)*(1+encUrgK(a)));
/* caixa numa estação: no destino, paga o frete e devolve os créditos; em outra, devolve false e ela segue no cabo. Caixa sem frete (desistido) some e devolve 0 */
function encIn(b){const a=encPk(b.pk);if(!a)return 0;if(regI(C.dock.x)!==a.d)return false;const cr=encPay(a,b);credit({cr},'encomenda');encEnd(a);G.stats.enc=(G.stats.enc||0)+1;
 floatT(C.dock.x,C.dock.y-60,`ENCOMENDA ENTREGUE: +${fmt(cr)} cr`,PKM.c);sfx('entrega_rara')||snd(990,.18,'triangle',.06,300);buzz(30);saveM();saveBT();return cr}
/* desiste do frete: tira a caixa de onde estiver (blocos carregados ou save), devolve o minério ao estoque e fecha a vaga com a espera normal */
function encDrop(id){const a=encPk(id);if(!a)return null;if(G){const b=G.bodies.find(b=>b.pk===id);if(b)removeBody(b)}for(const k in BT.ch)if(BT.ch[k].some(o=>o.pk===id))BT.ch[k]=BT.ch[k].filter(o=>o.pk!==id);
 const g={[a.m]:a.q};gGive(g);spend({[a.m]:-a.q},'encomenda');encEnd(a);saveM();saveBT();return a}
/* na estação errada com a caixa no cabo: lembra o destino, uma vez a cada 8 s */
function encWarn(){if((G.encW||0)>G.t)return;const h=G.hooked.find(h=>h.pk),a=h&&encPk(h.pk);if(!a)return;G.encW=G.t+8;feedP(`Encomenda para ${encNm(a.d)}: siga voando`,PKM.c)}
/* nome curto do modificador, com o bônus da urgente que ainda resta */
const encXL=a=>a.x==='urg'&&a.t0!=null?`Urgente +${Math.round(encUrgK(a)*100)}%`:ENX[a.x].n;
/* descrição do modificador no pedido (e) ou no frete em rota (com t0) */
function encXD(e){const n=Math.abs(e.d-e.o);if(e.x==='urg')return e.t0!=null?`Urgente: +${Math.round(encUrgK(e)*100)}% se entregar agora, caindo com o voo`:`Urgente: +${S.r.encUB}% na saída, caindo a zero em ${String(Math.round(S.r.encUT*n/30)/2).replace('.',',')} min de voo`;
 if(e.x==='fra')return`Frágil: cada trinca tira ${S.r.encFL}% do frete`;if(e.x==='vis')return e.amb?'Visada: a emboscada já passou':`Visada: emboscada pirata no trecho ${regI(e.ax)+1}; os piratas dela pagam em dobro`;
 return`Pesada: caixa de ${Math.round(16.32*S.r.encPM)} t no cabo`}
/* linha do modificador no menu da doca */
const encXH=e=>e.x?`<small style="color:${ENX[e.x].c}">${encXD(e)}</small>`:'';
/* rótulo sobre a caixa no cabo */
function encLbl(h){const a=encPk(h.pk);return a?'Encomenda → '+encNm(a.d)+(a.x?' · '+encXL(a):''):'Encomenda'}
/* legenda do mapa: fretes a entregar no trecho i */
const encMap=i=>(BT.encA||[]).filter(a=>a.d===i).map(a=>`<small style="color:${PKM.c}">Encomenda a entregar: ${fmt(a.q)} t de ${ORE[a.m].n} de ${encNm(a.o)}${a.x?' · '+encXL(a):''}</small>`).join('');
/* seta na borda da tela para o destino da caixa no cabo, com a distância */
function encArrow(s){if(s.dead)return;const h=G.hooked.find(h=>h.pk),d=h&&encDst(h);if(!d||d===C.dock&&G.inDock)return;const q=Math.hypot(d.x-s.x,d.y-s.y)/1000;edgeArrow(d.x,d.y,PKM.c,`${(d.n||'Doca 7').toUpperCase()} · ${q.toFixed(1).replace('.',',')} km`)}
/* etapa da simulação: a caixa visada no cabo chama a emboscada (uma vez) quando a nave passa do ponto marcado, no sentido da viagem */
function stepEnc(dt,s){if(s.dead||!BT||G.pending)return;for(const h of G.hooked){const a=h.pk&&encPk(h.pk);if(!a||a.x!=='vis'||a.amb||(s.x-a.ax)*Math.sign(a.d-a.o)<0)continue;
 a.amb=1;const rg=regAt(a.ax),n=Math.min(5,2+Math.floor(rg.i/2));G.pending=waveComp(n,1+rg.per);G.pending.amb=true;G.pendingN=n;G.waveWarn=1.2;band('EMBOSCADA: A CARGA ESTAVA MARCADA','#ff5a4f',2.4,true);saveBT();return}}
