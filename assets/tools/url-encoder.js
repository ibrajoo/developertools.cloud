/* developertools.cloud tool builder: url-encoder (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["url-encoder"]=function(body){
  ioPanel(body,"in","https://example.com/search?q=hello world&lang=en","out",
   '<label class="shrink" style="flex:1 1 200px;min-width:0">Mode <select id="mode" style="width:100%;display:block;max-width:100%">'+
   '<option value="component">Encode component (encodeURIComponent)</option>'+
   '<option value="full">Encode full URL (encodeURI)</option>'+
   '<option value="form">Encode form data (application/x-www-form-urlencoded)</option></select></label>'+
   '<button class="btn" id="enc" type="button">Encode</button>'+
   '<button class="btn" id="dec" type="button">Decode</button>'+
   ''+
   '<button class="btn secondary" id="swap" type="button">Swap</button>');
  body.insertAdjacentHTML("beforeend",'<p class="note">Encoding uses the browser\'s built-in encodeURIComponent / encodeURI — the same rules as JavaScript.</p>');
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
  function input(action){
    var s=$("#in",body).value;
    if(!s.trim()){fail(action==="encode"?"Enter text first — there is nothing to encode.":"Enter text first — there is nothing to decode.");return null}
    if(s.length>100000){fail("The text is too long — the limit is 100,000 characters.");return null}
    return s;
  }
  $("#enc",body).onclick=function(){
    var s=input("encode"); if(s===null)return;
    var mode=$("#mode",body).value, out;
    try{
      if(mode==="full")out=encodeURI(s);
      else if(mode==="form")out=encodeURIComponent(s).replace(/%20/g,"+");
      else out=encodeURIComponent(s);
    }catch(e){fail("Invalid percent-encoding — the input contains a malformed % sequence (URI malformed).");return}
    $("#st",body).innerHTML=statusBox("ok","Encoded ✓");
    setOut("out",out);
  };
  $("#dec",body).onclick=function(){
    var s=input("decode"); if(s===null)return;
    var mode=$("#mode",body).value;
    try{
      var out=decodeURIComponent(mode==="form"?s.replace(/\+/g," "):s);
      $("#st",body).innerHTML=statusBox("ok","Decoded ✓");
      setOut("out",out);
    }catch(e){
      fail("Invalid percent-encoding — the input contains a malformed % sequence (URI malformed).");
    }
  };
  $("#swap",body).onclick=function(){
    var out=$("#out",body).textContent;
    if(!out)return;
    $("#in",body).value=out;
    setOut("out","");
    $("#st",body).innerHTML="";
  };
};

/* ----- 64. cURL Converter ----- */
