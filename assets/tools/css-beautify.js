/* developertools.cloud tool builder: css-beautify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function cssCollapseWs(s){
  var parts=[],i=0,out="";
  while(i<s.length){
    var c=s[i];
    if(c==='"'||c==="'"){
      var j=i+1;while(j<s.length){if(s[j]==="\\")j+=2;else if(s[j]===c){j++;break}else j++}
      out+=s.slice(i,j);i=j;
    }else if(/url\(/i.test(s.slice(i,i+4))&&(i===0||!/[\w-]/.test(s[i-1]))){
      var d=0,k=i+3;
      while(k<s.length){var ch=s[k];
        if(ch==='"'||ch==="'"){var q=ch;k++;while(k<s.length&&s[k]!==q){if(s[k]==="\\")k++;k++}}
        else if(ch==="(")d++;
        else if(ch===")"){d--;if(d===0){k++;break}}
        k++}
      out+=s.slice(i,k);i=k;
    }else if(/\s/.test(c)){out+=" ";while(i<s.length&&/\s/.test(s[i]))i++}
    else{out+=c;i++}
  }
  return out.trim();
}
function cssNormalizeSelector(s){
  s=cssCollapseWs(s);
  s=s.replace(/\s*,\s*/g,", ");
  var out="",depth=0;
  for(var i=0;i<s.length;i++){
    var c=s[i];
    if(c==="(")depth++;else if(c===")")depth--;
    if(c===":"&&depth>0){
      out=out.replace(/\s+$/,"")+": ";
      while(i+1<s.length&&s[i+1]===" ")i++;
    }else out+=c;
  }
  return out.replace(/\(\s+/g,"(").replace(/\s+\)/g,")").trim();
}
function cssFormatDecl(buf){
  var depth=0;
  for(var i=0;i<buf.length;i++){
    var c=buf[i];
    if(c==='"'||c==="'"){var q=c;i++;while(i<buf.length&&buf[i]!==q){if(buf[i]==="\\")i++;i++}continue}
    if(c==="("||c==="[")depth++;else if(c===")"||c==="]")depth--;
    else if(c===":"&&depth===0){
      var prop=buf.slice(0,i).trim(),val=cssCollapseWs(buf.slice(i+1));
      return prop+": "+val+";";
    }
  }
  return cssCollapseWs(buf)+";";
}
function cssBeautify(src,unit,blankBetween){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var lines=[],buf="",depth=0,line=1,i=0,lastTopClose=false;
  function emit(level,text){
    if(level===0&&blankBetween&&lastTopClose&&lines.length&&lines[lines.length-1]!=="")lines.push("");
    lines.push(unit.repeat(level)+text);
    lastTopClose=false;
  }
  function flushStatement(){
    var s=buf.trim();buf="";
    if(!s)return;
    if(depth===0)emit(0,cssNormalizeSelector(s)+";");
    else emit(depth,cssFormatDecl(s));
  }
  while(i<src.length){
    var c=src[i];
    if(c==="\n"){line++;buf+=c;i++;continue}
    if(c==="/"&&src[i+1]==="*"){
      var end=src.indexOf("*/",i+2),comment;
      if(end===-1){comment=src.slice(i);i=src.length}
      else{comment=src.slice(i,end+2);i=end+2}
      line+=(comment.match(/\n/g)||[]).length;
      if(buf.trim())buf+=" "+comment+" ";
      else emit(depth,comment);
      continue;
    }
    if(c==='"'||c==="'"){
      var j=i+1;
      while(j<src.length){if(src[j]==="\\")j+=2;else if(src[j]===c){j++;break}else{if(src[j]==="\n")line++;j++}}
      buf+=src.slice(i,j);i=j;continue;
    }
    if(/url\(/i.test(src.slice(i,i+4))&&(i===0||!/[\w-]/.test(src[i-1]))){
      var d=0,k=i+3;
      while(k<src.length){var ch=src[k];
        if(ch==="\n")line++;
        if(ch==='"'||ch==="'"){var q=ch;k++;while(k<src.length&&src[k]!==q){if(src[k]==="\\")k++;if(src[k]==="\n")line++;k++}}
        else if(ch==="(")d++;
        else if(ch===")"){d--;if(d===0){k++;break}}
        k++}
      buf+=src.slice(i,k);i=k;continue;
    }
    if(c==="{"){
      var sel=cssNormalizeSelector(buf);buf="";
      emit(depth,(sel?sel+" ":"")+"{");
      depth++;i++;continue;
    }
    if(c==="}"){
      if(depth===0)return{error:"Unbalanced CSS: unexpected closing brace '}' at line "+line+"."};
      if(buf.trim())emit(depth,cssFormatDecl(buf));
      buf="";depth--;
      lines.push(unit.repeat(depth)+"}");
      lastTopClose=(depth===0);
      i++;continue;
    }
    if(c===";"){
      /* semicolons inside parentheses are not separators */
      var open=0;for(var p=0;p<buf.length;p++){if(buf[p]==="(")open++;else if(buf[p]===")")open--}
      if(open>0){buf+=c;i++;continue}
      flushStatement();i++;continue;
    }
    buf+=c;i++;
  }
  if(depth>0)return{error:"Unbalanced CSS: "+depth+" unclosed '{' brace(s)."};
  if(buf.trim())emit(0,cssNormalizeSelector(buf));
  return{out:lines.join("\n")};
}
function cssMinify(src){
  /* Strings and url(...) are kept verbatim, comments are removed only
     outside them, spaces around "+" are kept (calc() requires them), and
     spaces around ":" are only removed inside a declaration block so a
     descendant selector such as "a :hover" is not rewritten to "a:hover". */
  var atoms=[],s="",i=0;
  src=src.replace(/[\u0001\u0002]/g," ");
  while(i<src.length){
    var c=src[i];
    if(c==="/"&&src[i+1]==="*"){
      var end=src.indexOf("*/",i+2);
      s+=" ";i=end===-1?src.length:end+2;
    }else if(c==='"'||c==="'"){
      var j=i+1;
      while(j<src.length){if(src[j]==="\\")j+=2;else if(src[j]===c){j++;break}else j++}
      atoms.push(src.slice(i,j));s+="\u0001"+(atoms.length-1)+"\u0002";i=j;
    }else if(/url\(/i.test(src.slice(i,i+4))&&(i===0||!/[\w-]/.test(src[i-1]))){
      var d=0,k=i+3;
      while(k<src.length){var ch=src[k];
        if(ch==='"'||ch==="'"){var q=ch;k++;while(k<src.length&&src[k]!==q){if(src[k]==="\\")k++;k++}}
        else if(ch==="(")d++;
        else if(ch===")"){d--;if(d===0){k++;break}}
        k++}
      atoms.push(src.slice(i,k));s+="\u0001"+(atoms.length-1)+"\u0002";i=k;
    }else{s+=c;i++}
  }
  s=s.replace(/\s+/g," ");
  var out="",depth=0;
  for(var p=0;p<s.length;p++){
    var ch2=s[p];
    if(ch2===" "){
      var prev=out.charAt(out.length-1),next=s.charAt(p+1);
      if(!prev||!next)continue;
      if("{};,>~".indexOf(prev)>-1||"{};,>~".indexOf(next)>-1)continue;
      if(depth>0&&(prev===":"||next===":"))continue;
      out+=" ";
    }else{
      if(ch2==="{")depth++;
      else if(ch2==="}")depth=Math.max(0,depth-1);
      out+=ch2;
    }
  }
  out=out.replace(/;}/g,"}").trim();
  return out.replace(/\u0001(\d+)\u0002/g,function(_,idx){return atoms[Number(idx)]});
}
BUILDERS["css-beautify"]=function(body){
  ioPanel(body,"in",".card{color:#333;margin:0 auto}.card h1{font-size:2rem;color:#111}","out",
   '<button class="btn" id="run" type="button">Format CSS</button>'+bbIndentSelect()+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="blank" checked> Blank line between rules</label>'+
   ''+
   '<button class="btn secondary" id="min" type="button">Minify to one line</button>');
  bbNote(body,"Lightweight built-in formatter — it lays out selectors, declarations and at-rules one per line. It is not Prettier and does not sort properties, resolve variables, or validate selectors.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some CSS to format.");return}
    var r=cssBeautify(src,bbIndent($("#ind",body).value),$("#blank",body).checked);
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Formatted ✓");
  };
  $("#min",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some CSS to format.");return}
    setOut("out",cssMinify(src));$("#st",body).innerHTML=statusBox("ok","Minified ✓");
  };
};

/* ----- 43. Markdown to HTML ----- */
