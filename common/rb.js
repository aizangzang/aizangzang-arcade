// 아이장장 오락실 공통 사람 모델 창고 (Rocketbox)
// 모든 게임이 같은 파일을 써서 한 번 받은 사람은 다른 게임에서 다시 받지 않음(브라우저 캐시 공유)
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const BASE=new URL('./',import.meta.url).href;
export const P_URL=BASE+'p/',A_URL=BASE+'a/';
const GL=new GLTFLoader();GL.setMeshoptDecoder(MeshoptDecoder);
/* 압축(양자화)된 정점을 원래 FBX와 같은 float/cm 공간으로 되돌림 → 정점 편집 코드(조끼, 근육, 살 등)가 그대로 동작 */
function deq(o){const done=new Set();
  o.traverse(c=>{if(!c.isMesh)return;const g=c.geometry,dq=g.userData&&g.userData.dq;
    for(const k of Object.keys(g.attributes)){const a=g.attributes[k],si=k==='skinIndex';
      if(!a.isInterleavedBufferAttribute&&(si?a.array instanceof Uint16Array:a.array instanceof Float32Array&&!a.normalized))continue;
      const n=a.count,s=a.itemSize,f=si?new Uint16Array(n*s):new Float32Array(n*s),get=[a.getX,a.getY,a.getZ,a.getW];
      for(let i=0;i<n;i++)for(let j=0;j<s;j++)f[i*s+j]=get[j].call(a,i);g.setAttribute(k,new THREE.BufferAttribute(f,s));}
    if(dq&&c.isSkinnedMesh){/* T = IBM_old^-1 · IBM_new (양자화 변환) */
      const T=new THREE.Matrix4().fromArray(dq.a).invert().multiply(new THREE.Matrix4().fromArray(dq.b));
      g.attributes.position.applyMatrix4(T);if(g.attributes.normal){g.attributes.normal.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(T));g.attributes.normal.normalize?.();}
      if(!done.has(c.skeleton.boneInverses)){done.add(c.skeleton.boneInverses);const Ti=T.clone().invert();c.skeleton.boneInverses.forEach(m=>m.multiply(Ti));}
      delete g.userData.dq;}
    g.computeBoundingBox();g.computeBoundingSphere();});return o;}
/* name: 'Business_Male_01' 등 → FBX.parse 결과와 같은 계층의 Object3D (스케일 1, cm 단위) */
export function loadPerson(name){return GL.loadAsync(P_URL+name+'.glb').then(g=>{const o=g.scene.children[0];o.removeFromParent();return deq(o);});}
/* code 'm005', part 'body'|'head'|'opacity'…, kind 'color'|'normal' */
export const tex=(code,part,kind)=>P_URL+code+'_'+part+'_'+kind+'.webp';
export const anim=n=>A_URL+n+'.json';
