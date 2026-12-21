// Oficina: árvore de módulos da nave mais os ramos globais Frota e Coleta; estado dos nós, compra, troca e desenho.
// Expõe: tsel, tTab, tFrom, TBR, TANC, treeBranches, altGroup, sanitizeAlt, nodeState, paintTree, openTree,
//   drawTreeBP, initArvore
let tsel=null,tTab=0,tFrom='hangar';
const TBR=(t,i)=>t.b==='Frota'?'frota':t.b==='Coleta'?'col':t.b==='Sorte'?'sorte':t.b==='Nave'?'nave':i===0?'arma':'aux';
const TANC={arma:{a:[15,0],p:[80,12]},aux:{a:[-11,0],p:[72,88]},nave:{a:[0,7],p:[88,50]},sorte:{a:[2,-6],p:[14,34]},frota:{a:[-5,-7],p:[16,70]},col:{a:[-9,6],p:[36,90]}};
function treeBranches(){return TREE.filter(t=>!t.flag||S.f[t.flag])}
function altGroup(nd){return nd.alt&&S.f.excl?TNODES.filter(n=>n.alt===nd.alt&&ndOn(n)):null}
function sanitizeAlt(id){if(!S.f.excl)return;const tr=M.s[id].tree,seen={},nodes=SHIPS[id].tree.flatMap(t=>t.nodes);for(const x of tr.slice()){const nd=nodes.find(n=>n.id===x);if(!nd||!nd.alt)continue;if(seen[nd.alt]&&seen[nd.alt]!==x){const k=tr.indexOf(x);tr.splice(k,1)}else seen[nd.alt]=x}saveM()}
function nodeState(nd){const lv=ndLv(nd),mx=nMax(nd),full=lv>=mx,own=lv>0,cst=nodeC(nd),sc=canPay(cst),lkL=lvReq(nd)>shipLv(),rq=nd.req&&TNODES.find(n=>n.id===nd.req),reqN=rq&&ndOn(rq)&&!ndLv(rq)?rq:null,grp=altGroup(nd),other=grp&&!own?grp.find(n=>n!==nd&&TC.tree.includes(n.id)):null;
 return{sc,lv,mx,full,own,cst,lkL,reqN,lock:lkL||!!reqN,grp,other,swap:!!other&&!lkL&&!reqN,ok:other?!lkL&&!reqN:!full&&!lkL&&!reqN&&sc}}
