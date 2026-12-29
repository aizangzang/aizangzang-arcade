import * as THREE from 'three';
// An eye with something behind the glass: cornea, iris, a hole in it, the lens in the hole. Light bends going in.
const S=.10,PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
// th: half-angle of the iris on the ball. pup: half width, half height, squareness of the pupil. bulge: cornea
const KIND={human:{th:.63,pup:[.36,.36,2],bulge:.075,open:.56,col:[[.30,.135,.035],[.17,.115,.055],[.045,.05,.045]],tap:[.05,.012,.006],lash:[26,.050,.0013]},
 cow:{th:1.06,pup:[.60,.40,2.5],bulge:.045,open:.80,col:[[.13,.045,.018],[.085,.032,.014],[.016,.008,.006]],tap:[.012,.085,.10],lash:[30,.074,.0017]},
 goat:{th:.98,pup:[.68,.20,6],bulge:.05,open:.78,col:[[.44,.22,.035],[.60,.36,.07],[.20,.105,.02]],tap:[.02,.09,.07],lash:[24,.046,.0014]}};
// one clock for every eye; dil: how wide the dark has made them
export const EYE={t:{value:0},dil:{value:1}};
// where they look, all of them together: hold, then jump
const h1=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x);};
export const gaze=(t,o)=>{const T=1.15,k=Math.floor(t/T),f=t-k*T,g=n=>h1(n)<.45?g0(n-1):g0(n),g0=n=>[(h1(n*2.3)-.5)*.62,(h1(n*3.9)-.5)*.30],a=g(k-1),b=g(k),e=ss(0,.07,f),j=.006;o.rotation.y=a[0]+(b[0]-a[0])*e+Math.sin(t*9.1)*j;o.rotation.x=a[1]+(b[1]-a[1])*e+Math.sin(t*7.3)*j;};

const cv=(w,h,f,srgb)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.flipY=false;t.anisotropy=8;return t;};
// iris, unrolled: across = round the pupil, down = pupil edge to white. r: height of the tissue, g: pigment, b: crypts
const irisTex=()=>cv(1024,256,(x,w,h)=>{x.fillStyle='rgb(92,110,0)';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
 const line=(x0,y0,y1,wob,lw,col)=>{for(const o of[-w,0,w]){x.strokeStyle=col;x.lineWidth=lw;x.beginPath();let px=x0+o;x.moveTo(px,y0);const n=7;for(let i=1;i<=n;i++){const u=i/n;px=x0+o+Math.sin(u*4+x0)*wob;x.lineTo(px,y0+(y1-y0)*u);}x.stroke();}};
 for(let i=0;i<1500;i++){const v=rnd(50,255)|0,g=rnd(40,225)|0;line(rnd(0,w),rnd(70,130),rnd(170,262),rnd(1,9),rnd(.7,3),`rgba(${v},${g},0,.5)`);}
 for(let i=0;i<620;i++){const v=rnd(70,240)|0;line(rnd(0,w),-2,rnd(50,96),rnd(0,3),rnd(.8,3),`rgba(${v},${rnd(120,255)|0},0,.5)`);}
 // crypts: gaps between the strands, with a lit lip
 for(let i=0;i<46;i++){const a=rnd(0,w),b=rnd(88,150),rx=rnd(5,15),ry=rnd(10,30);for(const o of[-w,0,w]){x.fillStyle='rgba(10,60,190,.75)';x.beginPath();x.moveTo(a+o,b-ry);x.quadraticCurveTo(a+o+rx,b,a+o,b+ry);x.quadraticCurveTo(a+o-rx,b,a+o,b-ry);x.fill();x.strokeStyle='rgba(235,170,0,.55)';x.lineWidth=1.6;x.stroke();}}
 // the collarette, a frayed ring
 for(let q=0;q<3;q++){x.strokeStyle=`rgba(255,210,0,${.55-.12*q})`;x.lineWidth=4-q;x.beginPath();for(let i=0;i<=w;i+=4){const u=i/w*2*PI,y=84+q*5+7*Math.sin(u*13+q)+5*Math.sin(u*29+2*q)+3*Math.sin(u*47);i?x.lineTo(i,y):x.moveTo(i,y);}x.stroke();}
 // folds from opening and closing
 for(let k=0;k<4;k++){x.strokeStyle='rgba(30,70,0,.30)';x.lineWidth=5;x.beginPath();for(let i=0;i<=w;i+=6){const u=i/w*2*PI,y=164+k*20+4*Math.sin(u*5+k*2)+3*Math.sin(u*11+k);i?x.lineTo(i,y):x.moveTo(i,y);}x.stroke();}
 // ruff
 for(let i=0;i<w;i+=9){x.fillStyle=i%18?'rgb(30,20,0)':'rgb(150,40,0)';x.fillRect(i,0,9,9);}});
