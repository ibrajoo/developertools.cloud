/* developertools.cloud tool builder: uuid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["uuid"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Version</label><select id="ver"><option value="4" selected>v4 — random</option><option value="1">v1 — time-based</option><option value="7">v7 — time-ordered</option></select></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="5" min="1" max="500" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="upper" /> Uppercase</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate</button><button class="btn secondary" id="cp" type="button">Copy all</button></div>'+outPre("out");
  function uuidV4(){var b=randBytes(16);b[6]=(b[6]&0x0f)|0x40;b[8]=(b[8]&0x3f)|0x80;return fmt(b)}
  function fmt(b){var h=hexOf(b);return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20,32)}
  function uuidV1(){var ms=Date.now();var t=(BigInt(ms)+12219292800000n)*10000n;var b=randBytes(16);
    var tl=Number(t&0xffffffffn), tm=Number((t>>32n)&0xffffn), th=Number((t>>48n)&0x0fffn)|0x1000;
    b[0]=(tl>>>24)&255;b[1]=(tl>>>16)&255;b[2]=(tl>>>8)&255;b[3]=tl&255;b[4]=(tm>>>8)&255;b[5]=tm&255;b[6]=(th>>>8)&255;b[7]=th&255;
    b[8]=(b[8]&0x3f)|0x80;return fmt(b)}
  function uuidV7(){var ms=Date.now();var b=randBytes(16);
    b[0]=(ms/Math.pow(2,40))&255;b[1]=(ms/Math.pow(2,32))&255;b[2]=(ms/Math.pow(2,24))&255;b[3]=(ms/Math.pow(2,16))&255;b[4]=(ms/Math.pow(2,8))&255;b[5]=ms&255;
    b[6]=(b[6]&0x0f)|0x70;b[8]=(b[8]&0x3f)|0x80;return fmt(b)}
  $("#run",body).onclick=function(){
    var n=Math.min(500,Math.max(1,parseInt($("#count").value,10)||1)); var v=$("#ver").value; var list=[];
    for(var i=0;i<n;i++)list.push(v==="1"?uuidV1():v==="7"?uuidV7():uuidV4());
    var text=list.join("\n"); if($("#upper").checked)text=text.toUpperCase();
    setOut("out",text);
  };
  $("#cp",body).onclick=function(e){copyText($("#out").textContent,e.target)};
  $("#run",body).click();
};
