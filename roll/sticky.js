// The adhesive sheet and everything that can stick to it.
// A sheet is a flat strip: u across the roll, s around it. One shader bends that strip round the core, and peels it off again, together with whatever is stuck to it.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const R=.043,W=.16,C=Math.PI*2*R,NS=18,NU=9;
export const U={q:{value:99},bend:{value:.5},rr:{value:R}};
const MAP=`uniform float q,bend,rr;
vec3 wrapN(float s){float a=min(s,q)/rr;vec3 n=vec3(0.,cos(a),sin(a));if(s<=q)return n;float f=(s-q)/bend;return n*cos(f)-vec3(0.,-sin(a),cos(a))*sin(f);}
vec3 wrapP(float u,float s,float h){float a=min(s,q)/rr;vec3 n=vec3(0.,cos(a),sin(a));if(s<=q)return vec3(u,0.,0.)+n*(rr+h);float f=(s-q)/bend;vec3 t=vec3(0.,-sin(a),cos(a));return vec3(u,0.,0.)+n*rr+(t*sin(f)+n*(1.-cos(f)))*bend+(n*cos(f)-t*sin(f))*h;}`;
// geometry is authored flat: x across, y up off the sheet, z along s
export function wrapMaterial(m,inst){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+(inst?'attribute vec4 iS;':'')+MAP)
   .replace('#include <beginnormal_vertex>',inst?`float c0=cos(iS.z),s0=sin(iS.z);vec3 fp=position*iS.w;vec2 rp=vec2(fp.x*c0-fp.z*s0,fp.x*s0+fp.z*c0);float su=iS.x+rp.x,ss=iS.y+rp.y;vec3 fn=normal;fn=vec3(fn.x*c0-fn.z*s0,fn.y,fn.x*s0+fn.z*c0);vec3 wn=wrapN(ss),wt=cross(vec3(1.,0.,0.),wn);vec3 objectNormal=vec3(1.,0.,0.)*fn.x+wn*fn.y+wt*fn.z;`:`float su=position.x,ss=position.z;vec3 fp=position;vec3 wn=wrapN(ss);vec3 objectNormal=wn;`)
   .replace('#include <begin_vertex>','vec3 transformed=wrapP(su,ss,fp.y);');
  if(inst)sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;').replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalMatrix*objectNormal;').replace('#include <worldpos_vertex>','vec4 worldPosition=modelMatrix*vec4(transformed,1.);');};m.customProgramCacheKey=()=>'wrap'+inst;return m;}