// the white, unrolled: edge of the iris at the top, the back of the eye below. r: vessels on top, g: hair-thin ones, b: deep and blurred
const veinTex=()=>cv(1024,512,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';x.lineCap='round';
 const br=(px,py,a,lw,len,c,d)=>{let n=0;while(n<len&&py>16&&py<h+20){const st=rnd(5,11),nx=px+Math.sin(a)*st*1.2,ny=py-Math.cos(a)*st;for(const o of[-w,0,w]){x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(px+o,py);x.lineTo(nx+o,ny);x.stroke();}px=nx;py=ny;n+=st;a+=rnd(-.42,.42)-a*.05;lw*=.985;if(d&&Math.random()<.13)br(px,py,a+rnd(.5,1)*(Math.random()<.5?-1:1),lw*.62,len*rnd(.2,.5),c,d-1);}};
 // deep ones: drawn, shrunk, and blown back up
 for(let i=0;i<16;i++)br(rnd(0,w),h+8,rnd(-.4,.4),rnd(6,12),rnd(200,420),'rgba(0,0,170,.8)',1);{const c=document.createElement('canvas');c.width=96;c.height=48;const y=c.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(x.canvas,0,0,96,48);x.globalCompositeOperation='source-over';x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,h);x.globalCompositeOperation='lighter';}
 for(let i=0;i<24;i++)br(rnd(0,w),h+8,rnd(-.5,.5),rnd(2.2,4.6),rnd(220,470),'rgba(210,0,0,.85)',3);
 for(let i=0;i<110;i++)br(rnd(0,w),rnd(h*.4,h),rnd(-1.4,1.4),rnd(.8,1.5),rnd(60,230),'rgba(0,200,0,.55)',2);});

const ballGeo=K=>{const rows=[],n=30,m=48;for(let i=0;i<=n;i++){const u=i/n;rows.push(u<.62?u/.62*K.th*1.12:K.th*1.12+(u-.62)/.38*(PI*.80-K.th*1.12));}
 const R=t=>{const q=t/(K.th*1.04);return S*(1+(q<1?K.bulge*Math.pow(1-q*q,1.35):0));},p=[],nm=[],ix=[];rows.forEach((t,i)=>{const r=R(t),e=.002,d=(R(t+e)-R(Math.max(0,t-e)))/(t<e?t+e:2*e),dr=d*Math.sin(t)+r*Math.cos(t),dz=d*Math.cos(t)-r*Math.sin(t),l=Math.hypot(dr,dz);for(let j=0;j<=m;j++){const a=j/m*2*PI,c=Math.cos(a),s=Math.sin(a);p.push(r*Math.sin(t)*c,r*Math.sin(t)*s,r*Math.cos(t));nm.push(-dz/l*c,-dz/l*s,i?dr/l:1);if(i<n&&j<m){const A=i*(m+1)+j,B=A+m+1;ix.push(A,B,A+1,A+1,B,B+1);}}});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nm,3));g.setIndex(ix);return g;};

const ballMat=(K,T)=>{const U={tI:{value:T.iris()},tV:{value:T.vein()},eT:EYE.t,eD:EYE.dil,lid:{value:new THREE.Vector2(.6,.3)},gz:{value:new THREE.Vector2()},K0:{value:new THREE.Vector4(K.th,...K.pup)},c0:{value:new THREE.Vector3(...K.col[0])},c1:{value:new THREE.Vector3(...K.col[1])},c2:{value:new THREE.Vector3(...K.col[2])},tap:{value:new THREE.Vector3(...K.tap)}};
 const m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.4,clearcoat:1,clearcoatRoughness:.025,specularIntensity:.5});m.customProgramCacheKey=()=>'eyeball';m.envMap=T.room;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 eP,eN,eC,aX,aY,aZ;').replace('#include <begin_vertex>','#include <begin_vertex>\neP=position*10.;eN=normal;eC=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz*10.;aX=normalize(normalMatrix*vec3(1.,0.,0.));aY=normalize(normalMatrix*vec3(0.,1.,0.));aZ=normalize(normalMatrix*vec3(0.,0.,1.));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 eP,eN,eC,aX,aY,aZ;uniform sampler2D tI,tV;uniform float eT,eD;uniform vec2 lid,gz;uniform vec4 K0;uniform vec3 c0,c1,c2,tap;
