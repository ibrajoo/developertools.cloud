/* developertools.cloud tool builder: unit (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var UNITS={
 "Length":{base:"Meter",units:{"Millimeter":0.001,"Centimeter":0.01,"Meter":1,"Kilometer":1000,"Inch":0.0254,"Foot":0.3048,"Yard":0.9144,"Mile":1609.344}},
 "Weight":{base:"Kilogram",units:{"Gram":0.001,"Kilogram":1,"Tonne":1000,"Ounce":0.0283495,"Pound":0.453592}},
 "Area":{base:"Square meter",units:{"Square centimeter":0.0001,"Square meter":1,"Hectare":10000,"Square kilometer":1000000,"Square foot":0.092903,"Acre":4046.86}},
 "Speed":{base:"m/s",units:{"Meters/second":1,"km/hour":0.277778,"Miles/hour":0.44704,"Knot":0.514444}},
 "Data":{base:"Byte",units:{"Bit":0.125,"Byte":1,"Kilobyte":1000,"Megabyte":1000000,"Gigabyte":1000000000,"Terabyte":1000000000000,"Kibibyte (1024)":1024,"Mebibyte":1048576,"Gibibyte":1073741824}},
 "Temperature":{base:"°C",units:{"Celsius °C":1,"Fahrenheit °F":1,"Kelvin K":1}}
};
BUILDERS["unit"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Category</label><select id="cat"></select></div><div><label class="flabel">Value</label><input type="number" id="val" value="1" step="any" /></div></div>'+
  '<div class="row"><div><label class="flabel">From</label><select id="from"></select></div><div><label class="flabel">To</label><select id="to"></select></div><div class="shrink"><button class="btn" id="swap" type="button">Swap ⇅</button></div></div><div id="res"></div>';
  var catSel=$("#cat"); Object.keys(UNITS).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=k;catSel.appendChild(o)});
  function fillUnits(){var u=Object.keys(UNITS[catSel.value].units); ["from","to"].forEach(function(id){var s=$("#"+id);s.innerHTML="";u.forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=k;s.appendChild(o)})});
    $("#to").selectedIndex=Math.min(1,u.length-1); convert()}
  function convert(){
    var v=parseFloat($("#val").value); if(isNaN(v)){$("#res").innerHTML=statusBox("err","Enter a numeric value.");return}
    var cat=UNITS[catSel.value],f=$("#from").value,t=$("#to").value,result;
    if(catSel.value==="Temperature"){
      var c=f.indexOf("Fahrenheit")===0?(v-32)*5/9:f.indexOf("Kelvin")===0?v-273.15:v;
      result=t.indexOf("Fahrenheit")===0?c*9/5+32:t.indexOf("Kelvin")===0?c+273.15:c;
    } else result=v*cat.units[f]/cat.units[t];
    var pretty=Math.abs(result)>=1e12||(Math.abs(result)<1e-6&&result!==0)?result.toExponential(4):String(Math.round(result*1e8)/1e8);
    $("#res").innerHTML='<div class="kv"><div class="cell"><div class="k">Result</div><div class="v">'+esc(pretty)+" "+esc(t)+'</div></div></div>';
  }
  catSel.addEventListener("change",fillUnits);
  ["val","from","to"].forEach(function(id){$("#"+id).addEventListener("input",convert);$("#"+id).addEventListener("change",convert)});
  $("#swap").onclick=function(){var a=$("#from").value;$("#from").value=$("#to").value;$("#to").value=a;convert()};
  fillUnits();
};
