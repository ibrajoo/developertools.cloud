/* developertools.cloud tool builder: url-parser (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["url-parser"]=function(body){
  body.innerHTML='<label class="flabel">URL</label><div class="row">'+
  '<input type="text" class="mono" id="in" placeholder="https://user:pass@example.com:8080/path/to/page?tab=info&lang=en#section" />'+
  '<div class="shrink"><button class="btn" id="run" type="button">Parse</button></div></div>'+
  '<div id="res"></div>';
  $("#run",body).onclick=function(){
    var v=$("#in",body).value.trim(),res=$("#res",body);
    if(!v){res.innerHTML=statusBox("err","Enter a URL first — there is nothing to parse.");return}
    var u;
    try{u=new URL(v)}catch(e){res.innerHTML=statusBox("err","That is not a valid URL — include the scheme and domain, like https://example.com/path.");return}
    function show(x){return x?esc(x):"—"}
    var origin=(u.origin&&u.origin!=="null")?u.origin:"";
    var rows=[
      ["Scheme",show(u.protocol)],
      ["Username",show(u.username)],
      ["Password",show(u.password)],
      ["Host",show(u.hostname)],
      ["Port",u.port?esc(u.port):"(default)"],
      ["Path",show(u.pathname)],
      ["Query string",show(u.search)],
      ["Fragment",show(u.hash)],
      ["Origin",show(origin)]
    ];
    var html=statusBox("ok","Valid URL ✓")+'<table class="data"><tbody>';
    rows.forEach(function(r){
      html+='<tr><td style="width:130px;font-weight:600">'+esc(r[0])+'</td><td class="mono">'+r[1]+'</td></tr>';
    });
    html+='</tbody></table>';
    var params=[],paramObj={};
    u.searchParams.forEach(function(val,key){params.push([key,val]);paramObj[key]=val});
    if(params.length){
      html+='<label class="flabel">Query parameters</label><table class="data"><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody>';
      params.forEach(function(p){
        html+='<tr><td class="mono">'+esc(p[0])+'</td><td class="mono">'+esc(p[1])+'</td></tr>';
      });
      html+='</tbody></table>';
    }
    if(u.username||u.password){
      html+='<p class="note">This URL contains credentials — they are shown only on your screen and never sent anywhere.</p>';
    }
    html+='<div class="btnrow"><button class="btn secondary" id="cpjson" type="button">Copy as JSON</button></div>';
    res.innerHTML=html;
    var obj={scheme:u.protocol,username:u.username,password:u.password,host:u.hostname,port:u.port,
      path:u.pathname,query:u.search,fragment:u.hash,origin:origin,params:paramObj};
    $("#cpjson",body).onclick=function(e){copyText(JSON.stringify(obj,null,2),e.target)};
  };
};

/* ----- 67. Lorem Ipsum ----- */
