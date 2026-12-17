/* developertools.cloud tool builder: data-size (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var BD_DATA_UNITS=[
  ["Bit",0.125],["Byte",1],["Kilobyte (KB, 10^3)",1e3],["Megabyte (MB, 10^6)",1e6],
  ["Gigabyte (GB, 10^9)",1e9],["Terabyte (TB, 10^12)",1e12],["Petabyte (PB, 10^15)",1e15],
  ["Kibibit (Kib, 2^10 bits)",128],["Mebibit (Mib)",131072],["Gibibit (Gib)",134217728],
  ["Kibibyte (KiB, 1024)",1024],["Mebibyte (MiB)",1048576],["Gibibyte (GiB)",1073741824],
  ["Tebibyte (TiB)",1099511627776],["Pebibyte (PiB)",1125899906842624]
];
function bdDataSize(valueStr,fromFactor,toFactor){
  var v=String(valueStr).trim();
  if(!v)return {error:"Enter a value."};
  var n=Number(v);
  if(isNaN(n)||!isFinite(n))return {error:"Enter a numeric value."};
  if(n<0)return {error:"Size cannot be negative."};
  /* Values beyond Number.MAX_SAFE_INTEGER are accepted as approximate. */
  var result=n*fromFactor/toFactor;
  var pretty=Math.abs(result)>=1e12||(Math.abs(result)<1e-6&&result!==0)
    ?result.toExponential(4)
    :String(Math.round(result*1e8)/1e8);
  return {result:result,pretty:pretty};
}
BUILDERS["data-size"]=function(body){
  var options=BD_DATA_UNITS.map(function(u,i){
    return '<option value="'+i+'">'+esc(u[0])+"</option>";
  }).join("");
  body.innerHTML='<div class="row"><div><label class="flabel">Category</label>'+
  '<select id="cat" disabled><option>Data</option></select></div>'+
  '<div><label class="flabel">Value</label><input type="text" class="mono" id="val" value="1" inputmode="decimal" spellcheck="false" /></div></div>'+
  '<div class="row"><div><label class="flabel">From</label><select id="from">'+options+'</select></div>'+
  '<div><label class="flabel">To</label><select id="to">'+options+'</select></div>'+
  '<div class="shrink"><button class="btn" id="swap" type="button">Swap ⇅</button></div></div>'+
  '<div id="res"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy result</button></div>'+
  bdNote("KB = 1,000 bytes (decimal, SI — what storage makers use); KiB = 1,024 bytes (binary, IEC — what operating systems usually show). A '1 TB' drive is 1,000,000,000,000 bytes, which is about 0.91 TiB.");
  $("#from",body).value="4";
  $("#to",body).value="12";
  var lastResult="";
  function convert(){
    var from=BD_DATA_UNITS[Number($("#from",body).value)];
    var to=BD_DATA_UNITS[Number($("#to",body).value)];
    var r=bdDataSize($("#val",body).value,from[1],to[1]);
    if(r.error){
      $("#res",body).innerHTML=statusBox("err",r.error);
      lastResult="";
      return;
    }
    lastResult=r.pretty+" "+to[0];
    $("#res",body).innerHTML=bdKv([["Result",lastResult]]);
  }
  ["val","from","to"].forEach(function(id){
    $("#"+id,body).addEventListener("input",convert);
    $("#"+id,body).addEventListener("change",convert);
  });
  $("#swap",body).onclick=function(){
    var tmp=$("#from",body).value;
    $("#from",body).value=$("#to",body).value;
    $("#to",body).value=tmp;
    convert();
  };
  $("#cp",body).onclick=function(e){copyText(lastResult,e.target)};
  convert();
};

/* ----- 80. Timezone Converter ----- */
