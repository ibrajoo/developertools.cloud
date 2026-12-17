/* developertools.cloud tool builder: http-headers (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["http-headers"]=function(body){
  ioPanel(body,"in","HTTP/1.1 200 OK\ndate: Tue, 08 Dec 2026 10:00:00 GMT\ncontent-type: text/html; charset=utf-8\nstrict-transport-security: max-age=31536000; includeSubDomains\ncontent-security-policy: default-src 'self'; script-src 'self'\nx-content-type-options: nosniff\nx-frame-options: DENY\nreferrer-policy: strict-origin-when-cross-origin\npermissions-policy: camera=(), microphone=()\ncache-control: max-age=3600\nset-cookie: session=abc123; HttpOnly; Secure; SameSite=Lax","out",
   '<button class="btn" id="run" type="button">Parse & audit</button>'+
   '<button class="btn secondary" id="cp" type="button">Copy audit</button>');
  var directives=["default-src","script-src","style-src","img-src","connect-src","font-src","frame-ancestors"];
  var extra=document.createElement("div");
  extra.innerHTML=
  '<table class="data" id="hdrTable"><thead><tr><th>Header</th><th>Value</th><th>What it means</th></tr></thead><tbody></tbody></table>'+
  '<h3 class="cat-title">Security headers audit</h3><ul class="checks" id="auditList"></ul>'+
  '<h3 class="cat-title">Content-Security-Policy generator</h3>'+
  directives.map(function(d){
    return '<label class="flabel">'+d+'</label><input type="text" class="mono" id="csp-'+d+'" value="'+(d==="frame-ancestors"?"'none'":"'self'")+'" />';
  }).join("")+
  '<div class="btnrow"><button class="btn" id="genCsp" type="button">Generate CSP header</button>'+
  '<button class="btn secondary" id="loadCsp" type="button">Load from parsed CSP</button>'+
  '<button class="btn secondary" id="cpCsp" type="button">Copy CSP</button></div>'+
  '<div id="stCsp"></div>'+outPre("outCsp")+
  bdNote("Paste headers only — this tool does not fetch any URL. Copy headers from curl -i, your browser's DevTools Network tab, or a response dump.");
  body.appendChild(extra);
  /* move the audit-text output under the audit list */
  var outEl=$("#out",body),auditList=$("#auditList",body);
  auditList.parentNode.insertBefore(outEl,auditList.nextSibling);
  var EXPLAIN={
    "content-type":"Media type of the response body, e.g. text/html or application/json.",
    "cache-control":"How browsers and CDNs may cache this response.",
    "set-cookie":"Asks the browser to store a cookie; check HttpOnly, Secure, and SameSite.",
    "strict-transport-security":"Forces HTTPS for this host (HSTS); browsers remember it for max-age seconds.",
    "content-security-policy":"Allow-list of where scripts, styles, and other resources may load from.",
    "x-content-type-options":"nosniff stops browsers guessing a different content type (MIME sniffing).",
    "x-frame-options":"Controls whether this page may be framed (clickjacking protection).",
    "referrer-policy":"How much of the URL is sent as the Referer header to other sites.",
    "permissions-policy":"Which browser features (camera, microphone, geolocation) this page may use.",
    "access-control-allow-origin":"Which origins may read this response cross-origin (CORS).",
    "access-control-allow-methods":"HTTP methods allowed for cross-origin requests (CORS preflight).",
    "access-control-allow-credentials":"Whether cross-origin requests may include cookies (CORS).",
    "server":"Software serving the response; revealing versions is usually unnecessary.",
    "x-powered-by":"Framework that generated the response; usually best removed.",
    "location":"URL the client is redirected to (3xx responses).",
    "expires":"Date after which the response is considered stale (older caching header).",
    "etag":"Validators browsers use to revalidate cached responses.",
    "last-modified":"Validators browsers use to revalidate cached responses.",
    "content-length":"Size of the response body in bytes.",
    "content-encoding":"Compression applied to the body (gzip, br, deflate).",
    "vary":"Which request headers change the cached response.",
    "date":"When the response was generated (server clock).",
    "connection":"Connection options (keep-alive / close).",
    "accept-ranges":"Whether the server supports byte-range requests.",
    "www-authenticate":"Authentication scheme required for this resource (401 responses).",
    "x-request-id":"Request identifier for tracing in logs.",
    "x-correlation-id":"Request identifier for tracing in logs."
  };
  var lastHeaders=[];
  function findHeader(headers,name){
    for(var i=0;i<headers.length;i++)if(headers[i].name.toLowerCase()===name)return headers[i].value;
    return null;
  }
  function audit(headers){
    var rows=[];
    var hsts=findHeader(headers,"strict-transport-security");
    if(hsts===null)rows.push({name:"Strict-Transport-Security",level:"fail",reason:"Missing — add Strict-Transport-Security to force HTTPS.",rec:"max-age=31536000; includeSubDomains"});
    else{
      var mm=/max-age\s*=\s*(\d+)/i.exec(hsts);
      if(!mm)rows.push({name:"Strict-Transport-Security",level:"warn",reason:"max-age is missing — use at least 31536000 (1 year).",rec:"max-age=31536000; includeSubDomains"});
      else if(parseInt(mm[1],10)<31536000)rows.push({name:"Strict-Transport-Security",level:"warn",reason:"max-age is "+mm[1]+" — use at least 31536000 (1 year).",rec:"max-age=31536000; includeSubDomains"});
      else if(!/includesubdomains/i.test(hsts))rows.push({name:"Strict-Transport-Security",level:"warn",reason:"Add includeSubDomains to cover subdomains.",rec:"max-age=31536000; includeSubDomains"});
      else rows.push({name:"Strict-Transport-Security",level:"pass",reason:/preload/i.test(hsts)?"Good — consider submitting to the HSTS preload list.":hsts,rec:"max-age=31536000; includeSubDomains"});
    }
    var csp=findHeader(headers,"content-security-policy");
    var cspRec="default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
    if(csp===null)rows.push({name:"Content-Security-Policy",level:"fail",reason:"Missing — add a Content-Security-Policy to limit where resources load from.",rec:cspRec});
    else if(/'unsafe-inline'/i.test(csp))rows.push({name:"Content-Security-Policy",level:"warn",reason:"Contains 'unsafe-inline' — remove it where possible.",rec:cspRec});
    else if(/'unsafe-eval'/i.test(csp))rows.push({name:"Content-Security-Policy",level:"warn",reason:"Contains 'unsafe-eval' — remove it where possible.",rec:cspRec});
    else{
      var bare=null;
      csp.split(";").forEach(function(part){
        var toks=part.trim().split(/\s+/);
        if((toks[0]==="script-src"||toks[0]==="default-src")&&toks.indexOf("*")>-1)bare=toks[0];
      });
      if(bare)rows.push({name:"Content-Security-Policy",level:"warn",reason:"Contains a bare * in "+bare+" — restrict it to specific origins.",rec:cspRec});
      else rows.push({name:"Content-Security-Policy",level:"pass",reason:csp,rec:cspRec});
    }
    var xcto=findHeader(headers,"x-content-type-options");
    if(xcto===null)rows.push({name:"X-Content-Type-Options",level:"fail",reason:"Missing — add X-Content-Type-Options: nosniff.",rec:"nosniff"});
    else if(xcto.trim().toLowerCase()==="nosniff")rows.push({name:"X-Content-Type-Options",level:"pass",reason:xcto,rec:"nosniff"});
    else rows.push({name:"X-Content-Type-Options",level:"warn",reason:'Should be "nosniff" — this value is "'+xcto+'".',rec:"nosniff"});
    var xfo=findHeader(headers,"x-frame-options");
    if(xfo===null)rows.push({name:"X-Frame-Options",level:"fail",reason:"Missing — add X-Frame-Options: DENY (or SAMEORIGIN).",rec:"DENY (or SAMEORIGIN)"});
    else if(/^(DENY|SAMEORIGIN)$/i.test(xfo.trim()))rows.push({name:"X-Frame-Options",level:"pass",reason:xfo,rec:"DENY (or SAMEORIGIN)"});
    else if(/^ALLOW-FROM\b/i.test(xfo.trim()))rows.push({name:"X-Frame-Options",level:"warn",reason:"ALLOW-FROM is obsolete — use frame-ancestors in CSP instead.",rec:"DENY (or SAMEORIGIN)"});
    else rows.push({name:"X-Frame-Options",level:"warn",reason:'Unrecognized value "'+xfo+'" — use DENY or SAMEORIGIN.',rec:"DENY (or SAMEORIGIN)"});
    var rp=findHeader(headers,"referrer-policy");
    if(rp===null)rows.push({name:"Referrer-Policy",level:"fail",reason:"Missing — add Referrer-Policy: strict-origin-when-cross-origin.",rec:"strict-origin-when-cross-origin"});
    else if(["no-referrer","same-origin","strict-origin","strict-origin-when-cross-origin"].indexOf(rp.trim().toLowerCase())>-1)
      rows.push({name:"Referrer-Policy",level:"pass",reason:rp,rec:"strict-origin-when-cross-origin"});
    else rows.push({name:"Referrer-Policy",level:"warn",reason:'"'+rp+'" leaks more than needed — prefer strict-origin-when-cross-origin.',rec:"strict-origin-when-cross-origin"});
    var pp=findHeader(headers,"permissions-policy");
    if(pp===null)rows.push({name:"Permissions-Policy",level:"warn",reason:"Missing — add Permissions-Policy to disable unused browser features (e.g. camera=(), microphone=(), geolocation=()).",rec:"camera=(), microphone=(), geolocation=()"});
    else rows.push({name:"Permissions-Policy",level:"pass",reason:pp,rec:"camera=(), microphone=(), geolocation=()"});
    return rows;
  }
  $("#run",body).onclick=function(){
    function fail(msg){
      $("#st",body).innerHTML=statusBox("err",msg);
      setOut("out","");
      $("#hdrTable tbody",body).innerHTML="";
      $("#auditList",body).innerHTML="";
      lastHeaders=[];
    }
    var input=$("#in",body).value;
    if(w3TooLarge(input))return fail(W3_TOO_LARGE);
    if(!input.trim())return fail("Enter HTTP headers first — the input is empty.");
    var lines=input.split(/\r\n|\n|\r/);
    var headers=[],first=true;
    for(var i=0;i<lines.length;i++){
      var line=lines[i];
      if(!line.trim())continue;
      if(first&&/^HTTP\/\d/i.test(line)){first=false;continue}
      first=false;
      if(/^[ \t]/.test(line)){
        if(!headers.length)return fail("Line "+(i+1)+" is a continuation line but there is no previous header.");
        headers[headers.length-1].value+=" "+line.trim();
        continue;
      }
      var m=/^([^:\s][^:]*):\s*(.*)$/.exec(line);
      if(!m)return fail('Line '+(i+1)+' is not a valid header — headers look like "Name: value".');
      headers.push({name:m[1].trim(),value:m[2].trim()});
    }
    lastHeaders=headers;
    $("#hdrTable tbody",body).innerHTML=headers.map(function(h){
      return "<tr><td class=\"mono\">"+esc(h.name)+"</td><td class=\"mono\">"+esc(h.value)+"</td><td>"+
        esc(EXPLAIN[h.name.toLowerCase()]||"—")+"</td></tr>";
    }).join("");
    var rows=audit(headers);
    var marks={pass:"✓ pass",warn:"⚠ warn",fail:"✗ fail"};
    $("#auditList",body).innerHTML=rows.map(function(r){
      return "<li>"+marks[r.level]+" "+esc(r.name)+" — "+esc(r.reason)+" (Recommended: "+esc(r.rec)+")</li>";
    }).join("");
    setOut("out",rows.map(function(r){
      return r.level.toUpperCase()+" "+r.name+" — "+r.reason;
    }).join("\n"));
    var p=rows.filter(function(r){return r.level==="pass"}).length;
    var w=rows.filter(function(r){return r.level==="warn"}).length;
    var f=rows.filter(function(r){return r.level==="fail"}).length;
    $("#st",body).innerHTML=statusBox("ok","Parsed "+headers.length+" header(s) ✓ — "+p+" pass, "+w+" warn, "+f+" fail.");
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#genCsp",body).onclick=function(){
    var parts=[];
    directives.forEach(function(d){
      var v=$("#csp-"+d,body).value.trim();
      if(v)parts.push(d+" "+v);
    });
    if(!parts.length){
      $("#stCsp",body).innerHTML=statusBox("err","Enter at least one CSP directive.");
      setOut("outCsp","");return;
    }
    $("#stCsp",body).innerHTML="";
    setOut("outCsp","Content-Security-Policy: "+parts.join("; "));
  };
  $("#loadCsp",body).onclick=function(){
    var csp=findHeader(lastHeaders,"content-security-policy");
    if(csp===null){
      $("#stCsp",body).innerHTML=statusBox("warn","No Content-Security-Policy header was pasted.");
      return;
    }
    csp.split(";").forEach(function(part){
      var t=part.trim(); if(!t)return;
      var sp=t.indexOf(" ");
      var name=sp<0?t:t.slice(0,sp);
      var value=sp<0?"":t.slice(sp+1).trim();
      var input=$("#csp-"+name.toLowerCase(),body);
      if(input)input.value=value;
    });
    $("#stCsp",body).innerHTML=statusBox("ok","Loaded from the parsed CSP header ✓");
  };
  $("#cpCsp",body).onclick=function(e){copyText($("#outCsp",body).textContent,e.target)};
};

/* ----- 88. YAML Formatter & Validator ----- */
