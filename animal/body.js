// A lump of flesh that remembers how it was pulled: thick strings of radii melted together, meshed again every time you touch it.
import * as THREE from 'three';
// ?bones: a skeleton under the skin, and a thumb to press it with. Put away for now
export const PLAIN=!(typeof location!=='undefined'&&new URLSearchParams(location.search).has('bones'));
export const NL=5;                               // joints in a limb
const S2=1.7*1.7,ISO=(1-1/S2)**2,LO=[-2.3,-2.1,-1.7],MAXV=42000,MAXI=250000;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t2+(3*b-a-3*c+d)*t3);};
/* chain: {p:[[x,y,z]…], r:[…], mir:index|-1} */
export function makeBody(H=.034){const DIM=H===.034?[136,124,101]:[4.6,4.2,3.4].map(v=>Math.ceil(v/H)+1);
 const F=new Float32Array(DIM[0]*DIM[1]*DIM[2]),nx=DIM[0],nxy=DIM[0]*DIM[1],chains=[],hitS=[0,0];
 const pos=new Float32Array(MAXV*3),nor=new Float32Array(MAXV*3),col=new Float32Array(MAXV*3),fur=new Float32Array(MAXV),si=new Uint16Array(MAXV*4),sw=new Float32Array(MAXV*4),idx=new Uint32Array(MAXI),cellV=new Int32Array(F.length).fill(-1),an=new Float32Array(MAXV*3),lift=new Float32Array(MAXV),wB=new Float32Array(MAXV*4),wL=new Int16Array(MAXV),dents=[];
 const g=new THREE.BufferGeometry(),at=(n,a,s)=>{const b=new THREE.BufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b;};
 const A={p:at('position',pos,3),n:at('normal',nor,3),c:at('color',col,3),f:at('fur',fur,1),i:at('skinIndex',si,4),w:at('skinWeight',sw,4),b:at('an',an,3)};g.setIndex(new THREE.BufferAttribute(idx,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),4);
 // resample a chain into short segments
 const seg=c=>{const n=c.p.length,M=c.body?3:3,o=[];for(let i=0;i<n-1;i++){const a=c.p[Math.max(0,i-1)],b=c.p[i],d=c.p[i+1],e=c.p[Math.min(n-1,i+2)];for(let k=0;k<M;k++){const t=k/M;o.push([cr(a[0],b[0],d[0],e[0],t),cr(a[1],b[1],d[1],e[1],t),cr(a[2],b[2],d[2],e[2],t),c.r[i]+(c.r[i+1]-c.r[i])*t]);}}o.push([...c.p[n-1],c.r[n-1]]);
  const m=o.length-1,f=new Float32Array(m*8);let bb=[9,9,9,-9,-9,-9];for(let i=0;i<m;i++){const a=o[i],b=o[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];f.set([a[0],a[1],a[2],dx,dy,dz,a[3],b[3]-a[3]],i*8);}for(const q of o)for(let k=0;k<3;k++){bb[k]=Math.min(bb[k],q[k]-q[3]*1.7);bb[k+3]=Math.max(bb[k+3],q[k]+q[3]*1.7);}c.f=f;c.m=m;c.bb=bb;return c;};
 // closeness 0..1 of a point to a chain; T holds where along it
 let T=0;const near=(c,x,y,z)=>{const f=c.f;let b=1e9;for(let i=0,o=0;i<c.m;i++,o+=8){const px=x-f[o],py=y-f[o+1],pz=z-f[o+2],dx=f[o+3],dy=f[o+4],dz=f[o+5];let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz+1e-9);t=t<0?0:t>1?1:t;const ex=px-dx*t,ey=py-dy*t,ez=pz-dz*t,r=f[o+6]+f[o+7]*t,q=(ex*ex+ey*ey+ez*ez)/(r*r);if(q<b){b=q;T=(i+t)/c.m;}}if(b>=S2)return 0;const k=1-b/S2;return k*k;};
 const stamp=(c,s)=>{const b=c.bb,a=[0,1,2].map(k=>cl(Math.floor((b[k]-LO[k])/H),1,DIM[k]-2)),e=[0,1,2].map(k=>cl(Math.ceil((b[k+3]-LO[k])/H),1,DIM[k]-2));for(let k=a[2];k<=e[2];k++)for(let j=a[1];j<=e[1];j++){let o=k*nxy+j*nx+a[0];const y=LO[1]+j*H,z=LO[2]+k*H;for(let i=a[0];i<=e[0];i++,o++){const v=near(c,LO[0]+i*H,y,z);if(v)F[o]+=s*v;}}};
 const smp=(x,y,z)=>{const a=(x-LO[0])/H,b=(y-LO[1])/H,c=(z-LO[2])/H;if(a<1||b<1||c<1||a>DIM[0]-3||b>DIM[1]-3||c>DIM[2]-3)return 0;const i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k,o=k*nxy+j*nx+i,L=(p,q,t)=>p+(q-p)*t;return L(L(L(F[o],F[o+1],u),L(F[o+nx],F[o+nx+1],u),v),L(L(F[o+nxy],F[o+nxy+1],u),L(F[o+nxy+nx],F[o+nxy+nx+1],u),v),w);};
 const N3=[0,0,0],grad=(x,y,z)=>{const e=H*.9;let a=smp(x-e,y,z)-smp(x+e,y,z),b=smp(x,y-e,z)-smp(x,y+e,z),c=smp(x,y,z-e)-smp(x,y,z+e);const l=Math.hypot(a,b,c)||1;N3[0]=a/l;N3[1]=b/l;N3[2]=c/l;return l/(2*e);};
 let nv=0,ni=0,bb=[0,0,0,0,0,0],lowY=0;
 const mesh=()=>{bb=[9,9,9,-9,-9,-9];for(const c of chains)for(let k=0;k<3;k++){bb[k]=Math.min(bb[k],c.bb[k]);bb[k+3]=Math.max(bb[k+3],c.bb[k+3]);}
  const a=[0,1,2].map(k=>cl(Math.floor((bb[k]-LO[k])/H)-1,1,DIM[k]-3)),e=[0,1,2].map(k=>cl(Math.ceil((bb[k+3]-LO[k])/H)+1,1,DIM[k]-3));nv=ni=0;lowY=9;const C=new Float32Array(8),of=[0,1,nx,nx+1,nxy,nxy+1,nxy+nx,nxy+nx+1],E=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
  for(let k=a[2];k<=e[2];k++)for(let j=a[1];j<=e[1];j++){let o=k*nxy+j*nx+a[0];for(let i=a[0];i<=e[0];i++,o++){let m=0;for(let q=0;q<8;q++){C[q]=F[o+of[q]];if(C[q]>ISO)m|=1<<q;}if(m===0||m===255){cellV[o]=-1;continue;}if(nv>=MAXV-1){cellV[o]=-1;continue;}
   let x=0,y=0,z=0,c=0;for(let q=0;q<24;q+=2){const p=E[q],r=E[q+1];if(((m>>p)&1)===((m>>r)&1))continue;const t=(ISO-C[p])/(C[r]-C[p]);x+=(p&1)+((r&1)-(p&1))*t;y+=((p>>1)&1)+(((r>>1)&1)-((p>>1)&1))*t;z+=(p>>2)+((r>>2)-(p>>2))*t;c++;}
   x=LO[0]+(i+x/c)*H;y=LO[1]+(j+y/c)*H;z=LO[2]+(k+z/c)*H;const s=grad(x,y,z),d=cl((smp(x,y,z)-ISO)/(s+1e-3),-H*.5,H*.5);x+=N3[0]*d;y+=N3[1]*d;z+=N3[2]*d;pos[nv*3]=x;pos[nv*3+1]=y;pos[nv*3+2]=z;nor[nv*3]=N3[0];nor[nv*3+1]=N3[1];nor[nv*3+2]=N3[2];if(y<lowY)lowY=y;cellV[o]=nv++;
   for(let ax=0;ax<3;ax++){const st=ax===0?1:ax===1?nx:nxy,u=ax===0?nx:ax===1?nxy:1,v=ax===0?nxy:ax===1?1:nx,q=o;const f0=C[0]>ISO,f1=F[o+st]>ISO;if(f0===f1)continue;const A0=cellV[q],B0=cellV[q-u],C0=cellV[q-u-v],D0=cellV[q-v];if(A0<0||B0<0||C0<0||D0<0||ni>MAXI-7)continue;if(f0)idx.set([A0,B0,C0,A0,C0,D0],ni);else idx.set([A0,C0,B0,A0,D0,C0],ni);ni+=6;}}}
  for(let k=ni;k<ni+3&&k<MAXI;k++)idx[k]=0;};
 const weigh=()=>{for(let v=0;v<nv;v++){const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],o=v*4;let gb=0,gt=0,bl=0,li=-1,lt=0;for(let i=0;i<chains.length;i++){const c=chains[i],b=c.bb;if(x<b[0]||y<b[1]||z<b[2]||x>b[3]||y>b[4]||z>b[5])continue;const q=near(c,x,y,z);if(i===0){gb=q;gt=T;}else if(q>bl){bl=q;li=i;lt=T;}}wB[o]=gb;wB[o+1]=gt;wB[o+2]=bl;wB[o+3]=lt;wL[v]=li;
   if(li<0||bl<=0){si[o]=si[o+1]=si[o+2]=0;sw[o]=1;sw[o+1]=sw[o+2]=sw[o+3]=0;continue;}let wl=bl/(bl+gb*1.2);wl=wl*wl*(3-2*wl);const s=lt*(NL-1),k=Math.min(NL-2,s|0),f=s-k,b0=1+(li-1)*(NL-1)+k;let w1=0,b1=b0;if(f>.6&&k<NL-2){w1=(f-.6)/.8;b1=b0+1;}else if(f<.4&&k>0){w1=(.4-f)/.8;b1=b0-1;}si[o]=0;si[o+1]=b0;si[o+2]=b1;si[o+3]=0;sw[o]=1-wl;sw[o+1]=wl*(1-w1);sw[o+2]=wl*w1;sw[o+3]=0;}};
 // ---- what is under the skin. Every string has a skeleton in it, and it shows where the flesh is thin.
 const ss=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);},G=(x,c,w)=>{x=(x-c)/w;return x*x>9?0:Math.exp(-x*x);},cen=[0,0,0,0],on=(c,t)=>{const i=Math.min(c.m-1,t*c.m|0),q=t*c.m-i,f=c.f,o=i*8;cen[0]=f[o]+f[o+3]*q;cen[1]=f[o+1]+f[o+4]*q;cen[2]=f[o+2]+f[o+5]*q;cen[3]=f[o+6]+f[o+7]*q;cen[4]=f[o+3];cen[5]=f[o+4];cen[6]=f[o+5];};
 const kin=c=>{let L=0;for(let i=1;i<c.p.length;i++)L+=Math.hypot(c.p[i][0]-c.p[i-1][0],c.p[i][1]-c.p[i-1][1],c.p[i][2]-c.p[i-1][2]);c.len=L;if(c.body)return;const e=c.p[c.p.length-1],a=c.p[0],q=c.r,mid=(q[1]+q[2]+q[3])/3;c.leg=ss(.10,-.12,e[1]-a[1])*ss(.30,.17,mid)*ss(1.5,3,L/mid);c.head=ss(.95,1.35,q[3]/Math.min(q[1],q[2]))*ss(.2,.3,q[3]);c.tail=(1-c.leg)*(1-c.head)*ss(.17,.09,mid);};
 // out: how far the skin is pushed, bone right under it, meat right under it
 const Q=[0,0,0],bodyB=(c,t,x,y,z)=>{on(c,t);let ax=cen[4],ay=cen[5],az=cen[6],l=Math.hypot(ax,ay,az)||1;ax/=l;ay/=l;let ux=-ay*ax,uy=1-ay*ay,uz=-ay*az/l;l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;let ex=x-cen[0],ey=y-cen[1],ez=z-cen[2];const k=ex*ax+ey*ay;ex-=ax*k;ey-=ay*k;l=Math.hypot(ex,ey,ez)||1;const r=cen[3],up=(ex*ux+ey*uy+ez*uz)/l,th=Math.acos(up<-1?-1:up>1?1:up),u=t*c.len+Math.max(-r,Math.min(r,k)),thin=1-.88*ss(.36,.56,r),f=u/c.len,end=ss(-.42,-.05,f)*ss(1.4,1.08,f);
  // the row of the back, a valley either side
  const bead=.55+.45*Math.cos(u*2*Math.PI/.115+.5*Math.sin(u*9)),ir=.65+.35*Math.sin(u*7.3+1);let d=(.024*G(th,0,.15)*(.72+.28*bead)*ir-.016*G(th,.42,.18))*end,b=G(th,0,.13)*(.35+.65*bead)*end*.7*ir,m=G(th,.50,.24)*end*.5;
  // ribs, leaning back as they go down
  const w=ss(.55,.95,th)*ss(2.15,1.45,th)*ss(.36,.58,f)*ss(1.05,.84,f)*(.55+.45*Math.sin(u*8.7+th*2.1)),ph=(u+.17*th+.018*Math.sin(u*11+th*3))*2*Math.PI/.135,rb=.5+.5*Math.cos(ph),rr=rb*rb*(3-2*rb);d+=w*(.023*rr-.014)*(H<.04?1:.5);b+=w*rr*.65;m+=w*(1-rr)*.45;
  // keel, hips, shoulder blades, the tuck behind the ribs
  const vt=Math.PI-th;d+=.040*G(vt,0,.20)*ss(.42,.75,f)*ss(1.25,1.0,f);b+=.8*G(vt,0,.15)*ss(.42,.75,f)*ss(1.25,1.0,f);
  const hip=G(f,.02,.13)*G(th,.80,.24);d+=.050*hip;b+=hip;const bl=G(f,.93,.17)*G(th,.86,.36);d+=.034*bl;b+=bl*.55;d-=.050*G(f,.22,.17)*ss(.9,1.7,th);m+=.5*G(f,.72,.25)*G(th,2.3,.4);
  Q[0]=d*thin;Q[1]=b*thin;Q[2]=m;};
 const limbB=(c,t,x,y,z)=>{on(c,t);const l0=Math.hypot(cen[4],cen[5],cen[6])||1,ax=cen[4]/l0,ay=cen[5]/l0,az=cen[6]/l0;let ex=x-cen[0],ey=y-cen[1],ez=z-cen[2];const k=ex*ax+ey*ay+ez*az;ex-=ax*k;ey-=ay*k;ez-=az*k;const l=Math.hypot(ex,ey,ez)||1,r=cen[3];let d=0,b=0,m=0;
  if(c.leg>0){const fr=ex/l,sd=Math.abs(ez/l),g=c.leg;
   // drumstick, knee, shin, hock
   d+=g*r*(.34*G(t,.24,.16)*(.75-.35*fr)-.25*G(t,.67,.14)+.20*G(t,.485,.055)*(.45+.65*fr)+.13*G(t,.865,.05)*(.7+.4*sd)-.06*G(t,.41,.05));b+=g*(G(t,.485,.05)*ss(-.2,.8,fr)+G(t,.865,.05)*.9);m+=g*G(t,.26,.16)*.9;
   const s=ss(.52,.58,t)*ss(.85,.79,t);d+=g*r*s*(.16*G(1-fr,0,.16)+.12*G(1+fr,0,.10)-.10*G(fr+.45,0,.25));b+=g*s*G(1-fr,0,.22)*.9;}
  if(c.tail>0){const w=.5+.5*Math.cos(t*c.len*2*Math.PI/.10),g=c.tail*ss(.08,.2,t);d+=g*r*(.11*w-.06);b+=g*w*.45;}
  if(c.head>0){const g=c.head,n=ss(.12,.25,t)*ss(.72,.55,t),up=ey/l,sd=Math.abs(ez/l);
   // cords of the neck, its knuckles behind, then brow, cheekbone, jaw
   const bd=.5+.5*Math.cos(t*c.len*2*Math.PI/.11),bk=G(1-(-ex*.6+ey*.8)/l,0,.10);d+=g*n*(.030*G(sd,.80,.12)-.018*G(sd,.45,.14)+.026*bk*bd);b+=g*n*bk*bd*.7;m+=g*n*G(sd,.8,.16)*.7;
   const h=ss(.70,.82,t);d+=g*h*r*(.075*G(up,.58,.16)*ss(.95,.5,sd)-.050*G(up,-.10,.16)*ss(.4,.8,sd)+.050*G(up,-.42,.13)*ss(.3,.7,sd));b+=g*h*(.5*G(up,.70,.2)+.45*G(up,-.42,.14)*ss(.3,.7,sd));}
  Q[0]=d;Q[1]=b;Q[2]=m;};
 const flesh=()=>{if(PLAIN){an.fill(0,0,nv*3);return;}for(const c of chains)kin(c);for(let v=0;v<nv;v++){const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2];const gb=wB[v*4],gt=wB[v*4+1],bl=wB[v*4+2],lt=wB[v*4+3],li=wL[v];
   let wl=bl/(bl+gb*1.2+1e-6);wl=wl*wl*(3-2*wl);let d=0,b=0,m=0;if(wl<.98&&gb>0){bodyB(chains[0],gt,x,y,z);const w=(1-wl)*(1-wl*.6);d=Q[0]*w;b=Q[1]*w;m=Q[2]*(1-wl);}if(li>0&&wl>.02){limbB(chains[li],lt,x,y,z);d+=Q[0]*wl;b+=Q[1]*wl;m+=Q[2]*wl;}lift[v]=d;an[v*3]=b<0?0:b>1?1:b;an[v*3+1]=m<0?0:m>1?1:m;an[v*3+2]=0;}
  // thumbprints: the flesh goes in, and has to go somewhere, so it comes up round the edge
  const D=dents.filter(q=>chains[q.c]);if(D.length){for(const q of D){const s=api.spot(q.c,q.t,V.set(...q.d));q.x=s.x;q.y=s.y;q.z=s.z;}
   for(let v=0,o=0;v<nv;v++,o+=3){let a=0,b=0;for(const q of D){const dx=pos[o]-q.x,dy=pos[o+1]-q.y,dz=pos[o+2]-q.z,e=(dx*dx+dy*dy+dz*dz)/(q.r*q.r);if(e>5.5)continue;const g=q.k*Math.exp(-e*1.5),u=Math.sqrt(e)-1.45,h=q.k*.24*Math.exp(-u*u*7);a+=g*g*g*g;b=h>b?h:b;}if(a>0){a=Math.sqrt(Math.sqrt(a));lift[v]+=b*(1-Math.min(1,a*14))-a;an[o+2]=Math.min(1,a*8);an[o]*=1-Math.min(.8,a*5);}}}
  for(let v=0,o=0;v<nv;v++,o+=3){const d=lift[v];pos[o]+=nor[o]*d;pos[o+1]+=nor[o+1]*d;pos[o+2]+=nor[o+2]*d;}
  // the new lie of the skin
  nor.fill(0,0,nv*3);for(let i=0;i<ni;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ax=pos[b]-pos[a],ay=pos[b+1]-pos[a+1],az=pos[b+2]-pos[a+2],bx=pos[c]-pos[a],by=pos[c+1]-pos[a+1],bz=pos[c+2]-pos[a+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;for(const q of[a,b,c]){nor[q]+=x;nor[q+1]+=y;nor[q+2]+=z;}}
  for(let o=0;o<nv*3;o+=3){const l=Math.hypot(nor[o],nor[o+1],nor[o+2])||1;nor[o]/=l;nor[o+1]/=l;nor[o+2]/=l;}};
 const V=new THREE.Vector3();
 const api={g,chains,dents,A,ISO,near,smp,get T(){return T},get nv(){return nv},get lowY(){return lowY},get bb(){return bb},pos,nor,col,fur,seg,
  rebuild(){F.fill(0);for(const c of chains){seg(c);stamp(c,1);}api.finish();},
  // only the strings that moved
  update(list,edit){for(const c of list)stamp(c,-1);edit();for(const c of list){seg(c);stamp(c,1);}api.finish();},
  finish(){mesh();weigh();flesh();api.paint&&api.paint(nv,pos,nor,col,fur);for(const k in A)A[k].needsUpdate=true;g.index.needsUpdate=true;g.setDrawRange(0,ni);api.changed&&api.changed();},
  recolor(){api.paint(nv,pos,nor,col,fur);A.c.needsUpdate=A.f.needsUpdate=true;},
  grad(x,y,z){grad(x,y,z);return [...N3];},
  ray(o,d,max=12){let t=0,p=0;for(;t<max;t+=.03){const v=smp(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t);if(v>ISO){let a=t-.03,b=t;for(let i=0;i<7;i++){const m=(a+b)/2;smp(o.x+d.x*m,o.y+d.y*m,o.z+d.z*m)>ISO?b=m:a=m;}const x=o.x+d.x*b,y=o.y+d.y*b,z=o.z+d.z*b;return {p:new THREE.Vector3(x,y,z),n:new THREE.Vector3(...api.grad(x,y,z)),...api.who(x,y,z),t:b};}}return null;},
  who(x,y,z){let b=0,c=0,t=0;chains.forEach((h,i)=>{const q=near(h,x,y,z)*(i?1.25:1);if(q>b){b=q;c=i;t=T;}});return {c,at:t};},
  // a spot on the skin, found again from inside after the flesh has moved
  spot(c,t,dir){const h=chains[c],n=h.p.length,s=t*(n-1),k=Math.min(n-2,s|0),f=s-k,a=h.p[k],b=h.p[k+1],o=new THREE.Vector3(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f);let q=0;while(q<2.4&&smp(o.x+dir.x*q,o.y+dir.y*q,o.z+dir.z*q)>ISO)q+=.012;return o.addScaledVector(dir,q);},
  // how deep a thumb has gone just here
  sink(x,y,z){let a=0;for(const q of dents){if(q.x===undefined)continue;const e=((x-q.x)**2+(y-q.y)**2+(z-q.z)**2)/(q.r*q.r);if(e<5.5)a=Math.max(a,q.k*Math.exp(-e*1.5));}return a;},
  mid(c,t){const h=chains[c],n=h.p.length,s=t*(n-1),k=Math.min(n-2,s|0),f=s-k,a=h.p[k],b=h.p[k+1];return new THREE.Vector3(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f);}
 };return api;}
