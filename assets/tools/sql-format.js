/* developertools.cloud tool builder: sql-format (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function sqlValidate(input){
  var text=String(input||"");
  if(!text.trim())return "Enter a SQL query first — the input is empty.";
  var tooBig=sizeError(text,SIZE_LIMITS.sql,"The SQL input");
  if(tooBig)return tooBig;
  /* Strip strings and comments, then check the statement shape. */
  var stripped="",i=0;
  while(i<text.length){
    var c=text[i],two=text.substr(i,2);
    if(two==="--"){while(i<text.length&&text[i]!=="\n")i++;continue}
    if(two==="/*"){var end=text.indexOf("*/",i+2);
      if(end<0)return "The SQL has an unclosed /* comment.";
      i=end+2;stripped+=" ";continue}
    if(c==="'"||c==='"'||c==="`"){
      var q=c;i++;var closed=false;
      while(i<text.length){
        if(text[i]===q){if(text[i+1]===q){i+=2;continue}i++;closed=true;break}
        i++;
      }
      if(!closed)return "The SQL has an unclosed quoted string or identifier.";
      stripped+=" ? ";continue;
    }
    stripped+=c;i++;
  }
  var depth=0;
  for(var j=0;j<stripped.length;j++){
    if(stripped[j]==="(")depth++;
    else if(stripped[j]===")"){depth--;if(depth<0)return "The SQL has an unmatched closing parenthesis."}
  }
  if(depth>0)return "The SQL has an unclosed parenthesis.";
  var first=/^\s*([A-Za-z]+)/.exec(stripped);
  var starters=["select","insert","update","delete","create","drop","alter","with","replace",
    "truncate","grant","revoke","pragma","explain","vacuum","analyze","analyse","merge","call","values","table"];
  if(!first||starters.indexOf(first[1].toLowerCase())<0)
    return "That does not look like a SQL statement — start with SELECT, INSERT, UPDATE, DELETE, CREATE, or WITH.";
  return null;
}
function sqlFormat(input,dialect){
  /* Real dialect differences: identifier quoting (MySQL backticks,
     SQL Server brackets, double quotes elsewhere) and SQL Server
     TOP n instead of LIMIT n. String literals are never rewritten. */
  var quoteChar=dialect==="mysql"?"`":null;
  input=input.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]|--[^\n]*|\/\*[\s\S]*?\*\//g,function(m){
    if(m.charAt(0)==="'"||m.slice(0,2)==="--"||m.slice(0,2)==="/*")return m;
    var name=m.slice(1,-1).replace(/""/g,'"');
    if(dialect==="mysql")return "`"+name.replace(/`/g,"``")+"`";
    if(dialect==="tsql")return "["+name.replace(/\]/g,"]]")+"]";
    return '"'+name.replace(/"/g,'""')+'"';
  });
  if(dialect==="tsql"){
    var limitMatch=/\blimit\s+(\d+)\s*;?\s*$/i.exec(input);
    if(limitMatch&&!/\btop\s+\d+/i.test(input)){
      input=input.slice(0,limitMatch.index).replace(/\s+$/,"");
      input=input.replace(/^(\s*select\s+)(distinct\s+)?/i,function(_,sel,dist){
        return sel+(dist||"")+"TOP "+limitMatch[1]+" ";
      });
    }
  }
  var literals=[];
  var sql=input.replace(/'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|--[^\n]*|\/\*[\s\S]*?\*\//g,function(m){
    literals.push(m);return "\u0001"+(literals.length-1)+"\u0002"});
  sql=sql.replace(/\s+/g," ").trim();
  var KW=["select","from","where","group by","order by","having","limit","offset","join","left join","right join","inner join","outer join","full join","cross join","on","union all","union","insert into","values","update","set","delete from","create table","returning","and","or","not","is","in","like","between","desc","asc","distinct","as","case","when","then","else","end","exists","null"];
  var DIALECT_KW={
    postgres:["ilike","returning","on conflict","do update","do nothing","fetch first","for update","skip locked","materialized"],
    mysql:["replace into","on duplicate key update","auto_increment","unsigned","engine","show tables","describe","straight_join","sql_calc_found_rows"],
    sqlite:["pragma","without rowid","autoincrement","vacuum","attach","detach","on conflict","replace into"],
    tsql:["top","output","merge into","when matched","when not matched","with (nolock)","option","fetch next","rows only"]
  };
  if(DIALECT_KW[dialect])KW=KW.concat(DIALECT_KW[dialect]);
  KW.slice().sort(function(a,b){return b.length-a.length}).forEach(function(kw){
    var re=new RegExp("\\b"+kw.replace(/ /g,"\\s+")+"\\b","gi"); sql=sql.replace(re,kw.toUpperCase());
  });
  var breaks=["FROM","WHERE","GROUP BY","ORDER BY","HAVING","LIMIT","OFFSET","LEFT JOIN","RIGHT JOIN","INNER JOIN","OUTER JOIN","FULL JOIN","CROSS JOIN","JOIN","UNION ALL","UNION","VALUES","SET","RETURNING"];
  if(dialect==="postgres")breaks.push("ON CONFLICT","FETCH FIRST","FOR UPDATE");
  if(dialect==="mysql")breaks.push("ON DUPLICATE KEY UPDATE");
  if(dialect==="tsql")breaks.push("OUTPUT","FETCH NEXT");
  if(dialect==="sqlite")breaks.push("ON CONFLICT");
  breaks.forEach(function(b){sql=sql.replace(new RegExp("\\s+"+b.replace(/ /g,"\\s+")+"\\b","g"),"\n"+b)});
  sql=sql.replace(/\s+\bAND\b/g,"\n  AND").replace(/\s+\bOR\b/g,"\n  OR");
  sql=sql.replace(/SELECT (TOP \d+) /,"SELECT $1\n  ").replace(/SELECT (?!TOP \d+)/,"SELECT\n  ").replace(/,\s*/g,",\n  ");
  sql=sql.replace(/\n\s*\n/g,"\n");
  sql=sql.replace(/\u0001(\d+)\u0002/g,function(_,idx){return literals[Number(idx)]});
  return sql;
}
BUILDERS["sql-format"]=function(body){
  body.innerHTML='<label class="flabel">SQL query</label><textarea id="in" spellcheck="false">select id, name, email from users where age > 18 and city = \'Cairo\' order by name limit 10</textarea>'+
  '<div class="row"><div><label class="flabel">Dialect</label><select id="dialect"><option value="sql">Standard SQL</option><option value="postgres">PostgreSQL</option><option value="mysql">MySQL</option><option value="sqlite">SQLite</option><option value="tsql">SQL Server</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Format</button></div><div class="shrink"><button class="btn secondary" id="min" type="button">Minify to one line</button></div></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Built-in formatter that lays out the main clauses (SELECT / FROM / WHERE / GROUP BY / ORDER BY…). The dialect selector changes identifier quoting (MySQL backticks, SQL Server brackets, double quotes elsewhere), converts LIMIT to TOP for SQL Server, and changes which keywords are recognised (for example PostgreSQL ILIKE / ON CONFLICT, MySQL ON DUPLICATE KEY UPDATE). Input limit: '+fmtCount(SIZE_LIMITS.sql)+' characters.</p>';
  var DIALECT_LABELS={sql:"Standard SQL",postgres:"PostgreSQL",mysql:"MySQL",sqlite:"SQLite",tsql:"SQL Server"};
  $("#run",body).onclick=function(){
    var err=sqlValidate($("#in").value);
    if(err){setOut("out","");$("#st").innerHTML=statusBox("err",err);return}
    var dialect=$("#dialect").value;
    setOut("out",sqlFormat($("#in").value,dialect));
    $("#st").innerHTML=statusBox("ok","Formatted ✓ ("+(DIALECT_LABELS[dialect]||dialect)+" dialect)");
  };
  $("#min",body).onclick=function(){
    var err=sqlValidate($("#in").value);
    if(err){setOut("out","");$("#st").innerHTML=statusBox("err",err);return}
    setOut("out",$("#in").value.replace(/\s+/g," ").trim());
    $("#st").innerHTML=statusBox("ok","Minified to one line ✓");
  };
};
;
"use strict";
/* ---------- cron ---------- */
