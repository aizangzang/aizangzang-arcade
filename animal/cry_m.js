// Everything that is heard. Music is five loops of one length, so any mix of them holds together.
let C=null,M=null,F=null,on=true;const B={},L={},G={},wait={};
const get=u=>B[u]||(wait[u]=wait[u]||fetch(u).then(r=>r.arrayBuffer()).then(b=>new Promise((y,n)=>C.decodeAudioData(b,y,n))).then(b=>B[u]=b).catch(()=>{delete wait[u];}));
let want={},t0=0;
export const cry={ctx(){return C},bus(){return M},
 open(){try{if(!C){C=new(window.AudioContext||window.webkitAudioContext)();M=C.createGain();F=C.createBiquadFilter();F.type='lowpass';F.frequency.value=14000;M.gain.value=on?1:0;F.connect(M).connect(C.destination);t0=C.currentTime+.1;}if(C.state==='suspended')C.resume();}catch(e){}},
 // {pad:.8,bell:1…}: which layers, how loud, how long to get there
 async music(mix,sec=4){want=mix;if(!C)return;for(const k of new Set([...Object.keys(mix),...Object.keys(G)])){if(!G[k]){const b=await get(`s/bgm_${k}.mp3?v=1`);if(!b||G[k])continue;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=true;s.loopStart=1;s.loopEnd=49;g.gain.value=0;s.connect(g).connect(F);s.start(0,1+((C.currentTime-t0)%48+48)%48);G[k]=g;}const v=(want[k]||0)*.85,g=G[k].gain,n=C.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(v,n+sec);}},
 // as if a door were closing on it
 muffle(k){if(F)F.frequency.setTargetAtTime(14000*Math.pow(.018,k),C.currentTime,.25);},
 toggle(){on=!on;if(M)M.gain.setTargetAtTime(on?1:0,C.currentTime,.15);return on;},
 preload(a){if(C)a.forEach(get);},
 async play(u,v=1){if(!C)return;const b=await get(u);if(!b)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;g.gain.value=v;s.connect(g).connect(C.destination);s.start();return s;},
 thump(f=62,v=.7,len=.22){if(!C)return;const o=C.createOscillator(),g=C.createGain(),t=C.currentTime;o.frequency.setValueAtTime(f*1.6,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(C.destination);o.start(t);o.stop(t+len+.02);}};
