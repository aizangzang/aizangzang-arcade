// What happens when nobody cleans: a film of dust over the floor, then fruit flies, then a line of ants, then something quick under the sofa.
import * as THREE from 'three';
import {X0,X1,Z0,Z1,RUG,PILE,grid,SPOTS,TAG} from './world.js?v=6';
import {R,W,C,COL,BT} from './sticky.js?v=8';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>v<a?a:v>b?b:v,UP=V(0,1,0);
const onRug=(x,z)=>Math.abs(x-RUG.x)<RUG.w/2&&Math.abs(z-RUG.z)<RUG.d/2,flo=(x,z)=>onRug(x,z)?PILE+.0015:.0008,open=(x,z)=>x>X0+.02&&x<X1-.02&&z>Z0+.02&&z<Z1-.02?grid(x,flo(x,z)+.035,z):-1;
/* ---- dust film: one picture of the whole floor, white where it is clean ---- */
const N=512,FW=X1-X0,FD=Z1-Z0;
export const GR={t:null,x:null,full:null,lv:0,dirty:false,up:0,acc:0};
{const c=document.createElement('canvas');c.width=c.height=N;GR.x=c.getContext('2d');GR.x.fillStyle='#fff';GR.x.fillRect(0,0,N,N);GR.t=new THREE.CanvasTexture(c);GR.t.flipY=false;GR.t.colorSpace=THREE.SRGBColorSpace;GR.t.generateMipmaps=false;GR.t.minFilter=THREE.LinearFilter;GR.c=c;
 const f=document.createElement('canvas');f.width=f.height=N;const x=f.getContext('2d');x.fillStyle='#d9d2c6';x.fillRect(0,0,N,N);const spot=(px,py,r,col,a)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.6,`rgba(${col},${a*.6})`);g.addColorStop(1,`rgba(${col},0)`);x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);};
 for(let i=0;i<150;i++)spot(rnd(0,N),rnd(0,N),rnd(14,58),Math.random()<.5?'150,136,116':'238,233,224',rnd(.12,.34));
 // it gathers along the walls
 for(let i=0;i<170;i++){const e=Math.random()*4|0,t=rnd(0,N),q=rnd(0,16);spot(e<2?t:e===2?q:N-q,e===0?q:e===1?N-q:t,rnd(10,26),'128,114,96',rnd(.14,.32));}
 // old drips and rings
 for(let i=0;i<9;i++){const a=rnd(.2,.8)*N,b=rnd(.2,.75)*N,r=rnd(3,7);x.strokeStyle=`rgba(96,66,40,${rnd(.25,.45)})`;x.lineWidth=rnd(.8,1.6);x.beginPath();x.arc(a,b,r,rnd(0,2),rnd(3.5,6.2));x.stroke();spot(a+rnd(-9,9),b+rnd(-9,9),rnd(2,5),'96,66,40',.4);}
 for(let i=0;i<5200;i++){x.fillStyle=Math.random()<.7?`rgba(92,82,70,${rnd(.1,.42)})`:`rgba(255,252,245,${rnd(.1,.4)})`;const r=rnd(.5,1.5);x.fillRect(rnd(0,N),rnd(0,N),r,r);}GR.full=f;}
export const grimeUv=`vec2((gx-(${X0.toFixed(3)}))/${FW.toFixed(3)},(gz-(${Z0.toFixed(3)}))/${FD.toFixed(3)})`;
export function makeGrime(S){// the rug has its own copy, so the bare floor is four strips round it
 const a=RUG.x-RUG.w/2+.004,b=RUG.x+RUG.w/2-.004,c=RUG.z-RUG.d/2+.004,d=RUG.z+RUG.d/2-.004,P=[],U=[],I=[];for(const [x0,x1,z0,z1] of [[X0,X1,Z0,c],[X0,X1,d,Z1],[X0,a,c,d],[b,X1,c,d]]){const n=P.length/3;for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]]){P.push(x,0,z);U.push((x-X0)/FW,(z-Z0)/FD);}I.push(n,n+2,n+1,n+1,n+2,n+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:GR.t,blending:THREE.MultiplyBlending,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));m.position.y=.0012;m.visible=false;S.add(m);GR.m=m;}
