/* developertools.cloud tool builder: json-xml (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-xml"]=function(body){
  ioPanel(body,"in",'{"catalog":{"book":[{"@_id":"bk101","title":"XML Guide","price":44.95},{"@_id":"bk102","title":"JSON Guide","price":39.95}]}}',"out",
   '<button class="btn" id="run" type="button">Convert to XML</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .xml</button>');
  baOptions(body,
   '<label class="shrink" style="flex:0 1 auto">Root element <input type="text" id="root" class="mono" value="root" placeholder="root" style="width:130px;display:inline-block" /></label>'+
   baIndentSelect('<option value="none">None (single line)</option>')+
   baCheckLine("decl",'Include XML declaration (<?xml version="1.0" encoding="UTF-8"?>)',true)+
   baCheckLine("attrPrefix",'Treat "@_" keys as attributes (fast-xml-parser style)',false));
  baNote(body,'Attributes use the "@_" prefix (for example "@_id"). Array items repeat the element. Text content uses the "#text" key.');
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    if(!(window.XMLBuilder)){baErr(body,"The fast-xml-parser library is unavailable — reload the page.");return}
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var v=r.value;
    if(v===null||typeof v!=="object"){
      baErr(body,"Top-level value must be an object or an array — a single string, number, boolean, or null cannot be converted to XML.");return;
    }
    if(!Array.isArray(v)&&Object.keys(v).length===0){
      baErr(body,"Top-level object is empty — there is nothing to convert.");return;
    }
    var root=$("#root",body).value;
    if(!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(root)){
      baErr(body,'Invalid root element name — use letters, digits, "_", ".", ":" or "-", starting with a letter or "_".');return;
    }
    var useAttrs=$("#attrPrefix",body).checked;
    var badKey=null,badName=null;
    (function scan(x){
      if(badKey||badName||x===null||typeof x!=="object")return;
      if(Array.isArray(x)){for(var i=0;i<x.length;i++)scan(x[i]);return}
      var keys=Object.keys(x);
      for(var j=0;j<keys.length;j++){
        var k=keys[j];
        if(!useAttrs&&(k.indexOf("@_")===0||k==="#text")){badKey=k;return}
        if(useAttrs&&k.indexOf("@_")===0){
          if(!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(k.slice(2))){badName=k.slice(2);return}
        }else if(k!=="#text"&&!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(k)){badName=k;return}
        scan(x[k]);
        if(badKey||badName)return;
      }
    })(v);
    if(badKey){
      baErr(body,'Key "'+badKey+'" looks like an attribute (starts with "@_"). Check "Treat "@_" keys as attributes" to use attributes, or rename the key.');return;
    }
    if(badName){baErr(body,'Could not build XML: Invalid XML name "'+badName+'".');return}
    var wrapped;
    if(Array.isArray(v)){wrapped={};wrapped[root]={item:v}}
    else if(Object.keys(v).length===1)wrapped=v;
    else{wrapped={};wrapped[root]=v}
    var ind=$("#ind",body).value;
    var builder=new window.XMLBuilder({
      ignoreAttributes:false,attributeNamePrefix:"@_",textNodeName:"#text",
      format:ind!=="none",
      indentBy:ind==="tab"?"\t":(ind==="4"?"    ":"  "),
      suppressEmptyNode:true,
      processEntities:false,
      tagValueProcessor:function(tagName,value){
        return typeof value==="string"
          ?value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
          :value;
      },
      attributeValueProcessor:function(attrName,value){
        return String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
          .replace(/'/g,"&apos;").replace(/"/g,"&quot;");
      }
    });
    var xml;
    try{xml=builder.build(wrapped)}
    catch(e){baErr(body,"Could not build XML: "+e.message);return}
    xml=xml.replace(/\n+$/,"");
    if($("#decl",body).checked)xml='<?xml version="1.0" encoding="UTF-8"?>'+(ind==="none"?"":"\n")+xml;
    setOut("out",xml);
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.xml","text/xml");
};

/* ----- 52. XML to JSON ----- */
