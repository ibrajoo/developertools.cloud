/* developertools.cloud tool builder: json-sql (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["json-sql"]=function(body){
  ioPanel(body,"in",'[{"id":1,"name":"Ada","age":36,"active":true},{"id":2,"name":"Bob","age":28,"active":false}]',"out",
   '<button class="btn" id="run" type="button">Convert to SQL</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .sql</button>');
  baSqlOptions(body);
  baNote(body,"Strings are escaped by doubling single quotes. Nested objects and arrays are stored as JSON text. Nothing is executed — the output is SQL text for you to run.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var table=baValidTableName(body);
    if(table===null)return;
    var v=r.value,rows;
    if(Array.isArray(v)){
      if(v.length===0){baErr(body,"The JSON array is empty — there are no rows to convert.");return}
      rows=v;
    }else if(v!==null&&typeof v==="object")rows=[v];
    else{
      baErr(body,"Top-level value must be an object or an array of objects — a single string, number, boolean, or null cannot become a table row.");return;
    }
    if(rows.length>10000){baErr(body,"Too many rows — the maximum is 10,000 rows per conversion.");return}
    for(var i=0;i<rows.length;i++){
      if(rows[i]===null||typeof rows[i]!=="object"||Array.isArray(rows[i])){
        baErr(body,"Row "+(i+1)+" is not an object — every array item must be an object with the same kind of fields.");return;
      }
      if(Object.keys(rows[i]).length===0){
        baErr(body,"Row "+(i+1)+" is an empty object — there are no columns to convert.");return;
      }
    }
    var columns=[];
    rows.forEach(function(row){
      Object.keys(row).forEach(function(k){if(columns.indexOf(k)===-1)columns.push(k)});
    });
    for(var c=0;c<columns.length;c++){
      if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(columns[c])){
        baErr(body,'Key "'+columns[c]+'" is not a valid column name — use letters, digits, and "_", starting with a letter or "_".');return;
      }
    }
    if(columns.length>64){baErr(body,"Too many columns — the maximum is 64.");return}
    var nonFinite=null;
    (function scan(x,path){
      if(nonFinite)return;
      if(typeof x==="number"&&!isFinite(x)){nonFinite=path;return}
      if(Array.isArray(x)){x.forEach(function(item,j){scan(item,path?path+"."+j:String(j))});return}
      if(x!==null&&typeof x==="object"){
        Object.keys(x).forEach(function(k){scan(x[k],path?path+"."+k:k)});
      }
    })(rows,"");
    if(nonFinite){
      baErr(body,'Number at "'+nonFinite+'" is too large to represent (Infinity) — JSON numbers must be finite.');return;
    }
    var types=columns.map(function(col){
      var seen={};
      rows.forEach(function(row){
        var val=row[col];
        if(val===null||val===undefined)return;
        if(typeof val==="number")seen[Number.isInteger(val)?"integer":"real"]=true;
        else if(typeof val==="boolean")seen.boolean=true;
        else seen.text=true;
      });
      var kinds=Object.keys(seen);
      if(kinds.length===1&&kinds[0]==="integer")return "INTEGER";
      if(kinds.length&&kinds.every(function(k){return k==="integer"||k==="real"}))return "REAL";
      if(kinds.length===1&&kinds[0]==="boolean")return "BOOLEAN";
      return "TEXT";
    });
    function render(val){
      if(val===null||val===undefined)return "NULL";
      if(typeof val==="boolean")return val?"TRUE":"FALSE";
      if(typeof val==="number")return JSON.stringify(val);
      if(typeof val==="string")return baSqlString(val);
      return baSqlString(JSON.stringify(val));
    }
    var rendered=rows.map(function(row){
      return columns.map(function(col){return render(row[col])});
    });
    var sql=baSqlGenerate(table,$("#dialect",body).value,columns,types,rendered,
      $("#create",body).checked,$("#multi",body).checked);
    /* Quote the table name in INSERT the same way CREATE TABLE does,
       so reserved words (order, user, group) stay valid SQL. The table
       name is validated to [A-Za-z0-9_] above, so this cannot misfire
       on the statement lines baSqlGenerate emits. */
    var quote=$("#dialect",body).value==="mysql"?"`":'"';
    sql=sql.replace(new RegExp("^INSERT INTO "+table+" ","gm"),
      "INSERT INTO "+quote+table+quote+" ");
    setOut("out",sql);
    $("#st",body).innerHTML=statusBox("ok","Converted ✓ — "+rows.length+" row(s), "+columns.length+" column(s).");
  };
  baWireCopyDownload(body,"output.sql","text/plain");
};

/* ----- 58. CSV to SQL ----- */
