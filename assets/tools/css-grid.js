/* developertools.cloud tool builder: css-grid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["css-grid"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel" id="colsLabel">Columns: 3</label><input type="range" id="cols" min="1" max="6" value="3" /></div>'+
  '<div><label class="flabel" id="rowsLabel">Rows: 2</label><input type="range" id="rows" min="1" max="4" value="2" /></div></div>'+
  '<div class="row"><div><label class="flabel" id="colGapLabel">Column gap: 12px</label><input type="range" id="colGap" min="0" max="40" value="12" /></div>'+
  '<div><label class="flabel" id="rowGapLabel">Row gap: 12px</label><input type="range" id="rowGap" min="0" max="40" value="12" /></div></div>'+
  '<div class="row"><div><label class="flabel">Column sizes</label><select id="sizes"><option value="equal" selected>Equal (1fr each)</option><option value="custom">Custom (first column 2fr)</option></select></div>'+
  '<div><label class="flabel">justify-items</label><select id="justify"><option value="stretch" selected>stretch</option><option value="start">start</option><option value="center">center</option><option value="end">end</option></select></div>'+
  '<div><label class="flabel">align-items</label><select id="align"><option value="stretch" selected>stretch</option><option value="start">start</option><option value="center">center</option><option value="end">end</option></select></div></div>'+
  '<label class="flabel">Preview</label><div id="preview" style="border:1px solid var(--border);border-radius:10px;padding:12px;min-height:180px;background:var(--surface2)"></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  function update(){
    var cols=parseInt($("#cols",body).value,10);
    var rows=parseInt($("#rows",body).value,10);
    var colGap=parseInt($("#colGap",body).value,10);
    var rowGap=parseInt($("#rowGap",body).value,10);
    var justify=$("#justify",body).value;
    var align=$("#align",body).value;
    var templateCols;
    if($("#sizes",body).value==="custom"){
      templateCols=cols===1?"2fr":"2fr repeat("+(cols-1)+", 1fr)";
    }else{
      templateCols="repeat("+cols+", 1fr)";
    }
    var templateRows="repeat("+rows+", 1fr)";
    $("#colsLabel",body).textContent="Columns: "+cols;
    $("#rowsLabel",body).textContent="Rows: "+rows;
    $("#colGapLabel",body).textContent="Column gap: "+colGap+"px";
    $("#rowGapLabel",body).textContent="Row gap: "+rowGap+"px";
    var preview=$("#preview",body);
    preview.style.display="grid";
    preview.style.gridTemplateColumns=templateCols;
    preview.style.gridTemplateRows=templateRows;
    preview.style.columnGap=colGap+"px";
    preview.style.rowGap=rowGap+"px";
    preview.style.justifyItems=justify;
    preview.style.alignItems=align;
    preview.innerHTML="";
    for(var i=1;i<=cols*rows;i++){
      var cell=document.createElement("div");
      cell.textContent=i;
      cell.style.background="#0e7a5f";
      cell.style.color="#ffffff";
      cell.style.fontWeight="700";
      cell.style.borderRadius="8px";
      cell.style.minHeight="48px";
      cell.style.display="flex";
      cell.style.alignItems="center";
      cell.style.justifyContent="center";
      preview.appendChild(cell);
    }
    setOut("out",".container {\n"+
      "  display: grid;\n"+
      "  grid-template-columns: "+templateCols+";\n"+
      "  grid-template-rows: "+templateRows+";\n"+
      "  column-gap: "+(colGap===0?"0":colGap+"px")+";\n"+
      "  row-gap: "+(rowGap===0?"0":rowGap+"px")+";\n"+
      "  justify-items: "+justify+";\n"+
      "  align-items: "+align+";\n"+
      "}");
  }
  ["cols","rows","colGap","rowGap","sizes","justify","align"].forEach(function(id){
    $("#"+id,body).addEventListener("input",update);
    $("#"+id,body).addEventListener("change",update);
  });
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#cols",body).value=3; $("#rows",body).value=2;
    $("#colGap",body).value=12; $("#rowGap",body).value=12;
    $("#sizes",body).value="equal"; $("#justify",body).value="stretch"; $("#align",body).value="stretch";
    update();
  };
  update();
};
