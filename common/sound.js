// Phones: be heard with the ringer switch off, wake again after a call or a lock, and keep quiet while out of sight.
(function(){var N=window.AudioContext||window.webkitAudioContext;if(!N)return;var all=[],s=navigator.audioSession,el=null;
 function mode(){try{if(s)s.type='playback';}catch(e){}}mode();
 function C(o){var c=o===undefined?new N():new N(o);all.push(c);var sus=c.suspend.bind(c),res=c.resume.bind(c);c.suspend=function(){c._held=true;return sus();};c.resume=function(){c._held=false;return res();};c._res=res;c._sus=sus;return c;}
 C.prototype=N.prototype;window.AudioContext=C;window.webkitAudioContext=C;
 // older iPhones have no audioSession; a silent sound playing as media does the same job
 function old(){if(s||el||!/iP(hone|ad|od)/.test(navigator.userAgent))return;var n=4000,b=new Uint8Array(44+n),d=new DataView(b.buffer),w=function(o,t){for(var i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i);};w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);b.fill(128,44);el=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));el.loop=true;el.setAttribute('playsinline','');el.play().catch(function(){el=null;});}
 function wake(){mode();all.forEach(function(c){if(!c._held&&c.state!=='running'&&c.state!=='closed')c._res().catch(function(){});});}
 ['touchend','pointerup','click','keydown'].forEach(function(e){window.addEventListener(e,function(){old();setTimeout(wake,0);wake();},{capture:true,passive:true});});
 document.addEventListener('visibilitychange',function(){if(document.hidden){all.forEach(function(c){if(c.state==='running')c._sus().catch(function(){});});if(el)el.pause();}else{wake();if(el)el.play().catch(function(){});}});
 window.addEventListener('pageshow',wake);window.__sound=all;})();
