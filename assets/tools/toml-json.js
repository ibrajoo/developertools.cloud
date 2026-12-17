/* developertools.cloud tool builder: toml-json (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["toml-json"]=function(body){
  ioPanel(body,"in",'title = "Example"\nports = [ 8000, 8001 ]\ndebug = true\n\n[owner]\nname = "Ada"\nage = 36',"out",
   '<button class="btn" id="run" type="button">Convert to JSON</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .json</button>');
  baOptions(body,
   baIndentSelect()+
   baCheckLine("dates",'Output TOML dates as ISO-8601 strings (otherwise as "YYYY-MM-DD…" strings)',true));
  baNote(body,"TOML dates become ISO-8601 strings in JSON. Duplicate keys and invalid TOML are rejected with the line number from the parser.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter TOML first — the input is empty."))return;
    if(!(window.smolToml&&window.smolToml.parse)){baErr(body,"The smol-toml library is unavailable — reload the page.");return}
    var parsed;
    try{parsed=window.smolToml.parse(text)}
    catch(e){baErr(body,"Invalid TOML: "+e.message);return}
    var isoDates=$("#dates",body).checked;
    function pad(n,width){return String(n).padStart(width||2,"0")}
    function formatDate(d){
      var isDate=typeof d.isDate==="function"&&d.isDate();
      var isTime=typeof d.isTime==="function"&&d.isTime();
      var ymd=pad(d.getUTCFullYear(),4)+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate());
      var hms=pad(d.getUTCHours())+":"+pad(d.getUTCMinutes())+":"+pad(d.getUTCSeconds());
      if(isoDates){
        if(isTime)return hms+"."+pad(d.getUTCMilliseconds(),3);
        return Date.prototype.toISOString.call(d);
      }
      if(isDate)return ymd;
      if(isTime)return hms;
      return ymd+"T"+hms;
    }
    var problem=null;
    function convert(x,path){
      if(problem)return null;
      if(x instanceof Date)return formatDate(x);
      if(typeof x==="number"&&!isFinite(x)){
        problem='TOML value at "'+path+'" is inf or nan, which JSON cannot represent.';
        return null;
      }
      if(Array.isArray(x))return x.map(function(item,i){return convert(item,path+"["+i+"]")});
      if(x!==null&&typeof x==="object"){
        var o={};
        Object.keys(x).forEach(function(k){o[k]=convert(x[k],path?path+"."+k:k)});
        return o;
      }
      return x;
    }
    var converted=convert(parsed,"");
    if(problem){baErr(body,problem);return}
    setOut("out",JSON.stringify(converted,null,baIndent($("#ind",body).value)));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.json","application/json");
};

/* ----- shared SQL generation (tools 57-58) ----- */