// any small solid given as a signed distance, once
export function solid(f,lo,hi,h){const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/h)+2),D=new Float32Array(n[0]*n[1]*n[2]),nx=n[0],nxy=n[0]*n[1];for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<nx;i++)D[k*nxy+j*nx+i]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);const P=[],I=[],C=new Int32Array(D.length).fill(-1),E=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],of=[0,1,nx,nx+1,nxy,nxy+1,nxy+nx,nxy+nx+1];
 for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<nx-1;i++){const o=k*nxy+j*nx+i;let m=0;for(let q=0;q<8;q++)if(D[o+of[q]]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,c=0;for(let q=0;q<24;q+=2){const p=E[q],r=E[q+1];if(((m>>p)&1)===((m>>r)&1))continue;const a=D[o+of[p]],t=a/(a-D[o+of[r]]);x+=(p&1)+((r&1)-(p&1))*t;y+=((p>>1)&1)+(((r>>1)&1)-((p>>1)&1))*t;z+=(p>>2)+((r>>2)-(p>>2))*t;c++;}C[o]=P.length/3;P.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h);
  if(i&&j&&k)for(let ax=0;ax<3;ax++){const st=ax===0?1:ax===1?nx:nxy,u=ax===0?nx:ax===1?nxy:1,v=ax===0?nxy:ax===1?1:nx,a=D[o]<0,b=D[o+st]<0;if(a===b)continue;const q=[C[o],C[o-u],C[o-u-v],C[o-v]];if(Math.min(...q)<0)continue;a?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g;}
