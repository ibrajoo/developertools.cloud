/* developertools.cloud tool builder: barcode-generator (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["barcode-generator"]=function(body){
  body.innerHTML='<label class="flabel">Value</label>'+
  '<input type="text" class="mono" id="in" placeholder="590123412345" />'+
  '<div class="row"><div><label class="flabel">Format</label><select id="fmt">'+
  '<option value="CODE128" selected>Code 128 (any text)</option>'+
  '<option value="EAN13">EAN-13 (12–13 digits)</option>'+
  '<option value="UPC">UPC-A (11–12 digits)</option>'+
  '<option value="CODE39">Code 39 (A–Z, 0–9)</option></select></div>'+
  '<div><label class="flabel">Bar width</label><input type="number" id="width" value="2" min="1" max="4" /></div>'+
  '<div><label class="flabel">Height (px)</label><input type="number" id="height" value="100" min="10" max="200" /></div>'+
  '<div><label class="flabel">Bar color</label><input type="color" id="fg" value="#000000" /></div>'+
  '<div><label class="flabel">Background</label><input type="color" id="bg" value="#ffffff" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="showval" checked /> Show value text under the barcode</label>'+
  '<label class="checkline"><input type="checkbox" id="showcheck" checked /> Show the computed check digit (EAN-13 / UPC-A only)</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate barcode</button>'+
  '<button class="btn secondary hidden" id="dlpng" type="button">Download PNG</button>'+
  '<button class="btn secondary hidden" id="dlsvg" type="button">Download SVG</button></div>'+
  '<div id="st"></div>'+
  '<div style="border:1px solid var(--border);border-radius:10px;background:#ffffff;padding:16px;margin-top:12px;overflow:auto;text-align:center">'+
  '<svg id="barcode"></svg></div>'+
  '<p class="note" id="fullcode"></p>'+
  '<p class="note">Barcodes are drawn locally with JsBarcode. Verify a barcode scans with a real scanner before printing it on products — EAN/UPC codes also need a registered GS1 number to be valid in stores.</p>';
  function eanCheck(d){
    var sum=0;
    for(var i=0;i<12;i++)sum+=Number(d[i])*(i%2===0?1:3);
    return (10-(sum%10))%10;
  }
  function upcCheck(d){
    var sum=0;
    for(var i=0;i<11;i++)sum+=Number(d[i])*(i%2===0?3:1);
    return (10-(sum%10))%10;
  }
  function luminance(hex){
    var c=[1,3,5].map(function(i){
      var v=parseInt(hex.slice(i,i+2),16)/255;
      return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);
    });
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
  }
  function clearBarcode(){
    var svg=$("#barcode",body);
    svg.innerHTML="";
    svg.removeAttribute("width");svg.removeAttribute("height");svg.removeAttribute("viewBox");
    $("#dlpng",body).classList.add("hidden");
    $("#dlsvg",body).classList.add("hidden");
    $("#fullcode",body).textContent="";
  }
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);clearBarcode()}
  $("#run",body).onclick=function(){
    var value=$("#in",body).value.trim(),fmt=$("#fmt",body).value;
    if(!value){fail("Enter a value first — a barcode cannot be generated from empty input.");return}
    if(!libGate("barcode",$("#run",body),$("#st",body)))return;
    var full=value,checkDigit=null;
    if(fmt==="CODE128"){
      for(var i=0;i<value.length;i++){
        var code=value.charCodeAt(i);
        if(code<32||code>126){fail("Code 128 accepts only ASCII characters (letters, digits, and punctuation).");return}
      }
    }else if(fmt==="EAN13"){
      if(!/^\d+$/.test(value)||(value.length!==12&&value.length!==13)){
        fail("EAN-13 needs 12 digits (the check digit is added automatically) or 13 digits including the check digit.");return;
      }
      checkDigit=eanCheck(value.slice(0,12));
      if(value.length===13&&Number(value[12])!==checkDigit){
        fail("The check digit is incorrect — the last digit should be "+checkDigit+".");return;
      }
      full=value.slice(0,12)+checkDigit;
    }else if(fmt==="UPC"){
      if(!/^\d+$/.test(value)||(value.length!==11&&value.length!==12)){
        fail("UPC-A needs 11 digits (the check digit is added automatically) or 12 digits including the check digit.");return;
      }
      checkDigit=upcCheck(value.slice(0,11));
      if(value.length===12&&Number(value[11])!==checkDigit){
        fail("The check digit is incorrect — the last digit should be "+checkDigit+".");return;
      }
      full=value.slice(0,11)+checkDigit;
    }else if(fmt==="CODE39"){
      if(!/^[0-9A-Z \-.$\/+%]+$/.test(value)){
        fail("Code 39 accepts only uppercase letters A–Z, digits 0–9, and the characters space - . $ / + %.");return;
      }
    }
    var width=parseFloat($("#width",body).value);
    if(isNaN(width))width=2;
    width=Math.min(4,Math.max(1,Math.floor(width)));
    var height=parseFloat($("#height",body).value);
    if(isNaN(height))height=100;
    height=Math.min(200,Math.max(10,Math.floor(height)));
    var fg=$("#fg",body).value,bg=$("#bg",body).value;
    try{
      JsBarcode($("#barcode",body),full,{
        format:fmt,width:width,height:height,lineColor:fg,background:bg,
        displayValue:$("#showval",body).checked,margin:10,fontSize:18
      });
    }catch(e){
      fail("Could not generate the barcode — check the value and format.");
      return;
    }
    if(Math.abs(luminance(fg)-luminance(bg))<0.15){
      $("#st",body).innerHTML=statusBox("warn","Warning: the bar and background colors are very close — the barcode may not scan.");
    }else{
      $("#st",body).innerHTML=statusBox("ok","Barcode generated ✓");
    }
    $("#fullcode",body).textContent=(checkDigit!==null&&$("#showcheck",body).checked)
      ?"Check digit: "+checkDigit+" — full code: "+full:"";
    $("#dlpng",body).classList.remove("hidden");
    $("#dlsvg",body).classList.remove("hidden");
  };
  function svgString(){
    var svg=$("#barcode",body);
    if(!svg.getAttribute("xmlns"))svg.setAttribute("xmlns","http://www.w3.org/2000/svg");
    return new XMLSerializer().serializeToString(svg);
  }
  $("#dlsvg",body).onclick=function(){download("barcode.svg",svgString(),"image/svg+xml;charset=utf-8")};
  $("#dlpng",body).onclick=function(){
    var svg=$("#barcode",body);
    var w=parseFloat(svg.getAttribute("width"))||svg.getBoundingClientRect().width;
    var h=parseFloat(svg.getAttribute("height"))||svg.getBoundingClientRect().height;
    var img=new Image();
    img.onload=function(){
      var cv=document.createElement("canvas");
      cv.width=Math.round(w*2);cv.height=Math.round(h*2);
      var cx=cv.getContext("2d");
      cx.fillStyle="#ffffff";cx.fillRect(0,0,cv.width,cv.height);
      cx.drawImage(img,0,0,cv.width,cv.height);
      if(cv.toBlob){
        cv.toBlob(function(blob){
          var a=document.createElement("a");
          a.href=URL.createObjectURL(blob);a.download="barcode.png";a.click();
          setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
        },"image/png");
      }else{
        var a=document.createElement("a");
        a.href=cv.toDataURL("image/png");a.download="barcode.png";a.click();
      }
    };
    img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svgString());
  };
};

/* ----- 70. Random Number ----- */
