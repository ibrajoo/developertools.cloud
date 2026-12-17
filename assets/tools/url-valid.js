/* developertools.cloud tool builder: url-valid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["url-valid"]=function(body){
  body.innerHTML='<label class="flabel">URL</label><div class="row"><div><input type="text" class="mono" id="in" placeholder="https://example.com:8080/path?q=1#top" /></div><div class="shrink"><button class="btn" id="run" type="button">Validate & parse</button></div></div><div id="res"></div>';
  $("#run",body).onclick=function(){
    var v=$("#in").value.trim(); var u;
    try{u=new URL(v)}catch(e){$("#res").innerHTML=statusBox("err","That is not a valid URL — include the scheme and domain, like https://example.com/path.");return}
    if((u.protocol!=="http:"&&u.protocol!=="https:")||!u.hostname){$("#res").innerHTML=statusBox("err","Invalid URL: it must start with http:// or https:// and contain a non-empty host name.");return}
    var rows=[["Protocol",u.protocol],["Host",u.hostname],["Port",u.port||"(default)"],["Path",u.pathname],["Query",u.search||"—"],["Fragment",u.hash||"—"],["Origin",u.origin]];
    var params=""; u.searchParams.forEach(function(val,key){params+="<tr><td class='mono'>"+esc(key)+"</td><td class='mono'>"+esc(val)+"</td></tr>"});
    $("#res").innerHTML=statusBox("ok","Valid URL ✓")+'<table class="data">'+rows.map(function(r){return "<tr><th style='width:130px'>"+esc(r[0])+'</th><td class="mono">'+esc(r[1])+"</td></tr>"}).join("")+"</table>"+
      (params?'<label class="flabel">Query parameters</label><table class="data">'+params+"</table>":"");
  };
};
