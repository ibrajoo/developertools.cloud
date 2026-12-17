"use strict";
/* ---------- helpers ---------- */
function $(s,r){return (r||document).querySelector(s)}
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
/* Screen-reader announcements for actions with no status box (e.g. Copy). */
var lastEditedField=null;
document.addEventListener("focusin",function(e){if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))lastEditedField=e.target});
document.addEventListener("input",function(e){if(e.target&&e.target.removeAttribute)e.target.removeAttribute("aria-invalid")});
function announce(msg,assertive){
  var id=assertive?"srAlertAnnouncer":"srAnnouncer";
  var n=document.getElementById(id);
  if(!n){n=document.createElement("div");n.id=id;n.className="sr-only";
    n.setAttribute("aria-live",assertive?"assertive":"polite");
    if(assertive)n.setAttribute("role","alert");
    document.body.appendChild(n)}
  n.textContent="";setTimeout(function(){n.textContent=msg},30);
}
var searchAnnounceTimer=null;
function announceSearch(msg){clearTimeout(searchAnnounceTimer);
  searchAnnounceTimer=setTimeout(function(){announce(msg)},600)}
function copyText(t,btn){
  if(t===null||t===undefined||String(t)===""){
    if(btn){var origEmpty=btn.innerHTML;btn.textContent="Nothing yet";announce("Nothing to copy yet");
      setTimeout(function(){btn.innerHTML=origEmpty},1200)}
    return;
  }
  function done(ok){
    if(!btn)return;
    var o=btn.innerHTML;
    btn.innerHTML=ok?icon("check")+"Copied":"Copy failed — select the text and copy manually";announce(ok?"Copied to clipboard":"Copy failed — select the text and copy it manually");
    setTimeout(function(){btn.innerHTML=o},ok?1400:2600);
  }
  function fallback(){
    try{
      var ta=document.createElement("textarea");
      ta.value=t; ta.setAttribute("readonly","");
      ta.style.position="fixed"; ta.style.opacity="0";
      document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0,ta.value.length);
      var ok=document.execCommand("copy");
      document.body.removeChild(ta);
      done(ok);
    }catch(e){done(false)}
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(function(){done(true)},fallback);
  }else fallback();
}
function download(name,content,type){var b=new Blob([content],{type:type||"text/plain;charset=utf-8"});var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}