let sd=7;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},rr=(a,b)=>a+rn()*(b-a);
// flat curves [x,z] for everything thread-like; the same points draw the 2D sheet
function hair(len,wob){const p=[];let a=rr(0,6.28),x=0,z=0,k=rr(-9,9);const n=26;for(let i=0;i<=n;i++){p.push([x,z]);k+=rr(-wob,wob);k*=.93;a+=k*len/n;x+=Math.cos(a)*len/n;z+=Math.sin(a)*len/n;}const m=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]);return p.map(q=>[q[0]-m[0],q[1]-m[1]]);}
function tube(p,r,lift){const c=new THREE.CatmullRomCurve3(p.map((q,i)=>new THREE.Vector3(q[0],r+lift*(.5+.5*Math.sin(i*.7+p[0][0]*900)),q[1])));return new THREE.TubeGeometry(c,p.length*2,r,4);}
// ---- body hair. Every source has its own length, thickness, bend, taper and colouring ----
// k: bend per metre, wave:[bend, how many], wob: randomness, root/tip: thickness there (1 = full), bulb: shed with its root on, tone(t): shade from root to tip
function strand(o){const n=o.n||(o.len>.1?66:o.len>.02?26:14),st=[0,.0007/o.len,.0015/o.len];for(let i=1;i<=n;i++){const f=i/n;if(f>st[2]*1.3)st.push(f);}
 let a=0,x=0,z=0,k=0;const ph=rr(0,6.28),sg=rn()<.5?-1:1,P=[];let last=0;for(const t of st){const h=(t-last)*o.len;last=t;k=k*.9+rr(-1,1)*(o.wob||0);const kk=sg*(typeof o.k==='function'?o.k(t):o.k||0)+k+(o.wave?o.wave[0]*Math.sin(6.283*o.wave[1]*t+ph):0);a+=kk*h;x+=Math.cos(a)*h;z+=Math.sin(a)*h;P.push([x,z,t]);}
 const m=P.reduce((q,p)=>[q[0]+p[0]/P.length,q[1]+p[1]/P.length],[0,0]);for(const p of P){p[0]-=m[0];p[1]-=m[1];}
 const RAD=t=>{let w=1;if(t<.3)w*=o.root+(1-o.root)*Math.sin(t/.3*1.571);if(t>.35)w*=o.tip+(1-o.tip)*Math.cos((t-.35)/.65*1.571);return o.r*w*(o.bulb&&t<=st[1]?1.7:1);},SH=t=>o.bulb&&t<=st[1]?o.bulb:(o.tone?o.tone(t):1);
 const N=P.length,pos=[],nor=[],col=[],idx=[],J=5;for(let i=0;i<N;i++){const A=P[Math.max(0,i-1)],B=P[Math.min(N-1,i+1)],dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz)||1,bx=-dz/l,bz=dx/l,q=RAD(P[i][2]),c=SH(P[i][2]),y=o.r+(o.lift||0)*Math.sin(Math.PI*P[i][2])*(.6+.4*Math.sin(P[i][2]*(o.ups||3)*6.283+ph));for(let j=0;j<J;j++){const w=j/J*6.283,cy=Math.cos(w),cb=Math.sin(w);pos.push(P[i][0]+bx*cb*q,y+cy*q,P[i][1]+bz*cb*q);nor.push(bx*cb,cy,bz*cb);col.push(c,c,c);if(i<N-1){const e=i*J+j,f=i*J+(j+1)%J;idx.push(e,f,e+J,f,f+J,e+J);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);return {g,p:[P],len:o.len,rad:RAD,sh:SH,vc:true};}
const S=(load,L)=>({load,w:1,hair:true,vs:L.map(strand)});
function crumb(r){const g=new THREE.IcosahedronGeometry(r,1),a=g.attributes.position,m={};for(let i=0;i<a.count;i++){const k=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>v.toFixed(5)).join();const f=m[k]||(m[k]=rr(.68,1.2));a.setXYZ(i,a.getX(i)*f*1.2,a.getY(i)*f*.72+r*.5,a.getZ(i)*f);}g.computeVertexNormals();g.deleteAttribute('uv');return g;}
function dust(){const L=[],P=[];for(let i=0;i<13;i++){const p=hair(rr(.02,.036),7).map(q=>[q[0]*.8+rr(-.002,.002),q[1]*.8+rr(-.002,.002)]);P.push(p);const g=tube(p,.00028,.006);g.deleteAttribute('uv');L.push(g);}return {g:mergeGeometries(L),p:P};}
// a bit of down out of a cushion: a bent quill with soft barbs
function feather(len){const L=[],P=[],q=[];const add=(p,r,l)=>{const g=tube(p,r,l);g.deleteAttribute('uv');L.push(g);P.push(p);};for(let i=0;i<=8;i++){const t=i/8;q.push([(t-.5)*len,Math.sin(t*2.6)*len*.10]);}add(q,.00042,.0008);
 for(let i=0;i<30;i++){const t=.12+.86*i/29,k=t*8,a=q[Math.floor(Math.min(7,k))],b=q[Math.min(8,Math.floor(Math.min(7,k))+1)],f=k-Math.floor(Math.min(7,k)),x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f,w=len*.27*Math.pow(Math.sin(Math.PI*Math.min(1,.12+t*.88)),.7)*rr(.75,1.1);for(const s of [-1,1])add([[x,z],[x+w*.35,z+s*w*.6],[x+w*.62,z+s*w]],.00034,.0035);}return {g:mergeGeometries(L),p:P};}
