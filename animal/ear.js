import * as THREE from 'three';
import {EYE} from './eye.js?v=2';
// An ear is a thin thing: gristle folded inside a skin the light comes through, with blood running up the middle.
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),cl=(x,a,b)=>Math.max(a,Math.min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},G=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
// h height, w half width, c cup, th how much light gets through, flop how it swings, n hairs inside, l their length
const KIND={cat:{h:.34,w:.18,c:1.,th:1.,flop:.35,n:120,l:.15,vs:1.},rabbit:{h:.80,w:.135,c:.95,th:1.25,flop:1.,n:90,l:.055,vs:1.7},bear:{h:.21,w:.18,c:.7,th:.45,flop:.12,n:130,l:.085,vs:.8},drop:{h:.42,w:.15,c:.6,th:.7,flop:1.25,n:110,l:.10,vs:1.1}};
// what the body is doing, felt at the tips
export const SWAY={x:0,v:0,py:null,vy:0,step(y,dt,ph=0){if(this.py===null)this.py=y;const vy=(y-this.py)/Math.max(dt,.001);const a=cl((vy-this.vy)/Math.max(dt,.001),-60,60);this.py=y;this.vy=vy;this.v+=(-a*.055-this.x*95-this.v*7.5)*dt;this.x=cl(this.x+this.v*dt,-.55,.55);}};
const half=(k,v,K)=>k==='cat'?K.w*(1-Math.pow(v,1.15)*.965)*(1+.30*Math.sin(v*3)):k==='rabbit'?K.w*Math.pow(Math.sin(PI*Math.min(1,.17+v*.83)),.62):k==='bear'?K.w*Math.sqrt(Math.max(0,1-Math.pow(v*1.02-.12,2)*1.15)):K.w*(.74+.42*Math.sin(PI*Math.pow(v,.85)*.92))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,v-.52)/.485,2.3)));
// folds of the gristle, seen from the front: + stands up
const relief=(k,u,v)=>{const a=Math.abs(u),e=1-v;let r=.0;
 const rim=G(a,.90,.075)*(.35+.65*ss(0,.12,v))*ss(1.,.93,v)*(k==='bear'?.020:.0115);r+=rim-.006*G(a,.74,.09);
 if(k==='cat'||k==='bear'){const q=k==='bear'?1.35:1;[[-.42,.10],[-.14,.085],[.13,.085],[.40,.10]].forEach(([c,w],i)=>{const l=[.50,.66,.60,.44][i];r+=.0155*q*G(u,c*(1-.25*v)+.05*Math.sin(v*5+i),w)*ss(.03,.13,v)*ss(l,l*.45,v);});
  r+=.030*G(u,-.50,.17)*G(v,.05,.07)+.026*G(u,.52,.15)*G(v,.09,.06);}
 if(k==='cat'){r+=.016*G(u,.93,.07)*G(v,.27,.05)-.020*G(u,.86,.05)*G(v,.205,.028);}
 if(k==='rabbit'){r+=.010*G(u,-.30,.13)*ss(.02,.12,v)*ss(.75,.25,v)+.009*G(u,.33,.12)*ss(.02,.12,v)*ss(.65,.2,v)+.020*G(u,.45,.2)*G(v,.05,.05);r+=.0035*Math.sin(v*34+a*7)*ss(.35,.8,a)*ss(.05,.2,v)*ss(1,.7,v);}
 if(k==='drop'){r+=.013*G(u,-.25,.16)*ss(.5,.1,v)+.012*G(u,.3,.15)*ss(.45,.1,v)+.0065*Math.sin(v*17+u*3)*ss(.25,.6,v)*(1-a*.4);}
 r-=.020*G(u,.02,.30)*G(v,.10,.09);if(k==='drop')r*=.35+.65*ss(.98,.72,a)*ss(1,.8,v);return r*(1-Math.pow(a,14));};
