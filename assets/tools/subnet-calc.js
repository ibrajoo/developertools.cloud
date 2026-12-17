/* developertools.cloud tool builder: subnet-calc (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["subnet-calc"]=function(body){
  body.innerHTML=
  '<div class="row">'+
  '<div><label class="flabel">IPv4 address</label><input type="text" class="mono" id="ip" value="192.168.1.10" placeholder="192.168.1.10" /></div>'+
  '<div><label class="flabel">CIDR prefix (0–32)</label><input type="number" id="prefix" min="0" max="32" value="24" /></div>'+
  '<div><label class="flabel">…or netmask (optional)</label><input type="text" class="mono" id="mask" placeholder="255.255.255.0" /></div>'+
  '</div>'+
  '<div class="btnrow"><button class="btn" id="calc" type="button">Calculate</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy results</button></div>'+
  '<div id="st"></div><div id="kvOut"></div>'+outPre("out")+
  '<h3 class="cat-title">IPv6 Expander</h3>'+
  '<label class="flabel">IPv6 address</label><input type="text" class="mono" id="v6" value="2001:db8::1" placeholder="2001:db8::1" />'+
  '<div class="btnrow"><button class="btn" id="expand" type="button">Expand</button></div>'+
  '<div id="st6"></div>'+outPre("out6")+
  '<h3 class="cat-title">IP to Binary</h3>'+
  '<label class="flabel">IPv4 address</label><input type="text" class="mono" id="binIn" value="192.168.1.10" />'+
  '<div class="btnrow"><button class="btn" id="toBin" type="button">To binary</button></div>'+outPre("outBin")+
  '<label class="flabel">Binary (32 bits)</label><input type="text" class="mono" id="binBack" value="11000000.10101000.00000001.00001010" />'+
  '<div class="btnrow"><button class="btn" id="toIp" type="button">To IPv4</button></div>'+outPre("outIp")+
  '<div id="stBin"></div>';
  var lastText="";
  var BAD_IP="Invalid IPv4 address — use four numbers from 0 to 255 separated by dots (for example 192.168.1.10).";
  function parseIp(s){
    var parts=s.split("."); if(parts.length!==4)return null;
    var nums=[];
    for(var i=0;i<4;i++){
      if(!/^[0-9]+$/.test(parts[i]))return null;
      var n=parseInt(parts[i],10); if(n>255)return null; nums.push(n);
    }
    return nums;
  }
  function ipStr(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join(".")}
  function binStr(n){return [(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].map(function(o){return o.toString(2).padStart(8,"0")}).join(".")}
  function fmtNum(n){return n.toLocaleString("en-US")}
  $("#calc",body).onclick=function(){
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);$("#kvOut",body).innerHTML="";setOut("out","");lastText=""}
    var ipRaw=$("#ip",body).value.trim();
    if(w3TooLarge(ipRaw)||w3TooLarge($("#mask",body).value))return fail(W3_TOO_LARGE);
    if(!ipRaw)return fail("Enter an IPv4 address.");
    var oct=parseIp(ipRaw); if(!oct)return fail(BAD_IP);
    var prefix;
    var maskRaw=$("#mask",body).value.trim();
    if(maskRaw){
      var mo=parseIp(maskRaw); if(!mo)return fail("Invalid netmask — it must be a valid subnet mask (for example 255.255.255.0).");
      var mv=((mo[0]<<24)|(mo[1]<<16)|(mo[2]<<8)|mo[3])>>>0;
      var inv=(~mv)>>>0;
      if((inv&(inv+1))!==0)return fail("Invalid netmask — it must be a valid subnet mask (for example 255.255.255.0).");
      prefix=0; for(var i=0;i<32;i++)if(mv&(1<<(31-i)))prefix++;
    }else{
      var pRaw=$("#prefix",body).value.trim();
      if(!/^[0-9]+$/.test(pRaw))return fail("Invalid prefix — enter a whole number from 0 to 32.");
      prefix=parseInt(pRaw,10);
      if(prefix<0||prefix>32)return fail("Invalid prefix — enter a whole number from 0 to 32.");
    }
    var ip=((oct[0]<<24)|(oct[1]<<16)|(oct[2]<<8)|oct[3])>>>0;
    var mask=prefix===0?0:(0xFFFFFFFF<<(32-prefix))>>>0;
    var network=(ip&mask)>>>0;
    var broadcast=(network|(~mask>>>0))>>>0;
    var wildcard=(~mask)>>>0;
    var total=Math.pow(2,32-prefix);
    var usable,first,last;
    if(prefix<=30){usable=total-2;first=ipStr((network+1)>>>0);last=ipStr((broadcast-1)>>>0)}
    else if(prefix===31){usable=2;first=ipStr(network);last=ipStr(broadcast)}
    else{usable=1;first=ipStr(network);last=ipStr(network)} /* /32 host route: the single address itself */
    var f=oct[0],cls;
    if(f===0)cls='— (0.0.0.0/8, "this network")';
    else if(f<=126)cls="A";
    else if(f===127)cls="A (loopback)";
    else if(f<=191)cls="B";
    else if(f<=223)cls="C";
    else if(f<=239)cls="D (multicast)";
    else cls="E (reserved)";
    var type;
    if(f===10||(f===172&&oct[1]>=16&&oct[1]<=31)||(f===192&&oct[1]===168))type="Private";
    else if(f===127)type="Loopback";
    else if(f===169&&oct[1]===254)type="Link-local";
    else if(f>=224&&f<=239)type="Multicast";
    else if(f===0||f>=240)type="Reserved";
    else type="Public";
    var pairs=[
      ["IP address",ipStr(ip)],
      ["CIDR notation",ipStr(ip)+"/"+prefix],
      ["Subnet mask",ipStr(mask)],
      ["Wildcard mask",ipStr(wildcard)],
      ["Network address",ipStr(network)],
      ["Broadcast address",ipStr(broadcast)],
      ["First usable host",first],
      ["Last usable host",last],
      ["Total addresses",fmtNum(total)],
      ["Usable hosts",fmtNum(usable)],
      ["IP class",cls],
      ["Type",type]
    ];
    if(prefix===32)pairs.push(["Note","/32 is a host route: one usable address, no network/broadcast pair."]);
    else if(prefix===31)pairs.push(["Note","/31 point-to-point link (RFC 3021): both addresses are usable; no network/broadcast reservation."]);
    $("#kvOut",body).innerHTML=bdKv(pairs);
    var binText="IP:        "+binStr(ip)+"\nMask:      "+binStr(mask)+"\nNetwork:   "+binStr(network)+"\nBroadcast: "+binStr(broadcast);
    setOut("out",binText);
    lastText=pairs.map(function(p){return p[0]+": "+p[1]}).join("\n")+"\n"+binText;
    $("#st",body).innerHTML=statusBox("ok","Calculated ✓");
  };
  $("#cp",body).onclick=function(e){copyText(lastText,e.target)};
  $("#expand",body).onclick=function(){
    function fail(msg){$("#st6",body).innerHTML=statusBox("err",msg);setOut("out6","")}
    var raw=$("#v6",body).value.trim();
    if(w3TooLarge(raw))return fail(W3_TOO_LARGE);
    if(!raw)return fail("Enter an IPv6 address.");
    var BAD="Invalid IPv6 address — check the groups and the \"::\" compression.";
    if(/[^0-9a-fA-F:]/.test(raw))return fail(BAD);
    if(raw.indexOf(":::")>-1)return fail(BAD);
    if((raw.charAt(0)===":"&&raw.slice(0,2)!=="::")||(raw.charAt(raw.length-1)===":"&&raw.slice(-2)!=="::"))return fail(BAD);
    var dc=raw.split("::");
    if(dc.length>2)return fail(BAD);
    var groups;
    if(dc.length===2){
      var left=dc[0]?dc[0].split(":"):[];
      var right=dc[1]?dc[1].split(":"):[];
      var explicit=left.concat(right);
      if(explicit.length>=8)return fail(BAD);
      groups=left.slice();
      while(groups.length<8-right.length)groups.push("0");
      groups=groups.concat(right);
    }else{
      groups=raw.split(":");
      if(groups.length!==8)return fail(BAD);
    }
    for(var i=0;i<8;i++)if(!/^[0-9a-fA-F]{1,4}$/.test(groups[i]))return fail(BAD);
    var nums=groups.map(function(g){return parseInt(g,16)});
    var expanded=nums.map(function(n){return n.toString(16).padStart(4,"0")}).join(":");
    var bestStart=-1,bestLen=0,curStart=-1,curLen=0;
    for(var j=0;j<8;j++){
      if(nums[j]===0){if(curStart<0){curStart=j;curLen=1}else curLen++}
      else{if(curLen>bestLen){bestLen=curLen;bestStart=curStart}curStart=-1;curLen=0}
    }
    if(curLen>bestLen){bestLen=curLen;bestStart=curStart}
    var canon;
    if(bestLen>=2){
      var l=nums.slice(0,bestStart).map(function(n){return n.toString(16)}).join(":");
      var r=nums.slice(bestStart+bestLen).map(function(n){return n.toString(16)}).join(":");
      canon=l+"::"+r;
    }else{
      canon=nums.map(function(n){return n.toString(16)}).join(":");
    }
    setOut("out6",expanded+"\n"+canon);
    $("#st6",body).innerHTML=statusBox("ok","Expanded ✓");
  };
  $("#toBin",body).onclick=function(){
    var raw=$("#binIn",body).value.trim();
    if(w3TooLarge(raw)){$("#stBin",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("outBin","");return}
    if(!raw){$("#stBin",body).innerHTML=statusBox("err","Enter an IPv4 address.");setOut("outBin","");return}
    var oct=parseIp(raw);
    if(!oct){$("#stBin",body).innerHTML=statusBox("err",BAD_IP);setOut("outBin","");return}
    setOut("outBin",oct.map(function(o){return o.toString(2).padStart(8,"0")}).join("."));
    $("#stBin",body).innerHTML=statusBox("ok","Converted ✓");
  };
  $("#toIp",body).onclick=function(){
    var raw=$("#binBack",body).value.trim();
    if(w3TooLarge(raw)){$("#stBin",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("outIp","");return}
    if(!raw){$("#stBin",body).innerHTML=statusBox("err","Enter a binary address (32 bits).");setOut("outIp","");return}
    var bits=raw.replace(/[\s.]/g,"");
    if(!/^[01]{32}$/.test(bits)){$("#stBin",body).innerHTML=statusBox("err","Invalid binary address — enter exactly 32 bits (0s and 1s), with or without dots.");setOut("outIp","");return}
    var parts=[];
    for(var i=0;i<4;i++)parts.push(parseInt(bits.slice(i*8,i*8+8),2));
    setOut("outIp",parts.join("."));
    $("#stBin",body).innerHTML=statusBox("ok","Converted ✓");
  };
};

/* ----- 82. XML Formatter & Validator ----- */
