/* developertools.cloud tool builder: graphql-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function gqlTokenize(src){
  var tokens=[],i=0,line=1;
  while(i<src.length){
    var c=src[i];
    if(c==="\n"){line++;i++;continue}
    if(c===" "||c==="\t"||c==="\r"||c===","||c==="﻿"){i++;continue}
    if(c==="#"){
      var e=src.indexOf("\n",i);if(e===-1)e=src.length;
      tokens.push({type:"comment",value:src.slice(i,e).replace(/\s+$/,""),line:line});
      i=e;continue;
    }
    if(src.slice(i,i+3)==='"""'){
      var be=src.indexOf('"""',i+3);
      var raw=be===-1?src.slice(i):src.slice(i,be+3);
      tokens.push({type:"string",value:raw,line:line});
      line+=(raw.match(/\n/g)||[]).length;i+=raw.length;continue;
    }
    if(c==='"'){
      var j=i+1;
      while(j<src.length&&src[j]!=='"'&&src[j]!=="\n"){if(src[j]==="\\")j++;j++}
      if(j<src.length&&src[j]==='"')j++;
      tokens.push({type:"string",value:src.slice(i,j),line:line});i=j;continue;
    }
    if(src.slice(i,i+3)==="..."){tokens.push({type:"spread",value:"...",line:line});i+=3;continue}
    var nm=/^[_A-Za-z][_0-9A-Za-z]*/.exec(src.slice(i));
    if(nm){tokens.push({type:"name",value:nm[0],line:line});i+=nm[0].length;continue}
    var num=/^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(src.slice(i));
    if(num&&/[0-9]/.test(c)||(c==="-"&&/[0-9]/.test(src[i+1]||""))){
      tokens.push({type:"number",value:num[0],line:line});i+=num[0].length;continue;
    }
    tokens.push({type:"punct",value:c,line:line});i++;
  }
  return tokens;
}
function gqlMinify(src){
  var tokens=gqlTokenize(src).filter(function(t){return t.type!=="comment"});
  var out="";
  tokens.forEach(function(t,idx){
    if(idx>0){
      var prev=tokens[idx-1];
      var wordy=function(x){return x.type==="name"||x.type==="number"||x.type==="string"};
      var need=(wordy(prev)&&wordy(t))||
        (prev.type==="name"&&(t.value==="{"||t.value==="("))||
        (prev.value==="}"&&t.type==="name")||
        (prev.type==="spread"&&t.type==="name"&&t.value==="on");
      if(need)out+=" ";
    }
    out+=t.value;
  });
  return out;
}
function gqlFormat(src,unit){
  var tokens=gqlTokenize(src);
  var first=null;
  for(var fi=0;fi<tokens.length;fi++)if(tokens[fi].type!=="comment"){first=tokens[fi];break}
  if(!first)return{error:"Please enter some GraphQL to format."};
  var KEYWORDS={query:1,mutation:1,subscription:1,fragment:1,type:1,input:1,enum:1,interface:1,union:1,scalar:1,schema:1,directive:1,extend:1};
  if(!(first.type==="name"||first.value==="{")){
    var shown=first.type==="string"?first.value.slice(0,20):first.value;
    return{error:'Invalid GraphQL: unexpected token "'+shown+'" at line '+first.line+"."};
  }
  /* balance check */
  var pairs={"{":"}","(":")","[":"]"},closers={"}":"{",")":"(","]":"["},stack=[];
  for(var bi=0;bi<tokens.length;bi++){
    var bt=tokens[bi];
    if(bt.type!=="punct")continue;
    if(pairs[bt.value])stack.push(bt);
    else if(closers[bt.value]){
      if(!stack.length||stack[stack.length-1].value!==closers[bt.value])
        return{error:"Unbalanced GraphQL: unexpected closing '"+bt.value+"' at line "+bt.line+"."};
      stack.pop();
    }
  }
  if(stack.length){
    var un=stack[stack.length-1];
    return{error:"Unbalanced GraphQL: unclosed '"+un.value+"' opened at line "+un.line+"."};
  }
  var pos=0;
  function peek(){return tokens[pos]||null}
  function next(){return tokens[pos++]}
  function fail(tok){
    var t=tok||peek();
    if(!t)throw{msg:'Invalid GraphQL: unexpected token "end of input" at line '+(tokens.length?tokens[tokens.length-1].line:1)+"."};
    var shown=t.type==="string"?t.value.slice(0,20):t.value;
    throw{msg:'Invalid GraphQL: unexpected token "'+shown+'" at line '+t.line+"."};
  }
  function expectPunct(v){var t=next();if(!t||t.value!==v)fail(t);return t}
  function expectName(){var t=next();if(!t||t.type!=="name")fail(t);return t.value}
  function collectComments(level,lines){
    while(peek()&&peek().type==="comment")lines.push(unit.repeat(level)+next().value);
  }
  function parseValue(){
    var t=next();if(!t)fail(t);
    if(t.type==="number"||t.type==="string"||t.type==="name")return t.value;
    if(t.value==="$")return "$"+expectName();
    if(t.value==="["){
      var items=[];
      while(peek()&&peek().value!=="]"){collectComments(0,[]);items.push(parseValue())}
      expectPunct("]");
      return "["+items.join(", ")+"]";
    }
    if(t.value==="{"){
      var fields=[];
      while(peek()&&peek().value!=="}"){
        collectComments(0,[]);
        var k=expectName();expectPunct(":");
        fields.push(k+": "+parseValue());
      }
      expectPunct("}");
      return fields.length?"{"+fields.join(", ")+"}":"{}";
    }
    fail(t);
  }
  function parseType(){
    var t=peek(),out;
    if(t&&t.value==="["){next();out="["+parseType()+"]";expectPunct("]")}
    else out=expectName();
    if(peek()&&peek().value==="!"){next();out+="!"}
    return out;
  }
  function parseDirectives(){
    var dirs=[];
    while(peek()&&peek().value==="@"){
      next();var d="@"+expectName();
      if(peek()&&peek().value==="(")d+="("+parseArgItems().join(", ")+")";
      dirs.push(d);
    }
    return dirs.length?" "+dirs.join(" "):"";
  }
  function parseArgItems(){
    expectPunct("(");
    var items=[];
    while(peek()&&peek().value!==")"){
      collectComments(0,[]);
      var k=expectName();expectPunct(":");
      items.push(k+": "+parseValue());
    }
    expectPunct(")");
    return items;
  }
  function parseVarItems(){
    expectPunct("(");
    var items=[];
    while(peek()&&peek().value!==")"){
      collectComments(0,[]);
      if(peek()&&peek().type==="string"){items.push(next().value);continue}
      expectPunct("$");
      var vname=expectName();expectPunct(":");
      var item="$"+vname+": "+parseType();
      if(peek()&&peek().value==="="){next();item+=" = "+parseValue()}
      item+=parseDirectives();
      items.push(item);
    }
    expectPunct(")");
    return items;
  }
  function parseInputFieldItems(){
    expectPunct("(");
    var items=[];
    while(peek()&&peek().value!==")"){
      collectComments(0,[]);
      if(peek()&&peek().type==="string"){items.push(next().value);continue}
      var iname=expectName();expectPunct(":");
      var item=iname+": "+parseType();
      if(peek()&&peek().value==="="){next();item+=" = "+parseValue()}
      item+=parseDirectives();
      items.push(item);
    }
    expectPunct(")");
    return items;
  }
  /* Render prefix + optional (items) + suffix, breaking long/many-item
     argument lists to one item per line. Returns lines without the
     selection-set body; suffix carries directives / " {" / ": Type". */
  function renderHead(level,prefix,items,suffix){
    var pad=unit.repeat(level);
    if(items===null)return[pad+prefix+suffix];
    var inline=pad+prefix+"("+items.join(", ")+")"+suffix;
    if(items.length<=5&&inline.length<=80)return[inline];
    var lines=[pad+prefix+"("];
    items.forEach(function(it){lines.push(unit.repeat(level+1)+it)});
    lines.push(pad+")"+suffix);
    return lines;
  }
  function parseSelection(level){
    var t=peek();
    if(t&&t.type==="spread"){
      next();
      if(peek()&&peek().type==="name"&&peek().value==="on"){
        next();var typeName=expectName();
        var dirs=parseDirectives();
        var lines=[unit.repeat(level)+"... on "+typeName+dirs+" {"];
        return lines.concat(parseSelectionSetBody(level));
      }
      if(peek()&&peek().type==="name"){
        var fragName=next().value;
        return[unit.repeat(level)+"..."+fragName+parseDirectives()];
      }
      var d2=parseDirectives();
      return[unit.repeat(level)+"..."+d2+" {"].concat(parseSelectionSetBody(level));
    }
    var name=expectName(),prefix=name;
    if(peek()&&peek().value===":"){next();prefix=name+": "+expectName()}
    var items=null;
    if(peek()&&peek().value==="(")items=parseArgItems();
    var suffix=parseDirectives();
    if(peek()&&peek().value==="{"){
      var head=renderHead(level,prefix,items,suffix+" {");
      return head.concat(parseSelectionSetBody(level));
    }
    return renderHead(level,prefix,items,suffix);
  }
  function parseSelectionSetBody(level){
    /* the opening "{" is already on the head line; consume it here */
    expectPunct("{");
    var lines=[];
    while(peek()&&peek().value!=="}"){
      collectComments(level+1,lines);
      if(peek()&&peek().value==="}")break;
      lines=lines.concat(parseSelection(level+1));
    }
    collectComments(level+1,lines);
    expectPunct("}");
    lines.push(unit.repeat(level)+"}");
    return lines;
  }
  function parseFieldsBlock(level,kind){
    expectPunct("{");
    var lines=[];
    while(peek()&&peek().value!=="}"){
      collectComments(level+1,lines);
      if(peek()&&peek().value==="}")break;
      if(peek()&&peek().type==="string"){
        next().value.split("\n").forEach(function(l){lines.push(unit.repeat(level+1)+l)});
        continue;
      }
      if(kind==="enum"){
        lines.push(unit.repeat(level+1)+expectName()+parseDirectives());
      }else if(kind==="input"||kind==="schema"){
        var fname=expectName();expectPunct(":");
        var fline=fname+": "+parseType();
        if(peek()&&peek().value==="="){next();fline+=" = "+parseValue()}
        lines.push(unit.repeat(level+1)+fline+parseDirectives());
      }else{
        var tname=expectName(),items=null;
        if(peek()&&peek().value==="(")items=parseInputFieldItems();
        expectPunct(":");
        var suffix=": "+parseType()+parseDirectives();
        lines=lines.concat(renderHead(level+1,tname,items,suffix));
      }
    }
    collectComments(level+1,lines);
    expectPunct("}");
    lines.push(unit.repeat(level)+"}");
    return lines;
  }
  function parseDefinition(level,prefixOverride){
    var t=peek();
    if(t&&t.value==="{"){
      var anon=[unit.repeat(level)+"{"].concat(parseSelectionSetBody(level));
      return anon;
    }
    if(t&&t.type==="string"){
      var desc=next().value.split("\n").map(function(l){return unit.repeat(level)+l});
      return desc.concat(parseDefinition(level,prefixOverride));
    }
    var kw=expectName();
    var pre=(prefixOverride?prefixOverride+" ":"");
    if(kw==="query"||kw==="mutation"||kw==="subscription"){
      var head=pre+kw;
      if(peek()&&peek().type==="name")head+=" "+next().value;
      var vitems=null;
      if(peek()&&peek().value==="(")vitems=parseVarItems();
      var suffix=parseDirectives()+" {";
      return renderHead(level,head,vitems,suffix).concat(parseSelectionSetBody(level));
    }
    if(kw==="fragment"){
      var fname=expectName();
      var on=expectName();if(on!=="on")fail(tokens[pos-1]);
      var ftype=expectName();
      var fhead=unit.repeat(level)+pre+"fragment "+fname+" on "+ftype+parseDirectives()+" {";
      return[fhead].concat(parseSelectionSetBody(level));
    }
    if(kw==="type"||kw==="interface"||kw==="input"||kw==="enum"){
      var tname=expectName(),thead=pre+kw+" "+tname;
      if((kw==="type"||kw==="interface")&&peek()&&peek().type==="name"&&peek().value==="implements"){
        next();
        if(peek()&&peek().value==="&")next();
        var impl=[expectName()];
        while(peek()&&peek().value==="&"){next();impl.push(expectName())}
        thead+=" implements "+impl.join(" & ");
      }
      thead+=parseDirectives();
      if(peek()&&peek().value==="{"){
        return[unit.repeat(level)+thead+" {"].concat(parseFieldsBlock(level,kw==="enum"?"enum":kw==="input"?"input":"type"));
      }
      return[unit.repeat(level)+thead];
    }
    if(kw==="union"){
      var uname=expectName(),uhead=pre+"union "+uname+parseDirectives();
      if(peek()&&peek().value==="="){
        next();
        if(peek()&&peek().value==="|")next();
        var members=[expectName()];
        while(peek()&&peek().value==="|"){next();members.push(expectName())}
        uhead+=" = "+members.join(" | ");
      }
      return[unit.repeat(level)+uhead];
    }
    if(kw==="scalar"){
      return[unit.repeat(level)+pre+"scalar "+expectName()+parseDirectives()];
    }
    if(kw==="schema"){
      var shead=pre+"schema"+parseDirectives();
      if(peek()&&peek().value==="{")
        return[unit.repeat(level)+shead+" {"].concat(parseFieldsBlock(level,"schema"));
      return[unit.repeat(level)+shead];
    }
    if(kw==="directive"){
      expectPunct("@");
      var dname=expectName(),ditems=null;
      if(peek()&&peek().value==="(")ditems=parseInputFieldItems();
      var dsuffix="";
      if(peek()&&peek().type==="name"&&peek().value==="repeatable"){next();dsuffix+=" repeatable"}
      var onKw=expectName();if(onKw!=="on")fail(tokens[pos-1]);
      if(peek()&&peek().value==="|")next();
      var locs=[expectName()];
      while(peek()&&peek().value==="|"){next();locs.push(expectName())}
      dsuffix+=" on "+locs.join(" | ");
      return renderHead(level,pre+"directive @"+dname,ditems,dsuffix);
    }
    if(kw==="extend"){
      return parseDefinition(level,pre+"extend");
    }
    if(!KEYWORDS[kw]){
      /* shorthand field at document level */
      pos--;
      return parseSelection(level);
    }
    fail(tokens[pos-1]);
  }
  try{
    var blocks=[];
    while(pos<tokens.length){
      var lead=[];
      collectComments(0,lead);
      if(pos>=tokens.length){if(lead.length)blocks.push(lead);break}
      var def=parseDefinition(0,null);
      blocks.push(lead.concat(def));
    }
    return{out:blocks.map(function(b){return b.join("\n")}).join("\n\n")};
  }catch(e){
    if(e&&e.msg)return{error:e.msg};
    throw e;
  }
}
BUILDERS["graphql-format"]=function(body){
  ioPanel(body,"in","query GetUser($id:ID!){user(id:$id){id name email posts{title}}}","out",
   '<button class="btn" id="run" type="button">Format GraphQL</button>'+bbIndentSelect()+
   ''+
   '<button class="btn secondary" id="min" type="button">Minify to one line</button>');
  bbNote(body,"Lightweight built-in formatter for queries, mutations, subscriptions, fragments and simple schema definitions. It is not Prettier and does not validate against a schema or resolve fragments.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some GraphQL to format.");return}
    var r=gqlFormat(src,bbIndent($("#ind",body).value));
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Formatted ✓");
  };
  $("#min",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some GraphQL to format.");return}
    setOut("out",gqlMinify(src));$("#st",body).innerHTML=statusBox("ok","Minified ✓");
  };
};
/* ---------- Wave 2 Batch A: JSON / Data / SQL (tools 51-60) ---------- */
