// Estaleiro Low Poly: gerador procedural de naves 3D (malhas, tipos, facções, traços, decalques), determinístico pela semente.
// Expõe: GEN
const GEN=(()=>{
function xmur3(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return(h^=h>>>16)>>>0}}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mkRng=seed=>{const f=mulberry(xmur3(seed)());const R=()=>f();R.i=(a,b)=>a+Math.floor(f()*(b-a+1));R.f=(a,b)=>a+f()*(b-a);R.p=a=>a[Math.floor(f()*a.length)];R.c=p=>f()<p;return R};
const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
const shade=(c,f)=>{const m=x=>Math.max(0,Math.min(255,Math.round(x*f)));return m(c>>16&255)<<16|m(c>>8&255)<<8|m(c&255)};
const hash3=(x,y,z)=>{let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1440662683)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const ALPHA='abcdefghjkmnpqrstuvwxyz23456789';
const randSeed=(r=Math.random)=>Array.from({length:6},()=>ALPHA[Math.floor(r()*ALPHA.length)]).join('');
const vs=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],va=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vk=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vd=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vx=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],vl=a=>Math.hypot(a[0],a[1],a[2]),vn=a=>{const l=vl(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};

const EMK=new Set(['glow','lL','lR','neon','neon2']);
function faceGeo(f,C){const P=f.p;let n=[0,0,0],c=[0,0,0];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1]);c=va(c,a)}
 c=vk(c,1/P.length);n=vl(n)>1e-9?vn(n):[0,0,0];if(C&&vd(n,vs(c,C))<0){n=vk(n,-1);f.p=P.slice().reverse()}f.n=n;f.ctr=c}
function Mesh(pal){
 const g={pal,F:[],sym:true,eng:[],decals:[],post:[],holo:null,under:null,plumeMul:1,plumeCol:null,cz:0,cl:3,_t:null,hullRings:[],hullSide:1,
  parts:{motores:0,armas:0,misseis:0,torres:0,conteineres:0,pdc:0,railgun:0,broca:0}};
 const col=k=>typeof k==='number'?k:pal[k];g.col=col;
 const mk=(P,k,C,o)=>{const f={p:P,k,c:col(k),e:o.e??EMK.has(k),tag:o.tag||'part',js:o.js??.3,mir:null};if(o.props)Object.assign(f,o.props);faceGeo(f,C);g.F.push(f);g._t=null;return f};
 g.face=(P,k,C,o={})=>{const f=mk(P,k,C,o);if(o.m){const f2=mk(P.map(p=>[-p[0],p[1],p[2]]),k==='lL'?'lR':k,C&&[-C[0],C[1],C[2]],o);f.mir=f2;f2.mir=f}return f};
 g.paint=(f,k,em)=>{if(!f)return;f.k=k;f.c=col(k);f.e=!!em};
 g.plain=f=>f&&!f.e&&!/glass|lL|lR/.test(String(f.k));
 g.tris=()=>{if(g._t)return g._t;const T=[];for(const f of g.F){const P=f.p;for(let i=1;i<P.length-1;i++)T.push([P[0],P[i],P[i+1],f])}return g._t=T};
 g.ray=(o,d,flt)=>{let best=null,bt=1e9;for(const[a,b,c,f]of g.tris()){if(flt&&!flt(f))continue;const e1=vs(b,a),e2=vs(c,a),p=vx(d,e2),det=vd(e1,p);if(Math.abs(det)<1e-9)continue;const inv=1/det,s=vs(o,a),u=vd(s,p)*inv;if(u<0||u>1)continue;const q=vx(s,e1),v=vd(d,q)*inv;if(v<0||u+v>1)continue;const t=vd(e2,q)*inv;if(t>1e-6&&t<bt){bt=t;best=f}}
  return best?{t:bt,f:best,p:va(o,vk(d,bt))}:null};
 g.top=(x,z,flt)=>{const h=g.ray([x,500,z],[0,-1,0],flt);if(h)h.y=h.p[1];return h};
 g.bottom=(x,z,flt)=>{const h=g.ray([x,-500,z],[0,1,0],flt);if(h)h.y=h.p[1];return h};
 g.side=(s,y,z,flt)=>g.ray([s*500,y,z],[-s,0,0],flt);
 return g}
const M=(g,x)=>g.sym&&Math.abs(x)>.01,cnt=(g,x)=>M(g,x)?2:1,isHull=f=>f.tag==='hull';

function tube(g,x,y,z,secs,N,o={}){const rot=o.rot??Math.PI/N,sy=o.sy??1,ax=o.ax||'z',fo={m:o.m??M(g,x),tag:o.tag||'part',js:o.js??.25};
 const W=(u,v,w)=>ax==='z'?[x+u,y+v*sy,z+w]:[x+u,y+w,z+v];
 const rings=secs.map(s=>{const R=[];for(let i=0;i<N;i++){const a=rot+i/N*Math.PI*2;R.push(W(Math.cos(a)*s.r,Math.sin(a)*s.r,s.w))}return R});
 for(let i=0;i<secs.length-1;i++){const A=rings[i],B=rings[i+1],C=W(0,0,(secs[i].w+secs[i+1].w)/2),k0=secs[i].k;
  for(let j=0;j<N;j++){const j2=(j+1)%N,k=o.alt&&j%2?o.alt:k0;
   if(secs[i+1].r===0)g.face([A[j],A[j2],B[0]],k,C,fo);else if(secs[i].r===0)g.face([A[0],B[j2],B[j]],k,C,fo);else g.face([A[j],A[j2],B[j2],B[j]],k,C,fo)}}
 const s0=secs[0],s1=secs[secs.length-1],dir=Math.sign(s1.w-s0.w)||1;
 if(o.cap0&&s0.r>0)g.face(rings[0].slice().reverse(),o.cap0,W(0,0,s0.w+dir),fo);
 if(o.cap1&&s1.r>0)g.face(rings[rings.length-1],o.cap1,W(0,0,s1.w-dir),fo)}
function hexa(g,V,K,C,o={}){const k=s=>typeof K!=='object'?K:(K[s]??K.side??'hull');
 for(const[a,b,c,d,s]of[[0,1,2,3,'bot'],[4,7,6,5,'top'],[0,4,5,1,'back'],[1,5,6,2,'side'],[2,6,7,3,'front'],[3,7,4,0,'side']])g.face([V[a],V[b],V[c],V[d]],k(s),C,o)}
function box(g,x0,x1,y0,y1,z0,z1,K,o={}){const C=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2];
 hexa(g,[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],K,C,{...o,m:o.m??M(g,C[0])})}
function beam(g,p0,p1,r,N,k,o={}){const d=vn(vs(p1,p0)),up=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],u=vn(vx(d,up)),v=vx(u,d),rot=o.rot??Math.PI/4,r1=o.r1??r;
 const ring=(c,rr)=>{const R=[];for(let i=0;i<N;i++){const a=rot+i/N*Math.PI*2;R.push(va(c,va(vk(u,Math.cos(a)*rr),vk(v,Math.sin(a)*rr))))}return R};
 const A=ring(p0,r),B=r1>0?ring(p1,r1):null,C=vk(va(p0,p1),.5),fo={m:o.m??(g.sym&&Math.abs(C[0])>.01),tag:o.tag||'part',js:o.js??.15};
 for(let j=0;j<N;j++){const j2=(j+1)%N;if(B)g.face([A[j],A[j2],B[j2],B[j]],k,C,fo);else g.face([A[j],A[j2],p1],k,C,fo)}
 g.face(A.slice().reverse(),o.cap??k,C,fo);if(B)g.face(B,o.cap??k,C,fo)}
function light(g,x,y,z,r=.38){const P=[[x+r,y,z],[x-r,y,z],[x,y+r,z],[x,y-r,z],[x,y,z+r],[x,y,z-r]],C=[x,y,z],o={m:M(g,x),js:0,tag:'glow'};
 for(const[a,b,c]of[[0,2,4],[2,1,4],[1,3,4],[3,0,4],[2,0,5],[1,2,5],[3,1,5],[0,3,5]])g.face([P[a],P[b],P[c]],'lL',C,o)}
function inset(g,Q,u0,u1,v0,v1,k,hint,o={}){const L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],P=(u,v)=>L(L(Q[0],Q[1],u),L(Q[3],Q[2],u),v);
 const pts=[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],f={p:pts};faceGeo(f);let n=f.n;if(vd(n,hint)<0)n=vk(n,-1);g.face(pts.map(p=>va(p,vk(n,.03))),k,null,{...o,js:0,tag:'glow'})}

const SEC={cacador:{a:.55,b:.6,c:.32,rg:.35},interceptador:{a:.4,b:.45,c:.4,rg:.3,kg:.25},bombardeiro:{a:.75,b:.8,c:.25},batedor:{a:.5,b:.55,c:.35,rg:.25},cargueiro:{a:.88,b:.9,c:.14},furtiva:{a:.35,b:.85,c:.5},guerra:{a:.82,b:.78,c:.2,kg:.45}};
const SEGS=(d,L)=>3+Math.round(d*3)+(L>40?2:0)+(L>60?1:0);
function ring(W,T,B,S){const h=T-B,R=[];if(S.rg)R.push([0,T+S.rg]);R.push([W*S.a,T],[W,T-h*S.c],[W,B+h*S.c*.8],[W*S.b,B]);if(S.kg)R.push([0,B-S.kg]);
 return[...R,...R.filter(p=>p[0]!==0).map(p=>[-p[0],p[1]]).reverse()]}
