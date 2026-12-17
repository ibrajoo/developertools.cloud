/* developertools.cloud tool builder: qr-reader (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["qr-reader"]=function(body){
  var camSupported=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
  body.innerHTML='<label class="flabel">Choose an image file (PNG, JPG, GIF, WebP, …)</label>'+
  '<input type="file" id="file" accept="image/*" style="width:100%;padding:9px 12px;border:1px solid var(--border-strong);border-radius:9px;background:var(--bg);color:var(--text);font-size:.95rem" />'+
  '<div class="btnrow">'+
  (camSupported?'<button class="btn secondary" id="camBtn" type="button">Use camera instead</button>':"")+
  '<button class="btn secondary hidden" id="stopCam" type="button">Stop camera</button>'+
  '<button class="btn secondary" id="retry" type="button">Decode again</button></div>'+
  '<video id="cam" autoplay playsinline muted class="hidden" style="width:100%;max-width:520px;border-radius:10px;margin-top:12px"></video>'+
  '<div id="st"></div>'+
  '<canvas id="preview" class="hidden" style="max-width:100%;height:auto;border:1px solid var(--border);border-radius:10px;margin-top:12px"></canvas>'+
  '<div id="result" class="hidden"><label class="flabel">Decoded text</label>'+outPre("out")+
  '<p class="note" id="corners"></p>'+
  '<div class="btnrow"></div></div>'+
  '<p class="note">Your image never leaves your device — decoding runs locally with jsQR. Only the first QR code in an image is decoded.</p>';
  var canvas=$("#preview",body),ctx=canvas.getContext("2d");
  var loadedImage=null,loadedW=0,loadedH=0;
  var stream=null,scanTimer=null;

  function clearResult(){
    $("#result",body).classList.add("hidden");
    setOut("out","");
    $("#corners",body).textContent="";
  }
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    clearResult();
  }
  function drawLoaded(){
    canvas.width=loadedW;canvas.height=loadedH;
    ctx.drawImage(loadedImage,0,0,loadedW,loadedH);
    canvas.classList.remove("hidden");
  }
  function decodeCanvas(){
    if(!libGate("jsqr",null,$("#st",body),decodeCanvas))return false;
    var imageData;
    try{imageData=ctx.getImageData(0,0,canvas.width,canvas.height)}catch(e){
      fail("The image could not be read — it may be corrupt or in an unsupported format.");return false;
    }
    var code=jsQR(imageData.data,imageData.width,imageData.height,{inversionAttempts:"attemptBoth"});
    if(!code){
      fail("No QR code found in this image — try a clearer, well-lit photo of the QR code.");
      return false;
    }
    var loc=code.location;
    var pts=[loc.topLeftCorner,loc.topRightCorner,loc.bottomRightCorner,loc.bottomLeftCorner];
    ctx.strokeStyle="#0e7a5f";ctx.lineWidth=4;ctx.beginPath();
    pts.forEach(function(p,i){if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});
    ctx.closePath();ctx.stroke();
    $("#st",body).innerHTML=statusBox("ok","QR code found ✓");
    $("#result",body).classList.remove("hidden");
    setOut("out",code.data);
    function pt(p){return"("+Math.round(p.x)+", "+Math.round(p.y)+")"}
    $("#corners",body).textContent="Corners: top-left "+pt(loc.topLeftCorner)+" · top-right "+pt(loc.topRightCorner)+
      " · bottom-right "+pt(loc.bottomRightCorner)+" · bottom-left "+pt(loc.bottomLeftCorner);
    return true;
  }
  function acceptImage(img,w,h){
    var scale=Math.min(1,2000/Math.max(w,h));
    loadedImage=img;
    loadedW=Math.max(1,Math.round(w*scale));
    loadedH=Math.max(1,Math.round(h*scale));
    drawLoaded();
    decodeCanvas();
  }
  function loadFile(file){
    if(!file)return;
    if(!file.type||file.type.indexOf("image/")!==0){
      loadedImage=null;canvas.classList.add("hidden");
      fail("That file is not an image — choose a PNG, JPG, or other image file.");
      return;
    }
    if(file.size>10*1024*1024){
      loadedImage=null;canvas.classList.add("hidden");
      fail("The image is too large ("+(file.size/(1024*1024)).toFixed(1)+" MB) — the limit is 10 MB.");
      return;
    }
    function fallback(){
      var reader=new FileReader();
      reader.onload=function(){
        var img=new Image();
        img.onload=function(){acceptImage(img,img.naturalWidth,img.naturalHeight)};
        img.onerror=function(){loadedImage=null;canvas.classList.add("hidden");
          fail("The image could not be read — it may be corrupt or in an unsupported format.")};
        img.src=reader.result;
      };
      reader.onerror=function(){loadedImage=null;canvas.classList.add("hidden");
        fail("The image could not be read — it may be corrupt or in an unsupported format.")};
      reader.readAsDataURL(file);
    }
    if(window.createImageBitmap){
      try{
        createImageBitmap(file,{imageOrientation:"from-image"}).then(function(bmp){
          acceptImage(bmp,bmp.width,bmp.height);
        },function(){fallback()});
      }catch(e){fallback()}
    }else fallback();
  }
  $("#file",body).addEventListener("change",function(e){loadFile(e.target.files&&e.target.files[0])});
  $("#retry",body).onclick=function(){
    if(!loadedImage){fail("Choose an image file first — there is nothing to decode.");return}
    drawLoaded();
    decodeCanvas();
  };

  function stopCamera(){
    if(scanTimer){clearInterval(scanTimer);scanTimer=null}
    if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
    var video=$("#cam",body);
    if(video){video.srcObject=null;video.classList.add("hidden")}
    var stop=$("#stopCam",body);if(stop)stop.classList.add("hidden");
    var btn=$("#camBtn",body);if(btn)btn.classList.remove("hidden");
  }
  if(camSupported){
    $("#camBtn",body).onclick=function(){
      if(!libGate("jsqr",this,$("#st",body)))return;
      navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){
        stream=s;
        var video=$("#cam",body);
        video.srcObject=s;
        video.classList.remove("hidden");
        $("#stopCam",body).classList.remove("hidden");
        $("#camBtn",body).classList.add("hidden");
        scanTimer=setInterval(function(){
          if(!document.body.contains(canvas)){stopCamera();return}
          if(!video.videoWidth)return;
          var scale=Math.min(1,2000/Math.max(video.videoWidth,video.videoHeight));
          canvas.width=Math.max(1,Math.round(video.videoWidth*scale));
          canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
          ctx.drawImage(video,0,0,canvas.width,canvas.height);
          canvas.classList.remove("hidden");
          if(typeof jsQR==="undefined")return;
          var imageData=ctx.getImageData(0,0,canvas.width,canvas.height);
          var code=jsQR(imageData.data,imageData.width,imageData.height,{inversionAttempts:"attemptBoth"});
          if(code){
            loadedImage=null;
            stopCamera();
            decodeCanvas();
          }
        },100);
      }).catch(function(){
        $("#st",body).innerHTML=statusBox("warn","Camera access was denied — you can still upload an image file instead.");
      });
    };
    $("#stopCam",body).onclick=stopCamera;
    window.addEventListener("hashchange",function onHash(){
      if(!document.body.contains(canvas)){stopCamera();window.removeEventListener("hashchange",onHash)}
    });
  }
};

/* ----- 69. Barcode Generator ----- */
