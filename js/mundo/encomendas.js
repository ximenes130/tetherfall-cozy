// Encomendas da doca e dos postos: pedidos de gelo, irídio ou cristal do estoque, sorteados pela semente e pagos em créditos.
// Expõe: beltT, encSt, encGen, encOf, encDo
/* tempo de cinturão (s): só anda em voo, então ancorar e sair não renova os pedidos */
const beltT=()=>Object.values(BT.st.t).reduce((a,b)=>a+b,0);
/* estado da doca do trecho i (uma doca por trecho): pedidos cumpridos (n) e quando cada vaga reabre (t, em tempo de cinturão) */
const encSt=i=>{BT.enc=BT.enc||{};return BT.enc[i]||(BT.enc[i]={n:[],t:[]})};
/* pedido n da vaga v: minério pelo trecho (cristal só do 2º em diante), toneladas por um valor-alvo e pagamento com o prêmio encK sobre o preço do minério */
function encGen(i,v,n){const r=GEN.mkRng(BT.seed+'|enc'+i+','+v+','+n),w=[1,.35+.15*i,.12*i],u=r()*(w[0]+w[1]+w[2]),m=u<w[0]?'ice':u<w[0]+w[1]?'iri':'cry',x=(90+60*i)*r.f(.7,1.3)/ORE[m].p;
 const q=x>20?Math.round(x/5)*5:Math.max(2,Math.round(x));return{m,q,cr:r5(q*ORE[m].p*S.r.encK)}}
/* vagas da doca do trecho i: o pedido de cada uma ou, se ainda fechada, quanto falta para reabrir (w, em s) */
function encOf(i){const s=encSt(i),T=beltT(),L=[];for(let v=0;v<S.r.encN;v++){const w=(s.t[v]||0)-T;L.push(w>0?{v,w}:{v,...encGen(i,v,s.n[v]||0)})}return L}
/* entrega a encomenda v: paga o minério do estoque, credita e fecha a vaga por encCd s de cinturão. Devolve o pedido, ou null sem estoque */
function encDo(i,v){const e=encOf(i)[v];if(!e||e.w||!pay({[e.m]:e.q},'encomenda'))return null;const s=encSt(i);credit({cr:e.cr},'encomenda');s.n[v]=(s.n[v]||0)+1;s.t[v]=beltT()+S.r.encCd;
 if(G)G.stats.enc=(G.stats.enc||0)+1;saveM();saveBT();return e}
