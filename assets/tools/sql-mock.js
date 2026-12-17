/* developertools.cloud tool builder: sql-mock (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["sql-mock"]=function(body){
  var FIRST_NAMES=["James","Mary","John","Patricia","Robert","Jennifer","Michael","Linda","William","Elizabeth","David","Barbara","Richard","Susan","Joseph","Jessica","Thomas","Sarah","Charles","Karen","Daniel","Nancy","Matthew","Lisa","Donald","Betty","Mark","Margaret","Steven","Sandra","Paul","Ashley","Andrew","Kimberly","Joshua","Emily","Kenneth","Michelle","Kevin","Dorothy"];
  var LAST_NAMES=["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Rodriguez","Martinez","Hernandez","Lopez","Gonzalez","Wilson","Anderson","Thomas","Taylor","Moore","Jackson","Martin","Lee","Perez","Thompson","White","Harris","Sanchez","Clark","Ramirez","Lewis","Robinson","Walker","Young","Allen","King","Wright","Scott","Torres","Nguyen","Hill","O'Brien"];
  var DOMAINS=["example.com","mail.com","test.org"];
  var TYPES=["name","email","int","date","uuid","boolean"];
  body.innerHTML='<div class="row"><div><label class="flabel">Table name</label><input type="text" class="mono" id="tname" value="users" /></div>'+
  '<div><label class="flabel">Dialect</label><select id="dialect"><option value="standard">Standard SQL</option><option value="postgres">PostgreSQL</option><option value="mysql">MySQL</option><option value="sqlite">SQLite</option></select></div></div>'+
  '<label class="flabel">Columns</label><table class="data"><thead><tr><th scope="col">Column name</th><th scope="col">Type</th><th scope="col"><span class="sr-only">Remove</span></th></tr></thead><tbody id="cols"></tbody></table>'+
  '<div class="btnrow"><button class="btn secondary" id="addCol" type="button">Add column</button></div>'+
  '<div class="row"><div><label class="flabel">Number of rows</label><input type="number" id="rows" value="10" min="1" max="1000" /></div>'+
  '<div><label class="flabel">Seed (optional — same seed gives the same rows)</label><input type="number" id="seed" value="42" /></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate SQL</button><button class="btn secondary" id="cp" type="button">Copy SQL</button><button class="btn secondary" id="dl" type="button">Download .sql</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Mock data is generated locally with a seeded random generator — no real personal data is used.</p>';
  function addColumn(name,type){
    var tr=document.createElement("tr");
    var options=TYPES.map(function(t){
      return '<option value="'+t+'"'+(t===type?" selected":"")+'>'+t+'</option>';
    }).join("");
    tr.innerHTML='<td><input type="text" class="mono cname" value="'+esc(name)+'" aria-label="Column name" /></td>'+
      '<td><select class="ctype" aria-label="Column type">'+options+'</select></td>'+
      '<td style="width:52px"><button class="btn secondary removeCol" type="button" aria-label="Remove column">×</button></td>';
    function syncColLabels(){
      var n=tr.querySelector(".cname").value.trim();
      tr.querySelector(".cname").setAttribute("aria-label",n?"Column name: "+n:"Column name");
      tr.querySelector(".ctype").setAttribute("aria-label",n?"Type for column "+n:"Column type");
      tr.querySelector(".removeCol").setAttribute("aria-label",n?"Remove column "+n:"Remove column");
    }
    tr.querySelector(".cname").addEventListener("input",syncColLabels);
    syncColLabels();
    tr.querySelector(".removeCol").onclick=function(){tr.remove()};
    $("#cols",body).appendChild(tr);
  }
  addColumn("id","int"); addColumn("name","name"); addColumn("email","email"); addColumn("created_at","date");
  $("#addCol",body).onclick=function(){addColumn("","name")};
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function fail(msg){setOut("out",""); $("#st",body).innerHTML=statusBox("err",msg)}
  $("#run",body).onclick=function(){
    var table=$("#tname",body).value.trim();
    if(!table){fail("Enter a table name.");return}
    if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)){
      fail("Table name must start with a letter or underscore and contain only letters, digits, and underscores.");return;
    }
    var rowsEls=Array.prototype.slice.call(body.querySelectorAll("#cols tr"));
    if(!rowsEls.length){fail("Add at least one column.");return}
    var columns=rowsEls.map(function(tr){
      return {name:tr.querySelector(".cname").value.trim(),type:tr.querySelector(".ctype").value};
    });
    var i;
    for(i=0;i<columns.length;i++){
      if(!columns[i].name){fail("Every column needs a name.");return}
    }
    for(i=0;i<columns.length;i++){
      if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(columns[i].name)){
        fail("Column names must start with a letter or underscore and contain only letters, digits, and underscores.");return;
      }
    }
    var seen={};
    for(i=0;i<columns.length;i++){
      var key=columns[i].name.toLowerCase();
      if(seen[key]){fail("Duplicate column name: "+columns[i].name+". Column names must be unique.");return}
      seen[key]=true;
    }
    var rowText=$("#rows",body).value.trim();
    if(!/^[+-]?\d+$/.test(rowText)){fail("Row count must be a whole number between 1 and 1000.");return}
    var rowCount=parseInt(rowText,10);
    if(rowCount<1||rowCount>1000){fail("Row count must be a whole number between 1 and 1000.");return}
    var seedText=$("#seed",body).value.trim();
    var seed;
    if(seedText===""){
      seed=crypto.getRandomValues(new Uint32Array(1))[0];
    }else{
      if(!/^[+-]?\d+$/.test(seedText)){fail("Seed must be a whole number.");return}
      seed=parseInt(seedText,10);
    }
    var rand=mulberry32(seed);
    var dialect=$("#dialect",body).value;
    var quote=dialect==="mysql"?"`":'"';
    function ident(name){return quote+name+quote}
    function sqlString(value){return "'"+String(value).replace(/'/g,"''")+"'"}
    function pick(pool){return pool[Math.floor(rand()*pool.length)]}
    var emailCounter=0;
    var hasNameColumn=columns.some(function(c){return c.type==="name"});
    var lines=["-- Mock data for "+table+" ("+rowCount+" rows, seed "+seed+")"];
    for(var r=1;r<=rowCount;r++){
      var rowName=null, rowNameUsed=false;
      function generateName(){
        if(rowName===null)rowName=pick(FIRST_NAMES)+" "+pick(LAST_NAMES);
        return rowName;
      }
      var values=columns.map(function(col){
        if(col.type==="int"){
          return col.name==="id"?String(r):String(1+Math.floor(rand()*10000));
        }
        if(col.type==="name"){
          if(hasNameColumn&&!rowNameUsed){rowNameUsed=true;return sqlString(generateName())}
          return sqlString(pick(FIRST_NAMES)+" "+pick(LAST_NAMES));
        }
        if(col.type==="email"){
          var domain=DOMAINS[emailCounter%DOMAINS.length]; emailCounter++;
          if(hasNameColumn){
            var local=generateName().toLowerCase().replace(/'/g,"").replace(/[^a-z0-9]+/g,".").replace(/^\.+|\.+$/g,"");
            return sqlString(local+"@"+domain);
          }
          return sqlString("user"+(1+Math.floor(rand()*10000))+"@"+domain);
        }
        if(col.type==="date"){
          var start=Date.UTC(2020,0,1);
          var span=Math.round((Date.UTC(2026,11,31)-start)/86400000);
          var d=new Date(start+Math.floor(rand()*(span+1))*86400000);
          return sqlString(d.toISOString().slice(0,10));
        }
        if(col.type==="uuid"){
          var uuid="xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(ch){
            if(ch==="y")return "89ab"[Math.floor(rand()*4)];
            return Math.floor(rand()*16).toString(16);
          });
          return sqlString(uuid);
        }
        var bool=rand()<0.5;
        return dialect==="mysql"?(bool?"1":"0"):(bool?"true":"false");
      });
      lines.push("INSERT INTO "+ident(table)+" ("+columns.map(function(c){return ident(c.name)}).join(", ")+") VALUES ("+values.join(", ")+");");
    }
    setOut("out",lines.join("\n"));
    $("#st",body).innerHTML=statusBox("ok","Generated ✓");
  };
  $("#cp",body).onclick=function(e){
    var value=$("#out",body).textContent;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to copy yet — generate SQL first.");return}
    copyText(value,e.target);
  };
  $("#dl",body).onclick=function(){
    var value=$("#out",body).textContent;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to download yet — generate SQL first.");return}
    var table=$("#tname",body).value.trim()||"mock-data";
    download(table+".sql",value,"text/plain;charset=utf-8");
  };
};
