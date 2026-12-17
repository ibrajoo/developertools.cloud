/* developertools.cloud tool builder: cc-valid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function bdCardCheck(raw){
  var v=String(raw).trim();
  if(!v)return {error:"Enter a card number.",fatal:true};
  if(/[^0-9 -]/.test(v)){
    return {error:"Card number must contain only digits, spaces, and hyphens.",fatal:true};
  }
  var digits=v.replace(/[ -]/g,"");
  if(!digits)return {error:"Enter a card number.",fatal:true};
  var sum=0,i,d;
  for(i=0;i<digits.length;i++){
    d=parseInt(digits[digits.length-1-i],10);
    if(i%2===1){d=d*2;if(d>9)d=d-9}
    sum+=d;
  }
  var luhn=sum%10===0;
  var len=digits.length,brand="Unknown";
  var first2=parseInt(digits.slice(0,2),10),first3=parseInt(digits.slice(0,3),10);
  var first4=parseInt(digits.slice(0,4),10),first6=parseInt(digits.slice(0,6),10);
  if(digits[0]==="4"&&(len===13||len===16||len===19))brand="Visa";
  else if(((first2>=51&&first2<=55)||(first4>=2221&&first4<=2720))&&len===16)brand="Mastercard";
  else if((first2===34||first2===37)&&len===15)brand="American Express";
  else if((first4===6011||(first6>=622126&&first6<=622925)||(first3>=644&&first3<=649)||first2===65)&&(len===16||len===19))brand="Discover";
  else if(first4>=3528&&first4<=3589&&len>=16&&len<=19)brand="JCB";
  else if(([5018,5020,5038,5893,6304,6759].indexOf(first4)>-1||(first4>=6761&&first4<=6763))&&len>=12&&len<=19)brand="Maestro";
  var formatted;
  if(brand==="American Express"){
    formatted=digits.slice(0,4)+" "+digits.slice(4,10)+" "+digits.slice(10);
  }else{
    formatted=digits.replace(/(.{4})/g,"$1 ").trim();
  }
  var checks=[
    {label:"Contains only digits (spaces and hyphens allowed)",ok:true},
    {label:"Length is 12–19 digits",ok:len>=12&&len<=19},
    {label:"Luhn check digit is correct",ok:luhn},
    {label:"Card brand recognized",ok:brand!=="Unknown"},
    {label:"Not a placeholder (repeated digit or leading zero)",ok:!/^(\d)\1+$/.test(digits)&&digits[0]!=="0"}
  ];
  var result={digits:digits,brand:brand,length:len,luhn:luhn,formatted:formatted,checks:checks};
  if(len<12||len>19){result.error="Card number must be 12 to 19 digits long.";return result}
  if(/^(\d)\1+$/.test(digits)||digits[0]==="0"){result.error="Invalid card number — a repeated-digit or leading-zero number is a placeholder, not a plausible card number.";return result}
  if(!luhn){result.error="Invalid card number — the check digit (Luhn) does not match.";return result}
  result.valid=true;
  return result;
}
BUILDERS["cc-valid"]=function(body){
  body.innerHTML='<label class="flabel">Card number</label>'+
  '<div class="row"><div><input type="text" class="mono" id="in" placeholder="4111 1111 1111 1111" spellcheck="false" autocomplete="off" inputmode="numeric" /></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Validate</button></div></div>'+
  '<div id="res"></div>'+
  bdNote("Format check only — a valid format does not mean the card is real, active, or has funds. Never enter a real card number into a tool you do not trust; this check runs locally and nothing is uploaded.");
  $("#run",body).onclick=function(){
    var r=bdCardCheck($("#in",body).value);
    if(r.fatal){$("#res",body).innerHTML=statusBox("err",r.error);return}
    var html=statusBox(r.valid?"ok":"err",r.valid?"Valid card number ✓":r.error)+bdChecks(r.checks);
    if(r.valid&&r.brand==="Unknown"){
      html+=bdNote("Valid format (Luhn check passed) — brand not recognized.");
    }
    html+=bdKv([
      ["Brand",r.brand],
      ["Length (digits)",String(r.length)],
      ["Luhn check",r.luhn?"Passed":"Failed"],
      ["Formatted number",r.formatted]
    ]);
    $("#res",body).innerHTML=html;
  };
};

/* ----- 74. IBAN Validator ----- */
