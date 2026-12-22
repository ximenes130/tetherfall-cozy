// Dicas de controle no primeiro contrato e botão de ancorar.
// Expõe: keyCap, coachLbl, TUT_D, tutStep, drawCoach, dockBtn
function keyCap(x,y,t,on){ctx.font='700 11px "Chakra Petch",sans-serif';const w=Math.max(20,ctx.measureText(t).width+10);ctx.fillStyle=on?'#22e6ff':'#0a0812cc';ctx.fillRect(x,y,w,20);ctx.strokeStyle='#22e6ff';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,19);ctx.fillStyle=on?'#0a0812':'#f1ecff';ctx.textAlign='center';ctx.fillText(t,x+w/2,y+14);ctx.textAlign='left';return w}
function coachLbl(x,y,t,al='center'){ctx.font='700 12px "Chakra Petch",sans-serif';ctx.textAlign=al;const w=ctx.measureText(t).width;const bx=al==='center'?x-w/2:al==='right'?x-w:x;ctx.fillStyle='#0a0812cc';ctx.fillRect(bx-6,y-13,w+12,18);ctx.fillStyle='#22e6ff';ctx.fillText(t,x,y);ctx.textAlign='left'}
const TUT_D={move:2.5,shoot:6,hook:8,dock:14};
function tutStep(){const st=G.stats;return G.moveT<1.5?'move':st.breaks===0?'shoot':!G.flags.hooked?'hook':!st.trips.length?'dock':null}
function drawCoach(){for(const id of['bBrake','bHook']){const b=$(id);if(b&&b.dataset.coach){delete b.dataset.coach;b.classList.remove('coach')}}
 if((M.n||0)>=3||G.ship.dead||mode!=='play')return;const step=tutStep();if(!step)return;if(!G.tut||G.tut.s!==step)G.tut={s:step,t0:G.t};if(G.t-G.tut.t0<TUT_D[step])return;
 const t=G.t,pu=.55+.45*Math.abs(Math.sin(t*3)),cb=(id,l)=>{const b=$(id);if(b){b.dataset.coach=l;b.classList.add('coach')}};
 ctx.save();ctx.globalAlpha=pu;
 if(step==='move'){if(isTouch){const jx=Math.max(16,0)+120,jy=H-120,dx=Math.sin(t*2.2)*26,dy=Math.cos(t*1.7)*16;ctx.strokeStyle='#22e6ff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(jx,jy,40,0,7);ctx.stroke();ctx.fillStyle='#22e6ff';ctx.beginPath();ctx.arc(jx+dx,jy+dy,11,0,7);ctx.fill();ctx.globalAlpha=1;coachLbl(jx,jy-52,'arraste para pilotar');cb('bBrake','segure para parar')}
  else{const x=W/2-62,y=H-70;keyCap(x+22,y-24,'W',inp.keys.KeyW);keyCap(x,y,'A',inp.keys.KeyA);keyCap(x+22,y,'S',inp.keys.KeyS);keyCap(x+44,y,'D',inp.keys.KeyD);const w=keyCap(x+76,y,'ESPAÇO',inp.keys.Space);ctx.globalAlpha=1;coachLbl(x+76,y-10,'pilotar · frear','left')}}
 else if(step==='shoot'){if(isTouch){ctx.strokeStyle='#22e6ff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(STK.x,STK.y,STK.r+8+4*Math.sin(t*4),0,7);ctx.stroke();ctx.globalAlpha=1;coachLbl(STK.x,STK.y-STK.r-18,'segure para atirar')}
  else if(inp.mouse){const mx=inp.mouse.x+20,my=inp.mouse.y+18;ctx.strokeStyle='#22e6ff';ctx.lineWidth=1.5;ctx.strokeRect(mx,my,14,20);ctx.beginPath();ctx.moveTo(mx+7,my);ctx.lineTo(mx+7,my+8);ctx.moveTo(mx,my+8);ctx.lineTo(mx+14,my+8);ctx.stroke();ctx.fillStyle='#22e6ff';ctx.fillRect(mx+1,my+1,6,7);ctx.globalAlpha=1;coachLbl(mx+20,my+14,'segure e mire num asteroide','left')}}
 else if(step==='hook'){if(isTouch)cb('bHook','encoste num fragmento');else{const s=G.ship,p=[(s.x-cam.x)*VS+W/2,(s.y-cam.y)*VS+H/2];keyCap(p[0]+26,p[1]-34,'E',inp.keys.KeyE);ctx.globalAlpha=1;coachLbl(p[0]+52,p[1]-20,'encoste num fragmento e prenda','left')}}
 else if(step==='dock'){ctx.globalAlpha=1;const d=C.dock,p=[(d.x-cam.x)*VS+W/2,(d.y-cam.y)*VS+H/2];if(p[0]>0&&p[0]<W&&p[1]>0&&p[1]<H)coachLbl(p[0],p[1]+64*VS,'entregue aqui');else coachLbl(W/2,H-(isTouch?150:40),'leve a carga até a DOCA (seta na borda)')}
 ctx.restore()}
/* botão de ancorar: ícone, ação, o que a doca oferece e medidor de velocidade */
function dockBtn(bd,s){if(!bd._ok){bd.innerHTML=`<span class="dk-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2.2"/><path d="M12 7.2V20M5 13a7 7 0 0 0 14 0M8.5 10.5h7"/></svg></span><span class="dk-tx"><b></b><small></small></span>${isTouch?'':'<kbd>F</kbd>'}<span class="dk-m" aria-hidden="true"><i></i><u></u></span>`;bd._ok=1}
 const v=Math.hypot(s.vx,s.vy),lim=S.r.dockV,fast=v>lim,mc=!G.inDock,st=(fast?'fast':'ok')+(mc?'m':'');
 if(bd._st!==st){bd._st=st;bd.classList.toggle('fast',fast);bd.classList.toggle('ok',!fast);const t=fast?(mc?'FREIE PARA NEGOCIAR':'FREIE PARA ANCORAR'):mc?'NEGOCIAR':'ANCORAR';bd.querySelector('b').textContent=t;bd.setAttribute('aria-label',t)}
 const sub=fast?(isTouch?'segure FREIO':'segure ESPAÇO'):mc?`comerciante · ${BT.mc.it.filter((e,j)=>!(BT.mc.s>>j&1)).length} ofertas`:(s.hull<G.P.hullMax?'reparo · hangar · oficina':'hangar e oficina'),sm=bd.querySelector('small');if(sm.textContent!==sub)sm.textContent=sub;
 bd.querySelector('.dk-m i').style.width=Math.min(100,v/(lim*2)*100).toFixed(1)+'%'}
