// Mapa do cinturão inteiro: blocos pelo progresso, trechos com perigo e meteoros, postos (construir e viajar) e a nave.
// Expõe: mapFrom, openMap, paintMap, regSeen, rotaTxt, mapAct, initMapa
let mapFrom='dock';
function openMap(){mapFrom=mode;paintMap();setMode('map')}
function paintMap(){const vr=G&&S.f.varre?G.P.varre:0,tr=rotaTr(),cv=$('mpCv'),bw=Math.min(innerWidth*.86,900),cs=Math.max(8,Math.floor(bw/BT.nx)),top=30,w=cs*BT.nx,h=top+cs*BT.ny+4,q=Math.min(devicePixelRatio||1,2);
 cv.width=w*q;cv.height=h*q;cv.style.width=w+'px';cv.style.height=h+'px';const x=cv.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);
 for(let i=0;i<regN();i++){const rg=regAt(i*BT.rw*BS),x0=i*BT.rw*cs,x1=Math.min(BT.nx,(i+1)*BT.rw)*cs,sn=regSeen(i),sk=sn&&rg.vis?rgbOf(rg.vis.B.sky[0]):[60,50,90];
  x.fillStyle=`rgba(${sk},.22)`;x.fillRect(x0,top,x1-x0,cs*BT.ny);x.strokeStyle='#ffffff40';x.strokeRect(x0+.5,top+.5,x1-x0-1,cs*BT.ny-1);
  x.fillStyle='#f1ecff';x.font='700 11px "Chakra Petch",sans-serif';x.textAlign='left';x.fillText(`T${i+1}`,x0+3,12);
  /* névoa: trecho não explorado mostra só o perigo, em pontos neutros */
  if(!sn){x.fillStyle='#a199bd';for(let k=0;k<rg.dz;k++)x.fillRect(x0+25+k*7,8,4,4);x.fillText('?',x0+(x1-x0)/2-3,top+cs*BT.ny/2+4);continue}
  for(let k=0;k<rg.per;k++){x.fillStyle='#ff5a4f';x.beginPath();x.moveTo(x0+24+k*9,14);x.lineTo(x0+28+k*9,6);x.lineTo(x0+32+k*9,14);x.closePath();x.fill()}
  for(let k=0;k<rg.met;k++){x.fillStyle='#ffb000';x.beginPath();x.arc(x0+28+(rg.per+k)*9,10,3,0,7);x.fill()}
  if(tr.includes(i)){const dx=x0+30+(rg.per+rg.met)*9+3;x.fillStyle='#b8ffcf';x.beginPath();x.moveTo(dx,5);x.lineTo(dx+5,10);x.lineTo(dx,15);x.lineTo(dx-5,10);x.closePath();x.fill()}
  x.fillStyle='#a199bd';x.font='600 10px "Chakra Petch",sans-serif';x.fillText(`${Math.floor(regPct(i)*100)}%`,x0+3,25)}
 for(let cx=0;cx<BT.nx;cx++)for(let cy=0;cy<BT.ny;cy++){const p=BT.p[cx+','+cy];if(p==null)continue;x.fillStyle=p>=1?'#22e6ff66':`rgba(255,255,255,${.06+.2*p})`;x.fillRect(cx*cs+1,top+cy*cs+1,cs-2,cs-2)}
 /* Varredura longa nível 2: blocos com contêiner fechado, em dourado */
 if(vr>1)for(let cx=0;cx<BT.nx;cx++)for(let cy=0;cy<BT.ny;cy++)if(chBox(cx,cy)){x.fillStyle='#ffd166';x.fillRect(cx*cs+cs/2-2,top+cy*cs+cs/2-2,4,4)}
 const k=cs/BS;for(const d of BT.docks){x.fillStyle='#22e6ff';x.fillRect(d.x*k-3,top+d.y*k-3,6,6)}
 /* carta: segredos do trecho no mapa, apagados depois de achados */
 if(sgOn())for(let i=0;i<regN();i++)if((BT.sgC&&BT.sgC[i])||(vr>2&&regSeen(i)))for(const o of sgOf(i))if(sgOn(o.k)){const f=sgS(o.id).f;x.fillStyle=f?'#a199bd88':'#fff3c4';x.font='700 11px sans-serif';x.textAlign='center';x.fillText('✦',o.x*k,top+o.y*k+4)}
 if(G){const s=G.ship;x.save();x.translate(s.x*k,top+s.y*k);x.rotate(s.ang);x.fillStyle='#fff';x.beginPath();x.moveTo(6,0);x.lineTo(-4,4);x.lineTo(-4,-4);x.closePath();x.fill();x.restore()}
 $('mpSum').textContent=`Cinturão ${Math.floor(beltPct()*100)}% limpo · ${Object.values(BT.p).filter(p=>p>=1).length} de ${BT.nx*BT.ny} blocos`;
 $('mpWal').innerHTML=walletHtml();
 $('mpLeg').innerHTML=Array.from({length:regN()},(_,i)=>{const rg=regAt(i*BT.rw*BS),dz=BT.dz?`perigo ${rg.dz} de ${BT.dz}`:'',fr=S.f.fronteira&&i&&S.r.frK?` · posto paga +${S.r.frK*i}%`:'';
  if(!regSeen(i))return`<div class="mpr"><b>Trecho ${i+1}</b> ???<small>${dz?dz+' · ':''}não explorado${vr?` · <span class="rich">${RICHN[rg.rich]}</span>`:''}${fr}${sgTxt(i,false)}</small>${rotaTxt(i,tr)}${mapAct(i)}</div>`;
  return`<div class="mpr${G&&regI(G.ship.x)===i?' on':''}"><b>Trecho ${i+1}</b> ${rg.name}<small>${Math.floor(regPct(i)*100)}% · ${dz?dz+' · ':''}<span class="${rg.per?'dng':'ok'}">${PERN[rg.per]}</span> · ${METN[rg.met]}${vr?` · <span class="rich">${RICHN[rg.rich]}</span>`:''}${trTxt(i)}${fr}${sgTxt(i,true)}</small>${rotaTxt(i,tr)}${mapAct(i)}</div>`}).join('')}
