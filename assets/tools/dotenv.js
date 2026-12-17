/* developertools.cloud tool builder: dotenv (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["dotenv"]=function(body){
  ioPanel(body,"in",'# App config\nAPP_NAME="My App"\nAPP_PORT=3000\nexport DEBUG=true\nDATABASE_URL="postgres://user:pass@localhost:5432/mydb"\nAPI_KEY=sk-live-9f2c4a1b8e6d0a3f5c7b9e1d2a4f6c8e0a\nEMPTY_VALUE=\nSECRET_TOKEN="abc123"',"out",
   '<button class="btn" id="run" type="button">Parse & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Output format <select id="fmt" style="width:auto;display:inline-block">'+
   '<option value="json">JSON</option><option value="yaml">YAML</option><option value="shell">Shell export</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download</button>');
  body.insertAdjacentHTML("beforeend",bdNote("Values stay in your browser — nothing is uploaded. Secret-like values are flagged below, never sent anywhere. Multiline values must use double quotes."));
  function unescapeDouble(s){
    return s.replace(/\\(.)/g,function(m,c){
      if(c==="n")return "\n";
      if(c==="r")return "\r";
      if(c==="t")return "\t";
      if(c==="\\")return "\\";
      if(c==='"')return '"';
      if(c==="$")return "$";
      return "\\"+c;
    });
  }
  $("#run",body).onclick=function(){
    if($("#fmt",body).value==="yaml"&&!libGate("yaml",this,$("#st",body)))return;
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter .env content first — the input is empty.");setOut("out","");return}
    var lines=input.split("\n").map(function(l){return l.replace(/\r$/,"")});
    var obj={},order=[],firstLine={},errors=[];
    for(var i=0;i<lines.length;i++){
      var startLine=i+1;
      var trimmed=lines[i].trim();
      if(!trimmed||trimmed.charAt(0)==="#")continue;
      var eq=lines[i].indexOf("=");
      if(eq<0){errors.push('Line '+startLine+': missing "=" — every line must be KEY=VALUE (comments start with "#").');continue}
      var key=lines[i].slice(0,eq).trim().replace(/^export\s+/,"");
      var rawValue=lines[i].slice(eq+1);
      if(!key){errors.push('Line '+startLine+': missing key name before "=".');continue}
      var keyOk=/^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
      if(!keyOk)errors.push('Line '+startLine+': invalid key name "'+key+'" — use letters, digits, and "_", starting with a letter or "_".');
      var vLead=rawValue.replace(/^\s+/,"");
      var value=null,valueErr=false;
      if(vLead.charAt(0)==='"'||vLead.charAt(0)==="'"){
        var q=vLead.charAt(0),buf=vLead,close=-1;
        for(;;){
          close=-1;
          for(var j=1;j<buf.length;j++){
            if(q==='"'&&buf.charAt(j)==="\\"){j++;continue}
            if(buf.charAt(j)===q){close=j;break}
          }
          if(close>-1)break;
          if(i+1>=lines.length)break;
          i++;buf+="\n"+lines[i];
        }
        if(close<0){
          errors.push('Line '+startLine+': unterminated quoted value for "'+key+'".');
          valueErr=true;
        }else{
          var content=buf.slice(1,close);
          var rest=buf.slice(close+1).trim();
          if(rest&&rest.charAt(0)!=="#"){
            errors.push('Line '+startLine+': unexpected text after the closing quote for "'+key+'" — only a comment may follow.');
            valueErr=true;
          }
          value=q==='"'?unescapeDouble(content):content;
        }
      }else{
        var v=rawValue.trim();
        var hashIdx=v.indexOf(" #");
        if(hashIdx>-1)v=v.slice(0,hashIdx).replace(/\s+$/,"");
        if(/[ \t]/.test(v)){
          errors.push('Line '+startLine+': unquoted value for "'+key+'" contains spaces — quote the value.');
          valueErr=true;
        }
        value=v;
      }
      if(keyOk){
        if(key in firstLine){
          errors.push('Line '+startLine+': duplicate key "'+key+'" (first defined on line '+firstLine[key]+").");
        }else{
          firstLine[key]=startLine;
          if(!valueErr){obj[key]=value;order.push(key)}
        }
      }
    }
    if(errors.length){
      $("#st",body).innerHTML=statusBox("err",errors.length+" error(s) found — see below.");
      setOut("out",errors.join("\n"));
      return;
    }
    var fmt=$("#fmt",body).value,out;
    if(fmt==="yaml")out=jsyaml.dump(obj,{indent:2});
    else if(fmt==="shell")out=order.map(function(k){
      return "export "+k+"='"+obj[k].replace(/'/g,"'\\''")+"'";
    }).join("\n");
    else out=JSON.stringify(obj,null,2);
    setOut("out",out);
    var flagged=order.filter(function(k){
      if(!/SECRET|KEY|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL/i.test(k))return false;
      var v=obj[k];
      if(/^(sk-|AKIA|ghp_|gho_|xoxb-|xoxp-|-----BEGIN)/.test(v))return true;
      if(v.length<16)return false;
      var classes=0;
      if(/[a-z]/.test(v))classes++;
      if(/[A-Z]/.test(v))classes++;
      if(/[0-9]/.test(v))classes++;
      if(/[^A-Za-z0-9]/.test(v))classes++;
      return classes>=3;
    });
    if(flagged.length)
      $("#st",body).innerHTML=statusBox("warn","Parsed "+order.length+" variable(s) ✓ — "+flagged.length+" value(s) look like secrets: "+flagged.join(", ")+". Values stay in your browser; do not commit this file.");
    else
      $("#st",body).innerHTML=statusBox("ok","Parsed "+order.length+" variable(s) ✓");
  };
  $("#dl",body).onclick=function(){
    var fmt=$("#fmt",body).value;
    var name=fmt==="yaml"?"output.yaml":fmt==="shell"?"output.sh":"output.json";
    var type=fmt==="json"?"application/json":"text/plain";
    download(name,$("#out",body).textContent,type);
  };
};

/* ----- 87. HTTP Headers Parser & Security Audit ----- */
