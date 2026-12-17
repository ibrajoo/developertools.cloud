/* developertools.cloud tool builder: x509-decoder (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["x509-decoder"]=function(body){
  body.innerHTML=statusBox("warn","DECODE ONLY — this tool does not check trust, expiry against a trust store, or revocation. Chain validation, OCSP, and CRL checks need the network and a trust store, which this offline tool does not have. A certificate that decodes cleanly here can still be untrusted or revoked.")+
  '<label class="flabel">Certificate (PEM, DER Base64, or hex)</label>'+
  '<textarea id="in" placeholder="-----BEGIN CERTIFICATE-----…" spellcheck="false" style="min-height:110px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Decode</button>'+
  '<button class="btn secondary" id="sample" type="button">Try an example</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy JSON</button></div>'+
  '<div id="st"></div><div id="infoKv"></div><div id="extWrap"></div>'+
  '<label class="flabel">Summary (JSON)</label>'+outPre("out")+
  bdNote("Parsed with @peculiar/x509 3.1.0 (MIT), vendored locally. Only the first certificate in the input is decoded; paste one certificate at a time.");
  var EXAMPLE_PEM="-----BEGIN CERTIFICATE-----\nMIIDVzCCAj+gAwIBAgIURcQcBAP12l0tRTFoM2w4m/72yrEwDQYJKoZIhvcNAQEL\nBQAwOzELMAkGA1UEBhMCRUcxETAPBgNVBAoMCFRlc3QgT3JnMRkwFwYDVQQDDBB0\nZXN0LmV4YW1wbGUuY29tMB4XDTI2MTIwOTA5MzczNFoXDTI3MTIwOTA5MzczNFow\nOzELMAkGA1UEBhMCRUcxETAPBgNVBAoMCFRlc3QgT3JnMRkwFwYDVQQDDBB0ZXN0\nLmV4YW1wbGUuY29tMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAn7qR\nmNvZomSNSUAzkYqiuendz10o5VywsJIp8sAbHcgyImOG4jx4X8WgfPHoR4ceMK4z\nMS48pEXc7xp1uQ8Ymo0NqvSlDwCVhVGc4MCdG3oaQZRVXolY3qDRi2FNCgb2ewyt\nPMWWY0Ypm/dnxHCbEFkI4y3S+hI0RXPLCN9VHCyOiNg0ZjPWnaEUkLhKyW0sd+Sg\nLlL735SGm9eZoALMpdp1Ex2VZ2efNG/FyVvr7dNX+ejzA1mfBlqyNJNXfLGpPrcI\nx4FS7mr0KWN1bzWNiOOUP9RNeL33Jk2iAMF8YEuBYv2Pknm4asLAlBxluTctd0n4\nLYYJqvTY+jcYc2CiAwIDAQABo1MwUTAdBgNVHQ4EFgQUUqL4N+gqQUjZVbBQ9akt\nmMyhofEwHwYDVR0jBBgwFoAUUqL4N+gqQUjZVbBQ9aktmMyhofEwDwYDVR0TAQH/\nBAUwAwEB/zANBgkqhkiG9w0BAQsFAAOCAQEAa7ivgf+PJX7MdkISRHwmLb1BM1dH\n6wu+fdYSWSJB7cCtf2yeZT3MT7Ln+eadsEEFNWpJ281dCsANZvt94Z3bdD4kaYqu\noChu/kSH0J8bNOyLMyd4oQ5lHkop2OsBUXMJ6dg7RQzGGDOfrPTp10w8sqjC2a01\nn1o6f3JVxUdNIc6wxuk/pfhF9Ib+dcbmQxgGP+is+RgGma3QK1JYezmghQl/f2pW\nVhpQ+1cRuvJ/Tf5zj02F7tR6oKvU5r9eWCBWncrU7ZnlLP57MZriiG5akbMR4Hw7\ntoYl4o7WVbZDKS2Lhuo7TZfEYGHKSBv38T8INcfknnhaQv8zM1oWHupSDg==\n-----END CERTIFICATE-----";
  $("#sample",body).onclick=function(){$("#in",body).value=EXAMPLE_PEM;$("#run",body).click()};
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  var EXT_NAMES={
    "2.5.29.17":"Subject Alternative Name","2.5.29.15":"Key Usage","2.5.29.37":"Extended Key Usage",
    "2.5.29.19":"Basic Constraints","2.5.29.35":"Authority Key Identifier","2.5.29.14":"Subject Key Identifier",
    "2.5.29.31":"CRL Distribution Points","2.5.29.32":"Certificate Policies","1.3.6.1.5.5.7.1.1":"Authority Information Access",
    "2.5.29.30":"Name Constraints","2.5.29.36":"Policy Mappings","2.5.29.33":"Policy Constraints"
  };
  function extValueText(ext){
    try{
      var v=ext.value;
      if(typeof v==="string")return v;
      if(v instanceof ArrayBuffer||v instanceof Uint8Array){
        var b=new Uint8Array(v);
        var decoded=decodeExtension(ext.type,b);
        if(decoded!==null)return decoded;
        if(b.length<=64)return hexOf(b);
        return "raw DER, "+b.length+" bytes";
      }
      if(Array.isArray(v))return v.map(function(x){return (x&&typeof x==="object")?(x.value!==undefined?String(x.value):JSON.stringify(x)):String(x)}).join(", ");
      if(v&&typeof v==="object")return JSON.stringify(v);
      return String(v);
    }catch(e){return "raw DER"}
  }
  /* Human-readable decoding for the common extensions. The library hands us
     the raw DER of the extension value; these are structure decodings only. */
  function derChildren(buf){
    var out=[],p=0;
    while(p<buf.length){
      var tag=buf[p];
      var lenByte=buf[p+1],len=lenByte,hl=2;
      if(lenByte>=128){var n=lenByte&127;len=0;for(var i=0;i<n;i++)len=(len<<8)|buf[p+2+i];hl=2+n}
      out.push({tag:tag,content:buf.subarray(p+hl,p+hl+len),end:p+hl+len});
      p+=hl+len;
    }
    return out;
  }
  function decodeExtension(oid,der){
    try{
      if(oid==="2.5.29.17"){
        /* SubjectAlternativeName: SEQUENCE OF GeneralName; [2] = dNSName (IA5String). */
        var names=derChildren(derChildren(der)[0].content).map(function(g){
          var text=new TextDecoder().decode(g.content);
          if(g.tag===0x82)return "DNS:"+text;
          if(g.tag===0x81)return "email:"+text;
          if(g.tag===0x86)return "URI:"+text;
          if(g.tag===0x87){
            if(g.content.length===4)return "IP:"+Array.from(g.content).join(".");
            if(g.content.length===16){
              var parts=[];for(var i=0;i<16;i+=2)parts.push(g.content[i].toString(16)+g.content[i+1].toString(16).padStart(2,"0"));
              return "IP:"+parts.join(":");
            }
            return "IP:"+hexOf(g.content);
          }
          return "other:"+text;
        });
        return names.join(", ");
      }
      if(oid==="2.5.29.15"){
        /* KeyUsage: BIT STRING. */
        var bits=der[0]===0x03?der.subarray(3):der;
        var names=["digitalSignature","nonRepudiation","keyEncipherment","dataEncipherment","keyAgreement","keyCertSign","cRLSign","encipherOnly","decipherOnly"];
        var used=[];
        for(var i=0;i<names.length;i++){
          var byte=bits[Math.floor(i/8)];
          if(byte!==undefined&&((byte>>(7-(i%8)))&1))used.push(names[i]);
        }
        return used.join(", ")||"—";
      }
      if(oid==="2.5.29.19"){
        /* BasicConstraints: SEQUENCE { BOOLEAN cA OPTIONAL, INTEGER pathLen OPTIONAL }. */
        var kids=derChildren(derChildren(der)[0].content);
        var ca=false,pathLen=null;
        kids.forEach(function(k){
          if(k.tag===0x01)ca=k.content[0]!==0;
          if(k.tag===0x02){pathLen=0;for(var i=0;i<k.content.length;i++)pathLen=(pathLen<<8)|k.content[i]}
        });
        return "CA:"+String(ca).toUpperCase()+(pathLen!==null?", pathlen:"+pathLen:"");
      }
      if(oid==="2.5.29.37"){
        /* ExtendedKeyUsage: SEQUENCE OF OID. */
        var ekuNames={"1.3.6.1.5.5.7.3.1":"serverAuth","1.3.6.1.5.5.7.3.2":"clientAuth","1.3.6.1.5.5.7.3.3":"codeSigning","1.3.6.1.5.5.7.3.4":"emailProtection","1.3.6.1.5.5.7.3.8":"timeStamping","1.3.6.1.5.5.7.3.9":"OCSPSigning"};
        var seq=derChildren(der)[0];
        return derChildren(seq.content).map(function(k){
          var oidStr=decodeOid(k.content);
          return ekuNames[oidStr]||oidStr;
        }).join(", ");
      }
    }catch(e){return null}
    return null;
  }
  function decodeOid(content){
    var parts=[Math.floor(content[0]/40),content[0]%40];
    var v=0;
    for(var i=1;i<content.length;i++){
      v=(v<<7)|(content[i]&127);
      if(!(content[i]&128)){parts.push(v);v=0}
    }
    return parts.join(".");
  }
  function certVersion(der){
    /* DER structure walk: Certificate SEQ -> TBSCertificate SEQ -> first
       child [0] EXPLICIT version INTEGER (absent = v1). */
    try{
      function readLen(buf,p){var l=buf[p];if(l<128)return {len:l,next:p+1};var n=l&127,v=0;for(var i=0;i<n;i++)v=(v<<8)|buf[p+1+i];return {len:v,next:p+1+n}}
      function readTlvAt(buf,p){var tag=buf[p];var r=readLen(buf,p+1);return {tag:tag,content:buf.subarray(r.next,r.next+r.len),end:r.next+r.len}}
      var outer=readTlvAt(der,0);
      var tbs=readTlvAt(outer.content,0);
      var first=readTlvAt(tbs.content,0);
      if(first.tag===0xa0){
        var v=readTlvAt(first.content,0);
        return "v"+(v.content[0]+1);
      }
      return "v1";
    }catch(e){return "—"}
  }
  function pubkeySize(cert){
    try{
      var alg=cert.publicKey.algorithm;
      if(alg&&alg.name==="RSASSA-PKCS1-v1_5"&&alg.modulusLength)return String(alg.modulusLength)+" bits";
      if(alg&&alg.name==="ECDSA"&&alg.namedCurve)return alg.namedCurve==="P-256"?"256 bits":alg.namedCurve==="P-384"?"384 bits":alg.namedCurve;
      if(alg&&alg.name==="Ed25519")return "256 bits";
    }catch(e){}
    return "—";
  }
  $("#run",body).onclick=function(){
    if(!libGate("x509",$("#run",body),$("#st",body)))return;
    var raw=$("#in",body).value.trim();
    if(!raw){$("#st",body).innerHTML=statusBox("err","Paste a certificate first.");return}
    if(w3TooLarge(raw)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var pemCount=(raw.match(/-----BEGIN CERTIFICATE-----/g)||[]).length;
    var der=null;
    var pem=encPemParse(raw);
    if(pem&&pem.label==="CERTIFICATE")der=pem.bytes;
    else if(/^[0-9a-fA-F\s]+$/.test(raw)&&raw.replace(/\s/g,"").length%2===0&&raw.replace(/\s/g,"").length>0){
      der=bdHexToBytes(raw.replace(/\s/g,""));
    }else{
      var b64=raw.replace(/\s/g,"");
      if(/^[A-Za-z0-9+/]+={0,2}$/.test(b64))der=bdB64DecodeBytes(b64);
    }
    if(!der){$("#st",body).innerHTML=statusBox("err","Could not read the certificate — paste a PEM certificate, a Base64 DER certificate, or a hex DER certificate.");return}
    var cert;
    try{
      cert=new PeculiarX509.X509Certificate(der);
    }catch(e){
      $("#st",body).innerHTML=statusBox("err","That certificate could not be parsed — paste a complete PEM certificate including the BEGIN/END lines.");
      return;
    }
    cert.getThumbprint("SHA-256").then(function(tp256){
      return cert.getThumbprint("SHA-1").then(function(tp1){return {tp256:tp256,tp1:tp1}});
    }).then(function(fps){
      var now=new Date();
      var status=now<cert.notBefore?"Not yet valid":now>cert.notAfter?"Expired":"Valid now";
      var fp256=hexOf(new Uint8Array(fps.tp256)).toUpperCase().match(/../g).join(":");
      var fp1=hexOf(new Uint8Array(fps.tp1)).toUpperCase().match(/../g).join(":");
      var sigAlg="—";
      try{sigAlg=cert.signatureAlgorithm.name||String(cert.signatureAlgorithm)}catch(e){}
      var pubAlg="—";
      try{pubAlg=cert.publicKey.algorithm.name||String(cert.publicKey.algorithm)}catch(e){}
      var summary={
        subject:cert.subject,issuer:cert.issuer,serialNumber:cert.serialNumber,
        notBefore:cert.notBefore.toISOString(),notAfter:cert.notAfter.toISOString(),
        status:status,signatureAlgorithm:sigAlg,publicKeyAlgorithm:pubAlg,
        publicKeySize:pubkeySize(cert),
        sha256Fingerprint:fp256,sha1Fingerprint:fp1,
        extensions:[]
      };
      var rows=[];
      try{
        (cert.extensions||[]).forEach(function(ext){
          var name=EXT_NAMES[ext.type]||("OID "+ext.type);
          var val=extValueText(ext);
          rows.push([name+(ext.critical?" (critical)":""),val]);
          summary.extensions.push({oid:ext.type,name:name,critical:!!ext.critical,value:val});
        });
      }catch(e){}
      $("#infoKv",body).innerHTML=bdKv([
        ["Subject",cert.subject],["Issuer",cert.issuer],["Serial number (hex)",cert.serialNumber],
        ["Version",certVersion(der)],["Signature algorithm",sigAlg],["Public key algorithm",pubAlg],
        ["Public key size",pubkeySize(cert)],
        ["Valid from",cert.notBefore.toUTCString()],["Valid to",cert.notAfter.toUTCString()],
        ["Status (dates only)",status],
        ["SHA-256 fingerprint",fp256],["SHA-1 fingerprint",fp1]
      ]);
      if(rows.length){
        $("#extWrap",body).innerHTML='<label class="flabel">Extensions</label><div style="overflow:auto"><table class="data"><tr><th>Extension</th><th>Value</th></tr>'+
          rows.map(function(r){return "<tr><td>"+esc(r[0])+'</td><td class="mono">'+esc(r[1])+"</td></tr>"}).join("")+"</table></div>";
      }else{
        $("#extWrap",body).innerHTML='<label class="flabel">Extensions</label><p style="color:var(--muted);font-size:.92rem">No extensions.</p>';
      }
      setOut("out",JSON.stringify(summary,null,2));
      if(pemCount>1)$("#st",body).innerHTML=statusBox("warn","Decoded the first certificate — only one certificate is decoded at a time.");
      else $("#st",body).innerHTML=statusBox("ok","Certificate decoded ✓ — decode only, trust was NOT checked.");
    }).catch(function(e){
      $("#st",body).innerHTML=statusBox("err","That certificate could not be parsed — paste a complete PEM certificate including the BEGIN/END lines.");
    });
  };
};


/* ----- 97. CSR Generator (PKCS#10, RFC 2986) ----- */
