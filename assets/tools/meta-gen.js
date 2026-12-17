/* developertools.cloud tool builder: meta-gen (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function metaBuild(f){
  var tags=[];
  tags.push("<title>"+esc(f.title)+"</title>");
  tags.push('<meta name="description" content="'+esc(f.description)+'">');
  tags.push('<meta name="robots" content="'+esc(f.robots)+'">');
  if(f.author)tags.push('<meta name="author" content="'+esc(f.author)+'">');
  if(f.canonical)tags.push('<link rel="canonical" href="'+esc(f.canonical)+'">');
  tags.push('<meta property="og:title" content="'+esc(f.title)+'">');
  tags.push('<meta property="og:description" content="'+esc(f.description)+'">');
  tags.push('<meta property="og:type" content="'+esc(f.ogType)+'">');
  if(f.canonical)tags.push('<meta property="og:url" content="'+esc(f.canonical)+'">');
  if(f.ogImage)tags.push('<meta property="og:image" content="'+esc(f.ogImage)+'">');
  if(f.twitterCard!=="none"){
    tags.push('<meta name="twitter:card" content="'+esc(f.twitterCard)+'">');
    tags.push('<meta name="twitter:title" content="'+esc(f.title)+'">');
    tags.push('<meta name="twitter:description" content="'+esc(f.description)+'">');
    if(f.ogImage)tags.push('<meta name="twitter:image" content="'+esc(f.ogImage)+'">');
    if(f.twitterHandle)tags.push('<meta name="twitter:site" content="'+esc(f.twitterHandle)+'">');
  }
  if(f.themeTouched)tags.push('<meta name="theme-color" content="'+esc(f.themeColor)+'">');
  if(f.language&&f.language!=="en")
    tags.push('<\!-- Set <html lang="'+esc(f.language)+'"> on your page. -->');
  return tags.join("\n");
}
BUILDERS["meta-gen"]=function(body){
  body.innerHTML=
  '<label class="flabel">Page title</label><input type="text" id="title" placeholder="My Awesome Page">'+
  '<label class="flabel">Description</label><textarea id="desc" rows="2" spellcheck="false" style="min-height:64px" placeholder="A short description of the page for search results."></textarea>'+
  '<label class="flabel">Canonical URL</label><input type="text" id="canonical" placeholder="https://example.com/page">'+
  '<label class="flabel">Robots</label><select id="robots"><option value="index, follow" selected>index, follow</option><option value="noindex, follow">noindex, follow</option><option value="index, nofollow">index, nofollow</option><option value="noindex, nofollow">noindex, nofollow</option></select>'+
  '<label class="flabel">Open Graph type</label><select id="ogType"><option value="website" selected>website</option><option value="article">article</option></select>'+
  '<label class="flabel">Open Graph image URL</label><input type="text" id="ogImage" placeholder="https://example.com/og-image.jpg">'+
  '<label class="flabel">Twitter card</label><select id="twitterCard"><option value="summary" selected>summary</option><option value="summary_large_image">summary_large_image</option><option value="none">none</option></select>'+
  '<label class="flabel">Twitter handle</label><input type="text" id="twitterHandle" placeholder="@username">'+
  '<label class="flabel">Theme color</label><input type="color" id="themeColor" value="#ffffff">'+
  '<label class="flabel">Author</label><input type="text" id="author" placeholder="Your name">'+
  '<label class="flabel">Language</label><input type="text" id="language" value="en" placeholder="en">'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate meta tags</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out");
  var themeTouched=false;
  $("#themeColor",body).addEventListener("input",function(){themeTouched=true});
  $("#themeColor",body).addEventListener("change",function(){themeTouched=true});
  $("#run",body).onclick=function(){
    var title=$("#title",body).value.trim(),desc=$("#desc",body).value.trim();
    var canonical=$("#canonical",body).value.trim(),ogImage=$("#ogImage",body).value.trim();
    var handle=$("#twitterHandle",body).value.trim(),card=$("#twitterCard",body).value;
    if(!title){bbErr(body,"Page title is required.");return}
    if(!desc){bbErr(body,"Page description is required.");return}
    if(canonical&&!bbValidHttpsUrl(canonical)){bbErr(body,"Canonical URL must be a valid https:// URL.");return}
    if(ogImage&&!bbValidHttpsUrl(ogImage)){bbErr(body,"Open Graph image URL must be a valid https:// URL.");return}
    if(card!=="none"&&handle&&handle[0]!=="@"){bbErr(body,"Twitter handle must start with @.");return}
    setOut("out",metaBuild({
      title:title,description:desc,robots:$("#robots",body).value,
      author:$("#author",body).value.trim(),canonical:canonical,
      ogType:$("#ogType",body).value,ogImage:ogImage,twitterCard:card,
      twitterHandle:handle,themeColor:$("#themeColor",body).value,
      themeTouched:themeTouched,language:$("#language",body).value.trim()
    }));
    var warnings=[];
    if(title.length>60)warnings.push("Warning: Title is "+title.length+" characters long — search engines may truncate titles over 60 characters.");
    if(desc.length>160)warnings.push("Warning: Description is "+desc.length+" characters long — search engines may truncate descriptions over 160 characters.");
    if(warnings.length){
      $("#st",body).innerHTML='<div class="status show ok">'+warnings.map(esc).join("<br>")+"<br>Meta tags generated ✓</div>";
    }else{
      $("#st",body).innerHTML=statusBox("ok","Meta tags generated ✓");
    }
  };
};

/* ----- 50. GraphQL Formatter ----- */
