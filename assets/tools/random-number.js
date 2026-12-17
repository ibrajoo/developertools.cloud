/* developertools.cloud tool builder: random-number (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["random-number"]=function(body){
  body.innerHTML='<div class="row">'+
  '<div><label class="flabel">Minimum</label><input type="number" id="min" value="1" /></div>'+
  '<div><label class="flabel">Maximum</label><input type="number" id="max" value="100" /></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="5" min="1" max="1000" /></div>'+
  '<div><label class="flabel">Type</label><select id="type">'+
  '<option value="int">Whole numbers (integers)</option><option value="dec">Decimals</option></select></div>'+
  '<div><label class="flabel">Decimal places</label><input type="number" id="places" value="2" min="0" max="10" disabled /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="unique" /> No duplicates (integers only)</label>'+
  '<label class="checkline"><input type="checkbox" id="sort" /> Sort results</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy all</button></div>'+
  '<div id="st"></div>'+outPre("out")+'<p class="note" id="summary"></p>'+
  '<p class="note">Numbers use crypto.getRandomValues — the browser\'s secure random source, not Math.random(). "No duplicates" only applies to whole numbers. Decimal results are &gt;= minimum and &lt; maximum.</p>';
  $("#type",body).onchange=function(){$("#places",body).disabled=$("#type",body).value!=="dec"};
  function randUint32(){
    var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0];
  }
  function randIntRange(min,max){
    var r=max-min+1,limit=Math.floor(4294967296/r)*r,v;
    do{v=randUint32()}while(v>=limit);
    return min+(v%r);
  }
  function randUnit(){
    var a=new Uint32Array(2);crypto.getRandomValues(a);
    return ((a[0]>>>5)*67108864+(a[1]>>>6))/9007199254740992;
  }
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    setOut("out","");
    $("#summary",body).textContent="";
  }
  $("#run",body).onclick=function(){
    var type=$("#type",body).value;
    var minRaw=$("#min",body).value.trim(),maxRaw=$("#max",body).value.trim();
    var min=Number(minRaw),max=Number(maxRaw);
    if(minRaw===""||maxRaw===""||isNaN(min)||isNaN(max)){fail("Enter a minimum and a maximum — both must be numbers.");return}
    if(type==="int"&&(Math.floor(min)!==min||Math.floor(max)!==max)){fail("Minimum and maximum must be whole numbers.");return}
    if(min>=max){fail("The minimum must be smaller than the maximum.");return}
    var countRaw=$("#count",body).value.trim(),count=Number(countRaw);
    if(countRaw===""||isNaN(count)||Math.floor(count)!==count){fail("Enter a whole number for the count.");return}
    if(count<1||count>1000){fail("Count must be between 1 and 1000.");return}
    var places=Number($("#places",body).value);
    if(type==="dec"&&(isNaN(places)||Math.floor(places)!==places||places<0||places>10)){
      fail("Decimal places must be between 0 and 10.");return;
    }
    if(type==="int"&&max-min>2147483647){
      fail("The range is too large — the difference between maximum and minimum must be at most 2,147,483,647.");return;
    }
    var unique=$("#unique",body).checked&&type==="int";
    var rangeSize=max-min+1;
    if(unique&&count>rangeSize){
      fail("Cannot generate "+count+" unique numbers in the range "+min+"–"+max+" — only "+rangeSize+" unique values exist.");return;
    }
    var nums=[],i;
    if(type==="int"){
      if(unique){
        var seen={};
        while(nums.length<count){
          var v=randIntRange(min,max);
          if(!seen[v]){seen[v]=1;nums.push(v)}
        }
      }else{
        for(i=0;i<count;i++)nums.push(randIntRange(min,max));
      }
    }else{
      for(i=0;i<count;i++)nums.push(min+randUnit()*(max-min));
    }
    if($("#sort",body).checked)nums.sort(function(a,b){return a-b});
    var lines=nums.map(function(n){
      if(type!=="dec")return String(n);
      var s=n.toFixed(places),step=Math.pow(10,-places);
      /* Rounding must not push the displayed value outside [min, max):
         e.g. 0.6 at 0 places in [0,1) would display as "1". */
      if(parseFloat(s)>=max&&max-step>=min)s=(max-step).toFixed(places);
      else if(parseFloat(s)<min&&min+step<max)s=(min+step).toFixed(places);
      return s;
    });
    $("#st",body).innerHTML="";
    setOut("out",lines.join("\n"));
    $("#summary",body).textContent="Generated "+count+" number(s) between "+min+" and "+max+".";
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#run",body).click();
};


/* ---------- Wave 2 Batch D: crypto / validators / converters (tools 71-80) ---------- */
/* Native WebCrypto / Intl / hand-written JavaScript only — no new libraries.
   Reference repos in the registry are design references only; no code was
   copied or vendored from them. All processing stays in the browser. */
