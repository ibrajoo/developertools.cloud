/* developertools.cloud tool builder: fake-data (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
var FAKE={
 first:["Ahmed","Sara","Mohamed","Fatima","Omar","Layla","Youssef","Nour","Karim","Mona","John","Emma","Liam","Olivia","Noah","Ava","Lucas","Mia","Ethan","Zoe"],
 last:["Hassan","Ibrahim","Ali","Smith","Johnson","Brown","Garcia","Muller","Rossi","Kim","Tanaka","Novak","Dubois","Silva","Costa"],
 domains:["example.com","mail.test","demo.io","sample.org"],
 companies:["Nile Tech","Delta Systems","CloudWorks","Pixel Labs","DataBridge","SoftNest","CodeCraft","WebForge"],
 products:["Wireless Earbuds","Smart Watch","Laptop Stand","USB-C Hub","Mechanical Keyboard","Webcam HD","Desk Lamp","Backpack"],
 streets:["Main St","Nile Ave","Palm Road","Oak Street","Cairo Blvd","River Lane"]
};
function fakePerson(){
  var f=pick(FAKE.first),l=pick(FAKE.last);
  return {id:Math.floor(Math.random()*90000)+10000,name:f+" "+l,email:(f+"."+l+"@"+pick(FAKE.domains)).toLowerCase(),phone:"+20 1"+Math.floor(Math.random()*10)+String(Math.floor(Math.random()*90000000)+10000000),address:Math.floor(Math.random()*200+1)+" "+pick(FAKE.streets),city:pick(["Cairo","Giza","Alexandria","Dubai","Riyadh","London","Berlin","New York"])};
}
BUILDERS["fake-data"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Data type</label><select id="type"><option value="person">People</option><option value="company">Companies</option><option value="product">Products</option></select></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="5" min="1" max="200" /></div>'+
  '<div><label class="flabel">Format</label><select id="fmt"><option value="json">JSON</option><option value="csv">CSV</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Generate</button></div></div>'+
  '<div class="btnrow"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Fake data generated locally for testing and development only — not data about real people.</p>';
  $("#run",body).onclick=function(){
    var n=Math.min(200,Math.max(1,parseInt($("#count").value,10)||1)); var type=$("#type").value; var rows=[];
    for(var i=0;i<n;i++){
      if(type==="person")rows.push(fakePerson());
      else if(type==="company")rows.push({id:10000+i,company:pick(FAKE.companies),industry:pick(["Software","E-commerce","Fintech","Healthcare","Education"]),employees:Math.floor(Math.random()*900)+5,website:"https://"+pick(FAKE.companies).toLowerCase().replace(/\s/g,"")+".example.com"});
      else rows.push({id:10000+i,product:pick(FAKE.products),price:(Math.random()*900+10).toFixed(2),stock:Math.floor(Math.random()*500),rating:(Math.random()*2+3).toFixed(1)});
    }
    if($("#fmt").value==="csv"){var keys=Object.keys(rows[0]); setOut("out",toCSV([keys].concat(rows.map(function(r){return keys.map(function(k){return r[k]})}))))}
    else setOut("out",JSON.stringify(rows,null,2));
  };
  $("#run",body).click();
};
/* minimal markdown fallback renderer */