const at=(k,K,u,v)=>{const w=half(k,v,K)*(1+.028*Math.sin(v*19+u*2)+.016*Math.sin(v*41+2*ss(-.7,.7,u)));const cup=(1-u*u)*w*K.c*(1-v*.45);let x=u*w+(k==='cat'?.045*v*v*0+.012*Math.sin(v*4):0),y=v*K.h-.04,z=-cup*.75+.05*(1-v);if(k==='rabbit'){z-=.10*v*v;x+=.020*Math.sin(v*2.6);}if(k==='drop'){const b=Math.max(0,v-.22);z+=b*b*.95;y-=b*b*1.05;const c=Math.abs(u);x+=.014*Math.sin(v*9)*v;const cu=ss(.45,1,c)*ss(.12,.5,v);y-=cu*.030*(u>0?1.25:.7);x-=u*cu*.030;y+=.013*Math.sin(v*15+1.2*ss(-.7,.7,u))*ss(.3,1,c)*ss(.2,.5,v);y+=.022*Math.exp(-Math.pow((u+.25)/.22,2))*ss(.02,.2,v)*ss(.75,.25,v);}return [x,y,z];};
const sheet=(k,K,front,rough)=>{const nu=rough?20:46,nv=rough?28:62,p=[],uv=[],ix=[],fu=[],col=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const v=j/nv,u=Math.sin((i/nu*2-1)*PI/2*.98)/Math.sin(PI/2*.98),q=at(k,K,u,v),e=.004,a=at(k,K,Math.max(-1,u-e),v),b=at(k,K,Math.min(1,u+e),v),c=at(k,K,u,Math.max(0,v-e)),d=at(k,K,u,Math.min(1,v+e));
  const A=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],B=[d[0]-c[0],d[1]-c[1],d[2]-c[2]];let n=[A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);
  const o=front?relief(k,u,v):-(.004+.026*(1-u*u)*(1-v*.85)+(k==='bear'?.022*(1-u*u):0)+(k==='drop'?.004*Math.sin(v*17+u*3)*ss(.25,.6,v)+.010*(1-u*u)*ss(.5,.1,v):0)+(k==='cat'?.020*G(u,.84,.10)*G(v,.24,.085)-.012*G(u,.70,.05)*G(v,.24,.08):0))*(1-Math.pow(Math.abs(u),10));p.push(q[0]+n[0]*o,q[1]+n[1]*o,q[2]+n[2]*o);uv.push(u,v);fu.push(.55+.45*(1-Math.pow(Math.abs(u),4))*ss(0,.08,v));col.push(1,1,1);}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(...(front?[a,b,c,b,d,c]:[a,c,b,b,c,d]));}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));if(!front){g.setAttribute('fur',new THREE.Float32BufferAttribute(fu,1));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));}g.setIndex(ix);g.computeVertexNormals();return g;};
