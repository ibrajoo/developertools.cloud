/* developertools.cloud tool builder: file-hasher (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["file-hasher"]=function(body){
  body.innerHTML=statusBox("warn","SHA-1 is for integrity checks only, never for security — use SHA-256 or stronger for anything security-related.")+
  '<label class="flabel">File (max 1 GB)</label><input type="file" id="file" /><div id="finfo"></div>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo"><option value="SHA-256" selected>SHA-256</option><option value="SHA-1">SHA-1</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select></div>'+
  '<div><label class="flabel">Output format</label><select id="fmt"><option value="hex" selected>Hex</option><option value="base64">Base64</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Compute hash</button></div></div>'+
  '<div class="meter"><i id="meterBar"></i></div><div id="st"></div>'+
  '<label class="flabel">Hash</label>'+outPre("out")+
  '<div class="btnrow"></div>'+
  '<div id="infoKv"></div>'+
  '<h3 class="cat-title">Compare with an expected hash</h3>'+
  '<label class="flabel">Expected hash (hex or Base64)</label><input type="text" class="mono" id="expected" placeholder="Paste the expected hash (hex or base64)…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="compare" type="button">Compare</button></div><div id="cst"></div>'+
  '<h3 class="cat-title">Subresource Integrity (SRI)</h3>'+
  '<label class="checkline"><input type="checkbox" id="sri" /> Show SRI output</label>'+
  '<div id="sriWrap" class="hidden"><label class="flabel">SRI</label>'+outPre("sriOut")+
  '<div class="btnrow"><button class="btn secondary" id="cpSri" type="button">Copy SRI</button></div></div>'+
  bdNote("Files are read in 4 MB chunks and hashed with @noble/hashes (MIT, vendored locally) — WebCrypto has no streaming digest, so chunked reading keeps memory flat. Nothing is uploaded.");
  var lastHex="",lastB64="",lastAlgo="";
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0];
    $("#finfo",body).innerHTML=f?bdKv([["File",f.name],["Size",f.size.toLocaleString()+" bytes"]]):"";
    lastHex="";lastB64="";setOut("out","");
  });
  $("#cpSri",body).onclick=function(e){copyText($("#sriOut",body).textContent,e.target)};
  function renderSri(){
    var show=$("#sri",body).checked;
    $("#sriWrap",body).classList.toggle("hidden",!show);
    if(!show)return;
    var algo=$("#algo",body).value;
    if(algo==="SHA-1"){setOut("sriOut","SHA-1 is not allowed for SRI — pick SHA-256, SHA-384, or SHA-512.");return}
    if(!lastB64){setOut("sriOut","Compute the file hash first.");return}
    setOut("sriOut",'integrity="'+algo.toLowerCase().replace("-","")+"-"+lastB64+'"');
  }
  $("#sri",body).addEventListener("change",renderSri);
  $("#algo",body).addEventListener("change",function(){
    if(lastHex){
      /* The stored hash belongs to the previous algorithm — it must not be
         shown (or used for SRI/compare) under the new one. */
      lastHex="";lastB64="";lastAlgo="";
      setOut("out","");setOut("sriOut","");$("#infoKv",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("ok","Algorithm changed — compute the hash again.");
    }
    renderSri();
  });
  $("#fmt",body).addEventListener("change",function(){
    if(lastHex)setOut("out",$("#fmt",body).value==="hex"?lastHex:lastB64);
  });
  $("#run",body).onclick=function(){
    if(typeof NobleHashes==="undefined"){$("#st",body).innerHTML=statusBox("err","The hashing library failed to load — reload the page.");return}
    var f=$("#file",body).files[0];
    if(!f){$("#st",body).innerHTML=statusBox("err","Choose a file first.");return}
    if(f.size>1024*1024*1024){$("#st",body).innerHTML=statusBox("err","File is too large — the maximum is 1 GB.");return}
    var algo=$("#algo",body).value;
    var hasher=NobleHashes[{"SHA-1":"sha1","SHA-256":"sha256","SHA-384":"sha384","SHA-512":"sha512"}[algo]].create();
    var CHUNK=4*1024*1024,offset=0,chunks=0,totalChunks=Math.max(1,Math.ceil(f.size/CHUNK));
    var bar=$("#meterBar",body);
    $("#st",body).innerHTML=statusBox("ok","Reading… 0%");
    function step(){
      if(offset>=f.size){
        var digest=hasher.digest();
        lastHex=hexOf(digest);
        lastB64=bdB64EncodeBytes(digest);
        lastAlgo=algo;
        setOut("out",$("#fmt",body).value==="hex"?lastHex:lastB64);
        if(bar)bar.style.width="100%";
        $("#infoKv",body).innerHTML=bdKv([["File name",f.name],["File size",f.size.toLocaleString()+" bytes"],["Algorithm",algo],["Chunks read",String(chunks)]]);
        $("#st",body).innerHTML=statusBox("ok",algo+" hash computed ✓");
        renderSri();
        return;
      }
      var slice=f.slice(offset,Math.min(offset+CHUNK,f.size));
      slice.arrayBuffer().then(function(buf){
        hasher.update(new Uint8Array(buf));
        offset+=buf.byteLength;chunks++;
        var pct=Math.round(offset/f.size*100);
        if(bar)bar.style.width=pct+"%";
        $("#st",body).innerHTML=statusBox("ok","Reading… "+pct+"%");
        /* Yield so the progress bar repaints between chunks. */
        setTimeout(step,0);
      }).catch(function(e){
        $("#st",body).innerHTML=statusBox("err","That file could not be read — try choosing it again, or pick a smaller file.");
      });
    }
    step();
  };
  $("#compare",body).onclick=function(){
    if(!lastHex){$("#cst",body).innerHTML=statusBox("err","Compute the file hash first.");return}
    var exp=$("#expected",body).value.trim();
    if(!exp){$("#cst",body).innerHTML=statusBox("err","Paste an expected hash to compare with.");return}
    var norm=exp.replace(/\s/g,"");
    var ok=false,known=false;
    if(/^[0-9a-fA-F]+$/.test(norm)&&norm.length%2===0){
      known=true;ok=norm.toLowerCase()===lastHex.toLowerCase();
    }else{
      var b=bdB64DecodeBytes(norm);
      if(b){known=true;ok=hexOf(b).toLowerCase()===lastHex.toLowerCase()}
    }
    if(!known){$("#cst",body).innerHTML=statusBox("err","The expected hash is neither valid hex nor valid Base64.");return}
    $("#cst",body).innerHTML=ok?statusBox("ok","Match ✓ — the hashes are identical."):statusBox("err","No match — the file hash differs from the expected hash.");
  };
};


/* ----- 96. X.509 Certificate Decoder ----- */
