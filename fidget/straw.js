// A paper straw sleeve. Push it down the straw and it pleats up; pull it off, wet it, and it crawls.
import * as THREE from 'three';
const M=40,F=.27,MIN=.060,R=.30,SUB=4,RAD=10,rnd=(a,b)=>a+Math.random()*(b-a);
export function makeStraw(S,cx,cz,ang){
 const ax=new THREE.Vector3(Math.cos(ang),0,Math.sin(ang)),len=M*F,o=new THREE.Vector3(cx,R*.93,cz).addScaledVector(ax,-len/2);
 const straw=new THREE.Mesh(new THREE.CylinderGeometry(R*.8,R*.8,len-.3,20,1,true),new THREE.MeshStandardMaterial({color:0x2c2a29,roughness:.35,side:THREE.DoubleSide}));straw.position.copy(o).addScaledVector(ax,len/2);straw.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ax);straw.castShadow=true;S.add(straw);const cap=new THREE.Mesh(new THREE.CircleGeometry(R*.78,20),new THREE.MeshBasicMaterial({color:0x0c0b0a}));cap.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax);cap.position.copy(o).addScaledVector(ax,len-.16);S.add(cap);
 const P=[],Q=[],L=new Float32Array(M-1).fill(F),wet=new Float32Array(M),bend=new Float32Array(M);let on=true,hold=null,time=0,crawl=0;const t1=i=>i*F;for(let i=0;i<M;i++){P.push(o.clone().addScaledVector(ax,t1(i)));Q.push(P[i].clone());}const t=new Float32Array(M).map((_,i)=>t1(i));
 const RG=(M-1)*SUB+1,g=new THREE.BufferGeometry(),pos=new Float32Array(RG*(RAD+1)*3),col=new Float32Array(RG*(RAD+1)*3),id=[];for(let i=0;i<RG-1;i++)for(let j=0;j<RAD;j++){const a=i*(RAD+1)+j,b=a+RAD+1;id.push(a,a+1,b,a+1,b+1,b);}g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(id);
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide}));mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;S.add(mesh);
 const jt=new Float32Array(RG*(RAD+1)).map(()=>rnd(-1,1)),cv=[],T=new THREE.Vector3(),B=new THREE.Vector3(),Up=new THREE.Vector3(0,1,0),q=new THREE.Vector3();
 const near=(p,r)=>{let b=-1,bd=r;for(let i=0;i<M;i++){const d=Math.hypot(P[i].x-p.x,P[i].z-p.z);if(d<bd){bd=d;b=i;}}return b;};
 const api={get on(){return on},get wet(){return wet.reduce((a,b)=>a+b,0)/M},P,L,near,
  grab(p){const i=near(p,1.0);if(i<0)return null;hold={i,p:p.clone(),s:t[i]-(p.x-o.x)*ax.x-(p.z-o.z)*ax.z};return hold;},move(h,p){h.p.copy(p);},drop(){hold=null;},
  drip(p){const i=near(p,1.3);if(i<0||on)return false;for(let j=0;j<M;j++){const d=Math.abs(j-i);wet[j]=Math.min(1,wet[j]+Math.exp(-d*d/70)*1.1);}crawl=4.5;return true;},
  step(dt){time+=dt;if(on){if(hold){let g=(hold.p.x-o.x)*ax.x+(hold.p.z-o.z)*ax.z+hold.s;const i=hold.i,d=Math.max(-1.1,Math.min(1.1,g-t[i]))*.6;t[i]+=d;
     for(let j=i+1;j<M;j++){if(t[j]-t[j-1]<MIN)t[j]=t[j-1]+MIN;if(t[j]-t[j-1]>F)t[j]=t[j-1]+F;}for(let j=i-1;j>=0;j--){if(t[j+1]-t[j]<MIN)t[j]=t[j+1]-MIN;if(t[j+1]-t[j]>F)t[j]=t[j+1]-F;}}
    for(let i=0;i<M;i++)P[i].copy(o).addScaledVector(ax,t[i]);if(t[0]>len-2.9||t[M-1]<2.7){on=false;hold=null;for(let i=0;i<M;i++){if(i)L[i-1]=t[i]-t[i-1];P[i].x+=ax.z*-1.3-ax.x*(t[0]>1?1.2:-1.2);P[i].z+=ax.x*1.3;P[i].y=.4;Q[i].copy(P[i]);}}return;}
   crawl=Math.max(0,crawl-dt);const wr=Math.min(1,crawl);
   for(let i=0;i<M;i++){const v=q.copy(P[i]).sub(Q[i]).multiplyScalar(.86);if(v.length()>.6)v.setLength(.6);Q[i].copy(P[i]);P[i].add(v);P[i].y-=60*dt*dt;}
   // soaked pleats let go, not all at once
   if(wr>0)for(let i=0;i<M-1;i++){const w=(wet[i]+wet[i+1])/2;if(w>.1&&L[i]<F*.86)L[i]+=dt*w*.05*(1+.9*Math.sin(time*5+i*.45))*wr;}
   if(hold){const h=P[hold.i];h.x+=(hold.p.x-h.x)*.5;h.z+=(hold.p.z-h.z)*.5;h.y+=(1.0-h.y)*.3;}
   for(let it=0;it<14;it++){for(let i=0;i<M-1;i++){const a=P[i],b=P[i+1],d=q.copy(b).sub(a),l=d.length()||1e-6;const wa=hold&&hold.i===i?0:1,wb=hold&&hold.i===i+1?0:1,c=(l-L[i])/l/(wa+wb);a.addScaledVector(d,c*wa);b.addScaledVector(d,-c*wb);if(it===0&&l>L[i]*1.015)L[i]=Math.min(F,L[i]+(l-L[i])*.12);}
    for(let i=1;i<M-1;i++){const a=P[i-1],b=P[i],c=P[i+1];T.copy(c).sub(a);const l=T.length()||1;T.multiplyScalar(1/l);B.crossVectors(Up,T);const m=q.copy(a).add(c).multiplyScalar(.5);const k=(q.copy(b).sub(m)).dot(B);if(it===0){bend[i]+=(k-bend[i])*.05;}const tg=bend[i]+(wr>0?wet[i]*wr*.012*Math.sin(time*4.4-i*.33):0),e=(tg-k)*.42;if(!(hold&&hold.i===i))b.addScaledVector(B,e);a.addScaledVector(B,-e*.5);c.addScaledVector(B,-e*.5);}}
   for(let i=0;i<M;i++){const p=P[i],f=.2+.10*(1-Math.min(1,(L[Math.min(i,M-2)])/F))+(wr>0?wet[i]*wr*.10*Math.max(0,Math.sin(time*5.1-i*.4)):0);if(p.y<f){p.y=f;const dx=p.x-Q[i].x,dz=p.z-Q[i].z,s=Math.hypot(dx,dz)<.012?1:.5;Q[i].x+=dx*s;Q[i].z+=dz*s;Q[i].y=f;}}},
  draw(){for(let r=0;r<RG;r++){const i=Math.min(M-2,Math.floor(r/SUB)),f=r/SUB-i,a=P[i],b=P[i+1],pa=P[Math.max(0,i-1)],pb=P[Math.min(M-1,i+2)];T.copy(b).sub(a).multiplyScalar(2).add(q.copy(b).sub(pa).multiplyScalar(.5*(1-f))).add(q.copy(pb).sub(a).multiplyScalar(.5*f)).normalize();B.crossVectors(Up,T).normalize();const n=q.crossVectors(T,B).normalize(),nx=n.x,ny=n.y,nz=n.z,cx=a.x+(b.x-a.x)*f,cy=a.y+(b.y-a.y)*f,cz=a.z+(b.z-a.z)*f,s=L?(on?t[i+1]-t[i]:L[i])/F:1,pl=(1-s)*.17,fl=on?1:.55+.3*(1-s),w=wet[i]+(wet[i+1]-wet[i])*f;
     for(let j=0;j<=RAD;j++){const k=r*(RAD+1)+j,h=j/RAD*Math.PI*2,zig=(r%2?1:-1)*pl*(1+.45*jt[(r>>1)*(RAD+1)+j%RAD]),cr=.012*jt[k],rr=R*(1-w*.1)+zig+cr,c=Math.cos(h)*rr*(on?1:1.12),v=Math.sin(h)*rr*fl;pos[k*3]=cx+B.x*c+nx*v;pos[k*3+1]=Math.max(.02,cy+B.y*c+ny*v);pos[k*3+2]=cz+B.z*c+nz*v;const e=(.93+.05*jt[k%777])*(1-w*.30)*(r%2?1:1-pl*2.2);col[k*3]=e;col[k*3+1]=e*.985;col[k*3+2]=e*.95;}}
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;g.computeVertexNormals();},
  dispose(){S.remove(mesh,straw,cap);g.dispose();}};return api;}
