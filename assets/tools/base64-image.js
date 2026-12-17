/* developertools.cloud tool builder: base64-image (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["base64-image"]=function(body){
  body.innerHTML='<label class="flabel">Base64 string or data URL</label>'+
  '<textarea id="in" spellcheck="false" placeholder="Paste a Base64 image string or a data:image/... URL…"></textarea>'+
  '<label class="flabel">Image type (only used when you paste raw Base64 without a data URL prefix)</label>'+
  '<select id="mime"><option value="">Auto-detect</option><option value="image/png">image/png</option><option value="image/jpeg">image/jpeg</option><option value="image/gif">image/gif</option><option value="image/webp">image/webp</option><option value="image/svg+xml">image/svg+xml</option><option value="image/bmp">image/bmp</option><option value="image/x-icon">image/x-icon</option></select>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Decode &amp; show image</button><button class="btn secondary" id="sample" type="button">Try an example</button><button class="btn secondary" id="dl" type="button">Download image</button></div>'+
  '<div id="st"></div><div id="info"></div>'+
  '<div id="previewWrap" class="hidden" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-top:12px;background:var(--surface2);text-align:center"><img id="preview" alt="Decoded image preview" style="max-width:100%;max-height:320px" /></div>'+
  '<p style="color:var(--muted);font-size:.9rem">The input never leaves your device — decoding happens locally in your browser.</p>';
  var decoded=null, objectUrl=null, decodeToken=0;
  var GARBAGE="The input is not a valid image. Paste a Base64-encoded image (PNG, JPEG, GIF, WebP, SVG, BMP, or ICO) or a data:image/... URL.";
  function clearResult(){
    decodeToken++;
    decoded=null;
    if(objectUrl){URL.revokeObjectURL(objectUrl); objectUrl=null}
    $("#info",body).innerHTML="";
    var img=$("#preview",body); img.removeAttribute("src"); img.onload=null; img.onerror=null;
    $("#previewWrap",body).classList.add("hidden");
  }
  function fail(msg){clearResult(); $("#st",body).innerHTML=statusBox("err",msg)}
  function detectFormat(bytes){
    function has(sig,offset){
      offset=offset||0;
      if(bytes.length<offset+sig.length)return false;
      for(var i=0;i<sig.length;i++)if(bytes[offset+i]!==sig[i])return false;
      return true;
    }
    if(has([0x89,0x50,0x4e,0x47]))return {format:"PNG",mime:"image/png",ext:"png"};
    if(has([0xff,0xd8,0xff]))return {format:"JPEG",mime:"image/jpeg",ext:"jpg"};
    if(has([0x47,0x49,0x46,0x38]))return {format:"GIF",mime:"image/gif",ext:"gif"};
    if(has([0x52,0x49,0x46,0x46])&&has([0x57,0x45,0x42,0x50],8))return {format:"WebP",mime:"image/webp",ext:"webp"};
    if(has([0x42,0x4d]))return {format:"BMP",mime:"image/bmp",ext:"bmp"};
    if(has([0x00,0x00,0x01,0x00]))return {format:"ICO",mime:"image/x-icon",ext:"ico"};
    var text=new TextDecoder("utf-8").decode(bytes).trim();
    if(text.indexOf("<svg")===0)return {format:"SVG",mime:"image/svg+xml",ext:"svg"};
    return null;
  }
  $("#in",body).addEventListener("input",function(){clearResult(); $("#st",body).innerHTML=""});
  $("#mime",body).addEventListener("change",function(){clearResult(); $("#st",body).innerHTML=""});
  $("#sample",body).onclick=function(){
    $("#in",body).value="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    $("#run",body).click();
  };
  $("#run",body).onclick=function(){
    var raw=$("#in",body).value.trim();
    if(!raw){fail("Paste a Base64 string or a data URL first.");return}
    if(raw.length>15000000){fail("Input is too large — maximum length is 15,000,000 characters.");return}
    var compact=raw.replace(/\s+/g,"");
    var payload=compact;
    if(/^data:/i.test(compact)){
      var m=/^data:([^;,]+)?(;base64)?,(.*)$/is.exec(compact);
      if(!m){fail(GARBAGE);return}
      var mediaType=m[1]?m[1].toLowerCase():"";
      if(mediaType&&mediaType.indexOf("image/")!==0){
        fail("That data URL is not an image. Use a data:image/... URL.");return;
      }
      if(!m[2]){
        fail("Only Base64 data URLs are supported — the data URL must contain ;base64.");return;
      }
      payload=m[3];
    }
    if(!/^[A-Za-z0-9+/]+={0,2}$/.test(payload)||payload.length%4!==0){fail(GARBAGE);return}
    var binary;
    try{binary=atob(payload)}catch(e){fail(GARBAGE);return}
    var bytes=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    var detected=detectFormat(bytes);
    if(!detected){fail(GARBAGE);return}
    clearResult();
    var token=decodeToken;
    var blob=new Blob([bytes],{type:detected.mime});
    objectUrl=URL.createObjectURL(blob);
    var img=$("#preview",body);
    img.onload=function(){
      if(token!==decodeToken||!$("#preview",body))return;
      decoded={blob:blob,mime:detected.mime,ext:detected.ext,format:detected.format};
      $("#previewWrap",body).classList.remove("hidden");
      $("#info",body).innerHTML='<div class="kv">'+
        '<div class="cell"><div class="k">Format</div><div class="v">'+esc(detected.format)+'</div></div>'+
        '<div class="cell"><div class="k">Size</div><div class="v">'+bytes.length+' bytes</div></div>'+
        '<div class="cell"><div class="k">Dimensions</div><div class="v">'+img.naturalWidth+' × '+img.naturalHeight+'</div></div></div>';
      $("#st",body).innerHTML=statusBox("ok","Valid image ✓");
    };
    img.onerror=function(){
      if(token!==decodeToken||!$("#st",body))return;
      fail("The data could not be displayed as an image. Check that the Base64 string is complete and unmodified.");
    };
    img.src=objectUrl;
  };
  $("#dl",body).onclick=function(){
    if(!decoded){$("#st",body).innerHTML=statusBox("err","Nothing to download yet — decode an image first.");return}
    download("image."+decoded.ext,decoded.blob,decoded.mime);
  };
};
