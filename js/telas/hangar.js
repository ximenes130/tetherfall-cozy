// Hangar (aberto da doca): escolha e troca de nave, desbloqueio, nível e pinturas, sem interromper o cinturão.
// Expõe: hgSel, hgPv, openHangar, reqBest, hgNodes, hgLvSel, hgLvTxt, paintHangar, hgStep, drawHangar,
//   initHangar
let hgSel='pardal',hgPv=false;
function openHangar(){hgSel=G?G.shipId:M.s[M.sel]&&M.s[M.sel].un?M.sel:'pardal';hgPv=false;paintHangar();setMode('hangar');sfx('ui_abre')||snd(440,.1,'triangle',.04,200)}
const reqBest=r=>Math.max(...r.any.map(k=>M.s[k].un?M.s[k].lv:0));const canUnlock=id=>{const r=SHIPS[id].req;return!!r&&reqBest(r)>=r.lv&&canPay(unlockC(id))};
function hgNodes(id){return SHIPS[id].tree.filter(t=>!t.flag||S.f[t.flag]).flatMap(t=>t.nodes.filter(nd=>!nd.flag||S.f[nd.flag]))}
let hgLvSel=null,hgLvTxt=null;
function paintHangar(){const id=hgSel,sh=SHIPS[id],st=M.s[id],un=!!st.un,lv=st.lv,max=lv>=10,cost=lvC(lv),nodes=hgNodes(id),now=nodes.filter(n=>(n.lv||1)<=lv).length,cur=G&&G.shipId===id;
 $('hgRep').innerHTML=walletHtml();{const tb=$('hgTreeB');tb.style.display=un?'':'none';tb.textContent=`Árvore · ${(st.tree||[]).length} módulos`}
 $('hgDots').innerHTML=SHIP_IDS.map(k=>`<i class="${k===id?'on':''}"></i>`).join('');
 const nxt=L=>{const a=nodes.filter(n=>(n.lv||1)===L).map(n=>n.n),b=nodes.filter(n=>n.lvs&&n.lvs.indexOf(L)>0).map(n=>`${n.n} nível ${n.lvs.indexOf(L)+1}`);return[...a,...b]};
 let h=`<h3>${sh.n}<small>${sh.cls}${cur?' · em uso':''}</small></h3>`;
 const lvTxt=L=>{const list=L===1?nodes.filter(x=>(x.lv||1)===1).map(x=>x.n):nxt(L);return`<b>Nível ${L}</b> · ${sh.attr} +${3*(L-1)}%${list.length?' · '+list.join(', '):''}${MARCO[L]?` · visual: ${MARCO[L]}`:''}`};hgLvTxt=lvTxt;
 if(un){const sel=hgLvSel&&hgLvSel.id===id?hgLvSel.L:Math.min(10,lv+1);
  h+=`<div class="lvt" role="group" aria-label="Níveis da nave">${Array.from({length:10},(_,i)=>{const L=i+1,mk=(L===1?nodes.some(x=>(x.lv||1)===1):nxt(L).length>0),vis=!!MARCO[L];return`<button type="button" data-lv="${L}" class="${L<=lv?'on':L===lv+1?'nx':''}${L===sel?' sel':''}" aria-label="Nível ${L}">${L}${mk?'<i class="m"></i>':''}${vis?'<i class="v"></i>':''}</button>`}).join('')}</div>
  <small class="hn">${max?'Nível máximo':`Nível ${lv+1}: ${costHtml(cost)}`}</small>
  <p class="lvd" id="hgLvD">${lvTxt(sel)}</p><p class="lvlg"><i></i>módulo novo <i class="v"></i>visual novo · toque num nível para ver</p>`}
 else{const r=sh.req,bb=reqBest(r);h+=`<p class="hgL">Bloqueada</p><p class="note">Requer ${r.any.map(k=>SHIPS[k].n).join(' ou ')} no nível ${r.lv} (${bb>=r.lv?'ok':'melhor atual: '+(bb||'nenhuma')}) e ${costHtml(unlockC(id))}.</p>`}
 h+=`<div class="hgsc"><ul class="facts"><li>Arma: <b>${sh.arma}</b></li><li>${sh.d}</li>${un?`<li>Bônus de nível: ${sh.attr} +${3*(lv-1)}% (3% por nível)</li><li>Árvore: ${now} de ${nodes.length} módulos liberados · ${new Set(st.tree||[]).size} instalados</li>`:''}</ul><div id="hgHull"></div></div>`;
 $('hgInfo').innerHTML=h;
 $('hgTree').innerHTML='';
 const up=$('hgUp');if(un){up.textContent=max?'Nível máximo':`Subir para nível ${lv+1}`;up.disabled=max||!canPay(cost)}else{up.textContent='Desbloquear';up.disabled=!canUnlock(id)}
 up.classList.toggle('pri',!up.disabled);
 const pv=$('hgPv');pv.style.display=un&&!max?'':'none';pv.textContent=hgPv?'Ver nível atual':'Prévia do próximo nível';
 const go=$('hgGo');go.disabled=!un||cur;go.textContent=cur?`${sh.n} em uso`:un?`Usar ${sh.n}`:'Nave bloqueada';go.classList.toggle('pri',!go.disabled);paintLiv(id,un)}
