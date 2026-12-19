// Ajuda e tela de configurações (flags, parâmetros e opções).
// Expõe: helpFrom, paintSet, tg, paintFlags, initConfig
let helpFrom='start';
function paintSet(){$('tAuto').textContent=S.autoBrake?'Ligado':'Desligado';$('tGrav').textContent=S.gravity?'Ligada':'Desligada';$('tHit').textContent=S.hitbox?'Sim':'Não';$('tSnd').textContent=S.sound?'Ligado':'Desligado';$('tMus').textContent=S.music?'Ligada':'Desligada';$('tShk').textContent=S.shakeOn?'Ligado':'Desligado';$('tVib').textContent=S.vib?'Ligada':'Desligada'}
const tg=(id,fn)=>$(id).addEventListener('click',()=>{fn();saveS();paintSet()});
function paintFlags(){$('flagBox').innerHTML=FLAGS.map(([k,n,g],i)=>`${g&&g!==(FLAGS[i-1]||[])[2]?`<h3 class="sh">${FGH[g]}</h3>`:''}<div class="tg${g==='a'&&k!=='ads'&&!S.f.ads?' dis':''}"><span>${n}</span><button class="b${S.f[k]?' on':''}" data-f="${k}">${S.f[k]?'Ligado':'Desligado'}</button></div>`).join('');
 $('parBox').innerHTML=PARS.map(([k,n,mi,ma,st,fl,hd])=>`${hd?`<h4 class="sh2">${hd}</h4>`:''}<div class="tg${!fl||S.f[fl]?'':' dis'}"><span>${n}</span><span class="stp"><button class="b" data-p="${k}" data-d="-1" aria-label="Diminuir">−</button><output>${String(S.r[k]).replace('.',',')}</output><button class="b" data-p="${k}" data-d="1" aria-label="Aumentar">+</button></span></div>`).join('')}
// Ajuda e configurações: botões, flags, parâmetros e textos iniciais. Chamada por main.js.
function initConfig(){
$('bHelp1').addEventListener('click',()=>{helpFrom='start';setMode('help')});$('bHelp2').addEventListener('click',()=>{helpFrom='pause';setMode('help')});$('hgHelp').addEventListener('click',()=>{helpFrom='hangar';setMode('help')});$('bHelpBack').addEventListener('click',()=>setMode(helpFrom));
$('bSet1').addEventListener('click',()=>{setFrom='start';setMode('set')});$('bSet2').addEventListener('click',()=>{setFrom='pause';setMode('set')});
$('bSetBack').addEventListener('click',()=>setMode(setFrom));
$('flagBox').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;S.f[b.dataset.f]=!S.f[b.dataset.f];saveS();if(G)rebuildShip();paintFlags()});
$('parBox').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const P=PARS.find(x=>x[0]===b.dataset.p);S.r[P[0]]=Math.round(Math.max(P[2],Math.min(P[3],S.r[P[0]]+P[4]*b.dataset.d))*100)/100;saveS();paintFlags()});
$('bParReset').addEventListener('click',()=>{S.f={...DEF_F};S.r={...DEF_R};saveS();if(G)rebuildShip();paintFlags()});
paintFlags();$('repTxt').textContent=String(S.r.repair).replace('.',',');$('ckL').textContent=S.r.crackLoss;$('ckM').textContent=S.r.crackMax;
tg('tAuto',()=>S.autoBrake=!S.autoBrake);tg('tGrav',()=>S.gravity=!S.gravity);tg('tHit',()=>S.hitbox=!S.hitbox);tg('tSnd',()=>S.sound=!S.sound);tg('tMus',()=>S.music=!S.music);tg('tShk',()=>S.shakeOn=!S.shakeOn);tg('tVib',()=>{S.vib=!S.vib;if(S.vib)buzz(60)});paintSet();
{const n=matW(700,false),f=matW(4300,false);$('zoneTxt').textContent=`Chance de raro por peça: no primeiro trecho, Irídio ${Math.round(n[2])}% e Cristal ${Math.round(n[3])}%; nos trechos mais ricos, Irídio ${Math.round(f[2])}% e Cristal ${Math.round(f[3])}%.`}
}
