/* developertools.cloud tool builder: chmod (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["chmod"]=function(body){
  /* "Others" checkboxes use the t- prefix to avoid clashing with the out id namespace */
  function cell(id,label){
    return '<td><label class="checkline"><input type="checkbox" id="'+id+'" /> '+label+"</label></td>";
  }
  body.innerHTML=
  '<table class="data"><thead><tr><th></th><th>Owner</th><th>Group</th><th>Others</th></tr></thead><tbody>'+
  "<tr><th>Read</th>"+cell("o-r","Read (4)")+cell("g-r","Read (4)")+cell("t-r","Read (4)")+"</tr>"+
  "<tr><th>Write</th>"+cell("o-w","Write (2)")+cell("g-w","Write (2)")+cell("t-w","Write (2)")+"</tr>"+
  "<tr><th>Execute</th>"+cell("o-x","Execute (1)")+cell("g-x","Execute (1)")+cell("t-x","Execute (1)")+"</tr>"+
  "</tbody></table>"+
  '<div class="row">'+
  '<div><label class="checkline"><input type="checkbox" id="s-uid" /> Setuid (4)</label></div>'+
  '<div><label class="checkline"><input type="checkbox" id="s-gid" /> Setgid (2)</label></div>'+
  '<div><label class="checkline"><input type="checkbox" id="s-sticky" /> Sticky (1)</label></div>'+
  "</div>"+
  '<label class="flabel">Octal mode</label><input type="text" class="mono" id="oct" value="755" placeholder="755" />'+
  '<div id="st"></div><div id="kvOut"></div>'+
  '<div class="btnrow">'+
  '<button class="btn secondary" type="button" data-preset="644">644 — Files</button>'+
  '<button class="btn secondary" type="button" data-preset="755">755 — Directories</button>'+
  '<button class="btn secondary" type="button" data-preset="600">600 — Private keys</button>'+
  '<button class="btn secondary" type="button" data-preset="700">700 — Private directory</button>'+
  '<button class="btn secondary" type="button" data-preset="400">400 — Read-only</button>'+
  '<button class="btn secondary" type="button" data-preset="777">777 — Full access</button>'+
  "</div>"+
  '<div class="btnrow"><button class="btn secondary" id="cpOct" type="button">Copy octal</button>'+
  '<button class="btn secondary" id="cpSym" type="button">Copy symbolic</button></div>'+
  bdNote('The leading "-" in the symbolic form means a regular file. "s" replaces "x" when setuid/setgid is set (capital "S" when execute is off); "t" replaces "x" when the sticky bit is set (capital "T" when execute is off).');
  var ids=["o-r","o-w","o-x","g-r","g-w","g-x","t-r","t-w","t-x"];
  var lastOctal="",lastSymbolic="";
  function digits(){
    function cls(prefix){
      return ($("#"+prefix+"-r",body).checked?4:0)+
             ($("#"+prefix+"-w",body).checked?2:0)+
             ($("#"+prefix+"-x",body).checked?1:0);
    }
    var special=($("#s-uid",body).checked?4:0)+($("#s-gid",body).checked?2:0)+($("#s-sticky",body).checked?1:0);
    return [special,cls("o"),cls("g"),cls("t")];
  }
  function classWords(prefix){
    var words=[];
    if($("#"+prefix+"-r",body).checked)words.push("read");
    if($("#"+prefix+"-w",body).checked)words.push("write");
    if($("#"+prefix+"-x",body).checked)words.push("execute");
    return words;
  }
  function joinWords(words){
    if(!words.length)return "do nothing";
    if(words.length===1)return words[0];
    if(words.length===2)return words[0]+" and "+words[1];
    return words[0]+", "+words[1]+", and "+words[2];
  }
  function render(syncOctalField){
    var d=digits();
    var octal4=d.join("");
    var octalCmd=d[0]===0?d.slice(1).join(""):octal4;
    var sym="-";
    ["o","g","t"].forEach(function(prefix,idx){
      sym+=$("#"+prefix+"-r",body).checked?"r":"-";
      sym+=$("#"+prefix+"-w",body).checked?"w":"-";
      var x=$("#"+prefix+"-x",body).checked;
      if(idx===0&&$("#s-uid",body).checked)sym+=x?"s":"S";
      else if(idx===1&&$("#s-gid",body).checked)sym+=x?"s":"S";
      else if(idx===2&&$("#s-sticky",body).checked)sym+=x?"t":"T";
      else sym+=x?"x":"-";
    });
    var explanation="Owner can "+joinWords(classWords("o"))+
      "; group can "+joinWords(classWords("g"))+
      "; others can "+joinWords(classWords("t"))+".";
    if($("#s-uid",body).checked)explanation+=" Setuid is set: the file runs as its owner.";
    if($("#s-gid",body).checked)explanation+=" Setgid is set: the file runs as its group.";
    if($("#s-sticky",body).checked)explanation+=" Sticky bit is set: only the owner can delete files in the directory.";
    lastOctal=octal4;lastSymbolic=sym;
    $("#kvOut",body).innerHTML=bdKv([
      ["Octal",octal4],
      ["Symbolic",sym],
      ["Command","chmod "+octalCmd+" file"],
      ["Explanation",explanation]
    ]);
    if(syncOctalField)$("#oct",body).value=octalCmd;
  }
  function setFromDigits(d){
    var special=d.length===4?d[0]:0;
    var cls=d.length===4?d.slice(1):d;
    $("#s-uid",body).checked=!!(special&4);
    $("#s-gid",body).checked=!!(special&2);
    $("#s-sticky",body).checked=!!(special&1);
    ["o","g","t"].forEach(function(prefix,idx){
      $("#"+prefix+"-r",body).checked=!!(cls[idx]&4);
      $("#"+prefix+"-w",body).checked=!!(cls[idx]&2);
      $("#"+prefix+"-x",body).checked=!!(cls[idx]&1);
    });
  }
  ids.concat(["s-uid","s-gid","s-sticky"]).forEach(function(id){
    $("#"+id,body).addEventListener("change",function(){
      $("#st",body).innerHTML="";
      render(true);
    });
  });
  $("#oct",body).addEventListener("input",function(){
    var v=$("#oct",body).value.trim();
    if(!/^[0-7]{3,4}$/.test(v)){
      $("#st",body).innerHTML=statusBox("err","Enter a valid octal mode — 3 or 4 digits, each 0–7 (for example 755).");
      $("#kvOut",body).innerHTML="";lastOctal="";lastSymbolic="";
      return;
    }
    $("#st",body).innerHTML="";
    setFromDigits(v.split("").map(function(c){return parseInt(c,8)}));
    render(false);
  });
  Array.prototype.forEach.call(body.querySelectorAll("[data-preset]"),function(btn){
    btn.onclick=function(){
      $("#st",body).innerHTML="";
      setFromDigits(btn.getAttribute("data-preset").split("").map(function(c){return parseInt(c,8)}));
      render(true);
    };
  });
  $("#cpOct",body).onclick=function(e){copyText(lastOctal,e.target)};
  $("#cpSym",body).onclick=function(e){copyText(lastSymbolic,e.target)};
  setFromDigits([7,5,5]);
  render(false);
};

/* ----- 90. ULID Generator ----- */