/* consistent inline SVG icons (stroke style, currentColor) */
var ICON_PATHS={
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 x:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
 warn:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 external:'<path d="M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
 back:'<path d="m12 19-7-7 7-7M19 12H5"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+ICON_PATHS[name]+'</svg>'}
function statusBox(kind,msg){var ic=kind==="ok"?"check":kind==="warn"?"warn":kind==="err"?"x":"";msg=String(msg).replace(/[\u2713\u2717]/g,"").replace(/\s{2,}/g," ").trim();
  /* Announce only this short status summary through a persistent live
     region that starts empty; the visible box itself is not a live
     region, and full tool output is never announced. */
  if(kind==="err"&&lastEditedField&&document.contains(lastEditedField))
    lastEditedField.setAttribute("aria-invalid","true");
  if(kind==="ok")document.querySelectorAll('#toolBody [aria-invalid="true"]')
    .forEach(function(f){f.removeAttribute("aria-invalid")});
  announce(msg,kind==="err");
  return '<div class="status show '+kind+'">'+(ic?icon(ic):"")+'<span>'+esc(msg)+"</span></div>"}
/* Debounce live renders so large inputs do not recompute per keystroke. */
function debounce(fn,ms){var t=null;return function(){var args=arguments,self=this;clearTimeout(t);t=setTimeout(function(){fn.apply(self,args)},ms||200)}}
/* Generous, stated input-size limits (characters). */
var SIZE_LIMITS={json:5000000,csv:5000000,base64:10000000,hash:5000000,regexText:1000000,regexPattern:10000,sql:1000000,markdown:1000000};
function fmtCount(n){return Number(n).toLocaleString("en-US")}
function sizeError(text,limit,label){
  text=String(text==null?"":text);
  if(text.length<=limit)return null;
  return label+" is too large for this in-browser tool: the limit is "+fmtCount(limit)+
    " characters and the input is "+fmtCount(text.length)+" characters. Split it into smaller pieces and try again.";
}
/* Scan valid JSON text for values JavaScript cannot represent exactly,
   so formatters warn instead of silently changing the data. */
function jsonWarnings(text){
  var warnings=[],seen={},i=0,n=text.length,stack=[];
  function warn(msg){if(!seen[msg]){seen[msg]=1;warnings.push(msg)}}
  function readString(){
    var start=i;i++;
    while(i<n){var c=text[i];if(c==="\\"){i+=2;continue}if(c==='"'){i++;break}i++}
    try{return JSON.parse(text.slice(start,i))}catch(e){return text.slice(start+1,i-1)}
  }
  while(i<n){
    var c=text[i];
    if(c===" "||c==="\t"||c==="\n"||c==="\r"){i++;continue}
    var top=stack[stack.length-1];
    if(c==="{"){stack.push({type:"obj",keys:{},expect:"key"});i++;continue}
    if(c==="["){stack.push({type:"arr",expect:"value"});i++;continue}
    if(c==="}"||c==="]"){stack.pop();i++;
      var p=stack[stack.length-1];if(p)p.expect="comma";continue}
    if(c===":"){if(top)top.expect="value";i++;continue}
    if(c===","){if(top)top.expect=top.type==="obj"?"key":"value";i++;continue}
    if(c==='"'){
      var s=readString();
      if(top&&top.type==="obj"&&top.expect==="key"){
        if(Object.prototype.hasOwnProperty.call(top.keys,s))
          warn('duplicate key "'+s+'" (only the last value is kept)');
        top.keys[s]=1;top.expect="colon";
      }else if(top)top.expect="comma";
      continue;
    }
    var numMatch=/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
    if(numMatch&&/[-0-9]/.test(c)){
      var tok=numMatch[0];i+=tok.length;
      var val=Number(tok);
      if(!isFinite(val))warn("number "+tok+" is out of range and becomes null");
      else if(val===0&&/[1-9]/.test(tok))warn("number "+tok+" underflows to 0");
      else if(/^-0(?:\.0+)?(?:[eE][+-]?\d+)?$/.test(tok))warn("-0 becomes 0");
      else if(/^-?\d+$/.test(tok)){
        try{if(BigInt(tok)>9007199254740991n||BigInt(tok)<-9007199254740991n)
          warn("integer "+tok+" exceeds the exact integer range (2^53-1) and loses precision")}catch(e){}
      }else if(tok.replace(/[-.eE+]/g,"").replace(/^0+/,"").length>17)
        warn("number "+tok+" has more than 17 significant digits and may lose precision");
      if(top)top.expect="comma";
      continue;
    }
    var lit=/^(?:true|false|null)/.exec(text.slice(i));
    if(lit){i+=lit[0].length;if(top)top.expect="comma";continue}
    i++;
  }
  return warnings;
}
function jsonWarningText(text){
  var w=jsonWarnings(text);
  return w.length?"Warning: "+w.join("; ")+".":"";
}

/* ---------- lazy single-purpose libraries ----------
   Loaded same-origin from assets/lib-*.js on first use of their tool,
   so other pages never download them. On file:// the relative assets/
   path works when the assets folder sits next to index.html; if the
   file is missing the tool shows a clear error instead of breaking. */
var LAZY_LIBS={
  yaml:{file:"lib-js-yaml.js",global:"jsyaml",label:"js-yaml"},
  jsqr:{file:"lib-jsqr.js",global:"jsQR",label:"jsQR"},
  barcode:{file:"lib-jsbarcode.js",global:"JsBarcode",label:"JsBarcode"},
  bcrypt:{file:"lib-bcrypt.js",global:"bcrypt",label:"bcrypt"},
  argon2:{file:"lib-argon2.js",global:"argon2",label:"Argon2"},
  x509:{file:"lib-x509.js",global:"PeculiarX509",label:"certificate"},
  marked:{file:"lib-marked.js",global:"marked",label:"marked"},
  dompurify:{file:"lib-dompurify.js",global:"DOMPurify",label:"DOMPurify"},
  qrcode:{file:"lib-qrcode.js",global:"qrcode",label:"qrcode-generator"},
  fastxml:{file:"lib-fast-xml.js",global:"XMLParser",label:"fast-xml-parser"},
  smoltoml:{file:"lib-smol-toml.js",global:"smolToml",label:"smol-toml"},
  noble:{file:"lib-noble-hashes.js",global:"NobleHashes",label:"noble-hashes"}
};
var TOOL_LIBS={"json-yaml":["yaml"],"yaml-json":["yaml"],"yaml-format":["yaml"],
  "dotenv":["yaml"],"qr-reader":["jsqr"],"barcode-generator":["barcode"],
  "bcrypt":["bcrypt","argon2"],"x509-decoder":["x509"],
  "markdown":["marked","dompurify"],"md-html":["marked","dompurify"],
  "html-sanitize":["dompurify"],"qr":["qrcode"],"totp":["qrcode"],
  "json-xml":["fastxml"],"xml-json":["fastxml"],
  "json-toml":["smoltoml"],"toml-json":["smoltoml"],"file-hasher":["noble"]};
var lazyLibPromises={};
function lazyLibReady(name){return typeof window[LAZY_LIBS[name].global]!=="undefined"}
function loadLazyLib(name){
  if(lazyLibReady(name))return Promise.resolve();
  if(lazyLibPromises[name])return lazyLibPromises[name];
  lazyLibPromises[name]=new Promise(function(resolve,reject){
    var s=document.createElement("script");
    s.src=(location.protocol==="file:"?"assets/":"/assets/")+LAZY_LIBS[name].file;
    s.onload=function(){lazyLibReady(name)?resolve():reject(new Error("loaded but global missing"))};
    s.onerror=function(){delete lazyLibPromises[name];reject(new Error("script load failed"))};
    document.head.appendChild(s);
  });
  return lazyLibPromises[name];
}
/* Returns true when the library is ready. Otherwise loads it, shows a
   loading state, then retries the action; on failure shows a clear error. */
function libGate(name,btn,statusEl,retry){
  if(lazyLibReady(name))return true;
  var label=LAZY_LIBS[name].label,oldText=btn?btn.textContent:"";
  if(btn){btn.disabled=true;btn.textContent="Loading…"}
  if(statusEl)statusEl.innerHTML=statusBox("","Loading the "+label+" library…");
  loadLazyLib(name).then(function(){
    if(btn){btn.disabled=false;btn.textContent=oldText}
    if(statusEl)statusEl.innerHTML="";
    if(retry)retry();else if(btn)btn.click();
  }).catch(function(){
    if(btn){btn.disabled=false;btn.textContent=oldText}
    if(statusEl)statusEl.innerHTML=statusBox("err","The "+label+" library could not be loaded. "+
      (location.protocol==="file:"
        ?"This tool needs the assets folder next to index.html — keep them together, or use the online version."
        :"Check your connection and try again."));
  });
  return false;
}

/* ---------- per-tool builders, lazy-loaded ----------
   Each tool's builder lives in assets/tools/<id>.js and is fetched
   same-origin only when that tool opens, so no page ships all 97
   tools. On file:// the relative assets/ path works when the assets
   folder sits next to index.html; a missing file shows a clear
   error with a retry instead of a blank tool. */
var builderPromises={};
function loadBuilder(id){
  if(BUILDERS[id])return Promise.resolve();
  if(builderPromises[id])return builderPromises[id];
  builderPromises[id]=new Promise(function(resolve,reject){
    var sc=document.createElement("script");
    sc.src=(location.protocol==="file:"?"assets/tools/":"/assets/tools/")+id+".js";
    sc.onload=function(){BUILDERS[id]?resolve():reject(new Error("builder missing"))};
    sc.onerror=function(){delete builderPromises[id];reject(new Error("builder load failed"))};
    document.head.appendChild(sc);
  });
  return builderPromises[id];
}
var openToolSeq=0;
function outPre(id){return '<pre class="out" id="'+id+'"></pre>'}
function setOut(id,text){var n=document.getElementById(id);if(n)n.textContent=text}
function b64encodeUtf8(s){
  var bytes=new TextEncoder().encode(s),bin="";
  for(var i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  return btoa(bin);
}
function b64decodeUtf8(s){var bin=atob(s.replace(/\s/g,""));var bytes=Uint8Array.from(bin,function(c){return c.charCodeAt(0)});return new TextDecoder("utf-8",{fatal:true}).decode(bytes)}
function b64urlDecode(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return b64decodeUtf8(s)}
function randBytes(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}
function hexOf(bytes){return Array.from(bytes).map(function(b){return b.toString(16).padStart(2,"0")}).join("")}
/* compact MD5 (public-domain style implementation of RFC 1321) */
function md5(input){
  function rl(n,c){return (n<<c)|(n>>>(32-c))}
  function add(x,y){var l=(x&0xffff)+(y&0xffff);var m=(x>>16)+(y>>16)+(l>>16);return (m<<16)|(l&0xffff)}
  function cm(q,a,b,x,s,t){return add(rl(add(add(a,q),add(x,t)),s),b)}
  function ff(a,b,c,d,x,s,t){return cm((b&c)|(~b&d),a,b,x,s,t)}
  function gg(a,b,c,d,x,s,t){return cm((b&d)|(c&~d),a,b,x,s,t)}
  function hh(a,b,c,d,x,s,t){return cm(b^c^d,a,b,x,s,t)}
  function ii(a,b,c,d,x,s,t){return cm(c^(b|~d),a,b,x,s,t)}
  function str2blks(s){var blks=[];var n=s.length;var nblk=((n+8)>>6)+1;for(var i=0;i<nblk*16;i++)blks[i]=0;
    for(var i2=0;i2<n;i2++)blks[i2>>2]|=s.charCodeAt(i2)<<((i2%4)*8);
    blks[n>>2]|=0x80<<((n%4)*8);blks[nblk*16-2]=n*8;return blks}
  var x=str2blks(unescape(encodeURIComponent(input)));
  var a=1732584193,b=-271733879,c=-1732584194,d=271733878;
  for(var i=0;i<x.length;i+=16){
    var oa=a,ob=b,oc=c,od=d;
    a=ff(a,b,c,d,x[i+0],7,-680876936);d=ff(d,a,b,c,x[i+1],12,-389564586);c=ff(c,d,a,b,x[i+2],17,606105819);b=ff(b,c,d,a,x[i+3],22,-1044525330);
    a=ff(a,b,c,d,x[i+4],7,-176418897);d=ff(d,a,b,c,x[i+5],12,1200080426);c=ff(c,d,a,b,x[i+6],17,-1473231341);b=ff(b,c,d,a,x[i+7],22,-45705983);
    a=ff(a,b,c,d,x[i+8],7,1770035416);d=ff(d,a,b,c,x[i+9],12,-1958414417);c=ff(c,d,a,b,x[i+10],17,-42063);b=ff(b,c,d,a,x[i+11],22,-1990404162);
    a=ff(a,b,c,d,x[i+12],7,1804603682);d=ff(d,a,b,c,x[i+13],12,-40341101);c=ff(c,d,a,b,x[i+14],17,-1502002290);b=ff(b,c,d,a,x[i+15],22,1236535329);
    a=gg(a,b,c,d,x[i+1],5,-165796510);d=gg(d,a,b,c,x[i+6],9,-1069501632);c=gg(c,d,a,b,x[i+11],14,643717713);b=gg(b,c,d,a,x[i+0],20,-373897302);
    a=gg(a,b,c,d,x[i+5],5,-701558691);d=gg(d,a,b,c,x[i+10],9,38016083);c=gg(c,d,a,b,x[i+15],14,-660478335);b=gg(b,c,d,a,x[i+4],20,-405537848);
    a=gg(a,b,c,d,x[i+9],5,568446438);d=gg(d,a,b,c,x[i+14],9,-1019803690);c=gg(c,d,a,b,x[i+3],14,-187363961);b=gg(b,c,d,a,x[i+8],20,1163531501);
    a=gg(a,b,c,d,x[i+13],5,-1444681467);d=gg(d,a,b,c,x[i+2],9,-51403784);c=gg(c,d,a,b,x[i+7],14,1735328473);b=gg(b,c,d,a,x[i+12],20,-1926607734);
    a=hh(a,b,c,d,x[i+5],4,-378558);d=hh(d,a,b,c,x[i+8],11,-2022574463);c=hh(c,d,a,b,x[i+11],16,1839030562);b=hh(b,c,d,a,x[i+14],23,-35309556);
    a=hh(a,b,c,d,x[i+1],4,-1530992060);d=hh(d,a,b,c,x[i+4],11,1272893353);c=hh(c,d,a,b,x[i+7],16,-155497632);b=hh(b,c,d,a,x[i+10],23,-1094730640);
    a=hh(a,b,c,d,x[i+13],4,681279174);d=hh(d,a,b,c,x[i+0],11,-358537222);c=hh(c,d,a,b,x[i+3],16,-722521979);b=hh(b,c,d,a,x[i+6],23,76029189);
    a=hh(a,b,c,d,x[i+9],4,-640364487);d=hh(d,a,b,c,x[i+12],11,-421815835);c=hh(c,d,a,b,x[i+15],16,530742520);b=hh(b,c,d,a,x[i+2],23,-995338651);
    a=ii(a,b,c,d,x[i+0],6,-198630844);d=ii(d,a,b,c,x[i+7],10,1126891415);c=ii(c,d,a,b,x[i+14],15,-1416354905);b=ii(b,c,d,a,x[i+5],21,-57434055);
    a=ii(a,b,c,d,x[i+12],6,1700485571);d=ii(d,a,b,c,x[i+3],10,-1894986606);c=ii(c,d,a,b,x[i+10],15,-1051523);b=ii(b,c,d,a,x[i+1],21,-2054922799);
    a=ii(a,b,c,d,x[i+8],6,1873313359);d=ii(d,a,b,c,x[i+15],10,-30611744);c=ii(c,d,a,b,x[i+6],15,-1560198380);b=ii(b,c,d,a,x[i+13],21,1309151649);
    a=ii(a,b,c,d,x[i+4],6,-145523070);d=ii(d,a,b,c,x[i+11],10,-1120210379);c=ii(c,d,a,b,x[i+2],15,718787259);b=ii(b,c,d,a,x[i+9],21,-343485551);
    a=add(a,oa);b=add(b,ob);c=add(c,oc);d=add(d,od);
  }
  function hex(n){var s="";for(var j=0;j<4;j++)s+=("0"+((n>>(j*8+4))&0x0f).toString(16)).slice(-1)+("0"+((n>>(j*8))&0x0f).toString(16)).slice(-1);return s}
  return hex(a)+hex(b)+hex(c)+hex(d);
}
/* ---------- CSV helpers ---------- */
function parseCSVInfo(text){
  var rows=[],row=[],cur="",inQ=false,fieldStart=true,afterQuote=false,malformedQuotes=0,i,c;
  text=String(text).replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  for(i=0;i<text.length;i++){c=text[i];
    if(inQ){ if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++} else {inQ=false;afterQuote=true} } else cur+=c }
    else if(c==='"'&&fieldStart){inQ=true;fieldStart=false}
    else if(c===","){row.push(cur);cur="";fieldStart=true;afterQuote=false}
    else if(c==="\n"){row.push(cur);rows.push(row);row=[];cur="";fieldStart=true;afterQuote=false}
    else{if(afterQuote){malformedQuotes++;afterQuote=false}cur+=c;fieldStart=false}
  }
  if(cur!==""||row.length){row.push(cur);rows.push(row)}
  return {rows:rows.filter(function(r){return !(r.length===1&&r[0]==="")}),unclosedQuote:inQ,malformedQuotes:malformedQuotes};
}
function parseCSV(text){return parseCSVInfo(text).rows}
function toCSV(rows){
  return rows.map(function(r){return r.map(function(v){v=v==null?"":String(v);return /[",\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(",")}).join("\n");
}
/* ---------- simple YAML stringify (fallback + primary for JSON->YAML) ---------- */
function yamlScalar(v){
  if(v===null)return "null"; if(typeof v==="boolean"||typeof v==="number")return String(v);
  var s=String(v);
  if(s===""||/[:#\[\]{}&*!|>'"%@`,\n]/.test(s)||/^[-?<>=\s]/.test(s)||/^(true|false|null|yes|no|on|off|~)$/i.test(s)||/^-?\d/.test(s))return JSON.stringify(s);
  return s;
}
function yamlDump(v,indent){
  indent=indent||0; var pad="  ".repeat(indent); var lines=[];
  if(Array.isArray(v)){
    if(!v.length)return pad+"[]";
    v.forEach(function(item){
      if(item!==null&&typeof item==="object"){
        var sub=yamlDump(item,indent+1).split("\n");
        lines.push(pad+"- "+sub[0].trim());
        for(var i=1;i<sub.length;i++)lines.push(sub[i]);
      } else lines.push(pad+"- "+yamlScalar(item));
    });
  } else if(v!==null&&typeof v==="object"){
    var keys=Object.keys(v);
    if(!keys.length)return pad+"{}";
    keys.forEach(function(k){
      var val=v[k];
      if(val!==null&&typeof val==="object"&&(Array.isArray(val)?val.length:Object.keys(val).length)){
        lines.push(pad+yamlScalar(k)+":");
        lines.push(yamlDump(val,indent+1));
      } else if(val!==null&&typeof val==="object"){
        lines.push(pad+yamlScalar(k)+": "+(Array.isArray(val)?"[]":"{}"));
      } else lines.push(pad+yamlScalar(k)+": "+yamlScalar(val));
    });
  } else return pad+yamlScalar(v);
  return lines.join("\n");
}
;
"use strict";
/* ---------- tool registry (Wave 1 order from the research report) ---------- */
var CATS=["JSON & Data","Text & Code","Encoding & Hashing","Generators","SQL & Databases","Documents","Time, Color & Units","Validation"];
var TOOLS=[
{id:"json-format",n:1,name:"JSON Formatter & Validator",desc:"Format and validate JSON with error position (line/column)",cat:0,repo:"https://github.com/zaach/jsonlint",lic:"MIT"},
{id:"json-minify",n:2,name:"JSON Minifier",desc:"Minify JSON to a single line, removing whitespace",cat:0,repo:"https://github.com/zaach/jsonlint",lic:"MIT"},
{id:"json-yaml",n:3,name:"JSON to YAML",desc:"Convert JSON to YAML",cat:0,repo:"https://github.com/nodeca/js-yaml",lic:"MIT"},
{id:"yaml-json",n:4,name:"YAML to JSON",desc:"Convert YAML to JSON",cat:0,repo:"https://github.com/nodeca/js-yaml",lic:"MIT"},
{id:"base64",n:5,name:"Base64 Encoder/Decoder",desc:"Encode and decode Base64 for text and files, locally",cat:2,repo:"https://github.com/dankogai/js-base64",lic:"BSD-3-Clause"},
{id:"hash",n:6,name:"Hash Generator (MD5 / SHA)",desc:"Generate MD5 and SHA-1/256/384/512 hashes — MD5 for integrity checks only, not security",cat:2,repo:"https://github.com/paulmillr/noble-hashes",lic:"MIT"},
{id:"jwt",n:7,name:"JWT Decoder",desc:"Decode, encode, and verify JWTs — verify HS/RS/PS/ES/EdDSA signatures and show header, payload and expiry",cat:2,repo:"https://github.com/auth0/jwt-decode",lic:"MIT"},
{id:"uuid",n:8,name:"UUID Generator",desc:"Generate UUIDs in v4, v1, and v7",cat:3,repo:"https://github.com/uuidjs/uuid",lic:"MIT"},
{id:"password",n:9,name:"Password Generator",desc:"Generate secure random passwords with crypto.getRandomValues",cat:3,repo:"https://github.com/sindresorhus/crypto-random-string",lic:"MIT"},
{id:"regex",n:10,name:"Regex Tester",desc:"Test regular expressions with groups and replacement",cat:1,repo:"https://github.com/slevithan/xregexp",lic:"MIT"},
{id:"diff",n:11,name:"Text Diff Checker",desc:"Compare two texts line by line and highlight differences",cat:1,repo:"https://github.com/kpdecker/jsdiff",lic:"BSD-3-Clause"},
{id:"js-format",n:12,name:"JavaScript Formatter",desc:"Lightweight built-in JavaScript formatter — re-indentation (not Prettier)",cat:1,repo:"https://github.com/prettier/prettier",lic:"MIT"},
{id:"js-minify",n:13,name:"JavaScript Minifier",desc:"Lightweight built-in JavaScript minifier — strips comments and whitespace (not Terser)",cat:1,repo:"https://github.com/terser/terser",lic:"BSD-2-Clause"},
{id:"css-minify",n:14,name:"CSS Minifier",desc:"Lightweight built-in CSS minifier — single-line minification",cat:1,repo:"https://github.com/jakubpawlowicz/clean-css",lic:"MIT"},
{id:"html-minify",n:15,name:"HTML Minifier",desc:"Lightweight built-in HTML minifier — strips comments",cat:1,repo:"https://github.com/j9t/html-minifier-next",lic:"MIT"},
{id:"qr",n:16,name:"QR Code Generator",desc:"Generate a QR code for text or a URL and download it as PNG",cat:3,repo:"https://github.com/kazuhikoarase/qrcode-generator",lic:"MIT"},
{id:"fake-data",n:17,name:"Fake / Mock Data Generator",desc:"Generate fake data: people, companies, and products as JSON or CSV",cat:3,repo:"https://github.com/faker-js/faker",lic:"MIT"},
{id:"markdown",n:18,name:"Markdown Editor & Preview",desc:"Markdown editor with live preview and HTML export",cat:5,repo:"https://github.com/markedjs/marked",lic:"MIT"},
{id:"html-md",n:19,name:"HTML to Markdown",desc:"Convert HTML to Markdown",cat:5,repo:"https://github.com/mixmark-io/turndown",lic:"MIT"},
{id:"sql-format",n:20,name:"SQL Formatter",desc:"Lightweight built-in SQL formatter — uppercases keywords (not sql-formatter)",cat:4,repo:"https://github.com/sql-formatter-org/sql-formatter",lic:"MIT"},
{id:"cron",n:21,name:"Cron Expression Explainer",desc:"Explain a cron expression in plain language and compute next run times",cat:6,repo:"https://github.com/bradymholt/cRonstrue",lic:"MIT"},
{id:"timestamp",n:22,name:"Timestamp Converter",desc:"Convert Unix timestamps to dates and back",cat:6,repo:"https://github.com/iamkun/dayjs",lic:"MIT"},
{id:"color",n:23,name:"Color Converter",desc:"Convert colors between HEX, CSS color names, RGB, and HSL",cat:6,repo:"https://github.com/Qix-/color",lic:"MIT"},
{id:"unit",n:24,name:"Unit Converter",desc:"Convert length, weight, temperature, area, speed, and data units",cat:6,repo:"https://github.com/convert-units/convert-units",lic:"MIT"},
{id:"email-valid",n:25,name:"Email Validator",desc:"Validate email format rule by rule",cat:7,repo:"https://github.com/validatorjs/validator.js",lic:"MIT"},
{id:"url-valid",n:26,name:"URL Validator",desc:"Validate URL format and break down its components",cat:7,repo:"https://github.com/validatorjs/validator.js",lic:"MIT"},
{id:"gitignore",n:27,name:"gitignore Generator",desc:"Generate a .gitignore file from official GitHub templates",cat:3,repo:"https://github.com/github/gitignore",lic:"CC0-1.0"},
{id:"json-csv",n:28,name:"JSON to CSV",desc:"Convert a JSON array to CSV",cat:0,repo:"https://github.com/mholt/PapaParse",lic:"MIT"},
{id:"csv-json",n:29,name:"CSV to JSON",desc:"Convert CSV to JSON",cat:0,repo:"https://github.com/mholt/PapaParse",lic:"MIT"},
{id:"jsonpath",n:30,name:"JSONPath Tester",desc:"Query JSON with JSONPath, e.g. $.items[?(@.price>10)]",cat:0,repo:"https://github.com/JSONPath-Plus/JSONPath",lic:"MIT"},
{id:"image-base64",n:31,wave:2,name:"Image to Base64",desc:"Convert an image file to a Base64 data URL, locally in your browser",cat:2,repo:"https://github.com/dankogai/js-base64",lic:"BSD-3-Clause"},
{id:"base64-image",n:32,wave:2,name:"Base64 to Image",desc:"Decode a Base64 string or data URL back into an image and download it",cat:2,repo:"https://github.com/dankogai/js-base64",lic:"BSD-3-Clause"},
{id:"sql-mock",n:33,wave:2,name:"SQL Mock Data Generator",desc:"Generate INSERT statements with realistic mock rows from a table schema",cat:4,repo:"https://github.com/faker-js/faker",lic:"MIT"},
{id:"date-calc",n:34,wave:2,name:"Date Calculator",desc:"Find the difference between two dates or add/subtract days from a date",cat:6,repo:"https://github.com/iamkun/dayjs",lic:"MIT"},
{id:"cron-builder",n:35,wave:2,name:"Cron Builder",desc:"Build a cron expression visually and see its plain-language explanation",cat:6,repo:"https://github.com/bradymholt/cRonstrue",lic:"MIT"},
{id:"flexbox",n:36,wave:2,name:"Flexbox Generator",desc:"Build a flexbox layout visually and copy the generated CSS",cat:3,repo:"https://www.w3.org/TR/css-flexbox-1/",lic:"CC0-1.0"},
{id:"css-grid",n:37,wave:2,name:"CSS Grid Generator",desc:"Build a CSS grid layout visually and copy the generated CSS",cat:3,repo:"https://www.w3.org/TR/css-grid-1/",lic:"CC0-1.0"},
{id:"gradient",n:38,wave:2,name:"Gradient Generator",desc:"Build linear and radial CSS gradients visually and copy the CSS",cat:3,repo:"https://www.w3.org/TR/css-images-4/",lic:"CC0-1.0"},
{id:"box-shadow",n:39,wave:2,name:"Box-Shadow Generator",desc:"Build a CSS box-shadow visually with a live preview and copy the CSS",cat:3,repo:"https://www.w3.org/TR/css-backgrounds-3/",lic:"CC0-1.0"},
{id:"border-radius",n:40,wave:2,name:"Border-Radius Generator",desc:"Build CSS border-radius values visually with a live preview and copy the CSS",cat:3,repo:"https://www.w3.org/TR/css-backgrounds-3/",lic:"CC0-1.0"},
{id:"html-beautify",n:41,wave:2,name:"HTML Beautifier",desc:"Format messy HTML into clean, indented code — lightweight built-in formatter, not Prettier",cat:1,repo:"https://github.com/beautify-web/js-beautify",lic:"MIT"},
{id:"css-beautify",n:42,wave:2,name:"CSS Beautifier",desc:"Format CSS into clean, indented rules — lightweight built-in formatter, not Prettier",cat:1,repo:"https://github.com/beautify-web/js-beautify",lic:"MIT"},
{id:"md-html",n:43,wave:2,name:"Markdown to HTML",desc:"Convert Markdown to HTML with live preview",cat:5,repo:"https://github.com/markedjs/marked",lic:"MIT"},
{id:"md-table",n:44,wave:2,name:"Markdown Table Generator",desc:"Build a Markdown table from rows and columns, or convert CSV/TSV",cat:5,repo:null,lic:"Built-in"},
{id:"readme-gen",n:45,wave:2,name:"README Generator",desc:"Generate a README.md from your project details",cat:5,repo:null,lic:"Built-in"},
{id:"toc",n:46,wave:2,name:"Table of Contents",desc:"Generate a Markdown table of contents from headings",cat:5,repo:null,lic:"Built-in"},
{id:"md-lint",n:47,wave:2,name:"Markdown Linter",desc:"Check Markdown for common style problems",cat:5,repo:"https://github.com/DavidAnson/markdownlint",lic:"MIT"},
{id:"html-sanitize",n:48,wave:2,name:"HTML Sanitizer",desc:"Remove scripts and unsafe attributes from HTML",cat:1,repo:"https://github.com/cure53/DOMPurify",lic:"Apache-2.0"},
{id:"meta-gen",n:49,wave:2,name:"Meta Tag Generator",desc:"Generate SEO and social meta tags for a web page",cat:3,repo:null,lic:"Built-in"},
{id:"graphql-format",n:50,wave:2,name:"GraphQL Formatter",desc:"Format GraphQL queries and schemas — lightweight built-in formatter, not Prettier",cat:1,repo:"https://github.com/graphql/graphql-js",lic:"MIT"},
{id:"json-xml",n:51,wave:2,name:"JSON to XML",desc:"Convert JSON to XML with attributes, arrays, and declaration options",cat:0,repo:"https://github.com/NaturalIntelligence/fast-xml-parser",lic:"MIT"},
{id:"xml-json",n:52,wave:2,name:"XML to JSON",desc:"Convert XML to JSON with attributes and text nodes preserved",cat:0,repo:"https://github.com/NaturalIntelligence/fast-xml-parser",lic:"MIT"},
{id:"json-schema-validate",n:53,wave:2,name:"JSON Schema Validator",desc:"Validate JSON data against a JSON Schema (draft-07) with detailed errors",cat:0,repo:"https://github.com/ajv-validator/ajv",lic:"MIT"},
{id:"json-ts",n:54,wave:2,name:"JSON to TypeScript",desc:"Generate TypeScript interfaces from JSON — lightweight built-in type inference (not the TypeScript compiler)",cat:0,repo:"https://github.com/microsoft/TypeScript",lic:"Apache-2.0"},
{id:"json-toml",n:55,wave:2,name:"JSON to TOML",desc:"Convert JSON to TOML (v1.0) — tables, arrays, and dates",cat:0,repo:"https://github.com/squirrelchat/smol-toml",lic:"BSD-3-Clause"},
{id:"toml-json",n:56,wave:2,name:"TOML to JSON",desc:"Convert TOML (v1.0) to JSON — tables, arrays, and dates",cat:0,repo:"https://github.com/squirrelchat/smol-toml",lic:"BSD-3-Clause"},
{id:"json-sql",n:57,wave:2,name:"JSON to SQL",desc:"Convert JSON objects to SQL INSERT statements with an optional CREATE TABLE",cat:4,repo:"https://github.com/sql-formatter-org/sql-formatter",lic:"MIT"},
{id:"csv-sql",n:58,wave:2,name:"CSV to SQL",desc:"Convert CSV rows to SQL INSERT statements with an optional CREATE TABLE",cat:4,repo:"https://github.com/mholt/PapaParse",lic:"MIT"},
{id:"sql-minify",n:59,wave:2,name:"SQL Minifier",desc:"Minify SQL to a single line — lightweight built-in minifier (not sql-formatter)",cat:4,repo:"https://github.com/sql-formatter-org/sql-formatter",lic:"MIT"},
{id:"api-response-format",n:60,wave:2,name:"API Response Formatter",desc:"Format a raw HTTP response — status, headers, and pretty-printed JSON body",cat:0,repo:"https://github.com/prettier/prettier",lic:"MIT"},
{id:"case-converter",n:61,wave:2,name:"Case Converter",desc:"Convert text between camelCase, PascalCase, snake_case, kebab-case, and more",cat:1,repo:"https://github.com/blakeembrey/change-case",lic:"MIT"},
{id:"slug-generator",n:62,wave:2,name:"Slug Generator",desc:"Turn any title into a clean URL-friendly slug",cat:1,repo:"https://github.com/simov/slugify",lic:"MIT"},
{id:"url-encoder",n:63,wave:2,name:"URL Encoder / Decoder",desc:"Percent-encode and decode URLs, components, and form data",cat:2,repo:"https://github.com/sindresorhus/query-string",lic:"MIT"},
{id:"curl-converter",n:64,wave:2,name:"cURL Converter",desc:"Convert a curl command to JavaScript fetch and Python requests",cat:1,repo:"https://github.com/NickCarneiro/curlconverter",lic:"MIT"},
{id:"http-status",n:65,wave:2,name:"HTTP Status Codes",desc:"Searchable reference of every standard HTTP status code and what it means",cat:1,repo:"https://github.com/prettymuchbryce/http-status-codes",lic:"MIT"},
{id:"url-parser",n:66,wave:2,name:"URL Parser",desc:"Break a URL into scheme, host, port, path, query, and fragment",cat:2,repo:"https://github.com/whatwg/url",lic:"BSD-3-Clause"},
{id:"lorem-ipsum",n:67,wave:2,name:"Lorem Ipsum",desc:"Generate placeholder text by paragraphs, sentences, or words",cat:3,repo:"https://github.com/knicklabs/lorem-ipsum.js",lic:"MIT"},
{id:"qr-reader",n:68,wave:2,name:"QR Code Reader",desc:"Decode a QR code from an uploaded image — entirely in your browser",cat:2,repo:"https://github.com/cozmo/jsQR",lic:"Apache-2.0"},
{id:"barcode-generator",n:69,wave:2,name:"Barcode Generator",desc:"Generate scannable Code 128, EAN-13, UPC-A, and Code 39 barcodes",cat:3,repo:"https://github.com/lindell/JsBarcode",lic:"MIT"},
{id:"random-number",n:70,wave:2,name:"Random Number",desc:"Generate secure random integers or decimals in any range",cat:3,repo:"https://github.com/sindresorhus/random-int",lic:"MIT"},
{id:"hmac",n:71,wave:2,name:"HMAC Generator",desc:"Generate HMAC signatures (SHA-1/256/384/512) with a secret key",cat:2,repo:"https://github.com/paulmillr/noble-hashes",lic:"MIT"},
{id:"aes-demo",n:72,wave:2,name:"AES Encryption Demo",desc:"Educational AES-GCM encryption demo — encrypt and decrypt in your browser, keys never stored",cat:2,repo:"https://github.com/paulmillr/noble-ciphers",lic:"MIT"},
{id:"cc-valid",n:73,wave:2,name:"Credit Card Validator",desc:"Check a card number with the Luhn algorithm and detect Visa, Mastercard, Amex, Discover, JCB, and Maestro",cat:7,repo:"https://github.com/braintree/card-validator",lic:"MIT"},
{id:"iban-valid",n:74,wave:2,name:"IBAN Validator",desc:"Validate an IBAN with the mod-97 checksum and country length rules",cat:7,repo:null,lic:"Built-in"},
{id:"phone-valid",n:75,wave:2,name:"Phone Validator",desc:"Validate a phone number's format (E.164) and normalize it — no carrier or existence check",cat:7,repo:"https://github.com/catamphetamine/libphonenumber-js",lic:"MIT"},
{id:"password-strength",n:76,wave:2,name:"Password Strength Checker",desc:"Estimate password strength with entropy, crack time, and concrete fixes — checked locally",cat:7,repo:"https://github.com/dropbox/zxcvbn",lic:"MIT"},
{id:"color-contrast",n:77,wave:2,name:"Color Contrast Checker",desc:"Check WCAG contrast ratios and AA/AAA pass or fail for normal and large text",cat:6,repo:"https://github.com/Qix-/color",lic:"MIT"},
{id:"base-convert",n:78,wave:2,name:"Number Base Converter",desc:"Convert integers between binary, octal, decimal, and hexadecimal",cat:6,repo:"https://github.com/convert-units/convert-units",lic:"MIT"},
{id:"data-size",n:79,wave:2,name:"Data Size Converter",desc:"Convert data sizes between bits, bytes, KB/MB/GB and KiB/MiB/GiB",cat:6,repo:"https://github.com/convert-units/convert-units",lic:"MIT"},
{id:"timezone-convert",n:80,wave:2,name:"Timezone Converter",desc:"Convert a date and time between timezones with correct daylight-saving handling",cat:6,repo:"https://github.com/iamkun/dayjs",lic:"MIT"},
{id:"subnet-calc",n:81,wave:3,name:"Subnet Calculator",desc:"Calculate network, broadcast, and host ranges for an IPv4 subnet — with IPv6 expander and IP-to-binary tools",cat:6,repo:"https://github.com/indutny/node-ip",lic:"MIT"},
{id:"xml-format",n:82,wave:3,name:"XML Formatter & Validator",desc:"Format XML and check well-formedness — lightweight built-in formatter (not a full XML validator)",cat:1,repo:"https://github.com/NaturalIntelligence/fast-xml-parser",lic:"MIT"},
{id:"ssh-keygen",n:83,wave:3,name:"SSH Key Generator",desc:"Generate Ed25519, RSA, and ECDSA SSH key pairs locally with WebCrypto — public key, PEM private key, and fingerprint",cat:3,repo:"https://github.com/joyent/node-sshpk",lic:"MIT"},
{id:"html-entities",n:84,wave:3,name:"HTML Entity Encoder / Decoder",desc:"Encode text to named or numeric HTML entities and decode entities back to text",cat:2,repo:"https://github.com/mdevils/html-entities",lic:"MIT"},
{id:"json-diff",n:85,wave:3,name:"JSON Diff",desc:"Compare two JSON documents and get an RFC 6902 JSON Patch — hand-rolled structural diff",cat:0,repo:"https://github.com/benjamine/jsondiffpatch",lic:"MIT"},
{id:"dotenv",n:86,wave:3,name:".env Parser & Validator",desc:"Parse and validate .env files, convert to JSON, YAML, or shell export — with secret detection",cat:1,repo:"https://github.com/motdotla/dotenv",lic:"BSD-2-Clause"},
{id:"http-headers",n:87,wave:3,name:"HTTP Headers Parser & Security Audit",desc:"Parse raw HTTP headers, explain them, and audit security headers — paste text only, no fetching",cat:1,repo:"https://github.com/helmetjs/helmet",lic:"MIT"},
{id:"yaml-format",n:88,wave:3,name:"YAML Formatter & Validator",desc:"Format and validate YAML with js-yaml — re-serializing drops comments and anchors",cat:0,repo:"https://github.com/nodeca/js-yaml",lic:"MIT"},
{id:"chmod",n:89,wave:3,name:"Chmod Calculator",desc:"Convert between octal and symbolic Unix file permissions, with presets",cat:6,repo:"",lic:""},
{id:"ulid",n:90,wave:3,name:"ULID Generator",desc:"Generate ULIDs, decode them to timestamps, and convert ULID to and from UUID",cat:3,repo:"https://github.com/ulid/javascript",lic:"MIT"},
{id:"bcrypt",n:91,wave:3,name:"Bcrypt Generator & Verifier",desc:"Hash and verify passwords with bcrypt and Argon2id — salted, cost-configurable, all local",cat:2,repo:"https://github.com/dcodeIO/bcrypt.js",lic:"BSD-3-Clause"},
{id:"aes-encrypt",n:92,wave:3,name:"AES Encrypt / Decrypt",desc:"Encrypt text and files with AES-256-GCM and a PBKDF2 password — keys never leave your browser",cat:2,repo:"https://github.com/paulmillr/noble-ciphers",lic:"MIT"},
{id:"totp",n:93,wave:3,name:"TOTP Generator",desc:"Generate time-based one-time passwords (RFC 6238) with QR setup — test secrets only",cat:2,repo:"https://github.com/hectorm/otpauth",lic:"MIT"},
{id:"rsa-keygen",n:94,wave:3,name:"RSA Key Pair Generator",desc:"Generate RSA-OAEP key pairs, export PEM/JWK, and encrypt and decrypt — all local",cat:2,repo:"https://github.com/digitalbazaar/forge",lic:"BSD-3-Clause"},
{id:"file-hasher",n:95,wave:3,name:"File Hasher / Checksum",desc:"Hash files with SHA-1/256/384/512, chunked streaming, with SRI output — nothing uploaded",cat:2,repo:"https://github.com/paulmillr/noble-hashes",lic:"MIT"},
{id:"x509-decoder",n:96,wave:3,name:"X.509 Certificate Decoder",desc:"Decode PEM/DER certificates and show subject, issuer, validity, and extensions — decode only",cat:2,repo:"https://github.com/PeculiarVentures/x509",lic:"MIT"},
{id:"csr-generator",n:97,wave:3,name:"CSR Generator (PKCS#10)",desc:"Generate a certificate signing request with RSA or ECDSA — private key shown once",cat:2,repo:"https://github.com/PeculiarVentures/x509",lic:"MIT"}
];
/* Most Popular: extra view only — these tools also stay in their own categories */
var POPULAR=["json-format","base64","regex","diff","jwt","sql-format","timestamp","uuid","password","js-format"];
/* Encryption: extra view only — these tools also stay in their own categories */
var ENCRYPTION=["hash","hmac","aes-demo","jwt","ssh-keygen","password","password-strength","bcrypt","aes-encrypt","totp","rsa-keygen","file-hasher","x509-decoder","csr-generator"];
var BUILDERS={};

/* ---------- UX helpers: header search, theme, copy buttons ---------- */
function toolHref(id){return CLEAN_URL?"/"+id+"/":"#"+id}
/* One matching rule for the suggestion dropdown and the catalog grid,
   so the two can never disagree. Every word of 2+ characters must appear
   in the tool name, id, or description; single letters are ignored when
   other words are present ("base64 x" still finds the Base64 tools). */
var CAT_SYNONYMS=["data conversion","text code formatting","encoding hashing encryption crypto security","generators generator generate","sql databases database","documents document","time units conversion","validation validate validator"];
var TOOL_SYNONYMS={
  "jwt":"token jwt decode verify token","totp":"token otp one-time password authenticator 2fa",
  "uuid":"guid token identifier","ulid":"identifier",
  "color":"colour hex rgb hsl","color-contrast":"colour contrast wcag accessibility",
  "gradient":"colour css gradient","hash":"checksum digest hashing md5 sha",
  "file-hasher":"checksum digest hashing sri","hmac":"signature mac hashing",
  "base64":"encoding encode decode","url-encoder":"percent encoding encode decode",
  "html-entities":"encoding entities encode decode",
  "json-format":"pretty print prettify beautify validation","js-format":"pretty print prettify beautify",
  "css-beautify":"pretty print prettify beautify","html-beautify":"pretty print prettify beautify",
  "xml-format":"pretty print prettify beautify validation","yaml-format":"pretty print prettify beautify validation",
  "sql-format":"pretty print prettify beautify","graphql-format":"pretty print prettify beautify",
  "json-schema-validate":"validation validate schema","dotenv":"validation validate env",
  "cron":"schedule crontab expression","timestamp":"epoch unix time date",
  "regex":"regexp regular expression pattern","diff":"compare difference",
  "json-diff":"compare difference patch","qr":"qrcode qr code","qr-reader":"qrcode scan decode",
  "bcrypt":"password hashing argon2","aes-encrypt":"encryption decrypt cipher",
  "aes-demo":"encryption decrypt cipher","ssh-keygen":"ssh key pair encryption",
  "rsa-keygen":"key pair encryption","x509-decoder":"certificate ssl tls decode",
  "csr-generator":"certificate signing request ssl","slug-generator":"slugify url",
  "case-converter":"uppercase lowercase title case","markdown":"md editor preview",
  "md-html":"markdown html convert","html-md":"markdown convert",
  "subnet-calc":"ip address ipv4 ipv6 network cidr","url-parser":"ip address host hostname",
  "cc-valid":"credit card jcb maestro visa mastercard","slug-generator":"slugify url cyrillic transliteration",
  "iban-valid":"bank account validation","email-valid":"email validation","url-valid":"url validation",
  "phone-valid":"phone validation","password-strength":"password validation strength",
  "json-schema-validate":"json schema validation"
};
function normalizeQuery(q){return (q||"").trim().toLowerCase().replace(/[-_/]+/g," ").replace(/\s+/g," ")}
function toolHaystack(t){
  return (t.name+" "+t.id.replace(/-/g," ")+" "+t.desc+" "+CATS[t.cat]+" "+
    (TOOL_SYNONYMS[t.id]||"")).toLowerCase();
}
var CATEGORY_ALIASES={validation:7,validators:7,validator:7,validate:7,
  encoding:2,hashing:2,generators:3,generator:3,generate:3,
  documents:5,document:5,databases:4,database:4};
function searchTokens(s){return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)}
function stemWord(w){return w.length>3&&w.slice(-1)==="s"?w.slice(0,-1):w}
function tokenMatch(word,tokens){
  word=stemWord(word);
  return tokens.some(function(tok){
    tok=stemWord(tok);
    return tok===word||(word.length>=4&&tok.indexOf(word)===0);
  });
}
function toolMatchesQuery(t,q){
  q=normalizeQuery(q); if(!q)return true;
  if(Object.prototype.hasOwnProperty.call(CATEGORY_ALIASES,q))
    return t.cat===CATEGORY_ALIASES[q];
  if(q==="crypto"||q==="encryption")return ENCRYPTION.indexOf(t.id)>-1;
  var words=q.split(" ").filter(function(w){return w.length>=2});
  if(!words.length)
    return t.name.toLowerCase().indexOf(q)===0||t.id.indexOf(q)===0;
  var primary=searchTokens(t.name+" "+t.id.replace(/-/g," ")+" "+(TOOL_SYNONYMS[t.id]||""));
  var secondary=searchTokens(t.desc+" "+CATS[t.cat]);
  return words.every(function(w){
    /* A single generic word must match the tool's name/id/synonyms, not
       incidental description text; multi-word queries may use both. */
    return tokenMatch(w,primary)||(words.length>1&&tokenMatch(w,secondary));
  });
}
function searchRank(t,q){
  q=normalizeQuery(q);
  var name=t.name.toLowerCase();
  if(t.id===q.replace(/ /g,"-")||name.indexOf(q)>-1)return 0;
  if(name.indexOf(q.split(" ")[0])>-1)return 1;
  if((" "+(TOOL_SYNONYMS[t.id]||"")+" ").indexOf(" "+q+" ")>-1)return 1;
  return 2;
}
function closestTools(q,limit){
  q=q.toLowerCase();
  function score(t){
    var name=t.name.toLowerCase(),id=t.id.replace(/-/g," "),sc=0;
    if(name.indexOf(q)>-1)sc+=50; if(id.indexOf(q)>-1)sc+=40;
    q.split(/\s+/).forEach(function(w){
      if(w.length<2)return;
      if(name.indexOf(w)>-1)sc+=12; if(id.indexOf(w)>-1)sc+=10;
      if(toolHaystack(t).indexOf(w)>-1)sc+=3;
      /* shared prefix letters catch typos like "jtw" / "bas64" */
      var pre=0; while(pre<Math.min(w.length,name.length)&&w[pre]===name[pre])pre++;
      sc+=pre*2;
      var inName=0; for(var i=0;i<w.length;i++)if(name.indexOf(w[i])>-1)inName++;
      sc+=inName;
    });
    return sc;
  }
  return TOOLS.map(function(t){return {t:t,s:score(t)}})
    .filter(function(x){return x.s>4})
    .sort(function(a,b){return b.s-a.s}).slice(0,limit||5)
    .map(function(x){return x.t});
}
function currentTheme(){
  var saved=null; try{saved=localStorage.getItem("dt-theme")}catch(e){}
  if(saved==="dark"||saved==="light")return saved;
  return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
}
function applyTheme(theme){
  var root=document.documentElement;
  root.classList.add("theme-switching");
  root.setAttribute("data-theme",theme);
  var btn=$("#themeToggle");
  if(btn){btn.innerHTML=theme==="dark"?icon("sun")+"Light":icon("moon")+"Dark";
    btn.setAttribute("aria-pressed",theme==="dark"?"true":"false");
    btn.setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" mode");}
  void root.offsetHeight;
  requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.remove("theme-switching");});});
}

function decorateChrome(){
  document.querySelectorAll(".backbtn").forEach(function(b){
    if(b.innerHTML.indexOf("<svg")===-1)b.innerHTML=icon("back")+esc(b.textContent.replace(/^\u2190\s*/,""));
  });
}
function initHeader(){
  var header=$("header.top"); if(!header||$("#headSearch"))return;
  var row=document.createElement("div"); row.className="headrow";
  row.innerHTML='<div class="headsearch">'+icon("search").replace('class="icon"','class="icon searchicon"')+'<input type="search" id="headSearch" placeholder="Search tools…  ( / )" aria-label="Search tools" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="headSuggest" />'+
    '<div class="headsuggest hidden" id="headSuggest" role="listbox" aria-label="Matching tools"></div></div>'+
    '<button class="btn secondary themebtn" id="themeToggle" type="button">'+icon("moon")+'Dark</button>';
  header.parentNode.insertBefore(row,header.nextSibling); decorateChrome();
  applyTheme(currentTheme());
  $("#themeToggle").addEventListener("click",function(){
    var next=currentTheme()==="dark"?"light":"dark";
    try{localStorage.setItem("dt-theme",next)}catch(e){}
    applyTheme(next);
  });
  var input=$("#headSearch"),suggest=$("#headSuggest");
  input.setAttribute("aria-expanded","false");
  input.setAttribute("aria-controls","headSuggest");
  function hideSuggest(){
    suggest.classList.add("hidden");suggest.innerHTML="";
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
  }
  function suggestLinks(){return Array.prototype.slice.call(suggest.querySelectorAll("a"))}
  function setActive(link){
    suggestLinks().forEach(function(a){
      var on=a===link;
      a.classList.toggle("active",on);
      a.setAttribute("aria-selected",on?"true":"false");
    });
    if(link)input.setAttribute("aria-activedescendant",link.id);
    else input.removeAttribute("aria-activedescendant");
  }
  function showSuggest(){
    var q=input.value.trim().toLowerCase(); if(!q){hideSuggest();return}
    /* Search always covers every category, whatever chip is active. */
    var hits=TOOLS.filter(function(t){return toolMatchesQuery(t,q)})
      .sort(function(a,b){return searchRank(a,q)-searchRank(b,q)}).slice(0,8);
    if(!hits.length){hideSuggest();return}
    suggest.innerHTML=hits.map(function(t,i){
      return '<a role="option" tabindex="-1" id="headSuggest-'+i+'" aria-selected="false" href="'+toolHref(t.id)+'" data-tool="'+t.id+'">'+esc(t.name)+'</a>';
    }).join("");
    suggest.classList.remove("hidden");
    input.setAttribute("aria-expanded","true");
    suggestLinks().forEach(function(a){
      a.addEventListener("click",function(e){
        if(!CLEAN_URL){e.preventDefault();hideSuggest();openTool(a.getAttribute("data-tool"));}
      });
      a.addEventListener("mouseenter",function(){setActive(a)});
    });
  }
  input.addEventListener("input",function(){
    showSuggest();
    if(!PAGE_TOOL&&!PAGE_STATIC&&$("#catalog")){
      if($("#homeView").classList.contains("hidden"))goHome();
      renderChips(); renderCatalog();
    }
  });
  /* Combobox: focus stays in the input; arrows move the active option
     via aria-activedescendant, options themselves are never focused. */
  function moveActive(dir){
    var links=suggestLinks();
    if(!links.length){showSuggest();links=suggestLinks();if(!links.length)return;}
    var cur=links.indexOf(suggest.querySelector("a.active"));
    var next=cur===-1?(dir>0?0:links.length-1):(cur+dir+links.length)%links.length;
    setActive(links[next]);
  }
  input.addEventListener("keydown",function(e){
    var links=suggestLinks();
    if(e.key==="ArrowDown"){e.preventDefault();moveActive(1);}
    else if(e.key==="ArrowUp"){e.preventDefault();moveActive(-1);}
    else if(e.key==="Enter"){
      var active=suggest.querySelector("a.active")||links[0];
      if(active){e.preventDefault();active.click();}
      else if((PAGE_TOOL||PAGE_STATIC)&&input.value.trim()){location.href="/?q="+encodeURIComponent(input.value.trim());}
    }
    else if(e.key==="Escape"){
      e.preventDefault();
      if(!suggest.classList.contains("hidden"))hideSuggest();
      else if(input.value){input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));}
      /* focus stays in the search box */
    }
  });
  document.addEventListener("click",function(e){
    if(!e.target.closest||!e.target.closest(".headsearch"))hideSuggest();
  });
  document.addEventListener("keydown",function(e){
    if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target,tag=t&&t.tagName;
    if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||(t&&t.isContentEditable))return;
    e.preventDefault(); input.focus(); input.select();
  });
}
/* Copy button in the corner of every output block */
function addCopyButtons(root){
  (root||document).querySelectorAll("#toolBody pre.out, #toolBody .diffout").forEach(function(pre){
    pre.removeAttribute("aria-live"); /* output is read on demand, not announced in full */
    if(pre.dataset.copyWrapped)return; pre.dataset.copyWrapped="1";
    var prev=pre.previousElementSibling;
    var outLabel=(prev&&prev.classList&&prev.classList.contains("flabel"))?prev.textContent.trim():"";
    var wrap=document.createElement("div"); wrap.className="outwrap";
    pre.parentNode.insertBefore(wrap,pre); wrap.appendChild(pre);
    var btn=document.createElement("button"); btn.type="button"; btn.className="copybtn";
    btn.innerHTML=icon("copy")+"Copy";
    var copyLabel=outLabel?"Copy "+outLabel.charAt(0).toLowerCase()+outLabel.slice(1):
      (pre.id&&pre.id!=="out"?"Copy "+pre.id.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/[-_]+/g," ").toLowerCase()+" output":"Copy output");
    var panel=pre.closest?pre.closest("[id^='panel-']"):null;
    if(panel&&document.querySelector('#toolBody .copybtn[aria-label="'+copyLabel+'"]'))
      copyLabel+=" ("+panel.id.replace("panel-","")+" section)";
    btn.setAttribute("aria-label",copyLabel);
    btn.addEventListener("click",function(){
      var text=pre.textContent;
      if(!text){btn.textContent="Nothing yet";setTimeout(function(){btn.innerHTML=icon("copy")+"Copy"},1200);return}
      copyText(text,btn);
    });
    wrap.appendChild(btn);
  });
}
/* Only the first action row sticks on mobile; later rows (e.g. the CSP
   generator row in http-headers) must not stack over the results. */
