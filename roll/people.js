// Two people who live here. Nothing is canned: every pose is a handful of targets (hips, chest, head, hands, feet) solved onto the skeleton each frame.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {patch} from './world.js?v=6';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*t*(t*(t*6-15)+10),rnd=(a,b)=>a+Math.random()*(b-a);
const GL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),base=new URL('./r/',import.meta.url).href;
const X=V(1,0,0),Y=V(0,1,0),Zp=V(0,0,1),_m=new THREE.Matrix4(),_a=V(),_b=V(),_c=V(),_d=V(),_e=V(),_q=Q(),_r=Q(),_s=Q();
// yaw, then lean (+ forward), then tilt (+ to the person's left)
export const E=(yaw=0,lean=0,tilt=0)=>Q().setFromAxisAngle(Y,yaw).multiply(_r.setFromAxisAngle(X,lean)).multiply(_s.setFromAxisAngle(Zp,-tilt));
// orientation from where the crown points and where the belly points
export const QB=(up,front)=>{const y=up.clone().normalize(),z=front.clone().addScaledVector(y,-front.dot(y)).normalize(),x=V().crossVectors(y,z);return Q().setFromRotationMatrix(_m.makeBasis(x,y,z));};
const basis=(d,f,o)=>{const y=_c.copy(d).normalize(),z=_d.copy(f).addScaledVector(y,-f.dot(y)).normalize(),x=_e.crossVectors(y,z);return o.setFromRotationMatrix(_m.makeBasis(x,y,z));};
const N={Pelvis:0,Spine:0,Spine1:0,Spine2:0,Neck:0,Head:0};for(const s of 'LR')for(const b of ['Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0'])N[s+'_'+b]=0;
const limb=()=>({p:V(),k:V(),d:V(0,-1,0),n:V(0,0,1),c:.25});
export const mk=()=>({pel:V(),pq:Q(),ch:Q(),hd:Q(),hL:limb(),hR:limb(),fL:limb(),fR:limb(),ph:{v:0,p:V(),q:Q()}});
function mix(A,B,t,o,lag=1){const L=(a,b)=>ease(clamp(t*(1+a+b)-a,0,1));const tb=L(0,.12),tc=L(.06,.06),th=L(.12,0),tl=L(.03,.08);o.pel.lerpVectors(A.pel,B.pel,tb);o.pq.slerpQuaternions(A.pq,B.pq,tb);o.ch.slerpQuaternions(A.ch,B.ch,tc);o.hd.slerpQuaternions(A.hd,B.hd,th);
 for(const k of ['hL','hR','fL','fR']){const a=A[k],b=B[k],w=k[0]==='h'?th:tl,q=o[k];q.p.lerpVectors(a.p,b.p,w);if(k[0]==='f'&&a.p.distanceTo(b.p)>.05)q.p.y+=Math.sin(Math.PI*w)*Math.min(.09,a.p.distanceTo(b.p)*.25);q.k.lerpVectors(a.k,b.k,w);q.d.lerpVectors(a.d,b.d,w).normalize();q.n.lerpVectors(a.n,b.n,w).normalize();q.c=lerp(a.c,b.c,w);}
 o.ph.v=t<.5?A.ph.v:B.ph.v;o.ph.p.lerpVectors(A.ph.p,B.ph.p,th);o.ph.q.slerpQuaternions(A.ph.q,B.ph.q,th);return o;}
