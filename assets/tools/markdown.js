/* developertools.cloud tool builder: markdown (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["markdown"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Markdown</label><textarea id="in" spellcheck="false" style="min-height:220px"># Hello\n\nThis is **bold** and *italic* text.\n\n- Item one\n- Item two\n\n`code` and a [link](https://example.com)</textarea></div>'+
  '<div><label class="flabel">Live preview</label><div class="mdpreview" id="prev" style="min-height:220px"></div></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy HTML</button><button class="btn secondary" id="dl" type="button">Download HTML</button></div><div id="st"></div>'+
  '<p class="note">Input limit: '+fmtCount(SIZE_LIMITS.markdown)+' characters. The preview updates shortly after you stop typing.</p>';
  function render(){
    var src=$("#in").value;
    var tooBig=sizeError(src,SIZE_LIMITS.markdown,"The Markdown input");
    if(tooBig){$("#prev").innerHTML="";$("#prev").dataset.html="";
      $("#st").innerHTML=statusBox("err",tooBig);return}
    $("#st").innerHTML="";
    var html=(window.marked&&marked.parse)?marked.parse(src):mdFallback(src);
    var clean=(window.DOMPurify&&DOMPurify.sanitize)?DOMPurify.sanitize(html,{FORBID_TAGS:["img"]}):"";
    $("#prev").innerHTML=clean; $("#prev").dataset.html=clean;
  }
  $("#in",body).addEventListener("input",debounce(render,200)); render();
  $("#cp",body).onclick=function(e){copyText($("#prev").dataset.html||"",e.target)};
  $("#dl",body).onclick=function(){download("output.html",$("#prev").dataset.html||"","text/html")};
};
