// Oficina: upgrades permanentes que valem para todas as naves, com níveis e custo crescente.
// Expõe: OF, ofLv, ofC, ofApply
const OF=[
 {id:'tanque',n:'Tanque extra',d:'Combustível máximo +25 por nível.',max:4,c:{cr:100,ice:20},f:(P,L)=>{P.fuelMax+=25*L},ic:'<rect x="5" y="6" width="14" height="16" rx="2"/><path d="M9 6V2h6v4M8 13h8"/>'},
 {id:'blind',n:'Blindagem da frota',d:'Casco máximo +15 por nível.',max:4,c:{cr:120,iri:6},f:(P,L)=>{P.hullMax+=15*L},ic:'<path d="M12 2l8 3v7c0 5-4 8.5-8 10-4-1.5-8-5-8-10V5z"/>'},
 {id:'turbo',n:'Turbo',d:'Propulsão +8% por nível.',max:3,c:{cr:150,ice:25},f:(P,L)=>{P.thrust*=1+.08*L},ic:'<path d="M12 2c3 3 4 7 4 11l-4 3-4-3c0-4 1-8 4-11z"/><path d="M8 13l-3 4h4M16 13l3 4h-4M10 20h4"/>'},
 {id:'seguro',n:'Seguro de carga',d:'Anula 1 trinca por viagem a cada nível. Renova ao ancorar.',max:3,c:{cr:150,ice:30},f:(P,L)=>{P.ins=L},ic:'<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'},
 {id:'nano',n:'Compartimento nano',d:'Nanorrobôs carregam 25% a mais por nível (precisa dos Nanorrobôs coletores da árvore).',max:3,c:{cr:150,iri:10},f:(P,L)=>{P.nanoK=1+.25*L},ic:'<path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>'},
 {id:'escudo',n:'Escudo de energia',d:'Escudo de 25 por nível, absorve dano antes do casco e recarrega na doca.',max:3,c:{cr:200,cry:3},f:(P,L)=>{G.shieldMax+=25*L},ic:'<circle cx="12" cy="12" r="10" stroke-dasharray="3 3"/><path d="M12 6l5 2v4c0 3.5-2.5 5.5-5 6.5-2.5-1-5-3-5-6.5V8z"/>'},
 {id:'sonda',n:'Sonda de prospecção',d:'Minério mais raro nos asteroides que você abre.',max:3,c:{cr:200,cry:5},f:(P,L)=>{G.luck+=300*L},ic:'<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6M10 7v6M7 10h6"/>'},
 {id:'radar',n:'Radar de minério',d:'O mapa mostra a cor do minério já revelado e os contêineres.',max:1,c:{cr:250,cry:4},f:P=>{P.mapO=1;P.mapB=1},ic:'<circle cx="12" cy="12" r="9"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="3"/>'},
 {id:'drone',n:'Drone de escolta',d:'Um drone por nível atira sozinho em piratas, mísseis e meteoros.',max:3,c:{cr:300,iri:15,suc:20},f:(P,L)=>{G.drones=L},ic:'<circle cx="12" cy="12" r="3"/><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>'}
];
const ofLv=id=>(M.up&&M.up[id])||0;
function ofC(o){const L=ofLv(o.id),k=Math.pow(1.6,L)*S.r.costK,c={};for(const x in o.c)c[x]=x==='cr'?r5(o.c[x]*k):Math.ceil(o.c[x]*k);return c}
function ofApply(P){for(const o of OF){const L=ofLv(o.id);if(L)o.f(P,L)}}
