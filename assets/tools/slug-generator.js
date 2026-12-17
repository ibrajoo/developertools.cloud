/* developertools.cloud tool builder: slug-generator (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["slug-generator"]=function(body){
  body.innerHTML='<label class="flabel">Title or text</label>'+
  '<input type="text" class="mono" id="in" placeholder="My Awesome Blog Post!" />'+
  '<div class="row"><div><label class="flabel">Separator</label>'+
  '<select id="sep"><option value="-">Hyphen (-)</option><option value="_">Underscore (_)</option></select></div>'+
  '<div><label class="flabel">Max length</label><input type="number" id="maxlen" value="80" min="10" max="200" /></div>'+
  '<div class="shrink"><label class="checkline"><input type="checkbox" id="lower" checked /> Lowercase</label></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate slug</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out")+'<p class="note" id="len"></p>';
  var MAP={"ß":"ss","æ":"ae","Æ":"ae","ø":"o","Ø":"o","đ":"d","Đ":"d","ł":"l","Ł":"l","þ":"th","Þ":"th","ð":"d","Ð":"d","œ":"oe","Œ":"oe"};
  /* Basic Arabic transliteration (letter-by-letter; short vowels are
     usually unwritten in Arabic, so this is approximate). */
  var AR={"ا":"a","أ":"a","إ":"i","آ":"a","ب":"b","پ":"p","ت":"t","ث":"th","ج":"j","چ":"ch",
  "ح":"h","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d",
  "ط":"t","ظ":"z","ع":"a","غ":"gh","ف":"f","ڤ":"v","ق":"q","ك":"k","گ":"g","ل":"l",
  "م":"m","ن":"n","ه":"h","ة":"a","و":"w","ؤ":"w","ي":"y","ى":"a","ئ":"y","ء":"",
  "٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9"};
  var CYR={"а":"a","б":"b","в":"v","г":"g","ґ":"g","д":"d","е":"e","ё":"yo","є":"ye","ж":"zh","з":"z","и":"i","і":"i","ї":"yi","й":"y","к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"kh","ц":"ts","ч":"ch","ш":"sh","щ":"shch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya","ѓ":"gj","ќ":"kj","џ":"dz","ѕ":"dz","љ":"lj","њ":"nj","ћ":"c","ђ":"dj","џ":"dz"};
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","");$("#len",body).textContent=""}
  $("#run",body).onclick=function(){
    var s=$("#in",body).value;
    if(!s.trim()){fail("Enter a title first — a slug cannot be generated from empty input.");return}
    var sep=$("#sep",body).value, lower=$("#lower",body).checked;
    var maxlen=parseFloat($("#maxlen",body).value);
    if(isNaN(maxlen))maxlen=80;
    maxlen=Math.min(200,Math.max(10,Math.floor(maxlen)));
    var hasCjk=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(s);
    var t=s.replace(/[ßæÆøØđĐłŁþÞðÐœŒ]/g,function(c){return MAP[c]});
    t=t.replace(/[\u0600-\u06ff]/g,function(c){return AR[c]!==undefined?AR[c]:""});
    t=t.replace(/[\u0400-\u04ff]/g,function(c){var l=c.toLowerCase();return CYR[l]!==undefined?CYR[l]:""});
    t=t.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    if(lower)t=t.toLowerCase();
    t=t.replace(lower?/[^a-z0-9]+/g:/[^A-Za-z0-9]+/g,sep);
    var escSep=sep==="-"?"\\-":"_";
    t=t.replace(new RegExp("^"+escSep+"+|"+escSep+"+$","g"),"");
    if(t.length>maxlen){
      t=t.slice(0,maxlen).replace(new RegExp(escSep+"+$"),"");
    }
    if(!t){fail(hasCjk
      ?"Could not build a slug: Chinese, Japanese, and Korean characters are not transliterated by this tool yet (Arabic and accented Latin are). Enter Latin letters or digits instead."
      :"The text contains no letters or digits this tool can transliterate (Latin, Arabic, and Cyrillic are supported).");return}
    $("#st",body).innerHTML=hasCjk
      ?statusBox("warn","Slug generated, but Chinese/Japanese/Korean characters were dropped \u2014 this tool does not transliterate them yet.")
      :"";
    setOut("out",t);
    $("#len",body).textContent="Length: "+t.length+" characters";
  };
};

/* ----- 63. URL Encoder / Decoder ----- */
