// Doca 7: ramo global da Oficina, com melhorias da estação que valem para todas as naves (níveis em M.up).
// Expõe: OF, DOCA, TRR, TRM, TRN, ofLv, ofOn, ofMax, capsK, roboP, ofC, ofApply
/* req: pré-requisito dentro do ramo; info: texto do nível; h: linha de catálogo; v: atributos mostrados antes e depois */
const OF=[
 {id:'radar',n:'Rede de radar',d:'O mapa e o radar mostram mais a cada nível: piratas e mísseis, depois contêineres em dourado, depois a cor do minério já revelado.',h:'Balizas que a Doca 7 espalha pelo cinturão. Toda nave que passa lê o que elas veem.',info:L=>`Nível ${L}: ${['ameaças','ameaças e contêineres','ameaças, contêineres e minério'][L-1]}.`,max:3,c:{cr:150,cry:3},f:(P,L)=>{P.mapE=1;if(L>1)P.mapB=1;if(L>2)P.mapO=1},ic:'<circle cx="12" cy="12" r="9"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="3"/>'},
 {id:'detector',req:'radar',flag:'segredos',n:'Detector de anomalias',d:'O minimapa e o radar marcam segredos por perto. No nível 2, as armadilhas aparecem em vermelho e o eco fantasma é desmascarado.',h:'Sensor da estação afinado para o que não é rocha.',info:L=>`Nível ${L}: ${L>1?'segredos e armadilhas':'segredos'} no radar.`,max:2,c:{cr:180,cry:4},f:(P,L)=>{P.det=L},ic:'<path d="M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>'},
 {id:'sonda',req:'radar',n:'Sonda de levantamento',d:'Minério mais raro nos asteroides que você abre, com qualquer nave.',h:'A estação lança sondas que mapeiam os veios do cinturão e mandam o levantamento para a frota.',max:3,c:{cr:200,cry:5},f:(P,L)=>{P.luck+=300*L},ic:'<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M10 7v6M7 10h6"/>'},
 {id:'seguro',n:'Seguro de carga',d:'Anula 1 trinca por viagem a cada nível. Renova ao ancorar.',h:'Apólice do sindicato dos mineiros, paga na Doca 7. Vale para a nave que estiver em uso.',max:3,c:{cr:150,ice:30},f:(P,L)=>{P.ins=L},ic:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'},
 {id:'robos',flag:'robos',n:'Robôs de reparo',d:'Ao ancorar numa doca ou posto, robôs consertam de graça parte do casco que falta. No nível 3, o casco inteiro.',h:'Enxame de manutenção da estação. Trabalha enquanto a nave está presa à doca, sem cobrar.',info:L=>`Nível ${L}: conserta ${roboP(L)}% do casco que falta, sem custo.`,max:3,c:{cr:120,suc:15},f:()=>{},ic:'<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-3-3z"/>'},
 {id:'trator',flag:'colTrator',n:'Raio trator',d:'Docas e postos puxam e entregam peças soltas já quebradas que estejam perto, as mais próximas primeiro. Solte a carga perto da doca e siga.',h:'Emissor no mastro da estação. Os postos recebem a mesma peça.',info:L=>`Nível ${L}: ${TRN[L]} peças por vez, alcance ${TRR[L]}, peças até ${TRM[L]} t.`,max:3,c:{cr:300,iri:20,cry:3},f:(P,L)=>{P.trat=L},ic:'<path d="M4 20l6-6M8 20l4-4M4 16l4-4"/><circle cx="16" cy="8" r="5"/><path d="M14 8h4M16 6v4"/>'},
 {id:'rota',req:'trator',flag:'colRota',n:'Rota comercial',d:'Um drone cargueiro por nível trabalha num trecho, em sequência a partir da doca: recolhe as peças soltas que você deixou lá e as envia à doca de tempos em tempos, com o jogo aberto.',h:'Cargueiros pequenos da estação que fazem a linha entre os trechos.',info:L=>`Nível ${L}: drone cargueiro no trecho ${L+1}.`,max:4,c:{cr:400,ice:30,suc:20},f:()=>{},ic:'<path d="M3 17h18M3 17l2-6h14l2 6"/><circle cx="8" cy="20" r="1.5"/><circle cx="16" cy="20" r="1.5"/><path d="M12 11V4M9 6l3-2 3 2"/>'}
];
for(const o of OF){o.fr=1;o.lv=1}
/* o ramo global, anexado à árvore de toda nave (naves.js) */
const DOCA={b:'Doca 7',k:'doca',fr:1,s:'Melhorias da estação: o que você compra aqui vale para todas as naves.',nodes:OF};
/* raio trator: alcance além da borda da doca, peça máxima e peças puxadas ao mesmo tempo, por nível */
const TRR=[0,260,360,460],TRM=[0,35,55,80],TRN=[0,2,4,6];
const ofLv=id=>(M.up&&M.up[id])||0;
const ofOn=o=>!o.flag||S.f[o.flag];
/* a rota comercial não passa do último trecho */
const ofMax=o=>o.id==='rota'&&BT?Math.max(1,Math.min(o.max,regN()-1)):o.max;
/* robôs de reparo: % do casco que falta consertado ao ancorar (nível 3 com o padrão: tudo) */
const roboP=L=>L>=3?100:Math.min(100,S.r.robo*L);
const capsK=L=>Math.max(0,S.r.capsLoss-10*(L-1));
function ofC(o){const L=ofLv(o.id),k=Math.pow(1.6,L)*S.r.costK,c={};for(const x in o.c)c[x]=x==='cr'?r5(o.c[x]*k):Math.ceil(o.c[x]*k);return c}
/* u: níveis a aplicar (padrão M.up); a tela passa uma cópia para mostrar o próximo nível */
function ofApply(P,u){u=u||M.up||{};for(const o of OF){const L=u[o.id]||0;if(L&&ofOn(o))o.f(P,L)}}
