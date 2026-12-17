/* developertools.cloud tool builder: totp (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["totp"]=function(body){
  body.innerHTML=statusBox("warn","TEST SECRETS ONLY — never paste a real 2FA secret here. Anyone who can see the secret can generate your codes. This tool only generates codes; it cannot log you in anywhere.")+
  '<label class="flabel">Secret (Base32)</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="secret" placeholder="Base32 secret (e.g. JBSWY3DPEHPK3PXP)" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showSecret" type="button" aria-label="Show secret" aria-pressed="false">Show</button></div>'+
  '<div class="shrink"><button class="btn secondary" id="genSecret" type="button">Generate new secret</button></div></div>'+
  '<div class="row"><div><label class="flabel">Issuer</label><input type="text" class="mono" id="issuer" value="Developer Tools" spellcheck="false" /></div>'+
  '<div><label class="flabel">Account</label><input type="text" class="mono" id="account" value="demo" spellcheck="false" /></div></div>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo"><option value="SHA-1" selected>SHA-1</option><option value="SHA-256">SHA-256</option><option value="SHA-512">SHA-512</option></select></div>'+
  '<div><label class="flabel">Digits</label><select id="digits"><option value="6" selected>6</option><option value="8">8</option></select></div>'+
  '<div><label class="flabel">Period</label><select id="period"><option value="30" selected>30 seconds</option><option value="60">60 seconds</option></select></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Current code</label><pre class="out" id="out" style="font-size:1.6rem"></pre>'+
  '<div class="meter"><i id="meterBar"></i></div><p id="countdown" style="font-size:.92rem;color:var(--muted)"></p>'+
  '<p id="neighbors" style="font-size:.92rem;color:var(--muted)"></p>'+
  '<div class="btnrow"><button class="btn secondary" id="showQr" type="button">Show QR code</button>'+
  '<button class="btn secondary" id="cpCode" type="button">Copy code</button></div>'+
  '<div class="qrbox" id="qrbox"></div><div id="qrUrl"></div>'+
  '<h3 class="cat-title">Verify a code</h3>'+
  '<label class="flabel">Code</label><input type="text" class="mono" id="vcode" placeholder="123456" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="verify" type="button">Verify</button></div>'+
  '<div id="vst"></div>'+
  bdNote("Implements RFC 6238 (TOTP) over RFC 4226 (HOTP) with WebCrypto HMAC. The counter is floor(unixTime / period). Codes are never stored.");
  var B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  function b32encode(bytes){
    var out="",bits=0,val=0;
    for(var i=0;i<bytes.length;i++){val=(val<<8)|bytes[i];bits+=8;
      while(bits>=5){out+=B32[(val>>>(bits-5))&31];bits-=5}
    }
    if(bits>0)out+=B32[(val<<(5-bits))&31];
    return out;
  }
  function b32decode(s){
    s=String(s).toUpperCase().replace(/[\s\-=]/g,"");
    if(!/^[A-Z2-7]*$/.test(s))return null;
    var bits=0,val=0,out=[];
    for(var i=0;i<s.length;i++){val=(val<<5)|B32.indexOf(s.charAt(i));bits+=5;
      if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}
    }
    return new Uint8Array(out);
  }
  var secretEl=$("#secret",body);
  $("#showSecret",body).onclick=function(){
    var show=secretEl.type==="password";
    secretEl.type=show?"text":"password";
    var b=$("#showSecret",body);
    b.textContent=show?"Hide":"Show";
    b.setAttribute("aria-pressed",show?"true":"false");
    b.setAttribute("aria-label",show?"Hide secret":"Show secret");
  };
  function secretBytes(){
    var raw=secretEl.value.trim();
    if(!raw)return {error:"Enter a Base32 secret, or generate a new one."};
    if(w3TooLarge(raw))return {error:W3_TOO_LARGE};
    var bytes=b32decode(raw);
    if(!bytes)return {error:"Invalid Base32 secret — use only letters A–Z and digits 2–7."};
    if(bytes.length<10)return {error:"Secret is too short — it must decode to at least 10 bytes (16 Base32 characters)."};
    return {bytes:bytes};
  }
  function hotp(keyBytes,counter,algo,digits){
    /* RFC 4226 dynamic truncation. Counter is 8-byte big-endian. */
    var msg=new Uint8Array(8),c=BigInt(counter);
    for(var i=7;i>=0;i--){msg[i]=Number(c&0xffn);c>>=8n}
    return crypto.subtle.importKey("raw",keyBytes,{name:"HMAC",hash:algo},false,["sign"]).then(function(key){
      return crypto.subtle.sign("HMAC",key,msg);
    }).then(function(sig){
      var h=new Uint8Array(sig),off=h[h.length-1]&0x0f;
      var val=((h[off]&0x7f)<<24)|((h[off+1]&255)<<16)|((h[off+2]&255)<<8)|(h[off+3]&255);
      return String(val%Math.pow(10,digits)).padStart(digits,"0");
    });
  }
  function currentCounter(){
    var period=parseInt($("#period",body).value,10);
    return {counter:Math.floor(Date.now()/1000/period),period:period};
  }
  var refreshSeq=0; /* Only the latest refresh may write the outputs —
    hotp() is async, so an older refresh resolving late must not overwrite
    a newer one (e.g. right after the secret or the clock changes). */
  var shownErr=null;
  function refresh(){
    var mySeq=++refreshSeq;
    /* Tool switched away: our elements are detached. Check the captured
       secret element, not a fresh query \u2014 the next tool may reuse the
       same ids (#out) and a query would find ITS element instead. */
    if(!document.contains(secretEl)){clearInterval(timer);return}
    var outEl=$("#out",body);
    var s=secretBytes();
    if(s.error){
      setOut("out","");$("#countdown",body).textContent="";$("#neighbors",body).textContent="";
      if(shownErr!==s.error){shownErr=s.error;$("#st",body).innerHTML=statusBox("err",s.error)}
      return;
    }
    if(shownErr){shownErr=null;$("#st",body).innerHTML=""}
    var algo=$("#algo",body).value,digits=parseInt($("#digits",body).value,10);
    var cc=currentCounter(),now=Math.floor(Date.now()/1000);
    var remain=cc.period-(now%cc.period);
    var bar=$("#meterBar",body);
    if(bar)bar.style.width=Math.round(remain/cc.period*100)+"%";
    $("#countdown",body).textContent="Time left in this step: "+remain+"s";
    Promise.all([hotp(s.bytes,cc.counter-1,algo,digits),hotp(s.bytes,cc.counter,algo,digits),hotp(s.bytes,cc.counter+1,algo,digits)]).then(function(codes){
      if(mySeq!==refreshSeq)return; /* a newer refresh has started */
      if(!document.contains(outEl))return;
      setOut("out",codes[1]);
      $("#neighbors",body).textContent="Previous: "+codes[0]+" · Next: "+codes[2];
    }).catch(function(){
      $("#st",body).innerHTML=statusBox("err","Could not generate the code in this browser.");
    });
  }
  var timer=setInterval(refresh,1000);
  ["secret","algo","digits","period"].forEach(function(id){
    $("#"+id,body).addEventListener("input",debounce(refresh,200));
    $("#"+id,body).addEventListener("change",refresh);
  });
  $("#genSecret",body).onclick=function(){
    secretEl.value=b32encode(randBytes(20));
    $("#qrbox",body).innerHTML="";$("#qrUrl",body).innerHTML="";
    refresh();
  };
  $("#cpCode",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#showQr",body).onclick=function(){
    var s=secretBytes();
    if(s.error){$("#st",body).innerHTML=statusBox("err",s.error);return}
    if(typeof qrcode==="undefined"){$("#st",body).innerHTML=statusBox("err","The qrcode-generator library is unavailable — reload the page.");return}
    /* Label encoding follows the Google Authenticator otpauth examples:
       encodeURIComponent, except "@" is left raw (alice@example.com). */
    function encLabel(s){return encodeURIComponent(s).replace(/%40/g,"@")}
    var issuer=encodeURIComponent($("#issuer",body).value.trim()||"Developer Tools");
    var algoName=$("#algo",body).value.replace("-","");
    var url="otpauth://totp/"+encLabel($("#issuer",body).value.trim()||"Developer Tools")+":"+encLabel($("#account",body).value.trim()||"demo")+"?secret="+b32encode(s.bytes)+"&issuer="+issuer+"&algorithm="+algoName+"&digits="+$("#digits",body).value+"&period="+$("#period",body).value;
    try{
      var qr=qrcode(0,"M");qr.addData(url);qr.make();
      $("#qrbox",body).innerHTML=qr.createSvgTag(6,8);
      $("#qrUrl",body).innerHTML='<label class="flabel">Setup URL (otpauth://)</label><pre class="out" id="qrText">'+esc(url)+'</pre><div class="btnrow"><button class="btn secondary" id="cpUrl" type="button">Copy URL</button></div>';
      $("#cpUrl",body).onclick=function(e){copyText(url,e.target)};
      $("#st",body).innerHTML=statusBox("ok","QR code generated ✓ — scan it with an authenticator app (test secret only).");
    }catch(e){
      $("#st",body).innerHTML=statusBox("err","That text is too long for a QR code — shorten it and try again.");
    }
  };
  $("#verify",body).onclick=function(){
    var s=secretBytes();
    if(s.error){$("#vst",body).innerHTML=statusBox("err",s.error);return}
    var code=$("#vcode",body).value.trim();
    var digits=parseInt($("#digits",body).value,10);
    if(!code){$("#vst",body).innerHTML=statusBox("err","Enter a code to verify.");return}
    if(!/^\d+$/.test(code)||code.length!==digits){$("#vst",body).innerHTML=statusBox("err","Enter a "+digits+"-digit code.");return}
    var algo=$("#algo",body).value,cc=currentCounter();
    Promise.all([hotp(s.bytes,cc.counter-1,algo,digits),hotp(s.bytes,cc.counter,algo,digits),hotp(s.bytes,cc.counter+1,algo,digits)]).then(function(codes){
      if(code===codes[1])$("#vst",body).innerHTML=statusBox("ok","Code is valid ✓ (current step)");
      else if(code===codes[0]||code===codes[2])$("#vst",body).innerHTML=statusBox("ok","Code is valid ✓ (adjacent step — clock skew)");
      else $("#vst",body).innerHTML=statusBox("err","Code is not valid for the current time window.");
    }).catch(function(){
      $("#vst",body).innerHTML=statusBox("err","Could not verify the code in this browser.");
    });
  };
  refresh();
};


/* ----- 94. RSA Key Pair Generator (RSA-OAEP) ----- */
