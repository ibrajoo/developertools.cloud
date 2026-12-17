/* developertools.cloud tool builder: rsa-keygen (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["rsa-keygen"]=function(body){
  body.innerHTML=statusBox("warn","Keys are generated locally in your browser and never leave it. The private key is unencrypted — store it safely and never share it. RSA-OAEP only: this tool cannot sign, and it cannot encrypt messages longer than the limit below.")+
  '<div class="row"><div><label class="flabel">Key size</label><select id="size"><option value="2048" selected>2048 bits</option><option value="4096">4096 bits</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate key pair</button></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Public key (PEM, SPKI)</label>'+outPre("outPub")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPub" type="button">Download public-key.pem</button></div>'+
  '<label class="flabel">Private key (PEM, PKCS#8, unencrypted)</label>'+outPre("outPriv")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPriv" type="button">Download private-key.pem</button></div>'+
  '<label class="flabel">Public key (JWK)</label>'+outPre("outJwk")+
  '<div class="btnrow"></div>'+
  '<div id="infoKv"></div>'+
  '<h3 class="cat-title">Encrypt</h3>'+
  '<label class="flabel">Public key (PEM or JWK)</label><textarea id="encPub" placeholder="Paste a public key (PEM or JWK)…" spellcheck="false" style="min-height:70px"></textarea>'+
  '<label class="flabel">Plaintext</label><input type="text" class="mono" id="encPlain" placeholder="Text to encrypt…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="encrypt" type="button">Encrypt</button>'+
  '<button class="btn secondary" id="cpCipher" type="button">Copy ciphertext</button></div>'+
  '<div id="est"></div><label class="flabel">Ciphertext (Base64)</label>'+outPre("encOut")+
  '<h3 class="cat-title">Decrypt</h3>'+
  '<label class="flabel">Private key (PEM or JWK)</label><textarea id="decPriv" placeholder="Paste a private key (PEM or JWK)…" spellcheck="false" style="min-height:70px"></textarea>'+
  '<label class="flabel">Ciphertext (Base64)</label><input type="text" class="mono" id="decCipher" placeholder="Paste Base64 ciphertext…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="decrypt" type="button">Decrypt</button>'+
  '<button class="btn secondary" id="cpPlain" type="button">Copy decrypted text</button></div>'+
  '<div id="dst"></div><label class="flabel">Decrypted text</label>'+outPre("decOut")+
  bdNote("RSA-OAEP with SHA-256 (WebCrypto). OAEP padding means the plaintext must be shorter than the key size minus padding — 190 bytes for a 2048-bit key, 446 bytes for a 4096-bit key. Longer messages need hybrid encryption (not offered here). The SSH Key Generator tool can also make RSA keys in OpenSSH format.");
  function maxPlain(bits){return Math.floor(bits/8)-2*32-2}
  function importPublicKey(text){
    var t=String(text).trim();
    if(!t)return Promise.resolve({error:"Paste a public key (PEM or JWK) first."});
    if(t.charAt(0)==="{"){
      var obj;try{obj=JSON.parse(t)}catch(e){return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."})}
      if(!obj||obj.kty!=="RSA")return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."});
      return crypto.subtle.importKey("jwk",obj,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."}});
    }
    var pem=encPemParse(t);
    if(!pem||pem.label!=="PUBLIC KEY")return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."});
    return crypto.subtle.importKey("spki",pem.bytes,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."}});
  }
  function importPrivateKey(text){
    var t=String(text).trim();
    if(!t)return Promise.resolve({error:"Paste a private key (PEM or JWK) first."});
    if(t.charAt(0)==="{"){
      var obj;try{obj=JSON.parse(t)}catch(e){return Promise.resolve({error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."})}
      if(!obj||obj.kty!=="RSA"||!obj.d)return Promise.resolve({error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."});
      return crypto.subtle.importKey("jwk",obj,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."}});
    }
    var pem=encPemParse(t);
    if(!pem||pem.label!=="PRIVATE KEY")return Promise.resolve({error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."});
    return crypto.subtle.importKey("pkcs8",pem.bytes,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."}});
  }
  function clearOutputs(){setOut("outPub","");setOut("outPriv","");setOut("outJwk","")}
  function generate(){
    var bits=parseInt($("#size",body).value,10);
    var btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Generating…";
    if(bits===4096)$("#st",body).innerHTML='<div class="status show">'+esc("Generating RSA-4096 key… this can take a few seconds.")+"</div>";
    else $("#st",body).innerHTML="";
    crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:bits,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]).then(function(kp){
      return Promise.all([
        crypto.subtle.exportKey("spki",kp.publicKey),
        crypto.subtle.exportKey("pkcs8",kp.privateKey),
        crypto.subtle.exportKey("jwk",kp.publicKey)
      ]);
    }).then(function(res){
      var pubPem=encPemEncode("PUBLIC KEY",new Uint8Array(res[0]));
      var privPem=encPemEncode("PRIVATE KEY",new Uint8Array(res[1]));
      setOut("outPub",pubPem);
      setOut("outPriv",privPem);
      setOut("outJwk",JSON.stringify(res[2],null,2));
      $("#encPub",body).value=pubPem;
      $("#decPriv",body).value=privPem;
      $("#infoKv",body).innerHTML=bdKv([["Key size",bits+" bits"],["Max plaintext (bytes)",String(maxPlain(bits))],["Hash","SHA-256"],["Format","RSA-OAEP"]]);
      $("#st",body).innerHTML=statusBox("ok",bits+"-bit RSA key pair generated ✓");
    }).catch(function(err){
      clearOutputs();
      $("#st",body).innerHTML=statusBox("err","Key generation failed in this browser — try a smaller key size or another algorithm.");
    }).then(function(){btn.disabled=false;btn.textContent="Generate key pair"});
  }
  $("#gen",body).onclick=generate;
  $("#dlPub",body).onclick=function(){download("public-key.pem",$("#outPub",body).textContent,"application/x-pem-file")};
  $("#dlPriv",body).onclick=function(){download("private-key.pem",$("#outPriv",body).textContent,"application/x-pem-file")};
  $("#cpCipher",body).onclick=function(e){copyText($("#encOut",body).textContent,e.target)};
  $("#cpPlain",body).onclick=function(e){copyText($("#decOut",body).textContent,e.target)};
  $("#encrypt",body).onclick=function(){
    var plain=$("#encPlain",body).value;
    if(!plain){$("#est",body).innerHTML=statusBox("err","Enter text to encrypt.");setOut("encOut","");return}
    if(w3TooLarge(plain)){$("#est",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var pubText=$("#encPub",body).value;
    importPublicKey(pubText).then(function(r){
      if(r.error){$("#est",body).innerHTML=statusBox("err",r.error);setOut("encOut","");return}
      /* The limit comes from the key itself (modulusLength on the imported
         key), falling back to the selected size for the generated pair. */
      var bits=(r.key.algorithm&&r.key.algorithm.modulusLength)||parseInt($("#size",body).value,10);
      var limit=maxPlain(bits);
      if(encUtf8(plain).length>limit){
        $("#est",body).innerHTML=statusBox("err","Text is too long for a "+bits+"-bit key — RSA-OAEP with SHA-256 can encrypt at most "+limit+" bytes (UTF-8). Use a shorter message.");
        setOut("encOut","");return;
      }
      return crypto.subtle.encrypt({name:"RSA-OAEP"},r.key,encUtf8(plain)).then(function(buf){
        setOut("encOut",bdB64EncodeBytes(new Uint8Array(buf)));
        $("#est",body).innerHTML=statusBox("ok","Encrypted ✓");
      });
    }).catch(function(){
      $("#est",body).innerHTML=statusBox("err","Encryption failed in this browser.");
      setOut("encOut","");
    });
  };
  $("#decrypt",body).onclick=function(){
    var cipher=$("#decCipher",body).value.trim();
    if(!cipher){$("#dst",body).innerHTML=statusBox("err","Paste a Base64 ciphertext first.");setOut("decOut","");return}
    var bytes=bdB64DecodeBytes(cipher);
    if(!bytes){$("#dst",body).innerHTML=statusBox("err","Ciphertext is not valid Base64.");setOut("decOut","");return}
    importPrivateKey($("#decPriv",body).value).then(function(r){
      if(r.error){$("#dst",body).innerHTML=statusBox("err",r.error);setOut("decOut","");return}
      return crypto.subtle.decrypt({name:"RSA-OAEP"},r.key,bytes).then(function(buf){
        setOut("decOut",new TextDecoder().decode(buf));
        $("#dst",body).innerHTML=statusBox("ok","Decrypted ✓");
      }).catch(function(){
        $("#dst",body).innerHTML=statusBox("err","Decryption failed — the key or the ciphertext is wrong.");
        setOut("decOut","");
      });
    }).catch(function(){
      $("#dst",body).innerHTML=statusBox("err","Decryption failed — the key or the ciphertext is wrong.");
      setOut("decOut","");
    });
  };
  generate();
};


/* ----- 95. File Hasher / Checksum ----- */
