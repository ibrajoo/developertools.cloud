/* developertools.cloud tool builder: cron-builder (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["cron-builder"]=function(body){
  var FIELD_UI=[
    {label:"Minute (0–59)",kind:"numeric",modes:[["every","Every"],["specific","Specific value"],["range","Range"],["step","Every N minutes"]]},
    {label:"Hour (0–23)",kind:"numeric",modes:[["every","Every"],["specific","Specific value"],["range","Range"],["step","Every N hours"]]},
    {label:"Day of month (1–31)",kind:"checks",modes:[["every","Every"],["specific","Specific values"],["range","Range"]]},
    {label:"Month (1–12)",kind:"checks",modes:[["every","Every"],["specific","Specific months"]]},
    {label:"Day of week (0–7)",kind:"checks",modes:[["every","Every"],["specific","Specific weekdays"]]}
  ];
  var MONTH_LABELS=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  var DOW_LABELS=["SUN","MON","TUE","WED","THU","FRI","SAT"];
  function checkValues(i){
    if(i===2){var a=[];for(var d=1;d<=31;d++)a.push({value:d,label:String(d)});return a}
    if(i===3)return MONTH_LABELS.map(function(label,idx){return {value:idx+1,label:label}});
    return DOW_LABELS.map(function(label,idx){return {value:idx,label:label}});
  }
  var cards=FIELD_UI.map(function(cfg,i){
    var f=CRON_FIELDS[i];
    var modeOptions=cfg.modes.map(function(m){return '<option value="'+m[0]+'">'+esc(m[1])+'</option>'}).join("");
    var controls="";
    if(cfg.kind==="numeric"){
      controls='<div class="ctl ctl-specific hidden"><label class="flabel">Value</label>'+
        '<input type="number" class="num specificVal" min="'+f.min+'" max="'+f.max+'" value="'+f.min+'" data-min="'+f.min+'" data-max="'+f.max+'" />'+
        '<div class="listNote hidden" style="color:var(--muted);font-size:.92rem;margin-top:6px"></div></div>'+
        '<div class="ctl ctl-range hidden"><div class="row"><div><label class="flabel">From</label>'+
        '<input type="number" class="num rangeFrom" min="'+f.min+'" max="'+f.max+'" value="'+f.min+'" data-min="'+f.min+'" data-max="'+f.max+'" /></div>'+
        '<div><label class="flabel">To</label>'+
        '<input type="number" class="num rangeTo" min="'+f.min+'" max="'+f.max+'" value="'+f.max+'" data-min="'+f.min+'" data-max="'+f.max+'" /></div></div></div>'+
        '<div class="ctl ctl-step hidden"><label class="flabel">Step</label>'+
        '<input type="number" class="num stepVal" min="1" max="'+f.max+'" value="15" data-min="1" data-max="'+f.max+'" data-step="1" /></div>';
    }else{
      var checks=checkValues(i).map(function(item){
        return '<label class="checkline" style="padding:3px 0;min-width:58px"><input type="checkbox" class="checkVal" value="'+item.value+'" /> '+esc(item.label)+'</label>';
      }).join("");
      controls='<div class="ctl ctl-specific hidden"><div style="display:flex;flex-wrap:wrap;gap:2px 12px">'+checks+'</div></div>';
      if(i===2){
        controls+='<div class="ctl ctl-range hidden"><div class="row"><div><label class="flabel">From</label>'+
          '<input type="number" class="num rangeFrom" min="1" max="31" value="1" data-min="1" data-max="31" /></div>'+
          '<div><label class="flabel">To</label>'+
          '<input type="number" class="num rangeTo" min="1" max="31" value="31" data-min="1" data-max="31" /></div></div></div>';
      }
    }
    return '<div class="cron-field" data-field="'+i+'" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-top:10px;background:var(--bg)">'+
      '<label class="flabel">'+esc(cfg.label)+'</label><select class="mode">'+modeOptions+'</select>'+controls+'</div>';
  }).join("");
  body.innerHTML='<div class="btnrow" style="margin-top:0">'+
    '<button class="btn secondary preset" type="button" data-ex="* * * * *">Every minute</button>'+
    '<button class="btn secondary preset" type="button" data-ex="0 0 * * *">Daily at midnight</button>'+
    '<button class="btn secondary preset" type="button" data-ex="*/15 * * * *">Every 15 minutes</button>'+
    '<button class="btn secondary preset" type="button" data-ex="0 9 * * 1-5">Weekdays at 9 AM</button>'+
    '<button class="btn secondary preset" type="button" data-ex="0 0 1 * *">First day of the month</button></div>'+
    '<label class="flabel">Cron expression</label>'+
    '<div id="expr" class="mono" style="border:1px solid var(--border);border-radius:10px;padding:12px;background:var(--surface2);font-size:1.1rem;font-weight:700;word-break:break-word"></div>'+
    '<div id="st"></div><div id="desc"></div><div id="next"></div>'+
    cards+
    '<label class="flabel">Or paste an expression to edit it</label>'+
    '<div class="row"><div><input type="text" class="mono" id="import" placeholder="0 9 * * 1-5" /></div>'+
    '<div class="shrink"><button class="btn secondary" id="load" type="button">Load expression</button></div></div>'+
    '<div class="btnrow"><button class="btn" id="run" type="button">Build &amp; explain</button>'+
    '<button class="btn secondary" id="cp" type="button">Copy expression</button></div>';
  var overrides=[null,null,null,null,null];
  var clampMessage="";
  var currentValid=false, currentError="", currentExpression="";
  function card(i){return body.querySelector('.cron-field[data-field="'+i+'"]')}
  function modeOf(i){return card(i).querySelector(".mode").value}
  function setMode(i,mode){
    card(i).querySelector(".mode").value=mode;
    card(i).querySelectorAll(".ctl").forEach(function(ctl){
      ctl.classList.toggle("hidden",!ctl.classList.contains("ctl-"+mode));
    });
  }
  function numberValue(input){
    var min=parseInt(input.dataset.min,10), max=parseInt(input.dataset.max,10);
    var value=parseInt(input.value,10);
    if(isNaN(value))return min;
    return Math.min(max,Math.max(min,value));
  }
  function assembleField(i){
    if(overrides[i])return overrides[i];
    var mode=modeOf(i), c=card(i);
    if(mode==="every")return "*";
    if(mode==="step"){
      var step=numberValue(c.querySelector(".stepVal"));
      return step===1?"*":"*/"+step;
    }
    if(mode==="range"){
      var from=numberValue(c.querySelector(".rangeFrom"));
      var to=numberValue(c.querySelector(".rangeTo"));
      return from===to?String(from):from+"-"+to;
    }
    if(FIELD_UI[i].kind==="numeric"){
      return String(numberValue(c.querySelector(".specificVal")));
    }
    var selected=[];
    c.querySelectorAll(".checkVal:checked").forEach(function(box){selected.push(parseInt(box.value,10))});
    selected.sort(function(a,b){return a-b});
    if(!selected.length||selected.length===checkValues(i).length)return "*";
    return selected.join(",");
  }
  function update(){
    var parts=[0,1,2,3,4].map(assembleField);
    currentExpression=parts.join(" ");
    $("#expr",body).textContent=currentExpression;
    var normalized=[];
    for(var i=0;i<5;i++){
      var f=CRON_FIELDS[i];
      var norm=cronNormalizeField(parts[i],i);
      if(norm===null){
        currentValid=false;
        currentError="Invalid "+f.name+" field: "+parts[i]+" — "+(i===3?"Allowed names: JAN-DEC":i===4?"Allowed names: SUN-SAT":"This field accepts numbers only");
        $("#st",body).innerHTML=statusBox("err",currentError);
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML=""; return;
      }
      var verr=cronValidateField(norm,f);
      if(verr){
        currentValid=false;
        currentError="Invalid "+f.name+" field: "+parts[i]+" — "+verr;
        $("#st",body).innerHTML=statusBox("err",currentError);
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML=""; return;
      }
      normalized.push(norm);
    }
    parts=normalized;
    currentValid=true; currentError="";
    $("#st",body).innerHTML=clampMessage?statusBox("err",clampMessage):statusBox("ok","Valid expression ✓");
    $("#desc",body).innerHTML='<div class="kv"><div class="cell"><div class="k">Plain-language explanation</div><div style="font-weight:700">'+esc(cronHuman(parts))+'</div></div></div>';
    $("#next",body).innerHTML=cronNextHtml(parts);
  }
  function setChecks(i,expr){
    var values=checkValues(i);
    var selected=values.filter(function(item){return cronFieldMatches(expr,item.value,CRON_FIELDS[i])});
    card(i).querySelectorAll(".checkVal").forEach(function(box){
      box.checked=selected.some(function(item){return item.value===parseInt(box.value,10)});
    });
    return selected.length;
  }
  function setField(i,expr){
    overrides[i]=null;
    var c=card(i);
    var note=c.querySelector(".listNote");
    if(note){note.textContent=""; note.classList.add("hidden")}
    var specificInput=c.querySelector(".specificVal");
    if(specificInput)specificInput.classList.remove("hidden");
    if(expr==="*"){setMode(i,"every");return}
    if(FIELD_UI[i].kind==="numeric"){
      var stepMatch=/^\*\/(\d+)$/.exec(expr);
      if(stepMatch){setMode(i,"step"); c.querySelector(".stepVal").value=stepMatch[1];return}
      var rangeMatch=/^(\d+)-(\d+)$/.exec(expr);
      if(rangeMatch){
        setMode(i,"range");
        c.querySelector(".rangeFrom").value=rangeMatch[1];
        c.querySelector(".rangeTo").value=rangeMatch[2];
        return;
      }
      if(/^\d+$/.test(expr)){setMode(i,"specific"); specificInput.value=expr;return}
      setMode(i,"specific");
      overrides[i]=expr;
      specificInput.classList.add("hidden");
      note.textContent="Values: "+expr;
      note.classList.remove("hidden");
      return;
    }
    if(i===2){
      var domRange=/^(\d+)-(\d+)$/.exec(expr);
      if(domRange){
        setMode(i,"range");
        c.querySelector(".rangeFrom").value=domRange[1];
        c.querySelector(".rangeTo").value=domRange[2];
        return;
      }
    }
    setMode(i,"specific");
    var selectedCount=setChecks(i,expr);
    var isSingle=/^\d+$/.test(expr);
    var isList=/^\d+(,\d+)+$/.test(expr);
    var containsSeven=i===4&&/(^|[,/-])7($|[,/-])/.test(expr);
    if(!isSingle&&!isList&&!containsSeven&&selectedCount<checkValues(i).length){
      overrides[i]=expr;
    }
  }
  function loadExpression(text){
    var parts=text.trim().split(/\s+/);
    if(parts.length!==5||!parts[0]){
      $("#st",body).innerHTML=statusBox("err","A standard cron expression consists of 5 fields.");
      $("#desc",body).innerHTML=""; $("#next",body).innerHTML="";
      return false;
    }
    var normalized=[];
    for(var i=0;i<5;i++){
      var f=CRON_FIELDS[i];
      var norm=cronNormalizeField(parts[i],i);
      if(norm===null){
        $("#st",body).innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+(i===3?"Allowed names: JAN-DEC":i===4?"Allowed names: SUN-SAT":"This field accepts numbers only"));
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML="";
        return false;
      }
      var verr=cronValidateField(norm,f);
      if(verr){
        $("#st",body).innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+verr);
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML="";
        return false;
      }
      normalized.push(norm);
    }
    clampMessage="";
    normalized.forEach(function(expr,i){setField(i,expr)});
    update();
    return true;
  }
  body.querySelectorAll(".cron-field").forEach(function(fieldCard){
    var i=parseInt(fieldCard.dataset.field,10);
    fieldCard.querySelector(".mode").addEventListener("change",function(){
      overrides[i]=null; clampMessage="";
      var note=fieldCard.querySelector(".listNote");
      if(note){note.textContent=""; note.classList.add("hidden")}
      var specificInput=fieldCard.querySelector(".specificVal");
      if(specificInput)specificInput.classList.remove("hidden");
      setMode(i,this.value);
      update();
    });
    fieldCard.querySelectorAll(".checkVal").forEach(function(box){
      box.addEventListener("change",function(){overrides[i]=null; clampMessage=""; update()});
    });
    fieldCard.querySelectorAll(".num").forEach(function(input){
      function handle(isChange){
        overrides[i]=null;
        var min=parseInt(input.dataset.min,10), max=parseInt(input.dataset.max,10);
        var raw=input.value.trim();
        var value=Number(raw);
        if(raw===""||isNaN(value)||!isFinite(value)){
          clampMessage="Value must be between "+min+" and "+max+".";
          if(isChange)input.value=min;
        }else if(value<min||value>max||Math.floor(value)!==value){
          clampMessage=(input.dataset.step&&value===0)?"The step after / must be a positive integer":"Value must be between "+min+" and "+max+".";
          input.value=Math.min(max,Math.max(min,Math.round(value)));
        }else{
          clampMessage="";
        }
        update();
      }
      input.addEventListener("input",function(){handle(false)});
      input.addEventListener("change",function(){handle(true)});
    });
  });
  body.querySelectorAll(".preset").forEach(function(btn){
    btn.onclick=function(){loadExpression(btn.dataset.ex)};
  });
  $("#load",body).onclick=function(){loadExpression($("#import",body).value)};
  $("#run",body).onclick=function(){clampMessage=""; update()};
  $("#cp",body).onclick=function(e){
    if(!currentValid){
      $("#st",body).innerHTML=statusBox("err",currentError||"A standard cron expression consists of 5 fields.");
      return;
    }
    copyText(currentExpression,e.target);
  };
  loadExpression("0 9 * * 1-5");
};
