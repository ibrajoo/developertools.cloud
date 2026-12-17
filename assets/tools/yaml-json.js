/* developertools.cloud tool builder: yaml-json (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["yaml-json"]=function(body){
  ioPanel(body,"in","name: app\nports:\n  - 80\n  - 443\ndebug: true","out",
   '<button class="btn" id="run" type="button">Convert to JSON</button>');
  $("#run",body).onclick=function(){
    var txt=$("#in").value;
    if(!txt.trim()){$("#st").innerHTML=statusBox("err","Enter YAML first — the input is empty.");setOut("out","");return}
    if(!libGate("yaml",$("#run",body),$("#st",body)))return;
    try{var v=jsyaml.load(txt); setOut("out",JSON.stringify(v,null,2)); $("#st").innerHTML=statusBox("ok","Converted ✓")}
    catch(e){$("#st").innerHTML=statusBox("err","That is not valid YAML — check the indentation and that keys end with a colon."); setOut("out","")}
  };
};
