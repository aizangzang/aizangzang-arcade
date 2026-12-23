// 아이장장 — 실사 사진 표정 엔진 (WebGL2, 라이브러리 없음)
// 원칙: 색은 항상 "진짜 사진들의 평균"(가중치 합=1)이라 타지 않고, 모양만 손가락을 따라 부드럽게 휜다. 눈알/윗니는 머리뼈, 아랫니/혀는 턱에 고정.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const soft=(v,l)=>l*Math.tanh(v/l);
// [id, landmark, region, features used, x range, y range(up,down), warp radius, warp limit]
export const HANDLES=[
 {id:'mL',lm:61,x:[-75,60],y:[-80,75],s:62,lim:44},{id:'mR',lm:291,x:[-60,75],y:[-80,75],s:62,lim:44},
 {id:'lipU',lm:0,x:[-45,45],y:[-38,24],s:40,lim:20},{id:'lipD',lm:17,x:[-50,50],y:[-34,100],s:52,lim:30},
 {id:'bL',lm:105,x:[-14,14],y:[-46,34],s:52,lim:30},{id:'bR',lm:334,x:[-14,14],y:[-46,34],s:52,lim:30},
 {id:'biL',lm:55,x:[-20,26],y:[-42,34],s:38,lim:24},{id:'biR',lm:285,x:[-26,20],y:[-42,34],s:38,lim:24},
 {id:'eL',dx:-18,lm:159,x:[0,0],y:[-18,46],s:30,lim:9,sm:1},{id:'eR',dx:18,lm:386,x:[0,0],y:[-18,46],s:30,lim:9,sm:1},
 {id:'uL',dx:-18,lm:145,x:[0,0],y:[-24,12],s:30,lim:8,sm:1},{id:'uR',dx:18,lm:374,x:[0,0],y:[-24,12],s:30,lim:8,sm:1},
 {id:'gaze',lm:468,x:[-30,30],y:[-17,17],gaze:1,sm:1},
 {id:'nose',lm:4,x:[-26,26],y:[-26,16],s:58,lim:26},
 {id:'tongue',lm:13,x:[-80,80],y:[-85,135],gaze:1,tongue:1,sm:1}];
const HI=Object.fromEntries(HANDLES.map((h,i)=>[h.id,i]));
// regions: which handle coordinates decide which photos are mixed there  [landmark, axis, scale(px), handle]
const REG=[
 {n:'browL',f:[[105,1,16,'bL'],[55,1,16,'biL'],[55,0,14,'biL']]},{n:'browR',f:[[334,1,16,'bR'],[285,1,16,'biR'],[285,0,14,'biR']]},
 {n:'eyeL',f:[[159,1,9,'eL'],[145,1,8,'uL'],[55,1,30,'biL'],[105,1,30,'bL']]},{n:'eyeR',f:[[386,1,9,'eR'],[374,1,8,'uR'],[285,1,30,'biR'],[334,1,30,'bR']]},
 {n:'mouthL',f:[[61,0,24,'mL'],[61,1,24,'mL'],[0,1,16,'lipU'],[17,1,26,'lipD'],[0,0,22,'lipU']]},{n:'mouthR',f:[[291,0,24,'mR'],[291,1,24,'mR'],[0,1,16,'lipU'],[17,1,26,'lipD'],[0,0,22,'lipU']]}];
const TOP=4,NR=REG.length;
const CM=`const vec4 RG=vec4(__CX__,.045,__BE__,__EM__);
 void regs(vec2 p,out float r[6]){float R=smoothstep(RG.x-RG.y,RG.x+RG.y,p.x);float eye=smoothstep(RG.z-.012,RG.z+.012,p.y);float m=smoothstep(RG.w-.05,RG.w+.05,p.y);
  float b=(1.-eye)*(1.-m),e=eye*(1.-m);r[0]=b*(1.-R);r[1]=b*R;r[2]=e*(1.-R);r[3]=e*R;r[4]=m*(1.-R);r[5]=m*R;}`;
