/* developertools.cloud tool builder: date-calc (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["date-calc"]=function(body){
  body.innerHTML='<label class="flabel">Mode</label><select id="mode"><option value="diff">Difference between two dates</option><option value="add">Add / subtract days</option></select>'+
  '<div id="modeA"><div class="row"><div><label class="flabel">Start date</label><input type="date" id="d1" /></div>'+
  '<div><label class="flabel">End date</label><input type="date" id="d2" /></div></div>'+
  '<div class="btnrow"><button class="btn" id="runA" type="button">Calculate difference</button></div><div id="resA"></div></div>'+
  '<div id="modeB" class="hidden"><div class="row"><div><label class="flabel">Start date</label><input type="date" id="d3" /></div>'+
  '<div><label class="flabel">Days to add (use a negative number to subtract)</label><input type="number" id="days" value="7" step="1" /></div></div>'+
  '<div class="btnrow"><button class="btn" id="runB" type="button">Calculate new date</button></div><div id="resB"></div></div>'+
  '<div id="st"></div>'+
  '<p style="color:var(--muted);font-size:.9rem">Dates are calendar dates in your device\'s local time zone. Time zones and daylight saving time do not change the result.</p>';
  var MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var WEEKDAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function pad(n,width){return String(n).padStart(width||2,"0")}
  function isoOf(y,m,d){return pad(y,4)+"-"+pad(m)+"-"+pad(d)}
  function localIso(date){return isoOf(date.getFullYear(),date.getMonth()+1,date.getDate())}
  function makeDate(y,m,d){
    var date=new Date(2000,m-1,1);
    date.setFullYear(y,m-1,d);
    return date;
  }
  function parseDate(value){
    var m=/^(\d+)-(\d{2})-(\d{2})$/.exec(value||"");
    if(!m)return null;
    var y=parseInt(m[1],10), mo=parseInt(m[2],10), d=parseInt(m[3],10);
    var date=makeDate(y,mo,d);
    if(date.getFullYear()!==y||date.getMonth()!==mo-1||date.getDate()!==d)return null;
    return {y:y,m:mo,d:d,date:date};
  }
  function utcMs(p){
    var date=new Date(Date.UTC(2000,p.m-1,p.d));
    date.setUTCFullYear(p.y);
    return date.getTime();
  }
  function diffDays(a,b){return Math.round((utcMs(b)-utcMs(a))/86400000)}
  function daysInMonth(y,m){return makeDate(y,m+1,0).getDate()}
  function addYears(p,years){
    var y=p.y+years;
    return {y:y,m:p.m,d:Math.min(p.d,daysInMonth(y,p.m))};
  }
  function addMonths(p,months){
    var total=(p.y*12+(p.m-1))+months;
    var y=Math.floor(total/12), m=(total%12)+1;
    return {y:y,m:m,d:Math.min(p.d,daysInMonth(y,m))};
  }
  function breakdown(start,end){
    var years=0;
    while(diffDays(addYears(start,years+1),end)>=0)years++;
    var cursor=addYears(start,years);
    var months=0;
    while(diffDays(addMonths(cursor,months+1),end)>=0)months++;
    cursor=addMonths(cursor,months);
    var days=diffDays(cursor,end);
    var parts=[];
    if(years)parts.push(years+(years===1?" year":" years"));
    if(months)parts.push(months+(months===1?" month":" months"));
    if(days)parts.push(days+(days===1?" day":" days"));
    return parts.length?parts.join(", "):"0 days";
  }
  var today=new Date();
  var plus7=makeDate(today.getFullYear(),today.getMonth()+1,today.getDate()+7);
  $("#d1",body).value=localIso(today);
  $("#d2",body).value=localIso(plus7);
  $("#d3",body).value=localIso(today);
  $("#mode",body).addEventListener("change",function(){
    var add=this.value==="add";
    $("#modeA",body).classList.toggle("hidden",add);
    $("#modeB",body).classList.toggle("hidden",!add);
    $("#st",body).innerHTML="";
  });
  $("#runA",body).onclick=function(){
    var v1=$("#d1",body).value, v2=$("#d2",body).value;
    if(!v1||!v2){
      $("#resA",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Choose both dates.");return;
    }
    var a=parseDate(v1), b=parseDate(v2);
    if(!a||!b){
      $("#resA",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Enter a valid calendar date.");return;
    }
    var days=diffDays(a,b);
    var summary;
    if(days>0)summary="End date is "+days+(days===1?" day":" days")+" after start date";
    else if(days<0)summary="End date is "+Math.abs(days)+(Math.abs(days)===1?" day":" days")+" before start date";
    else summary="Both dates are the same.";
    var bd=days>=0?breakdown(a,b):breakdown(b,a);
    $("#resA",body).innerHTML='<div class="kv">'+
      '<div class="cell"><div class="k">Total days</div><div class="v">'+days+'</div></div>'+
      '<div class="cell"><div class="k">Total hours</div><div class="v">'+(days*24)+'</div></div>'+
      '<div class="cell"><div class="k">Total minutes</div><div class="v">'+(days*1440)+'</div></div>'+
      '<div class="cell"><div class="k">Breakdown</div><div class="v">'+esc(bd)+'</div></div>'+
      '<div class="cell"><div class="k">Summary</div><div style="font-weight:700">'+esc(summary)+'</div></div></div>';
    $("#st",body).innerHTML=statusBox("ok","Calculated ✓");
  };
  $("#runB",body).onclick=function(){
    var value=$("#d3",body).value;
    if(!value){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Choose a start date.");return;
    }
    var start=parseDate(value);
    if(!start){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Enter a valid calendar date.");return;
    }
    var daysText=$("#days",body).value.trim();
    if(!/^[+-]?\d+$/.test(daysText)){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Days must be a whole number between -36500 and 36500.");return;
    }
    var n=parseInt(daysText,10);
    if(n<-36500||n>36500){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Days must be a whole number between -36500 and 36500.");return;
    }
    var result=makeDate(start.y,start.m,start.d+n);
    var ry=result.getFullYear(), rm=result.getMonth()+1, rd=result.getDate();
    if(ry<1||ry>9999){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","The resulting date is out of range.");return;
    }
    var weekday=WEEKDAYS[result.getDay()];
    var label=MONTHS[rm-1]+" "+rd+", "+ry+" ("+isoOf(ry,rm,rd)+")";
    $("#resB",body).innerHTML='<div class="kv">'+
      '<div class="cell"><div class="k">Resulting date</div><div class="v">'+esc(label)+'</div></div>'+
      '<div class="cell"><div class="k">Day of the week</div><div class="v">'+esc(weekday)+'</div></div></div>';
    $("#st",body).innerHTML=statusBox("ok","Calculated ✓");
  };
};
