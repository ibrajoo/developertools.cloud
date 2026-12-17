/* developertools.cloud tool builder: diff (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["diff"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Original text</label><textarea id="a" spellcheck="false">line one\nline two\nline three</textarea></div>'+
  '<div><label class="flabel">New text</label><textarea id="b" spellcheck="false">line one\nline 2 changed\nline three\nline four</textarea></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Compare</button></div><div id="st"></div><div id="diffout"></div>';
  $("#run",body).onclick=function(){
    var a=$("#a").value.split("\n"), b=$("#b").value.split("\n");
    var n=a.length,m=b.length;
    if(n*m>400000){$("#st").innerHTML=statusBox("err","The texts are too large to compare in the browser (limit ~400,000 cells).");$("#diffout").innerHTML="";return}
    var dp=[]; for(var i=0;i<=n;i++){dp.push(new Array(m+1).fill(0))}
    for(var i2=n-1;i2>=0;i2--)for(var j=m-1;j>=0;j--)dp[i2][j]=a[i2]===b[j]?dp[i2+1][j+1]+1:Math.max(dp[i2+1][j],dp[i2][j+1]);
    var html="",x=0,y=0,adds=0,dels=0;
    while(x<n&&y<m){
      if(a[x]===b[y]){html+='<div class="same"> '+esc(a[x])+"</div>";x++;y++}
      else if(dp[x+1][y]>=dp[x][y+1]){html+='<div class="del">- '+esc(a[x])+"</div>";x++;dels++}
      else{html+='<div class="add">+ '+esc(b[y])+"</div>";y++;adds++}
    }
    while(x<n){html+='<div class="del">- '+esc(a[x])+"</div>";x++;dels++}
    while(y<m){html+='<div class="add">+ '+esc(b[y])+"</div>";y++;adds++}
    $("#diffout").innerHTML='<div class="diffout">'+html+"</div>";
    $("#st").innerHTML=statusBox(adds||dels?"warn":"ok",adds||dels?("Additions: "+adds+" · Deletions: "+dels):"The texts are identical ✓");
  };
};
/* simple JS beautifier: brace-based indentation, string/comment aware */