function markStickyRow(){
  document.querySelectorAll("#toolBody .btnrow").forEach(function(r,i){
    r.classList.toggle("sticky-actions",i===0);
  });
}
function initCopyObserver(){
  var body=$("#toolBody"); if(!body)return;
  addCopyButtons(document); markStickyRow();
  new MutationObserver(function(){addCopyButtons(document);markStickyRow()})
    .observe(body,{childList:true,subtree:true});
}
/* Clickable breadcrumb category + related tools directly under the tool */
function initToolPageExtras(){
  if(!PAGE_TOOL)return;
  var tool=TOOLS.filter(function(t){return t.id===PAGE_TOOL})[0];
  var crumb=$(".brandcrumb");
  if(tool&&crumb&&!crumb.querySelector(".crumbcat")){
    var catName=CATS[tool.cat];
    crumb.innerHTML='<a href="/">developertools.cloud</a> &rsaquo; '+
      '<a class="crumbcat" href="/?cat='+tool.cat+'">'+esc(catName)+'</a>';
  }
  var seo=$(".seo-section");
  if(seo&&!$("#relatedBox")){
    var heads=seo.querySelectorAll("h3"),relHead=null;
    heads.forEach(function(h){if(h.textContent.trim()==="Related tools")relHead=h});
    if(relHead){
      var list=relHead.nextElementSibling;
      var box=document.createElement("section");
      box.className="panel related-box"; box.id="relatedBox";
      box.setAttribute("aria-label","Related tools");
      var h=document.createElement("h2"); h.textContent="Related tools"; box.appendChild(h);
      if(list&&list.tagName==="UL")box.appendChild(list);
      relHead.remove();
      var toolView=$("#toolView");
      toolView.parentNode.insertBefore(box,toolView.nextSibling);
    }
  }
}
/* ---------- catalog rendering ---------- */
var activeCat=-1; /* -1 = All (default), -2 = Most Popular, -3 = Encryption, 0.. = CATS index */
var expandAll=false; /* true only after an explicit All click: opens every category fold */
/* clean URLs on the live site; hash routing for file:// and previews */
var CLEAN_URL=/^https?:$/.test(location.protocol)&&/^(www\.)?developertools\.cloud$|^(localhost|127\.0\.0\.1)$/.test(location.hostname);
var PAGE_TOOL=document.body?document.body.getAttribute("data-tool")||"":"";
var PAGE_STATIC=document.body?document.body.getAttribute("data-page")||"":"";
function makeCard(t){
  var b=document.createElement("div"); b.className="card";
  var main=document.createElement(CLEAN_URL?"a":"button"); main.className="card-main";
  if(CLEAN_URL)main.href="/"+t.id+"/"; else {main.type="button"; main.onclick=function(){openTool(t.id)}}
  main.innerHTML='<div class="tname">'+esc(t.name)+'</div><p class="tdesc">'+esc(t.desc)+'</p>';
  b.appendChild(main);
  var lic=document.createElement("span"); lic.className="lic";
  if(t.repo){
    lic.innerHTML=esc(t.lic)+' · <a class="repo-link" href="'+esc(t.repo)+'" target="_blank" rel="noopener noreferrer">GitHub '+icon('external')+'</a>';
  } else {
    lic.textContent='Built-in · No external library';
  }
  b.appendChild(lic);
  return b;
}
var chipsExpanded=false; /* category chips: All + first 4, rest behind Show more */
function renderChips(){
  var box=$("#catChips"); if(!box)return;
  var focusedChip=document.activeElement&&box.contains(document.activeElement)
    ?document.activeElement.getAttribute("data-chip"):null;
  box.innerHTML="";
  var entries=[
    {label:"Most Popular ("+POPULAR.length+")",value:-2},
    {label:"Encryption ("+ENCRYPTION.length+")",value:-3}
  ];
  CATS.forEach(function(c,i){
    var count=TOOLS.filter(function(t){return t.cat===i}).length; if(!count)return;
    entries.push({label:c+" ("+count+")",value:i});
  });
  var visible=chipsExpanded?entries:entries.slice(0,4);
  if(!chipsExpanded&&activeCat>=0&&!visible.some(function(e){return e.value===activeCat})){
    var sel=entries.filter(function(e){return e.value===activeCat})[0];
    if(sel)visible=visible.concat([sel]); /* deep-linked/selected category stays visible */
  }
  var all=document.createElement("button"); all.className="chip"; all.type="button"; all.textContent="All ("+TOOLS.length+")";
  var searching=!!(($("#headSearch")||{}).value||"").trim();
  all.setAttribute("aria-pressed",!searching&&activeCat===-1?"true":"false");
  all.setAttribute("data-chip","all");
  all.onclick=function(){var hs=$("#headSearch");if(hs)hs.value="";activeCat=-1;expandAll=true;renderChips();renderCatalog()};
  box.appendChild(all);
  visible.forEach(function(e){
    var b=document.createElement("button"); b.className="chip"; b.type="button";
    b.textContent=e.label; b.setAttribute("aria-pressed",!searching&&activeCat===e.value?"true":"false");
    b.setAttribute("data-chip",String(e.value));
    b.onclick=function(){var hs=$("#headSearch");if(hs)hs.value="";activeCat=(activeCat===e.value?-1:e.value);expandAll=false;renderChips();renderCatalog()};
    box.appendChild(b);
  });
  if(entries.length>4){
    var more=document.createElement("button"); more.className="chip chip-more"; more.type="button";
    more.textContent=chipsExpanded?"Show less":"Show more ("+(entries.length-4)+")";
    more.setAttribute("aria-expanded",chipsExpanded?"true":"false");
    more.setAttribute("aria-controls","catChips");
    more.setAttribute("data-chip","more");
    more.onclick=function(){chipsExpanded=!chipsExpanded;renderChips();
      var t=box.querySelector(".chip-more"); if(t)t.focus();};
    box.appendChild(more);
  }
  if(focusedChip){var restore=box.querySelector('[data-chip="'+focusedChip+'"]');
    if(restore)restore.focus();}
}
function renderCatalog(){
  var cat=$("#catalog"); if(!cat)return;
  var hs=$("#headSearch"); var q=((hs&&hs.value)||"").trim().toLowerCase();
  cat.innerHTML=""; cat.classList.add("rendered"); var any=false; var matchCount=0;
  function matches(t){return toolMatchesQuery(t,q)}
  var sectionCount=0;
  function section(title,list){
    if(!list.length)return; any=true; sectionCount++; matchCount+=list.length;
    var g=document.createElement("div"); g.className="grid";
    list.forEach(function(t){g.appendChild(makeCard(t))});
    if(!q){
      var d=document.createElement("details"); d.className="cat-fold";
      if(sectionCount===1||expandAll)d.open=true;
      var s=document.createElement("summary"); s.className="cat-title"; s.textContent=title+" ("+list.length+")";
      d.appendChild(s); d.appendChild(g); cat.appendChild(d);
    } else {
      var h=document.createElement("h3"); h.className="cat-title"; h.textContent=title; cat.appendChild(h);
      cat.appendChild(g);
    }
  }
  if(q){
    /* Searching ignores the active chip: every category is searched. */
    CATS.forEach(function(c,ci){
      section(c,TOOLS.filter(function(t){return t.cat===ci&&matches(t)}));
    });
  } else if(activeCat===-2){
    section("Most Popular",POPULAR.map(function(id){
      return TOOLS.filter(function(t){return t.id===id})[0];
    }).filter(function(t){return t&&matches(t)}));
  } else if(activeCat===-3){
    section("Encryption",ENCRYPTION.map(function(id){
      return TOOLS.filter(function(t){return t.id===id})[0]
    }).filter(function(t){return t&&matches(t)}));
  } else {
    CATS.forEach(function(c,ci){
      if(activeCat!==-1&&activeCat!==ci)return;
      section(c,TOOLS.filter(function(t){return t.cat===ci&&matches(t)}));
    });
  }
  if(q&&any){
    var note=document.createElement("p"); note.className="search-note";
    announceSearch(matchCount+(matchCount===1?" tool matches":" tools match")+" \u201C"+q+"\u201D across all categories.");
    var filterName=activeCat===-2?"Most Popular":activeCat===-3?"Encryption"
      :activeCat>=0?CATS[activeCat]:null;
    note.innerHTML=matchCount+(matchCount===1?" tool matches":" tools match")+
      " \u201C"+esc(q)+"\u201D across all categories."+
      (filterName?" The "+esc(filterName)+" filter is ignored while you search.":"")+
      ' <button type="button" id="clearSearch">Clear search</button>';
    cat.insertBefore(note,cat.firstChild);
    note.querySelector("#clearSearch").addEventListener("click",function(){
      var i=$("#headSearch");
      if(i){i.value="";i.focus();i.dispatchEvent(new Event("input",{bubbles:true}));}
      else renderCatalog();
    });
  }
  var nr=$("#noResults"); if(!nr)return;
  if(any){nr.classList.add("hidden");nr.innerHTML="";}
  else{
    var close=q?closestTools(q,5):[];
    nr.innerHTML="No tool in any category matches \u201C"+esc(q)+"\u201D."+
      (close.length?' Closest matches: '+close.map(function(t){
        return '<a href="'+toolHref(t.id)+'" data-tool="'+t.id+'">'+esc(t.name)+'</a>';
      }).join(" · "):" Try a shorter search, like \u201Cjson\u201D or \u201Chash\u201D.");
    nr.classList.remove("hidden");
    if(q)announceSearch("No tool matches \u201C"+q+"\u201D."+(close.length?" Closest matches: "+close.map(function(t){return t.name}).join(", ")+".":""));
    nr.querySelectorAll("a[data-tool]").forEach(function(a){
      a.addEventListener("click",function(e){
        if(!CLEAN_URL){e.preventDefault();openTool(a.getAttribute("data-tool"));}
      });
    });
  }
}
/* ---------- page meta (title + description per view) ---------- */
var HOME_TITLE="Free Developer Tools Online | developertools.cloud";
var HOME_DESC="97 free developer tools that run in your browser: JSON formatter, Base64 encoder, JWT decoder, regex tester, UUID and password generators, and more.";
var PAGES={
  privacy:{title:"Privacy Policy | developertools.cloud",desc:"developertools.cloud privacy policy: tools run in your browser, nothing you enter is uploaded, no cookies or tracking; only your theme choice is stored."},
  about:{title:"About | developertools.cloud",desc:"About developertools.cloud: 97 free browser-based developer tools — no sign-up, no uploads, no tracking. Open source under the MIT License."},
  contact:{title:"Contact Us | developertools.cloud",desc:"Contact developertools.cloud by email at contact@developertools.cloud for feedback, suggestions, and problem reports."},
  terms:{title:"Terms of Use | developertools.cloud",desc:"developertools.cloud terms of use: the tools are free and provided 'as is' without warranty, and may not be used for unlawful purposes."}
};
function setMeta(title,desc){
  document.title=title;
  var m=document.querySelector('meta[name="description"]');
  if(m)m.setAttribute("content",desc);
}
function showPage(id,focusIt){
  if(!PAGES[id]||!$("#pageView"))return;
  $("#homeView").classList.add("hidden"); $("#toolView").classList.add("hidden");
  $("#pageView").classList.remove("hidden");
  ["privacy","about","contact","terms"].forEach(function(p){
    $("#page-"+p).classList.toggle("hidden",p!==id);
  });
  setMeta(PAGES[id].title,PAGES[id].desc);
  window.scrollTo({top:0});
  if(focusIt){var ph=$("#page-"+id+" h2");
    if(ph){ph.setAttribute("tabindex","-1");ph.focus({preventScroll:true});}}
  if(!CLEAN_URL&&location.hash!=="#"+id)history.replaceState(null,"","#"+id);
}
function associateLabels(body){
  /* a11y: link each generated .flabel to the next form control so screen readers name it */
  var labels=body.querySelectorAll("label.flabel:not([for])");
  labels.forEach(function(lab){
    var el=lab.nextElementSibling;
    while(el&&!/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)){
      var inner=el.querySelector?el.querySelector("input,textarea,select"):null;
      if(inner){el=inner;break;}
      el=el.nextElementSibling;
    }
    if(el){
      if(!el.id)el.id="fld-"+Math.random().toString(36).slice(2,8);
      lab.setAttribute("for",el.id);
    }
  });
}
function openTool(id,focusIt){
  var t=TOOLS.filter(function(x){return x.id===id})[0]; if(!t||!$("#toolView"))return;
  $("#homeView").classList.add("hidden"); $("#pageView").classList.add("hidden"); $("#toolView").classList.remove("hidden");
  /* On a tool's own static page the head already carries its title/meta;
     only set them for the in-page (hash) view. Title rule matches the
     static pages: "Name Online | developertools.cloud" when it fits. */
  if(PAGE_TOOL!==id){
    var toolTitle=t.name+" Online | developertools.cloud";
    if(toolTitle.length>60)toolTitle=t.name+" | developertools.cloud";
    setMeta(toolTitle,t.desc.replace(/\.$/,"")+".");
  }
  $("#toolTitle").textContent=t.name; $("#toolDesc").textContent=t.desc;
  $("#toolSrc").innerHTML=t.repo?'Reference library: <a href="'+t.repo+'" target="_blank" rel="noopener">'+esc(t.repo.replace("https://github.com/","github.com/"))+'</a> · License: '+esc(t.lic):'Built-in · No external library';
  var body=$("#toolBody"); body.innerHTML="";
  var seq=++openToolSeq;
  var libs=(TOOL_LIBS[id]||[]).map(function(n){return loadLazyLib(n).catch(function(){})});
  if(!BUILDERS[id])body.innerHTML=statusBox("","Loading "+t.name+"…");
  Promise.all([loadBuilder(id)].concat(libs)).then(function(){
    if(seq!==openToolSeq)return;
    body.innerHTML="";
    BUILDERS[id](body);
    associateLabels(body);
  }).catch(function(){
    if(seq!==openToolSeq)return;
    body.innerHTML=statusBox("err","This tool could not be loaded. "+
      (location.protocol==="file:"
        ?"It needs the assets folder next to index.html — keep them together, or use the online version."
        :"Check your connection and try again."))+
      '<div class="btnrow"><button class="btn" id="toolRetry" type="button">Retry</button></div>';
    var rb=$("#toolRetry",body); if(rb)rb.onclick=function(){openTool(id,focusIt)};
  });
  window.scrollTo({top:0});
  if(focusIt){var th=$("#toolTitle");
    if(th){th.setAttribute("tabindex","-1");th.focus({preventScroll:true});}}
  if(!CLEAN_URL&&location.hash!=="#"+id)history.replaceState(null,"","#"+id);
}
function goHome(focusIt){
  if(CLEAN_URL&&location.pathname!=="/"){location.href="/";return;}
  if(!$("#homeView"))return;
  $("#toolView").classList.add("hidden"); $("#pageView").classList.add("hidden"); $("#homeView").classList.remove("hidden");
  setMeta(HOME_TITLE,HOME_DESC);
  history.replaceState(null,"",CLEAN_URL?"/":"#"); window.scrollTo({top:0});
  if(focusIt){var hh=$("header.top h1");
    if(hh){hh.setAttribute("tabindex","-1");hh.focus({preventScroll:true});}}
}
var homeLink=$("#homeLink");if(homeLink)homeLink.addEventListener("click",function(e){e.preventDefault();goHome(true);});
var backBtnEl=$("#backBtn");if(backBtnEl)backBtnEl.addEventListener("click",function(){goHome(true)});
var pageBackBtnEl=$("#pageBackBtn");if(pageBackBtnEl)pageBackBtnEl.addEventListener("click",function(){goHome(true)});
window.addEventListener("hashchange",function(){
  var id=location.hash.slice(1);
  if(CLEAN_URL&&TOOLS.some(function(t){return t.id===id})){
    if(id===PAGE_TOOL)history.replaceState(null,"",location.pathname);
    else location.replace("/"+id+"/");
    return;
  }
  if(PAGES[id]){if(CLEAN_URL)location.replace("/"+id+"/");else showPage(id,true);}
  else if(TOOLS.some(function(t){return t.id===id}))openTool(id,true);
  else if(!id&&!PAGE_TOOL&&!PAGE_STATIC)goHome(true);
});
var initialQuery="";
(function(){
  var params=new URLSearchParams(location.search);
  var catParam=params.get("cat");
  if(catParam!==null&&CATS[+catParam]!==undefined)activeCat=+catParam;
  var qParam=params.get("q");
  if(qParam)initialQuery=qParam;
})();
initHeader();
/* Offline (file://) there are no /privacy/ pages: point footer links at the
   in-page hash views instead. Online they stay real URLs. */
