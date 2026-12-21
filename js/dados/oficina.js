// Oficina global: ramos Frota e Coleta da árvore, com upgrades que valem para todas as naves (níveis em M.up).
// Expõe: OF, FROTA, TRR, TRM, TRN, ofLv, ofOn, ofMax, capsK, ofC, ofApply
/* g: ramo global (frota ou col); req: pré-requisito dentro do ramo; info: texto do nível na árvore */
const OF=[
 {id:'blind',g:'frota',n:'Blindagem da frota',d:'Casco máximo +23 por nível.',max:7,c:{cr:120,iri:6},f:(P,L)=>{P.hullMax+=23*L},ic:'<path d="M12 2l8 3v7c0 5-4 8.5-8 10-4-1.5-8-5-8-10V5z"/>'},
 {id:'escudo',g:'frota',req:'blind',n:'Escudo de energia',d:'Escudo de 25 por nível, absorve dano antes do casco e recarrega na doca.',max:3,c:{cr:200,cry:3},f:(P,L)=>{G.shieldMax+=25*L},ic:'<circle cx="12" cy="12" r="10" stroke-dasharray="3 3"/><path d="M12 6l5 2v4c0 3.5-2.5 5.5-5 6.5-2.5-1-5-3-5-6.5V8z"/>'},
 {id:'drone',g:'frota',req:'escudo',n:'Drone de escolta',d:'Um drone por nível atira sozinho em piratas, mísseis e meteoros.',max:3,c:{cr:300,iri:15,suc:20},f:(P,L)=>{G.drones=L},ic:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>'},
 {id:'seguro',g:'frota',req:'blind',n:'Seguro de carga',d:'Anula 1 trinca por viagem a cada nível. Renova ao ancorar.',max:3,c:{cr:150,ice:30},f:(P,L)=>{P.ins=L},ic:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'},
 {id:'tanque',g:'frota',n:'Tanque da frota',d:'Combustível máximo +28 por nível.',max:5,c:{cr:100,ice:20},f:(P,L)=>{P.fuelMax+=28*L},ic:'<rect x="5" y="6" width="14" height="16" rx="2"/><path d="M9 6V2h6v4M8 13h8"/>'},
 {id:'turbo',g:'frota',req:'tanque',n:'Turbo',d:'Propulsão +12% por nível.',max:4,c:{cr:150,ice:25},f:(P,L)=>{P.thrust*=1+.12*L},ic:'<path d="M12 2c3 3 4 7 4 11l-4 3-4-3c0-4 1-8 4-11z"/><path d="M8 13l-3 4h4M16 13l3 4h-4M10 20h4"/>'},
 {id:'radar',g:'frota',n:'Radar',d:'O mapa e o radar mostram mais a cada nível: piratas e mísseis, depois contêineres em dourado, depois a cor do minério já revelado.',info:L=>`Nível ${L}: ${['ameaças','ameaças e contêineres','ameaças, contêineres e minério'][L-1]}.`,max:3,c:{cr:150,cry:3},f:(P,L)=>{P.mapE=1;if(L>1)P.mapB=1;if(L>2)P.mapO=1},ic:'<circle cx="12" cy="12" r="9"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="3"/>'},
 {id:'sonda',g:'frota',req:'radar',n:'Sonda de prospecção',d:'Minério mais raro nos asteroides que você abre.',max:3,c:{cr:200,cry:5},f:(P,L)=>{G.luck+=300*L},ic:'<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M10 7v6M7 10h6"/>'},
 {id:'porao',g:'col',flag:'colCarga',n:'Porão ampliado',d:'Capacidade de carga +30 t por nível.',max:6,c:{cr:120,ice:25},f:(P,L)=>{P.cap+=30*L},ic:'<path d="M3 8l9-5 9 5v10l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v10"/>'},
 {id:'guincho',g:'col',req:'porao',flag:'colCarga',n:'Guincho pesado',d:'Fragmento máximo no gancho +16 t por nível.',max:4,c:{cr:120,iri:8},f:(P,L)=>{P.maxFrag+=16*L},ic:'<path d="M4 21h16M8 21V8h10"/><path d="M18 8v4"/><circle cx="18" cy="15" r="3"/>'},
 {id:'ganchoF',g:'col',req:'guincho',flag:'colCarga',n:'Gancho da frota',d:'+1 fragmento no cabo por nível.',max:4,c:{cr:250,iri:15,suc:15},f:(P,L)=>{P.slots+=L},ic:'<path d="M9 2v10a4 4 0 1 1-5.5 3.7"/><path d="M17 2v10a4 4 0 1 1-5.5 3.7"/>'},
 {id:'estab',g:'col',req:'porao',flag:'colEstab',n:'Estabilizador de carga',d:'A carga pesa 20% menos na aceleração por nível: viagens cheias mais rápidas.',max:4,c:{cr:150,ice:30},f:(P,L)=>{P.cargoK=Math.max(.25,P.cargoK*(1-.2*L))},ic:'<path d="M12 3v18M5 8h14M5 8l-3 7h6zM19 8l-3 7h6z"/>'},
 {id:'nano',g:'col',n:'Compartimento nano',d:'Nanorrobôs carregam 25% a mais por nível (precisa dos Nanorrobôs coletores da nave).',max:3,c:{cr:150,iri:10},f:(P,L)=>{P.nanoK=1+.25*L},ic:'<path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>'},
 {id:'dcol',g:'col',req:'nano',flag:'colDrone',n:'Drone coletor',d:'Um drone por nível busca peças pequenas soltas perto da nave e as põe no compartimento dos nanorrobôs.',info:L=>`Nível ${L}: ${L} drone${L>1?'s':''}, peças até ${8+4*L} t.`,max:4,c:{cr:250,ice:20,suc:15},f:(P,L)=>{P.cdN+=L;P.cdM=Math.max(P.cdM,8+4*L)},ic:'<path d="M12 5l5 5-5 5-5-5z"/><path d="M3 5h4M17 5h4M12 15v3"/><rect x="9" y="18" width="6" height="4" rx="1"/>'},
 {id:'capsula',g:'col',req:'dcol',flag:'colCaps',n:'Cápsula do nano',d:'Quando o compartimento dos nanorrobôs enche, uma cápsula leva tudo para a doca. Cada nível perde 10% a menos no envio.',info:L=>`Nível ${L}: perde ${capsK(L)}%.`,max:3,c:{cr:200,ice:20,iri:10},f:(P,L)=>{P.caps=L},ic:'<path d="M12 2c3 2 5 6 5 10v6H7v-6c0-4 2-8 5-10z"/><path d="M7 15l-3 4h3M17 15l3 4h-3M10 21h4"/><circle cx="12" cy="10" r="2"/>'},
 {id:'trator',g:'col',flag:'colTrator',n:'Raio trator da doca',d:'Docas e postos puxam e entregam peças soltas já quebradas que estejam perto, as mais próximas primeiro. Solte a carga perto da doca e siga.',info:L=>`Nível ${L}: ${TRN[L]} peças por vez, alcance ${TRR[L]}, peças até ${TRM[L]} t.`,max:3,c:{cr:300,iri:20,cry:3},f:(P,L)=>{P.trat=L},ic:'<path d="M4 20l6-6M8 20l4-4M4 16l4-4"/><circle cx="16" cy="8" r="5"/><path d="M14 8h4M16 6v4"/>'},
 {id:'rota',g:'col',req:'trator',flag:'colRota',n:'Rota comercial',d:'Um drone cargueiro por nível trabalha num trecho, em sequência a partir da doca: recolhe as peças soltas que você deixou lá e as envia à doca de tempos em tempos, com o jogo aberto.',info:L=>`Nível ${L}: drone cargueiro no trecho ${L+1}.`,max:4,c:{cr:400,ice:30,suc:20},f:()=>{},ic:'<path d="M3 17h18M3 17l2-6h14l2 6"/><circle cx="8" cy="20" r="1.5"/><circle cx="16" cy="20" r="1.5"/><path d="M12 11V4M9 6l3-2 3 2"/>'}
];
for(const o of OF)o.fr=1;
/* os dois ramos globais, anexados à árvore de toda nave (naves.js) */
const FROTA=[{b:'Frota',fr:1,nodes:OF.filter(o=>o.g==='frota')},{b:'Coleta',fr:1,nodes:OF.filter(o=>o.g==='col')}];
/* raio trator: alcance além da borda da doca, peça máxima e peças puxadas ao mesmo tempo, por nível */
const TRR=[0,260,360,460],TRM=[0,35,55,80],TRN=[0,2,4,6];
const ofLv=id=>(M.up&&M.up[id])||0;
const ofOn=o=>!o.flag||S.f[o.flag];
/* a rota comercial não passa do último trecho */
const ofMax=o=>o.id==='rota'&&BT?Math.max(1,Math.min(o.max,regN()-1)):o.max;
const capsK=L=>Math.max(0,S.r.capsLoss-10*(L-1));
function ofC(o){const L=ofLv(o.id),k=Math.pow(1.6,L)*S.r.costK,c={};for(const x in o.c)c[x]=x==='cr'?r5(o.c[x]*k):Math.ceil(o.c[x]*k);return c}
function ofApply(P){for(const o of OF){const L=ofLv(o.id);if(L&&ofOn(o))o.f(P,L)}}
