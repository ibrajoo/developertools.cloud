/* developertools.cloud tool builder: md-lint (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function mdLint(src,maxLen,requireH1){
  var text=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var lines=text.split("\n");
  if(text.endsWith("\n"))lines.pop();
  var issues=[];
  function add(line,rule,msg){issues.push({line:line,rule:rule,msg:msg})}
  var fence=null,inFence=[],isFenceLine=[],fenceKind=[];
  lines.forEach(function(line,idx){
    var fm=/^\s{0,3}(```+|~~~+)/.exec(line);
    if(fm){
      var marker=fm[1][0];
      if(fence===null){fence=marker;fenceKind[idx]="open"}
      else if(fence===marker){fence=null;fenceKind[idx]="close"}
      isFenceLine[idx]=!!fenceKind[idx];
      inFence[idx]=false;
    }else{
      isFenceLine[idx]=false;
      inFence[idx]=fence!==null;
    }
  });
  function isBlank(i){return i<0||i>=lines.length||lines[i].trim()===""}
  function headingAt(i){
    if(inFence[i]||isFenceLine[i])return null;
    var m=/^(#{1,6})(\s+.*)?$/.exec(lines[i]);
    return m?m[1].length:null;
  }
  var prevHeading=null,blankRun=0;
  lines.forEach(function(line,idx){
    var n=idx+1;
    var trail=/[ \t]+$/.exec(line);
    if(trail&&trail[0]!=="  ")
      add(n,"MD009","Trailing whitespace (exactly two trailing spaces are a valid line break).");
    if(/^ *\t/.test(line))
      add(n,"MD010","Hard tab used for indentation; use spaces.");
    if(line.trim()===""){
      blankRun++;
      if(blankRun===2)add(n,"MD012","Multiple consecutive blank lines.");
    }else blankRun=0;
    var level=headingAt(idx);
    if(level!==null){
      if(prevHeading!==null&&level>prevHeading+1)
        add(n,"MD001","Heading level jumps from H"+prevHeading+" to H"+level+".");
      prevHeading=level;
      if(idx>0&&!isBlank(idx-1))add(n,"MD022","Heading should be surrounded by blank lines.");
      if(idx<lines.length-1&&!isBlank(idx+1))add(n,"MD022","Heading should be surrounded by blank lines.");
    }
    if(fenceKind[idx]==="open"&&idx>0&&!isBlank(idx-1))
      add(n,"MD031","Fenced code block should be surrounded by blank lines.");
    if(fenceKind[idx]==="close"&&idx<lines.length-1&&!isBlank(idx+1))
      add(n,"MD031","Fenced code block should be surrounded by blank lines.");
    if(!inFence[idx]&&line.length>maxLen){
      var trimmed=line.trim();
      var exempt=/^https?:\/\/\S+$/.test(trimmed)||/^<https?:\/\/\S+>$/.test(trimmed);
      if(!exempt){
        var links=line.match(/!?\[[^\]]*\]\(([^)\s]+)[^)]*\)/g)||[];
        if(links.length===1){
          var url=/\(([^)\s]+)/.exec(links[0])[1];
          if(url.length>maxLen)exempt=true;
        }
      }
      if(!exempt)add(n,"MD013","Line is "+line.length+" characters long (maximum is "+maxLen+").");
    }
  });
  function isList(i){
    return i>=0&&i<lines.length&&!inFence[i]&&!isFenceLine[i]&&/^\s*([-*+]|\d+[.)])\s+/.test(lines[i]);
  }
  lines.forEach(function(line,idx){
    if(!isList(idx))return;
    if(!isList(idx-1)&&idx>0&&!isBlank(idx-1))
      add(idx+1,"MD032","List should be surrounded by blank lines.");
    if(!isList(idx+1)&&idx<lines.length-1&&!isBlank(idx+1))
      add(idx+1,"MD032","List should be surrounded by blank lines.");
  });
  if(requireH1){
    for(var i=0;i<lines.length;i++){
      if(lines[i].trim()==="")continue;
      if(!/^#\s+/.test(lines[i]))add(i+1,"MD041","First line should be a top-level heading.");
      break;
    }
  }
  var trailing=(/\n*$/.exec(text)[0]||"").length;
  if(trailing!==1)add(lines.length,"MD047","File should end with a single newline.");
  issues.sort(function(a,b){
    if(a.line!==b.line)return a.line-b.line;
    return a.rule<b.rule?-1:a.rule>b.rule?1:0;
  });
  return issues.map(function(x){return "Line "+x.line+": ["+x.rule+"] "+x.msg});
}
BUILDERS["md-lint"]=function(body){
  ioPanel(body,"in","# Title\n\nSome text with trailing spaces   \n\n### Skipped heading\n\n\n\nA very long line that goes on and on and on and on and on and on and on and on and on and on and on and on and on and on and on.","out",
   '<button class="btn" id="run" type="button">Lint Markdown</button>'+
   '<label class="shrink" style="flex:0 1 auto">Maximum line length <select id="maxLen" style="width:auto;display:inline-block"><option value="80">80</option><option value="100">100</option><option value="120" selected>120</option></select></label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="reqH1" checked> Require first line to be a top-level heading</label>'+
   '');
  bbNote(body,"A lightweight built-in checker for the most common Markdown style problems. It is not markdownlint — it covers a subset of rules and does not auto-fix anything.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some Markdown to lint.");return}
    var issues=mdLint(src,Number($("#maxLen",body).value),$("#reqH1",body).checked);
    setOut("out",issues.join("\n"));
    $("#st",body).innerHTML=statusBox("ok",issues.length?"Found "+issues.length+" issue(s).":"No issues found ✓");
  };
};

/* ----- 48. HTML Sanitizer ----- */
