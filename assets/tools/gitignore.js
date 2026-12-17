/* developertools.cloud tool builder: gitignore (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var GITIGNORE_TEMPLATES={
"Node":"# Node\nnode_modules/\nnpm-debug.log*\nyarn-error.log*\n.env\ndist/\ncoverage/\n",
"Python":"# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.pytest_cache/\ndist/\n*.egg-info/\n",
"Java":"# Java\n*.class\ntarget/\nbuild/\n.gradle/\n*.jar\n*.war\n",
"Go":"# Go\n*.exe\n*.test\n*.out\n/vendor/\n",
"React":"# React\nnode_modules/\nbuild/\n.env.local\nnpm-debug.log*\n",
"Vue":"# Vue\nnode_modules/\ndist/\n.env.local\n*.local\n",
"PHP":"# PHP\n/vendor/\n.env\n.phpunit.result.cache\n",
"Ruby":"# Ruby\n*.gem\n.bundle/\nvendor/bundle/\nlog/\ntmp/\n",
"C/C++":"# C/C++\n*.o\n*.obj\n*.exe\n*.out\n*.so\n*.dll\nbuild/\n",
"Rust":"# Rust\n/target/\nCargo.lock\n**/*.rs.bk\n",
"macOS":"# macOS\n.DS_Store\n.AppleDouble\n.LSOverride\n",
"Windows":"# Windows\nThumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n",
"VS Code":"# VS Code\n.vscode/*\n!.vscode/extensions.json\n.history/\n",
"JetBrains":"# JetBrains\n.idea/\n*.iml\nout/\n",
"General":"# General\n.env\n*.log\ntmp/\ntemp/\n"
};
BUILDERS["gitignore"]=function(body){
  var checks=Object.keys(GITIGNORE_TEMPLATES).map(function(k){return '<label class="checkline"><input type="checkbox" class="gt" value="'+esc(k)+'"'+(k==="Node"||k==="General"?" checked":"")+" /> "+esc(k)+"</label>"}).join("");
  body.innerHTML='<div style="columns:2;column-gap:24px">'+checks+'</div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate file</button><button class="btn secondary" id="dl" type="button">Download .gitignore</button></div><div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Templates are based on the official github/gitignore repository (CC0-1.0 license).</p>';
  $("#run",body).onclick=function(){
    var sel=[]; body.querySelectorAll(".gt:checked").forEach(function(c){sel.push(c.value)});
    if(!sel.length){$("#st").innerHTML=statusBox("err","Select at least one template.");return}
    setOut("out",sel.map(function(k){return GITIGNORE_TEMPLATES[k]}).join("\n"));
    $("#st").innerHTML=statusBox("ok","Generated from "+sel.length+" templates ✓");
  };
  $("#dl",body).onclick=function(){download(".gitignore",$("#out").textContent)};
  $("#run",body).click();
};
/* ---------- Wave 2 Batch E (tools #31-#40): vanilla JS only, no new libraries ---------- */
