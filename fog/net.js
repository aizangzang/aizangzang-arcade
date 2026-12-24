// two phones over a public MQTT relay (same as the swing). Only drawings and finger positions are sent; everything received is checked.
const BROKERS=['wss://public:public@public.cloud.shiftr.io','wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],ROOT='aizz-fog/v1/';
const load=()=>window.mqtt?Promise.resolve():new Promise((r,j)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';s.onload=r;s.onerror=j;document.head.appendChild(s);});
const open=i=>new Promise((res,rej)=>{let c,d=false;try{c=mqtt.connect(BROKERS[i],{clientId:'aizzfog_'+Math.random().toString(36).slice(2,10),clean:true,connectTimeout:4500,reconnectPeriod:1500,keepalive:20});}catch(e){return rej(e);}const f=ok=>{if(d)return;d=true;if(ok)res(c);else{try{c.end(true);}catch(e){}rej(new Error('net'));}};c.on('connect',()=>f(true));c.on('error',()=>f(false));setTimeout(()=>f(false),5000);});
const parse=b=>{try{const d=JSON.parse(b.toString());return d&&typeof d==='object'?d:null;}catch(e){return null;}};
export const newCode=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from({length:4},()=>c[Math.random()*c.length|0]).join('');};
export async function connect(code,host,onMsg,alive=()=>true){await load();const me=Math.random().toString(36).slice(2,10),base=ROOT+code;let peer=null,off=false;
 const wire=c=>{const send=o=>{if(!off&&c.connected)try{c.publish(base,JSON.stringify({...o,c:me,h:host?1:0}));}catch(e){}};return {send,peer:()=>peer,close(){send({t:'bye'});off=true;setTimeout(()=>{try{c.end(true);}catch(e){}},300);}};};
 for(let i=0;i<BROKERS.length;i++){if(!alive())return null;let c;try{c=await open(i);}catch(e){continue;}const n=wire(c);let hit;const found=new Promise(r=>hit=r);
  c.subscribe(base);c.on('message',(t,b)=>{const d=parse(b);if(off||!d||typeof d.c!=='string'||d.c===me||!!d.h===host)return;if(peer&&d.c!==peer&&n.last&&performance.now()-n.last<9000)return;peer=d.c;n.last=performance.now();hit(true);onMsg(d);});
  if(host)return n;
  const k=setInterval(()=>n.send({t:'hi'}),900);n.send({t:'hi'});const ok=await Promise.race([found,new Promise(r=>setTimeout(()=>r(false),4500))]);clearInterval(k);if(ok)return n;off=false;try{c.end(true);}catch(e){}}
 return null;}