function hull(g,P,r){const{L,hw,top,bot}=P,hump=r.c(.45),stripe=r.c(P.stripe??.5),s0=r.f(.2,.4),s1=r.f(.6,.85),tipK=r.c(.5)?(r.c(.5)?'accent':'dark'):null;
 const pf=z=>{z=Math.max(0,Math.min(L-1,z));const t=z/(L-1);let w=hw,tp=top,bt=bot;
  if(hump)tp+=t<.3||t>.62?0:t<.36?(t-.3)/.06:t>.56?(.62-t)/.06:1;
  if(t>P.nose){const f=(t-P.nose)/(1-P.nose);w=hw+(P.tip-hw)*f;tp=top+((bot+(P.flat?0:1))-top)*Math.pow(f,P.noseExp||1.1);bt=bot+(top-bot)*.35*f;if(tp<bt)tp=bt}
  return{w,tp,bt}};
 const prof=[];for(let z=0;z<L;z++)prof[z]=pf(z);
 const zn=P.nose*(L-1),nb=Math.max(2,Math.round(P.segs*P.nose));let zs=[];for(let i=0;i<=nb;i++)zs.push(-.5+(zn+.5)*i/nb);
 if(hump)for(const f of[.3,.36,.56,.62])if(f*(L-1)<zn-.6)zs.push(f*(L-1));
 zs.push(zn+(L-.5-zn)*.5);zs.sort((a,b)=>a-b);
 const st=[zs[0]];for(const v of zs.slice(1))if(v-st[st.length-1]>.7)st.push(v);if(L-.5-st[st.length-1]<.7)st.pop();st.push(L-.5);
 const S=P.sec,rings=st.map((z,i)=>{const p=pf(z),W=p.w+.5,T=p.tp+.5,B=p.bt-.5;if(i===st.length-1&&P.tip===0)return{z,apex:[0,(T+B)/2,z]};return{z,pts:ring(W,T,B,S).map(q=>[q[0],q[1],z])}});
 const ns=rings[0].pts.length;
 for(let i=0;i<rings.length-1;i++){const A=rings[i],Bq=rings[i+1],zc=(A.z+Bq.z)/2,t=zc/(L-1),p=pf(zc),C=[0,(p.tp+p.bt)/2,zc],lastB=i===rings.length-2;
  for(let j=0;j<ns;j++){const j2=(j+1)%ns,a=A.pts[j],b=A.pts[j2],nx=-(b[1]-a[1]),ny0=b[0]-a[0],ny=ny0/(Math.hypot(nx,ny0)||1);
   const zone=ny>.55?'top':ny<-.55?'bot':'side';let k=zone==='bot'?'hull2':'hull';
   if(stripe&&zone==='top'&&a[0]*b[0]<=1e-6&&t>s0&&t<s1)k='accent';if(lastB&&tipK)k=tipK;
   g.face(Bq.apex?[a,b,Bq.apex]:[a,b,Bq.pts[j2],Bq.pts[j]],k,C,{tag:'hull',js:1,props:{zone,st:i,sj:j}})}}
 g.face(rings[0].pts.slice().reverse(),'dark',[0,(top+bot)/2,1],{tag:'hull',js:1,props:{zone:'tail',st:-1,sj:-1}});
 const lr=rings[rings.length-1];if(lr.pts)g.face(lr.pts,tipK||'hull2',[0,(top+bot)/2,L-2],{tag:'hull',js:1,props:{zone:'nose',st:rings.length,sj:-1}});
 g.hullRings=rings.filter(q=>q.pts);g.hullSide=S.rg?2:1;
 return prof}
function cockpit(g,prof,cz,cl,big){const L=prof.length;cz=Math.min(cz,L-1);g.cz=cz;g.cl=cl;
 const z1=cz+.5,z0=Math.max(-.4,cz-cl+.5),pm=Math.min(prof[Math.max(0,Math.round(z0))].w,prof[cz].w),cw=Math.max(.45,pm-.05);
 const yb=(x,z)=>{const h=g.top(x,z,isHull);return(h?h.y:prof[Math.max(0,Math.min(L-1,Math.round(z)))].tp+.5)-.22};
 const b=[[-cw,yb(-cw,z0),z0],[cw,yb(cw,z0),z0],[cw,yb(cw,z1),z1],[-cw,yb(-cw,z1),z1]];
 const ch=big?1.6:1.05,yt=Math.max(...b.map(p=>p[1]),yb(0,(z0+z1)/2)+.2)+ch,tw=cw*.42,tz0=z0+cl*.22,tz1=z1-cl*.4;
 const t=[[-tw,yt,tz0],[tw,yt,tz0],[tw,yt,tz1],[-tw,yt,tz1]],C=[0,(b[0][1]+yt)/2,(z0+z1)/2],o={tag:'glass',js:.15};
 g.face([b[3],b[2],t[2],t[3]],'glass',C,o);g.face([b[1],b[2],t[2],t[1]],'glass',C,o);g.face([b[0],t[0],t[3],b[3]],'glass',C,o);
 g.face([b[0],b[1],t[1],t[0]],'hull2',C,o);g.face([t[0],t[1],t[2]],'glassHi',C,o);g.face([t[0],t[2],t[3]],'glass',C,o)}

function wingSpec(st,L,r,mul=1){let s;
 if(st==='delta'){const cr=Math.round(L*r.f(.42,.52));s={cr,ct:1,sweep:-(cr-1),span:L*r.f(.3,.4),zc:.6}}
 else if(st==='reta'){const cr=Math.round(L*r.f(.18,.25));s={cr,ct:Math.round(cr*.8),sweep:-r.i(0,1),span:L*r.f(.42,.52),zc:.55}}
 else if(st==='invertida'){const cr=Math.round(L*r.f(.24,.3));s={cr,ct:Math.round(cr*.5),sweep:Math.round(cr*.55),span:L*r.f(.33,.4),zc:.38}}
 else{const cr=Math.round(L*r.f(.26,.34));s={cr,ct:Math.round(cr*.4),sweep:-Math.round(cr*r.f(.6,.9)),span:L*r.f(.34,.44),zc:.56}}
 s.cr=Math.max(2,s.cr);s.ct=Math.max(1,s.ct);s.span=Math.max(2,Math.round(s.span*mul));return s}
function wings(g,P,prof,st,r,o={}){const L=P.L,wyOf=w=>w==='low'?P.bot:w==='high'?P.top:(P.top+P.bot)/2,pz=z=>prof[Math.max(0,Math.min(L-1,Math.round(z)))];
 const make=(s,wy,acc)=>{let z0=Math.round(L*s.zc);z0=Math.min(Math.max(z0,s.cr-1),L-2-Math.max(0,s.sweep));
  let mw=0;for(let z=z0-s.cr+1;z<=z0;z++)mw=Math.max(mw,pz(z).w);const x0=mw+1;
  const sp1=Math.max(1,s.span-1),fr=i=>i/sp1,lead=i=>z0+s.sweep*fr(i),chord=i=>Math.max(.8,s.cr+(s.ct-s.cr)*Math.min(1.05,fr(i))),dih=o.dih||0,yAt=i=>wy+i*dih;
  const band=acc&&r.c(.65),f0=r.f(.45,.7),wl=o.winglet??(r.c(.3)&&s.span>3);
  const iT=s.span-.5,iR=Math.max(0,mw-1)-x0+.3;
  let is=[iR,0,.55*iT,.78*iT,.9*iT,iT];if(band)is.push(f0*sp1,(f0+.2)*sp1);
  is=[...new Set(is.map(v=>Math.round(v*100)/100))].filter(v=>v>=iR&&v<=iT).sort((a,b)=>a-b);
  const th0=o.thick?1.05:.72;
  const sec=i=>{const x=x0+i,y=yAt(i),le=lead(i)+.5,c=chord(i),te=le-c,t=th0*(1-.5*Math.max(0,Math.min(1,fr(i))));
   return[[x,y,le],[x,y+t/2,le-.32*c],[x,y+t*.18,te+Math.min(.9,.28*c)],[x,y-.04,te],[x,y-t/2,le-.42*c]]};
  const S=is.map(sec),nseg=S.length-1,KEYS=['hull2','hull','dark','hull2','hull2'],PART=['top','top','flap','bot','bot'];
  for(let q=0;q<nseg;q++){const A=S[q],B=S[q+1],im=(is[q]+is[q+1])/2,fm=fr(im),inB=band&&fm>=f0&&fm<=f0+.2+1e-6,C=[x0+im,yAt(im),lead(im)+.5-chord(im)/2];
   for(let j=0;j<5;j++){const j2=(j+1)%5;let k=KEYS[j];if(inB&&j<2)k='accent';g.face([A[j],A[j2],B[j2],B[j]],k,C,{m:g.sym,tag:'wing',js:.55,props:{wseg:q,nseg,wpart:PART[j],wf:fm}})}}
  const xt=x0+iT,yt=yAt(iT),lt=lead(iT)+.5,ct=chord(iT);g.face(S[nseg],'hull2',[xt-1,yt,lt-ct/2],{m:g.sym,tag:'wing',js:.55,props:{wseg:nseg,nseg,wpart:'tip'}});
  if(wl){const fc=Math.max(2,Math.min(Math.round(ct),3));fin(g,xt-.35,lt-fc+.5,yt-.5,2,fc,.15)}else light(g,xt+.15,yt,lt-.1);
  return{x0,span:s.span,wy,lead,chord,yAt,iT}};
 const s=wingSpec(st,L,r,o.mul||1);if(o.zc!=null)s.zc=o.zc;const main=make(s,wyOf(o.wy||'mid'),true);
 if(st==='dupla'){const cr=Math.max(2,Math.round(L*.12));make({cr,ct:1,sweep:-(cr-1),span:Math.max(2,Math.round(s.span*.42)),zc:.82},Math.min(P.top,wyOf('mid')+1),false)}
 return main}

