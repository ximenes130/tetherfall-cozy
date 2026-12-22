// Efeitos de módulo na partida (nanorrobôs) e níveis dos nós da árvore (da nave e dos ramos globais).
// Expõe: magR, magM, nanoCap, courV, courC, tLv, ndLv, nMax
const magR=L=>L?60+28*L:0,magM=L=>[0,5,8,12,16,22][Math.min(5,L)],nanoCap=L=>Math.round([0,30,50,80,110,150][Math.min(5,L)]*S.r.nanoCapK*((G&&G.P&&G.P.nanoK)||1));
/* drone courier: velocidade e carga por viagem no nível L */
function courV(L){return S.r.courV+S.r.courVN*(Math.max(1,L)-1)}
function courC(L){return S.r.courCap+S.r.courCapN*(Math.max(1,L)-1)}
const tLv=id=>(TC?TC.tree:G?G.tree:[]).filter(x=>x===id).length;
/* nó de ramo global (fr) guarda o nível em M.up; os da nave, na lista da árvore */
const ndLv=nd=>nd.fr?ofLv(nd.id):tLv(nd.id);
function nMax(nd){if(nd.fr)return ofMax(nd);const m=nd.max||1;if(!S.f.hangar||!nd.lvs)return m;return Math.max(1,nd.lvs.filter(x=>x<=shipLv()).length)}
