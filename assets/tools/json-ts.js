/* developertools.cloud tool builder: json-ts (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function baPascal(s){
  var parts=String(s).split(/[^A-Za-z0-9]+/).filter(Boolean);
  var out=parts.map(function(p){return p.charAt(0).toUpperCase()+p.slice(1)}).join("");
  return out||"Field";
}
function baSingular(s){
  return s.length>1&&s.charAt(s.length-1)==="s"?s.slice(0,-1):s;
}
BUILDERS["json-ts"]=function(body){
  ioPanel(body,"in",'{"id":1,"name":"Ada","email":"ada@example.com","active":true,"tags":["admin","dev"],"address":{"city":"Cairo","zip":"11511"},"manager":null}',"out",
   '<button class="btn" id="run" type="button">Generate TypeScript</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .ts</button>');
  baOptions(body,
   '<label class="shrink" style="flex:0 1 auto">Root interface name <input type="text" id="rootName" class="mono" value="Root" placeholder="Root" style="width:130px;display:inline-block" /></label>'+
   baCheckLine("optional","Mark fields that are missing in some objects as optional (?)",true)+
   baCheckLine("export",'Add "export" to interfaces',true)+
   baCheckLine("readonly",'Add "readonly" to properties',false));
  baNote(body,"Lightweight built-in type inference — nested objects become interfaces, array item types are merged, and fields missing in some objects become optional. This is not the TypeScript compiler and the output is not type-checked.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var rootName=$("#rootName",body).value;
    if(!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(rootName)){
      baErr(body,'Invalid interface name — use letters, digits, "_" or "$", starting with a letter, "_" or "$".');return;
    }
    var v=r.value;
    if(v===null||typeof v!=="object"){
      baErr(body,"Top-level value must be an object or an array — a single string, number, boolean, or null has no interface to generate.");return;
    }
    function infer(value,hint){
      if(value===null)return {kind:"prim",types:{null:true}};
      if(Array.isArray(value)){
        var elem=null;
        value.forEach(function(item){elem=merge(elem,infer(item,hint))});
        return {kind:"array",elem:elem};
      }
      if(typeof value==="object"){
        var node={kind:"object",hint:hint,fields:{},order:[],total:1};
        Object.keys(value).forEach(function(k){
          var child=value[k];
          var childHint;
          if(Array.isArray(child))childHint=hint+baPascal(baSingular(k));
          else childHint=hint+baPascal(k);
          node.fields[k]={node:infer(child,childHint),count:1};
          node.order.push(k);
        });
        return node;
      }
      var types={};types[typeof value]=true;
      return {kind:"prim",types:types};
    }
    function merge(a,b){
      if(!a)return b;
      if(!b)return a;
      if(a.kind==="prim"&&b.kind==="prim"){
        Object.keys(b.types).forEach(function(t){a.types[t]=true});
        return a;
      }
      if(a.kind==="array"&&b.kind==="array"){
        a.elem=merge(a.elem,b.elem);
        return a;
      }
      if(a.kind==="object"&&b.kind==="object"){
        a.total+=b.total;
        b.order.forEach(function(k){
          if(a.fields[k]){
            a.fields[k].node=merge(a.fields[k].node,b.fields[k].node);
            a.fields[k].count+=b.fields[k].count;
          }else{
            a.fields[k]={node:b.fields[k].node,count:b.fields[k].count};
            a.order.push(k);
          }
        });
        return a;
      }
      var parts=a.kind==="union"?a.parts:[a];
      var merged=false;
      for(var i=0;i<parts.length;i++){
        var p=parts[i];
        if((p.kind==="prim"&&b.kind==="prim")||(p.kind==="array"&&b.kind==="array")||(p.kind==="object"&&b.kind==="object")){
          parts[i]=merge(p,b);merged=true;break;
        }
      }
      if(!merged)parts.push(b);
      return {kind:"union",parts:parts};
    }
    var rootNode;
    if(Array.isArray(v))rootNode=infer(v,rootName+"Item");
    else rootNode=infer(v,rootName);
    var interfaces=[],usedNames={};
    function assignName(node){
      if(node.name)return node.name;
      var base=node.hint||rootName,name=base,suffix=2;
      while(usedNames[name]&&usedNames[name]!==node){name=base+suffix;suffix++}
      usedNames[name]=node;node.name=name;
      return name;
    }
    function visit(node){
      if(!node)return;
      if(node.kind==="object"){
        if(interfaces.indexOf(node)>-1)return;
        assignName(node);interfaces.push(node);
        node.order.forEach(function(k){visit(node.fields[k].node)});
      }else if(node.kind==="array")visit(node.elem);
      else if(node.kind==="union")node.parts.forEach(visit);
    }
    visit(rootNode);
    var missingSomewhere=false;
    function typeOf(node){
      if(!node)return "unknown";
      if(node.kind==="prim"){
        return ["string","number","boolean","null"].filter(function(t){return node.types[t]}).join(" | ");
      }
      if(node.kind==="array"){
        if(!node.elem)return "unknown[]";
        var inner=typeOf(node.elem);
        var needsParens=node.elem.kind==="union"||
          (node.elem.kind==="prim"&&Object.keys(node.elem.types).length>1);
        return (needsParens?"("+inner+")":inner)+"[]";
      }
      if(node.kind==="object")return assignName(node);
      return node.parts.map(typeOf).join(" | ");
    }
    var exportPrefix=$("#export",body).checked?"export ":"";
    var readonlyPrefix=$("#readonly",body).checked?"readonly ":"";
    var useOptional=$("#optional",body).checked;
    var blocks=interfaces.map(function(node){
      var lines=[exportPrefix+"interface "+assignName(node)+" {"];
      node.order.forEach(function(k){
        var field=node.fields[k];
        var optional=field.count<node.total;
        if(optional)missingSomewhere=true;
        var propName=/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k)?k:JSON.stringify(k);
        lines.push("  "+readonlyPrefix+propName+(optional&&useOptional?"?":"")+": "+typeOf(field.node)+";");
      });
      lines.push("}");
      return lines.join("\n");
    });
    var output;
    if(Array.isArray(v)){
      var alias=exportPrefix+"type "+rootName+" = "+typeOf(rootNode)+";";
      output=blocks.length?blocks.join("\n\n")+"\n\n"+alias:alias;
    }else output=blocks.join("\n\n");
    setOut("out",output+"\n");
    if(missingSomewhere&&!useOptional){
      $("#st",body).innerHTML=statusBox("warn","Some fields are missing in some objects but optional markers are off — the output may be stricter than the data.");
    }else{
      $("#st",body).innerHTML=statusBox("ok","Generated ✓");
    }
  };
  baWireCopyDownload(body,"types.ts","text/plain");
};

/* ----- 55. JSON to TOML ----- */
