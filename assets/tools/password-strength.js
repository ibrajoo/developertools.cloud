/* developertools.cloud tool builder: password-strength (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var COMMON_PASSWORDS=["123456","password","123456789","12345678","12345","111111",
"1234567","sunshine","qwerty","iloveyou","princess","admin","welcome","666666","abc123",
"football","123123","monkey","654321","charlie","aa123456","donald","password1",
"qwerty123","letmein","dragon","master","1234567890","superman","michael","shadow",
"ashley","bailey","passw0rd","1234","000000","liverpool","chelsea","arsenal",
"whatever","jordan","killer","trustno1","solo","starwars","freedom","hello",
"123321","baseball","superman1","jesus","ninja","mustang","password123"];
var COMMON_WORDS=["password","sunshine","monkey","dragon","football","master","shadow",
"superman","batman","qwerty","letmein","welcome","admin","princess","iloveyou","charlie",
"michael","jordan","ashley","bailey","liverpool","chelsea","arsenal","starwars","freedom",
"hello","killer","solo","trustno1","whatever","cheese","computer","internet","secret",
"flower","summer","winter","autumn","spring","orange","banana","chocolate","cookie",
"tiger","lion","eagle","soccer","hockey","baseball"];
function bdLeetNormalize(s){
  var map={"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s","!":"i","+":"t"};
  return s.toLowerCase().split("").map(function(c){return map[c]||c}).join("");
}
function bdHasSequence(pw){
  var s=pw.toLowerCase(),run=1,dir=0,i,diff,sameClass;
  function cls(c){return c>="a"&&c<="z"?"a":c>="0"&&c<="9"?"0":""}
  for(i=1;i<s.length;i++){
    sameClass=cls(s[i])&&cls(s[i])===cls(s[i-1]);
    diff=s.charCodeAt(i)-s.charCodeAt(i-1);
    if(sameClass&&(diff===1||diff===-1)&&(dir===0||dir===diff)){
      dir=diff;run++;
      if(run>=3)return true;
    }else if(sameClass&&(diff===1||diff===-1)){
      dir=diff;run=2;
    }else{
      dir=0;run=1;
    }
  }
  return false;
}
function bdHasKeyboard(pw){
  var s=pw.toLowerCase();
  var rows=["1234567890","qwertyuiop","asdfghjkl","zxcvbnm",
    "1qaz","2wsx","3edc","4rfv","5tgb","6yhn","7ujm","!qaz"];
  for(var r=0;r<rows.length;r++){
    var row=rows[r],rev=row.split("").reverse().join("");
    for(var i=0;i+3<=row.length;i++){
      var sub=row.substr(i,3),rsub=rev.substr(i,3);
      if(s.indexOf(sub)>-1||s.indexOf(rsub)>-1)return true;
    }
  }
  return false;
}
function bdCrackTime(entropy,rate){
  if(entropy<=0)return "instantly";
  var seconds=Math.pow(2,entropy)/rate;
  if(seconds<1)return "less than a second";
  var units=[["year",365.25*86400],["day",86400],["hour",3600],["minute",60],["second",1]];
  for(var i=0;i<units.length;i++){
    var value=seconds/units[i][1];
    if(value>=1){
      if(units[i][0]==="year"&&value>1e9)return "more than a billion years";
      var rounded=Number(value.toPrecision(2));
      var text=rounded.toLocaleString("en-US",{maximumFractionDigits:2});
      return text+" "+units[i][0]+(rounded===1?"":"s");
    }
  }
  return "less than a second";
}
function bdPasswordAnalyze(pw){
  var hasLower=/[a-z]/.test(pw),hasUpper=/[A-Z]/.test(pw);
  var hasDigit=/[0-9]/.test(pw),hasSymbol=/[^A-Za-z0-9\s]/.test(pw); /* a space is a separator, not a symbol */
  var normalized=bdLeetNormalize(pw);
  /* Leet-normalized exact match for word passwords; raw exact match for
     all-digit PINs (digits normalize to letters, so "12345678" would
     otherwise never match the list). */
  var commonExact=COMMON_PASSWORDS.indexOf(normalized)>-1||
    (/^\d+$/.test(pw)&&COMMON_PASSWORDS.indexOf(pw)>-1);
  var sequence=bdHasSequence(pw),keyboard=bdHasKeyboard(pw);
  var repeatRuns=(pw.match(/(.)\1{2,}/g)||[]).length;
  var commonWord=null;
  COMMON_WORDS.forEach(function(w){
    /* "qwerty" as a keyboard row is already penalized as a keyboard
       pattern; do not count the same weakness twice. */
    if(w==="qwerty"&&keyboard)return;
    if(normalized.indexOf(w)>-1&&(!commonWord||w.length>commonWord.length))commonWord=w;
  });
  var words=pw.trim()?pw.trim().split(/\s+/):[];
  var passphrase=words.length>=3;
  var entropy,reason=null;
  if(commonExact){
    entropy=0;reason="This is one of the most common passwords.";
  }else if(passphrase){
    /* 12.9 bits per word = a Diceware-style list of 7,776 words
       (log2(7776) \u2248 12.92), assuming words chosen at random. */
    var digitCount=(pw.match(/[0-9]/g)||[]).length;
    var symbolCount=(pw.match(/[^A-Za-z0-9\s]/g)||[]).length;
    entropy=words.length*12.9+digitCount*(Math.log(10)/Math.log(2))+symbolCount*5;
  }else if(pw.length>0&&pw.split("").every(function(c){return c===pw[0]})){
    entropy=0;reason="All characters are identical.";
  }else{
    var pool=(hasLower?26:0)+(hasUpper?26:0)+(hasDigit?10:0)+(hasSymbol?32:0);
    entropy=pool>0?pw.length*(Math.log(pool)/Math.log(2)):0;
    if(commonWord)entropy-=25;
    if(repeatRuns)entropy-=Math.min(20,repeatRuns*10);
    if(sequence)entropy-=15;
    if(keyboard)entropy-=15;
    if(/(19|20)\d\d/.test(pw))entropy-=10;
    if(entropy<0)entropy=0;
  }
  var verdict,kind;
  if(entropy<28){verdict="Very weak";kind="err"}
  else if(entropy<36){verdict="Weak";kind="err"}
  else if(entropy<60){verdict="Fair";kind="warn"}
  else if(entropy<80){verdict="Good";kind="ok"}
  else if(entropy<128){verdict="Strong";kind="ok"}
  else{verdict="Excellent";kind="ok"}
  var suggestions=[];
  if(entropy>=60){
    suggestions=["Strong password — store it in a password manager and do not reuse it."];
  }else{
    if(pw.length<12)suggestions.push("Make it at least 12 characters long (16+ is better).");
    if(!hasUpper)suggestions.push("Add uppercase letters (A–Z).");
    if(!hasLower)suggestions.push("Add lowercase letters (a–z).");
    if(!hasDigit)suggestions.push("Add digits (0–9).");
    if(!hasSymbol)suggestions.push("Add symbols (!@#$…).");
    if(commonWord)suggestions.push("Avoid the common word “"+commonWord+"” — attackers try it first.");
    if(sequence||keyboard)suggestions.push("Avoid sequences (abc, 123) and keyboard rows (qwerty).");
    if(repeatRuns)suggestions.push("Avoid repeating the same character.");
    if(passphrase&&words.length<5)suggestions.push("Use 5 or more random words for a passphrase.");
    suggestions=suggestions.slice(0,5);
  }
  return {
    entropy:entropy,verdict:verdict,kind:kind,reason:reason,
    passphrase:passphrase,wordCount:words.length,
    commonExact:commonExact,commonWord:commonWord,
    sequence:sequence,keyboard:keyboard,repeatRuns:repeatRuns,
    checks:[
      {label:"At least 12 characters",ok:pw.length>=12},
      {label:"Uppercase letters (A–Z)",ok:hasUpper},
      {label:"Lowercase letters (a–z)",ok:hasLower},
      {label:"Digits (0–9)",ok:hasDigit},
      {label:"Symbols (!@#$…)",ok:hasSymbol},
      {label:"No common password or common word",ok:!commonExact&&!commonWord},
      {label:"No sequence or keyboard pattern",ok:!sequence&&!keyboard},
      {label:"No repeated character",ok:repeatRuns===0}
    ],
    suggestions:suggestions,
    offline:bdCrackTime(entropy,1e10),
    online:bdCrackTime(entropy,100)
  };
}
BUILDERS["password-strength"]=function(body){
  body.innerHTML='<label class="flabel">Password</label>'+
  '<div class="row"><div><input type="password" class="mono" id="in" placeholder="Type a password to check…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="toggle" type="button" aria-label="Show password" aria-pressed="false">Show</button></div></div>'+
  '<div id="st"></div><div id="meterBox"></div><div id="res"></div>'+
  bdNote("Checked locally in your browser — the password is never sent anywhere and never stored. Model: passphrases are scored at about 12.9 bits per word (random words from a 7,776-word list); other passwords by character-pool size minus pattern penalties. This is an estimate, not a guarantee: a password can be strong here and still be unsafe if it was leaked before or is reused elsewhere.");
  $("#toggle",body).onclick=function(){
    var input=$("#in",body);
    var show=input.type==="password";
    input.type=show?"text":"password";
    var tbtn=$("#toggle",body);
    tbtn.textContent=show?"Hide":"Show";
    tbtn.setAttribute("aria-pressed",show?"true":"false");
    tbtn.setAttribute("aria-label",show?"Hide password":"Show password");
  };
  function render(){
    var pw=$("#in",body).value;
    if(!pw){
      $("#st",body).innerHTML=statusBox("warn","Enter a password to check.");
      $("#meterBox",body).innerHTML="";
      $("#res",body).innerHTML="";
      return;
    }
    var r=bdPasswordAnalyze(pw);
    /* Penalized common passwords can compute to ~2 bits, which reads as
       absurd precision; show a floor instead of a fake-exact number. */
    var shown=r.entropy<10?"under 10":Math.min(r.entropy,256).toFixed(1);
    $("#st",body).innerHTML=statusBox(r.kind,
      r.verdict+" — "+(r.entropy<10?"under 10 bits of entropy":"about "+shown+" bits of entropy")+(r.reason?". "+r.reason:""));
    $("#meterBox",body).innerHTML='<div class="meter"><i style="width:'+
      Math.min(100,r.entropy/1.28)+'%"></i></div>';
    $("#res",body).innerHTML=bdKv([
        ["Entropy (bits)",shown],
        ["Offline crack time (10 billion guesses/second)",r.offline],
        ["Online crack time (100 guesses/second)",r.online]
      ])+bdChecks(r.checks)+
      (r.suggestions.length
        ?'<label class="flabel">Suggestions</label><ul>'+
          r.suggestions.map(function(s){return "<li>"+esc(s)+"</li>"}).join("")+"</ul>"
        :"");
  }
  $("#in",body).addEventListener("input",debounce(render,150));
  render();
};

/* ----- 77. Color Contrast Checker ----- */