const T=(k,load,w,vs)=>({k,load,w,vs});
const thr=(p,r,l)=>{const g=tube(p,r,l);g.deleteAttribute('uv');return {g,p:[p],r};};
export const KIND={
 crumb:T('crumb',1.15,1,[0,1,2].map(i=>({g:crumb([.0033,.0046,.0024][i]),rad:[.0033,.0046,.0024][i]}))),
 // head: bob hair curls in at the ends, a man's cut hair is thick, blunt and nearly straight, dyed hair still has its black roots and an old perm
 bob:S(4,[.13,.165,.15].map(len=>({len,r:.0004,k:t=>2+26*t*t*t,wob:2.2,root:.8,tip:.55,lift:.003,bulb:14,tone:t=>1+.5*t}))),
 short:S(3,[.034,.05,.066].map(len=>({len,r:.00046,k:11,wob:3,root:.85,tip:.8,lift:.002,ups:1}))),
 dyed:S(5,[.24,.29].map(len=>({len,r:.00038,k:2,wave:[62,5.5],wob:2,root:.85,tip:.45,lift:.004,ups:5,tone:t=>t<.13?.05:t<.24?.05+.95*(t-.13)/.11:1+.25*t}))),
 gray:S(2.6,[.045,.07].map(len=>({len,r:.00048,k:8,wave:[48,4],wob:16,root:.8,tip:.7,lift:.004,ups:4,bulb:1.1}))),
 // face
 beard:S(.9,[.0048,.0065,.0085].map(len=>({len,r:.00056,k:38,wob:4,root:.95,tip:.85,lift:.0004}))),
 brow:S(.9,[.0095,.012].map(len=>({len,r:.00043,k:80,root:.55,tip:.08,lift:.0006,bulb:12}))),
 lash:S(.8,[.0085,.0105].map(len=>({len,r:.00044,k:t=>60+190*t,root:.8,tip:.05,lift:.0022,ups:.2,bulb:14}))),
 nose:S(.9,[.007,.0095].map(len=>({len,r:.0005,k:t=>20+420*t*t*t,root:1,tip:.35,lift:.0008,bulb:16}))),
 // body
 pit:S(2,[.026,.036].map(len=>({len,r:.00042,k:14,wave:[150,2.4],wob:9,root:.7,tip:.25,lift:.003,ups:2,bulb:10}))),
 leg:S(1.4,[.015,.021,.027].map(len=>({len,r:.00031,k:34,wave:[46,1.2],wob:7,root:.6,tip:.05,lift:.0016,bulb:8}))),
 curl:S(2,[[.04,190,330,3.1],[.046,30,430,3.6],[.034,250,190,2.4]].map(([len,k,w,m])=>({len,n:52,r:.00047,k:t=>k*(1.25-.6*t),wave:[w,m],wob:14,root:.8,tip:.4,lift:.0045,ups:4,bulb:12,tone:t=>1+.6*t}))),
 // came in on someone's sweater
 cat:S(1.3,[.02,.028,.034].map((len,i)=>({len,r:.00025,k:26,wob:5,root:.4,tip:.04,lift:.003,tone:i===1?t=>t>.45&&t<.68?.22:1:t=>.85+.2*t}))),
 // the visiting dog: long, soft, loosely waved
 dog:S(1.5,[.034,.045,.058].map(len=>({len,r:.00027,k:12,wave:[62,1.7],wob:6,root:.5,tip:.05,lift:.004,ups:2}))),
 feather:T('feather',2.2,2,[.036,.05].map(feather)),
 dust:T('dust',1,4,[0,1].map(()=>dust())),
 thread:T('thread',4,1,[.045,.06].map(l=>thr(hair(l,9),.0007,.002)))};
export const COL={crumb:[0xd9a45c,0xc0803a,0xe9c88c,0xa9692c],dust:[0x8f8c89,0xa39f9b],thread:[0xd2493f,0x3a6fb5,0xe8b93a,0x3f8f6a],
 bob:[0x1d1512,0x2a1a12,0x35211a],short:[0x14110f,0x1c1613,0x271a13],dyed:[0xc9a472,0xa5482a,0xd5899b,0x7f93ad],gray:[0xd9d8d4,0xbdbcb8],beard:[0x15110f,0x15110f,0x211813,0x6d3a1f],brow:[0x2a1c14,0x1b1410],lash:[0x100d0c],nose:[0x17120f],pit:[0x2b1b12,0x20150f],leg:[0x3f2a1c,0x4d3524,0x2f2018],curl:[0x17110d,0x2a1810,0x3a2013],cat:[0xefe9df,0xd98a45,0xa9a49d],dog:[0xfbf7ee,0xf3ead9,0xe9dcc4],feather:[0xffffff,0xf6f3ec]};
