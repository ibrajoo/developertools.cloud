/* developertools.cloud tool builder: gradient (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["gradient"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Type</label><select id="type"><option value="linear" selected>linear</option><option value="radial">radial</option></select></div>'+
  '<div id="angleWrap"><label class="flabel" id="angleLabel">Angle: 90°</label><input type="range" id="angle" min="0" max="360" value="90" /></div>'+
  '<div id="shapeWrap" class="hidden"><label class="flabel">Radial shape</label><select id="shape"><option value="circle" selected>circle</option><option value="ellipse">ellipse</option></select></div></div>'+
  '<label class="flabel">Color stops</label><div id="stops"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="addStop" type="button">Add color stop</button></div>'+
  '<label class="flabel">Preview</label><div id="preview" style="width:100%;height:220px;border-radius:12px;border:1px solid var(--border)"></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  var stops;
  var EXTRA_COLORS=["#f2c14e","#e4572e","#7b5ea7"];
  function defaultStops(){return [{color:"#0e7a5f",position:0},{color:"#3ec79f",position:100}]}
  function update(){
    var type=$("#type",body).value;
    var angle=parseInt($("#angle",body).value,10);
    $("#angleLabel",body).textContent="Angle: "+angle+"°";
    $("#angleWrap",body).classList.toggle("hidden",type!=="linear");
    $("#shapeWrap",body).classList.toggle("hidden",type!=="radial");
    var sorted=stops.map(function(stop,index){
      return {color:stop.color,position:stop.position,index:index};
    }).sort(function(a,b){return a.position-b.position||a.index-b.index});
    var stopText=sorted.map(function(stop){return stop.color+" "+stop.position+"%"}).join(", ");
    var value=type==="linear"
      ?"linear-gradient("+angle+"deg, "+stopText+")"
      :"radial-gradient("+$("#shape",body).value+", "+stopText+")";
    $("#preview",body).style.background=value;
    setOut("out","background: "+value+";");
    $("#addStop",body).disabled=stops.length>=5;
  }
  function renderStops(){
    var box=$("#stops",body);
    box.innerHTML="";
    stops.forEach(function(stop,index){
      var row=document.createElement("div");
      row.className="row";
      row.style.alignItems="center";
      row.innerHTML='<div style="flex:0 1 82px"><input type="color" class="stopColor" value="'+esc(stop.color)+'" aria-label="Stop color" /></div>'+
        '<div><input type="range" class="stopPos" min="0" max="100" value="'+stop.position+'" aria-label="Stop position" /></div>'+
        '<div class="shrink stopLabel" style="min-width:48px;font-weight:600">'+stop.position+'%</div>'+
        '<div class="shrink"><button class="btn secondary removeStop" type="button" aria-label="Remove color stop"'+(stops.length<=2?" disabled":"")+'>×</button></div>';
      row.querySelector(".stopColor").addEventListener("input",function(){
        stops[index].color=this.value; update();
      });
      row.querySelector(".stopPos").addEventListener("input",function(){
        stops[index].position=parseInt(this.value,10);
        row.querySelector(".stopLabel").textContent=stops[index].position+"%";
        update();
      });
      row.querySelector(".removeStop").onclick=function(){
        if(stops.length<=2)return;
        stops.splice(index,1);
        renderStops(); update();
      };
      box.appendChild(row);
    });
  }
  $("#type",body).addEventListener("change",update);
  $("#angle",body).addEventListener("input",update);
  $("#shape",body).addEventListener("change",update);
  $("#addStop",body).onclick=function(){
    if(stops.length>=5)return;
    var sorted=stops.slice().sort(function(a,b){return a.position-b.position});
    var bestGap=-1, position=50;
    for(var i=0;i<sorted.length-1;i++){
      var gap=sorted[i+1].position-sorted[i].position;
      if(gap>bestGap){bestGap=gap; position=Math.round((sorted[i].position+sorted[i+1].position)/2)}
    }
    stops.push({color:EXTRA_COLORS[Math.min(stops.length-2,EXTRA_COLORS.length-1)],position:position});
    renderStops(); update();
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#type",body).value="linear"; $("#angle",body).value=90; $("#shape",body).value="circle";
    stops=defaultStops();
    renderStops(); update();
  };
  stops=defaultStops();
  renderStops(); update();
};
