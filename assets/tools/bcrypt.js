/* developertools.cloud tool builder: bcrypt (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["bcrypt"]=function(body){
  body.innerHTML=statusBox("warn","TEST PASSWORDS ONLY — never paste a real production password here. Bcrypt only uses the first 72 bytes of a password; longer passwords are rejected, not silently truncated. Hashes and passwords never leave your browser.")+
  encTabBar([["bcrypt","Bcrypt",true],["argon2","Argon2id",false]])+
  '<div id="panel-bcrypt">'+
  '<label class="flabel">Password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="pw" placeholder="Type a password to hash…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showPw" type="button" aria-label="Show password" aria-pressed="false">Show</button></div></div>'+
  '<div class="row"><div><label class="flabel">Cost factor (log2 iterations)</label><select id="cost">'+
  '<option value="4">4 (fastest, testing only)</option><option value="5">5 (testing only)</option>'+
  '<option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option>'+
  '<option value="10" selected>10 (recommended)</option><option value="11">11</option><option value="12">12</option>'+
  '<option value="13">13</option><option value="14">14 (slowest)</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate hash</button></div></div>'+
  '<div id="st"></div><label class="flabel">Bcrypt hash</label>'+outPre("outHash")+
  '<div class="btnrow"><button class="btn secondary" id="cpHash" type="button">Copy hash</button></div>'+
  '<h3 class="cat-title">Verify</h3>'+
  '<label class="flabel">Password</label><input type="password" class="mono" id="vpw" placeholder="Type the password to check…" spellcheck="false" autocomplete="off" />'+
  '<label class="flabel">Bcrypt hash</label><input type="text" class="mono" id="vhash" placeholder="$2b$10$…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="verify" type="button">Verify</button>'+
  '<button class="btn secondary" id="useHash" type="button">Use generated hash</button></div>'+
  '<div id="vst"></div>'+
  bdNote("bcrypt.js 3.0.3 (BSD-3-Clause), vendored locally. Salt is random (16 bytes) for every hash; the cost factor is the log2 of the iteration count.")+
  '</div>'+
  '<div id="panel-argon2" class="hidden">'+
  '<label class="flabel">Password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="a-pw" placeholder="Type a password to hash…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="a-showPw" type="button" aria-label="Show Argon2id password" aria-pressed="false">Show</button></div></div>'+
  bdKv([["Memory","19 MiB (OWASP)"],["Iterations","2 (OWASP)"],["Parallelism","1 (OWASP)"],["Output length","32 bytes"],["Salt","16 random bytes"]])+
  '<div class="btnrow"><button class="btn" id="a-gen" type="button">Generate hash</button>'+
  '<button class="btn secondary" id="a-cp" type="button">Copy hash</button></div>'+
  '<div id="a-st"></div><label class="flabel">Argon2id hash (encoded)</label>'+outPre("a-out")+
  '<h3 class="cat-title">Verify</h3>'+
  '<label class="flabel">Password</label><input type="password" class="mono" id="a-vpw" placeholder="Type the password to check…" spellcheck="false" autocomplete="off" />'+
  '<label class="flabel">Argon2id encoded hash</label><input type="text" class="mono" id="a-vhash" placeholder="$argon2id$v=19$…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="a-verify" type="button">Verify</button>'+
  '<button class="btn secondary" id="a-useHash" type="button">Use generated hash</button></div>'+
  '<div id="a-vst"></div>'+
  bdNote("argon2-browser 1.18.0 (MIT), WASM embedded in a local file loaded on first use — nothing leaves your device. Parameters follow the OWASP Password Storage Cheat Sheet (Argon2id, m=19 MiB, t=2, p=1).")+
  '</div>';
  encTabs(body,["bcrypt","argon2"]);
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
  $("#a-showPw",body).onclick=function(e){toggleShow("#a-pw",e.target)};
  $("#cpHash",body).onclick=function(e){copyText($("#outHash",body).textContent,e.target)};
  $("#useHash",body).onclick=function(){$("#vhash",body).value=$("#outHash",body).textContent};
  $("#a-cp",body).onclick=function(e){copyText($("#a-out",body).textContent,e.target)};
  $("#a-useHash",body).onclick=function(){$("#a-vhash",body).value=$("#a-out",body).textContent};
  $("#gen",body).onclick=function(){
    if(!libGate("bcrypt",$("#gen",body),$("#st",body)))return;
    var pw=$("#pw",body).value;
    if(!pw){$("#st",body).innerHTML=statusBox("err","Enter a password first.");setOut("outHash","");return}
    if(w3TooLarge(pw)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    if(encUtf8(pw).length>72){$("#st",body).innerHTML=statusBox("err","Password is too long for bcrypt — bcrypt only uses the first 72 bytes. Use a shorter password (this tool refuses to truncate silently).");setOut("outHash","");return}
    var cost=parseInt($("#cost",body).value,10),t0=Date.now(),btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Hashing…";
    bcrypt.genSalt(cost).then(function(salt){return bcrypt.hash(pw,salt)}).then(function(hash){
      setOut("outHash",hash);
      $("#st",body).innerHTML=statusBox("ok","Bcrypt hash generated ✓ — cost "+cost+", "+(Date.now()-t0)+" ms");
    }).catch(function(e){
      $("#st",body).innerHTML=statusBox("err","Hashing failed in this browser — try a shorter input or a different algorithm.");
      setOut("outHash","");
    }).then(function(){btn.disabled=false;btn.textContent="Generate hash"});
  };
  $("#verify",body).onclick=function(){
    if(!libGate("bcrypt",$("#verify",body),$("#vst",body)))return;
    var pw=$("#vpw",body).value,hash=$("#vhash",body).value.trim();
    if(!pw){$("#vst",body).innerHTML=statusBox("err","Enter a password first.");return}
    if(!hash){$("#vst",body).innerHTML=statusBox("err","Enter a hash to verify against.");return}
    if(!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)){$("#vst",body).innerHTML=statusBox("err","Invalid bcrypt hash — it must look like $2b$10$<22-char salt><31-char hash>.");return}
    var btn=$("#verify",body);
    btn.disabled=true;btn.textContent="Working…";
    bcrypt.compare(pw,hash).then(function(ok){
      $("#vst",body).innerHTML=ok?statusBox("ok","Password matches the hash ✓"):statusBox("err","Password does NOT match the hash.");
    }).catch(function(e){
      $("#vst",body).innerHTML=statusBox("err","Verification could not be completed — check the key matches the token\u2019s algorithm and is pasted in full.");
    }).then(function(){btn.disabled=false;btn.textContent="Verify"});
  };
  $("#a-gen",body).onclick=function(){
    if(!libGate("argon2",$("#a-gen",body),$("#a-st",body)))return;
    var pw=$("#a-pw",body).value;
    if(!pw){$("#a-st",body).innerHTML=statusBox("err","Enter a password first.");setOut("a-out","");return}
    if(w3TooLarge(pw)){$("#a-st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var t0=Date.now(),btn=$("#a-gen",body);
    btn.disabled=true;btn.textContent="Hashing…";
    /* OWASP conservative defaults: m=19 MiB, t=2, p=1. */
    argon2.hash({pass:pw,salt:randBytes(16),time:2,mem:19456,hashLen:32,parallelism:1,type:argon2.ArgonType.Argon2id}).then(function(r){
      setOut("a-out",r.encoded);
      $("#a-st",body).innerHTML=statusBox("ok","Argon2id hash generated ✓ — "+(Date.now()-t0)+" ms");
    }).catch(function(e){
      $("#a-st",body).innerHTML=statusBox("err","Hashing failed in this browser — try a shorter input or a different algorithm.");
      setOut("a-out","");
    }).then(function(){btn.disabled=false;btn.textContent="Generate hash"});
  };
  $("#a-verify",body).onclick=function(){
    if(!libGate("argon2",$("#a-verify",body),$("#a-vst",body)))return;
    var pw=$("#a-vpw",body).value,enc=$("#a-vhash",body).value.trim();
    if(!pw){$("#a-vst",body).innerHTML=statusBox("err","Enter a password first.");return}
    if(!enc){$("#a-vst",body).innerHTML=statusBox("err","Enter an Argon2id encoded hash to verify against.");return}
    if(enc.indexOf("$argon2id$")!==0){$("#a-vst",body).innerHTML=statusBox("err","Invalid Argon2id hash — it must start with $argon2id$.");return}
    /* argon2-browser verify() resolves with no value on match and throws on mismatch. */
    var btn=$("#a-verify",body);
    btn.disabled=true;btn.textContent="Working…";
    argon2.verify({pass:pw,encoded:enc}).then(function(){
      $("#a-vst",body).innerHTML=statusBox("ok","Argon2id: password matches the hash ✓");
    }).catch(function(){
      $("#a-vst",body).innerHTML=statusBox("err","Argon2id: password does NOT match the hash.");
    }).then(function(){btn.disabled=false;btn.textContent="Verify"});
  };
};


/* ----- 92. AES Encrypt / Decrypt ----- */
