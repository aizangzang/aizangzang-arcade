// A fogged pane of glass with fog on both faces. The state lives in one texture: R,G = clear, wet on the inside face; B,A = the same on the outside face.
// Glass coordinates: x 0..GW, y 0..1 (down), as seen from inside the cafe. From outside the same pane is mirrored.
export const GW=.52;const FW=749,FH=1440,MAXB=28,MAXU=8;
export function createGlass(cv,img){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false});if(!gl)throw new Error('webgl2');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o;};
 const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k);}return {p,u};};
 const tex=(src,mip)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);if(mip)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;};
 const T={in:tex(img.in,true),out:tex(img.out,true),in_b:tex(img.in_b),out_b:tex(img.out_b)},A=img.in.width/img.in.height;
 const F=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,F);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,FW,FH,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,F,0);
 const qb=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,qb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 // stamp: a capsule a->b of radius r. m 0: dry the inside, 1: clear + wet rim, 2: breath, 3: drip trail
 const st=prog(`layout(location=0) in vec2 q;uniform vec2 a,b;uniform float r;out vec2 p;void main(){vec2 lo=min(a,b)-r*1.7,hi=max(a,b)+r*1.7;p=mix(lo,hi,q);gl_Position=vec4(p/vec2(${GW},1.)*2.-1.,0.,1.);}`,
 `in vec2 p;out vec4 o;uniform vec2 a,b;uniform float r,s;uniform int m;void main(){vec2 d=b-a;float t=clamp(dot(p-a,d)/max(dot(d,d),1e-9),0.,1.),e=length(p-a-d*t)/r;
  if(m==0)o=vec4(0.,1.-smoothstep(.7,.95,e),0.,0.).xyxy;
  else if(m==1)o=vec4(1.-smoothstep(.8,1.2,e),smoothstep(.78,1.,e)*(1.-smoothstep(1.02,1.3,e))*.5,0.,0.).xyxy;
  else if(m==2){float k=(1.-smoothstep(.1,1.5,e))*s;o=vec4(k);}
  else o=vec4((1.-smoothstep(.6,1.3,e))*.9,(1.-smoothstep(.2,1.,e))*.12,0.,0.).xyxy;}`);
 const tx=prog(`layout(location=0) in vec2 q;uniform vec4 R;out vec2 u;void main(){u=q;vec2 p=R.xy+q*R.zw;gl_Position=vec4(p/vec2(${GW},1.)*2.-1.,0.,1.);}`,`in vec2 u;out vec4 o;uniform sampler2D t;void main(){float v=texture(t,u).r;o=vec4(v,v*(1.-v)*1.8,0.,0.).xyxy;}`);
 const main=prog(`layout(location=0) in vec2 q;out vec2 s;void main(){s=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0.,1.);}`,
 `in vec2 s;out vec4 o;uniform sampler2D F,pic,blr;uniform vec2 px;uniform vec4 pane;uniform float mir,A,milk,glow,white,ui;uniform int nb,nu;uniform vec4 ub[${MAXU}];uniform vec4 bd[${MAXB}];uniform vec3 fg;uniform vec3 tint;
 float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
 vec2 cov(vec2 u,float asp){return asp<A?vec2(.5+(u.x-.5)*asp/A,u.y):vec2(u.x,.5+(u.y-.5)*A/asp);}
 // xy: the face I touch, zw: the face behind the glass
 vec4 fld(vec2 g){vec4 f=texture(F,g/vec2(${GW},1.));f.ga*=1.-smoothstep(.9,1.,f.rb);return mir>.5?f.zwxy:f;}
 float hgt(vec2 g){float h=fld(g).y;for(int i=0;i<nb;i++){vec4 b=bd[i];if(b.z<=0.||b.w<.5)continue;vec2 d=(g-b.xy)/b.z;d.y*=d.y>0.?.95:.62;float e=1.-dot(d,d);if(e>0.)h=max(h,sqrt(e));}return h;}
 float behind(vec2 g){float c=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;c+=fld(g+vec2(cos(a),sin(a))*(.0022+.0022*float(i%2))).z;}return c/8.;}
 // buttons are patches somebody wiped clear: signed distance to the nearest pill, in pixels
 float pill(vec2 P){float d=1e5;for(int i=0;i<nu;i++){vec4 b=ub[i];vec2 h=b.zw*.5,q=abs(P-b.xy-h);float r=min(h.x,h.y);d=min(d,length(max(q-h+r,0.))-r);}return d;}
 void main(){vec2 P=s*px,u=(P-pane.xy)/pane.zw;float asp=px.x/px.y;vec2 cu=s;vec3 bl=texture(blr,cov(cu,asp)).rgb;
  vec2 g=vec2(u.x*${GW},u.y);if(mir>.5)g.x=${GW}-g.x;bool off=u.x<0.||u.x>1.;
  vec4 f=fld(g);float e=.0022;float h=hgt(g),hx=hgt(g+vec2(e,0))-hgt(g-vec2(e,0)),hy=hgt(g+vec2(0,e))-hgt(g-vec2(0,e));if(mir>.5)hx=-hx;
  float gn=(ns(g*260.)-.5)*.16,cl=smoothstep(.32,.62,f.x+gn),bk=smoothstep(.25,.75,behind(g));cl=max(cl,smoothstep(.3,.55,h));
  if(off){f=vec4(0.);h=0.;hx=hy=0.;cl=0.;bk=0.;}
  float un=px.y/900.,pd=pill(P)+(ns(P/un*.035)-.5)*3.2*un,pc=0.,rim=0.;vec2 pn=vec2(0.);if(nu>0&&ui>0.){pc=smoothstep(1.5*un,-1.5*un,pd)*ui;rim=exp(-pow((pd-1.*un)/(2.6*un),2.))*ui;pn=vec2(pill(P+vec2(1.5,0.))-pill(P-vec2(1.5,0.)),pill(P+vec2(0.,1.5))-pill(P-vec2(0.,1.5)))/3.;}
  vec2 n=vec2(hx,hy);vec2 q=cov(clamp(cu-n*vec2(.12,.09),0.,1.),asp);vec3 sharp=texture(pic,q).rgb,soft=textureLod(pic,q,4.2).rgb;
  // fog: the light behind it, scattered, plus fine grain of tiny droplets. Two faces, two layers
  float gr=ns(g*420.)*.6+ns(g*190.)*.4,cloud=ns(g*5.)*.6+ns(g*13.)*.4;
  vec3 fog=mix(bl*1.08+.03,tint,milk*(.82+.36*cloud));float ed=min(min(s.x,1.-s.x)*asp,min(s.y,1.-s.y));fog=mix(fog*1.07,fog,smoothstep(0.,.16,ed));
  vec3 one=mix(fog,soft*.74,.86),far=mix(fog,soft*.84,.58);// only my face wiped / only the far face wiped
  vec3 c=mix(mix(fog*(.93+.12*gr),far*(.95+.09*gr),bk),mix(one,sharp*.96,bk),cl);
  if(fg.z>0.){vec2 d=(g-fg.xy)/vec2(.026,.031);float k=exp(-dot(d,d));c=mix(c,c*vec3(.62,.5,.46)+vec3(.1,.03,.01),k*.85*fg.z*(1.-cl*.4));}
  c+=vec3(1.,.72,.4)*glow*exp(-dot(g-fg.xy,g-fg.xy)*60.);
  float sl=clamp(-n.x*.5-n.y*.9,-1.,1.);c+=sl>0.?vec3(1.,.97,.92)*pow(sl,1.6)*.75:vec3(sl*.28);
  c=mix(c,texture(pic,cov(clamp(cu,0.,1.),asp)).rgb*.4,pc);{float k=dot(pn,vec2(-.45,-.9))*rim;c+=k>0.?vec3(1.,.98,.95)*k*.34:vec3(k*.26);}
  if(off)c*=.8;c*=mix(1.,.86,smoothstep(.05,0.,ed)*.7);c=mix(c,mix(tint,vec3(1.),.35),white);o=vec4(c,1.);}`);
 const B=[];let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const stamp=(m,a,b,r,s=1)=>{const u=st.u;gl.useProgram(st.p);gl.uniform2f(u.a,a[0],a[1]);gl.uniform2f(u.b,b[0],b[1]);gl.uniform1f(u.r,r);gl.uniform1f(u.s,s);gl.uniform1i(u.m,m);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 const field=(fn,L=0)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,FW,FH);gl.bindVertexArray(va);gl.enable(gl.BLEND);gl.colorMask(L!==2,L!==2,L!==1,L!==1);fn();gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.bindFramebuffer(gl.FRAMEBUFFER,null);};
 const maxB=()=>{gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);},cut=()=>{gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ZERO,gl.ONE_MINUS_SRC_COLOR);};
 const api={gl,beads:B,
  reset(L=0){field(()=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);},L);for(let i=B.length;i--;)if(!L||B[i].L===L)B.splice(i,1);},
  finger(L,a,b,r=.0155){field(()=>{cut();stamp(0,a,b,r);maxB();stamp(1,a,b,r);},L);},
  breath(L,p,r=.085,s=.3){field(()=>{cut();stamp(2,p,p,r,s);},L);for(let i=B.length;i--;)if((!L||B[i].L===L)&&Math.hypot(B[i].x-p[0],B[i].y-p[1])<r*.8)B.splice(i,1);},
  text(im,x,y,w,h){const t=tex(im);field(()=>{maxB();gl.useProgram(tx.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(tx.u.t,0);gl.uniform4f(tx.u.R,x,y,w,h);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);},1);gl.deleteTexture(t);},
  drip(L,x,y,sz=1){if(B.length>=MAXB)B.shift();B.push({L,x,y,r:(.0042+rnd()*.0028)*sz,v:0,w:rnd()*1.2+.2,left:.05+rnd()*rnd()*.42,px:x,py:y,ph:rnd()*9});},
  step(dt){if(!B.length)return;const mv=[];for(let i=B.length;i--;){const b=B[i];if(b.w>0){b.w-=dt;continue;}if(b.left<=0)continue;
    b.v+=((.05+b.r*22)*(.35+.65*Math.max(0,Math.sin(b.ph+b.y*38)))-b.v)*Math.min(1,dt*3);const d=Math.min(b.left,b.v*dt);b.left-=d;b.y+=d;b.x+=Math.sin(b.y*90+b.ph)*d*.13;if(b.y>1.02){B.splice(i,1);continue;}if(b.y-b.py>.003){mv.push([[b.px,b.py],[b.x,b.y],b.r*.62,b.L]);b.px=b.x;b.py=b.y;b.r*=.9985;}}
   for(const L of [1,2]){const v=mv.filter(m=>m[3]===L);if(v.length)field(()=>{maxB();for(const m of v)stamp(3,m[0],m[1],m[2]);},L);}},
  render(o){const W=cv.width,H=cv.height,u=main.u;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(main.p);gl.bindVertexArray(va);[F,T[o.side],T[o.side+'_b']].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);});gl.uniform1i(u.F,0);gl.uniform1i(u.pic,1);gl.uniform1i(u.blr,2);
   gl.uniform2f(u.px,W,H);gl.uniform4f(u.pane,...o.pane);gl.uniform1f(u.mir,o.side==='out'?1:0);gl.uniform1f(u.A,A);gl.uniform1f(u.glow,o.glow||0);gl.uniform1f(u.milk,o.side==='in'?.5:.47);gl.uniform3f(u.tint,...(o.side==='in'?[.68,.74,.82]:[.93,.86,.77]));const f=o.finger;gl.uniform3f(u.fg,f?f[0]:0,f?f[1]:0,f?f[2]:0);
   const a=new Float32Array(MAXB*4);B.forEach((b,i)=>a.set([b.x,b.y,b.r,b.L===(o.side==='in'?1:2)?1:0],i*4));gl.uniform4fv(u.bd,a);gl.uniform1i(u.nb,B.length);const U=o.ui||[];gl.uniform1i(u.nu,Math.min(MAXU,U.length));gl.uniform1f(u.ui,o.uiA==null?1:o.uiA);gl.uniform1f(u.white,o.white||0);const ua=new Float32Array(MAXU*4);U.slice(0,MAXU).forEach((v,i)=>ua.set(v,i*4));gl.uniform4fv(u.ub,ua);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}};
 api.reset();return api;}
