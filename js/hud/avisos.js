// Notificações sem obstruir a tela: feed, faixa de eventos e botão negado.
// Expõe: NT, feedP, band, btnNo, ntReset, drawBand, drawFeed
const NT={feed:[],band:null,seen:{}};
function feedP(txt,col='#f1ecff',key=txt){if(!G||mode!=='play'){toast(txt);return}const f=NT.feed.find(x=>x.key===key&&G.t-x.t0<3.2);if(f){f.n++;f.t0=G.t;f.txt=txt;return}NT.feed.unshift({txt,col,key,t0:G.t,n:1});if(NT.feed.length>4)NT.feed.length=4}
function band(txt,col='#22e6ff',dur=1.8,crit){if(!G){toast(txt);return}NT.band={txt,col,t0:G.t,dur,crit};if(crit)buzz(70)}
function btnNo(id,txt,key){const b=$(id);if(b&&isTouch){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope')}sfx('ui_negado')||snd(150,.07,'square',.03,-50);buzz(25);if(G&&!NT.seen[key]){NT.seen[key]=1;feedP(txt,'#ff8a80',key)}else if(!isTouch&&G)floatT(G.ship.x,G.ship.y-34,txt,'#ff8a80')}
function ntReset(){NT.feed=[];NT.band=null;NT.seen={}}
function drawBand(y){const b=NT.band;if(!b)return false;const k=(G.t-b.t0)/b.dur;if(k>=1){NT.band=null;return false}const a=k<.12?k/.12:k>.8?(1-k)/.2:1,sc=k<.12?.85+.15*k/.12:1;
 ctx.save();ctx.globalAlpha=a;ctx.translate(W/2,y);ctx.scale(sc,sc);ctx.font='700 16px "Pixelify Sans","Chakra Petch",sans-serif';ctx.textAlign='center';const tw=ctx.measureText(b.txt).width+28;
 ctx.fillStyle='#0a0812d9';ctx.fillRect(-tw/2,-15,tw,24);ctx.fillStyle=b.col;ctx.fillRect(-tw/2,-15,tw,2);ctx.fillRect(-tw/2,7,tw,2);if(b.crit){ctx.globalAlpha=a*(.5+.5*Math.abs(Math.sin(G.t*10)))}ctx.shadowColor=b.col;ctx.shadowBlur=10;ctx.fillStyle=b.col;ctx.fillText(b.txt,0,3);ctx.restore();return true}
function drawFeed(x,y){let ly=y;for(const f of NT.feed){const age=G.t-f.t0;if(age>3.2)continue;const a=age>2.6?(3.2-age)/.6:Math.min(1,age/.15);ctx.globalAlpha=a;ctx.font='600 12px "Chakra Petch",sans-serif';ctx.textAlign='left';const t=f.txt+(f.n>1?`  ×${f.n}`:''),tw=Math.min(240,ctx.measureText(t).width+16);
  ctx.fillStyle='#0a0812c4';ctx.fillRect(x-6,ly,tw,19);ctx.fillStyle=f.col;ctx.fillRect(x-6,ly,2,19);ctx.fillText(t,x+2,ly+13,tw-12);ly+=22}ctx.globalAlpha=1;NT.feed=NT.feed.filter(f=>G.t-f.t0<=3.2)}
/* tutorial: marcas nos controles, só quando o jogador trava numa etapa */
