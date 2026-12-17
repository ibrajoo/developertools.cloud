/* developertools.cloud tool builder: css-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["css-minify"]=function(body){
  ioPanel(body,"in","/* header */\n.card {\n  color: #333;\n  margin: 0 auto;\n}","out",
   '<button class="btn" id="run" type="button">Minify CSS</button>');
  $("#run",body).onclick=function(){
    var min=$("#in").value.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{}:;,>~+])\s*/g,"$1").replace(/;}/g,"}").trim();
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters");
  };
};
