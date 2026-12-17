/* developertools.cloud tool builder: json-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-minify"]=function(body){
  ioPanel(body,"in",'{\n  "a": 1,\n  "b": [1, 2]\n}',"out",
   '<button class="btn" id="run" type="button">Minify JSON</button>');
  $("#run",body).onclick=function(){
    var text=$("#in").value;
    var tooBig=sizeError(text,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr(text);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets.");setOut("out","");return}
    var min;
    try{min=JSON.stringify(r.value)}
    catch(e){$("#st").innerHTML=statusBox("err","The JSON is valid but too deeply nested to minify in the browser.");setOut("out","");return}
    setOut("out",min);
    var before=text.length;
    var summary="Minified: from "+before+" to "+min.length+" characters (saved "+Math.max(0,Math.round((1-min.length/Math.max(1,before))*100))+"%)";
    var warn=jsonWarningText(text);
    $("#st").innerHTML=warn?statusBox("warn",summary+". "+warn):statusBox("ok",summary);
  };
};
