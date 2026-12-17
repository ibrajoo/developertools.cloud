/* developertools.cloud tool builder: color-contrast (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function bdParseColor(v){
  v=String(v).trim();
  var named=NAMED_COLORS[v.toLowerCase()];
  if(named)v=named;
  var m=/^#?([0-9a-f]{6})$/i.exec(v)||/^#?([0-9a-f]{3})$/i.exec(v);
  if(!m)return null;
  var h=m[1].toLowerCase();
  if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
  return {
    r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),
    hex:"#"+h
  };
}
function bdLuminance(c){
  function lin(channel){
    var s=channel/255;
    return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4);
  }
  return 0.2126*lin(c.r)+0.7152*lin(c.g)+0.0722*lin(c.b);
}
function bdContrastRatio(fg,bg){
  var l1=bdLuminance(fg),l2=bdLuminance(bg);
  var lighter=Math.max(l1,l2),darker=Math.min(l1,l2);
  return (lighter+0.05)/(darker+0.05);
}
BUILDERS["color-contrast"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Foreground (text) color</label>'+
  '<input type="text" class="mono" id="fg" value="#0e7a5f" spellcheck="false" /></div>'+
  '<div style="flex:0 1 110px"><label class="flabel">Picker</label><input type="color" id="fgPicker" value="#0e7a5f" /></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="swap" type="button">Swap colors</button></div>'+
  '<div class="row"><div><label class="flabel">Background color</label>'+
  '<input type="text" class="mono" id="bg" value="#ffffff" spellcheck="false" /></div>'+
  '<div style="flex:0 1 110px"><label class="flabel">Picker</label><input type="color" id="bgPicker" value="#ffffff" /></div></div>'+
  '<div id="st"></div><div id="res"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy ratio</button></div>'+
  bdNote("WCAG 2.1 contrast ratio. A pass here is about legibility only — it does not check color blindness or design quality.");
  var lastRatio="";
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    $("#res",body).innerHTML="";lastRatio="";
  }
  function render(){
    var fgRaw=$("#fg",body).value,bgRaw=$("#bg",body).value;
    if(!fgRaw.trim()){fail("Enter a foreground color.");return}
    if(!bgRaw.trim()){fail("Enter a background color.");return}
    var fg=bdParseColor(fgRaw);
    if(!fg){fail("Invalid color — enter a HEX value like #0e7a5f or a CSS color name like red");return}
    var bg=bdParseColor(bgRaw);
    if(!bg){fail("Invalid color — enter a HEX value like #0e7a5f or a CSS color name like red");return}
    $("#st",body).innerHTML="";
    $("#fgPicker",body).value=fg.hex;
    $("#bgPicker",body).value=bg.hex;
    var ratio=bdContrastRatio(fg,bg);
    lastRatio=ratio.toFixed(2)+" : 1";
    /* Pass/fail is decided on the unrounded ratio. */
    var rows=[
      ["AA normal text","≥ 4.5:1",ratio>=4.5],
      ["AA large text","≥ 3:1",ratio>=3],
      ["AAA normal text","≥ 7:1",ratio>=7],
      ["AAA large text","≥ 4.5:1",ratio>=4.5]
    ];
    $("#res",body).innerHTML=bdKv([["Contrast ratio",lastRatio]])+
      '<table class="data"><tr><th>Check</th><th>Requirement</th><th>Result</th></tr>'+
      rows.map(function(row){
        return "<tr><td>"+esc(row[0])+"</td><td>"+esc(row[1])+"</td><td>"+
          (row[2]?"Pass ✓":"Fail ✗")+"</td></tr>";
      }).join("")+"</table>"+
      bdNote("Large text = 18pt (24px) or larger, or 14pt (18.66px) or larger when bold (WCAG 2.1).")+
      '<div class="swatch" style="height:auto;padding:12px;background:'+bg.hex+";color:"+fg.hex+'">'+
      "The quick brown fox jumps over the lazy dog</div>"+
      '<div class="swatch" style="height:auto;padding:12px;background:'+bg.hex+";color:"+fg.hex+
      ';font-size:1.5rem;font-weight:700">Large text preview</div>';
  }
  ["fg","bg"].forEach(function(id){
    $("#"+id,body).addEventListener("input",render);
  });
  $("#fgPicker",body).addEventListener("input",function(){
    $("#fg",body).value=$("#fgPicker",body).value;render();
  });
  $("#bgPicker",body).addEventListener("input",function(){
    $("#bg",body).value=$("#bgPicker",body).value;render();
  });
  $("#swap",body).onclick=function(){
    var tmp=$("#fg",body).value;
    $("#fg",body).value=$("#bg",body).value;
    $("#bg",body).value=tmp;
    render();
  };
  $("#cp",body).onclick=function(e){copyText(lastRatio,e.target)};
  render();
};

/* ----- 78. Number Base Converter ----- */
