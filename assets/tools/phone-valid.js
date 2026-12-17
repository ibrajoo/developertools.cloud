/* developertools.cloud tool builder: phone-valid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var CALLING_CODES={"1":"United States / Canada (NANP)","7":"Russia / Kazakhstan",
"20":"Egypt","27":"South Africa","31":"Netherlands","33":"France","34":"Spain",
"39":"Italy","41":"Switzerland","43":"Austria","44":"United Kingdom","48":"Poland",
"49":"Germany","52":"Mexico","55":"Brazil","60":"Malaysia","61":"Australia",
"62":"Indonesia","63":"Philippines","64":"New Zealand","65":"Singapore","81":"Japan",
"82":"South Korea","84":"Vietnam","86":"China","90":"Turkiye","91":"India",
"353":"Ireland","380":"Ukraine","966":"Saudi Arabia","971":"United Arab Emirates",
"972":"Israel"};
var BD_PHONE_LENGTHS={"1":[11,11],"44":[12,12],"20":[12,12],"49":[10,13],
"33":[11,11],"91":[12,12],"966":[12,12],"971":[12,12]};
function bdPhoneCheck(raw,selectedCode){
  var v=String(raw).trim();
  if(!v)return {error:"Enter a phone number.",fatal:true};
  var stripped=v.replace(/[ .()-]/g,"");
  if(!/^\+?\d+$/.test(stripped)){
    return {error:"Phone numbers may only contain digits, spaces, hyphens, dots, parentheses, and a leading +.",fatal:true};
  }
  var digits,international=false;
  if(stripped.indexOf("+")===0){
    international=true;digits=stripped.slice(1);
  }else if(stripped.indexOf("00")===0){
    international=true;digits=stripped.slice(2);
  }else if(selectedCode){
    digits=selectedCode+(stripped[0]==="0"?stripped.slice(1):stripped);
    international=true;
  }else{
    digits=stripped;
  }
  var checks=[
    {label:"Contains only allowed characters",ok:true},
    {label:"Starts with + (or 00, or a selected country)",ok:international},
    {label:"Country calling code is known",ok:false},
    {label:"Total length is 7–15 digits (E.164)",ok:digits.length>=7&&digits.length<=15}
  ];
  if(international&&digits[0]==="0"){
    return {error:"A number in international format must not start with 0 after the +.",checks:checks};
  }
  if(digits.length<7){
    return {error:"Phone number is too short — E.164 numbers have 7 to 15 digits.",checks:checks};
  }
  if(digits.length>15){
    return {error:"Phone number is too long — E.164 numbers have at most 15 digits.",checks:checks};
  }
  if(!international){
    return {error:"Select a country to validate a national (non-international) number, or enter the number in international format starting with +.",checks:checks};
  }
  var code=null,i,prefix;
  for(i=3;i>=1;i--){
    prefix=digits.slice(0,i);
    if(CALLING_CODES[prefix]){code=prefix;break}
  }
  if(!code){
    return {error:"Unknown country calling code '+"+digits.slice(0,3)+"' — it is not in the table used by this tool.",checks:checks};
  }
  checks[2].ok=true;
  var country=CALLING_CODES[code];
  var result={normalized:"+"+digits,code:code,country:country,total:digits.length,checks:checks};
  var rule=BD_PHONE_LENGTHS[code];
  if(rule){
    var lengthOk=digits.length>=rule[0]&&digits.length<=rule[1];
    checks.push({label:"Length is normal for "+country,ok:lengthOk});
    if(!lengthOk){
      result.error=rule[0]===rule[1]
        ?"Numbers from "+country+" normally have "+rule[0]+" digits in total — this one has "+digits.length+"."
        :"Numbers from "+country+" normally have "+rule[0]+" to "+rule[1]+" digits in total — this one has "+digits.length+".";
      return result;
    }
  }
  result.valid=true;
  return result;
}
BUILDERS["phone-valid"]=function(body){
  var options='<option value="">Auto-detect (from +code)</option>'+
    Object.keys(CALLING_CODES).map(function(code){
      return '<option value="'+code+'">'+esc(CALLING_CODES[code])+" (+"+code+")</option>";
    }).join("");
  body.innerHTML='<label class="flabel">Phone number</label>'+
  '<input type="text" class="mono" id="in" placeholder="+44 20 7123 4567" spellcheck="false" />'+
  '<label class="flabel">Country (for national numbers)</label>'+
  '<select id="country">'+options+"</select>"+
  '<div class="btnrow"><button class="btn" id="run" type="button">Validate</button></div>'+
  '<div id="res"></div>'+
  bdNote("Format check only — it does not check whether the number is assigned, active, or belongs to anyone, and it does not identify the carrier. Extensions (ext. 123, x123) are not supported.");
  $("#run",body).onclick=function(){
    var r=bdPhoneCheck($("#in",body).value,$("#country",body).value);
    if(r.fatal){$("#res",body).innerHTML=statusBox("err",r.error);return}
    var html=statusBox(r.valid?"ok":"err",r.valid?"Valid phone number format ✓":r.error)+bdChecks(r.checks);
    if(r.normalized){
      html+=bdKv([
        ["Normalized (E.164)",r.normalized],
        ["Country calling code","+"+r.code],
        ["Country",r.country],
        ["Total digits",String(r.total)]
      ]);
    }
    $("#res",body).innerHTML=html;
  };
};

/* ----- 76. Password Strength Checker ----- */
