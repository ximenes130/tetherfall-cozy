// Anúncios simulados na doca, telemetria de anúncios e do cinturão, sessão e exportação em CSV.
// Expõe: ADP, today, T, saveT, tP, tD, usd, adOk, adOffer, adRun, showAd, adTick, adClose, paintDkAds,
//   paintAdTel, beltTel, DL, sessOn, initAnuncios
const ADP={p1:'1 · Dobrar viagem',p3:'3 · Reparo grátis'};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
let T={p:{},days:{},rev:0};try{Object.assign(T,ldJ('tf_ads',{}))}catch(e){}
const saveT=()=>{svJ('tf_ads',T)};
const tP=p=>T.p[p]||(T.p[p]={o:0,v:0,a:0,f:0}),tD=()=>{const k=today();return T.days[k]||(T.days[k]={v:0,rev:0,sess:0})};
const usd=v=>'US$ '+v.toFixed(v<1?3:2).replace('.',',');
function adOk(p){if(!G||!S.f.ads||!S.f['ad'+p.slice(1)])return false;if(tD().v>=S.r.adDay)return false;return(G.adUse[p]||0)<(p==='p1'?S.r.ad1N:1)}
function adOffer(p,key){const k=p+':'+key;if(G.adSeen[k])return;G.adSeen[k]=1;tP(p).o++;saveT()}
let adRun=null;
function showAd(p,label,onReward,back,onCancel){if(!adOk(p))return;const fail=Math.random()*100<S.r.adFail;adRun={p,onReward,onCancel,back,t:0,done:false,fail};
 $('adView').classList.toggle('fail',fail);$('adBar').style.width='0';$('adSub').textContent=fail?'':`${S.r.adDur} s`;$('bAdX').style.display=fail?'none':'block';
 $('adTxt').textContent=fail?'Nenhum anúncio disponível agora. Tente de novo mais tarde.':`Assista até o fim para receber: ${label}.`;
 const ok=$('bAdOk');ok.disabled=!fail;ok.textContent=fail?'Voltar':`Receber: ${label}`;
 if(fail){tP(p).f++;saveT()}else adRun.iv=setInterval(adTick,100);setMode('ad')}
function adTick(){const a=adRun;if(!a)return;a.t+=.1;const k=Math.min(1,a.t/S.r.adDur);$('adBar').style.width=(k*100)+'%';$('adSub').textContent=k<1?`${Math.ceil(S.r.adDur-a.t)} s`:'Concluído';
 if(k>=1&&!a.done){a.done=true;clearInterval(a.iv);$('bAdOk').disabled=false;$('bAdX').style.display='none';sfx('anuncio_pronto')||snd(880,.12,'triangle',.05);buzz(20)}}
function adClose(grant){const a=adRun;if(!a)return;clearInterval(a.iv);adRun=null;
 if(grant&&a.done){const rev=S.r.eCPMr/1000,d=tD();d.v++;d.rev+=rev;tP(a.p).v++;T.rev=(T.rev||0)+rev;saveT();G.adUse[a.p]=(G.adUse[a.p]||0)+1;G.stats.adV++;G.stats.adRev+=rev;setMode(a.back);a.onReward();sfx('anuncio_ok')||snd(990,.15,'triangle',.05,300)}
 else{if(!a.fail){tP(a.p).a++;saveT();G.stats.adAb++}setMode(a.back);if(a.onCancel)a.onCancel()}}
function paintDkAds(){const el=$('dkAds'),g=G.lastTrip||{},b=[];
 if(gVal(g)>=S.r.ad1Min&&G.dbl!==G.stats.anchors&&adOk('p1')){adOffer('p1',G.stats.anchors);b.push(`<button class="b ad" data-ad="p1">Dobrar esta viagem: ${gTxt(g)}</button>`)}
 if(repCost().miss>0&&adOk('p3')){adOffer('p3',G.stats.anchors);b.push('<button class="b ad" data-ad="p3">Reparo completo grátis</button>')}
 el.innerHTML=b.join('');el.style.display=b.length?'flex':'none'}
function paintAdTel(){const d=tD(),days=Object.values(T.days).filter(x=>x.v>0||x.sess>0).length||1,tr=T.rev||0;
 const rows=Object.keys(ADP).map(p=>{const t=tP(p);return`<tr><td>${ADP[p]}</td><td>${t.o}</td><td>${t.v}</td><td>${t.o?Math.round(t.v/t.o*100)+'%':'–'}</td><td>${t.a}</td><td>${t.f}</td></tr>`}).join('');
 $('adTel').innerHTML=`<p class="note">Hoje: ${d.v} de ${S.r.adDay} anúncios · ${usd(d.rev)} · ${d.sess} sess${d.sess===1?'ão':'ões'} (${d.sess?(d.v/d.sess).toFixed(1).replace('.',','):'0'} por sessão). Acumulado: ${usd(tr)} em ${days} dia${days>1?'s':''} · ARPDAU estimado ${usd(tr/days)} (um jogador).</p><div class="telw"><table class="tel"><tr><th>Placement</th><th>Ofertas</th><th>Vistos</th><th>Opt-in</th><th>Abandonos</th><th>Falhas</th></tr>${rows}</table></div>`+beltTel()}
