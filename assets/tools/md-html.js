/* developertools.cloud tool builder: md-html (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["md-html"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Markdown</label><textarea id="in" spellcheck="false" style="min-height:220px"></textarea></div>'+
  '<div><label class="flabel">Live preview</label><div class="mdpreview" id="prev" style="min-height:220px;margin-top:0"></div></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy HTML</button><button class="btn secondary" id="dl" type="button">Download HTML</button></div><div id="st"></div>';
  $("#in",body).value="# Hello\n\nThis is **bold** and *italic* text.\n\n- Item one\n- Item two\n\n`code` and a [link](https://example.com)\n\n| Name | Age |\n| --- | ---: |\n| Ada | 36 |";
  bbNote(body,"Rendered with marked 12.0.2 (MIT). The preview is sanitized for safe display; the copied and downloaded HTML is the raw marked output. Raw HTML inside Markdown is passed through by marked.");
  function render(){
    var src=$("#in",body).value;
    var tooBig=sizeError(src,SIZE_LIMITS.markdown,"The Markdown input");
    if(tooBig){var prev0=$("#prev",body);prev0.innerHTML="";prev0.dataset.html="";
      $("#st",body).innerHTML=statusBox("err",tooBig);return}
    var hasMarked=!!(window.marked&&marked.parse);
    var html;
    if(hasMarked){
      var occurrences={};
      var md=new marked.Marked();
      md.use({renderer:{heading:function(text,level,raw){
        var slug=String(raw||"").replace(/<[!\/a-z].*?>/gi,"").trim().toLowerCase()
          .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu,"").replace(/ /g,"-");
        var original=slug;
        while(Object.prototype.hasOwnProperty.call(occurrences,slug)){
          occurrences[original]++;
          slug=original+"-"+occurrences[original];
        }
        occurrences[slug]=0;
        return "<h"+level+' id="'+esc(slug)+'">'+text+"</h"+level+">\n";
      }}});
      html=md.parse(src);
    }else html=mdFallback(src);
    var prev=$("#prev",body);
    prev.innerHTML=(window.DOMPurify&&DOMPurify.sanitize)?DOMPurify.sanitize(html):"";
    prev.dataset.html=html;
    $("#st",body).innerHTML=hasMarked?"":statusBox("ok","Preview uses the built-in fallback renderer (marked library not loaded).");
  }
  $("#in",body).addEventListener("input",debounce(render,200));render();
  $("#cp",body).onclick=function(e){copyText($("#prev",body).dataset.html||"",e.target)};
  $("#dl",body).onclick=function(){download("output.html",$("#prev",body).dataset.html||"","text/html")};
};

/* ----- 44. Markdown Table Generator ----- */
