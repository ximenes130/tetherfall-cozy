// R3: naves 3D renderizadas em WebGL offscreen e coladas no canvas 2D.
// Expõe: R3, r3Load, r3Ready, r3Tex, r3Init, r3FitText, r3Decal, r3Mesh, r3Tpl, r3Q, shipDraw, pir3,
//   r3Flush
const R3={ok:false,fail:false,loading:false,q:[],tpl:new Map(),last:new Map(),made:0};
function r3Load(){if(R3.ok||R3.loading||R3.fail)return;R3.loading=true;if(window.THREE){r3Init();return}const s=document.createElement('script');s.src='vendor/three.min.js';s.onload=r3Init;s.onerror=()=>{const c=document.createElement('script');c.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';c.onload=r3Init;c.onerror=()=>{R3.fail=true;R3.loading=false};document.head.appendChild(c)};document.head.appendChild(s)}
const r3Ready=()=>{if(R3.ok)return true;if(S.f.n3d)r3Load();return false};
function r3Tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),c);return new THREE.CanvasTexture(c)}
function r3Init(){R3.loading=false;try{const cv2=document.createElement('canvas'),ren=new THREE.WebGLRenderer({canvas:cv2,alpha:true,antialias:true,premultipliedAlpha:true});ren.setClearColor(0,0);ren.setPixelRatio(1);
 const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe6dcff,0x30123a,.8));const d=new THREE.DirectionalLight(0xfff4f0,1.05);d.position.set(-.6,1,-.55);sc.add(d);const rim=new THREE.DirectionalLight(0xff4fd8,.4);rim.position.set(.8,.25,.7);sc.add(rim);R3.dl=d;R3.rim=rim;
 const cam=new THREE.OrthographicCamera(-1,1,1,-1,1,5000);cam.up.set(0,0,-1);
 Object.assign(R3,{ren,cv:cv2,sc,cam,matS:new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),matE:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),matSil:new THREE.MeshLambertMaterial({color:0x221c33,side:THREE.DoubleSide}),ok:true})}catch(e){R3.fail=true}}
function r3FitText(x,text,font,size,maxW){x.font=font.replace('$',size);const w=x.measureText(text).width;if(w>maxW){size*=maxW/w;x.font=font.replace('$',size)}}
function r3Decal(d){const asp=d.w/d.h,H=128,Wd=Math.min(1024,Math.max(32,Math.round(H*asp))),c=document.createElement('canvas');c.width=Wd;c.height=H;const x=c.getContext('2d'),hx=GEN.hex;
 if(d.kind==='num'){r3FitText(x,d.text,'700 $px "Pixelify Sans", monospace',H*.95,Wd*.94);x.textAlign='center';x.textBaseline='middle';x.fillStyle=hx(d.col);x.fillText(d.text,Wd/2,H*.55)}
 else if(d.kind==='glyph'){const rows=d.rows,cs=Math.min(Wd,H)/rows.length;x.fillStyle=hx(d.col);rows.forEach((row,ri)=>[...row].forEach((ch,ci)=>{if(ch==='#')x.fillRect((Wd-cs*row.length)/2+ci*cs,ri*cs,cs+.5,cs+.5)}))}
 else if(d.kind==='graf'){const R=GEN.mulberry(d.seed);x.save();x.translate(Wd/2,H*.46);x.rotate((R()-.5)*.22);r3FitText(x,d.text,'700 $px "Chakra Petch", sans-serif',H*.68,Wd*.86);x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=H*.1;x.strokeStyle='rgba(10,8,18,.92)';x.strokeText(d.text,0,0);x.fillStyle=hx(d.col);x.fillText(d.text,0,0);x.restore()}
 else if(d.kind==='kills'){const cs=Wd/d.n;for(let i=0;i<d.n;i++){x.fillStyle=hx(i%5===4?d.acc:d.col);const cx=cs*i+cs/2,cy=H/2,s=Math.min(cs,H)*.4;x.beginPath();x.moveTo(cx,cy-s);x.lineTo(cx+s*.8,cy+s);x.lineTo(cx,cy+s*.45);x.lineTo(cx-s*.8,cy+s);x.closePath();x.fill()}}
 else if(d.kind==='scorch'){const R=GEN.mulberry(d.seed);for(let k=0;k<14;k++){const px=Wd*(.3+R()*.4),py=H*(.3+R()*.4),rad=H*(.15+R()*.35),gr=x.createRadialGradient(px,py,0,px,py,rad);gr.addColorStop(0,'rgba(8,6,4,.55)');gr.addColorStop(1,'rgba(8,6,4,0)');x.fillStyle=gr;x.fillRect(0,0,Wd,H)}}
 const t=new THREE.CanvasTexture(c);if(d.kind==='glyph')t.magFilter=THREE.NearestFilter;return t}
