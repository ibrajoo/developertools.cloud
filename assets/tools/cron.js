/* developertools.cloud tool builder: cron (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["cron"]=function(body){
  body.innerHTML='<label class="flabel">Cron expression (5 fields: minute hour day-of-month month day-of-week)</label><input type="text" class="mono" id="in" value="0 9 * * 1-5" />'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Explain & compute next runs</button></div><div id="st"></div><div id="desc"></div><div id="next"></div>'+
  '<div class="btnrow"><button class="btn secondary ex" type="button" data-ex="* * * * *">Every minute</button><button class="btn secondary ex" type="button" data-ex="0 0 * * *">Daily at midnight</button><button class="btn secondary ex" type="button" data-ex="*/15 * * * *">Every 15 minutes</button><button class="btn secondary ex" type="button" data-ex="0 9 * * 1">Mondays at 9 AM</button></div>';
  body.querySelectorAll(".ex").forEach(function(b){b.onclick=function(){$("#in").value=b.dataset.ex;$("#run").click()}});
  $("#run",body).onclick=function(){
    var parts=$("#in").value.trim().split(/\s+/);
    if(parts.length!==5){$("#st").innerHTML=statusBox("err","A standard cron expression consists of 5 fields.");$("#desc").innerHTML="";$("#next").innerHTML="";return}
    var normalized=[];
    for(var i=0;i<5;i++){var f=CRON_FIELDS[i];
      var norm=cronNormalizeField(parts[i],i);
      if(norm===null){$("#st").innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+(i===3?"Allowed names: JAN-DEC":i===4?"Allowed names: SUN-SAT":"This field accepts numbers only"));$("#desc").innerHTML="";$("#next").innerHTML="";return}
      var verr=cronValidateField(norm,f);
      if(verr){$("#st").innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+verr);$("#desc").innerHTML="";$("#next").innerHTML="";return}
      normalized.push(norm)}
    parts=normalized;
    $("#st").innerHTML=statusBox("ok","Valid expression ✓");
    $("#desc").innerHTML='<div class="kv"><div class="cell"><div class="k">Plain-language explanation</div><div style="font-weight:700">'+esc(cronHuman(parts))+'</div></div></div>';
    $("#next").innerHTML=cronNextHtml(parts);
  };
};
