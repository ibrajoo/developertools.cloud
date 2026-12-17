/* developertools.cloud tool builder: aes-demo (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["aes-demo"]=function(body){
  body.innerHTML=statusBox("warn","EDUCATIONAL DEMO ONLY — this is not production encryption. Do not use it to protect real secrets. A fresh random key is generated for each session, it is never stored anywhere, and it is lost when you leave the page. Anyone who can see the key can decrypt the ciphertext.")+
  '<label class="flabel">Current session key (256-bit, hex)</label>'+
  '<input type="text" class="mono" id="keyDisplay" readonly spellcheck="false" />'+
  '<div class="btnrow"><button class="btn secondary" id="newKey" type="button">Generate new key</button>'+
  '<button class="btn secondary" id="clearKey" type="button">Clear key</button>'+
  '<button class="btn secondary" id="cpKey" type="button">Copy key</button></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Plaintext</label>'+
  '<textarea id="plain" placeholder="Text to encrypt…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="encrypt" type="button">Encrypt</button>'+
  '<button class="btn secondary" id="cpCipher" type="button">Copy ciphertext (Base64)</button></div>'+
  '<div id="encOut"></div>'+
  '<label class="flabel">Decrypt — key (hex, 64 characters)</label>'+
  '<input type="text" class="mono" id="dkey" spellcheck="false" />'+
  '<label class="flabel">Decrypt — IV (hex, 24 characters)</label>'+
  '<input type="text" class="mono" id="divIv" spellcheck="false" />'+
  '<label class="flabel">Decrypt — ciphertext (Base64)</label>'+
  '<input type="text" class="mono" id="dcipher" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="decrypt" type="button">Decrypt</button>'+
  '<button class="btn secondary" id="cpPlain" type="button">Copy decrypted text</button></div>'+
  '<div id="dst"></div>'+outPre("dout")+
  bdNote("AES-GCM (256-bit key, 96-bit random IV, 128-bit authentication tag). No password-based encryption (PBKDF2) is offered — this demo uses random keys only. AES-ECB and AES-CBC are intentionally not offered.");
  /* The key lives only in this variable and the readonly display field:
     never in localStorage, cookies, or the URL. */
  var currentKey=null,currentKeyHex="",lastCipherB64="";
  function generateKey(){
    if(!crypto.subtle){
      $("#st",body).innerHTML=statusBox("err","WebCrypto is not available in this browser context.");
      return Promise.resolve(false);
    }
    return crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"])
      .then(function(key){
        currentKey=key;
        return crypto.subtle.exportKey("raw",key);
      })
      .then(function(raw){
        currentKeyHex=hexOf(new Uint8Array(raw));
        $("#keyDisplay",body).value=currentKeyHex;
        return true;
      });
  }
  $("#newKey",body).onclick=function(){
    generateKey().then(function(ok){
      if(ok)$("#st",body).innerHTML=statusBox("ok","A new key was generated.");
    });
  };
  $("#clearKey",body).onclick=function(){
    currentKey=null;currentKeyHex="";
    $("#keyDisplay",body).value="";
    $("#dkey",body).value="";
    $("#st",body).innerHTML=statusBox("ok","Key cleared.");
  };
  $("#cpKey",body).onclick=function(e){copyText($("#keyDisplay",body).value,e.target)};
  $("#encrypt",body).onclick=function(){
    var regenerated=false;
    var ready=currentKey?Promise.resolve(true):generateKey().then(function(ok){regenerated=ok;return ok});
    ready.then(function(ok){
      if(!ok)return null;
      /* A fresh random IV for every encryption — never reuse an IV with
         the same key. Empty plaintext is allowed (output is the tag). */
      var iv=randBytes(12);
      return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},currentKey,new TextEncoder().encode($("#plain",body).value))
        .then(function(buf){
          var bytes=new Uint8Array(buf);
          lastCipherB64=bdB64EncodeBytes(bytes);
          $("#encOut",body).innerHTML=bdKv([
            ["IV (hex, 96-bit, random per encryption)",hexOf(iv)],
            ["Ciphertext (Base64)",lastCipherB64],
            ["Ciphertext (hex)",hexOf(bytes)]
          ]);
          $("#dkey",body).value=currentKeyHex;
          $("#divIv",body).value=hexOf(iv);
          $("#dcipher",body).value=lastCipherB64;
          $("#st",body).innerHTML=statusBox("ok",regenerated?"A new key was generated.":"Encrypted ✓");
        });
    }).catch(function(){
      $("#st",body).innerHTML=statusBox("err","Encryption failed in this browser.");
      $("#encOut",body).innerHTML="";lastCipherB64="";
    });
  };
  $("#cpCipher",body).onclick=function(e){copyText(lastCipherB64,e.target)};
  $("#decrypt",body).onclick=function(){
    function fail(msg){
      $("#dst",body).innerHTML=statusBox("err",msg);
      setOut("dout","");
    }
    var keyHex=$("#dkey",body).value.trim();
    var ivHex=$("#divIv",body).value.trim();
    var cipherB64=$("#dcipher",body).value.trim();
    if(!keyHex){fail("Enter the key (64 hexadecimal characters).");return}
    if(!/^[0-9a-fA-F]{64}$/.test(keyHex)){fail("Key must be 64 hexadecimal characters (256 bits).");return}
    if(!/^[0-9a-fA-F]{24}$/.test(ivHex)){fail("IV must be 24 hexadecimal characters (96 bits).");return}
    var cipherBytes=bdB64DecodeBytes(cipherB64);
    if(!cipherBytes){fail("Ciphertext is not valid Base64.");return}
    if(!crypto.subtle){fail("WebCrypto is not available in this browser context.");return}
    crypto.subtle.importKey("raw",bdHexToBytes(keyHex),"AES-GCM",false,["decrypt"])
      .then(function(key){
        return crypto.subtle.decrypt({name:"AES-GCM",iv:bdHexToBytes(ivHex)},key,cipherBytes);
      })
      .then(function(buf){
        setOut("dout",new TextDecoder().decode(buf));
        $("#dst",body).innerHTML=statusBox("ok","Decrypted ✓");
      })
      .catch(function(){
        fail("Decryption failed — the key, IV, or ciphertext is wrong, or the data was tampered with.");
      });
  };
  $("#cpPlain",body).onclick=function(e){copyText($("#dout",body).textContent,e.target)};
  generateKey();
};

/* ----- 73. Credit Card Validator ----- */
