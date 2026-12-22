// Entrada: toque, mouse e teclado; mira automática e assistida.
// Expõe: inp, s2w, pUp, bb, readInput, autoDir, assist, initEntrada
const inp={keys:{},joy:null,aim:null,mouse:null,brakeBtn:false};
const s2w=(sx,sy)=>[(sx-W/2)/VS+cam.x,(sy-H/2)/VS+cam.y];
function pUp(e){if(e.pointerType==='mouse'&&inp.mouse)inp.mouse.down=false;if(inp.joy&&inp.joy.id===e.pointerId)inp.joy=null;if(inp.aim&&inp.aim.id===e.pointerId)inp.aim=null}
const bb=$('bBrake');
function readInput(){let x=0,y=0,m=0;const j=inp.joy;
 if(j){const dx=j.cx-j.ox,dy=j.cy-j.oy,d=Math.hypot(dx,dy);if(d>8){m=Math.min(1,d/55);x=dx/d*m;y=dy/d*m}}
 else{const k=inp.keys;x=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0);y=(k.KeyS||k.ArrowDown?1:0)-(k.KeyW||k.ArrowUp?1:0);const d=Math.hypot(x,y);if(d){x/=d;y/=d;m=1}}
 let ax=0,ay=0,fireOn=false;const a=inp.aim,ms=inp.mouse;
 if(a&&a.fixed){const dx=a.cx-a.ox,dy=a.cy-a.oy,d=Math.hypot(dx,dy);if(d>14){ax=dx/d;ay=dy/d;[ax,ay]=assist(ax,ay)}else{[ax,ay]=autoDir()}fireOn=true}
 else if(a){const dx=a.cx-a.ox,dy=a.cy-a.oy,d=Math.hypot(dx,dy);if(d>10){ax=dx/d;ay=dy/d}else{const sx=(G.ship.x-cam.x)*VS+W/2,sy=(G.ship.y-cam.y)*VS+H/2,ex=a.cx-sx,ey=a.cy-sy,ed=Math.hypot(ex,ey)||1;ax=ex/ed;ay=ey/ed}fireOn=true;[ax,ay]=assist(ax,ay)}
 else if(ms&&ms.x!=null){const sx=(G.ship.x-cam.x)*VS+W/2,sy=(G.ship.y-cam.y)*VS+H/2,ex=ms.x-sx,ey=ms.y-sy,ed=Math.hypot(ex,ey)||1;ax=ex/ed;ay=ey/ed;fireOn=!!ms.down}
 return{x,y,m,brake:inp.brakeBtn||!!inp.keys.Space,ax,ay,fire:fireOn}}
function autoDir(){const s=G.ship,R0=G.P.range;let best=null,bd=1e9;const t=(x,y,r,w)=>{const d=Math.hypot(x-s.x,y-s.y)-r;if(d<R0&&d*w<bd){bd=d*w;best=[x,y]}};
 for(const p of G.pirates)if(!p.gone&&!p.flee)t(p.x,p.y,p.r,.5);for(const m of G.missiles)t(m.x,m.y,8,.4);for(const m of G.meteors)t(m.x,m.y,m.r,.8);for(const b of G.bodies)if(!b.hk&&b.mat!=='box'&&b.mat!=='wreck')t(b.x,b.y,b.cr,b.rev?1.6:1);
 if(!best)return[Math.cos(s.ang),Math.sin(s.ang)];const dx=best[0]-s.x,dy=best[1]-s.y,d=Math.hypot(dx,dy)||1;return[dx/d,dy/d]}
function assist(ax,ay){const s=G.ship,R0=G.P.range;let best=null,bc=Math.cos(.2);const test=(x,y,r)=>{const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);if(d>R0+r||d<1)return;const c=(dx*ax+dy*ay)/d;if(c>bc){bc=c;best=[dx/d,dy/d]}};
 for(const m of G.missiles)test(m.x,m.y,8);for(const mt of G.meteors)test(mt.x,mt.y,mt.r);for(const p of G.pirates)if(!p.gone)test(p.x,p.y,p.r);for(const b of G.bodies)if(!b.hk&&b.mat!=='box')test(b.x,b.y,b.cr);return best||[ax,ay]}

// Toque, mouse, teclado e botões de ação. Chamada por main.js.
function initEntrada(){
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{AC&&AC.resume()}catch(_){}
 if(mode!=='play')return;const x=e.clientX,y=e.clientY;
 if(e.pointerType==='mouse'){inp.mouse={x,y,down:e.button===0}}else if(isTouch&&G&&(G.bigMap>0||Math.hypot(x-RAD.x,y-RAD.y)<RAD.r+8)){G.bigMap=G.bigMap>0?0:6;return}else if(isTouch&&!inp.aim&&Math.hypot(x-STK.x,y-STK.y)<STK.r+30)inp.aim={id:e.pointerId,ox:STK.x,oy:STK.y,cx:x,cy:y,fixed:true};else if(x<W*.45&&!inp.joy)inp.joy={id:e.pointerId,ox:x,oy:y,cx:x,cy:y};else if(!inp.aim)inp.aim={id:e.pointerId,ox:x,oy:y,cx:x,cy:y};
 try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const j=inp.joy,a=inp.aim;if(e.pointerType==='mouse'){inp.mouse=inp.mouse||{down:false};inp.mouse.x=e.clientX;inp.mouse.y=e.clientY}if(j&&j.id===e.pointerId){j.cx=e.clientX;j.cy=e.clientY}if(a&&a.id===e.pointerId){a.cx=e.clientX;a.cy=e.clientY}});
cv.addEventListener('pointerup',pUp);cv.addEventListener('pointercancel',pUp);
cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{inp.keys[e.code]=true;if(mode==='play'){if(e.code==='KeyE')hook();if(e.code==='KeyF')anchor();if(e.code==='KeyQ')release();if(e.code==='KeyR')fluxGo();if(e.code==='KeyP'||e.code==='Escape')pause()}else if(mode==='pause'&&(e.code==='KeyP'||e.code==='Escape'))resume();if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>inp.keys[e.code]=false);
addEventListener('blur',()=>{inp.keys={};if(inp.mouse)inp.mouse.down=false});
bb.addEventListener('pointerdown',e=>{e.preventDefault();inp.brakeBtn=true;bb.classList.add('on');try{bb.setPointerCapture(e.pointerId)}catch(_){}});
for(const ev of['pointerup','pointercancel','lostpointercapture'])bb.addEventListener(ev,()=>{inp.brakeBtn=false;bb.classList.remove('on')});
$('bHook').addEventListener('pointerdown',e=>{e.preventDefault();hook()});
$('bRel').addEventListener('pointerdown',e=>{e.preventDefault();release()});
$('bFlux').addEventListener('pointerdown',e=>{e.preventDefault();fluxGo()});
$('bSos').addEventListener('click',rescue);$('bDock').addEventListener('click',anchor);$('bRep').addEventListener('click',repair);$('bRepM').addEventListener('click',repair);
}