function r3Mesh(V,o={}){const grp=new THREE.Group(),SF=[],EF=[],C=new THREE.Color();for(const f of V.faces)(f.e&&!o.sil?EF:SF).push(f);
 for(const[arr,mat]of[[SF,o.sil?R3.matSil:R3.matS],[EF,R3.matE]]){if(!arr.length)continue;let nt=0;for(const f of arr)nt+=f.p.length-2;const pos=new Float32Array(nt*9),col=new Float32Array(nt*9);let k=0;
  for(const f of arr){C.setHex(f.c);const vr=f.e?1.25:1+(GEN.hash3(Math.round(f.ctr[0]*10),Math.round(f.ctr[1]*10),Math.round(f.ctr[2]*10))-.5)*.1;
   for(let i=1;i<f.p.length-1;i++)for(const p of[f.p[0],f.p[i],f.p[i+1]]){pos[k]=p[0]-V.cx;pos[k+1]=p[1]-V.cy;pos[k+2]=p[2]-V.cz;col[k]=C.r*vr;col[k+1]=C.g*vr;col[k+2]=C.b*vr;k+=3}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.computeVertexNormals();grp.add(new THREE.Mesh(geo,mat))}
 if(o.decals&&!o.sil)for(const d of V.decals){const off=[d.n[0]*.05,d.n[1]*.05,d.n[2]*.05],hw=d.w/2,hh=d.h/2,P=(sx,sy)=>[d.c[0]+off[0]+d.right[0]*sx*hw+d.up[0]*sy*hh-V.cx,d.c[1]+off[1]+d.right[1]*sx*hw+d.up[1]*sy*hh-V.cy,d.c[2]+off[2]+d.right[2]*sx*hw+d.up[2]*sy*hh-V.cz];
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array([P(-1,-1),P(1,-1),P(1,1),P(-1,-1),P(1,1),P(-1,1)].flat()),3));geo.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,1,0,1,1,0,0,1,1,0,1]),2));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:r3Decal(d),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:THREE.DoubleSide}));m.renderOrder=1;m.userData.own=1;grp.add(m)}
 return grp}
function r3Tpl(key,spec){let T=R3.tpl.get(key);if(T)return T;if(R3.made>=2)return null;R3.made++;
 const V=genV(spec),grp=r3Mesh(V);T={V,grp,R:Math.max(V.sx,V.sz),eng:V.eng.map(e=>[e.x-V.cx,e.z-V.cz,e.r]),pool:[],used:0,pc:GEN.hex(V.plumeCol),pm:Math.min(2,V.plumeMul)};R3.tpl.set(key,T);return T}
function r3Q(c,key,spec,len,o={}){if(c!==ctx||!S.f.n3d||!r3Ready())return false;const T=r3Tpl(key,spec);if(!T)return false;const m=c.getTransform(),s=Math.hypot(m.a,m.b);
 R3.q.push({T,x:m.e,y:m.f,a:Math.atan2(m.b,m.a),L:len*s,thr:o.thr?1:0,uid:o.uid,glow:o.glow||'#22e6ff'});return true}
