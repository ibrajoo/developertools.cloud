/* developertools.cloud tool builder: iban-valid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var IBAN_LENGTHS={
AD:24,AE:23,AL:28,AT:20,AZ:28,BA:20,BE:16,BG:22,BH:22,BI:27,BR:29,BY:28,
CH:21,CR:22,CY:28,CZ:24,DE:22,DJ:27,DK:18,DO:28,EE:20,EG:29,ES:24,FI:18,
FK:18,FO:18,FR:27,GB:22,GE:22,GI:23,GL:18,GR:27,GT:28,HR:21,HU:28,IE:22,
IL:23,IQ:23,IS:26,IT:27,JO:30,KW:30,KZ:20,LB:28,LC:32,LI:21,LT:20,LU:20,
LV:21,LY:25,MC:27,MD:24,ME:22,MK:19,MR:27,MT:31,MU:30,NI:28,NL:18,NO:15,
PK:24,PL:28,PS:29,PT:25,QA:29,RO:24,RS:22,SA:24,SC:31,SD:18,SE:24,SI:19,
SK:24,SM:27,ST:25,SV:28,TL:23,TN:24,TR:26,UA:29,VA:22,VG:24,XK:20,YE:30};
var IBAN_COUNTRIES={AD:"Andorra",AE:"United Arab Emirates",AL:"Albania",AT:"Austria",
AZ:"Azerbaijan",BA:"Bosnia and Herzegovina",BE:"Belgium",BG:"Bulgaria",BH:"Bahrain",
BI:"Burundi",BR:"Brazil",BY:"Belarus",CH:"Switzerland",CR:"Costa Rica",CY:"Cyprus",
CZ:"Czechia",DE:"Germany",DJ:"Djibouti",DK:"Denmark",DO:"Dominican Republic",
EE:"Estonia",EG:"Egypt",ES:"Spain",FI:"Finland",FK:"Falkland Islands",
FO:"Faroe Islands",FR:"France",GB:"United Kingdom",GE:"Georgia",GI:"Gibraltar",
GL:"Greenland",GR:"Greece",GT:"Guatemala",HR:"Croatia",HU:"Hungary",IE:"Ireland",
IL:"Israel",IQ:"Iraq",IS:"Iceland",IT:"Italy",JO:"Jordan",KW:"Kuwait",
KZ:"Kazakhstan",LB:"Lebanon",LC:"Saint Lucia",LI:"Liechtenstein",LT:"Lithuania",
LU:"Luxembourg",LV:"Latvia",LY:"Libya",MC:"Monaco",MD:"Moldova",ME:"Montenegro",
MK:"North Macedonia",MR:"Mauritania",MT:"Malta",MU:"Mauritius",NI:"Nicaragua",
NL:"Netherlands",NO:"Norway",PK:"Pakistan",PL:"Poland",PS:"Palestine",PT:"Portugal",
QA:"Qatar",RO:"Romania",RS:"Serbia",SA:"Saudi Arabia",SC:"Seychelles",SD:"Sudan",
SE:"Sweden",SI:"Slovenia",SK:"Slovakia",SM:"San Marino",ST:"Sao Tome and Principe",
SV:"El Salvador",TL:"Timor-Leste",TN:"Tunisia",TR:"Turkiye",UA:"Ukraine",
VA:"Vatican City",VG:"British Virgin Islands",XK:"Kosovo",YE:"Yemen"};
function bdIbanCheck(raw){
  var normalized=String(raw).replace(/[ -]/g,"").toUpperCase();
  if(!normalized)return {error:"Enter an IBAN.",fatal:true};
  if(/[^A-Z0-9]/.test(normalized)){
    return {error:"An IBAN contains only letters (A–Z) and digits (0–9).",fatal:true};
  }
  if(normalized.length<15||normalized.length>34){
    return {error:"An IBAN is 15 to 34 characters long.",fatal:true};
  }
  var cc=normalized.slice(0,2);
  if(!IBAN_LENGTHS[cc]){
    return {error:"Unknown country code '"+cc+"' — the country is not in the IBAN registry used by this tool.",fatal:true};
  }
  /* BBAN structure (the part after country + check digits) for the
     countries with a fixed letter/digit pattern in the IBAN registry.
     Countries not listed get length + mod-97 only, and the checks list
     says so. Patterns are anchored; lengths already checked above. */
  var IBAN_BBAN={DE:/^\d{18}$/,GB:/^[A-Z]{4}\d{14}$/,FR:/^\d{10}[A-Z0-9]{11}\d{2}$/,
  ES:/^\d{20}$/,IT:/^[A-Z]\d{10}[A-Z0-9]{12}$/,NL:/^[A-Z]{4}\d{10}$/,
  CH:/^\d{5}[A-Z0-9]{12}$/,BE:/^\d{12}$/,AT:/^\d{16}$/,PL:/^\d{24}$/,EG:/^\d{25}$/,
  SA:/^\d{2}[A-Z0-9]{18}$/,AE:/^\d{19}$/,TR:/^\d{6}[A-Z0-9]{16}$/,IE:/^[A-Z]{4}\d{14}$/,
  PT:/^\d{21}$/,GR:/^\d{7}[A-Z0-9]{16}$/,CZ:/^\d{20}$/,HU:/^\d{24}$/,
  RO:/^[A-Z]{4}[A-Z0-9]{16}$/,SE:/^\d{20}$/,NO:/^\d{11}$/,DK:/^\d{14}$/,FI:/^\d{14}$/,
  LU:/^\d{3}[A-Z0-9]{13}$/,MT:/^[A-Z]{4}\d{5}[A-Z0-9]{18}$/,CY:/^\d{8}[A-Z0-9]{16}$/,
  HR:/^\d{17}$/,SK:/^\d{20}$/,SI:/^\d{15}$/,BG:/^[A-Z]{4}\d{6}[A-Z0-9]{8}$/,
  LT:/^\d{16}$/,LV:/^[A-Z]{4}[A-Z0-9]{13}$/,EE:/^\d{16}$/,IS:/^\d{22}$/,
  LI:/^\d{5}[A-Z0-9]{12}$/,MC:/^\d{10}[A-Z0-9]{11}\d{2}$/,SM:/^[A-Z]\d{10}[A-Z0-9]{12}$/,
  AD:/^\d{8}[A-Z0-9]{12}$/,GI:/^[A-Z]{4}[A-Z0-9]{15}$/,QA:/^[A-Z]{4}[A-Z0-9]{21}$/,
  KW:/^[A-Z]{4}[A-Z0-9]{22}$/,BH:/^[A-Z]{4}[A-Z0-9]{14}$/,JO:/^[A-Z]{4}\d{4}[A-Z0-9]{18}$/,
  IL:/^\d{19}$/,PK:/^[A-Z]{4}[A-Z0-9]{16}$/,UA:/^\d{6}[A-Z0-9]{19}$/,
  KZ:/^\d{3}[A-Z0-9]{13}$/,AZ:/^[A-Z]{4}[A-Z0-9]{20}$/,GE:/^[A-Z]{2}\d{16}$/,
  MD:/^[A-Z]{2}[A-Z0-9]{18}$/,AL:/^\d{8}[A-Z0-9]{16}$/,RS:/^\d{18}$/,ME:/^\d{18}$/,
  MK:/^\d{3}[A-Z0-9]{10}\d{2}$/,BA:/^\d{16}$/,XK:/^\d{16}$/,TN:/^\d{20}$/};
  var bbanPattern=IBAN_BBAN[cc]||null;
  var bbanOk=bbanPattern?bbanPattern.test(normalized.slice(4)):null;
  var checkDigitsOk=/^\d{2}$/.test(normalized.slice(2,4));
  var rearranged=normalized.slice(4)+normalized.slice(0,4);
  var rem=0,i,ch,digits;
  for(i=0;i<rearranged.length;i++){
    ch=rearranged[i];
    digits=(ch>="A"&&ch<="Z")?String(ch.charCodeAt(0)-55):ch;
    for(var j=0;j<digits.length;j++){
      rem=(rem*10+parseInt(digits[j],10))%97;
    }
  }
  var expected=IBAN_LENGTHS[cc];
  var result={
    normalized:normalized,countryCode:cc,country:IBAN_COUNTRIES[cc],
    expected:expected,actual:normalized.length,mod97:rem,
    formatted:normalized.replace(/(.{4})/g,"$1 ").trim(),
    checks:[
      {label:"Contains only letters and digits",ok:true},
      {label:"Country code is in the IBAN registry",ok:true},
      {label:"Length matches the country ("+expected+" characters)",ok:normalized.length===expected},
      {label:"Check digits are numeric",ok:checkDigitsOk},
      {label:bbanOk===null?"BBAN structure (not checked for this country \u2014 length and checksum only)"
                           :"BBAN structure matches the country format",ok:bbanOk!==false},
      {label:"Check digits are correct (mod-97 = 1)",ok:rem===1}
    ]
  };
  if(normalized.length!==expected){
    result.error="IBANs from "+result.country+" are "+expected+" characters long — this one has "+normalized.length+".";
    return result;
  }
  if(!checkDigitsOk){
    result.error="Invalid IBAN — the two check digits after the country code must be numbers.";
    return result;
  }
  if(bbanOk===false){
    result.error="Invalid IBAN — the account part (BBAN) does not match the "+result.country+" format of letters and digits.";
    return result;
  }
  if(rem!==1){
    result.error="Invalid IBAN — the check digits (mod-97) do not match.";
    return result;
  }
  result.valid=true;
  return result;
}
BUILDERS["iban-valid"]=function(body){
  body.innerHTML='<label class="flabel">IBAN</label>'+
  '<div class="row"><div><input type="text" class="mono" id="in" placeholder="GB29 NWBK 6016 1331 9268 19" spellcheck="false" /></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Validate</button></div></div>'+
  '<div id="res"></div>'+
  bdNote("Format and checksum check only — it does not prove the account exists or belongs to anyone. This tool cannot verify account ownership.");
  $("#run",body).onclick=function(){
    var r=bdIbanCheck($("#in",body).value);
    if(r.fatal){$("#res",body).innerHTML=statusBox("err",r.error);return}
    $("#res",body).innerHTML=statusBox(r.valid?"ok":"err",r.valid?"Valid IBAN ✓":r.error)+
      bdChecks(r.checks)+bdKv([
        ["Country",r.country+" ("+r.countryCode+")"],
        ["Expected length",String(r.expected)],
        ["Actual length",String(r.actual)],
        ["Formatted IBAN",r.formatted]
      ]);
  };
};

/* ----- 75. Phone Validator ----- */