function paintTree(){const br=treeBranches();if(tTab>=br.length)tTab=0;const sh=SHIPS[TC.id];
 $('treeTitle').textContent=`Oficina · ${sh.n} nível ${TC.lv}`;$('treeSuc').innerHTML=walletHtml();
 $('treeSub').textContent=br[tTab].fr?'Ramo global: o que você compra aqui vale para todas as naves.':S.f.excl&&br.some(t=>t.nodes.some(n=>n.alt))?'Módulos com borda dourada são escolhas de 1 entre 2: dá para trocar de graça a qualquer momento.':'Módulos ficam instalados de vez nesta nave. Novos encaixes abrem conforme a nave sobe de nível.';
 // energy columns (FTL)
 $('treeTabs').innerHTML=br.map((t,i)=>{const ns=t.nodes.filter(ndOn);let bars='';for(const n of ns){const mxA=n.max||1,lv=ndLv(n),mx=nMax(n),grp=altGroup(n);if(grp&&grp[0]!==n)continue;const gOwn=grp?grp.some(g=>TC.tree.includes(g.id)):false;for(let k=0;k<(t.fr?1:mxA);k++){const on=grp?gOwn:k<lv,lk=lvReq(n)>shipLv()||k>=mx;bars=`<i class="${on?'on':lk?'lk':''}"></i>`+bars}}
  return`<button class="pcol${i===tTab?' on':''}${t.fr?' gl':''}" data-tab="${i}"><span class="bars">${bars}</span><b>${t.b}</b></button>`}).join('');
 // tags on blueprint
 $('treeTags').innerHTML=br.map((t,i)=>{const k=TBR(t,i),P=TANC[k].p;return`<button class="btag${i===tTab?' on':''}${t.fr?' gl':''}" data-tab="${i}" style="left:${P[0]}%;top:${P[1]}%">${t.b}</button>`}).join('');
 // DK tree
 const t=br[tTab],ns=t.nodes.filter(ndOn),dep={};const D=n=>{if(dep[n.id]!=null)return dep[n.id];const r=n.req&&ns.find(x=>x.id===n.req);return dep[n.id]=r?D(r)+1:0};ns.forEach(D);
 const cols={};for(const n of ns.slice().sort((a,b)=>lvReq(a)-lvReq(b))){(cols[dep[n.id]]=cols[dep[n.id]]||[]).push(n)}
 const pos={};/* X0: margem para o nome da primeira coluna não cortar */const CW=92,RH=84,X0=22,nC=Object.keys(cols).length,nR=Math.max(...Object.values(cols).map(a=>a.length));
 for(let c=0;c<nC;c++){const arr=cols[c]||[];arr.sort((a,b)=>((a.req?pos[a.req]:0)||0)-((b.req?pos[b.req]:0)||0));arr.forEach((n,r)=>pos[n.id]=r+(nR-arr.length)/2)}
 const W=nC*CW,H=nR*RH;if(!tsel||!ns.find(n=>n.id===tsel)){const f=ns.find(n=>{const st=nodeState(n);return st.ok&&!st.own})||ns[0];tsel=f&&f.id}
 let lines='',tiles='',forks='';
 for(const n of ns){const x=dep[n.id]*CW+X0,y=pos[n.id]*RH+8,st=nodeState(n);
  if(n.req){const p=ns.find(q=>q.id===n.req);if(p){const px=dep[p.id]*CW+X0+44,py=pos[p.id]*RH+8+22,mx=(px+x)/2,on=ndLv(p)>0;lines+=`<path d="M${px} ${py}H${mx}V${y+22}H${x}" class="${on?'on':''}"/>`}}
  const mxA=n.max||1,pips=mxA>1?`<span class="np">${Array.from({length:mxA},(_,i)=>`<i class="${i<st.lv?'on':i>=st.mx?'lk':''}"></i>`).join('')}</span>`:'';
  const cls=['tile',st.own?'own':'',st.lock&&!st.own?'lock':'',!st.own&&st.ok&&!st.swap?'buy':'',n.alt&&S.f.excl?'alt':'',tsel===n.id?'sel':''].join(' ');
  tiles+=`<button class="${cls}" data-id="${n.id}" style="left:${x}px;top:${y}px">${svgIc(MI(n.mod||n.id),st.own?'#0b1020':st.lock?'#5d667c':'#cfd6e6')}${pips}<small>${n.n}</small></button>`}
 const seenG={};for(const n of ns){if(!n.alt||!S.f.excl||seenG[n.alt])continue;const g=ns.filter(q=>q.alt===n.alt);if(g.length<2)continue;seenG[n.alt]=1;const a=g[0],b=g[1];if(dep[a.id]===dep[b.id]){const x=dep[a.id]*CW+X0-9,y=(pos[a.id]+pos[b.id])/2*RH+8+22;forks+=`<span class="fork" style="left:${x}px;top:${y}px">ou</span>`}}
 $('treeBox').innerHTML=`<div class="dkin" style="width:${W+X0+8}px;height:${H+18}px"><svg width="${W+X0+8}" height="${H+18}">${lines}</svg>${tiles}${forks}</div>`;
 $('treeSys').innerHTML=`<b>${t.b}</b><span>${ns.reduce((a,n)=>a+Math.min(ndLv(n),n.max||1),0)}/${ns.reduce((a,n)=>a+(n.max||1),0)} ${t.fr?'níveis · toda a frota':'instalados'}</span>`;
 // detail
 const nd=TNODES.find(n=>n.id===tsel);if(!nd){$('treeDet').innerHTML='';return}const st=nodeState(nd);
 let info=nd.d;if(nd.info)info+=` <i class="hi">${st.lv?nd.info(st.lv)+(st.full?'':' → '+nd.info(st.lv+1).replace(/^Nível \d+: /,'')):nd.info(1)}</i>`;
 if(st.grp&&st.grp.length>1){const o=st.grp.find(n=>n!==nd);info+=` <i class="hg">Escolha 1 de 2: ${nd.n} ou ${o.n}. Trocar é grátis.</i>`}
 let warn='';if(st.lkL)warn=`Liberado com a nave no nível ${lvReq(nd)}.`;else if(st.reqN)warn=`Requer ${st.reqN.n}.`;
 const btn=st.full&&!st.swap?`<span class="tchip ok">${(nd.max||1)>1?'Nível máximo':'Instalado'}</span>`:st.swap?`<button class="b tbuy pri" id="bTreeBuy">Trocar<small>grátis</small></button>`:`<button class="b tbuy${st.ok?' pri':''}" id="bTreeBuy" ${st.ok?'':'disabled'}>${st.own?'Nível '+(st.lv+1):'Instalar'}<small>${costHtml(st.cst)}</small></button>`;
 $('treeDet').innerHTML=`<div class="dic">${svgIc(MI(nd.mod||nd.id),'#22e6ff')}</div><div class="dtx"><b>${nd.n}</b><small>${info}</small>${warn?`<em>${warn}</em>`:''}</div><div>${btn}</div>`}
/* abre a Oficina na nave id, na aba tab (índice ou nome do ramo); from: 'dock' ou 'hangar', para onde volta */
function openTree(id,tab,from){ensT();sanitizeAlt(id);TC={id,tree:M.s[id].tree,lv:M.s[id].lv};TREE=SHIPS[id].tree;TNODES=TREE.flatMap(t=>t.nodes);tsel=null;
 tTab=typeof tab==='string'?Math.max(0,treeBranches().findIndex(t=>t.b===tab)):tab||0;tFrom=from||'hangar';$('bTreeBack').textContent=tFrom==='dock'?'Voltar à doca':'Voltar ao Hangar';paintTree();setMode('tree')}
