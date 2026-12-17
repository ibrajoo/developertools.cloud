/* developertools.cloud tool builder: border-radius (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["border-radius"]=function(body){
  body.innerHTML='<label class="checkline"><input type="checkbox" id="link" checked /> Link all corners</label>'+
  '<div class="row"><div><label class="flabel" id="tlLabel">Top-left: 16px</label><input type="range" id="tl" min="0" max="100" value="16" /></div>'+
  '<div><label class="flabel" id="trLabel">Top-right: 16px</label><input type="range" id="tr" min="0" max="100" value="16" /></div></div>'+
  '<div class="row"><div><label class="flabel" id="brLabel">Bottom-right: 16px</label><input type="range" id="br" min="0" max="100" value="16" /></div>'+
  '<div><label class="flabel" id="blLabel">Bottom-left: 16px</label><input type="range" id="bl" min="0" max="100" value="16" /></div></div>'+
  '<div class="row"><div style="flex:0 1 160px"><label class="flabel">Unit</label><select id="unit"><option value="px" selected>px</option><option value="%">%</option></select></div></div>'+
  '<label class="flabel">Preview</label><div style="border:1px solid var(--border);border-radius:10px;background:var(--surface2);display:flex;align-items:center;justify-content:center;padding:24px">'+
  '<div id="preview" style="width:220px;max-width:100%;height:160px;background:#0e7a5f;color:#ffffff;display:flex;align-items:center;justify-content:center;font-weight:700"><span id="previewLabel">16px</span></div></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  var IDS=["tl","tr","br","bl"];
  var LABELS={tl:"Top-left",tr:"Top-right",br:"Bottom-right",bl:"Bottom-left"};
  function values(){
    return IDS.map(function(id){return parseInt($("#"+id,body).value,10)});
  }
  function shorthand(vals,unit){
    var parts;
    if(vals[0]===vals[1]&&vals[1]===vals[2]&&vals[2]===vals[3])parts=[vals[0]];
    else if(vals[0]===vals[2]&&vals[1]===vals[3])parts=[vals[0],vals[1]];
    else if(vals[1]===vals[3])parts=[vals[0],vals[1],vals[2]];
    else parts=vals;
    return parts.map(function(v){return v+unit}).join(" ");
  }
  function update(){
    var unit=$("#unit",body).value;
    var vals=values();
    IDS.forEach(function(id,index){
      $("#"+id+"Label",body).textContent=LABELS[id]+": "+vals[index]+unit;
    });
    $("#preview",body).style.borderRadius=vals.map(function(v){return v+unit}).join(" ");
    var short=shorthand(vals,unit);
    $("#previewLabel",body).textContent=short;
    setOut("out","border-radius: "+short+";");
  }
  IDS.forEach(function(id){
    $("#"+id,body).addEventListener("input",function(){
      if($("#link",body).checked){
        var value=this.value;
        IDS.forEach(function(other){$("#"+other,body).value=value});
      }
      update();
    });
  });
  $("#link",body).addEventListener("change",update);
  $("#unit",body).addEventListener("change",update);
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#link",body).checked=true;
    IDS.forEach(function(id){$("#"+id,body).value=16});
    $("#unit",body).value="px";
    update();
  };
  update();
};
/* ---------- Wave 2 Batch B: markup / Markdown / docs (tools 41-50) ---------- */
