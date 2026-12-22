// Fluxo de telas (show, setMode), pausa, início e menu da doca (encomendas, reparo, Hangar, Oficina, mapa, partir).
// Expõe: ovs, show, setMode, pause, resume, paintStart, playGame, newBelt, openDock, paintDock, paintEnc, encRow, initFluxo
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
/* encomendas da estação atual: uma linha por vaga (Carregar, em rota ou a espera), depois os fretes em rota saídos de outras estações. Sem posto em outro trecho, só o aviso */
function paintEnc(){const el=$('dkEnc'),on=S.f.enc&&BT;el.style.display=on?'':'none';if(!on)return;const i=regI(C.dock.x);
 if(!encOn()){el.innerHTML='<h3>Encomendas</h3><div class="enr off"><span>Construa um posto em outro trecho para abrir as encomendas entre estações</span></div>';return}
 el.innerHTML='<h3>Encomendas</h3>'+encOf(i).map(e=>e.a?encRow(e.a):e.w?`<div class="enr off"><span>Novo pedido em ${Math.ceil(e.w/60)} min de voo</span></div>`
  :`<div class="enr" style="--c:${ORE[e.m].c}"><span><b>${fmt(e.q)} t ${ORE[e.m].n}</b> → ${encNm(e.d)} · <span class="cst" style="--c:${ORE.cr.c}">${fmt(e.cr)} cr</span><small>no estoque: ${fmt(Math.floor(have(e.m)))} t · leve a caixa no cabo</small>${encXH(e)}</span><button class="b${have(e.m)>=e.q-1e-6?'':' no'}" id="bEnc${e.v}" data-v="${e.v}">Carregar</button></div>`).join('')
  +(BT.encA||[]).filter(a=>a.o!==i).map(encRow).join('')}
/* frete em rota: destino, pagamento e o botão Desistir (devolve o minério) */
const encRow=a=>`<div class="enr" style="--c:${PKM.c}"><span><b>Em rota: ${fmt(a.q)} t ${ORE[a.m].n}</b> → ${encNm(a.d)}<small>${fmt(a.cr)} cr na entrega · saiu de ${encNm(a.o)}</small>${encXH(a)}</span><button class="b" id="bEnx${a.id}" data-x="${a.id}">Desistir</button></div>`;
// Início, pausa e menu da doca. Chamada por main.js.
function initFluxo(){
$('bPlay').addEventListener('click',playGame);
$('bNew').addEventListener('click',()=>{const b=$('bNew');if(!b.dataset.c){b.dataset.c=1;b.textContent='Toque de novo para apagar tudo';setTimeout(()=>{delete b.dataset.c;b.textContent='Novo cinturão'},3000);return}delete b.dataset.c;b.textContent='Novo cinturão';newBelt()});
$('bSkip').addEventListener('click',()=>{sfx('ui_volta')||snd(300,.06,'triangle',.03);setMode('play')});
$('bDkHangar').addEventListener('click',()=>openHangar());
$('bDkOf').addEventListener('click',()=>{openTree(G.shipId,0,'dock');sfx('ui_abre')||snd(440,.1,'triangle',.04,200)});
$('bPause').addEventListener('click',pause);$('bResume').addEventListener('click',resume);
$('bQuit').addEventListener('click',()=>{saveM();saveBT();setMode('start')});
$('dkEnc').addEventListener('click',ev=>{const x=ev.target.closest('[data-x]');if(x){const a=encDrop(+x.dataset.x);if(a){sfx('ui_volta')||snd(300,.06,'triangle',.03);toast(`Encomenda cancelada: ${fmt(a.q)} t de ${ORE[a.m].n} de volta ao estoque`);paintDock()}return}
 const b=ev.target.closest('[data-v]');if(!b)return;const e=encTake(regI(C.dock.x),+b.dataset.v);
 if(!e){btnNo(b.id,'Falta minério no estoque para a encomenda','encno');toast('Falta minério no estoque',true);return}
 sfx('gancho_extra')||snd(520,.07,'triangle',.05,200);buzz(20);toast(`Caixa no cabo: leve até ${encNm(e.d)}`);paintDock()});
}
