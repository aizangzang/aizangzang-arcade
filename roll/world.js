// The room: a Blender scene with its light baked in, and the invisible surface the roller crawls on.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {gunzipSync} from 'three/addons/libs/fflate.module.js';
export const X0=-1.75,X1=2.95,Z0=-1.95,Z1=2.65,HT=2.42,RUG={x:0,z:.14,w:2.5,d:2.1},PILE=.0085;
export const SUN=new THREE.Vector3(-.5,.75,-1).normalize(),SUNE=6.5,LMK={value:null};
const base=new URL('./r/',import.meta.url).href,GL=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),TL=new THREE.TextureLoader();
/* ---- anything standing between the lens and the roller dissolves ---- */
export const CUT={cutP:{value:new THREE.Vector3(0,0,-1)},cutR:{value:.06},wind:{value:0},time:{value:0}};
const CUTF=`{vec3 vp=-vViewPosition;float tt=dot(vp,cutP)/dot(cutP,cutP);float nd=length(vp);float ig=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float k=1.;if(tt>0.&&tt<.84){float q=length(vp-cutP*tt)/(cutR*(.06+.94*tt));k=max(smoothstep(.75,1.15,q),smoothstep(.72,.84,tt));}k=min(k,smoothstep(.05,.16,nd));if(k<ig)discard;}`;
// o: {lm, sun} for baked surfaces, nothing for things that move
export function patch(m,o={}){const key='w'+(o.lm?1:0)+(o.sway?1:0)+(o.extra?o.extra.key:'')+(o.nocut?'n':'');
 if(o.lm){m.lightMap=o.lm;m.lightMapIntensity=1;}
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,CUT);if(o.lm){s.uniforms.sunMap={value:o.sun};s.uniforms.lmk=LMK;s.uniforms.sunDir={value:SUN};}
  let f=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 cutP;uniform float cutR;'+(o.lm?'uniform sampler2D sunMap;uniform float lmk;uniform vec3 sunDir;':''));
  if(!o.nocut)f=f.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+CUTF);
  if(o.lm){// baked skylight and bounce replace the ambient; the sun stays live but only where the bake saw it
   f=f.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );{float gn=max(dot(normalize(vNormal)*(gl_FrontFacing?1.:-1.),directLight.direction),.0);directLight.color*=clamp(texture2D(sunMap,vLightMapUv).r/max(gn,.12),0.,1.);}`))
    .replace('#include <lights_fragment_maps>',THREE.ShaderChunk.lights_fragment_maps.replace('vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;','vec3 lmc=lightMapTexel.rgb*lightMapTexel.rgb*lmk;vec3 lightMapIrradiance = lmc*3.14159265;').replace(/iblIrradiance \+= getIBLIrradiance\([^)]*\);/,'').replace(/radiance \+= getIBLRadiance\(([^;]*)\);/,'radiance += getIBLRadiance($1)*clamp(dot(lmc,vec3(.33))*1.5,0.,1.);'));}
  s.fragmentShader=f;
  if(o.sway)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float wind,time;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float h=clamp((2.2-transformed.y)/1.6,0.,1.);transformed.z+=wind*h*h*(.16+.09*sin(time*5.+transformed.x*9.)+.04*sin(time*11.+transformed.y*6.));transformed.x+=wind*h*h*.03*sin(time*7.+transformed.y*5.);}');
  if(o.extra)o.extra.f(s);};
 m.customProgramCacheKey=()=>key;return m;}
/* ---- the surface: distance to the nearest thing, on a 2.5 cm grid ---- */
const NX=193,NY=102,NZ=189,H=.025;let G=null;export const caps=[];// caps: people and the dog, as capsules {a,b,r,who}
export function grid(x,y,z){let i=(x-X0)/H+2,j=y/H+2,k=(z-Z0)/H+2;i=i<0?0:i>NX-1.001?NX-1.001:i;j=j<0?0:j>NY-1.001?NY-1.001:j;k=k<0?0:k>NZ-1.001?NZ-1.001:k;const a=i|0,b=j|0,c=k|0,u=i-a,v=j-b,w=k-c,o=c*NX*NY+b*NX+a,p=o+NX*NY;
 const x0=G[o]*(1-u)+G[o+1]*u,x1=G[o+NX]*(1-u)+G[o+NX+1]*u,x2=G[p]*(1-u)+G[p+1]*u,x3=G[p+NX]*(1-u)+G[p+NX+1]*u;return ((x0*(1-v)+x1*v)*(1-w)+(x2*(1-v)+x3*v)*w)/1020-.05;}
export function capD(c,x,y,z){const a=c.a,b=c.b,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;let t=((x-a.x)*dx+(y-a.y)*dy+(z-a.z)*dz)/(dx*dx+dy*dy+dz*dz+1e-9);t=t<0?0:t>1?1:t;const px=x-a.x-dx*t,py=y-a.y-dy*t,pz=z-a.z-dz*t;return Math.sqrt(px*px+py*py+pz*pz)-c.r;}
export let onCap=null;
export function field(x,y,z,near=caps){let d=grid(x,y,z);for(const c of near){const e=capD(c,x,y,z),h=Math.max(.035-Math.abs(d-e),0)/.035;d=Math.min(d,e)-h*h*.035*.25;}return d;}
export const nearCaps=(p,r=.25)=>caps.filter(c=>capD(c,p.x,p.y,p.z)<r);
export function grad(x,y,z,o,near){const e=.017;o.set(field(x+e,y,z,near)-field(x-e,y,z,near),field(x,y+e,z,near)-field(x,y-e,z,near),field(x,y,z+e,near)-field(x,y,z-e,near));const l=o.length();if(l<1e-4)return false;o.multiplyScalar(1/l);return true;}
/* ---- places a hair can come to rest: {p,n,flat,tag} ---- */
export const SPOTS=[];export const TAG={rug:1,sofa:2,bed:3,curtain:4,wood:5,thing:6,floor:10,wall:11,ceil:12};
export async function loadWorld(S,low){
 const [g,gz,sp,lm,sm]=await Promise.all([GL.loadAsync(base+'room.glb'),fetch(base+'grid.gz').then(r=>r.arrayBuffer()),fetch(base+'spots.bin').then(r=>r.arrayBuffer()),TL.loadAsync(base+'lm.webp'),TL.loadAsync(base+(low?'sun1.webp':'sun.webp')),fetch(base+'lm.json').then(r=>r.json()).then(j=>{LMK.value=j.k;})]);
 let u=new Uint8Array(gz);if(u[0]===31&&u[1]===139)u=gunzipSync(u);G=u;
 const B=new Int16Array(sp);for(let i=0;i<B.length;i+=8){const t=B[i+7];if(t===TAG.rug)continue;const x=B[i]/1e4,z=B[i+2]/1e4;if(t===TAG.floor&&Math.abs(x-RUG.x)<RUG.w/2+.01&&Math.abs(z-RUG.z)<RUG.d/2+.01)continue;SPOTS.push({p:new THREE.Vector3(x,B[i+1]/1e4,z),n:new THREE.Vector3(B[i+3],B[i+4],B[i+5]).normalize(),flat:B[i+6]/1000,tag:t});}
 for(let i=0;i<2600;i++){const x=RUG.x+(Math.random()-.5)*(RUG.w-.06),z=RUG.z+(Math.random()-.5)*(RUG.d-.06);if(grid(x,PILE+.045,z)<.03)continue;SPOTS.push({p:new THREE.Vector3(x,PILE+.0015,z),n:new THREE.Vector3(0,1,0),flat:.14,tag:TAG.rug});}
 for(const t of [lm,sm]){t.flipY=false;t.channel=1;t.colorSpace=THREE.NoColorSpace;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=2;}
 const room=g.scene;let rug=null;const M={};room.updateMatrixWorld(true);
 room.traverse(o=>{if(!o.isMesh)return;const baked=o.name.startsWith('s_'),n=o.material.name;let m=o.material;M[n]=M[n]||[];
  if(n==='rug'){rug=o;return;}
  if(m.isMeshPhysicalMaterial||m.transmission){const q=new THREE.MeshStandardMaterial({name:n,transparent:true,opacity:.12,roughness:.08,depthWrite:false});m=o.material=q;}else if(o.material.userData.p)m=o.material=o.material.clone();
  m.userData.p=1;o.receiveShadow=true;o.castShadow=false;for(const k of ['map','normalMap','roughnessMap'])if(m[k])m[k].anisotropy=low?4:8;
  if(n==='curtain')m.side=THREE.DoubleSide;if(n==='floor'){m.roughness=.46;}if(n==='print1'||n==='print2')m.roughness=.35;
  patch(m,{lm:baked?lm:null,sun:sm,sway:n==='curtain'});M[n].push(o);});
 rug.removeFromParent();S.add(room);
 // the hole in the wall, for shadows of people sitting by the window
 const cm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),cb=(w,h,d,x,y,z)=>{const c=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),cm);c.position.set(x,y,z);c.castShadow=true;S.add(c);};
 cb(1,2.6,.1,-1.3,1.3,Z0-.08);cb(2.3,2.6,.1,1.95,1.3,Z0-.08);cb(1.7,.92,.1,0,.46,Z0-.08);cb(1.7,.4,.1,0,2.32,Z0-.08);cb(4.9,.1,1.2,.6,HT+.06,Z0+.4);
 return {room,rug,lm,sm,M};}
// uv on the light atlas for a flat piece that is rebuilt here
export function rugUv(rug,geo){const p=rug.geometry.attributes.position,u=rug.geometry.attributes.uv1,P=[],v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(rug.matrixWorld);P.push([v.x,v.z,u.getX(i),u.getY(i)]);}
 const near=(x,z)=>P.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-z)<Math.hypot(a[0]-x,a[1]-z)?b:a);const q=geo.attributes.position,o=new Float32Array(q.count*2);for(let i=0;i<q.count;i++){const n=near(RUG.x+q.getX(i),RUG.z-q.getY(i));o[i*2]=n[2];o[i*2+1]=n[3];}geo.setAttribute('uv1',new THREE.BufferAttribute(o,2));}
/* ---- the dog: one solid mesh, its legs, head and tail bent in the shader ---- */
export async function loadDog(){const g=await GL.loadAsync(base+'dog.glb'),o=g.scene,bb=new THREE.Box3().setFromObject(o),h=.36,s=h/(bb.max.y-bb.min.y),root=new THREE.Group();o.position.set(-(bb.min.x+bb.max.x)/2*s,-bb.min.y*s,-(bb.min.z+bb.max.z)/2*s);o.scale.setScalar(s);root.add(o);root.updateMatrixWorld(true);
 const U={gait:{value:0},amp:{value:0},lie:{value:0},wag:{value:0},shake:{value:0},hy:{value:0},hx:{value:0},len:{value:(bb.max.z-bb.min.z)*s}};
 // bake the mesh into metres so the shader can think in body parts
 o.traverse(c=>{if(!c.isMesh)return;const a=c.geometry.attributes.position,n=c.geometry.attributes.normal,p=new Float32Array(a.count*3),q=new Float32Array(a.count*3),v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(c.matrixWorld);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(c.matrixWorld).toArray(p,i*3);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(q,i*3);}c.geometry.setAttribute('position',new THREE.BufferAttribute(p,3));c.geometry.setAttribute('normal',new THREE.BufferAttribute(q,3));c.userData.m=1;c.castShadow=true;c.receiveShadow=true;c.frustumCulled=false;c.material.roughness=1;c.material.metalness=0;c.material.color.setRGB(.80,.76,.70);c.material.metalnessMap=null;
  patch(c.material,{nocut:true,extra:{key:'dog',f:s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float gait,amp,lie,wag,shake,hy,hx,len;mat2 r2(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}').replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 t=transformed;float leg=1.-smoothstep(.09,.15,t.y);float fr=t.z>0.?1.:-1.,sd=t.x>0.?1.:-1.;float ph=gait+(fr*sd>0.?0.:3.1416);
   t.z+=leg*sin(ph)*amp*.045;t.y+=(1.-smoothstep(.0,.07,t.y))*max(0.,cos(ph))*amp*.022;
   float tl=smoothstep(-len*.30,-len*.46,t.z)*smoothstep(.16,.22,t.y);t.x+=sin(wag)*.05*tl;
   float hd=smoothstep(len*.10,len*.30,t.z)*smoothstep(.15,.23,t.y);vec3 c=vec3(0.,.20,len*.18);vec3 q=t-c;q.xz=r2(-hy*hd)*q.xz;q.yz=r2(hx*hd)*q.yz;t=c+q;
   float sk=shake*sin(gait*1.7+t.z*9.);vec2 b=t.xy-vec2(0.,.17);b=r2(sk)*b;t.xy=b+vec2(0.,.17);
   t.y=mix(t.y,t.y<.13?t.y*.36+.004:t.y-.0792,lie);t.x*=1.+lie*.10*(1.-smoothstep(.1,.2,t.y));transformed=t;}`);}}});});
 o.traverse(c=>{if(c.userData.m){c.removeFromParent();c.position.set(0,0,0);c.quaternion.identity();c.scale.setScalar(1);root.add(c);}});o.removeFromParent();root.visible=false;return {root,U};}
