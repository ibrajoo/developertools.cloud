/* developertools.cloud tool builder: xml-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["xml-format"]=function(body){
  ioPanel(body,"in",'<catalog>\n  <book id="bk101">\n    <title>XML Guide</title>\n    <price>44.95</price>\n  </book>\n</catalog>',"out",
   '<button class="btn" id="run" type="button">Format & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2">2</option><option value="4">4</option><option value="tab">Tab</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .xml</button>');
  body.insertAdjacentHTML("beforeend",bdNote("Lightweight built-in formatter — checks well-formedness only, not XSD/DTD. Comments, CDATA sections, and processing instructions are preserved; the XML declaration is kept when present."));
  function escText(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
  function escAttr(s){return escText(s).replace(/"/g,"&quot;")}
  $("#run",body).onclick=function(){
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter XML first — the input is empty.");setOut("out","");return}
    var doc=new DOMParser().parseFromString(input,"text/xml");
    var perr=doc.getElementsByTagName("parsererror")[0];
    if(perr||!doc.documentElement){
      var text=perr?perr.textContent:"";
      var m=/error on line (\d+) at column (\d+):?\s*([^\n]*)/i.exec(text)||/Line Number (\d+),\s*Column (\d+):?\s*([^\n]*)/i.exec(text);
      var msg;
      if(m){
        var detail=(m[3]||"").trim();
        if(!detail)detail=text.split("\n").map(function(s){return s.trim()}).filter(Boolean)[0]||"parse error";
        msg="Invalid XML: "+detail.slice(0,200)+" (line "+m[1]+", column "+m[2]+")";
      }else{
        var first=text.split("\n").map(function(s){return s.trim()}).filter(Boolean)[0]||"parse error";
        msg="Invalid XML: "+first.slice(0,200);
      }
      $("#st",body).innerHTML=statusBox("err",msg);setOut("out","");return;
    }
    var indVal=$("#ind",body).value;
    var unit=indVal==="tab"?"\t":(indVal==="4"?"    ":"  ");
    function attrs(node){
      var s="";
      for(var i=0;i<node.attributes.length;i++){
        var a=node.attributes[i];
        s+=" "+a.name+'="'+escAttr(a.value)+'"';
      }
      return s;
    }
    function inlineContent(node){
      var s="";
      for(var i=0;i<node.childNodes.length;i++){
        var c=node.childNodes[i];
        if(c.nodeType===3)s+=escText(c.data);
        else if(c.nodeType===4)s+="<![CDATA["+c.data+"]]>";
      }
      return s;
    }
    function serialize(node,depth){
      var pad=unit.repeat(depth);
      if(node.nodeType===8)return pad+"<!--"+node.data+"-->";
      if(node.nodeType===7)return pad+"<?"+node.target+(node.data?" "+node.data:"")+"?>";
      if(node.nodeType===4)return pad+"<![CDATA["+node.data+"]]>";
      if(node.nodeType===3)return pad+escText(node.data.trim());
      var kids=Array.prototype.slice.call(node.childNodes).filter(function(c){
        return !(c.nodeType===3&&!c.data.trim());
      });
      var open="<"+node.nodeName+attrs(node);
      if(!kids.length)return pad+open+"/>";
      var hasElement=kids.some(function(c){return c.nodeType===1});
      var onlyText=kids.every(function(c){return c.nodeType===3||c.nodeType===4});
      if(!hasElement&&onlyText)return pad+open+">"+inlineContent(node)+"</"+node.nodeName+">";
      var lines=[pad+open+">"];
      kids.forEach(function(c){lines.push(serialize(c,depth+1))});
      lines.push(pad+"</"+node.nodeName+">");
      return lines.join("\n");
    }
    var outLines=[];
    var decl=/^\s*(<\?xml[\s\S]*?\?>)/.exec(input);
    if(decl)outLines.push(decl[1]);
    if(doc.doctype){
      var dt="<!DOCTYPE "+doc.doctype.name;
      if(doc.doctype.publicId)dt+=' PUBLIC "'+doc.doctype.publicId+'" "'+(doc.doctype.systemId||"")+'"';
      else if(doc.doctype.systemId)dt+=' SYSTEM "'+doc.doctype.systemId+'"';
      outLines.push(dt+">");
    }
    Array.prototype.forEach.call(doc.childNodes,function(c){
      if(c.nodeType===3&&!c.data.trim())return;
      outLines.push(serialize(c,0));
    });
    setOut("out",outLines.join("\n"));
    var label=indVal==="tab"?"tab":indVal+"-space";
    $("#st",body).innerHTML=statusBox("ok","Valid XML ✓ — formatted ("+label+" indent).");
  };
  $("#dl",body).onclick=function(){download("output.xml",$("#out",body).textContent,"text/xml")};
};

/* ----- 83. SSH Key Generator ----- */