function engine(g,x,y,z,len,rad,flat){const R=(rad+.5)*(flat?1.25:1),N=flat?4:(rad>=2?8:6),o={sy:flat?.4:1,rot:flat?Math.PI/4:Math.PI/N,m:M(g,x),js:.3};
 tube(g,x,y,z,[{w:-1,r:R*1.12,k:'dark'},{w:.1,r:R,k:'accent2'},{w:.7,r:R,k:'metal'},{w:len-1.1,r:R,k:'hull2'},{w:len-.5,r:R*.72}],N,{...o,cap1:'dark'});
 tube(g,x,y,z,[{w:-.6,r:R*.9,k:'glow'},{w:-.5,r:R*.9,k:'glow'}],N,{...o,cap0:'glow',js:0});
 const e={x,y,z:z-1,r:flat?rad*.7:rad,flat:!!flat};g.eng.push(e);if(M(g,x))g.eng.push({...e,x:-x});g.parts.motores+=cnt(g,x)}
function gun(g,x,y,z,len){const m=M(g,x);box(g,x-.4,x+.4,y-.35,y+.35,z-1.4,z-.4,'hull2',{m,js:.1});
 tube(g,x,y,z,[{w:-.5,r:.26,k:'metal'},{w:len-1.1,r:.26,k:'metal'},{w:len-1,r:.34,k:'dark'},{w:len-.4,r:.34,k:'dark'}],6,{m,cap1:'dark',js:.05});g.parts.armas+=cnt(g,x)}
function missile(g,x,y,z,len){const m=M(g,x);box(g,x-.15,x+.15,y+.35,y+1.7,z+len/2-1,z+len/2,'dark',{m,js:.05});
 tube(g,x,y,z,[{w:-.5,r:.38,k:'dark'},{w:0,r:.42,k:'hull2'},{w:len-1.4,r:.42,k:'accent'},{w:len-.3,r:0}],6,{m,cap0:'dark',js:.05});g.parts.misseis+=cnt(g,x)}
function fin(g,x,zb,y0,h,fc,cant=0){const m=M(g,x),yb=y0+.5,yt=y0+h+.5,zr0=zb-.5,zr1=zb+fc-.5,tl=zr1-.7*fc,tt=zr0+.05*fc,xt=x+cant*h,t0=.32,t1=.18,zm=(zr0+zr1)/2+.1*fc,zt=(tl+tt)/2;
 const R=[[x,yb,zr1],[x+t0,yb,zm],[x,yb,zr0],[x-t0,yb,zm]],T=[[xt,yt,tl],[xt+t1,yt,zt],[xt,yt,tt],[xt-t1,yt,zt]],C=[(x+xt)/2,(yb+yt)/2,(zr0+zr1)/2],K=['hull','dark','dark','hull'];
 for(let j=0;j<4;j++){const j2=(j+1)%4;g.face([R[j],R[j2],T[j2],T[j]],K[j],C,{m,tag:'fin',js:.3})}
 g.face(T,'accent',C,{m,tag:'fin',js:.3});light(g,xt,yt+.35,tt+.3)}
function turret(g,x,y,z,bl,dual){const m=M(g,x),yb=y-.5,o={m,js:.2};
 tube(g,x,yb,z,[{w:0,r:1.5,k:'dark'},{w:.6,r:1.35,k:'dark'}],6,{ax:'y',...o,cap1:'dark'});
 const h0=yb+.6,h1=yb+1.6;hexa(g,[[x-1.1,h0,z-1.4],[x+1.1,h0,z-1.4],[x+1.1,h0,z+1],[x-1.1,h0,z+1],[x-.9,h1,z-1.3],[x+.9,h1,z-1.3],[x+.9,h1,z+.3],[x-.9,h1,z+.3]],{top:'hull',side:'hull2',front:'hull2',back:'dark',bot:'dark'},[x,(h0+h1)/2,z-.2],o);
 for(const b of dual?[x-.5,x+.5]:[x])tube(g,b,yb+1.1,z,[{w:.4,r:.2,k:'metal'},{w:bl+.1,r:.2,k:'dark'},{w:bl+.6,r:.24,k:'dark'}],6,{...o,cap1:'dark',js:.05});
 box(g,x-.25,x+.25,h1,h1+.35,z-1.1,z-.5,'metal',o);g.parts.torres+=cnt(g,x)}
function plate(g,h,w,l,c){const[x,y,z]=h.p;box(g,x-w/2,x+w/2,y-.06,y+.12,z-l/2,z+l/2,{top:c,side:'dark',front:'dark',back:'dark',bot:'dark'},{m:false,js:0,tag:'hull'})}

