// Economia: créditos e estoque de minérios (M.cr, M.inv), ganhos de cada peça entregue e custos dos upgrades.
// Expõe: ORE, ORK, r5, have, gainOf, gAdd, gGive, gVal, gTxt, canPay, pay, spend, costHtml, walletHtml, cK, lvC,
//   unlockC, livC, BRM, nodeC
const ORE={
 cr:{n:'cr',c:'#ffd166',p:1},
 ice:{n:'gelo',c:'#7fd8ff',p:3},
 iri:{n:'irídio',c:'#c3a6ff',p:8},
 cry:{n:'cristal',c:'#ff5fd2',p:25},
 suc:{n:'sucata',c:'#ffb070',p:4}
};
const ORK=Object.keys(ORE),r5=n=>Math.max(5,Math.round(n/5)*5);
const have=k=>k==='cr'?M.cr:(M.inv[k]||0);
/* rocha vira créditos; gelo, irídio e cristal entram no estoque em toneladas; destroço paga créditos e sucata */
function gainOf(b){const q=b.fm*crackK(b);if(b.mat==='rock')return{cr:value(b)};if(b.mat==='wreck')return{cr:value(b),suc:wSuc(b)};if(ORE[b.mat])return{[b.mat]:b.m*q};return{}}
const gAdd=(d,g,k)=>{for(const x in g)d[x]=(d[x]||0)+g[x]*(k??1);return d};
function gGive(g){for(const x in g){if(x==='cr')M.cr+=g[x];else M.inv[x]=(M.inv[x]||0)+g[x]}}
const gVal=g=>ORK.reduce((a,k)=>a+(g[k]||0)*ORE[k].p,0);
/* s: sinal na frente (padrão +; passe '' para gastos) */
const gTxt=(g,s)=>ORK.filter(k=>(g[k]||0)>=.5).map(k=>`${s??'+'}${fmt(g[k])}${k==='cr'?' cr':' t '+ORE[k].n}`).join(' · ');
const canPay=c=>ORK.every(k=>!c[k]||have(k)>=c[k]-1e-6);
/* cat: categoria do gasto na telemetria do cinturão (nivel, nave, arvore, oficina, pintura, posto, reparo) */
function pay(c,cat){if(!canPay(c))return false;for(const k in c){if(k==='cr')M.cr-=c[k];else M.inv[k]-=c[k]}if(cat)spend(c,cat);return true}
function spend(c,cat){if(BT&&BT.st)gAdd(BT.st.s[cat]||(BT.st.s[cat]={}),c)}
const costHtml=c=>ORK.filter(k=>c[k]).map(k=>`<span class="cst${have(k)>=c[k]?'':' bad'}" style="--c:${ORE[k].c}">${fmt(c[k])}${k==='cr'?' cr':' t '+ORE[k].n}</span>`).join(' ')||'<span class="cst">grátis</span>';
const walletHtml=()=>ORK.map(k=>`<span class="wl" style="--c:${ORE[k].c}"><b>${fmt(Math.floor(have(k)))}</b> ${k==='cr'?'cr':'t '+ORE[k].n}</span>`).join('');
const cK=()=>S.r.costK;
const lvC=lv=>({cr:r5(80*Math.pow(1.35,lv-1)*cK()),iri:Math.ceil(8*Math.pow(1.35,lv-1)*cK())});
const unlockC=id=>{const r=SHIPS[id].req.rep;return{cr:r5(r*4*cK()),cry:Math.ceil(r/10*cK())}};
const livC=c=>c?{cr:r5(c*4*cK()),cry:Math.ceil(c/25*cK())}:{};
/* árvore: cada ramo da nave pede um minério (arma: irídio; carga e nave: gelo; sorte: cristal); ramos globais usam a tabela OF */
const BRM={arma:'iri',aux:'ice',nave:'ice',sorte:'cry'};
function nodeC(nd){if(nd.fr)return ofC(nd);const i=TREE.findIndex(t=>t.nodes.includes(nd)),br=i<0?'aux':TBR(TREE[i],i),m=BRM[br],c=(nd.cs?nd.cs[Math.min(tLv(nd.id),nd.cs.length-1)]:nd.c)*S.r.treeK;
 return{cr:r5(c*4),[m]:Math.ceil(m==='cry'?c/6:m==='iri'?c/3:c)}}
