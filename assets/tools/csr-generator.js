/* developertools.cloud tool builder: csr-generator (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function encDerLen(n){
  if(n<128)return [n];
  var b=[],x=n;
  while(x>0){b.unshift(x&255);x>>=8}
  return [0x80|b.length].concat(b);
}
function encDerTlv(tag,content){
  var c=(content instanceof Uint8Array)?content:new Uint8Array(content);
  var len=encDerLen(c.length);
  var out=new Uint8Array(1+len.length+c.length);
  out[0]=tag;out.set(len,1);out.set(c,1+len.length);
  return out;
}
function encDerIntBytes(bytes){
  var i=0;
  while(i<bytes.length-1&&bytes[i]===0)i++;
  var b=bytes.subarray(i);
  if(b.length&&b[0]&0x80){
    var p=new Uint8Array(b.length+1);p.set(b,1);b=p;
  }
  if(!b.length)b=new Uint8Array([0]);
  return encDerTlv(0x02,b);
}
function encDerIntNum(n){
  var b=[],x=n;
  if(x===0)b=[0];
  while(x>0){b.unshift(x&255);x=Math.floor(x/256)}
  return encDerIntBytes(new Uint8Array(b));
}
function encDerOid(oidStr){
  var parts=oidStr.split(".").map(function(x){return parseInt(x,10)});
  var out=[40*parts[0]+parts[1]];
  for(var i=2;i<parts.length;i++){
    var v=parts[i],enc=[v&127];v>>=7;
    while(v>0){enc.unshift((v&127)|128);v>>=7}
    out=out.concat(enc);
  }
  return encDerTlv(0x06,new Uint8Array(out));
}
BUILDERS["csr-generator"]=function(body){
  body.innerHTML=statusBox("warn","SAVE THE PRIVATE KEY NOW — it is shown once, never stored, and cannot be recovered. You need it to install the certificate the CA issues. Keep it secret: anyone with the private key can impersonate your site.")+
  '<div class="row"><div><label class="flabel">Key type</label><select id="type"><option value="RSA-2048" selected>RSA-2048</option><option value="RSA-4096">RSA-4096</option><option value="ECDSA P-256">ECDSA P-256</option><option value="ECDSA P-384">ECDSA P-384</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate CSR</button></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Common Name (CN) — required</label><input type="text" class="mono" id="cn" placeholder="example.com" spellcheck="false" />'+
  '<div class="row"><div><label class="flabel">Organization (O)</label><input type="text" class="mono" id="o" placeholder="Test Org" spellcheck="false" /></div>'+
  '<div><label class="flabel">Organizational Unit (OU)</label><input type="text" class="mono" id="ou" placeholder="" spellcheck="false" /></div></div>'+
  '<div class="row"><div><label class="flabel">Country (C) — 2 letters</label><input type="text" class="mono" id="c" placeholder="EG" spellcheck="false" /></div>'+
  '<div><label class="flabel">State (ST)</label><input type="text" class="mono" id="st-in" placeholder="" spellcheck="false" /></div>'+
  '<div><label class="flabel">Locality (L)</label><input type="text" class="mono" id="l" placeholder="" spellcheck="false" /></div></div>'+
  '<label class="flabel">Email (optional)</label><input type="text" class="mono" id="email" placeholder="admin@example.com" spellcheck="false" />'+
  '<label class="flabel">Subject Alternative Names (optional — DNS names, comma-separated)</label><input type="text" class="mono" id="san" placeholder="www.example.com, api.example.com" spellcheck="false" />'+
  '<div id="infoKv"></div>'+
  '<label class="flabel">CSR (PEM, PKCS#10)</label>'+outPre("outCsr")+
  '<div class="btnrow"><button class="btn secondary" id="cpCsr" type="button">Copy CSR</button>'+
  '<button class="btn secondary" id="dlCsr" type="button">Download request.csr</button></div>'+
  '<label class="flabel">Private key (PEM, PKCS#8, unencrypted)</label>'+outPre("outPriv")+
  '<div class="btnrow"><button class="btn secondary" id="cpPriv" type="button">Copy private key</button>'+
  '<button class="btn secondary" id="dlPriv" type="button">Download private-key.pem</button>'+
  '<button class="btn secondary" id="clearPriv" type="button">Clear private key</button></div>'+
  bdNote("No Ed25519 — public CAs do not issue certificates for Ed25519 keys.")+
  bdNote("The CSR is signed with the private key in your browser. Verify it with openssl req -in request.csr -text -noout -verify before sending it to a CA.");
  var OIDS={"cn":"2.5.4.3","o":"2.5.4.10","ou":"2.5.4.11","c":"2.5.4.6","st":"2.5.4.8","l":"2.5.4.7","email":"1.2.840.113549.1.9.1"};
  function rdn(oid,tag,value){
    /* SET OF SEQUENCE { OID, value } */
    return encDerTlv(0x31,encDerTlv(0x30,encConcat([encDerOid(oid),encDerTlv(tag,encUtf8(value))])));
  }
  function buildSubject(fields){
    /* fields: [[oid, tag, value], ...] in order CN, O, OU, C, ST, L, email */
    var parts=fields.map(function(f){return rdn(f[0],f[1],f[2])});
    return encDerTlv(0x30,encConcat(parts));
  }
  function buildSanAttribute(sans){
    /* Attribute extensionRequest (1.2.840.113549.1.9.14) carrying a
       subjectAltName extension (2.5.29.17) with dNSName ([2]) entries. */
    var names=sans.map(function(s){
      return encDerTlv(0x82,encUtf8(s));
    });
    var generalNames=encDerTlv(0x30,encConcat(names));
    var ext=encDerTlv(0x30,encConcat([
      encDerOid("2.5.29.17"),
      encDerTlv(0x04,generalNames)
    ]));
    /* Extensions = SEQUENCE OF Extension (one SEQUENCE, children are the
       Extension SEQUENCEs — no extra nesting). */
    var extsSeq=encDerTlv(0x30,ext);
    var attr=encDerTlv(0x30,encConcat([encDerOid("1.2.840.113549.1.9.14"),encDerTlv(0x31,extsSeq)]));
    return encDerTlv(0xA0,attr);
  }
  function ecSigToDer(raw){
    /* WebCrypto ECDSA signatures are raw R‖S; PKCS#10 needs DER SEQUENCE of two INTEGERs. */
    var half=raw.length/2;
    return encDerTlv(0x30,encConcat([encDerIntBytes(raw.subarray(0,half)),encDerIntBytes(raw.subarray(half))]));
  }
  $("#cpCsr",body).onclick=function(e){copyText($("#outCsr",body).textContent,e.target)};
  $("#cpPriv",body).onclick=function(e){copyText($("#outPriv",body).textContent,e.target)};
  $("#dlCsr",body).onclick=function(){download("request.csr",$("#outCsr",body).textContent,"application/x-pem-file")};
  $("#dlPriv",body).onclick=function(){download("private-key.pem",$("#outPriv",body).textContent,"application/x-pem-file")};
  $("#clearPriv",body).onclick=function(){
    setOut("outPriv","");
    $("#st",body).innerHTML=statusBox("ok","Private key cleared.");
  };
  $("#gen",body).onclick=function(){
    var cn=$("#cn",body).value.trim();
    if(!cn){$("#st",body).innerHTML=statusBox("err","Enter a Common Name (CN) — usually the domain, for example example.com.");return}
    var country=$("#c",body).value.trim();
    if(country&&!/^[A-Za-z]{2}$/.test(country)){$("#st",body).innerHTML=statusBox("err","Country (C) must be exactly 2 letters (for example EG, US).");return}
    var email=$("#email",body).value.trim();
    if(email&&!/.+@.+\..+/.test(email)){$("#st",body).innerHTML=statusBox("err","Enter a valid email address, or leave the email field empty.");return}
    var sanRaw=$("#san",body).value.trim();
    var sans=[];
    if(sanRaw){
      sans=sanRaw.split(",").map(function(s){return s.trim()}).filter(function(s){return s});
      for(var i=0;i<sans.length;i++){
        if(!/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(sans[i])){
          $("#st",body).innerHTML=statusBox("err","Invalid SAN entry '"+sans[i]+"' — use DNS names like www.example.com, separated by commas.");
          return;
        }
      }
    }
    var allFields=["#cn","#o","#ou","#c","#st-in","#l","#email","#san"].map(function(s){return $(s,body).value});
    if(allFields.some(function(v){return w3TooLarge(v)})){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var type=$("#type",body).value,btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Generating…";
    if(type==="RSA-4096")$("#st",body).innerHTML='<div class="status show">'+esc("Generating RSA-4096 key… this can take a few seconds.")+"</div>";
    else $("#st",body).innerHTML="";
    var genParams,signAlg,sigOid;
    if(type==="RSA-2048"||type==="RSA-4096"){
      genParams={name:"RSASSA-PKCS1-v1_5",modulusLength:type==="RSA-2048"?2048:4096,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"};
      signAlg={name:"RSASSA-PKCS1-v1_5"};sigOid="1.2.840.113549.1.1.11";
    }else{
      var curve=type==="ECDSA P-256"?"P-256":"P-384";
      genParams={name:"ECDSA",namedCurve:curve};
      signAlg={name:"ECDSA",hash:curve==="P-256"?"SHA-256":"SHA-384"};
      sigOid=curve==="P-256"?"1.2.840.10045.4.3.2":"1.2.840.10045.4.3.3";
    }
    var fields=[["2.5.4.3",0x0C,cn]];
    var o=$("#o",body).value.trim();if(o)fields.push(["2.5.4.10",0x0C,o]);
    var ou=$("#ou",body).value.trim();if(ou)fields.push(["2.5.4.11",0x0C,ou]);
    if(country)fields.push(["2.5.4.6",0x13,country.toUpperCase()]);
    var stt=$("#st-in",body).value.trim();if(stt)fields.push(["2.5.4.8",0x0C,stt]);
    var loc=$("#l",body).value.trim();if(loc)fields.push(["2.5.4.7",0x0C,loc]);
    if(email)fields.push(["1.2.840.113549.1.9.1",0x16,email]);
    var subject=buildSubject(fields);
    var subjectStr=fields.map(function(f){
      var short={"2.5.4.3":"CN","2.5.4.10":"O","2.5.4.11":"OU","2.5.4.6":"C","2.5.4.8":"ST","2.5.4.7":"L","1.2.840.113549.1.9.1":"emailAddress"}[f[0]];
      return short+" = "+f[2];
    }).join(", ");
    crypto.subtle.generateKey(genParams,true,["sign","verify"]).then(function(kp){
      return Promise.all([
        crypto.subtle.exportKey("spki",kp.publicKey),
        crypto.subtle.exportKey("pkcs8",kp.privateKey)
      ]).then(function(res){
        var spki=new Uint8Array(res[0]);
        var attrs=sans.length?buildSanAttribute(sans):encDerTlv(0xA0,new Uint8Array(0));
        var cri=encDerTlv(0x30,encConcat([encDerIntNum(0),subject,spki,attrs]));
        return crypto.subtle.sign(signAlg,kp.privateKey,cri).then(function(sig){
          var sigBytes=new Uint8Array(sig);
          if(signAlg.name==="ECDSA")sigBytes=ecSigToDer(sigBytes);
          /* RSA signature algorithms carry NULL parameters; ECDSA ones
             (RFC 5480) carry NO parameters. */
          var sigAlgSeq=signAlg.name==="ECDSA"
            ?encDerTlv(0x30,encDerOid(sigOid))
            :encDerTlv(0x30,encConcat([encDerOid(sigOid),encDerTlv(0x05,new Uint8Array(0))]));
          var bitString=encDerTlv(0x03,encConcat([new Uint8Array([0]),sigBytes]));
          var csr=encDerTlv(0x30,encConcat([cri,sigAlgSeq,bitString]));
          var privPem=encPemEncode("PRIVATE KEY",new Uint8Array(res[1]));
          setOut("outCsr",encPemEncode("CERTIFICATE REQUEST",csr));
          setOut("outPriv",privPem);
          var sigName=type.indexOf("RSA")===0?"sha256WithRSAEncryption":(type==="ECDSA P-256"?"ecdsa-with-SHA256":"ecdsa-with-SHA384");
          $("#infoKv",body).innerHTML=bdKv([
            ["Key type",type],["Signature algorithm",sigName],
            ["Subject",subjectStr],["SANs",sans.length?sans.join(", "):"—"]
          ]);
          $("#st",body).innerHTML=statusBox("ok","CSR generated ✓ — save the private key now, it is shown only here.");
        });
      });
    }).catch(function(err){
      setOut("outCsr","");setOut("outPriv","");
      var msg=err&&err.message?err.message:String(err);
      $("#st",body).innerHTML=statusBox("err","CSR generation failed: "+msg);
    }).then(function(){btn.disabled=false;btn.textContent="Generate CSR"});
  };
};
