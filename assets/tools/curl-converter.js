/* developertools.cloud tool builder: curl-converter (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["curl-converter"]=function(body){
  var ph='curl -X POST https://api.example.com/users -H "Content-Type: application/json" -d \'{"name":"Sara"}\'';
  body.innerHTML='<label class="flabel">cURL command</label>'+
  '<textarea id="in" spellcheck="false" style="min-height:110px" placeholder="'+esc(ph)+'"></textarea>'+
  '<div class="row"><div><label class="flabel">Output language</label>'+
  '<select id="lang"><option value="js">JavaScript (fetch)</option><option value="py">Python (requests)</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Convert</button></div>'+
  '</div>'+
  '<div id="st"></div><div id="warn"></div>'+outPre("out")+
  '<p class="note">Conversion runs entirely in your browser. Only common curl flags are supported — see the warnings above for anything that was skipped. '+
  'Basic auth from -u is emitted as an Authorization header in both languages. The Python output is a starting point — check string escaping for exotic characters.</p>';
  var lastParsed=null;

  function tokenize(src){
    var s=src.replace(/\\\r?\n/g," ");
    var tokens=[],warnings=[],cur=null,i=0,c;
    function push(){if(cur!==null){tokens.push(cur);cur=null}}
    while(i<s.length){
      c=s[i];
      if(c===" "||c==="\t"||c==="\n"||c==="\r"){push();i++;continue}
      if(cur===null)cur="";
      if(c==="$"&&s[i+1]==="'"){
        warnings.push("$'...' ANSI-C quoting is not supported — the argument was read literally.");
        i+=2;
        var start=i;
        while(i<s.length&&s[i]!=="'")i++;
        if(i>=s.length)return{error:"unbalanced"};
        cur+=s.slice(start,i);i++;continue;
      }
      if(c==="'"){
        i++;var st=i;
        while(i<s.length&&s[i]!=="'")i++;
        if(i>=s.length)return{error:"unbalanced"};
        cur+=s.slice(st,i);i++;continue;
      }
      if(c==='"'){
        i++;var closed=false;
        while(i<s.length){
          var d=s[i];
          if(d==='"'){closed=true;i++;break}
          if(d==="\\"&&i+1<s.length){
            var n=s[i+1];
            if(n==='"'||n==="\\"||n==="$"||n==="`"){cur+=n;i+=2;continue}
            if(n==="n"){cur+="\n";i+=2;continue}
            cur+=d;i++;continue;
          }
          cur+=d;i++;
        }
        if(!closed)return{error:"unbalanced"};
        continue;
      }
      if(c==="\\"){
        if(i+1<s.length){cur+=s[i+1];i+=2}else{cur+="\\";i++}
        continue;
      }
      cur+=c;i++;
    }
    push();
    return{tokens:tokens,warnings:warnings};
  }

  function parseCurl(src){
    var tz=tokenize(src);
    if(tz.error)return{error:"The command has an unbalanced quote — check the quoting around headers and data."};
    var tokens=tz.tokens,warnings=tz.warnings.slice();
    if(!tokens.length||tokens[0]!=="curl")return{error:'Not a curl command — the command must start with "curl".'};
    var url=null,method=null,head=false,get=false;
    var headers=[],dataParts=[],formFields=[],hasData=false;
    function warn(w){if(warnings.indexOf(w)===-1)warnings.push(w)}
    function addHeader(name,value){
      if(value===""){
        headers=headers.filter(function(h){return h.name.toLowerCase()!==name.toLowerCase()});
        return;
      }
      headers.push({name:name,value:value});
    }
    function setUrl(v){
      if(url!==null)return"The command contains two URLs — only one URL is supported.";
      url=v;return null;
    }
    var VALUE_LONG={"--request":"X","--header":"H","--data":"d","--data-raw":"d","--data-binary":"d","--data-ascii":"d",
      "--data-urlencode":"urlencode","--json":"json","--user":"u","--user-agent":"A","--cookie":"b","--form":"F","--url":"url"};
    var VALUE_SHORT={"X":"X","H":"H","d":"d","u":"u","A":"A","b":"b","F":"F"};
    function applyValue(kind,flag,value){
      if(kind==="X"){method=value.toUpperCase();return null}
      if(kind==="url")return setUrl(value);
      if(kind==="H"){
        var idx=value.indexOf(":");
        if(idx===-1)return'Invalid header "'+value+'" — headers must use the format "Name: value".';
        addHeader(value.slice(0,idx).trim(),value.slice(idx+1).trim());
        return null;
      }
      if(kind==="d"){dataParts.push(value);hasData=true;return null}
      if(kind==="urlencode"){
        hasData=true;
        var eq=value.indexOf("="),at=value.indexOf("@");
        if(eq===0||(at!==-1&&(eq===-1||at<eq))){
          warn('--data-urlencode form "'+value+'" is not supported and was skipped.');
        }else if(eq>0){
          dataParts.push(value.slice(0,eq)+"="+encodeURIComponent(value.slice(eq+1)));
        }else{
          dataParts.push(encodeURIComponent(value));
        }
        return null;
      }
      if(kind==="json"){
        dataParts.push(value);hasData=true;
        var hasCT=headers.some(function(h){return h.name.toLowerCase()==="content-type"});
        var hasAccept=headers.some(function(h){return h.name.toLowerCase()==="accept"});
        if(!hasCT)headers.push({name:"Content-Type",value:"application/json"});
        if(!hasAccept)headers.push({name:"Accept",value:"application/json"});
        return null;
      }
      if(kind==="u"){
        var cred=value.indexOf(":")===-1?value+":":value;
        headers.push({name:"Authorization",value:"Basic "+b64encodeUtf8(cred)});
        return null;
      }
      if(kind==="A"){headers.push({name:"User-Agent",value:value});return null}
      if(kind==="b"){headers.push({name:"Cookie",value:value});return null}
      if(kind==="F"){
        var eq2=value.indexOf("=");
        if(eq2===-1){warn('Form field "'+value+'" is not supported and was skipped.');return null}
        var fname=value.slice(0,eq2),fval=value.slice(eq2+1);
        if(fval.charAt(0)==="@"){warn("File upload fields (@file) cannot be converted — the field was skipped.");return null}
        formFields.push({name:fname,value:fval});
        return null;
      }
      return null;
    }
    function applyBool(kind){
      if(kind==="G")get=true;
      else if(kind==="I")head=true;
      else if(kind==="k")warn("-k / --insecure was ignored — browsers cannot disable TLS verification.");
      else if(kind==="L")warn("-L / --location was ignored — fetch follows redirects by default.");
      else if(kind==="compressed")warn("--compressed was ignored — browsers decompress responses automatically.");
    }
    var i=1;
    while(i<tokens.length){
      var tok=tokens[i];
      if(tok==="--"){i++;continue}
      if(tok.slice(0,2)==="--"&&tok.length>2){
        var eqI=tok.indexOf("=");
        var name=eqI===-1?tok:tok.slice(0,eqI);
        var inlineVal=eqI===-1?null:tok.slice(eqI+1);
        if(VALUE_LONG[name]){
          var v=inlineVal;
          if(v===null){
            if(i+1>=tokens.length)return{error:"Flag "+name+" needs a value — add it after the flag."};
            v=tokens[++i];
          }
          var err=applyValue(VALUE_LONG[name],name,v);
          if(err)return{error:err};
        }else if(name==="--get"||name==="--head"||name==="--insecure"||name==="--location"||name==="--compressed"){
          applyBool(name==="--get"?"G":name==="--head"?"I":name==="--insecure"?"k":name==="--location"?"L":"compressed");
        }else{
          warn("Flag "+name+" is not supported and was ignored.");
          if(inlineVal===null&&i+1<tokens.length&&tokens[i+1].charAt(0)!=="-"&&!/^https?:\/\//i.test(tokens[i+1]))i++;
        }
        i++;continue;
      }
      if(tok.charAt(0)==="-"&&tok.length>1&&!/^-\d/.test(tok)){
        var chars=tok.slice(1),j=0,consumedNext=false;
        while(j<chars.length){
          var ch=chars[j];
          if(VALUE_SHORT[ch]){
            var rest=chars.slice(j+1),val;
            if(rest){val=rest.charAt(0)==="="?rest.slice(1):rest}
            else{
              if(i+1>=tokens.length)return{error:"Flag -"+ch+" needs a value — add it after the flag."};
              val=tokens[i+1];consumedNext=true;
            }
            var err2=applyValue(VALUE_SHORT[ch],"-"+ch,val);
            if(err2)return{error:err2};
            j=chars.length;
          }else if(ch==="G"||ch==="I"||ch==="k"||ch==="L"){
            applyBool(ch);j++;
          }else{
            warn("Flag -"+ch+" is not supported and was ignored.");
            if(j===chars.length-1&&i+1<tokens.length&&tokens[i+1].charAt(0)!=="-"&&!/^https?:\/\//i.test(tokens[i+1]))consumedNext=true;
            j++;
          }
        }
        if(consumedNext)i++;
        i++;continue;
      }
      var err3=setUrl(tok);
      if(err3)return{error:err3};
      i++;
    }
    if(url===null)return{error:"No URL found in the command — a curl command must include a URL."};
    var parsed;
    try{parsed=new URL(url)}catch(e){parsed=null}
    if(!parsed||(parsed.protocol!=="http:"&&parsed.protocol!=="https:")){
      return{error:'Invalid URL "'+url+'" — enter a valid URL starting with http:// or https://.'};
    }
    var finalMethod=method||(head?"HEAD":get?"GET":(hasData||formFields.length)?"POST":"GET");
    var body=null;
    if(get&&dataParts.length){
      var qs=dataParts.join("&").split("&").map(function(pair){
        var eq=pair.indexOf("=");
        function enc(x){try{return encodeURIComponent(decodeURIComponent(x))}catch(e){return encodeURIComponent(x)}}
        return eq===-1?enc(pair):enc(pair.slice(0,eq))+"="+enc(pair.slice(eq+1));
      }).join("&");
      url+=(url.indexOf("?")===-1?"?":"&")+qs;
    }else if(dataParts.length){
      body=dataParts.join("&");
    }
    return{url:url,method:finalMethod,headers:headers,body:body,formFields:formFields,warnings:warnings};
  }

  function jsonBody(p){
    if(p.body===null||p.formFields.length)return null;
    var ct=null;
    p.headers.forEach(function(h){if(h.name.toLowerCase()==="content-type")ct=h.value});
    if(!ct||ct.toLowerCase().indexOf("application/json")===-1)return null;
    try{return{value:JSON.parse(p.body)}}catch(e){return null}
  }
  function pyLiteral(v){
    if(v===null)return"None";
    if(v===true)return"True";
    if(v===false)return"False";
    if(typeof v==="number")return String(v);
    if(typeof v==="string")return JSON.stringify(v);
    if(Array.isArray(v))return"["+v.map(pyLiteral).join(", ")+"]";
    return"{"+Object.keys(v).map(function(k){return JSON.stringify(k)+": "+pyLiteral(v[k])}).join(", ")+"}";
  }
  function genJS(p){
    var jb=jsonBody(p);
    var hasBody=p.body!==null||p.formFields.length>0;
    if(p.method==="GET"&&!p.headers.length&&!hasBody)return'fetch('+JSON.stringify(p.url)+');';
    var lines=[];
    if(p.formFields.length){
      lines.push("const formData = new FormData();");
      p.formFields.forEach(function(f){
        lines.push("formData.append("+JSON.stringify(f.name)+", "+JSON.stringify(f.value)+");");
      });
    }
    var opts=[];
    if(p.method!=="GET")opts.push('  method: '+JSON.stringify(p.method));
    if(p.headers.length){
      var hl=p.headers.map(function(h){return"    "+JSON.stringify(h.name)+": "+JSON.stringify(h.value)});
      opts.push("  headers: {\n"+hl.join(",\n")+"\n  }");
    }
    if(p.formFields.length)opts.push("  body: formData");
    else if(jb)opts.push("  body: JSON.stringify("+JSON.stringify(jb.value,null,2).replace(/\n/g,"\n  ")+")");
    else if(p.body!==null)opts.push("  body: "+JSON.stringify(p.body));
    lines.push("fetch("+JSON.stringify(p.url)+", {\n"+opts.join(",\n")+"\n});");
    return lines.join("\n");
  }
  function genPY(p){
    var jb=jsonBody(p);
    var lines=["import requests","","url = "+JSON.stringify(p.url)];
    if(p.headers.length){
      lines.push("headers = {");
      p.headers.forEach(function(h,idx){
        lines.push("    "+JSON.stringify(h.name)+": "+JSON.stringify(h.value)+(idx<p.headers.length-1?",":""));
      });
      lines.push("}");
    }
    var bodyArg=null;
    if(p.formFields.length){
      lines.push("files = {"+p.formFields.map(function(f){
        return JSON.stringify(f.name)+": (None, "+JSON.stringify(f.value)+")";
      }).join(", ")+"}");
      bodyArg="files=files";
    }else if(jb){
      lines.push("data = "+pyLiteral(jb.value));
      bodyArg="json=data";
    }else if(p.body!==null){
      lines.push("data = "+JSON.stringify(p.body));
      bodyArg="data=data";
    }
    var args=["url"];
    if(p.headers.length)args.push("headers=headers");
    if(bodyArg)args.push(bodyArg);
    var known={get:1,post:1,put:1,patch:1,delete:1,head:1,options:1};
    var m=p.method.toLowerCase();
    lines.push("");
    if(known[m])lines.push("response = requests."+m+"("+args.join(", ")+")");
    else lines.push("response = requests.request("+JSON.stringify(p.method)+", "+args.join(", ")+")");
    lines.push("print(response.status_code)");
    lines.push("print(response.text)");
    return lines.join("\n");
  }
  function render(){
    if(!lastParsed)return;
    setOut("out",$("#lang",body).value==="py"?genPY(lastParsed):genJS(lastParsed));
    $("#warn",body).innerHTML=lastParsed.warnings.map(function(w){return statusBox("warn",w)}).join("");
  }
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    $("#warn",body).innerHTML="";
    setOut("out","");
    lastParsed=null;
  }
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){fail("Enter a curl command first — there is nothing to convert.");return}
    var p=parseCurl(src);
    if(p.error){fail(p.error);return}
    lastParsed=p;
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
    render();
  };
  $("#lang",body).onchange=render;
};

/* ----- 65. HTTP Status Codes ----- */
