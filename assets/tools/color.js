/* developertools.cloud tool builder: color (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["color"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">HEX, rgb(), hsl(), or CSS color name (e.g. red)</label><input type="text" class="mono" id="hex" value="#0e7a5f" /></div><div style="flex:0 1 110px"><label class="flabel">Picker</label><input type="color" id="picker" value="#0e7a5f" /></div></div>'+
  '<div class="swatch" id="swatch"></div><div id="vals"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cpRgb" type="button">Copy RGB</button><button class="btn secondary" id="cpHsl" type="button">Copy HSL</button><button class="btn secondary" id="cpCss" type="button">Copy CSS</button></div><div id="st"></div>';
  var cur={r:14,g:122,b:95,a:1}; var colorValid=true;
  function parseColorInput(v){
    var named=NAMED_COLORS[v.toLowerCase()];
    if(named)v=named;
    var m=/^#?([0-9a-f]{8})$/i.exec(v)||/^#?([0-9a-f]{6})$/i.exec(v)||
          /^#?([0-9a-f]{4})$/i.exec(v)||/^#?([0-9a-f]{3})$/i.exec(v);
    if(m){
      var h=m[1];
      if(h.length===3||h.length===4)h=h.split("").map(function(c){return c+c}).join("");
      return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),
              b:parseInt(h.slice(4,6),16),
              a:h.length===8?parseInt(h.slice(6,8),16)/255:1};
    }
    function chan(x){return x.slice(-1)==="%"?Math.round(parseFloat(x)*255/100):Math.round(parseFloat(x))}
    function alpha(x){if(x===undefined)return 1; var a=x.slice(-1)==="%"?parseFloat(x)/100:parseFloat(x);
      return isNaN(a)?null:Math.min(1,Math.max(0,a))}
    var rm=/^rgba?\(\s*([0-9.]+%?)[\s,]+([0-9.]+%?)[\s,]+([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(v);
    if(rm){
      var rr=chan(rm[1]),gg=chan(rm[2]),bb=chan(rm[3]),aa=alpha(rm[4]);
      if(aa===null||[rr,gg,bb].some(function(x){return isNaN(x)||x<0||x>255}))return null;
      return {r:rr,g:gg,b:bb,a:aa};
    }
    var hm=/^hsla?\(\s*(-?[0-9.]+)(?:deg)?[\s,]+([0-9.]+)%[\s,]+([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(v);
    if(hm){
      var hh=((parseFloat(hm[1])%360)+360)%360,ss=Math.min(100,Math.max(0,parseFloat(hm[2])))/100,
          ll=Math.min(100,Math.max(0,parseFloat(hm[3])))/100,ha=alpha(hm[4]);
      if(ha===null||isNaN(hh))return null;
      var c=(1-Math.abs(2*ll-1))*ss,x=c*(1-Math.abs((hh/60)%2-1)),mm=ll-c/2,rgb;
      if(hh<60)rgb=[c,x,0];else if(hh<120)rgb=[x,c,0];else if(hh<180)rgb=[0,c,x];
      else if(hh<240)rgb=[0,x,c];else if(hh<300)rgb=[x,0,c];else rgb=[c,0,x];
      return {r:Math.round((rgb[0]+mm)*255),g:Math.round((rgb[1]+mm)*255),
              b:Math.round((rgb[2]+mm)*255),a:ha};
    }
    return null;
  }
  function render(){
    var hexStr="#"+[cur.r,cur.g,cur.b].map(function(x){return Number(x).toString(16).padStart(2,"0")}).join("");
    var a=(cur.a===undefined?1:cur.a);
    var hexOut=a<1?hexStr+Math.round(a*255).toString(16).padStart(2,"0"):hexStr;
    var r=cur.r/255,g=cur.g/255,b=cur.b/255,max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2,h=0,s=0;
    if(max!==min){var dd=max-min; s=l>0.5?dd/(2-max-min):dd/(max+min);
      if(max===r)h=(g-b)/dd+(g<b?6:0); else if(max===g)h=(b-r)/dd+2; else h=(r-g)/dd+4; h*=60}
    cur.h=Math.round(h); cur.s=Math.round(s*100); cur.l=Math.round(l*100); cur.hex=hexOut; colorValid=true;
    var rgbStr=a<1?"rgba("+cur.r+", "+cur.g+", "+cur.b+", "+Math.round(a*100)/100+")"
                  :"rgb("+cur.r+", "+cur.g+", "+cur.b+")";
    var hslStr=a<1?"hsla("+cur.h+", "+cur.s+"%, "+cur.l+"%, "+Math.round(a*100)/100+")"
                  :"hsl("+cur.h+", "+cur.s+"%, "+cur.l+"%)";
    cur.rgbStr=rgbStr; cur.hslStr=hslStr;
    $("#swatch").style.background=rgbStr; $("#picker").value=hexStr;
    if(document.activeElement!==$("#hex"))$("#hex").value=hexOut;
    $("#vals").innerHTML='<div class="kv"><div class="cell"><div class="k">HEX</div><div class="v">'+hexOut+'</div></div><div class="cell"><div class="k">RGB</div><div class="v">'+rgbStr+'</div></div><div class="cell"><div class="k">HSL</div><div class="v">'+hslStr+'</div></div></div>';
  }
  $("#hex",body).addEventListener("input",function(){
    var parsed=parseColorInput($("#hex").value.trim());
    if(!parsed){colorValid=false;$("#vals").innerHTML="";$("#swatch").style.background="transparent";
      $("#st").innerHTML=statusBox("err","Invalid color \u2014 enter HEX like #0e7a5f or #0e7a5f80, rgb(14, 122, 95), hsl(163, 79%, 27%), or a CSS color name like red");return}
    $("#st").innerHTML=""; cur.r=parsed.r; cur.g=parsed.g; cur.b=parsed.b; cur.a=parsed.a; render();
  });
  $("#picker",body).addEventListener("input",function(){var h=$("#picker").value; $("#st").innerHTML=""; cur.r=parseInt(h.slice(1,3),16); cur.g=parseInt(h.slice(3,5),16); cur.b=parseInt(h.slice(5,7),16); cur.a=1; render()});
  $("#cpRgb",body).onclick=function(e){copyText(colorValid?cur.rgbStr:"",e.target)};
  $("#cpHsl",body).onclick=function(e){copyText(colorValid?cur.hslStr:"",e.target)};
  $("#cpCss",body).onclick=function(e){copyText(colorValid?"color: "+cur.hex+";":"",e.target)};
  render();
};
