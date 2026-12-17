/* developertools.cloud tool builder: aes-encrypt (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["aes-encrypt"]=function(body){
  body.innerHTML=statusBox("warn","If you lose the password, the data is lost forever — there is no recovery. The password and the derived key never leave your browser. Do not use this to protect secrets you cannot afford to lose.")+
  bdNote("Format (v1): Base64 of salt (16 bytes) ‖ IV (12 bytes) ‖ ciphertext + 16-byte GCM tag. Key: PBKDF2-HMAC-SHA-256, 600,000 iterations, AES-256-GCM. Decrypting a v1 envelope with the same password returns the original bytes exactly.")+
  encTabBar([["text","Text",true],["file","File",false]])+
  '<div id="panel-text">'+
  '<label class="flabel">Encryption password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="pw" placeholder="Encryption password…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showPw" type="button" aria-label="Show password" aria-pressed="false">Show</button></div></div>'+
  '<label class="flabel">Plaintext</label><textarea id="plain" placeholder="Text to encrypt…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="encrypt" type="button">Encrypt</button>'+
  '<button class="btn secondary" id="cpCipher" type="button">Copy ciphertext</button></div>'+
  '<div id="st"></div><div id="encKv"></div><label class="flabel">Ciphertext (v1 envelope, Base64)</label>'+outPre("out")+
  '<h3 class="cat-title">Decrypt</h3>'+
  '<label class="flabel">Password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="dpw" placeholder="Encryption password…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showDpw" type="button" aria-label="Show decryption password" aria-pressed="false">Show</button></div></div>'+
  '<label class="flabel">Envelope (Base64)</label><textarea id="env" placeholder="Paste a v1 envelope (Base64)…" spellcheck="false" style="min-height:70px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="decrypt" type="button">Decrypt</button>'+
  '<button class="btn secondary" id="cpPlain" type="button">Copy decrypted text</button></div>'+
  '<div id="dst"></div><label class="flabel">Decrypted text</label>'+outPre("dout")+
  bdNote("PBKDF2 600,000 iterations follows the OWASP Password Storage Cheat Sheet (2023). AES-ECB and AES-CBC are intentionally not offered.")+
  '</div>'+
  '<div id="panel-file" class="hidden">'+
  '<label class="flabel">File (max 100 MB)</label><input type="file" id="file" /><div id="finfo"></div>'+
  '<label class="flabel">Encryption password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="fpw" placeholder="Encryption password…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showFpw" type="button" aria-label="Show file encryption password" aria-pressed="false">Show</button></div></div>'+
  '<div class="btnrow"><button class="btn" id="encFile" type="button">Encrypt file</button>'+
  '<button class="btn" id="decFile" type="button">Decrypt file</button></div>'+
  '<div id="fst"></div>'+
  bdNote("Files are processed entirely in memory in your browser — the 100 MB cap exists because the whole file is held in memory during encryption. Nothing is uploaded.")+
  '</div>';
  encTabs(body,["text","file"]);
  function toggleShow(inputId,btn){
    var inp=$(inputId,body);
    inp.type=inp.type==="password"?"text":"password";
    var shown=inp.type!=="password";
    btn.textContent=shown?"Hide":"Show";
    btn.setAttribute("aria-pressed",shown?"true":"false");
    var lbl=btn.getAttribute("aria-label")||"";
    btn.setAttribute("aria-label",(shown?"Hide":"Show")+lbl.replace(/^(Show|Hide)/,""));
  }
  $("#showPw",body).onclick=function(e){toggleShow("#pw",e.target)};
  $("#showDpw",body).onclick=function(e){toggleShow("#dpw",e.target)};
  $("#showFpw",body).onclick=function(e){toggleShow("#fpw",e.target)};
  $("#cpCipher",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#cpPlain",body).onclick=function(e){copyText($("#dout",body).textContent,e.target)};
  function checkPw(pw,stId){
    if(!pw){$(stId,body).innerHTML=statusBox("err","Enter an encryption password.");return false}
    if(pw.length<8){$(stId,body).innerHTML=statusBox("err","Password is too short — use at least 8 characters.");return false}
    return true;
  }
  function deriveKey(pw,salt){
    return crypto.subtle.importKey("raw",encUtf8(pw),"PBKDF2",false,["deriveKey"]).then(function(base){
      return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    });
  }
  /* Envelope layout: salt (16) ‖ IV (12) ‖ ciphertext + 16-byte GCM tag. */
  function makeEnvelope(pw,plainBytes){
    var salt=randBytes(16),iv=randBytes(12);
    return deriveKey(pw,salt).then(function(key){
      return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,plainBytes);
    }).then(function(buf){
      return encConcat([salt,iv,new Uint8Array(buf)]);
    });
  }
  function openEnvelope(envBytes,pw){
    if(envBytes.length<44)return Promise.resolve({error:"The envelope is too short to be a v1 envelope (salt + IV + tag)."});
    var salt=envBytes.subarray(0,16),iv=envBytes.subarray(16,28),data=envBytes.subarray(28);
    return deriveKey(pw,salt).then(function(key){
      return crypto.subtle.decrypt({name:"AES-GCM",iv:iv},key,data);
    }).then(function(buf){return {bytes:new Uint8Array(buf)}}).catch(function(){
      return {error:"Decryption failed — the password is wrong or the data was tampered with."};
    });
  }
  $("#encrypt",body).onclick=function(){
    var pw=$("#pw",body).value;
    if(!checkPw(pw,"#st")){setOut("out","");return}
    var plain=$("#plain",body).value;
    if(w3TooLarge(plain)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var salt,iv,btn=$("#encrypt",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#st",body).innerHTML=statusBox("ok","Encrypting… (600,000 PBKDF2 iterations)");
    /* Fresh random salt + IV for every encryption — never reused. */
    makeEnvelope(pw,encUtf8(plain)).then(function(env){
      salt=env.subarray(0,16);iv=env.subarray(16,28);
      setOut("out",bdB64EncodeBytes(env));
      $("#encKv",body).innerHTML=bdKv([["Salt (hex, 16 bytes, random)",hexOf(salt)],["IV (hex, 12 bytes, random)",hexOf(iv)],["Iterations","600,000"]]);
      $("#st",body).innerHTML=statusBox("ok","Encrypted ✓");
    }).catch(function(){
      $("#st",body).innerHTML=statusBox("err","Encryption failed in this browser.");
      setOut("out","");
    }).then(function(){btn.disabled=false;btn.textContent="Encrypt"});
  };
  $("#decrypt",body).onclick=function(){
    var pw=$("#dpw",body).value;
    if(!checkPw(pw,"#dst")){setOut("dout","");return}
    var raw=$("#env",body).value.trim();
    if(!raw){$("#dst",body).innerHTML=statusBox("err","Paste an encrypted envelope first.");setOut("dout","");return}
    if(w3TooLarge(raw)){$("#dst",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var envBytes=bdB64DecodeBytes(raw);
    if(!envBytes){$("#dst",body).innerHTML=statusBox("err","The envelope is not valid Base64.");setOut("dout","");return}
    var btn=$("#decrypt",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#dst",body).innerHTML=statusBox("ok","Decrypting… (600,000 PBKDF2 iterations)");
    openEnvelope(envBytes,pw).then(function(r){
      if(r.error){$("#dst",body).innerHTML=statusBox("err",r.error);setOut("dout","");return}
      setOut("dout",new TextDecoder().decode(r.bytes));
      $("#dst",body).innerHTML=statusBox("ok","Decrypted ✓");
    }).then(function(){btn.disabled=false;btn.textContent="Decrypt"});
  };
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0];
    $("#finfo",body).innerHTML=f?bdKv([["File",f.name],["Size",f.size.toLocaleString()+" bytes"]]):"";
  });
  function fileOrFail(){
    var f=$("#file",body).files[0];
    if(!f){$("#fst",body).innerHTML=statusBox("err","Choose a file first.");return null}
    if(f.size>100*1024*1024){$("#fst",body).innerHTML=statusBox("err","File is too large — the maximum is 100 MB.");return null}
    return f;
  }
  $("#encFile",body).onclick=function(){
    var f=fileOrFail();if(!f)return;
    var pw=$("#fpw",body).value;
    if(!checkPw(pw,"#fst"))return;
    var btn=$("#encFile",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#fst",body).innerHTML=statusBox("ok","Encrypting "+f.name+"…");
    f.arrayBuffer().then(function(buf){
      return makeEnvelope(pw,new Uint8Array(buf));
    }).then(function(env){
      download(f.name+".enc",env,"application/octet-stream");
      $("#fst",body).innerHTML=statusBox("ok","Encrypted ✓ — downloaded "+f.name+".enc (v1 envelope: salt ‖ IV ‖ ciphertext + tag).");
    }).catch(function(){
      $("#fst",body).innerHTML=statusBox("err","Encryption failed in this browser.");
    }).then(function(){btn.disabled=false;btn.textContent="Encrypt file"});
  };
  $("#decFile",body).onclick=function(){
    var f=fileOrFail();if(!f)return;
    var pw=$("#fpw",body).value;
    if(!checkPw(pw,"#fst"))return;
    if(f.size<44){$("#fst",body).innerHTML=statusBox("err","This file is too short to be a v1 encrypted file.");return}
    var btn=$("#decFile",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#fst",body).innerHTML=statusBox("ok","Decrypting "+f.name+"…");
    f.arrayBuffer().then(function(buf){
      return openEnvelope(new Uint8Array(buf),pw);
    }).then(function(r){
      if(r.error){$("#fst",body).innerHTML=statusBox("err",r.error);return}
      var name=f.name.replace(/\.enc$/i,"")||"decrypted";
      if(name===f.name)name=f.name+".decrypted";
      download(name,r.bytes,"application/octet-stream");
      $("#fst",body).innerHTML=statusBox("ok","Decrypted ✓ — downloaded "+name+".");
    }).catch(function(){
      $("#fst",body).innerHTML=statusBox("err","Decryption failed — the password is wrong or the data was tampered with.");
    }).then(function(){btn.disabled=false;btn.textContent="Decrypt file"});
  };
};


/* ----- 93. TOTP Generator (RFC 6238 / RFC 4226) ----- */
