/* developertools.cloud tool builder: html-minify (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["html-minify"]=function(body){
  ioPanel(body,"in","<!-- comment -->\n<div>\n  <p>Hello</p>\n</div>","out",
   '<button class="btn" id="run" type="button">Minify HTML</button><label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="keepc" /> Keep comments</label>');
  $("#run",body).onclick=function(){
    var h=$("#in").value;
    if(!$("#keepc").checked)h=h.replace(/<!--[\s\S]*?-->/g,"");
    var min=h.replace(/>\s+</g,"><").replace(/\s{2,}/g," ").trim();
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters");
  };
};
;
"use strict";