const TYPES={
 cacador:{nome:'Caça',code:'CA',base:{vel:60,bl:18,carga:8,furt:30},
  build(g,lv,r,asa,d){const L=Math.round((15+lv*1.3)*r.f(.92,1.08)),hw=1+Math.floor((lv+1)/5),top=1+(lv>=7?1:0),bot=-1;
   const P={L,hw,top,bot,nose:r.f(.62,.72),tip:0,stripe:.6,sec:SEC.cacador,segs:SEGS(d,L)},prof=hull(g,P,r);
   cockpit(g,prof,Math.round(L*r.f(.7,.78)),3+Math.floor(lv/4),lv>=5);
   const W=wings(g,P,prof,asa||r.p(['enflechada','delta','enflechada','dupla','invertida']),r,{wy:r.p(['mid','low','mid']),dih:r.p([0,0,.2,-.2]),thick:lv>=6});
   const er=hw>=2&&top-bot>=3?2:1,my=(top+bot)/2;engine(g,0,my,-1,3,er);
   if(lv>=4)engine(g,hw+2,my,-1,Math.round(L*.3),1);
   const np=1+Math.floor(lv/3),bl=2+Math.floor(lv/4);let n=0;
   for(const f of[.3,.6,-1,.85]){if(n>=np)break;n++;if(f<0){const z=Math.round(L*.5);gun(g,prof[z].w+.3,bot,z,Math.round(L*.22));continue}const i=Math.min(W.span-1,Math.round((W.span-1)*f));gun(g,W.x0+i,W.yAt(i)-.35,W.lead(i)+1,bl)}
   if(r.c(.55))fin(g,0,0,prof[1].tp,2+Math.floor(lv/3),Math.max(3,Math.round(L*.22)),0);
   else fin(g,Math.max(1,prof[1].w-.6),0,prof[1].tp,1+Math.floor(lv/3),Math.max(3,Math.round(L*.18)),r.c(.5)?.4:0);
   return{P,prof,W}}},
 interceptador:{nome:'Interceptador',code:'IN',base:{vel:76,bl:8,carga:4,furt:22},
  build(g,lv,r,asa,d){const L=Math.round((19+lv*1.5)*r.f(.92,1.08)),hw=1+(lv>=8?1:0),top=1,bot=-1;
   const P={L,hw,top,bot,nose:r.f(.5,.58),tip:0,noseExp:.8,stripe:1,sec:SEC.interceptador,segs:SEGS(d,L)},prof=hull(g,P,r);
   cockpit(g,prof,Math.round(L*.6),3,false);
   const W=wings(g,P,prof,asa||r.p(['enflechada','invertida','delta']),r,{wy:'mid',mul:.65});
   const er=lv>=6?2:1,px=hw+1+er,pl=Math.round(L*r.f(.4,.5));
   engine(g,px,0,-2,pl,er);if(lv>=5)engine(g,0,0,-1,3,1);
   gun(g,hw+.4,bot,Math.round(L*.45),Math.round(L*.2));if(lv>=7)gun(g,px,er+1,pl-4,4);
   fin(g,px,-1,er,2,4,0);return{P,prof,W}}},
 bombardeiro:{nome:'Bombardeiro',code:'BB',base:{vel:34,bl:30,carga:28,furt:14},
  build(g,lv,r,asa,d){const L=Math.round((19+lv*1.5)*r.f(.94,1.06)),hw=2+Math.floor(lv/4),top=2+(lv>=6?1:0),bot=-2;
   const P={L,hw,top,bot,nose:.78,tip:Math.max(1,hw-2),noseExp:1.4,stripe:.4,sec:SEC.bombardeiro,segs:SEGS(d,L)},prof=hull(g,P,r);
   cockpit(g,prof,Math.round(L*.84),3,true);
   const W=wings(g,P,prof,asa||r.p(['reta','reta','enflechada']),r,{wy:r.p(['mid','high']),thick:true,mul:1.15,winglet:false});
   const er=lv>=7?2:1,ei=[Math.round(W.span*.3)];if(lv>=5)ei.push(Math.round(W.span*.62));
   for(const i of ei){const ch=W.chord(i);engine(g,W.x0+i,W.yAt(i),W.lead(i)-ch,ch+2,er)}
   const ms=[...new Set([.15,.45,.8,.95].map(f=>Math.min(W.span-1,Math.round(W.span*f))))].filter(i=>ei.every(e=>Math.abs(e-i)>er));
   ms.slice(0,Math.floor(lv/2)).forEach(i=>missile(g,W.x0+i,W.yAt(i)-2,W.lead(i)-3,4));
   const b0=Math.round(L*.32),b1=Math.round(L*.6),bw=hw-.5,yb=bot-.5;
   box(g,-bw,bw,yb-.18,yb+.05,b0-.5,b1+.5,{bot:'dark',side:'hull2',top:'dark',front:'hull2',back:'hull2'},{tag:'hull',js:.4});
   for(let z=b0;z<=b1;z+=3)box(g,-bw,bw,yb-.3,yb-.17,z-.2,z+.2,'hull2',{js:.1});
   if(lv>=4){const z=Math.round(L*.5);turret(g,0,prof[z].tp+1,z,2+Math.floor(lv/4),true)}
   if(lv>=3)gun(g,0,prof[L-2].bt,L-2,3);
   fin(g,Math.max(1,hw-1),0,prof[1].tp,3+Math.floor(lv/4),Math.max(3,Math.round(L*.2)),r.c(.4)?.34:0);
   engine(g,0,0,-1,3,1);return{P,prof,W}}},
 batedor:{nome:'Batedor',code:'BT',base:{vel:68,bl:4,carga:6,furt:52},
  build(g,lv,r,asa,d){const L=Math.round((10+lv)*r.f(.94,1.08)),hw=1,top=1,bot=-1;
   const P={L,hw,top,bot,nose:r.f(.55,.65),tip:0,stripe:.5,sec:SEC.batedor,segs:SEGS(d,L)},prof=hull(g,P,r);
   cockpit(g,prof,Math.round(L*.76),3+Math.floor(lv/5),true);
   const W=wings(g,P,prof,asa||r.p(['reta','enflechada','reta']),r,{wy:'low',dih:r.p([0,.25]),winglet:false});
   engine(g,0,0,-1,3,1);
   if(lv>=5){const i=W.span-1;engine(g,W.x0+W.span,W.yAt(i),W.lead(i)-3,4,1)}
   const mz=Math.round(L*.32),mh=2+Math.floor(lv/4),ty=prof[mz].tp+.5;beam(g,[0,ty-.1,mz],[0,ty+mh,mz],.18,4,'metal');
   box(g,-1.5,1.5,ty+mh-.2,ty+mh+.2,mz+.5,mz+1.4,'hull2');box(g,-.3,.3,ty+mh-.25,ty+mh+.25,mz+1.3,mz+1.6,'accent');light(g,0,ty+mh+.6,mz);
   gun(g,1,bot,Math.round(L*.5),2);if(lv>=6){const i=Math.round((W.span-1)*.5);gun(g,W.x0+i,W.yAt(i)-.35,W.lead(i)+1,2)}
   fin(g,0,0,prof[0].tp,2,3,0);return{P,prof,W}}},
 cargueiro:{nome:'Cargueiro',code:'CG',base:{vel:24,bl:26,carga:40,furt:8},
  build(g,lv,r,asa,d){const L=Math.round((22+lv*1.6)*r.f(.94,1.06)),hw=2+Math.floor(lv/3),top=2+Math.floor(lv/4),bot=-2;
   const P={L,hw,top,bot,nose:.86,tip:Math.max(1,hw-1),noseExp:1.6,flat:true,stripe:.3,sec:SEC.cargueiro,segs:SEGS(d,L)},prof=hull(g,P,r);
   cockpit(g,prof,L-2,3,false);
   const W=wings(g,P,prof,asa||'reta',r,{wy:'low',mul:.45,winglet:false,zc:asa?null:.14});
   const cols=['accent','accent2','hull2','accent'],z0=Math.round(L*.16),z1=Math.round(L*.72),layers=1+(lv>=4)+(lv>=8);
   for(let ly=0;ly<layers;ly++)for(let z=z0;z+3<=z1;z+=5){const y0=bot+ly*3,c=g.col(r.p(cols)),cd=shade(c,.78);
    box(g,hw+.5,hw+3.5,y0-.5,y0+2.5,z-.5,z+3.5,{side:cd,top:c,bot:cd,front:'dark',back:'dark'},{tag:'cargo',js:.3});g.parts.conteineres+=2}
   if(lv>=6)for(let z=z0;z+3<=z1;z+=5){const c=g.col(r.p(cols));box(g,-1.5,1.5,top+.5,top+2.5,z-.5,z+3.5,{side:shade(c,.85),top:c,front:'dark',back:'dark'},{tag:'cargo',js:.3});g.parts.conteineres++}
   const er=hw>=4?2:1,ex=hw-er;engine(g,ex,0,-1,4,er);if(lv>=5&&ex>2*er+1)engine(g,0,0,-1,4,er);
   fin(g,0,0,prof[1].tp+(lv>=6?2:0),3+Math.floor(lv/3),Math.max(4,Math.round(L*.16)),0);
   if(lv>=5){const z=Math.round(L*.8);turret(g,0,prof[z].tp+1,z,2,false)}
   return{P,prof,W}}},
 furtiva:{nome:'Furtiva',code:'FT',base:{vel:56,bl:12,carga:12,furt:70},
  build(g,lv,r,asa,d){const L=Math.round((17+lv*1.3)*r.f(.94,1.06)),hw=2+Math.floor(lv/4),top=1,bot=0;
   const P={L,hw,top,bot,nose:.45,tip:0,noseExp:.8,flat:true,stripe:.2,sec:SEC.furtiva,segs:SEGS(d,L)},prof=hull(g,P,r);
   cockpit(g,prof,Math.round(L*.66),3,false);
   const W=wings(g,P,prof,asa||r.p(['delta','delta','enflechada']),r,{wy:'low',thick:true,mul:1.15,winglet:false});
   engine(g,Math.max(1,hw-1),top,-1,3,1,true);
   if(r.c(.6))fin(g,Math.max(1,hw-1),1,prof[2].tp,2,4,.5);
   const b0=Math.round(L*.3),b1=Math.round(L*.5),bw=hw-.5,yb=bot-.5;box(g,-bw,bw,yb-.16,yb+.05,b0-.5,b1+.5,{bot:'dark',side:'hull2',top:'dark',front:'hull2',back:'hull2'},{tag:'hull',js:.4});
   g.parts.armas+=2+2*Math.floor(lv/3);return{P,prof,W}}},
 guerra:{nome:'Nave de guerra',code:'NG',base:{vel:12,bl:46,carga:34,furt:2},
  build(g,lv,r,asa,d){const L=Math.round((30+lv*2.6)*r.f(.95,1.05)),hw=3+Math.floor(lv/3),top=2+Math.floor(lv/4),bot=-2-Math.floor(lv/5);
   const P={L,hw,top,bot,nose:.74,tip:0,noseExp:1,flat:true,stripe:.7,sec:SEC.guerra,segs:SEGS(d,L)},prof=hull(g,P,r);
   const W=wings(g,P,prof,asa||'reta',r,{wy:'mid',mul:asa?.6:.3,zc:asa?null:.1,winglet:false});
   const d0=Math.round(L*.1),d1=Math.round(L*.66);let dt=-1e9;for(let z=d0;z<=d1;z++)dt=Math.max(dt,prof[z].tp+.5);
   box(g,-(hw-.3),hw-.3,dt-.2,dt+.8,d0-.5,d1+.5,{top:'hull2',side:'accent2',front:'hull2',back:'hull2',bot:'dark'},{tag:'hull',js:.5});
   const deckY=z=>z>=d0&&z<=d1?dt+1.3:prof[Math.max(0,Math.min(L-1,z))].tp+1;
   const a0=Math.round(L*.12),a1=Math.round(L*.68);
   for(let z=a0;z<=a1;z+=7){const ze=Math.min(a1,z+5);box(g,hw+.3,hw+1.4,bot+.5,top-.5,z-.5,ze+.5,{side:'hull2',top:'accent',bot:'dark',front:'dark',back:'dark'},{tag:'hull',js:.4});
    for(let zz=z;zz<=ze;zz+=2)box(g,hw+1.4,hw+1.5,-.2,.25,zz-.25,zz+.25,'glassHi',{e:true,js:0,tag:'glow'})}
   const zb=Math.round(L*.16),bh=2+Math.floor(lv/4),by=deckY(zb)-.5;
   const V=[[-2.5,by,zb-.5],[2.5,by,zb-.5],[2.5,by,zb+3.5],[-2.5,by,zb+3.5],[-2.1,by+bh+1,zb-.3],[2.1,by+bh+1,zb-.3],[2.1,by+bh+1,zb+2.6],[-2.1,by+bh+1,zb+2.6]];
   hexa(g,V,{top:'hull2',side:'hull',front:'hull',back:'hull2',bot:'dark'},[0,by+bh/2,zb+1.5],{tag:'hull',js:.4});
   inset(g,[V[3],V[2],V[6],V[7]],.12,.88,.55,.85,'glassHi',[0,0,1],{e:true});
   const tb=by+bh+1;box(g,-1.5,1.5,tb,tb+1,zb+.3,zb+2.2,'hull2',{tag:'hull',js:.3});
   beam(g,[0,tb+1,zb+1.2],[0,tb+4,zb+1.2],.15,4,'metal');light(g,0,tb+4.3,zb+1.2);g.cz=zb+3;g.cl=4;
   const nt=Math.min(6,1+Math.floor(lv/2)),za=Math.round(L*.3),zz=Math.round(L*.7),sp=nt>1?(zz-za)/(nt-1):9,bl=Math.max(2,Math.min(3+Math.floor(lv/4),Math.floor(sp)-2));
   for(let i=0;i<nt;i++){const z=Math.round(nt>1?za+sp*i:(za+zz)/2);turret(g,0,deckY(z),z,bl,true)}
   if(lv>=6){const ns=1+Math.floor((lv-6)/2);for(let i=0;i<ns;i++){const z=Math.round(L*(.25+.35*(ns>1?i/(ns-1):.5)));turret(g,hw+1,top,z,2,false)}}
   const ys=lv>=5?[bot+1,top-1]:[(top+bot)/2];for(const y of ys)for(let x=0;x<=hw-1;x+=3)engine(g,x,y,-1,4,1);
   fin(g,0,1,prof[1].tp,3,Math.max(3,Math.round(L*.1)),0);return{P,prof,W}}}
};

