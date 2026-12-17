/* developertools.cloud tool builder: jsonpath (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function jsonpathQuery(root,path){
  if(path.charAt(0)!=="$")throw new Error("The query must start with $");
  var tokens=[],i=1;
  while(i<path.length){
    if(path[i]==="."){
      if(path[i+1]==="."){ /* recursive descent: $..name or $..* */
        i+=2;
        if(path[i]==="*"){tokens.push({t:"descWild"}); i++}
        else{var dm=/^[A-Za-z0-9_-]+/.exec(path.slice(i));
          if(!dm)throw new Error("Recursive descent (..) must be followed by a key name or * at position "+i);
          tokens.push({t:"desc",v:dm[0]}); i+=dm[0].length}
      }else{
        i++; var m=/^[A-Za-z0-9_-]+/.exec(path.slice(i));
        if(!m)throw new Error("Invalid key at position "+i+" \u2014 use bracket notation like $['my key'] for keys with spaces or symbols");
        tokens.push({t:"key",v:m[0]}); i+=m[0].length}
    }
    else if(path[i]==="["){
      var end=path.indexOf("]",i); if(end<0)throw new Error("Unclosed bracket");
      var inner=path.slice(i+1,end).trim();
      if(inner==="*")tokens.push({t:"wild"});
      else if(/^-?\d+$/.test(inner))tokens.push({t:"idx",v:parseInt(inner,10)}); /* [-1] = last element */
      else if(inner.indexOf("?(")===0){
        var fm=/^\?\(@\.([A-Za-z0-9_]+)\s*(>=|<=|==|!=|>|<)\s*(.+)\)$/.exec(inner);
        if(!fm)throw new Error("Unsupported filter syntax: "+inner);
        var raw=fm[3].trim(), val;
        if(/^'.*'$/.test(raw)||/^".*"$/.test(raw))val=raw.slice(1,-1);
        else if(raw==="true")val=true; else if(raw==="false")val=false;
        else val=Number(raw);
        tokens.push({t:"filter",field:fm[1],op:fm[2],val:val});
      } else if(/^'.*'$/.test(inner)||/^".*"$/.test(inner))tokens.push({t:"key",v:inner.slice(1,-1)});
      else throw new Error("Unsupported segment ["+inner+"] \u2014 supported: [0], [-1], [*], ['key'], and filters like [?(@.price>10)]");
      i=end+1;
    } else throw new Error("Unexpected character at position "+i+": "+path[i]);
  }
  function collectDesc(node,key,out){
    if(Array.isArray(node))node.forEach(function(v){collectDesc(v,key,out)});
    else if(node&&typeof node==="object"){
      if(key===null)Object.keys(node).forEach(function(k){out.push(node[k])});
      else if(key in node)out.push(node[key]);
      Object.keys(node).forEach(function(k){collectDesc(node[k],key,out)});
    }
  }
  var current=[root];
  tokens.forEach(function(tok){
    var next=[];
    current.forEach(function(node){
      if(tok.t==="key"){if(node&&typeof node==="object"&&tok.v in node)next.push(node[tok.v])}
      else if(tok.t==="idx"){if(Array.isArray(node)){var ix=tok.v<0?node.length+tok.v:tok.v; if(ix>=0&&ix<node.length)next.push(node[ix])}}
      else if(tok.t==="desc")collectDesc(node,tok.v,next);
      else if(tok.t==="descWild")collectDesc(node,null,next);
      else if(tok.t==="wild"){if(Array.isArray(node))next=next.concat(node);else if(node&&typeof node==="object")Object.keys(node).forEach(function(k){next.push(node[k])})}
      else if(tok.t==="filter"){if(Array.isArray(node))node.forEach(function(item){
        if(item&&typeof item==="object"&&tok.field in item){
          var a=item[tok.field],b=tok.val,ok=false;
          if(tok.op===">")ok=a>b; else if(tok.op==="<")ok=a<b; else if(tok.op===">=")ok=a>=b; else if(tok.op==="<=")ok=a<=b;
          else if(tok.op==="==")ok=a==b; else if(tok.op==="!=")ok=a!=b;
          if(ok)next.push(item);
        }})}
    });
    current=next;
  });
  return current;
}
BUILDERS["jsonpath"]=function(body){
  body.innerHTML='<label class="flabel">JSON data</label><textarea id="in" spellcheck="false">{"store":{"items":[{"name":"Book","price":8},{"name":"Bike","price":120},{"name":"Pen","price":3}]}}</textarea>'+
  '<label class="flabel">JSONPath query</label><input type="text" class="mono" id="q" value="$.store.items[?(@.price>10)]" />'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Run query</button></div><div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Supports: <span class="mono">$.a.b</span>, <span class="mono">$.weird-key</span>, <span class="mono">$[\'my key\']</span>, <span class="mono">$..name</span> (recursive), <span class="mono">[0]</span>, <span class="mono">[-1]</span> (from the end), <span class="mono">[*]</span>, and comparison filters <span class="mono">[?(@.field&gt;10)]</span> with operators &gt; &lt; &gt;= &lt;= == !=</p>';
  $("#run",body).onclick=function(){
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr($("#in").value);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets.");setOut("out","");return}
    try{var res=jsonpathQuery(r.value,$("#q").value.trim()); setOut("out",JSON.stringify(res,null,2)); $("#st").innerHTML=statusBox("ok","Matching results: "+res.length)}
    catch(e){$("#st").innerHTML=statusBox("err","Invalid JSONPath query: "+e.message); setOut("out","")}
  };
};
;
"use strict";
