/* developertools.cloud tool builder: json-toml (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function baTomlType(x){
  if(x===null)return "null";
  if(Array.isArray(x))return "array";
  if(x instanceof Date)return "date";
  if(typeof x==="object")return "table";
  return typeof x;
}
function baIsRealDateTimeString(s){
  var m=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(s);
  if(!m)return false;
  var y=+m[1],mo=+m[2],d=+m[3];
  var dt=new Date(Date.UTC(y,mo-1,d));
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return false;
  if(m[4]!==undefined&&(+m[4]>23||+m[5]>59||(m[6]!==undefined&&+m[6]>59)))return false;
  return true;
}
BUILDERS["json-toml"]=function(body){
  ioPanel(body,"in",'{"title":"Example","owner":{"name":"Ada","age":36},"ports":[8000,8001],"debug":true,"tags":["a","b"]}',"out",
   '<button class="btn" id="run" type="button">Convert to TOML</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .toml</button>');
  baOptions(body,
   baCheckLine("dates",'Convert ISO-8601 strings to TOML dates (e.g. "2026-01-02T03:04:05Z" → 2026-01-02T03:04:05Z)',true)+
   baCheckLine("bareKeys","Use bare keys when possible (otherwise quote keys)",true));
  baNote(body,"TOML has no null value and no mixed-type arrays — those inputs are rejected below. Dates are only converted when the checkbox is on; otherwise they stay strings.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    if(!(window.smolToml&&window.smolToml.stringify)){baErr(body,"The smol-toml library is unavailable — reload the page.");return}
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var v=r.value;
    if(v===null||typeof v!=="object"||Array.isArray(v)){
      baErr(body,"Top-level value must be a JSON object — a TOML document is a table of key/value pairs.");return;
    }
    var convertDates=$("#dates",body).checked;
    var dateRe=/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
    function convert(x){
      if(typeof x==="string"&&convertDates&&dateRe.test(x)&&baIsRealDateTimeString(x)){
        var date=new window.smolToml.TomlDate(x.replace(" ","T"));
        if(date.getUTCMilliseconds()===0){
          var toISOString=date.toISOString.bind(date);
          date.toISOString=function(){
            return toISOString().replace(/\.000(?=(?:Z|[+-]\d{2}:\d{2})?$)/,"");
          };
        }
        return date;
      }
      if(Array.isArray(x))return x.map(convert);
      if(x!==null&&typeof x==="object"){
        var o={};
        Object.keys(x).forEach(function(k){o[k]=convert(x[k])});
        return o;
      }
      return x;
    }
    var converted=convert(v);
    var problem=null;
    (function scan(x,path){
      if(problem)return;
      if(x===null){
        problem='TOML has no null value — key "'+path+'" is null. Remove it or replace it with a string, number, boolean, array, or table.';
        return;
      }
      if(Array.isArray(x)){
        var types=[];
        x.forEach(function(item){
          var t=baTomlType(item);
          if(types.indexOf(t)===-1)types.push(t);
        });
        if(types.length>1){
          problem='TOML arrays must contain a single type — array at "'+path+'" mixes '+types[0]+" and "+types[1]+".";
          return;
        }
        x.forEach(function(item,i){scan(item,path+"["+i+"]")});
        return;
      }
      if(x!==null&&typeof x==="object"&&!(x instanceof Date)){
        Object.keys(x).forEach(function(k){scan(x[k],path?path+"."+k:k)});
      }
    })(converted,"");
    if(problem){baErr(body,problem);return}
    var out;
    try{out=window.smolToml.stringify(converted)}
    catch(e){baErr(body,"Could not convert to TOML: "+e.message);return}
    out=out.replace(/\n$/,"");
    if(!$("#bareKeys",body).checked){
      out=out.split("\n").map(function(line){
        var header=/^(\[\[?)([^\]]+)(\]\]?)$/.exec(line);
        if(header){
          var parts=header[2].split(".").map(function(part){
            part=part.trim();
            return /^[A-Za-z0-9_-]+$/.test(part)?JSON.stringify(part):part;
          });
          return header[1]+parts.join(".")+header[3];
        }
        return line.replace(/^([A-Za-z0-9_-]+)(\s*=)/,function(m,key,eq){
          return JSON.stringify(key)+eq;
        });
      }).join("\n");
    }
    setOut("out",out);
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.toml","text/plain");
};

/* ----- 56. TOML to JSON ----- */