if(!CLEAN_URL)document.querySelectorAll("a[data-page-link]").forEach(function(a){
  a.href="#"+a.getAttribute("data-page-link");});
if(initialQuery&&$("#headSearch"))$("#headSearch").value=initialQuery; initCopyObserver(); initToolPageExtras();
renderChips(); renderCatalog();
if(CLEAN_URL&&location.hash.length>1&&PAGES[location.hash.slice(1)])location.replace("/"+location.hash.slice(1)+"/");
else if(PAGE_TOOL){openTool(PAGE_TOOL);if(CLEAN_URL&&location.hash==="#"+PAGE_TOOL)history.replaceState(null,"",location.pathname);}
else if(location.hash&&location.hash.length>1){var hid=location.hash.slice(1);if(CLEAN_URL&&TOOLS.some(function(t){return t.id===hid}))location.replace("/"+hid+"/");else if(PAGES[hid]){if(CLEAN_URL)location.replace("/"+hid+"/");else showPage(hid)}else if(TOOLS.some(function(t){return t.id===hid}))openTool(hid)}
;
"use strict";
function ioPanel(body,inId,placeholder,outId,btns){
  var clearBtn=btns.indexOf(">Clear<")>-1?"":'<button class="btn secondary" id="ioClear" type="button">Clear</button>';
  body.innerHTML='<label class="flabel">Input</label><textarea id="'+inId+'" spellcheck="false">'+esc(placeholder||"")+'</textarea>'+
  '<div class="btnrow">'+btns+clearBtn+'</div><div id="st"></div>'+outPre(outId);
  var cb=$("#ioClear",body);
  if(cb)cb.onclick=function(){
    var inp=$("#"+inId,body); if(inp){inp.value="";inp.focus();}
    setOut(outId,"");
    var st=$("#st",body); if(st)st.innerHTML="";
  };
}
function parseJsonErr(text){
  try{return {ok:true,value:JSON.parse(text)}}
  catch(e){
    var msg=e.message, pos=null, line=null, col=null;
    var m=/position\s+(\d+)/i.exec(msg);
    if(m){pos=parseInt(m[1],10); var upto=text.slice(0,pos); line=upto.split("\n").length; col=pos-upto.lastIndexOf("\n");}
    return {ok:false,message:msg,line:line,col:col};
  }
}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function mdFallback(src){
  var html=esc(src);
  html=html.replace(/```(\w*)\n([\s\S]*?)```/g,function(_,l,c){return "<pre><code>"+c+"</code></pre>"});
  html=html.split("\n").map(function(line){
    if(/^<pre>/.test(line))return line;
    var m;
    if(m=/^(#{1,6})\s+(.*)$/.exec(line))return "<h"+m[1].length+">"+inline(m[2])+"</h"+m[1].length+">";
    if(m=/^&gt;\s?(.*)$/.exec(line))return "<blockquote>"+inline(m[1])+"</blockquote>";
    if(m=/^[-*]\s+(.*)$/.exec(line))return "<li>"+inline(m[1])+"</li>";
    if(m=/^\d+\.\s+(.*)$/.exec(line))return "<li>"+inline(m[1])+"</li>";
    if(line.trim()==="")return "";
    return "<p>"+inline(line)+"</p>";
  }).join("\n");
  html=html.replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g,"<ul>$1</ul>");
  function inline(s){
    return s.replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g,"<em>$1</em>").replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>');
  }
  return html;
}
var CRON_FIELDS=[
 {name:"minute",unit:"minute",plural:"minutes",min:0,max:59},
 {name:"hour",unit:"hour",plural:"hours",min:0,max:23},
 {name:"day of month",unit:"day",plural:"days",min:1,max:31},
 {name:"month",unit:"month",plural:"months",min:1,max:12,names:["January","February","March","April","May","June","July","August","September","October","November","December"]},
 {name:"day of week",unit:"weekday",plural:"weekdays",min:0,max:7,names:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]}
];
var CRON_MONTH_NAMES={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12};
var CRON_DOW_NAMES={SUN:0,MON:1,TUE:2,WED:3,THU:4,FRI:5,SAT:6};
function cronNormalizeField(expr,fieldIndex){
  var map=fieldIndex===3?CRON_MONTH_NAMES:fieldIndex===4?CRON_DOW_NAMES:null;
  var bad=false;
  var out=expr.replace(/[A-Za-z]+/g,function(word){
    if(!map||!(word.toUpperCase() in map)){bad=true;return word}
    return String(map[word.toUpperCase()]);
  });
  return bad?null:out;
}
function cronValidateField(expr,field){
  var parts=expr.split(",");
  for(var i=0;i<parts.length;i++){
    var part=parts[i];
    if(part==="")return "Empty value between commas";
    var range=part;
    if(part.indexOf("/")>-1){
      var sp=part.split("/");
      if(sp.length!==2)return "Invalid step syntax";
      range=sp[0];
      if(!/^\d+$/.test(sp[1])||parseInt(sp[1],10)<1)return "The step after / must be a positive integer";
    }
    if(range==="*")continue;
    var bounds=range.split("-");
    if(bounds.length>2)return "Invalid range syntax";
    for(var j=0;j<bounds.length;j++){
      if(!/^\d+$/.test(bounds[j]))return "Non-numeric value: "+bounds[j];
      var v=parseInt(bounds[j],10);
      if(v<field.min||v>field.max)return "Value "+v+" is outside the allowed range ("+field.min+"–"+field.max+")";
    }
    if(bounds.length===2&&parseInt(bounds[0],10)>parseInt(bounds[1],10))
      return "Range start is greater than its end";
  }
  return null;
}
/* Values a field matches. A step after a single value runs from that
   value to the field maximum: 2/5 in minutes is :02,:07,:12,... */