function putDecal(g,hit,spec,asp,maxH,minH=.5,rot=false){const f=hit.f,n=f.n;if(!n||vl(n)<.5)return false;
 let up=Math.abs(n[1])>.8?[0,0,1]:[0,1,0];up=vn(vs(up,vk(n,vd(up,n))));let right=vx(up,n);if(rot){const t=up;up=vk(right,-1);right=t}
 for(const c of[hit.p,f.ctr]){const Q=f.p.map(p=>{const d=vs(p,c);return[vd(d,right),vd(d,up)]});let A=0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];A+=a[0]*b[1]-b[0]*a[1]}
  if(Math.abs(A)<1e-6)continue;const sg=Math.sign(A);
  const ins=(x,y)=>{for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];if(sg*((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))<0)return false}return true};
  const ok=h=>{const w=h*asp/2,q=h/2;return ins(-w,-q)&&ins(w,-q)&&ins(w,q)&&ins(-w,q)};
  if(!ok(minH))continue;let lo=minH,hi=maxH;if(ok(hi))lo=hi;else for(let k=0;k<10;k++){const m=(lo+hi)/2;if(ok(m))lo=m;else hi=m}
  const h=lo*.9;g.decals.push({...spec,c:[...c],n:[...n],right,up,w:h*asp,h});return true}
 return false}

function railgun(g,ctx,o={}){const{P}=ctx,L=P.L,x=o.x||0,y=P.bot-1,z0=Math.round(L*.18),z1=L+1+Math.floor(L/12);
 const st=[z0+1,Math.round((z0+L)/2)].map(zz=>{const h=g.bottom(x,zz,isHull);return[zz,h?h.y:P.bot-.5]});
 box(g,x-.4,x+.4,y-.4,y+.4,z0-.5,z1+.5,{side:'metal',top:'metal',bot:'metal',front:'dark',back:'dark'},{js:.1});
 if(o.rings!==false)for(let z=z0+1;z<z1-1;z+=3)tube(g,x,y,z,[{w:-.25,r:.9,k:'accent2'},{w:.25,r:.9,k:'accent2'}],8,{cap0:'accent2',cap1:'accent2',js:.05});
 box(g,x-.3,x+.3,y-.3,y+.3,z1+.5,z1+1.1,'neon2',{e:true,js:0,tag:'glow'});
 for(const[zz,yh]of st)box(g,x-.2,x+.2,y+.4,yh+.1,zz-.3,zz+.3,'dark',{js:.05});
 g.parts.railgun+=1}
function pdc(g,x,z,up){const h=up?g.top(x,z,isHull):g.bottom(x,z,isHull);if(!h)return;const d=up?1:-1,y=h.y,m=M(g,x);
 tube(g,x,y,z,[{w:-.1*d,r:.5,k:'metal'},{w:.45*d,r:.45,k:'metal'}],6,{ax:'y',m,js:.05});
 tube(g,x,y,z,[{w:.45*d,r:.5,k:'dark'},{w:.8*d,r:.38,k:'dark'},{w:1.05*d,r:0}],6,{ax:'y',m,js:.05});
 beam(g,[x,y+.7*d,z],[x,y+.7*d,z+1.2],.1,4,'dark',{m,js:0});g.parts.pdc+=cnt(g,x)}
function drill(g,ctx){const{P,prof}=ctx,L=P.L,p=prof[L-1],cy=(p.tp+p.bt)/2;
 tube(g,0,cy,L-.8,[{w:0,r:2.3,k:'metal'},{w:1.4,r:1.8,k:'metal'},{w:3,r:1,k:'metal'},{w:5,r:0}],6,{alt:'dark',cap0:'dark',rot:0,js:.1});
 const w=Math.max(p.w,prof[L-3].w)+1;box(g,w-.4,w+.4,cy-.4,cy+.4,L-3.5,L+1.5,{side:'hz',top:'hz',bot:'hz',front:'dark',back:'dark'},{js:.1});g.parts.broca=1}
function underglow(g,ctx){const{P,prof}=ctx,L=P.L,z0=Math.round(L*.18),z1=Math.round(L*.8),pts=[];
 for(let i=0;i<=5;i++){const z=z0+(z1-z0)*i/5,h=g.bottom(0,z,isHull);if(h)pts.push([z,h.y-.06,Math.max(.4,prof[Math.round(z)].w*.55)])}
 for(let i=0;i<pts.length-1;i++){const[a,ya,wa]=pts[i],[b,yb,wb]=pts[i+1];g.face([[-wa,ya,a],[wa,ya,a],[wb,yb,b],[-wb,yb,b]],'neon2',[0,ya+1,(a+b)/2],{tag:'glow',js:0})}
 g.under=g.pal.neon2}

const TRAITS={remendos:'Remendada',listras:'Faixas de perigo',numerada:'Numerada',grafite:'Grafitada',abates:'Marcas de abate',espinhos:'Espinhos',tunada:'Motor envenenado',assimetrica:'Assimétrica',neon:'Neon',holo:'Holo-anúncio'};
const GLYPHS=[['..#..','.###.','#####','..#..','..#..'],['#...#','.#.#.','..#..','.#.#.','#...#'],['..##.','.##..','####.','..##.','.##..'],['.###.','#...#','#.#.#','#...#','.###.'],['#.#.#','#####','#####','.....','.....'],['.#.#.','#####','.#.#.','#####','.#.#.'],['..#..','.#.#.','#...#','.#.#.','..#..'],['#...#','##.##','#.#.#','#...#','#...#']];
const GTAGS=['ZERO','GLTCH','VX9','N30N','RUSH','B4D','KAOS','SKR','FÚRIA','3AM','LIVRE','RATO','Ø404','ZONA9'];
function pickTraits(F,p,r){const t={};for(const k in TRAITS){const w=F.w[k]||0;t[k]=w>0&&r()<w*(.12+1.05*p)}
 if(p>=.2&&!Object.values(t).some(Boolean))t[Object.entries(F.w).sort((a,b)=>b[1]-a[1])[0][0]]=true;return t}
