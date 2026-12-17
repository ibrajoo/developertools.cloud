/* developertools.cloud tool builder: hmac (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function bdHmacCompute(key,msg,algo,hexMode,fmt){
  var bits={"SHA-1":160,"SHA-256":256,"SHA-384":384,"SHA-512":512}[algo];
  /* The key is used exactly as typed — never trimmed. Leading or trailing
     spaces are part of the secret and change the MAC. */
  var exactKey=String(key);
  if(exactKey==="")return Promise.resolve({error:"Enter a secret key."});
  var keyBytes;
  if(hexMode){
    if(exactKey.length%2!==0||!/^[0-9a-fA-F]+$/.test(exactKey)){
      return Promise.resolve({error:"Key is not valid hexadecimal — use pairs of hex digits (0-9, a-f) with no spaces."});
    }
    keyBytes=bdHexToBytes(exactKey);
  }else{
    /* Non-ASCII keys and messages are UTF-8 encoded. */
    keyBytes=new TextEncoder().encode(exactKey);
  }
  if(!crypto.subtle)return Promise.resolve({error:"WebCrypto is not available in this browser context."});
  return crypto.subtle.importKey("raw",keyBytes,{name:"HMAC",hash:algo},false,["sign"])
    .then(function(cryptoKey){
      return crypto.subtle.sign("HMAC",cryptoKey,new TextEncoder().encode(msg));
    })
    .then(function(sig){
      var bytes=new Uint8Array(sig);
      return {output:fmt==="base64"?bdB64EncodeBytes(bytes):hexOf(bytes),bits:bits,algo:algo};
    });
}
BUILDERS["hmac"]=function(body){
  body.innerHTML='<label class="flabel">Message</label>'+
  '<textarea id="msg" placeholder="The quick brown fox jumps over the lazy dog" spellcheck="false" style="min-height:90px"></textarea>'+
  '<label class="flabel">Secret key</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="key" placeholder="Enter a secret key (hex example: 001122…ff)" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showKey" type="button" aria-label="Show key" aria-pressed="false">Show</button></div></div>'+
  '<label class="checkline"><input type="checkbox" id="keyHex" /> Key is hexadecimal</label>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo">'+
  '<option value="SHA-256" selected>SHA-256</option><option value="SHA-384">SHA-384</option>'+
  '<option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1</option></select></div>'+
  '<div><label class="flabel">Output format</label><select id="fmt">'+
  '<option value="hex" selected>Hex</option><option value="base64">Base64</option></select></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate HMAC</button>'+
  '<button class="btn secondary" id="randKey" type="button">Generate random key</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out")+
  bdNote("HMAC-MD5 is not available in the WebCrypto API, so this tool does not offer it. The key is used exactly as typed, including any leading or trailing spaces. The key and message never leave your browser.");
  $("#showKey",body).onclick=function(){
    var inp=$("#key",body),show=inp.type==="password";
    inp.type=show?"text":"password";
    var b=$("#showKey",body);
    b.textContent=show?"Hide":"Show";
    b.setAttribute("aria-pressed",show?"true":"false");
    b.setAttribute("aria-label",show?"Hide key":"Show key");
  };
  $("#randKey",body).onclick=function(){
    $("#key",body).value=hexOf(randBytes(32));
    $("#keyHex",body).checked=true;
  };
  $("#run",body).onclick=function(){
    bdHmacCompute($("#key",body).value,$("#msg",body).value,$("#algo",body).value,$("#keyHex",body).checked,$("#fmt",body).value)
    .then(function(r){
      if(r.error){$("#st",body).innerHTML=statusBox("err",r.error);setOut("out","");return}
      setOut("out",r.output);
      $("#st",body).innerHTML=statusBox("ok","HMAC-"+r.algo+" · "+r.bits+" bits");
    })
    .catch(function(){
      $("#st",body).innerHTML=statusBox("err","Could not generate the HMAC in this browser.");
      setOut("out","");
    });
  };
};

/* ----- 72. AES Encryption Demo ----- */
