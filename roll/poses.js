// What they do all day. Every pose fills a set of targets in room coordinates.
import * as THREE from 'three';
import {E,QB} from './people.js?v=3';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),S=Math.sin,C=Math.cos;
const UP=V(0,1,0),DN=V(0,-1,0),Fz=V(0,0,1);
const L=(l,p,k,d,n,c)=>{if(p)l.p.copy(p);if(k)l.k.copy(k);if(d)l.d.copy(d).normalize();if(n)l.n.copy(n).normalize();if(c!=null)l.c=c;};
const dir=(yaw,y=0)=>V(S(yaw),y,C(yaw));
export const SEAT=.475,TVP=V(.2,.92,2.4);
// both hands or one round a phone; ph: where it is, facing the eyes
function phone(P,o,p,hands='LR',t=0){P.torso(o);const e=P.eyes(),f=V().copy(e).sub(p).normalize(),up=UP.clone().applyQuaternion(o.hd);o.ph.v=1;o.ph.p.copy(p);const q=QB(up,f);o.ph.q.copy(q);const x=V(1,0,0).applyQuaternion(q),y=V(0,1,0).applyQuaternion(q),z=V(0,0,1).applyQuaternion(q),k=P.k;
 // x is the phone's own right, which is its reader's left
 for(const a of hands){const s=a==='L'?1:-1;const w=V().copy(p).addScaledVector(x,s*.052*k).addScaledVector(y,-.085*k).addScaledVector(z,-.030*k);const el=V().copy(DN).multiplyScalar(.8).addScaledVector(V(1,0,0).applyQuaternion(o.ch),s*.7).addScaledVector(V(0,-1,0).applyQuaternion(o.ch),.6);
  L(o['h'+a],w,el,V().copy(y).multiplyScalar(.95).addScaledVector(x,-s*.25).addScaledVector(z,.05),V().copy(z).multiplyScalar(.75).addScaledVector(x,-s*.65),.38+.05*S(t*2.2+s));}}
let FY=.12;const footFlat=(o,a,x,z,yaw,y=FY)=>L(o['f'+a],V(x,y,z),dir(yaw,.25),dir(yaw,-.02),UP);
const rest=(P,o,a,p,k,d,n,c=.3)=>L(o['h'+a],p,k,d,n,c);
/* ---- upright ---- */
export const stand=(x,z,yaw)=>(P,t,o)=>{FY=P.p0.L_Foot.y+.008;const k=P.k,r=E(yaw),sh=.012*S(t*.6);o.ph.v=0;o.pel.set(x,P.hipY-.012,z).add(V(sh,0,0).applyQuaternion(r));o.pq.copy(E(yaw,.02,sh*2));o.ch.copy(E(yaw,.05,-sh*2));o.hd.copy(E(yaw,.08));P.torso(o);
 for(const a of 'LR'){const s=a==='L'?1:-1,f=V(s*.095*k,0,.02).applyQuaternion(r);footFlat(o,a,x+f.x,z+f.z,yaw+s*.16);const h=P.J[a+'_UpperArm'].clone().add(V(s*.10*k,-.47*k,.07).applyQuaternion(r));L(o['h'+a],h,V(s*.6,0,-1).applyQuaternion(r),V(-s*.05,-1,.18).applyQuaternion(r),V(-s,0,.25).applyQuaternion(r),.32);}};