function hgStep(d){const i=SHIP_IDS.indexOf(hgSel);hgSel=SHIP_IDS[(i+d+SHIP_IDS.length)%SHIP_IDS.length];hgPv=false;paintHangar();sfx('ui_toque')||snd(500,.05,'triangle',.03)}
function drawHangar(){const cv2=$('hgCv'),w=cv2.clientWidth,h=cv2.clientHeight;if(!w||!h)return;const dp=Math.min(devicePixelRatio||1,2);if(cv2.width!==Math.round(w*dp)||cv2.height!==Math.round(h*dp)){cv2.width=Math.round(w*dp);cv2.height=Math.round(h*dp)}
 const c=cv2.getContext('2d'),t=performance.now()/1000,st=M.s[hgSel],un=!!st.un,L=Math.min(10,st.lv+(hgPv&&un?1:0));c.setTransform(dp,0,0,dp,0,0);
 if(S.f.n3d&&r3Ready())hg3Draw(c,w,h,dp,hgSel,L,un);else{const g=c.createRadialGradient(w/2,h*.5,10,w/2,h*.5,Math.max(w,h)*.6);g.addColorStop(0,'#1d1233');g.addColorStop(1,'#0a0812');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<40;i++){const x=(i*97.3+t*6*(1+i%3))%w,y=(i*53.7)%h;c.fillStyle=`rgba(255,255,255,${.15+.25*((i*7)%3)/2})`;c.fillRect(x,y,1.5,1.5)}
 c.strokeStyle=(SHIPS[hgSel].col)+'44';c.lineWidth=1.5;c.beginPath();c.ellipse(w/2,h*.78,w*.26,h*.08,0,0,7);c.stroke();
 c.save();c.translate(w/2,h*.48);const sc=Math.min(w,h)/58;c.scale(sc,sc);c.rotate(-Math.PI/2+Math.sin(t*.7)*.3);drawShip(c,hgSel,L,{thr:un,t,sil:!un});c.restore()}
 if(hgPv&&un){c.fillStyle='#ffd166';c.font='700 13px "Chakra Petch",sans-serif';c.textAlign='center';c.fillText(`PRÉVIA · NÍVEL ${L}`,w/2,20)}
 else if(!un){c.fillStyle='#ffffff88';c.font='700 13px "Chakra Petch",sans-serif';c.textAlign='center';c.fillText('BLOQUEADA',w/2,20)}}
// Hangar: navegação entre naves, compra, troca de nave e pinturas. Chamada por main.js.
function initHangar(){
$('hgPrev').addEventListener('click',()=>hgStep(-1));$('hgNext').addEventListener('click',()=>hgStep(1));
$('hgPv').addEventListener('click',()=>{hgPv=!hgPv;paintHangar()});
$('hgUp').addEventListener('click',()=>{const id=hgSel,st=M.s[id],card=$('ovHangar').querySelector('.card');
 if(!st.un){if(!canUnlock(id)||!pay(unlockC(id),'nave'))return;st.un=1;saveM();hgPv=false;paintHangar();domLuck(card,3,SHIPS[id].col);return}
 if(st.lv>=10||!pay(lvC(st.lv),'nivel'))return;st.lv++;saveM();if(G&&G.shipId===id)rebuildShip();hgPv=false;paintHangar();domLuck(card,MARCO[st.lv]&&[5,10].includes(st.lv)?3:2,'#ffd166')});
$('hgGo').addEventListener('click',()=>{if(!M.s[hgSel].un||!G||G.shipId===hgSel)return;M.sel=hgSel;saveM();rebuildShip();G.ship.fuel=G.P.fuelMax;paintHangar();toast(`${SHIPS[hgSel].n} pronta na doca`);sfx('ui_abre')||snd(440,.1,'triangle',.04,200)});
$('hgBack').addEventListener('click',()=>G?openDock():setMode('start'));
$('hgTreeB').addEventListener('click',()=>{const id=hgSel;if(!M.s[id].un)return;ensT();sanitizeAlt(id);TC={id,tree:M.s[id].tree,lv:M.s[id].lv};TREE=SHIPS[id].tree;TNODES=TREE.flatMap(t=>t.nodes);tsel=null;tTab=0;paintTree();setMode('tree')});
$('bRepAdd').addEventListener('click',()=>{gGive({cr:1000,ice:200,iri:60,cry:15,suc:30});saveM();toast('+1.000 cr e minérios de teste')});
$('bMetaZero').addEventListener('click',()=>{newBelt()});
$('hgInfo').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b||!hgLvTxt)return;const L=+b.dataset.lv;hgLvSel={id:hgSel,L};$('hgInfo').querySelectorAll('[data-lv]').forEach(x=>x.classList.toggle('sel',x===b));$('hgLvD').innerHTML=hgLvTxt(L)});
$('hgLiv').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;const k=b.dataset.l,id=hgSel,c=(LIV.find(x=>x[0]===k)||[])[1]||0;M.liv=M.liv||['cinturao'];
 if(!M.liv.includes(k)){if(!pay(livC(c),'pintura')){toast(`Faltam recursos para a pintura ${GEN.FAC[k].nome}`);return}M.liv.push(k);domLuck($('ovHangar').querySelector('.card'),2,GEN.hex(GEN.FAC[k].pal.neon))}
 M.s[id].pin=k;saveM();if(G&&G.shipId===id)r3Purge();paintHangar();sfx('ui_confirma')||snd(520,.08,'triangle',.04,200)});
}
