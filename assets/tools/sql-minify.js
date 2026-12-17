/* developertools.cloud tool builder: sql-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var BA_SQL_KEYWORDS={};
("SELECT FROM WHERE GROUP BY ORDER HAVING LIMIT OFFSET JOIN LEFT RIGHT INNER OUTER FULL CROSS ON USING UNION ALL DISTINCT AS AND OR NOT IN IS NULL LIKE BETWEEN EXISTS CASE WHEN THEN ELSE END INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER ADD PRIMARY KEY FOREIGN REFERENCES INDEX ASC DESC")
 .split(" ").forEach(function(k){BA_SQL_KEYWORDS[k]=true});
function baSqlMinify(src,removeComments,uppercase){
  var out="",pendingSpace=false,i=0,n=src.length;
  function lineAt(pos){return src.slice(0,pos).split("\n").length}
  function emit(text){
    if(!text)return;
    if(pendingSpace&&out){
      var prev=out.charAt(out.length-1),next=text.charAt(0);
      if(prev!=="\n"&&prev!=="("&&",);".indexOf(next)===-1)out+=" ";
    }
    pendingSpace=false;
    out+=text;
  }
  while(i<n){
    var c=src[i];
    if(c===" "||c==="\t"||c==="\n"||c==="\r"||c==="\f"||c==="\v"){
      pendingSpace=true;i++;continue;
    }
    if(c==="'"||c==='"'||c==="`"){
      var start=i;i++;
      var closed=false;
      while(i<n){
        if(src[i]===c){
          if(src[i+1]===c){i+=2;continue}
          i++;closed=true;break;
        }
        i++;
      }
      if(!closed){
        if(c==="'")return {error:"Unterminated string literal — a single-quoted string starting at line "+lineAt(start)+" is never closed."};
        return {error:"Unterminated quoted identifier — a "+(c==='"'?"double-quoted":"backtick-quoted")+" identifier starting at line "+lineAt(start)+" is never closed."};
      }
      emit(src.slice(start,i));
      continue;
    }
    if(c==="-"&&src[i+1]==="-"&&(i+2>=n||/\s/.test(src[i+2]))||c==="#"){
      var eol=src.indexOf("\n",i);
      if(eol===-1)eol=n;
      if(removeComments)pendingSpace=true;
      else{
        emit(src.slice(i,eol));
        if(eol<n){out+="\n";pendingSpace=false}
      }
      i=eol;
      continue;
    }
    if(c==="/"&&src[i+1]==="*"){
      var startComment=i;
      var endComment=src.indexOf("*/",i+2);
      if(endComment===-1){
        return {error:"Unterminated block comment — a /* comment starting at line "+lineAt(startComment)+" is never closed."};
      }
      if(removeComments)pendingSpace=true;
      else emit(src.slice(i,endComment+2));
      i=endComment+2;
      continue;
    }
    if(/[A-Za-z_]/.test(c)){
      var wordStart=i;
      while(i<n&&/[A-Za-z0-9_$]/.test(src[i]))i++;
      var word=src.slice(wordStart,i);
      if(uppercase&&BA_SQL_KEYWORDS[word.toUpperCase()])word=word.toUpperCase();
      emit(word);
      continue;
    }
    emit(c);
    i++;
  }
  return {out:out.trim()};
}
BUILDERS["sql-minify"]=function(body){
  ioPanel(body,"in","SELECT  id,  name\nFROM    users\n-- active only\nWHERE   active = 1   AND   age > 18;","out",
   '<button class="btn" id="run" type="button">Minify SQL</button>'+
   '');
  baOptions(body,
   baCheckLine("comments","Remove comments",true)+
   baCheckLine("upper","Uppercase keywords (SELECT, FROM, WHERE, …)",false));
  baNote(body,"Lightweight built-in minifier — it collapses whitespace and (optionally) removes comments; it does not parse or reformat SQL like sql-formatter. String literals are never changed.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter SQL first — the input is empty."))return;
    var result=baSqlMinify(text,$("#comments",body).checked,$("#upper",body).checked);
    if(result.error){baErr(body,result.error);return}
    setOut("out",result.out);
    var saved=Math.max(0,Math.round((1-result.out.length/text.length)*100));
    var summary="Minified: from "+text.length+" to "+result.out.length+" characters (saved "+saved+"%)";
    if(!$("#comments",body).checked&&result.out.indexOf("\n")>-1){
      $("#st",body).innerHTML=statusBox("warn",summary+" — line comments were kept, so the output still has line breaks.");
    }else{
      $("#st",body).innerHTML=statusBox("ok",summary);
    }
  };
};

/* ----- 60. API Response Formatter ----- */