export function grimeReset(){GR.x.globalAlpha=1;GR.x.fillStyle='#fff';GR.x.fillRect(0,0,N,N);GR.dirty=true;GR.up=0;GR.acc=0;GR.on=false;if(GR.m)GR.m.visible=false;}
// a stretch of floor the roller has just been over
export function wipe(me,L){if(!GR.on)return;const x=GR.x,k=N/FW,q=N/FD;x.save();x.setTransform(k,0,0,q,-X0*k,-Z0*q);x.translate(me.p.x,me.p.z);x.rotate(Math.atan2(me.x.z,me.x.x));x.fillStyle='rgba(255,255,255,.5)';x.fillRect(-W/2,-.014-L/2,W,.028+L);x.restore();GR.dirty=true;}
function grimeStep(dt,f){GR.acc+=dt*clamp((f-.10)*1.5,0,1);if(GR.acc>1.1){GR.acc=0;GR.on=true;GR.m.visible=true;GR.x.globalAlpha=.035;GR.x.drawImage(GR.full,0,0);GR.x.globalAlpha=1;GR.dirty=true;}GR.up-=dt;if(GR.dirty&&GR.up<=0){GR.dirty=false;GR.up=.06;GR.t.needsUpdate=true;}}
/* ---- the living ---- */
let A=null,HID=[],TOP=[];
// A: {DB,me,lay-free callbacks}
export function initBugs(a){A=a;// floor with something low over it: a place to hide
 HID=[];const F=SPOTS.filter(s=>(s.tag===TAG.floor||s.tag===TAG.rug)&&s.p.y<.03);for(const s of F){if(open(s.p.x,s.p.z)<.03)continue;let c=false;for(let y=.09;y<.62&&!c;y+=.03)c=grid(s.p.x,y,s.p.z)<.008;if(c)HID.push(s.p);}
 if(HID.length>400)HID=HID.sort(()=>Math.random()-.5).slice(0,400);TOP=SPOTS.filter(s=>s.n.y>.8&&s.p.y<1.2);}
export const B={f:0,ants:[],flies:[],ro:[],trail:null,tn:0,on:true,dt:0};
export function resetBugs(f=0){Object.assign(B,{f,ants:[],flies:[],ro:[],trail:null,tn:3,sp:0,sat:0,told:{},ate:0,out:0,dn:4});grimeReset();}
const mk=(k,p,sc)=>{const d={k,v:0,p:p.clone(),n:V(0,1,0),t:V(1,0,0),sc,c:pick(COL[k]),cd:0,bug:1};return A.DB.add(d);};
const crumbs=y=>A.DB.items.filter(d=>d.k==='crumb'&&!d.to&&!d.mesh&&!d.ant&&(y?d.p.y<.05:d.p.y<1.1));
function heap(L,r=.2){let b=null,bn=0;for(let i=0;i<24&&L.length;i++){const c=pick(L);let n=0;for(const d of L)if(Math.hypot(d.p.x-c.p.x,d.p.z-c.p.z)<r&&Math.abs(d.p.y-c.p.y)<.1)n++;if(n>bn){bn=n;b=c;}}return b?{p:b.p.clone(),n:bn}:null;}
// a line from a gap at the foot of some wall to the crumbs
function makeTrail(){const h=heap(crumbs(true));if(!h||h.n<4)return null;let best=null,bc=1e9;for(let i=0;i<60;i++){const e=Math.random()*4|0,x=e===0?X0+.03:e===1?X1-.03:rnd(X0+.1,X1-.1),z=e===2?Z0+.03:e===3?Z1-.03:rnd(Z0+.1,Z1-.1),D=Math.hypot(x-h.p.x,z-h.p.z);if(D<.5)continue;const bx=(x+h.p.x)/2+rnd(-.35,.35),bz=(z+h.p.z)/2+rnd(-.35,.35);let cost=Math.abs(D-1.3)*3;const P=[];for(let j=0;j<=70;j++){const t=j/70,a=(1-t)*(1-t),b=2*t*(1-t),c=t*t,w=Math.sin(t*Math.PI),px=x*a+bx*b+h.p.x*c+w*.022*Math.sin(t*17+i),pz=z*a+bz*b+h.p.z*c+w*.022*Math.cos(t*14+i*2);P.push([px,pz]);if(j>2&&open(px,pz)<.02)cost+=4;}if(cost<bc){bc=cost;best=P;}}
 if(!best||bc>40)return null;let L=0;const S=[0];for(let i=1;i<best.length;i++){L+=Math.hypot(best[i][0]-best[i-1][0],best[i][1]-best[i-1][1]);S.push(L);}return {P:best,S,L,end:h.p};}
