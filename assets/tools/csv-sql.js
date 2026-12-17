/* developertools.cloud tool builder: csv-sql (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function baCsvUnclosedQuoteRow(text){
  var inQ=false,line=1,quoteLine=1;
  for(var i=0;i<text.length;i++){
    var c=text[i];
    if(c==="\n"&&!inQ)line++;
    else if(c==='"'){
      if(inQ){
        if(text[i+1]==='"')i++;
        else inQ=false;
      }else{inQ=true;quoteLine=line}
    }else if(c==="\n"&&inQ)line++;
  }
  return inQ?quoteLine:null;
}
BUILDERS["csv-sql"]=function(body){
  ioPanel(body,"in","id,name,age,active\n1,Ada,36,true\n2,Bob,28,false","out",
   '<button class="btn" id="run" type="button">Convert to SQL</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .sql</button>');
  baSqlOptions(body,
   baCheckLine("header","First row is a header",true)+
   baCheckLine("infer","Infer column types from values (otherwise all columns are TEXT)",true));
  baNote(body,"Header names become column names (spaces and invalid characters are replaced — see the result). Empty cells become NULL. Strings are escaped by doubling single quotes. Nothing is executed.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter CSV first — the input is empty."))return;
    var table=baValidTableName(body);
    if(table===null)return;
    var unclosed=baCsvUnclosedQuoteRow(text);
    if(unclosed!==null){
      baErr(body,"Unclosed quote in the CSV — check row "+unclosed+".");return;
    }
    var rows=parseCSV(text);
    if(!rows.length){baErr(body,"No rows found — the CSV is empty.");return}
    var useHeader=$("#header",body).checked;
    var headerRow,dataRows;
    if(useHeader){
      headerRow=rows[0];dataRows=rows.slice(1);
      if(!dataRows.length){baErr(body,"The CSV contains headers but no data rows.");return}
    }else{
      headerRow=rows[0].map(function(_,i){return "col"+(i+1)});
      dataRows=rows;
    }
    if(headerRow.length>64){baErr(body,"Too many columns — the maximum is 64.");return}
    if(dataRows.length>10000){baErr(body,"Too many rows — the maximum is 10,000 rows per conversion.");return}
    for(var i=0;i<dataRows.length;i++){
      if(dataRows[i].length!==headerRow.length){
        baErr(body,"Row "+(i+1)+" has "+dataRows[i].length+" field(s) but the header has "+headerRow.length+" — every row must have the same number of fields.");return;
      }
    }
    var renames=[],used={};
    var columns=headerRow.map(function(original,index){
      var name;
      if(useHeader){
        name=original.trim().replace(/[^A-Za-z0-9_]+/g,"_").replace(/^\d+/,"").replace(/_+$/,"");
        if(!name||!/^[A-Za-z_]/.test(name))name="col"+(index+1);
      }else name=original;
      var base=name,suffix=2;
      while(used[name]){name=base+"_"+suffix;suffix++}
      used[name]=true;
      if(useHeader&&name!==original)renames.push('"'+original+'" → "'+name+'"');
      return name;
    });
    var infer=$("#infer",body).checked;
    var types=columns.map(function(_,col){
      if(!infer)return "TEXT";
      var values=dataRows.map(function(row){return row[col]}).filter(function(x){return x!==""});
      if(!values.length)return "TEXT";
      if(values.every(function(x){return /^-?\d+$/.test(x)}))return "INTEGER";
      if(values.every(function(x){return /^-?(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?$/.test(x)}))return "REAL";
      if(values.every(function(x){return /^(true|false)$/i.test(x)}))return "BOOLEAN";
      return "TEXT";
    });
    var rendered=dataRows.map(function(row){
      return row.map(function(cell,col){
        if(cell==="")return "NULL";
        if(types[col]==="INTEGER"||types[col]==="REAL")return cell;
        if(types[col]==="BOOLEAN")return /^true$/i.test(cell)?"TRUE":"FALSE";
        return baSqlString(cell);
      });
    });
    setOut("out",baSqlGenerate(table,$("#dialect",body).value,columns,types,rendered,
      $("#create",body).checked,$("#multi",body).checked));
    var summary="Converted ✓ — "+dataRows.length+" row(s), "+columns.length+" column(s).";
    if(renames.length){
      $("#st",body).innerHTML=statusBox("warn",summary+" Headers renamed: "+renames.join(", "));
    }else{
      $("#st",body).innerHTML=statusBox("ok",summary);
    }
  };
  baWireCopyDownload(body,"output.sql","text/plain");
};

/* ----- 59. SQL Minifier ----- */
