/* developertools.cloud tool builder: case-converter (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["case-converter"]=function(body){
  body.innerHTML='<label class="flabel">Text</label>'+
  '<textarea id="in" spellcheck="false" style="min-height:90px" placeholder="hello world — or paste any text"></textarea>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Convert</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy all</button></div>'+
  '<div id="st"></div><div id="tbl"></div>'+
  '<p class="note">Only A–Z, a–z, and 0–9 are treated as word characters — other characters act as separators.</p>';
  var last=null;
  function cap(w){return w.charAt(0).toUpperCase()+w.slice(1)}
  function convert(){
    var s=$("#in",body).value;
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);$("#tbl",body).innerHTML="";last=null}
    if(!s.trim()){fail("Enter some text first — there is nothing to convert.");return}
    if(s.length>100000){fail("The text is too long — the limit is 100,000 characters.");return}
    if(!/[A-Za-z0-9]/.test(s)){fail("The text contains no letters or digits — nothing to convert.");return}
    var t=s.replace(/[^A-Za-z0-9]+/g," ");
    t=t.replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2");
    t=t.replace(/([a-z0-9])([A-Z])/g,"$1 $2");
    var words=t.split(" ").filter(function(w){return w.length}).map(function(w){return w.toLowerCase()});
    if(!words.length){fail("The text contains no letters or digits — nothing to convert.");return}
    var rows=[
      ["lowercase",words.join(" ")],
      ["UPPERCASE",words.join(" ").toUpperCase()],
      ["Title Case",words.map(cap).join(" ")],
      ["Sentence case",words.map(function(w,i){return i===0?cap(w):w}).join(" ")],
      ["camelCase",words.map(function(w,i){return i===0?w:cap(w)}).join("")],
      ["PascalCase",words.map(cap).join("")],
      ["snake_case",words.join("_")],
      ["kebab-case",words.join("-")],
      ["CONSTANT_CASE",words.join("_").toUpperCase()],
      ["dot.case",words.join(".")]
    ];
    last=rows;
    $("#st",body).innerHTML="";
    var html='<table class="data" id="cases"><thead><tr><th>Case</th><th>Result</th><th>Copy</th></tr></thead><tbody>';
    rows.forEach(function(r,i){
      html+='<tr><td>'+esc(r[0])+'</td><td class="mono">'+esc(r[1])+'</td>'+
      '<td><button class="btn secondary" type="button" data-copy="'+i+'" aria-label="Copy '+esc(r[0])+' result" style="padding:4px 12px;min-height:2.75rem">Copy</button></td></tr>';
    });
    html+='</tbody></table>';
    $("#tbl",body).innerHTML=html;
    Array.prototype.forEach.call($("#tbl",body).querySelectorAll("[data-copy]"),function(btn){
      btn.onclick=function(){copyText(rows[Number(btn.getAttribute("data-copy"))][1],btn)};
    });
  }
  $("#run",body).onclick=convert;
  $("#cp",body).onclick=function(e){
    if(!last){convert();if(!last)return}
    copyText(last.map(function(r){return r[0]+": "+r[1]}).join("\n"),e.target);
  };
};

/* ----- 62. Slug Generator ----- */
