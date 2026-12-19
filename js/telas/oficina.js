// Oficina: compra de upgrades permanentes para toda a frota, a partir da doca.
// Expõe: openOf, paintOf, initOficina
function openOf(){paintOf();setMode('of')}
function paintOf(){$('ofWallet').innerHTML=walletHtml();
 $('ofList').innerHTML=OF.map((o,i)=>{if(!ofOn(o))return'';const L=ofLv(o.id),mx=ofMax(o),full=L>=mx,c=ofC(o),ok=!full&&canPay(c);return`<button class="b mod${L?' own':''}" data-i="${i}" ${ok?'':'disabled'}><i class="ic">${svgIc(o,L?'#22e6ff':'#a199bd')}</i><b>${o.n}</b><small>${full?'Nível máximo':L?`Nível ${L} → ${L+1} de ${mx}`:`Novo · até ${mx} níve${mx>1?'is':'l'}`}</small><span>${o.d}${o.nx&&!full?' '+o.nx(L+1):''}</span><em>${full?'Instalado':costHtml(c)}</em></button>`}).join('')}
// Botões da Oficina. Chamada por main.js.
function initOficina(){
$('ofList').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b||b.disabled)return;const o=OF[+b.dataset.i],L=ofLv(o.id);if(L>=ofMax(o)||!pay(ofC(o),'oficina'))return;M.up[o.id]=L+1;rebuildShip();saveM();sfx('compra')||snd(700,.15,'triangle',.05,300);buzz(15);toast(`${o.n} nível ${L+1}`);paintOf();const el=$('ofList').querySelector(`[data-i="${b.dataset.i}"]`);if(el)domLuck(el,1,'#22e6ff',false)});
$('bOfBack').addEventListener('click',openDock);
}