function onTrail(T,s,o){s=clamp(s,0,T.L);let i=1;while(i<T.S.length-1&&T.S[i]<s)i++;const f=(s-T.S[i-1])/(T.S[i]-T.S[i-1]||1),a=T.P[i-1],b=T.P[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;o.set(a[0]+dx*f,0,a[1]+dz*f);o.nx=-dz/l;o.nz=dx/l;return o;}
const _p=V(),_q=V();
function crawl(d,x,z,dt,turn=14){const dx=x-d.p.x,dz=z-d.p.z,l=Math.hypot(dx,dz);if(l>1e-5){_q.set(dx/l,0,dz/l);d.t.lerp(_q,Math.min(1,dt*turn));d.t.y=0;if(d.t.lengthSq()<.01)d.t.copy(_q);d.t.normalize();}d.p.set(x,flo(x,z),z);A.DB.move(d);}
function antsStep(dt){const f=B.f,me=A.me;B.tn-=dt;if(B.trail&&B.tn<0){B.tn=2.5;const e=B.trail.end;B.food=crumbs(true).filter(d=>Math.hypot(d.p.x-e.x,d.p.z-e.z)<.3).length;if(B.food<2)B.trail.dead=true;}
 if(!B.trail||B.trail.dead){if(!B.ants.length&&B.tn<0){B.tn=5;B.trail=f>.26?makeTrail():null;}}
 const T=B.trail,max=Math.round(6+f*30);if(T&&!T.dead&&f>.16&&B.ants.length<max){B.sp-=dt;if(B.sp<0){B.sp=rnd(.25,.9);onTrail(T,0,_p);_p.y=flo(_p.x,_p.z);const d=mk('ant',_p,rnd(.88,1.12));if(d)B.ants.push({d,T,s:0,st:'out',off:rnd(-.007,.007),ph:rnd(0,6),sp:rnd(.032,.05),ax:0,az:0,wait:0});if(B.ants.length===5)A.told('ant');}}
 for(let i=B.ants.length;i--;){const a=B.ants[i],d=a.d;if(d.gone){if(a.c)a.c.ant=null;B.ants.splice(i,1);continue;}if(a.c&&a.c.gone){a.c=null;if(a.st==='grab')a.st='home';}
  const dx=d.p.x-me.p.x,dz=d.p.z-me.p.z,q=Math.hypot(dx,dz);if(q<.15&&me.p.y<.12&&Math.abs(me.v)>.03){a.pan=1;a.vx=dx/q*.09+rnd(-.05,.05);a.vz=dz/q*.09+rnd(-.05,.05);}a.pan=Math.max(0,(a.pan||0)-dt*.7);if(a.pan>0){const nx=a.ax+a.vx*dt,nz=a.az+a.vz*dt;if(open(d.p.x+a.vx*dt*3,d.p.z+a.vz*dt*3)>.02){a.ax=nx;a.az=nz;}}else{a.ax*=1-dt*.5;a.az*=1-dt*.5;}
  if(a.wait>0){a.wait-=dt;continue;}if(!a.pan&&Math.random()<dt*.18)a.wait=rnd(.15,.5);// stops to touch feelers
  const sp=a.sp*(a.pan?1.9:1);if(a.st==='out'||a.st==='in'){if(a.T.dead&&a.st==='out')a.st='in';a.s+=(a.st==='out'?1:-1)*sp*dt*(a.c?.75:1);onTrail(a.T,a.s,_p);const o=a.off+(a.st==='in'?.006:-.003)+Math.sin(a.s*55+a.ph)*.003;crawl(d,_p.x+_p.nx*o+a.ax,_p.z+_p.nz*o+a.az,dt);
   if(a.st==='out'&&a.s>=a.T.L){a.st='grab';}if(a.st==='in'&&a.s<=0){if(a.c){A.DB.lift(a.c);B.ate++;}A.DB.lift(d);continue;}}
  else{let gx,gz;if(a.st==='grab'){if(!a.c){const L=crumbs(true).filter(c=>Math.hypot(c.p.x-d.p.x,c.p.z-d.p.z)<.28);if(!L.length){a.st='home';continue;}a.c=pick(L);a.c.ant=a;}gx=a.c.p.x;gz=a.c.p.z;}else{onTrail(a.T,a.T.L,_p);gx=_p.x;gz=_p.z;}
   const ex=gx-d.p.x,ez=gz-d.p.z,l=Math.hypot(ex,ez);if(l<.006){if(a.st==='grab'){a.st='home';a.has=true;a.wait=rnd(.3,.9);}else{a.st='in';a.s=a.T.L;a.ax=d.p.x-gx;a.az=d.p.z-gz;}}else{const w=Math.sin(A.time*5+a.ph)*.5,c=Math.cos(w),s=Math.sin(w),k=Math.min(l,sp*dt)/l;crawl(d,d.p.x+(ex*c-ez*s)*k,d.p.z+(ex*s+ez*c)*k,dt);}}
  if(a.c&&a.has){const c=a.c;c.p.copy(d.p).addScaledVector(d.t,.0042);c.p.y+=.0012;A.DB.move(c);}}}
/* fruit flies: round the plate, or whichever heap of crumbs is ripest */
function flyHome(){const T=crumbs(false).filter(d=>d.p.y>.3&&Math.hypot(d.p.x+1,d.p.z+.05)<.4);if(T.length>2&&Math.random()<.65)return pick(T).p.clone();const h=heap(crumbs(false));return h?h.p:V(-1,.42,-.05);}
function fliesStep(dt){const max=B.f>.15?Math.round(2+B.f*11):0,me=A.me;B.sat-=dt;if(B.flies.length<max&&B.sat<0){B.sat=rnd(1.2,3.5);const h=flyHome(),d=mk('fly',V(h.x+rnd(-.5,.5),h.y+.6,h.z+rnd(-.3,.5)),rnd(1.2,1.5));if(d){B.flies.push({d,h,st:'fly',t:rnd(2,5),g:h.clone(),gt:0,v:V()});if(B.flies.length===3)A.told('fly');}}
 for(let i=B.flies.length;i--;){const a=B.flies[i],d=a.d;if(d.gone){B.flies.splice(i,1);continue;}a.t-=dt;const far=d.p.distanceTo(me.p);
  if(a.st==='sit'){if(far<.13&&Math.abs(me.v)>.12&&Math.random()<dt*7||a.t<0){a.st='fly';a.t=rnd(2.5,7);a.v.set(rnd(-.3,.3),.5,rnd(-.3,.3));if(Math.random()<.35)a.h=flyHome();if(max<B.flies.length&&Math.random()<.5){A.DB.lift(d);continue;}}else if(Math.random()<dt*1.2){d.t.applyAxisAngle(d.n,rnd(-1.4,1.4));A.DB.move(d);}continue;}
  a.gt-=dt;if(a.st==='land'){if(!a.s){a.st='fly';continue;}a.g.copy(a.s.p);if(d.p.distanceTo(a.s.p)<.012){d.p.copy(a.s.p).addScaledVector(a.s.n,.0011);d.n.copy(a.s.n);d.t.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).addScaledVector(d.n,0);d.t.addScaledVector(d.n,-d.t.dot(d.n)).normalize();a.st='sit';a.t=rnd(2,7);A.DB.move(d);continue;}}
  else if(a.gt<0){a.gt=rnd(.18,.6);const r=Math.random();const c=r<.09&&A.head()?A.head():r<.16&&me.p.distanceTo(a.h)<1.2?me.p:a.h;a.g.set(c.x+rnd(-.22,.22),c.y+rnd(.03,.3),c.z+rnd(-.22,.22));if(c===me.p)a.g.set(c.x+rnd(-.06,.06),c.y+rnd(.0,.07),c.z+rnd(-.05,.05));if(a.t<0){let b=null,bd=9;for(let q=0;q<60;q++){const s=pick(TOP),e=s.p.distanceTo(a.h);if(e<bd){bd=e;b=s;}}if(b&&bd<.4){a.s=b;a.st='land';}else a.t=2;}}
  _p.copy(a.g).sub(d.p);const l=_p.length()||1,sp=a.st==='land'?Math.min(.4,.05+l*2):.55;_p.multiplyScalar(sp/l);a.v.lerp(_p,Math.min(1,dt*(a.st==='land'?9:5)));if(a.st!=='land')a.v.add(_q.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(dt*3.4));d.p.addScaledVector(a.v,dt);
  if(a.st!=='land'&&grid(d.p.x,d.p.y,d.p.z)<.014){d.p.addScaledVector(a.v,-dt);a.v.multiplyScalar(-.4);a.v.y+=.25;}d.p.y=Math.max(d.p.y,.012);d.p.x=clamp(d.p.x,X0+.02,X1-.02);d.p.z=clamp(d.p.z,Z0+.02,Z1-.02);d.n.copy(UP);d.t.lerp(_q.set(a.v.x,0,a.v.z),.3);if(d.t.lengthSq()<1e-5)d.t.set(1,0,0);d.t.y=0;d.t.normalize();A.DB.move(d);
  if(far<.12)A.fly(d);}}