// a slow indoor walk; W carries position, heading, distance walked and speed
export const walk=W=>(P,t,o)=>{const k=P.k,r=E(W.yaw),v=clamp(W.v/.75,0,1),ph=W.d/(.60*k)*Math.PI;o.ph.v=0;const sway=S(ph)*.022*v;o.pel.set(W.x,P.hipY-.028*v-.010+.014*v*C(ph*2),W.z).add(V(sway,0,0).applyQuaternion(r));o.pq.copy(E(W.yaw+.10*v*S(ph+1.57)*1,.03,S(ph)*.035*v));o.ch.copy(E(W.yaw-.08*v*S(ph+1.57),.07,-S(ph)*.02*v));o.hd.copy(E(W.yaw,.10));P.torso(o);
 for(const a of 'LR'){const s=a==='L'?1:-1;let u=((ph/Math.PI/2+(s>0?0:.5))%1+1)%1;const st=.30*k*v;let fz,y,pit;if(u<.6){const q=u/.6;fz=lerp(st,-st,q);y=0;pit=q<.12?lerp(.28,0,q/.12):q>.62?-lerp(0,.75,(q-.62)/.38):0;}else{const q=(u-.6)/.4;fz=lerp(-st,st,sm(q));y=S(Math.PI*q)*.055+.03*(1-q);pit=lerp(-.75,.28,sm(q));}pit*=v;const lift=Math.max(0,-S(pit))*.11*k;
  const f=V(s*.075*k,P.p0.L_Foot.y+.006+y*v+lift+(pit>0?pit*.02:0),fz+.02).applyQuaternion(r);L(o['f'+a],V(W.x+f.x,f.y,W.z+f.z),V(s*.12,.2,1).applyQuaternion(r),V(s*.10,S(pit),C(pit)).applyQuaternion(r),V(0,C(pit),-S(pit)).applyQuaternion(r));
  const sw=-C((u-.0)*2*Math.PI)*.17*v;const h=P.J[a+'_UpperArm'].clone().add(V(s*.09*k,-.455*k+Math.abs(sw)*.12,.06+sw).applyQuaternion(r));L(o['h'+a],h,V(s*.5,0,-1).applyQuaternion(r),V(-s*.05,-1,.25+sw).applyQuaternion(r),V(-s,0,.2).applyQuaternion(r),.4);}};
/* ---- on the sofa ---- */
function sofaBase(P,o,x,{rec=.34,slide=0,yaw=0,head=.02,hy=0,feet=[0,0],lean=0}={}){FY=P.p0.L_Foot.y+.008;const k=P.k;o.pel.set(x,SEAT+.105*k-slide*.04,-1.345+slide*.14);o.pq.copy(E(yaw*.5,-rec*.75));o.ch.copy(E(yaw,-rec,lean));o.hd.copy(E(yaw+hy,head,lean*.6));for(const a of 'LR'){const s=a==='L'?1:-1;footFlat(o,a,x+s*(.115*k)+S(yaw)*.1,-.90+slide*.10+feet[s>0?0:1]-(1-k)*.25,s*.14+yaw*.6);}P.torso(o);}
const lap=(P,o,a,f=.62,up=.075)=>{const s=a==='L'?1:-1,h=P.J[a+'_Thigh'],kn=V().copy(o['f'+a].p).lerp(h,.0);const d=V(S(0),0,1);return V(h.x+s*.02,h.y+up,h.z+f*.42*P.k);};
export const sofaTV=x=>(P,t,o)=>{o.ph.v=0;sofaBase(P,o,x,{rec:.29,slide:.35,hy:clamp((TVP.x-x)*.24,-.3,.3),head:.0});const k=P.k;for(const a of 'LR'){const s=a==='L'?1:-1;L(o['h'+a],lap(P,o,a,.40,.095).add(V(s*.035,0,0)),V(s*1,-.35,-.6),V(-s*.25,-.2,1),V(-s*.1,-1,-.15),.3);}};
// a bag of chips against the belly: reach in, bring one up, chew
export const EAT=5.2;
export const sofaEat=(x,bag)=>(P,t,o)=>{o.ph.v=0;const u=(t%EAT)/EAT,toM=sm(clamp((u-.22)/.16,0,1))*(1-sm(clamp((u-.44)/.16,0,1))),chew=u>.42?S(t*13)*.012:0;sofaBase(P,o,x,{rec:.27,slide:.25,hy:clamp((TVP.x-x)*.24,-.3,.3),head:.03+toM*.13+chew});const k=P.k;
 const b=P.at('Spine2',-.02*k,-.26*k,.20*k),r=V(0,0,1).applyQuaternion(o.ch);bag.p.copy(b);bag.q.copy(E(0,-.28)).multiply(E(0,0,.10));bag.v=1;L(o.hL,V(b.x+.085*k,b.y-.06*k,b.z-.045),V(1,-.5,-.5),V(-.62,.25,.75),V(-.75,-.1,-.65),.45);
 const inb=V(b.x-.035,b.y+.15*k+.018*S(t*9)*(u<.2||u>.7?1:0)*(u<.2?1:.3),b.z+.005),m=P.mouth().add(V(-.045,-.045,.055)),h=V().lerpVectors(inb,m,toM);h.x-=S(Math.PI*toM)*.05;L(o.hR,h,V(-1,-.55,-.2),V(lerp(.15,.62,toM),lerp(-.95,.62,toM),lerp(.2,-.35,toM)),V(lerp(.5,.35,toM),lerp(.1,.2,toM),lerp(-.8,-.9,toM)),.55);bag.chip=u>.16&&u<.41;bag.bite=u;};
