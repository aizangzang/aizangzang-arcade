// The person opposite: a 3D head and body wearing his own photograph. Eyes and mouth are swapped, frame by frame, for ones he has really made.
import * as THREE from 'three';
const Z0=2400,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,ss=x=>{x=cl(x,0,1);return x*x*(3-2*x);};
const VS=`uniform vec3 uR,uT,uPv,uB;uniform float uH;varying vec2 px;varying float vw;
mat3 rot(vec3 a){vec3 c=cos(a),s=sin(a);return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);}
vec3 body(vec3 p){float up=1.-smoothstep(900.,1500.,-p.y+${(0).toFixed(1)});float sh=smoothstep(1536.,1000.,-p.y);p.y+=uB.x*7.*sh;p.z+=uB.x*10.*smoothstep(1500.,1150.,-p.y)*smoothstep(850.,1100.,-p.y);p.x+=uB.y*sh*26.;p.z+=uB.z*sh*60.;p.y-=uB.z*sh*10.;return p;}
void main(){px=position.xy;vec3 p=vec3(position.x,-position.y,position.z);float k=(Z0-p.z)/Z0;p.x=(p.x-664.)*k+664.;p.y=(p.y+768.)*k-768.;
float w=uH>.5?1.:smoothstep(1010.,815.,position.y)*.86;vec3 c=vec3(uPv.x,-uPv.y,uPv.z);vec3 h=rot(uR*w)*(p-c)+c+uT*w;p=body(h);gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x-664.,p.y+768.,p.z,1.);}`.replace(/Z0/g,Z0.toFixed(1));
const FS=`precision highp float;uniform sampler2D tx,tu,tm;uniform vec4 box,ub,mb,eu,em,ek;uniform vec2 gz,e0,e1;uniform float uH;varying vec2 px;
float f(float a,float b,float x){return smoothstep(0.,a,x)*smoothstep(0.,b,1.-x);}
vec3 cell(sampler2D t,vec2 q,float i,vec2 n,vec2 tex){vec2 c=vec2(mod(i,n.x),floor(i/n.x)),e=.75/tex;q=clamp(q,e,1.-e);return texture2D(t,vec2((c.x+q.x)/n.x,1.-(c.y+q.y)/n.y)).rgb;}
void main(){vec2 u=(px-box.xy)/(box.zw-box.xy);if(uH<.5){gl_FragColor=texture2D(tx,vec2(u.x,1.-u.y));return;}
vec4 c=texture2D(tx,vec2(u.x,1.-u.y));vec2 a=px-e0,b=px-e1;vec2 g=gz*(smoothstep(38.,12.,length(a*vec2(.8,1.25)))+smoothstep(38.,12.,length(b*vec2(.8,1.25))));
vec2 q=(px-g-ub.xy)/(ub.zw-ub.xy);vec2 q0=(px-ub.xy)/(ub.zw-ub.xy);if(q0.x>0.&&q0.x<1.&&q0.y>0.&&q0.y<1.){float m=f(.1,.1,q0.x)*f(.2,.22,q0.y);c.rgb=mix(c.rgb,mix(cell(tu,q,eu.x,eu.zw,vec2(480.,232.)),cell(tu,q,eu.y,eu.zw,vec2(480.,232.)),ek.x),m);}
q=(px-mb.xy)/(mb.zw-mb.xy);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float m=f(.24,.24,q.x)*f(.10,.10,q.y)*ek.z;c.rgb=mix(c.rgb,mix(cell(tm,q,em.x,em.zw,vec2(336.,198.)),cell(tm,q,em.y,em.zw,vec2(336.,198.)),ek.y),m);}
gl_FragColor=c;}`;
/* what a mouth does for a letter: how open, how wide */
const KV='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',SH={a:[.155,.45],e:[.11,.47],o:[.06,.37],u:[.025,.355],i:[.085,.50],n:[.05,.46]};
const KM={'ㅏ':'a','ㅐ':'e','ㅑ':'a','ㅒ':'e','ㅓ':'e','ㅔ':'e','ㅕ':'e','ㅖ':'e','ㅗ':'o','ㅘ':'a','ㅙ':'e','ㅚ':'e','ㅛ':'o','ㅜ':'u','ㅝ':'e','ㅞ':'e','ㅟ':'i','ㅠ':'u','ㅡ':'n','ㅢ':'i','ㅣ':'i'};
function plan(text){const out=[];let t=0;for(let i=0;i<text.length;i++){const ch=text[i],k=ch.charCodeAt(0)-0xAC00;if(k>=0&&k<11172){const ini=k/588|0,v=KM[KV[(k%588)/28|0]],fin=k%28;if([6,7,8,17].includes(ini)){out.push([t,'c',i]);t+=.06;}out.push([t,v,i]);t+=.115+rnd(0,.05);if([16,17].includes(fin)){out.push([t,'c',i]);t+=.07;}else{out.push([t,'n',i]);t+=.03;}}
 else if(/[aeiouy]/i.test(ch)){const m={a:'a',e:'e',i:'i',o:'o',u:'u',y:'i'}[ch.toLowerCase()];out.push([t,m,i]);t+=.095;}else if(/[bmp]/i.test(ch)){out.push([t,'c',i]);t+=.055;}else if(/[a-z]/i.test(ch)){t+=.035;}
 else if(/[\u3040-\u30ff]/.test(ch)){const v='あかさたなはまやらわがざだばぱぁゃアカサタナハマヤラワガザダバパァャ'.includes(ch)?'a':'いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ'.includes(ch)?'i':'うくすつぬふむゆるぐずづぶぷぅゅウクスツヌフムユルグズヅブプゥュ'.includes(ch)?'u':'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ'.includes(ch)?'e':'っんッンー'.includes(ch)?'n':'o';out.push([t,v,i]);t+=.13;}else if(/[\u4e00-\u9fff]/.test(ch)){out.push([t,pick(['a','o','i','e']),i]);t+=.2;}
 else if(ch==='…'){out.push([t,'c',i]);t+=.62;}else if(/[,.?!、。？]/.test(ch)){out.push([t,'c',i]);t+=.22;}else t+=.05;}out.push([t,'c',text.length]);return {k:out,d:t+.12};}
