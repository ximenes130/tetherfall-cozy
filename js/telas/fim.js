// Fim do cinturão: resumo do cinturão limpo e a opção de começar outro mantendo naves, árvore e Oficina.
// Expõe: hms, openEnd, paintEnd, nextBelt, initFim
function hms(s){const h=Math.floor(s/3600),m=Math.round(s%3600/60);return h?`${h} h ${m} min`:`${m} min`}
function openEnd(){paintEnd();setMode('end');sfx('cinturao_fim')||snd(660,.3,'triangle',.05,400);buzz([60,40,60])}
function paintEnd(){const st=BT.st,t=Object.values(st.t).reduce((a,b)=>a+b,0),sp={};for(const k in st.s)gAdd(sp,st.s[k]);
 $('endSum').innerHTML=`<li>Tempo no cinturão: <b>${hms(t)}</b></li><li>Entregue: <b>${gTxt(st.g)||'nada'}</b></li><li>Gasto em melhorias: <b>${gTxt(sp,'')||'nada'}</b></li><li>Postos: <b>${BT.docks.length}</b> · naves liberadas: <b>${Object.values(M.s).filter(s=>s.un).length} de ${Object.keys(SHIPS).length}</b></li>`}
/* cinturão novo (outra semente); progresso das naves, créditos e estoque continuam */
function nextBelt(){if(G&&G.binT>0){gGive(G.bin);saveM()}dropBT();G=null;playGame();toast('Novo cinturão: naves, Oficina e estoque continuam')}
// Botões da tela final. Chamada por main.js.
function initFim(){
$('bEndStay').addEventListener('click',()=>setMode('play'));$('bEndNew').addEventListener('click',nextBelt);
}
