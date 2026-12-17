/* developertools.cloud tool builder: regex (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["regex"]=function(body){
  body.innerHTML='<div class="row"><div style="flex:3 1 260px"><label class="flabel">Pattern</label><input type="text" class="mono" id="pat" value="\\b\\w+@\\w+\\.\\w+\\b" /></div>'+
  '<div><label class="flabel">Flags</label><input type="text" class="mono" id="flags" value="g" /></div></div>'+
  '<label class="flabel">Test text</label><textarea id="in" spellcheck="false" style="min-height:90px">Contact ali@example.com or sara@test.org for details.</textarea>'+
  '<label class="flabel">Replace with (optional — use $1 for groups)</label><input type="text" class="mono" id="rep" placeholder="Leave empty to only test" />'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Test</button></div><div id="st"></div><div id="hl"></div><div id="groups"></div>'+outPre("out")+
  '<p class="note">Matching runs in a Web Worker with a 1.5-second timeout, so a catastrophic pattern (for example (a+)+$ on a long run of a\u2019s) is stopped instead of freezing the page. Limits: pattern '+fmtCount(SIZE_LIMITS.regexPattern)+' characters, test text '+fmtCount(SIZE_LIMITS.regexText)+' characters, at most 1,000 matches listed. Without the g flag only the first match is reported; the m flag only makes ^ and $ match at line boundaries.</p>';
  var MATCH_CAP=1000,TIMEOUT_MS=1500,runToken=0;
  function clearResults(){$("#hl",body).innerHTML="";$("#groups",body).innerHTML="";setOut("out","")}
  function fail(msg){clearResults();$("#st",body).innerHTML=statusBox("err",msg)}
  /* Same matching code runs in the worker and in the no-Worker fallback. */
  function regexRunLocal(pat,flags,text,rep){
    var re=new RegExp(pat,flags),matches=[],m,capped=false;
    while((m=re.exec(text))!==null){
      if(matches.length>=MATCH_CAP){capped=true;break}
      matches.push({index:m.index,parts:Array.prototype.slice.call(m)});
      if(!re.global)break;
      if(m[0]==="")re.lastIndex++;
    }
    var replaced=null;
    if(rep!=="")replaced=text.replace(new RegExp(pat,flags),rep);
    return {matches:matches,capped:capped,replaced:replaced};
  }
  var WORKER_SRC="self.onmessage=function(e){var d=e.data;try{"+
    "var re=new RegExp(d.pat,d.flags),matches=[],m,capped=false;"+
    "while((m=re.exec(d.text))!==null){"+
    "if(matches.length>=1000){capped=true;break}"+
    "matches.push({index:m.index,parts:Array.prototype.slice.call(m)});"+
    "if(!re.global)break;if(m[0]==='')re.lastIndex++;}"+
    "var replaced=null;if(d.rep!=='')replaced=d.text.replace(new RegExp(d.pat,d.flags),d.rep);"+
    "self.postMessage({ok:true,matches:matches,capped:capped,replaced:replaced});"+
    "}catch(err){self.postMessage({ok:false,error:String(err&&err.message||err)})}};";
  function showResults(result,text,flags){
    var matches=result.matches;
    var countText=result.capped?"Matches: 1,000+ (capped) — only the first 1,000 are listed"
      :"Matches: "+matches.length;
    if(flags.indexOf("g")<0&&matches.length)
      countText+=" (first match only — add the g flag to find all matches"+
        (flags.indexOf("m")>-1?"; m alone only makes ^ and $ match at line boundaries":"")+")";
    $("#st",body).innerHTML=statusBox(matches.length?"ok":"warn",countText);
    var hlHtml="",last=0;
    matches.forEach(function(mm){
      if(mm.index<last)return;
      hlHtml+=esc(text.slice(last,mm.index))+"<mark>"+esc(mm.parts[0])+"</mark>";
      last=mm.index+mm.parts[0].length;
    });
    hlHtml+=esc(text.slice(last));
    $("#hl",body).innerHTML='<label class="flabel">Text with matches highlighted</label><div class="mdpreview" style="text-align:left;white-space:pre-wrap">'+hlHtml+"</div>";
    if(matches.length&&matches[0].parts.length>1){
      var rows=matches.map(function(mm,i){return "<tr><td>"+(i+1)+"</td>"+mm.parts.slice(1).map(function(g){return '<td class="mono">'+esc(g===undefined?"—":g)+"</td>"}).join("")+"</tr>"}).join("");
      var head="<tr><th>#</th>"+matches[0].parts.slice(1).map(function(_,i){return "<th>$"+(i+1)+"</th>"}).join("")+"</tr>";
      $("#groups",body).innerHTML='<label class="flabel">Capture groups</label><div style="overflow:auto"><table class="data">'+head+rows+"</table></div>";
    } else $("#groups",body).innerHTML="";
    if(result.replaced!==null&&result.replaced!==undefined)setOut("out",result.replaced);
    else setOut("out",matches.map(function(mm){return mm.parts[0]}).join("\n"));
  }
  $("#run",body).onclick=function(){
    var pat=$("#pat",body).value,flags=$("#flags",body).value,
        text=$("#in",body).value,rep=$("#rep",body).value;
    var tooBig=sizeError(pat,SIZE_LIMITS.regexPattern,"The pattern")||
               sizeError(text,SIZE_LIMITS.regexText,"The test text");
    if(tooBig){fail(tooBig);return}
    try{new RegExp(pat,flags)}
    catch(e){fail("That is not a valid regular expression — check brackets, parentheses, backslash escapes, and flags.");return}
    var token=++runToken,btn=$("#run",body);
    function finish(){if(token===runToken){btn.disabled=false;btn.textContent="Test"}}
    btn.disabled=true;btn.textContent="Testing…";
    var worker=null,url=null;
    try{
      if(typeof Worker==="undefined"||typeof Blob==="undefined"||!URL.createObjectURL)
        throw new Error("Worker unavailable");
      url=URL.createObjectURL(new Blob([WORKER_SRC],{type:"text/javascript"}));
      worker=new Worker(url);
    }catch(e){worker=null}
    if(!worker){
      /* No-Worker fallback cannot be timed out, so it is tightly
         guarded instead of running unprotected on the main thread. */
      var nestedQuantifier=/\([^)]*[+*][^)]*\)\s*(?:[+*]|\{)/.test(pat)||
        /\([^)]*\|[^)]*\)\s*(?:[+*]|\{)/.test(pat);
      if(pat.length>200||text.length>10000||nestedQuantifier){
        fail("This browser could not start the matching worker, so the pattern was not run: without a worker there is no timeout protection. The guarded fallback only allows patterns up to 200 characters, test text up to 10,000 characters, and no nested or alternation quantifiers like (a+)+. Try a current browser for full regex testing.");
        finish();return;
      }
      try{showResults(regexRunLocal(pat,flags,text,rep),text,flags)}
      catch(e2){fail("That pattern could not be run — check it and try again.")}
      finish();return;
    }
    var settled=false;
    var timer=setTimeout(function(){
      if(settled)return;settled=true;
      try{worker.terminate()}catch(e){}
      if(url)URL.revokeObjectURL(url);
      if(token===runToken)
        fail("Pattern too slow — matching was stopped after 1.5 seconds. This usually means catastrophic backtracking (for example nested quantifiers like (a+)+). Simplify the pattern or shorten the test text.");
      finish();
    },TIMEOUT_MS);
    worker.onmessage=function(e){
      if(settled)return;settled=true;clearTimeout(timer);
      try{worker.terminate()}catch(err){}
      if(url)URL.revokeObjectURL(url);
      if(token!==runToken){finish();return}
      if(e.data&&e.data.ok)showResults(e.data,text,flags);
      else fail("That pattern could not be run — check it and try again.");
      finish();
    };
    worker.onerror=function(){
      if(settled)return;settled=true;clearTimeout(timer);
      try{worker.terminate()}catch(err){}
      if(url)URL.revokeObjectURL(url);
      if(token===runToken)
        fail("The matching worker could not start in this browser — try a shorter pattern or test text.");
      finish();
    };
    worker.postMessage({pat:pat,flags:flags,text:text,rep:rep});
  };
};