const copy=(a,o)=>{o.pel.copy(a.pel);o.pq.copy(a.pq);o.ch.copy(a.ch);o.hd.copy(a.hd);for(const k of ['hL','hR','fL','fR']){o[k].p.copy(a[k].p);o[k].k.copy(a[k].k);o[k].d.copy(a[k].d);o[k].n.copy(a[k].n);o[k].c=a[k].c;}o.ph.v=a.ph.v;o.ph.p.copy(a.ph.p);o.ph.q.copy(a.ph.q);return o;};
export class Person{
 static async load(S,file,g){const P=new Person(),tl=new THREE.TextureLoader(),[q,alt,msk,ao]=await Promise.all([GL.loadAsync(base+file),tl.loadAsync(base+'alt_'+g+'.webp'),tl.loadAsync(base+'msk_'+g+'.webp'),tl.loadAsync(base+'ao_'+g+'.webp')]);alt.flipY=msk.flipY=ao.flipY=false;alt.colorSpace=THREE.SRGBColorSpace;P.face={blink:{value:0},talk:{value:0}};P.g=g;P.root=q.scene;S.add(P.root);P.root.updateMatrixWorld(true);P.B={};P.R0={};P.p0={};
  P.root.traverse(o=>{if(o.isBone){const n=o.name.replace(/^Bip001[_ ]?/,'').replace(/ /g,'_');P.B[n]=o;}if(o.isSkinnedMesh){P.mesh=o;o.frustumCulled=false;o.castShadow=o.receiveShadow=true;const m=o.material;m.metalness=0;m.metalnessMap=null;m.roughness=1;m.normalScale.set(1.1,1.1);m.envMapIntensity=.9;if(m.map)m.map.anisotropy=8;patch(m,{extra:{key:'face',f:s=>{Object.assign(s.uniforms,P.face,{alt:{value:alt},msk:{value:msk},aoT:{value:ao}});s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D alt,msk,aoT;uniform float blink,talk;').replace('#include <map_fragment>','#include <map_fragment>\n{vec4 k=texture2D(msk,vMapUv);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(alt,vMapUv).rgb,clamp(k.r*blink+k.g*talk,0.,1.));}').replace('#include <lights_fragment_end>',`{float ao=.42+.58*texture2D(aoT,vMapUv).r;vec3 wn=inverseTransformDirection(normal,viewMatrix);float hem=mix(.42,1.,smoothstep(-.9,.75,wn.y));iblIrradiance*=ao*hem*1.08;radiance*=ao*hem;reflectedLight.directDiffuse*=mix(.6,1.,ao);}\n#include <lights_fragment_end>`);}}});}});
  // the second rig keeps its hand in unnamed bones
  if(P.B.Bone_021){P.B.L_Hand0=P.B.L_Hand;P.B.R_Hand0=P.B.R_Hand;P.B.L_Hand=P.B.Bone_021;P.B.R_Hand=P.B.Bone_016;P.fing={L:[[P.B.Bone_020]],R:[[P.B.Bone_015]]};}
  else{P.fing={L:[],R:[]};for(const s of 'LR')for(const f of [1,2,3,4,0])P.fing[s].push([P.B[`${s}_Finger${f}`],P.B[`${s}_Finger${f}1`],P.B[`${s}_Finger${f}2`]].filter(Boolean));}
  for(const k in P.B){const b=P.B[k];P.R0[k]=b.getWorldQuaternion(Q());P.p0[k]=b.getWorldPosition(V());}
  P.arm=P.B.Pelvis.parent;P.armInv=P.arm.matrixWorld.clone().invert();P.armQ=P.arm.getWorldQuaternion(Q()).invert();
  P.spine=['Spine','Spine1','Spine2'].filter(k=>P.B[k]);P.D={};P.J={};for(const k of Object.keys(N))if(P.B[k]){P.D[k]=Q();P.J[k]=V();}
  P.len={};for(const s of 'LR'){P.len[s+'a']=P.p0[s+'_UpperArm'].distanceTo(P.p0[s+'_Forearm']);P.len[s+'b']=P.p0[s+'_Forearm'].distanceTo(P.p0[s+'_Hand']);P.len[s+'c']=P.p0[s+'_Thigh'].distanceTo(P.p0[s+'_Calf']);P.len[s+'d']=P.p0[s+'_Calf'].distanceTo(P.p0[s+'_Foot']);const f=P.fing[s][Math.min(1,P.fing[s].length-1)][0];P['fd'+s]=f.getWorldPosition(V()).sub(P.p0[s+'_Hand']).normalize();}
  P.h=P.p0.HeadNub.y;P.k=P.h/1.748;P.hipY=P.p0.Pelvis.y;P.cur=mk();P.from=mk();P.to=mk();P.out=mk();P.tt=1;P.td=1;P.t=0;P.pose=null;P.gest=null;P.gw=0;P.seed=rnd(0,99);P.pos=V();P.yaw=0;P.lookW=0;P.look=V();P.lint=[];P.root.visible=false;return P;}
 // joints of the trunk for a given target set: poses use this to put hands on mouths and knees
 torso(s){const J=this.J,p=this.p0,D=this.D;J.Pelvis.copy(s.pel);D.Pelvis.copy(s.pq);let prev='Pelvis';this.spine.forEach((k,i)=>{D[k].slerpQuaternions(s.pq,s.ch,(i+1)/this.spine.length);J[k].copy(p[k]).sub(p[prev]).applyQuaternion(D[prev]).add(J[prev]);prev=k;});
  const put=(k,par)=>J[k].copy(p[k]).sub(p[par]).applyQuaternion(D[par]).add(J[par]);D.Neck.slerpQuaternions(s.ch,s.hd,.45);put('Neck','Spine2');put('Head','Neck');D.Head.copy(s.hd);for(const a of 'LR'){D[a+'_Clavicle'].copy(s.ch);put(a+'_Clavicle','Spine2');put(a+'_UpperArm',a+'_Clavicle');put(a+'_Thigh','Pelvis');}return this;}
 at(k,x,y,z,o=V()){return o.set(x,y,z).applyQuaternion(this.D[k]).add(this.J[k]);}// a point fixed to a joint, in the standing body's own axes
 mouth(o=V()){return this.at('Head',0,.055*this.k,.115*this.k,o);}
 eyes(o=V()){return this.at('Head',0,.115*this.k,.10*this.k,o);}
 solve(s){this.torso(s);const J=this.J,D=this.D,p=this.p0;
  for(const a of 'LR'){// arms
   const h=s['h'+a],U=J[a+'_UpperArm'],la=this.len[a+'a'],lb=this.len[a+'b'];let d=_a.copy(h.p).sub(U).length();const mx=(la+lb)*.995;if(d>mx){h.p.copy(U).addScaledVector(_a,mx/d);d=mx;}d=Math.max(d,Math.abs(la-lb)+.03);const u=_a.normalize().clone(),k=h.k.clone().addScaledVector(u,-h.k.dot(u)).normalize(),ca=clamp((la*la+d*d-lb*lb)/(2*la*d),-1,1),el=J[a+'_Forearm'].copy(U).addScaledVector(u,la*ca).addScaledVector(k,la*Math.sqrt(1-ca*ca));
   const qu=D[a+'_UpperArm'],qf=D[a+'_Forearm'],c=D[a+'_Clavicle'];_b.copy(p[a+'_Forearm']).sub(p[a+'_UpperArm']).normalize().applyQuaternion(c);qu.setFromUnitVectors(_b,_c.copy(el).sub(U).normalize()).multiply(c);
   const v=V().copy(h.p).sub(el).normalize();_b.copy(p[a+'_Hand']).sub(p[a+'_Forearm']).normalize().applyQuaternion(qu);qf.setFromUnitVectors(_b,v).multiply(qu);
   const hq=D[a+'_Hand'];basis(h.d,h.n,hq);hq.multiply(basis(this['fd'+a],Zp,_q).invert());// share the wrist's twist with the forearm
   _b.copy(Zp).applyQuaternion(qf);_b.addScaledVector(v,-_b.dot(v)).normalize();_c.copy(Zp).applyQuaternion(hq);_c.addScaledVector(v,-_c.dot(v)).normalize();let tw=Math.atan2(_d.crossVectors(_b,_c).dot(v),_b.dot(_c));if(isFinite(tw))qf.premultiply(_q.setFromAxisAngle(v,clamp(tw,-1.9,1.9)*.62));J[a+'_Hand'].copy(h.p);
   // legs: the knee hinge is kept true so trousers do not twist
   const f=s['f'+a],H=J[a+'_Thigh'],l1=this.len[a+'c'],l2=this.len[a+'d'];d=_a.copy(f.p).sub(H).length();const m2=(l1+l2)*.997;if(d>m2){f.p.copy(H).addScaledVector(_a,m2/d);d=m2;}d=Math.max(d,.12);const w=_a.normalize().clone(),kk=f.k.clone().addScaledVector(w,-f.k.dot(w)).normalize(),cb=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),kn=J[a+'_Calf'].copy(H).addScaledVector(w,l1*cb).addScaledVector(kk,l1*Math.sqrt(1-cb*cb)),hx=V().crossVectors(w,kk);
   const bone=(q,from,to,n0,n1)=>{const dd=V().copy(to).sub(from).normalize(),ff=V().crossVectors(hx,dd);basis(dd,ff,q);const d0=_a.copy(p[n1]).sub(p[n0]).normalize().clone();q.multiply(basis(d0,Zp,_q).invert());};bone(D[a+'_Thigh'],H,kn,a+'_Thigh',a+'_Calf');bone(D[a+'_Calf'],kn,f.p,a+'_Calf',a+'_Foot');J[a+'_Foot'].copy(f.p);
   basis(f.d,f.n,D[a+'_Foot']);D[a+'_Foot'].multiply(basis(Zp,Y,_q).invert());if(D[a+'_Toe0'])D[a+'_Toe0'].copy(D[a+'_Foot']);}
  // write the bones
  const B=this.B,par=(k)=>{let b=B[k].parent;while(b&&b.isBone){for(const n in D)if(B[n]===b)return n;b=b.parent;}return null;};this.par=this.par||Object.fromEntries(Object.keys(D).map(k=>[k,par(k)]));
  for(const k in D){const q=B[k].quaternion.copy(D[k]).multiply(this.R0[k]),pn=this.par[k];if(pn)q.premultiply(_q.copy(D[pn]).multiply(this.R0[pn]).invert());else{q.premultiply(this.armQ);B[k].position.copy(s.pel).applyMatrix4(this.armInv);}}
  for(const a of 'LR'){const c=s['h'+a].c,ax=_b.crossVectors(this['fd'+a],Zp).normalize();this.fing[a].forEach((F,i)=>F.forEach((b,j)=>{const nm=Object.keys(B).find(n=>B[n]===b);b.userData.r=b.userData.r||{l:b.quaternion.clone(),ax:ax.clone().applyQuaternion(_q.copy(this.R0[nm]).invert())};const th=i===4&&this.fing[a].length>1;b.quaternion.copy(b.userData.r.l).multiply(_q.setFromAxisAngle(b.userData.r.ax,(th?.35:F.length===1?1.5:1.15)*c*(j===0?.8:1)));}));}
  this.root.updateMatrixWorld(true);}
 // start doing something: pose is a function (person, seconds, target)
 go(pose,dur=1.2,o={}){copy(this.out,this.from);this.pose=pose;this.t=0;this.tt=0;this.td=dur;this.via=o;return this;}
 snap(pose){this.pose=pose;this.t=0;this.tt=1;this.td=.01;pose(this,0,this.to);copy(this.to,this.out);}
 gesture(f,d=2){this.gest={f,d,t:0};}
 update(dt){if(!this.root.visible||!this.pose)return;this.t+=dt;this.pose(this,this.t,this.to);if(this.tt<1){this.tt=Math.min(1,this.tt+dt/this.td);mix(this.from,this.to,this.tt,this.out);const w=Math.sin(Math.PI*clamp(this.tt*1.08,0,1));if(this.via.lean){_q.setFromAxisAngle(_b.set(1,0,0).applyQuaternion(this.out.pq),this.via.lean*w);this.out.ch.premultiply(_q);this.out.hd.premultiply(_r.identity().slerp(_q,.5));}if(this.via.lift)this.out.pel.y+=this.via.lift*w;}else copy(this.to,this.out);
  const s=this.out,T=this.t+this.seed;// breath, and never quite still
  const br=Math.sin(T*1.5)*.5+.5;s.ch.multiply(_q.setFromAxisAngle(X,-.016*br+.007*Math.sin(T*.53)));s.hd.multiply(_q.setFromAxisAngle(Y,.02*Math.sin(T*.41)+.014*Math.sin(T*1.13)));s.hd.multiply(_q.setFromAxisAngle(X,.012*Math.sin(T*.67)));
  // look at something for a while
  this.lookW=lerp(this.lookW,this.lookT>0?1:0,Math.min(1,dt*4));this.lookT=(this.lookT||0)-dt;if(this.lookW>.01){this.torso(s);const h=this.J.Head;_a.copy(this.look).sub(h).normalize();_q.copy(s.ch).invert();_a.applyQuaternion(_q);const yw=clamp(Math.atan2(_a.x,_a.z),-1.15,1.15),pi=clamp(-Math.asin(clamp(_a.y,-1,1)),-.7,.8);const g=s.ch.clone().multiply(E(yw,pi));s.hd.slerp(g,this.lookW*.85);}
  if(this.gest){const g=this.gest;g.t+=dt;const w=ease(clamp(Math.min(g.t/.45,(g.d-g.t)/.45),0,1));this.torso(s);g.f(this,g.t,s,w);if(g.t>g.d)this.gest=null;}
  // eyes and mouth
  this.bt=(this.bt??1)-dt;if(this.bt<-.13)this.bt=rnd(1.6,5);this.face.blink.value=this.asleep?1:this.bt<0?1:0;this.talkT=(this.talkT||0)-dt;this.face.talk.value=this.chew&&this.talkT<=0?Math.max(0,Math.sin(T*12))*.35:this.talkT>0?(Math.sin(T*17)+Math.sin(T*27.3)>.1?1:.15):0;
  this.solve(s);this.pos.set(s.pel.x,0,s.pel.z);}
}
