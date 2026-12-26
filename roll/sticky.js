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
function curl(){const p=[],t=rr(2.1,3.2),r=rr(.0032,.0045),n=44;for(let i=0;i<=n;i++){const f=i/n,a=f*t*6.283;p.push([(f-.5)*.017+Math.cos(a)*r*(1-.35*f),Math.sin(a)*r*(1-.3*f)+(f-.5)*.006]);}return p;}
function tube(p,r,lift){const c=new THREE.CatmullRomCurve3(p.map((q,i)=>new THREE.Vector3(q[0],r+lift*(.5+.5*Math.sin(i*.7+p[0][0]*900)),q[1])));return new THREE.TubeGeometry(c,p.length*2,r,4);}
function crumb(r){const g=new THREE.IcosahedronGeometry(r,1),a=g.attributes.position,m={};for(let i=0;i<a.count;i++){const k=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>v.toFixed(5)).join();const f=m[k]||(m[k]=rr(.68,1.2));a.setXYZ(i,a.getX(i)*f*1.2,a.getY(i)*f*.72+r*.5,a.getZ(i)*f);}g.computeVertexNormals();g.deleteAttribute('uv');return g;}
function dust(){const L=[],P=[];for(let i=0;i<13;i++){const p=hair(rr(.02,.036),7).map(q=>[q[0]*.8+rr(-.002,.002),q[1]*.8+rr(-.002,.002)]);P.push(p);const g=tube(p,.00028,.006);g.deleteAttribute('uv');L.push(g);}return {g:mergeGeometries(L),p:P};}
const T=(k,load,w,vs)=>({k,load,w,vs});
const thr=(p,r,l)=>{const g=tube(p,r,l);g.deleteAttribute('uv');return {g,p:[p],r};};
export const KIND={
 crumb:T('crumb',1.15,1,[0,1,2].map(i=>({g:crumb([.0033,.0046,.0024][i]),rad:[.0033,.0046,.0024][i]}))),
 hair:T('hair',.32,1,[.2,.26,.16,.23].map(l=>thr(hair(l,5),.00042,.003))),
 short:T('short',.28,1,[.05,.065,.04].map(l=>thr(hair(l,5),.0004,.002))),
 curl:T('curl',1,1,[0,1,2].map(()=>thr(curl(),.00042,.0035))),
 dust:T('dust',1,4,[0,1].map(()=>dust())),
 thread:T('thread',.4,1,[.045,.06].map(l=>thr(hair(l,9),.0007,.002)))};
export const COL={crumb:[0xd9a45c,0xc0803a,0xe9c88c,0xa9692c],curl:[0x17110d],dust:[0x8f8c89,0xa39f9b],thread:[0xd2493f,0x3a6fb5,0xe8b93a,0x3f8f6a]};
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V3=new THREE.Vector3(),S3=new THREE.Vector3(),CC=new THREE.Color();
export function createDebris(scene,roll,cap=240){
 const sets=[];for(const k in KIND)KIND[k].vs.forEach((v,vi)=>{const crumbish=k==='crumb',opt={roughness:crumbish?.95:.55,color:0xffffff};
  const a=new THREE.InstancedMesh(v.g,new THREE.MeshStandardMaterial(opt),cap),b=new THREE.InstancedMesh(v.g.clone(),wrapMaterial(new THREE.MeshStandardMaterial(opt),true),cap);
  const iS=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);iS.setUsage(THREE.DynamicDrawUsage);b.geometry.setAttribute('iS',iS);
  for(const m of [a,b]){m.count=0;m.frustumCulled=false;m.setColorAt(0,CC.set(0xffffff));m.instanceColor.setUsage(THREE.DynamicDrawUsage);}a.castShadow=crumbish||k==='dust';a.receiveShadow=true;scene.add(a);roll.add(b);sets.push({k,vi,a,b,iS,g:[],s:[]});});
 const find=(k,vi)=>sets.find(s=>s.k===k&&s.vi===vi);
 const put=(S,i)=>{const d=S.g[i];Q.setFromEuler(E.set(d.tx||0,d.rot,d.tz||0));S.a.setMatrixAt(i,M4.compose(V3.set(d.x,d.y,d.z),Q,S3.setScalar(d.sc)));};
 const api={sets,items:[],
  add(d){const S=find(d.k,d.v);if(S.g.length>=cap)return null;d.S=S;d.i=S.g.length;S.g.push(d);put(S,d.i);S.a.setColorAt(d.i,CC.set(d.c));S.a.count=S.g.length;S.a.instanceMatrix.needsUpdate=S.a.instanceColor.needsUpdate=true;api.items.push(d);return d;},
  move(d){put(d.S,d.i);d.S.a.instanceMatrix.needsUpdate=true;},
  lift(d){const S=d.S,l=S.g.pop();if(l!==d){S.g[d.i]=l;l.i=d.i;put(S,l.i);S.a.setColorAt(l.i,CC.set(l.c));}S.a.count=S.g.length;S.a.instanceMatrix.needsUpdate=S.a.instanceColor.needsUpdate=true;api.items.splice(api.items.indexOf(d),1);},
  stick(d,u,s,rot){const S=d.S,n=S.s.length;if(n>=cap)return;S.s.push(d);d.u=u;d.s=s;d.r=rot;S.iS.setXYZW(n,u,s,rot,d.sc);S.b.setColorAt(n,CC.set(d.c));S.b.count=n+1;S.iS.needsUpdate=S.b.instanceColor.needsUpdate=true;},
  clearSheet(){const L=[];for(const S of sets){L.push(...S.s);S.s=[];S.b.count=0;}return L;},
  reset(){for(const S of sets){S.g=[];S.s=[];S.a.count=S.b.count=0;}api.items=[];}};
 return api;}
// the sheet laid flat, as a picture. L: stuck items {k,v,u,s,r,sc,c}
export function drawSheet(x,w,h,L,seedless){const k=w/C,kv=h/W;x.fillStyle='#f3f1ea';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,130,150,.13)';x.lineWidth=Math.max(1,w/300);for(let i=-h;i<w;i+=w/26){x.beginPath();x.moveTo(i,h);x.lineTo(i+h,0);x.stroke();}
 for(const d of L){const v=KIND[d.k].vs[d.v],c='#'+new THREE.Color(d.c).getHexString();for(const off of [-1,0,1]){x.save();x.translate((d.s+off*C)*k,(d.u+W/2)*kv);x.scale(k*d.sc,kv*d.sc);const co=Math.cos(d.r),si=Math.sin(d.r);const f=(a,b)=>[a*si+b*co,a*co-b*si];
   if(d.k==='crumb'){x.fillStyle='rgba(60,40,20,.22)';x.beginPath();x.ellipse(.0008,.001,v.rad*1.15,v.rad,0,0,7);x.fill();x.fillStyle=c;x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283,r=v.rad*(.8+.35*Math.abs(Math.sin(i*2.7+d.r*5)));const p=f(Math.cos(a)*r*1.15,Math.sin(a)*r);i?x.lineTo(...p):x.moveTo(...p);}x.fill();}
   else{x.strokeStyle=c;x.lineCap='round';x.lineJoin='round';x.lineWidth=d.k==='thread'?.0014:d.k==='dust'?.0005:.0009;for(const p of v.p){x.beginPath();p.forEach((q,i)=>{const r=f(q[0],q[1]);i?x.lineTo(...r):x.moveTo(...r);});x.stroke();}}
   x.restore();}}}