vec4 round_(sampler2D t,float a,float v,float n){float u=a/6.2831853,u2=fract(u+.5);vec2 dx=vec2(abs(dFdx(u))<abs(dFdx(u2))?dFdx(u):dFdx(u2),dFdx(v)),dy=vec2(abs(dFdy(u))<abs(dFdy(u2))?dFdy(u):dFdy(u2),dFdy(v));return textureGrad(t,vec2(u*n,v),dx*vec2(n,1.),dy*vec2(n,1.));}
float hole(float a){vec2 q=abs(vec2(cos(a)/(K0.y*eD),sin(a)/(K0.z*eD)));return pow(pow(q.x,K0.w)+pow(q.y,K0.w),-1./K0.w);}
float eIn=0.,eH=0.;vec3 eBump=vec3(0.,0.,1.),eGlow=vec3(0.);`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{vec3 V3_=normalize(eP-eC),N3=normalize(eN),D=normalize(eP);float th=acos(clamp(D.z,-1.,1.)),L=sin(K0.x),zI=cos(K0.x)-.015;
 // the white
 float ph=atan(D.y,D.x),v=clamp((th-K0.x)/(2.15-K0.x),0.,1.);vec4 b=round_(tV,ph,v,1.);{vec4 s4=texture2D(tV,vec2(ph/6.2831853,v),4.);b.r=b.r*.16+s4.r*.55;b.g=b.g*.10+s4.g*.35;b.b=max(b.b,s4.b);}
 float beat=fract(eT*1.05-v*.22),pu=exp(-beat*5.5)+.45*exp(-fract(beat-.24)*8.);
 float run=.78+.22*sin(v*70.+ph*3.-eT*5.5);
 vec3 w=mix(vec3(.80,.745,.69),vec3(.78,.42,.34),smoothstep(.06,.62,v));w=mix(w,vec3(.63,.55,.60),b.b*.42);
 float near=.55+.45*smoothstep(.0,.25,v);
 w=mix(w,vec3(.60,.03,.022),clamp(b.r*(.95+.45*pu)*run*near*1.25,0.,.95));w=mix(w,vec3(.74,.17,.13),clamp(b.g*(.85+.5*pu)*near,0.,.85));w*=mix(vec3(1.),vec3(1.03,.93,.91),pu*(.3+.7*v));
 // going in through the cornea
 vec3 Rf=refract(V3_,N3,1./1.376);float dn=max(-Rf.z,.22);vec2 q=(eP+Rf*((eP.z-zI)/dn)).xy/L;float r=length(q),a=atan(q.y,q.x),rp=hole(a)*(1.+.02*sin(eT*1.7)+.012*sin(eT*4.1));
 float t=clamp((r-rp)/(1.-rp),0.,1.);vec4 f=round_(tI,a,t*.96+.02,1.),f2=round_(tI,a+1.7,t*.96+.02,2.);float ht=f.r*.7+f2.r*.3;
 vec3 ir=mix(c0,c1,smoothstep(.12,.42,t+(f.g-.5)*.16));ir=mix(ir,c2,smoothstep(.66,1.02,t+(f.r-.5)*.12));
 ir*=.42+1.25*ht;ir=mix(ir,ir*vec3(1.35,1.15,.8),f.g*f.g*.55);ir*=1.-.72*f.b;ir*=mix(.35,1.,smoothstep(0.,.07,t));
 // light falls through the dome and pools on the far side
 float pool=1.;
#if NUM_DIR_LIGHTS>0
 {vec3 l=directionalLights[0].direction;vec3 k=vec3(dot(l,aX),dot(l,aY),dot(l,aZ));pool=.62+1.05*smoothstep(-.35,1.,-dot(q,normalize(k.xy+1e-4))*(.4+.6*max(k.z,0.)))+.25*(1.-r);}
#endif
 ir*=pool*2.1;
 // grape-dark lumps some grazing animals carry on the upper rim of the pupil
 if(K0.w>2.2){vec2 g=q-vec2(0.,K0.z*eD*1.0);float l=0.;for(int i=0;i<5;i++){float fi=float(i)-2.;l=max(l,1.-length((g-vec2(fi*.13,-.012*fi*fi))/vec2(.085,.065+.02*sin(fi*5.))));}ir=mix(ir,vec3(.012,.007,.005)*(1.+3.*l),smoothstep(0.,.18,l));}
 // the hole, and the lens standing in it
 float aa=fwidth(r)*1.2+.012,pp=1.-smoothstep(rp-aa,rp+aa,r);
 vec2 ql=(eP+Rf*((eP.z-zI+.20)/dn)).xy/L;float rl=length(ql);vec3 nl=normalize(vec3(ql*.75,1.));
 float ring=.5+.5*sin(rl*34.);vec3 le=vec3(.0035,.0035,.0045)+vec3(.018,.021,.027)*exp(-rl*rl*3.)*(.75+.25*ring)+vec3(.012,.016,.022)*smoothstep(.45,.95,rl);
 float ax=max(dot(-V3_,normalize(vec3(-ql*.25,1.))),0.);le+=tap*pow(ax,10.)*(.65+.35*ring);
 vec3 gl=vec3(0.);
#if NUM_DIR_LIGHTS>0
 {vec3 l=directionalLights[0].direction;vec3 k=normalize(vec3(dot(l,aX),dot(l,aY),dot(l,aZ)));vec3 hv=normalize(k-V3_);gl+=vec3(.85,.80,.62)*pow(max(dot(nl,hv),0.),420.)*.35;vec3 nb=normalize(vec3(-ql*.9,1.));gl+=vec3(.9,.72,.45)*pow(max(dot(nb,hv),0.),900.)*.30;}
#endif
 ir=mix(ir,le,pp);eGlow=gl*pp;
 eIn=1.-smoothstep(K0.x-.045,K0.x+.045,th+(b.g-.2)*.02);
 w=mix(w,w*vec3(.42,.40,.44),(1.-smoothstep(0.,.13,th-K0.x))*.75);
 diffuseColor.rgb=mix(w,ir,eIn);
 eH=mix(0.,ht*(1.-pp),eIn);eBump=normalize(vec3(-q*.32*(1.-pp),1.));
 // under the lids it is dark and wet
 vec2 el=vec2(D.y,D.z);float cg=cos(gz.x),sg=sin(gz.x);vec2 e2=vec2(D.y*cg-D.z*sg,D.y*sg+D.z*cg);float fi=atan(e2.x,max(e2.y,.001));
 float up=lid.x-fi,dw=fi+lid.y;diffuseColor.rgb*=mix(vec3(.20,.13,.12),vec3(1.),smoothstep(-.02,.42,up))*mix(vec3(.55,.42,.40),vec3(1.),smoothstep(-.02,.16,dw));
 eN_wet=smoothstep(.085,.02,dw)*step(0.,dw+.03);}`)
  .replace('float eIn=0.,','float eN_wet=0.,eIn=0.,')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.42,.85,eIn);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 glassN=normal;{vec3 nI=normalize(aX*eBump.x+aY*eBump.y+aZ*eBump.z);normal=normalize(mix(normal,nI,eIn));vec3 dpx=dFdx(vViewPosition),dpy=dFdy(vViewPosition);float hx=dFdx(eH),hy=dFdy(eH);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dt=dot(dpx,r1);normal=normalize(abs(dt)*normal+sign(dt)*(hx*r1+hy*r2)*mix(.0010,.0034,eIn));}`)
  // the tear lying along the lower lid
  .replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\nclearcoatNormal=normalize(glassN+aY*eN_wet*.85);')
  .replace('#include <opaque_fragment>','outgoingLight+=eGlow;\n#include <opaque_fragment>');};
 m.userData.U=U;return m;};

// a lid: e runs from the wet edge up over the ball, a from corner to corner. Folds are real, the finest are only drawn.
const lidGeo=(up,K)=>{const na=64,E=[-.05,-.03,0,.022,.045,.07,.10];for(let i=1;i<=34;i++)E.push(.10+i/34*(PI/2-.10));const p=[],uv=[],ix=[],G=(x,c,w)=>Math.exp(-Math.pow((x-c)/w,2));
 const F=up?[[.17,.024,.030],[.40,.105,.046],[.58,.055,.042],[.76,.062,.05],[.97,.040,.05]]:[[.15,.022,.028],[.33,.060,.040],[.53,.085,.050],[.75,.050,.05],[.99,.034,.05]];
 for(const e of E)for(let j=0;j<=na;j++){const a=-.22+j/na*(PI+.44),w=Math.max(0,Math.sin(a)),f=Math.pow(w,.55);
  let r=e<=.07?1.018+.105*Math.pow(ss(-.05,.07,e),.8):1.123;const ee=e+.012*Math.sin(a*7+(up?0:2))+.008*Math.sin(a*17);
  if(e>.07){r+=(up?.050:.045)*G(ee,up?.27:.24,.10)*f;F.forEach(([c,d,wd],k)=>{const q=c*(up?.62+.42*w:.70+.34*w)+.02*Math.sin(a*3+k*1.9);r-=d*G(ee,q,wd)*(.35+.65*f)*(.75+.25*Math.sin(a*5+k*2.4));r+=d*.62*G(ee,q+wd*1.9,wd*1.25)*f;});
   // crow's feet
   const cn=Math.pow(1-w,1.5)*ss(.08,.2,e);r+=cn*.020*Math.sin(ee*34+a*3);}
  const c=Math.max(0,e),y=Math.sin(c)*r+(e<0?e*.25:0),h=Math.cos(c)*r;p.push(Math.cos(a)*h*S,(up?y:-y)*S,Math.sin(a)*h*S);uv.push(a,e);}
 const n=na+1;for(let i=0;i<E.length-1;i++)for(let j=0;j<na;j++){const A=i*n+j,B=A+n;up?ix.push(A,B,A+1,A+1,B,B+1):ix.push(A,A+1,B,A+1,B+1,B);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;};
const lidMat=(m,sk)=>{const U={tS:{value:sk},eT:EYE.t};m.side=THREE.DoubleSide;m.clearcoat=.5;m.clearcoatRoughness=.32;m.roughness=.55;m.customProgramCacheKey=()=>'eyelid';
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 lU;varying vec3 lP;').replace('#include <begin_vertex>','#include <begin_vertex>\nlU=uv;lP=position*10.;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 lU;varying vec3 lP;uniform sampler2D tS;uniform float eT;float lH=0.,lR=0.;`)
  .replace('#include <color_fragment>',`#include <color_fragment>
{float a=lU.x,e=lU.y,w=max(sin(a),0.);vec3 k0=texture2D(tS,vec2(a*.42,e*.55)).rgb,k1=texture2D(tS,vec2(a*.62,e*.80)).rgb;
 float wv=e+.020*sin(a*9.)+.013*sin(a*23.+e*9.);float fine=pow(.5+.5*sin(wv*44.+k0.g*4.),4.)*.62+pow(.5+.5*sin(wv*83.+a*2.+k0.g*6.),5.)*.28;float cr=pow(.5+.5*sin(a*46.+sin(e*21.)*1.6+k0.g*8.),5.)*.35;
 lR=1.-smoothstep(.03,.085,e);float body=1.-lR;lH=(-fine*1.05-cr*.55+k1.r*.13)*body;
 vec3 base=diffuseColor.rgb;float lum=dot(base,vec3(.3,.6,.1));
 float beat=fract(eT*1.05-.1),pu=exp(-beat*5.5)+.45*exp(-fract(beat-.24)*8.);
 // thin skin: blood shows, most of all by the edge
 vec3 fl=mix(vec3(.62,.20,.16),vec3(.42,.10,.08),1.-smoothstep(.0,.5,lum));
 base=mix(base,base*vec3(1.12,.70,.66)+vec3(.05,.004,.004),(.30+.12*pu)*(1.-smoothstep(.05,.75,e)));
 base*=1.-.42*fine*body-.16*cr*body;
 float vn=pow(k0.b,1.4)*smoothstep(.08,.2,e);base=mix(base,mix(vec3(.36,.10,.16),vec3(.30,.16,.30),.5+.5*sin(a*4.)),vn*(.10+.08*pu)*smoothstep(.03,.25,lum));
 base=mix(base,fl*(1.+.25*pu),lR*.86);
 // the root of the lashes and the inner lip
 base*=1.-.35*(smoothstep(.055,.075,e)*(1.-smoothstep(.085,.12,e)));base*=mix(.45,1.,smoothstep(-.05,.0,e));
 diffuseColor.rgb=base;}`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.56,.18,lR);')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