function cronFieldValues(expr,field){
  var values={};
  expr.split(",").forEach(function(part){
    var step=1,range=part,hasStep=false;
    if(part.indexOf("/")>-1){var sp=part.split("/");range=sp[0];step=parseInt(sp[1],10);hasStep=true}
    var lo,hi;
    if(range==="*"){lo=field.min;hi=field.max}
    else if(range.indexOf("-")>-1){var rp=range.split("-");lo=parseInt(rp[0],10);hi=parseInt(rp[1],10)}
    else{lo=parseInt(range,10);hi=hasStep?field.max:lo}
    if(isNaN(lo)||isNaN(hi)||!(step>=1))return;
    for(var v=lo;v<=hi;v+=step)values[(field.max===7&&v===7)?0:v]=1;
  });
  return Object.keys(values).map(Number).sort(function(a,b){return a-b});
}
function cronFieldMatches(expr,val,field){
  return cronFieldValues(expr,field).indexOf(val)>-1;
}
/* Standard (Vixie) cron day rule: when BOTH day-of-month and day-of-week
   are restricted (neither starts with *), a day matches if EITHER matches.
   Otherwise both must match. */
function cronDayMatches(parts,date){
  var domRestricted=parts[2].charAt(0)!=="*",dowRestricted=parts[4].charAt(0)!=="*";
  var dom=cronFieldMatches(parts[2],date.getDate(),CRON_FIELDS[2]);
  var dow=cronFieldMatches(parts[4],date.getDay(),CRON_FIELDS[4]);
  return (domRestricted&&dowRestricted)?(dom||dow):(dom&&dow);
}
/* Next runs by iterating days (not minutes), so sparse schedules such as
   Feb 29 are found fast. Horizon: 25 years, enough for five Feb-29 runs. */
