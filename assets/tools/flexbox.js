/* developertools.cloud tool builder: flexbox (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["flexbox"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">flex-direction</label><select id="direction"><option value="row" selected>row</option><option value="row-reverse">row-reverse</option><option value="column">column</option><option value="column-reverse">column-reverse</option></select></div>'+
  '<div><label class="flabel">justify-content</label><select id="justify"><option value="flex-start">flex-start</option><option value="center" selected>center</option><option value="flex-end">flex-end</option><option value="space-between">space-between</option><option value="space-around">space-around</option><option value="space-evenly">space-evenly</option></select></div></div>'+
  '<div class="row"><div><label class="flabel">align-items</label><select id="align"><option value="stretch" selected>stretch</option><option value="flex-start">flex-start</option><option value="center">center</option><option value="flex-end">flex-end</option><option value="baseline">baseline</option></select></div>'+
  '<div><label class="flabel">flex-wrap</label><select id="wrap"><option value="nowrap" selected>nowrap</option><option value="wrap">wrap</option><option value="wrap-reverse">wrap-reverse</option></select></div></div>'+
  '<div class="row"><div><label class="flabel" id="gapLabel">Gap: 12px</label><input type="range" id="gap" min="0" max="40" value="12" /></div>'+
  '<div><label class="flabel" id="itemsLabel">Number of items: 3</label><input type="range" id="items" min="1" max="6" value="3" /></div>'+
  '<div style="flex:0 1 110px"><label class="flabel">Item color</label><input type="color" id="picker" value="#0e7a5f" /></div></div>'+
  '<label class="flabel">Preview</label><div id="preview" style="border:1px solid var(--border);border-radius:10px;padding:12px;min-height:180px;background:var(--surface2)"></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  function update(){
    var direction=$("#direction",body).value;
    var justify=$("#justify",body).value;
    var align=$("#align",body).value;
    var wrap=$("#wrap",body).value;
    var gap=parseInt($("#gap",body).value,10);
    var count=parseInt($("#items",body).value,10);
    var color=$("#picker",body).value;
    $("#gapLabel",body).textContent="Gap: "+gap+"px";
    $("#itemsLabel",body).textContent="Number of items: "+count;
    var preview=$("#preview",body);
    preview.style.display="flex";
    preview.style.flexDirection=direction;
    preview.style.justifyContent=justify;
    preview.style.alignItems=align;
    preview.style.flexWrap=wrap;
    preview.style.gap=gap+"px";
    preview.innerHTML="";
    var column=direction.indexOf("column")===0;
    for(var i=1;i<=count;i++){
      var item=document.createElement("div");
      item.className="demo-item";
      item.textContent=i;
      item.style.background=color;
      item.style.color="#ffffff";
      item.style.fontWeight="700";
      item.style.borderRadius="8px";
      item.style.display="flex";
      item.style.alignItems="center";
      item.style.justifyContent="center";
      item.style.height="64px";
      item.style.minWidth="64px";
      item.style.flex="0 0 auto";
      if(!column)item.style.width="64px";
      preview.appendChild(item);
    }
    setOut("out",".container {\n"+
      "  display: flex;\n"+
      "  flex-direction: "+direction+";\n"+
      "  justify-content: "+justify+";\n"+
      "  align-items: "+align+";\n"+
      "  flex-wrap: "+wrap+";\n"+
      "  gap: "+(gap===0?"0":gap+"px")+";\n"+
      "}");
  }
  ["direction","justify","align","wrap","gap","items","picker"].forEach(function(id){
    $("#"+id,body).addEventListener("input",update);
    $("#"+id,body).addEventListener("change",update);
  });
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#direction",body).value="row"; $("#justify",body).value="center";
    $("#align",body).value="stretch"; $("#wrap",body).value="nowrap";
    $("#gap",body).value=12; $("#items",body).value=3; $("#picker",body).value="#0e7a5f";
    update();
  };
  update();
};