/* telemetria do cinturão: tempo por trecho, ganho por hora (total e por origem), rota comercial por trecho e gasto por categoria */
function beltTel(){if(!BT)return'<p class="note">Cinturão: sem dados nesta sessão.</p>';const st=BT.st,t=Object.values(st.t).reduce((a,b)=>a+b,0),k=3600/Math.max(t,60),ph={};gAdd(ph,st.g,k);
 const rt=Object.keys(st.t).sort((a,b)=>a-b).map(i=>`Trecho ${+i+1}: ${hms(st.t[i])}`).join(' · ')||'nenhum',sp=Object.keys(st.s).map(k=>`<tr><td>${k}</td><td>${gTxt(st.s[k],'')}</td></tr>`).join('');
 const og=st.o||{},oh=Object.keys(og).sort((a,b)=>gVal(og[b])-gVal(og[a])).map(o=>`<tr><td>${o}</td><td>${gTxt(gAdd({},og[o],k))||'nada'}</td><td>${fmt(Math.round(gVal(og[o])*k))}</td></tr>`).join(''),ro=Object.keys(st.rt||{}).map(i=>`Trecho ${+i+1}: ${fmt(Math.round(st.rt[i]))} t`).join(' · ');
 const sg=Object.values(st.sg||{}).reduce((a,b)=>a+b,0);
 return`<p class="note">Cinturão: ${hms(t)} jogados · ${rt}. Ganho por hora: ${gTxt(ph)||'nada'}.${ro?` Rota comercial: ${ro}.`:''}${sg?` Segredos achados: ${sg}.`:''}</p><div class="telw"><table class="tel"><tr><th>Origem</th><th>Por hora</th><th>Valor/h</th></tr>${oh||'<tr><td colspan="3">nenhuma</td></tr>'}</table></div><div class="telw"><table class="tel"><tr><th>Gasto</th><th>Total</th></tr>${sp||'<tr><td colspan="2">nenhum</td></tr>'}</table></div>`}
let DL=null;try{if(window.claude&&claude.use)claude.use('downloads').then(d=>{DL=d}).catch(()=>{})}catch(e){}
let sessOn=false;
// Botões de anúncio e telemetria. Chamada por main.js.
function initAnuncios(){
$('bAdOk').addEventListener('click',()=>adClose(true));$('bAdX').addEventListener('click',()=>adClose(false));
$('dkAds').addEventListener('click',e=>{const bt=e.target.closest('[data-ad]');if(!bt)return;const p=bt.dataset.ad;
 if(p==='p1'){const g={...(G.lastTrip||{})};showAd(p,gTxt(g),()=>{G.dbl=G.stats.anchors;credit(g,'anuncio');saveM();G.stats.adCr+=g.cr||0;toast(`Viagem dobrada: ${gTxt(g)}`);paintDock()},'dock')}
 else if(p==='p3')showAd(p,'reparo completo',()=>{const pts=repCost().miss;G.ship.hull=G.P.hullMax;toast(`Casco reparado de graça (+${pts})`);paintDock()},'dock')});
$('bAdCsv').addEventListener('click',()=>{const L=[['placement','ofertas','vistos','optin_pct','abandonos','falhas'].join(',')];for(const p in ADP){const t=tP(p);L.push([ADP[p],t.o,t.v,t.o?Math.round(t.v/t.o*100):0,t.a,t.f].join(','))}L.push('','dia,vistos,receita_usd,sessoes');for(const k of Object.keys(T.days).sort()){const x=T.days[k];L.push([k,x.v,x.rev.toFixed(4),x.sess].join(','))}
 if(BT){const st=BT.st;L.push('','trecho,segundos');for(const i of Object.keys(st.t).sort((a,b)=>a-b))L.push([+i+1,Math.round(st.t[i])].join(','));L.push('','categoria,'+ORK.join(','));L.push(['ganho',...ORK.map(o=>Math.round(st.g[o]||0))].join(','));for(const k in st.s)L.push(['gasto_'+k,...ORK.map(o=>Math.round(st.s[k][o]||0))].join(','));for(const k in st.o||{})L.push(['origem_'+k,...ORK.map(o=>Math.round(st.o[k][o]||0))].join(','));L.push('','rota_trecho,toneladas');for(const i in st.rt||{})L.push([+i+1,Math.round(st.rt[i])].join(','))}
 const csv=L.join('\n'),fn='tetherfall_cozy_telemetria.csv';
 if(DL){DL.save({filename:fn,data:csv}).then(()=>toast('CSV salvo')).catch(()=>toast('Download cancelado',1));return}
 if(window.claude){toast('Download indisponível nesta visualização',1);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)});
$('bAdZero').addEventListener('click',()=>{T={p:{},days:{},rev:0};saveT();paintAdTel()});
}
