// Geometria dos asteroides (polígonos, divisão, colisão) e sorteio de materiais pela riqueza do lugar.
// Expõe: hull, polyAC, segX, split, distSeg, toLocal, toWorld, rockPoly, mkBody, matW, pickMat, dockD,
//   crackK, value
function hull(pts){pts=pts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);const lo=[],up=[];for(const p of pts){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}up.pop();lo.pop();return lo.concat(up)}
function polyAC(v){let A=0,cx=0,cy=0;for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length],c=p[0]*q[1]-q[0]*p[1];A+=c;cx+=(p[0]+q[0])*c;cy+=(p[1]+q[1])*c}const As=A/2;return{A:Math.abs(As),cx:As?cx/(6*As):0,cy:As?cy/(6*As):0}}
function segX(a,b,c,d){const d1=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),d2=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]),d3=(d[0]-c[0])*(a[1]-c[1])-(d[1]-c[1])*(a[0]-c[0]),d4=(d[0]-c[0])*(b[1]-c[1])-(d[1]-c[1])*(b[0]-c[0]);return d1*d2<0&&d3*d4<0}
function split(v,a,b){const A=[],B=[],side=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length],sp=side(p),sq=side(q);if(sp>=0)A.push(p);if(sp<=0)B.push(p);if(sp*sq<0){const t=sp/(sp-sq),I=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];A.push(I);B.push(I)}}return[A,B]}
function distSeg(px,py,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy;let t=l?((px-a[0])*dx+(py-a[1])*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-a[0]-dx*t,py-a[1]-dy*t)}
function toLocal(b,x,y){const dx=x-b.x,dy=y-b.y,c=Math.cos(b.a),s=Math.sin(b.a);return[dx*c+dy*s,-dx*s+dy*c]}
function toWorld(b,p){const c=Math.cos(b.a),s=Math.sin(b.a);return[b.x+p[0]*c-p[1]*s,b.y+p[0]*s+p[1]*c]}
/* R: sorteio (padrão Math.random); g: forma do bioma (padrão: setor atual) */
function rockPoly(r,R,g){R=R||Math.random;if(g===undefined)g=scOn()?G.sec.vis.rk:null;const rnd=(a,b)=>a+(b-a)*R(),n=g?g.n+(R()*3|0):8+(R()*4|0),j=g?g.j:.72,e=Math.sqrt(g?1+R()*(g.e-1):1),ea=R()*6.283,ce=Math.cos(ea),se=Math.sin(ea),pts=[];for(let i=0;i<n;i++){const an=i/n*Math.PI*2+rnd(-.25,.25),rr=r*rnd(j,1),px=Math.cos(an)*rr*e,py=Math.sin(an)*rr/e;pts.push([px*ce-py*se,px*se+py*ce])}const h=hull(pts),ac=polyAC(h);return h.map(p=>[p[0]-ac.cx,p[1]-ac.cy])}
function mkBody(v,x,y,vx,vy,a,va,mat,rev){const ac=polyAC(v);let R=0;for(const p of v)R=Math.max(R,Math.hypot(p[0],p[1]));const er=Math.sqrt(ac.A/Math.PI);const m=ac.A/100,hp=Math.ceil(2+m/15);return{v,x,y,vx,vy,a,va,area:ac.A,m,hp,hpMax:hp,big:R>60,R,cr:(R+er)/2,mat,rev,cracks:0,ca:[],cc:0,hk:false,fm:1,id:++uid}}
function matW(d,big){const t=Math.max(0,Math.min(1,(d-500)/3800)),w=[80-45*t,16+14*t,3.5+18.5*t,.5+12.5*t];if(big){w[0]*=.8;w[2]*=1.5;w[3]*=1.6}const sum=w[0]+w[1]+w[2]+w[3];return w.map(x=>x/sum*100)}
/* com R (geração do bloco) a sorte da nave não entra, para o bloco sair igual sempre */
function pickMat(big,d,R){const w=matW(R?d:d+(G&&G.luck||0)+SORTE()*20,big),k=['rock','ice','iri','cry'];let r=(R||Math.random)()*100;for(let i=0;i<4;i++){if((r-=w[i])<0)return k[i]}return'rock'}
const dockD=(x,y)=>Math.hypot(x-C.dock.x,y-C.dock.y);
/* fração do valor que sobra depois das trincas */
const crackK=b=>Math.pow(1-S.r.crackLoss/100,b.cracks);
const value=b=>b.m*MATS[b.mat].p*b.fm*crackK(b);

