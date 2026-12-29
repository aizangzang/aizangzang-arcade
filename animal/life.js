// Its first body: points that try to keep the shape you gave them. Legs push, the ground pushes back, and whatever is out of balance falls over.
import * as THREE from 'three';
import {NL,ext,stance} from './body.js?v=10';
const V3=THREE.Vector3,cl=(v,a,b)=>v<a?a:v>b?b:v,ss=x=>{x=cl(x,0,1);return x*x*(3-2*x);};
export function makeLife(body){
 const P=[],L=[],ch=body.chains,B=ch[0];const add=(x,y,z,m,r,k,o={})=>{P.push({g:new V3(x,y,z),t:new V3(),x:new V3(),v:new V3(),o:new V3(),m,r,k,...o});return P.length-1;};
 const st=stance(ch);B.p.forEach((p,i)=>{const r=ext(B,i,1),rz=ext(B,i,2);add(p[0],p[1]-r*.86,p[2],1.2,.05,1,{b:1});add(p[0],p[1]+r*.86,p[2],.7,.05,1,{b:1});add(p[0],p[1],p[2]+rz*.86,.9,.05,1,{b:1});add(p[0],p[1],p[2]-rz*.86,.9,.05,1,{b:1});});
 for(let i=1;i<ch.length;i++){const c=ch[i],n=[];c.p.forEach((p,k)=>n.push(add(p[0],p[1],p[2],.25+2.2*c.r[k],ext(c,k,1)*.9,1-.5*k/(NL-1),{li:i,kn:k})));const tip=c.p[NL-1],leg=st[i]===1;let len=0;for(let k=1;k<NL;k++)len+=Math.hypot(c.p[k][0]-c.p[k-1][0],c.p[k][1]-c.p[k-1][1],c.p[k][2]-c.p[k-1][2]);const at=c.par>0?c.pt*(NL-1):0,pk=Math.min(NL-2,at|0);L.push({n,leg,toe:st[i]===2,par:c.par>0?L[c.par-1]:null,pk,pf:at-pk,len,ph:0,foot:P[n[NL-1]],x:tip[0],z:tip[2],r0:new V3(...c.p[0])});}
 const legs=L.filter(l=>l.leg);const xs=[...new Set(legs.map(l=>Math.round(l.x*3)))].sort((a,b)=>a-b);legs.forEach(l=>{const row=xs.indexOf(Math.round(l.x*3));l.ph=(row*Math.PI+(l.z<-.02?Math.PI:0)+(Math.abs(l.z)<.03?.9:0))%(Math.PI*2);});
 let M=0;const C0=new V3();for(const p of P){M+=p.m;C0.addScaledVector(p.g,p.m);}C0.multiplyScalar(1/M);for(const p of P)p.g.sub(C0);
 const reach=Math.min(...P.map(p=>p.g.y-p.r)),q=new THREE.Quaternion(),c=new V3(),R=new THREE.Matrix4(),e=[new V3(),new V3(),new V3()],a=[new V3(),new V3(),new V3()],w=new V3(),tq=new THREE.Quaternion(),t1=new V3(),t2=new V3(),up=new V3(),fw=new V3();
 const S={P,L,legs,q,c,C0,strength:0,go:0,head:new V3(1,0,0),phase:0,buckle:0,falls:0,time:0,down:0,up:1,wild:0,size:M,speed:0,
  place(pos,quat){for(const p of P){p.x.copy(p.g).applyQuaternion(quat).add(pos);p.v.set(0,0,0);}q.copy(quat);c.copy(pos);let m=9;for(const p of P)m=Math.min(m,p.x.y-p.r);for(const p of P)p.x.y-=m-.01;},
  step(dt){S.time+=dt;const n=5,h=dt/n;const str=S.strength;
   if(S.go>0&&str>.3)S.phase+=dt*(3.4+3.2*S.go)*(.9+.25*Math.min(1.4,1/Math.max(.35,legs[0]?legs[0].len:.6)));if(S.buckle>0)S.buckle-=dt;else if(S.go>0&&Math.random()<dt*Math.max(.10,.75*(1-S.time/75))){S.buckle=.40+Math.random()*.55;S.bl=legs[Math.random()*legs.length|0];}
   // where every point would like to be
   for(const p of P)p.t.copy(p.g);const tm=S.time;
   for(const l of L){const id=l.n[0];
    // what grows out of a limb goes where the limb goes
    if(l.par){const a=P[l.par.n[l.pk]],b=P[l.par.n[l.pk+1]];t1.copy(b.g).sub(a.g).normalize();t2.copy(b.t).sub(a.t).normalize();tq.setFromUnitVectors(t1,t2);t1.copy(a.g).lerp(b.g,l.pf);t2.copy(a.t).lerp(b.t,l.pf);for(const n of l.n)P[n].t.sub(t1).applyQuaternion(tq).add(t2);if(l.toe)continue;}
    const rx=P[id].t.x,ry=P[id].t.y;for(let k=1;k<NL;k++){const p=P[l.n[k]],f=k/(NL-1),t=p.t;if(l.leg){const s=Math.sin(S.phase+l.ph),cs=Math.cos(S.phase+l.ph),A=.40*S.go*ss((str-.3)*2),th=s*A*f+ (1-str)*.16*Math.sin(tm*17+l.ph*3+k)*(str>.05?1:.4),x=t.x-rx,y=t.y-ry,co=Math.cos(th),si=Math.sin(th);t.x=rx+x*co-y*si;t.y=ry+x*si+y*co;const lift=Math.max(0,cs)*S.go*l.len*.26*f;t.y+=lift;t.x+=lift*.25*Math.sin(f*3.14);const weak=(1-ss(str*1.4))*.62+(S.buckle>0&&S.bl===l?.95:0);t.y+=(ry-t.y)*weak*f;t.x-=weak*.22*Math.sin(f*3.14)*l.len;}
     else{const y=.05+.10*S.go+.16*S.wild;t.z+=Math.sin(tm*2.3+l.x*4)*y*f*f*(Math.abs(l.z)<.1?1.2:.5);t.y+=Math.sin(tm*3.1+l.x*3+S.phase*.5)*y*.7*f*f;}
     if(S.wild>0){t.y+=Math.sin(tm*19+l.ph*2+l.x*9)*.09*S.wild*f;t.x+=Math.cos(tm*16+l.z*9+l.x*3)*.08*S.wild*f;}}}
   if(!legs.length&&S.go>.3){const u=Math.sin(tm*7);for(const p of P)if(p.b)p.t.y+=u*.12*p.t.x;
    // no legs: gather, and throw the whole of himself forward a little
    S.hop=(S.hop===undefined?.4:S.hop)-dt;if(S.hop<0){S.hop=.85+Math.random()*.35;const g=.75+Math.random()*.4;for(const p of P){p.v.x+=S.head.x*1.5*g;p.v.z+=S.head.z*1.5*g;p.v.y+=1.9*g*(1+.25*p.g.x);}}}
   for(let it=0;it<n;it++){
    for(const p of P){p.o.copy(p.x);p.v.y-=15*h;p.x.addScaledVector(p.v,h);}
    c.set(0,0,0);for(const p of P)c.addScaledVector(p.x,p.m);c.multiplyScalar(1/M);t2.set(0,0,0);for(const p of P)t2.addScaledVector(p.t,p.m);t2.multiplyScalar(1/M);
    for(const v of a)v.set(0,0,0);for(const p of P){const m=p.m*(p.b?1:.35);const X=p.x.x-c.x,Y=p.x.y-c.y,Z=p.x.z-c.z,gx=p.t.x-t2.x,gy=p.t.y-t2.y,gz=p.t.z-t2.z;a[0].x+=m*X*gx;a[0].y+=m*Y*gx;a[0].z+=m*Z*gx;a[1].x+=m*X*gy;a[1].y+=m*Y*gy;a[1].z+=m*Z*gy;a[2].x+=m*X*gz;a[2].y+=m*Y*gz;a[2].z+=m*Z*gz;}
    for(let r=0;r<4;r++){R.makeRotationFromQuaternion(q).extractBasis(...e);w.set(0,0,0);let d=1e-6;for(let k=0;k<3;k++){t1.crossVectors(e[k],a[k]);w.add(t1);d+=Math.abs(e[k].dot(a[k]));}w.multiplyScalar(1/d);const ang=w.length();if(ang<1e-5)break;tq.setFromAxisAngle(w.multiplyScalar(1/ang),Math.min(ang,.6));q.premultiply(tq);}q.normalize();
    // balance: a sense of up that grows with practice, and a will to face where it is going
    up.set(0,1,0).applyQuaternion(q);fw.set(1,0,0).applyQuaternion(q);w.set(up.z,0,-up.x).multiplyScalar(-1);const tilt=1-up.y;const will=(S.down>1.1?2.3:1)*ss(str*1.3);w.multiplyScalar((.0016+.0075*tilt)*will*(S.buckle>0?.15:1));if(up.y<-.85)w.x+=.03*will;
    if(S.go>0&&up.y>.3){const yaw=Math.atan2(fw.x*S.head.z-fw.z*S.head.x,fw.x*S.head.x+fw.z*S.head.z);w.y-=cl(yaw,-.8,.8)*.010*S.go*str;}
    const wa=w.length();if(wa>1e-6){tq.setFromAxisAngle(t1.copy(w).multiplyScalar(1/wa),wa*.5);for(const p of P){t1.copy(p.x).sub(c).applyQuaternion(tq).add(c);p.x.copy(t1);}q.premultiply(tq);}
    const kb=.5,kl=.07+.30*ss(str);for(const p of P){t1.copy(p.t).sub(t2).applyQuaternion(q).add(c);const k=p.b?kb:kl*p.k*(p.kn===0?1.8:1);p.x.lerp(t1,Math.min(.9,k));}
    let ground=0;for(const p of P){const y=p.r;if(p.x.y<y){p.x.y=y;const foot=p.kn===NL-1&&up.y>.3,mu=foot?.92:p.b?.22:.4;const push=mu*(S.slip||1);p.x.x+=(p.o.x-p.x.x)*push;p.x.z+=(p.o.z-p.x.z)*push;ground++;}
     p.v.copy(p.x).sub(p.o).multiplyScalar(1/h*(1-.35*h));const s=p.v.length();if(s>9)p.v.multiplyScalar(9/s);}S.ground=ground;}
   S.up=up.y;const was=S.down;if(up.y<.62||(legs.length&&c.y+reach<-.30*Math.abs(reach)&&str>.7))S.down+=dt;else S.down=Math.max(0,S.down-dt*3);if(was<.25&&S.down>=.25&&str>.5){S.falls++;S.onFall&&S.onFall();}if(S.down>3.5&&up.y<.62)for(const p of P)p.v.y+=dt*9;
   S.speed+=(Math.hypot(P[0].v.x,P[0].v.z)-S.speed)*.05;},
  pose(bones){const b=bones[0];b.quaternion.copy(q);t1.copy(C0).applyQuaternion(q);b.position.copy(c).sub(t1);b.updateMatrix();
   for(const l of L)for(let k=0;k<NL-1;k++){const p=P[l.n[k]],n=P[l.n[k+1]],bo=bones[1+(P[l.n[0]].li-1)*(NL-1)+k];t1.copy(n.g).sub(p.g).normalize().applyQuaternion(q);t2.copy(n.x).sub(p.x).normalize();tq.setFromUnitVectors(t1,t2);bo.quaternion.copy(tq).multiply(q);bo.position.copy(p.x);bo.updateMatrix();}}
 };return S;}
