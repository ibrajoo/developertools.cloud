/* developertools.cloud tool builder: md-table (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function mdTableBuild(rows,align){
  var sep=align==="center"?" :---: ":align==="right"?" ---: ":" --- ";
  function fmt(cells){return "|"+cells.map(function(c){return " "+String(c).trim().replace(/\r?\n/g,"<br>").replace(/\|/g,"\\|")+" "}).join("|")+"|"}
  var out=[fmt(rows[0]),"|"+rows[0].map(function(){return sep}).join("|")+"|"];
  for(var i=1;i<rows.length;i++)out.push(fmt(rows[i]));
  return out.join("\n");
}
function mdTableParseDelimited(text,delim){
  if(delim===",")return parseCSV(text);
  return text.replace(/\r\n/g,"\n").replace(/\r/g,"\n").split("\n")
    .filter(function(l){return l.trim()!==""})
    .map(function(l){return l.split(delim)});
}
BUILDERS["md-table"]=function(body){
  body.innerHTML=
  '<label class="flabel">Alignment</label><select id="align"><option value="left" selected>Left</option><option value="center">Center</option><option value="right">Right</option></select>'+
  '<h3 style="margin:20px 0 4px;font-size:1.02rem">Build from scratch</h3>'+
  '<div class="row"><div><label class="flabel">Columns</label><input type="number" id="cols" value="3" min="1" max="10"></div>'+
  '<div><label class="flabel">Rows</label><input type="number" id="rows" value="3" min="1" max="50"></div></div>'+
  '<label class="checkline"><input type="checkbox" id="gridHeader" checked> First row is a header</label>'+
  '<div class="btnrow"><button class="btn secondary" id="create" type="button">Create grid</button>'+
  '<button class="btn" id="gen" type="button">Generate table</button></div>'+
  '<div id="grid"></div>'+
  '<h3 style="margin:20px 0 4px;font-size:1.02rem">Convert CSV / TSV</h3>'+
  '<label class="flabel">CSV / TSV data</label><textarea id="csvIn" spellcheck="false" placeholder="Name,Age,City&#10;Ada,36,London&#10;Grace,28,Paris"></textarea>'+
  '<label class="flabel">Delimiter</label><select id="delim"><option value="," selected>Comma (,)</option><option value="tab">Tab</option><option value=";">Semicolon (;)</option></select>'+
  '<label class="checkline"><input type="checkbox" id="csvHeader" checked> First row is a header</label>'+
  '<div class="btnrow"><button class="btn" id="convert" type="button">Convert to table</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out");
  var gridCols=0,gridRows=0;
  $("#create",body).onclick=function(){
    var cols=Number($("#cols",body).value),rows=Number($("#rows",body).value);
    if(!Number.isInteger(cols)||cols<1||cols>10){bbErr(body,"Number of columns must be between 1 and 10.");return}
    if(!Number.isInteger(rows)||rows<1||rows>50){bbErr(body,"Number of rows must be between 1 and 50.");return}
    gridCols=cols;gridRows=rows;
    var html='<div class="mdgrid" style="grid-template-columns:repeat('+cols+',minmax(0,1fr))">';
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++)
      html+='<input type="text" class="cell" aria-label="Row '+(r+1)+' column '+(c+1)+'">';
    $("#grid",body).innerHTML=html+"</div>";
    $("#st",body).innerHTML="";
  };
  $("#gen",body).onclick=function(){
    var cells=body.querySelectorAll("#grid .cell");
    if(!cells.length){bbErr(body,'Click "Create grid" first.');return}
    var rows=[];
    for(var r=0;r<gridRows;r++){
      var row=[];
      for(var c=0;c<gridCols;c++)row.push(cells[r*gridCols+c].value);
      rows.push(row);
    }
    /* Markdown tables need a header row; with the header option off,
       emit a blank header so every grid row stays a data row. */
    if(!$("#gridHeader",body).checked)rows.unshift(new Array(gridCols).fill(""));
    setOut("out",mdTableBuild(rows,$("#align",body).value));
    $("#st",body).innerHTML=statusBox("ok","Table generated ✓");
  };
  $("#convert",body).onclick=function(){
    var text=$("#csvIn",body).value;
    if(!text.trim()){bbErr(body,"Please paste some CSV or TSV data to convert.");return}
    var delim=$("#delim",body).value==="tab"?"\t":$("#delim",body).value;
    var rows=mdTableParseDelimited(text,delim);
    if(!rows.length){bbErr(body,"Please paste some CSV or TSV data to convert.");return}
    for(var i=1;i<rows.length;i++){
      if(rows[i].length!==rows[0].length){
        bbErr(body,"Row "+(i+1)+" has "+rows[i].length+" columns, expected "+rows[0].length+".");return;
      }
    }
    if(!$("#csvHeader",body).checked)rows.unshift(new Array(rows[0].length).fill(""));
    setOut("out",mdTableBuild(rows,$("#align",body).value));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
};

/* ----- 45. README Generator ----- */
