/* developertools.cloud tool builder: toc (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function tocSlug(text){
  var s=text.replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1")
    .replace(/\*\*([^*]*)\*\*/g,"$1").replace(/\*([^*]*)\*/g,"$1")
    .replace(/__([^_]*)__/g,"$1").replace(/_([^_]*)_/g,"$1")
    .replace(/~~([^~]*)~~/g,"$1").replace(/`([^`]*)`/g,"$1");
  s=s.toLowerCase().replace(/[^\p{L}\p{N}\s\-_]/gu,"").replace(/\s+/g,"-")
    .replace(/-+/g,"-").replace(/^-+|-+$/g,"");
  return s;
}
function tocBuild(src,minDepth,maxDepth,bullet,links){
  var headings=[],fence=null;
  src.replace(/\r\n/g,"\n").replace(/\r/g,"\n").split("\n").forEach(function(line){
    var fm=/^\s*(```|~~~)/.exec(line);
    if(fm){
      if(fence===null)fence=fm[1];else if(fence===fm[1])fence=null;
      return;
    }
    if(fence!==null)return;
    var m=/^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if(m)headings.push({level:m[1].length,text:m[2].replace(/\s+#+$/,"").trim()});
  });
  if(!headings.length)return{error:"No headings found in the input."};
  var inRange=headings.filter(function(h){return h.level>=minDepth&&h.level<=maxDepth});
  if(!inRange.length)return{error:"No headings found between depth "+minDepth+" and depth "+maxDepth+"."};
  var seen={},base=inRange.reduce(function(m,h){return Math.min(m,h.level)},Infinity);
  var out=inRange.map(function(h){
    var slug=tocSlug(h.text),count=seen[slug]||0;
    seen[slug]=count+1;
    if(count>0)slug=slug+"-"+count;
    return "  ".repeat(h.level-base)+bullet+" "+(links?"["+h.text+"](#"+slug+")":h.text);
  });
  return{out:out.join("\n")};
}
BUILDERS["toc"]=function(body){
  var depthOpts=function(sel){
    var h="";for(var i=1;i<=6;i++)h+='<option value="'+i+'"'+(i===sel?" selected":"")+">"+i+"</option>";return h;
  };
  ioPanel(body,"in","# Project\n\n## Installation\n\n## Usage\n\n### Basic usage\n\n### Advanced usage\n\n## License","out",
   '<button class="btn" id="run" type="button">Generate table of contents</button>'+
   '<label class="shrink" style="flex:0 1 auto">Minimum depth <select id="minD" style="width:auto;display:inline-block">'+depthOpts(1)+"</select></label>"+
   '<label class="shrink" style="flex:0 1 auto">Maximum depth <select id="maxD" style="width:auto;display:inline-block">'+depthOpts(3)+"</select></label>"+
   '<label class="shrink" style="flex:0 1 auto">Bullet style <select id="bullet" style="width:auto;display:inline-block"><option value="-" selected>-</option><option value="*">*</option></select></label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="links" checked> Include links</label>'+
   '');
  bbNote(body,"Anchor links use GitHub-style slugs (lowercase, spaces become hyphens). Duplicate headings get -1, -2 suffixes, matching GitHub behavior.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some Markdown to build a table of contents.");return}
    var minD=Number($("#minD",body).value),maxD=Number($("#maxD",body).value);
    if(minD>maxD){bbErr(body,"Minimum depth must not be greater than maximum depth.");return}
    var r=tocBuild(src,minD,maxD,$("#bullet",body).value,$("#links",body).checked);
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Table of contents generated ✓");
  };
};

/* ----- 47. Markdown Linter ----- */
