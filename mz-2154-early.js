/* mz-2154 early governor v2 (runs before every layer). Clamps only REPEATING BACKGROUND loops:
   - exempt (never touched, keep running even when hidden): voice-recording clocks / auto-stop and the
     family-chat reply poll (source matches EX);
   - sub-second intervals run at their own rate for a 20 s grace window, so bounded startup checks,
     retries and download-progress ticks finish at full speed; an interval still alive after 20 s is a
     background loop and is moved to 1 s;
   - non-exempt intervals do no work while the app is in the background. */
(function(){try{var W=window,D=document;if(W.__mz153gov)return;W.__mz153gov=2;
var si=W.setInterval,ci=W.clearInterval,ct=W.clearTimeout,st=W.setTimeout,map={},seq=9e6,
EX=/frTime|FAMREC|famRec|famChat|recTime|stopAt|MediaRecorder|mediaRecorder|getUserMedia/,G=20000;
var info=W.__mz154gov={n:0,ex:0,clamped:0,list:[]};
W.setInterval=function(f,ms){var a=Array.prototype.slice.call(arguments,2);ms=+ms||0;
 if(typeof f!=='function'){var code=String(f);f=function(){(0,eval)(code)}}
 var src='';try{src=Function.prototype.toString.call(f)}catch(e){}
 var ex=EX.test(src),id=++seq,r={ms:ms,ex:ex,n:0,src:src.slice(0,60)};info.n++;if(ex)info.ex++;if(info.list.length<60)info.list.push(r);
 function run(){r.n++;return f.apply(W,a)}
 function bg(){if(!ex&&D.hidden)return;return run()}
 map[id]=si.call(W,ex?run:bg,ms);
 if(!ex&&ms<1000){st.call(W,function(){if(!(id in map))return;ci.call(W,map[id]);map[id]=si.call(W,bg,1000);r.clamped=1;info.clamped++},G)}
 return id};
W.clearInterval=function(id){if(id in map){ci.call(W,map[id]);delete map[id];return}return ci.call(W,id)};
W.clearTimeout=function(id){if(id in map){ci.call(W,map[id]);delete map[id];return}return ct.call(W,id)};
}catch(e){}})();