export async function createFace(canvas,BASE,onProg=()=>{}){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl)throw new Error('이 브라우저는 WebGL2를 지원하지 않아요');
 const F=await(await fetch(BASE+'face.json')).json();const [BX,BY,BS]=F.box,T=F.T,G=F.G,K=F.names.length,W=F.W,H=F.H;
 let done=0;const tot=K+10;const img=async n=>{const b=await(await fetch(BASE+n+'.webp')).blob();let r;try{r=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none'});}catch(e){r=await createImageBitmap(b);}onProg(++done/tot);return r;};
 const tex=(unit,src,mip)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);const p=gl.texParameteri.bind(gl,gl.TEXTURE_2D);p(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);p(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);p(gl.TEXTURE_MAG_FILTER,gl.LINEAR);p(gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(mip)gl.generateMipmap(gl.TEXTURE_2D);return t;};
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 const names=['base','hair','mask','sclera','iris','up','lo','tongue','under'];const ims=await Promise.all(names.map(img));names.forEach((n,i)=>tex(i+2,ims[i],n==='base'||n==='hair'||n==='tongue'||n==='under'));
 const arr=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D_ARRAY,arr);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,1,gl.RGB8,T,T,K);
 for(const [a,b] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,a,b);
 let qi=0;await Promise.all(Array.from({length:6},async()=>{while(qi<K){const k=qi++;const im=await img('t_'+F.names[k]);gl.activeTexture(gl.TEXTURE0);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,k,T,T,1,gl.RGB,gl.UNSIGNED_BYTE,im);im.close&&im.close();}}));
 const fi=new Int16Array(await(await fetch(BASE+'field.bin')).arrayBuffer());const fd=Float32Array.from(fi,v=>v/32/BS);
 const ft=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D_ARRAY,ft);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RG32F,G,G,K,0,gl.RG,gl.FLOAT,fd);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAG_FILTER,gl.NEAREST);onProg(1);
 const LR=F.Lref,cxr=(LR[168][0]-BX)/BS,be=((LR[159][1]+LR[386][1])/2-26-BY)/BS,em=((LR[5][1]*.6+LR[195][1]*.4)-BY)/BS;
 const cm=CM.replace('__CX__',cxr.toFixed(4)).replace('__BE__',be.toFixed(4)).replace('__EM__',em.toFixed(4));
 const NH=HANDLES.length;
 const prog=(v,f)=>{const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DArray;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));gl.attachShader(p,o);}gl.bindAttribLocation(p,0,'q');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a);}return {p,u};};
 const WU=`uniform int ix[${NR*TOP}];uniform float wt[${NR*TOP}];`;
 const skin=prog(`${cm}${WU} in vec2 q;uniform sampler2DArray field;uniform vec4 view;uniform vec4 wc[${NH}];uniform vec2 ww[${NH}];out vec2 vq;out vec2 vp;
  void main(){float r[6];regs(q,r);ivec2 g=ivec2(q*${(G-1).toFixed(1)}+.5);vec2 o=vec2(0.);
   for(int a=0;a<${NR};a++){if(r[a]<.001)continue;for(int b=0;b<${TOP};b++){int i=a*${TOP}+b;if(wt[i]>.001)o+=r[a]*wt[i]*texelFetch(field,ivec3(g,ix[i]),0).xy;}}
   vec2 p=(q+o)*${BS.toFixed(1)}+vec2(${BX.toFixed(1)},${BY.toFixed(1)});vec2 d=vec2(0.);
   for(int i=0;i<${NH};i++){vec2 e=p-wc[i].xy;d+=ww[i]*exp(-dot(e,e)*wc[i].z);}
   float ed=smoothstep(0.,.1,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));p+=d*ed;
   vq=q;vp=p;gl_Position=vec4((p-view.xy)*view.zw*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`,
 `${cm}${WU} in vec2 vq;in vec2 vp;out vec4 oc;uniform sampler2DArray tiles;uniform sampler2D base,hair,mask,sclera,iris,up,lo;uniform vec4 eyeL,eyeR,sclR,upR,loR;uniform vec4 jaw;uniform float gap,blush;
  vec3 eyeball(vec2 p,float dep){vec3 c=texture(sclera,(p-sclR.xy)/sclR.zw).rgb;bool L=p.x<${LR[168][0].toFixed(1)};vec4 e=L?eyeL:eyeR;vec2 u=(p-e.xy)/e.z*.5+.5;float ox=L?0.:.5;
   if(u.x>.01&&u.x<.99&&u.y>.01&&u.y<.99){vec4 i=texture(iris,vec2(ox+u.x*.25,u.y));c=mix(c,i.rgb,i.a);}
   vec2 g=(p-mix(vec2(e.w,L?${F.iris[0].c[1].toFixed(1)}:${F.iris[1].c[1].toFixed(1)}),e.xy,.35))/e.z*.5+.5;c*=mix(.42,1.,smoothstep(0.,1.,dep));
   if(g.x>.01&&g.x<.99&&g.y>.01&&g.y<.99)c+=texture(iris,vec2(ox+.25+g.x*.25,g.y)).rgb*.9;return c;}
  vec3 mouth(vec2 p,float dep){vec3 c=vec3(.16,.045,.05);vec4 l=texture(lo,(p-jaw.xy-loR.xy)/loR.zw);c=mix(c,l.rgb,l.a);vec2 pu=p-jaw.zw;vec4 t=texture(up,(pu-upR.xy)/upR.zw);c=mix(c,t.rgb,t.a);return c*mix(.42,1.,smoothstep(0.,.8,dep));}
  void main(){float r[6];regs(vq,r);vec3 c=vec3(0.);float n0=0.;
   for(int a=0;a<${NR};a++){if(r[a]<.002)continue;for(int b=0;b<${TOP};b++){int i=a*${TOP}+b;if(wt[i]>.004){c+=r[a]*wt[i]*texture(tiles,vec3(vq,float(ix[i]))).rgb;if(ix[i]==0)n0+=r[a]*wt[i];}else if(ix[i]>=0)c+=r[a]*wt[i]*texture(tiles,vec3(vq,0.)).rgb;}}
   vec4 m=texture(mask,vq);vec3 full=texture(base,vp/vec2(${W.toFixed(1)},${H.toFixed(1)})).rgb;
   if(m.r>.004)c=mix(c,eyeball(vp,m.b),m.r);if(m.g>.004)c=mix(c,mouth(vp,m.b),m.g*gap);
   float ha=texture(hair,vp/vec2(${W.toFixed(1)},${H.toFixed(1)})).r;c=mix(c,full,ha);
   float ed=1.-smoothstep(.76,.98,length((vq-vec2(.5,.52))/vec2(.5,.54)));c=mix(full,c,ed);oc=vec4(c,1.);}`);
 const back=prog(`in vec2 q;uniform vec4 view;out vec2 u;void main(){u=q;vec2 p=q*vec2(${W.toFixed(1)},${H.toFixed(1)});gl_Position=vec4((p-view.xy)*view.zw*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`,`in vec2 u;out vec4 oc;uniform sampler2D base;void main(){oc=vec4(texture(base,u).rgb,1.);}`);
 // tongue: its own strip of mesh, bent from inside the mouth to the finger. Clipped by the lip it comes out from under, behind the upper teeth.
 const UI=[78,191,80,81,82,13,312,311,310,415,308],DI=[78,95,88,178,87,14,317,402,318,324,308],TN=26,TC=6;
 const tng=prog(`layout(location=0) in vec2 q;layout(location=1) in vec2 t;uniform vec4 view;uniform vec2 sh;out vec2 u;out vec2 vp;void main(){u=t;vp=q+sh;gl_Position=vec4((vp-view.xy)*view.zw*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}`,
 `in vec2 u;in vec2 vp;out vec4 oc;uniform sampler2D tongue,under,up,lo;uniform vec2 cu[11],cd[11];uniform vec4 upR,loR,jaw;uniform float dn,shd,am;
  float cy(vec2 c[11],float x){if(x<=c[0].x)return c[0].y;for(int i=1;i<11;i++)if(x<=c[i].x)return mix(c[i-1].y,c[i].y,(x-c[i-1].x)/max(c[i].x-c[i-1].x,.01));return c[10].y;}
  void main(){float a=cy(cu,vp.x),b=cy(cd,vp.x),k=dn>.5?vp.y-a:b-vp.y;float al=smoothstep(-.5,2.5,k)*am;
   if(dn<.5){vec4 l=texture(lo,(vp-jaw.xy-loR.xy)/loR.zw);al*=1.-l.a*smoothstep(.44,.56,l.g);al*=mix(1.,smoothstep(-1.,3.,vp.y-a),smoothstep(.5,.6,u.y)*smoothstep(.31,.37,abs(u.x-.5)));}// tongue up: rooted behind the lower teeth, its wide base stays under the upper lip
   if(shd>.5){float s=dn>.5?textureLod(tongue,u,3.6).a:textureLod(under,u,3.4).a;oc=vec4(.2,.06,.05,s*.42*al);return;}
   vec4 c=dn>.5?texture(tongue,u):texture(under,u);if(dn>.5)al*=1.-texture(up,(vp-jaw.zw-upR.xy)/upR.zw).a;
   c.rgb*=mix(dn>.5?.4:.62,1.,smoothstep(0.,30.,k));oc=vec4(c.rgb,c.a*al);}`);
 const tva=gl.createVertexArray(),tvb=gl.createBuffer(),tve=gl.createBuffer(),TV=new Float32Array((TN+1)*(TC+1)*4);gl.bindVertexArray(tva);gl.bindBuffer(gl.ARRAY_BUFFER,tvb);gl.bufferData(gl.ARRAY_BUFFER,TV.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,16,8);
 {const ix=[];for(let j=0;j<TN;j++)for(let i=0;i<TC;i++){const a=j*(TC+1)+i;ix.push(a,a+1,a+TC+1,a+1,a+TC+2,a+TC+1);}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tve);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);}gl.bindVertexArray(null);
 gl.useProgram(tng.p);gl.uniform1i(tng.u.tongue,9);gl.uniform1i(tng.u.under,10);gl.uniform1i(tng.u.lo,8);gl.uniform1i(tng.u.up,7);
 const V=new Float32Array(G*G*2),I=[];for(let j=0;j<G;j++)for(let i=0;i<G;i++){V[(j*G+i)*2]=i/(G-1);V[(j*G+i)*2+1]=j/(G-1);if(i<G-1&&j<G-1){const a=j*G+i;if((i+j)&1)I.push(a,a+1,a+G,a+1,a+G+1,a+G);else I.push(a,a+1,a+G+1,a,a+G+1,a+G);}}
 const vb=gl.createBuffer();const mk=(d,ix)=>{const va=gl.createVertexArray();gl.bindVertexArray(va);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return {va,n:ix.length};};
 const gm=mk(V,I),gq=mk(new Float32Array([0,0,1,0,0,1,1,1]),[0,1,2,1,3,2]);
 for(const s of [skin,back]){gl.useProgram(s.p);['base','hair','mask','sclera','iris','up','lo'].forEach((n,i)=>s.u[n]&&gl.uniform1i(s.u[n],i+2));if(s.u.tiles)gl.uniform1i(s.u.tiles,0);if(s.u.field)gl.uniform1i(s.u.field,1);}
 // ---------- photo weights: closest real photos to what the fingers ask for ----------
 const LM=F.LM,D=(k,l,a)=>LM[k][l][a]-LM[0][l][a];
 const RW=REG.map(()=>{const w=new Float32Array(K);w[0]=1;return w;}),RC=RW.map(w=>w.slice());
 const RF=REG.map(R=>F.names.map((_,k)=>R.f.map(([l,a,s])=>D(k,l,a)/s)));
 const off=HANDLES.map(()=>({x:0,y:0,on:false}));
 function proj(w){const s=[...w].sort((a,b)=>b-a);let c=0,t=0;for(let i=0;i<s.length;i++){c+=s[i];const q=(c-1)/(i+1);if(s[i]-q>0)t=q;}for(let i=0;i<w.length;i++)w[i]=Math.max(0,w[i]-t);}
 const CF=[.06,1];
 function solve(r){const R=REG[r],w=RW[r],A=RF[r],nf=R.f.length;const tg=R.f.map(([l,a,s,h])=>{const o=off[HI[h]];return (a?o.y:o.x)/s;}),cf=R.f.map(([l,a,s,h])=>off[HI[h]].on?1:.05);
  const pen=A.map(f=>{let d=0;for(let i=0;i<nf;i++){d+=cf[i]*(f[i]-tg[i])**2;}return .16*d;});
  let L=0;for(const f of A){let d=0;for(let i=0;i<nf;i++)d+=cf[i]*f[i]*f[i];L=Math.max(L,d);}const st=1/(L*3+.5);
  const v=new Float32Array(nf);for(let it=0;it<24;it++){v.fill(0);for(let k=0;k<K;k++)if(w[k]>0)for(let i=0;i<nf;i++)v[i]+=w[k]*A[k][i];for(let i=0;i<nf;i++)v[i]=cf[i]*(v[i]-tg[i]);
   for(let k=0;k<K;k++){let g=pen[k]*.5;for(let i=0;i<nf;i++)g+=v[i]*A[k][i];w[k]-=st*g;}proj(w);}}
 const rg=q=>{const R=ss(cxr-.045,cxr+.045,q[0]),e=ss(be-.012,be+.012,q[1]),m=ss(em-.05,em+.05,q[1]),b=(1-e)*(1-m),y=e*(1-m);return [b*(1-R),b*R,y*(1-R),y*R,m*(1-R),m*R];};
 const LQ=LR.map(p=>rg([(p[0]-BX)/BS,(p[1]-BY)/BS]));
 const ixA=new Int32Array(NR*TOP),wtA=new Float32Array(NR*TOP);
 function lmPos(l){const r=LQ[l];let x=0,y=0;for(let a=0;a<NR;a++)if(r[a]>.001)for(let b=0;b<TOP;b++){const i=a*TOP+b,w=r[a]*wtA[i];if(w){x+=w*LM[ixA[i]][l][0];y+=w*LM[ixA[i]][l][1];}}return [x,y];}
 const wc=new Float32Array(NH*4),ww=new Float32Array(NH*2),rs=HANDLES.map(()=>[0,0]);let tg=[0,0],view=[0,0,1/W,1/H],gz=[0,0],lid=0,jaw=[0,0,0,0],gap=0;
 function warpAt(p){let x=p[0],y=p[1];for(let i=0;i<NH;i++){const ex=p[0]-wc[i*4],ey=p[1]-wc[i*4+1],g=Math.exp(-(ex*ex+ey*ey)*wc[i*4+2]);x+=ww[i*2]*g;y+=ww[i*2+1]*g;}return [x,y];}
 function limit(o){// what a real face can do: lids can't cross, lips can't cross
  for(const [u,d] of [['eL','uL'],['eR','uR']]){const a=o[HI[u]],b=o[HI[d]];const ov=a.y-b.y-46;if(ov>0){a.y-=ov/2;b.y+=ov/2;}}
  const a=o[HI.lipU],b=o[HI.lipD];const ov=a.y-b.y-40;if(ov>0){a.y-=ov/2;b.y+=ov/2;}
  const L=o[HI.mL],R=o[HI.mR];const nx=(882+R.x)-(701+L.x);const dy=L.y-R.y,ey=Math.abs(dy)-92;if(ey>0){L.y-=Math.sign(dy)*ey/2;R.y+=Math.sign(dy)*ey/2;}if(nx<96){const e=(96-nx)/2;L.x-=e;R.x+=e;}}
 const mouthMid=()=>{const a=warpAt(lmPos(13)),b=warpAt(lmPos(14));return [(a[0]+b[0])/2,(a[1]+b[1])/2];};
 const api={F,off,HANDLES,HI,gl,limit,RC,
  set(id,x,y,on=true){const h=HANDLES[HI[id]],o=off[HI[id]];o.x=clamp(x,...h.x);o.y=clamp(y,...h.y);o.on=on;},
  clear(){off.forEach(o=>{o.x=o.y=0;o.on=false;});},
  setView(x,y,w,h){view=[x,y,1/w,1/h];},
  handlePos(i){const h=HANDLES[i];if(h.tongue){const m=mouthMid();return [m[0]+tg[0],m[1]+tg[1]];}if(h.gaze){const c=F.iris[0].c;return [c[0]+gz[0],c[1]+gz[1]];}const p=warpAt(lmPos(h.lm));if(h.dx)p[0]+=h.dx;return p;},
  // current displacement of a landmark from the neutral photo (px)
  move(l){const p=warpAt(lmPos(l));return [p[0]-LM[0][l][0],p[1]-LM[0][l][1]];},
  gaze:()=>gz,tongue:()=>Math.hypot(tg[0],tg[1]),
  // named expressions = the handle offsets measured on that photo
  pose(name){const k=F.names.indexOf(name);if(k<0)return null;return HANDLES.map(h=>h.gaze?{x:0,y:0}:{x:h.x[1]?clamp(D(k,h.lm,0),...h.x):0,y:clamp(D(k,h.lm,1),...h.y)});},
  update(dt,blink=0){limit(off);const k=1-Math.exp(-dt*16);
   const sv=[];if(blink>0)for(const id of ['eL','eR']){const o=off[HI[id]],u=off[HI[id==='eL'?'uL':'uR']];sv.push([o,o.y,o.on]);o.y=o.y+(44+u.y-o.y)*blink;o.on=true;}
   {const o=off[HI.tongue],s=o.y<-6?-1:1;let ty=o.y;if(Math.abs(ty)<Math.abs(o.x)*.55)ty=s*Math.abs(o.x)*.55;tg[0]+=(o.x-tg[0])*k;tg[1]+=(ty-tg[1])*k;}
   const ta=ss(5,30,Math.hypot(tg[0],tg[1])),lp=[off[HI.lipD],off[HI.lipU]].map(o=>[o,o.y,o.on]);if(ta>0){const [d,u]=lp.map(l=>l[0]);const n=(tg[1]<0?52:34)*ta+Math.max(0,u.y);if(d.y<n){d.y=n;d.on=true;}}// a tongue needs the lips to part
   const go=off[HI.gaze];gz[0]+=(go.x-gz[0])*k;gz[1]+=(go.y-gz[1])*k;
   // lids follow the eyeball a little when looking up/down
   const gs=[];for(const id of ['eL','eR']){const o=off[HI[id]];gs.push([o,o.y,o.on]);if(!o.on||blink===0){o.y+=gz[1]*.75;if(Math.abs(gz[1])>1)o.on=true;}}
   for(let r=0;r<NR;r++)solve(r);for(const [o,y,on] of gs){o.y=y;o.on=on;}for(const [o,y,on] of sv){o.y=y;o.on=on;}
   for(let r=0;r<NR;r++){const c=RC[r],w=RW[r],kk=blink>0&&(r===2||r===3)?1-Math.exp(-dt*45):k;for(let i=0;i<K;i++)c[i]+=(w[i]-c[i])*kk;
    const id=[...c.keys()].sort((a,b)=>c[b]-c[a]).slice(0,TOP);let s=0;for(const i of id)s+=c[i];id.forEach((i,b)=>{ixA[r*TOP+b]=i;wtA[r*TOP+b]=c[i]/s;});}
   // remaining distance finger <-> photos is closed by a soft, fold-free warp
   const P=HANDLES.map(h=>h.gaze?[0,0]:lmPos(h.lm));const e=HANDLES.map((h,i)=>{if(h.gaze||!off[i].on||(blink>0&&/^[eu][LR]$/.test(h.id)))return [0,0];const b=LM[0][h.lm];let dx=h.x[1]?b[0]+off[i].x-P[i][0]:0,dy=b[1]+off[i].y-P[i][1];const n=Math.hypot(dx,dy);if(n>.01){const m=soft(n,h.lim)/n;dx*=m;dy*=m;}return [dx,dy];});
   HANDLES.forEach((h,i)=>{rs[i][0]+=(e[i][0]-rs[i][0])*k;rs[i][1]+=(e[i][1]-rs[i][1])*k;wc[i*4]=P[i][0];wc[i*4+1]=P[i][1];wc[i*4+2]=h.gaze?1:1/(2*h.s*h.s);});
   const wv=rs.map(r=>r.slice());for(let it=0;it<6;it++)for(let i=0;i<NH;i++){if(HANDLES[i].gaze)continue;let x=0,y=0;for(let j=0;j<NH;j++){if(j===i||HANDLES[j].gaze)continue;const ex=P[i][0]-P[j][0],ey=P[i][1]-P[j][1],g=Math.exp(-(ex*ex+ey*ey)*wc[j*4+2]);x+=wv[j][0]*g;y+=wv[j][1]*g;}wv[i][0]+=((rs[i][0]-x)-wv[i][0])*.6;wv[i][1]+=((rs[i][1]-y)-wv[i][1])*.6;}
   for(let i=0;i<NH;i++){const h=HANDLES[i];if(h.gaze){ww[i*2]=ww[i*2+1]=0;continue;}const n=Math.hypot(wv[i][0],wv[i][1]),mx=h.s*.58,m=n>mx?mx/n:1;ww[i*2]=wv[i][0]*m;ww[i*2+1]=wv[i][1]*m;}
   const ch=warpAt(lmPos(17)),ns=warpAt(lmPos(2));jaw=[ch[0]-F.jaw17[0],ch[1]-F.jaw17[1],(ns[0]-LM[0][2][0])*.25,0];
   let gp=0;for(const [u,d] of [[13,14],[81,178],[311,402]])gp=Math.max(gp,warpAt(lmPos(d))[1]-warpAt(lmPos(u))[1]);gap=ss(4,12,gp);api.gapPx=gp;for(const [o,y,on] of lp){o.y=y;o.on=on;}},
  render(){gl.viewport(0,0,canvas.width,canvas.height);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
   gl.useProgram(back.p);gl.uniform4f(back.u.view,...view);gl.bindVertexArray(gq.va);gl.drawElements(gl.TRIANGLES,gq.n,gl.UNSIGNED_SHORT,0);
   gl.useProgram(skin.p);const u=skin.u;gl.uniform4f(u.view,...view);gl.uniform1iv(u.ix,ixA);gl.uniform1fv(u.wt,wtA);gl.uniform4fv(u.wc,wc);gl.uniform2fv(u.ww,ww);
   const [l,r]=F.iris;gl.uniform4f(u.eyeL,l.c[0]+gz[0],l.c[1]+gz[1],l.r,l.c[0]);gl.uniform4f(u.eyeR,r.c[0]+gz[0],r.c[1]+gz[1],r.r,r.c[0]);gl.uniform4f(u.sclR,...F.sclera);gl.uniform4f(u.upR,...F.up);gl.uniform4f(u.loR,...F.lo);gl.uniform4f(u.jaw,...jaw);gl.uniform1f(u.gap,gap);
   gl.bindVertexArray(gm.va);gl.drawElements(gl.TRIANGLES,gm.n,gl.UNSIGNED_SHORT,0);
   const L=Math.hypot(tg[0],tg[1]);if(L<3)return;
   const M=mouthMid(),cu=UI.map(i=>warpAt(lmPos(i))),cd=DI.map(i=>warpAt(lmPos(i))),dn=tg[1]>0,mw=cu[10][0]-cu[0][0];
   const T=[M[0]+tg[0],M[1]+tg[1]],P1=[M[0]+tg[0]*.28,M[1]+tg[1]*.62],bz=t=>[0,1].map(a=>(1-t)*(1-t)*M[a]+2*t*(1-t)*P1[a]+t*t*T[a]);
   const pl=Math.hypot(P1[0]-M[0],P1[1]-M[1])||1,bv=[(M[0]-P1[0])/pl,(M[1]-P1[1])/pl],BK=80,pts=[];for(let j=0;j<=TN;j++){const t=j/TN*(L+BK+4)-BK;if(t<0)pts.push([M[0]-bv[0]*t,M[1]-bv[1]*t]);else{const w=Math.min(1,t/L),b=bz(w),e=Math.max(0,t-L);if(e){const q=Math.hypot(T[0]-P1[0],T[1]-P1[1])||1;b[0]+=(T[0]-P1[0])/q*e;b[1]+=(T[1]-P1[1])/q*e;}pts.push(b);}}
   // texture: 306x368 px at 2x, tip on row 354, centre on column 152. Longer pull = the tongue stretches a little and gets thinner
   const st=Math.max(1,L/118),wd=Math.min(1,(mw-18)/152)*(1-.18*ss(60,150,L))*(1-.22*ss(.35,.85,Math.abs(tg[0])/L))*(dn?1:.8),hw=76.5*wd;let arc=0;const S=[0];for(let j=TN;j>0;j--){arc+=Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]);S.unshift(arc);}
   for(let j=0;j<=TN;j++){const a=pts[Math.max(0,j-1)],b=pts[Math.min(TN,j+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/n,ny=(b[0]-a[0])/n,s=(S[j]-4)/st;for(let i=0;i<=TC;i++){const c=i/TC*2-1,o=(j*(TC+1)+i)*4;TV[o]=pts[j][0]-nx*c*hw;TV[o+1]=pts[j][1]-ny*c*hw;TV[o+2]=i/TC;TV[o+3]=Math.max(.02,(354-s*2)/368);}}
   if(!dn){// lifted: we see the underside. Root stays on the jaw behind the lower teeth, only the tip follows the finger, so it foreshortens instead of spinning
    const R=[787+jaw[0],980+jaw[1]],dx=T[0]-R[0],dy=T[1]-R[1],LL=Math.hypot(dx,dy)||1,Q=[R[0]+dx*.18,R[1]+dy*.6],hu=72.5*Math.min(1,(mw-10)/150)*(1-.1*ss(120,190,LL)),pt=t=>{const c=clamp(t,0,1),b=[0,1].map(a=>(1-c)*(1-c)*R[a]+2*c*(1-c)*Q[a]+c*c*T[a]),e=t-c,d=t>1?[T[0]-Q[0],T[1]-Q[1]]:[Q[0]-R[0],Q[1]-R[1]],n=Math.hypot(d[0],d[1])||1;return [b[0]+d[0]/n*e*LL,b[1]+d[1]/n*e*LL];};
    for(let j=0;j<=TN;j++){const v=1-j/TN,t=(304-v*320)/290,c0=pt(t),a=pt(t-.02),b=pt(t+.02),n=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(a[1]-b[1])/n,ny=(b[0]-a[0])/n;for(let i=0;i<=TC;i++){const c=i/TC*2-1,o=(j*(TC+1)+i)*4;TV[o]=c0[0]+nx*c*hu;TV[o+1]=c0[1]+ny*c*hu;TV[o+2]=i/TC;TV[o+3]=v;}}}
   gl.useProgram(tng.p);const w=tng.u;gl.bindVertexArray(tva);gl.bindBuffer(gl.ARRAY_BUFFER,tvb);gl.bufferSubData(gl.ARRAY_BUFFER,0,TV);gl.uniform4f(w.view,...view);gl.uniform2fv(w.cu,cu.flat());gl.uniform2fv(w.cd,cd.flat());gl.uniform4f(w.upR,...F.up);gl.uniform4f(w.loR,...F.lo);gl.uniform4f(w.jaw,...jaw);gl.uniform1f(w.dn,dn?1:0);gl.uniform1f(w.am,dn?ss(3,12,L):ss(4,24,L));
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);for(const q of [1,0]){gl.uniform1f(w.shd,q);gl.uniform2f(w.sh,q?2:0,q?(dn?7:3):0);gl.drawElements(gl.TRIANGLES,TN*TC*6,gl.UNSIGNED_SHORT,0);}gl.disable(gl.BLEND);},
  // self check: smallest signed area ratio of the visible mesh (negative = folded/torn skin)
  foldCheck(){const N=G*G,Q=new Float32Array(N*2);for(let j=0;j<G;j++)for(let i=0;i<G;i++){const q=[i/(G-1),j/(G-1)],r=rg(q);let x=0,y=0;for(let a=0;a<NR;a++)if(r[a]>.001)for(let b=0;b<TOP;b++){const t=a*TOP+b,w=r[a]*wtA[t],o=(ixA[t]*N+j*G+i)*2;x+=w*fd[o];y+=w*fd[o+1];}const p=warpAt([(q[0]+x)*BS+BX,(q[1]+y)*BS+BY]);Q[(j*G+i)*2]=p[0];Q[(j*G+i)*2+1]=p[1];}
   let neg=0,mn=9;const c2=(BS/(G-1))**2;for(let j=8;j<G-9;j++)for(let i=8;i<G-9;i++){const a=(j*G+i)*2,b=a+2,c=a+G*2;if(api.inHole&&api.inHole(i/(G-1),j/(G-1)))continue;const ar=((Q[b]-Q[a])*(Q[c+1]-Q[a+1])-(Q[b+1]-Q[a+1])*(Q[c]-Q[a]))/c2;mn=Math.min(mn,ar);if(ar<-.08)neg++;}return {neg,mn:+mn.toFixed(2)};}};
 {const pol=(ids,g)=>{const p=ids.map(i=>[(LR[i][0]-BX)/BS,(LR[i][1]-BY)/BS]);const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]);return [Math.min(...xs)-g,Math.max(...xs)+g,Math.min(...ys)-g,Math.max(...ys)+g];};const bb=[pol([33,133,159,145],.012),pol([362,263,386,374],.012),pol([78,308,13,14],.012)];api.inHole=(x,y)=>bb.some(b=>x>b[0]&&x<b[1]&&y>b[2]&&y<b[3]);}
 api.update(1);return api;}
