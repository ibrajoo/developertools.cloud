/* developertools.cloud tool builder: base64 (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["base64"]=function(body){
  body.innerHTML='<label class="flabel">Text</label><textarea id="in" placeholder="Type text to encode, or paste Base64 to decode…" spellcheck="false"></textarea>'+
  '<label class="checkline"><input type="checkbox" id="urlsafe" /> URL-safe format (replace +/ with -_)</label>'+
  '<div class="btnrow"><button class="btn" id="enc" type="button">Encode</button><button class="btn" id="dec" type="button">Decode</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p class="note">Input limit: '+fmtCount(SIZE_LIMITS.base64)+' characters (files up to 10 MB). Decoding requires valid UTF-8 text — binary data that is not UTF-8 is reported as an error, not shown with replacement characters.</p>'+
  '<label class="flabel">Or: convert a file to Base64 (stays on your device)</label><input type="file" id="file" /><div id="fout"></div>';
  $("#enc",body).onclick=function(){
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.base64,"The text input");
    if(tooBig){setOut("out","");$("#st").innerHTML=statusBox("err",tooBig);return}
    try{var s=b64encodeUtf8($("#in").value); if($("#urlsafe").checked)s=s.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
      setOut("out",s); $("#st").innerHTML=statusBox("ok","Encoded ✓")}catch(e){setOut("out",""); $("#st").innerHTML=statusBox("err","That input could not be encoded — try a smaller input.")}
  };
  $("#dec",body).onclick=function(){
    var raw=$("#in").value;
    var tooBig=sizeError(raw,SIZE_LIMITS.base64,"The Base64 input");
    if(tooBig){setOut("out","");$("#st").innerHTML=statusBox("err",tooBig);return}
    var s=raw.trim().replace(/\s/g,"");
    if(/[-_]/.test(s)){s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4)s+="="}
    if(!s||!/^[A-Za-z0-9+/]+={0,2}$/.test(s)||s.length%4===1){
      setOut("out","");
      $("#st").innerHTML=statusBox("err","That is not valid Base64 — paste only Base64 characters (A–Z, a–z, 0–9, +, /, =).");
      return;
    }
    try{
      setOut("out",b64decodeUtf8(s)); $("#st").innerHTML=statusBox("ok","Decoded ✓");
    }catch(e){
      setOut("out","");
      $("#st").innerHTML=statusBox("err","That Base64 decodes to bytes that are not valid UTF-8 text, so it cannot be shown as text here.");
    }
  };
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0]; if(!f)return;
    if(f.size>10*1024*1024){$("#fout").innerHTML=statusBox("err","That file is larger than the 10 MB limit for this tool.");return}
    var r=new FileReader();
    r.onload=function(){$("#fout").innerHTML='<div class="btnrow"><button class="btn secondary" id="fcp" type="button">Copy file Base64 ('+esc(f.name)+', '+f.size+' bytes)</button></div>';
      $("#fcp").onclick=function(e){copyText(String(r.result).split(",")[1]||String(r.result),e.target)}};
    r.readAsDataURL(f);
  });
};
