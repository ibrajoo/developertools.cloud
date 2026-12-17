/* developertools.cloud tool builder: lorem-ipsum (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["lorem-ipsum"]=function(body){
  var WORDS=["lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate", "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id", "est", "laborum", "perspiciatis", "unde", "omnis", "iste", "natus", "error", "voluptatem", "accusantium", "doloremque", "laudantium", "totam", "rem", "aperiam", "eaque", "ipsa", "quae", "ab", "illo", "inventore", "veritatis", "quasi", "architecto", "beatae", "vitae", "dicta", "explicabo", "nemo", "enim", "ipsam", "voluptatem", "quia", "voluptas", "aspernatur", "odit", "aut", "fugit", "consequuntur", "magni", "dolores", "eos", "ratione", "sequi", "nesciunt", "neque", "porro", "quisquam", "numquam", "eius", "modi", "tempora", "incidunt", "magnam", "quaerat"];
  var CLASSIC="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
  body.innerHTML='<div class="row">'+
  '<div><label class="flabel">Generate</label><select id="unit">'+
  '<option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="3" min="1" max="50" /></div>'+
  '<div><label class="flabel">Sentences per paragraph</label><input type="number" id="sentper" value="5" min="1" max="20" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="classic" checked /> Start with the classic opening ("Lorem ipsum dolor sit amet…")</label>'+
  '<label class="checkline"><input type="checkbox" id="html" /> Wrap paragraphs in HTML &lt;p&gt; tags</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out");
  function randInt(n){
    var limit=Math.floor(4294967296/n)*n,a=new Uint32Array(1);
    do{crypto.getRandomValues(a)}while(a[0]>=limit);
    return a[0]%n;
  }
  function word(){return WORDS[randInt(WORDS.length)]}
  function sentence(){
    var n=4+randInt(9),ws=[];
    for(var i=0;i<n;i++)ws.push(word());
    ws[0]=ws[0].charAt(0).toUpperCase()+ws[0].slice(1);
    return ws.join(" ")+".";
  }
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
  function syncUnit(){
    var unit=$("#unit",body).value;
    $("#count",body).max=unit==="paragraphs"?50:unit==="sentences"?100:1000;
    $("#sentper",body).disabled=unit!=="paragraphs";
  }
  $("#unit",body).onchange=syncUnit;
  syncUnit();
  $("#run",body).onclick=function(){
    var unit=$("#unit",body).value;
    var rawCount=$("#count",body).value.trim();
    var count=Number(rawCount);
    if(rawCount===""||isNaN(count)||Math.floor(count)!==count){fail("Enter a whole number for the count.");return}
    var limit=unit==="paragraphs"?50:unit==="sentences"?100:1000;
    if(count<1||count>limit){fail("Count must be between 1 and "+limit+" for "+unit+".");return}
    var sentper=Number($("#sentper",body).value);
    if(unit==="paragraphs"&&(isNaN(sentper)||Math.floor(sentper)!==sentper||sentper<1||sentper>20)){
      fail("Sentences per paragraph must be between 1 and 20.");return;
    }
    var classic=$("#classic",body).checked,wrap=$("#html",body).checked,out;
    if(unit==="words"){
      var ws=[];
      if(classic){
        var cw=CLASSIC.split(" ");
        ws=cw.slice(0,Math.min(count,cw.length));
        while(ws.length<count)ws.push(word());
      }else{
        while(ws.length<count)ws.push(word());
        ws[0]=ws[0].charAt(0).toUpperCase()+ws[0].slice(1);
      }
      out=ws.join(" ");
      if(wrap)out="<p>"+out+"</p>";
    }else if(unit==="sentences"){
      var ss=[];
      for(var i=0;i<count;i++)ss.push(classic&&i===0?CLASSIC:sentence());
      out=ss.join(" ");
      if(wrap)out="<p>"+out+"</p>";
    }else{
      var paras=[];
      for(var p=0;p<count;p++){
        var ps=[];
        for(var s2=0;s2<sentper;s2++)ps.push(classic&&p===0&&s2===0?CLASSIC:sentence());
        paras.push(ps.join(" "));
      }
      out=wrap?paras.map(function(x){return"<p>"+x+"</p>"}).join("\n\n"):paras.join("\n\n");
    }
    $("#st",body).innerHTML="";
    setOut("out",out);
  };
  $("#run",body).click();
};

/* ----- 68. QR Code Reader ----- */
