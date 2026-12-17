/* developertools.cloud tool builder: hash (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["hash"]=function(body){
  body.innerHTML=statusBox("warn","MD5 and SHA-1 are for integrity checks only, never for security — use SHA-256 or stronger for anything security-related.")+
  '<label class="flabel">Text</label><textarea id="in" placeholder="Text to hash…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo"><option value="MD5">MD5 (integrity only)</option><option value="SHA-1">SHA-1</option><option value="SHA-256" selected>SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Compute hash</button></div></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p class="note">Text limit: '+fmtCount(SIZE_LIMITS.hash)+' characters.</p>'+
  '<label class="flabel">Or hash a file</label><input type="file" id="file" /><div id="fst"></div>';
  function digest(text,algo){
    if(algo==="MD5")return Promise.resolve(md5(text));
    return crypto.subtle.digest(algo,new TextEncoder().encode(text)).then(function(buf){return hexOf(new Uint8Array(buf))});
  }
  $("#run",body).onclick=function(){
    var algo=$("#algo").value;
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.hash,"The text input");
    if(tooBig){setOut("out","");$("#st").innerHTML=statusBox("err",tooBig);return}
    digest($("#in").value,algo).then(function(h){setOut("out",h); $("#st").innerHTML=statusBox("ok",algo+" · "+h.length*4+" bits")})
    .catch(function(){setOut("out","");$("#st").innerHTML=statusBox("err","The hash could not be computed in this browser — try a smaller input or a different algorithm.")});
  };
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0]; if(!f)return; var algo=$("#algo").value;
    if(algo==="MD5"){$("#fst").innerHTML=statusBox("warn","MD5 hashing of large files is not supported here — choose SHA-256 for the file.");return}
    f.arrayBuffer().then(function(buf){return crypto.subtle.digest(algo,buf)}).then(function(d){
      $("#fst").innerHTML=statusBox("ok",f.name+": "+hexOf(new Uint8Array(d)));
    });
  });
};
/* ----- 7. JWT Decoder (+ Encode / Verify sections) ----- */
