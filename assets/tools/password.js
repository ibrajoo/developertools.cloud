/* developertools.cloud tool builder: password (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["password"]=function(body){
  body.innerHTML='<label class="flabel">Length: <span id="lenVal">16</span></label><input type="range" id="len" min="6" max="64" value="16" />'+
  '<label class="checkline"><input type="checkbox" id="lower" checked /> Lowercase (a-z)</label>'+
  '<label class="checkline"><input type="checkbox" id="upper" checked /> Uppercase (A-Z)</label>'+
  '<label class="checkline"><input type="checkbox" id="digits" checked /> Digits (0-9)</label>'+
  '<label class="checkline"><input type="checkbox" id="symbols" checked /> Symbols (!@#$…)</label>'+
  '<label class="checkline"><input type="checkbox" id="noamb" /> Exclude look-alike characters (0/O, 1/l)</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate password</button></div>'+
  outPre("out")+'<div class="meter"><i id="meterBar"></i></div><p id="strength" style="font-size:.92rem;color:var(--muted)"></p><div id="st"></div>';
  $("#len",body).addEventListener("input",function(){$("#lenVal").textContent=$("#len").value});
  $("#run",body).onclick=function(){
    var classes=[];
    if($("#lower").checked)classes.push("abcdefghijklmnopqrstuvwxyz");
    if($("#upper").checked)classes.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if($("#digits").checked)classes.push("0123456789");
    if($("#symbols").checked)classes.push("!@#$%^&*()-_=+[]{}<>?");
    if($("#noamb").checked)classes=classes.map(function(c){return c.replace(/[0O1lI|]/g,"")})
      .filter(function(c){return c.length>0});
    var sets=classes.join("");
    if(!sets){$("#st").innerHTML=statusBox("err","Select at least one character set.");
      setOut("out","");$("#meterBar").style.width="0%";$("#strength").textContent="";return}
    $("#st").innerHTML="";
    var len=parseInt($("#len").value,10);
    /* Unbiased index via rejection sampling (plain % would favour the
       first characters of the set). */
    function randIdx(n){
      var limit=Math.floor(4294967296/n)*n,buf=new Uint32Array(1),x;
      do{crypto.getRandomValues(buf);x=buf[0]}while(x>=limit);
      return x%n;
    }
    /* Guarantee at least one character from every selected class, fill
       the rest from the union, then Fisher\u2013Yates shuffle so the
       guaranteed characters are not in predictable positions. */
    var chars=classes.map(function(c){return c[randIdx(c.length)]});
    while(chars.length<len)chars.push(sets[randIdx(sets.length)]);
    for(var i=chars.length-1;i>0;i--){var j=randIdx(i+1),tmp=chars[i];chars[i]=chars[j];chars[j]=tmp}
    var pw=chars.join("");
    setOut("out",pw);
    var entropy=len*Math.log2(sets.length);
    $("#meterBar").style.width=Math.min(100,entropy/1.4)+"%";
    $("#strength").textContent="Approximate strength: "+Math.round(entropy)+" bits of entropy — "+(entropy<50?"weak":entropy<80?"medium":entropy<110?"strong":"excellent");
  };
  $("#run",body).click();
};
;
"use strict";
