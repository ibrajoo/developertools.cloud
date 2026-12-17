/* developertools.cloud tool builder: http-status (MIT). Loaded on demand; core helpers live in assets/app.js. */
"use strict";
BUILDERS["http-status"]=function(body){
  var HTTP_CODES=[{"c": 100, "n": "Continue", "m": "The server received the request headers and the client should continue sending the body.", "k": 1}, {"c": 101, "n": "Switching Protocols", "m": "The server agrees to switch protocols, e.g. to WebSocket, as requested by the client.", "k": 1}, {"c": 102, "n": "Processing", "m": "The server received the request and is still processing it; no response is ready yet.", "k": 1}, {"c": 103, "n": "Early Hints", "m": "Preliminary headers sent before the final response, so the client can preload resources early.", "k": 1}, {"c": 200, "n": "OK", "m": "The request succeeded.", "k": 2}, {"c": 201, "n": "Created", "m": "The request succeeded and a new resource was created.", "k": 2}, {"c": 202, "n": "Accepted", "m": "The request was accepted for processing, but processing is not complete.", "k": 2}, {"c": 203, "n": "Non-Authoritative Information", "m": "The request succeeded, but the response was modified by a proxy and may differ from the origin server.", "k": 2}, {"c": 204, "n": "No Content", "m": "The request succeeded, but there is no content to return.", "k": 2}, {"c": 205, "n": "Reset Content", "m": "The request succeeded; the client should reset the document view that caused the request.", "k": 2}, {"c": 206, "n": "Partial Content", "m": "The server is returning part of the resource, as requested with a Range header.", "k": 2}, {"c": 207, "n": "Multi-Status", "m": "Multiple independent operations returned their own statuses, e.g. in a WebDAV response.", "k": 2}, {"c": 208, "n": "Already Reported", "m": "The members of a DAV binding were already listed in an earlier part of the response.", "k": 2}, {"c": 226, "n": "IM Used", "m": "The server fulfilled a GET request and the response is a representation of applying instance manipulations to the current instance.", "k": 2}, {"c": 300, "n": "Multiple Choices", "m": "The resource has several representations; the client should choose one.", "k": 3}, {"c": 301, "n": "Moved Permanently", "m": "The resource moved permanently to a new URL; update bookmarks and links.", "k": 3}, {"c": 302, "n": "Found", "m": "The resource is temporarily at a different URL.", "k": 3}, {"c": 303, "n": "See Other", "m": "The response is at another URL; fetch it with a GET request.", "k": 3}, {"c": 304, "n": "Not Modified", "m": "The cached version is still fresh; the server sends no body.", "k": 3}, {"c": 305, "n": "Use Proxy", "m": "Deprecated — the resource must be accessed through the given proxy.", "k": 3}, {"c": 306, "n": "(Unused)", "m": "Reserved and unused — no standard meaning is assigned to this code.", "k": 3}, {"c": 307, "n": "Temporary Redirect", "m": "The resource is temporarily at a different URL; repeat the request with the same method.", "k": 3}, {"c": 308, "n": "Permanent Redirect", "m": "The resource moved permanently to a new URL; repeat the request with the same method.", "k": 3}, {"c": 400, "n": "Bad Request", "m": "The server cannot process the request because it is malformed.", "k": 4}, {"c": 401, "n": "Unauthorized", "m": "Authentication is required; the client must log in first.", "k": 4}, {"c": 402, "n": "Payment Required", "m": "Reserved for future use, e.g. digital payment systems.", "k": 4}, {"c": 403, "n": "Forbidden", "m": "The server understood the request but refuses to authorize it.", "k": 4}, {"c": 404, "n": "Not Found", "m": "The server cannot find the requested resource.", "k": 4}, {"c": 405, "n": "Method Not Allowed", "m": "The resource does not support the HTTP method used, e.g. POST on a read-only URL.", "k": 4}, {"c": 406, "n": "Not Acceptable", "m": "The server cannot produce a response matching the client's Accept headers.", "k": 4}, {"c": 407, "n": "Proxy Authentication Required", "m": "The client must authenticate with the proxy first.", "k": 4}, {"c": 408, "n": "Request Timeout", "m": "The server timed out waiting for the request.", "k": 4}, {"c": 409, "n": "Conflict", "m": "The request conflicts with the current state of the resource.", "k": 4}, {"c": 410, "n": "Gone", "m": "The resource was intentionally removed and will not return.", "k": 4}, {"c": 411, "n": "Length Required", "m": "The request is missing a Content-Length header.", "k": 4}, {"c": 412, "n": "Precondition Failed", "m": "A precondition in the request headers (e.g. If-Match) evaluated to false.", "k": 4}, {"c": 413, "n": "Content Too Large", "m": "The request body is larger than the server is willing to accept.", "k": 4}, {"c": 414, "n": "URI Too Long", "m": "The request URI is longer than the server is willing to interpret.", "k": 4}, {"c": 415, "n": "Unsupported Media Type", "m": "The request body uses a media type the server does not support.", "k": 4}, {"c": 416, "n": "Range Not Satisfiable", "m": "The requested byte range cannot be satisfied.", "k": 4}, {"c": 417, "n": "Expectation Failed", "m": "The server cannot meet the requirements of the Expect header.", "k": 4}, {"c": 418, "n": "I'm a Teapot", "m": "A joke code from RFC 2324 — the server refuses to brew coffee because it is a teapot.", "k": 4}, {"c": 421, "n": "Misdirected Request", "m": "The request was sent to a server that cannot produce a response for it.", "k": 4}, {"c": 422, "n": "Unprocessable Content", "m": "The server understood the request, but its content has semantic errors.", "k": 4}, {"c": 423, "n": "Locked", "m": "The resource is locked.", "k": 4}, {"c": 424, "n": "Failed Dependency", "m": "The request failed because an earlier request it depended on failed.", "k": 4}, {"c": 425, "n": "Too Early", "m": "The server refuses to process a request that might be replayed (Early-Data).", "k": 4}, {"c": 426, "n": "Upgrade Required", "m": "The client must switch to a different protocol, e.g. TLS.", "k": 4}, {"c": 428, "n": "Precondition Required", "m": "The server requires the request to be conditional (e.g. If-Match).", "k": 4}, {"c": 429, "n": "Too Many Requests", "m": "The client sent too many requests in a given time; slow down and retry later.", "k": 4}, {"c": 431, "n": "Request Header Fields Too Large", "m": "The request headers are too large to process.", "k": 4}, {"c": 451, "n": "Unavailable For Legal Reasons", "m": "The resource is unavailable for legal reasons, e.g. a court order or censorship.", "k": 4}, {"c": 500, "n": "Internal Server Error", "m": "The server hit an unexpected condition and could not complete the request.", "k": 5}, {"c": 501, "n": "Not Implemented", "m": "The server does not support the functionality required to fulfil the request.", "k": 5}, {"c": 502, "n": "Bad Gateway", "m": "The server received an invalid response from an upstream server.", "k": 5}, {"c": 503, "n": "Service Unavailable", "m": "The server is temporarily unable to handle the request, e.g. overloaded or in maintenance.", "k": 5}, {"c": 504, "n": "Gateway Timeout", "m": "An upstream server did not respond in time.", "k": 5}, {"c": 505, "n": "HTTP Version Not Supported", "m": "The server does not support the HTTP version used in the request.", "k": 5}, {"c": 506, "n": "Variant Also Negotiates", "m": "The server has an internal configuration error in content negotiation.", "k": 5}, {"c": 507, "n": "Insufficient Storage", "m": "The server cannot store the representation needed to complete the request.", "k": 5}, {"c": 508, "n": "Loop Detected", "m": "The server detected an infinite loop while processing the request.", "k": 5}, {"c": 511, "n": "Network Authentication Required", "m": "The client must authenticate to gain network access, e.g. a captive portal.", "k": 5}];
  body.innerHTML='<label class="flabel">Search</label>'+
  '<input type="search" id="q" placeholder="Search codes, names, or meanings… (e.g. 404, not found, redirect)" '+
  'style="width:100%;padding:9px 12px;border:1px solid var(--border-strong);border-radius:9px;background:var(--bg);color:var(--text);font-size:.95rem" />'+
  '<div class="chips" id="filters" role="group" aria-label="Status code classes" style="margin-top:12px"></div>'+
  '<p id="count" style="color:var(--muted)"></p>'+
  '<table class="data"><thead><tr><th>Code</th><th>Name</th><th>Meaning</th><th>Copy</th></tr></thead><tbody id="rows"></tbody></table>'+
  '<p class="noresults hidden" id="noResults">No status codes match your search.</p>';
  var FILTERS=[[0,"All"],[1,"1xx Informational"],[2,"2xx Success"],[3,"3xx Redirection"],[4,"4xx Client Error"],[5,"5xx Server Error"]];
  var active=0;
  var fbox=$("#filters",body);
  FILTERS.forEach(function(f){
    var n=f[0]===0?HTTP_CODES.length:HTTP_CODES.filter(function(c){return c.k===f[0]}).length;
    var b=document.createElement("button");
    b.className="chip";b.type="button";
    b.textContent=f[1]+" ("+n+")";
    b.setAttribute("aria-pressed",f[0]===active?"true":"false");
    b.onclick=function(){
      active=f[0];
      Array.prototype.forEach.call(fbox.children,function(x,idx){
        x.setAttribute("aria-pressed",FILTERS[idx][0]===active?"true":"false");
      });
      render();
    };
    fbox.appendChild(b);
  });
  function tint(k){
    if(k===2)return"background:var(--ok-soft)";
    if(k===3)return"background:var(--warn-soft)";
    if(k===4||k===5)return"background:var(--danger-soft)";
    return"";
  }
  function render(){
    var q=$("#q",body).value.trim().toLowerCase();
    var list=HTTP_CODES.filter(function(c){
      if(active!==0&&c.k!==active)return false;
      if(!q)return true;
      return String(c.c).indexOf(q)>-1||c.n.toLowerCase().indexOf(q)>-1||c.m.toLowerCase().indexOf(q)>-1;
    });
    $("#count",body).textContent="Showing "+list.length+" of "+HTTP_CODES.length+" codes";
    $("#noResults",body).classList.toggle("hidden",list.length>0);
    var html="";
    list.forEach(function(c){
      html+='<tr style="'+tint(c.k)+'"><td class="mono"><strong>'+c.c+'</strong></td><td>'+esc(c.n)+'</td><td>'+esc(c.m)+'</td>'+
      '<td><button class="btn secondary" type="button" data-copy="'+esc(c.c+" "+c.n)+'" aria-label="Copy '+esc(c.c+" "+c.n)+'" style="padding:4px 12px;min-height:2.75rem">Copy</button></td></tr>';
    });
    $("#rows",body).innerHTML=html;
    Array.prototype.forEach.call($("#rows",body).querySelectorAll("[data-copy]"),function(btn){
      btn.onclick=function(){copyText(btn.getAttribute("data-copy"),btn)};
    });
  }
  $("#q",body).addEventListener("input",debounce(render,150));
  render();
};

/* ----- 66. URL Parser ----- */
