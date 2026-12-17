/* developertools.cloud tool builder: html-md (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["html-md"]=function(body){
  ioPanel(body,"in","<h1>Title</h1><p>Some <strong>bold</strong> text and a <a href='https://example.com'>link</a>.</p><ul><li>One</li><li>Two</li></ul>","out",
   '<button class="btn" id="run" type="button">Convert to Markdown</button>');
  $("#run",body).onclick=function(){
    var doc=new DOMParser().parseFromString($("#in").value,"text/html");
    function walk(node,ctx){
      if(node.nodeType===3)return node.textContent;
      if(node.nodeType!==1)return "";
      var tag=node.tagName.toLowerCase(); var kids="";
      if(tag==="ul"||tag==="ol"){
        /* Ordered items keep their numbering (honouring start="n"). */
        var n=parseInt(node.getAttribute("start"),10);
        if(isNaN(n))n=1;
        node.childNodes.forEach(function(ch){
          if(ch.nodeType===1&&ch.tagName.toLowerCase()==="li")
            kids+=walk(ch,{list:tag,index:n++});
          else kids+=walk(ch,ctx);
        });
      }else{
        node.childNodes.forEach(function(ch){kids+=walk(ch,ctx)});
      }
      kids=kids.replace(/\s+\n/g,"\n");
      switch(tag){
        case "h1":return "\n# "+kids.trim()+"\n\n"; case "h2":return "\n## "+kids.trim()+"\n\n";
        case "h3":return "\n### "+kids.trim()+"\n\n"; case "h4":return "\n#### "+kids.trim()+"\n\n";
        case "p":return "\n"+kids.trim()+"\n\n"; case "br":return "\n";
        case "strong": case "b":return "**"+kids.trim()+"**";
        case "em": case "i":return "*"+kids.trim()+"*";
        case "code":return "`"+kids+"`";
        case "pre":return "\n```\n"+node.textContent.trim()+"\n```\n\n";
        case "a":return "["+kids.trim()+"]("+(node.getAttribute("href")||"")+")";
        case "img":return "!["+(node.getAttribute("alt")||"")+"]("+(node.getAttribute("src")||"")+")";
        case "ul": case "ol":return "\n"+kids+"\n";
        case "li":return (ctx&&ctx.list==="ol"?ctx.index+". ":"- ")+kids.trim()+"\n";
        case "blockquote":return "\n> "+kids.trim().replace(/\n/g,"\n> ")+"\n\n";
        case "hr":return "\n---\n\n";
        case "script": case "style": case "head":return "";
        default:return kids;
      }
    }
    var md=walk(doc.body).replace(/\n{3,}/g,"\n\n").trim();
    setOut("out",md); $("#st").innerHTML=statusBox("ok","Converted ✓");
  };
};
