// The door to the arcade: one head. Wring it and it is somebody else.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const TAU=Math.PI*2,cv=document.getElementById('hc'),stage=document.getElementById('door'),$=id=>document.getElementById(id);
const WHO=window.__who||[{f:'h0',bg:'#b9c6d2'},{f:'h1',bg:'#d9b9b0'},{f:'h2',bg:'#c9cfc0'},{f:'h3',bg:'#c3d0da'},{f:'h4',bg:'#f0d9a0'},{f:'h5',bg:'#d6c9ac'},{f:'h6',bg:'#b4bccb'},{f:'h7',bg:'#c4cbb0'},{f:'h8',bg:'#cdb8d6'}];
let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){stage.classList.add('nogl');}
if(R){
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,.1,30);
scene.add(new THREE.HemisphereLight(0xffffff,0xb9b2ac,2.1));const key=new THREE.DirectionalLight(0xffffff,1.5);key.position.set(-2,2.4,3);scene.add(key);const rim=new THREE.DirectionalLight(0xffffff,.7);rim.position.set(3,1.5,-2.5);scene.add(rim);
R.toneMapping=THREE.NoToneMapping;
// every slice of the head has its own angle; whoever that slice belongs to depends on how far round it has gone
const U={ang:{value:0},tw:{value:0},sq:{value:0}};
const mat=(m,own)=>{const n=new THREE.MeshStandardMaterial({map:m.map,roughness:.78,metalness:0,side:THREE.DoubleSide});n.onBeforeCompile=s=>{Object.assign(s.uniforms,{ang:U.ang,tw:U.tw,sq:U.sq,own});
 s.vertexShader='uniform float ang,tw,sq;varying float vTurn;mat2 rt(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}\n'+s.vertexShader
  .replace('#include <beginnormal_vertex>','vTurn=ang+tw*(position.y-.1);vec3 objectNormal=normal;objectNormal.xz=rt(vTurn)*objectNormal.xz;')
  .replace('#include <begin_vertex>','vec3 transformed=position;float pin=1.-sq*exp(-pow((position.y+.12)/.42,2.));transformed.xz*=pin;transformed.y*=1.+sq*.22;transformed.xz=rt(vTurn)*transformed.xz;');
 s.fragmentShader='uniform float own;varying float vTurn;\n'+s.fragmentShader.replace('void main() {','void main() {if(floor((vTurn+3.14159265)/6.2831853)!=own)discard;');};return n;};
const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
const heads=WHO.map(()=>null),pend={};
const get=i=>pend[i]||(pend[i]=L.loadAsync(`hub/${WHO[i].f}.glb?v=3`).then(g=>{let src;g.scene.traverse(o=>{if(o.isMesh)src=o;});src.updateWorldMatrix(true,false);const geo=src.geometry.clone().applyMatrix4(src.matrixWorld);src.material.map.anisotropy=8;
 const mk=()=>{const own={value:0},me=new THREE.Mesh(geo,mat(src.material,own));me.frustumCulled=false;me.visible=false;scene.add(me);return {me,own};};heads[i]=[mk(),mk()];R.initTexture(src.material.map);return heads[i];}).catch(()=>null));
