/* developertools.cloud tool builder: html-entities (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["html-entities"]=function(body){
  ioPanel(body,"in",'<div class="note">Tom & Jerry — "5 > 3" & \'quotes\' © 2026</div>',"out",
   '<button class="btn" id="enc" type="button">Encode</button>'+
   '<button class="btn" id="dec" type="button">Decode</button>'+
   '<label class="shrink" style="flex:0 1 auto">Encode as <select id="style" style="width:auto;display:inline-block">'+
   '<option value="named">Named entities</option><option value="dec">Decimal numeric (&amp;#65;)</option>'+
   '<option value="hex">Hexadecimal numeric (&amp;#x41;)</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .txt</button>');
  body.insertAdjacentHTML("beforeend",bdNote('Named encoding uses the common named entities below; characters without a named entity fall back to decimal numeric. Decoding requires the trailing ";" — "&amp" without it is an error.'));
  var ENC={"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&apos;","\u00a0":"&nbsp;","\u00a1":"&iexcl;","\u00a2":"&cent;","\u00a3":"&pound;","\u00a4":"&curren;","\u00a5":"&yen;","\u00a6":"&brvbar;","\u00a7":"&sect;","\u00a8":"&uml;","\u00a9":"&copy;","\u00aa":"&ordf;","\u00ab":"&laquo;","\u00ac":"&not;","\u00ad":"&shy;","\u00ae":"&reg;","\u00af":"&macr;","\u00b0":"&deg;","\u00b1":"&plusmn;","\u00b4":"&acute;","\u00b5":"&micro;","\u00b6":"&para;","\u00b7":"&middot;","\u00b8":"&cedil;","\u00ba":"&ordm;","\u00bb":"&raquo;","\u00bf":"&iquest;","\u00c0":"&Agrave;","\u00c1":"&Aacute;","\u00c2":"&Acirc;","\u00c3":"&Atilde;","\u00c4":"&Auml;","\u00c5":"&Aring;","\u00c6":"&AElig;","\u00c7":"&Ccedil;","\u00c8":"&Egrave;","\u00c9":"&Eacute;","\u00ca":"&Ecirc;","\u00cb":"&Euml;","\u00cc":"&Igrave;","\u00cd":"&Iacute;","\u00ce":"&Icirc;","\u00cf":"&Iuml;","\u00d0":"&ETH;","\u00d1":"&Ntilde;","\u00d2":"&Ograve;","\u00d3":"&Oacute;","\u00d4":"&Ocirc;","\u00d5":"&Otilde;","\u00d6":"&Ouml;","\u00d7":"&times;","\u00d8":"&Oslash;","\u00d9":"&Ugrave;","\u00da":"&Uacute;","\u00db":"&Ucirc;","\u00dc":"&Uuml;","\u00dd":"&Yacute;","\u00de":"&THORN;","\u00df":"&szlig;","\u00e0":"&agrave;","\u00e1":"&aacute;","\u00e2":"&acirc;","\u00e3":"&atilde;","\u00e4":"&auml;","\u00e5":"&aring;","\u00e6":"&aelig;","\u00e7":"&ccedil;","\u00e8":"&egrave;","\u00e9":"&eacute;","\u00ea":"&ecirc;","\u00eb":"&euml;","\u00ec":"&igrave;","\u00ed":"&iacute;","\u00ee":"&icirc;","\u00ef":"&iuml;","\u00f0":"&eth;","\u00f1":"&ntilde;","\u00f2":"&ograve;","\u00f3":"&oacute;","\u00f4":"&ocirc;","\u00f5":"&otilde;","\u00f6":"&ouml;","\u00f7":"&divide;","\u00f8":"&oslash;","\u00f9":"&ugrave;","\u00fa":"&uacute;","\u00fb":"&ucirc;","\u00fc":"&uuml;","\u00fd":"&yacute;","\u00fe":"&thorn;","\u00ff":"&yuml;","\u20ac":"&euro;","\u201a":"&sbquo;","\u0192":"&fnof;","\u201e":"&bdquo;","\u2026":"&hellip;","\u2020":"&dagger;","\u2021":"&Dagger;","\u2030":"&permil;","\u2039":"&lsaquo;","\u203a":"&rsaquo;","\u0152":"&OElig;","\u0153":"&oelig;","\u0160":"&Scaron;","\u0161":"&scaron;","\u0178":"&Yuml;","\u2018":"&lsquo;","\u2019":"&rsquo;","\u201c":"&ldquo;","\u201d":"&rdquo;","\u2022":"&bull;","\u2013":"&ndash;","\u2014":"&mdash;","\u02dc":"&tilde;","\u2122":"&trade;","\u2190":"&larr;","\u2191":"&uarr;","\u2192":"&rarr;","\u2193":"&darr;","\u2194":"&harr;","\u21b5":"&crarr;","\u2200":"&forall;","\u2202":"&part;","\u2203":"&exist;","\u2205":"&empty;","\u2207":"&nabla;","\u2208":"&isin;","\u2209":"&notin;","\u220b":"&ni;","\u220f":"&prod;","\u2211":"&sum;","\u2212":"&minus;","\u2217":"&lowast;","\u221a":"&radic;","\u221d":"&prop;","\u221e":"&infin;","\u2220":"&ang;","\u2227":"&and;","\u2228":"&or;","\u2229":"&cap;","\u222a":"&cup;","\u222b":"&int;","\u223c":"&sim;","\u2245":"&cong;","\u2248":"&asymp;","\u2260":"&ne;","\u2261":"&equiv;","\u2264":"&le;","\u2265":"&ge;","\u2282":"&sub;","\u2283":"&sup;","\u2284":"&nsub;","\u2286":"&sube;","\u2287":"&supe;","\u2295":"&oplus;","\u2297":"&otimes;","\u22a5":"&perp;","\u22c5":"&sdot;","\u2308":"&lceil;","\u2309":"&rceil;","\u230a":"&lfloor;","\u230b":"&rfloor;","\u27e8":"&lang;","\u27e9":"&rang;","\u25ca":"&loz;","\u2660":"&spades;","\u2663":"&clubs;","\u2665":"&hearts;","\u2666":"&diams;","\u0391":"&Alpha;","\u0392":"&Beta;","\u0393":"&Gamma;","\u0394":"&Delta;","\u0395":"&Epsilon;","\u0396":"&Zeta;","\u0397":"&Eta;","\u0398":"&Theta;","\u0399":"&Iota;","\u039a":"&Kappa;","\u039b":"&Lambda;","\u039c":"&Mu;","\u039d":"&Nu;","\u039e":"&Xi;","\u039f":"&Omicron;","\u03a0":"&Pi;","\u03a1":"&Rho;","\u03a3":"&Sigma;","\u03a4":"&Tau;","\u03a5":"&Upsilon;","\u03a6":"&Phi;","\u03a7":"&Chi;","\u03a8":"&Psi;","\u03a9":"&Omega;","\u03b1":"&alpha;","\u03b2":"&beta;","\u03b3":"&gamma;","\u03b4":"&delta;","\u03b5":"&epsilon;","\u03b6":"&zeta;","\u03b7":"&eta;","\u03b8":"&theta;","\u03b9":"&iota;","\u03ba":"&kappa;","\u03bb":"&lambda;","\u03bc":"&mu;","\u03bd":"&nu;","\u03be":"&xi;","\u03bf":"&omicron;","\u03c0":"&pi;","\u03c1":"&rho;","\u03c2":"&sigmaf;","\u03c3":"&sigma;","\u03c4":"&tau;","\u03c5":"&upsilon;","\u03c6":"&phi;","\u03c7":"&chi;","\u03c8":"&psi;","\u03c9":"&omega;","\u03d1":"&thetasym;","\u03d2":"&upsih;","\u03d6":"&piv;"};
  var DEC={};
  Object.keys(ENC).forEach(function(ch){DEC[ENC[ch].slice(1,-1)]=ch});
  DEC["Tab"]="\t"; DEC["NewLine"]="\n"; /* HTML5 named entities; decode-only, encoding keeps literal tab/newline */
  var ESSENTIALS={"&":1,"<":1,">":1,'"':1,"'":1};
  function guard(){
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return null}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter text first — the input is empty.");setOut("out","");return null}
    return input;
  }
  $("#enc",body).onclick=function(){
    var input=guard(); if(input===null)return;
    var style=$("#style",body).value,out="";
    for(var ch of input){
      var cp=ch.codePointAt(0);
      var control=cp<32&&ch!=="\t"&&ch!=="\n"&&ch!=="\r";
      if(style==="named"){
        if(ENC[ch])out+=ENC[ch];
        else if(control||cp>126)out+="&#"+cp+";";
        else out+=ch;
      }else{
        if(ESSENTIALS[ch])out+=ENC[ch];
        else if(control||cp>126)out+=style==="hex"?"&#x"+cp.toString(16)+";":"&#"+cp+";";
        else out+=ch;
      }
    }
    setOut("out",out);
    $("#st",body).innerHTML=statusBox("ok","Encoded ✓");
  };
  $("#dec",body).onclick=function(){
    var input=guard(); if(input===null)return;
    var out="",i=0;
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
    while(i<input.length){
      var amp=input.indexOf("&",i);
      if(amp<0){out+=input.slice(i);break}
      out+=input.slice(i,amp);
      var rest=input.slice(amp),m;
      if((m=/^&#([0-9]+);/.exec(rest))||(m=/^&#[xX]([0-9a-fA-F]+);/.exec(rest))){
        var cp=parseInt(m[1],m[0].charAt(2)==="x"||m[0].charAt(2)==="X"?16:10);
        if(!(cp>=1&&cp<=0x10FFFF)||(cp>=0xD800&&cp<=0xDFFF))
          return fail('Invalid character reference "'+m[0]+'" at position '+amp+" — the code point is not valid Unicode.");
        out+=String.fromCodePoint(cp);
        i=amp+m[0].length;
      }else if((m=/^&([A-Za-z][A-Za-z0-9]*);/.exec(rest))){
        if(!(m[1] in DEC))return fail('Unknown entity "&'+m[1]+';" at position '+amp+".");
        out+=DEC[m[1]];
        i=amp+m[0].length;
      }else{
        return fail('Malformed entity at position '+amp+' — "&" must start a valid entity like "&amp;", "&#65;", or "&#x41;".');
      }
    }
    setOut("out",out);
    $("#st",body).innerHTML=statusBox("ok","Decoded ✓");
  };
  $("#dl",body).onclick=function(){download("output.txt",$("#out",body).textContent,"text/plain")};
};

/* ----- 85. JSON Diff ----- */
