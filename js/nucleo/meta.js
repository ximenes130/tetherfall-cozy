// Progresso salvo (M): créditos, estoque de minérios, naves (com as peças de cada uma), níveis da Doca 7 (up) e pinturas.
// Expõe: M0, M, bs, ensT, MARCO, TC, lvReq, ndOn
/* v4: peças por nave e Doca 7 como único ramo global; save anterior é descartado */
const M0=()=>({v:4,cr:0,inv:{ice:0,iri:0,cry:0,suc:0},sel:'pardal',n:0,liv:['cinturao'],up:{},s:{pardal:{lv:1,un:1},mula:{lv:1,un:0},vespa:{lv:1,un:0},ariete:{lv:1,un:0},broca:{lv:1,un:0},cargueiro:{lv:1,un:0}}});
let M=M0();try{const m=ldJ('tf_meta',null);if(m&&m.v===4){const b=M0(),bs=b.s;M=Object.assign(b,m);M.s=Object.assign(bs,m.s||{});M.inv=Object.assign(M0().inv,m.inv||{});M.up=m.up||{}}for(const k in M.s)if(!M.s[k].tree)M.s[k].tree=[]}catch(e){}
const ensT=()=>{for(const k in M.s)if(!M.s[k].tree)M.s[k].tree=[]};const saveM=()=>{ensT();svJ('tf_meta',M)};
const MARCO={2:'faixa de cor',3:'faixa dupla',4:'aletas',5:'silhueta nova e segundo motor',6:'painéis no casco',7:'antena',8:'motor mais intenso',9:'luzes nas pontas',10:'forma final dourada com rastro próprio'};
let TC=null;const shipLv=()=>TC?TC.lv:S.f.hangar&&G&&G.shipLv?G.shipLv:10;
const lvReq=nd=>S.f.hangar?(nd.lv||1):1;
const ndOn=nd=>(!nd.flag||S.f[nd.flag])&&(S.f.hangar||!nd.nw);