export const HAIRS=Object.keys(KIND).filter(k=>KIND[k].hair);
const M4=new THREE.Matrix4(),M4B=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V3=new THREE.Vector3(),S3=new THREE.Vector3(),CC=new THREE.Color();
export function createDebris(scene,roll,cap=240){
 const sets=[];for(const k in KIND)KIND[k].vs.forEach((v,vi)=>{const crumbish=k==='crumb',opt={roughness:crumbish?.95:KIND[k].hair?.42:.55,color:0xffffff,vertexColors:!!v.vc};
  const a=new THREE.InstancedMesh(v.g,new THREE.MeshStandardMaterial(opt),cap),b=new THREE.InstancedMesh(v.g.clone(),wrapMaterial(new THREE.MeshStandardMaterial(opt),true),cap);
  const iS=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);iS.setUsage(THREE.DynamicDrawUsage);b.geometry.setAttribute('iS',iS);
  for(const m of [a,b]){m.count=0;m.visible=false;m.frustumCulled=false;m.setColorAt(0,CC.set(0xffffff));m.instanceColor.setUsage(THREE.DynamicDrawUsage);}a.castShadow=crumbish||k==='dust'||k==='feather';a.receiveShadow=true;scene.add(a);roll.add(b);sets.push({k,vi,a,b,iS,g:[],s:[]});});
 const find=(k,vi)=>sets.find(s=>s.k===k&&s.vi===vi);
 const AX=new THREE.Vector3();
 // d: p position, n surface normal, t the way it points along the surface
 const put=(S,i)=>{const d=S.g[i],c=d.sc;AX.crossVectors(d.t,d.n);M4.makeBasis(d.t,d.n,AX);if(d.tx){Q.setFromEuler(E.set(d.tx,0,d.tx*.6));M4.multiply(M4B.makeRotationFromQuaternion(Q));}M4.scale(S3.setScalar(c));M4.setPosition(d.p);S.a.setMatrixAt(i,M4);};
 const api={sets,items:[],
  add(d){const S=find(d.k,d.v);if(S.g.length>=cap)return null;d.S=S;d.i=S.g.length;S.g.push(d);put(S,d.i);S.a.setColorAt(d.i,CC.set(d.c));S.a.count=S.g.length;S.a.instanceMatrix.needsUpdate=S.a.instanceColor.needsUpdate=true;api.items.push(d);return d;},
  move(d){if(!d.S)return;put(d.S,d.i);d.S.a.instanceMatrix.needsUpdate=true;},
  lift(d){const S=d.S;if(!S)return;d.gone=true;const l=S.g.pop();if(l!==d){S.g[d.i]=l;l.i=d.i;put(S,l.i);S.a.setColorAt(l.i,CC.set(l.c));}S.a.count=S.g.length;S.a.instanceMatrix.needsUpdate=S.a.instanceColor.needsUpdate=true;api.items.splice(api.items.indexOf(d),1);},
  stick(d,u,s,rot){const S=d.S,n=S.s.length;if(n>=cap)return;S.s.push(d);d.u=u;d.s=s;d.r=rot;S.iS.setXYZW(n,u,s,rot,d.sc);S.b.setColorAt(n,CC.set(d.c));S.b.count=n+1;S.iS.needsUpdate=S.b.instanceColor.needsUpdate=true;},
  direct(d,u,s,rot){d.S=find(d.k,d.v);api.stick(d,u,s,rot);},
  clearSheet(){const L=[];for(const S of sets){L.push(...S.s);S.s=[];S.b.count=0;}return L;},
  reset(){for(const d of api.items)d.gone=true;for(const S of sets){S.g=[];S.s=[];S.a.count=S.b.count=0;}api.items=[];}};
 api.show=()=>{for(const S of sets){S.a.visible=S.a.count>0;S.b.visible=S.b.count>0;}};return api;}
// one hair in short runs, so thickness and colour can change along it
function strokeHair(x,v,c,f,min){const p=v.p[0],n=p.length,st=n>30?4:2;x.lineCap='round';x.lineJoin='round';if(CC.set(c).getHSL({}).l>.45){x.strokeStyle='rgba(70,60,50,.34)';x.lineWidth=2*(v.rad(.3)+min)*1.5;x.beginPath();for(const q of p){const r=f(q[0]+.0003,q[1]+.0003);x.lineTo(...r);}x.stroke();}
 for(let i=0;i<n-1;){const e=i<2?i+1:Math.min(n-1,i+st),t=(p[i][2]+p[e][2])/2;x.strokeStyle='#'+CC.set(c).multiplyScalar(v.sh(i?t:0)).getHexString();x.lineWidth=2*(v.rad(i?t:0)*.92+min);x.beginPath();for(let q=i;q<=e;q++){const r=f(p[q][0],p[q][1]);q>i?x.lineTo(...r):x.moveTo(...r);}x.stroke();i=e;}}
