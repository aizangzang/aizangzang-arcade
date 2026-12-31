// A handful of flesh. Grains that hold on to their neighbours, remember for a moment where they were,
// and then forget: pushed quickly it springs back, pushed slowly it stays.
export const S=.072;                                     // how far apart the grains like to be
const B0=1.55*S,BR=2.25*S,DIM=74,H=.045,LO=-DIM*H/2;
export class Dough{
 constructor(rnd=Math.random,a=[.62,.45,.47]){const P=[];for(let x=-a[0];x<=a[0];x+=S)for(let y=-a[1];y<=a[1];y+=S)for(let z=-a[2];z<=a[2];z+=S){const q=(x/a[0])**2+(y/a[1])**2+(z/a[2])**2;if(q<1)P.push(x+(rnd()-.5)*S*.3+.05*Math.sin(y*6),y+(rnd()-.5)*S*.3+.06*Math.sin(x*4+1),z+(rnd()-.5)*S*.3);}
  const n=this.n=P.length/3;this.x=Float32Array.from(P);this.v=new Float32Array(n*3);this.p=new Float32Array(n*3);this.m=Float32Array.from(P);this.heat=new Float32Array(n);
  this.cap=n*18;this.a=new Uint16Array(this.cap);this.b=new Uint16Array(this.cap);this.L=new Float32Array(this.cap);this.ns=0;this.deg=new Uint8Array(n);this.key=new Set();this.T=1<<13;this.head=new Int32Array(this.T);this.next=new Int32Array(n);
  this.pairs(B0,(i,j,d)=>this.bond(i,j,d));this.f=null;this.tick=0;this.com=[0,0,0];
  this.D=new Float32Array(DIM**3);this.E=new Float32Array(DIM**3);this.G=[0,1,2,3].map(()=>new Float32Array(DIM**3));this.C=new Int32Array(DIM**3);const V=60000;this.g={pos:new Float32Array(V*3),nor:new Float32Array(V*3),mp:new Float32Array(V*3),ex:new Float32Array(V*2),idx:new Uint32Array(V*6),nv:0,ni:0};}
 bond(i,j,d){if(this.ns>=this.cap||this.deg[i]>30||this.deg[j]>30)return;const k=i<j?i*65536+j:j*65536+i;if(this.key.has(k))return;this.key.add(k);const s=this.ns++;this.a[s]=i;this.b[s]=j;this.L[s]=d;this.deg[i]++;this.deg[j]++;}
 cell(x,y,z){return((Math.floor(x/B0)*73856093)^(Math.floor(y/B0)*19349663)^(Math.floor(z/B0)*83492791))&(this.T-1);}
 pairs(R,f){const {x,n,head,next}=this;head.fill(-1);for(let i=0;i<n;i++){const c=this.cell(x[i*3],x[i*3+1],x[i*3+2]);next[i]=head[c];head[c]=i;}const R2=R*R,seen=[];for(let i=0;i<n;i++){const X=x[i*3],Y=x[i*3+1],Z=x[i*3+2],cx=Math.floor(X/B0),cy=Math.floor(Y/B0),cz=Math.floor(Z/B0);seen.length=0;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let w=-1;w<2;w++){const c=(((cx+u)*73856093)^((cy+v)*19349663)^((cz+w)*83492791))&(this.T-1);if(seen.includes(c))continue;seen.push(c);for(let j=head[c];j>=0;j=next[j]){if(j<=i)continue;const dx=x[j*3]-X,dy=x[j*3+1]-Y,dz=x[j*3+2]-Z,q=dx*dx+dy*dy+dz*dz;if(q<R2&&q>1e-10)f(i,j,Math.sqrt(q),dx,dy,dz);}}}}
 // ---- the hand. pinch: hold a piece and take it somewhere. knead: two fingers closing on it, over and over
 pinch(o,R=.25){const w=[],{x,n}=this;for(let i=0;i<n;i++){const d=Math.hypot(x[i*3]-o[0],x[i*3+1]-o[1],x[i*3+2]-o[2]);if(d<R){const q=1-(d/R)**2;w.push([i,q*q,x[i*3]-o[0],x[i*3+1]-o[1],x[i*3+2]-o[2]]);}}this.f={k:'pinch',w,o:[...o],at:[...o],R};return w.length;}
 move(p){if(this.f)this.f.at=[...p];}
 knead(o,side,into){this.f={k:'knead',o:[...o],s:side,d:into,t:0,R:.17};}
 let(){this.f=null;}
 step(dt=1/60){const {x,v,p,n,a,b,L,heat}=this,f=this.f,N3=n*3;const sub=2,h=dt/sub;this.tick++;
  if(f&&f.k==='knead'){f.t+=dt;}
  for(let s=0;s<sub;s++){for(let i=0;i<N3;i++){p[i]=x[i];x[i]+=v[i]*h;}
   if(f){const cx=f.k==='pinch'?f.at:f.o,R=f.R*1.9;
    // the other hand has the rest of it
    for(let i=0;i<n;i++){const d=Math.hypot(p[i*3]-cx[0],p[i*3+1]-cx[1],p[i*3+2]-cx[2]);if(d>R){const k=Math.min(.55,(d-R)*1.6);for(let c=0;c<3;c++)x[i*3+c]+=(p[i*3+c]-x[i*3+c])*k;}}
    if(f.k==='pinch')for(const [i,w,ox,oy,oz] of f.w){const k=.55*w,g=1-.18*w;x[i*3]+=(f.at[0]+ox*g-x[i*3])*k;x[i*3+1]+=(f.at[1]+oy*g-x[i*3+1])*k;x[i*3+2]+=(f.at[2]+oz*g-x[i*3+2])*k;heat[i]=Math.min(1,heat[i]+w*dt*.7);}
    else{const u=.5-.5*Math.cos(f.t*7.4),r=.165,wob=f.t*1.9,cs=Math.cos(wob*.55),sn=Math.sin(wob*.55);const up=[f.d[1]*f.s[2]-f.d[2]*f.s[1],f.d[2]*f.s[0]-f.d[0]*f.s[2],f.d[0]*f.s[1]-f.d[1]*f.s[0]];for(const sg of[-1,1]){const g=.355-.195*u,ax=[0,1,2].map(c=>(f.s[c]*cs+up[c]*sn)*sg*g+f.d[c]*(.06+.05*u));const qx=f.o[0]+ax[0],qy=f.o[1]+ax[1],qz=f.o[2]+ax[2];for(let i=0;i<n;i++){const dx=x[i*3]-qx,dy=x[i*3+1]-qy,dz=x[i*3+2]-qz,q=dx*dx+dy*dy+dz*dz;if(q<r*r){const d=Math.sqrt(q)+1e-6,k=(r-d)/d*.75;x[i*3]+=dx*k;x[i*3+1]+=dy*k;x[i*3+2]+=dz*k;heat[i]=Math.min(1,heat[i]+dt*1.6);}}}}}
   for(let it=0;it<3;it++)for(let q=0;q<this.ns;q++){const i=a[q]*3,j=b[q]*3,dx=x[j]-x[i],dy=x[j+1]-x[i+1],dz=x[j+2]-x[i+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-7,e=d-L[q],k=(e>0?.115:.19)*e/d;x[i]+=dx*k;x[i+1]+=dy*k;x[i+2]+=dz*k;x[j]-=dx*k;x[j+1]-=dy*k;x[j+2]-=dz*k;}
   if(s===0||f)this.pairs(S*1.12,(i,j,d,dx,dy,dz)=>{if(d<S*.86){const k=(S*.86-d)/d*.24;x[i*3]-=dx*k;x[i*3+1]-=dy*k;x[i*3+2]-=dz*k;x[j*3]+=dx*k;x[j*3+1]+=dy*k;x[j*3+2]+=dz*k;}if(s===0)this.bond(i,j,Math.max(d,S*.86));});
   const damp=Math.exp(-h*(f?7:4.2));let mx=0;for(let i=0;i<N3;i++){v[i]=(x[i]-p[i])/h*damp;if(v[i]>5)v[i]=5;else if(v[i]<-5)v[i]=-5;}}
  // forgetting
  const y=.055,cr=1-Math.exp(-dt*(f?5.5:1.3));for(let q=0;q<this.ns;q++){const i=a[q]*3,j=b[q]*3,d=Math.hypot(x[j]-x[i],x[j+1]-x[i+1],x[j+2]-x[i+2]),l=L[q],e=d-l;if(e>y*l)L[q]+=(e-y*l)*cr;else if(e<-y*l)L[q]=Math.max(S*.87,l+(e+y*l)*cr);
   if(d>(f&&f.k==='pinch'?BR*1.18:BR)){const A=a[q],B=b[q];this.key.delete(A<B?A*65536+B:B*65536+A);this.deg[A]--;this.deg[B]--;const z=--this.ns;a[q]=a[z];b[q]=b[z];L[q]=L[z];q--;}}
  // what is torn off wants to come back; the whole wants to be in the middle
  let c0=0,c1=0,c2=0;for(let i=0;i<n;i++){c0+=x[i*3];c1+=x[i*3+1];c2+=x[i*3+2];heat[i]*=1-dt*.55;}c0/=n;c1/=n;c2/=n;const g=f?0:.05;for(let i=0;i<n;i++){const few=this.deg[i]<5?.9:0;x[i*3]-=c0*g;x[i*3+1]-=c1*g;x[i*3+2]-=c2*g;if(few&&!f){v[i*3]-=(x[i*3]-c0)*few*dt*3;v[i*3+1]-=(x[i*3+1]-c1)*few*dt*3;v[i*3+2]-=(x[i*3+2]-c2)*few*dt*3;}for(let c=0;c<3;c++){const e=x[i*3+c];if(e>1.42)x[i*3+c]=1.42;else if(e<-1.42)x[i*3+c]=-1.42;}}
  this.com=[c0,c1,c2];if(!f)this.home(dt);}
 // a piece that came off crawls home and is taken in again
 home(dt){const {n,x,v,a,b}=this;if(this.tick%8===0){const u=this.un||(this.un=new Int32Array(n));for(let i=0;i<n;i++)u[i]=i;const F=i=>{while(u[i]!==i)i=u[i]=u[u[i]];return i;};for(let q=0;q<this.ns;q++){const i=F(a[q]),j=F(b[q]);if(i!==j)u[i]=j;}const c=new Map();for(let i=0;i<n;i++){const r=F(i);u[i]=r;c.set(r,(c.get(r)||0)+1);}let big=0,m=0;for(const [r,k] of c)if(k>m){m=k;big=r;}this.lost=[];for(const r of c.keys())if(r!==big){let bd=1e9,bi=0,bj=0;for(let i=0;i<n;i+=1){if(u[i]!==r)continue;for(let j=0;j<n;j+=5){if(u[j]!==big)continue;const d=(x[i*3]-x[j*3])**2+(x[i*3+1]-x[j*3+1])**2+(x[i*3+2]-x[j*3+2])**2;if(d<bd){bd=d;bi=i;bj=j;}}}const l=Math.sqrt(bd)||1;this.lost.push([r,(x[bj*3]-x[bi*3])/l,(x[bj*3+1]-x[bi*3+1])/l,(x[bj*3+2]-x[bi*3+2])/l]);}}
  if(this.lost)for(const [r,p,q,w] of this.lost)for(let i=0;i<n;i++)if(this.un[i]===r){v[i*3]+=p*dt*5;v[i*3+1]+=q*dt*5;v[i*3+2]+=w*dt*5;}}
 thick(p,n){let c=0,on=0;for(let t=0;t<1.4;t+=.03){const i=this.dens(p[0]-n[0]*t,p[1]-n[1]*t,p[2]-n[2]*t)>ISO;if(i){on=1;c+=.03;}else if(on||t>.35)break;}return Math.max(c,.2);}
 // ---- its skin
 dens(X,Y,Z){const x=(X-LO)/H,y=(Y-LO)/H,z=(Z-LO)/H,i=x|0,j=y|0,k=z|0;if(i<0||j<0||k<0||i>DIM-2||j>DIM-2||k>DIM-2)return 0;const u=x-i,v=y-j,w=z-k,o=(k*DIM+j)*DIM+i,D=this.D,A=DIM,B=DIM*DIM;return((D[o]*(1-u)+D[o+1]*u)*(1-v)+(D[o+A]*(1-u)+D[o+A+1]*u)*v)*(1-w)+((D[o+B]*(1-u)+D[o+B+1]*u)*(1-v)+(D[o+B+A]*(1-u)+D[o+B+A+1]*u)*v)*w;}
 grad(X,Y,Z){const e=.04,a=this.dens(X-e,Y,Z)-this.dens(X+e,Y,Z),b=this.dens(X,Y-e,Z)-this.dens(X,Y+e,Z),c=this.dens(X,Y,Z-e)-this.dens(X,Y,Z+e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l];}
 ray(o,d){let t=0,q=0;for(;t<9;t+=.03){q=this.dens(o[0]+d[0]*t,o[1]+d[1]*t,o[2]+d[2]*t);if(q>ISO){let a=t-.03,b=t;for(let i=0;i<7;i++){const m=(a+b)/2;this.dens(o[0]+d[0]*m,o[1]+d[1]*m,o[2]+d[2]*m)>ISO?b=m:a=m;}return[o[0]+d[0]*b,o[1]+d[1]*b,o[2]+d[2]*b];}}return null;}
 skin(){const {x,n,m,heat,D,E,G,C,g}=this,R=.150,R2=R*R,A=DIM,BB=DIM*DIM;const lo=[DIM,DIM,DIM],hi=[0,0,0];for(let i=0;i<n;i++)for(let c=0;c<3;c++){const q=(x[i*3+c]-LO)/H;if(q<lo[c])lo[c]=q;if(q>hi[c])hi[c]=q;}for(let c=0;c<3;c++){lo[c]=Math.max(1,(lo[c]|0)-6);hi[c]=Math.min(DIM-2,(hi[c]|0)+7);}
  const pl=this.box;if(pl)for(let k=pl[0][2]-1;k<=pl[1][2]+1;k++)for(let j=pl[0][1]-1;j<=pl[1][1]+1;j++){const o=(k*A+j)*A;D.fill(0,o+pl[0][0]-1,o+pl[1][0]+2);E.fill(0,o+pl[0][0]-1,o+pl[1][0]+2);for(const q of G)q.fill(0,o+pl[0][0]-1,o+pl[1][0]+2);}this.box=[lo,hi];
  const [g0,g1,g2,g3]=G;for(let i=0;i<n;i++){const X=x[i*3],Y=x[i*3+1],Z=x[i*3+2],a=m[i*3],b=m[i*3+1],c=m[i*3+2],q=heat[i],i0=Math.max(1,Math.ceil((X-R-LO)/H)),i1=Math.min(A-2,Math.floor((X+R-LO)/H)),j0=Math.max(1,Math.ceil((Y-R-LO)/H)),j1=Math.min(A-2,Math.floor((Y+R-LO)/H)),k0=Math.max(1,Math.ceil((Z-R-LO)/H)),k1=Math.min(A-2,Math.floor((Z+R-LO)/H));for(let k=k0;k<=k1;k++){const dz=LO+k*H-Z;for(let j=j0;j<=j1;j++){const dy=LO+j*H-Y,s=dz*dz+dy*dy;if(s>R2)continue;const o=(k*A+j)*A;for(let u=i0;u<=i1;u++){const dx=LO+u*H-X,d=s+dx*dx;if(d<R2){let w=1-d/R2;w*=w;E[o+u]+=w;g0[o+u]+=w*a;g1[o+u]+=w*b;g2[o+u]+=w*c;g3[o+u]+=w*q;}}}}}
  // smooth out the grains
  for(let k=lo[2];k<=hi[2];k++)for(let j=lo[1];j<=hi[1];j++){const o=(k*A+j)*A;for(let i=lo[0];i<=hi[0];i++){const q=o+i;D[q]=E[q]*.34+(E[q-1]+E[q+1]+E[q-A]+E[q+A]+E[q-BB]+E[q+BB])*.11;}}
  const {pos,nor,mp,ex,idx}=g;let nv=0,ni=0;for(let k=lo[2];k<hi[2];k++)for(let j=lo[1];j<hi[1];j++){const oo=(k*A+j)*A;for(let i=lo[0];i<hi[0];i++){const o=oo+i;let mk=0;for(let q=0;q<8;q++)if(D[o+OF[q]]>ISO)mk|=1<<q;C[o]=-1;if(mk===0||mk===255)continue;let X=0,Y=0,Z=0,c=0;for(let q=0;q<24;q+=2){const p=ED[q],r=ED[q+1];if(((mk>>p)&1)===((mk>>r)&1))continue;const a=D[o+OF[p]],t=(ISO-a)/(D[o+OF[r]]-a);X+=(p&1)+((r&1)-(p&1))*t;Y+=((p>>1)&1)+(((r>>1)&1)-((p>>1)&1))*t;Z+=(p>>2)+((r>>2)-(p>>2))*t;c++;}if(nv>=59990)continue;
    const V=nv*3,px=LO+(i+X/c)*H,py=LO+(j+Y/c)*H,pz=LO+(k+Z/c)*H,N=this.grad(px,py,pz);pos[V]=px;pos[V+1]=py;pos[V+2]=pz;nor[V]=N[0];nor[V+1]=N[1];nor[V+2]=N[2];let s=0,a=0,b=0,d=0,e=0;for(let q=0;q<8;q++){const r=o+OF[q];s+=E[r];a+=g0[r];b+=g1[r];d+=g2[r];e+=g3[r];}s=s||1;mp[V]=a/s;mp[V+1]=b/s;mp[V+2]=d/s;ex[nv*2]=e/s;const dp=this.dens(px-N[0]*.26,py-N[1]*.26,pz-N[2]*.26)/7;ex[nv*2+1]=1-Math.min(1,dp);C[o]=nv++;
    for(let ax=0;ax<3;ax++){const st=ax===0?1:ax===1?A:BB,u=ax===0?A:ax===1?BB:1,v=ax===0?BB:ax===1?1:A,p=D[o]>ISO,r=D[o+st]>ISO;if(p===r)continue;const q0=C[o],q1=C[o-u],q2=C[o-u-v],q3=C[o-v];if(q1<0||q2<0||q3<0)continue;if(p){idx[ni++]=q0;idx[ni++]=q1;idx[ni++]=q2;idx[ni++]=q0;idx[ni++]=q2;idx[ni++]=q3;}else{idx[ni++]=q0;idx[ni++]=q2;idx[ni++]=q1;idx[ni++]=q0;idx[ni++]=q3;idx[ni++]=q2;}}}}
  g.nv=nv;g.ni=ni;return g;}
}
export const ISO=1.35;const OF=[0,1,DIM,DIM+1,DIM*DIM,DIM*DIM+1,DIM*DIM+DIM,DIM*DIM+DIM+1],ED=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7];
