// A lump of flesh that remembers how it was pulled: thick strings of radii melted together, meshed again every time you touch it.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
export const NL=5;                               // joints in a limb
const S2=1.7*1.7,ISO=(1-1/S2)**2,LO=[-2.3,-2.1,-1.7],MAXI_=6;
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const cr=(a,b,c,d,t)=>{const t2=t*t,t3=t2*t;return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t2+(3*b-a-3*c+d)*t3);};
/* chain: {p:[[x,y,z]…], r:[…], mir:index|-1, par:the string it grows out of, pt:how far along it, fl:[how rolled out], fn:which way it was pressed, loop:its ends meet} */
export const keepC=c=>({body:c.body,p:c.p.map(q=>[...q]),r:[...c.r],mir:c.mir,par:c.par,pt:c.pt,fl:c.fl&&[...c.fl],fn:c.fn&&[...c.fn],loop:c.loop});
const WIDE=1.3,THIN=.05,wd=(r,f)=>r*(1+WIDE*f),th=(r,f)=>Math.max(THIN,r/(1+WIDE*f));
// half its size along one axis at one joint
export const ext=(c,k,ax)=>{const f=c.fl?c.fl[k]:0,r=c.r[k];if(!f)return r;const a=th(r,f);return a+(wd(r,f)-a)*Math.sqrt(1-c.fn[ax]**2);};
// 1 stands on it, 2 a toe of something that stands, 0 neither
export function stance(ch){const B=ch[0],low=Math.min(...B.p.map((p,i)=>p[1]-ext(B,i,1))),tip=c=>c.p[NL-1][1]-ext(c,NL-1,1),tl=Math.min(9,...ch.slice(1).map(tip)),G=ch.map((c,i)=>i>0&&tip(c)<low+.02&&tip(c)<tl+.55),fin=c=>c.fl&&c.fl[NL-1]>.6,any=ch.some((c,i)=>G[i]&&!fin(c)),g=ch.map((c,i)=>G[i]&&!(any&&fin(c))),o=[];ch.forEach((c,i)=>{let up=0;for(let p=c.par;p>0;p=ch[p].par)if(g[p])up=1;o.push(i&&g[i]?up?2:1:0);});return o;}
export function makeBody(H=.034,MAXV=42000,chains=[]){const MAXI=MAXV*MAXI_;const DIM=H===.034?[136,124,101]:[4.6,4.2,3.4].map(v=>Math.ceil(v/H)+1);
 const F=new Float32Array(DIM[0]*DIM[1]*DIM[2]),nx=DIM[0],nxy=DIM[0]*DIM[1],hitS=[0,0];
 const pos=new Float32Array(MAXV*3),nor=new Float32Array(MAXV*3),col=new Float32Array(MAXV*3),fur=new Float32Array(MAXV),si=new Uint16Array(MAXV*4),sw=new Float32Array(MAXV*4),idx=new Uint32Array(MAXI),cellV=new Int32Array(F.length).fill(-1),an=new Float32Array(MAXV),bare=new Float32Array(MAXV),LI=new Int16Array(MAXV),LT=new Float32Array(MAXV),LW=new Float32Array(MAXV),BT=new Float32Array(MAXV),BN=new Float32Array(MAXV),info=new Float32Array(MAXV*3),AV=new Float32Array(MAXV*3),AC=new Float32Array(MAXV),AT=new Float32Array(MAXV);
 const g=new THREE.BufferGeometry(),at=(n,a,s)=>{const b=new THREE.BufferAttribute(a,s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,b);return b;};
 const A={p:at('position',pos,3),n:at('normal',nor,3),c:at('color',col,3),f:at('fur',fur,1),i:at('skinIndex',si,4),w:at('skinWeight',sw,4),b:at('an',an,1),q:at('info',info,3)};g.setIndex(new THREE.BufferAttribute(idx,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),4);
 // resample a chain into short segments
 const G1=(x,m,w)=>Math.exp(-(((x-m)/w)**2));const seg=c=>{const n=c.p.length,M=c.body?3:5,o=[];for(let i=0;i<n-1;i++){const a=c.p[i?i-1:c.loop?n-2:0],b=c.p[i],d=c.p[i+1],e=c.p[i+2<n?i+2:c.loop?1:n-1];for(let k=0;k<M;k++){const t=k/M;o.push([cr(a[0],b[0],d[0],e[0],t),cr(a[1],b[1],d[1],e[1],t),cr(a[2],b[2],d[2],e[2],t),c.r[i]+(c.r[i+1]-c.r[i])*t,c.fl?c.fl[i]+(c.fl[i+1]-c.fl[i])*t:0]);}}o.push([...c.p[n-1],c.r[n-1],c.fl?c.fl[n-1]:0]);
  // a limb is not a pipe: thigh, knee, calf, the thin place over the ankle, and the meat hangs behind the bone
  if(!c.body){let L=0,ra=0;for(let i=1;i<o.length;i++){L+=Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1],o[i][2]-o[i-1][2]);ra+=o[i][3];}ra/=o.length-1;const T=c.ta=cl((L/ra-2.2)/5.5,0,1),d=[0,1,2].map(k=>c.p[n-1][k]-c.p[0][k]),l=Math.hypot(...d)||1;for(let k=0;k<3;k++)d[k]/=l;const S1=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};c.lg=S1(.25,-.25,d[1])*S1(.052,.085,ra);c.up=S1(.15,.6,d[1])*S1(.07,.10,ra);c.tl=1-S1(.052,.085,ra);let b=[-1+d[0]*d[0],d[0]*d[1],d[0]*d[2]],bl=Math.hypot(...b);if(bl<.2){b=[d[0]*d[1],-1+d[1]*d[1],d[1]*d[2]];bl=Math.hypot(...b)||1;}b=b.map(v=>v/bl);const P0=o.map(q=>[...q]);
   o.forEach((q,i)=>{const u=i/M*(4/(n-1)),K=T*c.lg*(1-Math.min(1,q[4]*2)),r=P0[i][3];q[3]=r*(1+K*(.24*G1(u,.95,.55)-.16*G1(u,1.62,.22)+.10*G1(u,2,.15)+.20*G1(u,2.42,.26)-.24*G1(u,2.88,.20)+.10*G1(u,3.16,.13)-.10*G1(u,3.5,.2)+.13*G1(u,3.95,.22)));const s=r*K*(.30*G1(u,.95,.5)+.34*G1(u,2.42,.25)-.17*G1(u,2,.16)-.10*G1(u,3.16,.13));for(let k=0;k<3;k++)q[k]+=b[k]*s;});c.bk=b;}

  const m=o.length-1,f=new Float32Array(m*8);let bb=[9,9,9,-9,-9,-9];for(let i=0;i<m;i++){const a=o[i],b=o[i+1],dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];f.set([a[0],a[1],a[2],dx,dy,dz,a[3],b[3]-a[3]],i*8);}const W=o.map(q=>wd(q[3],q[4])),A2=o.map(q=>th(q[3],q[4]));c.g=null;if(c.fl&&c.fl.some(v=>v>.01)){const g=c.g=new Float32Array(m*8),N=c.fn,Q=o.map((q,i)=>{const a=o[Math.max(0,i-1)],b=o[Math.min(m,i+1)],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],d=(N[0]*x+N[1]*y+N[2]*z)/(x*x+y*y+z*z+1e-9),n=[N[0]-x*d,N[1]-y*d,N[2]-z*d],h=Math.hypot(...n);
    // nothing may be rolled out past the edge of the world
    const u=h<.15?N:n.map(v=>v/h);for(let k=0;k<3;k++){const room=(DIM[k]-4)*H/2-Math.abs(q[k]-(LO[k]+(DIM[k]-1)*H/2)),e=Math.sqrt(1-Math.min(1,u[k]*u[k]));if(e>.05)W[i]=Math.max(A2[i],Math.min(W[i],A2[i]+(room-A2[i]*1.1)/e));}return u;});
   for(let i=0;i<m;i++){f[i*8+6]=W[i];f[i*8+7]=W[i+1]-W[i];const a=Q[i],b=Q[i+1];g.set([a[0],a[1],a[2],A2[i],b[0]-a[0],b[1]-a[1],b[2]-a[2],A2[i+1]-A2[i]],i*8);}}
  o.forEach((q,i)=>{const w=c.g?W[i]+A2[i]*.72:W[i]*1.7;for(let k=0;k<3;k++){bb[k]=Math.min(bb[k],q[k]-w);bb[k+3]=Math.max(bb[k+3],q[k]+w);}});c.f=f;c.m=m;c.bb=bb;return c;};
 // closeness 0..1 of a point to a chain; T holds where along it
 let T=0;const near=(c,x,y,z)=>{const f=c.f,g=c.g;let b=1e9,sb=0;for(let i=0,o=0;i<c.m;i++,o+=8){const px=x-f[o],py=y-f[o+1],pz=z-f[o+2],dx=f[o+3],dy=f[o+4],dz=f[o+5];let t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz+1e-9);t=t<0?0:t>1?1:t;const ex=px-dx*t,ey=py-dy*t,ez=pz-dz*t,r=f[o+6]+f[o+7]*t;let q=ex*ex+ey*ey+ez*ez;const e2=q;q/=r*r;if(g&&q<b){const j=i*8,s=ex*(g[j]+g[j+4]*t)+ey*(g[j+1]+g[j+5]*t)+ez*(g[j+2]+g[j+6]*t),a=g[j+3]+g[j+7]*t,p=Math.max(0,Math.sqrt(Math.max(0,e2-s*s))-r+a);sb=(p*p+s*s)/(a*a);}if(q<b){b=q;T=(i+t)/c.m;}}if(g)b=sb;if(b>=S2)return 0;const k=1-b/S2;return k*k;};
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
 // which joints move this bit of skin: the two along its string, and whatever that string grows out of
 const WB=new Int32Array(8),WW=new Float32Array(8);let wn=0;const put=(b,w)=>{if(w<=0)return;for(let i=0;i<wn;i++)if(WB[i]===b){WW[i]+=w;return;}WB[wn]=b;WW[wn++]=w;},
  limb=(li,lt,w)=>{const s=lt*(NL-1),k=Math.min(NL-2,s|0),f=s-k,b0=1+(li-1)*(NL-1)+k;let w1=0,b1=b0;if(f>.6&&k<NL-2){w1=(f-.6)/.8;b1=b0+1;}else if(f<.4&&k>0){w1=(.4-f)/.8;b1=b0-1;}put(b0,w*(1-w1));put(b1,w*w1);};
 const weigh=()=>{for(let v=0;v<nv;v++){const x=pos[v*3],y=pos[v*3+1],z=pos[v*3+2],o=v*4;let gb=0,q1=0,i1=-1,t1=0,q2=0,i2=-1,t2=0;for(let i=0;i<chains.length;i++){const c=chains[i],b=c.bb;if(x<b[0]||y<b[1]||z<b[2]||x>b[3]||y>b[4]||z>b[5])continue;const q=near(c,x,y,z);if(i===0){gb=q;BT[v]=T;}else if(q>q1){q2=q1;i2=i1;t2=t1;q1=q;i1=i;t1=T;}else if(q>q2){q2=q;i2=i;t2=T;}}
   for(let k=0;k<4;k++){si[o+k]=0;sw[o+k]=0;}LI[v]=Math.max(0,i1);LT[v]=t1;LW[v]=0;if(i1<0){sw[o]=1;continue;}let wl=q1/(q1+gb*1.2);wl=wl*wl*(3-2*wl);LW[v]=wl;wn=0;put(0,1-wl);
   const kin=i2>0&&(chains[i1].par===i2||chains[i2].par===i1||(chains[i1].par>0&&chains[i1].par===chains[i2].par));if(kin){const a=q1*q1*q1,b=q2*q2*q2;limb(i1,t1,wl*a/(a+b));limb(i2,t2,wl*b/(a+b));}else limb(i1,t1,wl);
   let sum=0;for(let k=0;k<4;k++){let m=-1;for(let j=0;j<wn;j++)if(WW[j]>0&&(m<0||WW[j]>WW[m]))m=j;if(m<0)break;si[o+k]=WB[m];sw[o+k]=WW[m];sum+=WW[m];WW[m]=0;}for(let k=0;k<4;k++)sw[o+k]/=sum;}};
 const slopes=()=>{nor.fill(0,0,nv*3);for(let i=0;i<ni;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ax=pos[b]-pos[a],ay=pos[b+1]-pos[a+1],az=pos[b+2]-pos[a+2],bx=pos[c]-pos[a],by=pos[c+1]-pos[a+1],bz=pos[c+2]-pos[a+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;nor[a]+=x;nor[a+1]+=y;nor[a+2]+=z;nor[b]+=x;nor[b+1]+=y;nor[b+2]+=z;nor[c]+=x;nor[c+1]+=y;nor[c+2]+=z;}
  for(let o=0;o<nv*3;o+=3){const l=Math.hypot(nor[o],nor[o+1],nor[o+2])||1;nor[o]/=l;nor[o+1]/=l;nor[o+2]/=l;}};
 const full=(x,y,z)=>{let s=0;for(const c of chains){const b=c.bb;if(x<b[0]||y<b[1]||z<b[2]||x>b[3]||y>b[4]||z>b[5])continue;s+=near(c,x,y,z);}return s;};
 const press=()=>{const L=chains.filter(c=>c.g);if(!L.length)return;for(let v=0,o=0;v<nv;v++,o+=3){let hit=0;for(const c of L){const b=c.bb;if(pos[o]>b[0]&&pos[o+1]>b[1]&&pos[o+2]>b[2]&&pos[o]<b[3]&&pos[o+1]<b[4]&&pos[o+2]<b[5]&&near(c,pos[o],pos[o+1],pos[o+2])>.02)hit=1;}if(!hit)continue;const X=nor[o],Y=nor[o+1],Z=nor[o+2];for(let k=0;k<2;k++){const a=full(pos[o],pos[o+1],pos[o+2]),e=.004,d=(a-full(pos[o]+X*e,pos[o+1]+Y*e,pos[o+2]+Z*e))/e;if(d<.5)break;const m=cl((a-ISO)/d,-H*.35,H*.35);pos[o]+=X*m;pos[o+1]+=Y*m;pos[o+2]+=Z*m;if(Math.abs(m)<2e-4)break;}}slopes();};
 // where something is stuck on, the flesh climbs up round it and takes hold. an: how close to that edge
 const RISE={ear:[.40,1.1,.7],nose:[.13,.5,.85],mouth:[.15,.9,1.25],horn:[.34,.36,.5],beak:[.30,1.05,.55],pig:[.40,1.08,.55]};
 const grip=()=>{an.fill(0,0,nv);bare.fill(0,0,nv);const L=api.lumps?api.lumps():[];if(!L.length)return;for(let v=0,o=0;v<nv;v++,o+=3){let a=0,e=0,f=0;for(const q of L){const R=RISE[q.k],s=q.s*.1,dx=pos[o]-q.x,dy=pos[o+1]-q.y,dz=pos[o+2]-q.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)/s;if(d>R[1]+R[2]*2.6)continue;const u=Math.max(0,d-R[1])/R[2],h=R[0]*s*Math.exp(-u*u)*(q.k==='mouth'?1-Math.exp(-d*d*.9):1);a+=h*h*h*h;{const t=q.k==='pig'?Math.exp(-u*u*3.2):0;if(t>f)f=t;}const w=Math.exp(-u*u*2.2)*(q.k==='mouth'?.30:q.k==='nose'?.45:1);if(w>e)e=w;}if(a>0){a=Math.sqrt(Math.sqrt(a));pos[o]+=nor[o]*a;pos[o+1]+=nor[o+1]*a;pos[o+2]+=nor[o+2]*a;an[v]=e;bare[v]=f;}}
  slopes();};
 const even=()=>{for(const l of[.55,-.57,.55,-.57,.5,-.5]){AV.fill(0,0,nv*3);AC.fill(0,0,nv);for(let i=0;i<ni;i+=3)for(let e=0;e<3;e++){const a=idx[i+e],b=idx[i+(e+1)%3];AV[a*3]+=pos[b*3];AV[a*3+1]+=pos[b*3+1];AV[a*3+2]+=pos[b*3+2];AV[b*3]+=pos[a*3];AV[b*3+1]+=pos[a*3+1];AV[b*3+2]+=pos[a*3+2];AC[a]++;AC[b]++;}for(let v=0,o=0;v<nv;v++,o+=3){const n=AC[v]||1;for(let k=0;k<3;k++)pos[o+k]+=(AV[o+k]/n-pos[o+k])*l;}}slopes();};
 const nz=(x,y,z)=>Math.sin(x*3.1+Math.sin(y*2.7+z*1.3)*1.4)+Math.sin(y*3.7+Math.sin(z*3.3+x*1.1)*1.6)+Math.sin(z*4.1+Math.sin(x*2.9+y*1.7)*1.2);
 // what pushes the skin out from inside, and how it has been handled
 const meat=()=>{const B0=chains[0],K=B0.loop?0:.30+.70*Math.min(1,(chains.length-1)/4),D=api.dents?api.dents():[],rb=B0.r.reduce((a,b)=>a+b)/B0.r.length,lean=cl(1.55-rb/.34,.25,1.15)*K*(1-Math.min(1,(B0.fl?Math.max(...B0.fl):0)*1.6));let ax0=B0.p[0],ax1=B0.p[B0.p.length-1];const long=Math.abs(ax1[0]-ax0[0])>.35?1:0,fl=long&&ax1[0]<ax0[0];
  for(let v=0,o=0;v<nv;v++,o+=3){const x=pos[o],y=pos[o+1],z=pos[o+2],X=nor[o],Y=nor[o+1],Z=nor[o+2],w=LW[v],bw=1-w,az=Math.abs(Z);let h=0,bn=0;
   // kneaded dough: no two inches of it the same
   const s=x>0?0:0;h+=.0085*nz(x*1.5,y*1.5,Math.abs(z)*1.5+s)*(.45+.55*bw)*(1+1.1*(1-K))+.0042*nz(x*4.2+2,y*4.2,Math.abs(z)*4.2);
   // a few soft creases where it was folded over on itself
   {const q=nz(x*1.25+1.1,y*1.5+.7,z*1.2+2.3)-.9,cr=Math.exp(-q*q*38),lp=Math.exp(-(Math.abs(q)-.30)*(Math.abs(q)-.30)*26);h+=bw*(.25+.75*(1-K))*(-.017*cr+.010*lp);}
   if(long&&bw>.02&&lean>0){const t=fl?1-BT[v]:BT[v],top=ss_(.45,.95,Y),fk=G1(Y,.12,.55)*ss_(.35,.8,az);
    const sp=top*G1(Z,0,.24)*ss_(.02,.12,t)*ss_(1.02,.9,t),kn=.5+.5*Math.cos(t*6.283*11);h+=bw*lean*sp*(.007+.017*kn);bn=Math.max(bn,sp*(.35+.65*kn)*lean);
    const rb_=fk*ss_(.44,.54,t)*ss_(.90,.80,t),rl=Math.pow(.5+.5*Math.cos((t*15.5+Y*.55)*6.283),1.4);h+=bw*lean*rb_*(.019*rl-.009);bn=Math.max(bn,rb_*rl*.8*lean);
    const hip=G1(t,.13,.085)*G1(Y,.62,.24)*ss_(.2,.6,az),sh=G1(t,.90,.075)*G1(Y,.55,.26)*ss_(.2,.6,az);h+=bw*lean*(.040*hip+.034*sh);bn=Math.max(bn,Math.max(hip,sh)*lean);
    h-=bw*lean*.020*G1(t,.40,.13)*fk;const be=ss_(-.2,-.8,Y)*G1(t,.42,.30);h+=bw*.030*be;}
   if(w>.02){const c=chains[LI[v]],T0=(c.ta||0)*(1-Math.min(1,(c.fl?Math.max(...c.fl):0)*2)),T=T0*c.lg,u=LT[v]*4,b=c.bk||[0,0,0],f=-(X*b[0]+Y*b[1]+Z*b[2]);
    const kc=G1(u,2,.17)*ss_(.15,.8,f),an_=G1(u,3.16,.12)*(.35+.65*Math.abs(f)),shin=G1(u,2.6,.42)*ss_(.72,.97,f),he=G1(u,3.35,.16)*ss_(.3,.9,-f),toe=G1(u,3.88,.16)*ss_(.0,.6,f)*Math.pow(.5+.5*Math.cos(Math.atan2(Z,X*b[1]-Y*b[0]+1e-6)*6),2);
    h+=w*T*(.024*kc+.012*an_+.007*shin+.014*he+.006*toe);bn=Math.max(bn,w*T*Math.max(kc,an_*.8,shin*.75,he*.7,toe*.5));
    // tendons behind the knee, and the creases of the bend
    const te=G1(u,1.75,.28)*ss_(.45,.8,-f);h+=w*T*(-.010*te);h-=w*T*.0055*G1(u,2.02,.13)*ss_(.1,.7,-f)*(.5+.5*Math.cos(u*62));
    // short and fat: it goes into rolls instead
    if(c.up>0){const n=c.up*T0,fr=ss_(.2,.85,f),bk=ss_(.1,.8,-f),mid=G1(u,1.9,1.0);h+=w*n*(.013*fr*G1(u,1.8,.9)*(.75+.25*Math.cos(u*34))-.007*mid*Math.pow(.5+.5*Math.cos(u*15+Z*1.5),4)*(1-fr)+.012*bk*G1(u,.8,.6));bn=Math.max(bn,w*n*fr*mid*.35);}
    if(c.tl>0){const k=Math.pow(.5+.5*Math.cos(u*9.5),2);h+=w*c.tl*T0*.007*k*(.5+.5*Math.abs(f));bn=Math.max(bn,w*c.tl*k*.5);}
    const R_=1-(c.ta||0);h+=w*R_*.011*Math.pow(.5+.5*Math.cos(u*6.283*1.35+.6),2)*c.r[Math.min(c.r.length-1,Math.round(LT[v]*(c.r.length-1)))]/.14;}
   // where one thing grows out of another the skin is gathered
   {const j=G1(w,.52,.11);h-=.011*j*(.55+.45*Math.sin(x*41+y*37+Math.abs(z)*29));h+=.007*G1(w,.24,.12);}
   for(const d of D){const dx=x-d.x,dy=y-d.y,dz=z-d.z,q=Math.sqrt(dx*dx+dy*dy+dz*dz)/d.w;if(q<2.6){const k=d.a*(-Math.exp(-q*q*1.9)+.50*Math.exp(-((q-1.28)**2)*5.5));h+=k;if(d.a<0&&q<1)bn*=1;}}
   BN[v]=cl(bn,0,1);pos[o]+=X*h;pos[o+1]+=Y*h;pos[o+2]+=Z*h;}
  slopes();};
 const ss_=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
 // x: how it bends (hollow +, ridge -), y: how much meat is behind it
 const feel=()=>{AV.fill(0,0,nv*3);AC.fill(0,0,nv);let el=0,en=0;const E=(a,b)=>{const p=a*3,q=b*3;AV[p]+=pos[q];AV[p+1]+=pos[q+1];AV[p+2]+=pos[q+2];AC[a]++;};for(let i=0;i<ni;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2];E(a,b);E(b,a);E(b,c);E(c,b);E(c,a);E(a,c);}
  const k0=1/(H*H*.9);for(let v=0,o=0;v<nv;v++,o+=3){const n=AC[v]||1;AT[v]=cl(((AV[o]/n-pos[o])*nor[o]+(AV[o+1]/n-pos[o+1])*nor[o+1]+(AV[o+2]/n-pos[o+2])*nor[o+2])*k0,-9,9);}
  const it=H<.025?6:2;for(let r=0;r<it;r++){AV.fill(0,0,nv);AC.fill(0,0,nv);for(let i=0;i<ni;i+=3){const a=idx[i],b=idx[i+1],c=idx[i+2],s=AT[a]+AT[b]+AT[c];AV[a]+=s;AV[b]+=s;AV[c]+=s;AC[a]+=3;AC[b]+=3;AC[c]+=3;}for(let v=0;v<nv;v++)AT[v]=AV[v]/(AC[v]||1);}
  for(let v=0,o=0;v<nv;v++,o+=3){const I=t=>smp(pos[o]-nor[o]*t,pos[o+1]-nor[o+1]*t,pos[o+2]-nor[o+2]*t)>ISO;let t=.02;while(t<.30&&!I(t))t+=.03;while(t<.46&&I(t))t+=.028;info[v*3]=AT[v];info[v*3+1]=t;info[v*3+2]=BN[v];}};
 // the hair keeps off
 const trim=()=>{for(let v=0;v<nv;v++)if(bare[v]>0&&fur[v]>0){const w=cl((bare[v]-.25)/.6,0,1);fur[v]*=1-.80*w*w*(3-2*w);}};
 const api={g,chains,A,ISO,near,smp,get T(){return T},get nv(){return nv},get ni(){return ni},idx,si,sw,an,info,get lowY(){return lowY},get bb(){return bb},pos,nor,col,fur,seg,
  rebuild(){F.fill(0);for(const c of chains){seg(c);stamp(c,1);}api.finish();},
  // only the strings that moved
  update(list,edit){for(const c of list)stamp(c,-1);edit();for(const c of list){seg(c);stamp(c,1);}api.finish();},
  finish(){mesh();if(H<.025)even();press();weigh();meat();grip();feel();api.paint&&api.paint(nv,pos,nor,col,fur);trim();for(const k in A)A[k].needsUpdate=true;g.index.needsUpdate=true;g.setDrawRange(0,ni);api.changed&&api.changed();},
  finishFrom(){api.finish();},
  recolor(){api.paint(nv,pos,nor,col,fur);trim();A.c.needsUpdate=A.f.needsUpdate=true;},
  grad(x,y,z){grad(x,y,z);return [...N3];},
  ray(o,d,max=12){let t=0,p=0;for(;t<max;t+=.03){const v=smp(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t);if(v>ISO){let a=t-.03,b=t;for(let i=0;i<7;i++){const m=(a+b)/2;smp(o.x+d.x*m,o.y+d.y*m,o.z+d.z*m)>ISO?b=m:a=m;}const x=o.x+d.x*b,y=o.y+d.y*b,z=o.z+d.z*b;return {p:new THREE.Vector3(x,y,z),n:new THREE.Vector3(...api.grad(x,y,z)),...api.who(x,y,z),t:b};}}return null;},
  who(x,y,z){let b=0,c=0,t=0;chains.forEach((h,i)=>{const q=near(h,x,y,z)*(i?1.25:1);if(q>b){b=q;c=i;t=T;}});return {c,at:t};},
  // a spot on the skin, found again from inside after the flesh has moved
  spot(c,t,dir){const h=chains[c],n=h.p.length,s=t*(n-1),k=Math.min(n-2,s|0),f=s-k,a=h.p[k],b=h.p[k+1],o=new THREE.Vector3(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f);let q=0;while(q<2.4&&smp(o.x+dir.x*q,o.y+dir.y*q,o.z+dir.z*q)>ISO)q+=.012;return o.addScaledVector(dir,q);},
  mid(c,t){const h=chains[c],n=h.p.length,s=t*(n-1),k=Math.min(n-2,s|0),f=s-k,a=h.p[k],b=h.p[k+1];return new THREE.Vector3(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f);}
 };return api;}
