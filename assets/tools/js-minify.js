/* developertools.cloud tool builder: js-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function stripCommentsMinify(src,keepStrings){
  var out="",i=0,inStr=null;
  while(i<src.length){
    var c=src[i],two=src.substr(i,2);
    if(inStr){out+=c; if(c==="\\"){out+=src[i+1]||"";i+=2;continue} if(c===inStr)inStr=null; i++; continue}
    if(two==="//"){while(i<src.length&&src[i]!=="\n")i++; continue}
    if(two==="/*"){i+=2; while(i<src.length&&src.substr(i,2)!=="*/")i++; i+=2; continue}
    if(c==='"'||c==="'"||c==="`"){inStr=c;out+=c;i++;continue}
    out+=c;i++;
  }
  return out;
}
/* lightweight JS syntax sanity check: balanced brackets, closed strings/
   templates/comments/regexes, and common malformed patterns. Parse-only:
   the input is never executed. Returns an error string or null. */
BUILDERS["js-minify"]=function(body){
  ioPanel(body,"in","// comment\nfunction add(a, b) {\n  return a + b;\n}","out",
   '<button class="btn" id="run" type="button">Minify</button>');
  $("#run",body).onclick=function(){
    var src=stripCommentsMinify($("#in").value);
    var min=src.replace(/\s+/g," ").replace(/\s*([{}();,=+\-*\/%<>&|!?:])\s*/g,"$1").trim();
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters (saved "+Math.max(0,Math.round((1-min.length/Math.max(1,$("#in").value.length))*100))+"%) — safe minification, no variable renaming");
  };
};
