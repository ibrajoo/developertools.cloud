/* developertools.cloud tool builder: json-schema-validate (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
function baSchemaFormats(){
  function isRealDate(s){
    var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(!m)return false;
    var y=+m[1],mo=+m[2],d=+m[3];
    var dt=new Date(Date.UTC(y,mo-1,d));
    return dt.getUTCFullYear()===y&&dt.getUTCMonth()===mo-1&&dt.getUTCDate()===d;
  }
  function isTime(s){
    return /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/.test(s);
  }
  return {
    email:function(s){return s.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)},
    uri:function(s){
      if(/\s/.test(s))return false;
      try{var u=new URL(s);return !!u.protocol}catch(e){return false}
    },
    date:isRealDate,
    time:isTime,
    "date-time":function(s){
      var m=/^(\d{4}-\d{2}-\d{2})[Tt ](.+)$/.exec(s);
      return !!m&&isRealDate(m[1])&&isTime(m[2]);
    },
    ipv4:function(s){
      var parts=s.split(".");if(parts.length!==4)return false;
      return parts.every(function(p){return /^\d{1,3}$/.test(p)&&+p<=255&&String(+p)===p});
    },
    ipv6:function(s){
      try{new URL("http://["+s+"]");return s.indexOf(":")>-1}catch(e){return false}
    },
    hostname:function(s){
      return s.length<=253&&/^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)*$/.test(s);
    },
    uuid:/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/,
    regex:function(s){try{new RegExp(s);return true}catch(e){return false}}
  };
}
/* Hand-rolled JSON Schema draft-07 validator (ordinary JS, no code generation).
   Error messages follow the Ajv wording for the common keywords. */
