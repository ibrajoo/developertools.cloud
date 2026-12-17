/* developertools.cloud tool builder: html-sanitize (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["html-sanitize"]=function(body){
  ioPanel(body,"in",'<p>Hello <a href="https://example.com" onclick="steal()">world</a></p><\script>ale'+'rt(1)<\/script><img src="x" onerror="ale'+'rt(2)">',"out",
   '<button class="btn" id="run" type="button">Sanitize HTML</button>'+
   '<label class="shrink" style="flex:0 1 auto">Profile <select id="profile" style="width:auto;display:inline-block"><option value="default" selected>Default (DOMPurify allowlist)</option><option value="strict">Strict (text formatting only)</option><option value="text">Text only (strip all tags)</option></select></label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="allowLinks" checked> Allow links</label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="allowImages" checked> Allow images</label>'+
   '');
  body.insertAdjacentHTML("beforeend",'<label class="flabel">Sanitized preview</label><div class="mdpreview" id="safePrev"></div>');
  bbNote(body,"Sanitized with DOMPurify 3.5.1 (Apache-2.0). This is a client-side helper — it is not a substitute for server-side sanitization of untrusted content.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){
      $("#safePrev",body).innerHTML="";
      bbErr(body,"Please enter some HTML to sanitize.");return;
    }
    if(!(window.DOMPurify&&DOMPurify.sanitize)){
      $("#safePrev",body).innerHTML="";
      bbErr(body,"Sanitizer library failed to load. Please reload the page.");return;
    }
    var profile=$("#profile",body).value,config=null;
    if(profile==="strict"){
      var tags=["b","i","em","strong","a","p","ul","ol","li","br","code","pre","blockquote","h1","h2","h3","h4","h5","h6"];
      if(!$("#allowLinks",body).checked)tags=tags.filter(function(t){return t!=="a"});
      config={ALLOWED_TAGS:tags,ALLOWED_ATTR:["href","title"]};
    }else if(profile==="text"){
      config={ALLOWED_TAGS:[],ALLOWED_ATTR:[]};
    }else{
      var forbid=[];
      if(!$("#allowLinks",body).checked)forbid.push("a");
      if(!$("#allowImages",body).checked)forbid.push("img");
      if(forbid.length)config={FORBID_TAGS:forbid};
    }
    var clean=config?DOMPurify.sanitize(src,config):DOMPurify.sanitize(src);
    setOut("out",clean);
    $("#safePrev",body).innerHTML=clean;
    if(!clean.trim()){
      $("#st",body).innerHTML='<div class="status show ok">Sanitized ✓<br>'+
        esc("Everything was removed — the input contained only disallowed content.")+"</div>";
    }else{
      $("#st",body).innerHTML=statusBox("ok","Sanitized ✓");
    }
  };
};

/* ----- 49. Meta Tag Generator ----- */
