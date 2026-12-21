// Fluxo de telas (show, setMode), pausa, início e menu da doca (reparo, Hangar, Oficina, mapa, partir).
// Expõe: ovs, show, setMode, pause, resume, paintStart, playGame, newBelt, openDock, paintDock, initFluxo
const ovs=['ovStart','ovHelp','ovDock','ovBox','ovTree','ovPause','ovSet','ovRot','ovAd','ovHangar','ovMap','ovEnd'];
function show(id){for(const o of ovs)$(o).classList.toggle('show',o===id);const play=!id;$('ctl').style.display=play?'grid':'none';$('bPause').style.display=play?'block':'none'}
function setMode(m){mode=m;show({start:'ovStart',help:'ovHelp',dock:'ovDock',box:'ovBox',tree:'ovTree',pause:'ovPause',set:'ovSet',ad:'ovAd',hangar:'ovHangar',map:'ovMap',end:'ovEnd'}[m]||null);if(m==='set')paintAdTel();if(m==='start')paintStart();inp.joy=null;inp.aim=null;if(inp.mouse)inp.mouse.down=false;inp.brakeBtn=false;checkRot()}
function pause(){if(mode==='play')setMode('pause')}
function resume(){setMode('play')}
function paintStart(){$('bPlay').textContent=G?'Voltar ao cinturão':(M.n||0)>0||BT||ldJ('tf_belt',null)?'Continuar':'Começar'}
/* retoma o jogo salvo (ou começa um) de onde a nave parou */
function playGame(){const fresh=!G;if(fresh){startWorld();if(S.f.intro&&!RM)G.intro={t0:G.t,d:S.r.introT,dy:H/VS*.9}}setMode('play');if(fresh)briefShow();sfx('ui_abre')||snd(440,.1,'triangle',.04,200)}
function newBelt(){M=M0();saveM();G=null;dropBT();toast('Novo cinturão: progresso apagado');paintStart()}
function openDock(){paintDock();setMode('dock')}
function paintDock(){const g=G.lastTrip||{},sec=G.sec||{};$('dkTitle').textContent=`${C.dock.n||'Doca 7'} · ${sec.name||'Kaiden'}`;
 $('dkTrip').innerHTML=gVal(g)>0?`Última viagem: <b>${gTxt(g)}</b>`:'Nada entregue nesta viagem.';$('dkWallet').innerHTML=walletHtml();
 $('dkShip').textContent=`${SHIPS[G.shipId].n} nível ${G.shipLv} · ${new Set(G.tree).size} módulos · Frota: ${OF.reduce((a,o)=>a+ofLv(o.id),0)} níveis`;paintRep();paintDkAds()}
// Início, pausa e menu da doca. Chamada por main.js.
function initFluxo(){
$('bPlay').addEventListener('click',playGame);
$('bNew').addEventListener('click',()=>{const b=$('bNew');if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo para apagar tudo';setTimeout(()=>{delete b.dataset.c;b.textContent='Novo cinturão'},3000);return}delete b.dataset.c;b.textContent='Novo cinturão';newBelt()});
$('bSkip').addEventListener('click',()=>{sfx('ui_volta')||snd(300,.06,'triangle',.03);setMode('play')});
$('bDkHangar').addEventListener('click',()=>openHangar());
$('bDkOf').addEventListener('click',()=>{openTree(G.shipId,'Frota','dock');sfx('ui_abre')||snd(440,.1,'triangle',.04,200)});
$('bPause').addEventListener('click',pause);$('bResume').addEventListener('click',resume);
$('bQuit').addEventListener('click',()=>{saveM();saveBT();setMode('start')});
}
