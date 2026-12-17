/* developertools.cloud tool builder: js-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
/* Token-aware minification: string, template-literal and regex contents
   are preserved verbatim, comments are removed, and whitespace is only
   dropped where it cannot merge two tokens into a different one
   ("5 - -3" must not become "5--3", "a / /re/" must not start a
   comment). A newline is kept where the original had one and automatic
   semicolon insertion could depend on it (e.g. after "return"). */
function bdJsMinify(src){
  var KEYWORDS={return:1,typeof:1,case:1,in:1,of:1,new:1,delete:1,void:1,
    instanceof:1,do:1,else:1,throw:1,yield:1,await:1};
  function scanString(i){
    var q=src[i];i++;
    while(i<src.length){
      if(src[i]==="\\"){i+=2;continue}
      if(src[i]===q)return i+1;
      if(src[i]==="\n")return i;
      i++;
    }
    return i;
  }
  function scanTemplate(i){
    i++; /* opening backtick */
    while(i<src.length){
      if(src[i]==="\\"){i+=2;continue}
      if(src[i]==="`")return i+1;
      if(src[i]==="$"&&src[i+1]==="{"){
        i+=2;var depth=1;
        while(i<src.length&&depth>0){
          var c=src[i];
          if(c==='"'||c==="'"){i=scanString(i);continue}
          if(c==="`"){i=scanTemplate(i);continue}
          if(c==="/"&&src[i+1]==="/"){while(i<src.length&&src[i]!=="\n")i++;continue}
          if(c==="/"&&src[i+1]==="*"){i+=2;while(i<src.length&&src.substr(i,2)!=="*/")i++;i+=2;continue}
          if(c==="{")depth++;
          else if(c==="}")depth--;
          i++;
        }
        continue;
      }
      i++;
    }
    return i;
  }
  function scanRegex(i){
    i++;var inClass=false;
    while(i<src.length){
      var c=src[i];
      if(c==="\\"){i+=2;continue}
      if(c==="\n")return i;
      if(c==="[")inClass=true;
      else if(c==="]")inClass=false;
      else if(c==="/"&&!inClass){
        i++;
        while(i<src.length&&/[a-z]/i.test(src[i]))i++;
        return i;
      }
      i++;
    }
    return i;
  }
  var tokens=[]; /* {text, kind, newlineBefore} */
  var i=0,pendingNewline=false,pendingSpace=false;
  function regexAllowed(){
    var prev=tokens[tokens.length-1];
    if(!prev)return true;
    if(prev.kind==="word")return !!KEYWORDS[prev.text]&&
      !(tokens[tokens.length-2]&&tokens[tokens.length-2].text===".");
    if(prev.kind!=="punct")return false;
    return !(prev.text===")"||prev.text==="]"||prev.text==="}"||
             prev.text==="++"||prev.text==="--");
  }
  function push(text,kind){
    tokens.push({text:text,kind:kind,newline:pendingNewline,space:pendingSpace});
    pendingNewline=false;pendingSpace=false;
  }
  while(i<src.length){
    var c=src[i],two=src.substr(i,2);
    if(/\s/.test(c)){
      if(c==="\n"||c==="\r")pendingNewline=true;else pendingSpace=true;
      i++;continue;
    }
    if(two==="//"){while(i<src.length&&src[i]!=="\n")i++;pendingSpace=true;continue}
    if(two==="/*"){
      var end=src.indexOf("*/",i+2);
      var comment=src.slice(i,end<0?src.length:end+2);
      if(/\n/.test(comment))pendingNewline=true;else pendingSpace=true;
      i=end<0?src.length:end+2;continue;
    }
    if(c==='"'||c==="'"){var e1=scanString(i);push(src.slice(i,e1),"string");i=e1;continue}
    if(c==="`"){var e2=scanTemplate(i);push(src.slice(i,e2),"string");i=e2;continue}
    if(c==="/"&&regexAllowed()){var e3=scanRegex(i);push(src.slice(i,e3),"regex");i=e3;continue}
    if(/[A-Za-z_$]/.test(c)){
      var j=i;while(j<src.length&&/[A-Za-z0-9_$]/.test(src[j]))j++;
      push(src.slice(i,j),"word");i=j;continue;
    }
    if(/[0-9]/.test(c)||(c==="."&&/[0-9]/.test(src[i+1]||""))){
      var k=i;
      while(k<src.length&&/[A-Za-z0-9_.$]/.test(src[k])){
        /* stop before a member-access dot that is not part of the number */
        if(src[k]==="."&&!/[0-9]/.test(src[k+1]||"")&&!/^0[xXbBoO]/.test(src.slice(i,k)))break;
        k++;
      }
      push(src.slice(i,k),"number");i=k;continue;
    }
    var three=src.substr(i,3);
    if(three==="==="||three==="!=="||three==="**="||three==="<<="||three===">>="||
       three==="&&="||three==="||="||three==="??="||three==="..."||three===">>>"){
      push(three,"punct");i+=3;continue;
    }
    if(["==","!=","<=",">=","&&","||","??","?.","++","--","+=","-=","*=","/=","%=",
        "**","<<",">>","=>","&=","|=","^="].indexOf(two)>-1){
      push(two,"punct");i+=2;continue;
    }
    push(c,"punct");i++;
  }
  function needsSpace(prev,next){
    var a=prev.text.charAt(prev.text.length-1),b=next.text.charAt(0);
    if(/[\w$]/.test(a)&&/[\w$]/.test(b))return true;
    if((a==="+"&&b==="+")||(a==="-"&&b==="-"))return true;   /* 5 - -3, a + ++b */
    if(a==="/"&&(b==="/"||b==="*"))return true;               /* would start a comment */
    if(prev.kind==="number"&&b===".")return true;             /* 1 .toString() */
    if(a==="<"&&b==="!"&&next.text==="!--")return true;
    return false;
  }
  var out="";
  for(var t=0;t<tokens.length;t++){
    var tok=tokens[t],prev=tokens[t-1];
    if(prev){
      if(tok.newline&&prev.text!==";"&&prev.text!=="{"&&
         tok.text!=="}"&&tok.text!==";"&&tok.text!==","&&
         tok.text!==")"&&tok.text!=="]"&&tok.text!=="."){
        out+="\n"; /* ASI may depend on this newline */
      }else if(needsSpace(prev,tok)){
        out+=" ";
      }
    }
    out+=tok.text;
  }
  return out.trim();
}
BUILDERS["js-minify"]=function(body){
  ioPanel(body,"in","// comment\nfunction add(a, b) {\n  return a + b;\n}","out",
   '<button class="btn" id="run" type="button">Minify</button>');
  $("#run",body).onclick=function(){
    var min=bdJsMinify($("#in").value);
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters (saved "+Math.max(0,Math.round((1-min.length/Math.max(1,$("#in").value.length))*100))+"%) — safe minification, no variable renaming");
  };
};
