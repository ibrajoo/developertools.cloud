/* developertools.cloud tool builder: api-response-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["api-response-format"]=function(body){
  var example="HTTP/1.1 200 OK\nContent-Type: application/json; charset=utf-8\nX-Request-Id: abc-123\nCache-Control: no-cache\n\n{\"id\":1,\"name\":\"Ada\",\"tags\":[\"admin\",\"dev\"]}";
  body.innerHTML=
   '<label class="flabel">Raw HTTP response (paste status line, headers, blank line, then body) — or paste a bare JSON body</label>'+
   '<textarea id="in" spellcheck="false">'+esc(example)+"</textarea>"+
   '<div class="btnrow"><button class="btn" id="run" type="button">Format response</button>'+
   '<button class="btn secondary" id="cpBody" type="button">Copy body</button>'+
   '<button class="btn secondary" id="cpAll" type="button">Copy all</button></div>'+
   '<div id="st"></div><div id="result"></div>';
  baOptions(body,baIndentSelect());
  baNote(body,"Lightweight built-in formatter — the JSON body is pretty-printed with the same built-in formatter as the JSON Formatter tool (not Prettier). Chunked transfer-encoding and gzip bodies are not decoded.");
  var lastAll="";
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    $("#result",body).innerHTML="";
    lastAll="";
  }
  $("#cpBody",body).onclick=function(e){
    var out=$("#out",body);
    copyText(out?out.textContent:"",e.target);
  };
  $("#cpAll",body).onclick=function(e){copyText(lastAll,e.target)};
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!text.trim()){fail("Enter a response first — the input is empty.");return}
    if(text.length>1000000){fail("Input is too large — the maximum is 1,000,000 characters.");return}
    var normalized=text.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
    var lines=normalized.split("\n");
    var statusMatch=/^(HTTP\/\d(?:\.\d)?) (\d{3})(?: (.*))?$/.exec(lines[0]);
    var indent=baIndent($("#ind",body).value);
    var headers=[],bodyText="",statusCode=null,version="",reason="",noBlankLine=false;
    if(statusMatch){
      version=statusMatch[1];
      statusCode=parseInt(statusMatch[2],10);
      reason=(statusMatch[3]||"").trim();
      if(statusCode<100||statusCode>599){
        fail('Invalid status code "'+statusMatch[2]+'" — HTTP status codes are 100–599.');return;
      }
      var i=1,foundBlank=false;
      for(;i<lines.length;i++){
        var line=lines[i];
        if(line===""){foundBlank=true;i++;break}
        if(/^[ \t]/.test(line)){
          if(!headers.length){
            fail("Malformed header on line "+(i+1)+" — a continuation line has no header above it.");return;
          }
          headers[headers.length-1].value+=" "+line.trim();
          continue;
        }
        var hm=/^([^:]+):\s*(.*)$/.exec(line);
        if(!hm){
          fail('Malformed header on line '+(i+1)+': "'+line+'" — headers must look like "Name: value".');return;
        }
        headers.push({name:hm[1].trim(),value:hm[2].trim()});
      }
      if(foundBlank)bodyText=lines.slice(i).join("\n");
      else{noBlankLine=true;bodyText=""}
    }else{
      bodyText=normalized;
    }
    var bodyBytes=new TextEncoder().encode(bodyText).length;
    var contentType=null,contentLength=null;
    headers.forEach(function(h){
      var lower=h.name.toLowerCase();
      if(lower==="content-type"&&contentType===null)contentType=h.value.split(";")[0].trim().toLowerCase();
      if(lower==="content-length"&&/^\d+$/.test(h.value.trim()))contentLength=parseInt(h.value.trim(),10);
    });
    var formattedBody,note=null;
    if(bodyText===""){
      formattedBody="(empty body)";
    }else if(!statusMatch||contentType==="application/json"){
      var r=parseJsonErr(bodyText);
      if(!r.ok){
        if(statusMatch)fail(baJsonMsg("Body is not valid JSON although Content-Type says application/json: ",r));
        else fail(baJsonMsg("Invalid JSON: ",r));
        return;
      }
      formattedBody=JSON.stringify(r.value,null,indent);
    }else if(contentType){
      formattedBody=bodyText;
      note="Body is "+contentType+" — shown as-is, not formatted.";
    }else{
      var sniff=parseJsonErr(bodyText);
      if(sniff.ok)formattedBody=JSON.stringify(sniff.value,null,indent);
      else{
        formattedBody=bodyText;
        note="No Content-Type header — body shown as-is (not valid JSON).";
      }
    }
    var labels={200:"OK",201:"Created",204:"No Content",301:"Moved Permanently",302:"Found",304:"Not Modified",400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",409:"Conflict",422:"Unprocessable Entity",429:"Too Many Requests",500:"Internal Server Error",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout"};
    var resultHtml="";
    if(statusMatch){
      var displayReason=reason||labels[statusCode]||"";
      resultHtml+='<p id="statusLine"><strong>Status: '+statusCode+(displayReason?" "+esc(displayReason):"")+" ("+esc(version)+")</strong></p>";
      if(headers.length){
        resultHtml+='<table class="data"><tr><th>Name</th><th>Value</th></tr>'+
          headers.map(function(h){
            return "<tr><td>"+esc(h.name)+'</td><td class="mono">'+esc(h.value)+"</td></tr>";
          }).join("")+"</table>";
      }
      lastAll=lines[0]+"\n"+headers.map(function(h){return h.name+": "+h.value}).join("\n")+
        (headers.length?"\n":"")+"\n"+formattedBody;
    }else{
      resultHtml+='<p class="note">No status line or headers found — the input was treated as a bare JSON body.</p>';
      lastAll=formattedBody;
    }
    resultHtml+=outPre("out");
    $("#result",body).innerHTML=resultHtml;
    setOut("out",formattedBody);
    if(noBlankLine){
      $("#st",body).innerHTML=statusBox("warn","Formatted with a warning — no blank line separates the headers from the body, so the body may be incomplete.");
    }else if(contentLength!==null&&contentLength!==bodyBytes){
      $("#st",body).innerHTML=statusBox("warn","Formatted — warning: Content-Length says "+contentLength+" byte(s) but the pasted body is "+bodyBytes+" byte(s).");
    }else if(note){
      $("#st",body).innerHTML=statusBox("ok",note);
    }else if(statusMatch){
      $("#st",body).innerHTML=statusBox("ok","Formatted ✓ — status "+statusCode+", "+headers.length+" header(s), body "+bodyBytes+" bytes.");
    }else{
      $("#st",body).innerHTML=statusBox("ok","Formatted ✓ — bare JSON body, "+bodyBytes+" bytes.");
    }
  };
};

/* ---------- Wave 2 Batch C: encoding / web / generators (tools 61-70) ---------- */

/* ----- 61. Case Converter ----- */