// a single specimen, scaled to fill a small box
export function drawOne(x,w,h,k,c){const v=KIND[k].vs[KIND[k].vs.length-1];x.clearRect(0,0,w,h);x.save();x.translate(w/2,h/2);if(v.vc){let best=0,bw=0,bh=1;for(let a=0;a<3.14;a+=.1){const q=v.p[0].map(p=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a)]),X=q.map(p=>p[0]),Y=q.map(p=>p[1]),W1=Math.max(...X)-Math.min(...X),H1=Math.max(...Y)-Math.min(...Y),z=Math.min(w*.86/W1,h*.78/H1);if(z>best){best=z;bw=a;bh=[(Math.max(...X)+Math.min(...X))/2,(Math.max(...Y)+Math.min(...Y))/2];}}
  const z=Math.min(best,h/.011);x.scale(z,z);strokeHair(x,v,c,(a,b)=>[a*Math.cos(bw)-b*Math.sin(bw)-bh[0],a*Math.sin(bw)+b*Math.cos(bw)-bh[1]],Math.max(0,1.3/z-v.rad(.35)));}
 else{const z=k==='crumb'?h/.016:k==='feather'?w/.06:Math.min(w,h)/(k==='dust'?.034:.05);x.translate(-w/2,-h/2);x.beginPath();x.rect(0,0,w,h);x.clip();x.translate(w/2,h/2);x.scale(z,z);x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle=k==='feather'?'#a9a398':'#'+CC.set(c).getHexString();if(k==='crumb'){for(const [a,b,q] of [[-.005,.001,.0036],[.004,-.001,.0046],[.011,.003,.0024]]){x.beginPath();for(let i=0;i<9;i++){const t=i/9*6.283,m=q*(.8+.3*Math.abs(Math.sin(i*2.7+q*999)));x.lineTo(a+Math.cos(t)*m*1.2,b+Math.sin(t)*m);}x.fill();}}else{x.lineWidth=k==='thread'?.0013:.0005;for(const p of v.p){x.beginPath();p.forEach(q=>x.lineTo(q[0],q[1]));x.stroke();}}}
 x.restore();}
// the sheet laid flat, as a picture. L: stuck items {k,v,u,s,r,sc,c}
export function drawSheet(x,w,h,L,seedless){const k=w/C,kv=h/W;x.fillStyle='#f3f1ea';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,130,150,.13)';x.lineWidth=Math.max(1,w/300);for(let i=-h;i<w;i+=w/26){x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke();}
 for(const d of L){const v=KIND[d.k].vs[d.v],c='#'+new THREE.Color(d.c).getHexString();const far=v.p?.17:.01;for(const off of [-1,0,1]){const X=(d.s+off*C)*k;if(X<-far*k*d.sc||X>w+far*k*d.sc)continue;x.save();x.translate((d.s+off*C)*k,(d.u+W/2)*kv);x.scale(k*d.sc,kv*d.sc);const co=Math.cos(d.r),si=Math.sin(d.r);const f=(a,b)=>[a*si+b*co,a*co-b*si];
   if(d.k==='crumb'){x.fillStyle='rgba(60,40,20,.22)';x.beginPath();x.ellipse(.0008,.001,v.rad*1.15,v.rad,0,0,7);x.fill();x.fillStyle=c;x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,r=v.rad*(.8+.35*Math.abs(Math.sin(i*2.7+d.r*5)));const p=f(Math.cos(a)*r*1.15,Math.sin(a)*r);i?x.lineTo(...p):x.moveTo(...p);}x.fill();}
   else if(v.vc)strokeHair(x,v,d.c,f,.00012);else{x.strokeStyle=d.k==='feather'?'#b5afa4':c;x.lineCap='round';x.lineJoin='round';x.lineWidth=d.k==='thread'?.0014:.0005;for(const p of v.p){x.beginPath();p.forEach((q,i)=>{const r=f(q[0],q[1]);i?x.lineTo(...r):x.moveTo(...r);});x.stroke();}}
   x.restore();}}}
