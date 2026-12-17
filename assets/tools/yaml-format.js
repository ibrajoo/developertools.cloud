/* developertools.cloud tool builder: yaml-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["yaml-format"]=function(body){
  ioPanel(body,"in","title: Example\nowner:\n  name: Ada\n  age: 36\nports:\n  - 8000\n  - 8001\ndebug: true\ntags:\n  - a\n  - b","out",
   '<button class="btn" id="run" type="button">Format & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2">2</option><option value="4">4</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .yaml</button>');
  body.insertAdjacentHTML("beforeend",bdNote("Re-serializing drops comments and anchors — the output is the parsed data written back as YAML, not your original text. Formatting is parse + dump with js-yaml (2- or 4-space indent)."));
  $("#run",body).onclick=function(){
    if(!libGate("yaml",this,$("#st",body)))return;
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter YAML first — the input is empty.");setOut("out","");return}
    var value;
    var hasContent=input.split("\n").some(function(l){var t=l.trim();return t&&t.charAt(0)!=="#"});
    try{value=jsyaml.load(input)}
    catch(e){
      $("#st",body).innerHTML=statusBox("err","That is not valid YAML — check the indentation and that keys end with a colon.");
      setOut("out","");return;
    }
    if(value===undefined||!hasContent){
      setOut("out","");
      $("#st",body).innerHTML=statusBox("ok","Valid YAML ✓ — the document is empty (only comments).");
      return;
    }
    setOut("out",jsyaml.dump(value,{indent:parseInt($("#ind",body).value,10)}));
    $("#st",body).innerHTML=statusBox("ok","Valid YAML ✓ — formatted.");
  };
  $("#dl",body).onclick=function(){download("output.yaml",$("#out",body).textContent,"text/plain")};
};

/* ----- 89. Chmod Calculator ----- */
