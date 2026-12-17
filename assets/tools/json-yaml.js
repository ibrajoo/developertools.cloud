/* developertools.cloud tool builder: json-yaml (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-yaml"]=function(body){
  ioPanel(body,"in",'{"name":"app","ports":[80,443],"debug":true}',"out",
   '<button class="btn" id="run" type="button">Convert to YAML</button><button class="btn secondary" id="dl" type="button">Download .yaml</button>');
  $("#run",body).onclick=function(){
    if(!libGate("yaml",this,$("#st",body)))return;
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr($("#in").value);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets.");setOut("out","");return}
    var y=jsyaml.dump(r.value,{indent:2});
    setOut("out",y); $("#st").innerHTML=statusBox("ok","Converted ✓");
  };
  $("#dl",body).onclick=function(){download("output.yaml",$("#out").textContent,"text/yaml")};
};