// any small solid given as a signed distance, once
export function solid(f,lo,hi,h){const n=[0,1,2].map(k=>Math.ceil((hi[k]-lo[k])/h)+2),D=new Float32Array(n[0]*n[1]*n[2]),nx=n[0],nxy=n[0]*n[1];for(let k=0;k<n[2];k++)for(let j=0;j<n[1];j++)for(let i=0;i<nx;i++)D[k*nxy+j*nx+i]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);const P=[],I=[],C=new Int32Array(D.length).fill(-1),E=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],of=[0,1,nx,nx+1,nxy,nxy+1,nxy+nx,nxy+nx+1];
 for(let k=0;k<n[2]-1;k++)for(let j=0;j<n[1]-1;j++)for(let i=0;i<nx-1;i++){const o=k*nxy+j*nx+i;let m=0;for(let q=0;q<8;q++)if(D[o+of[q]]<0)m|=1<<q;if(!m||m===255)continue;let x=0,y=0,z=0,c=0;for(let q=0;q<24;q+=2){const p=E[q],r=E[q+1];if(((m>>p)&1)===((m>>r)&1))continue;const a=D[o+of[p]],t=a/(a-D[o+of[r]]);x+=(p&1)+((r&1)-(p&1))*t;y+=((p>>1)&1)+(((r>>1)&1)-((p>>1)&1))*t;z+=(p>>2)+((r>>2)-(p>>2))*t;c++;}C[o]=P.length/3;P.push(lo[0]+(i+x/c)*h,lo[1]+(j+y/c)*h,lo[2]+(k+z/c)*h);
  if(i&&j&&k)for(let ax=0;ax<3;ax++){const st=ax===0?1:ax===1?nx:nxy,u=ax===0?nx:ax===1?nxy:1,v=ax===0?nxy:ax===1?1:nx,a=D[o]<0,b=D[o+st]<0;if(a===b)continue;const q=[C[o],C[o-u],C[o-u-v],C[o-v]];if(Math.min(...q)<0)continue;a?I.push(q[0],q[1],q[2],q[0],q[2],q[3]):I.push(q[0],q[2],q[1],q[0],q[3],q[2]);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 // how shut-in each point is
 {const N=g.attributes.normal.array,a=new Float32Array(P.length/3);for(let i=0;i<a.length;i++){const q=i*3;let s=0;for(const [d,w] of[[.012,.5],[.028,.5]])s+=w*cl(f(P[q]+N[q]*d,P[q+1]+N[q+1]*d,P[q+2]+N[q+2]*d)/d,0,1);a[i]=s;}g.setAttribute('ao',new THREE.BufferAttribute(a,1));}
 return g;}

const PG=[56,52,40],PL=[-2.3,-2.1,-1.7],PS=[4.6/55,4.2/51,3.4/39],PALE=[.80,.46,.385],FLUSH=[.70,.20,.165],smpv=[0,0,0,0];let B=null;
const look=(x,y,z,P)=>{const a=cl((x-PL[0])/PS[0],0,PG[0]-1.01),b=cl((y-PL[1])/PS[1],0,PG[1]-1.01),c=cl((z-PL[2])/PS[2],0,PG[2]-1.01),i=a|0,j=b|0,k=c|0,u=a-i,v=b-j,w=c-k;for(let q=0;q<4;q++){let s=0;for(let n=0;n<8;n++)s+=P[(((k+(n>>2))*PG[1]+j+((n>>1)&1))*PG[0]+i+(n&1))*4+q]*((n&1)?u:1-u)*(((n>>1)&1)?v:1-v)*((n>>2)?w:1-w);smpv[q]=s;}return smpv;};
onmessage=e=>{const {id,chains,lumps,paint,H,dents}=e.data,t0=performance.now();if(!B)B=makeBody(H,150000);B.chains.length=0;chains.forEach(c=>B.chains.push(c));B.lumps=()=>lumps;B.dents=()=>dents;
 B.paint=(n,p,nn,c,f)=>{const I=B.si,W=B.sw;for(let i=0;i<n;i++){const s=look(p[i*3],p[i*3+1],p[i*3+2],paint);if(s[3]<0){const o=i*4,J=j=>I[o+j]>0?W[o+j]:0,lw=J(0)+J(1)+J(2)+J(3);let k=0;if(lw>.01){for(let j=0;j<4;j++)k+=((I[o+j]-1)%(NL-1))*J(j);k/=lw;}const b=cl(lw*(.10+.24*k)+.10*Math.max(0,nn[i*3+1])*(1-lw),0,.85),q=-s[3];for(let j=0;j<3;j++)s[j]=s[j]*(1-q)+(PALE[j]+(FLUSH[j]-PALE[j])*b)*q;}c[i*3]=s[0];c[i*3+1]=s[1];c[i*3+2]=s[2];f[i]=s[3];}};
 B.rebuild();const n=B.nv,o={id,ms:performance.now()-t0,nv:n,position:B.pos.slice(0,n*3),normal:B.nor.slice(0,n*3),color:B.col.slice(0,n*3),fur:B.fur.slice(0,n),an:B.an.slice(0,n),info:B.info.slice(0,n*3),skinIndex:B.si.slice(0,n*4),skinWeight:B.sw.slice(0,n*4),index:B.idx.slice(0,B.ni)};
 postMessage(o,[o.position,o.normal,o.color,o.fur,o.an,o.info,o.skinIndex,o.skinWeight,o.index].map(a=>a.buffer));};
