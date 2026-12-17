/* developertools.cloud tool builder: box-shadow (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["box-shadow"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel" id="hLabel">Horizontal offset: 0px</label><input type="range" id="h" min="-50" max="50" value="0" /></div>'+
  '<div><label class="flabel" id="vLabel">Vertical offset: 8px</label><input type="range" id="v" min="-50" max="50" value="8" /></div></div>'+
  '<div class="row"><div><label class="flabel" id="blurLabel">Blur radius: 16px</label><input type="range" id="blur" min="0" max="100" value="16" /></div>'+
  '<div><label class="flabel" id="spreadLabel">Spread radius: 0px</label><input type="range" id="spread" min="-50" max="50" value="0" /></div></div>'+
  '<div class="row"><div style="flex:0 1 140px"><label class="flabel">Shadow color</label><input type="color" id="picker" value="#000000" /></div>'+
  '<div><label class="flabel" id="opacityLabel">Opacity: 25%</label><input type="range" id="opacity" min="0" max="100" value="25" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="inset" /> Inset</label>'+
  '<label class="flabel">Preview</label><div style="border:1px solid var(--border);border-radius:10px;background:var(--surface2);min-height:260px;display:flex;align-items:center;justify-content:center;padding:24px">'+
  '<div id="previewBox" style="width:160px;height:160px;background:#ffffff;color:#17222b;border:1px solid var(--border);border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700">Preview</div></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  function update(){
    var h=parseInt($("#h",body).value,10);
    var v=parseInt($("#v",body).value,10);
    var blur=parseInt($("#blur",body).value,10);
    var spread=parseInt($("#spread",body).value,10);
    var opacity=parseInt($("#opacity",body).value,10);
    var hex=$("#picker",body).value;
    var r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    var alpha=String(Math.round((opacity/100)*100)/100);
    $("#hLabel",body).textContent="Horizontal offset: "+h+"px";
    $("#vLabel",body).textContent="Vertical offset: "+v+"px";
    $("#blurLabel",body).textContent="Blur radius: "+blur+"px";
    $("#spreadLabel",body).textContent="Spread radius: "+spread+"px";
    $("#opacityLabel",body).textContent="Opacity: "+opacity+"%";
    var value=($("#inset",body).checked?"inset ":"")+h+"px "+v+"px "+blur+"px "+spread+"px rgba("+r+", "+g+", "+b+", "+alpha+")";
    $("#previewBox",body).style.boxShadow=value;
    setOut("out","box-shadow: "+value+";");
  }
  ["h","v","blur","spread","picker","opacity","inset"].forEach(function(id){
    $("#"+id,body).addEventListener("input",update);
    $("#"+id,body).addEventListener("change",update);
  });
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#h",body).value=0; $("#v",body).value=8; $("#blur",body).value=16;
    $("#spread",body).value=0; $("#picker",body).value="#000000";
    $("#opacity",body).value=25; $("#inset",body).checked=false;
    update();
  };
  update();
};
