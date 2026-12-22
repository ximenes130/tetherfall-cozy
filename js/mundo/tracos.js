// Traços de trecho: um por trecho a partir do 3, pela semente, com força que cresce com a distância (correnteza, tempestade solar, nebulosa espessa).
// Expõe: TRC, trOf, trAt, trTxt, stepTraits, drawTraits, drawTraitHud
/* f: flag; v: aceleração da correnteza no último trecho; d: texto curto */
const TRC={
  corr:{n:'Correnteza',f:'trCorr',v:22,d:'empurra a nave numa direção'},
  sol:{n:'Tempestade solar',f:'trSol',d:'derruba o radar em pulsos'},
  neb:{n:'Nebulosa espessa',f:'trNeb',d:'encurta a visão'}
};
/* traço do trecho i (0 a 7): nenhum nos dois primeiros; tipo e direção por '|tr'+i; tk de 0,4 a 1 com a distância */
function trOf(i){if(i<2||i>=regN())return null;const rg=regGet(i);if(rg.tr!==undefined)return rg.tr;const R=GEN.mkRng(BT.seed+'|tr'+i),ks=Object.keys(TRC);
 return rg.tr={k:ks[R()*ks.length|0],a:R.f(0,6.28),tk:.4+.6*i/Math.max(1,regN()-1)}}
/* traço ativo no ponto x (chave geral e flag do tipo) */
function trAt(x){const t=trOf(regI(x));return t&&S.f.tracos&&S.f[TRC[t.k].f]?t:null}
const trTxt=i=>{const t=S.f.tracos?trOf(i):null;return t&&S.f[TRC[t.k].f]?` · ${TRC[t.k].n}`:''};
// Etapa da simulação: correnteza na nave (longe da doca) e pulsos da tempestade solar (G.storm: segundos sem radar).
function stepTraits(dt,s){G.storm=Math.max(0,(G.storm||0)-dt);const t=BT&&trAt(s.x);if(!t||t.k!=='sol')G.stN=0;if(!t||s.dead)return;const k=t.tk*S.r.trK;
 if(t.k==='corr'&&!G.inDock&&dockD(s.x,s.y)>C.dock.r*3){const a=TRC.corr.v*k*dt;s.vx+=Math.cos(t.a)*a;s.vy+=Math.sin(t.a)*a}
 if(t.k!=='sol')return;if(!G.stN){G.stN=G.t+rnd(6,12);G.stW=0}
 if(!G.stW&&G.t>=G.stN-2){G.stW=1;band('TEMPESTADE SOLAR: RADAR FORA DO AR','#ffb000',2);sfx('chuva_inicio')||snd(140,.6,'sawtooth',.05,-60)}
 if(G.t>=G.stN){G.storm=5+5*k;G.stN=G.t+G.storm+rnd(22,38)-8*k;G.stW=0}}
/* camada depois dos efeitos: riscos da correnteza (mundo), névoa em volta da nave e brilho da tempestade (tela) */
function drawTraits(s){const t=BT&&trAt(cam.x);if(!t&&!(G.storm>0))return;const k=t?t.tk*S.r.trK:0;
 if(t&&t.k==='corr'&&!RM){ctx.setTransform(DPR*VS,0,0,DPR*VS,DPR*(W/2-cam.x*VS),DPR*(H/2-cam.y*VS));const cx=Math.cos(t.a),cy=Math.sin(t.a),vw=W/VS+200,vh=H/VS+200,m=(v,n)=>(v%n+n)%n;
  ctx.strokeStyle=`rgba(241,236,255,${.08+.08*k})`;ctx.lineWidth=1.5;ctx.beginPath();for(let j=0;j<36;j++){const x=cam.x-vw/2+m(j*977+cx*G.t*140-cam.x,vw),y=cam.y-vh/2+m(j*577+cy*G.t*140-cam.y,vh);ctx.moveTo(x,y);ctx.lineTo(x-cx*34,y-cy*34)}ctx.stroke()}
 ctx.setTransform(DPR,0,0,DPR,0,0);
 if(t&&t.k==='neb'){const x=W/2+(s.x-cam.x)*VS,y=H/2+(s.y-cam.y)*VS,r0=(600-300*k)*VS,g=ctx.createRadialGradient(x,y,r0,x,y,r0*1.8);g.addColorStop(0,'rgba(10,8,18,0)');g.addColorStop(1,`rgba(10,8,18,${Math.min(.95,.6+.35*k)})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 if(G.storm>0&&!RM){ctx.fillStyle=`rgba(255,176,0,${.04+.03*Math.sin(G.t*23)})`;ctx.fillRect(0,0,W,H)}}
/* tempestade: estática por cima do minimapa (ou do radar do toque) */
function drawTraitHud(){if(!(G.storm>0))return;const big=!isTouch||G.bigMap>0,mm=G.mm;ctx.save();ctx.beginPath();if(big&&mm)ctx.rect(mm[0],mm[1],mm[2],mm[3]);else ctx.arc(RAD.x,RAD.y,RAD.r,0,7);ctx.clip();
 const x0=big&&mm?mm[0]:RAD.x-RAD.r,y0=big&&mm?mm[1]:RAD.y-RAD.r,w=big&&mm?mm[2]:RAD.r*2,h=big&&mm?mm[3]:RAD.r*2;ctx.fillStyle='#120f1d';ctx.fillRect(x0,y0,w,h);
 for(let j=0;j<90;j++){ctx.fillStyle=`rgba(241,236,255,${Math.random()*.35})`;ctx.fillRect(x0+Math.random()*w,y0+Math.random()*h,2,2)}
 ctx.fillStyle='#ffb000';ctx.font='700 11px "Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText('SEM SINAL',x0+w/2,y0+h/2+4);ctx.restore()}
