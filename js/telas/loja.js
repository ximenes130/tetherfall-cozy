// Loja do comerciante: vagas da parada (compra, venda, peça, carta, contêiner), fechar negócio e voltar ao voo.
// Expõe: mcRow, openMc, paintMc, initLoja
/* linha da vaga j: título, preço ou pagamento, nota, botão e se dá para fechar agora */
function mcRow(e,j,sold){const P=s=>`<span class="cst" style="--c:${ORE.cr.c}">+${fmt(s)} cr</span>`,st=m=>`no estoque: ${fmt(Math.floor(have(m)))} t`;let t,c,n,ok,b='Comprar',col=MCC;
 if(e.k==='venda'){col=ORE[e.m].c;t=`${fmt(e.q)} t ${ORE[e.m].n}`;c=costHtml({cr:e.cr});n=st(e.m);ok=canPay({cr:e.cr})}
 else if(e.k==='compra'){col=ORE[e.m].c;t=`Compra ${fmt(e.q)} t ${ORE[e.m].n}`;c=P(e.cr);n=st(e.m);ok=have(e.m)>=e.q-1e-6;b='Vender'}
 else if(e.k==='peca'){const v=mcPcOk(e);t=`${e.nm} ${e.lv}`;c=costHtml(e.c);n=!v?(e.fr||G.shipId===e.sh?'já instalada':`só para a ${SHIPS[e.sh].n}`):`${e.fr?'Doca 7':'peça da '+SHIPS[e.sh].n} · ${S.r.mcD}% mais barata`;ok=v&&canPay(e.c)}
 else if(e.k==='carta'){t='Carta de segredos';c=costHtml({cr:e.cr});n='revela no mapa os segredos de um trecho';ok=sgCartaI()>=0&&canPay({cr:e.cr})}
 else{t='Contêiner selado';c=costHtml({cr:e.cr});n=`do trecho ${BT.mc.i+1}: abre na hora`;ok=canPay({cr:e.cr})}
 if(sold)return`<div class="enr off" style="--c:${col}"><span><b>${t}</b><small>negócio fechado</small></span></div>`;
 return`<div class="enr" style="--c:${col}"><span><b>${t}</b> → ${c}<small>${n}</small></span><button class="b${ok?'':' no'}" id="bMc${j}" data-j="${j}">${b}</button></div>`}
function openMc(){if(!mcOn()||!BT.mc)return;paintMc();setMode('mc');sfx('comerciante')||snd(660,.12,'triangle',.05,200)}
function paintMc(){const m=BT.mc;$('mcTitle').textContent=mcName();$('mcSub').textContent=`Trecho ${m.i+1} · parte em ~${Math.max(1,Math.ceil(mcLeft()/60))} min de voo`;$('mcWal').innerHTML=walletHtml();
 $('mcIt').innerHTML=m.it.map((e,j)=>mcRow(e,j,m.s>>j&1)).join('')}
// Vagas e botão de voltar. Chamada por main.js.
function initLoja(){
$('mcIt').addEventListener('click',ev=>{const b=ev.target.closest('[data-j]');if(!b)return;const e=mcBuy(+b.dataset.j);
 if(!e){btnNo(b.id,'Faltam recursos ou a oferta já não serve','mcno');toast('Negócio recusado: faltam recursos',true);return}
 sfx('entrega_rara')||snd(990,.18,'triangle',.06,300);buzz(20);
 if(e.k==='caixa'){G.boxBack=openMc;openBox();return}
 toast(e.k==='compra'?`Vendido: +${fmt(e.cr)} cr`:e.k==='venda'?`Comprado: +${fmt(e.q)} t ${ORE[e.m].n}`:e.k==='peca'?`${e.nm} ${e.lv} instalada`:'Carta comprada');paintMc()});
$('bMcBack').addEventListener('click',()=>{sfx('ui_volta')||snd(300,.06,'triangle',.03);setMode('play')});
}
