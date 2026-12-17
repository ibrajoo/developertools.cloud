/* developertools.cloud tool builder: timestamp (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["timestamp"]=function(body){
  body.innerHTML='<div class="kv"><div class="cell"><div class="k">Now (seconds)</div><div class="v" id="nowS">—</div></div><div class="cell"><div class="k">Now (milliseconds)</div><div class="v" id="nowMs">—</div></div></div>'+
  '<label class="flabel">Unix timestamp (seconds or milliseconds — auto-detected)</label><div class="row"><div><input type="text" class="mono" id="ts" placeholder="1735689600" /></div><div class="shrink"><button class="btn" id="run1" type="button">Convert to date</button></div></div><div id="res1"></div>'+
  '<p class="note">Auto-detection: magnitudes up to 253402300799 (9999-12-31 in seconds) are read as seconds; larger magnitudes are read as milliseconds.</p>'+
  '<label class="flabel">Date and time</label><div class="row"><div><input type="datetime-local" id="dt" /></div><div class="shrink"><button class="btn" id="run2" type="button">Convert to timestamp</button></div></div><div id="res2"></div>';
  var nowSEl=$("#nowS",body),nowMsEl=$("#nowMs",body);
  function tick(){nowSEl.textContent=Math.floor(Date.now()/1000); nowMsEl.textContent=Date.now()}
  tick(); var iv=setInterval(function(){if(!document.contains(nowSEl)){clearInterval(iv);return} tick()},1000);
  $("#run1",body).onclick=function(){
    var raw=$("#ts").value.trim(); if(!/^-?\d+$/.test(raw)){$("#res1").innerHTML=statusBox("err","Enter an integer.");return}
    var num=Number(raw);
    /* Auto-detect by magnitude, not digit count: anything up to
       253402300799 (9999-12-31T23:59:59Z in seconds) is seconds, so a
       12-digit year-9999 value is not misread as 1978 milliseconds.
       Larger magnitudes (including negative pre-1970 millisecond
       values such as -1735689600000) are milliseconds. */
    var ms=Math.abs(num)>253402300799?num:num*1000; var d=new Date(ms);
    if(isNaN(d.getTime())){$("#res1").innerHTML=statusBox("err","Date out of range.");return}
    var diff=Date.now()-ms; var rel=Math.abs(diff)<60000?"Just now":(diff>0?relText(Math.abs(diff))+" ago":"in "+relText(Math.abs(diff)));
    $("#res1").innerHTML='<div class="kv"><div class="cell"><div class="k">Local</div><div class="v">'+esc(d.toLocaleString())+'</div></div><div class="cell"><div class="k">UTC</div><div class="v">'+esc(d.toUTCString())+'</div></div><div class="cell"><div class="k">ISO 8601</div><div class="v">'+esc(d.toISOString())+'</div></div><div class="cell"><div class="k">Relative</div><div style="font-weight:700">'+esc(rel)+'</div></div></div>';
  };
  function relText(ms){var s=Math.floor(ms/1000); if(s<3600){var m=Math.floor(s/60);return m+(m===1?" minute":" minutes")} if(s<86400){var h=Math.floor(s/3600);return h+(h===1?" hour":" hours")} var d2=Math.floor(s/86400);
    if(d2<30)return d2+(d2===1?" day":" days");
    if(d2<365){var mo=Math.round(d2/30.44);return mo+(mo===1?" month":" months")}
    var y=d2/365.25; return (y<10?y.toFixed(1):String(Math.round(y)))+" years"}
  $("#run2",body).onclick=function(){
    var v=$("#dt").value; if(!v){$("#res2").innerHTML=statusBox("err","Pick a date and time.");return}
    var d=new Date(v);
    $("#res2").innerHTML='<div class="kv"><div class="cell"><div class="k">Seconds</div><div class="v">'+Math.floor(d.getTime()/1000)+'</div></div><div class="cell"><div class="k">Milliseconds</div><div class="v">'+d.getTime()+'</div></div></div>';
  };
};
/* CSS named colors: the standard 148 keywords (CSS Color Module Level 4) */