export const sofaPhone=x=>(P,t,o)=>{sofaBase(P,o,x,{rec:.35,slide:.75,head:.42,lean:.03});const k=P.k;// one ankle up on the other knee
 const kn=P.J.R_Thigh.clone().add(V(0,.06,.40*k));L(o.fL,V(kn.x+.10,kn.y+.075,kn.z-.01),V(1,.45,.35),V(-.75,.15,.6),V(-.1,.95,-.1));const p=P.at('Spine2',0,-.20*k,.33*k);p.y+=.004*S(t*2.6);phone(P,o,p,'LR',t);};
// flat out along the sofa, head on the arm by the window side, phone overhead
export const sofaLie=()=>(P,t,o)=>{const k=P.k,h=V(-1,0,0),r=.20;o.pel.set(-.04,SEAT+.055*k,-1.34);o.pq.copy(QB(V(-1,.06,0),V(.05,1,.12)));o.ch.copy(QB(V(-C(r),S(r),0),V(S(r),C(r),.12)));o.hd.copy(QB(V(-C(.62),S(.62),0),V(S(.62),C(.62),.05)));P.torso(o);const sw=.05*S(t*1.7);
 L(o.fR,V(.56*k,SEAT+.075,-1.42),V(-.2,1,.02),V(.93,-.2,0),V(.2,.95,0));L(o.fL,V(.66*k+.02,SEAT+.30+sw*.4,-1.24+sw),V(-.1,.9,.45),V(.75,.5,.25+sw*3),V(-.5,.8,0));
 const p=P.at('Head',0,.06,.40*k).add(V(.09,-.02,0));phone(P,o,p,'LR',t);};
// curled up asleep there
export const sofaNap=()=>(P,t,o)=>{const k=P.k;o.ph.v=0;o.pel.set(-.06,SEAT+.095*k,-1.36);o.pq.copy(QB(V(-1,.03,0),V(.05,.12,1)));o.ch.copy(QB(V(-.97,.16,.10),V(.05,.18,1)));o.hd.copy(QB(V(-.93,.22,.22),V(.12,.05,1)));P.torso(o);
 L(o.fR,V(.34*k,SEAT+.05,-1.22),V(.1,0,1),V(.9,0,.35),V(-.2,.3,.9));L(o.fL,V(.40*k,SEAT+.17,-1.14),V(.1,.1,1),V(.9,-.1,.35),V(-.2,.35,.9));const c=P.at('Head',0,.03,.0);L(o.hR,V(c.x+.06,SEAT+.07,c.z+.16),V(.6,-.2,.8),V(-.8,.25,-.35),V(0,1,-.2),.25);L(o.hL,V(c.x+.27,SEAT+.09,c.z+.22),V(.8,.3,.6),V(-.3,-.35,.8),V(0,-1,-.2),.4);};
