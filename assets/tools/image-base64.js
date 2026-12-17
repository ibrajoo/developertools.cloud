/* developertools.cloud tool builder: image-base64 (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["image-base64"]=function(body){
  body.innerHTML='<label class="flabel">Image file</label><input type="file" id="file" accept="image/*" />'+
  '<div id="finfo" style="color:var(--muted);font-size:.92rem;margin-top:6px"></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Convert to Base64</button><button class="btn secondary" id="cp" type="button">Copy Base64</button><button class="btn secondary" id="dl" type="button">Download .txt</button></div>'+
  '<div id="st"></div>'+
  '<div id="previewWrap" class="hidden" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-top:12px;background:var(--surface2);text-align:center"><img id="preview" alt="Converted image preview" style="max-width:100%;max-height:320px" /></div>'+
  '<label class="flabel">Base64 data URL</label><textarea id="out" class="mono" style="min-height:120px" readonly spellcheck="false"></textarea>'+
  '<p style="color:var(--muted);font-size:.9rem">The file never leaves your device — it is read with the FileReader API and converted locally.</p>';
  var currentName="";
  function clearResult(){
    currentName="";
    $("#out",body).value="";
    $("#finfo",body).textContent="";
    var img=$("#preview",body); img.removeAttribute("src");
    $("#previewWrap",body).classList.add("hidden");
  }
  function fail(msg){clearResult(); $("#st",body).innerHTML=statusBox("err",msg)}
  $("#file",body).addEventListener("change",function(){
    clearResult(); $("#st",body).innerHTML="";
  });
  $("#run",body).onclick=function(){
    var input=$("#file",body);
    var file=input.files&&input.files[0];
    if(!file){fail("Choose an image file first.");return}
    if(!file.type||file.type.indexOf("image/")!==0){
      fail("That file is not an image. Choose a PNG, JPEG, GIF, WebP, SVG, BMP, or ICO file.");return;
    }
    if(file.size>10*1024*1024){fail("File is too large — maximum size is 10 MB.");return}
    var reader=new FileReader();
    reader.onload=function(){
      if(!$("#out",body))return;
      var dataUrl=String(reader.result||"");
      currentName=file.name||"";
      $("#finfo",body).textContent=file.name+" — "+file.size+" bytes — "+file.type;
      var img=$("#preview",body); img.src=dataUrl;
      $("#previewWrap",body).classList.remove("hidden");
      $("#out",body).value=dataUrl;
      $("#st",body).innerHTML=statusBox("ok","Converted ✓");
    };
    reader.onerror=function(){
      if(!$("#st",body))return;
      fail("Could not read this file. Try another image.");
    };
    reader.readAsDataURL(file);
  };
  $("#cp",body).onclick=function(e){
    var value=$("#out",body).value;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to copy yet — convert an image first.");return}
    copyText(value,e.target);
  };
  $("#dl",body).onclick=function(){
    var value=$("#out",body).value;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to download yet — convert an image first.");return}
    var dot=currentName.lastIndexOf(".");
    var base=dot>0?currentName.slice(0,dot):"image";
    download(base+".base64.txt",value,"text/plain;charset=utf-8");
  };
};