function baDeepEqual(a,b){
  if(a===b)return true;
  if(a===null||b===null||typeof a!=="object"||typeof b!=="object")return false;
  if(Array.isArray(a)!==Array.isArray(b))return false;
  var ka=Object.keys(a),kb=Object.keys(b);
  if(ka.length!==kb.length)return false;
  return ka.every(function(k){
    return Object.prototype.hasOwnProperty.call(b,k)&&baDeepEqual(a[k],b[k]);
  });
}
function baResolveRef(ref,root){
  if(ref==="#")return root;
  if(ref.indexOf("#/")!==0)return undefined;
  var parts=ref.slice(2).split("/").map(function(p){
    return decodeURIComponent(p.replace(/~1/g,"/").replace(/~0/g,"~"));
  });
  var cur=root;
  for(var i=0;i<parts.length;i++){
    if(cur===null||typeof cur!=="object"||!(parts[i] in cur))return undefined;
    cur=cur[parts[i]];
  }
  return cur;
}
function baCheckSchema(schema,root,depth){
  depth=depth||0;
  if(depth>200)throw new Error("schema is nested too deeply");
  if(typeof schema==="boolean")return;
  if(schema===null||typeof schema!=="object"||Array.isArray(schema)){
    throw new Error("schema must be an object or boolean");
  }
  var types=["string","number","integer","boolean","object","array","null"];
  if(schema.type!==undefined){
    var list=Array.isArray(schema.type)?schema.type:[schema.type];
    if(!list.length||list.some(function(t){return types.indexOf(t)===-1})){
      throw new Error('unknown type "'+schema.type+'"');
    }
  }
  ["minLength","maxLength","minItems","maxItems","minProperties","maxProperties"].forEach(function(k){
    if(schema[k]!==undefined&&(!Number.isInteger(schema[k])||schema[k]<0)){
      throw new Error('"'+k+'" must be a non-negative integer');
    }
  });
  ["minimum","maximum","exclusiveMinimum","exclusiveMaximum"].forEach(function(k){
    if(schema[k]!==undefined&&typeof schema[k]!=="number"){
      throw new Error('"'+k+'" must be a number');
    }
  });
  if(schema.multipleOf!==undefined&&(typeof schema.multipleOf!=="number"||schema.multipleOf<=0)){
    throw new Error('"multipleOf" must be a number greater than 0');
  }
  if(schema.pattern!==undefined){
    try{new RegExp(schema.pattern)}catch(e){throw new Error('invalid "pattern": '+e.message)}
  }
  if(schema.required!==undefined&&
     (!Array.isArray(schema.required)||schema.required.some(function(x){return typeof x!=="string"}))){
    throw new Error('"required" must be an array of strings');
  }
  if(schema.enum!==undefined&&(!Array.isArray(schema.enum)||!schema.enum.length)){
    throw new Error('"enum" must be a non-empty array');
  }
  if(schema.$ref!==undefined){
    if(typeof schema.$ref!=="string"||baResolveRef(schema.$ref,root)===undefined){
      throw new Error('can\'t resolve reference "'+schema.$ref+'"');
    }
  }
  ["properties","patternProperties","definitions","$defs"].forEach(function(k){
    if(schema[k]!==undefined){
      if(schema[k]===null||typeof schema[k]!=="object"||Array.isArray(schema[k])){
        throw new Error('"'+k+'" must be an object');
      }
      Object.keys(schema[k]).forEach(function(key){
        if(k==="patternProperties"){
          try{new RegExp(key)}catch(e){throw new Error('invalid "patternProperties" pattern: '+e.message)}
        }
        baCheckSchema(schema[k][key],root,depth+1);
      });
    }
  });
  ["additionalProperties","additionalItems","not","if","then","else","contains","propertyNames"].forEach(function(k){
    if(schema[k]!==undefined&&typeof schema[k]!=="boolean")baCheckSchema(schema[k],root,depth+1);
  });
  if(schema.items!==undefined){
    if(Array.isArray(schema.items))schema.items.forEach(function(s){baCheckSchema(s,root,depth+1)});
    else baCheckSchema(schema.items,root,depth+1);
  }
  ["allOf","anyOf","oneOf"].forEach(function(k){
    if(schema[k]!==undefined){
      if(!Array.isArray(schema[k])||!schema[k].length)throw new Error('"'+k+'" must be a non-empty array of schemas');
      schema[k].forEach(function(s){baCheckSchema(s,root,depth+1)});
    }
  });
  if(schema.dependencies!==undefined&&schema.dependencies!==null&&typeof schema.dependencies==="object"){
    Object.keys(schema.dependencies).forEach(function(k){
      var dep=schema.dependencies[k];
      if(!Array.isArray(dep))baCheckSchema(dep,root,depth+1);
    });
  }
}
function baValidate(schema,data,path,root,formats,depth){
  depth=depth||0;
  var errors=[];
  function add(keyword,message){errors.push({instancePath:path,keyword:keyword,message:message})}
  if(depth>5000){add("$ref","schema reference is circular");return errors}
  if(schema===true)return errors;
  if(schema===false){add("false schema","boolean schema is false");return errors}
  if(schema.$ref!==undefined){
    var target=baResolveRef(schema.$ref,root);
    if(target!==undefined)errors=errors.concat(baValidate(target,data,path,root,formats,depth+1));
  }
  function typeMatches(t){
    if(t==="integer")return typeof data==="number"&&Number.isInteger(data);
    if(t==="number")return typeof data==="number";
    if(t==="object")return data!==null&&typeof data==="object"&&!Array.isArray(data);
    if(t==="array")return Array.isArray(data);
    if(t==="null")return data===null;
    return typeof data===t;
  }
  if(schema.type!==undefined){
    var typeList=Array.isArray(schema.type)?schema.type:[schema.type];
    if(!typeList.some(typeMatches))add("type","must be "+typeList.join(","));
  }
  if(schema.enum!==undefined&&!schema.enum.some(function(v){return baDeepEqual(v,data)})){
    add("enum","must be equal to one of the allowed values");
  }
  if(schema.const!==undefined&&!baDeepEqual(schema.const,data)){
    add("const","must be equal to constant");
  }
  if(typeof data==="number"){
    if(schema.minimum!==undefined&&data<schema.minimum)add("minimum","must be >= "+schema.minimum);
    if(schema.maximum!==undefined&&data>schema.maximum)add("maximum","must be <= "+schema.maximum);
    if(schema.exclusiveMinimum!==undefined){
      if(typeof schema.exclusiveMinimum==="number"){
        if(data<=schema.exclusiveMinimum)add("exclusiveMinimum","must be > "+schema.exclusiveMinimum);
      }else if(schema.exclusiveMinimum===true&&schema.minimum!==undefined&&data<=schema.minimum){
        add("exclusiveMinimum","must be > "+schema.minimum);
      }
    }
    if(schema.exclusiveMaximum!==undefined){
      if(typeof schema.exclusiveMaximum==="number"){
        if(data>=schema.exclusiveMaximum)add("exclusiveMaximum","must be < "+schema.exclusiveMaximum);
      }else if(schema.exclusiveMaximum===true&&schema.maximum!==undefined&&data>=schema.maximum){
        add("exclusiveMaximum","must be < "+schema.maximum);
      }
    }
    if(schema.multipleOf!==undefined){
      var q=data/schema.multipleOf;
      if(Math.abs(q-Math.round(q))>1e-9)add("multipleOf","must be multiple of "+schema.multipleOf);
    }
  }
  if(typeof data==="string"){
    var len=Array.from(data).length;
    if(schema.minLength!==undefined&&len<schema.minLength){
      add("minLength","must NOT have fewer than "+schema.minLength+" characters");
    }
    if(schema.maxLength!==undefined&&len>schema.maxLength){
      add("maxLength","must NOT have more than "+schema.maxLength+" characters");
    }
    if(schema.pattern!==undefined&&!(new RegExp(schema.pattern)).test(data)){
      add("pattern",'must match pattern "'+schema.pattern+'"');
    }
    if(schema.format!==undefined&&formats[schema.format]){
      var check=formats[schema.format];
      var ok=typeof check==="function"?check(data):check.test(data);
      if(!ok)add("format",'must match format "'+schema.format+'"');
    }
  }
  if(Array.isArray(data)){
    if(schema.minItems!==undefined&&data.length<schema.minItems){
      add("minItems","must NOT have fewer than "+schema.minItems+" items");
    }
    if(schema.maxItems!==undefined&&data.length>schema.maxItems){
      add("maxItems","must NOT have more than "+schema.maxItems+" items");
    }
    if(schema.uniqueItems){
      outer:
      for(var i=0;i<data.length;i++){
        for(var j=i+1;j<data.length;j++){
          if(baDeepEqual(data[i],data[j])){
            add("uniqueItems","must NOT have duplicate items (items ## "+j+" and "+i+" are identical)");
            break outer;
          }
        }
      }
    }
    if(schema.items!==undefined){
      if(Array.isArray(schema.items)){
        schema.items.forEach(function(sub,idx){
          if(idx<data.length)errors=errors.concat(baValidate(sub,data[idx],path+"/"+idx,root,formats,depth+1));
        });
        if(data.length>schema.items.length&&schema.additionalItems!==undefined){
          if(schema.additionalItems===false)add("additionalItems","must NOT have more than "+schema.items.length+" items");
          else{
            for(var ai=schema.items.length;ai<data.length;ai++){
              errors=errors.concat(baValidate(schema.additionalItems,data[ai],path+"/"+ai,root,formats,depth+1));
            }
          }
        }
      }else{
        data.forEach(function(item,idx){
          errors=errors.concat(baValidate(schema.items,item,path+"/"+idx,root,formats,depth+1));
        });
      }
    }
    if(schema.contains!==undefined){
      var anyValid=data.some(function(item){
        return baValidate(schema.contains,item,path,root,formats,depth+1).length===0;
      });
      if(!anyValid)add("contains","must contain at least one valid item");
    }
  }
  if(data!==null&&typeof data==="object"&&!Array.isArray(data)){
    var keys=Object.keys(data);
    function escPointer(k){return k.replace(/~/g,"~0").replace(/\//g,"~1")}
    if(schema.properties){
      Object.keys(schema.properties).forEach(function(k){
        if(k in data){
          errors=errors.concat(baValidate(schema.properties[k],data[k],path+"/"+escPointer(k),root,formats,depth+1));
        }
      });
    }
    var patternKeys=[];
    if(schema.patternProperties){
      Object.keys(schema.patternProperties).forEach(function(pattern){
        var re=new RegExp(pattern);
        keys.forEach(function(k){
          if(re.test(k)){
            patternKeys.push(k);
            errors=errors.concat(baValidate(schema.patternProperties[pattern],data[k],path+"/"+escPointer(k),root,formats,depth+1));
          }
        });
      });
    }
    if(schema.required){
      schema.required.forEach(function(k){
        if(!(k in data))add("required","must have required property '"+k+"'");
      });
    }
    if(schema.additionalProperties!==undefined){
      var additional=keys.filter(function(k){
        return !(schema.properties&&k in schema.properties)&&patternKeys.indexOf(k)===-1;
      });
      if(schema.additionalProperties===false){
        if(additional.length)add("additionalProperties","must NOT have additional properties");
      }else if(typeof schema.additionalProperties==="object"){
        additional.forEach(function(k){
          errors=errors.concat(baValidate(schema.additionalProperties,data[k],path+"/"+escPointer(k),root,formats,depth+1));
        });
      }
    }
    if(schema.minProperties!==undefined&&keys.length<schema.minProperties){
      add("minProperties","must NOT have fewer than "+schema.minProperties+" properties");
    }
    if(schema.maxProperties!==undefined&&keys.length>schema.maxProperties){
      add("maxProperties","must NOT have more than "+schema.maxProperties+" properties");
    }
    if(schema.propertyNames!==undefined){
      keys.forEach(function(k){
        if(baValidate(schema.propertyNames,k,path,root,formats,depth+1).length){
          add("propertyNames",'property name "'+k+'" is invalid');
        }
      });
    }
    if(schema.dependencies){
      Object.keys(schema.dependencies).forEach(function(k){
        if(!(k in data))return;
        var dep=schema.dependencies[k];
        if(Array.isArray(dep)){
          dep.forEach(function(needed){
            if(!(needed in data))add("dependencies","must have property '"+needed+"' when property '"+k+"' is present");
          });
        }else{
          errors=errors.concat(baValidate(dep,data,path,root,formats,depth+1));
        }
      });
    }
  }
  if(schema.allOf){
    schema.allOf.forEach(function(sub){
      errors=errors.concat(baValidate(sub,data,path,root,formats,depth+1));
    });
  }
  if(schema.anyOf){
    var anyOk=schema.anyOf.some(function(sub){
      return baValidate(sub,data,path,root,formats,depth+1).length===0;
    });
    if(!anyOk)add("anyOf","must match a schema in anyOf");
  }
  if(schema.oneOf){
    var matches=schema.oneOf.filter(function(sub){
      return baValidate(sub,data,path,root,formats,depth+1).length===0;
    }).length;
    if(matches!==1)add("oneOf","must match exactly one schema in oneOf");
  }
  if(schema.not!==undefined){
    if(baValidate(schema.not,data,path,root,formats,depth+1).length===0){
      add("not",'must NOT be valid against schema in "not"');
    }
  }
  if(schema.if!==undefined){
    var ifOk=baValidate(schema.if,data,path,root,formats,depth+1).length===0;
    if(ifOk&&schema.then!==undefined){
      errors=errors.concat(baValidate(schema.then,data,path,root,formats,depth+1));
    }
    if(!ifOk&&schema.else!==undefined){
      errors=errors.concat(baValidate(schema.else,data,path,root,formats,depth+1));
    }
  }
  return errors;
}
BUILDERS["json-schema-validate"]=function(body){
  var exampleSchema='{"$schema":"http://json-schema.org/draft-07/schema#","type":"object","properties":{"name":{"type":"string","minLength":1},"age":{"type":"integer","minimum":0,"maximum":150},"email":{"type":"string","format":"email"}},"required":["name","age"],"additionalProperties":false}';
  var exampleData='{"name":"Ada","age":36,"email":"ada@example.com"}';
  body.innerHTML=
   '<label class="flabel">JSON Schema</label><textarea id="schema" spellcheck="false">'+esc(exampleSchema)+"</textarea>"+
   '<label class="flabel">JSON data to validate</label><textarea id="in" spellcheck="false">'+esc(exampleData)+"</textarea>"+
   '<div class="btnrow"><button class="btn" id="run" type="button">Validate</button>'+
   '<button class="btn secondary" id="cp" type="button">Copy result</button>'+
   '<button class="btn secondary" id="example" type="button">Load example</button></div>'+
   '<div id="st"></div>'+outPre("out");
  baNote(body,'Lightweight built-in validator (not Ajv). Supports JSON Schema draft-07 only. Formats checked: email, uri, date, time, date-time, ipv4, ipv6, hostname, uuid, regex. Remote "$ref" URLs are not fetched — only local "#/…" references work.');
  $("#example",body).onclick=function(){
    $("#schema",body).value=exampleSchema;
    $("#in",body).value=exampleData;
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#run",body).onclick=function(){
    var schemaText=$("#schema",body).value,dataText=$("#in",body).value;
    if(!schemaText.trim()){baErr(body,"Enter a JSON Schema first — the schema is empty.");return}
    if(!dataText.trim()){baErr(body,"Enter JSON data first — the data is empty.");return}
    if(schemaText.length>1000000||dataText.length>1000000){
      baErr(body,"Input is too large — the maximum is 1,000,000 characters.");return;
    }
    var sr=parseJsonErr(schemaText);
    if(!sr.ok){baErr(body,baJsonMsg("Invalid JSON Schema: ",sr));return}
    var schema=sr.value;
    if(schema===null||typeof schema!=="object"||Array.isArray(schema)){
      baErr(body,"Invalid JSON Schema: the schema must be a JSON object.");return;
    }
    if(schema.$schema!==undefined&&
       schema.$schema!=="http://json-schema.org/draft-07/schema#"&&
       schema.$schema!=="https://json-schema.org/draft-07/schema#"){
      baErr(body,'Unsupported JSON Schema draft — only draft-07 is supported. Remove "$schema" or set it to the draft-07 URI.');return;
    }
    var remoteRef=false;
    (function scan(x){
      if(remoteRef||x===null||typeof x!=="object")return;
      if(Array.isArray(x)){x.forEach(scan);return}
      Object.keys(x).forEach(function(k){
        if(k==="$ref"&&typeof x[k]==="string"&&/^https?:\/\//i.test(x[k]))remoteRef=true;
        else scan(x[k]);
      });
    })(schema);
    if(remoteRef){
      baErr(body,'Remote "$ref" is not supported — only local references like "#/definitions/…" work. All validation runs in your browser and nothing is fetched.');return;
    }
    var dr=parseJsonErr(dataText);
    if(!dr.ok){baErr(body,baJsonMsg("Invalid JSON data: ",dr));return}
    try{baCheckSchema(schema,schema)}
    catch(e){baErr(body,"Invalid JSON Schema: "+e.message);return}
    var validationErrors=baValidate(schema,dr.value,"",schema,baSchemaFormats());
    if(validationErrors.length===0){
      setOut("out","Valid ✓\nThe data matches the schema.");
      $("#st",body).innerHTML=statusBox("ok","Valid ✓ — the data matches the schema.");
    }else{
      var errors=validationErrors;
      var lines=errors.slice(0,50).map(function(e){
        return (e.instancePath||"(root)")+": "+e.message+" ["+e.keyword+"]";
      });
      if(errors.length>50)lines.push("… and "+(errors.length-50)+" more error(s).");
      setOut("out",lines.join("\n"));
      $("#st",body).innerHTML=statusBox("err","Invalid — "+errors.length+" error(s) found.");
    }
  };
};

/* ----- 54. JSON to TypeScript ----- */
