// Fluxo de telas (show, setMode), pausa, início e menu da doca (encomendas, reparo, Hangar, Oficina, mapa, partir).
// Expõe: ovs, show, setMode, pause, resume, paintStart, playGame, newBelt, openDock, paintDock, paintEnc, initFluxo
const ovs=['ovStart','ovHelp','ovDock','ovBox','ovTree','ovPause','ovSet','ovRot','ovAd','ovHangar','ovMap','ovEnd','ovMc'];
function show(id){for(const o of ovs)$(o).classList.toggle('show',o===id);const play=!id;$('ctl').style.display=play?'grid':'none';$('bPause').style.display=play?'block':'none'}
function setMode(m){mode=m;show({start:'ovStart',help:'ovHelp',dock:'ovDock',box:'ovBox',tree:'ovTree',pause:'ovPause',set:'ovSet',ad:'ovAd',hangar:'ovHangar',map:'ovMap',end:'ovEnd',mc:'ovMc'}[m]||null);if(m==='set')paintAdTel();if(m==='start')paintStart();inp.joy=null;inp.aim=null;if(inp.mouse)inp.mouse.down=false;inp.brakeBtn=false;checkRot()}
function pause(){if(mode==='play')setMode('pause')}
function resume(){setMode('play')}
function paintStart(){$('bPlay').textContent=G?'Voltar ao cinturão':(M.n||0)>0||BT||ldJ('tf_belt',null)?'Continuar':'Começar'}
/* retoma o jogo salvo (ou começa um) de onde a nave parou */
function playGame(){const fresh=!G;if(fresh){startWorld();if(S.f.intro&&!RM)G.intro={t0:G.t,d:S.r.introT,dy:H/VS*.9}}setMode('play');if(fresh)briefShow();sfx('ui_abre')||snd(440,.1,'triangle',.04,200)}
function newBelt(){M=M0();saveM();G=null;dropBT();toast('Novo cinturão: progresso apagado');paintStart()}
function openDock(){paintDock();setMode('dock')}
function paintDock(){const g=G.lastTrip||{},sec=G.sec||{};$('dkTitle').textContent=`${C.dock.n||'Doca 7'} · ${sec.name||'Kaiden'}`;
 $('dkTrip').innerHTML=gVal(g)>0?`Última viagem: <b>${gTxt(g)}</b>`:'Nada entregue nesta viagem.';$('dkWallet').innerHTML=walletHtml();
 $('dkShip').textContent=`${SHIPS[G.shipId].n} nível ${G.shipLv} · ${G.tree.length} níveis de peças · Doca 7: ${OF.reduce((a,o)=>a+ofLv(o.id),0)} níveis`;paintEnc();paintRep();paintDkAds()}
/* encomendas da doca atual: uma linha por vaga, com o botão Entregar ou a espera até o próximo pedido */
function paintEnc(){const el=$('dkEnc'),on=S.f.enc&&BT;el.style.display=on?'':'none';if(!on)return;
 el.innerHTML='<h3>Encomendas</h3>'+encOf(regI(C.dock.x)).map(e=>e.w?`<div class="enr off"><span>Novo pedido em ${Math.ceil(e.w/60)} min de voo</span></div>`
  :`<div class="enr" style="--c:${ORE[e.m].c}"><span><b>${fmt(e.q)} t ${ORE[e.m].n}</b> → <span class="cst" style="--c:${ORE.cr.c}">${fmt(e.cr)} cr</span><small>no estoque: ${fmt(Math.floor(have(e.m)))} t</small></span><button class="b${have(e.m)>=e.q-1e-6?'':' no'}" id="bEnc${e.v}" data-v="${e.v}">Entregar</button></div>`).join('')}
// Início, pausa e menu da doca. Chamada por main.js.
function initFluxo(){
$('bPlay').addEventListener('click',playGame);
$('bNew').addEventListener('click',()=>{const b=$('bNew');if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo para apagar tudo';setTimeout(()=>{delete b.dataset.c;b.textContent='Novo cinturão'},3000);return}delete b.dataset.c;b.textContent='Novo cinturão';newBelt()});
$('bSkip').addEventListener('click',()=>{sfx('ui_volta')||snd(300,.06,'triangle',.03);setMode('play')});
$('bDkHangar').addEventListener('click',()=>openHangar());
$('bDkOf').addEventListener('click',()=>{openTree(G.shipId,0,'dock');sfx('ui_abre')||snd(440,.1,'triangle',.04,200)});
$('bPause').addEventListener('click',pause);$('bResume').addEventListener('click',resume);
$('bQuit').addEventListener('click',()=>{saveM();saveBT();setMode('start')});
$('dkEnc').addEventListener('click',ev=>{const b=ev.target.closest('[data-v]');if(!b)return;const e=encDo(regI(C.dock.x),+b.dataset.v);
 if(!e){btnNo(b.id,'Falta minério no estoque para a encomenda','encno');toast('Falta minério no estoque',true);return}
 sfx('entrega_rara')||snd(990,.18,'triangle',.06,300);buzz(20);toast(`Encomenda entregue: +${fmt(e.cr)} cr`);paintDock()});
}