/* the big one: along the walls, stops dead in the open, gone the moment anything comes near */
function steer(a,dt,sp){const d=a.d,dx=a.g.x-d.p.x,dz=a.g.z-d.p.z,want=Math.atan2(dz,dx);let bh=null,bs=-9;for(const o of [0,.35,-.35,.75,-.75,1.2,-1.2,1.8,-1.8,2.6,-2.6]){const h=want+o,c=Math.cos(h),s=Math.sin(h),q=Math.min(open(d.p.x+c*.035,d.p.z+s*.035),open(d.p.x+c*.075,d.p.z+s*.075));let v=(q>.026?1:q*20)-Math.abs(o)*.22-Math.abs(Math.atan2(Math.sin(h-a.h),Math.cos(h-a.h)))*.10;if(a.flee){const ax=d.p.x+c*.2-A.me.p.x,az=d.p.z+s*.2-A.me.p.z;v+=Math.min(.5,Math.hypot(ax,az))*2.2;}if(v>bs){bs=v;bh=h;}}
 const e=Math.atan2(Math.sin(bh-a.h),Math.cos(bh-a.h));a.h+=e*Math.min(1,dt*13);const c=Math.cos(a.h),s=Math.sin(a.h),k=sp*dt*(Math.abs(e)>1.2?.35:1),nx=d.p.x+c*k,nz=d.p.z+s*k;if(open(nx,nz)>.012||open(d.p.x,d.p.z)<.012){d.p.x=clamp(nx,X0+.03,X1-.03);d.p.z=clamp(nz,Z0+.03,Z1-.03);}else a.stk=(a.stk||0)+dt;d.p.y=flo(d.p.x,d.p.z);d.t.set(c,0,s);A.DB.move(d);return Math.hypot(dx,dz);}
