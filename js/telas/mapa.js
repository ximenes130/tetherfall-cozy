// Mapa do cinturão inteiro: blocos pelo progresso, trechos com perigo e meteoros, postos e a nave.
// Expõe: mapFrom, openMap, paintMap, initMapa
let mapFrom='dock';
function openMap(){mapFrom=mode;paintMap();setMode('map')}
function paintMap(){const cv=$('mpCv'),bw=Math.min(innerWidth*.86,900),cs=Math.max(8,Math.floor(bw/BT.nx)),top=30,w=cs*BT.nx,h=top+cs*BT.ny+4,q=Math.min(devicePixelRatio||1,2);
 cv.width=w*q;cv.height=h*q;cv.style.width=w+'px';cv.style.height=h+'px';const x=cv.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);
 for(let i=0;i<regN();i++){const rg=regAt(i*BT.rw*BS),x0=i*BT.rw*cs,x1=Math.min(BT.nx,(i+1)*BT.rw)*cs,sk=rg.vis?rgbOf(rg.vis.B.sky[0]):[60,50,90];
  x.fillStyle=`rgba(${sk},.22)`;x.fillRect(x0,top,x1-x0,cs*BT.ny);x.strokeStyle='#ffffff40';x.strokeRect(x0+.5,top+.5,x1-x0-1,cs*BT.ny-1);
  x.fillStyle='#f1ecff';x.font='700 11px "Chakra Petch",sans-serif';x.textAlign='left';x.fillText(`T${i+1}`,x0+3,12);
  for(let k=0;k<rg.per;k++){x.fillStyle='#ff5a4f';x.beginPath();x.moveTo(x0+24+k*9,14);x.lineTo(x0+28+k*9,6);x.lineTo(x0+32+k*9,14);x.closePath();x.fill()}
  for(let k=0;k<rg.met;k++){x.fillStyle='#ffb000';x.beginPath();x.arc(x0+28+(rg.per+k)*9,10,3,0,7);x.fill()}
  x.fillStyle='#a199bd';x.font='600 10px "Chakra Petch",sans-serif';x.fillText(`${Math.floor(regPct(i)*100)}%`,x0+3,25)}
 for(let cx=0;cx<BT.nx;cx++)for(let cy=0;cy<BT.ny;cy++){const p=BT.p[cx+','+cy];if(p==null)continue;x.fillStyle=p>=1?'#22e6ff66':`rgba(255,255,255,${.06+.2*p})`;x.fillRect(cx*cs+1,top+cy*cs+1,cs-2,cs-2)}
 const k=cs/BS;for(const d of BT.docks){x.fillStyle='#22e6ff';x.fillRect(d.x*k-3,top+d.y*k-3,6,6)}
 if(G){const s=G.ship;x.save();x.translate(s.x*k,top+s.y*k);x.rotate(s.ang);x.fillStyle='#fff';x.beginPath();x.moveTo(6,0);x.lineTo(-4,4);x.lineTo(-4,-4);x.closePath();x.fill();x.restore()}
 $('mpSum').textContent=`Cinturão ${Math.floor(beltPct()*100)}% limpo · ${Object.values(BT.p).filter(p=>p>=1).length} de ${BT.nx*BT.ny} blocos`;
 $('mpLeg').innerHTML=Array.from({length:regN()},(_,i)=>{const rg=regAt(i*BT.rw*BS);return`<div class="mpr${G&&regI(G.ship.x)===i?' on':''}"><b>Trecho ${i+1}</b> ${rg.name}<small>${Math.floor(regPct(i)*100)}% · <span class="${rg.per?'dng':'ok'}">${PERN[rg.per]}</span> · ${METN[rg.met]}</small></div>`}).join('')}
// Voltar do mapa. Chamada por main.js.
function initMapa(){
$('bMapBack').addEventListener('click',()=>{if(mapFrom==='dock')openDock();else setMode(mapFrom||'pause')});
$('bDkMap').addEventListener('click',openMap);$('bMap').addEventListener('click',openMap);
}