export async function makePerson(cv,dir,L){const J=await(await fetch(dir+'p.json')).json(),B=await(await fetch(dir+'mesh.bin')).arrayBuffer(),n=new Uint32Array(B,0,4);
 const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'low-power'});R.outputColorSpace=THREE.LinearSRGBColorSpace;const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(2*Math.atan(J.H/2/Z0)*57.29578,J.W/J.H,600,3400);cam.position.z=Z0;
 const TL=new THREE.TextureLoader(),tex=f=>new Promise((y,z)=>TL.load(dir+f,t=>{t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=f!=='eyes.webp'&&f!=='mouth.webp';t.minFilter=t.generateMipmaps?THREE.LinearMipmapLinearFilter:THREE.LinearFilter;t.anisotropy=4;t.premultiplyAlpha=false;y(t);},0,z));
 const [bg,bt,ht,et,mt]=await Promise.all(['bg.jpg','body.webp','head.webp','eyes.webp','mouth.webp'].map(tex));
 const bq=new THREE.Mesh(new THREE.PlaneGeometry(J.W*1.2,J.H*1.2),new THREE.ShaderMaterial({uniforms:{t:{value:bg}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}',depthTest:false,depthWrite:false}));bq.position.z=-480;bq.frustumCulled=false;S.add(bq);
 const U={uR:{value:new THREE.Vector3()},uT:{value:new THREE.Vector3()},uB:{value:new THREE.Vector3()},uPv:{value:new THREE.Vector3(...J.pivot)}},E={tu:{value:et},tm:{value:mt},ub:{value:new THREE.Vector4(...J.ub)},mb:{value:new THREE.Vector4(...J.mb)},eu:{value:new THREE.Vector4(0,0,4,J.ur)},em:{value:new THREE.Vector4(0,0,6,J.mr)},ek:{value:new THREE.Vector4(0,0,1,0)},gz:{value:new THREE.Vector2()},e0:{value:new THREE.Vector2(...J.eyes[0])},e1:{value:new THREE.Vector2(...J.eyes[1])}};
 const mk=(o,c,io,ic,t,box,h)=>{const g=new THREE.BufferGeometry(),v=new Int16Array(B,o,c*3);g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(v),3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.slice(io,io+ic*2)),1));const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...U,...E,tx:{value:t},box:{value:new THREE.Vector4(...box)},uH:{value:h}},vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=1+h;S.add(m);return m;};
 const [hv,hi,bv,bi]=n,o1=16,o2=o1+hv*6,o3=o2+bv*6,o4=o3+hi*2;mk(o2,bv,o4,bi,bt,[0,0,J.W,J.H],0);const HM=mk(o1,hv,o3,hi,ht,J.head,1);
 // --- acting
 const f=v=>J.U.indexOf(v),seq=(a,b)=>{const o=[];J.U.forEach((v,i)=>{if(v>=a&&v<=b)o.push(i);});return o;},Q={blink:seq(13,22),side:seq(167,184),down:seq(250,281)},smile=J.M.map((v,i)=>[v,i]).filter(([v])=>v>=241).map(a=>a[1]),talkers=J.M.map((v,i)=>[v,i]).filter(([v])=>v<241).map(a=>a[1]);
 const eye={L:[0],p:0,to:0,sp:24,mode:'rest',hold:0},m={a:0,b:0,k:1,w:null},P={t:0,blink:2,gx:0,gy:0,tx:0,ty:0,gt:1,yaw:0,pit:0,rol:0,lx:0,lean:0,hy:0,hp:0,hr:0,ht:1,sm:0,smT:0,att:0,cool:3,say:null,next:2.2,i:0,mood:0,last:0,stare:0,idle:0};
 const eyes=(L,to,sp,mode)=>{eye.L=L;eye.p=0;eye.to=to;eye.sp=sp;eye.mode=mode;};
 const near=(o,w)=>{let b=0,d=9;for(const i of talkers){const [x,y]=J.met[i],e=(x-o)*(x-o)*2.2+(y-w)*(y-w)*1.6+(i===m.b?-.0006:0);if(e<d){d=e;b=i;}}return b;},mouth=i=>{if(i===m.b)return;if(m.k<.55){m.b=i;return;}m.a=m.b;m.b=i;m.k=0;};
 const api={get talking(){return !!P.say},P,eye,
  say(s,slow=1){const p=plan(s);P.say={s,p,t:-.25,slow,i:0};L.cue(s,0);P.smT=0;},
  look(sec=1.4){if(eye.mode==='down'){eye.hold=Math.max(eye.hold,sec);return;}eyes(Q.down.slice(1),7,26,'down');eye.hold=sec;P.hp=.16;P.ht=sec+.5;P.gx=P.gy=P.tx=P.ty=0;},
  tear(n){P.att+=n*.05;P.idle=0;},touch(){P.idle=0;},
  step(dt){P.t+=dt;P.idle+=dt;const t=P.t;
   // eyes
   if(eye.mode==='rest'){P.blink-=dt*(P.stare>0?.25:1);if(P.blink<0){P.blink=Math.random()<.16?.28:rnd(1.6,5.2);eyes(Q.blink,Q.blink.length-1,25,'blink');}}else{eye.hold-=dt;eye.p=Math.min(eye.to,eye.p+dt*eye.sp);if(eye.p>=eye.to){if(eye.mode==='blink'){eye.mode='rest';eye.L=[0];eye.p=eye.to=0;}else if(eye.hold>0){eye.sp=2.2;const a=eye.mode==='down'?7:3,b=eye.mode==='down'?11:7;if(eye.p>=eye.to-.01)eye.to=eye.to<=a?b:eye.to;if(eye.to===b&&eye.p>=b-.01){eye.p=a;}}else{eye.sp=26;const e=eye.L.length-1;if(eye.to<e)eye.to=e;else{eye.mode='rest';eye.L=[0];eye.p=eye.to=0;P.blink=rnd(.6,2.5);}}}}
   const i=Math.floor(eye.p),k=eye.p-i;E.eu.value.x=eye.L[i];E.eu.value.y=eye.L[Math.min(eye.L.length-1,i+1)];E.ek.value.x=k;
   P.gt-=dt;if(P.gt<0){P.gt=rnd(.25,1.9);const far=Math.random()<.22&&P.stare<=0;P.tx=far?rnd(-9,9):rnd(-1.6,1.6);P.ty=far?rnd(-3,2):rnd(-.8,.8);}const q=Math.min(1,dt*34);P.gx+=(P.tx-P.gx)*q;P.gy+=(P.ty-P.gy)*q;const op=eye.mode==='rest'?1:0;P.op=(P.op??1)+(op-(P.op??1))*Math.min(1,dt*20);E.gz.value.set(P.gx*P.op,P.gy*P.op);
   // now and then he looks anywhere but at you
   if(eye.mode==='rest'&&P.stare<=0&&!P.say&&Math.random()<dt*.09){eyes(Q.side,4,24,'side');eye.hold=rnd(.6,1.8);P.hy=-rnd(.05,.12);P.hp=.05;P.ht=eye.hold+.7;}
   // your hands
   P.att*=Math.exp(-dt*.12);P.cool-=dt;P.stare-=dt;if(P.att>.55&&P.cool<0&&eye.mode!=='down'){P.cool=rnd(4.5,8);const hard=P.att>1.7;api.look(hard?rnd(1.6,2.4):rnd(.6,1.2));if(hard){P.att=.3;P.stare=5;if(P.say){L.cue(P.say.s.slice(0,P.say.at)+'…',1);P.say=null;}P.react=2.9;}}
   if(P.react!==undefined){P.react-=dt;if(P.react<0){delete P.react;api.say(pick(L.react));P.next=rnd(4,6);}}
   // talk
   if(P.say){const y=P.say;y.t+=dt/y.slow;while(y.i<y.p.k.length&&y.p.k[y.i][0]<=y.t){const [,s,at]=y.p.k[y.i++];y.at=at+1;if(s==='c')mouth(near(.002,.49));else{const h=SH[s];mouth(near(h[0]*rnd(.75,1.1),h[1]));if(Math.random()<.12){P.hp+=rnd(-.02,.035);P.ht=.4;}}L.cue(y.s.slice(0,at+1),1);}if(y.t>y.p.d){P.say=null;P.next=rnd(2.6,6.5);mouth(0);L.cue(y.s,2);if(Math.random()<.4)P.smT=rnd(1,2.2);}}
   else{P.next-=dt;if(P.react===undefined&&P.next<0&&eye.mode==='rest'){const l=P.idle>16&&Math.random()<.5?pick(L.idle):L.lines[P.i++%L.lines.length];api.say(l);}
    // a polite smile that lasts slightly too long
    if(P.smT>0){P.smT-=dt;P.sm=Math.min(3.99,P.sm+dt*13);mouth(smile[Math.floor(P.sm)]);}else if(P.sm>0){P.sm+=dt*(P.sm<4?6:2.6);const z=Math.floor(P.sm);if(z>=smile.length){P.sm=0;mouth(0);}else mouth(smile[z]);}else if(Math.random()<dt*.05)P.smT=rnd(.6,1.4);}
   m.k=Math.min(1,m.k+dt/(P.say?.058:.12));E.em.value.x=m.a;E.em.value.y=m.b;E.ek.value.y=ss(m.k);
   // head, neck, breath: never quite still
   P.ht-=dt;if(P.ht<0){P.ht=rnd(.8,3);P.hy=rnd(-.05,.05);P.hp=rnd(-.025,.045);P.hr=rnd(-.035,.035);}const s=Math.min(1,dt*(P.say?5.2:3.2));P.vy=(P.vy||0)+((P.hy-P.yaw)*s*.28-(P.vy||0)*.16);P.yaw+=P.vy;P.vp=(P.vp||0)+((P.hp-P.pit)*s*.28-(P.vp||0)*.16);P.pit+=P.vp;P.rol+=(P.hr-P.rol)*s*.4;
   const br=Math.sin(t*1.55)+.25*Math.sin(t*3.1+1);U.uR.value.set(P.pit+.006*Math.sin(t*1.1)+.004*Math.sin(t*2.7),P.yaw+.008*Math.sin(t*.73+1)+.003*Math.sin(t*2.1),P.rol+.006*Math.sin(t*.57));U.uT.value.set(P.yaw*46,-Math.abs(P.pit)*18+br*.8,P.pit*70);P.lx+=((P.hy*3+Math.sin(t*.21)*.25)-P.lx)*dt*.9;P.lean+=((P.pit*1.4+Math.sin(t*.13+2)*.12)-P.lean)*dt*1.2;U.uB.value.set(br,P.lx,P.lean);},
  draw(){R.render(S,cam);},size(w,h,d){R.setPixelRatio(d);R.setSize(w,h,false);},U,E,m,mouth};return api;}
