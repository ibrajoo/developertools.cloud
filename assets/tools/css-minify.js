/* developertools.cloud tool builder: css-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["css-minify"]=function(body){
  ioPanel(body,"in","/* header */\n.card {\n  color: #333;\n  margin: 0 auto;\n}","out",
   '<button class="btn" id="run" type="button">Minify CSS</button>');
  /* Minify without changing meaning: strings and url(...) are kept verbatim,
     comments are removed only outside them, and spaces around "+" are kept
     (calc() requires whitespace around + and -). Spaces around ":" are only
     removed inside a declaration block, so a descendant selector such as
     "a :hover" is not rewritten to "a:hover". */
  function minifyCss(src){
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
  $("#run",body).onclick=function(){
    var min=minifyCss($("#in").value);
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters");
  };
};
