/* developertools.cloud tool builder: js-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function jsBeautify(src){
  var out=[],indent=0,line="",i=0,inStr=null,inLine=false,inBlock=false;
  /* Track the previous significant token so a regex literal (whose
     braces/semicolons must not be treated as code, e.g. /a{2,3}/) can
     be told apart from a division operator. */
  var prevSig="",prevWord="",curWord="",wordPrev="";
  function note(c){
    if(/[A-Za-z0-9_$]/.test(c)){if(!curWord)wordPrev=prevSig;curWord+=c;prevWord=curWord;prevSig=c}
    else if(/\s/.test(c)){curWord=""}
    else{prevSig=c;prevWord="";curWord=""}
  }
  function regexAllowed(){
    if(prevWord)return wordPrev!=="."&&/^(return|typeof|case|in|of|new|delete|void|instanceof|do|else|throw|yield|await)$/.test(prevWord);
    if(prevSig===""||"(,=:[!&|?{};+-*%<>^~".indexOf(prevSig)>-1)return true;
    return false;
  }
  function push(){var t=line.trim(); if(t)out.push("  ".repeat(Math.max(0,indent-(t.charAt(0)==="}"?1:0)))+t); line=""}
  while(i<src.length){
    var c=src[i],two=src.substr(i,2);
    if(inLine){line+=c; if(c==="\n"){inLine=false;push()} i++; continue}
    if(inBlock){line+=c; if(two==="*/"){line+="/";i+=2;inBlock=false} else i++; continue}
    if(inStr){line+=c; if(c==="\\"){line+=src[i+1]||"";i+=2;continue} if(c===inStr){inStr=null;prevSig=c;prevWord="";curWord=""} i++; continue}
    if(two==="//"){inLine=true;line+=c;i++;continue}
    if(two==="/*"){inBlock=true;line+=c;i++;continue}
    if(c==='"'||c==="'"||c==="`"){inStr=c;line+=c;i++;continue}
    if(c==="/"&&regexAllowed()){
      /* Copy the whole regex literal (character classes included)
         verbatim so its braces never affect indentation. */
      var inClass=false;
      line+=c;i++;
      while(i<src.length){
        var rc=src[i];line+=rc;i++;
        if(rc==="\\"){line+=src[i]||"";i++;continue}
        if(rc==="\n")break;
        if(rc==="[")inClass=true;
        else if(rc==="]")inClass=false;
        else if(rc==="/"&&!inClass)break;
      }
      while(i<src.length&&/[a-z]/i.test(src[i])){line+=src[i];i++}
      prevSig="0";prevWord="";curWord="";
      continue;
    }
    if(c==="{"){line+=c;push();indent++;note(c);i++;continue}
    if(c==="}"){push();indent=Math.max(0,indent-1);line+="}";note(c);i++;
      if(src[i]===";"||src[i]===","){line+=src[i];note(src[i]);i++} push(); continue}
    if(c===";"){line+=c;push();note(c);i++;continue}
    if(c==="\n"){push();note(c);i++;continue}
    line+=c;note(c);i++;
  }
  push();
  return out.join("\n").replace(/\n{2,}/g,"\n");
}
function jsSyntaxCheck(src){
  var i=0,n=src.length,stack=[],clean="",prevSig="",prevWord="",curWord="";
  function errAt(msg,pos){return msg+" (line "+src.slice(0,pos).split("\n").length+")"}
  function regexAllowed(){
    if(prevWord&&/^(return|typeof|case|in|of|new|delete|void|instanceof|do|else|throw|yield|await)$/.test(prevWord)){
      return !/\.\s*[A-Za-z_$][\w$]*$/.test(clean.replace(/\s+$/,""));
    }
    if(prevSig===""||"(,=:[!&|?{};+-*%<>^~".indexOf(prevSig)>-1){
      var tail=clean.replace(/\s+$/,"");
      if(/\++$/.test(tail)&&tail.slice(-2)==="++")return false;
      if(tail.slice(-2)==="--")return false;
      return true;
    }
    return false;
  }
  while(i<n){
    var c=src[i],two=src.substr(i,2);
    if(stack.length&&stack[stack.length-1]==="`"){
      if(c==="\\"){clean+="  ";i+=2;continue}
      if(c==="`"){clean+="`";stack.pop();i++;prevSig="`";prevWord="";curWord="";continue}
      if(c==="$"&&src[i+1]==="{"){clean+="${";stack.push("${");i+=2;prevSig="{";prevWord="";curWord="";continue}
      clean+=c==="\n"?"\n":" ";i++;continue;
    }
    if(two==="//"){while(i<n&&src[i]!=="\n"){clean+=" ";i++}continue}
    if(two==="/*"){var cstart=i;clean+="  ";i+=2;var cclosed=false;
      while(i<n){if(src.substr(i,2)==="*/"){clean+="  ";i+=2;cclosed=true;break}
        clean+=src[i]==="\n"?"\n":" ";i++}
      if(!cclosed)return errAt("Unclosed /* comment",cstart);continue}
    if(c==='"'||c==="'"){var q=c,sstart=i;clean+=q;i++;var sok=false;
      while(i<n){var ch=src[i];
        if(ch==="\\"){clean+="  ";i+=2;continue}
        if(ch==="\n")break;
        clean+=" ";i++;if(ch===q){sok=true;break}}
      if(!sok)return errAt("Unclosed string",sstart);
      clean+=q;prevSig=q;prevWord="";curWord="";continue}
    if(c==="`"){clean+="`";stack.push("`");i++;continue}
    if(c==="/"&&regexAllowed()){
      var rstart=i;clean+="0";i++;var inClass=false,rok=false;
      while(i<n){var rc=src[i];
        if(rc==="\\"){clean+="  ";i+=2;continue}
        if(rc==="\n")break;
        clean+=" ";i++;
        if(rc==="[")inClass=true;else if(rc==="]")inClass=false;
        else if(rc==="/"&&!inClass){rok=true;break}}
      if(!rok)return errAt("Unclosed regex",rstart);
      while(i<n&&/[a-z]/i.test(src[i])){clean+=" ";i++}
      prevSig="0";prevWord="";curWord="";continue}
    if(c==="("||c==="["||c==="{"){stack.push(c);clean+=c;i++;prevSig=c;prevWord="";curWord="";continue}
    if(c===")"||c==="]"||c==="}"){
      var top=stack.length?stack[stack.length-1]:null;
      var want=c===")"?"(":c==="]"?"[":"{";
      if(c==="}"&&top==="${"){stack.pop();clean+=c;i++;prevSig="}";prevWord="";curWord="";continue}
      if(top!==want)return errAt("Mismatched closing bracket: "+c,i);
      stack.pop();clean+=c;i++;prevSig=c;prevWord="";curWord="";continue}
    clean+=c;i++;
    if(/[A-Za-z0-9_$]/.test(c)){curWord+=c;prevWord=curWord;prevSig=c}
    else if(/\s/.test(c)){curWord=""}
    else{prevSig=c;prevWord="";curWord=""}
  }
  if(stack.length){
    var unclosed=stack[stack.length-1];
    if(unclosed==="`")return "Unclosed template literal";
    return "Unclosed bracket: "+(unclosed==="${"?"${":unclosed);
  }
  var patterns=[
    [/(^|[^\w$.])const\s+[A-Za-z_$][\w$]*\s*;/,"const declaration without an initializer"],
    [/(^|[^\w$.])(var|let|const)\s*(?=[=;,)\]}])/,"Incomplete variable declaration"],
    [/(^|[^\w$.])(var|let|const)\s+\d/,"Variable name starts with a digit"],
    [/(^|[^\w$.])(if|while|for|switch)\s*\{/,"Control statement without condition parentheses (...)"],
    [/(^|[^\w$.])(if|while|for|switch)\s+[A-Za-z_$][\w$]*\s*\{/,"Control statement without condition parentheses (...)"],
    [/(^|[^\w$.])function\s*\*?\s*(?:[A-Za-z_$][\w$]*)?\s*\{/,"Function without a parameter list (...)"],
    [/=\s*[;}\)\]]/,"Missing value after ="],
    [/=>\s*[;}\)\],]/,"Missing arrow-function body after =>"],
    [/:\s*[)\]]/,"Missing value after :"]
  ];
  for(var p=0;p<patterns.length;p++){
    var m=patterns[p][0].exec(clean);
    if(m)return errAt(patterns[p][1],m.index);
  }
  var opRe=/([+\-*\/%<>])\s+([*\/%])/g,om;
  while((om=opRe.exec(clean))!==null){
    if((om[1]==="+"||om[1]==="-")&&clean[om.index-1]===om[1])continue; /* a++ / 2 is division */
    return errAt("Operator with no value after it",om.index);
  }
  var colonRe=/:\s*}/g,cm;
  while((cm=colonRe.exec(clean))!==null){
    var before=clean.slice(Math.max(0,cm.index-60),cm.index).replace(/\s+$/,"");
    if(!/\b(case\s+[^:;{}]*|default)$/.test(before))
      return errAt("Missing value after :",cm.index);
  }
  return null;
}
BUILDERS["js-format"]=function(body){
  ioPanel(body,"in","function add(a,b){return a+b;} if(add(1,2)>2){console.log('big');}","out",
   '<button class="btn" id="run" type="button">Format</button>');
  $("#run",body).onclick=function(){
    var src=$("#in").value; var synErr=jsSyntaxCheck(src);
    if(synErr){$("#st").innerHTML=statusBox("err","Invalid JavaScript code: "+synErr);setOut("out","");return}
    setOut("out",jsBeautify(src)); $("#st").innerHTML=statusBox("ok","Formatted ✓ (lightweight built-in formatter — for full formatting use Prettier)")
  };
};