const shells=(g,n)=>{const f=new THREE.InstancedBufferGeometry();for(const k of['position','normal','uv','color','fur'])f.setAttribute(k,g.attributes[k]);f.setIndex(g.index);const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=(i+1)/n;f.setAttribute('sh',new THREE.InstancedBufferAttribute(a,1));f.instanceCount=n;f.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.4);return f;};
// loose hair: crossing the opening from both edges, and a fringe on the rim
const hairs=(k,K)=>{const p=[],uv=[],ix=[],put=(u,v,L,r,dir,curl)=>{const o=at(k,K,u,v),s0=p.length/3,sg=5;let c=[o[0],o[1],o[2]+relief(k,u,v)],d=dir.slice();for(let i=0;i<=sg;i++){const t=i/sg,rr=r*(1-t*.9);for(let q=0;q<3;q++){const b=q/3*2*PI;p.push(c[0]+Math.cos(b)*rr,c[1]+Math.sin(b)*rr*.5,c[2]+Math.sin(b)*rr);uv.push(t,v);}for(let q=0;q<3;q++){d[q]+=curl[q]/sg;}const l=Math.hypot(...d);for(let q=0;q<3;q++)c[q]+=d[q]/l*L/sg;if(i<sg)for(let q=0;q<3;q++){const x=s0+i*3+q,y=s0+i*3+(q+1)%3;ix.push(x,y,x+3,y,y+3,x+3);}}};
 const D=k==='drop';for(let i=0;i<K.n;i++){const s=Math.random()<.6?-1:1,v=(k==='rabbit'?rnd(.02,.5):D?rnd(.02,.35):rnd(.0,k==='bear'?.6:.52)),u=s*rnd(.62,.92);put(u,v,K.l*rnd(.45,1.1)*(1-v*.55),.0011*rnd(.8,1.3),[-s*rnd(.35,1.),rnd(.5,1.2),rnd(.25,.9)],[-s*rnd(0,.6),rnd(.0,.7),rnd(-.7,.1)]);}
 const F=D?200:k==='rabbit'?220:170;for(let i=0;i<F;i++){const s=i%2?1:-1,v=Math.pow(Math.random(),.85)*.985,L=(D?.045+.10*ss(.45,1,v):k==='rabbit'?.026:.030)*rnd(.6,1.2);const q=Math.max(0,v-.22);put(s*rnd(.95,1),v,L,.0010*rnd(.8,1.2),D?[s*rnd(.5,1),.5-q*2.6,.2+q*2.2]:[s*rnd(.6,1.1)*(1-v*.5),rnd(.7,1.4),rnd(-.3,.35)],D?[-s*.4,-.8,.7]:[-s*.2,.5,-.2]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;};
// vessels, laid out flat, root at the bottom, as they are in a rabbit held to the light: one artery straight up the middle, a vein along either edge, arches between.
// r: artery and arches, g: the fine net, b: the veins of the margin
const veins=()=>{const w=512,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';x.lineCap='round';x.lineJoin='round';
 const run=(pts,w0,w1,col)=>{for(let i=0;i<pts.length-1;i++){x.strokeStyle=col;x.lineWidth=w0+(w1-w0)*i/pts.length;x.beginPath();x.moveTo(...pts[i]);x.lineTo(...pts[i+1]);x.stroke();}};
 const R='rgba(200,0,0,1)',V='rgba(0,0,205,1)',N='rgba(0,150,0,.55)';const f=[rnd(0,6),rnd(0,6),rnd(0,6)];const mid=[];for(let i=0;i<=60;i++){mid.push([256+11*Math.sin(i*.11+f[0])+6*Math.sin(i*.27+f[1])+2.5*Math.sin(i*.61+f[2]),h-i/60*h*.95]);}run(mid,12,3,R);
 const side=[-1,1].map(s=>{const g=rnd(0,6),p=[];for(let i=0;i<=60;i++){const q=2.6*Math.sin(i*.23+g)+1.2*Math.sin(i*.57+g*2),t=i/60;p.push([256+s*(206-34*ss(.55,1,t)-60*ss(.12,0,t))+q*2,h-t*h*.97]);}run(p,9,3,V);return p;});
 // arches leave the artery climbing, bend over, and come down to the margin
 const arch=(A,B,lw,col,d)=>{const n=16,p=[],lift=rnd(30,95),jx=rnd(-9,9);for(let i=0;i<=n;i++){const t=i/n;p.push([A[0]+(B[0]-A[0])*t+Math.sin(t*9+jx)*4,A[1]+(B[1]-A[1])*t-lift*Math.sin(t*PI)*(1-t*.4)+Math.sin(t*13+jx)*3]);}run(p,lw,lw*.45,col);if(d)for(let k=0;k<3;k++){const o=p[3+(Math.random()*11|0)];arch(o,[o[0]+rnd(-80,80),o[1]-rnd(20,120)],lw*.45,k?N:col,d-1);}};
 for(let k=0;k<2;k++)for(let i=0;i<11;i++){const a=mid[6+i*5-(Math.random()*4|0)]||mid[58],b=side[k][Math.min(60,11+i*5+(Math.random()*6|0))];arch(a,b,rnd(3,5.4)*(1-i*.045),R,2);}
 for(let i=0;i<210;i++){const o=[rnd(30,w-30),rnd(40,h)];arch(o,[o[0]+rnd(-70,70),o[1]+rnd(-90,60)],rnd(1,2),N,0);}
 const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t;};

const BEND=`{float bv=max(uv.y,0.);float b2=bv*bv;transformed.x+=eB.x*b2*eL;transformed.z+=eB.y*b2*eL;transformed.y-=dot(eB,eB)*b2*eL*.45;}`;
const LIT=`
#if NUM_DIR_LIGHTS>0
 {vec3 vw=normalize(vViewPosition);for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 l=directionalLights[i].direction;float bk=saturate(dot(-gN,l)*.75+.25)*(.55+.9*pow(saturate(dot(-vw,normalize(l+gN*.35))),3.));outgoingLight+=directionalLights[i].color*bk*thru;}}
#endif
`;
const flesh=(m,U,front)=>{m.customProgramCacheKey=()=>'ear'+front;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 eB;uniform float eL;varying vec2 lU;varying vec3 lP;').replace('#include <begin_vertex>','#include <begin_vertex>\nlU=uv;lP=position;'+BEND);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 lU;varying vec3 lP;uniform sampler2D tS,tE;uniform float eT,eTh,eF,eV;vec3 thru=vec3(0.),gN;float lH=0.;`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{float u=lU.x,v=lU.y,a=abs(u);vec2 vu=vec2(u*.46+.5,v*.96+.01);vec4 b=texture2D(tE,vu),bs=texture2D(tE,vu,3.6);vec3 k0=texture2D(tS,lP.xy*2.1).rgb,k1=texture2D(tS,lP.xy*vec2(3.6,3.)).rgb,k2=texture2D(tS,lP.xy*.9+.37).rgb;vec3 hide=diffuseColor.rgb;float lum=dot(hide,vec3(.3,.6,.1));
 float beat=fract(eT*1.05-v*.35),pu=exp(-beat*5.)+.45*exp(-fract(beat-.24)*8.);
 float thin=smoothstep(-.05,.55,v)*(.55+.45*a);
 // some run close under the skin, some go deep and blur
 float deep=smoothstep(.35,.68,k2.g+.12*(a-.4));vec3 bw=texture2D(tE,vu,5.2).rgb;float vr=mix(bs.r,bw.r*1.4,.35+.65*deep)*.75,vg=bw.g*.5,vb=mix(bs.b,bw.b*1.4,.5+.5*deep)*.7;bs.rgb=bw*1.25;
`+(front?`
 // four skins melting into one another: gristle pale, thin skin warm, blood where it pools, cool shadow where it folds
 vec3 pale=vec3(.88,.585,.51),warm=vec3(.86,.40,.335),ruddy=vec3(.70,.22,.21),cool=vec3(.66,.37,.44);
 vec3 fl=mix(warm,pale,smoothstep(.30,.72,k2.g*.6+a*.35+.12*sin(v*7.+u*2.)));
 fl=mix(fl,ruddy,smoothstep(.62,.0,length(vec2(u*1.05,(v-.10)*1.35)))*.72);fl=mix(fl,ruddy,smoothstep(.55,.80,k0.g)*.38);
 fl=mix(fl,cool,smoothstep(.55,.25,k2.g)*.42*smoothstep(.1,.5,v));fl=mix(fl,vec3(.92,.44,.35),smoothstep(.62,1.,v)*.55);fl=mix(fl,vec3(.78,.33,.27),smoothstep(.86,1.,a)*.5);
 fl=mix(fl,fl*(hide*1.5+.08),mix(.55,.22,smoothstep(.0,.35,lum)));
 fl=mix(fl,fl*vec3(.86,.42,.40),clamp(bs.r*2.2+bs.b*1.2,0.,1.)*.60);
 fl=mix(fl,vec3(.47,.07,.075),vr*(.26+.12*pu)*eV*.62);fl=mix(fl,vec3(.40,.15,.25),vb*(.24+.05*pu)*eV*.7);fl=mix(fl,fl*vec3(.90,.52,.50),vg*(.45+.2*pu)*eV);
 // down where it goes in
 float pit=exp(-pow(length(vec2((u-.02)*1.5,(v-.06)*5.2)),2.)*2.2);fl*=mix(vec3(1.),vec3(.10,.035,.03),pit*.94);
 float cr=pow(.5+.5*sin(u*30.+sin(v*17.)*1.8+k0.g*6.),6.)*smoothstep(.55,.1,v);float cw=pow(.5+.5*sin(v*64.+a*9.+k0.g*8.),5.)*smoothstep(.35,.9,a);fl*=1.-.22*cr-.10*cw;lH=k1.r*.10-cr*.6-cw*.35;
 diffuseColor.rgb=fl;`:`
 float bare=1.-eF;vec3 fl=hide,h0=hide;
 fl=mix(fl,h0*vec3(1.13,1.0,.90),smoothstep(.45,.75,k2.g)*bare*.7);fl=mix(fl,h0*vec3(1.02,.66,.60),smoothstep(.52,.22,k2.g)*bare*.7);fl=mix(fl,h0*vec3(1.08,.62,.54),smoothstep(.55,1.,v)*bare*.6);fl=mix(fl,h0*vec3(.82,.70,.80),smoothstep(.55,.8,k0.g)*bare*.35);fl=mix(fl,h0*vec3(1.05,.62,.55),smoothstep(.78,1.,a)*bare*.6);
 fl=mix(fl,fl*vec3(.86,.48,.48),clamp(bs.r*2.+bs.b,0.,1.)*bare*.5);
 fl=mix(fl,mix(hide*vec3(.55,.28,.36),vec3(.36,.07,.10),.4),vr*(.22+.10*pu)*bare*eV*.7);fl=mix(fl,mix(hide*vec3(.50,.34,.50),vec3(.30,.12,.24),.4),vb*(.22+.05*pu)*bare*eV*.7);fl=mix(fl,fl*vec3(.88,.58,.58),vg*(.42+.15*pu)*bare*eV);
 // the skin bunches where the ear is rooted
 float wr=pow(.5+.5*sin(v*88.+k0.g*9.+sin(u*5.)*1.4),4.)*smoothstep(.34,.04,v);fl*=1.-.26*wr*bare;lH=(k1.r*.13-wr*.9)*bare;diffuseColor.rgb=fl;`)+`
 thru=mix(vec3(1.,.17,.07),vec3(1.,.27,.13),smoothstep(.3,.75,k2.g))*eTh*thin*(1.-.45*vr-.25*vb)*(1.-.35*vg)*(.88+.16*pu)*mix(.10,.50,smoothstep(.0,.45,lum))*(1.-.72*eF);}`)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nroughnessFactor=${front?'mix(.62,.34,exp(-pow(length(vec2(lU.x,(lU.y-.1)*3.)),2.)*2.))':'.55'};`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
gN=normal;{vec3 dpx=dFdx(vViewPosition),dpy=dFdy(vViewPosition);float hx=dFdx(lH),hy=dFdy(lH);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dt=dot(dpx,r1);normal=normalize(abs(dt)*normal+sign(dt)*(hx*r1+hy*r2)*.0028);}`)
  // velvet at the edge of sight
  .replace('#include <opaque_fragment>',LIT+`{float nv=saturate(dot(gN,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*vec3(1.,.72,.66)*pow(1.-nv,2.6)*.38;}
#include <opaque_fragment>`);};return m;};

export function earKit(sk,meaty,newFur,nf){const C={},once=(k,f)=>C[k]||(C[k]=f());
 return kind=>()=>{const K=KIND[kind],g=new THREE.Group(),B=new THREE.Vector2(),U={tS:{value:sk},tE:{value:once('ve',veins)},eT:EYE.t,eTh:{value:K.th},eF:{value:0},eV:{value:K.vs},eB:{value:B},eL:{value:K.h}},M=(q,m)=>{const o=new THREE.Mesh(q,m);o.castShadow=true;return o;};
  const out=flesh(meaty(),U,0),inn=flesh(new THREE.MeshPhysicalMaterial({color:0xb84a3c,roughness:.55,clearcoat:.12,clearcoatRoughness:.3}),U,1);
  const back=M(once('b'+kind,()=>sheet(kind,K,0)),out),front=M(once('f'+kind,()=>sheet(kind,K,1)),inn);front.receiveShadow=back.receiveShadow=false;g.add(back,front);
  const hm=new THREE.MeshStandardMaterial({roughness:.62,side:THREE.DoubleSide});hm.customProgramCacheKey=()=>'earhair';hm.onBeforeCompile=s=>{s.uniforms.eB=U.eB;s.uniforms.eL=U.eL;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 eB;uniform float eL;varying float hT;').replace('#include <begin_vertex>','#include <begin_vertex>\nhT=uv.x;'+BEND);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float hT;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.55,1.18,hT);');};
  const hair=new THREE.Mesh(once('h'+kind,()=>hairs(kind,K)),hm);hair.visible=false;g.add(hair);
  let coat=null,fm=null,fk={value:0};const own=[out,inn,hm].slice(1);
  const mk=()=>{fm=newFur(nf);const was=fm.onBeforeCompile;fm.customProgramCacheKey=()=>'earfur';fm.onBeforeCompile=s=>{was(s);s.uniforms.fk=fk;s.uniforms.eB=U.eB;s.uniforms.eL=U.eL;s.vertexShader='uniform float fk,eL;uniform vec2 eB;\n'+s.vertexShader.replace('vF=fur;float fu=max(fur,0.);','float fu=max(fur*fk,0.);').replace('vec3(-.75,-.62,0.)',kind==='drop'?'vec3(0.,.2,.9)':'vec3(0.,1.,-.12)').replace('*L*sh*sh*(.62+.3*wet);','*L*sh*sh*(.62+.3*wet);'+BEND);};own.push(fm);coat=new THREE.Mesh(once('c'+kind,()=>shells(sheet(kind,K,0,1),nf)),fm);coat.frustumCulled=false;g.add(coat);};
  // it answers small sounds nobody else heard
  const id=Math.random()*50,h=n=>{const x=Math.sin((n+id)*91.7)*43758.5453;return x-Math.floor(x);};
  front.onBeforeRender=()=>{const t=EYE.t.value,T=2.3,k=Math.floor(t/T+id),f=(t/T+id-k)*T,tw=h(k)<.42?Math.sin(f*34)*Math.exp(-f*8.5)*.30:0;B.set(tw*(h(k+9)<.5?-1:1)*Math.min(1,.45+K.flop*.4)+Math.sin(t*.8+id)*.012,(SWAY.x*(kind==='drop'?-1:1)-.02*Math.sin(t*1.1+id))*K.flop+tw*.3);};
  g.userData={skinned:[out,inn],own,ear:1,up:1,hang:kind==='drop',
   // [r,g,b,length] of the coat where it grows
   coat(s){const L=s[3]>.01?Math.min(.13,s[3]*.62):0;hair.visible=L>0;out.sheen=L?.001:.6;out.clearcoat=L?.001:.3;U.eF.value=ss(0,.05,L);if(L){if(!coat)mk();fk.value=L;fm.color.setRGB(s[0],s[1],s[2]);const l=s[0]*.3+s[1]*.6+s[2]*.1;hm.color.setRGB(...[0,1,2].map(i=>s[i]*.45+[.78,.68,.56][i]*(.18+.5*l)));}if(coat)coat.visible=L>0;g.userData.fl=s.slice(0,4);}};
  return g;};}
