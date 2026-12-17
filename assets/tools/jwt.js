/* developertools.cloud tool builder: jwt (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function encB64UrlEncode(bytes){
  var b64=bdB64EncodeBytes(bytes);
  return b64.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function encB64UrlDecode(s){
  s=String(s).trim().replace(/-/g,"+").replace(/_/g,"/");
  while(s.length%4)s+="=";
  return bdB64DecodeBytes(s);
}
BUILDERS["jwt"]=function(body){
  body.innerHTML=statusBox("warn","Decoding is NOT verification — a decoded token can be forged. Verify the signature before trusting any claim, and never paste a live production token here.")+
  encTabBar([["decode","Decode",true],["encode","Encode",false],["verify","Verify",false]])+
  '<div id="panel-decode">'+
  '<label class="flabel">JWT token</label><textarea id="in" placeholder="Paste a JWT token here (eyJhbGciOi…)" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Decode token</button><button class="btn secondary" id="sample" type="button">Try an example</button></div><div id="st"></div>'+
  '<label class="flabel">Header</label>'+outPre("hout")+'<label class="flabel">Payload</label>'+outPre("pout")+'<div id="meta"></div>'+
  '</div>'+
  '<div id="panel-encode" class="hidden">'+
  '<label class="flabel">Header (JSON)</label><textarea id="e-head" spellcheck="false" style="min-height:70px">{"alg":"HS256","typ":"JWT"}</textarea>'+
  '<label class="flabel">Payload (JSON)</label><textarea id="e-pay" spellcheck="false" style="min-height:110px">{"sub":"1234567890","name":"John Doe","iat":1516239022}</textarea>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="e-alg"><option value="HS256" selected>HS256</option><option value="HS384">HS384</option><option value="HS512">HS512</option></select></div>'+
  '<div><label class="flabel">Secret</label><input type="password" class="mono" id="e-secret" placeholder="HMAC secret…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="e-show" type="button" aria-label="Show secret" aria-pressed="false">Show</button></div></div>'+
  '<div class="btnrow"><button class="btn" id="e-sign" type="button">Sign token</button>'+
  '<button class="btn secondary" id="e-cp" type="button">Copy token</button></div>'+
  '<div id="e-st"></div><label class="flabel">Signed token</label>'+outPre("e-out")+
  bdNote("HMAC signing only in this section — RS/PS/ES signing needs a private key and is not offered (verify them in the Verify section). The alg in the header is set from the selector.")+
  '</div>'+
  '<div id="panel-verify" class="hidden">'+
  '<label class="flabel">JWT token</label><textarea id="v-token" placeholder="Paste a JWT token here…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<label class="flabel">Verification key</label><select id="v-mode"><option value="hmac" selected>HMAC secret (HS256/384/512)</option><option value="pubkey">Public key (RS/PS/ES/EdDSA — PEM or JWK)</option></select>'+
  '<div id="v-secretWrap"><label class="flabel">Secret</label><input type="password" class="mono" id="v-secret" placeholder="HMAC secret…" spellcheck="false" autocomplete="off" /></div>'+
  '<div id="v-pubWrap" class="hidden"><label class="flabel">Public key (PEM or JWK)</label><textarea id="v-pubkey" placeholder="Paste a public key (PEM or JWK)…" spellcheck="false" style="min-height:80px"></textarea></div>'+
  '<div class="btnrow"><button class="btn" id="v-run" type="button">Verify signature</button></div>'+
  '<div id="v-st"></div><div id="v-meta"></div><label class="flabel">Payload</label>'+outPre("v-out")+
  bdNote("Verification is done locally with the key you paste.")+
  '</div>';
  encTabs(body,["decode","encode","verify"]);
  /* exp/iat/nbf must be NumericDates (seconds since epoch). Anything else
     (a string, an absurd magnitude) makes the claim invalid, not "Valid". */
  function jwtDateClaim(payload,name){
    if(!(name in payload))return null;
    var v=payload[name];
    if(typeof v!=="number"||!isFinite(v)||v>253402300799||v<-62167219200)
      return {valid:false};
    var d=new Date(v*1000);
    if(isNaN(d.getTime()))return {valid:false};
    return {valid:true,date:d,seconds:v};
  }
  /* ---- Decode section (unchanged behavior) ---- */
  $("#sample",body).onclick=function(){$("#in").value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE4OTE2MjM5MDJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"; $("#run").click()};
  $("#run",body).onclick=function(){
    var parts=$("#in").value.trim().split(".");
    function clearJwt(){setOut("hout","");setOut("pout","");$("#meta").innerHTML=""}
    if(parts.length!==3){clearJwt();$("#st").innerHTML=statusBox("err","Invalid format: a JWT consists of 3 dot-separated parts.");return}
    try{
      var header=JSON.parse(b64urlDecode(parts[0])), payload=JSON.parse(b64urlDecode(parts[1]));
      setOut("hout",JSON.stringify(header,null,2)); setOut("pout",JSON.stringify(payload,null,2));
      var cells="",claimProblems=[];
      if(!header.alg||String(header.alg).toLowerCase()==="none"){
        claimProblems.push("alg is "+(header.alg?"none":"missing")+" — the token is unsigned and must not be trusted");
        cells+='<div class="cell"><div class="k">Status</div><div class="v">Invalid (unsigned)</div></div>';
      }
      var expClaim=jwtDateClaim(payload,"exp");
      if(expClaim){
        if(!expClaim.valid){
          claimProblems.push("exp is not a valid NumericDate");
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">Invalid exp claim</div></div>';
          cells+='<div class="cell"><div class="k">Status</div><div class="v">Invalid</div></div>';
        }else{
          var expired=Date.now()>expClaim.seconds*1000;
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">'+esc(expClaim.date.toLocaleString())+'</div></div>';
          if(header.alg&&String(header.alg).toLowerCase()!=="none")
            cells+='<div class="cell"><div class="k">Status</div><div class="v">'+(expired?"Expired":"Not expired (not verified)")+'</div></div>';
        }
      }
      var iatClaim=jwtDateClaim(payload,"iat");
      if(iatClaim){
        if(!iatClaim.valid){claimProblems.push("iat is not a valid NumericDate");
          cells+='<div class="cell"><div class="k">Issued at (iat)</div><div class="v">Invalid iat claim</div></div>';}
        else cells+='<div class="cell"><div class="k">Issued at (iat)</div><div class="v">'+esc(iatClaim.date.toLocaleString())+'</div></div>';
      }
      var nbfClaim=jwtDateClaim(payload,"nbf");
      if(nbfClaim&&!nbfClaim.valid)claimProblems.push("nbf is not a valid NumericDate");
      if(payload.sub)cells+='<div class="cell"><div class="k">Subject (sub)</div><div class="v">'+esc(payload.sub)+'</div></div>';
      if(header.alg)cells+='<div class="cell"><div class="k">Signing algorithm (alg)</div><div class="v">'+esc(header.alg)+'</div></div>';
      $("#meta").innerHTML=cells?'<div class="kv">'+cells+"</div>":"";
      $("#st").innerHTML=claimProblems.length
        ?statusBox("warn","Token decoded, but it has invalid claim(s): "+claimProblems.join("; ")+". Treat this token as invalid. (The signature itself was not verified.)")
        :statusBox("ok","Token decoded ✓ (the signature itself was not verified)");
    }catch(e){clearJwt();$("#st").innerHTML=statusBox("err","That token could not be decoded — paste a complete JWT with three dot-separated parts.")}
  };
  /* ---- Encode section (HMAC only) ---- */
  $("#e-show",body).onclick=function(e){
    var inp=$("#e-secret",body);
    inp.type=inp.type==="password"?"text":"password";
    var shown=inp.type!=="password";
    e.target.textContent=shown?"Hide":"Show";
    e.target.setAttribute("aria-pressed",shown?"true":"false");
    e.target.setAttribute("aria-label",shown?"Hide secret":"Show secret");
  };
  $("#e-cp",body).onclick=function(e){copyText($("#e-out",body).textContent,e.target)};
  function encHmacSignBytes(keyText,msg,algo){
    return crypto.subtle.importKey("raw",encUtf8(keyText),{name:"HMAC",hash:algo},false,["sign"]).then(function(key){
      return crypto.subtle.sign("HMAC",key,encUtf8(msg));
    }).then(function(sig){return new Uint8Array(sig)});
  }
  $("#e-sign",body).onclick=function(){
    var headRaw=$("#e-head",body).value, payRaw=$("#e-pay",body).value;
    var head,pay;
    try{head=JSON.parse(headRaw)}catch(e){$("#e-st",body).innerHTML=statusBox("err","The header is not valid JSON — check for missing quotes or commas.");setOut("e-out","");return}
    try{pay=JSON.parse(payRaw)}catch(e){$("#e-st",body).innerHTML=statusBox("err","The payload is not valid JSON — check for missing quotes or commas.");setOut("e-out","");return}
    var secret=$("#e-secret",body).value;
    if(!secret){$("#e-st",body).innerHTML=statusBox("err","Enter a secret key.");setOut("e-out","");return}
    var alg=$("#e-alg",body).value;
    head.alg=alg; /* The alg in the header is set from the selector. */
    var signingInput=encB64UrlEncode(encUtf8(JSON.stringify(head)))+"."+encB64UrlEncode(encUtf8(JSON.stringify(pay)));
    var hash={"HS256":"SHA-256","HS384":"SHA-384","HS512":"SHA-512"}[alg];
    encHmacSignBytes(secret,signingInput,hash).then(function(sig){
      setOut("e-out",signingInput+"."+encB64UrlEncode(sig));
      $("#e-st",body).innerHTML=statusBox("ok","Token signed ✓ ("+alg+")");
    }).catch(function(){
      $("#e-st",body).innerHTML=statusBox("err","Could not sign the token in this browser.");
      setOut("e-out","");
    });
  };
  /* ---- Verify section ---- */
  $("#v-mode",body).addEventListener("change",function(){
    var pub=$("#v-mode",body).value==="pubkey";
    $("#v-secretWrap",body).classList.toggle("hidden",pub);
    $("#v-pubWrap",body).classList.toggle("hidden",!pub);
  });
  var JWT_ALGS={
    "RS256":{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},"RS384":{name:"RSASSA-PKCS1-v1_5",hash:"SHA-384"},"RS512":{name:"RSASSA-PKCS1-v1_5",hash:"SHA-512"},
    "PS256":{name:"RSA-PSS",saltLength:32,hash:"SHA-256"},"PS384":{name:"RSA-PSS",saltLength:48,hash:"SHA-384"},"PS512":{name:"RSA-PSS",saltLength:64,hash:"SHA-512"},
    "ES256":{name:"ECDSA",hash:"SHA-256"},"ES384":{name:"ECDSA",hash:"SHA-384"},
    "EdDSA":{name:"Ed25519"}
  };
  function jwtImportPubKey(text,alg){
    var t=String(text).trim();
    if(!t)return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."});
    var params=JWT_ALGS[alg];
    if(t.charAt(0)==="{"){
      var obj;try{obj=JSON.parse(t)}catch(e){return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."})}
      /* ECDSA JWK import needs namedCurve from the JWK itself. */
      var jwkParams=params;
      if(params.name==="ECDSA"&&obj.crv)jwkParams={name:"ECDSA",namedCurve:obj.crv};
      return crypto.subtle.importKey("jwk",obj,jwkParams,false,["verify"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."}});
    }
    var pem=encPemParse(t);
    if(!pem||pem.label!=="PUBLIC KEY")return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."});
    /* ECDSA SPKI import needs namedCurve, which the PEM does not state:
       try the curve matching the token's alg first, then the other one. */
    if(params.name==="ECDSA"){
      var first=alg==="ES256"?"P-256":"P-384",second=alg==="ES256"?"P-384":"P-256";
      return crypto.subtle.importKey("spki",pem.bytes,{name:"ECDSA",namedCurve:first},false,["verify"]).then(function(k){return {key:k}}).catch(function(){
        return crypto.subtle.importKey("spki",pem.bytes,{name:"ECDSA",namedCurve:second},false,["verify"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."}});
      });
    }
    return crypto.subtle.importKey("spki",pem.bytes,params,false,["verify"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."}});
  }
  $("#v-run",body).onclick=function(){
    var token=$("#v-token",body).value.trim();
    var parts=token.split(".");
    if(parts.length!==3){$("#v-st",body).innerHTML=statusBox("err","Invalid format: a JWT consists of 3 dot-separated parts.");setOut("v-out","");return}
    var header,payload;
    try{
      header=JSON.parse(b64urlDecode(parts[0]));
      payload=JSON.parse(b64urlDecode(parts[1]));
    }catch(e){$("#v-st",body).innerHTML=statusBox("err","That token could not be decoded — paste a complete JWT with three dot-separated parts.");setOut("v-out","");return}
    var alg=header.alg;
    if(!alg||alg==="none"){$("#v-st",body).innerHTML=statusBox("err","Tokens with alg=none are rejected — no signature to verify.");setOut("v-out","");return}
    var mode=$("#v-mode",body).value;
    var signingInput=parts[0]+"."+parts[1];
    var sigBytes=encB64UrlDecode(parts[2]);
    if(!sigBytes){$("#v-st",body).innerHTML=statusBox("err","The signature is not valid Base64url.");setOut("v-out","");return}
    function showResult(valid){
      setOut("v-out",JSON.stringify(payload,null,2));
      var cells='<div class="cell"><div class="k">Algorithm</div><div class="v">'+esc(alg)+'</div></div>';
      cells+='<div class="cell"><div class="k">Signature</div><div class="v">'+(valid?"Valid ✓":"Invalid ✗")+'</div></div>';
      var expClaim=jwtDateClaim(payload,"exp");
      if(expClaim){
        if(!expClaim.valid){
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">Invalid exp claim</div></div>';
          cells+='<div class="cell"><div class="k">Status</div><div class="v">Invalid</div></div>';
        }else{
          var expired=Date.now()>expClaim.seconds*1000;
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">'+esc(expClaim.date.toLocaleString())+'</div></div>';
          if(header.alg&&String(header.alg).toLowerCase()!=="none")
            cells+='<div class="cell"><div class="k">Status</div><div class="v">'+(expired?"Expired":"Not expired")+'</div></div>';
        }
      }
      var iatClaim=jwtDateClaim(payload,"iat");
      if(iatClaim)cells+='<div class="cell"><div class="k">Issued at (iat)</div><div class="v">'+
        (iatClaim.valid?esc(iatClaim.date.toLocaleString()):"Invalid iat claim")+'</div></div>';
      $("#v-meta",body).innerHTML='<div class="kv">'+cells+"</div>";
      $("#v-st",body).innerHTML=valid?statusBox("ok","Signature is VALID ✓ — the token verifies with this key."):statusBox("err","Signature is INVALID ✗ — do not trust this token.");
    }
    if(mode==="hmac"){
      if(alg.indexOf("HS")!==0){$("#v-st",body).innerHTML=statusBox("err","This token uses "+alg+" — switch to Public key mode to verify it.");setOut("v-out","");return}
      var secret=$("#v-secret",body).value;
      if(!secret){$("#v-st",body).innerHTML=statusBox("err","Enter a secret key.");setOut("v-out","");return}
      var hash={"HS256":"SHA-256","HS384":"SHA-384","HS512":"SHA-512"}[alg];
      if(!hash){$("#v-st",body).innerHTML=statusBox("err","This algorithm is not supported in this browser: "+alg+".");return}
      encHmacSignBytes(secret,signingInput,hash).then(function(sig){
        /* Constant-time comparison of the raw signature bytes: always
           scan the full length so timing does not leak how many leading
           bytes matched. */
        var a=new Uint8Array(sig),diff=a.length^sigBytes.length;
        for(var i=0;i<Math.max(a.length,sigBytes.length);i++)
          diff|=(a[i]||0)^(sigBytes[i]||0);
        showResult(diff===0);
      }).catch(function(){
        $("#v-st",body).innerHTML=statusBox("err","Could not verify the token in this browser.");
      });
    }else{
      if(alg.indexOf("HS")===0){$("#v-st",body).innerHTML=statusBox("err","This token uses "+alg+" — switch to HMAC secret mode to verify it.");setOut("v-out","");return}
      if(!JWT_ALGS[alg]){$("#v-st",body).innerHTML=statusBox("err","This algorithm is not supported in this browser: "+alg+".");return}
      jwtImportPubKey($("#v-pubkey",body).value,alg).then(function(r){
        if(r.error){$("#v-st",body).innerHTML=statusBox("err",r.error);setOut("v-out","");return}
        return crypto.subtle.verify(JWT_ALGS[alg],r.key,sigBytes,encUtf8(signingInput)).then(function(valid){
          showResult(valid);
        }).catch(function(e){
          if(e&&e.name==="NotSupportedError")$("#v-st",body).innerHTML=statusBox("err","This algorithm is not supported in this browser: "+alg+".");
          else $("#v-st",body).innerHTML=statusBox("err","Verification could not be completed — check the key matches the token\u2019s algorithm and is pasted in full.");
          setOut("v-out","");
        });
      });
    }
  };
};
