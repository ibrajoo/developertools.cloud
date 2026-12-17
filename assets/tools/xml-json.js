/* developertools.cloud tool builder: xml-json (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function baXmlStructureError(text){
  var i=0,n=text.length,depth=0,roots=0;
  function lineCol(pos){
    var upto=text.slice(0,pos);
    return {line:upto.split("\n").length,col:pos-upto.lastIndexOf("\n")};
  }
  while(i<n){
    var lt=text.indexOf("<",i);
    if(lt===-1){
      if(depth===0&&roots>0&&text.slice(i).trim()){
        var p=i+text.slice(i).search(/\S/);var lc=lineCol(p);
        return "Invalid XML: Text is not allowed after the root element. (line "+lc.line+", column "+lc.col+")";
      }
      break;
    }
    if(depth===0&&roots>0&&text.slice(i,lt).trim()){
      var p2=i+text.slice(i,lt).search(/\S/);var lc2=lineCol(p2);
      return "Invalid XML: Text is not allowed after the root element. (line "+lc2.line+", column "+lc2.col+")";
    }
    if(text.slice(lt,lt+4)==="<!--"){
      var ce=text.indexOf("-->",lt+4);if(ce===-1)break;i=ce+3;continue;
    }
    if(text.slice(lt,lt+9)==="<![CDATA["){
      var cd=text.indexOf("]]>",lt+9);if(cd===-1)break;i=cd+3;continue;
    }
    if(text.slice(lt,lt+2)==="<?"){
      var pe=text.indexOf("?>",lt+2);if(pe===-1)break;i=pe+2;continue;
    }
    if(text.slice(lt,lt+2)==="<!"){
      var j=lt+2,brackets=0;
      while(j<n){
        if(text[j]==="[")brackets++;
        else if(text[j]==="]")brackets--;
        else if(text[j]===">"&&brackets<=0){j++;break}
        j++;
      }
      i=j;continue;
    }
    var k=lt+1,quote=null;
    while(k<n){
      var c=text[k];
      if(quote){if(c===quote)quote=null}
      else if(c==='"'||c==="'")quote=c;
      else if(c===">"){k++;break}
      k++;
    }
    var tag=text.slice(lt,k);
    if(tag.slice(0,2)==="</"){depth=Math.max(0,depth-1)}
    else{
      var selfClose=/\/\s*>$/.test(tag);
      if(depth===0){
        roots++;
        if(roots>1){
          var lc3=lineCol(lt);
          return "Invalid XML: Multiple root elements are not allowed. (line "+lc3.line+", column "+lc3.col+")";
        }
      }
      if(!selfClose)depth++;
    }
    i=k;
  }
  return null;
}
BUILDERS["xml-json"]=function(body){
  ioPanel(body,"in",'<catalog>\n  <book id="bk101">\n    <title>XML Guide</title>\n    <price>44.95</price>\n  </book>\n</catalog>',"out",
   '<button class="btn" id="run" type="button">Convert to JSON</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .json</button>');
  baOptions(body,
   baIndentSelect()+
   baCheckLine("attrs",'Keep attributes (as "@_" keys)',true)+
   baCheckLine("textNode",'Keep text content (as "#text" keys when mixed with attributes/children)',true)+
   baCheckLine("parseNums",'Parse numbers and booleans (44.95 → number, "true" → boolean)',true));
  baNote(body,'Repeated elements become arrays. Attributes are "@_" keys and mixed text is "#text". Disable "Parse numbers and booleans" to keep every value a string.');
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter XML first — the input is empty."))return;
    if(!(window.XMLParser&&window.XMLValidator)){baErr(body,"The fast-xml-parser library is unavailable — reload the page.");return}
    var valid=window.XMLValidator.validate(text);
    if(valid&&valid.err){
      baErr(body,"Invalid XML: "+valid.err.msg+" (line "+valid.err.line+", column "+valid.err.col+")");return;
    }
    var structErr=baXmlStructureError(text);
    if(structErr){baErr(body,structErr);return}
    var parseNums=$("#parseNums",body).checked;
    var parser=new window.XMLParser({
      ignoreAttributes:!$("#attrs",body).checked,
      attributeNamePrefix:"@_",textNodeName:"#text",
      parseTagValue:parseNums,parseAttributeValue:parseNums,
      trimValues:true,ignoreDeclaration:true,ignorePiTags:true
    });
    var parsed;
    try{parsed=parser.parse(text)}
    catch(e){baErr(body,"Could not parse XML: "+e.message);return}
    if(!$("#textNode",body).checked){
      (function strip(x){
        if(x===null||typeof x!=="object")return;
        if(Array.isArray(x)){x.forEach(strip);return}
        delete x["#text"];
        Object.keys(x).forEach(function(k){strip(x[k])});
      })(parsed);
    }
    setOut("out",JSON.stringify(parsed,null,baIndent($("#ind",body).value)));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.json","application/json");
};

/* ----- 53. JSON Schema Validator ----- */
