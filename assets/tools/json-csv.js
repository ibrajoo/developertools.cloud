/* developertools.cloud tool builder: json-csv (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-csv"]=function(body){
  ioPanel(body,"in",'[{"name":"Ali","age":30},{"name":"Sara","age":25}]',"out",
   '<button class="btn" id="run" type="button">Convert to CSV</button><button class="btn secondary" id="dl" type="button">Download .csv</button>');
  $("#run",body).onclick=function(){
    function fail(msg){$("#st").innerHTML=statusBox("err",msg);setOut("out","")}
    try{
      var text=$("#in").value;
      var tooBig=sizeError(text,SIZE_LIMITS.json,"The JSON input");
      if(tooBig){fail(tooBig);return}
      var r=parseJsonErr(text);
      if(!r.ok){fail("That is not valid JSON — check for missing quotes, commas, or brackets.");return}
      if(r.value===null){fail("JSON null has no rows to convert — provide an array of objects, for example [{\"name\":\"Ali\"}].");return}
      var arr=Array.isArray(r.value)?r.value:[r.value];
      if(!arr.length){fail("The array is empty — provide an array with at least one object.");return}
      for(var i=0;i<arr.length;i++){
        if(arr[i]===null||typeof arr[i]!=="object"||Array.isArray(arr[i])){
          fail("Row "+(i+1)+" is "+(arr[i]===null?"null":Array.isArray(arr[i])?"an array":"a "+typeof arr[i])+
            ", not an object — every row must be an object like {\"name\":\"Ali\"}.");
          return;
        }
      }
      var keys=[]; arr.forEach(function(o){Object.keys(o).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k)})});
      if(!keys.length){fail("The objects have no keys, so there are no columns to write.");return}
      var rows=[keys]; arr.forEach(function(o){rows.push(keys.map(function(k){var v=o[k];return v!==null&&typeof v==="object"?JSON.stringify(v):v}))});
      /* Local CSV writer: fields containing a carriage return must be
         quoted too, or parsers split the row at the CR. */
      setOut("out",rows.map(function(r){return r.map(function(v){
        v=v==null?"":String(v);
        return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
      }).join(",")}).join("\n"));
      var warn=jsonWarningText(text);
      var summary="Converted: "+arr.length+" rows, "+keys.length+" columns ✓";
      $("#st").innerHTML=warn?statusBox("warn",summary+" "+warn):statusBox("ok",summary);
    }catch(e){fail("That JSON could not be converted to CSV — check it is an array of flat objects and try again.")}
  };
  $("#dl",body).onclick=function(){var out=$("#out").textContent;
    if(!out){$("#st").innerHTML=statusBox("err","Nothing to download yet — convert some JSON first.");return}
    download("output.csv",out,"text/csv")};
};
