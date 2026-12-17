/* developertools.cloud tool builder: qr (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["qr"]=function(body){
  body.innerHTML='<label class="flabel">Text or URL</label><input type="text" class="mono" id="in" value="https://developertools.cloud" />'+
  '<div class="row"><div><label class="flabel">Error correction</label><select id="lvl"><option value="L">L — low</option><option value="M" selected>M — medium</option><option value="Q">Q — high</option><option value="H">H — highest</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Generate QR</button></div></div><div id="st"></div>'+
  '<div class="qrbox" id="qrbox"></div><div class="btnrow" style="justify-content:center"><button class="btn secondary hidden" id="dl" type="button">Download PNG</button></div>';
  $("#run",body).onclick=function(){
    if(!$("#in").value.trim()){$("#st").innerHTML=statusBox("err","Enter text or a URL first — a QR code cannot be generated from empty input.");$("#qrbox").innerHTML="";$("#dl").classList.add("hidden");return}
    if(typeof qrcode==="undefined"){$("#st").innerHTML=statusBox("err","The qrcode-generator library is unavailable — reload the page.");return}
    try{
      var qr=qrcode(0,$("#lvl").value); qr.addData($("#in").value); qr.make();
      $("#qrbox").innerHTML=qr.createSvgTag(6,8);
      $("#st").innerHTML=statusBox("ok","Generated ✓ — "+qr.getModuleCount()+"×"+qr.getModuleCount()+" modules");
      var dl=$("#dl"); dl.classList.remove("hidden");
      dl.onclick=function(){
        var svg=$("#qrbox").querySelector("svg"); var xml=new XMLSerializer().serializeToString(svg);
        var img=new Image();
        img.onload=function(){var cv=document.createElement("canvas");cv.width=520;cv.height=520;var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,520,520);cx.drawImage(img,0,0,520,520);
          var a=document.createElement("a");a.href=cv.toDataURL("image/png");a.download="qr.png";a.click()};
        img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml);
      };
    }catch(e){$("#st").innerHTML=statusBox("err","Could not generate: the text is too long for this correction level — try level L.")}
  };
};
