/* developertools.cloud tool builder: html-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
/* Whitespace is collapsed only where it cannot change rendering:
   the contents of <pre>, <textarea>, <script> and <style> and quoted
   attribute values are preserved verbatim, and a single space between
   two inline elements is kept (it renders as a word space). */
function bdHtmlMinify(h,keepComments){
  var BLOCK={address:1,article:1,aside:1,blockquote:1,body:1,dd:1,details:1,div:1,dl:1,dt:1,
    fieldset:1,figcaption:1,figure:1,footer:1,form:1,h1:1,h2:1,h3:1,h4:1,h5:1,h6:1,head:1,
    header:1,hr:1,html:1,li:1,main:1,nav:1,ol:1,p:1,pre:1,section:1,summary:1,table:1,
    tbody:1,td:1,tfoot:1,th:1,thead:1,tr:1,ul:1};
  var VERBATIM={pre:1,textarea:1,script:1,style:1};
  /* Tokenize into tags / comments / text; a ">" inside a quoted
     attribute value does not end the tag. */
  var tokens=[],i=0;
  while(i<h.length){
    if(h.substr(i,4)==="<!--"){
      var cEnd=h.indexOf("-->",i+4);
      if(cEnd<0)cEnd=h.length-3;
      tokens.push({type:"comment",raw:h.slice(i,cEnd+3)});
      i=cEnd+3;
    }else if(h[i]==="<"&&/[A-Za-z\/!]/.test(h[i+1]||"")){
      var j=i+1,quote=null;
      while(j<h.length){
        var c=h[j];
        if(quote){if(c===quote)quote=null}
        else if(c==='"'||c==="'")quote=c;
        else if(c===">")break;
        j++;
      }
      var raw=h.slice(i,Math.min(j+1,h.length));
      var m=/^<\s*(\/?)\s*([A-Za-z][A-Za-z0-9-]*)/.exec(raw);
      tokens.push({type:"tag",raw:raw,name:m?m[2].toLowerCase():"",close:!!(m&&m[1])});
      i=j+1;
      /* Verbatim element content is one untouched text token. */
      var last=tokens[tokens.length-1];
      if(last.name&&VERBATIM[last.name]&&!last.close&&!/\/>$/.test(raw)){
        var closeAt=h.toLowerCase().indexOf("</"+last.name,i);
        if(closeAt<0)closeAt=h.length;
        if(closeAt>i)tokens.push({type:"verbatim",raw:h.slice(i,closeAt)});
        i=closeAt;
      }
    }else{
      var next=h.indexOf("<",i);
      if(next<0)next=h.length;
      if(next===i)next=i+1; /* a lone "<" in text */
      tokens.push({type:"text",raw:h.slice(i,next)});
      i=next;
    }
  }
  function minifyTag(raw){
    /* Collapse whitespace outside quoted attribute values only. */
    var out="",quote=null,pendingSpace=false;
    for(var k=0;k<raw.length;k++){
      var c=raw[k];
      if(quote){out+=c;if(c===quote)quote=null;continue}
      if(c==='"'||c==="'"){if(pendingSpace&&out)out+=" ";pendingSpace=false;quote=c;out+=c;continue}
      if(/\s/.test(c)){pendingSpace=true;continue}
      if(pendingSpace&&out&&c!==">"&&!(c==="/"&&raw[k+1]===">"))out+=" ";
      pendingSpace=false;out+=c;
    }
    return out;
  }
  function isBlock(tok){return tok&&tok.type==="tag"&&!!BLOCK[tok.name]}
  var out="";
  for(var t=0;t<tokens.length;t++){
    var tok=tokens[t];
    if(tok.type==="comment"){if(keepComments)out+=tok.raw;continue}
    if(tok.type==="verbatim"){out+=tok.raw;continue}
    if(tok.type==="tag"){out+=minifyTag(tok.raw);continue}
    /* Text: collapse runs of whitespace to one space. A whitespace-only
       run survives only between two inline elements; leading/trailing
       space next to a block boundary (or the edges) is dropped. */
    var prev=tokens[t-1],nextTok=tokens[t+1];
    while(prev&&prev.type==="comment"&&!keepComments)prev=tokens[tokens.indexOf(prev)-1];
    var text=tok.raw.replace(/\s+/g," ");
    if(text===" "){
      if(prev&&nextTok&&!isBlock(prev)&&!isBlock(nextTok))out+=" ";
      continue;
    }
    if(!prev||isBlock(prev))text=text.replace(/^ /,"");
    if(!nextTok||isBlock(nextTok))text=text.replace(/ $/,"");
    out+=text;
  }
  return out.trim();
}
BUILDERS["html-minify"]=function(body){
  ioPanel(body,"in","<!-- comment -->\n<div>\n  <p>Hello</p>\n</div>","out",
   '<button class="btn" id="run" type="button">Minify HTML</button><label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="keepc" /> Keep comments</label>');
  $("#run",body).onclick=function(){
    var min=bdHtmlMinify($("#in").value,$("#keepc").checked);
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters");
  };
};