function shipDraw(c,id,lv,o={}){if(!o.sil){const sp=shipSpec(id,lv,G&&G.fleet&&c===ctx&&mode!=='start'?'corp':undefined);if(r3Q(c,specKey(sp),sp,lv>=5?50:45,{thr:o.thr,uid:o.uid,glow:o.flux?'#bffcff':'#22e6ff'}))return}drawShip(c,id,lv,o)}
function pir3(p){if(!G.sec)return false;const v=p.v??(p.v=Math.random()*3|0),sp=pirSpec(p.t,v,p.n);return r3Q(ctx,specKey(sp),sp,p.r*2.9,{thr:1,uid:p,glow:p.flee?'#ff335555':'#ff3355'})}
function r3Flush(c){const q=R3.q;R3.made=0;if(!q.length)return;R3.q=[];if(!R3.ok)return;if(R3.dl&&R3.slk!==SL.k){R3.slk=SL.k;R3.dl.position.set(SL.x,1,SL.y*.69);R3.rim.position.set(-SL.x*1.33,.25,-SL.y*.875);R3.dl.color.set(SL.k==='0'?0xfff4f0:SL.c);R3.rim.color.set(SL.rim)}
 const cw=c.canvas.width,ch=c.canvas.height,k=(S.r.r3q||1)*(DPR>1.5?.75:1),w=Math.max(1,Math.round(cw*k)),h=Math.max(1,Math.round(ch*k)),cam=R3.cam,now=performance.now()/1000;
 if(R3.w!==w||R3.h!==h){R3.ren.setSize(w,h,false);R3.w=w;R3.h=h}
 if(R3.cw!==cw||R3.ch!==ch){R3.cw=cw;R3.ch=ch;cam.left=-cw/2;cam.right=cw/2;cam.top=ch/2;cam.bottom=-ch/2;cam.position.set(cw/2,2500,ch/2);cam.lookAt(cw/2,0,ch/2);cam.updateProjectionMatrix()}
 for(const T of R3.tpl.values()){T.used=0;for(const g of T.pool)g.visible=false}
 for(const it of q){const T=it.T;let g=T.pool[T.used];if(!g){g=T.grp.clone();T.pool.push(g);R3.sc.add(g)}T.used++;g.visible=true;const sc=it.L/T.R;g.scale.setScalar(sc);g.position.set(it.x,0,it.y);
  let roll=0;if(it.uid){const L=R3.last.get(it.uid);if(L){let da=it.a-L.a;da=Math.atan2(Math.sin(da),Math.cos(da));const dt=Math.max(.008,now-L.t),tg=Math.max(-.6,Math.min(.6,da/dt*.16));L.r+=(tg-L.r)*.12;roll=L.r;L.a=it.a;L.t=now}else R3.last.set(it.uid,{a:it.a,t:now,r:0})}
  g.rotation.set(0,Math.PI/2-it.a,roll,'YXZ');it.sc=sc}
 if(R3.last.size>80)for(const[k2,L]of R3.last)if(now-L.t>2)R3.last.delete(k2);
 R3.ren.render(R3.sc,R3.cam);
 c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='lighter';
 for(const it of q){if(!it.thr)continue;const T=it.T,ca=Math.cos(it.a),sa=Math.sin(it.a);for(const[ex,ez,er]of T.eng){const px=it.x+(ez*ca+ex*sa)*it.sc,py=it.y+(ez*sa-ex*ca)*it.sc,len=(5+er*4)*it.sc*T.pm*(.8+.2*Math.sin(now*31+ex*3)),wd=(er*.85+.45)*it.sc;
   const gr=c.createLinearGradient(px,py,px-ca*len,py-sa*len);gr.addColorStop(0,'#ffffffcc');gr.addColorStop(.25,T.pc+'cc');gr.addColorStop(1,T.pc+'00');c.fillStyle=gr;c.beginPath();c.moveTo(px+sa*wd,py-ca*wd);c.lineTo(px-ca*len,py-sa*len);c.lineTo(px-sa*wd,py+ca*wd);c.closePath();c.fill()}}
 c.globalCompositeOperation='source-over';const kx=w/cw,ky=h/ch;
 for(const it of q){const hf=it.L*.78,x0=Math.max(0,it.x-hf),y0=Math.max(0,it.y-hf),x1=Math.min(cw,it.x+hf),y1=Math.min(ch,it.y+hf);if(x1<=x0+1||y1<=y0+1)continue;
  c.shadowColor=it.glow;c.shadowBlur=Math.max(4,it.L*.11);c.drawImage(R3.cv,x0*kx,y0*ky,(x1-x0)*kx,(y1-y0)*ky,x0,y0,x1-x0,y1-y0)}
 c.restore()}

/* Hangar 3D: plataforma, skyline e outdoors do Estaleiro */
