/* developertools.cloud tool builder: json-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-format"]=function(body){
  ioPanel(body,"in",'{"name":"example","items":[1,2,3]}',"out",
   '<button class="btn" id="run" type="button">Format & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2">2</option><option value="4">4</option><option value="tab">Tab</option></select></label>'+
   '');
  body.insertAdjacentHTML("beforeend",'<p class="note">Input limit: '+fmtCount(SIZE_LIMITS.json)+' characters. Numbers beyond the exact integer range, duplicate keys, and out-of-range values are flagged instead of being changed silently.</p>');
  $("#run",body).onclick=function(){
    var text=$("#in").value;
    var tooBig=sizeError(text,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr(text);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets"+(r.line?" near line "+r.line+", column "+r.col:"")+".");setOut("out","");return}
    var ind=$("#ind").value==="tab"?"\t":parseInt($("#ind").value,10);
    var formatted;
    try{formatted=JSON.stringify(r.value,null,ind)}
    catch(e){$("#st").innerHTML=statusBox("err","The JSON is valid but too deeply nested to format in the browser.");setOut("out","");return}
    setOut("out",formatted);
    var warn=jsonWarningText(text);
    $("#st").innerHTML=warn?statusBox("warn","Valid JSON, but formatting changes it. "+warn)
      :statusBox("ok","Valid JSON ✓");
  };
};
