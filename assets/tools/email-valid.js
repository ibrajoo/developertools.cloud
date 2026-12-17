/* developertools.cloud tool builder: email-valid (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["email-valid"]=function(body){
  body.innerHTML='<label class="flabel">Email address</label><div class="row"><div><input type="text" class="mono" id="in" placeholder="name@example.com" /></div><div class="shrink"><button class="btn" id="run" type="button">Validate</button></div></div><div id="res"></div>'+
  '<p style="color:var(--muted);font-size:.9rem">Format check only — it does not prove the mailbox actually exists (that requires a server).</p>';
  $("#run",body).onclick=function(){
    var v=$("#in").value.trim(); var checks=[];
    function chk(label,ok){checks.push({label:label,ok:ok}); return ok}
    chk("Not empty",v.length>0);
    chk("Contains exactly one @",v.split("@").length===2);
    var parts=v.split("@"); var local=parts[0]||"",domain=parts[1]||"";
    chk("Local part is 1–64 characters",local.length>=1&&local.length<=64);
    chk("Local part has no consecutive or leading/trailing dots",!/^\.|\.\.|\.$/.test(local));
    chk("Domain contains a dot and a TLD of 2+ letters",/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(domain));
    chk("Domain labels are 1\u201363 characters and do not start or end with a hyphen",
      domain.length>0&&domain.split(".").every(function(l){return l.length>=1&&l.length<=63&&!/^-|-$/.test(l)}));
    chk("Only allowed characters",/^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~@-]+$/.test(v));
    chk("Total length ≤ 254 characters",v.length<=254);
    var allOk=checks.every(function(c){return c.ok});
    $("#res").innerHTML=statusBox(allOk?"ok":"err",allOk?"Valid email format ✓":"Invalid email format ✗")+
      '<ul class="checks">'+checks.map(function(c){return "<li>"+(c.ok?"✓":"✗")+" "+esc(c.label)+"</li>"}).join("")+"</ul>";
  };
};
