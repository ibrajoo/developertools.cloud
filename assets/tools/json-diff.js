/* developertools.cloud tool builder: json-diff (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-diff"]=function(body){
  body.innerHTML=
  '<label class="flabel">Original JSON (A)</label><textarea id="inA" spellcheck="false">'+
  esc('{"name":"Ada","age":36,"tags":["admin","dev"],"address":{"city":"Cairo","zip":"11511"}}')+"</textarea>"+
  '<label class="flabel">Modified JSON (B)</label><textarea id="inB" spellcheck="false">'+
  esc('{"name":"Ada","age":37,"tags":["admin","ops"],"address":{"city":"Giza","zip":"11511"},"active":true}')+"</textarea>"+
  '<div class="btnrow"><button class="btn" id="run" type="button">Compare</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy patch</button>'+
  '<button class="btn secondary" id="dl" type="button">Download patch</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  bdNote("Hand-rolled structural diff — objects are compared by key, arrays by index, and the output is an RFC 6902 JSON Patch (add / remove / replace). Applying the patch to A reproduces B.");
  var lastPatch="";
  function escPtr(k){return k.replace(/~/g,"~0").replace(/\//g,"~1")}
  function isObj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
  function diff(a,b,path,ops){
    if(a===b)return;
    if(Array.isArray(a)&&Array.isArray(b)){
      var min=Math.min(a.length,b.length),i;
      for(i=0;i<min;i++)diff(a[i],b[i],path+"/"+i,ops);
      if(b.length>a.length)for(i=a.length;i<b.length;i++)ops.push({op:"add",path:path+"/"+i,value:b[i]});
      if(a.length>b.length)for(i=a.length-1;i>=b.length;i--)ops.push({op:"remove",path:path+"/"+i,old:a[i]});
      return;
    }
    if(isObj(a)&&isObj(b)){
      Object.keys(a).forEach(function(k){
        if(!(k in b))ops.push({op:"remove",path:path+"/"+escPtr(k),old:a[k]});
        else diff(a[k],b[k],path+"/"+escPtr(k),ops);
      });
      Object.keys(b).forEach(function(k){
        if(!(k in a))ops.push({op:"add",path:path+"/"+escPtr(k),value:b[k]});
      });
      return;
    }
    ops.push({op:"replace",path:path,value:b,old:a});
  }
  $("#run",body).onclick=function(){
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","");lastPatch=""}
    var aText=$("#inA",body).value,bText=$("#inB",body).value;
    if(w3TooLarge(aText)||w3TooLarge(bText))return fail(W3_TOO_LARGE);
    if(!aText.trim())return fail("Enter the original JSON (A) first — the input is empty.");
    if(!bText.trim())return fail("Enter the modified JSON (B) first — the input is empty.");
    var ra=parseJsonErr(aText);
    if(!ra.ok)return fail("Invalid JSON in A: "+ra.message+(ra.line?" — line "+ra.line+", column "+ra.col:""));
    var rb=parseJsonErr(bText);
    if(!rb.ok)return fail("Invalid JSON in B: "+rb.message+(rb.line?" — line "+rb.line+", column "+rb.col:""));
    var ops=[];diff(ra.value,rb.value,"",ops);
    var patch=ops.map(function(o){
      var p={op:o.op,path:o.path};
      if(o.op!=="remove")p.value=o.value;
      return p;
    });
    lastPatch=JSON.stringify(patch,null,2);
    if(!ops.length){
      setOut("out","[]");
      $("#st",body).innerHTML=statusBox("ok","No differences — the two documents are identical.");
      return;
    }
    var added=0,removed=0,changed=0;
    var lines=ops.map(function(o){
      var p=o.path===""?"(root)":o.path;
      if(o.op==="add"){added++;return "+ "+p+": "+JSON.stringify(o.value)}
      if(o.op==="remove"){removed++;return "- "+p+": "+JSON.stringify(o.old)}
      changed++;return "~ "+p+": "+JSON.stringify(o.old)+" → "+JSON.stringify(o.value);
    });
    setOut("out",lines.join("\n")+"\n\nJSON Patch (RFC 6902):\n"+lastPatch);
    $("#st",body).innerHTML=statusBox("ok",ops.length+" change(s): "+added+" added, "+removed+" removed, "+changed+" changed.");
  };
  $("#cp",body).onclick=function(e){copyText(lastPatch,e.target)};
  $("#dl",body).onclick=function(){download("json-patch.json",lastPatch,"application/json")};
};

/* ----- 86. .env Parser & Validator ----- */
