/* developertools.cloud tool builder: html-beautify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var HTML_VOID={area:1,base:1,br:1,col:1,embed:1,hr:1,img:1,input:1,link:1,meta:1,param:1,source:1,track:1,wbr:1};
var HTML_BLOCK={html:1,head:1,body:1,div:1,p:1,h1:1,h2:1,h3:1,h4:1,h5:1,h6:1,ul:1,ol:1,li:1,table:1,thead:1,tbody:1,tfoot:1,tr:1,td:1,th:1,section:1,article:1,header:1,footer:1,nav:1,main:1,aside:1,figure:1,figcaption:1,blockquote:1,form:1,fieldset:1,dl:1,dt:1,dd:1,pre:1,hr:1,title:1};
var HTML_VERBATIM={pre:1,script:1,style:1,textarea:1};
function htmlTokenize(src){
  var tokens=[],i=0,n=src.length;
  while(i<n){
    var lt=src.indexOf("<",i);
    if(lt===-1){tokens.push({type:"text",raw:src.slice(i)});break}
    if(lt>i)tokens.push({type:"text",raw:src.slice(i,lt)});
    if(src.slice(lt,lt+4)==="<!--"){
      var cEnd=src.indexOf("-->",lt+4);
      if(cEnd===-1){tokens.push({type:"comment",raw:src.slice(lt)});break}
      tokens.push({type:"comment",raw:src.slice(lt,cEnd+3)});i=cEnd+3;continue;
    }
    var m=/^<(\/?)\s*([A-Za-z][A-Za-z0-9-]*)/.exec(src.slice(lt));
    var decl=/^<[!?][^>]*>?/.exec(src.slice(lt));
    if(!m&&decl){
      /* doctype / declaration: scan quote-aware to > */
      var j=lt+2,q=null;
      while(j<n){var ch=src[j];if(q){if(ch===q)q=null}else if(ch==='"'||ch==="'")q=ch;else if(ch===">"){j++;break}j++}
      tokens.push({type:"doctype",raw:src.slice(lt,j)});i=j;continue;
    }
    if(!m){tokens.push({type:"text",raw:"<"});i=lt+1;continue}
    /* scan tag, respecting quoted attribute values */
    var k=lt+1,quote=null;
    while(k<n){var c=src[k];if(quote){if(c===quote)quote=null}else if(c==='"'||c==="'")quote=c;else if(c===">"){k++;break}k++}
    if(k>n||src[k-1]!==">"){tokens.push({type:"text",raw:src.slice(lt)});break}
    var raw=src.slice(lt,k),name=m[2].toLowerCase(),closing=m[1]==="/";
    var selfClose=!closing&&/\/\s*>$/.test(raw);
    tokens.push({type:closing?"close":"open",name:name,raw:raw,selfClose:selfClose});
    i=k;
    if(!closing&&!selfClose&&HTML_VERBATIM[name]){
      var re=new RegExp("</"+name+"\\s*>","i"),rest=src.slice(i),vm=re.exec(rest);
      if(vm){
        tokens.push({type:"verbatim",name:name,raw:rest.slice(0,vm.index)});
        tokens.push({type:"close",name:name,raw:vm[0]});
        i=i+vm.index+vm[0].length;
      }else{
        tokens.push({type:"verbatim",name:name,raw:rest,unclosed:true});
        i=n;
      }
    }
  }
  return tokens;
}
function htmlBeautify(src,unit){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var tokens=htmlTokenize(src);
  var root={type:"root",children:[]},stack=[root];
  function top(){return stack[stack.length-1]}
  for(var ti=0;ti<tokens.length;ti++){
    var t=tokens[ti];
    if(t.type==="text"||t.type==="comment"||t.type==="doctype"){top().children.push(t)}
    else if(t.type==="verbatim"){
      var host=top();
      if(host.type==="element"&&host.name===t.name)host.verbatim=t.raw;
      if(t.unclosed)return{error:"Unbalanced HTML: unclosed tag <"+t.name+">."};
    }
    else if(t.type==="open"){
      var node={type:"element",name:t.name,raw:t.raw,closeRaw:null,children:[],verbatim:null,selfClose:t.selfClose};
      top().children.push(node);
      if(!t.selfClose&&!HTML_VOID[t.name])stack.push(node);
    }
    else if(t.type==="close"){
      if(stack.length===1)return{error:"Unbalanced HTML: closing tag </"+t.name+"> has no matching opening tag."};
      var open=top();
      if(open.name!==t.name)return{error:"Unbalanced HTML: closing tag </"+t.name+"> does not match open tag <"+open.name+">."};
      open.closeRaw=t.raw;stack.pop();
    }
  }
  if(stack.length>1)return{error:"Unbalanced HTML: unclosed tag <"+top().name+">."};
  function isBlock(node){
    if(node.type==="comment"||node.type==="doctype")return true;
    return node.type==="element"&&(HTML_BLOCK[node.name]||HTML_VERBATIM[node.name]);
  }
  function inlineRender(node){
    if(node.type==="text")return node.raw.replace(/\s+/g," ");
    if(node.type==="comment"||node.type==="doctype")return node.raw;
    var inner=node.verbatim!==null?node.verbatim:node.children.map(inlineRender).join("");
    if(node.selfClose||HTML_VOID[node.name])return node.raw;
    return node.raw+inner+(node.closeRaw||("</"+node.name+">"));
  }
  function renderChildren(children,level,lines){
    var buf="";
    function flush(){
      var s=buf.trim();buf="";
      if(s)lines.push(unit.repeat(level)+s);
    }
    children.forEach(function(node){
      if(isBlock(node)){flush();renderNode(node,level,lines)}
      else buf+=inlineRender(node);
    });
    flush();
  }
  function renderNode(node,level,lines){
    var pad=unit.repeat(level);
    if(node.type==="comment"||node.type==="doctype"){lines.push(pad+node.raw.trim());return}
    if(node.selfClose||HTML_VOID[node.name]){lines.push(pad+node.raw);return}
    var close=node.closeRaw||("</"+node.name+">");
    if(node.verbatim!==null){lines.push(pad+node.raw+node.verbatim+close);return}
    if(!node.children.length){lines.push(pad+node.raw+close);return}
    var hasBlock=node.children.some(isBlock);
    if(!hasBlock){
      var inner=node.children.map(inlineRender).join("").trim();
      if(inner.length<=60){lines.push(pad+node.raw+inner+close);return}
      lines.push(pad+node.raw);
      if(inner)lines.push(unit.repeat(level+1)+inner);
      lines.push(pad+close);return;
    }
    lines.push(pad+node.raw);
    renderChildren(node.children,level+1,lines);
    lines.push(pad+close);
  }
  var lines=[];
  renderChildren(root.children,0,lines);
  return{out:lines.join("\n")};
}
function htmlMinify(src){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var out=htmlTokenize(src).map(function(t){
    return t.type==="text"?t.raw.replace(/\s+/g," "):t.raw;
  }).join("");
  return out.replace(/>\s+</g,"><").trim();
}
BUILDERS["html-beautify"]=function(body){
  ioPanel(body,"in",'<div class="card"><h1>Title</h1><p>Some <strong>bold</strong> text.</p><ul><li>One</li><li>Two</li></ul></div>',"out",
   '<button class="btn" id="run" type="button">Format HTML</button>'+bbIndentSelect()+
   ''+
   '<button class="btn secondary" id="min" type="button">Minify to one line</button>');
  bbNote(body,"Lightweight built-in formatter — it indents block elements and preserves the content of <pre>, <\script>, <style> and <textarea> verbatim. It is not Prettier and does not sort attributes or validate HTML.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some HTML to format.");return}
    var r=htmlBeautify(src,bbIndent($("#ind",body).value));
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Formatted ✓");
  };
  $("#min",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some HTML to format.");return}
    setOut("out",htmlMinify(src));$("#st",body).innerHTML=statusBox("ok","Minified ✓");
  };
};

/* ----- 42. CSS Beautifier ----- */