/* trecho já explorado (ou névoa desligada) */
const regSeen=i=>!S.f.nevoa||!!(BT.dsc&&BT.dsc[i]);
/* rota comercial do trecho: toneladas enviadas, ou onde comprar no próximo trecho da sequência */
function rotaTxt(i,tr){if(tr.includes(i))return`<small class="ok">Rota comercial: ${fmt(Math.round((BT.st.rt||{})[i]||0))} t enviadas</small>`;const o=OF.find(q=>q.id==='rota');
 return S.f.colRota&&i===tr.length+1&&ofLv('rota')<ofMax(o)?'<small>Rota comercial: disponível na Oficina</small>':''}
/* ação do trecho: viajar ao posto (só da doca), construir posto (trecho já visitado) ou aviso */
function mapAct(i){const d=postHas(i);if(d)return d===C.dock&&G&&G.inDock?`<small>${d.n}: você está aqui</small>`:mapFrom==='dock'?`<button class="b" data-t="${i}">Viajar até ${d.n}</button>`:`<small>${d.n}: viagem rápida pela doca</small>`;
 if(!postOk(i))return'<small>Visite o trecho para construir um posto</small>';const c=postC(i);return`<button class="b" data-b="${i}"${canPay(c)?'':' disabled'}>Construir posto: ${costHtml(c)}</button>`}
// Voltar, construir posto e viajar. Chamada por main.js.
function initMapa(){
$('mpLeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.b!=null){const i=+b.dataset.b;if(buildPost(i)){toast(`Posto ${i+1} construído: reabastece, entrega e abre Hangar e Oficina`);sfx('posto')||snd(700,.2,'triangle',.05,300);paintMap()}return}
 const d=postHas(+b.dataset.t);if(d){travelTo(d);toast(`Viagem até ${d.n}`);sfx('viagem')||snd(520,.25,'triangle',.05,400);openDock()}});
$('bMapBack').addEventListener('click',()=>{if(mapFrom==='dock')openDock();else setMode(mapFrom||'pause')});
$('bDkMap').addEventListener('click',openMap);$('bMap').addEventListener('click',openMap);
}