function drawTreeBP(){const cv2=$('treeCv');if(!cv2||!TC)return;const w=cv2.clientWidth,h=cv2.clientHeight;if(!w||!h)return;const dp=Math.min(devicePixelRatio||1,2);if(cv2.width!==Math.round(w*dp)||cv2.height!==Math.round(h*dp)){cv2.width=Math.round(w*dp);cv2.height=Math.round(h*dp)}
 const c=cv2.getContext('2d'),t=performance.now()/1000,br=treeBranches();c.setTransform(dp,0,0,dp,0,0);c.fillStyle='#0a1426';c.fillRect(0,0,w,h);
 c.strokeStyle='#22e6ff14';c.lineWidth=1;for(let x=0;x<w;x+=16){c.beginPath();c.moveTo(x+.5,0);c.lineTo(x+.5,h);c.stroke()}for(let y=0;y<h;y+=16){c.beginPath();c.moveTo(0,y+.5);c.lineTo(w,y+.5);c.stroke()}
 c.strokeStyle='#22e6ff2a';for(let x=0;x<w;x+=64){c.beginPath();c.moveTo(x+.5,0);c.lineTo(x+.5,h);c.stroke()}for(let y=0;y<h;y+=64){c.beginPath();c.moveTo(0,y+.5);c.lineTo(w,y+.5);c.stroke()}
 const cx=w*.5,cy=h*.52,sc=Math.min(w,h)/54,toS=a=>[cx+a[1]*sc,cy-a[0]*sc];
 br.forEach((b,i)=>{const k=TBR(b,i),A=toS(TANC[k].a),P=[TANC[k].p[0]/100*w,TANC[k].p[1]/100*h],on=i===tTab;c.strokeStyle=on?'#22e6ff':'#22e6ff55';c.lineWidth=on?1.6:1;c.setLineDash(on?[]:[3,3]);c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(P[0],A[1]+(P[1]-A[1])*.0);c.lineTo(P[0],P[1]);c.stroke();c.setLineDash([]);c.fillStyle=on?'#22e6ff':'#22e6ff88';c.beginPath();c.arc(A[0],A[1],on?3+Math.sin(t*5):2.2,0,7);c.fill()});
 if(S.f.n3d&&r3Ready())bp3Draw(c,w,h,dp,cx,cy,sc);else{c.save();c.translate(cx,cy);c.scale(sc,sc);c.rotate(-Math.PI/2);c.globalAlpha=.95;drawShip(c,TC.id,TC.lv,{t});c.restore()}}
// Abas, nós e compra na árvore de módulos. Chamada por main.js.
function initArvore(){
$('treeTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tTab=+b.dataset.tab;tsel=null;paintTree();sfx('ui_toque')||snd(500,.04,'triangle',.03)});
$('treeTags').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tTab=+b.dataset.tab;tsel=null;paintTree();sfx('ui_toque')||snd(500,.04,'triangle',.03)});
$('treeBox').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(!b)return;tsel=b.dataset.id;paintTree();sfx('ui_toque')||snd(640,.03,'triangle',.02)});
$('treeDet').addEventListener('click',e=>{if(e.target.closest('#bTreeBuy')==null)return;const nd=TNODES.find(n=>n.id===tsel);if(!nd)return;const st=nodeState(nd);
 if(st.swap){const tr=TC.tree,k=tr.indexOf(st.other.id);if(k<0)return;tr[k]=nd.id;saveM();sfx('ui_confirma')||snd(560,.12,'triangle',.05,200);toast(`Trocado: ${st.other.n} → ${nd.n}`);paintTree();return}
 if(nd.fr){if(!st.ok||!pay(st.cst,'oficina'))return;M.up[nd.id]=ndLv(nd)+1;saveM();if(G){rebuildShip();TREE=SHIPS[TC.id].tree;TNODES=TREE.flatMap(t=>t.nodes)}sfx('compra')||snd(700,.15,'triangle',.05,300);buzz(15);toast(`${nd.n} nível ${ndLv(nd)} · toda a frota`);paintTree();const el=$('treeBox').querySelector(`[data-id="${nd.id}"]`);if(el)domLuck(el,1,'#7fe08a',false);return}
 if(!st.ok||!pay(st.cst,'arvore'))return;TC.tree.push(nd.id);saveM();sfx('compra')||snd(700,.15,'triangle',.05,300);buzz(15);toast((nd.max||1)>1?`${nd.n} nível ${tLv(nd.id)}`:`${nd.n} instalado na nave`);const el=$('treeBox').querySelector(`[data-id="${nd.id}"]`);paintTree();const el2=$('treeBox').querySelector(`[data-id="${nd.id}"]`);if(el2)domLuck(el2,1,'#22e6ff',false)})
$('bTreeBack').addEventListener('click',()=>{const id=TC&&TC.id;TC=null;if(G){if(G.shipId===id)rebuildShip();else{TREE=SHIPS[G.shipId].tree;TNODES=TREE.flatMap(t=>t.nodes)}}if(tFrom==='dock'&&G){openDock();return}paintHangar();setMode('hangar')});
}
