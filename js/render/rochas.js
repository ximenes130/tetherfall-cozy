// Asteroides facetados, doca e nebulosa.
// Expõe: facetPoly, facetBody, drawDock, nebCv, drawNeb
function facetPoly(o,base,ore,seed){const v=o.v,n=v.length,c=Math.cos(o.a||0),s=Math.sin(o.a||0),P=[],I=[],bc=rgbOf(base),oc=ore?rgbOf(ore):null,k=.5;
 for(const q of v){const x=q[0]*c-q[1]*s,y=q[0]*s+q[1]*c;P.push([o.x+x,o.y+y]);I.push([o.x+x*k+o.R*SL.x*.1,o.y+y*k+o.R*SL.y*.1])}
 for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],ex=b[0]-a[0],ey=b[1]-a[1],el=Math.hypot(ex,ey)||1;let nx=ey/el,ny=-ex/el;if(nx*((a[0]+b[0])/2-o.x)+ny*((a[1]+b[1])/2-o.y)<0){nx=-nx;ny=-ny}
  const l=nx*SL.x+ny*SL.y,f=.58+.5*Math.max(-.3,l),isO=oc&&(i+seed)%3===0;ctx.fillStyle=shc(isO?oc:bc,isO?f*.9:f);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(I[(i+1)%n][0],I[(i+1)%n][1]);ctx.lineTo(I[i][0],I[i][1]);ctx.closePath();ctx.fill()}
 ctx.fillStyle=shc(bc,1.12);ctx.beginPath();I.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();
 if(oc&&n>4){const j=seed%n;ctx.fillStyle=shc(oc,1.05);ctx.beginPath();ctx.moveTo(I[j][0],I[j][1]);ctx.lineTo(I[(j+1)%n][0],I[(j+1)%n][1]);ctx.lineTo(o.x+o.R*SL.x*.1,o.y+o.R*SL.y*.1);ctx.closePath();ctx.fill()}}
/* cor da rocha vem do trecho onde ela está (na fronteira, cada lado com a sua) */
function facetBody(b){const M=MATS[b.mat],sec=G.secLock||!BT?G.sec:regAt(b.x),so=scOn(),rk=so?sec.vis.B.rock:sec.rock;let base,ore=null;if(!b.rev)base=rk[1];else if(b.mat==='rock')base=rk[0];else{base=M.f;if(b.mat!=='wreck')ore=M.c}
 facetPoly(b,base,ore,b.fs??(b.fs=Math.random()*9|0));if(so)bodyDet(b,sec.vis)}
function drawDock(d){const t=G.t,R=46;ctx.save();ctx.translate(d.x,d.y);ctx.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283+.26;ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R)}ctx.closePath();ctx.fillStyle='#17121f';ctx.fill();
 ctx.save();ctx.clip();ctx.strokeStyle='#ff2bd64d';ctx.lineWidth=1;ctx.beginPath();for(let g=-R;g<=R;g+=11.5){ctx.moveTo(g,-R);ctx.lineTo(g,R);ctx.moveTo(-R,g);ctx.lineTo(R,g)}ctx.stroke();ctx.restore();
 ctx.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283+.26;ctx.lineTo(Math.cos(a)*R,Math.sin(a)*R)}ctx.closePath();ctx.strokeStyle='#22e6ff';ctx.lineWidth=2.5;ctx.shadowColor='#22e6ff';ctx.shadowBlur=14;ctx.stroke();ctx.shadowBlur=0;
 for(let i=0;i<24;i++){const a=i/24*6.283,k=((i-t*8)%24+24)%24;ctx.fillStyle=k<3?'#ff2bd6':'#1a6f8a';ctx.beginPath();ctx.arc(Math.cos(a)*(R+9),Math.sin(a)*(R+9),2.4,0,7);ctx.fill()}
 ctx.restore();ctx.fillStyle='#22e6ff';ctx.font='700 18px "Pixelify Sans","Chakra Petch",sans-serif';ctx.textAlign='center';ctx.fillText((d.n||'Doca').toUpperCase(),d.x,d.y-R-18)}
function nebCv(sec){if(sec._neb)return sec._neb;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),r=GEN.mkRng(sec.seed+'|neb');
 for(let i=0;i<14;i++){const px=r.f(0,512),py=r.f(0,512),rad=r.f(80,230),col=sec.neb[i%2];for(const ox of[-512,0,512])for(const oy of[-512,0,512]){const X=px+ox,Y=py+oy;if(X+rad<0||X-rad>512||Y+rad<0||Y-rad>512)continue;const g=x.createRadialGradient(X,Y,0,X,Y,rad);g.addColorStop(0,col+'22');g.addColorStop(1,col+'00');x.fillStyle=g;x.fillRect(X-rad,Y-rad,rad*2,rad*2)}}
 return sec._neb=c}
function drawNeb(){const sec=G&&G.sec;if(!sec||!sec.neb)return;const c=nebCv(sec),T=1100,ox=((-cam.x*.05)%T+T)%T-T,oy=((-cam.y*.05)%T+T)%T-T;for(let x=ox;x<W;x+=T)for(let y=oy;y<H;y+=T)ctx.drawImage(c,x,y,T,T)}