/* ---- on the bed (head towards the window wall) ---- */
const BY=.515;export const BX=1.93;
export const bedEdge=z=>(P,t,o)=>{const k=P.k,x=1.55;o.ph.v=0;o.pel.set(x,BY+.10*k,z);o.pq.copy(E(-1.57,.02));o.ch.copy(E(-1.57,.18));o.hd.copy(E(-1.57,.2));P.torso(o);for(const a of 'LR'){const s=a==='L'?1:-1;L(o['f'+a],V(1.17,P.p0.L_Foot.y,z+s*.10*k),V(-1,.3,s*.1),V(-1,-.02,s*.12),UP);L(o['h'+a],V(x-.02,BY+.06,z+s*.26*k),V(.7,.2,s*.8),V(-.5,-.25,s*.6),V(-.2,-1,0),.2);}};
// on the stomach, propped on the elbows, feet in the air
export const bedProne=()=>(P,t,o)=>{const k=P.k,z=.16;o.pel.set(BX,BY+.075*k,z);const r=.40;o.pq.copy(QB(V(0,.05,-1),V(0,-1,0)));o.ch.copy(QB(V(0,S(r),-C(r)),V(0,-C(r),-S(r))));o.hd.copy(QB(V(0,S(1.18),-C(1.18)),V(0,-C(1.18)*.9,-1)));P.torso(o);
 for(const a of 'LR'){const s=a==='L'?-1:1,q=sm(.5+.5*S(t*1.25+(s>0?0:2.2))),an=lerp(.35,1.75,q),kz=z+.385*k;const kn=V(BX+s*.10*k,BY+.07,kz);L(o['f'+a],V(kn.x+s*.01-.05*s*q,kn.y+S(an)*.36*k,kn.z+C(an)*.36*k),V(s*.12,-1,-.15),V(0,C(an)*.35+S(an)*.9,C(an)*.9-S(an)*.35),V(0,-C(an),S(an)));}
 const p=V(BX,BY+.13*k,P.J.Head.z-.33*k);phone(P,o,p,'LR',t);for(const a of 'LR'){const s=a==='L'?-1:1;o['h'+a].k.set(s*.75,-1,.35);}};
export const bedBack=()=>(P,t,o)=>{const k=P.k,z=.06;o.pel.set(BX,BY+.06*k,z);o.pq.copy(QB(V(0,.03,-1),V(0,1,0)));o.ch.copy(QB(V(0,.12,-1),V(0,1,.12)));o.hd.copy(QB(V(0,.38,-1),V(0,1,.38)));P.torso(o);const sw=.06*S(t*1.5);
 L(o.fL,V(BX-.09*k,BY+.085,z+.46*k),V(-.12,1,.1),V(0,-.25,1),V(0,1,.25));L(o.fR,V(BX+.02+sw,BY+.36,z+.60*k),V(.35,1,0),V(sw*3,.55,.8),V(0,.8,-.5));phone(P,o,P.at('Head',0,.05,.42*k).add(V(0,-.02,.10)),'LR',t);};
export const bedSide=(sleep=0)=>(P,t,o)=>{const k=P.k,z=.08,F=V(-1,.10,0);o.pel.set(BX,BY+.10*k,z);o.pq.copy(QB(V(0,.02,-1),F));o.ch.copy(QB(V(-.10,.10,-1),F));o.hd.copy(QB(V(-.16,.12,-1),V(-1,sleep?-.05:.02,.1)));P.torso(o);
 L(o.fL,V(BX-.10,BY+.06,z+.60*k),V(-1,0,-.1),V(-.35,0,.95),V(-.9,.3,-.2));L(o.fR,V(BX-.22,BY+.17,z+.50*k),V(-1,.1,-.25),V(-.35,-.1,.95),V(-.9,.35,-.2));const c=P.J.Head;
 if(sleep){o.ph.v=0;L(o.hL,V(c.x-.16,BY+.10,c.z+.02),V(-.6,-.3,.9),V(.35,.05,-.95),V(0,1,0),.2);L(o.hR,V(c.x-.20,BY+.088,c.z+.08),V(-.9,.25,.8),V(.25,.02,-.95),V(0,1,0),.25);}
 else{const p=V(c.x-.36*k,c.y-.03,c.z+.06);phone(P,o,p,'L',t);o.hL.k.set(-.3,-.6,1);L(o.hR,V(c.x-.12,BY+.13,c.z+.38),V(-.7,.6,.6),V(-.3,-.7,.5),V(.2,-1,0),.4);}};