function cronNextRuns(parts,count){
  var minutes=cronFieldValues(parts[0],CRON_FIELDS[0]),
      hours=cronFieldValues(parts[1],CRON_FIELDS[1]),
      months={};
  cronFieldValues(parts[3],CRON_FIELDS[3]).forEach(function(m){months[m]=1});
  var start=new Date();start.setSeconds(0,0);start.setMinutes(start.getMinutes()+1);
  var runs=[],seen={};
  var day=new Date(start.getFullYear(),start.getMonth(),start.getDate());
  var horizonDays=366*25;
  for(var d=0;d<horizonDays&&runs.length<count;d++){
    if(months[day.getMonth()+1]&&cronDayMatches(parts,day)){
      for(var hi=0;hi<hours.length&&runs.length<count;hi++){
        for(var mi=0;mi<minutes.length&&runs.length<count;mi++){
          var run=new Date(day.getFullYear(),day.getMonth(),day.getDate(),hours[hi],minutes[mi]);
          if(run>=start&&!seen[run.getTime()]){seen[run.getTime()]=1;runs.push(run)}
        }
      }
    }
    day.setDate(day.getDate()+1);
  }
  return runs;
}
function cronHuman(parts){
  var phrases=parts.map(function(p,i){return cronDescribeField(p,CRON_FIELDS[i])});
  var human="Runs at: "+phrases.join(", ")+".";
  if(parts[0]!=="*"&&parts[1]!=="*"&&/^\d+$/.test(parts[0])&&/^\d+$/.test(parts[1]))
    human="Runs at "+String(parts[1]).padStart(2,"0")+":"+String(parts[0]).padStart(2,"0")+" — "+phrases[2]+", "+phrases[3]+", "+phrases[4]+".";
  if(parts[2].charAt(0)!=="*"&&parts[4].charAt(0)!=="*")
    human+=" Day-of-month and day-of-week are both restricted, so standard cron runs when either one matches (OR), not only when both do.";
  return human;
}
function cronNextHtml(parts){
  var runs=cronNextRuns(parts,5);
  if(!runs.length)
    return statusBox("warn","No run found within the next 25 years — the expression may be impossible (for example February 30).");
  var heading=runs.length===5?"Next five runs (your device time)"
    :"Next runs (your device time) — only "+runs.length+" found within the 25-year search horizon";
  return '<label class="flabel">'+heading+'</label><table class="data">'+
    runs.map(function(r,i){return "<tr><td>"+(i+1)+'</td><td class="mono">'+esc(r.toLocaleString())+"</td></tr>"}).join("")+"</table>";
}
function cronDescribeField(expr,field){
  function nm(v){var n=parseInt(v,10); if(field.names)return field.names[field.max===7?(n%7):n-1]||v; return v}
  function describePart(part){
    if(part==="*")return "every "+field.unit;
    if(part.indexOf("/")>-1){
      var sp=part.split("/"),range=sp[0],step=sp[1];
      if(range==="*")return "every "+step+" "+field.plural;
      if(range.indexOf("-")>-1){var rp=range.split("-");
        return "every "+step+" "+field.plural+" from "+field.unit+" "+nm(rp[0])+" through "+nm(rp[1])}
      return "every "+step+" "+field.plural+" starting at "+field.unit+" "+nm(range);
    }
    if(part.indexOf("-")>-1){var rp2=part.split("-");
      return field.plural+" "+nm(rp2[0])+" through "+nm(rp2[1])}
    return field.unit+" "+nm(part);
  }
  if(expr.indexOf(",")>-1)return expr.split(",").map(describePart).join(" and ");
  return describePart(expr);
}
var NAMED_COLORS={"aliceblue":"#f0f8ff","antiquewhite":"#faebd7","aqua":"#00ffff","aquamarine":"#7fffd4","azure":"#f0ffff","beige":"#f5f5dc","bisque":"#ffe4c4","black":"#000000","blanchedalmond":"#ffebcd","blue":"#0000ff","blueviolet":"#8a2be2","brown":"#a52a2a","burlywood":"#deb887","cadetblue":"#5f9ea0","chartreuse":"#7fff00","chocolate":"#d2691e","coral":"#ff7f50","cornflowerblue":"#6495ed","cornsilk":"#fff8dc","crimson":"#dc143c","cyan":"#00ffff","darkblue":"#00008b","darkcyan":"#008b8b","darkgoldenrod":"#b8860b","darkgray":"#a9a9a9","darkgreen":"#006400","darkgrey":"#a9a9a9","darkkhaki":"#bdb76b","darkmagenta":"#8b008b","darkolivegreen":"#556b2f","darkorange":"#ff8c00","darkorchid":"#9932cc","darkred":"#8b0000","darksalmon":"#e9967a","darkseagreen":"#8fbc8f","darkslateblue":"#483d8b","darkslategray":"#2f4f4f","darkslategrey":"#2f4f4f","darkturquoise":"#00ced1","darkviolet":"#9400d3","deeppink":"#ff1493","deepskyblue":"#00bfff","dimgray":"#696969","dimgrey":"#696969","dodgerblue":"#1e90ff","firebrick":"#b22222","floralwhite":"#fffaf0","forestgreen":"#228b22","fuchsia":"#ff00ff","gainsboro":"#dcdcdc","ghostwhite":"#f8f8ff","gold":"#ffd700","goldenrod":"#daa520","gray":"#808080","green":"#008000","greenyellow":"#adff2f","grey":"#808080","honeydew":"#f0fff0","hotpink":"#ff69b4","indianred":"#cd5c5c","indigo":"#4b0082","ivory":"#fffff0","khaki":"#f0e68c","lavender":"#e6e6fa","lavenderblush":"#fff0f5","lawngreen":"#7cfc00","lemonchiffon":"#fffacd","lightblue":"#add8e6","lightcoral":"#f08080","lightcyan":"#e0ffff","lightgoldenrodyellow":"#fafad2","lightgray":"#d3d3d3","lightgreen":"#90ee90","lightgrey":"#d3d3d3","lightpink":"#ffb6c1","lightsalmon":"#ffa07a","lightseagreen":"#20b2aa","lightskyblue":"#87cefa","lightslategray":"#778899","lightslategrey":"#778899","lightsteelblue":"#b0c4de","lightyellow":"#ffffe0","lime":"#00ff00","limegreen":"#32cd32","linen":"#faf0e6","magenta":"#ff00ff","maroon":"#800000","mediumaquamarine":"#66cdaa","mediumblue":"#0000cd","mediumorchid":"#ba55d3","mediumpurple":"#9370db","mediumseagreen":"#3cb371","mediumslateblue":"#7b68ee","mediumspringgreen":"#00fa9a","mediumturquoise":"#48d1cc","mediumvioletred":"#c71585","midnightblue":"#191970","mintcream":"#f5fffa","mistyrose":"#ffe4e1","moccasin":"#ffe4b5","navajowhite":"#ffdead","navy":"#000080","oldlace":"#fdf5e6","olive":"#808000","olivedrab":"#6b8e23","orange":"#ffa500","orangered":"#ff4500","orchid":"#da70d6","palegoldenrod":"#eee8aa","palegreen":"#98fb98","paleturquoise":"#afeeee","palevioletred":"#db7093","papayawhip":"#ffefd5","peachpuff":"#ffdab9","peru":"#cd853f","pink":"#ffc0cb","plum":"#dda0dd","powderblue":"#b0e0e6","purple":"#800080","rebeccapurple":"#663399","red":"#ff0000","rosybrown":"#bc8f8f","royalblue":"#4169e1","saddlebrown":"#8b4513","salmon":"#fa8072","sandybrown":"#f4a460","seagreen":"#2e8b57","seashell":"#fff5ee","sienna":"#a0522d","silver":"#c0c0c0","skyblue":"#87ceeb","slateblue":"#6a5acd","slategray":"#708090","slategrey":"#708090","snow":"#fffafa","springgreen":"#00ff7f","steelblue":"#4682b4","tan":"#d2b48c","teal":"#008080","thistle":"#d8bfd8","tomato":"#ff6347","turquoise":"#40e0d0","violet":"#ee82ee","wheat":"#f5deb3","white":"#ffffff","whitesmoke":"#f5f5f5","yellow":"#ffff00","yellowgreen":"#9acd32"};
function bbIndent(v){return v==="tab"?"\t":(v==="4"?"    ":"  ")}
function bbNote(body,text){body.insertAdjacentHTML("beforeend",'<p class="note">'+esc(text)+"</p>")}
function bbErr(body,msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
function bbIndentSelect(){return '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2" selected>2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option></select></label>'}

/* ----- 41. HTML Beautifier ----- */
function bbValidHttpsUrl(v){
  if(v.indexOf("https://")!==0)return false;
  try{return !!new URL(v).hostname}catch(e){return false}
}
function baErr(body,msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
function baCheck(body,text,emptyMsg){
  if(!text.trim()){baErr(body,emptyMsg);return false}
  if(text.length>1000000){baErr(body,"Input is too large — the maximum is 1,000,000 characters.");return false}
  return true;
}
function baJsonMsg(prefix,r){return prefix+r.message+(r.line?" — line "+r.line+", column "+r.col:"")}
function baIndent(v){return v==="tab"?"\t":parseInt(v,10)}
function baOptions(body,html){
  var row=el('<div class="row" style="margin-top:10px">'+html+"</div>");
  body.insertBefore(row,$(".btnrow",body));
}
function baNote(body,text){body.insertAdjacentHTML("beforeend",'<p class="note">'+esc(text)+"</p>")}
function baCheckLine(id,label,checked){
  return '<label class="checkline shrink" style="flex:0 1 auto"><input type="checkbox" id="'+id+'"'+(checked?" checked":"")+" /> "+esc(label)+"</label>";
}
function baIndentSelect(extra){
  return '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2" selected>2</option><option value="4">4</option><option value="tab">Tab</option>'+(extra||"")+"</select></label>";
}
function baWireCopyDownload(body,file,type){
  /* Copy is the corner button on the output block; this wires Download. */
  var dl=$("#dl",body);
  if(dl)dl.onclick=function(){download(file,$("#out",body).textContent,type)};
}

/* ----- 51. JSON to XML ----- */
function baSqlOptions(body,extraChecks){
  baOptions(body,
   '<label class="shrink" style="flex:0 1 auto">Table name <input type="text" id="table" class="mono" value="users" placeholder="users" style="width:130px;display:inline-block" /></label>'+
   '<label class="shrink" style="flex:0 1 auto">Dialect <select id="dialect" style="width:auto;display:inline-block"><option value="generic" selected>Generic</option><option value="mysql">MySQL</option><option value="postgresql">PostgreSQL</option><option value="sqlite">SQLite</option></select></label>'+
   (extraChecks||"")+
   baCheckLine("create","Include CREATE TABLE statement",true)+
   baCheckLine("multi","One multi-row INSERT (otherwise one INSERT per row)",true));
}
function baSqlGenerate(table,dialect,columns,types,rows,includeCreate,multi){
  var q=dialect==="mysql"?"`":'"';
  function ident(name){return q+name+q}
  var statements=[];
  if(includeCreate){
    statements.push("CREATE TABLE "+ident(table)+" (\n"+
      columns.map(function(c,i){return "  "+ident(c)+" "+types[i]}).join(",\n")+"\n);");
  }
  var colList="("+columns.map(ident).join(", ")+")";
  if(multi){
    statements.push("INSERT INTO "+ident(table)+" "+colList+" VALUES\n"+
      rows.map(function(row){return "  ("+row.join(", ")+")"}).join(",\n")+";");
  }else{
    statements.push(rows.map(function(row){
      return "INSERT INTO "+ident(table)+" "+colList+" VALUES ("+row.join(", ")+");";
    }).join("\n"));
  }
  return statements.join("\n\n")+"\n";
}
function baValidTableName(body){
  var table=$("#table",body).value;
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)||table.length>64){
    baErr(body,'Invalid table name — use letters, digits, and "_", starting with a letter or "_", up to 64 characters.');
    return null;
  }
  return table;
}
function baSqlString(s){return "'"+String(s).replace(/'/g,"''")+"'"}

/* ----- 57. JSON to SQL ----- */
function bdB64EncodeBytes(bytes){
  var bin="",i;
  for(i=0;i<bytes.length;i+=8192){
    bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  }
  return btoa(bin);
}
function bdB64DecodeBytes(s){
  s=String(s).trim();
  if(!s||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))return null;
  try{
    var bin=atob(s),bytes=new Uint8Array(bin.length),i;
    for(i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return bytes;
  }catch(e){return null}
}
function bdHexToBytes(hex){
  var bytes=new Uint8Array(hex.length/2),i;
  for(i=0;i<bytes.length;i++)bytes[i]=parseInt(hex.substr(i*2,2),16);
  return bytes;
}
function bdChecks(list){
  return '<ul class="checks">'+list.map(function(c){
    return "<li>"+(c.ok?"✓":"✗")+" "+esc(c.label)+"</li>";
  }).join("")+"</ul>";
}
function bdKv(pairs){
  return '<div class="kv">'+pairs.map(function(p){
    return '<div class="cell"><div class="k">'+esc(p[0])+'</div><div class="v">'+esc(p[1])+"</div></div>";
  }).join("")+"</div>";
}
function bdNote(text){
  return '<p class="note">'+esc(text)+"</p>";
}

/* ----- 71. HMAC Generator ----- */
var W3_TOO_LARGE="Input is too large — the maximum is 1,000,000 characters.";
function w3TooLarge(s){return s.length>1000000}

/* ----- 81. Subnet Calculator ----- */
function encPemEncode(label,bytes){
  var b64=bdB64EncodeBytes(bytes),lines=[];
  for(var i=0;i<b64.length;i+=64)lines.push(b64.slice(i,i+64));
  return "-----BEGIN "+label+"-----\n"+lines.join("\n")+"\n-----END "+label+"-----";
}
function encPemParse(text){
  /* Returns {label, bytes} or null. Tolerates surrounding text/whitespace. */
  var m=String(text).match(/-----BEGIN ([A-Z0-9 ]+)-----\s*([A-Za-z0-9+/=\s]+?)\s*-----END \1-----/);
  if(!m)return null;
  var bytes=bdB64DecodeBytes(m[2].replace(/\s/g,""));
  if(!bytes)return null;
  return {label:m[1],bytes:bytes};
}
function encConcat(parts){
  var len=parts.reduce(function(a,p){return a+p.length},0);
  var out=new Uint8Array(len),off=0;
  parts.forEach(function(p){out.set(p,off);off+=p.length});
  return out;
}
function encUtf8(s){return new TextEncoder().encode(s)}
/* Simple two/three-way tab switcher inside one tool panel. */
function encTabs(body,tabIds){
  tabIds.forEach(function(id){
    var btn=$("#tab-"+id,body);
    if(btn)btn.onclick=function(){
      tabIds.forEach(function(t){
        var p=$("#panel-"+t,body),b=$("#tab-"+t,body);
        if(p)p.classList.toggle("hidden",t!==id);
        if(b)b.classList.toggle("secondary",t!==id);
      });
    };
  });
}
function encTabBar(tabs){
  /* tabs: [[id,label,active]] -> button row html */
  return '<div class="btnrow">'+tabs.map(function(t){
    return '<button class="btn'+(t[2]?"":" secondary")+'" id="tab-'+t[0]+'" type="button">'+esc(t[1])+"</button>";
  }).join("")+"</div>";
}


/* ----- 91. Bcrypt Generator & Verifier (+ Argon2id) ----- */
