/* developertools.cloud tool builder: timezone-convert (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var BD_TZ_FALLBACK=["UTC","America/New_York","America/Chicago","America/Denver",
"America/Los_Angeles","America/Toronto","America/Mexico_City","America/Sao_Paulo",
"America/Argentina/Buenos_Aires","Europe/London","Europe/Paris","Europe/Berlin",
"Europe/Madrid","Europe/Rome","Europe/Moscow","Europe/Istanbul","Africa/Cairo",
"Africa/Johannesburg","Africa/Lagos","Asia/Dubai","Asia/Karachi","Asia/Kolkata",
"Asia/Dhaka","Asia/Bangkok","Asia/Singapore","Asia/Shanghai","Asia/Hong_Kong",
"Asia/Tokyo","Asia/Seoul","Australia/Sydney","Australia/Melbourne","Australia/Perth",
"Pacific/Auckland","Pacific/Honolulu"];
var BD_MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var bdTzFormatters={};
function bdTzFormatter(zone){
  if(!bdTzFormatters[zone]){
    bdTzFormatters[zone]=new Intl.DateTimeFormat("en-US",{
      timeZone:zone,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",
      hour:"2-digit",minute:"2-digit",second:"2-digit"
    });
  }
  return bdTzFormatters[zone];
}
function bdTzWallParts(zone,instantMs){
  var parts={},list=bdTzFormatter(zone).formatToParts(new Date(instantMs)),i;
  for(i=0;i<list.length;i++)parts[list[i].type]=list[i].value;
  return {
    y:parseInt(parts.year,10),mo:parseInt(parts.month,10),d:parseInt(parts.day,10),
    h:parseInt(parts.hour,10)%24,mi:parseInt(parts.minute,10),s:parseInt(parts.second,10)
  };
}
function bdTzOffsetMs(zone,instantMs){
  var p=bdTzWallParts(zone,instantMs);
  return Date.UTC(p.y,p.mo-1,p.d,p.h,p.mi,p.s)-instantMs;
}
function bdSameWall(p,wall){
  return p.y===wall.y&&p.mo===wall.mo&&p.d===wall.d&&p.h===wall.h&&p.mi===wall.mi;
}
function bdPad2(n){return (n<10?"0":"")+n}
function bdWallDateText(wall){
  return wall.d+" "+BD_MONTHS[wall.mo-1]+" "+wall.y;
}
function bdTzWallToUtc(zone,wall){
  var guess=Date.UTC(wall.y,wall.mo-1,wall.d,wall.h,wall.mi);
  var off1=bdTzOffsetMs(zone,guess);
  var utc=guess-off1;
  var off2=bdTzOffsetMs(zone,utc);
  if(off2!==off1)utc=guess-off2;
  if(bdSameWall(bdTzWallParts(zone,utc),wall)){
    /* Valid wall time — but it may occur twice (clocks went back). Check
       the offsets either side; an alternate instant that also formats
       back to the same wall time proves ambiguity. Keep the earlier. */
    var offUtc=bdTzOffsetMs(zone,utc);
    var candidates=[bdTzOffsetMs(zone,utc-7200000),bdTzOffsetMs(zone,utc+7200000)];
    for(var i=0;i<candidates.length;i++){
      if(candidates[i]===offUtc)continue;
      var alt=guess-candidates[i];
      if(alt!==utc&&bdSameWall(bdTzWallParts(zone,alt),wall)){
        var earlier=Math.min(utc,alt);
        var earlierDate=new Date(earlier);
        return {
          utcMs:earlier,
          warning:bdPad2(wall.h)+":"+bdPad2(wall.mi)+" on "+bdWallDateText(wall)+
            " occurs twice in "+zone+" — daylight saving ends and clocks go back. "+
            "The earlier occurrence ("+bdPad2(earlierDate.getUTCHours())+":"+
            bdPad2(earlierDate.getUTCMinutes())+" UTC) is shown."
        };
      }
    }
    return {utcMs:utc,warning:null};
  }
  /* DST gap: the wall time does not exist. Binary-search the transition
     instant, shift the wall time forward by the gap, and convert that. */
  var lo=utc-7200000,hi=utc+7200000,offLo=bdTzOffsetMs(zone,lo);
  while(hi-lo>1000){
    var mid=lo+Math.floor((hi-lo)/2000)*1000;
    if(bdTzOffsetMs(zone,mid)===offLo)lo=mid;else hi=mid;
  }
  var transition=hi;
  var offBefore=bdTzOffsetMs(zone,transition-1000);
  var offAfter=bdTzOffsetMs(zone,transition+1000);
  var gap=offAfter-offBefore;
  var correctedGuess=guess+gap;
  var correctedDate=new Date(correctedGuess);
  var correctedWall={
    y:correctedDate.getUTCFullYear(),mo:correctedDate.getUTCMonth()+1,
    d:correctedDate.getUTCDate(),h:correctedDate.getUTCHours(),mi:correctedDate.getUTCMinutes()
  };
  var jumpFrom=new Date(transition+offBefore);
  var jumpTo=new Date(transition+offAfter);
  return {
    utcMs:correctedGuess-offAfter,
    warning:bdPad2(wall.h)+":"+bdPad2(wall.mi)+" on "+bdWallDateText(wall)+
      " does not exist in "+zone+" — clocks jump forward from "+
      bdPad2(jumpFrom.getUTCHours())+":"+bdPad2(jumpFrom.getUTCMinutes())+" to "+
      bdPad2(jumpTo.getUTCHours())+":"+bdPad2(jumpTo.getUTCMinutes())+
      ". The closest valid time ("+bdPad2(correctedWall.h)+":"+bdPad2(correctedWall.mi)+
      ") is shown instead."
  };
}
function bdTzOffsetText(zone,instantMs){
  var totalMinutes=Math.round(bdTzOffsetMs(zone,instantMs)/60000);
  if(totalMinutes===0)return "GMT+0";
  var sign=totalMinutes<0?"-":"+";
  var abs=Math.abs(totalMinutes);
  var hours=Math.floor(abs/60),minutes=abs%60;
  return "GMT"+sign+hours+(minutes?":"+bdPad2(minutes):"");
}
function bdTzFormatConverted(zone,instantMs){
  var fmt=new Intl.DateTimeFormat("en-US",{
    timeZone:zone,weekday:"short",day:"numeric",month:"short",year:"numeric",
    hour:"2-digit",minute:"2-digit",hourCycle:"h23"
  });
  var parts={},list=fmt.formatToParts(new Date(instantMs)),i;
  for(i=0;i<list.length;i++)parts[list[i].type]=list[i].value;
  return parts.weekday+", "+parts.day+" "+parts.month+" "+parts.year+", "+
    bdPad2(parseInt(parts.hour,10)%24)+":"+parts.minute+
    " ("+bdTzOffsetText(zone,instantMs)+")";
}
BUILDERS["timezone-convert"]=function(body){
  body.innerHTML='<label class="flabel">Date and time</label>'+
  '<input type="datetime-local" id="dt" />'+
  '<div class="row"><div><label class="flabel">From timezone</label><select id="fromTz"></select></div>'+
  '<div><label class="flabel">To timezone</label><select id="toTz"></select></div>'+
  '<div class="shrink"><button class="btn" id="swap" type="button">Swap ⇅</button></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="now" type="button">Use current time</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy converted time</button></div>'+
  '<div id="st"></div><div id="res"></div><div id="warn"></div>'+
  bdNote("Daylight saving is handled from the browser's own timezone data (IANA database via Intl). Times that do not exist or occur twice because of a clock change are flagged below the result.");
  var zones;
  try{
    zones=(Intl.supportedValuesOf?Intl.supportedValuesOf("timeZone"):[]).slice();
  }catch(e){zones=[]}
  BD_TZ_FALLBACK.forEach(function(z){
    if(zones.indexOf(z)===-1)zones.push(z);
  });
  var localZone="UTC";
  try{localZone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(e){}
  if(zones.indexOf(localZone)===-1)zones.push(localZone);
  zones.sort();
  ["fromTz","toTz"].forEach(function(id){
    var sel=$("#"+id,body);
    zones.forEach(function(z){
      var o=document.createElement("option");
      o.value=z;o.textContent=z;sel.appendChild(o);
    });
  });
  $("#fromTz",body).value=localZone;
  $("#toTz",body).value="UTC";
  var lastConverted="";
  function setNow(){
    var now=new Date();
    $("#dt",body).value=now.getFullYear()+"-"+bdPad2(now.getMonth()+1)+"-"+
      bdPad2(now.getDate())+"T"+bdPad2(now.getHours())+":"+bdPad2(now.getMinutes());
  }
  function convert(){
    var value=$("#dt",body).value;
    var m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value||"");
    if(!m){
      $("#st",body).innerHTML=statusBox("err","Pick a date and time.");
      $("#res",body).innerHTML="";$("#warn",body).innerHTML="";lastConverted="";
      return;
    }
    var wall={y:+m[1],mo:+m[2],d:+m[3],h:+m[4],mi:+m[5]};
    var check=new Date(Date.UTC(wall.y,wall.mo-1,wall.d,wall.h,wall.mi));
    if(check.getUTCFullYear()!==wall.y||check.getUTCMonth()!==wall.mo-1||
       check.getUTCDate()!==wall.d||check.getUTCHours()!==wall.h||
       check.getUTCMinutes()!==wall.mi){
      $("#st",body).innerHTML=statusBox("err","Pick a date and time.");
      $("#res",body).innerHTML="";$("#warn",body).innerHTML="";lastConverted="";
      return;
    }
    $("#st",body).innerHTML="";
    var fromZone=$("#fromTz",body).value,toZone=$("#toTz",body).value;
    var converted=bdTzWallToUtc(fromZone,wall);
    lastConverted=bdTzFormatConverted(toZone,converted.utcMs);
    $("#res",body).innerHTML=bdKv([
      ["Converted time",lastConverted],
      ["From offset",bdTzOffsetText(fromZone,converted.utcMs)],
      ["To offset",bdTzOffsetText(toZone,converted.utcMs)],
      ["UTC equivalent",new Date(converted.utcMs).toISOString().replace(/\.\d{3}Z$/,"Z")]
    ]);
    $("#warn",body).innerHTML=converted.warning?statusBox("warn",converted.warning):"";
  }
  ["dt","fromTz","toTz"].forEach(function(id){
    $("#"+id,body).addEventListener("input",convert);
    $("#"+id,body).addEventListener("change",convert);
  });
  $("#swap",body).onclick=function(){
    var tmp=$("#fromTz",body).value;
    $("#fromTz",body).value=$("#toTz",body).value;
    $("#toTz",body).value=tmp;
    convert();
  };
  $("#now",body).onclick=function(){setNow();convert()};
  $("#cp",body).onclick=function(e){copyText(lastConverted,e.target)};
  setNow();
  convert();
};


/* ---------- Wave 3 extra: top-10 highest-demand tools (81-90) ---------- */
