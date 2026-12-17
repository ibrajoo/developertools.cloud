/* developertools.cloud tool builder: ssh-keygen (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["ssh-keygen"]=function(body){
  body.innerHTML=
  '<div class="row"><div><label class="flabel">Key type</label>'+
  '<select id="type"><option value="Ed25519">Ed25519</option><option value="RSA-2048">RSA-2048</option>'+
  '<option value="RSA-4096">RSA-4096</option><option value="ECDSA P-256">ECDSA P-256</option>'+
  '<option value="ECDSA P-384">ECDSA P-384</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate key pair</button></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Public key (OpenSSH authorized_keys format)</label>'+outPre("outPub")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPub" type="button">Download .pub</button></div>'+
  '<label class="flabel" id="privLabel">Private key (PEM, PKCS#8, unencrypted)</label>'+outPre("outPriv")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPriv" type="button">Download private key</button></div>'+
  '<label class="flabel">Fingerprint (SHA-256)</label>'+outPre("outFp")+
  '<div class="btnrow"></div>'+
  bdNote("Keys are generated locally in your browser and never leave it.")+
  bdNote("The private key is unencrypted — store it safely and never share it. Ed25519 uses the OpenSSH private-key format (OpenSSH cannot load a PKCS#8 Ed25519 key); RSA and ECDSA use PKCS#8 PEM, which OpenSSH accepts.")+
  bdNote("Ed25519 needs a modern browser with WebCrypto Ed25519 support — if it fails, try RSA or ECDSA.");
  var lastType="Ed25519";
  function b64OfBytes(bytes){
    var bin="";
    for(var i=0;i<bytes.length;i+=8192){
      bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
    }
    return btoa(bin);
  }
  function b64urlToBytes(s){
    s=s.replace(/-/g,"+").replace(/_/g,"/");
    while(s.length%4)s+="=";
    var bin=atob(s),out=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
    return out;
  }
  function sshString(bytes){
    var out=new Uint8Array(4+bytes.length);
    out[0]=(bytes.length>>>24)&255;out[1]=(bytes.length>>>16)&255;
    out[2]=(bytes.length>>>8)&255;out[3]=bytes.length&255;
    out.set(bytes,4);
    return out;
  }
  function sshMpint(bytes){
    var i=0;
    while(i<bytes.length-1&&bytes[i]===0)i++;
    var b=bytes.subarray(i);
    if(b.length&&b[0]&0x80){
      var padded=new Uint8Array(b.length+1);padded.set(b,1);b=padded;
    }
    return sshString(b);
  }
  function concatBytes(parts){
    var len=parts.reduce(function(a,p){return a+p.length},0);
    var out=new Uint8Array(len),off=0;
    parts.forEach(function(p){out.set(p,off);off+=p.length});
    return out;
  }
  function textBytes(s){return new TextEncoder().encode(s)}
  function paramsFor(type){
    if(type==="Ed25519")return {name:"Ed25519"};
    if(type==="RSA-2048"||type==="RSA-4096")
      return {name:"RSASSA-PKCS1-v1_5",modulusLength:type==="RSA-2048"?2048:4096,
        publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"};
    return {name:"ECDSA",namedCurve:type==="ECDSA P-256"?"P-256":"P-384"};
  }
  function wireBlob(type,jwk){
    if(type==="Ed25519"){
      return {name:"ssh-ed25519",blob:concatBytes([sshString(textBytes("ssh-ed25519")),sshString(b64urlToBytes(jwk.x))])};
    }
    if(type.indexOf("RSA")===0){
      return {name:"ssh-rsa",blob:concatBytes([sshString(textBytes("ssh-rsa")),
        sshMpint(b64urlToBytes(jwk.e)),sshMpint(b64urlToBytes(jwk.n))])};
    }
    var curve=type==="ECDSA P-256"?"nistp256":"nistp384";
    var name="ecdsa-sha2-"+curve;
    var point=concatBytes([new Uint8Array([4]),b64urlToBytes(jwk.x),b64urlToBytes(jwk.y)]);
    return {name:name,blob:concatBytes([sshString(textBytes(name)),sshString(textBytes(curve)),sshString(point)])};
  }
  function pemWrap(header,bytes,lineLen){
    var b64=b64OfBytes(bytes),lines=[];
    for(var i=0;i<b64.length;i+=lineLen)lines.push(b64.slice(i,i+lineLen));
    return "-----BEGIN "+header+"-----\n"+lines.join("\n")+"\n-----END "+header+"-----";
  }
  /* OpenSSH rejects PKCS#8 Ed25519 private keys ("invalid format"), so
     Ed25519 is emitted in the unencrypted openssh-key-v1 format instead:
     the PKCS#8 export ends with the 32-byte seed, and the private section
     stores seed||public. RSA/ECDSA PKCS#8 is accepted by OpenSSH as-is. */
  function opensshEd25519Pem(pkcs8,pubBlob,pubBytes){
    var seed=pkcs8.subarray(pkcs8.length-32);
    var check=randBytes(4);
    var privParts=[check,check,sshString(textBytes("ssh-ed25519")),
      sshString(pubBytes),sshString(concatBytes([seed,pubBytes])),sshString(new Uint8Array(0))];
    var priv=concatBytes(privParts);
    var padLen=(8-(priv.length%8))%8,pad=new Uint8Array(padLen);
    for(var i=0;i<padLen;i++)pad[i]=i+1;
    var one=new Uint8Array([0,0,0,1]);
    var body=concatBytes([textBytes("openssh-key-v1\0"),
      sshString(textBytes("none")),sshString(textBytes("none")),
      sshString(new Uint8Array(0)),one,sshString(pubBlob),
      sshString(concatBytes([priv,pad]))]);
    return pemWrap("OPENSSH PRIVATE KEY",body,70);
  }
  function clearOutputs(){setOut("outPub","");setOut("outPriv","");setOut("outFp","")}
  function generate(){
    var type=$("#type",body).value;
    var btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Generating…";
    if(type==="RSA-4096")
      $("#st",body).innerHTML='<div class="status show">'+esc("Generating RSA-4096 key… this can take a few seconds.")+"</div>";
    else $("#st",body).innerHTML="";
    var keyPair;
    crypto.subtle.generateKey(paramsFor(type),true,["sign","verify"]).then(function(kp){
      keyPair=kp;
      return Promise.all([
        crypto.subtle.exportKey("pkcs8",kp.privateKey),
        crypto.subtle.exportKey("jwk",kp.publicKey)
      ]);
    }).then(function(res){
      var w=wireBlob(type,res[1]);
      var pem=type==="Ed25519"
        ?opensshEd25519Pem(new Uint8Array(res[0]),w.blob,b64urlToBytes(res[1].x))
        :pemWrap("PRIVATE KEY",new Uint8Array(res[0]),64);
      $("#privLabel",body).textContent=type==="Ed25519"
        ?"Private key (OpenSSH format, unencrypted)"
        :"Private key (PEM, PKCS#8, unencrypted)";
      return crypto.subtle.digest("SHA-256",w.blob).then(function(digest){
        var fp="SHA256:"+b64OfBytes(new Uint8Array(digest)).replace(/=+$/,"");
        lastType=type;
        setOut("outPub",w.name+" "+b64OfBytes(w.blob));
        setOut("outPriv",pem);
        setOut("outFp",fp);
        $("#st",body).innerHTML=statusBox("ok",type+" key pair generated ✓");
      });
    }).catch(function(err){
      clearOutputs();
      var msg=err&&err.message?err.message:String(err);
      if(type==="Ed25519"&&(!keyPair)&&(err.name==="NotSupportedError"||err.name==="SyntaxError"||/ed25519/i.test(msg)))
        $("#st",body).innerHTML=statusBox("err","Ed25519 is not supported in this browser — try RSA or ECDSA.");
      else if(keyPair)
        $("#st",body).innerHTML=statusBox("err","Key export failed: "+msg);
      else
        $("#st",body).innerHTML=statusBox("err","Key generation failed: "+msg);
    }).then(function(){
      btn.disabled=false;btn.textContent="Generate key pair";
    });
  }
  function fileBase(){
    if(lastType.indexOf("RSA")===0)return "id_rsa";
    if(lastType.indexOf("ECDSA")===0)return "id_ecdsa";
    return "id_ed25519";
  }
  $("#gen",body).onclick=generate;
  $("#dlPub",body).onclick=function(){
    var t=$("#outPub",body).textContent; if(t)download(fileBase()+".pub",t+"\n","text/plain");
  };
  $("#dlPriv",body).onclick=function(){
    var t=$("#outPriv",body).textContent; if(t)download(fileBase(),t+"\n","application/x-pem-file");
  };
  generate();
};

/* ----- 84. HTML Entity Encoder / Decoder ----- */
