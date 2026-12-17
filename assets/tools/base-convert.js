/* developertools.cloud tool builder: base-convert (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function bdBaseParse(field,value){
  var v=String(value).trim();
  if(!v||v==="-")return {empty:true};
  var sign=1;
  if(v[0]==="-"){sign=-1;v=v.slice(1)}
  var prefix={bin:"0b",oct:"0o",hex:"0x"}[field];
  if(prefix&&v.toLowerCase().indexOf(prefix)===0)v=v.slice(2);
  if(!v)return {empty:true};
  var patterns={
    bin:[/^[01]+$/,"Invalid binary digit — binary uses only 0 and 1.",2],
    oct:[/^[0-7]+$/,"Invalid octal digit — octal uses only 0 to 7.",8],
    dec:[/^[0-9]+$/,"Decimal input must be a whole number — fractions are not supported.",10],
    hex:[/^[0-9a-fA-F]+$/,"Invalid hexadecimal digit — hexadecimal uses 0–9 and a–f.",16]
  };
  var spec=patterns[field];
  if(!spec[0].test(v))return {error:spec[1]};
  var n=sign*parseInt(v,spec[2]);
  if(Math.abs(n)>9007199254740991){
    return {error:"Number is too large — this tool supports integers up to 9,007,199,254,740,991 (2^53 − 1)."};
  }
  return {value:n===0?0:n};
}
BUILDERS["base-convert"]=function(body){
  body.innerHTML='<div class="row">'+
  '<div><label class="flabel">Binary</label><input type="text" class="mono" id="bin" spellcheck="false" /></div>'+
  '<div><label class="flabel">Octal</label><input type="text" class="mono" id="oct" spellcheck="false" /></div></div>'+
  '<div class="row">'+
  '<div><label class="flabel">Decimal</label><input type="text" class="mono" id="dec" value="255" spellcheck="false" /></div>'+
  '<div><label class="flabel">Hexadecimal</label><input type="text" class="mono" id="hex" spellcheck="false" /></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cpAll" type="button">Copy all</button></div>'+
  '<div id="st"></div>'+
  bdNote("Whole numbers only — fractions are not supported. The largest supported value is 9,007,199,254,740,991 (2^53 − 1), the largest integer JavaScript represents exactly.");
  var fields={bin:2,oct:8,dec:10,hex:16};
  function convert(source){
    var r=bdBaseParse(source,$("#"+source,body).value);
    if(r.empty||r.error){
      Object.keys(fields).forEach(function(id){
        if(id!==source)$("#"+id,body).value="";
      });
      $("#st",body).innerHTML=r.error?statusBox("err",r.error):"";
      return;
    }
    $("#st",body).innerHTML="";
    Object.keys(fields).forEach(function(id){
      if(id!==source)$("#"+id,body).value=r.value.toString(fields[id]);
    });
  }
  Object.keys(fields).forEach(function(id){
    $("#"+id,body).addEventListener("input",function(){convert(id)});
  });
  $("#cpAll",body).onclick=function(e){
    copyText("Binary: "+$("#bin",body).value+"\nOctal: "+$("#oct",body).value+
      "\nDecimal: "+$("#dec",body).value+"\nHexadecimal: "+$("#hex",body).value,e.target);
  };
  convert("dec");
};

/* ----- 79. Data Size Converter ----- */
