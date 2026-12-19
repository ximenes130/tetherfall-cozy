// Aviso de rotação, tela cheia, instalação como app (PWA) e pausa ao trocar de aba.
// Expõe: checkRot, fsEl, inFrame, fsOK, ownUrl, paintFs, openOwn, toggleFs, instEv, isApp, appOS, instHelp, initPwa,
//   initTela
function checkRot(){const need=isTouch&&H>W&&!rotOk&&mode==='play';$('ovRot').classList.toggle('show',need)}
const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
let inFrame=false;try{inFrame=window.self!==window.top}catch(_){inFrame=true}
const fsOK=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled),ownUrl=/^https?:/.test(location.href)?location.href.split('#')[0]:null;
function paintFs(){for(const b of document.querySelectorAll('.fsb'))b.textContent=fsEl()?'Sair da tela cheia':fsOK?'Tela cheia':ownUrl&&inFrame?'Abrir em tela cheia (nova aba)':'Tela cheia'}
function openOwn(){const a=document.createElement('a');a.href=ownUrl;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()}
async function toggleFs(){if(!fsOK&&!fsEl()){if(ownUrl&&inFrame){openOwn();toast('Abrindo o jogo numa aba própria: lá o botão Tela cheia funciona');return}toast('O visualizador bloqueia tela cheia. No Android, abra no Chrome; no iPhone, use Compartilhar → Adicionar à Tela de Início.',1);return}try{if(fsEl()){await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{const el=document.documentElement,rq=el.requestFullscreen||el.webkitRequestFullscreen;if(!rq)throw new Error('sem suporte');await rq.call(el,{navigationUI:'hide'});try{await screen.orientation.lock('landscape')}catch(_){}}}
 catch(e){if(ownUrl&&inFrame){openOwn();toast('Tela cheia bloqueada aqui: abrindo o jogo numa aba própria')}else toast('Este navegador não deixou entrar em tela cheia. No iPhone, use Compartilhar → Adicionar à Tela de Início.',1)}setTimeout(paintFs,150)}

// PWA: service worker (jogar offline) e botão Instalar. Sem o convite do navegador (iPhone, por exemplo), o botão abre as instruções da ajuda.
let instEv=null;
const isApp=()=>matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone===true;
const appOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1)?'ios':/Android/.test(navigator.userAgent)?'and':'';
function instHelp(){const os=appOS();for(const d of document.querySelectorAll('#hInst [data-os]'))d.classList.toggle('on',d.dataset.os===os);helpFrom='start';setMode('help');$('hInst').scrollIntoView({block:'center'})}
function initPwa(){if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
$('bInst').hidden=!(isTouch&&ownUrl&&!isApp());
addEventListener('beforeinstallprompt',e=>{e.preventDefault();instEv=e;$('bInst').hidden=false});
addEventListener('appinstalled',()=>{instEv=null;$('bInst').hidden=true;toast('Tetherfall instalado: abra pelo ícone para jogar sem a barra do navegador')});
$('bInst').addEventListener('click',async()=>{if(!instEv){instHelp();return}instEv.prompt();let ok=false;try{ok=(await instEv.userChoice).outcome==='accepted'}catch(_){}instEv=null;if(ok)$('bInst').hidden=true})}

// Rotação, tela cheia, PWA e pausa ao sair da aba. Chamada por main.js.
function initTela(){
initPwa();
$('bRotOk').addEventListener('click',()=>{rotOk=true;checkRot()});
for(const b of document.querySelectorAll('.fsb'))b.addEventListener('click',toggleFs);paintFs();
document.addEventListener('fullscreenchange',()=>{paintFs();resize()});document.addEventListener('webkitfullscreenchange',()=>{paintFs();resize()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
}