function applyTraits(g,ctx,t,r,num,F){const{P,prof,W}=ctx,L=P.L,pal=g.pal,lv=ctx.lv,pw=z=>prof[Math.max(0,Math.min(L-1,Math.round(z)))];
 const skin=()=>g.F.filter(f=>(f.tag==='hull'||f.tag==='wing')&&g.plain(f)&&f.n[1]>-.4);
 if(t.remendos){const n=2+Math.round(r()*4+lv*.4),H=skin();for(let i=0;i<n&&H.length;i++)g.paint(r.p(H),r.p(pal.patch));
  const k=1+r.i(0,2);for(let i=0;i<k;i++){const z=r.f(L*.15,L*.7),x=r.f(-pw(z).w,pw(z).w),h=g.top(x,z,isHull);if(h&&h.f.n[1]>.7)plate(g,h,r.f(1,2),r.f(1.2,2.4),r.p(pal.patch))}}
 if(t.listras){for(const f of g.F){if(f.tag==='hull'&&f.zone!=='bot'&&f.zone!=='tail'&&f.ctr[2]>L-5&&g.plain(f))g.paint(f,(f.sj+f.st)%2?'hz':'dark');
   if(f.tag==='wing'&&f.wpart==='top'&&f.wseg>=f.nseg-2&&g.plain(f))g.paint(f,f.wseg%2?'hz':'dark')}}
 if(t.numerada){const spec={kind:'num',text:num,col:pal.stencil},asp=.62*num.length+.15;let done=false;
  if(P.top-P.bot>=3){const yc=(P.top+P.bot)/2+.3;for(const s of[1,-1]){const h=g.side(s,yc,L*.5,isHull);if(h&&putDecal(g,h,spec,asp,Math.min(2.4,(P.top-P.bot)*.55),.8))done=true}}
  if(!done&&W&&W.span>=4)for(const s of[1,-1]){const i=(W.span-1)*.55,h=g.top(s*(W.x0+i),W.lead(i)+.5-W.chord(i)*.5,f=>f.tag==='wing');if(h&&putDecal(g,h,spec,asp,2,.7))done=true}
  if(!done){const h=g.top(0,L*.42,isHull);if(h)putDecal(g,h,{...spec,text:num.slice(-2)},1.39,1.6,.5,true)}}
 if(t.grafite){const n=1+(r.c(.5)?1:0)+(L>34?1:0),H=skin().filter(f=>f.tag==='hull');let done=0;
  for(let tries=0;tries<30&&done<n&&H.length;tries++){const f=r.p(H);if(putDecal(g,{p:f.ctr,f},{kind:'graf',text:r.p(GTAGS),col:r.p(pal.paint),seed:r.i(1,1e6)},2.2,r.f(1.2,2.4),.7))done++}}
 if(t.abates){const s=r.c(.5)?1:-1,n=Math.min(12,3+r.i(0,lv+1)),zc=Math.max(1.5,g.cz-g.cl-1.5-n*.25),x=s*pw(zc).w*.45,spec={kind:'kills',n,col:pal.kill,acc:pal.accent},asp=n*.42+.2;
  let h=g.top(x,zc,isHull);if(!(h&&putDecal(g,h,spec,asp,.9,.3,true))){h=g.side(s,(P.top+P.bot)/2,zc,isHull);if(h)putDecal(g,h,spec,asp,.9,.3)}}
 if(t.espinhos){if(W)for(const fq of[.2,.5,.8]){const i=(W.span-1)*fq,x=W.x0+i,y=W.yAt(i),z=W.lead(i)+.3;beam(g,[x,y,z],[x,y,z+1.7],.28,4,'metal',{r1:0,cap:'dark',js:0})}
  for(let z=L*.3;z<=L*.6;z+=3){const h=g.top(0,z,isHull);if(h)beam(g,[0,h.y-.1,z],[0,h.y+1.3,z-.5],.3,4,'metal',{r1:0,js:0})}
  const p=prof[L-2];beam(g,[p.w+.3,p.tp,L-2.5],[p.w+.6,p.tp,L+.3],.25,4,'dark',{r1:0,js:0})}
 if(t.tunada){const z0=L*.2,h=g.top(0,z0+1,isHull);if(h){const y=h.y-.1;hexa(g,[[-1.2,y,z0-.5],[1.2,y,z0-.5],[1.2,y,z0+2.5],[-1.2,y,z0+2.5],[-1,y+1,z0-.3],[1,y+1,z0-.3],[1,y+1,z0+1.6],[-1,y+1,z0+1.6]],{front:'dark',top:'metal',side:'metal',back:'metal',bot:'dark'},[0,y+.5,z0+1],{js:0})}
  g.plumeMul*=1.7;g.plumeCol=pal.neon2}
 if(t.assimetrica){const s=r.c(.5)?1:-1;g.sym=false;
  if(r.c(F.dish??.4)){const z=L*.42,x=s*Math.max(1,pw(z).w-.5),h=g.top(x,z,isHull);if(h){const y=h.y;beam(g,[x,y-.1,z],[x,y+1.4,z],.18,4,'metal');beam(g,[x,y+2.5,z+.3],[x,y+1.4,z],1.7,6,'hull',{r1:0,cap:'hull2'});beam(g,[x,y+2.2,z+.2],[x,y+3.2,z+.4],.12,4,'metal');light(g,x,y+3.4,z+.4)}}
  else{const z0=Math.round(L*.25),z1=Math.round(L*.62),mw=Math.max(...prof.slice(z0,z1+1).map(p=>p.w)),x=s*(mw+2.2),y=(P.top+P.bot)/2+(P.top-P.bot>=3?1:0),col=r.p(pal.patch);
   tube(g,x,y,z0,[{w:-.5,r:1.25,k:col},{w:z1-z0,r:1.25,k:col},{w:z1-z0+1.2,r:.6,k:'glass'},{w:z1-z0+1.6,r:0}],6,{cap0:'dark',js:.3});
   const xa=s*(mw+.2),xb=x-s*1;for(const zz of[z0+1.5,z1-1.5])box(g,Math.min(xa,xb),Math.max(xa,xb),y-.25,y+.25,zz-.6,zz+.6,'dark',{js:.1});
   engine(g,x,y,z0-1,2,1)}
  g.sym=true}
 if(t.neon){const R=g.hullRings.filter(q=>q.z>L*.06&&q.z<L*.9),si=g.hullSide;for(let i=0;i<R.length-1;i++){const a=R[i].pts[si],b=R[i+1].pts[si];beam(g,[a[0]+.1,a[1],a[2]],[b[0]+.1,b[1],b[2]],.11,4,'neon',{js:0,tag:'glow'})}
  if(W)beam(g,[W.x0-.3,W.yAt(0),W.lead(0)+.6],[W.x0+W.iT-.3,W.yAt(W.iT),W.lead(W.iT)+.6],.1,4,'neon2',{js:0,tag:'glow'});
  if(!g.under)underglow(g,ctx)}
 if(t.holo){const z=L*.45,x=pw(z).w*.8,h=g.top(x,z,isHull);if(h){g.sym=false;beam(g,[x,h.y-.1,z],[x,h.y+1.6,z],.15,4,'metal',{js:0});box(g,x-.25,x+.25,h.y+1.6,h.y+2,z-.25,z+.25,'neon2',{e:true,js:0,tag:'glow'});g.sym=true;g.holo={x,y:h.y+2,z}}}}