/* ---- on the floor by the low table (it stands at -1,-.05) ---- */
export const floorAt=V(-.50,0,.02);
export const TABLE=.357;
export const floorSit=(what,pr)=>(P,t,o)=>{const k=P.k,yw=-1.57,r=E(yw),A=floorAt;o.ph.v=0;const cyc=what==='eat'?5.6:6.5,u=(t%cyc)/cyc,m=sm(clamp((u-.20)/.17,0,1))*(1-sm(clamp((u-.47)/.17,0,1))),chew=what==='eat'&&u>.44?S(t*12)*.012:0;o.pel.set(A.x,.012+.128*k,A.z);o.pq.copy(E(yw,-.10));o.ch.copy(E(yw,.22-m*.05));o.hd.copy(E(yw+.1*S(t*.35),.30-m*.12+chew));P.torso(o);
 const w=(x,y,z)=>V(x,y,z).applyQuaternion(r).add(A);L(o.fL,w(-.10*k,.10,.25*k),V(1,.12,.35).applyQuaternion(r),V(-.95,-.05,.25).applyQuaternion(r),V(.2,.5,.8).applyQuaternion(r));L(o.fR,w(.12*k,.095,.17*k),V(-1,.12,.35).applyQuaternion(r),V(.95,-.05,.2).applyQuaternion(r),V(-.2,.5,.8).applyQuaternion(r));
 L(o.hL,w(.22*k,.29,.30*k),V(1,-.4,-.4).applyQuaternion(r),V(-.5,-.2,.9).applyQuaternion(r),V(0,-1,.1).applyQuaternion(r),.3);
 const home=what==='eat'?V(-1.0,TABLE+.075,.02):V(-.80,TABLE+.06,-.10),mo=P.mouth().add(V(-.055,what==='eat'?-.055:-.06,what==='eat'?.03:.045).applyQuaternion(r)),h=V().lerpVectors(home,mo,m);h.y+=S(Math.PI*m)*.03;L(o.hR,h,V(-.9,-.7,-.2).applyQuaternion(r),V(lerp(.15,.5,m),lerp(-.35,.62,m),lerp(.9,-.1,m)).applyQuaternion(r),what==='eat'?V(.4,lerp(-.9,-.1,m),-.6).applyQuaternion(r):V(1,0,-.1).applyQuaternion(r),.55);
 pr.m=m;pr.u=u;pr.hold=what==='eat'?m>.02||u>.14&&u<.7:m>.02;};
/* ---- the two of them ---- */
// tucked up sideways against the other one, head on their shoulder
export const cuddle=(x,other)=>(P,t,o)=>{const k=P.k;o.ph.v=0;o.pel.set(x,SEAT+.105*k,-1.345);o.pq.copy(E(-.25,-.18,-.10));o.ch.copy(E(-.20,-.20,-.34));P.torso(o);const sh=other.J.L_UpperArm;o.hd.copy(E(-.14,-.02,-.58));
 L(o.fL,V(x+.47*k,SEAT+.05,-1.27),V(.15,.05,1),V(.75,-.1,-.6),V(.2,.7,.6));L(o.fR,V(x+.36*k,SEAT+.12,-1.20),V(.05,.35,1),V(.8,-.15,-.5),V(.1,.7,.7));
 L(o.hR,V(x-.17,SEAT+.20,-1.10),V(-.5,-.6,-.6),V(-.55,-.2,.8),V(.1,-1,0),.35);L(o.hL,V(x+.02,SEAT+.21,-1.08),V(1,-.4,-.3),V(-.8,-.1,.5),V(.1,-1,-.1),.35);};