let ang=0,vel=0,goal=0,tw=0,drag=null,moved=0,look=[0,0],lk=[0,0],last=0,seen=0,cur=-1,idle=0,on=true;
// which person a full turn lands on: a shuffled order that never repeats the last one
const first=Math.random()*WHO.length|0,order=[first];const at=k=>{const n=WHO.length;while(order.length<=Math.abs(k)){const last=order.at(-1),back=order.slice(-(n-1)),ok=[...Array(n).keys()].filter(i=>heads[i]&&i!==last),c=ok.filter(i=>!back.includes(i));const p=c.length?c:ok.length?ok:[last];order.push(p[Math.random()*p.length|0]);}return order[Math.abs(k)];};
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio,2));R.setSize(w,h,false);cam.aspect=w/h;const fit=Math.max(1,.7/(w/h)),dy=fit>1?.16:-.05;cam.position.set(0,dy+.07,6.4*fit);cam.lookAt(0,dy,0);cam.updateProjectionMatrix();}
addEventListener('resize',size);size();
stage.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;drag=[e.clientX,e.clientY,performance.now(),0];moved=0;idle=0;try{stage.setPointerCapture(e.pointerId);}catch(_){}});
addEventListener('pointermove',e=>{look=[(e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2];if(!drag)return;const dx=e.clientX-drag[0],d=dx/Math.min(innerWidth,700)*5.2;moved+=Math.abs(dx)+Math.abs(e.clientY-drag[1]);const now=performance.now(),dt=Math.max(8,now-drag[2]);if(moved>9){ang+=d;goal=ang;vel=vel*.5+d/dt*1000*.5;}drag=[e.clientX,e.clientY,now,1];});
const up=e=>{if(!drag)return;const t=performance.now()-drag[2];drag=null;if(moved<=9){const k=Math.max(Math.round(goal/TAU),Math.floor((ang+Math.PI)/TAU));goal=(k+1)*TAU;if(vel<0)vel=0;vel+=3.5;$('hint').classList.add('off');}else{if(t>90)vel=0;const reach=ang+vel*.42;goal=Math.round(reach/TAU)*TAU;$('hint').classList.add('off');}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
stage.addEventListener('keydown',e=>{if(e.target===stage&&(e.key===' '||e.key==='Enter')){e.preventDefault();drag=[0,0,0];moved=0;up();}});
function step(dt){if(!drag){const k=30,c=8.2;vel+=((goal-ang)*k-vel*c)*dt;ang+=vel*dt;}else vel*=Math.exp(-dt*3);
 const wt=THREE.MathUtils.clamp(vel*.26,-3.4,3.4);tw+=(wt-tw)*Math.min(1,dt*11);const s=Math.min(1,Math.abs(tw)/3.4);
 lk[0]+=(look[0]-lk[0])*Math.min(1,dt*5);lk[1]+=(look[1]-lk[1])*Math.min(1,dt*5);idle+=dt;const calm=1-Math.min(1,Math.abs(vel)/3);
 U.ang.value=ang+(lk[0]*.42+Math.sin(idle*.7)*.05)*calm;U.tw.value=tw+lk[0]*.12*calm;U.sq.value=s*.5;scene.rotation.x=lk[1]*.13*calm;scene.position.y=Math.sin(idle*1.1)*.008;
 const lo=Math.floor((U.ang.value-Math.abs(U.tw.value)*1.35+Math.PI)/TAU),hi=Math.floor((U.ang.value+Math.abs(U.tw.value)*1.35+Math.PI)/TAU);
 for(const h of heads)if(h)for(const q of h)q.me.visible=false;for(let k=lo;k<=hi;k++){const i=at(k);if(!heads[i]){get(i);continue;}const q=heads[i].find(q=>!q.me.visible);if(q){q.me.visible=true;q.own.value=k;}}
 const m=at(Math.floor((U.ang.value+Math.PI)/TAU));if(m!==cur){cur=m;stage.style.setProperty('--door',WHO[m].bg);}}
function loop(t){requestAnimationFrame(loop);if(!on||window.__hold)return;const dt=Math.min(.033,(t-last)/1000||0);last=t;step(dt);R.render(scene,cam);}
new IntersectionObserver(e=>{on=e[0].isIntersecting;}).observe(stage);
get(first).then(()=>{stage.classList.add('ready');(async()=>{for(let i=1;i<WHO.length;i++)await get((first+i)%WHO.length);})();});requestAnimationFrame(loop);
window.__h={step,draw:()=>R.render(scene,cam),tap:()=>{drag=[0,0,0];moved=0;up();},set(a,t){ang=a;goal=a;vel=0;tw=t;},heads,get,U,size};
}