vec3 lN=normal;{vec3 dpx=dFdx(vViewPosition),dpy=dFdy(vViewPosition);float hx=dFdx(lH),hy=dFdy(lH);vec3 r1=cross(dpy,normal),r2=cross(normal,dpx);float dt=dot(dpx,r1);normal=normalize(abs(dt)*normal+sign(dt)*(hx*r1+hy*r2)*.0022);}`)
  .replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\nclearcoatNormal=normalize(mix(normal,lN,.4));')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=mix(.45,2.,lR);material.clearcoatRoughness=mix(.34,.08,lR);')
  .replace('#include <opaque_fragment>',`{float nv=saturate(dot(lN,normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*vec3(1.,.28,.20)*(.05+.40*pow(1.-nv,2.))*smoothstep(1.2,.1,lU.y);}
#include <opaque_fragment>`);};return m;};
// lashes: bent, uneven, crossing their neighbours
const lashGeo=(K,up)=>{const [n,L,R]=K.lash,p=[],ix=[],N=up?n:n*.6|0;for(let i=0;i<N;i++){const u=(i+.5+rnd(-.38,.38))/N,a=.42+u*(PI-.84),out=(u-.5)*1.15+rnd(-.16,.16),len=(up?L:L*.42)*(.62+.55*Math.sin(u*PI))*rnd(.78,1.12),rr=(up?R:R*.7)*rnd(.8,1.15),A=[Math.cos(a)*1.105*S,0,Math.sin(a)*1.105*S],sg=5,s0=p.length/3;
 for(let k=0;k<=sg;k++){const t=k/sg,f=len*(t*.92-.18*t*t),v=(up?1:-1)*len*(-.16*t+.86*t*t),dx=Math.cos(a)*f+out*-1*len*.55*t,c=[A[0]+dx,A[1]+v,A[2]+Math.sin(a)*f],r=rr*(1-t*.93);for(let q=0;q<3;q++){const b=q/3*2*PI;p.push(c[0]+Math.cos(b)*r*Math.sin(a),c[1]+Math.sin(b)*r,c[2]-Math.cos(b)*r*Math.cos(a));}if(k<sg)for(let q=0;q<3;q++){const x=s0+k*3+q,y=s0+k*3+(q+1)%3;ix.push(x,x+3,y,y,x+3,y+3);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;};

export function eyeKit(sk,meaty,room){const G={},once=(k,f)=>G[k]||(G[k]=f()),T={room,iris:()=>once('ti',irisTex),vein:()=>once('tv',veinTex)};
 const hair=new THREE.MeshPhysicalMaterial({color:0x140d0a,roughness:.38,side:THREE.DoubleSide}),wet=new THREE.MeshPhysicalMaterial({color:0xb8635a,roughness:.3,clearcoat:1,clearcoatRoughness:.06,envMap:room});
 return kind=>()=>{const K=KIND[kind],g=new THREE.Group(),b=new THREE.Group(),M=(q,m)=>{const o=new THREE.Mesh(q,m);o.castShadow=true;return o;};g.add(b);b.position.z=-.012;
  const bm=ballMat(K,T),ball=M(once('b'+kind,()=>ballGeo(K)),bm);ball.castShadow=false;const lm=lidMat(meaty(),sk),up=M(once('u',()=>lidGeo(1,K)),lm),lo=M(once('l',()=>lidGeo(0,K)),lm);
  up.add(M(once('lu'+kind,()=>lashGeo(K,1)),hair));lo.add(M(once('ll'+kind,()=>lashGeo(K,0)),hair));
  const ca=M(once('ca',()=>{const q=new THREE.SphereGeometry(.0135,14,10);const p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.10*Math.sin(x*420+y*260)+.07*Math.sin(y*600+z*300);p.setXYZ(i,x*1.35*k,y*.62*k,z*.55*k);}q.computeVertexNormals();return q;}),wet);ca.castShadow=false;ca.position.set(.0885,-.010,.034);ca.rotation.y=1.1;b.add(ball,up,lo,ca);
  ball.onBeforeRender=()=>{const u=bm.userData.U;u.lid.value.set(-up.rotation.x,lo.rotation.x);u.gz.value.set(ball.rotation.x,ball.rotation.y);};
  // the corner with the pink in it belongs on the side of the nose
  g.userData={eye:1,lu:up,lo,ball,own:[bm],skinned:[lm],open:K.open,ph:Math.random()*4,nose:m=>{const k=m.elements[0]<0?-1:1;ca.position.x=.0885*k;ca.rotation.y=1.1*k;}};return g;};}