const NOMES=['Iara','Tomás','Kenji','Amara','Dmitri','Luana','Ravi','Noor','Joaquim','Mei','Kofi','Yara','Bento','Saanvi','Ingrid','Caetano','Hana','Zuri','Otto','Inês','Lev','Maíra','Teo','Aiko'];
const SOBRE=['Okafor','Takeda','Barros','Ivanova','Quispe','Haddad','Lindqvist','Moreira','Oyelaran','Castellanos','Varga','Nakashima','Duarte','Kowalczyk','Abara','Sorensen','Rocha','Fonseca','Kim','Adeyemi'];
const APELIDOS=['Faísca','Ferrugem','Zero','Lâmina','Pixel','Cometa','Sombra','Fumaça','Glitch','Agulha','Corvo','Vácuo','Estática','Sucata','Mandinga','Curto'];
const PORTOS=['Doca 7, Ceres','Anel de Ganimedes','Vesta Baixa','Calisto Sul','Mercado Flutuante de Titã','Neo-Santos (L5)','Favela Orbital de Fobos','Nova Brasília (L4)','Estaleiro Seco de Europa','Porto Livre de Hígia','Torre Kaiden, Lua','Cinturão Externo, setor 12'];
const CALLS=['CORVO','VESPA','ÍNDIGO','SUCATA','ÓRBITA','FAROL','NÔMADE','TROVÃO','ÂMBAR','SILÍCIO','RUÍDO','MARÉ'];
const MANIF=['gelo de cometa','chips neurais sem nota fiscal','sementes hidropônicas','peças de reator usadas','40 caixas de lámen liofilizado','dados criptografados','nada declarado','minério de níquel-ferro','implantes de segunda mão','água, muita água','um piano de cauda (não pergunte)','memórias sintéticas','sucata de satélite'];
const QUIRKS=['O reator assobia acima de 80% de carga.','A IA de bordo só responde em verso.','A eclusa de ar precisa de um chute para fechar.','Cheira a café requentado e ozônio.','Leva um gato de bordo chamado Parafuso.','O karaokê holográfico liga sozinho em todo salto.','O piloto automático tem medo de asteroides.','A buzina toca um forró.','A navegação ainda usa um mapa de 2190.','A gravidade artificial falha às terças.','A cafeteira tem mais firmware que os escudos.'];
const CORPS=['Kaiden','Tessar','Halcyon','Nanbu','Oyama','Vex','Arcturo','Lumen','Sabiá','Otori'],CSUF=['Orbital','Dynamics','Heavy','Sistemas','Neural','Aeroespacial'];
const FAC={
 corp:{nome:'Megacorporação',sigla:'MC',tag:'Branco pérola, neon ciano e holo-anúncios. Até o casco tem patrocinador.',dish:.2,plume:.9,bounty:'Valor segurado',
  pal:{hull:0xe8edf2,hull2:0xb8c2cc,dark:0x1a1e26,accent:0x262b35,accent2:0x18d8f0,metal:0x7c8694,glass:0x0d1422,glassHi:0x7ff6ff,glow:0x59f3ff,lL:0xff2b4a,lR:0x2b8bff,neon:0x00f0ff,neon2:0xff2bd6,hz:0xffcf3a,patch:[0xcfd6dc,0x9aa4ae],paint:[0x00f0ff,0xff2bd6],kill:0x18d8f0,stencil:0x262b35},
  w:{neon:.9,holo:.9,numerada:.5,listras:.1,assimetrica:.1,tunada:.2},
  hw(g,ctx){g.post.push(()=>{const h=g.top(0,Math.round(ctx.P.L*.4),isHull);if(h)putDecal(g,h,{kind:'glyph',rows:GLYPHS[6],col:g.pal.accent2},1,2.2,.6)})},
  naming(r,lv,T){const corp=r.p(CORPS)+' '+r.p(CSUF);return{nome:r.p(['Aurora','Halo','Sinapse','Prisma','Nimbus','Vértice','Quasar','Íris'])+' '+T.code+'-'+(lv*100+r.i(0,99)),corp}},
  status:['Ativo corporativo classe A','Frota executiva','Patrulha de ativos','Em comodato com a diretoria'],
  quirks:['O assento do piloto mede seu engajamento.','Exibe termos de uso a cada ignição.','O seguro cobre tudo, menos a tripulação.'],
  quotes:['Este ativo é monitorado. Sorria.','Sua rota foi otimizada para nossos parceiros.','Aproximação não autorizada será faturada.','Obrigado por escolher a {corp}.'],
  ads:['{CORP} ◆ SEU FUTURO JÁ FOI VENDIDO','IMPLANTES NEURAIS EM 12X SEM JUROS','ÁGUA DE COMETA ◆ 100% DESSALINIZADA','{CORP} ◆ CONSTRUÍMOS O AMANHÃ']},
 cinturao:{nome:'Cinturão',sigla:'CI',tag:'Mineiros de rocha e gelo. Ferrugem, remendos, broca no nariz e drive de chama longa.',dish:.5,plume:2.2,bounty:'Dívida no sindicato',
  pal:{hull:0xa85d2c,hull2:0xc9a46e,dark:0x2a221d,accent:0xe8b23a,accent2:0x3d4248,metal:0x6e6963,glass:0x62d4e8,glassHi:0xd2f6fb,glow:0xa6dcff,lL:0xff3b30,lR:0x3b8bff,neon:0xffb000,neon2:0x5ef0d0,hz:0xf2c12e,patch:[0x8c8e87,0x6a3a22,0x4f6d7a,0xd6cdbd,0x7a7f4e],paint:[0xf2f2f2,0x5ef0d0,0xff5c8a,0xf2c12e],kill:0xf2f2f2,stencil:0xf2f2f2},
  w:{remendos:.9,listras:.9,grafite:.5,numerada:.4,assimetrica:.5,tunada:.3,abates:.1,neon:.2,holo:.1},
  hw(g,ctx,r){if(!ctx.noDrill&&['batedor','cargueiro','cacador','bombardeiro','interceptador'].includes(ctx.tipo)&&r.c(.75))drill(g,ctx)},
  naming:r=>({nome:r.p(['Pedra','Velha','Mula','Picareta','Rocha','Sopa','Lata','Baleia'])+' '+r.p(['Teimosa','Enferrujada','de Vesta','Doida','Sem Nome','de Gelo','Valente','Rabugenta'])}),
  status:['Respeitada nas docas','Licença de mineração vencida','Conhecida em todo o setor 12','Cooperativa do gelo'],
  quirks:['O filtro de CO₂ foi trocado por um de geladeira.','Tem mais remendo que casco original.','A tripulação mede a gravidade em canecas de café.'],
  quotes:['Aqui é a {nome}. Não precisa de reboque, só de paciência.','Ar, água e crédito, nessa ordem.','Desvie da rocha. Se não der, desvie da gente.','Alguém aí tem um filtro de CO₂ sobrando?'],
  ads:['ÁGUA ◆ AR ◆ CRÉDITO','ALUGA-SE PORÃO DE CARGA','SINDICATO DO GELO ◆ UNIDOS NA ROCHA']},
 coalizao:{nome:'Marinha da Coalizão',sigla:'CN',tag:'Cinza-chumbo, canhão elétrico na quilha e torres de defesa de ponto. Engenharia de guerra.',dish:.3,plume:1.8,bounty:'Custo da unidade',
  pal:{hull:0x6c747d,hull2:0x949ea8,dark:0x20242a,accent:0xdfe3e8,accent2:0xc23b22,metal:0x4b525a,glass:0x86dcff,glassHi:0xdcf6ff,glow:0x8fc8ff,lL:0xff3344,lR:0x3b8bff,neon:0xff3344,neon2:0x86dcff,hz:0xe9c13a,patch:[0x5d646c,0x7d868f],paint:[0xdfe3e8],kill:0xdfe3e8,stencil:0xdfe3e8},
  w:{numerada:1,listras:.4,abates:.3,neon:.25,remendos:.1,assimetrica:.1},
  hw(g,ctx){const{P,prof}=ctx,L=P.L,lv=ctx.lv;if(['cacador','guerra','bombardeiro','furtiva','interceptador'].includes(ctx.tipo)||lv>=6)railgun(g,ctx);
   const n=1+Math.floor(lv/3);for(let i=0;i<n;i++){const z=Math.round(L*(.25+.45*(n>1?i/(n-1):.5)));const x=Math.max(1,prof[z].w-.6);pdc(g,x,z,true);if(i%2===0)pdc(g,x,z+1,false)}},
  naming:r=>({nome:'CNS '+r.p(['Intrépido','Vigilante','Constância','Inflexível','Sentinela','Firmeza','Resoluto','Bastião','Retidão'])}),
  status:['Em serviço ativo','Patrulha do Cinturão','Escolta de comboio','Grupo de ataque 3'],
  quirks:['O capelão de bordo é uma IA ortodoxa.','Cada parafuso tem número de série.','O refeitório serve a mesma sopa há 3 anos.'],
  quotes:['Mantenha distância de 50 km ou será tratado como hostil.','Transponder verificado. Prossiga em linha reta.','Desligue o drive e prepare-se para abordagem.','Aqui é a {nome}. Vocês estão em espaço da Coalizão.'],
  ads:['ALISTE-SE ◆ O SISTEMA PRECISA DE VOCÊ','COALIZÃO ◆ ORDEM ENTRE AS ESTRELAS']},
 rebeldes:{nome:'Frota Livre',sigla:'FL',tag:'Insurgentes de casco gasto, faixas laranja, módulos tortos e marcas de abate.',dish:.6,plume:1,bounty:'Recompensa',
  pal:{hull:0xd4cdbd,hull2:0xa59c8b,dark:0x37332d,accent:0xd9622b,accent2:0x9a2f24,metal:0x76726a,glass:0x2f6f8f,glassHi:0xb8e3f2,glow:0xff7a3d,lL:0xff3b30,lR:0x3b8bff,neon:0xffc04d,neon2:0xff5f3d,hz:0xe9b13a,patch:[0x8d897f,0x5e6a56,0x7b4a33,0xb7b0a0,0x4c5866],paint:[0xd9622b,0xf2f2f2,0x2f6f8f],kill:0x9a2f24,stencil:0x37332d},
  w:{remendos:.7,abates:.7,listras:.3,assimetrica:.75,grafite:.3,numerada:.25,tunada:.3,neon:.15,holo:.05},
  hw(g){const z=g.cz-g.cl-1;for(const zz of[z,z-2.5])if(zz>1)for(const f of g.F)if(f.tag==='hull'&&g.plain(f)&&f.n[1]>.25){let a=1e9,b=-1e9;for(const p of f.p){a=Math.min(a,p[2]);b=Math.max(b,p[2])}if(zz>=a&&zz<=b)g.paint(f,'accent')}},
  naming:r=>({nome:r.p(['Fênix','Última Esperança','Teimosia','Centelha','Lanterna','Brasa','Aurora','Insônia'])+' '+r.p(['Remendada','Rouca','Livre','Sem Dono','do Norte','de Fobos'])}),
  status:['Procurada em 4 setores','Fichada como insurgente','Sem registro válido','Desaparecida desde 2309'],
  quirks:['Metade dos painéis veio de outra nave.','O transponder já mudou de nome 11 vezes.','Tem um compartimento que não aparece em nenhuma planta.'],
  quotes:['Se você está lendo isso, já é tarde.','A frota é livre enquanto o drive aguentar.','Nada pessoal contra vocês, só contra seus patrões.','Liguem os rádios: o sinal é nosso.'],
  ads:['FROTA LIVRE ◆ O CÉU NÃO TEM DONO','PROCURA-SE TRIPULANTE ◆ PAGA-SE EM AR']},
 neon:{nome:'Gangue Neon',sigla:'GN',tag:'Cromo preto, neon magenta, grafite e luz por baixo. Rainhas das corridas ilegais no anel.',dish:.2,plume:1.4,bounty:'Recompensa',
  pal:{hull:0x1b1924,hull2:0x2d2a3c,dark:0x0c0b12,accent:0xff2bd6,accent2:0x7b2cff,metal:0x4b4862,glass:0x2a0f3a,glassHi:0xff8af0,glow:0xff3df2,lL:0xff2b6a,lR:0x22e6ff,neon:0xff2bd6,neon2:0x22e6ff,hz:0xd7ff3a,patch:[0x2d2a3c,0x3b2350],paint:[0xff2bd6,0x22e6ff,0xd7ff3a,0xffffff],kill:0x22e6ff,stencil:0x22e6ff},
  w:{neon:1,grafite:.9,espinhos:.7,tunada:.7,holo:.5,assimetrica:.3,abates:.25},
  hw(g,ctx){underglow(g,ctx)},
  naming:r=>({nome:r.p(['Kitsune','Lótus','Glitch','Gato','Dragão','Víbora','Mariposa','Fantasma'])+' '+r.p(['404','Neon','Turbo','de Silício','XL','Overclock','Ultra','Pirata'])}),
  status:['Lenda das corridas ilegais','Banida de 3 estações','Patrocinada por ninguém','Rainha do anel às 3h'],
  quirks:['O painel inteiro pisca no ritmo do som.','O motor foi limitado só no papel.','Tem uma pista de dança no porão de carga.'],
  quotes:['Corrida às 03h no anel. Traga créditos, não desculpas.','Seu firewall é bonitinho.','Pisca o farol se quiser apostar.','Se piscar, perdeu.'],
  ads:['ZONA 9 ◆ CORRIDAS TODA NOITE','GLITCH É ESTILO DE VIDA','SONHOS SINTÉTICOS ◆ 3 CRÉDITOS','LÁMEN 24H ◆ DOCA 7']},
 cacadores:{nome:'Caçadores',sigla:'CR',tag:'Recompensa é recompensa. Troféus pintados no casco, canhão de caça e antena de rastreio.',dish:.7,plume:1.2,bounty:'Prêmio acumulado',
  pal:{hull:0x535e3e,hull2:0x78825d,dark:0x1d2118,accent:0xa33a2a,accent2:0xd6c8a0,metal:0x5a5c54,glass:0xa8ff3a,glassHi:0xeaffc8,glow:0xff8a2a,lL:0xff3b30,lR:0x3b8bff,neon:0xa8ff3a,neon2:0xff3a3a,hz:0xe0b43a,patch:[0x6b6e60,0x3f4a33,0x7b3b2a],paint:[0xd6c8a0,0xa33a2a],kill:0xd6c8a0,stencil:0xd6c8a0},
  w:{abates:1,remendos:.5,assimetrica:.6,espinhos:.35,tunada:.4,numerada:.3,listras:.2,grafite:.2},
  hw(g,ctx,r){const s=r.c(.5)?1:-1;g.sym=false;railgun(g,ctx,{x:s*(ctx.P.hw+.4),rings:false});g.sym=true},
  naming:r=>({nome:r.p(['Última Chance','Dívida Cobrada','Mão Fria','Contrato Fechado','Paciência Zero','Faro Fino','Sem Volta','Recibo'])}),
  status:['Licença de caça ativa','Guilda dos caçadores, nível 3','Trabalha por conta própria','Sob investigação, de novo'],
  quirks:['Guarda uma coleção de transponders alheios.','A cela de bordo é mais confortável que o beliche.','O radar apita em três tons diferentes.'],
  quotes:['Nada pessoal. Só o contrato.','Tenho seu rosto, seu nome e sua rota.','Pode correr. Combustível eu tenho.','Entregue-se e economize nosso tempo.'],
  ads:['PROCURA-SE ◆ VIVO OU QUASE','GUILDA DOS CAÇADORES ◆ CONTRATOS ABERTOS']}
};

