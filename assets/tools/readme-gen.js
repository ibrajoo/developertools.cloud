/* developertools.cloud tool builder: readme-gen (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function readmeBuild(f){
  var sections=["# "+f.name];
  if(f.badge&&f.license!=="None"&&/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(f.repo)){
    sections.push("[![License](https://img.shields.io/badge/License-"+encodeURIComponent(f.license)+"-blue.svg)]("+f.repo+")");
  }
  sections.push(f.description);
  var features=f.features.split("\n").map(function(l){return l.trim()}).filter(Boolean);
  if(features.length)sections.push("## Features\n\n"+features.map(function(l){return "- "+l}).join("\n"));
  function codeSection(title,text){
    var t=text.trim();
    if(t.indexOf("```")!==0)t="```\n"+t+"\n```";
    return "## "+title+"\n\n"+t;
  }
  if(f.includeInstall&&f.installation.trim())sections.push(codeSection("Installation",f.installation));
  if(f.includeUsage&&f.usage.trim())sections.push(codeSection("Usage",f.usage));
  if(f.includeContributing)sections.push("## Contributing\n\nContributions are welcome. Please open an issue or submit a pull request.");
  if(f.license!=="None"){
    sections.push("## License\n\n"+(f.license==="CC0-1.0"
      ?"This project is released into the public domain under CC0 1.0."
      :"This project is licensed under the "+f.license+" License."));
  }
  if(f.author)sections.push("## Author\n\n"+f.author);
  return sections.join("\n\n")+"\n";
}
BUILDERS["readme-gen"]=function(body){
  body.innerHTML=
  '<label class="flabel">Project name</label><input type="text" id="name" placeholder="my-awesome-project">'+
  '<label class="flabel">Short description</label><input type="text" id="desc" placeholder="A one-line description of what the project does.">'+
  '<label class="flabel">License</label><select id="license"><option value="MIT" selected>MIT</option><option value="Apache-2.0">Apache-2.0</option><option value="BSD-3-Clause">BSD-3-Clause</option><option value="ISC">ISC</option><option value="CC0-1.0">CC0-1.0</option><option value="None">None</option></select>'+
  '<label class="flabel">Repository URL</label><input type="text" id="repo" placeholder="https://github.com/username/repo">'+
  '<label class="flabel">Features</label><textarea id="features" spellcheck="false" style="min-height:80px" placeholder="One feature per line"></textarea>'+
  '<label class="flabel">Installation</label><textarea id="install" spellcheck="false" style="min-height:80px" placeholder="npm install my-awesome-project"></textarea>'+
  '<label class="flabel">Usage</label><textarea id="usage" spellcheck="false" style="min-height:80px" placeholder="Example code or commands, one block."></textarea>'+
  '<label class="flabel">Author</label><input type="text" id="author" placeholder="Your name">'+
  '<label class="checkline"><input type="checkbox" id="badge" checked> Include license badge</label>'+
  '<label class="checkline"><input type="checkbox" id="incInstall" checked> Include installation section</label>'+
  '<label class="checkline"><input type="checkbox" id="incUsage" checked> Include usage section</label>'+
  '<label class="checkline"><input type="checkbox" id="incContrib"> Include contributing section</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate README</button>'+
  ''+
  '<button class="btn secondary" id="dl" type="button">Download README.md</button></div>'+
  '<div id="st"></div>'+outPre("out");
  function syncBadge(){
    $("#badge",body).disabled=$("#license",body).value==="None"||!$("#repo",body).value.trim();
  }
  $("#license",body).addEventListener("change",syncBadge);
  $("#repo",body).addEventListener("input",syncBadge);
  syncBadge();
  $("#run",body).onclick=function(){
    var name=$("#name",body).value.trim(),desc=$("#desc",body).value.trim(),repo=$("#repo",body).value.trim();
    if(!name){bbErr(body,"Project name is required.");return}
    if(!desc){bbErr(body,"Short description is required.");return}
    if(repo&&!bbValidHttpsUrl(repo)){bbErr(body,"Repository URL must be a valid https:// URL.");return}
    setOut("out",readmeBuild({
      name:name,description:desc,license:$("#license",body).value,repo:repo,
      features:$("#features",body).value,installation:$("#install",body).value,
      usage:$("#usage",body).value,author:$("#author",body).value.trim(),
      badge:$("#badge",body).checked,includeInstall:$("#incInstall",body).checked,
      includeUsage:$("#incUsage",body).checked,includeContributing:$("#incContrib",body).checked
    }));
    $("#st",body).innerHTML=statusBox("ok","README generated ✓");
  };
  $("#dl",body).onclick=function(){download("README.md",$("#out",body).textContent,"text/markdown")};
};

/* ----- 46. Table of Contents ----- */