const nearHid=(p,away)=>{let b=null,bd=1e9;for(let i=0;i<90;i++){const h=pick(HID),q=Math.hypot(h.x-p.x,h.z-p.z)-(away?Math.min(.8,Math.hypot(h.x-away.x,h.z-away.z)):0);if(q<bd){bd=q;b=h;}}return b;};
function roachStep(dt){if(!HID.length)return;const max=B.f>.93?3:B.f>.76?2:B.f>.56?1:0,me=A.me;B.out-=dt;if(B.ro.length<max&&B.out<0){B.out=rnd(7,13);const h=pick(HID),d=mk('roach',V(h.x,flo(h.x,h.z),h.z),rnd(.85,1.12));if(d)B.ro.push({d,st:'hide',t:rnd(.5,2),h:rnd(0,6),g:h});}
 for(let i=B.ro.length;i--;){const a=B.ro[i],d=a.d;if(d.gone){B.ro.splice(i,1);continue;}a.t-=dt;const q=Math.hypot(d.p.x-me.p.x,d.p.z-me.p.z);a.cool=(a.cool||0)-dt;
  if(q<.34&&me.p.y<.2&&Math.abs(me.v)>.05&&!a.flee&&a.cool<0){a.flee=true;a.st='run';a.g=nearHid(d.p,me.p);a.t=rnd(1,1.7);a.stk=0;}
  if(a.st==='hide'){if(a.t<0){if(B.f<.32&&!max){A.DB.lift(d);continue;}a.st='run';a.flee=false;a.stk=0;a.t=rnd(.5,1.4);for(let n=0;n<12;n++){a.g=Math.random()<.35?pick(HID):V(rnd(X0+.3,X1-.3),0,rnd(-.3,Z1-.3));if(open(a.g.x,a.g.z)>.03&&Math.hypot(a.g.x-me.p.x,a.g.z-me.p.z)>.35&&Math.hypot(a.g.x-d.p.x,a.g.z-d.p.z)<2.2)break;}}continue;}
  if(a.st==='stop'){if(a.t<0){a.st='run';a.t=rnd(.4,1.3);if(a.done){a.done=false;a.g=nearHid(d.p);a.going=true;}}else if(Math.random()<dt*1.5){a.h+=rnd(-.4,.4);d.t.set(Math.cos(a.h),0,Math.sin(a.h));A.DB.move(d);}continue;}
  const l=steer(a,dt,a.flee?.66:.34);if(d.p.y<.02&&!a.seen&&A.sees(d.p)){a.seen=true;A.told('roach',d.p);}
  if(l<.05||a.stk>.5){if(a.flee||a.going){a.st='hide';a.t=a.flee?rnd(5,10):rnd(3,8);a.flee=a.going=false;}else{a.st='stop';a.t=rnd(1,2.8);a.done=true;}a.stk=0;}else if(a.t<0){// runs in bursts, and has to catch its breath
   a.st='stop';a.t=a.flee?rnd(.35,.8):rnd(.3,1.6);if(a.flee){a.flee=false;a.cool=a.t;}}}}
// ratio: how much is lying about, compared with the start
export function bugsStep(dt,ratio,time){A.time=time;BT.value=time%600;const s=ratio-.34;B.f=clamp(B.f+dt*(s>0?Math.min(1.3,s)/150:s/30),0,1);if(!GR.m)return;grimeStep(dt,B.f);
 B.dn-=dt;if(B.dn<0){B.dn=rnd(4,7);if(B.f>.08){for(const d of A.DB.items)if(d.k==='dust'&&!d.to&&!d.mesh&&d.sc<1.3+B.f&&Math.random()<.6){d.sc*=1.09;A.DB.move(d);}A.dust(B.f);}}
 if(B.f>.22)A.told('film');if(B.on){antsStep(dt);fliesStep(dt);roachStep(dt);}}
export function bugsOff(){for(const L of [B.ants,B.flies,B.ro]){for(const a of L){if(a.c)a.c.ant=null;if(!a.d.gone)A.DB.lift(a.d);}L.length=0;}B.trail=null;}
export const picked=()=>{B.f=Math.max(0,B.f-.004);};