function detail(g,d,r,ctx){if(d<=0)return;const{P,prof}=ctx,L=P.L,pw=z=>prof[Math.max(0,Math.min(L-1,Math.round(z)))].w;
 for(const f of g.F)if(f.tag==='hull'&&f.k==='hull'&&r()<d*.3)g.paint(f,'hull2');
 const nv=Math.round(d*(2+L/8));for(let i=0;i<nv;i++){const z=r.f(L*.1,L*.75),x=r.f(0,Math.max(.3,pw(z)-.6)),h=g.top(x,z,isHull);
  if(h&&h.f.n[1]>.75){const len=r.f(.8,1.8);box(g,x-.35,x+.35,h.y-.05,h.y+.18,z-len/2,z+len/2,{top:'dark',side:'metal',front:'metal',back:'metal',bot:'dark'},{js:.05})}}
 if(d>.35){const na=1+(d>.75?1:0);for(let i=0;i<na;i++){const z=r.f(L*.15,L*.5),x=r.f(0,pw(z)*.6),h=g.top(x,z,isHull);if(h)beam(g,[x,h.y-.05,z],[x,h.y+r.f(1.2,2.4),z-r.f(.3,.9)],.07,3,'metal',{js:0})}}
 const nl=Math.round(d*4)+1;for(let i=0;i<nl;i++){const z=r.f(L*.15,L*.85),x=r.f(0,pw(z)*.7),h=g.bottom(x,z,isHull);if(h)box(g,x-.15,x+.15,h.y-.15,h.y+.02,z-.15,z+.15,'glassHi',{e:true,js:0,tag:'glow'})}}
function jitter(g,w,salt){if(w<=0)return;const amp=w*.34,off=new Map();
 for(const f of g.F){const s=f.js*amp;if(!s)continue;f.p=f.p.map(p=>{const key=p[0].toFixed(3)+','+p[1].toFixed(3)+','+p[2].toFixed(3);let o=off.get(key);
   if(!o){const a=Math.round(p[0]*1000)+salt,b=Math.round(p[1]*1000),c=Math.round(p[2]*1000);o=[hash3(a,b,c)-.5,hash3(b,c,a+7)-.5,hash3(c,a,b+13)-.5];off.set(key,o)}
   return[p[0]+o[0]*s,p[1]+o[1]*s,p[2]+o[2]*s]});faceGeo(f)}
 g._t=null}
function wear(g,w,r){if(w<=0)return;const S=g.F.filter(f=>!f.e);if(!S.length)return;
 const nc=Math.round(w*S.length*.02)+1;for(let i=0;i<nc;i++){const c=r.p(S).ctr,rad=r.f(1.5,2.5+w*4);for(const f of S){const d=Math.hypot(f.ctr[0]-c[0],f.ctr[1]-c[1],f.ctr[2]-c[2]);if(d<=rad&&r()<.8)f.c=shade(f.c,Math.max(.3,r.f(.5,.78)-d*.04))}}
 for(const f of S)if(r()<w*.3)f.c=shade(f.c,r.f(.74,.92));
 const ns=Math.round(w*w*7),H=S.filter(f=>f.tag==='hull'&&f.n[1]>-.2);for(let i=0;i<ns&&H.length;i++){const f=r.p(H);putDecal(g,{p:f.ctr,f},{kind:'scorch',seed:r.i(1,1e6)},1,r.f(1,2.6),.6)}}

/* o.drill: 1 força a broca do Cinturão em qualquer pintura (Aríete); 0 tira a broca que a pintura Cinturão sortearia (demais naves do jogador) */
function generate(o){const T=TYPES[o.tipo],F=FAC[o.faccao],pal=F.pal,fk=o.faccao;
 const r=mkRng(o.tipo+'|'+o.nivel+'|'+o.asa+'|'+o.seed),g=Mesh(pal);
 const ctx=T.build(g,o.nivel,r,o.asa==='auto'?null:o.asa,o.det/100);ctx.lv=o.nivel;ctx.tipo=o.tipo;ctx.noDrill=o.drill===0;
 if(o.drill)drill(g,ctx);else F.hw(g,ctx,mkRng(o.seed+'|hw'+fk));
 detail(g,o.det/100,mkRng(o.seed+'|d'),ctx);
 jitter(g,o.des/100,xmur3(o.seed+'|j')()%9973);
 for(const fn of g.post)fn();
 const h=xmur3(o.tipo+o.seed)(),num=String(o.tipo==='guerra'||o.tipo==='cargueiro'?100+h%900:10+h%90);
 const rt=mkRng(o.seed+'|t'+fk),tr=pickTraits(F,o.pers/100,rt);if(o.noTraits)for(const k of o.noTraits)tr[k]=false;applyTraits(g,ctx,tr,rt,num,F);
 wear(g,o.des/100,mkRng(o.seed+'|w'));
 const b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];let tris=0;
 for(const f of g.F){tris+=f.p.length-2;for(const p of f.p){if(p[0]<b[0])b[0]=p[0];if(p[0]>b[1])b[1]=p[0];if(p[1]<b[2])b[2]=p[1];if(p[1]>b[3])b[3]=p[1];if(p[2]<b[4])b[4]=p[2];if(p[2]>b[5])b[5]=p[2]}}
 const sx=b[1]-b[0],sy=b[3]-b[2],sz=b[5]-b[4];
 const rn=mkRng(o.tipo+'|'+o.seed+'|n'+fk),nm=F.naming(rn,o.nivel,T),reg=F.sigla+'-'+T.code+num;
 const rl=mkRng(o.seed+'|lore'+fk+o.tipo),corp=nm.corp||rl.p(CORPS)+' '+rl.p(CSUF),fill=s=>s.replace('{nome}',nm.nome).replace('{corp}',corp).replace('{CORP}',corp.toUpperCase());
 const lv=o.nivel,val=Math.round((4e4+lv*lv*1.8e4+(tr.abates?6e4:0))*rl.f(.7,1.5)/1000)*1000;
 const lore=[['Indicativo',rl.p(CALLS)+'-'+rl.i(2,99)],...(nm.corp?[['Fabricante',nm.corp]]:[]),['Comando',rl.p(NOMES)+' “'+rl.p(APELIDOS)+'” '+rl.p(SOBRE)],['Porto de registro',rl.p(PORTOS)],['Situação',rl.p(F.status)],[F.bounty,'₵ '+val.toLocaleString('pt-BR')],['Carga declarada',rl.p(MANIF)],['Peculiaridade',rl.p([...QUIRKS,...F.quirks,...F.quirks])],['Registrada em',String(2300+rl.i(5,95))]];
 const quote=fill(rl.p(F.quotes)),ad=fill(rl.p(F.ads));
 return{faces:g.F,decals:g.decals,tris,eng:g.eng,parts:g.parts,cx:(b[0]+b[1])/2,cy:(b[2]+b[3])/2,cz:(b[4]+b[5])/2,sx,sy,sz,pal,fk,F,name:nm.nome,reg,traits:Object.keys(TRAITS).filter(k=>tr[k]),lore,quote,ad,holo:g.holo,under:g.under,plumeMul:F.plume*g.plumeMul,plumeCol:g.plumeCol||pal.glow}}
return{generate,FAC,TYPES,TRAITS,mkRng,xmur3,mulberry,randSeed,hash3,hex,shade,NOMES,SOBRE,APELIDOS,CORPS,CSUF,PORTOS,MANIF,CALLS,QUIRKS}})();