/* ---- passing gestures: laid over whatever they are doing ---- */
export const G={
 // half asleep: the head shifts on the pillow and settles again
 nuzzle:(P,t,o,w)=>{o.hd.multiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),.16*S(t*4.2)*w)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),.12*S(t*2.6)*w));},
 head:(P,t,o,w)=>{const p=P.at('Head',-.075*P.k,.21*P.k,.0).add(V(.012*S(t*17),.012*C(t*17),0));o.hR.p.lerp(p,w);o.hR.k.lerp(V(-1,.4,-.2).applyQuaternion(o.ch),w);o.hR.d.lerp(V(.6,.45,-.5).applyQuaternion(o.hd),w).normalize();o.hR.n.lerp(V(.5,-.8,0).applyQuaternion(o.hd),w).normalize();},
 belly:(P,t,o,w)=>{const p=P.at('Spine',-.02,.03,.19*P.k).add(V(0,.03*S(t*11),0));o.hR.p.lerp(p,w);o.hR.k.lerp(V(-1,-.3,-.2).applyQuaternion(o.ch),w);o.hR.d.lerp(V(1,.1,.1).applyQuaternion(o.ch),w).normalize();o.hR.n.lerp(V(0,0,-1).applyQuaternion(o.ch),w).normalize();},
 bangs:(P,t,o,w)=>{const m=S(t*9)*.012;for(const a of 'LR'){const s=a==='L'?1:-1,p=P.at('Head',s*.035,.19*P.k+m*s,.14*P.k);const h=o['h'+a];h.p.lerp(p,w);h.k.lerp(V(s,-.2,.2).applyQuaternion(o.ch),w);h.d.lerp(V(-s*.35,.75,-.35).applyQuaternion(o.hd),w).normalize();h.n.lerp(V(-s*.5,0,-1).applyQuaternion(o.hd),w).normalize();}},
 comb:(P,t,o,w)=>{const u=(t*.8)%1,p=P.at('Head',-.085*P.k,lerp(.24,.03,u)*P.k,lerp(.05,-.05,u)*P.k);o.hR.p.lerp(p,w);o.hR.k.lerp(V(-1,.1,.2).applyQuaternion(o.ch),w);o.hR.d.lerp(V(.45,.7,-.35).applyQuaternion(o.hd),w).normalize();o.hR.n.lerp(V(1,-.2,0).applyQuaternion(o.hd),w).normalize();},
 sneeze:(P,t,o,w)=>{const u=t<.85?-sm(t/.85)*.35:t<1?lerp(-.35,.75,(t-.85)/.15):.75*Math.max(0,1-(t-1)/.8);const q=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),u);o.hd.multiply(q);o.ch.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),u*.4));P.torso(o);const p=P.mouth().add(V(-.03,-.05,.07).applyQuaternion(o.hd));o.hR.p.lerp(p,w);o.hR.d.lerp(V(.6,.6,-.2).applyQuaternion(o.hd),w).normalize();o.hR.n.lerp(V(.2,0,-1).applyQuaternion(o.hd),w).normalize();},
 laugh:(P,t,o,w)=>{const q=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),(-.12+.03*S(t*19))*w);o.hd.multiply(q);o.ch.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),.018*S(t*19)*w));},
 stretch:(P,t,o,w)=>{for(const a of 'LR'){const s=a==='L'?1:-1,h=o['h'+a],p=P.at('Head',s*.16*P.k,.42*P.k,-.03);h.p.lerp(p,w);h.k.lerp(V(s,.2,-.3).applyQuaternion(o.ch),w);h.d.lerp(V(-s*.4,1,0).applyQuaternion(o.ch),w).normalize();h.n.lerp(V(0,.3,1).applyQuaternion(o.ch),w).normalize();}o.hd.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-.35*w));o.ch.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-.14*w));},
 yawn:(P,t,o,w)=>{o.hd.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-.28*w));P.torso(o);const p=P.mouth().add(V(-.02,-.06,.05).applyQuaternion(o.hd));o.hL.p.lerp(p,w);o.hL.k.lerp(V(1,-.4,.2).applyQuaternion(o.ch),w);o.hL.d.lerp(V(-.35,.85,-.1).applyQuaternion(o.hd),w).normalize();o.hL.n.lerp(V(-.1,0,-1).applyQuaternion(o.hd),w).normalize();}};
