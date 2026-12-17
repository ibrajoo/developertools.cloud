/* developertools.cloud tool builder: ulid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var w3UlidLastMs=-1;
var w3UlidLastRandom=BigInt(0);
BUILDERS["ulid"]=function(body){
  body.innerHTML=
  '<div class="row"><div><label class="flabel">Count</label>'+
  '<input type="number" id="count" value="1" min="1" max="100" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="mono" /> '+
  "Monotonic — sort within the same millisecond (increments the random part instead of re-rolling it)</label>"+
  '<div class="btnrow"><button class="btn" id="gen" type="button">Generate ULID(s)</button>'+
  ''+
  '<button class="btn secondary" id="dl" type="button">Download .txt</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<h3 class="cat-title">Decode a ULID</h3>'+
  '<label class="flabel">ULID</label><input type="text" class="mono" id="dec" value="01ARZ3NDEKTSV4RRFFQ69G5FAV" placeholder="01ARZ3NDEKTSV4RRFFQ69G5FAV" />'+
  '<div class="btnrow"><button class="btn" id="decBtn" type="button">Decode</button></div>'+
  '<div id="stDec"></div><div id="decOut"></div>'+
  '<h3 class="cat-title">ULID ↔ UUID</h3>'+
  '<label class="flabel">UUID</label><input type="text" class="mono" id="uuidIn" value="00558f8e-ad74-f59d-9318-7bee64c0af56" placeholder="00558f8e-ad74-f59d-9318-7bee64c0af56" />'+
  '<div class="btnrow"><button class="btn" id="convBtn" type="button">UUID → ULID</button></div>'+
  '<div id="stConv"></div>'+outPre("outConv");
  var ALPHABET="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var MAX_RANDOM=(BigInt(1)<<BigInt(80))-BigInt(1);
  function encode128(value){
    var chars=new Array(26);
    for(var i=25;i>=0;i--){
      chars[i]=ALPHABET[Number(value&BigInt(31))];
      value=value>>BigInt(5);
    }
    return chars.join("");
  }
  function freshRandom(){
    var bytes=randBytes(10),v=BigInt(0);
    for(var i=0;i<10;i++)v=(v<<BigInt(8))|BigInt(bytes[i]);
    return v;
  }
  function generateOne(mono,inBatch){
    var now=Date.now(),random;
    if((mono||inBatch)&&now<=w3UlidLastMs){
      now=w3UlidLastMs;
      random=w3UlidLastRandom+BigInt(1);
      if(random>MAX_RANDOM){
        while(Date.now()<=now){/* wait for the next millisecond */}
        now=Date.now();
        random=freshRandom();
      }
    }else{
      random=freshRandom();
    }
    w3UlidLastMs=now;
    w3UlidLastRandom=random;
    return encode128((BigInt(now)<<BigInt(80))|random);
  }
  function generate(){
    var raw=$("#count",body).value.trim();
    if(!/^[0-9]+$/.test(raw)||parseInt(raw,10)<1||parseInt(raw,10)>100){
      $("#st",body).innerHTML=statusBox("err","Enter a count from 1 to 100.");
      setOut("out","");return;
    }
    var count=parseInt(raw,10),mono=$("#mono",body).checked,lines=[];
    for(var i=0;i<count;i++)lines.push(generateOne(mono,i>0));
    setOut("out",lines.join("\n"));
    $("#st",body).innerHTML=statusBox("ok","Generated "+count+" ULID(s) ✓");
  }
  $("#gen",body).onclick=generate;
  $("#dl",body).onclick=function(){download("ulids.txt",$("#out",body).textContent,"text/plain")};
  $("#decBtn",body).onclick=function(){
    function fail(msg){$("#stDec",body).innerHTML=statusBox("err",msg);$("#decOut",body).innerHTML=""}
    var raw=$("#dec",body).value.trim();
    if(w3TooLarge(raw))return fail(W3_TOO_LARGE);
    if(!raw)return fail("Enter a ULID first — the input is empty.");
    var s=raw.toUpperCase();
    if(s.length!==26)return fail("Invalid ULID — a ULID is exactly 26 characters.");
    if(/[ILOU]/.test(s))return fail('Invalid ULID — "I", "L", "O", and "U" are not in the Crockford alphabet.');
    var value=BigInt(0);
    for(var i=0;i<26;i++){
      var idx=ALPHABET.indexOf(s.charAt(i));
      if(idx<0)return fail('Invalid ULID — character "'+s.charAt(i)+'" at position '+i+" is not in the Crockford alphabet.");
      value=(value<<BigInt(5))|BigInt(idx);
    }
    if(value>=(BigInt(1)<<BigInt(128)))
      return fail("Invalid ULID \u2014 value overflow: a ULID is 128 bits, so the first character can be at most \u201C7\u201D (7ZZZZZZZZZZZZZZZZZZZZZZZZZ is the maximum).");
    var ms=Number(value>>BigInt(80));
    var randomHex=(value&MAX_RANDOM).toString(16).padStart(20,"0");
    var hex=value.toString(16).padStart(32,"0");
    var uuid=hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20);
    $("#decOut",body).innerHTML=bdKv([
      ["ULID",s],
      ["Timestamp (ms)",String(ms)],
      ["Timestamp (UTC, ISO 8601)",new Date(ms).toISOString()],
      ["Date (UTC)",new Date(ms).toUTCString()],
      ["Random part (Crockford)",s.slice(10)],
      ["Random part (hex)",randomHex],
      ["UUID (same 128 bits)",uuid]
    ]);
    $("#stDec",body).innerHTML=statusBox("ok","Decoded ✓");
  };
  $("#convBtn",body).onclick=function(){
    function fail(msg){$("#stConv",body).innerHTML=statusBox("err",msg);setOut("outConv","")}
    var raw=$("#uuidIn",body).value.trim();
    if(w3TooLarge(raw))return fail(W3_TOO_LARGE);
    if(!raw)return fail("Enter a UUID first — the input is empty.");
    if(!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(raw))
      return fail("Invalid UUID — use the 8-4-4-4-12 hexadecimal form (for example 00558f8e-ad74-f59d-9318-7bee64c0af56).");
    setOut("outConv",encode128(BigInt("0x"+raw.replace(/-/g,""))));
    $("#stConv",body).innerHTML=statusBox("ok","Converted ✓");
  };
  generate();
};

/* ---------- Batch Encryption: shared helpers (tools 91-97 + JWT upgrade) ---------- */
/* No key/password/secret is ever stored: no localStorage, sessionStorage, cookies,
   URL hash, or logging. Keys live only in JS variables and input fields. */
