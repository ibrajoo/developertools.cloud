/* developertools.cloud tool builder: csv-json (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["csv-json"]=function(body){
  ioPanel(body,"in","name,age,city\nAli,30,Cairo\nSara,25,Giza","out",
   '<button class="btn" id="run" type="button">Convert to JSON</button><label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="hdr" checked /> First row is headers</label>');
  $("#run",body).onclick=function(){
    function fail(msg){$("#st").innerHTML=statusBox("err",msg);setOut("out","")}
    var text=$("#in").value;
    var tooBig=sizeError(text,SIZE_LIMITS.csv,"The CSV input");
    if(tooBig){fail(tooBig);return}
    if(!text.trim()){fail("No CSV data — paste some CSV first.");return}
    var parsed=parseCSVInfo(text);
    if(parsed.unclosedQuote){fail("The CSV has an unclosed quoted field (a \" with no closing \") — fix the quoting and try again.");return}
    var rows=parsed.rows;
    if(!rows.length){fail("No CSV data.");return}
    var notes=[],result;
    if(parsed.malformedQuotes)notes.push(parsed.malformedQuotes+" character(s) appeared after a closing quote (for example \"x\"y) and were kept as part of the field — check the quoting");
    var width=rows[0].length;
    if($("#hdr").checked){
      var rawHead=rows[0],head=[],seenHead={},dupes=[],renamedEmpty=0;
      rawHead.forEach(function(h,i){
        var name=h;
        if(name===""){name="column_"+(i+1);renamedEmpty++}
        if(Object.prototype.hasOwnProperty.call(seenHead,name)){
          var base=name,suffix=2;
          while(Object.prototype.hasOwnProperty.call(seenHead,name+"_"+suffix))suffix++;
          name=name+"_"+suffix;dupes.push(base+" (renamed to "+name+")");
        }
        seenHead[name]=1;head.push(name);
      });
      if(dupes.length)notes.push("duplicate header(s) renamed so no column is lost: "+dupes.join(", "));
      if(renamedEmpty)notes.push(renamedEmpty+" empty header(s) named column_N");
      if(width===1&&rows.length>1&&/[;\t]/.test(text.split("\n")[0]))
        notes.push("only one column was found — if your file uses semicolons or tabs as separators, replace them with commas first");
      var ragged=0,dropped=0,filled=0;
      result=rows.slice(1).map(function(r){
        if(r.length!==width){ragged++;if(r.length>width)dropped+=r.length-width;else filled+=width-r.length}
        var o={};head.forEach(function(h,i){o[h]=r[i]===undefined?"":r[i]});return o;
      });
      if(ragged)notes.push(ragged+" ragged row(s) did not match the "+width+" header column(s)"+
        (dropped?"; "+dropped+" extra cell(s) were dropped":"")+
        (filled?"; "+filled+" missing cell(s) were filled with empty strings":""));
    }else{
      result=rows;
      var widths={};rows.forEach(function(r){widths[r.length]=1});
      if(Object.keys(widths).length>1)
        notes.push("rows have differing lengths ("+Object.keys(widths).join(", ")+" cells) — the JSON arrays keep those lengths");
    }
    setOut("out",JSON.stringify(result,null,2));
    var summary="Converted: "+result.length+" records ✓";
    $("#st").innerHTML=notes.length?statusBox("warn",summary+" Note: "+notes.join("; ")+".")
      :statusBox("ok",summary);
  };
};
/* JSONPath subset: $.a.b[0], $.a[*], $.a[?(@.price>10)] */
