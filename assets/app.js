/**
 * marked v12.0.2 - a markdown parser
 * Copyright (c) 2011-2024, Christopher Jeffrey. (MIT Licensed)
 * https://github.com/markedjs/marked
 */
!function(e,t){"object"==typeof exports&&"undefined"!=typeof module?t(exports):"function"==typeof define&&define.amd?define(["exports"],t):t((e="undefined"!=typeof globalThis?globalThis:e||self).marked={})}(this,(function(e){"use strict";function t(){return{async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null}}function n(t){e.defaults=t}e.defaults={async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null};const s=/[&<>"']/,r=new RegExp(s.source,"g"),i=/[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,l=new RegExp(i.source,"g"),o={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"},a=e=>o[e];function c(e,t){if(t){if(s.test(e))return e.replace(r,a)}else if(i.test(e))return e.replace(l,a);return e}const h=/&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/gi;function p(e){return e.replace(h,((e,t)=>"colon"===(t=t.toLowerCase())?":":"#"===t.charAt(0)?"x"===t.charAt(1)?String.fromCharCode(parseInt(t.substring(2),16)):String.fromCharCode(+t.substring(1)):""))}const u=/(^|[^\[])\^/g;function k(e,t){let n="string"==typeof e?e:e.source;t=t||"";const s={replace:(e,t)=>{let r="string"==typeof t?t:t.source;return r=r.replace(u,"$1"),n=n.replace(e,r),s},getRegex:()=>new RegExp(n,t)};return s}function g(e){try{e=encodeURI(e).replace(/%25/g,"%")}catch(e){return null}return e}const f={exec:()=>null};function d(e,t){const n=e.replace(/\|/g,((e,t,n)=>{let s=!1,r=t;for(;--r>=0&&"\\"===n[r];)s=!s;return s?"|":" |"})).split(/ \|/);let s=0;if(n[0].trim()||n.shift(),n.length>0&&!n[n.length-1].trim()&&n.pop(),t)if(n.length>t)n.splice(t);else for(;n.length<t;)n.push("");for(;s<n.length;s++)n[s]=n[s].trim().replace(/\\\|/g,"|");return n}function x(e,t,n){const s=e.length;if(0===s)return"";let r=0;for(;r<s;){const i=e.charAt(s-r-1);if(i!==t||n){if(i===t||!n)break;r++}else r++}return e.slice(0,s-r)}function b(e,t,n,s){const r=t.href,i=t.title?c(t.title):null,l=e[1].replace(/\\([\[\]])/g,"$1");if("!"!==e[0].charAt(0)){s.state.inLink=!0;const e={type:"link",raw:n,href:r,title:i,text:l,tokens:s.inlineTokens(l)};return s.state.inLink=!1,e}return{type:"image",raw:n,href:r,title:i,text:c(l)}}class w{options;rules;lexer;constructor(t){this.options=t||e.defaults}space(e){const t=this.rules.block.newline.exec(e);if(t&&t[0].length>0)return{type:"space",raw:t[0]}}code(e){const t=this.rules.block.code.exec(e);if(t){const e=t[0].replace(/^ {1,4}/gm,"");return{type:"code",raw:t[0],codeBlockStyle:"indented",text:this.options.pedantic?e:x(e,"\n")}}}fences(e){const t=this.rules.block.fences.exec(e);if(t){const e=t[0],n=function(e,t){const n=e.match(/^(\s+)(?:```)/);if(null===n)return t;const s=n[1];return t.split("\n").map((e=>{const t=e.match(/^\s+/);if(null===t)return e;const[n]=t;return n.length>=s.length?e.slice(s.length):e})).join("\n")}(e,t[3]||"");return{type:"code",raw:e,lang:t[2]?t[2].trim().replace(this.rules.inline.anyPunctuation,"$1"):t[2],text:n}}}heading(e){const t=this.rules.block.heading.exec(e);if(t){let e=t[2].trim();if(/#$/.test(e)){const t=x(e,"#");this.options.pedantic?e=t.trim():t&&!/ $/.test(t)||(e=t.trim())}return{type:"heading",raw:t[0],depth:t[1].length,text:e,tokens:this.lexer.inline(e)}}}hr(e){const t=this.rules.block.hr.exec(e);if(t)return{type:"hr",raw:t[0]}}blockquote(e){const t=this.rules.block.blockquote.exec(e);if(t){let e=t[0].replace(/\n {0,3}((?:=+|-+) *)(?=\n|$)/g,"\n    $1");e=x(e.replace(/^ *>[ \t]?/gm,""),"\n");const n=this.lexer.state.top;this.lexer.state.top=!0;const s=this.lexer.blockTokens(e);return this.lexer.state.top=n,{type:"blockquote",raw:t[0],tokens:s,text:e}}}list(e){let t=this.rules.block.list.exec(e);if(t){let n=t[1].trim();const s=n.length>1,r={type:"list",raw:"",ordered:s,start:s?+n.slice(0,-1):"",loose:!1,items:[]};n=s?`\\d{1,9}\\${n.slice(-1)}`:`\\${n}`,this.options.pedantic&&(n=s?n:"[*+-]");const i=new RegExp(`^( {0,3}${n})((?:[\t ][^\\n]*)?(?:\\n|$))`);let l="",o="",a=!1;for(;e;){let n=!1;if(!(t=i.exec(e)))break;if(this.rules.block.hr.test(e))break;l=t[0],e=e.substring(l.length);let s=t[2].split("\n",1)[0].replace(/^\t+/,(e=>" ".repeat(3*e.length))),c=e.split("\n",1)[0],h=0;this.options.pedantic?(h=2,o=s.trimStart()):(h=t[2].search(/[^ ]/),h=h>4?1:h,o=s.slice(h),h+=t[1].length);let p=!1;if(!s&&/^ *$/.test(c)&&(l+=c+"\n",e=e.substring(c.length+1),n=!0),!n){const t=new RegExp(`^ {0,${Math.min(3,h-1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ \t][^\\n]*)?(?:\\n|$))`),n=new RegExp(`^ {0,${Math.min(3,h-1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),r=new RegExp(`^ {0,${Math.min(3,h-1)}}(?:\`\`\`|~~~)`),i=new RegExp(`^ {0,${Math.min(3,h-1)}}#`);for(;e;){const a=e.split("\n",1)[0];if(c=a,this.options.pedantic&&(c=c.replace(/^ {1,4}(?=( {4})*[^ ])/g,"  ")),r.test(c))break;if(i.test(c))break;if(t.test(c))break;if(n.test(e))break;if(c.search(/[^ ]/)>=h||!c.trim())o+="\n"+c.slice(h);else{if(p)break;if(s.search(/[^ ]/)>=4)break;if(r.test(s))break;if(i.test(s))break;if(n.test(s))break;o+="\n"+c}p||c.trim()||(p=!0),l+=a+"\n",e=e.substring(a.length+1),s=c.slice(h)}}r.loose||(a?r.loose=!0:/\n *\n *$/.test(l)&&(a=!0));let u,k=null;this.options.gfm&&(k=/^\[[ xX]\] /.exec(o),k&&(u="[ ] "!==k[0],o=o.replace(/^\[[ xX]\] +/,""))),r.items.push({type:"list_item",raw:l,task:!!k,checked:u,loose:!1,text:o,tokens:[]}),r.raw+=l}r.items[r.items.length-1].raw=l.trimEnd(),r.items[r.items.length-1].text=o.trimEnd(),r.raw=r.raw.trimEnd();for(let e=0;e<r.items.length;e++)if(this.lexer.state.top=!1,r.items[e].tokens=this.lexer.blockTokens(r.items[e].text,[]),!r.loose){const t=r.items[e].tokens.filter((e=>"space"===e.type)),n=t.length>0&&t.some((e=>/\n.*\n/.test(e.raw)));r.loose=n}if(r.loose)for(let e=0;e<r.items.length;e++)r.items[e].loose=!0;return r}}html(e){const t=this.rules.block.html.exec(e);if(t){return{type:"html",block:!0,raw:t[0],pre:"pre"===t[1]||"script"===t[1]||"style"===t[1],text:t[0]}}}def(e){const t=this.rules.block.def.exec(e);if(t){const e=t[1].toLowerCase().replace(/\s+/g," "),n=t[2]?t[2].replace(/^<(.*)>$/,"$1").replace(this.rules.inline.anyPunctuation,"$1"):"",s=t[3]?t[3].substring(1,t[3].length-1).replace(this.rules.inline.anyPunctuation,"$1"):t[3];return{type:"def",tag:e,raw:t[0],href:n,title:s}}}table(e){const t=this.rules.block.table.exec(e);if(!t)return;if(!/[:|]/.test(t[2]))return;const n=d(t[1]),s=t[2].replace(/^\||\| *$/g,"").split("|"),r=t[3]&&t[3].trim()?t[3].replace(/\n[ \t]*$/,"").split("\n"):[],i={type:"table",raw:t[0],header:[],align:[],rows:[]};if(n.length===s.length){for(const e of s)/^ *-+: *$/.test(e)?i.align.push("right"):/^ *:-+: *$/.test(e)?i.align.push("center"):/^ *:-+ *$/.test(e)?i.align.push("left"):i.align.push(null);for(const e of n)i.header.push({text:e,tokens:this.lexer.inline(e)});for(const e of r)i.rows.push(d(e,i.header.length).map((e=>({text:e,tokens:this.lexer.inline(e)}))));return i}}lheading(e){const t=this.rules.block.lheading.exec(e);if(t)return{type:"heading",raw:t[0],depth:"="===t[2].charAt(0)?1:2,text:t[1],tokens:this.lexer.inline(t[1])}}paragraph(e){const t=this.rules.block.paragraph.exec(e);if(t){const e="\n"===t[1].charAt(t[1].length-1)?t[1].slice(0,-1):t[1];return{type:"paragraph",raw:t[0],text:e,tokens:this.lexer.inline(e)}}}text(e){const t=this.rules.block.text.exec(e);if(t)return{type:"text",raw:t[0],text:t[0],tokens:this.lexer.inline(t[0])}}escape(e){const t=this.rules.inline.escape.exec(e);if(t)return{type:"escape",raw:t[0],text:c(t[1])}}tag(e){const t=this.rules.inline.tag.exec(e);if(t)return!this.lexer.state.inLink&&/^<a /i.test(t[0])?this.lexer.state.inLink=!0:this.lexer.state.inLink&&/^<\/a>/i.test(t[0])&&(this.lexer.state.inLink=!1),!this.lexer.state.inRawBlock&&/^<(pre|code|kbd|script)(\s|>)/i.test(t[0])?this.lexer.state.inRawBlock=!0:this.lexer.state.inRawBlock&&/^<\/(pre|code|kbd|script)(\s|>)/i.test(t[0])&&(this.lexer.state.inRawBlock=!1),{type:"html",raw:t[0],inLink:this.lexer.state.inLink,inRawBlock:this.lexer.state.inRawBlock,block:!1,text:t[0]}}link(e){const t=this.rules.inline.link.exec(e);if(t){const e=t[2].trim();if(!this.options.pedantic&&/^</.test(e)){if(!/>$/.test(e))return;const t=x(e.slice(0,-1),"\\");if((e.length-t.length)%2==0)return}else{const e=function(e,t){if(-1===e.indexOf(t[1]))return-1;let n=0;for(let s=0;s<e.length;s++)if("\\"===e[s])s++;else if(e[s]===t[0])n++;else if(e[s]===t[1]&&(n--,n<0))return s;return-1}(t[2],"()");if(e>-1){const n=(0===t[0].indexOf("!")?5:4)+t[1].length+e;t[2]=t[2].substring(0,e),t[0]=t[0].substring(0,n).trim(),t[3]=""}}let n=t[2],s="";if(this.options.pedantic){const e=/^([^'"]*[^\s])\s+(['"])(.*)\2/.exec(n);e&&(n=e[1],s=e[3])}else s=t[3]?t[3].slice(1,-1):"";return n=n.trim(),/^</.test(n)&&(n=this.options.pedantic&&!/>$/.test(e)?n.slice(1):n.slice(1,-1)),b(t,{href:n?n.replace(this.rules.inline.anyPunctuation,"$1"):n,title:s?s.replace(this.rules.inline.anyPunctuation,"$1"):s},t[0],this.lexer)}}reflink(e,t){let n;if((n=this.rules.inline.reflink.exec(e))||(n=this.rules.inline.nolink.exec(e))){const e=t[(n[2]||n[1]).replace(/\s+/g," ").toLowerCase()];if(!e){const e=n[0].charAt(0);return{type:"text",raw:e,text:e}}return b(n,e,n[0],this.lexer)}}emStrong(e,t,n=""){let s=this.rules.inline.emStrongLDelim.exec(e);if(!s)return;if(s[3]&&n.match(/[\p{L}\p{N}]/u))return;if(!(s[1]||s[2]||"")||!n||this.rules.inline.punctuation.exec(n)){const n=[...s[0]].length-1;let r,i,l=n,o=0;const a="*"===s[0][0]?this.rules.inline.emStrongRDelimAst:this.rules.inline.emStrongRDelimUnd;for(a.lastIndex=0,t=t.slice(-1*e.length+n);null!=(s=a.exec(t));){if(r=s[1]||s[2]||s[3]||s[4]||s[5]||s[6],!r)continue;if(i=[...r].length,s[3]||s[4]){l+=i;continue}if((s[5]||s[6])&&n%3&&!((n+i)%3)){o+=i;continue}if(l-=i,l>0)continue;i=Math.min(i,i+l+o);const t=[...s[0]][0].length,a=e.slice(0,n+s.index+t+i);if(Math.min(n,i)%2){const e=a.slice(1,-1);return{type:"em",raw:a,text:e,tokens:this.lexer.inlineTokens(e)}}const c=a.slice(2,-2);return{type:"strong",raw:a,text:c,tokens:this.lexer.inlineTokens(c)}}}}codespan(e){const t=this.rules.inline.code.exec(e);if(t){let e=t[2].replace(/\n/g," ");const n=/[^ ]/.test(e),s=/^ /.test(e)&&/ $/.test(e);return n&&s&&(e=e.substring(1,e.length-1)),e=c(e,!0),{type:"codespan",raw:t[0],text:e}}}br(e){const t=this.rules.inline.br.exec(e);if(t)return{type:"br",raw:t[0]}}del(e){const t=this.rules.inline.del.exec(e);if(t)return{type:"del",raw:t[0],text:t[2],tokens:this.lexer.inlineTokens(t[2])}}autolink(e){const t=this.rules.inline.autolink.exec(e);if(t){let e,n;return"@"===t[2]?(e=c(t[1]),n="mailto:"+e):(e=c(t[1]),n=e),{type:"link",raw:t[0],text:e,href:n,tokens:[{type:"text",raw:e,text:e}]}}}url(e){let t;if(t=this.rules.inline.url.exec(e)){let e,n;if("@"===t[2])e=c(t[0]),n="mailto:"+e;else{let s;do{s=t[0],t[0]=this.rules.inline._backpedal.exec(t[0])?.[0]??""}while(s!==t[0]);e=c(t[0]),n="www."===t[1]?"http://"+t[0]:t[0]}return{type:"link",raw:t[0],text:e,href:n,tokens:[{type:"text",raw:e,text:e}]}}}inlineText(e){const t=this.rules.inline.text.exec(e);if(t){let e;return e=this.lexer.state.inRawBlock?t[0]:c(t[0]),{type:"text",raw:t[0],text:e}}}}const m=/^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/,y=/(?:[*+-]|\d{1,9}[.)])/,$=k(/^(?!bull |blockCode|fences|blockquote|heading|html)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html))+?)\n {0,3}(=+|-+) *(?:\n+|$)/).replace(/bull/g,y).replace(/blockCode/g,/ {4}/).replace(/fences/g,/ {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g,/ {0,3}>/).replace(/heading/g,/ {0,3}#{1,6}/).replace(/html/g,/ {0,3}<[^\n>]+>\n/).getRegex(),z=/^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/,T=/(?!\s*\])(?:\\.|[^\[\]\\])+/,R=k(/^ {0,3}\[(label)\]: *(?:\n *)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n *)?| *\n *)(title))? *(?:\n+|$)/).replace("label",T).replace("title",/(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex(),_=k(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g,y).getRegex(),A="address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul",S=/<!--(?:-?>|[\s\S]*?(?:-->|$))/,I=k("^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n *)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n *)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n *)+\\n|$))","i").replace("comment",S).replace("tag",A).replace("attribute",/ +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex(),E=k(z).replace("hr",m).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("|table","").replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",A).getRegex(),q={blockquote:k(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph",E).getRegex(),code:/^( {4}[^\n]+(?:\n(?: *(?:\n|$))*)?)+/,def:R,fences:/^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/,heading:/^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/,hr:m,html:I,lheading:$,list:_,newline:/^(?: *(?:\n|$))+/,paragraph:E,table:f,text:/^[^\n]+/},Z=k("^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)").replace("hr",m).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("blockquote"," {0,3}>").replace("code"," {4}[^\\n]").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",A).getRegex(),L={...q,table:Z,paragraph:k(z).replace("hr",m).replace("heading"," {0,3}#{1,6}(?:\\s|$)").replace("|lheading","").replace("table",Z).replace("blockquote"," {0,3}>").replace("fences"," {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list"," {0,3}(?:[*+-]|1[.)]) ").replace("html","</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag",A).getRegex()},P={...q,html:k("^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:\"[^\"]*\"|'[^']*'|\\s[^'\"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))").replace("comment",S).replace(/tag/g,"(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),def:/^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,heading:/^(#{1,6})(.*)(?:\n+|$)/,fences:f,lheading:/^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,paragraph:k(z).replace("hr",m).replace("heading"," *#{1,6} *[^\n]").replace("lheading",$).replace("|table","").replace("blockquote"," {0,3}>").replace("|fences","").replace("|list","").replace("|html","").replace("|tag","").getRegex()},Q=/^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,v=/^( {2,}|\\)\n(?!\s*$)/,B="\\p{P}\\p{S}",C=k(/^((?![*_])[\spunctuation])/,"u").replace(/punctuation/g,B).getRegex(),M=k(/^(?:\*+(?:((?!\*)[punct])|[^\s*]))|^_+(?:((?!_)[punct])|([^\s_]))/,"u").replace(/punct/g,B).getRegex(),O=k("^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)[punct](\\*+)(?=[\\s]|$)|[^punct\\s](\\*+)(?!\\*)(?=[punct\\s]|$)|(?!\\*)[punct\\s](\\*+)(?=[^punct\\s])|[\\s](\\*+)(?!\\*)(?=[punct])|(?!\\*)[punct](\\*+)(?!\\*)(?=[punct])|[^punct\\s](\\*+)(?=[^punct\\s])","gu").replace(/punct/g,B).getRegex(),D=k("^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)[punct](_+)(?=[\\s]|$)|[^punct\\s](_+)(?!_)(?=[punct\\s]|$)|(?!_)[punct\\s](_+)(?=[^punct\\s])|[\\s](_+)(?!_)(?=[punct])|(?!_)[punct](_+)(?!_)(?=[punct])","gu").replace(/punct/g,B).getRegex(),j=k(/\\([punct])/,"gu").replace(/punct/g,B).getRegex(),H=k(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme",/[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email",/[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex(),U=k(S).replace("(?:--\x3e|$)","--\x3e").getRegex(),X=k("^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>").replace("comment",U).replace("attribute",/\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex(),F=/(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/,N=k(/^!?\[(label)\]\(\s*(href)(?:\s+(title))?\s*\)/).replace("label",F).replace("href",/<(?:\\.|[^\n<>\\])+>|[^\s\x00-\x1f]*/).replace("title",/"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex(),G=k(/^!?\[(label)\]\[(ref)\]/).replace("label",F).replace("ref",T).getRegex(),J=k(/^!?\[(ref)\](?:\[\])?/).replace("ref",T).getRegex(),K={_backpedal:f,anyPunctuation:j,autolink:H,blockSkip:/\[[^[\]]*?\]\([^\(\)]*?\)|`[^`]*?`|<[^<>]*?>/g,br:v,code:/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,del:f,emStrongLDelim:M,emStrongRDelimAst:O,emStrongRDelimUnd:D,escape:Q,link:N,nolink:J,punctuation:C,reflink:G,reflinkSearch:k("reflink|nolink(?!\\()","g").replace("reflink",G).replace("nolink",J).getRegex(),tag:X,text:/^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/,url:f},V={...K,link:k(/^!?\[(label)\]\((.*?)\)/).replace("label",F).getRegex(),reflink:k(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label",F).getRegex()},W={...K,escape:k(Q).replace("])","~|])").getRegex(),url:k(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/,"i").replace("email",/[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),_backpedal:/(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,del:/^(~~?)(?=[^\s~])([\s\S]*?[^\s~])\1(?=[^~]|$)/,text:/^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/},Y={...W,br:k(v).replace("{2,}","*").getRegex(),text:k(W.text).replace("\\b_","\\b_| {2,}\\n").replace(/\{2,\}/g,"*").getRegex()},ee={normal:q,gfm:L,pedantic:P},te={normal:K,gfm:W,breaks:Y,pedantic:V};class ne{tokens;options;state;tokenizer;inlineQueue;constructor(t){this.tokens=[],this.tokens.links=Object.create(null),this.options=t||e.defaults,this.options.tokenizer=this.options.tokenizer||new w,this.tokenizer=this.options.tokenizer,this.tokenizer.options=this.options,this.tokenizer.lexer=this,this.inlineQueue=[],this.state={inLink:!1,inRawBlock:!1,top:!0};const n={block:ee.normal,inline:te.normal};this.options.pedantic?(n.block=ee.pedantic,n.inline=te.pedantic):this.options.gfm&&(n.block=ee.gfm,this.options.breaks?n.inline=te.breaks:n.inline=te.gfm),this.tokenizer.rules=n}static get rules(){return{block:ee,inline:te}}static lex(e,t){return new ne(t).lex(e)}static lexInline(e,t){return new ne(t).inlineTokens(e)}lex(e){e=e.replace(/\r\n|\r/g,"\n"),this.blockTokens(e,this.tokens);for(let e=0;e<this.inlineQueue.length;e++){const t=this.inlineQueue[e];this.inlineTokens(t.src,t.tokens)}return this.inlineQueue=[],this.tokens}blockTokens(e,t=[]){let n,s,r,i;for(e=this.options.pedantic?e.replace(/\t/g,"    ").replace(/^ +$/gm,""):e.replace(/^( *)(\t+)/gm,((e,t,n)=>t+"    ".repeat(n.length)));e;)if(!(this.options.extensions&&this.options.extensions.block&&this.options.extensions.block.some((s=>!!(n=s.call({lexer:this},e,t))&&(e=e.substring(n.raw.length),t.push(n),!0)))))if(n=this.tokenizer.space(e))e=e.substring(n.raw.length),1===n.raw.length&&t.length>0?t[t.length-1].raw+="\n":t.push(n);else if(n=this.tokenizer.code(e))e=e.substring(n.raw.length),s=t[t.length-1],!s||"paragraph"!==s.type&&"text"!==s.type?t.push(n):(s.raw+="\n"+n.raw,s.text+="\n"+n.text,this.inlineQueue[this.inlineQueue.length-1].src=s.text);else if(n=this.tokenizer.fences(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.heading(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.hr(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.blockquote(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.list(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.html(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.def(e))e=e.substring(n.raw.length),s=t[t.length-1],!s||"paragraph"!==s.type&&"text"!==s.type?this.tokens.links[n.tag]||(this.tokens.links[n.tag]={href:n.href,title:n.title}):(s.raw+="\n"+n.raw,s.text+="\n"+n.raw,this.inlineQueue[this.inlineQueue.length-1].src=s.text);else if(n=this.tokenizer.table(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.lheading(e))e=e.substring(n.raw.length),t.push(n);else{if(r=e,this.options.extensions&&this.options.extensions.startBlock){let t=1/0;const n=e.slice(1);let s;this.options.extensions.startBlock.forEach((e=>{s=e.call({lexer:this},n),"number"==typeof s&&s>=0&&(t=Math.min(t,s))})),t<1/0&&t>=0&&(r=e.substring(0,t+1))}if(this.state.top&&(n=this.tokenizer.paragraph(r)))s=t[t.length-1],i&&"paragraph"===s.type?(s.raw+="\n"+n.raw,s.text+="\n"+n.text,this.inlineQueue.pop(),this.inlineQueue[this.inlineQueue.length-1].src=s.text):t.push(n),i=r.length!==e.length,e=e.substring(n.raw.length);else if(n=this.tokenizer.text(e))e=e.substring(n.raw.length),s=t[t.length-1],s&&"text"===s.type?(s.raw+="\n"+n.raw,s.text+="\n"+n.text,this.inlineQueue.pop(),this.inlineQueue[this.inlineQueue.length-1].src=s.text):t.push(n);else if(e){const t="Infinite loop on byte: "+e.charCodeAt(0);if(this.options.silent){console.error(t);break}throw new Error(t)}}return this.state.top=!0,t}inline(e,t=[]){return this.inlineQueue.push({src:e,tokens:t}),t}inlineTokens(e,t=[]){let n,s,r,i,l,o,a=e;if(this.tokens.links){const e=Object.keys(this.tokens.links);if(e.length>0)for(;null!=(i=this.tokenizer.rules.inline.reflinkSearch.exec(a));)e.includes(i[0].slice(i[0].lastIndexOf("[")+1,-1))&&(a=a.slice(0,i.index)+"["+"a".repeat(i[0].length-2)+"]"+a.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex))}for(;null!=(i=this.tokenizer.rules.inline.blockSkip.exec(a));)a=a.slice(0,i.index)+"["+"a".repeat(i[0].length-2)+"]"+a.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);for(;null!=(i=this.tokenizer.rules.inline.anyPunctuation.exec(a));)a=a.slice(0,i.index)+"++"+a.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);for(;e;)if(l||(o=""),l=!1,!(this.options.extensions&&this.options.extensions.inline&&this.options.extensions.inline.some((s=>!!(n=s.call({lexer:this},e,t))&&(e=e.substring(n.raw.length),t.push(n),!0)))))if(n=this.tokenizer.escape(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.tag(e))e=e.substring(n.raw.length),s=t[t.length-1],s&&"text"===n.type&&"text"===s.type?(s.raw+=n.raw,s.text+=n.text):t.push(n);else if(n=this.tokenizer.link(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.reflink(e,this.tokens.links))e=e.substring(n.raw.length),s=t[t.length-1],s&&"text"===n.type&&"text"===s.type?(s.raw+=n.raw,s.text+=n.text):t.push(n);else if(n=this.tokenizer.emStrong(e,a,o))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.codespan(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.br(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.del(e))e=e.substring(n.raw.length),t.push(n);else if(n=this.tokenizer.autolink(e))e=e.substring(n.raw.length),t.push(n);else if(this.state.inLink||!(n=this.tokenizer.url(e))){if(r=e,this.options.extensions&&this.options.extensions.startInline){let t=1/0;const n=e.slice(1);let s;this.options.extensions.startInline.forEach((e=>{s=e.call({lexer:this},n),"number"==typeof s&&s>=0&&(t=Math.min(t,s))})),t<1/0&&t>=0&&(r=e.substring(0,t+1))}if(n=this.tokenizer.inlineText(r))e=e.substring(n.raw.length),"_"!==n.raw.slice(-1)&&(o=n.raw.slice(-1)),l=!0,s=t[t.length-1],s&&"text"===s.type?(s.raw+=n.raw,s.text+=n.text):t.push(n);else if(e){const t="Infinite loop on byte: "+e.charCodeAt(0);if(this.options.silent){console.error(t);break}throw new Error(t)}}else e=e.substring(n.raw.length),t.push(n);return t}}class se{options;constructor(t){this.options=t||e.defaults}code(e,t,n){const s=(t||"").match(/^\S*/)?.[0];return e=e.replace(/\n$/,"")+"\n",s?'<pre><code class="language-'+c(s)+'">'+(n?e:c(e,!0))+"</code></pre>\n":"<pre><code>"+(n?e:c(e,!0))+"</code></pre>\n"}blockquote(e){return`<blockquote>\n${e}</blockquote>\n`}html(e,t){return e}heading(e,t,n){return`<h${t}>${e}</h${t}>\n`}hr(){return"<hr>\n"}list(e,t,n){const s=t?"ol":"ul";return"<"+s+(t&&1!==n?' start="'+n+'"':"")+">\n"+e+"</"+s+">\n"}listitem(e,t,n){return`<li>${e}</li>\n`}checkbox(e){return"<input "+(e?'checked="" ':"")+'disabled="" type="checkbox">'}paragraph(e){return`<p>${e}</p>\n`}table(e,t){return t&&(t=`<tbody>${t}</tbody>`),"<table>\n<thead>\n"+e+"</thead>\n"+t+"</table>\n"}tablerow(e){return`<tr>\n${e}</tr>\n`}tablecell(e,t){const n=t.header?"th":"td";return(t.align?`<${n} align="${t.align}">`:`<${n}>`)+e+`</${n}>\n`}strong(e){return`<strong>${e}</strong>`}em(e){return`<em>${e}</em>`}codespan(e){return`<code>${e}</code>`}br(){return"<br>"}del(e){return`<del>${e}</del>`}link(e,t,n){const s=g(e);if(null===s)return n;let r='<a href="'+(e=s)+'"';return t&&(r+=' title="'+t+'"'),r+=">"+n+"</a>",r}image(e,t,n){const s=g(e);if(null===s)return n;let r=`<img src="${e=s}" alt="${n}"`;return t&&(r+=` title="${t}"`),r+=">",r}text(e){return e}}class re{strong(e){return e}em(e){return e}codespan(e){return e}del(e){return e}html(e){return e}text(e){return e}link(e,t,n){return""+n}image(e,t,n){return""+n}br(){return""}}class ie{options;renderer;textRenderer;constructor(t){this.options=t||e.defaults,this.options.renderer=this.options.renderer||new se,this.renderer=this.options.renderer,this.renderer.options=this.options,this.textRenderer=new re}static parse(e,t){return new ie(t).parse(e)}static parseInline(e,t){return new ie(t).parseInline(e)}parse(e,t=!0){let n="";for(let s=0;s<e.length;s++){const r=e[s];if(this.options.extensions&&this.options.extensions.renderers&&this.options.extensions.renderers[r.type]){const e=r,t=this.options.extensions.renderers[e.type].call({parser:this},e);if(!1!==t||!["space","hr","heading","code","table","blockquote","list","html","paragraph","text"].includes(e.type)){n+=t||"";continue}}switch(r.type){case"space":continue;case"hr":n+=this.renderer.hr();continue;case"heading":{const e=r;n+=this.renderer.heading(this.parseInline(e.tokens),e.depth,p(this.parseInline(e.tokens,this.textRenderer)));continue}case"code":{const e=r;n+=this.renderer.code(e.text,e.lang,!!e.escaped);continue}case"table":{const e=r;let t="",s="";for(let t=0;t<e.header.length;t++)s+=this.renderer.tablecell(this.parseInline(e.header[t].tokens),{header:!0,align:e.align[t]});t+=this.renderer.tablerow(s);let i="";for(let t=0;t<e.rows.length;t++){const n=e.rows[t];s="";for(let t=0;t<n.length;t++)s+=this.renderer.tablecell(this.parseInline(n[t].tokens),{header:!1,align:e.align[t]});i+=this.renderer.tablerow(s)}n+=this.renderer.table(t,i);continue}case"blockquote":{const e=r,t=this.parse(e.tokens);n+=this.renderer.blockquote(t);continue}case"list":{const e=r,t=e.ordered,s=e.start,i=e.loose;let l="";for(let t=0;t<e.items.length;t++){const n=e.items[t],s=n.checked,r=n.task;let o="";if(n.task){const e=this.renderer.checkbox(!!s);i?n.tokens.length>0&&"paragraph"===n.tokens[0].type?(n.tokens[0].text=e+" "+n.tokens[0].text,n.tokens[0].tokens&&n.tokens[0].tokens.length>0&&"text"===n.tokens[0].tokens[0].type&&(n.tokens[0].tokens[0].text=e+" "+n.tokens[0].tokens[0].text)):n.tokens.unshift({type:"text",text:e+" "}):o+=e+" "}o+=this.parse(n.tokens,i),l+=this.renderer.listitem(o,r,!!s)}n+=this.renderer.list(l,t,s);continue}case"html":{const e=r;n+=this.renderer.html(e.text,e.block);continue}case"paragraph":{const e=r;n+=this.renderer.paragraph(this.parseInline(e.tokens));continue}case"text":{let i=r,l=i.tokens?this.parseInline(i.tokens):i.text;for(;s+1<e.length&&"text"===e[s+1].type;)i=e[++s],l+="\n"+(i.tokens?this.parseInline(i.tokens):i.text);n+=t?this.renderer.paragraph(l):l;continue}default:{const e='Token with "'+r.type+'" type was not found.';if(this.options.silent)return console.error(e),"";throw new Error(e)}}}return n}parseInline(e,t){t=t||this.renderer;let n="";for(let s=0;s<e.length;s++){const r=e[s];if(this.options.extensions&&this.options.extensions.renderers&&this.options.extensions.renderers[r.type]){const e=this.options.extensions.renderers[r.type].call({parser:this},r);if(!1!==e||!["escape","html","link","image","strong","em","codespan","br","del","text"].includes(r.type)){n+=e||"";continue}}switch(r.type){case"escape":{const e=r;n+=t.text(e.text);break}case"html":{const e=r;n+=t.html(e.text);break}case"link":{const e=r;n+=t.link(e.href,e.title,this.parseInline(e.tokens,t));break}case"image":{const e=r;n+=t.image(e.href,e.title,e.text);break}case"strong":{const e=r;n+=t.strong(this.parseInline(e.tokens,t));break}case"em":{const e=r;n+=t.em(this.parseInline(e.tokens,t));break}case"codespan":{const e=r;n+=t.codespan(e.text);break}case"br":n+=t.br();break;case"del":{const e=r;n+=t.del(this.parseInline(e.tokens,t));break}case"text":{const e=r;n+=t.text(e.text);break}default:{const e='Token with "'+r.type+'" type was not found.';if(this.options.silent)return console.error(e),"";throw new Error(e)}}}return n}}class le{options;constructor(t){this.options=t||e.defaults}static passThroughHooks=new Set(["preprocess","postprocess","processAllTokens"]);preprocess(e){return e}postprocess(e){return e}processAllTokens(e){return e}}class oe{defaults={async:!1,breaks:!1,extensions:null,gfm:!0,hooks:null,pedantic:!1,renderer:null,silent:!1,tokenizer:null,walkTokens:null};options=this.setOptions;parse=this.#e(ne.lex,ie.parse);parseInline=this.#e(ne.lexInline,ie.parseInline);Parser=ie;Renderer=se;TextRenderer=re;Lexer=ne;Tokenizer=w;Hooks=le;constructor(...e){this.use(...e)}walkTokens(e,t){let n=[];for(const s of e)switch(n=n.concat(t.call(this,s)),s.type){case"table":{const e=s;for(const s of e.header)n=n.concat(this.walkTokens(s.tokens,t));for(const s of e.rows)for(const e of s)n=n.concat(this.walkTokens(e.tokens,t));break}case"list":{const e=s;n=n.concat(this.walkTokens(e.items,t));break}default:{const e=s;this.defaults.extensions?.childTokens?.[e.type]?this.defaults.extensions.childTokens[e.type].forEach((s=>{const r=e[s].flat(1/0);n=n.concat(this.walkTokens(r,t))})):e.tokens&&(n=n.concat(this.walkTokens(e.tokens,t)))}}return n}use(...e){const t=this.defaults.extensions||{renderers:{},childTokens:{}};return e.forEach((e=>{const n={...e};if(n.async=this.defaults.async||n.async||!1,e.extensions&&(e.extensions.forEach((e=>{if(!e.name)throw new Error("extension name required");if("renderer"in e){const n=t.renderers[e.name];t.renderers[e.name]=n?function(...t){let s=e.renderer.apply(this,t);return!1===s&&(s=n.apply(this,t)),s}:e.renderer}if("tokenizer"in e){if(!e.level||"block"!==e.level&&"inline"!==e.level)throw new Error("extension level must be 'block' or 'inline'");const n=t[e.level];n?n.unshift(e.tokenizer):t[e.level]=[e.tokenizer],e.start&&("block"===e.level?t.startBlock?t.startBlock.push(e.start):t.startBlock=[e.start]:"inline"===e.level&&(t.startInline?t.startInline.push(e.start):t.startInline=[e.start]))}"childTokens"in e&&e.childTokens&&(t.childTokens[e.name]=e.childTokens)})),n.extensions=t),e.renderer){const t=this.defaults.renderer||new se(this.defaults);for(const n in e.renderer){if(!(n in t))throw new Error(`renderer '${n}' does not exist`);if("options"===n)continue;const s=n,r=e.renderer[s],i=t[s];t[s]=(...e)=>{let n=r.apply(t,e);return!1===n&&(n=i.apply(t,e)),n||""}}n.renderer=t}if(e.tokenizer){const t=this.defaults.tokenizer||new w(this.defaults);for(const n in e.tokenizer){if(!(n in t))throw new Error(`tokenizer '${n}' does not exist`);if(["options","rules","lexer"].includes(n))continue;const s=n,r=e.tokenizer[s],i=t[s];t[s]=(...e)=>{let n=r.apply(t,e);return!1===n&&(n=i.apply(t,e)),n}}n.tokenizer=t}if(e.hooks){const t=this.defaults.hooks||new le;for(const n in e.hooks){if(!(n in t))throw new Error(`hook '${n}' does not exist`);if("options"===n)continue;const s=n,r=e.hooks[s],i=t[s];le.passThroughHooks.has(n)?t[s]=e=>{if(this.defaults.async)return Promise.resolve(r.call(t,e)).then((e=>i.call(t,e)));const n=r.call(t,e);return i.call(t,n)}:t[s]=(...e)=>{let n=r.apply(t,e);return!1===n&&(n=i.apply(t,e)),n}}n.hooks=t}if(e.walkTokens){const t=this.defaults.walkTokens,s=e.walkTokens;n.walkTokens=function(e){let n=[];return n.push(s.call(this,e)),t&&(n=n.concat(t.call(this,e))),n}}this.defaults={...this.defaults,...n}})),this}setOptions(e){return this.defaults={...this.defaults,...e},this}lexer(e,t){return ne.lex(e,t??this.defaults)}parser(e,t){return ie.parse(e,t??this.defaults)}#e(e,t){return(n,s)=>{const r={...s},i={...this.defaults,...r};!0===this.defaults.async&&!1===r.async&&(i.silent||console.warn("marked(): The async option was set to true by an extension. The async: false option sent to parse will be ignored."),i.async=!0);const l=this.#t(!!i.silent,!!i.async);if(null==n)return l(new Error("marked(): input parameter is undefined or null"));if("string"!=typeof n)return l(new Error("marked(): input parameter is of type "+Object.prototype.toString.call(n)+", string expected"));if(i.hooks&&(i.hooks.options=i),i.async)return Promise.resolve(i.hooks?i.hooks.preprocess(n):n).then((t=>e(t,i))).then((e=>i.hooks?i.hooks.processAllTokens(e):e)).then((e=>i.walkTokens?Promise.all(this.walkTokens(e,i.walkTokens)).then((()=>e)):e)).then((e=>t(e,i))).then((e=>i.hooks?i.hooks.postprocess(e):e)).catch(l);try{i.hooks&&(n=i.hooks.preprocess(n));let s=e(n,i);i.hooks&&(s=i.hooks.processAllTokens(s)),i.walkTokens&&this.walkTokens(s,i.walkTokens);let r=t(s,i);return i.hooks&&(r=i.hooks.postprocess(r)),r}catch(e){return l(e)}}}#t(e,t){return n=>{if(n.message+="\nPlease report this to https://github.com/markedjs/marked.",e){const e="<p>An error occurred:</p><pre>"+c(n.message+"",!0)+"</pre>";return t?Promise.resolve(e):e}if(t)return Promise.reject(n);throw n}}}const ae=new oe;function ce(e,t){return ae.parse(e,t)}ce.options=ce.setOptions=function(e){return ae.setOptions(e),ce.defaults=ae.defaults,n(ce.defaults),ce},ce.getDefaults=t,ce.defaults=e.defaults,ce.use=function(...e){return ae.use(...e),ce.defaults=ae.defaults,n(ce.defaults),ce},ce.walkTokens=function(e,t){return ae.walkTokens(e,t)},ce.parseInline=ae.parseInline,ce.Parser=ie,ce.parser=ie.parse,ce.Renderer=se,ce.TextRenderer=re,ce.Lexer=ne,ce.lexer=ne.lex,ce.Tokenizer=w,ce.Hooks=le,ce.parse=ce;const he=ce.options,pe=ce.setOptions,ue=ce.use,ke=ce.walkTokens,ge=ce.parseInline,fe=ce,de=ie.parse,xe=ne.lex;e.Hooks=le,e.Lexer=ne,e.Marked=oe,e.Parser=ie,e.Renderer=se,e.TextRenderer=re,e.Tokenizer=w,e.getDefaults=t,e.lexer=xe,e.marked=ce,e.options=he,e.parse=fe,e.parseInline=ge,e.parser=de,e.setOptions=pe,e.use=ue,e.walkTokens=ke}));
;
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}((function(){return qrcode}));
;
/*! DOMPurify 3.5.1 https://github.com/cure53/DOMPurify — Licensed under the Apache License 2.0 (dual-licensed MPL-2.0 OR Apache-2.0; this project uses the Apache-2.0 option) */
/*! @license DOMPurify 3.5.1 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.5.1/LICENSE */
(function(e,t){typeof exports==`object`&&typeof module<`u`?module.exports=t():typeof define==`function`&&define.amd?define([],t):(e=typeof globalThis<`u`?globalThis:e||self,e.DOMPurify=t())})(this,function(){"use strict";function e(e,t){this.v=e,this.k=t}function t(e,t){(t==null||t>e.length)&&(t=e.length);for(var n=0,r=Array(t);n<t;n++)r[n]=e[n];return r}function n(e,t){var n=e==null?null:typeof Symbol<`u`&&e[Symbol.iterator]||e[`@@iterator`];if(Array.isArray(e)&&(n==null||n===(typeof Symbol<`u`&&[][Symbol.iterator])||n===[][`@@iterator`]))return e;if(n!=null){var r,i,a,o,s=[],c=!0,l=!1;try{if(a=(n=n.call(e)).next,t===0){if(Object(n)!==n)return;c=!1}else for(;!(c=(r=a.call(n)).done)&&(s.push(r.value),s.length!==t);c=!0);}catch(e){l=!0,i=e}finally{try{if(!c&&n.return!=null&&(o=n.return(),Object(o)!==o))return}finally{if(l)throw i}}return s}}function r(){throw TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`)}
/*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE */
function i(e,t){return n(e,t)||a(e,t)||r()}function a(e,n){if(e){if(typeof e==`string`)return t(e,n);var r={}.toString.call(e).slice(8,-1);return r===`Object`&&e.constructor&&(r=e.constructor.name),r===`Map`||r===`Set`?Array.from(e):r===`Arguments`||/^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)?t(e,n):void 0}}function o(t){var n,r;function i(n,r){try{var o=t[n](r),s=o.value,c=s instanceof e;Promise.resolve(c?s.v:s).then(function(e){if(c){var r=n===`return`&&s.k?n:`next`;if(!s.k||e.done)return i(r,e);e=t[r](e).value}a(!!o.done,e)},function(e){i(`throw`,e)})}catch(e){a(2,e)}}function a(e,t){e===2?n.reject(t):n.resolve({value:t,done:e}),(n=n.next)?i(n.key,n.arg):r=null}this._invoke=function(e,t){return new Promise(function(a,o){var s={key:e,arg:t,resolve:a,reject:o,next:null};r?r=r.next=s:(n=r=s,i(e,t))})},typeof t.return!=`function`&&(this.return=void 0)}o.prototype[typeof Symbol==`function`&&Symbol.asyncIterator||`@@asyncIterator`]=function(){return this},o.prototype.next=function(e){return this._invoke(`next`,e)},o.prototype.throw=function(e){return this._invoke(`throw`,e)},o.prototype.return=function(e){return this._invoke(`return`,e)};let s=Object.entries,c=Object.keys,l=Object.setPrototypeOf,u=Object.isFrozen,d=Object.getPrototypeOf,f=Object.getOwnPropertyDescriptor,p=Object.freeze,m=Object.seal,h=Object.create,g=typeof Reflect<`u`&&Reflect,_=g.apply,ee=g.construct;p||(p=function(e){return e}),m||(m=function(e){return e}),_||(_=function(e,t){var n=[...arguments].slice(2);return e.apply(t,n)}),ee||(ee=function(e){return new e(...[...arguments].slice(1))});let v=D(Array.prototype.forEach),te=D(Array.prototype.lastIndexOf),ne=D(Array.prototype.pop),re=D(Array.prototype.push),ie=D(Array.prototype.slice),ae=D(Array.prototype.splice),y=Array.isArray,oe=O(Set),se=D(Set.prototype.add),ce=D(Set.prototype.has),le=D(Set.prototype.delete),ue=O(Map),de=D(Map.prototype.get),fe=D(Map.prototype.set),b=D(String.prototype.toLowerCase),pe=D(String.prototype.toString),me=D(String.prototype.match),he=D(String.prototype.replace),ge=D(String.prototype.indexOf),_e=D(String.prototype.trim),ve=D(Number.prototype.toString),ye=D(Boolean.prototype.toString),x=typeof BigInt>`u`?null:D(BigInt.prototype.toString),S=typeof Symbol>`u`?null:D(Symbol.prototype.toString),C=D(Object.prototype.hasOwnProperty),w=D(Object.prototype.toString),be=RegExp.prototype.test,T=function(e,t){return e instanceof RegExp&&(e.lastIndex=0),_(be,e,[t])},E=O(TypeError);function D(e){return function(t){var n=[...arguments].slice(1);return _(e,t,n)}}function O(e){return function(){return ee(e,[...arguments])}}function k(e,t){let n=arguments.length>2&&arguments[2]!==void 0?arguments[2]:b;if(l&&l(e,null),!y(t))return e;let r=t.length;for(;r--;){let i=t[r];if(typeof i==`string`){let e=n(i);e!==i&&(u(t)||(t[r]=e),i=e)}e[i]=!0}return e}function xe(e){for(let t=0;t<e.length;t++)C(e,t)||(e[t]=null);return e}function Se(e){let t=h(null);for(let r of s(e)){var n=i(r,2);let a=n[0],o=n[1];C(e,a)&&(t[a]=y(o)?xe(o):o&&typeof o==`object`&&o.constructor===Object?Se(o):o)}return t}function Ce(e){let t=h(null),n=c(e),r=n.length;for(;r--;)t[n[r]]=e[n[r]];return t}function we(e){switch(typeof e){case`string`:return e;case`number`:return ve(e);case`boolean`:return ye(e);case`bigint`:return x?x(e):`0`;case`symbol`:return S?S(e):`Symbol()`;case`undefined`:return w(e);case`function`:case`object`:{if(e===null)return w(e);let t=e,n=A(t,`toString`);if(typeof n==`function`){let e=n(t);return typeof e==`string`?e:w(e)}return w(e)}default:return w(e)}}function A(e,t){for(;e!==null;){let n=f(e,t);if(n){if(n.get)return D(n.get);if(typeof n.value==`function`)return D(n.value)}e=d(e)}function n(){return null}return n}function Te(e,t){for(;e!==null;){let n=f(e,t);if(n)return n.get?D(n.get):null;e=d(e)}return null}function Ee(e){if(!e)return!1;try{return T(e,``),!0}catch(e){return!1}}let De=p(/* @__PURE__ */ `a.abbr.acronym.address.area.article.aside.audio.b.bdi.bdo.big.blink.blockquote.body.br.button.canvas.caption.center.cite.code.col.colgroup.content.data.datalist.dd.decorator.del.details.dfn.dialog.dir.div.dl.dt.element.em.fieldset.figcaption.figure.font.footer.form.h1.h2.h3.h4.h5.h6.head.header.hgroup.hr.html.i.img.input.ins.kbd.label.legend.li.main.map.mark.marquee.menu.menuitem.meter.nav.nobr.ol.optgroup.option.output.p.picture.pre.progress.q.rp.rt.ruby.s.samp.search.section.select.shadow.slot.small.source.spacer.span.strike.strong.style.sub.summary.sup.table.tbody.td.template.textarea.tfoot.th.thead.time.tr.track.tt.u.ul.var.video.wbr`.split(`.`)),Oe=p(/* @__PURE__ */ `svg.a.altglyph.altglyphdef.altglyphitem.animatecolor.animatemotion.animatetransform.circle.clippath.defs.desc.ellipse.filter.font.g.glyph.glyphref.hkern.image.line.lineargradient.marker.mask.metadata.mpath.path.pattern.polygon.polyline.radialgradient.rect.stop.style.switch.symbol.text.textpath.title.tref.tspan.view.vkern`.split(`.`)),ke=p([`feBlend`,`feColorMatrix`,`feComponentTransfer`,`feComposite`,`feConvolveMatrix`,`feDiffuseLighting`,`feDisplacementMap`,`feDistantLight`,`feDropShadow`,`feFlood`,`feFuncA`,`feFuncB`,`feFuncG`,`feFuncR`,`feGaussianBlur`,`feImage`,`feMerge`,`feMergeNode`,`feMorphology`,`feOffset`,`fePointLight`,`feSpecularLighting`,`feSpotLight`,`feTile`,`feTurbulence`]),Ae=p([`animate`,`color-profile`,`cursor`,`discard`,`font-face`,`font-face-format`,`font-face-name`,`font-face-src`,`font-face-uri`,`foreignobject`,`hatch`,`hatchpath`,`mesh`,`meshgradient`,`meshpatch`,`meshrow`,`missing-glyph`,`script`,`set`,`solidcolor`,`unknown`,`use`]),je=p(/* @__PURE__ */ `math.menclose.merror.mfenced.mfrac.mglyph.mi.mlabeledtr.mmultiscripts.mn.mo.mover.mpadded.mphantom.mroot.mrow.ms.mspace.msqrt.mstyle.msub.msup.msubsup.mtable.mtd.mtext.mtr.munder.munderover.mprescripts`.split(`.`)),Me=p([`maction`,`maligngroup`,`malignmark`,`mlongdiv`,`mscarries`,`mscarry`,`msgroup`,`mstack`,`msline`,`msrow`,`semantics`,`annotation`,`annotation-xml`,`mprescripts`,`none`]),Ne=p([`#text`]),Pe=p(/* @__PURE__ */ `accept.action.align.alt.autocapitalize.autocomplete.autopictureinpicture.autoplay.background.bgcolor.border.capture.cellpadding.cellspacing.checked.cite.class.clear.color.cols.colspan.command.commandfor.controls.controlslist.coords.crossorigin.datetime.decoding.default.dir.disabled.disablepictureinpicture.disableremoteplayback.download.draggable.enctype.enterkeyhint.exportparts.face.for.headers.height.hidden.high.href.hreflang.id.inert.inputmode.integrity.ismap.kind.label.lang.list.loading.loop.low.max.maxlength.media.method.min.minlength.multiple.muted.name.nonce.noshade.novalidate.nowrap.open.optimum.part.pattern.placeholder.playsinline.popover.popovertarget.popovertargetaction.poster.preload.pubdate.radiogroup.readonly.rel.required.rev.reversed.role.rows.rowspan.spellcheck.scope.selected.shape.size.sizes.slot.span.srclang.start.src.srcset.step.style.summary.tabindex.title.translate.type.usemap.valign.value.width.wrap.xmlns`.split(`.`)),Fe=p(/* @__PURE__ */ `accent-height.accumulate.additive.alignment-baseline.amplitude.ascent.attributename.attributetype.azimuth.basefrequency.baseline-shift.begin.bias.by.class.clip.clippathunits.clip-path.clip-rule.color.color-interpolation.color-interpolation-filters.color-profile.color-rendering.cx.cy.d.dx.dy.diffuseconstant.direction.display.divisor.dominant-baseline.dur.edgemode.elevation.end.exponent.fill.fill-opacity.fill-rule.filter.filterunits.flood-color.flood-opacity.font-family.font-size.font-size-adjust.font-stretch.font-style.font-variant.font-weight.fx.fy.g1.g2.glyph-name.glyphref.gradientunits.gradienttransform.height.href.id.image-rendering.in.in2.intercept.k.k1.k2.k3.k4.kerning.keypoints.keysplines.keytimes.lang.lengthadjust.letter-spacing.kernelmatrix.kernelunitlength.lighting-color.local.marker-end.marker-mid.marker-start.markerheight.markerunits.markerwidth.maskcontentunits.maskunits.max.mask.mask-type.media.method.mode.min.name.numoctaves.offset.operator.opacity.order.orient.orientation.origin.overflow.paint-order.path.pathlength.patterncontentunits.patterntransform.patternunits.pointer-events.points.preservealpha.preserveaspectratio.primitiveunits.r.rx.ry.radius.refx.refy.repeatcount.repeatdur.restart.result.rotate.scale.seed.shape-rendering.slope.specularconstant.specularexponent.spreadmethod.startoffset.stddeviation.stitchtiles.stop-color.stop-opacity.stroke-dasharray.stroke-dashoffset.stroke-linecap.stroke-linejoin.stroke-miterlimit.stroke-opacity.stroke.stroke-width.style.surfacescale.systemlanguage.tabindex.tablevalues.targetx.targety.transform.transform-origin.text-anchor.text-decoration.text-orientation.text-rendering.textlength.type.u1.u2.unicode.values.vector-effect.viewbox.visibility.version.vert-adv-y.vert-origin-x.vert-origin-y.width.word-spacing.wrap.writing-mode.xchannelselector.ychannelselector.x.x1.x2.xmlns.y.y1.y2.z.zoomandpan`.split(`.`)),Ie=p(/* @__PURE__ */ `accent.accentunder.align.bevelled.close.columnalign.columnlines.columnspacing.columnspan.denomalign.depth.dir.display.displaystyle.encoding.fence.frame.height.href.id.largeop.length.linethickness.lquote.lspace.mathbackground.mathcolor.mathsize.mathvariant.maxsize.minsize.movablelimits.notation.numalign.open.rowalign.rowlines.rowspacing.rowspan.rspace.rquote.scriptlevel.scriptminsize.scriptsizemultiplier.selection.separator.separators.stretchy.subscriptshift.supscriptshift.symmetric.voffset.width.xmlns`.split(`.`)),Le=p([`xlink:href`,`xml:id`,`xlink:title`,`xml:space`,`xmlns:xlink`]),Re=m(/{{[\w\W]*|^[\w\W]*}}/g),ze=m(/<%[\w\W]*|^[\w\W]*%>/g),Be=m(/\${[\w\W]*/g),Ve=m(/{{|}}|\${|<%|%>/),He=m(/[^\t\n\f\r ]/),Ue=m(/\u0000/g),We=m(/^data-[\-\w.\u00B7-\uFFFF]+$/),Ge=m(/^aria-[\-\w]+$/),Ke=m(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i),qe=m(/^(?:\w+script|data):/i),Je=m(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g),Ye=m(/^html$/i),Xe=m(/^[a-z][.\w]*(-[.\w]+)+$/i),Ze=m(/<[/\w!]/g),Qe=m(/<[/\w]/g),$e=m(/<[/\w]|^-?>|--!?>|<!-$/g),et=m(/<\/no(script|embed|frames)/i),tt=m(/\/>/i),nt=m(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i),rt=m(/^[\r\n\t ]+/),j={element:1,text:3,processingInstruction:7,comment:8,document:9,documentFragment:11},it=p(k({},[`style`,`script`,`xmp`,`iframe`,`noembed`,`noframes`,`plaintext`,`noscript`])),at=p(k({},[`textarea`,`title`])),ot=p(k({},[`area`,`base`,`basefont`,`bgsound`,`br`,`col`,`embed`,`frame`,`hr`,`img`,`input`,`keygen`,`link`,`meta`,`param`,`source`,`track`,`wbr`])),st=function(){return typeof window>`u`?null:window},ct=function(e,t){if(typeof e!=`object`||typeof e.createPolicy!=`function`)return null;let n=null,r=`data-tt-policy-suffix`;t&&t.hasAttribute(r)&&(n=t.getAttribute(r));let i=`dompurify`+(n?`#`+n:``);try{return e.createPolicy(i,{createHTML(e){return e},createScriptURL(e){return e}})}catch(e){return console.warn(`TrustedTypes policy `+i+` could not be created.`),null}},lt=function(){return{afterSanitizeAttributes:[],afterSanitizeElements:[],afterSanitizeShadowDOM:[],beforeSanitizeAttributes:[],beforeSanitizeElements:[],beforeSanitizeShadowDOM:[],uponSanitizeAttribute:[],uponSanitizeElement:[],uponSanitizeShadowNode:[]}},M=function(e,t,n,r){return C(e,t)&&y(e[t])?k(r.base?Ce(r.base):{},e[t],r.transform):n},ut=function(e,t,n){let r=C(e,t)?e[t]:void 0;return r&&typeof r==`object`?Se(r):n};function dt(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:st(),t=e=>dt(e);if(t.version=`3.5.1`,t.removed=[],!e||!e.document||e.document.nodeType!==j.document||!e.Element)return t.isSupported=!1,t;let n=e.document,r=n,i=r.currentScript,a=e.HTMLTemplateElement,o=e.Node,c=e.Element,l=e.NodeFilter,u=e.DOMParser,d=e.MutationObserver,f=e.trustedTypes,g=c.prototype,_=A(g,`remove`),ee=A(g,`removeChild`),ve=A(g,`removeAttributeNode`),ye=A(g,`nextSibling`),x=A(g,`childNodes`),S=A(g,`parentNode`),w=A(g,`shadowRoot`),be=A(g,`attributes`),D=o&&o.prototype?A(o.prototype,`nodeType`):null,O=o&&o.prototype?A(o.prototype,`nodeName`):null,xe=o&&o.prototype?A(o.prototype,`ownerDocument`):null,N=function(e){return D?D(e):e.nodeType},P=function(e){return O?O(e):e.nodeName},ft=Te(g,`namespaceURI`),pt=function(e){return ft?ft(e):e.namespaceURI},mt=function(e){return N(e)===j.element?be(e):null};if(typeof a==`function`){let e=n.createElement(`template`);e.content&&e.content.ownerDocument&&(n=e.content.ownerDocument)}let F,I=``,ht,gt=!1,_t=0,vt=function(){if(_t>0)throw E(`A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.`)},yt=function(e){vt(),_t++;try{return F.createHTML(e)}finally{_t--}},bt=function(e){return F&&Zt?yt(e):e},xt=function(e){vt(),_t++;try{return F.createScriptURL(e)}finally{_t--}},St=function(){return gt||(ht=ct(f,i),gt=!0),ht},Ct=n,wt=Ct.implementation,Tt=Ct.createNodeIterator,Et=Ct.createDocumentFragment,Dt=Ct.getElementsByTagName,Ot=r.importNode,L=lt();t.isSupported=typeof s==`function`&&typeof S==`function`&&wt&&wt.createHTMLDocument!==void 0;let kt=Re,At=ze,jt=Be,Mt=We,Nt=Ge,Pt=qe,Ft=Je,It=Xe,Lt=Ke,R=null,Rt=k({},[...De,...Oe,...ke,...je,...Ne]),z=null,zt=k({},[...Pe,...Fe,...Ie,...Le]),B=null,Bt=null,Vt=null,V=Object.seal(h(null,{tagCheck:{writable:!0,configurable:!1,enumerable:!0,value:null},attributeCheck:{writable:!0,configurable:!1,enumerable:!0,value:null}})),Ht=!0,Ut=!0,Wt=!1,Gt=!0,H=!1,U=!0,W=!1,Kt=!1,qt=null,Jt=null,Yt=!1,G=!1,Xt=!1,Zt=!1,Qt=!0,$t=!1,en=`user-content-`,tn=!0,nn=!1,K=null,q=null,J=!1,Y=null,rn=k({},/* @__PURE__ */ `annotation-xml.audio.colgroup.desc.foreignobject.head.iframe.math.mi.mn.mo.ms.mtext.noembed.noframes.noscript.plaintext.script.selectedcontent.style.svg.template.thead.title.video.xmp`.split(`.`)),an=null,on=k({},[`audio`,`video`,`img`,`source`,`image`,`track`]),sn=null,cn=k({},[`alt`,`class`,`for`,`id`,`label`,`name`,`pattern`,`placeholder`,`role`,`summary`,`title`,`value`,`style`,`xmlns`]),ln=`http://www.w3.org/1998/Math/MathML`,un=`http://www.w3.org/2000/svg`,X=`http://www.w3.org/1999/xhtml`,dn=X,fn=!1,pn=null,mn=k({},[ln,un,X],pe),hn=p(k({},[`mi`,`mo`,`mn`,`ms`,`mtext`])),gn=null,_n=p(k({},[`annotation-xml`])),vn=null,yn=p(h(null)),bn=k({},[`title`,`style`,`font`,`a`,`script`]),xn=null,Sn=[`application/xhtml+xml`,`text/html`],Z=null,Cn=null,wn=null,Tn=n.createElement(`form`),En=function(e){return e instanceof RegExp||e instanceof Function},Dn=function(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};e&&typeof e==`object`||(e={}),e=Se(e),xn=Sn.indexOf(e.PARSER_MEDIA_TYPE)===-1?`text/html`:e.PARSER_MEDIA_TYPE,Z=xn===`application/xhtml+xml`?pe:b,R=M(e,`ALLOWED_TAGS`,Rt,{transform:Z}),z=M(e,`ALLOWED_ATTR`,zt,{transform:Z}),pn=M(e,`ALLOWED_NAMESPACES`,mn,{transform:pe}),sn=M(e,`ADD_URI_SAFE_ATTR`,cn,{transform:Z,base:cn}),an=M(e,`ADD_DATA_URI_TAGS`,on,{transform:Z,base:on}),Y=M(e,`FORBID_CONTENTS`,rn,{transform:Z}),Bt=M(e,`FORBID_TAGS`,h(null),{transform:Z}),Vt=M(e,`FORBID_ATTR`,h(null),{transform:Z}),J=C(e,`USE_PROFILES`)?e.USE_PROFILES&&typeof e.USE_PROFILES==`object`?Se(e.USE_PROFILES):e.USE_PROFILES:!1,Ht=e.ALLOW_ARIA_ATTR!==!1,Ut=e.ALLOW_DATA_ATTR!==!1,Wt=e.ALLOW_UNKNOWN_PROTOCOLS||!1,Gt=e.ALLOW_SELF_CLOSE_IN_ATTR!==!1,H=e.SAFE_FOR_TEMPLATES||!1,U=e.SAFE_FOR_XML!==!1,W=e.WHOLE_DOCUMENT||!1,G=e.RETURN_DOM||!1,Xt=e.RETURN_DOM_FRAGMENT||!1,Zt=e.RETURN_TRUSTED_TYPE||!1,Yt=e.FORCE_BODY||!1,Qt=e.SANITIZE_DOM!==!1,$t=e.SANITIZE_NAMED_PROPS||!1,tn=e.KEEP_CONTENT!==!1,nn=e.IN_PLACE||!1,Lt=Ee(e.ALLOWED_URI_REGEXP)?e.ALLOWED_URI_REGEXP:Ke,dn=typeof e.NAMESPACE==`string`?e.NAMESPACE:X,gn=ut(e,`MATHML_TEXT_INTEGRATION_POINTS`,hn),vn=ut(e,`HTML_INTEGRATION_POINTS`,_n);let t=ut(e,`CUSTOM_ELEMENT_HANDLING`,yn);if(B=h(null),C(t,`tagNameCheck`)&&En(t.tagNameCheck)&&(B.tagNameCheck=t.tagNameCheck),C(t,`attributeNameCheck`)&&En(t.attributeNameCheck)&&(B.attributeNameCheck=t.attributeNameCheck),C(t,`allowCustomizedBuiltInElements`)&&typeof t.allowCustomizedBuiltInElements==`boolean`&&(B.allowCustomizedBuiltInElements=t.allowCustomizedBuiltInElements),m(B),H&&(Ut=!1),Xt&&(G=!0),J&&((C(e,`ALLOWED_TAGS`)||C(e,`ALLOWED_ATTR`))&&typeof console<`u`&&typeof console.warn==`function`&&console.warn(`DOMPurify: USE_PROFILES overrides ALLOWED_TAGS and ALLOWED_ATTR. Do not use these options together.`),R=k({},Ne),z=h(null),J.html===!0&&(k(R,De),k(z,Pe)),J.svg===!0&&(k(R,Oe),k(z,Fe),k(z,Le)),J.svgFilters===!0&&(k(R,ke),k(z,Fe),k(z,Le)),J.mathMl===!0&&(k(R,je),k(z,Ie),k(z,Le))),V.tagCheck=null,V.attributeCheck=null,C(e,`ADD_TAGS`)&&(typeof e.ADD_TAGS==`function`?V.tagCheck=e.ADD_TAGS:y(e.ADD_TAGS)&&(R===Rt&&(R=Ce(R)),k(R,e.ADD_TAGS,Z))),C(e,`ADD_ATTR`)&&(typeof e.ADD_ATTR==`function`?V.attributeCheck=e.ADD_ATTR:y(e.ADD_ATTR)&&(z===zt&&(z=Ce(z)),k(z,e.ADD_ATTR,Z))),C(e,`ADD_FORBID_CONTENTS`)&&y(e.ADD_FORBID_CONTENTS)&&(Y===rn&&(Y=Ce(Y)),k(Y,e.ADD_FORBID_CONTENTS,Z)),tn&&(R[`#text`]=!0),W&&k(R,[`html`,`head`,`body`]),R.table&&(R.tbody=!0,delete Bt.tbody),e.TRUSTED_TYPES_POLICY){if(typeof e.TRUSTED_TYPES_POLICY.createHTML!=`function`)throw E(`TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.`);if(typeof e.TRUSTED_TYPES_POLICY.createScriptURL!=`function`)throw E(`TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.`);let t=F;F=e.TRUSTED_TYPES_POLICY;try{I=yt(``)}catch(e){throw F=t,e}}else e.TRUSTED_TYPES_POLICY===null?(F=void 0,I=``):(F===void 0&&(F=St()),F&&typeof I==`string`&&(I=yt(``)));Cn=p(e)},On=k({},[...Oe,...ke,...Ae]),kn=k({},[...je,...Me]),An=function(e,t,n){return t===X?e===`svg`:t===ln?e===`svg`&&(n===`annotation-xml`||gn[n]):!!On[e]},jn=function(e,t,n){return t===X?e===`math`:t===un?e===`math`&&vn[n]:!!kn[e]},Mn=function(e,t,n){return t===un&&!vn[n]||t===ln&&!gn[n]?!1:!kn[e]&&(bn[e]||!On[e])},Nn=function(e){let t=pt(e),n=b(P(e)),r=S(e),i=dn,a=`template`;return r&&N(r)===j.element&&(i=pt(r),a=b(P(r))),pn[t]?t===un?An(n,i,a):t===ln?jn(n,i,a):t===X?Mn(n,i,a):xn===`application/xhtml+xml`:!1},Q=function(e){re(t.removed,{element:e}),Yn(e);try{S(e).removeChild(e)}catch(t){if(_(e),!S(e))throw E(`a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place`)}},Pn=function(e,t,n){try{ve(e,t)}catch(t){try{e.removeAttribute(n)}catch(e){}}},Fn=function(e){zn(e);let t=x(e);t&&v(ie(t),t=>{try{ee(e,t)}catch(e){}}),N(e)===j.element&&Ln(e,!1)},In=function(e,n,r){if(!r)try{r=n.getAttributeNode(e)}catch(e){r=null}if(re(t.removed,{attribute:r||null,from:n}),r)Pn(n,r,e);else try{n.removeAttribute(e)}catch(e){}if(e===`is`){if(G||Xt)try{Q(n)}catch(e){}else try{n.setAttribute(e,``)}catch(e){}}},Ln=function(e,t){let n=be(e);if(n)for(let r=n.length-1;r>=0;--r){let i=n[r],a=i&&i.name;typeof a==`string`&&!(t&&z[Z(a)])&&Pn(e,i,a)}},Rn=function(e,t){let n=arguments.length>2&&arguments[2]!==void 0&&arguments[2],r=[e];for(;r.length>0;){let e=r.pop();if(t(e)===!1)continue;if(n&&N(e)===j.element){let t=w(e);sr(t)&&r.push(t)}let i=x(e);if(i)for(let e=i.length-1;e>=0;--e)r.push(i[e])}},zn=function(e){Rn(e,e=>{N(e)===j.element&&Ln(e,!0)})},Bn=function(e){let t=[];return Rn(e,e=>{t.push(e)},!0),t},Vn=function(e){let t=null;return d&&v(e,e=>{N(e)===j.element&&Z(P(e))===`selectedcontent`&&(t=t||new d(()=>void 0),t.observe(e,{childList:!0}))}),t},Hn=function(e){v(e.takeRecords(),e=>{v(e.addedNodes,zn),v(e.removedNodes,zn)}),e.disconnect()},Un=function(e,t){let n=oe();v(Bn(e),e=>{N(e)===j.element&&se(n,e)}),v(t,e=>{N(e)===j.element&&!ce(n,e)&&Ln(e,!0)})},Wn=function(e,n){let r=!1;return v(t.removed,t=>{t.element&&(r=r||t.element===e,zn(t.element))}),Un(e,n),r},Gn=function(e,t){Fn(e),Wn(e,t)},Kn=function(e,t){let n=K,r=null,i=()=>(r||(r=oe(),v(t,e=>{se(r,e)})),r);for(let t=0;;t++){let r=Bn(e),a=[e],o=!1;if(v(r,e=>{N(e)===j.documentFragment?re(a,e):!o&&!ce(n,e)&&(o=ce(i(),e))}),!o)return;if(t>=8)throw E(`the tree kept changing during in-place sanitization; refusing to return it`);v(a,(t,n)=>{qn(t,n>0,e,i())})}},qn=function(e,t,n,r){let i=$n(e),a;for(;a=i.nextNode();)ce(r,a)&&!ce(K,a)&&(t&&$(L.uponSanitizeShadowNode,a,null),Cr(a,n))},Jn=function(e){if(!K)return;se(K,e);let t=de(q,e);if(t!==void 0){if(t>=8)throw E(`the tree kept changing during in-place sanitization; refusing to return it`);fe(q,e,t+1)}},Yn=function(e){K&&(le(K,e),de(q,e)===void 0&&fe(q,e,0))},Xn=function(e,t){return U?e===`patchsrc`||e===`for`&&t!==`label`&&t!==`output`:!1},Zn=function(e){U&&Rn(e,e=>{let t=N(e);if(t===j.processingInstruction||t===j.comment&&T(Qe,e.data)){try{_(e)}catch(e){}return!1}if(t===j.element){let t=e,n=Z(P(e));try{t.hasAttribute&&t.hasAttribute(`patchsrc`)&&t.removeAttribute(`patchsrc`),t.hasAttribute&&t.hasAttribute(`for`)&&Xn(`for`,n)&&t.removeAttribute(`for`)}catch(e){}}return!0})},Qn=function(e){let t=null,r=null;if(Yt)e=`<remove></remove>`+e;else{let t=me(e,rt);r=t&&t[0]}xn===`application/xhtml+xml`&&dn===X&&(e=`<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>`+e+`</body></html>`);let i=F?yt(e):e;if(dn===X)try{t=new u().parseFromString(i,xn)}catch(e){}if(!t||!t.documentElement){t=wt.createDocument(dn,`template`,null);try{t.documentElement.innerHTML=fn?I:i}catch(e){}}let a=t.body||t.documentElement;return e&&r&&a.insertBefore(n.createTextNode(r),a.childNodes[0]||null),dn===X?Dt.call(t,W?`html`:`body`)[0]:W?t.documentElement:a},$n=function(e){let t=arguments.length>1&&arguments[1]!==void 0&&arguments[1],n=xe?xe(e):e.ownerDocument;return Tt.call(n||e,e,(t?0:l.SHOW_ELEMENT)|l.SHOW_COMMENT|l.SHOW_TEXT|l.SHOW_PROCESSING_INSTRUCTION|l.SHOW_CDATA_SECTION,null)},er=function(e){return e=he(e,kt,` `),e=he(e,At,` `),e=he(e,jt,` `),e},tr=function(e){var t;ir(e);let n=(t=e.querySelectorAll)==null?void 0:t.call(e,`template`);n&&v(n,e=>{sr(e.content)&&tr(e.content)})},nr=k({},[`caption`,`colgroup`,`col`,`thead`,`tbody`,`tfoot`,`tr`,`td`,`th`,`style`,`script`,`template`]),rr=function(e){var t;if(xn===`application/xhtml+xml`)return;let n=(t=e.querySelectorAll)==null?void 0:t.call(e,`table,tbody,thead,tfoot,tr,colgroup`);n&&n.length!==0&&v(n,t=>{v(ie(x(t)),n=>{let r=N(n);if(!(r===j.text?T(He,n.data):r===j.element&&!nr[b(P(n))]))return;let i=t;for(;i&&b(P(i))!==`table`;)i=i===e?null:S(i);let a=i&&i!==e?S(i):null;if(a)try{a.insertBefore(n,i)}catch(e){}})})},ir=function(e){rr(e),e.normalize();let t=$n(e,!0),n=null,r=t.nextNode();for(;r;){let e=r.data;if(T(Ue,e)&&(e=he(e,Ue,``),r.data=e),T(Ve,e)&&(e=er(e),r.data=e),e&&N(r)===j.text){if(n){let t=n.data,r=t[t.length-1]+e[0];T(Ve,r)&&(n.data=er(t+e[0]))}n=r}r=t.nextNode()}},ar=function(e){let t=O?O(e):null;return typeof t!=`string`||Z(t)!==`form`?!1:typeof e.nodeName!=`string`||typeof e.textContent!=`string`||typeof e.removeChild!=`function`||e.attributes!==be(e)||typeof e.removeAttribute!=`function`||typeof e.removeAttributeNode!=`function`||typeof e.getAttributeNode!=`function`||typeof e.setAttribute!=`function`||typeof e.namespaceURI!=`string`||typeof e.insertBefore!=`function`||typeof e.hasChildNodes!=`function`||e.nodeType!==D(e)||e.childNodes!==x(e)},or=function(e){if(!D||typeof e!=`object`||!e)return null;try{let t=D(e);return typeof t==`number`?t:null}catch(e){return null}},sr=function(e){return or(e)===j.documentFragment},cr=function(e){return or(e)!==null};function $(e,n,r){e.length!==0&&v(e,e=>{e.call(t,n,r,Cn)})}let lr=function(e,t){let n=!!ot[t],r=!!it[t];return!n&&!r&&!at[t]||pt(e)!==X?!1:n?e.hasChildNodes():cr(e.firstElementChild)?!0:r&&typeof e.textContent==`string`&&T(Ze,e.textContent)},ur=function(e,t,n,r){return!!(U&&n===j.element&&(t!==`body`||S(e)!==r)&&e.hasChildNodes()&&!cr(e.firstElementChild)&&T(Ze,e.textContent)&&T(Ze,e.innerHTML)||U&&n===j.element&&lr(e,t)||n===j.processingInstruction||U&&n===j.comment&&T($e,e.data))},dr=function(e,t){return e instanceof RegExp?T(e,t):e instanceof Function&&!!e(t,...[...arguments].slice(2))},fr=function(e,t,n){if(!Bt[t]&&vr(t)&&dr(B.tagNameCheck,t))return!1;if(tn&&!Y[t]&&!Y[b(t)]){let t=S(e),r=x(e);if(r&&t&&e!==n){let n=r.length;for(let i=n-1;i>=0;--i)t.insertBefore(r[i],ye(e))}}return Q(e),!0},pr=function(e,t,n,r){return e.length===0?t:t===n||t===r?Ce(t):t},mr=function(e,t){return e===t||S(e)!==null?!1:(nn&&zn(e),Yn(e),!0)},hr=function(e,n){if(Jn(e),$(L.beforeSanitizeElements,e,null),mr(e,n))return!0;if(ar(e))return Q(e),!0;let r=Z(P(e)),i=N(e);if(R=pr(L.uponSanitizeElement,R,Rt,qt),$(L.uponSanitizeElement,e,{tagName:r,allowedTags:R}),mr(e,n))return!0;if(ur(e,r,i,n))return Q(e),!0;if((Bt[r]||!(V.tagCheck instanceof Function&&V.tagCheck(r))&&!R[r])&&fr(e,r,n))return!0;if(i===j.element&&!Nn(e)||(r===`noscript`||r===`noembed`||r===`noframes`)&&T(et,e.innerHTML))return Q(e),!0;if(H&&i===j.text){let n=e.textContent,r=er(n);n!==r&&(re(t.removed,{element:e.cloneNode()}),e.textContent=r)}return $(L.afterSanitizeElements,e,null),mr(e,n)},gr=function(e,t,r){if(Vt[t]||Xn(t,e)||Qt&&(t===`id`||t===`name`)&&(r in n||r in Tn))return!1;let i=z[t]||V.attributeCheck instanceof Function&&V.attributeCheck(t,e);if(Ut&&T(Mt,t)||Ht&&T(Nt,t))return!0;if(!i)return vr(e)&&dr(B.tagNameCheck,e)&&dr(B.attributeNameCheck,t,e)||t===`is`&&B.allowCustomizedBuiltInElements&&dr(B.tagNameCheck,r);if(sn[t])return!0;let a=he(r,Ft,``);return T(Lt,a)||(t===`src`||t===`xlink:href`||t===`href`)&&e!==`script`&&ge(r,`data:`)===0&&an[e]||Wt&&!T(Pt,a)?!0:!r},_r=k({},[`annotation-xml`,`color-profile`,`font-face`,`font-face-format`,`font-face-name`,`font-face-src`,`font-face-uri`,`missing-glyph`]),vr=function(e){return!_r[b(e)]&&T(It,e)},yr=function(e,t,n,r){if(F&&typeof f==`object`&&typeof f.getAttributeType==`function`&&!n)switch(f.getAttributeType(e,t)){case`TrustedHTML`:return yt(r);case`TrustedScriptURL`:return xt(r)}return r},br=function(e,t,n,r){try{return n?e.setAttributeNS(n,t,r):e.setAttribute(t,r),!ar(e)||(Q(e),!1)}catch(n){return In(t,e),!1}},xr=function(e,t){return U&&T(nt,t)?!0:b(e)===`attributename`&&ge(t,`href`)!==-1},Sr=function(e,n){if($(L.beforeSanitizeAttributes,e,null),mr(e,n))return;let r=mt(e);if(!r||ar(e))return;z=pr(L.uponSanitizeAttribute,z,zt,Jt);let i={attrName:``,attrValue:``,keepAttr:!0,allowedAttributes:z,forceKeepAttr:void 0},a=r.length,o=Z(P(e));for(;a--;){let n=r[a];if(!n)continue;let s=n.name,c=n.namespaceURI,l=n.value,u=Z(s),d=l,f=s===`value`?d:_e(d),p=!1;i.attrName=u,i.attrValue=f,i.keepAttr=!0,i.forceKeepAttr=void 0,$(L.uponSanitizeAttribute,e,i),f=i.attrValue,$t&&(u===`id`||u===`name`)&&ge(f,en)!==0&&(In(s,e,n),f=en+f,p=!0),xr(s,f)?In(s,e,n):i.forceKeepAttr||(i.keepAttr?!Gt&&T(tt,f)?In(s,e,n):(H&&(f=er(f)),gr(o,u,f)?(f=yr(o,u,c,f),f!==d&&br(e,s,c,f)&&p&&ne(t.removed)):In(s,e,n)):In(s,e,n))}$(L.afterSanitizeAttributes,e,null),mr(e,n)},Cr=function(e,t){hr(e,t),Sr(e,t),sr(e.content)&&wr(e.content)},wr=function(e){let t=null,n=$n(e);for($(L.beforeSanitizeShadowDOM,e,null);t=n.nextNode();)if($(L.uponSanitizeShadowNode,t,null),Cr(t,e),N(t)===j.element){let e=w(t);sr(e)&&(Tr(e),wr(e))}H&&ir(e),$(L.afterSanitizeShadowDOM,e,null)},Tr=function(e){let t=[{node:e,shadow:null}];for(;t.length>0;){let e=t.pop();if(e.shadow){wr(e.shadow);continue}let n=e.node,r=N(n)===j.element,i=x(n);if(i)for(let e=i.length-1;e>=0;--e)t.push({node:i[e],shadow:null});if(r){let e=O?O(n):null;if(typeof e==`string`&&Z(e)===`template`){let e=n.content;sr(e)&&t.push({node:e,shadow:null})}}if(r){let e=w(n);sr(e)&&t.push({node:null,shadow:e},{node:e,shadow:null})}}},Er=function(e){let n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},i=null,a=null,o=null,s=null;if(fn=!e,fn&&(e=`<!-->`),typeof e!=`string`&&!cr(e)&&(e=we(e),typeof e!=`string`))throw E(`dirty is not a string, aborting`);if(!t.isSupported)return e;Kt?(R=qt,z=Jt):Dn(n),wn=Cn,t.removed=[];let c=nn&&typeof e!=`string`&&cr(e),l=[],u=K,d=q;if(c){Zn(e),l=Bn(e);let t=P(e);if(typeof t==`string`){let n=Z(t);if(!R[n]||Bt[n])throw Gn(e,l),E(`root node is forbidden and cannot be sanitized in-place`)}if(ar(e))throw Gn(e,l),E(`root node is clobbered and cannot be sanitized in-place`);K=oe(),q=ue()}else if(cr(e)){i=Qn(`<!---->`);let t=i.ownerDocument;a=t.importNode(e,!0);let n=a.nodeType===j.element&&pt(a)===X;n&&t.body&&a.nodeName===`BODY`?(t.documentElement.replaceChild(a,t.body),i=a):n&&a.nodeName===`HTML`?(t.replaceChild(a,t.documentElement),i=a):i.appendChild(a),Tr(i)}else{if(!G&&!H&&!W&&e.indexOf(`<`)===-1)return bt(e);if(i=Qn(e),!i)return G?null:Zt?I:``}i&&Yt&&Q(i.firstChild);let f=c?e:i,p=null;try{c&&(p=Vn(l),Tr(e));let t=$n(f);for(;o=t.nextNode();)Cr(o,f);c&&Kn(e,l)}catch(t){throw c&&Gn(e,l),t}finally{p&&Hn(p),K=u,q=d}if(c){if(Wn(e,l))throw E(`a node selected for removal could not be safely returned; refusing to sanitize in place`);return H&&tr(e),e}if(G){if(H&&tr(i),Xt)for(s=Et.call(i.ownerDocument);i.firstChild;)s.appendChild(i.firstChild);else s=i;return(z.shadowroot||z.shadowrootmode)&&(s=Ot.call(r,s,!0)),s}H&&ir(i);let m=W?i.outerHTML:i.innerHTML;return W&&R[`!doctype`]&&i.ownerDocument&&i.ownerDocument.doctype&&i.ownerDocument.doctype.name&&T(Ye,i.ownerDocument.doctype.name)&&(m=`<!DOCTYPE `+i.ownerDocument.doctype.name+`>
`+m),bt(m)};return t.sanitize=function(e){let n=arguments.length>1&&arguments[1]!==void 0?arguments[1]:{},r=wn,i=R,a=z,o=t.removed;wn=null;try{return Er(e,n)}finally{wn=r,r&&(Kt||Dn(r),R=i,z=a,t.removed=o)}},t.setConfig=function(){let e=arguments.length>0&&arguments[0]!==void 0?arguments[0]:{};Dn(e),Kt=!0,qt=R,Jt=z},t.clearConfig=function(){Cn=null,Kt=!1,qt=null,Jt=null,F=ht,I=``},t.isValidAttribute=function(e,t,n){Cn||Dn({});let r=Z(e),i=Z(t);return typeof n==`string`&&(xr(t,n)||!Gt&&T(tt,n))?!1:gr(r,i,n)},t.addHook=function(e,t){typeof t==`function`&&C(L,e)&&re(L[e],t)},t.removeHook=function(e,t){if(C(L,e)){if(t!==void 0){let n=te(L[e],t);return n===-1?void 0:ae(L[e],n,1)[0]}return ne(L[e])}},t.removeHooks=function(e){C(L,e)&&(L[e]=[])},t.removeAllHooks=function(){L=lt()},t}return dt()});
;
/*! fast-xml-parser 4.5.2 https://github.com/NaturalIntelligence/fast-xml-parser @license MIT
    Vendored bundle: 29299 bytes (includes its strnum dependency, MIT).
MIT License

Copyright (c) 2017 Amit Kumar Gupta

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(()=>{var Te=Object.create;var{getPrototypeOf:ye,defineProperty:L,getOwnPropertyNames:we}=Object;var B=Object.prototype.hasOwnProperty;function Ae(e){return this[e]}var me,Ie,Pe=(e,t,s)=>{var i=e!=null&&typeof e==="object";if(i){var r=t?me??=new WeakMap:Ie??=new WeakMap,n=r.get(e);if(n)return n}s=e!=null?Te(ye(e)):{};let f=t||!e||!e.__esModule||!B.call(e,"default")?L(s,"default",{value:e,enumerable:!0}):s;if(e&&typeof e==="object"||typeof e==="function"){for(let u of we(e))if(!B.call(f,u))L(f,u,{get:Ae.bind(e,u),enumerable:!0})}if(i)r.set(e,f);return f};var b=(e,t)=>()=>(t||e((t={exports:{}}).exports,t),t.exports);var O=b(function(E){var Oe=":A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040",X="[:A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD]["+Oe+"]*",Ce=new RegExp("^"+X+"$"),xe=function(e,t){let s=[],i=t.exec(e);while(i){let r=[];r.startIndex=t.lastIndex-i[0].length;let n=i.length;for(let f=0;f<n;f++)r.push(i[f]);s.push(r),i=t.exec(e)}return s},Ve=function(e){let t=Ce.exec(e);return!(t===null||typeof t>"u")};E.isExist=function(e){return typeof e<"u"};E.isEmptyObject=function(e){return Object.keys(e).length===0};E.merge=function(e,t,s){if(t){let i=Object.keys(t),r=i.length;for(let n=0;n<r;n++)if(s==="strict")e[i[n]]=[t[i[n]]];else e[i[n]]=t[i[n]]}};E.getValue=function(e){if(E.isExist(e))return e;else return""};E.isName=Ve;E.getAllMatches=xe;E.nameRegexp=X});var V=b(function(G){var A=O(),ve={allowBooleanAttributes:!1,unpairedTags:[]};G.validate=function(e,t){t=Object.assign({},ve,t);let s=[],i=!1,r=!1;if(e[0]==="\uFEFF")e=e.substr(1);for(let n=0;n<e.length;n++)if(e[n]==="<"&&e[n+1]==="?"){if(n+=2,n=M(e,n),n.err)return n}else if(e[n]==="<"){let f=n;if(n++,e[n]==="!"){n=R(e,n);continue}else{let u=!1;if(e[n]==="/")u=!0,n++;let o="";for(;n<e.length&&e[n]!==">"&&e[n]!==" "&&e[n]!=="\t"&&e[n]!==`
`&&e[n]!=="\r";n++)o+=e[n];if(o=o.trim(),o[o.length-1]==="/")o=o.substring(0,o.length-1),n--;if(!qe(o)){let d;if(o.trim().length===0)d="Invalid space after '<'.";else d="Tag '"+o+"' is an invalid name.";return h("InvalidTag",d,p(e,n))}let a=_e(e,n);if(a===!1)return h("InvalidAttr","Attributes for '"+o+"' have open quote.",p(e,n));let l=a.value;if(n=a.index,l[l.length-1]==="/"){let d=n-l.length;l=l.substring(0,l.length-1);let c=k(l,t);if(c===!0)i=!0;else return h(c.err.code,c.err.msg,p(e,d+c.err.line))}else if(u)if(!a.tagClosed)return h("InvalidTag","Closing tag '"+o+"' doesn't have proper closing.",p(e,n));else if(l.trim().length>0)return h("InvalidTag","Closing tag '"+o+"' can't have attributes or invalid starting.",p(e,f));else if(s.length===0)return h("InvalidTag","Closing tag '"+o+"' has not been opened.",p(e,f));else{let d=s.pop();if(o!==d.tagName){let c=p(e,d.tagStartPos);return h("InvalidTag","Expected closing tag '"+d.tagName+"' (opened in line "+c.line+", col "+c.col+") instead of closing tag '"+o+"'.",p(e,f))}if(s.length==0)r=!0}else{let d=k(l,t);if(d!==!0)return h(d.err.code,d.err.msg,p(e,n-l.length+d.err.line));if(r===!0)return h("InvalidXml","Multiple possible root nodes found.",p(e,n));else if(t.unpairedTags.indexOf(o)!==-1);else s.push({tagName:o,tagStartPos:f});i=!0}for(n++;n<e.length;n++)if(e[n]==="<")if(e[n+1]==="!"){n++,n=R(e,n);continue}else if(e[n+1]==="?"){if(n=M(e,++n),n.err)return n}else break;else if(e[n]==="&"){let d=Be(e,n);if(d==-1)return h("InvalidChar","char '&' is not expected.",p(e,n));n=d}else if(r===!0&&!q(e[n]))return h("InvalidXml","Extra text at the end",p(e,n));if(e[n]==="<")n--}}else{if(q(e[n]))continue;return h("InvalidChar","char '"+e[n]+"' is not expected.",p(e,n))}if(!i)return h("InvalidXml","Start tag expected.",1);else if(s.length==1)return h("InvalidTag","Unclosed tag '"+s[0].tagName+"'.",p(e,s[0].tagStartPos));else if(s.length>0)return h("InvalidXml","Invalid '"+JSON.stringify(s.map((n)=>n.tagName),null,4).replace(/\r?\n/g,"")+"' found.",{line:1,col:1});return!0};function q(e){return e===" "||e==="\t"||e===`
`||e==="\r"}function M(e,t){let s=t;for(;t<e.length;t++)if(e[t]=="?"||e[t]==" "){let i=e.substr(s,t-s);if(t>5&&i==="xml")return h("InvalidXml","XML declaration allowed only at the start of the document.",p(e,t));else if(e[t]=="?"&&e[t+1]==">"){t++;break}else continue}return t}function R(e,t){if(e.length>t+5&&e[t+1]==="-"&&e[t+2]==="-"){for(t+=3;t<e.length;t++)if(e[t]==="-"&&e[t+1]==="-"&&e[t+2]===">"){t+=2;break}}else if(e.length>t+8&&e[t+1]==="D"&&e[t+2]==="O"&&e[t+3]==="C"&&e[t+4]==="T"&&e[t+5]==="Y"&&e[t+6]==="P"&&e[t+7]==="E"){let s=1;for(t+=8;t<e.length;t++)if(e[t]==="<")s++;else if(e[t]===">"){if(s--,s===0)break}}else if(e.length>t+9&&e[t+1]==="["&&e[t+2]==="C"&&e[t+3]==="D"&&e[t+4]==="A"&&e[t+5]==="T"&&e[t+6]==="A"&&e[t+7]==="["){for(t+=8;t<e.length;t++)if(e[t]==="]"&&e[t+1]==="]"&&e[t+2]===">"){t+=2;break}}return t}var Fe='"',Se="'";function _e(e,t){let s="",i="",r=!1;for(;t<e.length;t++){if(e[t]===Fe||e[t]===Se)if(i==="")i=e[t];else if(i!==e[t]);else i="";else if(e[t]===">"){if(i===""){r=!0;break}}s+=e[t]}if(i!=="")return!1;return{value:s,index:t,tagClosed:r}}var Le=new RegExp(`(\\s*)([^\\s=]+)(\\s*=)?(\\s*(['"])(([\\s\\S])*?)\\5)?`,"g");function k(e,t){let s=A.getAllMatches(e,Le),i={};for(let r=0;r<s.length;r++){if(s[r][1].length===0)return h("InvalidAttr","Attribute '"+s[r][2]+"' has no space in starting.",I(s[r]));else if(s[r][3]!==void 0&&s[r][4]===void 0)return h("InvalidAttr","Attribute '"+s[r][2]+"' is without value.",I(s[r]));else if(s[r][3]===void 0&&!t.allowBooleanAttributes)return h("InvalidAttr","boolean attribute '"+s[r][2]+"' is not allowed.",I(s[r]));let n=s[r][2];if(!Xe(n))return h("InvalidAttr","Attribute '"+n+"' is an invalid name.",I(s[r]));if(!i.hasOwnProperty(n))i[n]=1;else return h("InvalidAttr","Attribute '"+n+"' is repeated.",I(s[r]))}return!0}function $e(e,t){let s=/\d/;if(e[t]==="x")t++,s=/[\da-fA-F]/;for(;t<e.length;t++){if(e[t]===";")return t;if(!e[t].match(s))break}return-1}function Be(e,t){if(t++,e[t]===";")return-1;if(e[t]==="#")return t++,$e(e,t);let s=0;for(;t<e.length;t++,s++){if(e[t].match(/\w/)&&s<20)continue;if(e[t]===";")break;return-1}return t}function h(e,t,s){return{err:{code:e,msg:t,line:s.line||s,col:s.col}}}function Xe(e){return A.isName(e)}function qe(e){return A.isName(e)}function p(e,t){let s=e.substring(0,t).split(/\r?\n/);return{line:s.length,col:s[s.length-1].length+1}}function I(e){return e.startIndex+e[1].length}});var U=b(function(v){var Z={preserveOrder:!1,attributeNamePrefix:"@_",attributesGroupName:!1,textNodeName:"#text",ignoreAttributes:!0,removeNSPrefix:!1,allowBooleanAttributes:!1,parseTagValue:!0,parseAttributeValue:!1,trimValues:!0,cdataPropName:!1,numberParseOptions:{hex:!0,leadingZeros:!0,eNotation:!0},tagValueProcessor:function(e,t){return t},attributeValueProcessor:function(e,t){return t},stopNodes:[],alwaysCreateTextNode:!1,isArray:()=>!1,commentPropName:!1,unpairedTags:[],processEntities:!0,htmlEntities:!1,ignoreDeclaration:!1,ignorePiTags:!1,transformTagName:!1,transformAttributeName:!1,updateTag:function(e,t,s){return e}},Me=function(e){return Object.assign({},Z,e)};v.buildOptions=Me;v.defaultOptions=Z});var W=b(function(Mt,J){class Y{constructor(e){this.tagname=e,this.child=[],this[":@"]={}}add(e,t){if(e==="__proto__")e="#__proto__";this.child.push({[e]:t})}addChild(e){if(e.tagname==="__proto__")e.tagname="#__proto__";if(e[":@"]&&Object.keys(e[":@"]).length>0)this.child.push({[e.tagname]:e.child,[":@"]:e[":@"]});else this.child.push({[e.tagname]:e.child})}}J.exports=Y});var z=b(function(Rt,Q){var K=O();function Re(e,t){let s={};if(e[t+3]==="O"&&e[t+4]==="C"&&e[t+5]==="T"&&e[t+6]==="Y"&&e[t+7]==="P"&&e[t+8]==="E"){t=t+9;let i=1,r=!1,n=!1,f="";for(;t<e.length;t++)if(e[t]==="<"&&!n){if(r&&Ze(e,t)){t+=7;let u,o;if([u,o,t]=ke(e,t+1),o.indexOf("&")===-1)s[We(u)]={regx:RegExp(`&${u};`,"g"),val:o}}else if(r&&Ue(e,t))t+=8;else if(r&&Ye(e,t))t+=8;else if(r&&Je(e,t))t+=9;else if(Ge)n=!0;else throw Error("Invalid DOCTYPE");i++,f=""}else if(e[t]===">"){if(n){if(e[t-1]==="-"&&e[t-2]==="-")n=!1,i--}else i--;if(i===0)break}else if(e[t]==="[")r=!0;else f+=e[t];if(i!==0)throw Error("Unclosed DOCTYPE")}else throw Error("Invalid Tag instead of DOCTYPE");return{entities:s,i:t}}function ke(e,t){let s="";for(;t<e.length&&(e[t]!=="'"&&e[t]!=='"');t++)s+=e[t];if(s=s.trim(),s.indexOf(" ")!==-1)throw Error("External entites are not supported");let i=e[t++],r="";for(;t<e.length&&e[t]!==i;t++)r+=e[t];return[s,r,t]}function Ge(e,t){if(e[t+1]==="!"&&e[t+2]==="-"&&e[t+3]==="-")return!0;return!1}function Ze(e,t){if(e[t+1]==="!"&&e[t+2]==="E"&&e[t+3]==="N"&&e[t+4]==="T"&&e[t+5]==="I"&&e[t+6]==="T"&&e[t+7]==="Y")return!0;return!1}function Ue(e,t){if(e[t+1]==="!"&&e[t+2]==="E"&&e[t+3]==="L"&&e[t+4]==="E"&&e[t+5]==="M"&&e[t+6]==="E"&&e[t+7]==="N"&&e[t+8]==="T")return!0;return!1}function Ye(e,t){if(e[t+1]==="!"&&e[t+2]==="A"&&e[t+3]==="T"&&e[t+4]==="T"&&e[t+5]==="L"&&e[t+6]==="I"&&e[t+7]==="S"&&e[t+8]==="T")return!0;return!1}function Je(e,t){if(e[t+1]==="!"&&e[t+2]==="N"&&e[t+3]==="O"&&e[t+4]==="T"&&e[t+5]==="A"&&e[t+6]==="T"&&e[t+7]==="I"&&e[t+8]==="O"&&e[t+9]==="N")return!0;return!1}function We(e){if(K.isName(e))return e;else throw Error(`Invalid entity name ${e}`)}Q.exports=Re});var j=b(function(kt,H){var Ke=/^[-+]?0x[a-fA-F0-9]+$/,Qe=/^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/,ze={hex:!0,leadingZeros:!0,decimalPoint:".",eNotation:!0};function He(e,t={}){if(t=Object.assign({},ze,t),!e||typeof e!=="string")return e;let s=e.trim();if(t.skipLike!==void 0&&t.skipLike.test(s))return e;else if(e==="0")return 0;else if(t.hex&&Ke.test(s))return De(s,16);else if(s.search(/[eE]/)!==-1){let i=s.match(/^([-\+])?(0*)([0-9]*(\.[0-9]*)?[eE][-\+]?[0-9]+)$/);if(i){if(t.leadingZeros)s=(i[1]||"")+i[3];else if(i[2]==="0"&&i[3][0]===".");else return e;return t.eNotation?Number(s):e}else return e}else{let i=Qe.exec(s);if(i){let r=i[1],n=i[2],f=je(i[3]);if(!t.leadingZeros&&n.length>0&&r&&s[2]!==".")return e;else if(!t.leadingZeros&&n.length>0&&!r&&s[1]!==".")return e;else if(t.leadingZeros&&n===e)return 0;else{let u=Number(s),o=""+u;if(o.search(/[eE]/)!==-1)if(t.eNotation)return u;else return e;else if(s.indexOf(".")!==-1)if(o==="0"&&f==="")return u;else if(o===f)return u;else if(r&&o==="-"+f)return u;else return e;if(n)return f===o||r+f===o?u:e;else return s===o||s===r+o?u:e}}else return e}}function je(e){if(e&&e.indexOf(".")!==-1){if(e=e.replace(/0+$/,""),e===".")e="0";else if(e[0]===".")e="0"+e;else if(e[e.length-1]===".")e=e.substr(0,e.length-1);return e}return e}function De(e,t){if(parseInt)return parseInt(e,t);else if(Number.parseInt)return Number.parseInt(e,t);else if(window&&window.parseInt)return window.parseInt(e,t);else throw Error("parseInt, Number.parseInt, window.parseInt are not supported")}H.exports=He});var F=b(function(Gt,D){function et(e){if(typeof e==="function")return e;if(Array.isArray(e))return(t)=>{for(let s of e){if(typeof s==="string"&&t===s)return!0;if(s instanceof RegExp&&s.test(t))return!0}};return()=>!1}D.exports=et});var se=b(function(Zt,te){var C=O(),P=W(),tt=z(),st=j(),nt=F();class ee{constructor(e){this.options=e,this.currentNode=null,this.tagsNodeStack=[],this.docTypeEntities={},this.lastEntities={apos:{regex:/&(apos|#39|#x27);/g,val:"'"},gt:{regex:/&(gt|#62|#x3E);/g,val:">"},lt:{regex:/&(lt|#60|#x3C);/g,val:"<"},quot:{regex:/&(quot|#34|#x22);/g,val:'"'}},this.ampEntity={regex:/&(amp|#38|#x26);/g,val:"&"},this.htmlEntities={space:{regex:/&(nbsp|#160);/g,val:" "},cent:{regex:/&(cent|#162);/g,val:"¢"},pound:{regex:/&(pound|#163);/g,val:"£"},yen:{regex:/&(yen|#165);/g,val:"¥"},euro:{regex:/&(euro|#8364);/g,val:"€"},copyright:{regex:/&(copy|#169);/g,val:"©"},reg:{regex:/&(reg|#174);/g,val:"®"},inr:{regex:/&(inr|#8377);/g,val:"₹"},num_dec:{regex:/&#([0-9]{1,7});/g,val:(t,s)=>String.fromCharCode(Number.parseInt(s,10))},num_hex:{regex:/&#x([0-9a-fA-F]{1,6});/g,val:(t,s)=>String.fromCharCode(Number.parseInt(s,16))}},this.addExternalEntities=rt,this.parseXml=lt,this.parseTextData=it,this.resolveNameSpace=ot,this.buildAttributesMap=ft,this.isItStopNode=ht,this.replaceEntitiesValue=dt,this.readStopNodeData=pt,this.saveTextToParentTag=ct,this.addChild=at,this.ignoreAttributesFn=nt(this.options.ignoreAttributes)}}function rt(e){let t=Object.keys(e);for(let s=0;s<t.length;s++){let i=t[s];this.lastEntities[i]={regex:new RegExp("&"+i+";","g"),val:e[i]}}}function it(e,t,s,i,r,n,f){if(e!==void 0){if(this.options.trimValues&&!i)e=e.trim();if(e.length>0){if(!f)e=this.replaceEntitiesValue(e);let u=this.options.tagValueProcessor(t,e,s,r,n);if(u===null||u===void 0)return e;else if(typeof u!==typeof e||u!==e)return u;else if(this.options.trimValues)return _(e,this.options.parseTagValue,this.options.numberParseOptions);else if(e.trim()===e)return _(e,this.options.parseTagValue,this.options.numberParseOptions);else return e}}}function ot(e){if(this.options.removeNSPrefix){let t=e.split(":"),s=e.charAt(0)==="/"?"/":"";if(t[0]==="xmlns")return"";if(t.length===2)e=s+t[1]}return e}var ut=new RegExp(`([^\\s=]+)\\s*(=\\s*(['"])([\\s\\S]*?)\\3)?`,"gm");function ft(e,t,s){if(this.options.ignoreAttributes!==!0&&typeof e==="string"){let i=C.getAllMatches(e,ut),r=i.length,n={};for(let f=0;f<r;f++){let u=this.resolveNameSpace(i[f][1]);if(this.ignoreAttributesFn(u,t))continue;let o=i[f][4],a=this.options.attributeNamePrefix+u;if(u.length){if(this.options.transformAttributeName)a=this.options.transformAttributeName(a);if(a==="__proto__")a="#__proto__";if(o!==void 0){if(this.options.trimValues)o=o.trim();o=this.replaceEntitiesValue(o);let l=this.options.attributeValueProcessor(u,o,t);if(l===null||l===void 0)n[a]=o;else if(typeof l!==typeof o||l!==o)n[a]=l;else n[a]=_(o,this.options.parseAttributeValue,this.options.numberParseOptions)}else if(this.options.allowBooleanAttributes)n[a]=!0}}if(!Object.keys(n).length)return;if(this.options.attributesGroupName){let f={};return f[this.options.attributesGroupName]=n,f}return n}}var lt=function(e){e=e.replace(/\r\n?/g,`
`);let t=new P("!xml"),s=t,i="",r="";for(let n=0;n<e.length;n++)if(e[n]==="<")if(e[n+1]==="/"){let u=w(e,">",n,"Closing Tag is not closed."),o=e.substring(n+2,u).trim();if(this.options.removeNSPrefix){let d=o.indexOf(":");if(d!==-1)o=o.substr(d+1)}if(this.options.transformTagName)o=this.options.transformTagName(o);if(s)i=this.saveTextToParentTag(i,s,r);let a=r.substring(r.lastIndexOf(".")+1);if(o&&this.options.unpairedTags.indexOf(o)!==-1)throw Error(`Unpaired tag can not be used as closing tag: </${o}>`);let l=0;if(a&&this.options.unpairedTags.indexOf(a)!==-1)l=r.lastIndexOf(".",r.lastIndexOf(".")-1),this.tagsNodeStack.pop();else l=r.lastIndexOf(".");r=r.substring(0,l),s=this.tagsNodeStack.pop(),i="",n=u}else if(e[n+1]==="?"){let u=S(e,n,!1,"?>");if(!u)throw Error("Pi Tag is not closed.");if(i=this.saveTextToParentTag(i,s,r),this.options.ignoreDeclaration&&u.tagName==="?xml"||this.options.ignorePiTags);else{let o=new P(u.tagName);if(o.add(this.options.textNodeName,""),u.tagName!==u.tagExp&&u.attrExpPresent)o[":@"]=this.buildAttributesMap(u.tagExp,r,u.tagName);this.addChild(s,o,r)}n=u.closeIndex+1}else if(e.substr(n+1,3)==="!--"){let u=w(e,"-->",n+4,"Comment is not closed.");if(this.options.commentPropName){let o=e.substring(n+4,u-2);i=this.saveTextToParentTag(i,s,r),s.add(this.options.commentPropName,[{[this.options.textNodeName]:o}])}n=u}else if(e.substr(n+1,2)==="!D"){let u=tt(e,n);this.docTypeEntities=u.entities,n=u.i}else if(e.substr(n+1,2)==="!["){let u=w(e,"]]>",n,"CDATA is not closed.")-2,o=e.substring(n+9,u);i=this.saveTextToParentTag(i,s,r);let a=this.parseTextData(o,s.tagname,r,!0,!1,!0,!0);if(a==null)a="";if(this.options.cdataPropName)s.add(this.options.cdataPropName,[{[this.options.textNodeName]:o}]);else s.add(this.options.textNodeName,a);n=u+2}else{let u=S(e,n,this.options.removeNSPrefix),{tagName:o,rawTagName:a,tagExp:l,attrExpPresent:d,closeIndex:c}=u;if(this.options.transformTagName)o=this.options.transformTagName(o);if(s&&i){if(s.tagname!=="!xml")i=this.saveTextToParentTag(i,s,r,!1)}let N=s;if(N&&this.options.unpairedTags.indexOf(N.tagname)!==-1)s=this.tagsNodeStack.pop(),r=r.substring(0,r.lastIndexOf("."));if(o!==t.tagname)r+=r?"."+o:o;if(this.isItStopNode(this.options.stopNodes,r,o)){let g="";if(l.length>0&&l.lastIndexOf("/")===l.length-1){if(o[o.length-1]==="/")o=o.substr(0,o.length-1),r=r.substr(0,r.length-1),l=o;else l=l.substr(0,l.length-1);n=u.closeIndex}else if(this.options.unpairedTags.indexOf(o)!==-1)n=u.closeIndex;else{let T=this.readStopNodeData(e,a,c+1);if(!T)throw Error(`Unexpected end of ${a}`);n=T.i,g=T.tagContent}let m=new P(o);if(o!==l&&d)m[":@"]=this.buildAttributesMap(l,r,o);if(g)g=this.parseTextData(g,o,r,!0,d,!0,!0);r=r.substr(0,r.lastIndexOf(".")),m.add(this.options.textNodeName,g),this.addChild(s,m,r)}else{if(l.length>0&&l.lastIndexOf("/")===l.length-1){if(o[o.length-1]==="/")o=o.substr(0,o.length-1),r=r.substr(0,r.length-1),l=o;else l=l.substr(0,l.length-1);if(this.options.transformTagName)o=this.options.transformTagName(o);let g=new P(o);if(o!==l&&d)g[":@"]=this.buildAttributesMap(l,r,o);this.addChild(s,g,r),r=r.substr(0,r.lastIndexOf("."))}else{let g=new P(o);if(this.tagsNodeStack.push(s),o!==l&&d)g[":@"]=this.buildAttributesMap(l,r,o);this.addChild(s,g,r),s=g}i="",n=c}}else i+=e[n];return t.child};function at(e,t,s){let i=this.options.updateTag(t.tagname,s,t[":@"]);if(i===!1);else if(typeof i==="string")t.tagname=i,e.addChild(t);else e.addChild(t)}var dt=function(e){if(this.options.processEntities){for(let t in this.docTypeEntities){let s=this.docTypeEntities[t];e=e.replace(s.regx,s.val)}for(let t in this.lastEntities){let s=this.lastEntities[t];e=e.replace(s.regex,s.val)}if(this.options.htmlEntities)for(let t in this.htmlEntities){let s=this.htmlEntities[t];e=e.replace(s.regex,s.val)}e=e.replace(this.ampEntity.regex,this.ampEntity.val)}return e};function ct(e,t,s,i){if(e){if(i===void 0)i=t.child.length===0;if(e=this.parseTextData(e,t.tagname,s,!1,t[":@"]?Object.keys(t[":@"]).length!==0:!1,i),e!==void 0&&e!=="")t.add(this.options.textNodeName,e);e=""}return e}function ht(e,t,s){let i="*."+s;for(let r in e){let n=e[r];if(i===n||t===n)return!0}return!1}function gt(e,t,s=">"){let i,r="";for(let n=t;n<e.length;n++){let f=e[n];if(i){if(f===i)i=""}else if(f==='"'||f==="'")i=f;else if(f===s[0])if(s[1]){if(e[n+1]===s[1])return{data:r,index:n}}else return{data:r,index:n};else if(f==="\t")f=" ";r+=f}}function w(e,t,s,i){let r=e.indexOf(t,s);if(r===-1)throw Error(i);else return r+t.length-1}function S(e,t,s,i=">"){let r=gt(e,t+1,i);if(!r)return;let{data:n,index:f}=r,u=n.search(/\s/),o=n,a=!0;if(u!==-1)o=n.substring(0,u),n=n.substring(u+1).trimStart();let l=o;if(s){let d=o.indexOf(":");if(d!==-1)o=o.substr(d+1),a=o!==r.data.substr(d+1)}return{tagName:o,tagExp:n,closeIndex:f,attrExpPresent:a,rawTagName:l}}function pt(e,t,s){let i=s,r=1;for(;s<e.length;s++)if(e[s]==="<")if(e[s+1]==="/"){let n=w(e,">",s,`${t} is not closed`);if(e.substring(s+2,n).trim()===t){if(r--,r===0)return{tagContent:e.substring(i,s),i:n}}s=n}else if(e[s+1]==="?")s=w(e,"?>",s+1,"StopNode is not closed.");else if(e.substr(s+1,3)==="!--")s=w(e,"-->",s+3,"StopNode is not closed.");else if(e.substr(s+1,2)==="![")s=w(e,"]]>",s,"StopNode is not closed.")-2;else{let n=S(e,s,">");if(n){if((n&&n.tagName)===t&&n.tagExp[n.tagExp.length-1]!=="/")r++;s=n.closeIndex}}}function _(e,t,s){if(t&&typeof e==="string"){let i=e.trim();if(i==="true")return!0;else if(i==="false")return!1;else return st(e,s)}else if(C.isExist(e))return e;else return""}te.exports=ee});var ie=b(function(re){function Nt(e,t){return ne(e,t)}function ne(e,t,s){let i,r={};for(let n=0;n<e.length;n++){let f=e[n],u=bt(f),o="";if(s===void 0)o=u;else o=s+"."+u;if(u===t.textNodeName)if(i===void 0)i=f[u];else i+=""+f[u];else if(u===void 0)continue;else if(f[u]){let a=ne(f[u],t,o),l=Tt(a,t);if(f[":@"])Et(a,f[":@"],o,t);else if(Object.keys(a).length===1&&a[t.textNodeName]!==void 0&&!t.alwaysCreateTextNode)a=a[t.textNodeName];else if(Object.keys(a).length===0)if(t.alwaysCreateTextNode)a[t.textNodeName]="";else a="";if(r[u]!==void 0&&r.hasOwnProperty(u)){if(!Array.isArray(r[u]))r[u]=[r[u]];r[u].push(a)}else if(t.isArray(u,o,l))r[u]=[a];else r[u]=a}}if(typeof i==="string"){if(i.length>0)r[t.textNodeName]=i}else if(i!==void 0)r[t.textNodeName]=i;return r}function bt(e){let t=Object.keys(e);for(let s=0;s<t.length;s++){let i=t[s];if(i!==":@")return i}}function Et(e,t,s,i){if(t){let r=Object.keys(t),n=r.length;for(let f=0;f<n;f++){let u=r[f];if(i.isArray(u,s+"."+u,!0,!0))e[u]=[t[u]];else e[u]=t[u]}}}function Tt(e,t){let{textNodeName:s}=t,i=Object.keys(e).length;if(i===0)return!0;if(i===1&&(e[s]||typeof e[s]==="boolean"||e[s]===0))return!0;return!1}re.prettify=Nt});var le=b(function(Yt,fe){var{buildOptions:yt}=U(),wt=se(),{prettify:At}=ie(),oe=V();class ue{constructor(e){this.externalEntities={},this.options=yt(e)}parse(e,t){if(typeof e==="string");else if(e.toString)e=e.toString();else throw Error("XML data is accepted in String or Bytes[] form.");if(t){if(t===!0)t={};let r=oe.validate(e,t);if(r!==!0)throw Error(`${r.err.msg}:${r.err.line}:${r.err.col}`)}let s=new wt(this.options);s.addExternalEntities(this.externalEntities);let i=s.parseXml(e);if(this.options.preserveOrder||i===void 0)return i;else return At(i,this.options)}addEntity(e,t){if(t.indexOf("&")!==-1)throw Error("Entity value can't have '&'");else if(e.indexOf("&")!==-1||e.indexOf(";")!==-1)throw Error("An entity must be set without '&' and ';'. Eg. use '#xD' for '&#xD;'");else if(t==="&")throw Error("An entity with value '&' is not permitted");else this.externalEntities[e]=t}}fe.exports=ue});var ge=b(function(Jt,he){function mt(e,t){let s="";if(t.format&&t.indentBy.length>0)s=`
`;return de(e,t,"",s)}function de(e,t,s,i){let r="",n=!1;for(let f=0;f<e.length;f++){let u=e[f],o=It(u);if(o===void 0)continue;let a="";if(s.length===0)a=o;else a=`${s}.${o}`;if(o===t.textNodeName){let g=u[o];if(!Pt(a,t))g=t.tagValueProcessor(o,g),g=ce(g,t);if(n)r+=i;r+=g,n=!1;continue}else if(o===t.cdataPropName){if(n)r+=i;r+=`<![CDATA[${u[o][0][t.textNodeName]}]]>`,n=!1;continue}else if(o===t.commentPropName){r+=i+`<!--${u[o][0][t.textNodeName]}-->`,n=!0;continue}else if(o[0]==="?"){let g=ae(u[":@"],t),m=o==="?xml"?"":i,T=u[o][0][t.textNodeName];T=T.length!==0?" "+T:"",r+=m+`<${o}${T}${g}?>`,n=!0;continue}let l=i;if(l!=="")l+=t.indentBy;let d=ae(u[":@"],t),c=i+`<${o}${d}`,N=de(u[o],t,a,l);if(t.unpairedTags.indexOf(o)!==-1)if(t.suppressUnpairedNode)r+=c+">";else r+=c+"/>";else if((!N||N.length===0)&&t.suppressEmptyNode)r+=c+"/>";else if(N&&N.endsWith(">"))r+=c+`>${N}${i}</${o}>`;else{if(r+=c+">",N&&i!==""&&(N.includes("/>")||N.includes("</")))r+=i+t.indentBy+N+i;else r+=N;r+=`</${o}>`}n=!0}return r}function It(e){let t=Object.keys(e);for(let s=0;s<t.length;s++){let i=t[s];if(!e.hasOwnProperty(i))continue;if(i!==":@")return i}}function ae(e,t){let s="";if(e&&!t.ignoreAttributes)for(let i in e){if(!e.hasOwnProperty(i))continue;let r=t.attributeValueProcessor(i,e[i]);if(r=ce(r,t),r===!0&&t.suppressBooleanAttributes)s+=` ${i.substr(t.attributeNamePrefix.length)}`;else s+=` ${i.substr(t.attributeNamePrefix.length)}="${r}"`}return s}function Pt(e,t){e=e.substr(0,e.length-t.textNodeName.length-1);let s=e.substr(e.lastIndexOf(".")+1);for(let i in t.stopNodes)if(t.stopNodes[i]===e||t.stopNodes[i]==="*."+s)return!0;return!1}function ce(e,t){if(e&&e.length>0&&t.processEntities)for(let s=0;s<t.entities.length;s++){let i=t.entities[s];e=e.replace(i.regex,i.val)}return e}he.exports=mt});var Ne=b(function(Wt,pe){var Ot=ge(),Ct=F(),xt={attributeNamePrefix:"@_",attributesGroupName:!1,textNodeName:"#text",ignoreAttributes:!0,cdataPropName:!1,format:!1,indentBy:"  ",suppressEmptyNode:!1,suppressUnpairedNode:!0,suppressBooleanAttributes:!0,tagValueProcessor:function(e,t){return t},attributeValueProcessor:function(e,t){return t},preserveOrder:!1,commentPropName:!1,unpairedTags:[],entities:[{regex:new RegExp("&","g"),val:"&amp;"},{regex:new RegExp(">","g"),val:"&gt;"},{regex:new RegExp("<","g"),val:"&lt;"},{regex:new RegExp("'","g"),val:"&apos;"},{regex:new RegExp('"',"g"),val:"&quot;"}],processEntities:!0,stopNodes:[],oneListGroup:!1};function y(e){if(this.options=Object.assign({},xt,e),this.options.ignoreAttributes===!0||this.options.attributesGroupName)this.isAttribute=function(){return!1};else this.ignoreAttributesFn=Ct(this.options.ignoreAttributes),this.attrPrefixLen=this.options.attributeNamePrefix.length,this.isAttribute=Ft;if(this.processTextOrObjNode=Vt,this.options.format)this.indentate=vt,this.tagEndChar=`>
`,this.newLine=`
`;else this.indentate=function(){return""},this.tagEndChar=">",this.newLine=""}y.prototype.build=function(e){if(this.options.preserveOrder)return Ot(e,this.options);else{if(Array.isArray(e)&&this.options.arrayNodeName&&this.options.arrayNodeName.length>1)e={[this.options.arrayNodeName]:e};return this.j2x(e,0,[]).val}};y.prototype.j2x=function(e,t,s){let i="",r="",n=s.join(".");for(let f in e){if(!Object.prototype.hasOwnProperty.call(e,f))continue;if(typeof e[f]>"u"){if(this.isAttribute(f))r+=""}else if(e[f]===null)if(this.isAttribute(f))r+="";else if(f===this.options.cdataPropName)r+="";else if(f[0]==="?")r+=this.indentate(t)+"<"+f+"?"+this.tagEndChar;else r+=this.indentate(t)+"<"+f+"/"+this.tagEndChar;else if(e[f]instanceof Date)r+=this.buildTextValNode(e[f],f,"",t);else if(typeof e[f]!=="object"){let u=this.isAttribute(f);if(u&&!this.ignoreAttributesFn(u,n))i+=this.buildAttrPairStr(u,""+e[f]);else if(!u)if(f===this.options.textNodeName){let o=this.options.tagValueProcessor(f,""+e[f]);r+=this.replaceEntitiesValue(o)}else r+=this.buildTextValNode(e[f],f,"",t)}else if(Array.isArray(e[f])){let u=e[f].length,o="",a="";for(let l=0;l<u;l++){let d=e[f][l];if(typeof d>"u");else if(d===null)if(f[0]==="?")r+=this.indentate(t)+"<"+f+"?"+this.tagEndChar;else r+=this.indentate(t)+"<"+f+"/"+this.tagEndChar;else if(typeof d==="object")if(this.options.oneListGroup){let c=this.j2x(d,t+1,s.concat(f));if(o+=c.val,this.options.attributesGroupName&&d.hasOwnProperty(this.options.attributesGroupName))a+=c.attrStr}else o+=this.processTextOrObjNode(d,f,t,s);else if(this.options.oneListGroup){let c=this.options.tagValueProcessor(f,d);c=this.replaceEntitiesValue(c),o+=c}else o+=this.buildTextValNode(d,f,"",t)}if(this.options.oneListGroup)o=this.buildObjectNode(o,f,a,t);r+=o}else if(this.options.attributesGroupName&&f===this.options.attributesGroupName){let u=Object.keys(e[f]),o=u.length;for(let a=0;a<o;a++)i+=this.buildAttrPairStr(u[a],""+e[f][u[a]])}else r+=this.processTextOrObjNode(e[f],f,t,s)}return{attrStr:i,val:r}};y.prototype.buildAttrPairStr=function(e,t){if(t=this.options.attributeValueProcessor(e,""+t),t=this.replaceEntitiesValue(t),this.options.suppressBooleanAttributes&&t==="true")return" "+e;else return" "+e+'="'+t+'"'};function Vt(e,t,s,i){let r=this.j2x(e,s+1,i.concat(t));if(e[this.options.textNodeName]!==void 0&&Object.keys(e).length===1)return this.buildTextValNode(e[this.options.textNodeName],t,r.attrStr,s);else return this.buildObjectNode(r.val,t,r.attrStr,s)}y.prototype.buildObjectNode=function(e,t,s,i){if(e==="")if(t[0]==="?")return this.indentate(i)+"<"+t+s+"?"+this.tagEndChar;else return this.indentate(i)+"<"+t+s+this.closeTag(t)+this.tagEndChar;else{let r="</"+t+this.tagEndChar,n="";if(t[0]==="?")n="?",r="";if((s||s==="")&&e.indexOf("<")===-1)return this.indentate(i)+"<"+t+s+n+">"+e+r;else if(this.options.commentPropName!==!1&&t===this.options.commentPropName&&n.length===0)return this.indentate(i)+`<!--${e}-->`+this.newLine;else return this.indentate(i)+"<"+t+s+n+this.tagEndChar+e+this.indentate(i)+r}};y.prototype.closeTag=function(e){let t="";if(this.options.unpairedTags.indexOf(e)!==-1){if(!this.options.suppressUnpairedNode)t="/"}else if(this.options.suppressEmptyNode)t="/";else t=`></${e}`;return t};y.prototype.buildTextValNode=function(e,t,s,i){if(this.options.cdataPropName!==!1&&t===this.options.cdataPropName)return this.indentate(i)+`<![CDATA[${e}]]>`+this.newLine;else if(this.options.commentPropName!==!1&&t===this.options.commentPropName)return this.indentate(i)+`<!--${e}-->`+this.newLine;else if(t[0]==="?")return this.indentate(i)+"<"+t+s+"?"+this.tagEndChar;else{let r=this.options.tagValueProcessor(t,e);if(r=this.replaceEntitiesValue(r),r==="")return this.indentate(i)+"<"+t+s+this.closeTag(t)+this.tagEndChar;else return this.indentate(i)+"<"+t+s+">"+r+"</"+t+this.tagEndChar}};y.prototype.replaceEntitiesValue=function(e){if(e&&e.length>0&&this.options.processEntities)for(let t=0;t<this.options.entities.length;t++){let s=this.options.entities[t];e=e.replace(s.regex,s.val)}return e};function vt(e){return this.options.indentBy.repeat(e)}function Ft(e){if(e.startsWith(this.options.attributeNamePrefix)&&e!==this.options.textNodeName)return e.substr(this.attrPrefixLen);else return!1}pe.exports=y});var Ee=b(function(Kt,be){var St=V(),_t=le(),Lt=Ne();be.exports={XMLParser:_t,XMLValidator:St,XMLBuilder:Lt}});var x=Pe(Ee(),1);window.XMLParser=x.default.XMLParser;window.XMLBuilder=x.default.XMLBuilder;window.XMLValidator=x.default.XMLValidator;})();
;
/*! smol-toml 1.9.1 https://github.com/squirrelchat/smol-toml @license BSD-3-Clause
    Vendored dist/index.cjs: 28642 bytes, exposed as window.smolToml.
    The full BSD-3-Clause license notice is kept at the top of the vendored code below. */
(function(){var module={exports:{}};var exports=module.exports;
/*!
* Copyright (c) Squirrel Chat et al., All rights reserved.
* SPDX-License-Identifier: BSD-3-Clause
*
* Redistribution and use in source and binary forms, with or without
* modification, are permitted provided that the following conditions are met:
*
* 1. Redistributions of source code must retain the above copyright notice, this
*    list of conditions and the following disclaimer.
* 2. Redistributions in binary form must reproduce the above copyright notice,
*    this list of conditions and the following disclaimer in the
*    documentation and/or other materials provided with the distribution.
* 3. Neither the name of the copyright holder nor the names of its contributors
*    may be used to endorse or promote products derived from this software without
*    specific prior written permission.
*
* THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
* ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
* WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
* DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
* FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
* DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
* SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
* CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
* OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
* OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
*/
"use strict";
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
//#region src/error.ts
function getLineColFromPtr(string, ptr) {
	let lines = string.slice(0, ptr).split(/\r?\n/);
	return [lines.length, lines.pop().length + 1];
}
function makeCodeBlock(string, line, column) {
	let lines = string.split(/\r?\n/);
	let codeblock = "";
	let numberLen = (Math.log10(line + 1) | 0) + 1;
	for (let i = line - 1; i <= line + 1; i++) {
		let l = lines[i - 1];
		if (!l) continue;
		codeblock += i.toString().padEnd(numberLen, " ");
		codeblock += ":  ";
		codeblock += l;
		codeblock += "\n";
		if (i === line) {
			codeblock += " ".repeat(numberLen + column + 2);
			codeblock += "^\n";
		}
	}
	return codeblock;
}
var TomlError = class TomlError extends Error {
	line;
	column;
	codeblock;
	constructor(message, options) {
		const [line, column] = getLineColFromPtr(options.toml, options.ptr);
		const codeblock = makeCodeBlock(options.toml, line, column);
		super(`Invalid TOML document: ${message}\n\n${codeblock}`, options);
		this.line = line;
		this.column = column;
		this.codeblock = codeblock;
	}
	/** @internal */
	static x(message, ctx, ptr) {
		throw new TomlError(message, {
			toml: ctx.s,
			ptr: ptr ?? ctx.p
		});
	}
};
//#endregion
//#region src/primitive.ts
/** @internal */
function parseString(ctx) {
	let startPtr = ctx.p;
	let c = ctx.s.charCodeAt(ctx.p++);
	let first = c;
	let isLiteral = c === 39;
	let isMultiline = c === ctx.s.charCodeAt(ctx.p) && c === ctx.s.charCodeAt(ctx.p + 1);
	if (isMultiline) {
		if ((c = ctx.s.charCodeAt(ctx.p += 2)) === 10) ctx.p++;
		else if (c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10) ctx.p += 2;
	}
	let parsed = "";
	let sliceStart = ctx.p;
	let state = 0;
	for (; ctx.p < ctx.s.length; ctx.p++) {
		c = ctx.s.charCodeAt(ctx.p);
		if (isMultiline && (c === 10 || c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10)) state = state && 3;
		else if (c < 32 && c !== 9 || c === 127) TomlError.x("control characters are not allowed in strings", ctx);
		else if ((!state || state === 3) && c === first && (!isMultiline || ctx.s.charCodeAt(ctx.p + 1) === first && ctx.s.charCodeAt(ctx.p + 2) === first)) {
			if (isMultiline) {
				if (ctx.s.charCodeAt(ctx.p + 3) === first) ctx.p++;
				if (ctx.s.charCodeAt(ctx.p + 3) === first) ctx.p++;
			}
			if (!state) {
				let s = ctx.s.slice(sliceStart, ctx.p);
				parsed = parsed ? parsed + s : s;
			}
			ctx.p += isMultiline ? 3 : 1;
			return parsed;
		} else if (!state) {
			if (!isLiteral && c === 92) {
				parsed += ctx.s.slice(sliceStart, sliceStart = ctx.p);
				state = 1;
			}
		} else if (state === 1) {
			if (c === 120 || c === 117 || c === 85) {
				let errPtr = ctx.p++ - 1;
				let value = 0;
				let len = c === 120 ? 2 : c === 117 ? 4 : 8;
				for (let j = 0; j < len; j++, ctx.p++) {
					let hex = ctx.s.charCodeAt(ctx.p);
					let digit = hex >= 48 && hex <= 57 ? hex - 48 : hex >= 65 && hex <= 70 ? hex - 65 + 10 : hex >= 97 && hex <= 102 ? hex - 97 + 10 : -1;
					if (digit < 0) TomlError.x("invalid non-hex character in unicode escape", ctx);
					value = value << 4 | digit;
				}
				if (value < 0 || value > 1114111 || value >= 55296 && value <= 57343) TomlError.x("invalid unicode escape", ctx, errPtr);
				parsed += String.fromCodePoint(value);
				sliceStart = ctx.p--;
				state = 0;
			} else if (isMultiline && (c === 32 || c === 9)) state = 2;
			else {
				if (c === 98) parsed += "\b";
				else if (c === 116) parsed += "	";
				else if (c === 110) parsed += "\n";
				else if (c === 102) parsed += "\f";
				else if (c === 114) parsed += "\r";
				else if (c === 101) parsed += "\x1B";
				else if (c === 34) parsed += "\"";
				else if (c === 92) parsed += "\\";
				else TomlError.x("unrecognised escape sequence", ctx);
				sliceStart = ctx.p + 1;
				state = 0;
			}
		} else if (c !== 32 && c !== 9) {
			if (state === 2) TomlError.x("invalid escape: only line-ending whitespace may be escaped", ctx, sliceStart);
			state = !isLiteral && c === 92 ? 1 : 0;
			sliceStart = ctx.p;
		}
	}
	TomlError.x("unfinished string", ctx, startPtr);
}
//#endregion
//#region src/date.ts
let DATE_TIME_RE = /^(\d{4}-\d{2}-\d{2})?[Tt ]?(?:(\d{2}):\d{2}(?::\d{2}(?:\.\d+)?)?)?(Z|z|[-+]\d{2}:\d{2})?$/i;
var TomlDate = class TomlDate extends Date {
	#hasDate = false;
	#hasTime = false;
	#offset = null;
	constructor(date, fasttype, unsafeDelim) {
		let hasDate = true;
		let hasTime = true;
		let offset = "Z";
		let c;
		if (typeof date === "string") {
			if (fasttype) prep: {
				if (fasttype < 3) {
					if (+date.slice(11, 13) > 23) {
						date = "";
						break prep;
					}
					if (fasttype === 2) {
						offset = null;
						date += "Z";
					} else if ((c = date.charCodeAt(date.length - 1)) !== 90 && c !== 122) offset = date.slice(date.length - 6);
					if (unsafeDelim) date = date.slice(0, 10) + "T" + date.slice(11);
				} else if (fasttype === 4) date = +date.slice(0, 2) > 23 ? "" : `0000-01-01T${date}Z`;
				hasDate = fasttype !== 4;
				hasTime = fasttype !== 3;
			}
			else {
				let match = date.match(DATE_TIME_RE);
				if (match) {
					if (!match[1]) {
						hasDate = false;
						date = `0000-01-01T${date}`;
					}
					hasTime = !!match[2];
					hasTime && date[10] === " " && (date = date.replace(" ", "T"));
					if (match[2] && +match[2] > 23) date = "";
					else {
						offset = match[3] || null;
						if (!offset && hasTime) date += "Z";
					}
				} else date = "";
			}
		}
		super(date);
		if (!isNaN(this.getTime())) {
			this.#hasDate = hasDate;
			this.#hasTime = hasTime;
			this.#offset = offset;
		}
	}
	isDateTime() {
		return this.#hasDate && this.#hasTime;
	}
	isLocal() {
		return !this.#hasDate || !this.#hasTime || !this.#offset;
	}
	isDate() {
		return this.#hasDate && !this.#hasTime;
	}
	isTime() {
		return this.#hasTime && !this.#hasDate;
	}
	isValid() {
		return this.#hasDate || this.#hasTime;
	}
	toISOString() {
		let iso = super.toISOString();
		if (this.isDate()) return iso.slice(0, 10);
		if (this.isTime()) return iso.slice(11, 23);
		if (this.#offset === null) return iso.slice(0, -1);
		if (this.#offset === "Z" || this.#offset === "z") return iso;
		let offset = +this.#offset.slice(1, 3) * 60 + +this.#offset.slice(4, 6);
		offset = this.#offset[0] === "-" ? offset : -offset;
		return (/* @__PURE__ */ new Date(this.getTime() - offset * 6e4)).toISOString().slice(0, -1) + this.#offset;
	}
	static wrapAsOffsetDateTime(jsDate, offset = "Z") {
		let date = new TomlDate(jsDate);
		date.#offset = offset;
		return date;
	}
	static wrapAsLocalDateTime(jsDate) {
		let date = new TomlDate(jsDate);
		date.#offset = null;
		return date;
	}
	static wrapAsLocalDate(jsDate) {
		let date = new TomlDate(jsDate);
		date.#hasTime = false;
		date.#offset = null;
		return date;
	}
	static wrapAsLocalTime(jsDate) {
		let date = new TomlDate(jsDate);
		date.#hasDate = false;
		date.#offset = null;
		return date;
	}
};
//#endregion
//#region src/extract.ts
function isDigit(char, base = 10) {
	return base === 16 ? char > 47 && char < 58 || char > 64 && char < 71 || char > 96 && char < 103 : char > 47 && char < 48 + base;
}
function isEndOfValue(char, delim) {
	return char === 32 || char === 9 || char === 10 || char === 13 || delim && (char === delim || char === 44) || char === 35;
}
/** @internal */
function extractValue(ctx, end) {
	let errPtr = ctx.p;
	let c = ctx.s.charCodeAt(ctx.p);
	if (c === 91 || c === 123) {
		ctx.d-- || TomlError.x("document contains excessively nested structures. aborting.", ctx);
		let value = c === 91 ? parseArray(ctx) : parseInlineTable(ctx);
		ctx.d++;
		return value;
	}
	if (c === 34 || c === 39) return parseString(ctx);
	if (c === 116) {
		if (ctx.s.charCodeAt(++ctx.p) !== 114 || ctx.s.charCodeAt(++ctx.p) !== 117 || ctx.s.charCodeAt(++ctx.p) !== 101) TomlError.x("invalid value", ctx, errPtr);
		return ctx.p++, true;
	}
	if (c === 102) {
		if (ctx.s.charCodeAt(++ctx.p) !== 97 || ctx.s.charCodeAt(++ctx.p) !== 108 || ctx.s.charCodeAt(++ctx.p) !== 115 || ctx.s.charCodeAt(++ctx.p) !== 101) TomlError.x("invalid value", ctx, errPtr);
		return ctx.p++, false;
	}
	if (c === 43 || c === 45) return parseNumber(ctx, ctx.p, ctx.s.charCodeAt(++ctx.p), 44 - c, end);
	if (ctx.s.charCodeAt(ctx.p + 4) === 45 && ctx.s.charCodeAt(ctx.p + 7) === 45) return parseDate(ctx, c, end);
	if (ctx.s.charCodeAt(ctx.p + 2) === 58) return parseTime(ctx, c, end);
	return parseNumber(ctx, ctx.p, c, 0, end);
}
function parseNumber(ctx, startPtr, startChr, sign, endChr) {
	let c = startChr;
	let state = 0;
	let hasUnderscores = false;
	if (c === 105) {
		if (ctx.s.charCodeAt(++ctx.p) !== 110 || ctx.s.charCodeAt(++ctx.p) !== 102) TomlError.x("invalid value", ctx, startPtr);
		return ctx.p++, (sign || 1) / 0;
	}
	if (c === 110) {
		if (ctx.s.charCodeAt(++ctx.p) !== 97 || ctx.s.charCodeAt(++ctx.p) !== 110) TomlError.x("invalid value", ctx, startPtr);
		return ctx.p++, NaN;
	}
	if (c === 48) {
		if (++ctx.p >= ctx.s.length || isEndOfValue(c = ctx.s.charCodeAt(ctx.p), endChr)) return ctx.bi === true ? 0n : 0;
		if (!sign) {
			if (c === 120) return parseIntegerBaseN(ctx, startPtr, 16, endChr);
			else if (c === 98) return parseIntegerBaseN(ctx, startPtr, 2, endChr);
			else if (c === 111) return parseIntegerBaseN(ctx, startPtr, 8, endChr);
		}
		if (c === 46) state = 2;
		else if (c === 101 || c === 69) state = 4;
		else TomlError.x("illegal leading zero", ctx, startPtr);
	} else if (!isDigit(c)) TomlError.x("invalid value", ctx, startPtr);
	while (++ctx.p < ctx.s.length && (c = ctx.s.charCodeAt(ctx.p), !isEndOfValue(c, endChr))) {
		if (!state) state = 1;
		if (c === 95) {
			if (!(state & 1)) TomlError.x("illegal underscore", ctx);
			state += 11;
			hasUnderscores = true;
		} else if (state === 1 && c === 46) state = 2;
		else if ((state === 1 || state === 3) && (c === 101 || c === 69)) state = 4;
		else if (state === 4 && (c === 43 || c === 45)) state = 6;
		else if (!isDigit(c)) TomlError.x(`illegal character in numeric literal`, ctx);
		else if (state > 9) state -= 11;
		else if (!(state & 1)) state++;
	}
	if (!state) {
		let val = (startChr - 48) * (sign || 1);
		return ctx.bi === true ? BigInt(val) : val;
	}
	if (!(state & 1)) TomlError.x("unfinished numeric value", ctx, startPtr);
	let str = ctx.s.slice(startPtr, ctx.p);
	if (hasUnderscores) str = str.replaceAll("_", "");
	return state > 1 ? parseFloat(str) : parseInteger(ctx, str, 10, startPtr);
}
function parseIntegerBaseN(ctx, startPtr, base, endChr) {
	let c, underscore = 1;
	while (++ctx.p < ctx.s.length && (c = ctx.s.charCodeAt(ctx.p), !isEndOfValue(c, endChr))) if (c === 95) {
		if (underscore & 1) TomlError.x("illegal underscore", ctx);
		underscore = 3;
	} else if (!isDigit(c, base)) TomlError.x(`illegal character in numeric literal`, ctx);
	else if (underscore & 1) underscore--;
	if (underscore & 1) TomlError.x("unfinished numeric value", ctx);
	let str = ctx.s.slice(startPtr + 2, ctx.p);
	if (underscore) str = str.replaceAll("_", "");
	return parseInteger(ctx, str, base, startPtr);
}
function parseInteger(ctx, str, base, startPtr) {
	if (ctx.bi !== true) int: {
		let val = parseInt(str, base);
		if (!Number.isSafeInteger(val)) {
			if (ctx.bi) break int;
			TomlError.x("integer value cannot be represented losslessly", ctx, startPtr);
		}
		return val;
	}
	return base === 10 ? BigInt(str) : BigInt((base === 2 ? "0b" : base === 8 ? "0o" : "0x") + str);
}
function parseDate(ctx, c, endChr) {
	let startPtr = ctx.p++, unsafeSeparator;
	if (!isDigit(c) || !isDigit(ctx.s.charCodeAt(ctx.p++)) || !isDigit(ctx.s.charCodeAt(ctx.p++)) || !isDigit(ctx.s.charCodeAt(ctx.p++))) return parseNumber(ctx, ctx.p = startPtr, c, 0, endChr);
	ctx.p += 5;
	if (!isDigit(ctx.s.charCodeAt(ctx.p++))) TomlError.x("invalid date-time: date part is malformed", ctx, startPtr);
	if (ctx.p >= ctx.s.length || ((c = ctx.s.charCodeAt(ctx.p)) !== 32 || (unsafeSeparator = true, !isDigit(ctx.s.charCodeAt(ctx.p + 1)))) && c !== 84 && c !== 116) return readDate(ctx, ctx.s.slice(startPtr, ctx.p), 3, false, startPtr);
	if (ctx.s.charCodeAt(ctx.p += 3) !== 58) TomlError.x("invalid date-time: time part is malformed", ctx, startPtr);
	if (ctx.s.charCodeAt(ctx.p += 3) === 58) ctx.p += 3;
	if (ctx.s.charCodeAt(ctx.p) === 46) while (isDigit(ctx.s.charCodeAt(++ctx.p)));
	if (c = ctx.s.charCodeAt(ctx.p)) {
		if (c === 90 || c === 122) return readDate(ctx, ctx.s.slice(startPtr, ++ctx.p), 1, unsafeSeparator, startPtr, "[+00:00]");
		if (c === 43 || c === 45) return readDate(ctx, ctx.s.slice(startPtr, ctx.p += 6), 1, unsafeSeparator, startPtr, !ctx.ld && "[" + ctx.s.slice(ctx.p - 6, ctx.p) + "]");
	}
	return readDate(ctx, ctx.s.slice(startPtr, ctx.p), 2, unsafeSeparator, startPtr);
}
function parseTime(ctx, c, endChr) {
	let start = ctx.p;
	if (!isDigit(c) || !isDigit(ctx.s.charCodeAt(++ctx.p))) return parseNumber(ctx, --ctx.p, c, 0, endChr);
	if (ctx.s.charCodeAt(ctx.p += 4) === 58) ctx.p += 3;
	if (ctx.s.charCodeAt(ctx.p) === 46) while (isDigit(ctx.s.charCodeAt(++ctx.p)));
	return readDate(ctx, ctx.s.slice(start, ctx.p), 4, false, start);
}
function readDate(ctx, str, type, unsafeDelim, errPtr, temporalSuffix) {
	if (ctx.ld) {
		let date = new TomlDate(str, type, unsafeDelim);
		if (!date.isValid()) TomlError.x("invalid date", ctx, errPtr);
		return date;
	}
	try {
		if (temporalSuffix) str += temporalSuffix;
		switch (type) {
			case 1: return Temporal.ZonedDateTime.from(str);
			case 2: return Temporal.PlainDateTime.from(str);
			case 3: return Temporal.PlainDate.from(str);
			case 4: return Temporal.PlainTime.from(str);
		}
	} catch (e) {
		TomlError.x(e instanceof Error ? e.message : "" + e, ctx, errPtr);
	}
}
//#endregion
//#region src/util.ts
/** @internal */
function skipComment(ctx) {
	for (; ctx.p < ctx.s.length; ctx.p++) {
		let c = ctx.s.charCodeAt(ctx.p);
		if (c === 10) break;
		if (c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10) {
			ctx.p++;
			break;
		}
		if (c < 32 && c !== 9 || c === 127) TomlError.x("control characters are not allowed in comments", ctx);
	}
}
/** @internal */
function skipVoid(ctx, banNewLines, banComments) {
	let c;
	while (ctx.p < ctx.s.length) {
		while (ctx.p < ctx.s.length && ((c = ctx.s.charCodeAt(ctx.p)) === 32 || c === 9 || !banNewLines && (c === 10 || c === 13 && ctx.s.charCodeAt(ctx.p + 1) === 10))) ctx.p++;
		if (banComments || c !== 35) break;
		skipComment(ctx);
	}
}
//#endregion
//#region src/struct.ts
/** @internal */
function parseKey(ctx, end = 61) {
	let startPtr;
	let state = 0;
	let parsed = [];
	let sliceStart;
	let c = ctx.s.charCodeAt(startPtr = ctx.p);
	do
		if (c === end) {
			if (!state) TomlError.x("unexpected end of key", ctx);
			if (state === 1) parsed.push(ctx.s.slice(sliceStart, ctx.p));
			return ctx.p++, parsed;
		} else if (c === 46) {
			if (!state) TomlError.x("illegal empty bare key", ctx);
			if (state === 1) parsed.push(ctx.s.slice(sliceStart, ctx.p));
			state = 0;
		} else if (!state && (c === 34 || c === 39)) {
			if (c === ctx.s.charCodeAt(ctx.p + 1) && c === ctx.s.charCodeAt(ctx.p + 2)) TomlError.x("illegal quoted key: multiline strings are not allowed", ctx);
			parsed.push(parseString(ctx));
			state = 2;
			ctx.p--;
		} else if (c === 32 || c === 9) {
			if (state === 1) {
				parsed.push(ctx.s.slice(sliceStart, ctx.p));
				state = 2;
			}
		} else if (state === 2 || c < 48 && c !== 45 || c > 57 && c < 65 || c > 90 && c < 97 && c !== 95 || c > 122) TomlError.x("illegal character in key", ctx);
		else if (!state) {
			state = 1;
			sliceStart = ctx.p;
		}
	while (c = ctx.s.charCodeAt(++ctx.p));
	TomlError.x("incomplete key-value: cannot find end of key", ctx, startPtr);
}
/** @internal */
function parseInlineTable(ctx) {
	let startPtr = ctx.p++;
	let res = Object.create(null);
	let seen = /* @__PURE__ */ new Set();
	let c;
	while (ctx.p < ctx.s.length) {
		skipVoid(ctx);
		if ((c = ctx.s.charCodeAt(ctx.p)) === 125) {
			ctx.p++;
			return res;
		}
		let k;
		let t = res;
		let hasOwn = false;
		let errPtr = ctx.p;
		let key = parseKey(ctx);
		for (let i = 0; i < key.length; i++) {
			if (i) t = hasOwn ? t[k] : t[k] = Object.create(null);
			k = key[i];
			if ((hasOwn = Object.hasOwn(t, k)) && (typeof t[k] !== "object" || seen.has(t[k]))) TomlError.x("trying to redefine an already defined value", ctx, errPtr);
			let unsafe = k === "__proto__";
			if (ctx.uk && (unsafe || k === "constructor")) {
				t = ctx.uk !== 1 && TomlError.x("document contains an unsafe property", ctx, errPtr);
				break;
			}
			if (!hasOwn && unsafe) Object.defineProperty(t, k, {
				enumerable: true,
				configurable: true,
				writable: true
			});
		}
		if (hasOwn) TomlError.x("trying to redefine an already defined value", ctx, errPtr);
		skipVoid(ctx, true, true);
		let value = extractValue(ctx, 125);
		if (t && typeof (t[k] = value) === "object") seen.add(value);
		skipVoid(ctx);
		if ((c = ctx.s.charCodeAt(ctx.p++)) === 125) return res;
		if (c !== 44) TomlError.x("expected comma or end of structure", ctx, ctx.p - 1);
	}
	TomlError.x("unfinished table", ctx, startPtr);
}
/** @internal */
function parseArray(ctx) {
	let startPtr = ctx.p++;
	let res = [];
	let c;
	while (ctx.p < ctx.s.length) {
		skipVoid(ctx);
		if ((c = ctx.s.charCodeAt(ctx.p)) === 93) {
			ctx.p++;
			return res;
		}
		res.push(extractValue(ctx, 93));
		skipVoid(ctx);
		if ((c = ctx.s.charCodeAt(ctx.p++)) === 93) return res;
		if (c !== 44) TomlError.x("expected comma or end of structure", ctx, ctx.p - 1);
	}
	TomlError.x("unfinished array", ctx, startPtr);
}
//#endregion
//#region src/parse.ts
function peekTable(ctx, key, table, meta, type) {
	let t = table;
	let m = meta;
	let k;
	let hasOwn = false;
	let state;
	for (let i = 0; i < key.length; i++) {
		if (i) {
			t = hasOwn ? t[k] : t[k] = Object.create(null);
			m = (state = m[k]).c;
			if (type === 0 && (state.t === 1 || state.t === 2)) return null;
			if (state.t === 2) {
				let l = t.length - 1;
				t = t[l];
				m = m[l].c;
			}
		}
		k = key[i];
		if ((hasOwn = Object.hasOwn(t, k)) && m[k]?.t === 0 && m[k]?.d) return null;
		if (!hasOwn) {
			let unsafe = k === "__proto__";
			if (ctx.uk && (unsafe || k === "constructor")) return false;
			if (unsafe) {
				Object.defineProperty(t, k, {
					enumerable: true,
					configurable: true,
					writable: true
				});
				Object.defineProperty(m, k, {
					enumerable: true,
					configurable: true,
					writable: true
				});
			}
			m[k] = {
				t: i < key.length - 1 && type === 2 ? 3 : type,
				d: false,
				i: 0,
				c: Object.create(null)
			};
		}
	}
	state = m[k];
	if (state.t !== type && !(type === 1 && state.t === 3)) return null;
	if (type === 2) {
		if (!state.d) {
			state.d = true;
			t[k] = [];
		}
		t[k].push(t = Object.create(null));
		state.c[state.i++] = state = {
			t: 1,
			d: false,
			i: 0,
			c: Object.create(null)
		};
	}
	if (state.d) return null;
	state.d = true;
	if (type === 1) t = hasOwn ? t[k] : t[k] = Object.create(null);
	else if (type === 0 && hasOwn) return null;
	return [
		k,
		t,
		state.c
	];
}
function validateTablePeek(ctx, peek, ptr) {
	if (peek === null || ctx.uk === 2) TomlError.x(peek === null ? "trying to redefine an already defined table or value" : "document contains an unsafe property", ctx, ptr);
}
function parse(toml, options = {}) {
	let ctx = {
		s: toml,
		p: 0,
		d: options.maxDepth ?? 1e3,
		bi: options.integersAsBigInt ?? false,
		ld: options.useLegacyDate ?? true,
		uk: options.unsafeKeyBehaviour === "throw" ? 2 : options.unsafeKeyBehaviour === "drop" ? 1 : 0
	};
	let res = Object.create(null);
	let meta = Object.create(null);
	let tmp;
	let skipping = false;
	let tbl = res;
	let m = meta;
	if (toml.charCodeAt(0) === 65279) ctx.p++;
	skipVoid(ctx);
	while (ctx.p < toml.length) {
		if (toml.charCodeAt(ctx.p) === 91) {
			let isTableArray = toml.charCodeAt(++ctx.p) === 91;
			tmp = ctx.p += +isTableArray;
			skipping = false;
			let k = parseKey(ctx, 93);
			if (isTableArray) {
				if (toml.charCodeAt(ctx.p) !== 93) TomlError.x("expected end of table array declaration", ctx);
				ctx.p++;
			}
			let p = peekTable(ctx, k, res, meta, isTableArray ? 2 : 1);
			if (!p) {
				validateTablePeek(ctx, p, tmp);
				skipping = true;
			} else {
				m = p[2];
				tbl = p[1];
			}
		} else {
			tmp = ctx.p;
			let p = peekTable(ctx, parseKey(ctx), tbl, m, 0);
			if (!p && !skipping) validateTablePeek(ctx, p, tmp);
			skipVoid(ctx, true, true);
			let v = extractValue(ctx, void 0);
			if (p && !skipping) p[1][p[0]] = v;
		}
		skipVoid(ctx, true);
		if (ctx.p < toml.length && (tmp = toml.charCodeAt(ctx.p)) !== 10 && (tmp !== 13 || toml.charCodeAt(ctx.p + 1) !== 10)) TomlError.x("each key-value declaration must be followed by an end-of-line", ctx);
		skipVoid(ctx);
	}
	return res;
}
//#endregion
//#region src/stringify.ts
let BARE_KEY = /^[a-z0-9-_]+$/i;
let HAS_WELLFORMED = !!"".isWellFormed;
function extendedTypeOf(obj) {
	let type = typeof obj;
	if (type === "object") {
		if (Array.isArray(obj)) return "array";
		if (typeof obj.getUTCDate === "function" && obj instanceof Date) return "date";
		if (globalThis.Temporal) {
			if (obj.until) {
				if (obj instanceof Temporal.ZonedDateTime) return "temporal/tz+uc";
				if (obj instanceof Temporal.PlainDateTime || obj instanceof Temporal.PlainDate) return "temporal/uc";
				if (obj instanceof Temporal.PlainTime || obj instanceof Temporal.Instant) return "temporal";
				if (obj instanceof Temporal.PlainYearMonth) return "temporal/x";
			} else if (obj.toPlainDate && obj instanceof Temporal.PlainMonthDay || obj.negated && obj instanceof Temporal.Duration) return "temporal/x";
		}
	}
	return type;
}
function isArrayOfTables(obj) {
	for (let i = 0; i < obj.length; i++) if (extendedTypeOf(obj[i]) !== "object") return false;
	return obj.length != 0;
}
function formatWellFormedStringUnchecked(s) {
	return JSON.stringify(s).replaceAll("", "\\u007f");
}
function formatString(s) {
	return formatWellFormedStringUnchecked(HAS_WELLFORMED ? s.toWellFormed() : s);
}
function formatKey(s) {
	if (BARE_KEY.test(s)) return s;
	if (HAS_WELLFORMED && !s.isWellFormed()) throw new RangeError("key contains illegal lone surrogates");
	return formatWellFormedStringUnchecked(s);
}
function stringifyValue(val, type, depth, numberAsFloat, strictTemporal) {
	if (depth === 0) throw new Error("Could not stringify the object: maximum object depth exceeded");
	switch (type) {
		case "number":
			if (isNaN(val)) return "nan";
			if (val === Infinity) return "inf";
			if (val === -Infinity) return "-inf";
			if (Number.isInteger(val) && (numberAsFloat || !Number.isSafeInteger(val))) return val.toFixed(1);
		case "bigint":
		case "boolean":
		case "temporal": return val.toString();
		case "string": return formatString(val);
		case "date":
			if (isNaN(val.getTime())) throw new TypeError("cannot serialize invalid date");
			return val.toISOString();
		case "object": return stringifyInlineTable(val, depth, numberAsFloat, strictTemporal);
		case "array": return stringifyArray(val, depth, numberAsFloat, strictTemporal);
		case "temporal/tz+uc": if (strictTemporal) {
			let tz = val.timeZoneId;
			let tzc = tz.charCodeAt(0);
			if (tzc !== 43 && tzc !== 45 && (tzc !== 85 && tzc !== 71 && tzc !== 90 && tzc !== 69 || tz !== "UTC" && tz !== "UCT" && tz !== "Universal" && tz !== "Zulu" && !tz.startsWith("GMT") && tz !== "Greenwich" && !tz.startsWith("Etc/"))) throw new TypeError("Temporal objects with an IANA timezone are not allowed in Temporal strict mode");
		}
		case "temporal/uc":
			if (strictTemporal && val.calendarId !== "iso8601") throw new TypeError("Temporal objects with a non-default calendar are not allowed in Temporal strict mode");
			return val.toString({
				calendarName: "never",
				timeZoneName: "never"
			});
		case "temporal/x": throw new TypeError("Unsupported " + val[Symbol.toStringTag]);
	}
}
function stringifyInlineTable(obj, depth, numberAsFloat, strictTemporal) {
	let keys = Object.keys(obj);
	if (keys.length === 0) return "{}";
	let res = "{ ";
	for (let i = 0; i < keys.length; i++) {
		let k = keys[i];
		if (i) res += ", ";
		res += formatKey(k) + " = " + stringifyValue(obj[k], extendedTypeOf(obj[k]), depth - 1, numberAsFloat, strictTemporal);
	}
	return res + " }";
}
function stringifyArray(array, depth, numberAsFloat, strictTemporal) {
	if (array.length === 0) return "[]";
	let res = "[ ";
	for (let i = 0; i < array.length; i++) {
		if (i) res += ", ";
		if (array[i] === null || array[i] === void 0) throw new TypeError("arrays cannot contain null or undefined values");
		res += stringifyValue(array[i], extendedTypeOf(array[i]), depth - 1, numberAsFloat, strictTemporal);
	}
	return res + " ]";
}
function stringifyArrayTable(array, key, depth, numberAsFloat, strictTemporal) {
	if (depth === 0) throw new Error("Could not stringify the object: maximum object depth exceeded");
	let res = "";
	for (let i = 0; i < array.length; i++) {
		res += `${res && "\n"}[[${key}]]\n`;
		res += stringifyTable(0, array[i], key, depth, numberAsFloat, strictTemporal);
	}
	return res;
}
function stringifyTable(tableKey, obj, prefix, depth, numberAsFloat, strictTemporal) {
	if (depth === 0) throw new Error("Could not stringify the object: maximum object depth exceeded");
	let preamble = "";
	let tables = "";
	let keys = Object.keys(obj);
	for (let i = 0; i < keys.length; i++) {
		let k = keys[i];
		if (obj[k] !== null && obj[k] !== void 0) {
			let type = extendedTypeOf(obj[k]);
			if (type === "symbol" || type === "function") throw new TypeError(`cannot serialize values of type '${type}'`);
			let key = formatKey(k);
			if (type === "array" && isArrayOfTables(obj[k])) tables += (tables && "\n") + stringifyArrayTable(obj[k], prefix ? `${prefix}.${key}` : key, depth - 1, numberAsFloat, strictTemporal);
			else if (type === "object") {
				let tblKey = prefix ? `${prefix}.${key}` : key;
				tables += (tables && "\n") + stringifyTable(tblKey, obj[k], tblKey, depth - 1, numberAsFloat, strictTemporal);
			} else {
				preamble += key;
				preamble += " = ";
				preamble += stringifyValue(obj[k], type, depth, numberAsFloat, strictTemporal);
				preamble += "\n";
			}
		}
	}
	if (tableKey && (preamble || !tables)) preamble = preamble ? `[${tableKey}]\n${preamble}` : `[${tableKey}]`;
	return preamble && tables ? `${preamble}\n${tables}` : preamble || tables;
}
function stringify(obj, { maxDepth = 1e3, numbersAsFloat = false, strictTemporal = false } = {}) {
	if (extendedTypeOf(obj) !== "object") throw new TypeError("stringify can only be called with an object");
	let str = stringifyTable(0, obj, "", maxDepth, numbersAsFloat, strictTemporal);
	if (str[str.length - 1] !== "\n") return str + "\n";
	return str;
}
//#endregion
//#region src/index.ts
/** @deprecated use `import * as ... from 'smol-toml'` instead */
var src_default = {
	parse,
	stringify,
	TomlDate,
	TomlError
};
//#endregion
exports.TomlDate = TomlDate;
exports.TomlError = TomlError;
exports.default = src_default;
exports.parse = parse;
exports.stringify = stringify;
window.smolToml=module.exports;})();
;
/*! @noble/hashes 1.8.0 https://github.com/paulmillr/noble-hashes @license MIT — bundled with esbuild, exposes window.NobleHashes */
(()=>{function Ut(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"}function J(e,...t){if(!Ut(e))throw new Error("Uint8Array expected");if(t.length>0&&!t.includes(e.length))throw new Error("Uint8Array expected of length "+t+", got length="+e.length)}function st(e,t=!0){if(e.destroyed)throw new Error("Hash instance has been destroyed");if(t&&e.finished)throw new Error("Hash#digest() has already been called")}function ft(e,t){J(e);let s=t.outputLen;if(e.length<s)throw new Error("digestInto() expects output buffer of length at least "+s)}function H(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}function X(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function y(e,t){return e<<32-t|e>>>t}function q(e,t){return e<<t|e>>>32-t>>>0}function Ct(e){if(typeof e!="string")throw new Error("string expected");return new Uint8Array(new TextEncoder().encode(e))}function rt(e){return typeof e=="string"&&(e=Ct(e)),J(e),e}var R=class{};function T(e){let t=r=>e().update(rt(r)).digest(),s=e();return t.outputLen=s.outputLen,t.blockLen=s.blockLen,t.create=()=>e(),t}function Et(e,t,s,r){if(typeof e.setBigUint64=="function")return e.setBigUint64(t,s,r);let n=BigInt(32),o=BigInt(4294967295),i=Number(s>>n&o),f=Number(s&o),c=r?4:0,a=r?0:4;e.setUint32(t+c,i,r),e.setUint32(t+a,f,r)}function P(e,t,s){return e&t^~e&s}function Q(e,t,s){return e&t^e&s^t&s}var F=class extends R{constructor(t,s,r,n){super(),this.finished=!1,this.length=0,this.pos=0,this.destroyed=!1,this.blockLen=t,this.outputLen=s,this.padOffset=r,this.isLE=n,this.buffer=new Uint8Array(t),this.view=X(this.buffer)}update(t){st(this),t=rt(t),J(t);let{view:s,buffer:r,blockLen:n}=this,o=t.length;for(let i=0;i<o;){let f=Math.min(n-this.pos,o-i);if(f===n){let c=X(t);for(;n<=o-i;i+=n)this.process(c,i);continue}r.set(t.subarray(i,i+f),this.pos),this.pos+=f,i+=f,this.pos===n&&(this.process(s,0),this.pos=0)}return this.length+=t.length,this.roundClean(),this}digestInto(t){st(this),ft(t,this),this.finished=!0;let{buffer:s,view:r,blockLen:n,isLE:o}=this,{pos:i}=this;s[i++]=128,H(this.buffer.subarray(i)),this.padOffset>n-i&&(this.process(r,0),i=0);for(let h=i;h<n;h++)s[h]=0;Et(r,n-8,BigInt(this.length*8),o),this.process(r,0);let f=X(t),c=this.outputLen;if(c%4)throw new Error("_sha2: outputLen should be aligned to 32bit");let a=c/4,x=this.get();if(a>x.length)throw new Error("_sha2: outputLen bigger than state");for(let h=0;h<a;h++)f.setUint32(4*h,x[h],o)}digest(){let{buffer:t,outputLen:s}=this;this.digestInto(t);let r=t.slice(0,s);return this.destroy(),r}_cloneInto(t){t||(t=new this.constructor),t.set(...this.get());let{blockLen:s,buffer:r,length:n,finished:o,destroyed:i,pos:f}=this;return t.destroyed=i,t.finished=o,t.length=n,t.pos=f,n%s&&t.buffer.set(r),t}clone(){return this._cloneInto()}},U=Uint32Array.from([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);var b=Uint32Array.from([3418070365,3238371032,1654270250,914150663,2438529370,812702999,355462360,4144912697,1731405415,4290775857,2394180231,1750603025,3675008525,1694076839,1203062813,3204075428]),p=Uint32Array.from([1779033703,4089235720,3144134277,2227873595,1013904242,4271175723,2773480762,1595750129,1359893119,2917565137,2600822924,725511199,528734635,4215389547,1541459225,327033209]);var Y=BigInt(4294967295),at=BigInt(32);function St(e,t=!1){return t?{h:Number(e&Y),l:Number(e>>at&Y)}:{h:Number(e>>at&Y)|0,l:Number(e&Y)|0}}function xt(e,t=!1){let s=e.length,r=new Uint32Array(s),n=new Uint32Array(s);for(let o=0;o<s;o++){let{h:i,l:f}=St(e[o],t);[r[o],n[o]]=[i,f]}return[r,n]}var nt=(e,t,s)=>e>>>s,ot=(e,t,s)=>e<<32-s|t>>>s,G=(e,t,s)=>e>>>s|t<<32-s,V=(e,t,s)=>e<<32-s|t>>>s,W=(e,t,s)=>e<<64-s|t>>>s-32,O=(e,t,s)=>e>>>s-32|t<<64-s;function w(e,t,s,r){let n=(t>>>0)+(r>>>0);return{h:e+s+(n/2**32|0)|0,l:n|0}}var dt=(e,t,s)=>(e>>>0)+(t>>>0)+(s>>>0),lt=(e,t,s,r)=>t+s+r+(e/2**32|0)|0,ut=(e,t,s,r)=>(e>>>0)+(t>>>0)+(s>>>0)+(r>>>0),bt=(e,t,s,r,n)=>t+s+r+n+(e/2**32|0)|0,pt=(e,t,s,r,n)=>(e>>>0)+(t>>>0)+(s>>>0)+(r>>>0)+(n>>>0),At=(e,t,s,r,n,o)=>t+s+r+n+o+(e/2**32|0)|0;var Dt=Uint32Array.from([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),S=new Uint32Array(64),it=class extends F{constructor(t=32){super(64,t,8,!1),this.A=U[0]|0,this.B=U[1]|0,this.C=U[2]|0,this.D=U[3]|0,this.E=U[4]|0,this.F=U[5]|0,this.G=U[6]|0,this.H=U[7]|0}get(){let{A:t,B:s,C:r,D:n,E:o,F:i,G:f,H:c}=this;return[t,s,r,n,o,i,f,c]}set(t,s,r,n,o,i,f,c){this.A=t|0,this.B=s|0,this.C=r|0,this.D=n|0,this.E=o|0,this.F=i|0,this.G=f|0,this.H=c|0}process(t,s){for(let h=0;h<16;h++,s+=4)S[h]=t.getUint32(s,!1);for(let h=16;h<64;h++){let l=S[h-15],u=S[h-2],g=y(l,7)^y(l,18)^l>>>3,A=y(u,17)^y(u,19)^u>>>10;S[h]=A+S[h-7]+g+S[h-16]|0}let{A:r,B:n,C:o,D:i,E:f,F:c,G:a,H:x}=this;for(let h=0;h<64;h++){let l=y(f,6)^y(f,11)^y(f,25),u=x+l+P(f,c,a)+Dt[h]+S[h]|0,A=(y(r,2)^y(r,13)^y(r,22))+Q(r,n,o)|0;x=a,a=c,c=f,f=i+u|0,i=o,o=n,n=r,r=u+A|0}r=r+this.A|0,n=n+this.B|0,o=o+this.C|0,i=i+this.D|0,f=f+this.E|0,c=c+this.F|0,a=a+this.G|0,x=x+this.H|0,this.set(r,n,o,i,f,c,a,x)}roundClean(){H(S)}destroy(){this.set(0,0,0,0,0,0,0,0),H(this.buffer)}};var gt=xt(["0x428a2f98d728ae22","0x7137449123ef65cd","0xb5c0fbcfec4d3b2f","0xe9b5dba58189dbbc","0x3956c25bf348b538","0x59f111f1b605d019","0x923f82a4af194f9b","0xab1c5ed5da6d8118","0xd807aa98a3030242","0x12835b0145706fbe","0x243185be4ee4b28c","0x550c7dc3d5ffb4e2","0x72be5d74f27b896f","0x80deb1fe3b1696b1","0x9bdc06a725c71235","0xc19bf174cf692694","0xe49b69c19ef14ad2","0xefbe4786384f25e3","0x0fc19dc68b8cd5b5","0x240ca1cc77ac9c65","0x2de92c6f592b0275","0x4a7484aa6ea6e483","0x5cb0a9dcbd41fbd4","0x76f988da831153b5","0x983e5152ee66dfab","0xa831c66d2db43210","0xb00327c898fb213f","0xbf597fc7beef0ee4","0xc6e00bf33da88fc2","0xd5a79147930aa725","0x06ca6351e003826f","0x142929670a0e6e70","0x27b70a8546d22ffc","0x2e1b21385c26c926","0x4d2c6dfc5ac42aed","0x53380d139d95b3df","0x650a73548baf63de","0x766a0abb3c77b2a8","0x81c2c92e47edaee6","0x92722c851482353b","0xa2bfe8a14cf10364","0xa81a664bbc423001","0xc24b8b70d0f89791","0xc76c51a30654be30","0xd192e819d6ef5218","0xd69906245565a910","0xf40e35855771202a","0x106aa07032bbd1b8","0x19a4c116b8d2d0c8","0x1e376c085141ab53","0x2748774cdf8eeb99","0x34b0bcb5e19b48a8","0x391c0cb3c5c95a63","0x4ed8aa4ae3418acb","0x5b9cca4f7763e373","0x682e6ff3d6b2b8a3","0x748f82ee5defb2fc","0x78a5636f43172f60","0x84c87814a1f0ab72","0x8cc702081a6439ec","0x90befffa23631e28","0xa4506cebde82bde9","0xbef9a3f7b2c67915","0xc67178f2e372532b","0xca273eceea26619c","0xd186b8c721c0c207","0xeada7dd6cde0eb1e","0xf57d4f7fee6ed178","0x06f067aa72176fba","0x0a637dc5a2c898a6","0x113f9804bef90dae","0x1b710b35131c471b","0x28db77f523047d84","0x32caab7b40c72493","0x3c9ebe0a15c9bebc","0x431d67c49c100d4c","0x4cc5d4becb3e42b6","0x597f299cfc657e2a","0x5fcb6fab3ad6faec","0x6c44198c4a475817"].map(e=>BigInt(e))),It=gt[0],Ft=gt[1],_=new Uint32Array(80),D=new Uint32Array(80),Z=class extends F{constructor(t=64){super(128,t,16,!1),this.Ah=p[0]|0,this.Al=p[1]|0,this.Bh=p[2]|0,this.Bl=p[3]|0,this.Ch=p[4]|0,this.Cl=p[5]|0,this.Dh=p[6]|0,this.Dl=p[7]|0,this.Eh=p[8]|0,this.El=p[9]|0,this.Fh=p[10]|0,this.Fl=p[11]|0,this.Gh=p[12]|0,this.Gl=p[13]|0,this.Hh=p[14]|0,this.Hl=p[15]|0}get(){let{Ah:t,Al:s,Bh:r,Bl:n,Ch:o,Cl:i,Dh:f,Dl:c,Eh:a,El:x,Fh:h,Fl:l,Gh:u,Gl:g,Hh:A,Hl:m}=this;return[t,s,r,n,o,i,f,c,a,x,h,l,u,g,A,m]}set(t,s,r,n,o,i,f,c,a,x,h,l,u,g,A,m){this.Ah=t|0,this.Al=s|0,this.Bh=r|0,this.Bl=n|0,this.Ch=o|0,this.Cl=i|0,this.Dh=f|0,this.Dl=c|0,this.Eh=a|0,this.El=x|0,this.Fh=h|0,this.Fl=l|0,this.Gh=u|0,this.Gl=g|0,this.Hh=A|0,this.Hl=m|0}process(t,s){for(let d=0;d<16;d++,s+=4)_[d]=t.getUint32(s),D[d]=t.getUint32(s+=4);for(let d=16;d<80;d++){let C=_[d-15]|0,E=D[d-15]|0,v=G(C,E,1)^G(C,E,8)^nt(C,E,7),z=V(C,E,1)^V(C,E,8)^ot(C,E,7),B=_[d-2]|0,L=D[d-2]|0,j=G(B,L,19)^W(B,L,61)^nt(B,L,6),tt=V(B,L,19)^O(B,L,61)^ot(B,L,6),N=ut(z,tt,D[d-7],D[d-16]),et=bt(N,v,j,_[d-7],_[d-16]);_[d]=et|0,D[d]=N|0}let{Ah:r,Al:n,Bh:o,Bl:i,Ch:f,Cl:c,Dh:a,Dl:x,Eh:h,El:l,Fh:u,Fl:g,Gh:A,Gl:m,Hh:M,Hl:k}=this;for(let d=0;d<80;d++){let C=G(h,l,14)^G(h,l,18)^W(h,l,41),E=V(h,l,14)^V(h,l,18)^O(h,l,41),v=h&u^~h&A,z=l&g^~l&m,B=pt(k,E,z,Ft[d],D[d]),L=At(B,M,C,v,It[d],_[d]),j=B|0,tt=G(r,n,28)^W(r,n,34)^W(r,n,39),N=V(r,n,28)^O(r,n,34)^O(r,n,39),et=r&o^r&f^o&f,Lt=n&i^n&c^i&c;M=A|0,k=m|0,A=u|0,m=g|0,u=h|0,g=l|0,{h,l}=w(a|0,x|0,L|0,j|0),a=f|0,x=c|0,f=o|0,c=i|0,o=r|0,i=n|0;let ht=dt(j,N,Lt);r=lt(ht,L,tt,et),n=ht|0}({h:r,l:n}=w(this.Ah|0,this.Al|0,r|0,n|0)),{h:o,l:i}=w(this.Bh|0,this.Bl|0,o|0,i|0),{h:f,l:c}=w(this.Ch|0,this.Cl|0,f|0,c|0),{h:a,l:x}=w(this.Dh|0,this.Dl|0,a|0,x|0),{h,l}=w(this.Eh|0,this.El|0,h|0,l|0),{h:u,l:g}=w(this.Fh|0,this.Fl|0,u|0,g|0),{h:A,l:m}=w(this.Gh|0,this.Gl|0,A|0,m|0),{h:M,l:k}=w(this.Hh|0,this.Hl|0,M|0,k|0),this.set(r,n,o,i,f,c,a,x,h,l,u,g,A,m,M,k)}roundClean(){H(_,D)}destroy(){H(this.buffer),this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0)}},ct=class extends Z{constructor(){super(48),this.Ah=b[0]|0,this.Al=b[1]|0,this.Bh=b[2]|0,this.Bl=b[3]|0,this.Ch=b[4]|0,this.Cl=b[5]|0,this.Dh=b[6]|0,this.Dl=b[7]|0,this.Eh=b[8]|0,this.El=b[9]|0,this.Fh=b[10]|0,this.Fl=b[11]|0,this.Gh=b[12]|0,this.Gl=b[13]|0,this.Hh=b[14]|0,this.Hl=b[15]|0}};var yt=T(()=>new it);var mt=T(()=>new Z),Ht=T(()=>new ct);var K=Uint32Array.from([1732584193,4023233417,2562383102,271733878,3285377520]),I=new Uint32Array(80),$=class extends F{constructor(){super(64,20,8,!1),this.A=K[0]|0,this.B=K[1]|0,this.C=K[2]|0,this.D=K[3]|0,this.E=K[4]|0}get(){let{A:t,B:s,C:r,D:n,E:o}=this;return[t,s,r,n,o]}set(t,s,r,n,o){this.A=t|0,this.B=s|0,this.C=r|0,this.D=n|0,this.E=o|0}process(t,s){for(let c=0;c<16;c++,s+=4)I[c]=t.getUint32(s,!1);for(let c=16;c<80;c++)I[c]=q(I[c-3]^I[c-8]^I[c-14]^I[c-16],1);let{A:r,B:n,C:o,D:i,E:f}=this;for(let c=0;c<80;c++){let a,x;c<20?(a=P(n,o,i),x=1518500249):c<40?(a=n^o^i,x=1859775393):c<60?(a=Q(n,o,i),x=2400959708):(a=n^o^i,x=3395469782);let h=q(r,5)+a+f+x+I[c]|0;f=i,i=o,o=q(n,30),n=r,r=h}r=r+this.A|0,n=n+this.B|0,o=o+this.C|0,i=i+this.D|0,f=f+this.E|0,this.set(r,n,o,i,f)}roundClean(){H(I)}destroy(){this.set(0,0,0,0,0),H(this.buffer)}},wt=T(()=>new $);var Bt=wt;globalThis.NobleHashes={sha256:yt,sha384:Ht,sha512:mt,sha1:Bt};})();
/*! Bundled license information:

@noble/hashes/esm/utils.js:
  (*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) *)
*/
;
"use strict";
/* ---------- helpers ---------- */
function $(s,r){return (r||document).querySelector(s)}
function el(html){var d=document.createElement("div");d.innerHTML=html;return d.firstElementChild}
function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
/* Screen-reader announcements for actions with no status box (e.g. Copy). */
var lastEditedField=null;
document.addEventListener("focusin",function(e){if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))lastEditedField=e.target});
document.addEventListener("input",function(e){if(e.target&&e.target.removeAttribute)e.target.removeAttribute("aria-invalid")});
function announce(msg,assertive){
  var id=assertive?"srAlertAnnouncer":"srAnnouncer";
  var n=document.getElementById(id);
  if(!n){n=document.createElement("div");n.id=id;n.className="sr-only";
    n.setAttribute("aria-live",assertive?"assertive":"polite");
    if(assertive)n.setAttribute("role","alert");
    document.body.appendChild(n)}
  n.textContent="";setTimeout(function(){n.textContent=msg},30);
}
var searchAnnounceTimer=null;
function announceSearch(msg){clearTimeout(searchAnnounceTimer);
  searchAnnounceTimer=setTimeout(function(){announce(msg)},600)}
function copyText(t,btn){
  if(t===null||t===undefined||String(t)===""){
    if(btn){var origEmpty=btn.innerHTML;btn.textContent="Nothing yet";announce("Nothing to copy yet");
      setTimeout(function(){btn.innerHTML=origEmpty},1200)}
    return;
  }
  function done(ok){
    if(!btn)return;
    var o=btn.innerHTML;
    btn.innerHTML=ok?icon("check")+"Copied":"Copy failed — select the text and copy manually";announce(ok?"Copied to clipboard":"Copy failed — select the text and copy it manually");
    setTimeout(function(){btn.innerHTML=o},ok?1400:2600);
  }
  function fallback(){
    try{
      var ta=document.createElement("textarea");
      ta.value=t; ta.setAttribute("readonly","");
      ta.style.position="fixed"; ta.style.opacity="0";
      document.body.appendChild(ta);
      ta.select(); ta.setSelectionRange(0,ta.value.length);
      var ok=document.execCommand("copy");
      document.body.removeChild(ta);
      done(ok);
    }catch(e){done(false)}
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(t).then(function(){done(true)},fallback);
  }else fallback();
}
function download(name,content,type){var b=new Blob([content],{type:type||"text/plain;charset=utf-8"});var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}

/* consistent inline SVG icons (stroke style, currentColor) */
var ICON_PATHS={
 search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 x:'<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
 warn:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 external:'<path d="M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
 back:'<path d="m12 19-7-7 7-7M19 12H5"/>'
};
function icon(name){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+ICON_PATHS[name]+'</svg>'}
function statusBox(kind,msg){var ic=kind==="ok"?"check":kind==="warn"?"warn":kind==="err"?"x":"";msg=String(msg).replace(/[\u2713\u2717]/g,"").replace(/\s{2,}/g," ").trim();
  /* Announce only this short status summary through a persistent live
     region that starts empty; the visible box itself is not a live
     region, and full tool output is never announced. */
  if(kind==="err"&&lastEditedField&&document.contains(lastEditedField))
    lastEditedField.setAttribute("aria-invalid","true");
  if(kind==="ok")document.querySelectorAll('#toolBody [aria-invalid="true"]')
    .forEach(function(f){f.removeAttribute("aria-invalid")});
  announce(msg,kind==="err");
  return '<div class="status show '+kind+'">'+(ic?icon(ic):"")+'<span>'+esc(msg)+"</span></div>"}
/* Debounce live renders so large inputs do not recompute per keystroke. */
function debounce(fn,ms){var t=null;return function(){var args=arguments,self=this;clearTimeout(t);t=setTimeout(function(){fn.apply(self,args)},ms||200)}}
/* Generous, stated input-size limits (characters). */
var SIZE_LIMITS={json:5000000,csv:5000000,base64:10000000,hash:5000000,regexText:1000000,regexPattern:10000,sql:1000000,markdown:1000000};
function fmtCount(n){return Number(n).toLocaleString("en-US")}
function sizeError(text,limit,label){
  text=String(text==null?"":text);
  if(text.length<=limit)return null;
  return label+" is too large for this in-browser tool: the limit is "+fmtCount(limit)+
    " characters and the input is "+fmtCount(text.length)+" characters. Split it into smaller pieces and try again.";
}
/* Scan valid JSON text for values JavaScript cannot represent exactly,
   so formatters warn instead of silently changing the data. */
function jsonWarnings(text){
  var warnings=[],seen={},i=0,n=text.length,stack=[];
  function warn(msg){if(!seen[msg]){seen[msg]=1;warnings.push(msg)}}
  function readString(){
    var start=i;i++;
    while(i<n){var c=text[i];if(c==="\\"){i+=2;continue}if(c==='"'){i++;break}i++}
    try{return JSON.parse(text.slice(start,i))}catch(e){return text.slice(start+1,i-1)}
  }
  while(i<n){
    var c=text[i];
    if(c===" "||c==="\t"||c==="\n"||c==="\r"){i++;continue}
    var top=stack[stack.length-1];
    if(c==="{"){stack.push({type:"obj",keys:{},expect:"key"});i++;continue}
    if(c==="["){stack.push({type:"arr",expect:"value"});i++;continue}
    if(c==="}"||c==="]"){stack.pop();i++;
      var p=stack[stack.length-1];if(p)p.expect="comma";continue}
    if(c===":"){if(top)top.expect="value";i++;continue}
    if(c===","){if(top)top.expect=top.type==="obj"?"key":"value";i++;continue}
    if(c==='"'){
      var s=readString();
      if(top&&top.type==="obj"&&top.expect==="key"){
        if(Object.prototype.hasOwnProperty.call(top.keys,s))
          warn('duplicate key "'+s+'" (only the last value is kept)');
        top.keys[s]=1;top.expect="colon";
      }else if(top)top.expect="comma";
      continue;
    }
    var numMatch=/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(i));
    if(numMatch&&/[-0-9]/.test(c)){
      var tok=numMatch[0];i+=tok.length;
      var val=Number(tok);
      if(!isFinite(val))warn("number "+tok+" is out of range and becomes null");
      else if(val===0&&/[1-9]/.test(tok))warn("number "+tok+" underflows to 0");
      else if(/^-0(?:\.0+)?(?:[eE][+-]?\d+)?$/.test(tok))warn("-0 becomes 0");
      else if(/^-?\d+$/.test(tok)){
        try{if(BigInt(tok)>9007199254740991n||BigInt(tok)<-9007199254740991n)
          warn("integer "+tok+" exceeds the exact integer range (2^53-1) and loses precision")}catch(e){}
      }else if(tok.replace(/[-.eE+]/g,"").replace(/^0+/,"").length>17)
        warn("number "+tok+" has more than 17 significant digits and may lose precision");
      if(top)top.expect="comma";
      continue;
    }
    var lit=/^(?:true|false|null)/.exec(text.slice(i));
    if(lit){i+=lit[0].length;if(top)top.expect="comma";continue}
    i++;
  }
  return warnings;
}
function jsonWarningText(text){
  var w=jsonWarnings(text);
  return w.length?"Warning: "+w.join("; ")+".":"";
}

/* ---------- lazy single-purpose libraries ----------
   Loaded same-origin from assets/lib-*.js on first use of their tool,
   so other pages never download them. On file:// the relative assets/
   path works when the assets folder sits next to index.html; if the
   file is missing the tool shows a clear error instead of breaking. */
var LAZY_LIBS={
  yaml:{file:"lib-js-yaml.js",global:"jsyaml",label:"js-yaml"},
  jsqr:{file:"lib-jsqr.js",global:"jsQR",label:"jsQR"},
  barcode:{file:"lib-jsbarcode.js",global:"JsBarcode",label:"JsBarcode"},
  bcrypt:{file:"lib-bcrypt.js",global:"bcrypt",label:"bcrypt"},
  argon2:{file:"lib-argon2.js",global:"argon2",label:"Argon2"},
  x509:{file:"lib-x509.js",global:"PeculiarX509",label:"certificate"}
};
var TOOL_LIBS={"json-yaml":["yaml"],"yaml-json":["yaml"],"yaml-format":["yaml"],
  "dotenv":["yaml"],"qr-reader":["jsqr"],"barcode-generator":["barcode"],
  "bcrypt":["bcrypt","argon2"],"x509-decoder":["x509"]};
var lazyLibPromises={};
function lazyLibReady(name){return typeof window[LAZY_LIBS[name].global]!=="undefined"}
function loadLazyLib(name){
  if(lazyLibReady(name))return Promise.resolve();
  if(lazyLibPromises[name])return lazyLibPromises[name];
  lazyLibPromises[name]=new Promise(function(resolve,reject){
    var s=document.createElement("script");
    s.src=(location.protocol==="file:"?"assets/":"/assets/")+LAZY_LIBS[name].file;
    s.onload=function(){lazyLibReady(name)?resolve():reject(new Error("loaded but global missing"))};
    s.onerror=function(){delete lazyLibPromises[name];reject(new Error("script load failed"))};
    document.head.appendChild(s);
  });
  return lazyLibPromises[name];
}
/* Returns true when the library is ready. Otherwise loads it, shows a
   loading state, then retries the action; on failure shows a clear error. */
function libGate(name,btn,statusEl,retry){
  if(lazyLibReady(name))return true;
  var label=LAZY_LIBS[name].label,oldText=btn?btn.textContent:"";
  if(btn){btn.disabled=true;btn.textContent="Loading…"}
  if(statusEl)statusEl.innerHTML=statusBox("","Loading the "+label+" library…");
  loadLazyLib(name).then(function(){
    if(btn){btn.disabled=false;btn.textContent=oldText}
    if(statusEl)statusEl.innerHTML="";
    if(retry)retry();else if(btn)btn.click();
  }).catch(function(){
    if(btn){btn.disabled=false;btn.textContent=oldText}
    if(statusEl)statusEl.innerHTML=statusBox("err","The "+label+" library could not be loaded. "+
      (location.protocol==="file:"
        ?"This tool needs the assets folder next to index.html — keep them together, or use the online version."
        :"Check your connection and try again."));
  });
  return false;
}
function outPre(id){return '<pre class="out" id="'+id+'"></pre>'}
function setOut(id,text){var n=document.getElementById(id);if(n)n.textContent=text}
function b64encodeUtf8(s){
  var bytes=new TextEncoder().encode(s),bin="";
  for(var i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  return btoa(bin);
}
function b64decodeUtf8(s){var bin=atob(s.replace(/\s/g,""));var bytes=Uint8Array.from(bin,function(c){return c.charCodeAt(0)});return new TextDecoder("utf-8",{fatal:true}).decode(bytes)}
function b64urlDecode(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return b64decodeUtf8(s)}
function randBytes(n){var a=new Uint8Array(n);crypto.getRandomValues(a);return a}
function hexOf(bytes){return Array.from(bytes).map(function(b){return b.toString(16).padStart(2,"0")}).join("")}
/* compact MD5 (public-domain style implementation of RFC 1321) */
function md5(input){
  function rl(n,c){return (n<<c)|(n>>>(32-c))}
  function add(x,y){var l=(x&0xffff)+(y&0xffff);var m=(x>>16)+(y>>16)+(l>>16);return (m<<16)|(l&0xffff)}
  function cm(q,a,b,x,s,t){return add(rl(add(add(a,q),add(x,t)),s),b)}
  function ff(a,b,c,d,x,s,t){return cm((b&c)|(~b&d),a,b,x,s,t)}
  function gg(a,b,c,d,x,s,t){return cm((b&d)|(c&~d),a,b,x,s,t)}
  function hh(a,b,c,d,x,s,t){return cm(b^c^d,a,b,x,s,t)}
  function ii(a,b,c,d,x,s,t){return cm(c^(b|~d),a,b,x,s,t)}
  function str2blks(s){var blks=[];var n=s.length;var nblk=((n+8)>>6)+1;for(var i=0;i<nblk*16;i++)blks[i]=0;
    for(var i2=0;i2<n;i2++)blks[i2>>2]|=s.charCodeAt(i2)<<((i2%4)*8);
    blks[n>>2]|=0x80<<((n%4)*8);blks[nblk*16-2]=n*8;return blks}
  var x=str2blks(unescape(encodeURIComponent(input)));
  var a=1732584193,b=-271733879,c=-1732584194,d=271733878;
  for(var i=0;i<x.length;i+=16){
    var oa=a,ob=b,oc=c,od=d;
    a=ff(a,b,c,d,x[i+0],7,-680876936);d=ff(d,a,b,c,x[i+1],12,-389564586);c=ff(c,d,a,b,x[i+2],17,606105819);b=ff(b,c,d,a,x[i+3],22,-1044525330);
    a=ff(a,b,c,d,x[i+4],7,-176418897);d=ff(d,a,b,c,x[i+5],12,1200080426);c=ff(c,d,a,b,x[i+6],17,-1473231341);b=ff(b,c,d,a,x[i+7],22,-45705983);
    a=ff(a,b,c,d,x[i+8],7,1770035416);d=ff(d,a,b,c,x[i+9],12,-1958414417);c=ff(c,d,a,b,x[i+10],17,-42063);b=ff(b,c,d,a,x[i+11],22,-1990404162);
    a=ff(a,b,c,d,x[i+12],7,1804603682);d=ff(d,a,b,c,x[i+13],12,-40341101);c=ff(c,d,a,b,x[i+14],17,-1502002290);b=ff(b,c,d,a,x[i+15],22,1236535329);
    a=gg(a,b,c,d,x[i+1],5,-165796510);d=gg(d,a,b,c,x[i+6],9,-1069501632);c=gg(c,d,a,b,x[i+11],14,643717713);b=gg(b,c,d,a,x[i+0],20,-373897302);
    a=gg(a,b,c,d,x[i+5],5,-701558691);d=gg(d,a,b,c,x[i+10],9,38016083);c=gg(c,d,a,b,x[i+15],14,-660478335);b=gg(b,c,d,a,x[i+4],20,-405537848);
    a=gg(a,b,c,d,x[i+9],5,568446438);d=gg(d,a,b,c,x[i+14],9,-1019803690);c=gg(c,d,a,b,x[i+3],14,-187363961);b=gg(b,c,d,a,x[i+8],20,1163531501);
    a=gg(a,b,c,d,x[i+13],5,-1444681467);d=gg(d,a,b,c,x[i+2],9,-51403784);c=gg(c,d,a,b,x[i+7],14,1735328473);b=gg(b,c,d,a,x[i+12],20,-1926607734);
    a=hh(a,b,c,d,x[i+5],4,-378558);d=hh(d,a,b,c,x[i+8],11,-2022574463);c=hh(c,d,a,b,x[i+11],16,1839030562);b=hh(b,c,d,a,x[i+14],23,-35309556);
    a=hh(a,b,c,d,x[i+1],4,-1530992060);d=hh(d,a,b,c,x[i+4],11,1272893353);c=hh(c,d,a,b,x[i+7],16,-155497632);b=hh(b,c,d,a,x[i+10],23,-1094730640);
    a=hh(a,b,c,d,x[i+13],4,681279174);d=hh(d,a,b,c,x[i+0],11,-358537222);c=hh(c,d,a,b,x[i+3],16,-722521979);b=hh(b,c,d,a,x[i+6],23,76029189);
    a=hh(a,b,c,d,x[i+9],4,-640364487);d=hh(d,a,b,c,x[i+12],11,-421815835);c=hh(c,d,a,b,x[i+15],16,530742520);b=hh(b,c,d,a,x[i+2],23,-995338651);
    a=ii(a,b,c,d,x[i+0],6,-198630844);d=ii(d,a,b,c,x[i+7],10,1126891415);c=ii(c,d,a,b,x[i+14],15,-1416354905);b=ii(b,c,d,a,x[i+5],21,-57434055);
    a=ii(a,b,c,d,x[i+12],6,1700485571);d=ii(d,a,b,c,x[i+3],10,-1894986606);c=ii(c,d,a,b,x[i+10],15,-1051523);b=ii(b,c,d,a,x[i+1],21,-2054922799);
    a=ii(a,b,c,d,x[i+8],6,1873313359);d=ii(d,a,b,c,x[i+15],10,-30611744);c=ii(c,d,a,b,x[i+6],15,-1560198380);b=ii(b,c,d,a,x[i+13],21,1309151649);
    a=ii(a,b,c,d,x[i+4],6,-145523070);d=ii(d,a,b,c,x[i+11],10,-1120210379);c=ii(c,d,a,b,x[i+2],15,718787259);b=ii(b,c,d,a,x[i+9],21,-343485551);
    a=add(a,oa);b=add(b,ob);c=add(c,oc);d=add(d,od);
  }
  function hex(n){var s="";for(var j=0;j<4;j++)s+=("0"+((n>>(j*8+4))&0x0f).toString(16)).slice(-1)+("0"+((n>>(j*8))&0x0f).toString(16)).slice(-1);return s}
  return hex(a)+hex(b)+hex(c)+hex(d);
}
/* ---------- CSV helpers ---------- */
function parseCSVInfo(text){
  var rows=[],row=[],cur="",inQ=false,fieldStart=true,afterQuote=false,malformedQuotes=0,i,c;
  text=String(text).replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  for(i=0;i<text.length;i++){c=text[i];
    if(inQ){ if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++} else {inQ=false;afterQuote=true} } else cur+=c }
    else if(c==='"'&&fieldStart){inQ=true;fieldStart=false}
    else if(c===","){row.push(cur);cur="";fieldStart=true;afterQuote=false}
    else if(c==="\n"){row.push(cur);rows.push(row);row=[];cur="";fieldStart=true;afterQuote=false}
    else{if(afterQuote){malformedQuotes++;afterQuote=false}cur+=c;fieldStart=false}
  }
  if(cur!==""||row.length){row.push(cur);rows.push(row)}
  return {rows:rows.filter(function(r){return !(r.length===1&&r[0]==="")}),unclosedQuote:inQ,malformedQuotes:malformedQuotes};
}
function parseCSV(text){return parseCSVInfo(text).rows}
function toCSV(rows){
  return rows.map(function(r){return r.map(function(v){v=v==null?"":String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(",")}).join("\n");
}
/* ---------- simple YAML stringify (fallback + primary for JSON->YAML) ---------- */
function yamlScalar(v){
  if(v===null)return "null"; if(typeof v==="boolean"||typeof v==="number")return String(v);
  var s=String(v);
  if(s===""||/[:#\[\]{}&*!|>'"%@`,\n]/.test(s)||/^[-?<>=\s]/.test(s)||/^(true|false|null|yes|no|on|off|~)$/i.test(s)||/^-?\d/.test(s))return JSON.stringify(s);
  return s;
}
function yamlDump(v,indent){
  indent=indent||0; var pad="  ".repeat(indent); var lines=[];
  if(Array.isArray(v)){
    if(!v.length)return pad+"[]";
    v.forEach(function(item){
      if(item!==null&&typeof item==="object"){
        var sub=yamlDump(item,indent+1).split("\n");
        lines.push(pad+"- "+sub[0].trim());
        for(var i=1;i<sub.length;i++)lines.push(sub[i]);
      } else lines.push(pad+"- "+yamlScalar(item));
    });
  } else if(v!==null&&typeof v==="object"){
    var keys=Object.keys(v);
    if(!keys.length)return pad+"{}";
    keys.forEach(function(k){
      var val=v[k];
      if(val!==null&&typeof val==="object"&&(Array.isArray(val)?val.length:Object.keys(val).length)){
        lines.push(pad+yamlScalar(k)+":");
        lines.push(yamlDump(val,indent+1));
      } else if(val!==null&&typeof val==="object"){
        lines.push(pad+yamlScalar(k)+": "+(Array.isArray(val)?"[]":"{}"));
      } else lines.push(pad+yamlScalar(k)+": "+yamlScalar(val));
    });
  } else return pad+yamlScalar(v);
  return lines.join("\n");
}
;
"use strict";
/* ---------- tool registry (Wave 1 order from the research report) ---------- */
var CATS=["JSON & Data","Text & Code","Encoding & Hashing","Generators","SQL & Databases","Documents","Time, Color & Units","Validation"];
var TOOLS=[
{id:"json-format",n:1,name:"JSON Formatter & Validator",desc:"Format and validate JSON with error position (line/column)",cat:0,repo:"https://github.com/zaach/jsonlint",lic:"MIT"},
{id:"json-minify",n:2,name:"JSON Minifier",desc:"Minify JSON to a single line, removing whitespace",cat:0,repo:"https://github.com/zaach/jsonlint",lic:"MIT"},
{id:"json-yaml",n:3,name:"JSON to YAML",desc:"Convert JSON to YAML",cat:0,repo:"https://github.com/nodeca/js-yaml",lic:"MIT"},
{id:"yaml-json",n:4,name:"YAML to JSON",desc:"Convert YAML to JSON",cat:0,repo:"https://github.com/nodeca/js-yaml",lic:"MIT"},
{id:"base64",n:5,name:"Base64 Encoder/Decoder",desc:"Encode and decode Base64 for text and files, locally",cat:2,repo:"https://github.com/dankogai/js-base64",lic:"BSD-3-Clause"},
{id:"hash",n:6,name:"Hash Generator (MD5 / SHA)",desc:"Generate MD5 and SHA-1/256/384/512 hashes — MD5 for integrity checks only, not security",cat:2,repo:"https://github.com/paulmillr/noble-hashes",lic:"MIT"},
{id:"jwt",n:7,name:"JWT Decoder",desc:"Decode, encode, and verify JWTs — verify HS/RS/PS/ES/EdDSA signatures and show header, payload and expiry",cat:2,repo:"https://github.com/auth0/jwt-decode",lic:"MIT"},
{id:"uuid",n:8,name:"UUID Generator",desc:"Generate UUIDs in v4, v1, and v7",cat:3,repo:"https://github.com/uuidjs/uuid",lic:"MIT"},
{id:"password",n:9,name:"Password Generator",desc:"Generate secure random passwords with crypto.getRandomValues",cat:3,repo:"https://github.com/sindresorhus/crypto-random-string",lic:"MIT"},
{id:"regex",n:10,name:"Regex Tester",desc:"Test regular expressions with groups and replacement",cat:1,repo:"https://github.com/slevithan/xregexp",lic:"MIT"},
{id:"diff",n:11,name:"Text Diff Checker",desc:"Compare two texts line by line and highlight differences",cat:1,repo:"https://github.com/kpdecker/jsdiff",lic:"BSD-3-Clause"},
{id:"js-format",n:12,name:"JavaScript Formatter",desc:"Lightweight built-in JavaScript formatter — re-indentation (not Prettier)",cat:1,repo:"https://github.com/prettier/prettier",lic:"MIT"},
{id:"js-minify",n:13,name:"JavaScript Minifier",desc:"Lightweight built-in JavaScript minifier — strips comments and whitespace (not Terser)",cat:1,repo:"https://github.com/terser/terser",lic:"BSD-2-Clause"},
{id:"css-minify",n:14,name:"CSS Minifier",desc:"Lightweight built-in CSS minifier — single-line minification",cat:1,repo:"https://github.com/jakubpawlowicz/clean-css",lic:"MIT"},
{id:"html-minify",n:15,name:"HTML Minifier",desc:"Lightweight built-in HTML minifier — strips comments",cat:1,repo:"https://github.com/j9t/html-minifier-next",lic:"MIT"},
{id:"qr",n:16,name:"QR Code Generator",desc:"Generate a QR code for text or a URL and download it as PNG",cat:3,repo:"https://github.com/kazuhikoarase/qrcode-generator",lic:"MIT"},
{id:"fake-data",n:17,name:"Fake / Mock Data Generator",desc:"Generate fake data: people, companies, and products as JSON or CSV",cat:3,repo:"https://github.com/faker-js/faker",lic:"MIT"},
{id:"markdown",n:18,name:"Markdown Editor & Preview",desc:"Markdown editor with live preview and HTML export",cat:5,repo:"https://github.com/markedjs/marked",lic:"MIT"},
{id:"html-md",n:19,name:"HTML to Markdown",desc:"Convert HTML to Markdown",cat:5,repo:"https://github.com/mixmark-io/turndown",lic:"MIT"},
{id:"sql-format",n:20,name:"SQL Formatter",desc:"Lightweight built-in SQL formatter — uppercases keywords (not sql-formatter)",cat:4,repo:"https://github.com/sql-formatter-org/sql-formatter",lic:"MIT"},
{id:"cron",n:21,name:"Cron Expression Explainer",desc:"Explain a cron expression in plain language and compute next run times",cat:6,repo:"https://github.com/bradymholt/cRonstrue",lic:"MIT"},
{id:"timestamp",n:22,name:"Timestamp Converter",desc:"Convert Unix timestamps to dates and back",cat:6,repo:"https://github.com/iamkun/dayjs",lic:"MIT"},
{id:"color",n:23,name:"Color Converter",desc:"Convert colors between HEX, CSS color names, RGB, and HSL",cat:6,repo:"https://github.com/Qix-/color",lic:"MIT"},
{id:"unit",n:24,name:"Unit Converter",desc:"Convert length, weight, temperature, area, speed, and data units",cat:6,repo:"https://github.com/convert-units/convert-units",lic:"MIT"},
{id:"email-valid",n:25,name:"Email Validator",desc:"Validate email format rule by rule",cat:7,repo:"https://github.com/validatorjs/validator.js",lic:"MIT"},
{id:"url-valid",n:26,name:"URL Validator",desc:"Validate URL format and break down its components",cat:7,repo:"https://github.com/validatorjs/validator.js",lic:"MIT"},
{id:"gitignore",n:27,name:"gitignore Generator",desc:"Generate a .gitignore file from official GitHub templates",cat:3,repo:"https://github.com/github/gitignore",lic:"CC0-1.0"},
{id:"json-csv",n:28,name:"JSON to CSV",desc:"Convert a JSON array to CSV",cat:0,repo:"https://github.com/mholt/PapaParse",lic:"MIT"},
{id:"csv-json",n:29,name:"CSV to JSON",desc:"Convert CSV to JSON",cat:0,repo:"https://github.com/mholt/PapaParse",lic:"MIT"},
{id:"jsonpath",n:30,name:"JSONPath Tester",desc:"Query JSON with JSONPath, e.g. $.items[?(@.price>10)]",cat:0,repo:"https://github.com/JSONPath-Plus/JSONPath",lic:"MIT"},
{id:"image-base64",n:31,wave:2,name:"Image to Base64",desc:"Convert an image file to a Base64 data URL, locally in your browser",cat:2,repo:"https://github.com/dankogai/js-base64",lic:"BSD-3-Clause"},
{id:"base64-image",n:32,wave:2,name:"Base64 to Image",desc:"Decode a Base64 string or data URL back into an image and download it",cat:2,repo:"https://github.com/dankogai/js-base64",lic:"BSD-3-Clause"},
{id:"sql-mock",n:33,wave:2,name:"SQL Mock Data Generator",desc:"Generate INSERT statements with realistic mock rows from a table schema",cat:4,repo:"https://github.com/faker-js/faker",lic:"MIT"},
{id:"date-calc",n:34,wave:2,name:"Date Calculator",desc:"Find the difference between two dates or add/subtract days from a date",cat:6,repo:"https://github.com/iamkun/dayjs",lic:"MIT"},
{id:"cron-builder",n:35,wave:2,name:"Cron Builder",desc:"Build a cron expression visually and see its plain-language explanation",cat:6,repo:"https://github.com/bradymholt/cRonstrue",lic:"MIT"},
{id:"flexbox",n:36,wave:2,name:"Flexbox Generator",desc:"Build a flexbox layout visually and copy the generated CSS",cat:3,repo:"https://www.w3.org/TR/css-flexbox-1/",lic:"CC0-1.0"},
{id:"css-grid",n:37,wave:2,name:"CSS Grid Generator",desc:"Build a CSS grid layout visually and copy the generated CSS",cat:3,repo:"https://www.w3.org/TR/css-grid-1/",lic:"CC0-1.0"},
{id:"gradient",n:38,wave:2,name:"Gradient Generator",desc:"Build linear and radial CSS gradients visually and copy the CSS",cat:3,repo:"https://www.w3.org/TR/css-images-4/",lic:"CC0-1.0"},
{id:"box-shadow",n:39,wave:2,name:"Box-Shadow Generator",desc:"Build a CSS box-shadow visually with a live preview and copy the CSS",cat:3,repo:"https://www.w3.org/TR/css-backgrounds-3/",lic:"CC0-1.0"},
{id:"border-radius",n:40,wave:2,name:"Border-Radius Generator",desc:"Build CSS border-radius values visually with a live preview and copy the CSS",cat:3,repo:"https://www.w3.org/TR/css-backgrounds-3/",lic:"CC0-1.0"},
{id:"html-beautify",n:41,wave:2,name:"HTML Beautifier",desc:"Format messy HTML into clean, indented code — lightweight built-in formatter, not Prettier",cat:1,repo:"https://github.com/beautify-web/js-beautify",lic:"MIT"},
{id:"css-beautify",n:42,wave:2,name:"CSS Beautifier",desc:"Format CSS into clean, indented rules — lightweight built-in formatter, not Prettier",cat:1,repo:"https://github.com/beautify-web/js-beautify",lic:"MIT"},
{id:"md-html",n:43,wave:2,name:"Markdown to HTML",desc:"Convert Markdown to HTML with live preview",cat:5,repo:"https://github.com/markedjs/marked",lic:"MIT"},
{id:"md-table",n:44,wave:2,name:"Markdown Table Generator",desc:"Build a Markdown table from rows and columns, or convert CSV/TSV",cat:5,repo:null,lic:"Built-in"},
{id:"readme-gen",n:45,wave:2,name:"README Generator",desc:"Generate a README.md from your project details",cat:5,repo:null,lic:"Built-in"},
{id:"toc",n:46,wave:2,name:"Table of Contents",desc:"Generate a Markdown table of contents from headings",cat:5,repo:null,lic:"Built-in"},
{id:"md-lint",n:47,wave:2,name:"Markdown Linter",desc:"Check Markdown for common style problems",cat:5,repo:"https://github.com/DavidAnson/markdownlint",lic:"MIT"},
{id:"html-sanitize",n:48,wave:2,name:"HTML Sanitizer",desc:"Remove scripts and unsafe attributes from HTML",cat:1,repo:"https://github.com/cure53/DOMPurify",lic:"Apache-2.0"},
{id:"meta-gen",n:49,wave:2,name:"Meta Tag Generator",desc:"Generate SEO and social meta tags for a web page",cat:3,repo:null,lic:"Built-in"},
{id:"graphql-format",n:50,wave:2,name:"GraphQL Formatter",desc:"Format GraphQL queries and schemas — lightweight built-in formatter, not Prettier",cat:1,repo:"https://github.com/graphql/graphql-js",lic:"MIT"},
{id:"json-xml",n:51,wave:2,name:"JSON to XML",desc:"Convert JSON to XML with attributes, arrays, and declaration options",cat:0,repo:"https://github.com/NaturalIntelligence/fast-xml-parser",lic:"MIT"},
{id:"xml-json",n:52,wave:2,name:"XML to JSON",desc:"Convert XML to JSON with attributes and text nodes preserved",cat:0,repo:"https://github.com/NaturalIntelligence/fast-xml-parser",lic:"MIT"},
{id:"json-schema-validate",n:53,wave:2,name:"JSON Schema Validator",desc:"Validate JSON data against a JSON Schema (draft-07) with detailed errors",cat:0,repo:"https://github.com/ajv-validator/ajv",lic:"MIT"},
{id:"json-ts",n:54,wave:2,name:"JSON to TypeScript",desc:"Generate TypeScript interfaces from JSON — lightweight built-in type inference (not the TypeScript compiler)",cat:0,repo:"https://github.com/microsoft/TypeScript",lic:"Apache-2.0"},
{id:"json-toml",n:55,wave:2,name:"JSON to TOML",desc:"Convert JSON to TOML (v1.0) — tables, arrays, and dates",cat:0,repo:"https://github.com/squirrelchat/smol-toml",lic:"BSD-3-Clause"},
{id:"toml-json",n:56,wave:2,name:"TOML to JSON",desc:"Convert TOML (v1.0) to JSON — tables, arrays, and dates",cat:0,repo:"https://github.com/squirrelchat/smol-toml",lic:"BSD-3-Clause"},
{id:"json-sql",n:57,wave:2,name:"JSON to SQL",desc:"Convert JSON objects to SQL INSERT statements with an optional CREATE TABLE",cat:4,repo:"https://github.com/sql-formatter-org/sql-formatter",lic:"MIT"},
{id:"csv-sql",n:58,wave:2,name:"CSV to SQL",desc:"Convert CSV rows to SQL INSERT statements with an optional CREATE TABLE",cat:4,repo:"https://github.com/mholt/PapaParse",lic:"MIT"},
{id:"sql-minify",n:59,wave:2,name:"SQL Minifier",desc:"Minify SQL to a single line — lightweight built-in minifier (not sql-formatter)",cat:4,repo:"https://github.com/sql-formatter-org/sql-formatter",lic:"MIT"},
{id:"api-response-format",n:60,wave:2,name:"API Response Formatter",desc:"Format a raw HTTP response — status, headers, and pretty-printed JSON body",cat:0,repo:"https://github.com/prettier/prettier",lic:"MIT"},
{id:"case-converter",n:61,wave:2,name:"Case Converter",desc:"Convert text between camelCase, PascalCase, snake_case, kebab-case, and more",cat:1,repo:"https://github.com/blakeembrey/change-case",lic:"MIT"},
{id:"slug-generator",n:62,wave:2,name:"Slug Generator",desc:"Turn any title into a clean URL-friendly slug",cat:1,repo:"https://github.com/simov/slugify",lic:"MIT"},
{id:"url-encoder",n:63,wave:2,name:"URL Encoder / Decoder",desc:"Percent-encode and decode URLs, components, and form data",cat:2,repo:"https://github.com/sindresorhus/query-string",lic:"MIT"},
{id:"curl-converter",n:64,wave:2,name:"cURL Converter",desc:"Convert a curl command to JavaScript fetch and Python requests",cat:1,repo:"https://github.com/NickCarneiro/curlconverter",lic:"MIT"},
{id:"http-status",n:65,wave:2,name:"HTTP Status Codes",desc:"Searchable reference of every standard HTTP status code and what it means",cat:1,repo:"https://github.com/prettymuchbryce/http-status-codes",lic:"MIT"},
{id:"url-parser",n:66,wave:2,name:"URL Parser",desc:"Break a URL into scheme, host, port, path, query, and fragment",cat:2,repo:"https://github.com/whatwg/url",lic:"BSD-3-Clause"},
{id:"lorem-ipsum",n:67,wave:2,name:"Lorem Ipsum",desc:"Generate placeholder text by paragraphs, sentences, or words",cat:3,repo:"https://github.com/knicklabs/lorem-ipsum.js",lic:"MIT"},
{id:"qr-reader",n:68,wave:2,name:"QR Code Reader",desc:"Decode a QR code from an uploaded image — entirely in your browser",cat:2,repo:"https://github.com/cozmo/jsQR",lic:"Apache-2.0"},
{id:"barcode-generator",n:69,wave:2,name:"Barcode Generator",desc:"Generate scannable Code 128, EAN-13, UPC-A, and Code 39 barcodes",cat:3,repo:"https://github.com/lindell/JsBarcode",lic:"MIT"},
{id:"random-number",n:70,wave:2,name:"Random Number",desc:"Generate secure random integers or decimals in any range",cat:3,repo:"https://github.com/sindresorhus/random-int",lic:"MIT"},
{id:"hmac",n:71,wave:2,name:"HMAC Generator",desc:"Generate HMAC signatures (SHA-1/256/384/512) with a secret key",cat:2,repo:"https://github.com/paulmillr/noble-hashes",lic:"MIT"},
{id:"aes-demo",n:72,wave:2,name:"AES Encryption Demo",desc:"Educational AES-GCM encryption demo — encrypt and decrypt in your browser, keys never stored",cat:2,repo:"https://github.com/paulmillr/noble-ciphers",lic:"MIT"},
{id:"cc-valid",n:73,wave:2,name:"Credit Card Validator",desc:"Check a card number with the Luhn algorithm and detect Visa, Mastercard, Amex, Discover, JCB, and Maestro",cat:7,repo:"https://github.com/braintree/card-validator",lic:"MIT"},
{id:"iban-valid",n:74,wave:2,name:"IBAN Validator",desc:"Validate an IBAN with the mod-97 checksum and country length rules",cat:7,repo:null,lic:"Built-in"},
{id:"phone-valid",n:75,wave:2,name:"Phone Validator",desc:"Validate a phone number's format (E.164) and normalize it — no carrier or existence check",cat:7,repo:"https://github.com/catamphetamine/libphonenumber-js",lic:"MIT"},
{id:"password-strength",n:76,wave:2,name:"Password Strength Checker",desc:"Estimate password strength with entropy, crack time, and concrete fixes — checked locally",cat:7,repo:"https://github.com/dropbox/zxcvbn",lic:"MIT"},
{id:"color-contrast",n:77,wave:2,name:"Color Contrast Checker",desc:"Check WCAG contrast ratios and AA/AAA pass or fail for normal and large text",cat:6,repo:"https://github.com/Qix-/color",lic:"MIT"},
{id:"base-convert",n:78,wave:2,name:"Number Base Converter",desc:"Convert integers between binary, octal, decimal, and hexadecimal",cat:6,repo:"https://github.com/convert-units/convert-units",lic:"MIT"},
{id:"data-size",n:79,wave:2,name:"Data Size Converter",desc:"Convert data sizes between bits, bytes, KB/MB/GB and KiB/MiB/GiB",cat:6,repo:"https://github.com/convert-units/convert-units",lic:"MIT"},
{id:"timezone-convert",n:80,wave:2,name:"Timezone Converter",desc:"Convert a date and time between timezones with correct daylight-saving handling",cat:6,repo:"https://github.com/iamkun/dayjs",lic:"MIT"},
{id:"subnet-calc",n:81,wave:3,name:"Subnet Calculator",desc:"Calculate network, broadcast, and host ranges for an IPv4 subnet — with IPv6 expander and IP-to-binary tools",cat:6,repo:"https://github.com/indutny/node-ip",lic:"MIT"},
{id:"xml-format",n:82,wave:3,name:"XML Formatter & Validator",desc:"Format XML and check well-formedness — lightweight built-in formatter (not a full XML validator)",cat:1,repo:"https://github.com/NaturalIntelligence/fast-xml-parser",lic:"MIT"},
{id:"ssh-keygen",n:83,wave:3,name:"SSH Key Generator",desc:"Generate Ed25519, RSA, and ECDSA SSH key pairs locally with WebCrypto — public key, PEM private key, and fingerprint",cat:3,repo:"https://github.com/joyent/node-sshpk",lic:"MIT"},
{id:"html-entities",n:84,wave:3,name:"HTML Entity Encoder / Decoder",desc:"Encode text to named or numeric HTML entities and decode entities back to text",cat:2,repo:"https://github.com/mdevils/html-entities",lic:"MIT"},
{id:"json-diff",n:85,wave:3,name:"JSON Diff",desc:"Compare two JSON documents and get an RFC 6902 JSON Patch — hand-rolled structural diff",cat:0,repo:"https://github.com/benjamine/jsondiffpatch",lic:"MIT"},
{id:"dotenv",n:86,wave:3,name:".env Parser & Validator",desc:"Parse and validate .env files, convert to JSON, YAML, or shell export — with secret detection",cat:1,repo:"https://github.com/motdotla/dotenv",lic:"BSD-2-Clause"},
{id:"http-headers",n:87,wave:3,name:"HTTP Headers Parser & Security Audit",desc:"Parse raw HTTP headers, explain them, and audit security headers — paste text only, no fetching",cat:1,repo:"https://github.com/helmetjs/helmet",lic:"MIT"},
{id:"yaml-format",n:88,wave:3,name:"YAML Formatter & Validator",desc:"Format and validate YAML with js-yaml — re-serializing drops comments and anchors",cat:0,repo:"https://github.com/nodeca/js-yaml",lic:"MIT"},
{id:"chmod",n:89,wave:3,name:"Chmod Calculator",desc:"Convert between octal and symbolic Unix file permissions, with presets",cat:6,repo:"",lic:""},
{id:"ulid",n:90,wave:3,name:"ULID Generator",desc:"Generate ULIDs, decode them to timestamps, and convert ULID to and from UUID",cat:3,repo:"https://github.com/ulid/javascript",lic:"MIT"},
{id:"bcrypt",n:91,wave:3,name:"Bcrypt Generator & Verifier",desc:"Hash and verify passwords with bcrypt and Argon2id — salted, cost-configurable, all local",cat:2,repo:"https://github.com/dcodeIO/bcrypt.js",lic:"BSD-3-Clause"},
{id:"aes-encrypt",n:92,wave:3,name:"AES Encrypt / Decrypt",desc:"Encrypt text and files with AES-256-GCM and a PBKDF2 password — keys never leave your browser",cat:2,repo:"https://github.com/paulmillr/noble-ciphers",lic:"MIT"},
{id:"totp",n:93,wave:3,name:"TOTP Generator",desc:"Generate time-based one-time passwords (RFC 6238) with QR setup — test secrets only",cat:2,repo:"https://github.com/hectorm/otpauth",lic:"MIT"},
{id:"rsa-keygen",n:94,wave:3,name:"RSA Key Pair Generator",desc:"Generate RSA-OAEP key pairs, export PEM/JWK, and encrypt and decrypt — all local",cat:2,repo:"https://github.com/digitalbazaar/forge",lic:"BSD-3-Clause"},
{id:"file-hasher",n:95,wave:3,name:"File Hasher / Checksum",desc:"Hash files with SHA-1/256/384/512, chunked streaming, with SRI output — nothing uploaded",cat:2,repo:"https://github.com/paulmillr/noble-hashes",lic:"MIT"},
{id:"x509-decoder",n:96,wave:3,name:"X.509 Certificate Decoder",desc:"Decode PEM/DER certificates and show subject, issuer, validity, and extensions — decode only",cat:2,repo:"https://github.com/PeculiarVentures/x509",lic:"MIT"},
{id:"csr-generator",n:97,wave:3,name:"CSR Generator (PKCS#10)",desc:"Generate a certificate signing request with RSA or ECDSA — private key shown once",cat:2,repo:"https://github.com/PeculiarVentures/x509",lic:"MIT"}
];
/* Most Popular: extra view only — these tools also stay in their own categories */
var POPULAR=["json-format","base64","regex","diff","jwt","sql-format","timestamp","uuid","password","js-format"];
/* Encryption: extra view only — these tools also stay in their own categories */
var ENCRYPTION=["hash","hmac","aes-demo","jwt","ssh-keygen","password","password-strength","bcrypt","aes-encrypt","totp","rsa-keygen","file-hasher","x509-decoder","csr-generator"];
var BUILDERS={};

/* ---------- UX helpers: header search, theme, copy buttons ---------- */
function toolHref(id){return CLEAN_URL?"/"+id+"/":"#"+id}
/* One matching rule for the suggestion dropdown and the catalog grid,
   so the two can never disagree. Every word of 2+ characters must appear
   in the tool name, id, or description; single letters are ignored when
   other words are present ("base64 x" still finds the Base64 tools). */
var CAT_SYNONYMS=["data conversion","text code formatting","encoding hashing encryption crypto security","generators generator generate","sql databases database","documents document","time units conversion","validation validate validator"];
var TOOL_SYNONYMS={
  "jwt":"token jwt decode verify token","totp":"token otp one-time password authenticator 2fa",
  "uuid":"guid token identifier","ulid":"identifier",
  "color":"colour hex rgb hsl","color-contrast":"colour contrast wcag accessibility",
  "gradient":"colour css gradient","hash":"checksum digest hashing md5 sha",
  "file-hasher":"checksum digest hashing sri","hmac":"signature mac hashing",
  "base64":"encoding encode decode","url-encoder":"percent encoding encode decode",
  "html-entities":"encoding entities encode decode",
  "json-format":"pretty print prettify beautify validation","js-format":"pretty print prettify beautify",
  "css-beautify":"pretty print prettify beautify","html-beautify":"pretty print prettify beautify",
  "xml-format":"pretty print prettify beautify validation","yaml-format":"pretty print prettify beautify validation",
  "sql-format":"pretty print prettify beautify","graphql-format":"pretty print prettify beautify",
  "json-schema-validate":"validation validate schema","dotenv":"validation validate env",
  "cron":"schedule crontab expression","timestamp":"epoch unix time date",
  "regex":"regexp regular expression pattern","diff":"compare difference",
  "json-diff":"compare difference patch","qr":"qrcode qr code","qr-reader":"qrcode scan decode",
  "bcrypt":"password hashing argon2","aes-encrypt":"encryption decrypt cipher",
  "aes-demo":"encryption decrypt cipher","ssh-keygen":"ssh key pair encryption",
  "rsa-keygen":"key pair encryption","x509-decoder":"certificate ssl tls decode",
  "csr-generator":"certificate signing request ssl","slug-generator":"slugify url",
  "case-converter":"uppercase lowercase title case","markdown":"md editor preview",
  "md-html":"markdown html convert","html-md":"markdown convert",
  "subnet-calc":"ip address ipv4 ipv6 network cidr","url-parser":"ip address host hostname",
  "cc-valid":"credit card jcb maestro visa mastercard","slug-generator":"slugify url cyrillic transliteration",
  "iban-valid":"bank account validation","email-valid":"email validation","url-valid":"url validation",
  "phone-valid":"phone validation","password-strength":"password validation strength",
  "json-schema-validate":"json schema validation"
};
function normalizeQuery(q){return (q||"").trim().toLowerCase().replace(/[-_/]+/g," ").replace(/\s+/g," ")}
function toolHaystack(t){
  return (t.name+" "+t.id.replace(/-/g," ")+" "+t.desc+" "+CATS[t.cat]+" "+
    (TOOL_SYNONYMS[t.id]||"")).toLowerCase();
}
var CATEGORY_ALIASES={validation:7,validators:7,validator:7,validate:7,
  encoding:2,hashing:2,generators:3,generator:3,generate:3,
  documents:5,document:5,databases:4,database:4};
function searchTokens(s){return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)}
function stemWord(w){return w.length>3&&w.slice(-1)==="s"?w.slice(0,-1):w}
function tokenMatch(word,tokens){
  word=stemWord(word);
  return tokens.some(function(tok){
    tok=stemWord(tok);
    return tok===word||(word.length>=4&&tok.indexOf(word)===0);
  });
}
function toolMatchesQuery(t,q){
  q=normalizeQuery(q); if(!q)return true;
  if(Object.prototype.hasOwnProperty.call(CATEGORY_ALIASES,q))
    return t.cat===CATEGORY_ALIASES[q];
  if(q==="crypto"||q==="encryption")return ENCRYPTION.indexOf(t.id)>-1;
  var words=q.split(" ").filter(function(w){return w.length>=2});
  if(!words.length)
    return t.name.toLowerCase().indexOf(q)===0||t.id.indexOf(q)===0;
  var primary=searchTokens(t.name+" "+t.id.replace(/-/g," ")+" "+(TOOL_SYNONYMS[t.id]||""));
  var secondary=searchTokens(t.desc+" "+CATS[t.cat]);
  return words.every(function(w){
    /* A single generic word must match the tool's name/id/synonyms, not
       incidental description text; multi-word queries may use both. */
    return tokenMatch(w,primary)||(words.length>1&&tokenMatch(w,secondary));
  });
}
function searchRank(t,q){
  q=normalizeQuery(q);
  var name=t.name.toLowerCase();
  if(t.id===q.replace(/ /g,"-")||name.indexOf(q)>-1)return 0;
  if(name.indexOf(q.split(" ")[0])>-1)return 1;
  if((" "+(TOOL_SYNONYMS[t.id]||"")+" ").indexOf(" "+q+" ")>-1)return 1;
  return 2;
}
function closestTools(q,limit){
  q=q.toLowerCase();
  function score(t){
    var name=t.name.toLowerCase(),id=t.id.replace(/-/g," "),sc=0;
    if(name.indexOf(q)>-1)sc+=50; if(id.indexOf(q)>-1)sc+=40;
    q.split(/\s+/).forEach(function(w){
      if(w.length<2)return;
      if(name.indexOf(w)>-1)sc+=12; if(id.indexOf(w)>-1)sc+=10;
      if(toolHaystack(t).indexOf(w)>-1)sc+=3;
      /* shared prefix letters catch typos like "jtw" / "bas64" */
      var pre=0; while(pre<Math.min(w.length,name.length)&&w[pre]===name[pre])pre++;
      sc+=pre*2;
      var inName=0; for(var i=0;i<w.length;i++)if(name.indexOf(w[i])>-1)inName++;
      sc+=inName;
    });
    return sc;
  }
  return TOOLS.map(function(t){return {t:t,s:score(t)}})
    .filter(function(x){return x.s>4})
    .sort(function(a,b){return b.s-a.s}).slice(0,limit||5)
    .map(function(x){return x.t});
}
function currentTheme(){
  var saved=null; try{saved=localStorage.getItem("dt-theme")}catch(e){}
  if(saved==="dark"||saved==="light")return saved;
  return window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
}
function applyTheme(theme){
  var root=document.documentElement;
  root.classList.add("theme-switching");
  root.setAttribute("data-theme",theme);
  var btn=$("#themeToggle");
  if(btn){btn.innerHTML=theme==="dark"?icon("sun")+"Light":icon("moon")+"Dark";
    btn.setAttribute("aria-pressed",theme==="dark"?"true":"false");
    btn.setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" mode");}
  void root.offsetHeight;
  requestAnimationFrame(function(){requestAnimationFrame(function(){root.classList.remove("theme-switching");});});
}

function decorateChrome(){
  document.querySelectorAll(".backbtn").forEach(function(b){
    if(b.innerHTML.indexOf("<svg")===-1)b.innerHTML=icon("back")+esc(b.textContent.replace(/^\u2190\s*/,""));
  });
}
function initHeader(){
  var header=$("header.top"); if(!header||$("#headSearch"))return;
  var row=document.createElement("div"); row.className="headrow";
  row.innerHTML='<div class="headsearch">'+icon("search").replace('class="icon"','class="icon searchicon"')+'<input type="search" id="headSearch" placeholder="Search tools…  ( / )" aria-label="Search tools" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="headSuggest" />'+
    '<div class="headsuggest hidden" id="headSuggest" role="listbox" aria-label="Matching tools"></div></div>'+
    '<button class="btn secondary themebtn" id="themeToggle" type="button">'+icon("moon")+'Dark</button>';
  header.parentNode.insertBefore(row,header.nextSibling); decorateChrome();
  applyTheme(currentTheme());
  $("#themeToggle").addEventListener("click",function(){
    var next=currentTheme()==="dark"?"light":"dark";
    try{localStorage.setItem("dt-theme",next)}catch(e){}
    applyTheme(next);
  });
  var input=$("#headSearch"),suggest=$("#headSuggest");
  input.setAttribute("aria-expanded","false");
  input.setAttribute("aria-controls","headSuggest");
  function hideSuggest(){
    suggest.classList.add("hidden");suggest.innerHTML="";
    input.setAttribute("aria-expanded","false");
    input.removeAttribute("aria-activedescendant");
  }
  function suggestLinks(){return Array.prototype.slice.call(suggest.querySelectorAll("a"))}
  function setActive(link){
    suggestLinks().forEach(function(a){
      var on=a===link;
      a.classList.toggle("active",on);
      a.setAttribute("aria-selected",on?"true":"false");
    });
    if(link)input.setAttribute("aria-activedescendant",link.id);
    else input.removeAttribute("aria-activedescendant");
  }
  function showSuggest(){
    var q=input.value.trim().toLowerCase(); if(!q){hideSuggest();return}
    /* Search always covers every category, whatever chip is active. */
    var hits=TOOLS.filter(function(t){return toolMatchesQuery(t,q)})
      .sort(function(a,b){return searchRank(a,q)-searchRank(b,q)}).slice(0,8);
    if(!hits.length){hideSuggest();return}
    suggest.innerHTML=hits.map(function(t,i){
      return '<a role="option" tabindex="-1" id="headSuggest-'+i+'" aria-selected="false" href="'+toolHref(t.id)+'" data-tool="'+t.id+'">'+esc(t.name)+'</a>';
    }).join("");
    suggest.classList.remove("hidden");
    input.setAttribute("aria-expanded","true");
    suggestLinks().forEach(function(a){
      a.addEventListener("click",function(e){
        if(!CLEAN_URL){e.preventDefault();hideSuggest();openTool(a.getAttribute("data-tool"));}
      });
      a.addEventListener("mouseenter",function(){setActive(a)});
    });
  }
  input.addEventListener("input",function(){
    showSuggest();
    if(!PAGE_TOOL&&!PAGE_STATIC&&$("#catalog")){
      if($("#homeView").classList.contains("hidden"))goHome();
      renderChips(); renderCatalog();
    }
  });
  /* Combobox: focus stays in the input; arrows move the active option
     via aria-activedescendant, options themselves are never focused. */
  function moveActive(dir){
    var links=suggestLinks();
    if(!links.length){showSuggest();links=suggestLinks();if(!links.length)return;}
    var cur=links.indexOf(suggest.querySelector("a.active"));
    var next=cur===-1?(dir>0?0:links.length-1):(cur+dir+links.length)%links.length;
    setActive(links[next]);
  }
  input.addEventListener("keydown",function(e){
    var links=suggestLinks();
    if(e.key==="ArrowDown"){e.preventDefault();moveActive(1);}
    else if(e.key==="ArrowUp"){e.preventDefault();moveActive(-1);}
    else if(e.key==="Enter"){
      var active=suggest.querySelector("a.active")||links[0];
      if(active){e.preventDefault();active.click();}
      else if((PAGE_TOOL||PAGE_STATIC)&&input.value.trim()){location.href="/?q="+encodeURIComponent(input.value.trim());}
    }
    else if(e.key==="Escape"){
      e.preventDefault();
      if(!suggest.classList.contains("hidden"))hideSuggest();
      else if(input.value){input.value="";input.dispatchEvent(new Event("input",{bubbles:true}));}
      /* focus stays in the search box */
    }
  });
  document.addEventListener("click",function(e){
    if(!e.target.closest||!e.target.closest(".headsearch"))hideSuggest();
  });
  document.addEventListener("keydown",function(e){
    if(e.key!=="/"||e.ctrlKey||e.metaKey||e.altKey)return;
    var t=e.target,tag=t&&t.tagName;
    if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT"||(t&&t.isContentEditable))return;
    e.preventDefault(); input.focus(); input.select();
  });
}
/* Copy button in the corner of every output block */
function addCopyButtons(root){
  (root||document).querySelectorAll("#toolBody pre.out, #toolBody .diffout").forEach(function(pre){
    pre.removeAttribute("aria-live"); /* output is read on demand, not announced in full */
    if(pre.dataset.copyWrapped)return; pre.dataset.copyWrapped="1";
    var prev=pre.previousElementSibling;
    var outLabel=(prev&&prev.classList&&prev.classList.contains("flabel"))?prev.textContent.trim():"";
    var wrap=document.createElement("div"); wrap.className="outwrap";
    pre.parentNode.insertBefore(wrap,pre); wrap.appendChild(pre);
    var btn=document.createElement("button"); btn.type="button"; btn.className="copybtn";
    btn.innerHTML=icon("copy")+"Copy";
    var copyLabel=outLabel?"Copy "+outLabel.charAt(0).toLowerCase()+outLabel.slice(1):
      (pre.id&&pre.id!=="out"?"Copy "+pre.id.replace(/([a-z])([A-Z])/g,"$1 $2").replace(/[-_]+/g," ").toLowerCase()+" output":"Copy output");
    var panel=pre.closest?pre.closest("[id^='panel-']"):null;
    if(panel&&document.querySelector('#toolBody .copybtn[aria-label="'+copyLabel+'"]'))
      copyLabel+=" ("+panel.id.replace("panel-","")+" section)";
    btn.setAttribute("aria-label",copyLabel);
    btn.addEventListener("click",function(){
      var text=pre.textContent;
      if(!text){btn.textContent="Nothing yet";setTimeout(function(){btn.innerHTML=icon("copy")+"Copy"},1200);return}
      copyText(text,btn);
    });
    wrap.appendChild(btn);
  });
}
/* Only the first action row sticks on mobile; later rows (e.g. the CSP
   generator row in http-headers) must not stack over the results. */
function markStickyRow(){
  document.querySelectorAll("#toolBody .btnrow").forEach(function(r,i){
    r.classList.toggle("sticky-actions",i===0);
  });
}
function initCopyObserver(){
  var body=$("#toolBody"); if(!body)return;
  addCopyButtons(document); markStickyRow();
  new MutationObserver(function(){addCopyButtons(document);markStickyRow()})
    .observe(body,{childList:true,subtree:true});
}
/* Clickable breadcrumb category + related tools directly under the tool */
function initToolPageExtras(){
  if(!PAGE_TOOL)return;
  var tool=TOOLS.filter(function(t){return t.id===PAGE_TOOL})[0];
  var crumb=$(".brandcrumb");
  if(tool&&crumb&&!crumb.querySelector(".crumbcat")){
    var catName=CATS[tool.cat];
    crumb.innerHTML='<a href="/">developertools.cloud</a> &rsaquo; '+
      '<a class="crumbcat" href="/?cat='+tool.cat+'">'+esc(catName)+'</a>';
  }
  var seo=$(".seo-section");
  if(seo&&!$("#relatedBox")){
    var heads=seo.querySelectorAll("h3"),relHead=null;
    heads.forEach(function(h){if(h.textContent.trim()==="Related tools")relHead=h});
    if(relHead){
      var list=relHead.nextElementSibling;
      var box=document.createElement("section");
      box.className="panel related-box"; box.id="relatedBox";
      box.setAttribute("aria-label","Related tools");
      var h=document.createElement("h2"); h.textContent="Related tools"; box.appendChild(h);
      if(list&&list.tagName==="UL")box.appendChild(list);
      relHead.remove();
      var toolView=$("#toolView");
      toolView.parentNode.insertBefore(box,toolView.nextSibling);
    }
  }
}
/* ---------- catalog rendering ---------- */
var activeCat=-1; /* -1 = All (default), -2 = Most Popular, -3 = Encryption, 0.. = CATS index */
var expandAll=false; /* true only after an explicit All click: opens every category fold */
/* clean URLs on the live site; hash routing for file:// and previews */
var CLEAN_URL=/^https?:$/.test(location.protocol)&&/^(www\.)?developertools\.cloud$|^(localhost|127\.0\.0\.1)$/.test(location.hostname);
var PAGE_TOOL=document.body?document.body.getAttribute("data-tool")||"":"";
var PAGE_STATIC=document.body?document.body.getAttribute("data-page")||"":"";
function makeCard(t){
  var b=document.createElement("div"); b.className="card";
  var main=document.createElement(CLEAN_URL?"a":"button"); main.className="card-main";
  if(CLEAN_URL)main.href="/"+t.id+"/"; else {main.type="button"; main.onclick=function(){openTool(t.id)}}
  main.innerHTML='<div class="tname">'+esc(t.name)+'</div><p class="tdesc">'+esc(t.desc)+'</p>';
  b.appendChild(main);
  var lic=document.createElement("span"); lic.className="lic";
  if(t.repo){
    lic.innerHTML=esc(t.lic)+' · <a class="repo-link" href="'+esc(t.repo)+'" target="_blank" rel="noopener noreferrer">GitHub '+icon('external')+'</a>';
  } else {
    lic.textContent='Built-in · No external library';
  }
  b.appendChild(lic);
  return b;
}
var chipsExpanded=false; /* category chips: All + first 4, rest behind Show more */
function renderChips(){
  var box=$("#catChips"); if(!box)return;
  var focusedChip=document.activeElement&&box.contains(document.activeElement)
    ?document.activeElement.getAttribute("data-chip"):null;
  box.innerHTML="";
  var entries=[
    {label:"Most Popular ("+POPULAR.length+")",value:-2},
    {label:"Encryption ("+ENCRYPTION.length+")",value:-3}
  ];
  CATS.forEach(function(c,i){
    var count=TOOLS.filter(function(t){return t.cat===i}).length; if(!count)return;
    entries.push({label:c+" ("+count+")",value:i});
  });
  var visible=chipsExpanded?entries:entries.slice(0,4);
  if(!chipsExpanded&&activeCat>=0&&!visible.some(function(e){return e.value===activeCat})){
    var sel=entries.filter(function(e){return e.value===activeCat})[0];
    if(sel)visible=visible.concat([sel]); /* deep-linked/selected category stays visible */
  }
  var all=document.createElement("button"); all.className="chip"; all.type="button"; all.textContent="All ("+TOOLS.length+")";
  var searching=!!(($("#headSearch")||{}).value||"").trim();
  all.setAttribute("aria-pressed",!searching&&activeCat===-1?"true":"false");
  all.setAttribute("data-chip","all");
  all.onclick=function(){var hs=$("#headSearch");if(hs)hs.value="";activeCat=-1;expandAll=true;renderChips();renderCatalog()};
  box.appendChild(all);
  visible.forEach(function(e){
    var b=document.createElement("button"); b.className="chip"; b.type="button";
    b.textContent=e.label; b.setAttribute("aria-pressed",!searching&&activeCat===e.value?"true":"false");
    b.setAttribute("data-chip",String(e.value));
    b.onclick=function(){var hs=$("#headSearch");if(hs)hs.value="";activeCat=(activeCat===e.value?-1:e.value);expandAll=false;renderChips();renderCatalog()};
    box.appendChild(b);
  });
  if(entries.length>4){
    var more=document.createElement("button"); more.className="chip chip-more"; more.type="button";
    more.textContent=chipsExpanded?"Show less":"Show more ("+(entries.length-4)+")";
    more.setAttribute("aria-expanded",chipsExpanded?"true":"false");
    more.setAttribute("aria-controls","catChips");
    more.setAttribute("data-chip","more");
    more.onclick=function(){chipsExpanded=!chipsExpanded;renderChips();
      var t=box.querySelector(".chip-more"); if(t)t.focus();};
    box.appendChild(more);
  }
  if(focusedChip){var restore=box.querySelector('[data-chip="'+focusedChip+'"]');
    if(restore)restore.focus();}
}
function renderCatalog(){
  var cat=$("#catalog"); if(!cat)return;
  var hs=$("#headSearch"); var q=((hs&&hs.value)||"").trim().toLowerCase();
  cat.innerHTML=""; cat.classList.add("rendered"); var any=false; var matchCount=0;
  function matches(t){return toolMatchesQuery(t,q)}
  var sectionCount=0;
  function section(title,list){
    if(!list.length)return; any=true; sectionCount++; matchCount+=list.length;
    var g=document.createElement("div"); g.className="grid";
    list.forEach(function(t){g.appendChild(makeCard(t))});
    if(!q){
      var d=document.createElement("details"); d.className="cat-fold";
      if(sectionCount===1||expandAll)d.open=true;
      var s=document.createElement("summary"); s.className="cat-title"; s.textContent=title+" ("+list.length+")";
      d.appendChild(s); d.appendChild(g); cat.appendChild(d);
    } else {
      var h=document.createElement("h3"); h.className="cat-title"; h.textContent=title; cat.appendChild(h);
      cat.appendChild(g);
    }
  }
  if(q){
    /* Searching ignores the active chip: every category is searched. */
    CATS.forEach(function(c,ci){
      section(c,TOOLS.filter(function(t){return t.cat===ci&&matches(t)}));
    });
  } else if(activeCat===-2){
    section("Most Popular",POPULAR.map(function(id){
      return TOOLS.filter(function(t){return t.id===id})[0];
    }).filter(function(t){return t&&matches(t)}));
  } else if(activeCat===-3){
    section("Encryption",ENCRYPTION.map(function(id){
      return TOOLS.filter(function(t){return t.id===id})[0]
    }).filter(function(t){return t&&matches(t)}));
  } else {
    CATS.forEach(function(c,ci){
      if(activeCat!==-1&&activeCat!==ci)return;
      section(c,TOOLS.filter(function(t){return t.cat===ci&&matches(t)}));
    });
  }
  if(q&&any){
    var note=document.createElement("p"); note.className="search-note";
    announceSearch(matchCount+(matchCount===1?" tool matches":" tools match")+" \u201C"+q+"\u201D across all categories.");
    var filterName=activeCat===-2?"Most Popular":activeCat===-3?"Encryption"
      :activeCat>=0?CATS[activeCat]:null;
    note.innerHTML=matchCount+(matchCount===1?" tool matches":" tools match")+
      " \u201C"+esc(q)+"\u201D across all categories."+
      (filterName?" The "+esc(filterName)+" filter is ignored while you search.":"")+
      ' <button type="button" id="clearSearch">Clear search</button>';
    cat.insertBefore(note,cat.firstChild);
    note.querySelector("#clearSearch").addEventListener("click",function(){
      var i=$("#headSearch");
      if(i){i.value="";i.focus();i.dispatchEvent(new Event("input",{bubbles:true}));}
      else renderCatalog();
    });
  }
  var nr=$("#noResults"); if(!nr)return;
  if(any){nr.classList.add("hidden");nr.innerHTML="";}
  else{
    var close=q?closestTools(q,5):[];
    nr.innerHTML="No tool in any category matches \u201C"+esc(q)+"\u201D."+
      (close.length?' Closest matches: '+close.map(function(t){
        return '<a href="'+toolHref(t.id)+'" data-tool="'+t.id+'">'+esc(t.name)+'</a>';
      }).join(" · "):" Try a shorter search, like \u201Cjson\u201D or \u201Chash\u201D.");
    nr.classList.remove("hidden");
    if(q)announceSearch("No tool matches \u201C"+q+"\u201D."+(close.length?" Closest matches: "+close.map(function(t){return t.name}).join(", ")+".":""));
    nr.querySelectorAll("a[data-tool]").forEach(function(a){
      a.addEventListener("click",function(e){
        if(!CLEAN_URL){e.preventDefault();openTool(a.getAttribute("data-tool"));}
      });
    });
  }
}
/* ---------- page meta (title + description per view) ---------- */
var HOME_TITLE="Free Developer Tools Online | developertools.cloud";
var HOME_DESC="97 free developer tools that run in your browser: JSON formatter, Base64 encoder, JWT decoder, regex tester, UUID and password generators, and more.";
var PAGES={
  privacy:{title:"Privacy Policy | developertools.cloud",desc:"developertools.cloud privacy policy: tools run in your browser, nothing you enter is uploaded, no cookies or tracking; only your theme choice is stored."},
  about:{title:"About | developertools.cloud",desc:"About developertools.cloud: 97 free browser-based developer tools — no sign-up, no uploads, no tracking. Open source under the MIT License."},
  contact:{title:"Contact Us | developertools.cloud",desc:"Contact developertools.cloud by email at contact@developertools.cloud for feedback, suggestions, and problem reports."},
  terms:{title:"Terms of Use | developertools.cloud",desc:"developertools.cloud terms of use: the tools are free and provided 'as is' without warranty, and may not be used for unlawful purposes."}
};
function setMeta(title,desc){
  document.title=title;
  var m=document.querySelector('meta[name="description"]');
  if(m)m.setAttribute("content",desc);
}
function showPage(id,focusIt){
  if(!PAGES[id]||!$("#pageView"))return;
  $("#homeView").classList.add("hidden"); $("#toolView").classList.add("hidden");
  $("#pageView").classList.remove("hidden");
  ["privacy","about","contact","terms"].forEach(function(p){
    $("#page-"+p).classList.toggle("hidden",p!==id);
  });
  setMeta(PAGES[id].title,PAGES[id].desc);
  window.scrollTo({top:0});
  if(focusIt){var ph=$("#page-"+id+" h2");
    if(ph){ph.setAttribute("tabindex","-1");ph.focus({preventScroll:true});}}
  if(!CLEAN_URL&&location.hash!=="#"+id)history.replaceState(null,"","#"+id);
}
function associateLabels(body){
  /* a11y: link each generated .flabel to the next form control so screen readers name it */
  var labels=body.querySelectorAll("label.flabel:not([for])");
  labels.forEach(function(lab){
    var el=lab.nextElementSibling;
    while(el&&!/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)){
      var inner=el.querySelector?el.querySelector("input,textarea,select"):null;
      if(inner){el=inner;break;}
      el=el.nextElementSibling;
    }
    if(el){
      if(!el.id)el.id="fld-"+Math.random().toString(36).slice(2,8);
      lab.setAttribute("for",el.id);
    }
  });
}
function openTool(id,focusIt){
  var t=TOOLS.filter(function(x){return x.id===id})[0]; if(!t||!$("#toolView"))return;
  $("#homeView").classList.add("hidden"); $("#pageView").classList.add("hidden"); $("#toolView").classList.remove("hidden");
  /* On a tool's own static page the head already carries its title/meta;
     only set them for the in-page (hash) view. Title rule matches the
     static pages: "Name Online | developertools.cloud" when it fits. */
  if(PAGE_TOOL!==id){
    var toolTitle=t.name+" Online | developertools.cloud";
    if(toolTitle.length>60)toolTitle=t.name+" | developertools.cloud";
    setMeta(toolTitle,t.desc.replace(/\.$/,"")+".");
  }
  $("#toolTitle").textContent=t.name; $("#toolDesc").textContent=t.desc;
  $("#toolSrc").innerHTML=t.repo?'Reference library: <a href="'+t.repo+'" target="_blank" rel="noopener">'+esc(t.repo.replace("https://github.com/","github.com/"))+'</a> · License: '+esc(t.lic):'Built-in · No external library';
  var body=$("#toolBody"); body.innerHTML="";
  if(BUILDERS[id])BUILDERS[id](body);
  (TOOL_LIBS[id]||[]).forEach(function(n){loadLazyLib(n).catch(function(){})});
  associateLabels(body);
  window.scrollTo({top:0});
  if(focusIt){var th=$("#toolTitle");
    if(th){th.setAttribute("tabindex","-1");th.focus({preventScroll:true});}}
  if(!CLEAN_URL&&location.hash!=="#"+id)history.replaceState(null,"","#"+id);
}
function goHome(focusIt){
  if(CLEAN_URL&&location.pathname!=="/"){location.href="/";return;}
  if(!$("#homeView"))return;
  $("#toolView").classList.add("hidden"); $("#pageView").classList.add("hidden"); $("#homeView").classList.remove("hidden");
  setMeta(HOME_TITLE,HOME_DESC);
  history.replaceState(null,"",CLEAN_URL?"/":"#"); window.scrollTo({top:0});
  if(focusIt){var hh=$("header.top h1");
    if(hh){hh.setAttribute("tabindex","-1");hh.focus({preventScroll:true});}}
}
var homeLink=$("#homeLink");if(homeLink)homeLink.addEventListener("click",function(e){e.preventDefault();goHome(true);});
var backBtnEl=$("#backBtn");if(backBtnEl)backBtnEl.addEventListener("click",function(){goHome(true)});
var pageBackBtnEl=$("#pageBackBtn");if(pageBackBtnEl)pageBackBtnEl.addEventListener("click",function(){goHome(true)});
window.addEventListener("hashchange",function(){
  var id=location.hash.slice(1);
  if(CLEAN_URL&&TOOLS.some(function(t){return t.id===id})){
    if(id===PAGE_TOOL)history.replaceState(null,"",location.pathname);
    else location.replace("/"+id+"/");
    return;
  }
  if(PAGES[id]){if(CLEAN_URL)location.replace("/"+id+"/");else showPage(id,true);}
  else if(TOOLS.some(function(t){return t.id===id}))openTool(id,true);
  else if(!id&&!PAGE_TOOL&&!PAGE_STATIC)goHome(true);
});
var initialQuery="";
(function(){
  var params=new URLSearchParams(location.search);
  var catParam=params.get("cat");
  if(catParam!==null&&CATS[+catParam]!==undefined)activeCat=+catParam;
  var qParam=params.get("q");
  if(qParam)initialQuery=qParam;
})();
initHeader();
/* Offline (file://) there are no /privacy/ pages: point footer links at the
   in-page hash views instead. Online they stay real URLs. */
if(!CLEAN_URL)document.querySelectorAll("a[data-page-link]").forEach(function(a){
  a.href="#"+a.getAttribute("data-page-link");});
if(initialQuery&&$("#headSearch"))$("#headSearch").value=initialQuery; initCopyObserver(); initToolPageExtras();
renderChips(); renderCatalog();
if(CLEAN_URL&&location.hash.length>1&&PAGES[location.hash.slice(1)])location.replace("/"+location.hash.slice(1)+"/");
else if(PAGE_TOOL){openTool(PAGE_TOOL);if(CLEAN_URL&&location.hash==="#"+PAGE_TOOL)history.replaceState(null,"",location.pathname);}
else if(location.hash&&location.hash.length>1){var hid=location.hash.slice(1);if(CLEAN_URL&&TOOLS.some(function(t){return t.id===hid}))location.replace("/"+hid+"/");else if(PAGES[hid]){if(CLEAN_URL)location.replace("/"+hid+"/");else showPage(hid)}else if(BUILDERS[hid]||TOOLS.some(function(t){return t.id===hid}))openTool(hid)}
;
"use strict";
function ioPanel(body,inId,placeholder,outId,btns){
  var clearBtn=btns.indexOf(">Clear<")>-1?"":'<button class="btn secondary" id="ioClear" type="button">Clear</button>';
  body.innerHTML='<label class="flabel">Input</label><textarea id="'+inId+'" spellcheck="false">'+esc(placeholder||"")+'</textarea>'+
  '<div class="btnrow">'+btns+clearBtn+'</div><div id="st"></div>'+outPre(outId);
  var cb=$("#ioClear",body);
  if(cb)cb.onclick=function(){
    var inp=$("#"+inId,body); if(inp){inp.value="";inp.focus();}
    setOut(outId,"");
    var st=$("#st",body); if(st)st.innerHTML="";
  };
}
function parseJsonErr(text){
  try{return {ok:true,value:JSON.parse(text)}}
  catch(e){
    var msg=e.message, pos=null, line=null, col=null;
    var m=/position\s+(\d+)/i.exec(msg);
    if(m){pos=parseInt(m[1],10); var upto=text.slice(0,pos); line=upto.split("\n").length; col=pos-upto.lastIndexOf("\n");}
    return {ok:false,message:msg,line:line,col:col};
  }
}
BUILDERS["json-format"]=function(body){
  ioPanel(body,"in",'{"name":"example","items":[1,2,3]}',"out",
   '<button class="btn" id="run" type="button">Format & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2">2</option><option value="4">4</option><option value="tab">Tab</option></select></label>'+
   '');
  body.insertAdjacentHTML("beforeend",'<p class="note">Input limit: '+fmtCount(SIZE_LIMITS.json)+' characters. Numbers beyond the exact integer range, duplicate keys, and out-of-range values are flagged instead of being changed silently.</p>');
  $("#run",body).onclick=function(){
    var text=$("#in").value;
    var tooBig=sizeError(text,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr(text);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets"+(r.line?" near line "+r.line+", column "+r.col:"")+".");setOut("out","");return}
    var ind=$("#ind").value==="tab"?"\t":parseInt($("#ind").value,10);
    var formatted;
    try{formatted=JSON.stringify(r.value,null,ind)}
    catch(e){$("#st").innerHTML=statusBox("err","The JSON is valid but too deeply nested to format in the browser.");setOut("out","");return}
    setOut("out",formatted);
    var warn=jsonWarningText(text);
    $("#st").innerHTML=warn?statusBox("warn","Valid JSON, but formatting changes it. "+warn)
      :statusBox("ok","Valid JSON ✓");
  };
};
BUILDERS["json-minify"]=function(body){
  ioPanel(body,"in",'{\n  "a": 1,\n  "b": [1, 2]\n}',"out",
   '<button class="btn" id="run" type="button">Minify JSON</button>');
  $("#run",body).onclick=function(){
    var text=$("#in").value;
    var tooBig=sizeError(text,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr(text);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets.");setOut("out","");return}
    var min;
    try{min=JSON.stringify(r.value)}
    catch(e){$("#st").innerHTML=statusBox("err","The JSON is valid but too deeply nested to minify in the browser.");setOut("out","");return}
    setOut("out",min);
    var before=text.length;
    var summary="Minified: from "+before+" to "+min.length+" characters (saved "+Math.max(0,Math.round((1-min.length/Math.max(1,before))*100))+"%)";
    var warn=jsonWarningText(text);
    $("#st").innerHTML=warn?statusBox("warn",summary+". "+warn):statusBox("ok",summary);
  };
};
BUILDERS["json-yaml"]=function(body){
  ioPanel(body,"in",'{"name":"app","ports":[80,443],"debug":true}',"out",
   '<button class="btn" id="run" type="button">Convert to YAML</button><button class="btn secondary" id="dl" type="button">Download .yaml</button>');
  $("#run",body).onclick=function(){
    if(!libGate("yaml",this,$("#st",body)))return;
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr($("#in").value);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets.");setOut("out","");return}
    var y=jsyaml.dump(r.value,{indent:2});
    setOut("out",y); $("#st").innerHTML=statusBox("ok","Converted ✓");
  };
  $("#dl",body).onclick=function(){download("output.yaml",$("#out").textContent,"text/yaml")};
};
BUILDERS["yaml-json"]=function(body){
  ioPanel(body,"in","name: app\nports:\n  - 80\n  - 443\ndebug: true","out",
   '<button class="btn" id="run" type="button">Convert to JSON</button>');
  $("#run",body).onclick=function(){
    var txt=$("#in").value;
    if(!txt.trim()){$("#st").innerHTML=statusBox("err","Enter YAML first — the input is empty.");setOut("out","");return}
    if(!libGate("yaml",$("#run",body),$("#st",body)))return;
    try{var v=jsyaml.load(txt); setOut("out",JSON.stringify(v,null,2)); $("#st").innerHTML=statusBox("ok","Converted ✓")}
    catch(e){$("#st").innerHTML=statusBox("err","That is not valid YAML — check the indentation and that keys end with a colon."); setOut("out","")}
  };
};
BUILDERS["json-csv"]=function(body){
  ioPanel(body,"in",'[{"name":"Ali","age":30},{"name":"Sara","age":25}]',"out",
   '<button class="btn" id="run" type="button">Convert to CSV</button><button class="btn secondary" id="dl" type="button">Download .csv</button>');
  $("#run",body).onclick=function(){
    function fail(msg){$("#st").innerHTML=statusBox("err",msg);setOut("out","")}
    try{
      var text=$("#in").value;
      var tooBig=sizeError(text,SIZE_LIMITS.json,"The JSON input");
      if(tooBig){fail(tooBig);return}
      var r=parseJsonErr(text);
      if(!r.ok){fail("That is not valid JSON — check for missing quotes, commas, or brackets.");return}
      if(r.value===null){fail("JSON null has no rows to convert — provide an array of objects, for example [{\"name\":\"Ali\"}].");return}
      var arr=Array.isArray(r.value)?r.value:[r.value];
      if(!arr.length){fail("The array is empty — provide an array with at least one object.");return}
      for(var i=0;i<arr.length;i++){
        if(arr[i]===null||typeof arr[i]!=="object"||Array.isArray(arr[i])){
          fail("Row "+(i+1)+" is "+(arr[i]===null?"null":Array.isArray(arr[i])?"an array":"a "+typeof arr[i])+
            ", not an object — every row must be an object like {\"name\":\"Ali\"}.");
          return;
        }
      }
      var keys=[]; arr.forEach(function(o){Object.keys(o).forEach(function(k){if(keys.indexOf(k)<0)keys.push(k)})});
      if(!keys.length){fail("The objects have no keys, so there are no columns to write.");return}
      var rows=[keys]; arr.forEach(function(o){rows.push(keys.map(function(k){var v=o[k];return v!==null&&typeof v==="object"?JSON.stringify(v):v}))});
      setOut("out",toCSV(rows));
      var warn=jsonWarningText(text);
      var summary="Converted: "+arr.length+" rows, "+keys.length+" columns ✓";
      $("#st").innerHTML=warn?statusBox("warn",summary+" "+warn):statusBox("ok",summary);
    }catch(e){fail("That JSON could not be converted to CSV — check it is an array of flat objects and try again.")}
  };
  $("#dl",body).onclick=function(){var out=$("#out").textContent;
    if(!out){$("#st").innerHTML=statusBox("err","Nothing to download yet — convert some JSON first.");return}
    download("output.csv",out,"text/csv")};
};
BUILDERS["csv-json"]=function(body){
  ioPanel(body,"in","name,age,city\nAli,30,Cairo\nSara,25,Giza","out",
   '<button class="btn" id="run" type="button">Convert to JSON</button><label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="hdr" checked /> First row is headers</label>');
  $("#run",body).onclick=function(){
    function fail(msg){$("#st").innerHTML=statusBox("err",msg);setOut("out","")}
    var text=$("#in").value;
    var tooBig=sizeError(text,SIZE_LIMITS.csv,"The CSV input");
    if(tooBig){fail(tooBig);return}
    if(!text.trim()){fail("No CSV data — paste some CSV first.");return}
    var parsed=parseCSVInfo(text);
    if(parsed.unclosedQuote){fail("The CSV has an unclosed quoted field (a \" with no closing \") — fix the quoting and try again.");return}
    var rows=parsed.rows;
    if(!rows.length){fail("No CSV data.");return}
    var notes=[],result;
    if(parsed.malformedQuotes)notes.push(parsed.malformedQuotes+" character(s) appeared after a closing quote (for example \"x\"y) and were kept as part of the field — check the quoting");
    var width=rows[0].length;
    if($("#hdr").checked){
      var rawHead=rows[0],head=[],seenHead={},dupes=[],renamedEmpty=0;
      rawHead.forEach(function(h,i){
        var name=h;
        if(name===""){name="column_"+(i+1);renamedEmpty++}
        if(Object.prototype.hasOwnProperty.call(seenHead,name)){
          var base=name,suffix=2;
          while(Object.prototype.hasOwnProperty.call(seenHead,name+"_"+suffix))suffix++;
          name=name+"_"+suffix;dupes.push(base+" (renamed to "+name+")");
        }
        seenHead[name]=1;head.push(name);
      });
      if(dupes.length)notes.push("duplicate header(s) renamed so no column is lost: "+dupes.join(", "));
      if(renamedEmpty)notes.push(renamedEmpty+" empty header(s) named column_N");
      if(width===1&&rows.length>1&&/[;\t]/.test(text.split("\n")[0]))
        notes.push("only one column was found — if your file uses semicolons or tabs as separators, replace them with commas first");
      var ragged=0,dropped=0,filled=0;
      result=rows.slice(1).map(function(r){
        if(r.length!==width){ragged++;if(r.length>width)dropped+=r.length-width;else filled+=width-r.length}
        var o={};head.forEach(function(h,i){o[h]=r[i]===undefined?"":r[i]});return o;
      });
      if(ragged)notes.push(ragged+" ragged row(s) did not match the "+width+" header column(s)"+
        (dropped?"; "+dropped+" extra cell(s) were dropped":"")+
        (filled?"; "+filled+" missing cell(s) were filled with empty strings":""));
    }else{
      result=rows;
      var widths={};rows.forEach(function(r){widths[r.length]=1});
      if(Object.keys(widths).length>1)
        notes.push("rows have differing lengths ("+Object.keys(widths).join(", ")+" cells) — the JSON arrays keep those lengths");
    }
    setOut("out",JSON.stringify(result,null,2));
    var summary="Converted: "+result.length+" records ✓";
    $("#st").innerHTML=notes.length?statusBox("warn",summary+" Note: "+notes.join("; ")+".")
      :statusBox("ok",summary);
  };
};
/* JSONPath subset: $.a.b[0], $.a[*], $.a[?(@.price>10)] */
function jsonpathQuery(root,path){
  if(path.charAt(0)!=="$")throw new Error("The query must start with $");
  var tokens=[],i=1;
  while(i<path.length){
    if(path[i]==="."){
      if(path[i+1]==="."){ /* recursive descent: $..name or $..* */
        i+=2;
        if(path[i]==="*"){tokens.push({t:"descWild"}); i++}
        else{var dm=/^[A-Za-z0-9_-]+/.exec(path.slice(i));
          if(!dm)throw new Error("Recursive descent (..) must be followed by a key name or * at position "+i);
          tokens.push({t:"desc",v:dm[0]}); i+=dm[0].length}
      }else{
        i++; var m=/^[A-Za-z0-9_-]+/.exec(path.slice(i));
        if(!m)throw new Error("Invalid key at position "+i+" \u2014 use bracket notation like $['my key'] for keys with spaces or symbols");
        tokens.push({t:"key",v:m[0]}); i+=m[0].length}
    }
    else if(path[i]==="["){
      var end=path.indexOf("]",i); if(end<0)throw new Error("Unclosed bracket");
      var inner=path.slice(i+1,end).trim();
      if(inner==="*")tokens.push({t:"wild"});
      else if(/^-?\d+$/.test(inner))tokens.push({t:"idx",v:parseInt(inner,10)}); /* [-1] = last element */
      else if(inner.indexOf("?(")===0){
        var fm=/^\?\(@\.([A-Za-z0-9_]+)\s*(>=|<=|==|!=|>|<)\s*(.+)\)$/.exec(inner);
        if(!fm)throw new Error("Unsupported filter syntax: "+inner);
        var raw=fm[3].trim(), val;
        if(/^'.*'$/.test(raw)||/^".*"$/.test(raw))val=raw.slice(1,-1);
        else if(raw==="true")val=true; else if(raw==="false")val=false;
        else val=Number(raw);
        tokens.push({t:"filter",field:fm[1],op:fm[2],val:val});
      } else if(/^'.*'$/.test(inner)||/^".*"$/.test(inner))tokens.push({t:"key",v:inner.slice(1,-1)});
      else throw new Error("Unsupported segment ["+inner+"] \u2014 supported: [0], [-1], [*], ['key'], and filters like [?(@.price>10)]");
      i=end+1;
    } else throw new Error("Unexpected character at position "+i+": "+path[i]);
  }
  function collectDesc(node,key,out){
    if(Array.isArray(node))node.forEach(function(v){collectDesc(v,key,out)});
    else if(node&&typeof node==="object"){
      if(key===null)Object.keys(node).forEach(function(k){out.push(node[k])});
      else if(key in node)out.push(node[key]);
      Object.keys(node).forEach(function(k){collectDesc(node[k],key,out)});
    }
  }
  var current=[root];
  tokens.forEach(function(tok){
    var next=[];
    current.forEach(function(node){
      if(tok.t==="key"){if(node&&typeof node==="object"&&tok.v in node)next.push(node[tok.v])}
      else if(tok.t==="idx"){if(Array.isArray(node)){var ix=tok.v<0?node.length+tok.v:tok.v; if(ix>=0&&ix<node.length)next.push(node[ix])}}
      else if(tok.t==="desc")collectDesc(node,tok.v,next);
      else if(tok.t==="descWild")collectDesc(node,null,next);
      else if(tok.t==="wild"){if(Array.isArray(node))next=next.concat(node);else if(node&&typeof node==="object")Object.keys(node).forEach(function(k){next.push(node[k])})}
      else if(tok.t==="filter"){if(Array.isArray(node))node.forEach(function(item){
        if(item&&typeof item==="object"&&tok.field in item){
          var a=item[tok.field],b=tok.val,ok=false;
          if(tok.op===">")ok=a>b; else if(tok.op==="<")ok=a<b; else if(tok.op===">=")ok=a>=b; else if(tok.op==="<=")ok=a<=b;
          else if(tok.op==="==")ok=a==b; else if(tok.op==="!=")ok=a!=b;
          if(ok)next.push(item);
        }})}
    });
    current=next;
  });
  return current;
}
BUILDERS["jsonpath"]=function(body){
  body.innerHTML='<label class="flabel">JSON data</label><textarea id="in" spellcheck="false">{"store":{"items":[{"name":"Book","price":8},{"name":"Bike","price":120},{"name":"Pen","price":3}]}}</textarea>'+
  '<label class="flabel">JSONPath query</label><input type="text" class="mono" id="q" value="$.store.items[?(@.price>10)]" />'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Run query</button></div><div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Supports: <span class="mono">$.a.b</span>, <span class="mono">$.weird-key</span>, <span class="mono">$[\'my key\']</span>, <span class="mono">$..name</span> (recursive), <span class="mono">[0]</span>, <span class="mono">[-1]</span> (from the end), <span class="mono">[*]</span>, and comparison filters <span class="mono">[?(@.field&gt;10)]</span> with operators &gt; &lt; &gt;= &lt;= == !=</p>';
  $("#run",body).onclick=function(){
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.json,"The JSON input");
    if(tooBig){$("#st").innerHTML=statusBox("err",tooBig);setOut("out","");return}
    var r=parseJsonErr($("#in").value);
    if(!r.ok){$("#st").innerHTML=statusBox("err","That is not valid JSON — check for missing quotes, commas, or brackets.");setOut("out","");return}
    try{var res=jsonpathQuery(r.value,$("#q").value.trim()); setOut("out",JSON.stringify(res,null,2)); $("#st").innerHTML=statusBox("ok","Matching results: "+res.length)}
    catch(e){$("#st").innerHTML=statusBox("err","Invalid JSONPath query: "+e.message); setOut("out","")}
  };
};
;
"use strict";
BUILDERS["base64"]=function(body){
  body.innerHTML='<label class="flabel">Text</label><textarea id="in" placeholder="Type text to encode, or paste Base64 to decode…" spellcheck="false"></textarea>'+
  '<label class="checkline"><input type="checkbox" id="urlsafe" /> URL-safe format (replace +/ with -_)</label>'+
  '<div class="btnrow"><button class="btn" id="enc" type="button">Encode</button><button class="btn" id="dec" type="button">Decode</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p class="note">Input limit: '+fmtCount(SIZE_LIMITS.base64)+' characters (files up to 10 MB). Decoding requires valid UTF-8 text — binary data that is not UTF-8 is reported as an error, not shown with replacement characters.</p>'+
  '<label class="flabel">Or: convert a file to Base64 (stays on your device)</label><input type="file" id="file" /><div id="fout"></div>';
  $("#enc",body).onclick=function(){
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.base64,"The text input");
    if(tooBig){setOut("out","");$("#st").innerHTML=statusBox("err",tooBig);return}
    try{var s=b64encodeUtf8($("#in").value); if($("#urlsafe").checked)s=s.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
      setOut("out",s); $("#st").innerHTML=statusBox("ok","Encoded ✓")}catch(e){setOut("out",""); $("#st").innerHTML=statusBox("err","That input could not be encoded — try a smaller input.")}
  };
  $("#dec",body).onclick=function(){
    var raw=$("#in").value;
    var tooBig=sizeError(raw,SIZE_LIMITS.base64,"The Base64 input");
    if(tooBig){setOut("out","");$("#st").innerHTML=statusBox("err",tooBig);return}
    var s=raw.trim().replace(/\s/g,"");
    if(/[-_]/.test(s)){s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4)s+="="}
    if(!s||!/^[A-Za-z0-9+/]+={0,2}$/.test(s)||s.length%4===1){
      setOut("out","");
      $("#st").innerHTML=statusBox("err","That is not valid Base64 — paste only Base64 characters (A–Z, a–z, 0–9, +, /, =).");
      return;
    }
    try{
      setOut("out",b64decodeUtf8(s)); $("#st").innerHTML=statusBox("ok","Decoded ✓");
    }catch(e){
      setOut("out","");
      $("#st").innerHTML=statusBox("err","That Base64 decodes to bytes that are not valid UTF-8 text, so it cannot be shown as text here.");
    }
  };
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0]; if(!f)return;
    if(f.size>10*1024*1024){$("#fout").innerHTML=statusBox("err","That file is larger than the 10 MB limit for this tool.");return}
    var r=new FileReader();
    r.onload=function(){$("#fout").innerHTML='<div class="btnrow"><button class="btn secondary" id="fcp" type="button">Copy file Base64 ('+esc(f.name)+', '+f.size+' bytes)</button></div>';
      $("#fcp").onclick=function(e){copyText(String(r.result).split(",")[1]||String(r.result),e.target)}};
    r.readAsDataURL(f);
  });
};
BUILDERS["hash"]=function(body){
  body.innerHTML=statusBox("warn","MD5 and SHA-1 are for integrity checks only, never for security — use SHA-256 or stronger for anything security-related.")+
  '<label class="flabel">Text</label><textarea id="in" placeholder="Text to hash…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo"><option value="MD5">MD5 (integrity only)</option><option value="SHA-1">SHA-1</option><option value="SHA-256" selected>SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Compute hash</button></div></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p class="note">Text limit: '+fmtCount(SIZE_LIMITS.hash)+' characters.</p>'+
  '<label class="flabel">Or hash a file</label><input type="file" id="file" /><div id="fst"></div>';
  function digest(text,algo){
    if(algo==="MD5")return Promise.resolve(md5(text));
    return crypto.subtle.digest(algo,new TextEncoder().encode(text)).then(function(buf){return hexOf(new Uint8Array(buf))});
  }
  $("#run",body).onclick=function(){
    var algo=$("#algo").value;
    var tooBig=sizeError($("#in").value,SIZE_LIMITS.hash,"The text input");
    if(tooBig){setOut("out","");$("#st").innerHTML=statusBox("err",tooBig);return}
    digest($("#in").value,algo).then(function(h){setOut("out",h); $("#st").innerHTML=statusBox("ok",algo+" · "+h.length*4+" bits")})
    .catch(function(){setOut("out","");$("#st").innerHTML=statusBox("err","The hash could not be computed in this browser — try a smaller input or a different algorithm.")});
  };
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0]; if(!f)return; var algo=$("#algo").value;
    if(algo==="MD5"){$("#fst").innerHTML=statusBox("warn","MD5 hashing of large files is not supported here — choose SHA-256 for the file.");return}
    f.arrayBuffer().then(function(buf){return crypto.subtle.digest(algo,buf)}).then(function(d){
      $("#fst").innerHTML=statusBox("ok",f.name+": "+hexOf(new Uint8Array(d)));
    });
  });
};
/* ----- 7. JWT Decoder (+ Encode / Verify sections) ----- */
BUILDERS["jwt"]=function(body){
  body.innerHTML=statusBox("warn","Decoding is NOT verification — a decoded token can be forged. Verify the signature before trusting any claim, and never paste a live production token here.")+
  encTabBar([["decode","Decode",true],["encode","Encode",false],["verify","Verify",false]])+
  '<div id="panel-decode">'+
  '<label class="flabel">JWT token</label><textarea id="in" placeholder="Paste a JWT token here (eyJhbGciOi…)" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Decode token</button><button class="btn secondary" id="sample" type="button">Try an example</button></div><div id="st"></div>'+
  '<label class="flabel">Header</label>'+outPre("hout")+'<label class="flabel">Payload</label>'+outPre("pout")+'<div id="meta"></div>'+
  '</div>'+
  '<div id="panel-encode" class="hidden">'+
  '<label class="flabel">Header (JSON)</label><textarea id="e-head" spellcheck="false" style="min-height:70px">{"alg":"HS256","typ":"JWT"}</textarea>'+
  '<label class="flabel">Payload (JSON)</label><textarea id="e-pay" spellcheck="false" style="min-height:110px">{"sub":"1234567890","name":"John Doe","iat":1516239022}</textarea>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="e-alg"><option value="HS256" selected>HS256</option><option value="HS384">HS384</option><option value="HS512">HS512</option></select></div>'+
  '<div><label class="flabel">Secret</label><input type="password" class="mono" id="e-secret" placeholder="HMAC secret…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="e-show" type="button" aria-label="Show secret" aria-pressed="false">Show</button></div></div>'+
  '<div class="btnrow"><button class="btn" id="e-sign" type="button">Sign token</button>'+
  '<button class="btn secondary" id="e-cp" type="button">Copy token</button></div>'+
  '<div id="e-st"></div><label class="flabel">Signed token</label>'+outPre("e-out")+
  bdNote("HMAC signing only in this section — RS/PS/ES signing needs a private key and is not offered (verify them in the Verify section). The alg in the header is set from the selector.")+
  '</div>'+
  '<div id="panel-verify" class="hidden">'+
  '<label class="flabel">JWT token</label><textarea id="v-token" placeholder="Paste a JWT token here…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<label class="flabel">Verification key</label><select id="v-mode"><option value="hmac" selected>HMAC secret (HS256/384/512)</option><option value="pubkey">Public key (RS/PS/ES/EdDSA — PEM or JWK)</option></select>'+
  '<div id="v-secretWrap"><label class="flabel">Secret</label><input type="password" class="mono" id="v-secret" placeholder="HMAC secret…" spellcheck="false" autocomplete="off" /></div>'+
  '<div id="v-pubWrap" class="hidden"><label class="flabel">Public key (PEM or JWK)</label><textarea id="v-pubkey" placeholder="Paste a public key (PEM or JWK)…" spellcheck="false" style="min-height:80px"></textarea></div>'+
  '<div class="btnrow"><button class="btn" id="v-run" type="button">Verify signature</button></div>'+
  '<div id="v-st"></div><div id="v-meta"></div><label class="flabel">Payload</label>'+outPre("v-out")+
  bdNote("Verification is done locally with the key you paste.")+
  '</div>';
  encTabs(body,["decode","encode","verify"]);
  /* exp/iat/nbf must be NumericDates (seconds since epoch). Anything else
     (a string, an absurd magnitude) makes the claim invalid, not "Valid". */
  function jwtDateClaim(payload,name){
    if(!(name in payload))return null;
    var v=payload[name];
    if(typeof v!=="number"||!isFinite(v)||v>253402300799||v<-62167219200)
      return {valid:false};
    var d=new Date(v*1000);
    if(isNaN(d.getTime()))return {valid:false};
    return {valid:true,date:d,seconds:v};
  }
  /* ---- Decode section (unchanged behavior) ---- */
  $("#sample",body).onclick=function(){$("#in").value="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE4OTE2MjM5MDJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"; $("#run").click()};
  $("#run",body).onclick=function(){
    var parts=$("#in").value.trim().split(".");
    function clearJwt(){setOut("hout","");setOut("pout","");$("#meta").innerHTML=""}
    if(parts.length!==3){clearJwt();$("#st").innerHTML=statusBox("err","Invalid format: a JWT consists of 3 dot-separated parts.");return}
    try{
      var header=JSON.parse(b64urlDecode(parts[0])), payload=JSON.parse(b64urlDecode(parts[1]));
      setOut("hout",JSON.stringify(header,null,2)); setOut("pout",JSON.stringify(payload,null,2));
      var cells="",claimProblems=[];
      if(!header.alg||String(header.alg).toLowerCase()==="none"){
        claimProblems.push("alg is "+(header.alg?"none":"missing")+" — the token is unsigned and must not be trusted");
        cells+='<div class="cell"><div class="k">Status</div><div class="v">Invalid (unsigned)</div></div>';
      }
      var expClaim=jwtDateClaim(payload,"exp");
      if(expClaim){
        if(!expClaim.valid){
          claimProblems.push("exp is not a valid NumericDate");
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">Invalid exp claim</div></div>';
          cells+='<div class="cell"><div class="k">Status</div><div class="v">Invalid</div></div>';
        }else{
          var expired=Date.now()>expClaim.seconds*1000;
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">'+esc(expClaim.date.toLocaleString())+'</div></div>';
          if(header.alg&&String(header.alg).toLowerCase()!=="none")
            cells+='<div class="cell"><div class="k">Status</div><div class="v">'+(expired?"Expired":"Not expired (not verified)")+'</div></div>';
        }
      }
      var iatClaim=jwtDateClaim(payload,"iat");
      if(iatClaim){
        if(!iatClaim.valid){claimProblems.push("iat is not a valid NumericDate");
          cells+='<div class="cell"><div class="k">Issued at (iat)</div><div class="v">Invalid iat claim</div></div>';}
        else cells+='<div class="cell"><div class="k">Issued at (iat)</div><div class="v">'+esc(iatClaim.date.toLocaleString())+'</div></div>';
      }
      var nbfClaim=jwtDateClaim(payload,"nbf");
      if(nbfClaim&&!nbfClaim.valid)claimProblems.push("nbf is not a valid NumericDate");
      if(payload.sub)cells+='<div class="cell"><div class="k">Subject (sub)</div><div class="v">'+esc(payload.sub)+'</div></div>';
      if(header.alg)cells+='<div class="cell"><div class="k">Signing algorithm (alg)</div><div class="v">'+esc(header.alg)+'</div></div>';
      $("#meta").innerHTML=cells?'<div class="kv">'+cells+"</div>":"";
      $("#st").innerHTML=claimProblems.length
        ?statusBox("warn","Token decoded, but it has invalid claim(s): "+claimProblems.join("; ")+". Treat this token as invalid. (The signature itself was not verified.)")
        :statusBox("ok","Token decoded ✓ (the signature itself was not verified)");
    }catch(e){clearJwt();$("#st").innerHTML=statusBox("err","That token could not be decoded — paste a complete JWT with three dot-separated parts.")}
  };
  /* ---- Encode section (HMAC only) ---- */
  $("#e-show",body).onclick=function(e){
    var inp=$("#e-secret",body);
    inp.type=inp.type==="password"?"text":"password";
    var shown=inp.type!=="password";
    e.target.textContent=shown?"Hide":"Show";
    e.target.setAttribute("aria-pressed",shown?"true":"false");
    e.target.setAttribute("aria-label",shown?"Hide secret":"Show secret");
  };
  $("#e-cp",body).onclick=function(e){copyText($("#e-out",body).textContent,e.target)};
  function encHmacSignBytes(keyText,msg,algo){
    return crypto.subtle.importKey("raw",encUtf8(keyText),{name:"HMAC",hash:algo},false,["sign"]).then(function(key){
      return crypto.subtle.sign("HMAC",key,encUtf8(msg));
    }).then(function(sig){return new Uint8Array(sig)});
  }
  $("#e-sign",body).onclick=function(){
    var headRaw=$("#e-head",body).value, payRaw=$("#e-pay",body).value;
    var head,pay;
    try{head=JSON.parse(headRaw)}catch(e){$("#e-st",body).innerHTML=statusBox("err","The header is not valid JSON — check for missing quotes or commas.");setOut("e-out","");return}
    try{pay=JSON.parse(payRaw)}catch(e){$("#e-st",body).innerHTML=statusBox("err","The payload is not valid JSON — check for missing quotes or commas.");setOut("e-out","");return}
    var secret=$("#e-secret",body).value;
    if(!secret){$("#e-st",body).innerHTML=statusBox("err","Enter a secret key.");setOut("e-out","");return}
    var alg=$("#e-alg",body).value;
    head.alg=alg; /* The alg in the header is set from the selector. */
    var signingInput=encB64UrlEncode(encUtf8(JSON.stringify(head)))+"."+encB64UrlEncode(encUtf8(JSON.stringify(pay)));
    var hash={"HS256":"SHA-256","HS384":"SHA-384","HS512":"SHA-512"}[alg];
    encHmacSignBytes(secret,signingInput,hash).then(function(sig){
      setOut("e-out",signingInput+"."+encB64UrlEncode(sig));
      $("#e-st",body).innerHTML=statusBox("ok","Token signed ✓ ("+alg+")");
    }).catch(function(){
      $("#e-st",body).innerHTML=statusBox("err","Could not sign the token in this browser.");
      setOut("e-out","");
    });
  };
  /* ---- Verify section ---- */
  $("#v-mode",body).addEventListener("change",function(){
    var pub=$("#v-mode",body).value==="pubkey";
    $("#v-secretWrap",body).classList.toggle("hidden",pub);
    $("#v-pubWrap",body).classList.toggle("hidden",!pub);
  });
  var JWT_ALGS={
    "RS256":{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},"RS384":{name:"RSASSA-PKCS1-v1_5",hash:"SHA-384"},"RS512":{name:"RSASSA-PKCS1-v1_5",hash:"SHA-512"},
    "PS256":{name:"RSA-PSS",saltLength:32,hash:"SHA-256"},"PS384":{name:"RSA-PSS",saltLength:48,hash:"SHA-384"},"PS512":{name:"RSA-PSS",saltLength:64,hash:"SHA-512"},
    "ES256":{name:"ECDSA",hash:"SHA-256"},"ES384":{name:"ECDSA",hash:"SHA-384"},
    "EdDSA":{name:"Ed25519"}
  };
  function jwtImportPubKey(text,alg){
    var t=String(text).trim();
    if(!t)return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."});
    var params=JWT_ALGS[alg];
    if(t.charAt(0)==="{"){
      var obj;try{obj=JSON.parse(t)}catch(e){return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."})}
      /* ECDSA JWK import needs namedCurve from the JWK itself. */
      var jwkParams=params;
      if(params.name==="ECDSA"&&obj.crv)jwkParams={name:"ECDSA",namedCurve:obj.crv};
      return crypto.subtle.importKey("jwk",obj,jwkParams,false,["verify"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."}});
    }
    var pem=encPemParse(t);
    if(!pem||pem.label!=="PUBLIC KEY")return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."});
    /* ECDSA SPKI import needs namedCurve, which the PEM does not state:
       try the curve matching the token's alg first, then the other one. */
    if(params.name==="ECDSA"){
      var first=alg==="ES256"?"P-256":"P-384",second=alg==="ES256"?"P-384":"P-256";
      return crypto.subtle.importKey("spki",pem.bytes,{name:"ECDSA",namedCurve:first},false,["verify"]).then(function(k){return {key:k}}).catch(function(){
        return crypto.subtle.importKey("spki",pem.bytes,{name:"ECDSA",namedCurve:second},false,["verify"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."}});
      });
    }
    return crypto.subtle.importKey("spki",pem.bytes,params,false,["verify"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK."}});
  }
  $("#v-run",body).onclick=function(){
    var token=$("#v-token",body).value.trim();
    var parts=token.split(".");
    if(parts.length!==3){$("#v-st",body).innerHTML=statusBox("err","Invalid format: a JWT consists of 3 dot-separated parts.");setOut("v-out","");return}
    var header,payload;
    try{
      header=JSON.parse(b64urlDecode(parts[0]));
      payload=JSON.parse(b64urlDecode(parts[1]));
    }catch(e){$("#v-st",body).innerHTML=statusBox("err","That token could not be decoded — paste a complete JWT with three dot-separated parts.");setOut("v-out","");return}
    var alg=header.alg;
    if(!alg||alg==="none"){$("#v-st",body).innerHTML=statusBox("err","Tokens with alg=none are rejected — no signature to verify.");setOut("v-out","");return}
    var mode=$("#v-mode",body).value;
    var signingInput=parts[0]+"."+parts[1];
    var sigBytes=encB64UrlDecode(parts[2]);
    if(!sigBytes){$("#v-st",body).innerHTML=statusBox("err","The signature is not valid Base64url.");setOut("v-out","");return}
    function showResult(valid){
      setOut("v-out",JSON.stringify(payload,null,2));
      var cells='<div class="cell"><div class="k">Algorithm</div><div class="v">'+esc(alg)+'</div></div>';
      cells+='<div class="cell"><div class="k">Signature</div><div class="v">'+(valid?"Valid ✓":"Invalid ✗")+'</div></div>';
      var expClaim=jwtDateClaim(payload,"exp");
      if(expClaim){
        if(!expClaim.valid){
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">Invalid exp claim</div></div>';
          cells+='<div class="cell"><div class="k">Status</div><div class="v">Invalid</div></div>';
        }else{
          var expired=Date.now()>expClaim.seconds*1000;
          cells+='<div class="cell"><div class="k">Expiry (exp)</div><div class="v">'+esc(expClaim.date.toLocaleString())+'</div></div>';
          if(header.alg&&String(header.alg).toLowerCase()!=="none")
            cells+='<div class="cell"><div class="k">Status</div><div class="v">'+(expired?"Expired":"Not expired")+'</div></div>';
        }
      }
      var iatClaim=jwtDateClaim(payload,"iat");
      if(iatClaim)cells+='<div class="cell"><div class="k">Issued at (iat)</div><div class="v">'+
        (iatClaim.valid?esc(iatClaim.date.toLocaleString()):"Invalid iat claim")+'</div></div>';
      $("#v-meta",body).innerHTML='<div class="kv">'+cells+"</div>";
      $("#v-st",body).innerHTML=valid?statusBox("ok","Signature is VALID ✓ — the token verifies with this key."):statusBox("err","Signature is INVALID ✗ — do not trust this token.");
    }
    if(mode==="hmac"){
      if(alg.indexOf("HS")!==0){$("#v-st",body).innerHTML=statusBox("err","This token uses "+alg+" — switch to Public key mode to verify it.");setOut("v-out","");return}
      var secret=$("#v-secret",body).value;
      if(!secret){$("#v-st",body).innerHTML=statusBox("err","Enter a secret key.");setOut("v-out","");return}
      var hash={"HS256":"SHA-256","HS384":"SHA-384","HS512":"SHA-512"}[alg];
      if(!hash){$("#v-st",body).innerHTML=statusBox("err","This algorithm is not supported in this browser: "+alg+".");return}
      encHmacSignBytes(secret,signingInput,hash).then(function(sig){
        /* Constant-time comparison of the raw signature bytes: always
           scan the full length so timing does not leak how many leading
           bytes matched. */
        var a=new Uint8Array(sig),diff=a.length^sigBytes.length;
        for(var i=0;i<Math.max(a.length,sigBytes.length);i++)
          diff|=(a[i]||0)^(sigBytes[i]||0);
        showResult(diff===0);
      }).catch(function(){
        $("#v-st",body).innerHTML=statusBox("err","Could not verify the token in this browser.");
      });
    }else{
      if(alg.indexOf("HS")===0){$("#v-st",body).innerHTML=statusBox("err","This token uses "+alg+" — switch to HMAC secret mode to verify it.");setOut("v-out","");return}
      if(!JWT_ALGS[alg]){$("#v-st",body).innerHTML=statusBox("err","This algorithm is not supported in this browser: "+alg+".");return}
      jwtImportPubKey($("#v-pubkey",body).value,alg).then(function(r){
        if(r.error){$("#v-st",body).innerHTML=statusBox("err",r.error);setOut("v-out","");return}
        return crypto.subtle.verify(JWT_ALGS[alg],r.key,sigBytes,encUtf8(signingInput)).then(function(valid){
          showResult(valid);
        }).catch(function(e){
          if(e&&e.name==="NotSupportedError")$("#v-st",body).innerHTML=statusBox("err","This algorithm is not supported in this browser: "+alg+".");
          else $("#v-st",body).innerHTML=statusBox("err","Verification could not be completed — check the key matches the token\u2019s algorithm and is pasted in full.");
          setOut("v-out","");
        });
      });
    }
  };
};
BUILDERS["uuid"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Version</label><select id="ver"><option value="4" selected>v4 — random</option><option value="1">v1 — time-based</option><option value="7">v7 — time-ordered</option></select></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="5" min="1" max="500" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="upper" /> Uppercase</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate</button><button class="btn secondary" id="cp" type="button">Copy all</button></div>'+outPre("out");
  function uuidV4(){var b=randBytes(16);b[6]=(b[6]&0x0f)|0x40;b[8]=(b[8]&0x3f)|0x80;return fmt(b)}
  function fmt(b){var h=hexOf(b);return h.slice(0,8)+"-"+h.slice(8,12)+"-"+h.slice(12,16)+"-"+h.slice(16,20)+"-"+h.slice(20,32)}
  function uuidV1(){var ms=Date.now();var t=(BigInt(ms)+12219292800000n)*10000n;var b=randBytes(16);
    var tl=Number(t&0xffffffffn), tm=Number((t>>32n)&0xffffn), th=Number((t>>48n)&0x0fffn)|0x1000;
    b[0]=(tl>>>24)&255;b[1]=(tl>>>16)&255;b[2]=(tl>>>8)&255;b[3]=tl&255;b[4]=(tm>>>8)&255;b[5]=tm&255;b[6]=(th>>>8)&255;b[7]=th&255;
    b[8]=(b[8]&0x3f)|0x80;return fmt(b)}
  function uuidV7(){var ms=Date.now();var b=randBytes(16);
    b[0]=(ms/Math.pow(2,40))&255;b[1]=(ms/Math.pow(2,32))&255;b[2]=(ms/Math.pow(2,24))&255;b[3]=(ms/Math.pow(2,16))&255;b[4]=(ms/Math.pow(2,8))&255;b[5]=ms&255;
    b[6]=(b[6]&0x0f)|0x70;b[8]=(b[8]&0x3f)|0x80;return fmt(b)}
  $("#run",body).onclick=function(){
    var n=Math.min(500,Math.max(1,parseInt($("#count").value,10)||1)); var v=$("#ver").value; var list=[];
    for(var i=0;i<n;i++)list.push(v==="1"?uuidV1():v==="7"?uuidV7():uuidV4());
    var text=list.join("\n"); if($("#upper").checked)text=text.toUpperCase();
    setOut("out",text);
  };
  $("#cp",body).onclick=function(e){copyText($("#out").textContent,e.target)};
  $("#run",body).click();
};
BUILDERS["password"]=function(body){
  body.innerHTML='<label class="flabel">Length: <span id="lenVal">16</span></label><input type="range" id="len" min="6" max="64" value="16" />'+
  '<label class="checkline"><input type="checkbox" id="lower" checked /> Lowercase (a-z)</label>'+
  '<label class="checkline"><input type="checkbox" id="upper" checked /> Uppercase (A-Z)</label>'+
  '<label class="checkline"><input type="checkbox" id="digits" checked /> Digits (0-9)</label>'+
  '<label class="checkline"><input type="checkbox" id="symbols" checked /> Symbols (!@#$…)</label>'+
  '<label class="checkline"><input type="checkbox" id="noamb" /> Exclude look-alike characters (0/O, 1/l)</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate password</button></div>'+
  outPre("out")+'<div class="meter"><i id="meterBar"></i></div><p id="strength" style="font-size:.92rem;color:var(--muted)"></p><div id="st"></div>';
  $("#len",body).addEventListener("input",function(){$("#lenVal").textContent=$("#len").value});
  $("#run",body).onclick=function(){
    var classes=[];
    if($("#lower").checked)classes.push("abcdefghijklmnopqrstuvwxyz");
    if($("#upper").checked)classes.push("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    if($("#digits").checked)classes.push("0123456789");
    if($("#symbols").checked)classes.push("!@#$%^&*()-_=+[]{}<>?");
    if($("#noamb").checked)classes=classes.map(function(c){return c.replace(/[0O1lI|]/g,"")})
      .filter(function(c){return c.length>0});
    var sets=classes.join("");
    if(!sets){$("#st").innerHTML=statusBox("err","Select at least one character set.");
      setOut("out","");$("#meterBar").style.width="0%";$("#strength").textContent="";return}
    $("#st").innerHTML="";
    var len=parseInt($("#len").value,10);
    /* Unbiased index via rejection sampling (plain % would favour the
       first characters of the set). */
    function randIdx(n){
      var limit=Math.floor(4294967296/n)*n,buf=new Uint32Array(1),x;
      do{crypto.getRandomValues(buf);x=buf[0]}while(x>=limit);
      return x%n;
    }
    /* Guarantee at least one character from every selected class, fill
       the rest from the union, then Fisher\u2013Yates shuffle so the
       guaranteed characters are not in predictable positions. */
    var chars=classes.map(function(c){return c[randIdx(c.length)]});
    while(chars.length<len)chars.push(sets[randIdx(sets.length)]);
    for(var i=chars.length-1;i>0;i--){var j=randIdx(i+1),tmp=chars[i];chars[i]=chars[j];chars[j]=tmp}
    var pw=chars.join("");
    setOut("out",pw);
    var entropy=len*Math.log2(sets.length);
    $("#meterBar").style.width=Math.min(100,entropy/1.4)+"%";
    $("#strength").textContent="Approximate strength: "+Math.round(entropy)+" bits of entropy — "+(entropy<50?"weak":entropy<80?"medium":entropy<110?"strong":"excellent");
  };
  $("#run",body).click();
};
;
"use strict";
BUILDERS["regex"]=function(body){
  body.innerHTML='<div class="row"><div style="flex:3 1 260px"><label class="flabel">Pattern</label><input type="text" class="mono" id="pat" value="\\b\\w+@\\w+\\.\\w+\\b" /></div>'+
  '<div><label class="flabel">Flags</label><input type="text" class="mono" id="flags" value="g" /></div></div>'+
  '<label class="flabel">Test text</label><textarea id="in" spellcheck="false" style="min-height:90px">Contact ali@example.com or sara@test.org for details.</textarea>'+
  '<label class="flabel">Replace with (optional — use $1 for groups)</label><input type="text" class="mono" id="rep" placeholder="Leave empty to only test" />'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Test</button></div><div id="st"></div><div id="hl"></div><div id="groups"></div>'+outPre("out")+
  '<p class="note">Matching runs in a Web Worker with a 1.5-second timeout, so a catastrophic pattern (for example (a+)+$ on a long run of a\u2019s) is stopped instead of freezing the page. Limits: pattern '+fmtCount(SIZE_LIMITS.regexPattern)+' characters, test text '+fmtCount(SIZE_LIMITS.regexText)+' characters, at most 1,000 matches listed. Without the g flag only the first match is reported; the m flag only makes ^ and $ match at line boundaries.</p>';
  var MATCH_CAP=1000,TIMEOUT_MS=1500,runToken=0;
  function clearResults(){$("#hl",body).innerHTML="";$("#groups",body).innerHTML="";setOut("out","")}
  function fail(msg){clearResults();$("#st",body).innerHTML=statusBox("err",msg)}
  /* Same matching code runs in the worker and in the no-Worker fallback. */
  function regexRunLocal(pat,flags,text,rep){
    var re=new RegExp(pat,flags),matches=[],m,capped=false;
    while((m=re.exec(text))!==null){
      if(matches.length>=MATCH_CAP){capped=true;break}
      matches.push({index:m.index,parts:Array.prototype.slice.call(m)});
      if(!re.global)break;
      if(m[0]==="")re.lastIndex++;
    }
    var replaced=null;
    if(rep!=="")replaced=text.replace(new RegExp(pat,flags),rep);
    return {matches:matches,capped:capped,replaced:replaced};
  }
  var WORKER_SRC="self.onmessage=function(e){var d=e.data;try{"+
    "var re=new RegExp(d.pat,d.flags),matches=[],m,capped=false;"+
    "while((m=re.exec(d.text))!==null){"+
    "if(matches.length>=1000){capped=true;break}"+
    "matches.push({index:m.index,parts:Array.prototype.slice.call(m)});"+
    "if(!re.global)break;if(m[0]==='')re.lastIndex++;}"+
    "var replaced=null;if(d.rep!=='')replaced=d.text.replace(new RegExp(d.pat,d.flags),d.rep);"+
    "self.postMessage({ok:true,matches:matches,capped:capped,replaced:replaced});"+
    "}catch(err){self.postMessage({ok:false,error:String(err&&err.message||err)})}};";
  function showResults(result,text,flags){
    var matches=result.matches;
    var countText=result.capped?"Matches: 1,000+ (capped) — only the first 1,000 are listed"
      :"Matches: "+matches.length;
    if(flags.indexOf("g")<0&&matches.length)
      countText+=" (first match only — add the g flag to find all matches"+
        (flags.indexOf("m")>-1?"; m alone only makes ^ and $ match at line boundaries":"")+")";
    $("#st",body).innerHTML=statusBox(matches.length?"ok":"warn",countText);
    var hlHtml="",last=0;
    matches.forEach(function(mm){
      if(mm.index<last)return;
      hlHtml+=esc(text.slice(last,mm.index))+"<mark>"+esc(mm.parts[0])+"</mark>";
      last=mm.index+mm.parts[0].length;
    });
    hlHtml+=esc(text.slice(last));
    $("#hl",body).innerHTML='<label class="flabel">Text with matches highlighted</label><div class="mdpreview" style="text-align:left;white-space:pre-wrap">'+hlHtml+"</div>";
    if(matches.length&&matches[0].parts.length>1){
      var rows=matches.map(function(mm,i){return "<tr><td>"+(i+1)+"</td>"+mm.parts.slice(1).map(function(g){return '<td class="mono">'+esc(g===undefined?"—":g)+"</td>"}).join("")+"</tr>"}).join("");
      var head="<tr><th>#</th>"+matches[0].parts.slice(1).map(function(_,i){return "<th>$"+(i+1)+"</th>"}).join("")+"</tr>";
      $("#groups",body).innerHTML='<label class="flabel">Capture groups</label><div style="overflow:auto"><table class="data">'+head+rows+"</table></div>";
    } else $("#groups",body).innerHTML="";
    if(result.replaced!==null&&result.replaced!==undefined)setOut("out",result.replaced);
    else setOut("out",matches.map(function(mm){return mm.parts[0]}).join("\n"));
  }
  $("#run",body).onclick=function(){
    var pat=$("#pat",body).value,flags=$("#flags",body).value,
        text=$("#in",body).value,rep=$("#rep",body).value;
    var tooBig=sizeError(pat,SIZE_LIMITS.regexPattern,"The pattern")||
               sizeError(text,SIZE_LIMITS.regexText,"The test text");
    if(tooBig){fail(tooBig);return}
    try{new RegExp(pat,flags)}
    catch(e){fail("That is not a valid regular expression — check brackets, parentheses, backslash escapes, and flags.");return}
    var token=++runToken,btn=$("#run",body);
    function finish(){if(token===runToken){btn.disabled=false;btn.textContent="Test"}}
    btn.disabled=true;btn.textContent="Testing…";
    var worker=null,url=null;
    try{
      if(typeof Worker==="undefined"||typeof Blob==="undefined"||!URL.createObjectURL)
        throw new Error("Worker unavailable");
      url=URL.createObjectURL(new Blob([WORKER_SRC],{type:"text/javascript"}));
      worker=new Worker(url);
    }catch(e){worker=null}
    if(!worker){
      /* No-Worker fallback cannot be timed out, so it is tightly
         guarded instead of running unprotected on the main thread. */
      var nestedQuantifier=/\([^)]*[+*][^)]*\)\s*(?:[+*]|\{)/.test(pat)||
        /\([^)]*\|[^)]*\)\s*(?:[+*]|\{)/.test(pat);
      if(pat.length>200||text.length>10000||nestedQuantifier){
        fail("This browser could not start the matching worker, so the pattern was not run: without a worker there is no timeout protection. The guarded fallback only allows patterns up to 200 characters, test text up to 10,000 characters, and no nested or alternation quantifiers like (a+)+. Try a current browser for full regex testing.");
        finish();return;
      }
      try{showResults(regexRunLocal(pat,flags,text,rep),text,flags)}
      catch(e2){fail("That pattern could not be run — check it and try again.")}
      finish();return;
    }
    var settled=false;
    var timer=setTimeout(function(){
      if(settled)return;settled=true;
      try{worker.terminate()}catch(e){}
      if(url)URL.revokeObjectURL(url);
      if(token===runToken)
        fail("Pattern too slow — matching was stopped after 1.5 seconds. This usually means catastrophic backtracking (for example nested quantifiers like (a+)+). Simplify the pattern or shorten the test text.");
      finish();
    },TIMEOUT_MS);
    worker.onmessage=function(e){
      if(settled)return;settled=true;clearTimeout(timer);
      try{worker.terminate()}catch(err){}
      if(url)URL.revokeObjectURL(url);
      if(token!==runToken){finish();return}
      if(e.data&&e.data.ok)showResults(e.data,text,flags);
      else fail("That pattern could not be run — check it and try again.");
      finish();
    };
    worker.onerror=function(){
      if(settled)return;settled=true;clearTimeout(timer);
      try{worker.terminate()}catch(err){}
      if(url)URL.revokeObjectURL(url);
      if(token===runToken)
        fail("The matching worker could not start in this browser — try a shorter pattern or test text.");
      finish();
    };
    worker.postMessage({pat:pat,flags:flags,text:text,rep:rep});
  };
};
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
function jsBeautify(src){
  var out=[],indent=0,line="",i=0,inStr=null,inLine=false,inBlock=false;
  function push(){var t=line.trim(); if(t)out.push("  ".repeat(Math.max(0,indent-(t.charAt(0)==="}"?1:0)))+t); line=""}
  while(i<src.length){
    var c=src[i],two=src.substr(i,2);
    if(inLine){line+=c; if(c==="\n"){inLine=false;push()} i++; continue}
    if(inBlock){line+=c; if(two==="*/"){line+="/";i+=2;inBlock=false} else i++; continue}
    if(inStr){line+=c; if(c==="\\"){line+=src[i+1]||"";i+=2;continue} if(c===inStr)inStr=null; i++; continue}
    if(two==="//"){inLine=true;line+=c;i++;continue}
    if(two==="/*"){inBlock=true;line+=c;i++;continue}
    if(c==='"'||c==="'"||c==="`"){inStr=c;line+=c;i++;continue}
    if(c==="{"){line+=c;push();indent++;i++;continue}
    if(c==="}"){push();indent=Math.max(0,indent-1);line+="}";i++;
      if(src[i]===";"||src[i]===","){line+=src[i];i++} push(); continue}
    if(c===";"){line+=c;push();i++;continue}
    if(c==="\n"){push();i++;continue}
    line+=c;i++;
  }
  push();
  return out.join("\n").replace(/\n{2,}/g,"\n");
}
function stripCommentsMinify(src,keepStrings){
  var out="",i=0,inStr=null;
  while(i<src.length){
    var c=src[i],two=src.substr(i,2);
    if(inStr){out+=c; if(c==="\\"){out+=src[i+1]||"";i+=2;continue} if(c===inStr)inStr=null; i++; continue}
    if(two==="//"){while(i<src.length&&src[i]!=="\n")i++; continue}
    if(two==="/*"){i+=2; while(i<src.length&&src.substr(i,2)!=="*/")i++; i+=2; continue}
    if(c==='"'||c==="'"||c==="`"){inStr=c;out+=c;i++;continue}
    out+=c;i++;
  }
  return out;
}
/* lightweight JS syntax sanity check: balanced brackets, closed strings/
   templates/comments/regexes, and common malformed patterns. Parse-only:
   the input is never executed. Returns an error string or null. */
function jsSyntaxCheck(src){
  var i=0,n=src.length,stack=[],clean="",prevSig="",prevWord="",curWord="";
  function errAt(msg,pos){return msg+" (line "+src.slice(0,pos).split("\n").length+")"}
  function regexAllowed(){
    if(prevWord&&/^(return|typeof|case|in|of|new|delete|void|instanceof|do|else|throw|yield|await)$/.test(prevWord)){
      return !/\.\s*[A-Za-z_$][\w$]*$/.test(clean.replace(/\s+$/,""));
    }
    if(prevSig===""||"(,=:[!&|?{};+-*%<>^~".indexOf(prevSig)>-1){
      var tail=clean.replace(/\s+$/,"");
      if(/\++$/.test(tail)&&tail.slice(-2)==="++")return false;
      if(tail.slice(-2)==="--")return false;
      return true;
    }
    return false;
  }
  while(i<n){
    var c=src[i],two=src.substr(i,2);
    if(stack.length&&stack[stack.length-1]==="`"){
      if(c==="\\"){clean+="  ";i+=2;continue}
      if(c==="`"){clean+="`";stack.pop();i++;prevSig="`";prevWord="";curWord="";continue}
      if(c==="$"&&src[i+1]==="{"){clean+="${";stack.push("${");i+=2;prevSig="{";prevWord="";curWord="";continue}
      clean+=c==="\n"?"\n":" ";i++;continue;
    }
    if(two==="//"){while(i<n&&src[i]!=="\n"){clean+=" ";i++}continue}
    if(two==="/*"){var cstart=i;clean+="  ";i+=2;var cclosed=false;
      while(i<n){if(src.substr(i,2)==="*/"){clean+="  ";i+=2;cclosed=true;break}
        clean+=src[i]==="\n"?"\n":" ";i++}
      if(!cclosed)return errAt("Unclosed /* comment",cstart);continue}
    if(c==='"'||c==="'"){var q=c,sstart=i;clean+=q;i++;var sok=false;
      while(i<n){var ch=src[i];
        if(ch==="\\"){clean+="  ";i+=2;continue}
        if(ch==="\n")break;
        clean+=" ";i++;if(ch===q){sok=true;break}}
      if(!sok)return errAt("Unclosed string",sstart);
      clean+=q;prevSig=q;prevWord="";curWord="";continue}
    if(c==="`"){clean+="`";stack.push("`");i++;continue}
    if(c==="/"&&regexAllowed()){
      var rstart=i;clean+="0";i++;var inClass=false,rok=false;
      while(i<n){var rc=src[i];
        if(rc==="\\"){clean+="  ";i+=2;continue}
        if(rc==="\n")break;
        clean+=" ";i++;
        if(rc==="[")inClass=true;else if(rc==="]")inClass=false;
        else if(rc==="/"&&!inClass){rok=true;break}}
      if(!rok)return errAt("Unclosed regex",rstart);
      while(i<n&&/[a-z]/i.test(src[i])){clean+=" ";i++}
      prevSig="0";prevWord="";curWord="";continue}
    if(c==="("||c==="["||c==="{"){stack.push(c);clean+=c;i++;prevSig=c;prevWord="";curWord="";continue}
    if(c===")"||c==="]"||c==="}"){
      var top=stack.length?stack[stack.length-1]:null;
      var want=c===")"?"(":c==="]"?"[":"{";
      if(c==="}"&&top==="${"){stack.pop();clean+=c;i++;prevSig="}";prevWord="";curWord="";continue}
      if(top!==want)return errAt("Mismatched closing bracket: "+c,i);
      stack.pop();clean+=c;i++;prevSig=c;prevWord="";curWord="";continue}
    clean+=c;i++;
    if(/[A-Za-z0-9_$]/.test(c)){curWord+=c;prevWord=curWord;prevSig=c}
    else if(/\s/.test(c)){curWord=""}
    else{prevSig=c;prevWord="";curWord=""}
  }
  if(stack.length){
    var unclosed=stack[stack.length-1];
    if(unclosed==="`")return "Unclosed template literal";
    return "Unclosed bracket: "+(unclosed==="${"?"${":unclosed);
  }
  var patterns=[
    [/(^|[^\w$.])const\s+[A-Za-z_$][\w$]*\s*;/,"const declaration without an initializer"],
    [/(^|[^\w$.])(var|let|const)\s*(?=[=;,)\]}])/,"Incomplete variable declaration"],
    [/(^|[^\w$.])(var|let|const)\s+\d/,"Variable name starts with a digit"],
    [/(^|[^\w$.])(if|while|for|switch)\s*\{/,"Control statement without condition parentheses (...)"],
    [/(^|[^\w$.])(if|while|for|switch)\s+[A-Za-z_$][\w$]*\s*\{/,"Control statement without condition parentheses (...)"],
    [/(^|[^\w$.])function\s*\*?\s*(?:[A-Za-z_$][\w$]*)?\s*\{/,"Function without a parameter list (...)"],
    [/=\s*[;}\)\]]/,"Missing value after ="],
    [/=>\s*[;}\)\],]/,"Missing arrow-function body after =>"],
    [/:\s*[)\]]/,"Missing value after :"]
  ];
  for(var p=0;p<patterns.length;p++){
    var m=patterns[p][0].exec(clean);
    if(m)return errAt(patterns[p][1],m.index);
  }
  var opRe=/([+\-*\/%<>])\s+([*\/%])/g,om;
  while((om=opRe.exec(clean))!==null){
    if((om[1]==="+"||om[1]==="-")&&clean[om.index-1]===om[1])continue; /* a++ / 2 is division */
    return errAt("Operator with no value after it",om.index);
  }
  var colonRe=/:\s*}/g,cm;
  while((cm=colonRe.exec(clean))!==null){
    var before=clean.slice(Math.max(0,cm.index-60),cm.index).replace(/\s+$/,"");
    if(!/\b(case\s+[^:;{}]*|default)$/.test(before))
      return errAt("Missing value after :",cm.index);
  }
  return null;
}
BUILDERS["js-format"]=function(body){
  ioPanel(body,"in","function add(a,b){return a+b;} if(add(1,2)>2){console.log('big');}","out",
   '<button class="btn" id="run" type="button">Format</button>');
  $("#run",body).onclick=function(){
    var src=$("#in").value; var synErr=jsSyntaxCheck(src);
    if(synErr){$("#st").innerHTML=statusBox("err","Invalid JavaScript code: "+synErr);setOut("out","");return}
    setOut("out",jsBeautify(src)); $("#st").innerHTML=statusBox("ok","Formatted ✓ (lightweight built-in formatter — for full formatting use Prettier)")
  };
};
BUILDERS["js-minify"]=function(body){
  ioPanel(body,"in","// comment\nfunction add(a, b) {\n  return a + b;\n}","out",
   '<button class="btn" id="run" type="button">Minify</button>');
  $("#run",body).onclick=function(){
    var src=stripCommentsMinify($("#in").value);
    var min=src.replace(/\s+/g," ").replace(/\s*([{}();,=+\-*\/%<>&|!?:])\s*/g,"$1").trim();
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters (saved "+Math.max(0,Math.round((1-min.length/Math.max(1,$("#in").value.length))*100))+"%) — safe minification, no variable renaming");
  };
};
BUILDERS["css-minify"]=function(body){
  ioPanel(body,"in","/* header */\n.card {\n  color: #333;\n  margin: 0 auto;\n}","out",
   '<button class="btn" id="run" type="button">Minify CSS</button>');
  $("#run",body).onclick=function(){
    var min=$("#in").value.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{}:;,>~+])\s*/g,"$1").replace(/;}/g,"}").trim();
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters");
  };
};
BUILDERS["html-minify"]=function(body){
  ioPanel(body,"in","<!-- comment -->\n<div>\n  <p>Hello</p>\n</div>","out",
   '<button class="btn" id="run" type="button">Minify HTML</button><label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="keepc" /> Keep comments</label>');
  $("#run",body).onclick=function(){
    var h=$("#in").value;
    if(!$("#keepc").checked)h=h.replace(/<!--[\s\S]*?-->/g,"");
    var min=h.replace(/>\s+</g,"><").replace(/\s{2,}/g," ").trim();
    setOut("out",min);
    $("#st").innerHTML=statusBox("ok","From "+$("#in").value.length+" to "+min.length+" characters");
  };
};
;
"use strict";
BUILDERS["qr"]=function(body){
  body.innerHTML='<label class="flabel">Text or URL</label><input type="text" class="mono" id="in" value="https://developertools.cloud" />'+
  '<div class="row"><div><label class="flabel">Error correction</label><select id="lvl"><option value="L">L — low</option><option value="M" selected>M — medium</option><option value="Q">Q — high</option><option value="H">H — highest</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Generate QR</button></div></div><div id="st"></div>'+
  '<div class="qrbox" id="qrbox"></div><div class="btnrow" style="justify-content:center"><button class="btn secondary hidden" id="dl" type="button">Download PNG</button></div>';
  $("#run",body).onclick=function(){
    if(!$("#in").value.trim()){$("#st").innerHTML=statusBox("err","Enter text or a URL first — a QR code cannot be generated from empty input.");$("#qrbox").innerHTML="";$("#dl").classList.add("hidden");return}
    if(typeof qrcode==="undefined"){$("#st").innerHTML=statusBox("err","The qrcode-generator library is unavailable — reload the page.");return}
    try{
      var qr=qrcode(0,$("#lvl").value); qr.addData($("#in").value); qr.make();
      $("#qrbox").innerHTML=qr.createSvgTag(6,8);
      $("#st").innerHTML=statusBox("ok","Generated ✓ — "+qr.getModuleCount()+"×"+qr.getModuleCount()+" modules");
      var dl=$("#dl"); dl.classList.remove("hidden");
      dl.onclick=function(){
        var svg=$("#qrbox").querySelector("svg"); var xml=new XMLSerializer().serializeToString(svg);
        var img=new Image();
        img.onload=function(){var cv=document.createElement("canvas");cv.width=520;cv.height=520;var cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,520,520);cx.drawImage(img,0,0,520,520);
          var a=document.createElement("a");a.href=cv.toDataURL("image/png");a.download="qr.png";a.click()};
        img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(xml);
      };
    }catch(e){$("#st").innerHTML=statusBox("err","Could not generate: the text is too long for this correction level — try level L.")}
  };
};
var FAKE={
 first:["Ahmed","Sara","Mohamed","Fatima","Omar","Layla","Youssef","Nour","Karim","Mona","John","Emma","Liam","Olivia","Noah","Ava","Lucas","Mia","Ethan","Zoe"],
 last:["Hassan","Ibrahim","Ali","Smith","Johnson","Brown","Garcia","Muller","Rossi","Kim","Tanaka","Novak","Dubois","Silva","Costa"],
 domains:["example.com","mail.test","demo.io","sample.org"],
 companies:["Nile Tech","Delta Systems","CloudWorks","Pixel Labs","DataBridge","SoftNest","CodeCraft","WebForge"],
 products:["Wireless Earbuds","Smart Watch","Laptop Stand","USB-C Hub","Mechanical Keyboard","Webcam HD","Desk Lamp","Backpack"],
 streets:["Main St","Nile Ave","Palm Road","Oak Street","Cairo Blvd","River Lane"]
};
function pick(a){return a[Math.floor(Math.random()*a.length)]}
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
function mdFallback(src){
  var html=esc(src);
  html=html.replace(/```(\w*)\n([\s\S]*?)```/g,function(_,l,c){return "<pre><code>"+c+"</code></pre>"});
  html=html.split("\n").map(function(line){
    if(/^<pre>/.test(line))return line;
    var m;
    if(m=/^(#{1,6})\s+(.*)$/.exec(line))return "<h"+m[1].length+">"+inline(m[2])+"</h"+m[1].length+">";
    if(m=/^&gt;\s?(.*)$/.exec(line))return "<blockquote>"+inline(m[1])+"</blockquote>";
    if(m=/^[-*]\s+(.*)$/.exec(line))return "<li>"+inline(m[1])+"</li>";
    if(m=/^\d+\.\s+(.*)$/.exec(line))return "<li>"+inline(m[1])+"</li>";
    if(line.trim()==="")return "";
    return "<p>"+inline(line)+"</p>";
  }).join("\n");
  html=html.replace(/(<li>[\s\S]*?<\/li>)(?!\s*<li>)/g,"<ul>$1</ul>");
  function inline(s){
    return s.replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g,"<em>$1</em>").replace(/\[([^\]]+)\]\(([^)]+)\)/g,'<a href="$2">$1</a>');
  }
  return html;
}
BUILDERS["markdown"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Markdown</label><textarea id="in" spellcheck="false" style="min-height:220px"># Hello\n\nThis is **bold** and *italic* text.\n\n- Item one\n- Item two\n\n`code` and a [link](https://example.com)</textarea></div>'+
  '<div><label class="flabel">Live preview</label><div class="mdpreview" id="prev" style="min-height:220px"></div></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy HTML</button><button class="btn secondary" id="dl" type="button">Download HTML</button></div><div id="st"></div>'+
  '<p class="note">Input limit: '+fmtCount(SIZE_LIMITS.markdown)+' characters. The preview updates shortly after you stop typing.</p>';
  function render(){
    var src=$("#in").value;
    var tooBig=sizeError(src,SIZE_LIMITS.markdown,"The Markdown input");
    if(tooBig){$("#prev").innerHTML="";$("#prev").dataset.html="";
      $("#st").innerHTML=statusBox("err",tooBig);return}
    $("#st").innerHTML="";
    var html=(window.marked&&marked.parse)?marked.parse(src):mdFallback(src);
    var clean=(window.DOMPurify&&DOMPurify.sanitize)?DOMPurify.sanitize(html,{FORBID_TAGS:["img"]}):"";
    $("#prev").innerHTML=clean; $("#prev").dataset.html=clean;
  }
  $("#in",body).addEventListener("input",debounce(render,200)); render();
  $("#cp",body).onclick=function(e){copyText($("#prev").dataset.html||"",e.target)};
  $("#dl",body).onclick=function(){download("output.html",$("#prev").dataset.html||"","text/html")};
};
BUILDERS["html-md"]=function(body){
  ioPanel(body,"in","<h1>Title</h1><p>Some <strong>bold</strong> text and a <a href='https://example.com'>link</a>.</p><ul><li>One</li><li>Two</li></ul>","out",
   '<button class="btn" id="run" type="button">Convert to Markdown</button>');
  $("#run",body).onclick=function(){
    var doc=new DOMParser().parseFromString($("#in").value,"text/html");
    function walk(node,ctx){
      if(node.nodeType===3)return node.textContent;
      if(node.nodeType!==1)return "";
      var tag=node.tagName.toLowerCase(); var kids=""; 
      node.childNodes.forEach(function(ch){kids+=walk(ch,ctx)});
      kids=kids.replace(/\s+\n/g,"\n");
      switch(tag){
        case "h1":return "\n# "+kids.trim()+"\n\n"; case "h2":return "\n## "+kids.trim()+"\n\n";
        case "h3":return "\n### "+kids.trim()+"\n\n"; case "h4":return "\n#### "+kids.trim()+"\n\n";
        case "p":return "\n"+kids.trim()+"\n\n"; case "br":return "\n";
        case "strong": case "b":return "**"+kids.trim()+"**";
        case "em": case "i":return "*"+kids.trim()+"*";
        case "code":return "`"+kids+"`";
        case "pre":return "\n```\n"+node.textContent.trim()+"\n```\n\n";
        case "a":return "["+kids.trim()+"]("+(node.getAttribute("href")||"")+")";
        case "img":return "!["+(node.getAttribute("alt")||"")+"]("+(node.getAttribute("src")||"")+")";
        case "ul": case "ol":return "\n"+kids+"\n";
        case "li":return "- "+kids.trim()+"\n";
        case "blockquote":return "\n> "+kids.trim().replace(/\n/g,"\n> ")+"\n\n";
        case "hr":return "\n---\n\n";
        case "script": case "style": case "head":return "";
        default:return kids;
      }
    }
    var md=walk(doc.body).replace(/\n{3,}/g,"\n\n").trim();
    setOut("out",md); $("#st").innerHTML=statusBox("ok","Converted ✓");
  };
};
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
var CRON_FIELDS=[
 {name:"minute",unit:"minute",plural:"minutes",min:0,max:59},
 {name:"hour",unit:"hour",plural:"hours",min:0,max:23},
 {name:"day of month",unit:"day",plural:"days",min:1,max:31},
 {name:"month",unit:"month",plural:"months",min:1,max:12,names:["January","February","March","April","May","June","July","August","September","October","November","December"]},
 {name:"day of week",unit:"weekday",plural:"weekdays",min:0,max:7,names:["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"]}
];
var CRON_MONTH_NAMES={JAN:1,FEB:2,MAR:3,APR:4,MAY:5,JUN:6,JUL:7,AUG:8,SEP:9,OCT:10,NOV:11,DEC:12};
var CRON_DOW_NAMES={SUN:0,MON:1,TUE:2,WED:3,THU:4,FRI:5,SAT:6};
function cronNormalizeField(expr,fieldIndex){
  var map=fieldIndex===3?CRON_MONTH_NAMES:fieldIndex===4?CRON_DOW_NAMES:null;
  var bad=false;
  var out=expr.replace(/[A-Za-z]+/g,function(word){
    if(!map||!(word.toUpperCase() in map)){bad=true;return word}
    return String(map[word.toUpperCase()]);
  });
  return bad?null:out;
}
function cronValidateField(expr,field){
  var parts=expr.split(",");
  for(var i=0;i<parts.length;i++){
    var part=parts[i];
    if(part==="")return "Empty value between commas";
    var range=part;
    if(part.indexOf("/")>-1){
      var sp=part.split("/");
      if(sp.length!==2)return "Invalid step syntax";
      range=sp[0];
      if(!/^\d+$/.test(sp[1])||parseInt(sp[1],10)<1)return "The step after / must be a positive integer";
    }
    if(range==="*")continue;
    var bounds=range.split("-");
    if(bounds.length>2)return "Invalid range syntax";
    for(var j=0;j<bounds.length;j++){
      if(!/^\d+$/.test(bounds[j]))return "Non-numeric value: "+bounds[j];
      var v=parseInt(bounds[j],10);
      if(v<field.min||v>field.max)return "Value "+v+" is outside the allowed range ("+field.min+"–"+field.max+")";
    }
    if(bounds.length===2&&parseInt(bounds[0],10)>parseInt(bounds[1],10))
      return "Range start is greater than its end";
  }
  return null;
}
/* Values a field matches. A step after a single value runs from that
   value to the field maximum: 2/5 in minutes is :02,:07,:12,... */
function cronFieldValues(expr,field){
  var values={};
  expr.split(",").forEach(function(part){
    var step=1,range=part,hasStep=false;
    if(part.indexOf("/")>-1){var sp=part.split("/");range=sp[0];step=parseInt(sp[1],10);hasStep=true}
    var lo,hi;
    if(range==="*"){lo=field.min;hi=field.max}
    else if(range.indexOf("-")>-1){var rp=range.split("-");lo=parseInt(rp[0],10);hi=parseInt(rp[1],10)}
    else{lo=parseInt(range,10);hi=hasStep?field.max:lo}
    if(isNaN(lo)||isNaN(hi)||!(step>=1))return;
    for(var v=lo;v<=hi;v+=step)values[(field.max===7&&v===7)?0:v]=1;
  });
  return Object.keys(values).map(Number).sort(function(a,b){return a-b});
}
function cronFieldMatches(expr,val,field){
  return cronFieldValues(expr,field).indexOf(val)>-1;
}
/* Standard (Vixie) cron day rule: when BOTH day-of-month and day-of-week
   are restricted (neither starts with *), a day matches if EITHER matches.
   Otherwise both must match. */
function cronDayMatches(parts,date){
  var domRestricted=parts[2].charAt(0)!=="*",dowRestricted=parts[4].charAt(0)!=="*";
  var dom=cronFieldMatches(parts[2],date.getDate(),CRON_FIELDS[2]);
  var dow=cronFieldMatches(parts[4],date.getDay(),CRON_FIELDS[4]);
  return (domRestricted&&dowRestricted)?(dom||dow):(dom&&dow);
}
/* Next runs by iterating days (not minutes), so sparse schedules such as
   Feb 29 are found fast. Horizon: 25 years, enough for five Feb-29 runs. */
function cronNextRuns(parts,count){
  var minutes=cronFieldValues(parts[0],CRON_FIELDS[0]),
      hours=cronFieldValues(parts[1],CRON_FIELDS[1]),
      months={};
  cronFieldValues(parts[3],CRON_FIELDS[3]).forEach(function(m){months[m]=1});
  var start=new Date();start.setSeconds(0,0);start.setMinutes(start.getMinutes()+1);
  var runs=[],seen={};
  var day=new Date(start.getFullYear(),start.getMonth(),start.getDate());
  var horizonDays=366*25;
  for(var d=0;d<horizonDays&&runs.length<count;d++){
    if(months[day.getMonth()+1]&&cronDayMatches(parts,day)){
      for(var hi=0;hi<hours.length&&runs.length<count;hi++){
        for(var mi=0;mi<minutes.length&&runs.length<count;mi++){
          var run=new Date(day.getFullYear(),day.getMonth(),day.getDate(),hours[hi],minutes[mi]);
          if(run>=start&&!seen[run.getTime()]){seen[run.getTime()]=1;runs.push(run)}
        }
      }
    }
    day.setDate(day.getDate()+1);
  }
  return runs;
}
function cronHuman(parts){
  var phrases=parts.map(function(p,i){return cronDescribeField(p,CRON_FIELDS[i])});
  var human="Runs at: "+phrases.join(", ")+".";
  if(parts[0]!=="*"&&parts[1]!=="*"&&/^\d+$/.test(parts[0])&&/^\d+$/.test(parts[1]))
    human="Runs at "+String(parts[1]).padStart(2,"0")+":"+String(parts[0]).padStart(2,"0")+" — "+phrases[2]+", "+phrases[3]+", "+phrases[4]+".";
  if(parts[2].charAt(0)!=="*"&&parts[4].charAt(0)!=="*")
    human+=" Day-of-month and day-of-week are both restricted, so standard cron runs when either one matches (OR), not only when both do.";
  return human;
}
function cronNextHtml(parts){
  var runs=cronNextRuns(parts,5);
  if(!runs.length)
    return statusBox("warn","No run found within the next 25 years — the expression may be impossible (for example February 30).");
  var heading=runs.length===5?"Next five runs (your device time)"
    :"Next runs (your device time) — only "+runs.length+" found within the 25-year search horizon";
  return '<label class="flabel">'+heading+'</label><table class="data">'+
    runs.map(function(r,i){return "<tr><td>"+(i+1)+'</td><td class="mono">'+esc(r.toLocaleString())+"</td></tr>"}).join("")+"</table>";
}
function cronDescribeField(expr,field){
  function nm(v){var n=parseInt(v,10); if(field.names)return field.names[field.max===7?(n%7):n-1]||v; return v}
  function describePart(part){
    if(part==="*")return "every "+field.unit;
    if(part.indexOf("/")>-1){
      var sp=part.split("/"),range=sp[0],step=sp[1];
      if(range==="*")return "every "+step+" "+field.plural;
      if(range.indexOf("-")>-1){var rp=range.split("-");
        return "every "+step+" "+field.plural+" from "+field.unit+" "+nm(rp[0])+" through "+nm(rp[1])}
      return "every "+step+" "+field.plural+" starting at "+field.unit+" "+nm(range);
    }
    if(part.indexOf("-")>-1){var rp2=part.split("-");
      return field.plural+" "+nm(rp2[0])+" through "+nm(rp2[1])}
    return field.unit+" "+nm(part);
  }
  if(expr.indexOf(",")>-1)return expr.split(",").map(describePart).join(" and ");
  return describePart(expr);
}
BUILDERS["cron"]=function(body){
  body.innerHTML='<label class="flabel">Cron expression (5 fields: minute hour day-of-month month day-of-week)</label><input type="text" class="mono" id="in" value="0 9 * * 1-5" />'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Explain & compute next runs</button></div><div id="st"></div><div id="desc"></div><div id="next"></div>'+
  '<div class="btnrow"><button class="btn secondary ex" type="button" data-ex="* * * * *">Every minute</button><button class="btn secondary ex" type="button" data-ex="0 0 * * *">Daily at midnight</button><button class="btn secondary ex" type="button" data-ex="*/15 * * * *">Every 15 minutes</button><button class="btn secondary ex" type="button" data-ex="0 9 * * 1">Mondays at 9 AM</button></div>';
  body.querySelectorAll(".ex").forEach(function(b){b.onclick=function(){$("#in").value=b.dataset.ex;$("#run").click()}});
  $("#run",body).onclick=function(){
    var parts=$("#in").value.trim().split(/\s+/);
    if(parts.length!==5){$("#st").innerHTML=statusBox("err","A standard cron expression consists of 5 fields.");$("#desc").innerHTML="";$("#next").innerHTML="";return}
    var normalized=[];
    for(var i=0;i<5;i++){var f=CRON_FIELDS[i];
      var norm=cronNormalizeField(parts[i],i);
      if(norm===null){$("#st").innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+(i===3?"Allowed names: JAN-DEC":i===4?"Allowed names: SUN-SAT":"This field accepts numbers only"));$("#desc").innerHTML="";$("#next").innerHTML="";return}
      var verr=cronValidateField(norm,f);
      if(verr){$("#st").innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+verr);$("#desc").innerHTML="";$("#next").innerHTML="";return}
      normalized.push(norm)}
    parts=normalized;
    $("#st").innerHTML=statusBox("ok","Valid expression ✓");
    $("#desc").innerHTML='<div class="kv"><div class="cell"><div class="k">Plain-language explanation</div><div style="font-weight:700">'+esc(cronHuman(parts))+'</div></div></div>';
    $("#next").innerHTML=cronNextHtml(parts);
  };
};
BUILDERS["timestamp"]=function(body){
  body.innerHTML='<div class="kv"><div class="cell"><div class="k">Now (seconds)</div><div class="v" id="nowS">—</div></div><div class="cell"><div class="k">Now (milliseconds)</div><div class="v" id="nowMs">—</div></div></div>'+
  '<label class="flabel">Unix timestamp (seconds or milliseconds — auto-detected)</label><div class="row"><div><input type="text" class="mono" id="ts" placeholder="1735689600" /></div><div class="shrink"><button class="btn" id="run1" type="button">Convert to date</button></div></div><div id="res1"></div>'+
  '<p class="note">Auto-detection: magnitudes up to 253402300799 (9999-12-31 in seconds) are read as seconds; larger magnitudes are read as milliseconds.</p>'+
  '<label class="flabel">Date and time</label><div class="row"><div><input type="datetime-local" id="dt" /></div><div class="shrink"><button class="btn" id="run2" type="button">Convert to timestamp</button></div></div><div id="res2"></div>';
  var nowSEl=$("#nowS",body),nowMsEl=$("#nowMs",body);
  function tick(){nowSEl.textContent=Math.floor(Date.now()/1000); nowMsEl.textContent=Date.now()}
  tick(); var iv=setInterval(function(){if(!document.contains(nowSEl)){clearInterval(iv);return} tick()},1000);
  $("#run1",body).onclick=function(){
    var raw=$("#ts").value.trim(); if(!/^-?\d+$/.test(raw)){$("#res1").innerHTML=statusBox("err","Enter an integer.");return}
    var num=Number(raw);
    /* Auto-detect by magnitude, not digit count: anything up to
       253402300799 (9999-12-31T23:59:59Z in seconds) is seconds, so a
       12-digit year-9999 value is not misread as 1978 milliseconds.
       Larger magnitudes (including negative pre-1970 millisecond
       values such as -1735689600000) are milliseconds. */
    var ms=Math.abs(num)>253402300799?num:num*1000; var d=new Date(ms);
    if(isNaN(d.getTime())){$("#res1").innerHTML=statusBox("err","Date out of range.");return}
    var diff=Date.now()-ms; var rel=Math.abs(diff)<60000?"Just now":(diff>0?relText(Math.abs(diff))+" ago":"in "+relText(Math.abs(diff)));
    $("#res1").innerHTML='<div class="kv"><div class="cell"><div class="k">Local</div><div class="v">'+esc(d.toLocaleString())+'</div></div><div class="cell"><div class="k">UTC</div><div class="v">'+esc(d.toUTCString())+'</div></div><div class="cell"><div class="k">ISO 8601</div><div class="v">'+esc(d.toISOString())+'</div></div><div class="cell"><div class="k">Relative</div><div style="font-weight:700">'+esc(rel)+'</div></div></div>';
  };
  function relText(ms){var s=Math.floor(ms/1000); if(s<3600){var m=Math.floor(s/60);return m+(m===1?" minute":" minutes")} if(s<86400){var h=Math.floor(s/3600);return h+(h===1?" hour":" hours")} var d2=Math.floor(s/86400);
    if(d2<30)return d2+(d2===1?" day":" days");
    if(d2<365){var mo=Math.round(d2/30.44);return mo+(mo===1?" month":" months")}
    var y=d2/365.25; return (y<10?y.toFixed(1):String(Math.round(y)))+" years"}
  $("#run2",body).onclick=function(){
    var v=$("#dt").value; if(!v){$("#res2").innerHTML=statusBox("err","Pick a date and time.");return}
    var d=new Date(v);
    $("#res2").innerHTML='<div class="kv"><div class="cell"><div class="k">Seconds</div><div class="v">'+Math.floor(d.getTime()/1000)+'</div></div><div class="cell"><div class="k">Milliseconds</div><div class="v">'+d.getTime()+'</div></div></div>';
  };
};
/* CSS named colors: the standard 148 keywords (CSS Color Module Level 4) */
var NAMED_COLORS={"aliceblue":"#f0f8ff","antiquewhite":"#faebd7","aqua":"#00ffff","aquamarine":"#7fffd4","azure":"#f0ffff","beige":"#f5f5dc","bisque":"#ffe4c4","black":"#000000","blanchedalmond":"#ffebcd","blue":"#0000ff","blueviolet":"#8a2be2","brown":"#a52a2a","burlywood":"#deb887","cadetblue":"#5f9ea0","chartreuse":"#7fff00","chocolate":"#d2691e","coral":"#ff7f50","cornflowerblue":"#6495ed","cornsilk":"#fff8dc","crimson":"#dc143c","cyan":"#00ffff","darkblue":"#00008b","darkcyan":"#008b8b","darkgoldenrod":"#b8860b","darkgray":"#a9a9a9","darkgreen":"#006400","darkgrey":"#a9a9a9","darkkhaki":"#bdb76b","darkmagenta":"#8b008b","darkolivegreen":"#556b2f","darkorange":"#ff8c00","darkorchid":"#9932cc","darkred":"#8b0000","darksalmon":"#e9967a","darkseagreen":"#8fbc8f","darkslateblue":"#483d8b","darkslategray":"#2f4f4f","darkslategrey":"#2f4f4f","darkturquoise":"#00ced1","darkviolet":"#9400d3","deeppink":"#ff1493","deepskyblue":"#00bfff","dimgray":"#696969","dimgrey":"#696969","dodgerblue":"#1e90ff","firebrick":"#b22222","floralwhite":"#fffaf0","forestgreen":"#228b22","fuchsia":"#ff00ff","gainsboro":"#dcdcdc","ghostwhite":"#f8f8ff","gold":"#ffd700","goldenrod":"#daa520","gray":"#808080","green":"#008000","greenyellow":"#adff2f","grey":"#808080","honeydew":"#f0fff0","hotpink":"#ff69b4","indianred":"#cd5c5c","indigo":"#4b0082","ivory":"#fffff0","khaki":"#f0e68c","lavender":"#e6e6fa","lavenderblush":"#fff0f5","lawngreen":"#7cfc00","lemonchiffon":"#fffacd","lightblue":"#add8e6","lightcoral":"#f08080","lightcyan":"#e0ffff","lightgoldenrodyellow":"#fafad2","lightgray":"#d3d3d3","lightgreen":"#90ee90","lightgrey":"#d3d3d3","lightpink":"#ffb6c1","lightsalmon":"#ffa07a","lightseagreen":"#20b2aa","lightskyblue":"#87cefa","lightslategray":"#778899","lightslategrey":"#778899","lightsteelblue":"#b0c4de","lightyellow":"#ffffe0","lime":"#00ff00","limegreen":"#32cd32","linen":"#faf0e6","magenta":"#ff00ff","maroon":"#800000","mediumaquamarine":"#66cdaa","mediumblue":"#0000cd","mediumorchid":"#ba55d3","mediumpurple":"#9370db","mediumseagreen":"#3cb371","mediumslateblue":"#7b68ee","mediumspringgreen":"#00fa9a","mediumturquoise":"#48d1cc","mediumvioletred":"#c71585","midnightblue":"#191970","mintcream":"#f5fffa","mistyrose":"#ffe4e1","moccasin":"#ffe4b5","navajowhite":"#ffdead","navy":"#000080","oldlace":"#fdf5e6","olive":"#808000","olivedrab":"#6b8e23","orange":"#ffa500","orangered":"#ff4500","orchid":"#da70d6","palegoldenrod":"#eee8aa","palegreen":"#98fb98","paleturquoise":"#afeeee","palevioletred":"#db7093","papayawhip":"#ffefd5","peachpuff":"#ffdab9","peru":"#cd853f","pink":"#ffc0cb","plum":"#dda0dd","powderblue":"#b0e0e6","purple":"#800080","rebeccapurple":"#663399","red":"#ff0000","rosybrown":"#bc8f8f","royalblue":"#4169e1","saddlebrown":"#8b4513","salmon":"#fa8072","sandybrown":"#f4a460","seagreen":"#2e8b57","seashell":"#fff5ee","sienna":"#a0522d","silver":"#c0c0c0","skyblue":"#87ceeb","slateblue":"#6a5acd","slategray":"#708090","slategrey":"#708090","snow":"#fffafa","springgreen":"#00ff7f","steelblue":"#4682b4","tan":"#d2b48c","teal":"#008080","thistle":"#d8bfd8","tomato":"#ff6347","turquoise":"#40e0d0","violet":"#ee82ee","wheat":"#f5deb3","white":"#ffffff","whitesmoke":"#f5f5f5","yellow":"#ffff00","yellowgreen":"#9acd32"};
BUILDERS["color"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">HEX, rgb(), hsl(), or CSS color name (e.g. red)</label><input type="text" class="mono" id="hex" value="#0e7a5f" /></div><div style="flex:0 1 110px"><label class="flabel">Picker</label><input type="color" id="picker" value="#0e7a5f" /></div></div>'+
  '<div class="swatch" id="swatch"></div><div id="vals"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cpRgb" type="button">Copy RGB</button><button class="btn secondary" id="cpHsl" type="button">Copy HSL</button><button class="btn secondary" id="cpCss" type="button">Copy CSS</button></div><div id="st"></div>';
  var cur={r:14,g:122,b:95,a:1}; var colorValid=true;
  function parseColorInput(v){
    var named=NAMED_COLORS[v.toLowerCase()];
    if(named)v=named;
    var m=/^#?([0-9a-f]{8})$/i.exec(v)||/^#?([0-9a-f]{6})$/i.exec(v)||
          /^#?([0-9a-f]{4})$/i.exec(v)||/^#?([0-9a-f]{3})$/i.exec(v);
    if(m){
      var h=m[1];
      if(h.length===3||h.length===4)h=h.split("").map(function(c){return c+c}).join("");
      return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),
              b:parseInt(h.slice(4,6),16),
              a:h.length===8?parseInt(h.slice(6,8),16)/255:1};
    }
    function chan(x){return x.slice(-1)==="%"?Math.round(parseFloat(x)*255/100):Math.round(parseFloat(x))}
    function alpha(x){if(x===undefined)return 1; var a=x.slice(-1)==="%"?parseFloat(x)/100:parseFloat(x);
      return isNaN(a)?null:Math.min(1,Math.max(0,a))}
    var rm=/^rgba?\(\s*([0-9.]+%?)[\s,]+([0-9.]+%?)[\s,]+([0-9.]+%?)(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(v);
    if(rm){
      var rr=chan(rm[1]),gg=chan(rm[2]),bb=chan(rm[3]),aa=alpha(rm[4]);
      if(aa===null||[rr,gg,bb].some(function(x){return isNaN(x)||x<0||x>255}))return null;
      return {r:rr,g:gg,b:bb,a:aa};
    }
    var hm=/^hsla?\(\s*(-?[0-9.]+)(?:deg)?[\s,]+([0-9.]+)%[\s,]+([0-9.]+)%(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/i.exec(v);
    if(hm){
      var hh=((parseFloat(hm[1])%360)+360)%360,ss=Math.min(100,Math.max(0,parseFloat(hm[2])))/100,
          ll=Math.min(100,Math.max(0,parseFloat(hm[3])))/100,ha=alpha(hm[4]);
      if(ha===null||isNaN(hh))return null;
      var c=(1-Math.abs(2*ll-1))*ss,x=c*(1-Math.abs((hh/60)%2-1)),mm=ll-c/2,rgb;
      if(hh<60)rgb=[c,x,0];else if(hh<120)rgb=[x,c,0];else if(hh<180)rgb=[0,c,x];
      else if(hh<240)rgb=[0,x,c];else if(hh<300)rgb=[x,0,c];else rgb=[c,0,x];
      return {r:Math.round((rgb[0]+mm)*255),g:Math.round((rgb[1]+mm)*255),
              b:Math.round((rgb[2]+mm)*255),a:ha};
    }
    return null;
  }
  function render(){
    var hexStr="#"+[cur.r,cur.g,cur.b].map(function(x){return Number(x).toString(16).padStart(2,"0")}).join("");
    var a=(cur.a===undefined?1:cur.a);
    var hexOut=a<1?hexStr+Math.round(a*255).toString(16).padStart(2,"0"):hexStr;
    var r=cur.r/255,g=cur.g/255,b=cur.b/255,max=Math.max(r,g,b),min=Math.min(r,g,b),l=(max+min)/2,h=0,s=0;
    if(max!==min){var dd=max-min; s=l>0.5?dd/(2-max-min):dd/(max+min);
      if(max===r)h=(g-b)/dd+(g<b?6:0); else if(max===g)h=(b-r)/dd+2; else h=(r-g)/dd+4; h*=60}
    cur.h=Math.round(h); cur.s=Math.round(s*100); cur.l=Math.round(l*100); cur.hex=hexOut; colorValid=true;
    var rgbStr=a<1?"rgba("+cur.r+", "+cur.g+", "+cur.b+", "+Math.round(a*100)/100+")"
                  :"rgb("+cur.r+", "+cur.g+", "+cur.b+")";
    var hslStr=a<1?"hsla("+cur.h+", "+cur.s+"%, "+cur.l+"%, "+Math.round(a*100)/100+")"
                  :"hsl("+cur.h+", "+cur.s+"%, "+cur.l+"%)";
    cur.rgbStr=rgbStr; cur.hslStr=hslStr;
    $("#swatch").style.background=rgbStr; $("#picker").value=hexStr;
    if(document.activeElement!==$("#hex"))$("#hex").value=hexOut;
    $("#vals").innerHTML='<div class="kv"><div class="cell"><div class="k">HEX</div><div class="v">'+hexOut+'</div></div><div class="cell"><div class="k">RGB</div><div class="v">'+rgbStr+'</div></div><div class="cell"><div class="k">HSL</div><div class="v">'+hslStr+'</div></div></div>';
  }
  $("#hex",body).addEventListener("input",function(){
    var parsed=parseColorInput($("#hex").value.trim());
    if(!parsed){colorValid=false;$("#vals").innerHTML="";$("#swatch").style.background="transparent";
      $("#st").innerHTML=statusBox("err","Invalid color \u2014 enter HEX like #0e7a5f or #0e7a5f80, rgb(14, 122, 95), hsl(163, 79%, 27%), or a CSS color name like red");return}
    $("#st").innerHTML=""; cur.r=parsed.r; cur.g=parsed.g; cur.b=parsed.b; cur.a=parsed.a; render();
  });
  $("#picker",body).addEventListener("input",function(){var h=$("#picker").value; $("#st").innerHTML=""; cur.r=parseInt(h.slice(1,3),16); cur.g=parseInt(h.slice(3,5),16); cur.b=parseInt(h.slice(5,7),16); cur.a=1; render()});
  $("#cpRgb",body).onclick=function(e){copyText(colorValid?cur.rgbStr:"",e.target)};
  $("#cpHsl",body).onclick=function(e){copyText(colorValid?cur.hslStr:"",e.target)};
  $("#cpCss",body).onclick=function(e){copyText(colorValid?"color: "+cur.hex+";":"",e.target)};
  render();
};
var UNITS={
 "Length":{base:"Meter",units:{"Millimeter":0.001,"Centimeter":0.01,"Meter":1,"Kilometer":1000,"Inch":0.0254,"Foot":0.3048,"Yard":0.9144,"Mile":1609.344}},
 "Weight":{base:"Kilogram",units:{"Gram":0.001,"Kilogram":1,"Tonne":1000,"Ounce":0.0283495,"Pound":0.453592}},
 "Area":{base:"Square meter",units:{"Square centimeter":0.0001,"Square meter":1,"Hectare":10000,"Square kilometer":1000000,"Square foot":0.092903,"Acre":4046.86}},
 "Speed":{base:"m/s",units:{"Meters/second":1,"km/hour":0.277778,"Miles/hour":0.44704,"Knot":0.514444}},
 "Data":{base:"Byte",units:{"Bit":0.125,"Byte":1,"Kilobyte":1000,"Megabyte":1000000,"Gigabyte":1000000000,"Terabyte":1000000000000,"Kibibyte (1024)":1024,"Mebibyte":1048576,"Gibibyte":1073741824}},
 "Temperature":{base:"°C",units:{"Celsius °C":1,"Fahrenheit °F":1,"Kelvin K":1}}
};
BUILDERS["unit"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Category</label><select id="cat"></select></div><div><label class="flabel">Value</label><input type="number" id="val" value="1" step="any" /></div></div>'+
  '<div class="row"><div><label class="flabel">From</label><select id="from"></select></div><div><label class="flabel">To</label><select id="to"></select></div><div class="shrink"><button class="btn" id="swap" type="button">Swap ⇅</button></div></div><div id="res"></div>';
  var catSel=$("#cat"); Object.keys(UNITS).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=k;catSel.appendChild(o)});
  function fillUnits(){var u=Object.keys(UNITS[catSel.value].units); ["from","to"].forEach(function(id){var s=$("#"+id);s.innerHTML="";u.forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=k;s.appendChild(o)})});
    $("#to").selectedIndex=Math.min(1,u.length-1); convert()}
  function convert(){
    var v=parseFloat($("#val").value); if(isNaN(v)){$("#res").innerHTML=statusBox("err","Enter a numeric value.");return}
    var cat=UNITS[catSel.value],f=$("#from").value,t=$("#to").value,result;
    if(catSel.value==="Temperature"){
      var c=f.indexOf("Fahrenheit")===0?(v-32)*5/9:f.indexOf("Kelvin")===0?v-273.15:v;
      result=t.indexOf("Fahrenheit")===0?c*9/5+32:t.indexOf("Kelvin")===0?c+273.15:c;
    } else result=v*cat.units[f]/cat.units[t];
    var pretty=Math.abs(result)>=1e12||(Math.abs(result)<1e-6&&result!==0)?result.toExponential(4):String(Math.round(result*1e8)/1e8);
    $("#res").innerHTML='<div class="kv"><div class="cell"><div class="k">Result</div><div class="v">'+esc(pretty)+" "+esc(t)+'</div></div></div>';
  }
  catSel.addEventListener("change",fillUnits);
  ["val","from","to"].forEach(function(id){$("#"+id).addEventListener("input",convert);$("#"+id).addEventListener("change",convert)});
  $("#swap").onclick=function(){var a=$("#from").value;$("#from").value=$("#to").value;$("#to").value=a;convert()};
  fillUnits();
};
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
BUILDERS["url-valid"]=function(body){
  body.innerHTML='<label class="flabel">URL</label><div class="row"><div><input type="text" class="mono" id="in" placeholder="https://example.com:8080/path?q=1#top" /></div><div class="shrink"><button class="btn" id="run" type="button">Validate & parse</button></div></div><div id="res"></div>';
  $("#run",body).onclick=function(){
    var v=$("#in").value.trim(); var u;
    try{u=new URL(v)}catch(e){$("#res").innerHTML=statusBox("err","That is not a valid URL — include the scheme and domain, like https://example.com/path.");return}
    if((u.protocol!=="http:"&&u.protocol!=="https:")||!u.hostname){$("#res").innerHTML=statusBox("err","Invalid URL: it must start with http:// or https:// and contain a non-empty host name.");return}
    var rows=[["Protocol",u.protocol],["Host",u.hostname],["Port",u.port||"(default)"],["Path",u.pathname],["Query",u.search||"—"],["Fragment",u.hash||"—"],["Origin",u.origin]];
    var params=""; u.searchParams.forEach(function(val,key){params+="<tr><td class='mono'>"+esc(key)+"</td><td class='mono'>"+esc(val)+"</td></tr>"});
    $("#res").innerHTML=statusBox("ok","Valid URL ✓")+'<table class="data">'+rows.map(function(r){return "<tr><th style='width:130px'>"+esc(r[0])+'</th><td class="mono">'+esc(r[1])+"</td></tr>"}).join("")+"</table>"+
      (params?'<label class="flabel">Query parameters</label><table class="data">'+params+"</table>":"");
  };
};
var GITIGNORE_TEMPLATES={
"Node":"# Node\nnode_modules/\nnpm-debug.log*\nyarn-error.log*\n.env\ndist/\ncoverage/\n",
"Python":"# Python\n__pycache__/\n*.py[cod]\n.venv/\nvenv/\n.env\n.pytest_cache/\ndist/\n*.egg-info/\n",
"Java":"# Java\n*.class\ntarget/\nbuild/\n.gradle/\n*.jar\n*.war\n",
"Go":"# Go\n*.exe\n*.test\n*.out\n/vendor/\n",
"React":"# React\nnode_modules/\nbuild/\n.env.local\nnpm-debug.log*\n",
"Vue":"# Vue\nnode_modules/\ndist/\n.env.local\n*.local\n",
"PHP":"# PHP\n/vendor/\n.env\n.phpunit.result.cache\n",
"Ruby":"# Ruby\n*.gem\n.bundle/\nvendor/bundle/\nlog/\ntmp/\n",
"C/C++":"# C/C++\n*.o\n*.obj\n*.exe\n*.out\n*.so\n*.dll\nbuild/\n",
"Rust":"# Rust\n/target/\nCargo.lock\n**/*.rs.bk\n",
"macOS":"# macOS\n.DS_Store\n.AppleDouble\n.LSOverride\n",
"Windows":"# Windows\nThumbs.db\nDesktop.ini\n$RECYCLE.BIN/\n",
"VS Code":"# VS Code\n.vscode/*\n!.vscode/extensions.json\n.history/\n",
"JetBrains":"# JetBrains\n.idea/\n*.iml\nout/\n",
"General":"# General\n.env\n*.log\ntmp/\ntemp/\n"
};
BUILDERS["gitignore"]=function(body){
  var checks=Object.keys(GITIGNORE_TEMPLATES).map(function(k){return '<label class="checkline"><input type="checkbox" class="gt" value="'+esc(k)+'"'+(k==="Node"||k==="General"?" checked":"")+" /> "+esc(k)+"</label>"}).join("");
  body.innerHTML='<div style="columns:2;column-gap:24px">'+checks+'</div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate file</button><button class="btn secondary" id="dl" type="button">Download .gitignore</button></div><div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Templates are based on the official github/gitignore repository (CC0-1.0 license).</p>';
  $("#run",body).onclick=function(){
    var sel=[]; body.querySelectorAll(".gt:checked").forEach(function(c){sel.push(c.value)});
    if(!sel.length){$("#st").innerHTML=statusBox("err","Select at least one template.");return}
    setOut("out",sel.map(function(k){return GITIGNORE_TEMPLATES[k]}).join("\n"));
    $("#st").innerHTML=statusBox("ok","Generated from "+sel.length+" templates ✓");
  };
  $("#dl",body).onclick=function(){download(".gitignore",$("#out").textContent)};
  $("#run",body).click();
};
/* ---------- Wave 2 Batch E (tools #31-#40): vanilla JS only, no new libraries ---------- */
BUILDERS["image-base64"]=function(body){
  body.innerHTML='<label class="flabel">Image file</label><input type="file" id="file" accept="image/*" />'+
  '<div id="finfo" style="color:var(--muted);font-size:.92rem;margin-top:6px"></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Convert to Base64</button><button class="btn secondary" id="cp" type="button">Copy Base64</button><button class="btn secondary" id="dl" type="button">Download .txt</button></div>'+
  '<div id="st"></div>'+
  '<div id="previewWrap" class="hidden" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-top:12px;background:var(--surface2);text-align:center"><img id="preview" alt="Converted image preview" style="max-width:100%;max-height:320px" /></div>'+
  '<label class="flabel">Base64 data URL</label><textarea id="out" class="mono" style="min-height:120px" readonly spellcheck="false"></textarea>'+
  '<p style="color:var(--muted);font-size:.9rem">The file never leaves your device — it is read with the FileReader API and converted locally.</p>';
  var currentName="";
  function clearResult(){
    currentName="";
    $("#out",body).value="";
    $("#finfo",body).textContent="";
    var img=$("#preview",body); img.removeAttribute("src");
    $("#previewWrap",body).classList.add("hidden");
  }
  function fail(msg){clearResult(); $("#st",body).innerHTML=statusBox("err",msg)}
  $("#file",body).addEventListener("change",function(){
    clearResult(); $("#st",body).innerHTML="";
  });
  $("#run",body).onclick=function(){
    var input=$("#file",body);
    var file=input.files&&input.files[0];
    if(!file){fail("Choose an image file first.");return}
    if(!file.type||file.type.indexOf("image/")!==0){
      fail("That file is not an image. Choose a PNG, JPEG, GIF, WebP, SVG, BMP, or ICO file.");return;
    }
    if(file.size>10*1024*1024){fail("File is too large — maximum size is 10 MB.");return}
    var reader=new FileReader();
    reader.onload=function(){
      if(!$("#out",body))return;
      var dataUrl=String(reader.result||"");
      currentName=file.name||"";
      $("#finfo",body).textContent=file.name+" — "+file.size+" bytes — "+file.type;
      var img=$("#preview",body); img.src=dataUrl;
      $("#previewWrap",body).classList.remove("hidden");
      $("#out",body).value=dataUrl;
      $("#st",body).innerHTML=statusBox("ok","Converted ✓");
    };
    reader.onerror=function(){
      if(!$("#st",body))return;
      fail("Could not read this file. Try another image.");
    };
    reader.readAsDataURL(file);
  };
  $("#cp",body).onclick=function(e){
    var value=$("#out",body).value;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to copy yet — convert an image first.");return}
    copyText(value,e.target);
  };
  $("#dl",body).onclick=function(){
    var value=$("#out",body).value;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to download yet — convert an image first.");return}
    var dot=currentName.lastIndexOf(".");
    var base=dot>0?currentName.slice(0,dot):"image";
    download(base+".base64.txt",value,"text/plain;charset=utf-8");
  };
};
BUILDERS["base64-image"]=function(body){
  body.innerHTML='<label class="flabel">Base64 string or data URL</label>'+
  '<textarea id="in" spellcheck="false" placeholder="Paste a Base64 image string or a data:image/... URL…"></textarea>'+
  '<label class="flabel">Image type (only used when you paste raw Base64 without a data URL prefix)</label>'+
  '<select id="mime"><option value="">Auto-detect</option><option value="image/png">image/png</option><option value="image/jpeg">image/jpeg</option><option value="image/gif">image/gif</option><option value="image/webp">image/webp</option><option value="image/svg+xml">image/svg+xml</option><option value="image/bmp">image/bmp</option><option value="image/x-icon">image/x-icon</option></select>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Decode &amp; show image</button><button class="btn secondary" id="sample" type="button">Try an example</button><button class="btn secondary" id="dl" type="button">Download image</button></div>'+
  '<div id="st"></div><div id="info"></div>'+
  '<div id="previewWrap" class="hidden" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-top:12px;background:var(--surface2);text-align:center"><img id="preview" alt="Decoded image preview" style="max-width:100%;max-height:320px" /></div>'+
  '<p style="color:var(--muted);font-size:.9rem">The input never leaves your device — decoding happens locally in your browser.</p>';
  var decoded=null, objectUrl=null, decodeToken=0;
  var GARBAGE="The input is not a valid image. Paste a Base64-encoded image (PNG, JPEG, GIF, WebP, SVG, BMP, or ICO) or a data:image/... URL.";
  function clearResult(){
    decodeToken++;
    decoded=null;
    if(objectUrl){URL.revokeObjectURL(objectUrl); objectUrl=null}
    $("#info",body).innerHTML="";
    var img=$("#preview",body); img.removeAttribute("src"); img.onload=null; img.onerror=null;
    $("#previewWrap",body).classList.add("hidden");
  }
  function fail(msg){clearResult(); $("#st",body).innerHTML=statusBox("err",msg)}
  function detectFormat(bytes){
    function has(sig,offset){
      offset=offset||0;
      if(bytes.length<offset+sig.length)return false;
      for(var i=0;i<sig.length;i++)if(bytes[offset+i]!==sig[i])return false;
      return true;
    }
    if(has([0x89,0x50,0x4e,0x47]))return {format:"PNG",mime:"image/png",ext:"png"};
    if(has([0xff,0xd8,0xff]))return {format:"JPEG",mime:"image/jpeg",ext:"jpg"};
    if(has([0x47,0x49,0x46,0x38]))return {format:"GIF",mime:"image/gif",ext:"gif"};
    if(has([0x52,0x49,0x46,0x46])&&has([0x57,0x45,0x42,0x50],8))return {format:"WebP",mime:"image/webp",ext:"webp"};
    if(has([0x42,0x4d]))return {format:"BMP",mime:"image/bmp",ext:"bmp"};
    if(has([0x00,0x00,0x01,0x00]))return {format:"ICO",mime:"image/x-icon",ext:"ico"};
    var text=new TextDecoder("utf-8").decode(bytes).trim();
    if(text.indexOf("<svg")===0)return {format:"SVG",mime:"image/svg+xml",ext:"svg"};
    return null;
  }
  $("#in",body).addEventListener("input",function(){clearResult(); $("#st",body).innerHTML=""});
  $("#mime",body).addEventListener("change",function(){clearResult(); $("#st",body).innerHTML=""});
  $("#sample",body).onclick=function(){
    $("#in",body).value="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    $("#run",body).click();
  };
  $("#run",body).onclick=function(){
    var raw=$("#in",body).value.trim();
    if(!raw){fail("Paste a Base64 string or a data URL first.");return}
    if(raw.length>15000000){fail("Input is too large — maximum length is 15,000,000 characters.");return}
    var compact=raw.replace(/\s+/g,"");
    var payload=compact;
    if(/^data:/i.test(compact)){
      var m=/^data:([^;,]+)?(;base64)?,(.*)$/is.exec(compact);
      if(!m){fail(GARBAGE);return}
      var mediaType=m[1]?m[1].toLowerCase():"";
      if(mediaType&&mediaType.indexOf("image/")!==0){
        fail("That data URL is not an image. Use a data:image/... URL.");return;
      }
      if(!m[2]){
        fail("Only Base64 data URLs are supported — the data URL must contain ;base64.");return;
      }
      payload=m[3];
    }
    if(!/^[A-Za-z0-9+/]+={0,2}$/.test(payload)||payload.length%4!==0){fail(GARBAGE);return}
    var binary;
    try{binary=atob(payload)}catch(e){fail(GARBAGE);return}
    var bytes=new Uint8Array(binary.length);
    for(var i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    var detected=detectFormat(bytes);
    if(!detected){fail(GARBAGE);return}
    clearResult();
    var token=decodeToken;
    var blob=new Blob([bytes],{type:detected.mime});
    objectUrl=URL.createObjectURL(blob);
    var img=$("#preview",body);
    img.onload=function(){
      if(token!==decodeToken||!$("#preview",body))return;
      decoded={blob:blob,mime:detected.mime,ext:detected.ext,format:detected.format};
      $("#previewWrap",body).classList.remove("hidden");
      $("#info",body).innerHTML='<div class="kv">'+
        '<div class="cell"><div class="k">Format</div><div class="v">'+esc(detected.format)+'</div></div>'+
        '<div class="cell"><div class="k">Size</div><div class="v">'+bytes.length+' bytes</div></div>'+
        '<div class="cell"><div class="k">Dimensions</div><div class="v">'+img.naturalWidth+' × '+img.naturalHeight+'</div></div></div>';
      $("#st",body).innerHTML=statusBox("ok","Valid image ✓");
    };
    img.onerror=function(){
      if(token!==decodeToken||!$("#st",body))return;
      fail("The data could not be displayed as an image. Check that the Base64 string is complete and unmodified.");
    };
    img.src=objectUrl;
  };
  $("#dl",body).onclick=function(){
    if(!decoded){$("#st",body).innerHTML=statusBox("err","Nothing to download yet — decode an image first.");return}
    download("image."+decoded.ext,decoded.blob,decoded.mime);
  };
};
BUILDERS["sql-mock"]=function(body){
  var FIRST_NAMES=["James","Mary","John","Patricia","Robert","Jennifer","Michael","Linda","William","Elizabeth","David","Barbara","Richard","Susan","Joseph","Jessica","Thomas","Sarah","Charles","Karen","Daniel","Nancy","Matthew","Lisa","Donald","Betty","Mark","Margaret","Steven","Sandra","Paul","Ashley","Andrew","Kimberly","Joshua","Emily","Kenneth","Michelle","Kevin","Dorothy"];
  var LAST_NAMES=["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Rodriguez","Martinez","Hernandez","Lopez","Gonzalez","Wilson","Anderson","Thomas","Taylor","Moore","Jackson","Martin","Lee","Perez","Thompson","White","Harris","Sanchez","Clark","Ramirez","Lewis","Robinson","Walker","Young","Allen","King","Wright","Scott","Torres","Nguyen","Hill","O'Brien"];
  var DOMAINS=["example.com","mail.com","test.org"];
  var TYPES=["name","email","int","date","uuid","boolean"];
  body.innerHTML='<div class="row"><div><label class="flabel">Table name</label><input type="text" class="mono" id="tname" value="users" /></div>'+
  '<div><label class="flabel">Dialect</label><select id="dialect"><option value="standard">Standard SQL</option><option value="postgres">PostgreSQL</option><option value="mysql">MySQL</option><option value="sqlite">SQLite</option></select></div></div>'+
  '<label class="flabel">Columns</label><table class="data"><thead><tr><th scope="col">Column name</th><th scope="col">Type</th><th scope="col"><span class="sr-only">Remove</span></th></tr></thead><tbody id="cols"></tbody></table>'+
  '<div class="btnrow"><button class="btn secondary" id="addCol" type="button">Add column</button></div>'+
  '<div class="row"><div><label class="flabel">Number of rows</label><input type="number" id="rows" value="10" min="1" max="1000" /></div>'+
  '<div><label class="flabel">Seed (optional — same seed gives the same rows)</label><input type="number" id="seed" value="42" /></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate SQL</button><button class="btn secondary" id="cp" type="button">Copy SQL</button><button class="btn secondary" id="dl" type="button">Download .sql</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<p style="color:var(--muted);font-size:.9rem">Mock data is generated locally with a seeded random generator — no real personal data is used.</p>';
  function addColumn(name,type){
    var tr=document.createElement("tr");
    var options=TYPES.map(function(t){
      return '<option value="'+t+'"'+(t===type?" selected":"")+'>'+t+'</option>';
    }).join("");
    tr.innerHTML='<td><input type="text" class="mono cname" value="'+esc(name)+'" aria-label="Column name" /></td>'+
      '<td><select class="ctype" aria-label="Column type">'+options+'</select></td>'+
      '<td style="width:52px"><button class="btn secondary removeCol" type="button" aria-label="Remove column">×</button></td>';
    function syncColLabels(){
      var n=tr.querySelector(".cname").value.trim();
      tr.querySelector(".cname").setAttribute("aria-label",n?"Column name: "+n:"Column name");
      tr.querySelector(".ctype").setAttribute("aria-label",n?"Type for column "+n:"Column type");
      tr.querySelector(".removeCol").setAttribute("aria-label",n?"Remove column "+n:"Remove column");
    }
    tr.querySelector(".cname").addEventListener("input",syncColLabels);
    syncColLabels();
    tr.querySelector(".removeCol").onclick=function(){tr.remove()};
    $("#cols",body).appendChild(tr);
  }
  addColumn("id","int"); addColumn("name","name"); addColumn("email","email"); addColumn("created_at","date");
  $("#addCol",body).onclick=function(){addColumn("","name")};
  function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function fail(msg){setOut("out",""); $("#st",body).innerHTML=statusBox("err",msg)}
  $("#run",body).onclick=function(){
    var table=$("#tname",body).value.trim();
    if(!table){fail("Enter a table name.");return}
    if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)){
      fail("Table name must start with a letter or underscore and contain only letters, digits, and underscores.");return;
    }
    var rowsEls=Array.prototype.slice.call(body.querySelectorAll("#cols tr"));
    if(!rowsEls.length){fail("Add at least one column.");return}
    var columns=rowsEls.map(function(tr){
      return {name:tr.querySelector(".cname").value.trim(),type:tr.querySelector(".ctype").value};
    });
    var i;
    for(i=0;i<columns.length;i++){
      if(!columns[i].name){fail("Every column needs a name.");return}
    }
    for(i=0;i<columns.length;i++){
      if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(columns[i].name)){
        fail("Column names must start with a letter or underscore and contain only letters, digits, and underscores.");return;
      }
    }
    var seen={};
    for(i=0;i<columns.length;i++){
      var key=columns[i].name.toLowerCase();
      if(seen[key]){fail("Duplicate column name: "+columns[i].name+". Column names must be unique.");return}
      seen[key]=true;
    }
    var rowText=$("#rows",body).value.trim();
    if(!/^[+-]?\d+$/.test(rowText)){fail("Row count must be a whole number between 1 and 1000.");return}
    var rowCount=parseInt(rowText,10);
    if(rowCount<1||rowCount>1000){fail("Row count must be a whole number between 1 and 1000.");return}
    var seedText=$("#seed",body).value.trim();
    var seed;
    if(seedText===""){
      seed=crypto.getRandomValues(new Uint32Array(1))[0];
    }else{
      if(!/^[+-]?\d+$/.test(seedText)){fail("Seed must be a whole number.");return}
      seed=parseInt(seedText,10);
    }
    var rand=mulberry32(seed);
    var dialect=$("#dialect",body).value;
    var quote=dialect==="mysql"?"`":'"';
    function ident(name){return quote+name+quote}
    function sqlString(value){return "'"+String(value).replace(/'/g,"''")+"'"}
    function pick(pool){return pool[Math.floor(rand()*pool.length)]}
    var emailCounter=0;
    var hasNameColumn=columns.some(function(c){return c.type==="name"});
    var lines=["-- Mock data for "+table+" ("+rowCount+" rows, seed "+seed+")"];
    for(var r=1;r<=rowCount;r++){
      var rowName=null, rowNameUsed=false;
      function generateName(){
        if(rowName===null)rowName=pick(FIRST_NAMES)+" "+pick(LAST_NAMES);
        return rowName;
      }
      var values=columns.map(function(col){
        if(col.type==="int"){
          return col.name==="id"?String(r):String(1+Math.floor(rand()*10000));
        }
        if(col.type==="name"){
          if(hasNameColumn&&!rowNameUsed){rowNameUsed=true;return sqlString(generateName())}
          return sqlString(pick(FIRST_NAMES)+" "+pick(LAST_NAMES));
        }
        if(col.type==="email"){
          var domain=DOMAINS[emailCounter%DOMAINS.length]; emailCounter++;
          if(hasNameColumn){
            var local=generateName().toLowerCase().replace(/'/g,"").replace(/[^a-z0-9]+/g,".").replace(/^\.+|\.+$/g,"");
            return sqlString(local+"@"+domain);
          }
          return sqlString("user"+(1+Math.floor(rand()*10000))+"@"+domain);
        }
        if(col.type==="date"){
          var start=Date.UTC(2020,0,1);
          var span=Math.round((Date.UTC(2026,11,31)-start)/86400000);
          var d=new Date(start+Math.floor(rand()*(span+1))*86400000);
          return sqlString(d.toISOString().slice(0,10));
        }
        if(col.type==="uuid"){
          var uuid="xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(ch){
            if(ch==="y")return "89ab"[Math.floor(rand()*4)];
            return Math.floor(rand()*16).toString(16);
          });
          return sqlString(uuid);
        }
        var bool=rand()<0.5;
        return dialect==="mysql"?(bool?"1":"0"):(bool?"true":"false");
      });
      lines.push("INSERT INTO "+ident(table)+" ("+columns.map(function(c){return ident(c.name)}).join(", ")+") VALUES ("+values.join(", ")+");");
    }
    setOut("out",lines.join("\n"));
    $("#st",body).innerHTML=statusBox("ok","Generated ✓");
  };
  $("#cp",body).onclick=function(e){
    var value=$("#out",body).textContent;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to copy yet — generate SQL first.");return}
    copyText(value,e.target);
  };
  $("#dl",body).onclick=function(){
    var value=$("#out",body).textContent;
    if(!value){$("#st",body).innerHTML=statusBox("err","Nothing to download yet — generate SQL first.");return}
    var table=$("#tname",body).value.trim()||"mock-data";
    download(table+".sql",value,"text/plain;charset=utf-8");
  };
};
BUILDERS["date-calc"]=function(body){
  body.innerHTML='<label class="flabel">Mode</label><select id="mode"><option value="diff">Difference between two dates</option><option value="add">Add / subtract days</option></select>'+
  '<div id="modeA"><div class="row"><div><label class="flabel">Start date</label><input type="date" id="d1" /></div>'+
  '<div><label class="flabel">End date</label><input type="date" id="d2" /></div></div>'+
  '<div class="btnrow"><button class="btn" id="runA" type="button">Calculate difference</button></div><div id="resA"></div></div>'+
  '<div id="modeB" class="hidden"><div class="row"><div><label class="flabel">Start date</label><input type="date" id="d3" /></div>'+
  '<div><label class="flabel">Days to add (use a negative number to subtract)</label><input type="number" id="days" value="7" step="1" /></div></div>'+
  '<div class="btnrow"><button class="btn" id="runB" type="button">Calculate new date</button></div><div id="resB"></div></div>'+
  '<div id="st"></div>'+
  '<p style="color:var(--muted);font-size:.9rem">Dates are calendar dates in your device\'s local time zone. Time zones and daylight saving time do not change the result.</p>';
  var MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
  var WEEKDAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function pad(n,width){return String(n).padStart(width||2,"0")}
  function isoOf(y,m,d){return pad(y,4)+"-"+pad(m)+"-"+pad(d)}
  function localIso(date){return isoOf(date.getFullYear(),date.getMonth()+1,date.getDate())}
  function makeDate(y,m,d){
    var date=new Date(2000,m-1,1);
    date.setFullYear(y,m-1,d);
    return date;
  }
  function parseDate(value){
    var m=/^(\d+)-(\d{2})-(\d{2})$/.exec(value||"");
    if(!m)return null;
    var y=parseInt(m[1],10), mo=parseInt(m[2],10), d=parseInt(m[3],10);
    var date=makeDate(y,mo,d);
    if(date.getFullYear()!==y||date.getMonth()!==mo-1||date.getDate()!==d)return null;
    return {y:y,m:mo,d:d,date:date};
  }
  function utcMs(p){
    var date=new Date(Date.UTC(2000,p.m-1,p.d));
    date.setUTCFullYear(p.y);
    return date.getTime();
  }
  function diffDays(a,b){return Math.round((utcMs(b)-utcMs(a))/86400000)}
  function daysInMonth(y,m){return makeDate(y,m+1,0).getDate()}
  function addYears(p,years){
    var y=p.y+years;
    return {y:y,m:p.m,d:Math.min(p.d,daysInMonth(y,p.m))};
  }
  function addMonths(p,months){
    var total=(p.y*12+(p.m-1))+months;
    var y=Math.floor(total/12), m=(total%12)+1;
    return {y:y,m:m,d:Math.min(p.d,daysInMonth(y,m))};
  }
  function breakdown(start,end){
    var years=0;
    while(diffDays(addYears(start,years+1),end)>=0)years++;
    var cursor=addYears(start,years);
    var months=0;
    while(diffDays(addMonths(cursor,months+1),end)>=0)months++;
    cursor=addMonths(cursor,months);
    var days=diffDays(cursor,end);
    var parts=[];
    if(years)parts.push(years+(years===1?" year":" years"));
    if(months)parts.push(months+(months===1?" month":" months"));
    if(days)parts.push(days+(days===1?" day":" days"));
    return parts.length?parts.join(", "):"0 days";
  }
  var today=new Date();
  var plus7=makeDate(today.getFullYear(),today.getMonth()+1,today.getDate()+7);
  $("#d1",body).value=localIso(today);
  $("#d2",body).value=localIso(plus7);
  $("#d3",body).value=localIso(today);
  $("#mode",body).addEventListener("change",function(){
    var add=this.value==="add";
    $("#modeA",body).classList.toggle("hidden",add);
    $("#modeB",body).classList.toggle("hidden",!add);
    $("#st",body).innerHTML="";
  });
  $("#runA",body).onclick=function(){
    var v1=$("#d1",body).value, v2=$("#d2",body).value;
    if(!v1||!v2){
      $("#resA",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Choose both dates.");return;
    }
    var a=parseDate(v1), b=parseDate(v2);
    if(!a||!b){
      $("#resA",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Enter a valid calendar date.");return;
    }
    var days=diffDays(a,b);
    var summary;
    if(days>0)summary="End date is "+days+(days===1?" day":" days")+" after start date";
    else if(days<0)summary="End date is "+Math.abs(days)+(Math.abs(days)===1?" day":" days")+" before start date";
    else summary="Both dates are the same.";
    var bd=days>=0?breakdown(a,b):breakdown(b,a);
    $("#resA",body).innerHTML='<div class="kv">'+
      '<div class="cell"><div class="k">Total days</div><div class="v">'+days+'</div></div>'+
      '<div class="cell"><div class="k">Total hours</div><div class="v">'+(days*24)+'</div></div>'+
      '<div class="cell"><div class="k">Total minutes</div><div class="v">'+(days*1440)+'</div></div>'+
      '<div class="cell"><div class="k">Breakdown</div><div class="v">'+esc(bd)+'</div></div>'+
      '<div class="cell"><div class="k">Summary</div><div style="font-weight:700">'+esc(summary)+'</div></div></div>';
    $("#st",body).innerHTML=statusBox("ok","Calculated ✓");
  };
  $("#runB",body).onclick=function(){
    var value=$("#d3",body).value;
    if(!value){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Choose a start date.");return;
    }
    var start=parseDate(value);
    if(!start){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Enter a valid calendar date.");return;
    }
    var daysText=$("#days",body).value.trim();
    if(!/^[+-]?\d+$/.test(daysText)){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Days must be a whole number between -36500 and 36500.");return;
    }
    var n=parseInt(daysText,10);
    if(n<-36500||n>36500){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","Days must be a whole number between -36500 and 36500.");return;
    }
    var result=makeDate(start.y,start.m,start.d+n);
    var ry=result.getFullYear(), rm=result.getMonth()+1, rd=result.getDate();
    if(ry<1||ry>9999){
      $("#resB",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("err","The resulting date is out of range.");return;
    }
    var weekday=WEEKDAYS[result.getDay()];
    var label=MONTHS[rm-1]+" "+rd+", "+ry+" ("+isoOf(ry,rm,rd)+")";
    $("#resB",body).innerHTML='<div class="kv">'+
      '<div class="cell"><div class="k">Resulting date</div><div class="v">'+esc(label)+'</div></div>'+
      '<div class="cell"><div class="k">Day of the week</div><div class="v">'+esc(weekday)+'</div></div></div>';
    $("#st",body).innerHTML=statusBox("ok","Calculated ✓");
  };
};
BUILDERS["cron-builder"]=function(body){
  var FIELD_UI=[
    {label:"Minute (0–59)",kind:"numeric",modes:[["every","Every"],["specific","Specific value"],["range","Range"],["step","Every N minutes"]]},
    {label:"Hour (0–23)",kind:"numeric",modes:[["every","Every"],["specific","Specific value"],["range","Range"],["step","Every N hours"]]},
    {label:"Day of month (1–31)",kind:"checks",modes:[["every","Every"],["specific","Specific values"],["range","Range"]]},
    {label:"Month (1–12)",kind:"checks",modes:[["every","Every"],["specific","Specific months"]]},
    {label:"Day of week (0–7)",kind:"checks",modes:[["every","Every"],["specific","Specific weekdays"]]}
  ];
  var MONTH_LABELS=["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
  var DOW_LABELS=["SUN","MON","TUE","WED","THU","FRI","SAT"];
  function checkValues(i){
    if(i===2){var a=[];for(var d=1;d<=31;d++)a.push({value:d,label:String(d)});return a}
    if(i===3)return MONTH_LABELS.map(function(label,idx){return {value:idx+1,label:label}});
    return DOW_LABELS.map(function(label,idx){return {value:idx,label:label}});
  }
  var cards=FIELD_UI.map(function(cfg,i){
    var f=CRON_FIELDS[i];
    var modeOptions=cfg.modes.map(function(m){return '<option value="'+m[0]+'">'+esc(m[1])+'</option>'}).join("");
    var controls="";
    if(cfg.kind==="numeric"){
      controls='<div class="ctl ctl-specific hidden"><label class="flabel">Value</label>'+
        '<input type="number" class="num specificVal" min="'+f.min+'" max="'+f.max+'" value="'+f.min+'" data-min="'+f.min+'" data-max="'+f.max+'" />'+
        '<div class="listNote hidden" style="color:var(--muted);font-size:.92rem;margin-top:6px"></div></div>'+
        '<div class="ctl ctl-range hidden"><div class="row"><div><label class="flabel">From</label>'+
        '<input type="number" class="num rangeFrom" min="'+f.min+'" max="'+f.max+'" value="'+f.min+'" data-min="'+f.min+'" data-max="'+f.max+'" /></div>'+
        '<div><label class="flabel">To</label>'+
        '<input type="number" class="num rangeTo" min="'+f.min+'" max="'+f.max+'" value="'+f.max+'" data-min="'+f.min+'" data-max="'+f.max+'" /></div></div></div>'+
        '<div class="ctl ctl-step hidden"><label class="flabel">Step</label>'+
        '<input type="number" class="num stepVal" min="1" max="'+f.max+'" value="15" data-min="1" data-max="'+f.max+'" data-step="1" /></div>';
    }else{
      var checks=checkValues(i).map(function(item){
        return '<label class="checkline" style="padding:3px 0;min-width:58px"><input type="checkbox" class="checkVal" value="'+item.value+'" /> '+esc(item.label)+'</label>';
      }).join("");
      controls='<div class="ctl ctl-specific hidden"><div style="display:flex;flex-wrap:wrap;gap:2px 12px">'+checks+'</div></div>';
      if(i===2){
        controls+='<div class="ctl ctl-range hidden"><div class="row"><div><label class="flabel">From</label>'+
          '<input type="number" class="num rangeFrom" min="1" max="31" value="1" data-min="1" data-max="31" /></div>'+
          '<div><label class="flabel">To</label>'+
          '<input type="number" class="num rangeTo" min="1" max="31" value="31" data-min="1" data-max="31" /></div></div></div>';
      }
    }
    return '<div class="cron-field" data-field="'+i+'" style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-top:10px;background:var(--bg)">'+
      '<label class="flabel">'+esc(cfg.label)+'</label><select class="mode">'+modeOptions+'</select>'+controls+'</div>';
  }).join("");
  body.innerHTML='<div class="btnrow" style="margin-top:0">'+
    '<button class="btn secondary preset" type="button" data-ex="* * * * *">Every minute</button>'+
    '<button class="btn secondary preset" type="button" data-ex="0 0 * * *">Daily at midnight</button>'+
    '<button class="btn secondary preset" type="button" data-ex="*/15 * * * *">Every 15 minutes</button>'+
    '<button class="btn secondary preset" type="button" data-ex="0 9 * * 1-5">Weekdays at 9 AM</button>'+
    '<button class="btn secondary preset" type="button" data-ex="0 0 1 * *">First day of the month</button></div>'+
    '<label class="flabel">Cron expression</label>'+
    '<div id="expr" class="mono" style="border:1px solid var(--border);border-radius:10px;padding:12px;background:var(--surface2);font-size:1.1rem;font-weight:700;word-break:break-word"></div>'+
    '<div id="st"></div><div id="desc"></div><div id="next"></div>'+
    cards+
    '<label class="flabel">Or paste an expression to edit it</label>'+
    '<div class="row"><div><input type="text" class="mono" id="import" placeholder="0 9 * * 1-5" /></div>'+
    '<div class="shrink"><button class="btn secondary" id="load" type="button">Load expression</button></div></div>'+
    '<div class="btnrow"><button class="btn" id="run" type="button">Build &amp; explain</button>'+
    '<button class="btn secondary" id="cp" type="button">Copy expression</button></div>';
  var overrides=[null,null,null,null,null];
  var clampMessage="";
  var currentValid=false, currentError="", currentExpression="";
  function card(i){return body.querySelector('.cron-field[data-field="'+i+'"]')}
  function modeOf(i){return card(i).querySelector(".mode").value}
  function setMode(i,mode){
    card(i).querySelector(".mode").value=mode;
    card(i).querySelectorAll(".ctl").forEach(function(ctl){
      ctl.classList.toggle("hidden",!ctl.classList.contains("ctl-"+mode));
    });
  }
  function numberValue(input){
    var min=parseInt(input.dataset.min,10), max=parseInt(input.dataset.max,10);
    var value=parseInt(input.value,10);
    if(isNaN(value))return min;
    return Math.min(max,Math.max(min,value));
  }
  function assembleField(i){
    if(overrides[i])return overrides[i];
    var mode=modeOf(i), c=card(i);
    if(mode==="every")return "*";
    if(mode==="step"){
      var step=numberValue(c.querySelector(".stepVal"));
      return step===1?"*":"*/"+step;
    }
    if(mode==="range"){
      var from=numberValue(c.querySelector(".rangeFrom"));
      var to=numberValue(c.querySelector(".rangeTo"));
      return from===to?String(from):from+"-"+to;
    }
    if(FIELD_UI[i].kind==="numeric"){
      return String(numberValue(c.querySelector(".specificVal")));
    }
    var selected=[];
    c.querySelectorAll(".checkVal:checked").forEach(function(box){selected.push(parseInt(box.value,10))});
    selected.sort(function(a,b){return a-b});
    if(!selected.length||selected.length===checkValues(i).length)return "*";
    return selected.join(",");
  }
  function update(){
    var parts=[0,1,2,3,4].map(assembleField);
    currentExpression=parts.join(" ");
    $("#expr",body).textContent=currentExpression;
    var normalized=[];
    for(var i=0;i<5;i++){
      var f=CRON_FIELDS[i];
      var norm=cronNormalizeField(parts[i],i);
      if(norm===null){
        currentValid=false;
        currentError="Invalid "+f.name+" field: "+parts[i]+" — "+(i===3?"Allowed names: JAN-DEC":i===4?"Allowed names: SUN-SAT":"This field accepts numbers only");
        $("#st",body).innerHTML=statusBox("err",currentError);
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML=""; return;
      }
      var verr=cronValidateField(norm,f);
      if(verr){
        currentValid=false;
        currentError="Invalid "+f.name+" field: "+parts[i]+" — "+verr;
        $("#st",body).innerHTML=statusBox("err",currentError);
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML=""; return;
      }
      normalized.push(norm);
    }
    parts=normalized;
    currentValid=true; currentError="";
    $("#st",body).innerHTML=clampMessage?statusBox("err",clampMessage):statusBox("ok","Valid expression ✓");
    $("#desc",body).innerHTML='<div class="kv"><div class="cell"><div class="k">Plain-language explanation</div><div style="font-weight:700">'+esc(cronHuman(parts))+'</div></div></div>';
    $("#next",body).innerHTML=cronNextHtml(parts);
  }
  function setChecks(i,expr){
    var values=checkValues(i);
    var selected=values.filter(function(item){return cronFieldMatches(expr,item.value,CRON_FIELDS[i])});
    card(i).querySelectorAll(".checkVal").forEach(function(box){
      box.checked=selected.some(function(item){return item.value===parseInt(box.value,10)});
    });
    return selected.length;
  }
  function setField(i,expr){
    overrides[i]=null;
    var c=card(i);
    var note=c.querySelector(".listNote");
    if(note){note.textContent=""; note.classList.add("hidden")}
    var specificInput=c.querySelector(".specificVal");
    if(specificInput)specificInput.classList.remove("hidden");
    if(expr==="*"){setMode(i,"every");return}
    if(FIELD_UI[i].kind==="numeric"){
      var stepMatch=/^\*\/(\d+)$/.exec(expr);
      if(stepMatch){setMode(i,"step"); c.querySelector(".stepVal").value=stepMatch[1];return}
      var rangeMatch=/^(\d+)-(\d+)$/.exec(expr);
      if(rangeMatch){
        setMode(i,"range");
        c.querySelector(".rangeFrom").value=rangeMatch[1];
        c.querySelector(".rangeTo").value=rangeMatch[2];
        return;
      }
      if(/^\d+$/.test(expr)){setMode(i,"specific"); specificInput.value=expr;return}
      setMode(i,"specific");
      overrides[i]=expr;
      specificInput.classList.add("hidden");
      note.textContent="Values: "+expr;
      note.classList.remove("hidden");
      return;
    }
    if(i===2){
      var domRange=/^(\d+)-(\d+)$/.exec(expr);
      if(domRange){
        setMode(i,"range");
        c.querySelector(".rangeFrom").value=domRange[1];
        c.querySelector(".rangeTo").value=domRange[2];
        return;
      }
    }
    setMode(i,"specific");
    var selectedCount=setChecks(i,expr);
    var isSingle=/^\d+$/.test(expr);
    var isList=/^\d+(,\d+)+$/.test(expr);
    var containsSeven=i===4&&/(^|[,/-])7($|[,/-])/.test(expr);
    if(!isSingle&&!isList&&!containsSeven&&selectedCount<checkValues(i).length){
      overrides[i]=expr;
    }
  }
  function loadExpression(text){
    var parts=text.trim().split(/\s+/);
    if(parts.length!==5||!parts[0]){
      $("#st",body).innerHTML=statusBox("err","A standard cron expression consists of 5 fields.");
      $("#desc",body).innerHTML=""; $("#next",body).innerHTML="";
      return false;
    }
    var normalized=[];
    for(var i=0;i<5;i++){
      var f=CRON_FIELDS[i];
      var norm=cronNormalizeField(parts[i],i);
      if(norm===null){
        $("#st",body).innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+(i===3?"Allowed names: JAN-DEC":i===4?"Allowed names: SUN-SAT":"This field accepts numbers only"));
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML="";
        return false;
      }
      var verr=cronValidateField(norm,f);
      if(verr){
        $("#st",body).innerHTML=statusBox("err","Invalid "+f.name+" field: "+parts[i]+" — "+verr);
        $("#desc",body).innerHTML=""; $("#next",body).innerHTML="";
        return false;
      }
      normalized.push(norm);
    }
    clampMessage="";
    normalized.forEach(function(expr,i){setField(i,expr)});
    update();
    return true;
  }
  body.querySelectorAll(".cron-field").forEach(function(fieldCard){
    var i=parseInt(fieldCard.dataset.field,10);
    fieldCard.querySelector(".mode").addEventListener("change",function(){
      overrides[i]=null; clampMessage="";
      var note=fieldCard.querySelector(".listNote");
      if(note){note.textContent=""; note.classList.add("hidden")}
      var specificInput=fieldCard.querySelector(".specificVal");
      if(specificInput)specificInput.classList.remove("hidden");
      setMode(i,this.value);
      update();
    });
    fieldCard.querySelectorAll(".checkVal").forEach(function(box){
      box.addEventListener("change",function(){overrides[i]=null; clampMessage=""; update()});
    });
    fieldCard.querySelectorAll(".num").forEach(function(input){
      function handle(isChange){
        overrides[i]=null;
        var min=parseInt(input.dataset.min,10), max=parseInt(input.dataset.max,10);
        var raw=input.value.trim();
        var value=Number(raw);
        if(raw===""||isNaN(value)||!isFinite(value)){
          clampMessage="Value must be between "+min+" and "+max+".";
          if(isChange)input.value=min;
        }else if(value<min||value>max||Math.floor(value)!==value){
          clampMessage=(input.dataset.step&&value===0)?"The step after / must be a positive integer":"Value must be between "+min+" and "+max+".";
          input.value=Math.min(max,Math.max(min,Math.round(value)));
        }else{
          clampMessage="";
        }
        update();
      }
      input.addEventListener("input",function(){handle(false)});
      input.addEventListener("change",function(){handle(true)});
    });
  });
  body.querySelectorAll(".preset").forEach(function(btn){
    btn.onclick=function(){loadExpression(btn.dataset.ex)};
  });
  $("#load",body).onclick=function(){loadExpression($("#import",body).value)};
  $("#run",body).onclick=function(){clampMessage=""; update()};
  $("#cp",body).onclick=function(e){
    if(!currentValid){
      $("#st",body).innerHTML=statusBox("err",currentError||"A standard cron expression consists of 5 fields.");
      return;
    }
    copyText(currentExpression,e.target);
  };
  loadExpression("0 9 * * 1-5");
};
BUILDERS["flexbox"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">flex-direction</label><select id="direction"><option value="row" selected>row</option><option value="row-reverse">row-reverse</option><option value="column">column</option><option value="column-reverse">column-reverse</option></select></div>'+
  '<div><label class="flabel">justify-content</label><select id="justify"><option value="flex-start">flex-start</option><option value="center" selected>center</option><option value="flex-end">flex-end</option><option value="space-between">space-between</option><option value="space-around">space-around</option><option value="space-evenly">space-evenly</option></select></div></div>'+
  '<div class="row"><div><label class="flabel">align-items</label><select id="align"><option value="stretch" selected>stretch</option><option value="flex-start">flex-start</option><option value="center">center</option><option value="flex-end">flex-end</option><option value="baseline">baseline</option></select></div>'+
  '<div><label class="flabel">flex-wrap</label><select id="wrap"><option value="nowrap" selected>nowrap</option><option value="wrap">wrap</option><option value="wrap-reverse">wrap-reverse</option></select></div></div>'+
  '<div class="row"><div><label class="flabel" id="gapLabel">Gap: 12px</label><input type="range" id="gap" min="0" max="40" value="12" /></div>'+
  '<div><label class="flabel" id="itemsLabel">Number of items: 3</label><input type="range" id="items" min="1" max="6" value="3" /></div>'+
  '<div style="flex:0 1 110px"><label class="flabel">Item color</label><input type="color" id="picker" value="#0e7a5f" /></div></div>'+
  '<label class="flabel">Preview</label><div id="preview" style="border:1px solid var(--border);border-radius:10px;padding:12px;min-height:180px;background:var(--surface2)"></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  function update(){
    var direction=$("#direction",body).value;
    var justify=$("#justify",body).value;
    var align=$("#align",body).value;
    var wrap=$("#wrap",body).value;
    var gap=parseInt($("#gap",body).value,10);
    var count=parseInt($("#items",body).value,10);
    var color=$("#picker",body).value;
    $("#gapLabel",body).textContent="Gap: "+gap+"px";
    $("#itemsLabel",body).textContent="Number of items: "+count;
    var preview=$("#preview",body);
    preview.style.display="flex";
    preview.style.flexDirection=direction;
    preview.style.justifyContent=justify;
    preview.style.alignItems=align;
    preview.style.flexWrap=wrap;
    preview.style.gap=gap+"px";
    preview.innerHTML="";
    var column=direction.indexOf("column")===0;
    for(var i=1;i<=count;i++){
      var item=document.createElement("div");
      item.className="demo-item";
      item.textContent=i;
      item.style.background=color;
      item.style.color="#ffffff";
      item.style.fontWeight="700";
      item.style.borderRadius="8px";
      item.style.display="flex";
      item.style.alignItems="center";
      item.style.justifyContent="center";
      item.style.height="64px";
      item.style.minWidth="64px";
      item.style.flex="0 0 auto";
      if(!column)item.style.width="64px";
      preview.appendChild(item);
    }
    setOut("out",".container {\n"+
      "  display: flex;\n"+
      "  flex-direction: "+direction+";\n"+
      "  justify-content: "+justify+";\n"+
      "  align-items: "+align+";\n"+
      "  flex-wrap: "+wrap+";\n"+
      "  gap: "+(gap===0?"0":gap+"px")+";\n"+
      "}");
  }
  ["direction","justify","align","wrap","gap","items","picker"].forEach(function(id){
    $("#"+id,body).addEventListener("input",update);
    $("#"+id,body).addEventListener("change",update);
  });
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#direction",body).value="row"; $("#justify",body).value="center";
    $("#align",body).value="stretch"; $("#wrap",body).value="nowrap";
    $("#gap",body).value=12; $("#items",body).value=3; $("#picker",body).value="#0e7a5f";
    update();
  };
  update();
};
BUILDERS["css-grid"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel" id="colsLabel">Columns: 3</label><input type="range" id="cols" min="1" max="6" value="3" /></div>'+
  '<div><label class="flabel" id="rowsLabel">Rows: 2</label><input type="range" id="rows" min="1" max="4" value="2" /></div></div>'+
  '<div class="row"><div><label class="flabel" id="colGapLabel">Column gap: 12px</label><input type="range" id="colGap" min="0" max="40" value="12" /></div>'+
  '<div><label class="flabel" id="rowGapLabel">Row gap: 12px</label><input type="range" id="rowGap" min="0" max="40" value="12" /></div></div>'+
  '<div class="row"><div><label class="flabel">Column sizes</label><select id="sizes"><option value="equal" selected>Equal (1fr each)</option><option value="custom">Custom (first column 2fr)</option></select></div>'+
  '<div><label class="flabel">justify-items</label><select id="justify"><option value="stretch" selected>stretch</option><option value="start">start</option><option value="center">center</option><option value="end">end</option></select></div>'+
  '<div><label class="flabel">align-items</label><select id="align"><option value="stretch" selected>stretch</option><option value="start">start</option><option value="center">center</option><option value="end">end</option></select></div></div>'+
  '<label class="flabel">Preview</label><div id="preview" style="border:1px solid var(--border);border-radius:10px;padding:12px;min-height:180px;background:var(--surface2)"></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  function update(){
    var cols=parseInt($("#cols",body).value,10);
    var rows=parseInt($("#rows",body).value,10);
    var colGap=parseInt($("#colGap",body).value,10);
    var rowGap=parseInt($("#rowGap",body).value,10);
    var justify=$("#justify",body).value;
    var align=$("#align",body).value;
    var templateCols;
    if($("#sizes",body).value==="custom"){
      templateCols=cols===1?"2fr":"2fr repeat("+(cols-1)+", 1fr)";
    }else{
      templateCols="repeat("+cols+", 1fr)";
    }
    var templateRows="repeat("+rows+", 1fr)";
    $("#colsLabel",body).textContent="Columns: "+cols;
    $("#rowsLabel",body).textContent="Rows: "+rows;
    $("#colGapLabel",body).textContent="Column gap: "+colGap+"px";
    $("#rowGapLabel",body).textContent="Row gap: "+rowGap+"px";
    var preview=$("#preview",body);
    preview.style.display="grid";
    preview.style.gridTemplateColumns=templateCols;
    preview.style.gridTemplateRows=templateRows;
    preview.style.columnGap=colGap+"px";
    preview.style.rowGap=rowGap+"px";
    preview.style.justifyItems=justify;
    preview.style.alignItems=align;
    preview.innerHTML="";
    for(var i=1;i<=cols*rows;i++){
      var cell=document.createElement("div");
      cell.textContent=i;
      cell.style.background="#0e7a5f";
      cell.style.color="#ffffff";
      cell.style.fontWeight="700";
      cell.style.borderRadius="8px";
      cell.style.minHeight="48px";
      cell.style.display="flex";
      cell.style.alignItems="center";
      cell.style.justifyContent="center";
      preview.appendChild(cell);
    }
    setOut("out",".container {\n"+
      "  display: grid;\n"+
      "  grid-template-columns: "+templateCols+";\n"+
      "  grid-template-rows: "+templateRows+";\n"+
      "  column-gap: "+(colGap===0?"0":colGap+"px")+";\n"+
      "  row-gap: "+(rowGap===0?"0":rowGap+"px")+";\n"+
      "  justify-items: "+justify+";\n"+
      "  align-items: "+align+";\n"+
      "}");
  }
  ["cols","rows","colGap","rowGap","sizes","justify","align"].forEach(function(id){
    $("#"+id,body).addEventListener("input",update);
    $("#"+id,body).addEventListener("change",update);
  });
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#cols",body).value=3; $("#rows",body).value=2;
    $("#colGap",body).value=12; $("#rowGap",body).value=12;
    $("#sizes",body).value="equal"; $("#justify",body).value="stretch"; $("#align",body).value="stretch";
    update();
  };
  update();
};
BUILDERS["gradient"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Type</label><select id="type"><option value="linear" selected>linear</option><option value="radial">radial</option></select></div>'+
  '<div id="angleWrap"><label class="flabel" id="angleLabel">Angle: 90°</label><input type="range" id="angle" min="0" max="360" value="90" /></div>'+
  '<div id="shapeWrap" class="hidden"><label class="flabel">Radial shape</label><select id="shape"><option value="circle" selected>circle</option><option value="ellipse">ellipse</option></select></div></div>'+
  '<label class="flabel">Color stops</label><div id="stops"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="addStop" type="button">Add color stop</button></div>'+
  '<label class="flabel">Preview</label><div id="preview" style="width:100%;height:220px;border-radius:12px;border:1px solid var(--border)"></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  var stops;
  var EXTRA_COLORS=["#f2c14e","#e4572e","#7b5ea7"];
  function defaultStops(){return [{color:"#0e7a5f",position:0},{color:"#3ec79f",position:100}]}
  function update(){
    var type=$("#type",body).value;
    var angle=parseInt($("#angle",body).value,10);
    $("#angleLabel",body).textContent="Angle: "+angle+"°";
    $("#angleWrap",body).classList.toggle("hidden",type!=="linear");
    $("#shapeWrap",body).classList.toggle("hidden",type!=="radial");
    var sorted=stops.map(function(stop,index){
      return {color:stop.color,position:stop.position,index:index};
    }).sort(function(a,b){return a.position-b.position||a.index-b.index});
    var stopText=sorted.map(function(stop){return stop.color+" "+stop.position+"%"}).join(", ");
    var value=type==="linear"
      ?"linear-gradient("+angle+"deg, "+stopText+")"
      :"radial-gradient("+$("#shape",body).value+", "+stopText+")";
    $("#preview",body).style.background=value;
    setOut("out","background: "+value+";");
    $("#addStop",body).disabled=stops.length>=5;
  }
  function renderStops(){
    var box=$("#stops",body);
    box.innerHTML="";
    stops.forEach(function(stop,index){
      var row=document.createElement("div");
      row.className="row";
      row.style.alignItems="center";
      row.innerHTML='<div style="flex:0 1 82px"><input type="color" class="stopColor" value="'+esc(stop.color)+'" aria-label="Stop color" /></div>'+
        '<div><input type="range" class="stopPos" min="0" max="100" value="'+stop.position+'" aria-label="Stop position" /></div>'+
        '<div class="shrink stopLabel" style="min-width:48px;font-weight:600">'+stop.position+'%</div>'+
        '<div class="shrink"><button class="btn secondary removeStop" type="button" aria-label="Remove color stop"'+(stops.length<=2?" disabled":"")+'>×</button></div>';
      row.querySelector(".stopColor").addEventListener("input",function(){
        stops[index].color=this.value; update();
      });
      row.querySelector(".stopPos").addEventListener("input",function(){
        stops[index].position=parseInt(this.value,10);
        row.querySelector(".stopLabel").textContent=stops[index].position+"%";
        update();
      });
      row.querySelector(".removeStop").onclick=function(){
        if(stops.length<=2)return;
        stops.splice(index,1);
        renderStops(); update();
      };
      box.appendChild(row);
    });
  }
  $("#type",body).addEventListener("change",update);
  $("#angle",body).addEventListener("input",update);
  $("#shape",body).addEventListener("change",update);
  $("#addStop",body).onclick=function(){
    if(stops.length>=5)return;
    var sorted=stops.slice().sort(function(a,b){return a.position-b.position});
    var bestGap=-1, position=50;
    for(var i=0;i<sorted.length-1;i++){
      var gap=sorted[i+1].position-sorted[i].position;
      if(gap>bestGap){bestGap=gap; position=Math.round((sorted[i].position+sorted[i+1].position)/2)}
    }
    stops.push({color:EXTRA_COLORS[Math.min(stops.length-2,EXTRA_COLORS.length-1)],position:position});
    renderStops(); update();
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#type",body).value="linear"; $("#angle",body).value=90; $("#shape",body).value="circle";
    stops=defaultStops();
    renderStops(); update();
  };
  stops=defaultStops();
  renderStops(); update();
};
BUILDERS["box-shadow"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel" id="hLabel">Horizontal offset: 0px</label><input type="range" id="h" min="-50" max="50" value="0" /></div>'+
  '<div><label class="flabel" id="vLabel">Vertical offset: 8px</label><input type="range" id="v" min="-50" max="50" value="8" /></div></div>'+
  '<div class="row"><div><label class="flabel" id="blurLabel">Blur radius: 16px</label><input type="range" id="blur" min="0" max="100" value="16" /></div>'+
  '<div><label class="flabel" id="spreadLabel">Spread radius: 0px</label><input type="range" id="spread" min="-50" max="50" value="0" /></div></div>'+
  '<div class="row"><div style="flex:0 1 140px"><label class="flabel">Shadow color</label><input type="color" id="picker" value="#000000" /></div>'+
  '<div><label class="flabel" id="opacityLabel">Opacity: 25%</label><input type="range" id="opacity" min="0" max="100" value="25" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="inset" /> Inset</label>'+
  '<label class="flabel">Preview</label><div style="border:1px solid var(--border);border-radius:10px;background:var(--surface2);min-height:260px;display:flex;align-items:center;justify-content:center;padding:24px">'+
  '<div id="previewBox" style="width:160px;height:160px;background:#ffffff;color:#17222b;border:1px solid var(--border);border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700">Preview</div></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  function update(){
    var h=parseInt($("#h",body).value,10);
    var v=parseInt($("#v",body).value,10);
    var blur=parseInt($("#blur",body).value,10);
    var spread=parseInt($("#spread",body).value,10);
    var opacity=parseInt($("#opacity",body).value,10);
    var hex=$("#picker",body).value;
    var r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
    var alpha=String(Math.round((opacity/100)*100)/100);
    $("#hLabel",body).textContent="Horizontal offset: "+h+"px";
    $("#vLabel",body).textContent="Vertical offset: "+v+"px";
    $("#blurLabel",body).textContent="Blur radius: "+blur+"px";
    $("#spreadLabel",body).textContent="Spread radius: "+spread+"px";
    $("#opacityLabel",body).textContent="Opacity: "+opacity+"%";
    var value=($("#inset",body).checked?"inset ":"")+h+"px "+v+"px "+blur+"px "+spread+"px rgba("+r+", "+g+", "+b+", "+alpha+")";
    $("#previewBox",body).style.boxShadow=value;
    setOut("out","box-shadow: "+value+";");
  }
  ["h","v","blur","spread","picker","opacity","inset"].forEach(function(id){
    $("#"+id,body).addEventListener("input",update);
    $("#"+id,body).addEventListener("change",update);
  });
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#h",body).value=0; $("#v",body).value=8; $("#blur",body).value=16;
    $("#spread",body).value=0; $("#picker",body).value="#000000";
    $("#opacity",body).value=25; $("#inset",body).checked=false;
    update();
  };
  update();
};
BUILDERS["border-radius"]=function(body){
  body.innerHTML='<label class="checkline"><input type="checkbox" id="link" checked /> Link all corners</label>'+
  '<div class="row"><div><label class="flabel" id="tlLabel">Top-left: 16px</label><input type="range" id="tl" min="0" max="100" value="16" /></div>'+
  '<div><label class="flabel" id="trLabel">Top-right: 16px</label><input type="range" id="tr" min="0" max="100" value="16" /></div></div>'+
  '<div class="row"><div><label class="flabel" id="brLabel">Bottom-right: 16px</label><input type="range" id="br" min="0" max="100" value="16" /></div>'+
  '<div><label class="flabel" id="blLabel">Bottom-left: 16px</label><input type="range" id="bl" min="0" max="100" value="16" /></div></div>'+
  '<div class="row"><div style="flex:0 1 160px"><label class="flabel">Unit</label><select id="unit"><option value="px" selected>px</option><option value="%">%</option></select></div></div>'+
  '<label class="flabel">Preview</label><div style="border:1px solid var(--border);border-radius:10px;background:var(--surface2);display:flex;align-items:center;justify-content:center;padding:24px">'+
  '<div id="preview" style="width:220px;max-width:100%;height:160px;background:#0e7a5f;color:#ffffff;display:flex;align-items:center;justify-content:center;font-weight:700"><span id="previewLabel">16px</span></div></div>'+
  outPre("out")+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy CSS</button><button class="btn secondary" id="reset" type="button">Reset</button></div>';
  var IDS=["tl","tr","br","bl"];
  var LABELS={tl:"Top-left",tr:"Top-right",br:"Bottom-right",bl:"Bottom-left"};
  function values(){
    return IDS.map(function(id){return parseInt($("#"+id,body).value,10)});
  }
  function shorthand(vals,unit){
    var parts;
    if(vals[0]===vals[1]&&vals[1]===vals[2]&&vals[2]===vals[3])parts=[vals[0]];
    else if(vals[0]===vals[2]&&vals[1]===vals[3])parts=[vals[0],vals[1]];
    else if(vals[1]===vals[3])parts=[vals[0],vals[1],vals[2]];
    else parts=vals;
    return parts.map(function(v){return v+unit}).join(" ");
  }
  function update(){
    var unit=$("#unit",body).value;
    var vals=values();
    IDS.forEach(function(id,index){
      $("#"+id+"Label",body).textContent=LABELS[id]+": "+vals[index]+unit;
    });
    $("#preview",body).style.borderRadius=vals.map(function(v){return v+unit}).join(" ");
    var short=shorthand(vals,unit);
    $("#previewLabel",body).textContent=short;
    setOut("out","border-radius: "+short+";");
  }
  IDS.forEach(function(id){
    $("#"+id,body).addEventListener("input",function(){
      if($("#link",body).checked){
        var value=this.value;
        IDS.forEach(function(other){$("#"+other,body).value=value});
      }
      update();
    });
  });
  $("#link",body).addEventListener("change",update);
  $("#unit",body).addEventListener("change",update);
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#reset",body).onclick=function(){
    $("#link",body).checked=true;
    IDS.forEach(function(id){$("#"+id,body).value=16});
    $("#unit",body).value="px";
    update();
  };
  update();
};
/* ---------- Wave 2 Batch B: markup / Markdown / docs (tools 41-50) ---------- */
function bbIndent(v){return v==="tab"?"\t":(v==="4"?"    ":"  ")}
function bbNote(body,text){body.insertAdjacentHTML("beforeend",'<p class="note">'+esc(text)+"</p>")}
function bbErr(body,msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
function bbIndentSelect(){return '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2" selected>2 spaces</option><option value="4">4 spaces</option><option value="tab">Tab</option></select></label>'}

/* ----- 41. HTML Beautifier ----- */
var HTML_VOID={area:1,base:1,br:1,col:1,embed:1,hr:1,img:1,input:1,link:1,meta:1,param:1,source:1,track:1,wbr:1};
var HTML_BLOCK={html:1,head:1,body:1,div:1,p:1,h1:1,h2:1,h3:1,h4:1,h5:1,h6:1,ul:1,ol:1,li:1,table:1,thead:1,tbody:1,tfoot:1,tr:1,td:1,th:1,section:1,article:1,header:1,footer:1,nav:1,main:1,aside:1,figure:1,figcaption:1,blockquote:1,form:1,fieldset:1,dl:1,dt:1,dd:1,pre:1,hr:1,title:1};
var HTML_VERBATIM={pre:1,script:1,style:1,textarea:1};
function htmlTokenize(src){
  var tokens=[],i=0,n=src.length;
  while(i<n){
    var lt=src.indexOf("<",i);
    if(lt===-1){tokens.push({type:"text",raw:src.slice(i)});break}
    if(lt>i)tokens.push({type:"text",raw:src.slice(i,lt)});
    if(src.slice(lt,lt+4)==="<!--"){
      var cEnd=src.indexOf("-->",lt+4);
      if(cEnd===-1){tokens.push({type:"comment",raw:src.slice(lt)});break}
      tokens.push({type:"comment",raw:src.slice(lt,cEnd+3)});i=cEnd+3;continue;
    }
    var m=/^<(\/?)\s*([A-Za-z][A-Za-z0-9-]*)/.exec(src.slice(lt));
    var decl=/^<[!?][^>]*>?/.exec(src.slice(lt));
    if(!m&&decl){
      /* doctype / declaration: scan quote-aware to > */
      var j=lt+2,q=null;
      while(j<n){var ch=src[j];if(q){if(ch===q)q=null}else if(ch==='"'||ch==="'")q=ch;else if(ch===">"){j++;break}j++}
      tokens.push({type:"doctype",raw:src.slice(lt,j)});i=j;continue;
    }
    if(!m){tokens.push({type:"text",raw:"<"});i=lt+1;continue}
    /* scan tag, respecting quoted attribute values */
    var k=lt+1,quote=null;
    while(k<n){var c=src[k];if(quote){if(c===quote)quote=null}else if(c==='"'||c==="'")quote=c;else if(c===">"){k++;break}k++}
    if(k>n||src[k-1]!==">"){tokens.push({type:"text",raw:src.slice(lt)});break}
    var raw=src.slice(lt,k),name=m[2].toLowerCase(),closing=m[1]==="/";
    var selfClose=!closing&&/\/\s*>$/.test(raw);
    tokens.push({type:closing?"close":"open",name:name,raw:raw,selfClose:selfClose});
    i=k;
    if(!closing&&!selfClose&&HTML_VERBATIM[name]){
      var re=new RegExp("</"+name+"\\s*>","i"),rest=src.slice(i),vm=re.exec(rest);
      if(vm){
        tokens.push({type:"verbatim",name:name,raw:rest.slice(0,vm.index)});
        tokens.push({type:"close",name:name,raw:vm[0]});
        i=i+vm.index+vm[0].length;
      }else{
        tokens.push({type:"verbatim",name:name,raw:rest,unclosed:true});
        i=n;
      }
    }
  }
  return tokens;
}
function htmlBeautify(src,unit){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var tokens=htmlTokenize(src);
  var root={type:"root",children:[]},stack=[root];
  function top(){return stack[stack.length-1]}
  for(var ti=0;ti<tokens.length;ti++){
    var t=tokens[ti];
    if(t.type==="text"||t.type==="comment"||t.type==="doctype"){top().children.push(t)}
    else if(t.type==="verbatim"){
      var host=top();
      if(host.type==="element"&&host.name===t.name)host.verbatim=t.raw;
      if(t.unclosed)return{error:"Unbalanced HTML: unclosed tag <"+t.name+">."};
    }
    else if(t.type==="open"){
      var node={type:"element",name:t.name,raw:t.raw,closeRaw:null,children:[],verbatim:null,selfClose:t.selfClose};
      top().children.push(node);
      if(!t.selfClose&&!HTML_VOID[t.name])stack.push(node);
    }
    else if(t.type==="close"){
      if(stack.length===1)return{error:"Unbalanced HTML: closing tag </"+t.name+"> has no matching opening tag."};
      var open=top();
      if(open.name!==t.name)return{error:"Unbalanced HTML: closing tag </"+t.name+"> does not match open tag <"+open.name+">."};
      open.closeRaw=t.raw;stack.pop();
    }
  }
  if(stack.length>1)return{error:"Unbalanced HTML: unclosed tag <"+top().name+">."};
  function isBlock(node){
    if(node.type==="comment"||node.type==="doctype")return true;
    return node.type==="element"&&(HTML_BLOCK[node.name]||HTML_VERBATIM[node.name]);
  }
  function inlineRender(node){
    if(node.type==="text")return node.raw.replace(/\s+/g," ");
    if(node.type==="comment"||node.type==="doctype")return node.raw;
    var inner=node.verbatim!==null?node.verbatim:node.children.map(inlineRender).join("");
    if(node.selfClose||HTML_VOID[node.name])return node.raw;
    return node.raw+inner+(node.closeRaw||("</"+node.name+">"));
  }
  function renderChildren(children,level,lines){
    var buf="";
    function flush(){
      var s=buf.trim();buf="";
      if(s)lines.push(unit.repeat(level)+s);
    }
    children.forEach(function(node){
      if(isBlock(node)){flush();renderNode(node,level,lines)}
      else buf+=inlineRender(node);
    });
    flush();
  }
  function renderNode(node,level,lines){
    var pad=unit.repeat(level);
    if(node.type==="comment"||node.type==="doctype"){lines.push(pad+node.raw.trim());return}
    if(node.selfClose||HTML_VOID[node.name]){lines.push(pad+node.raw);return}
    var close=node.closeRaw||("</"+node.name+">");
    if(node.verbatim!==null){lines.push(pad+node.raw+node.verbatim+close);return}
    if(!node.children.length){lines.push(pad+node.raw+close);return}
    var hasBlock=node.children.some(isBlock);
    if(!hasBlock){
      var inner=node.children.map(inlineRender).join("").trim();
      if(inner.length<=60){lines.push(pad+node.raw+inner+close);return}
      lines.push(pad+node.raw);
      if(inner)lines.push(unit.repeat(level+1)+inner);
      lines.push(pad+close);return;
    }
    lines.push(pad+node.raw);
    renderChildren(node.children,level+1,lines);
    lines.push(pad+close);
  }
  var lines=[];
  renderChildren(root.children,0,lines);
  return{out:lines.join("\n")};
}
function htmlMinify(src){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var out=htmlTokenize(src).map(function(t){
    return t.type==="text"?t.raw.replace(/\s+/g," "):t.raw;
  }).join("");
  return out.replace(/>\s+</g,"><").trim();
}
BUILDERS["html-beautify"]=function(body){
  ioPanel(body,"in",'<div class="card"><h1>Title</h1><p>Some <strong>bold</strong> text.</p><ul><li>One</li><li>Two</li></ul></div>',"out",
   '<button class="btn" id="run" type="button">Format HTML</button>'+bbIndentSelect()+
   ''+
   '<button class="btn secondary" id="min" type="button">Minify to one line</button>');
  bbNote(body,"Lightweight built-in formatter — it indents block elements and preserves the content of <pre>, <\script>, <style> and <textarea> verbatim. It is not Prettier and does not sort attributes or validate HTML.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some HTML to format.");return}
    var r=htmlBeautify(src,bbIndent($("#ind",body).value));
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Formatted ✓");
  };
  $("#min",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some HTML to format.");return}
    setOut("out",htmlMinify(src));$("#st",body).innerHTML=statusBox("ok","Minified ✓");
  };
};

/* ----- 42. CSS Beautifier ----- */
function cssCollapseWs(s){
  var parts=[],i=0,out="";
  while(i<s.length){
    var c=s[i];
    if(c==='"'||c==="'"){
      var j=i+1;while(j<s.length){if(s[j]==="\\")j+=2;else if(s[j]===c){j++;break}else j++}
      out+=s.slice(i,j);i=j;
    }else if(/url\(/i.test(s.slice(i,i+4))&&(i===0||!/[\w-]/.test(s[i-1]))){
      var d=0,k=i+3;
      while(k<s.length){var ch=s[k];
        if(ch==='"'||ch==="'"){var q=ch;k++;while(k<s.length&&s[k]!==q){if(s[k]==="\\")k++;k++}}
        else if(ch==="(")d++;
        else if(ch===")"){d--;if(d===0){k++;break}}
        k++}
      out+=s.slice(i,k);i=k;
    }else if(/\s/.test(c)){out+=" ";while(i<s.length&&/\s/.test(s[i]))i++}
    else{out+=c;i++}
  }
  return out.trim();
}
function cssNormalizeSelector(s){
  s=cssCollapseWs(s);
  s=s.replace(/\s*,\s*/g,", ");
  var out="",depth=0;
  for(var i=0;i<s.length;i++){
    var c=s[i];
    if(c==="(")depth++;else if(c===")")depth--;
    if(c===":"&&depth>0){
      out=out.replace(/\s+$/,"")+": ";
      while(i+1<s.length&&s[i+1]===" ")i++;
    }else out+=c;
  }
  return out.replace(/\(\s+/g,"(").replace(/\s+\)/g,")").trim();
}
function cssFormatDecl(buf){
  var depth=0;
  for(var i=0;i<buf.length;i++){
    var c=buf[i];
    if(c==='"'||c==="'"){var q=c;i++;while(i<buf.length&&buf[i]!==q){if(buf[i]==="\\")i++;i++}continue}
    if(c==="("||c==="[")depth++;else if(c===")"||c==="]")depth--;
    else if(c===":"&&depth===0){
      var prop=buf.slice(0,i).trim(),val=cssCollapseWs(buf.slice(i+1));
      return prop+": "+val+";";
    }
  }
  return cssCollapseWs(buf)+";";
}
function cssBeautify(src,unit,blankBetween){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var lines=[],buf="",depth=0,line=1,i=0,lastTopClose=false;
  function emit(level,text){
    if(level===0&&blankBetween&&lastTopClose&&lines.length&&lines[lines.length-1]!=="")lines.push("");
    lines.push(unit.repeat(level)+text);
    lastTopClose=false;
  }
  function flushStatement(){
    var s=buf.trim();buf="";
    if(!s)return;
    if(depth===0)emit(0,cssNormalizeSelector(s)+";");
    else emit(depth,cssFormatDecl(s));
  }
  while(i<src.length){
    var c=src[i];
    if(c==="\n"){line++;buf+=c;i++;continue}
    if(c==="/"&&src[i+1]==="*"){
      var end=src.indexOf("*/",i+2),comment;
      if(end===-1){comment=src.slice(i);i=src.length}
      else{comment=src.slice(i,end+2);i=end+2}
      line+=(comment.match(/\n/g)||[]).length;
      if(buf.trim())buf+=" "+comment+" ";
      else emit(depth,comment);
      continue;
    }
    if(c==='"'||c==="'"){
      var j=i+1;
      while(j<src.length){if(src[j]==="\\")j+=2;else if(src[j]===c){j++;break}else{if(src[j]==="\n")line++;j++}}
      buf+=src.slice(i,j);i=j;continue;
    }
    if(/url\(/i.test(src.slice(i,i+4))&&(i===0||!/[\w-]/.test(src[i-1]))){
      var d=0,k=i+3;
      while(k<src.length){var ch=src[k];
        if(ch==="\n")line++;
        if(ch==='"'||ch==="'"){var q=ch;k++;while(k<src.length&&src[k]!==q){if(src[k]==="\\")k++;if(src[k]==="\n")line++;k++}}
        else if(ch==="(")d++;
        else if(ch===")"){d--;if(d===0){k++;break}}
        k++}
      buf+=src.slice(i,k);i=k;continue;
    }
    if(c==="{"){
      var sel=cssNormalizeSelector(buf);buf="";
      emit(depth,(sel?sel+" ":"")+"{");
      depth++;i++;continue;
    }
    if(c==="}"){
      if(depth===0)return{error:"Unbalanced CSS: unexpected closing brace '}' at line "+line+"."};
      if(buf.trim())emit(depth,cssFormatDecl(buf));
      buf="";depth--;
      lines.push(unit.repeat(depth)+"}");
      lastTopClose=(depth===0);
      i++;continue;
    }
    if(c===";"){
      /* semicolons inside parentheses are not separators */
      var open=0;for(var p=0;p<buf.length;p++){if(buf[p]==="(")open++;else if(buf[p]===")")open--}
      if(open>0){buf+=c;i++;continue}
      flushStatement();i++;continue;
    }
    buf+=c;i++;
  }
  if(depth>0)return{error:"Unbalanced CSS: "+depth+" unclosed '{' brace(s)."};
  if(buf.trim())emit(0,cssNormalizeSelector(buf));
  return{out:lines.join("\n")};
}
function cssMinify(src){
  src=src.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
  var atoms=[];
  var s=src.replace(/\/\*[\s\S]*?\*\//g," ");
  s=s.replace(/url\([^)]*\)|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gi,function(m){
    atoms.push(m);return "\u0001"+(atoms.length-1)+"\u0002";
  });
  s=s.replace(/\s+/g," ").replace(/\s*([{}:;,])\s*/g,"$1").replace(/;}/g,"}").trim();
  return s.replace(/\u0001(\d+)\u0002/g,function(_,idx){return atoms[Number(idx)]});
}
BUILDERS["css-beautify"]=function(body){
  ioPanel(body,"in",".card{color:#333;margin:0 auto}.card h1{font-size:2rem;color:#111}","out",
   '<button class="btn" id="run" type="button">Format CSS</button>'+bbIndentSelect()+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="blank" checked> Blank line between rules</label>'+
   ''+
   '<button class="btn secondary" id="min" type="button">Minify to one line</button>');
  bbNote(body,"Lightweight built-in formatter — it lays out selectors, declarations and at-rules one per line. It is not Prettier and does not sort properties, resolve variables, or validate selectors.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some CSS to format.");return}
    var r=cssBeautify(src,bbIndent($("#ind",body).value),$("#blank",body).checked);
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Formatted ✓");
  };
  $("#min",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some CSS to format.");return}
    setOut("out",cssMinify(src));$("#st",body).innerHTML=statusBox("ok","Minified ✓");
  };
};

/* ----- 43. Markdown to HTML ----- */
BUILDERS["md-html"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Markdown</label><textarea id="in" spellcheck="false" style="min-height:220px"></textarea></div>'+
  '<div><label class="flabel">Live preview</label><div class="mdpreview" id="prev" style="min-height:220px;margin-top:0"></div></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy HTML</button><button class="btn secondary" id="dl" type="button">Download HTML</button></div><div id="st"></div>';
  $("#in",body).value="# Hello\n\nThis is **bold** and *italic* text.\n\n- Item one\n- Item two\n\n`code` and a [link](https://example.com)\n\n| Name | Age |\n| --- | ---: |\n| Ada | 36 |";
  bbNote(body,"Rendered with marked 12.0.2 (MIT). The preview is sanitized for safe display; the copied and downloaded HTML is the raw marked output. Raw HTML inside Markdown is passed through by marked.");
  function render(){
    var src=$("#in",body).value;
    var tooBig=sizeError(src,SIZE_LIMITS.markdown,"The Markdown input");
    if(tooBig){var prev0=$("#prev",body);prev0.innerHTML="";prev0.dataset.html="";
      $("#st",body).innerHTML=statusBox("err",tooBig);return}
    var hasMarked=!!(window.marked&&marked.parse);
    var html;
    if(hasMarked){
      var occurrences={};
      var md=new marked.Marked();
      md.use({renderer:{heading:function(text,level,raw){
        var slug=String(raw||"").replace(/<[!\/a-z].*?>/gi,"").trim().toLowerCase()
          .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu,"").replace(/ /g,"-");
        var original=slug;
        while(Object.prototype.hasOwnProperty.call(occurrences,slug)){
          occurrences[original]++;
          slug=original+"-"+occurrences[original];
        }
        occurrences[slug]=0;
        return "<h"+level+' id="'+esc(slug)+'">'+text+"</h"+level+">\n";
      }}});
      html=md.parse(src);
    }else html=mdFallback(src);
    var prev=$("#prev",body);
    prev.innerHTML=(window.DOMPurify&&DOMPurify.sanitize)?DOMPurify.sanitize(html):"";
    prev.dataset.html=html;
    $("#st",body).innerHTML=hasMarked?"":statusBox("ok","Preview uses the built-in fallback renderer (marked library not loaded).");
  }
  $("#in",body).addEventListener("input",debounce(render,200));render();
  $("#cp",body).onclick=function(e){copyText($("#prev",body).dataset.html||"",e.target)};
  $("#dl",body).onclick=function(){download("output.html",$("#prev",body).dataset.html||"","text/html")};
};

/* ----- 44. Markdown Table Generator ----- */
function mdTableBuild(rows,align){
  var sep=align==="center"?" :---: ":align==="right"?" ---: ":" --- ";
  function fmt(cells){return "|"+cells.map(function(c){return " "+String(c).trim().replace(/\r?\n/g,"<br>").replace(/\|/g,"\\|")+" "}).join("|")+"|"}
  var out=[fmt(rows[0]),"|"+rows[0].map(function(){return sep}).join("|")+"|"];
  for(var i=1;i<rows.length;i++)out.push(fmt(rows[i]));
  return out.join("\n");
}
function mdTableParseDelimited(text,delim){
  if(delim===",")return parseCSV(text);
  return text.replace(/\r\n/g,"\n").replace(/\r/g,"\n").split("\n")
    .filter(function(l){return l.trim()!==""})
    .map(function(l){return l.split(delim)});
}
BUILDERS["md-table"]=function(body){
  body.innerHTML=
  '<label class="flabel">Alignment</label><select id="align"><option value="left" selected>Left</option><option value="center">Center</option><option value="right">Right</option></select>'+
  '<h3 style="margin:20px 0 4px;font-size:1.02rem">Build from scratch</h3>'+
  '<div class="row"><div><label class="flabel">Columns</label><input type="number" id="cols" value="3" min="1" max="10"></div>'+
  '<div><label class="flabel">Rows</label><input type="number" id="rows" value="3" min="1" max="50"></div></div>'+
  '<label class="checkline"><input type="checkbox" id="gridHeader" checked> First row is a header</label>'+
  '<div class="btnrow"><button class="btn secondary" id="create" type="button">Create grid</button>'+
  '<button class="btn" id="gen" type="button">Generate table</button></div>'+
  '<div id="grid"></div>'+
  '<h3 style="margin:20px 0 4px;font-size:1.02rem">Convert CSV / TSV</h3>'+
  '<label class="flabel">CSV / TSV data</label><textarea id="csvIn" spellcheck="false" placeholder="Name,Age,City&#10;Ada,36,London&#10;Grace,28,Paris"></textarea>'+
  '<label class="flabel">Delimiter</label><select id="delim"><option value="," selected>Comma (,)</option><option value="tab">Tab</option><option value=";">Semicolon (;)</option></select>'+
  '<label class="checkline"><input type="checkbox" id="csvHeader" checked> First row is a header</label>'+
  '<div class="btnrow"><button class="btn" id="convert" type="button">Convert to table</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out");
  var gridCols=0,gridRows=0;
  $("#create",body).onclick=function(){
    var cols=Number($("#cols",body).value),rows=Number($("#rows",body).value);
    if(!Number.isInteger(cols)||cols<1||cols>10){bbErr(body,"Number of columns must be between 1 and 10.");return}
    if(!Number.isInteger(rows)||rows<1||rows>50){bbErr(body,"Number of rows must be between 1 and 50.");return}
    gridCols=cols;gridRows=rows;
    var html='<div class="mdgrid" style="grid-template-columns:repeat('+cols+',minmax(0,1fr))">';
    for(var r=0;r<rows;r++)for(var c=0;c<cols;c++)
      html+='<input type="text" class="cell" aria-label="Row '+(r+1)+' column '+(c+1)+'">';
    $("#grid",body).innerHTML=html+"</div>";
    $("#st",body).innerHTML="";
  };
  $("#gen",body).onclick=function(){
    var cells=body.querySelectorAll("#grid .cell");
    if(!cells.length){bbErr(body,'Click "Create grid" first.');return}
    var rows=[];
    for(var r=0;r<gridRows;r++){
      var row=[];
      for(var c=0;c<gridCols;c++)row.push(cells[r*gridCols+c].value);
      rows.push(row);
    }
    setOut("out",mdTableBuild(rows,$("#align",body).value));
    $("#st",body).innerHTML=statusBox("ok","Table generated ✓");
  };
  $("#convert",body).onclick=function(){
    var text=$("#csvIn",body).value;
    if(!text.trim()){bbErr(body,"Please paste some CSV or TSV data to convert.");return}
    var delim=$("#delim",body).value==="tab"?"\t":$("#delim",body).value;
    var rows=mdTableParseDelimited(text,delim);
    if(!rows.length){bbErr(body,"Please paste some CSV or TSV data to convert.");return}
    for(var i=1;i<rows.length;i++){
      if(rows[i].length!==rows[0].length){
        bbErr(body,"Row "+(i+1)+" has "+rows[i].length+" columns, expected "+rows[0].length+".");return;
      }
    }
    setOut("out",mdTableBuild(rows,$("#align",body).value));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
};

/* ----- 45. README Generator ----- */
function bbValidHttpsUrl(v){
  if(v.indexOf("https://")!==0)return false;
  try{return !!new URL(v).hostname}catch(e){return false}
}
function readmeBuild(f){
  var sections=["# "+f.name];
  if(f.badge&&f.license!=="None"&&/^https:\/\/github\.com\/[^/]+\/[^/]+\/?$/.test(f.repo)){
    sections.push("[![License](https://img.shields.io/badge/License-"+encodeURIComponent(f.license)+"-blue.svg)]("+f.repo+")");
  }
  sections.push(f.description);
  var features=f.features.split("\n").map(function(l){return l.trim()}).filter(Boolean);
  if(features.length)sections.push("## Features\n\n"+features.map(function(l){return "- "+l}).join("\n"));
  function codeSection(title,text){
    var t=text.trim();
    if(t.indexOf("```")!==0)t="```\n"+t+"\n```";
    return "## "+title+"\n\n"+t;
  }
  if(f.includeInstall&&f.installation.trim())sections.push(codeSection("Installation",f.installation));
  if(f.includeUsage&&f.usage.trim())sections.push(codeSection("Usage",f.usage));
  if(f.includeContributing)sections.push("## Contributing\n\nContributions are welcome. Please open an issue or submit a pull request.");
  if(f.license!=="None"){
    sections.push("## License\n\n"+(f.license==="CC0-1.0"
      ?"This project is released into the public domain under CC0 1.0."
      :"This project is licensed under the "+f.license+" License."));
  }
  if(f.author)sections.push("## Author\n\n"+f.author);
  return sections.join("\n\n")+"\n";
}
BUILDERS["readme-gen"]=function(body){
  body.innerHTML=
  '<label class="flabel">Project name</label><input type="text" id="name" placeholder="my-awesome-project">'+
  '<label class="flabel">Short description</label><input type="text" id="desc" placeholder="A one-line description of what the project does.">'+
  '<label class="flabel">License</label><select id="license"><option value="MIT" selected>MIT</option><option value="Apache-2.0">Apache-2.0</option><option value="BSD-3-Clause">BSD-3-Clause</option><option value="ISC">ISC</option><option value="CC0-1.0">CC0-1.0</option><option value="None">None</option></select>'+
  '<label class="flabel">Repository URL</label><input type="text" id="repo" placeholder="https://github.com/username/repo">'+
  '<label class="flabel">Features</label><textarea id="features" spellcheck="false" style="min-height:80px" placeholder="One feature per line"></textarea>'+
  '<label class="flabel">Installation</label><textarea id="install" spellcheck="false" style="min-height:80px" placeholder="npm install my-awesome-project"></textarea>'+
  '<label class="flabel">Usage</label><textarea id="usage" spellcheck="false" style="min-height:80px" placeholder="Example code or commands, one block."></textarea>'+
  '<label class="flabel">Author</label><input type="text" id="author" placeholder="Your name">'+
  '<label class="checkline"><input type="checkbox" id="badge" checked> Include license badge</label>'+
  '<label class="checkline"><input type="checkbox" id="incInstall" checked> Include installation section</label>'+
  '<label class="checkline"><input type="checkbox" id="incUsage" checked> Include usage section</label>'+
  '<label class="checkline"><input type="checkbox" id="incContrib"> Include contributing section</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate README</button>'+
  ''+
  '<button class="btn secondary" id="dl" type="button">Download README.md</button></div>'+
  '<div id="st"></div>'+outPre("out");
  function syncBadge(){
    $("#badge",body).disabled=$("#license",body).value==="None"||!$("#repo",body).value.trim();
  }
  $("#license",body).addEventListener("change",syncBadge);
  $("#repo",body).addEventListener("input",syncBadge);
  syncBadge();
  $("#run",body).onclick=function(){
    var name=$("#name",body).value.trim(),desc=$("#desc",body).value.trim(),repo=$("#repo",body).value.trim();
    if(!name){bbErr(body,"Project name is required.");return}
    if(!desc){bbErr(body,"Short description is required.");return}
    if(repo&&!bbValidHttpsUrl(repo)){bbErr(body,"Repository URL must be a valid https:// URL.");return}
    setOut("out",readmeBuild({
      name:name,description:desc,license:$("#license",body).value,repo:repo,
      features:$("#features",body).value,installation:$("#install",body).value,
      usage:$("#usage",body).value,author:$("#author",body).value.trim(),
      badge:$("#badge",body).checked,includeInstall:$("#incInstall",body).checked,
      includeUsage:$("#incUsage",body).checked,includeContributing:$("#incContrib",body).checked
    }));
    $("#st",body).innerHTML=statusBox("ok","README generated ✓");
  };
  $("#dl",body).onclick=function(){download("README.md",$("#out",body).textContent,"text/markdown")};
};

/* ----- 46. Table of Contents ----- */
function tocSlug(text){
  var s=text.replace(/!\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1")
    .replace(/\*\*([^*]*)\*\*/g,"$1").replace(/\*([^*]*)\*/g,"$1")
    .replace(/__([^_]*)__/g,"$1").replace(/_([^_]*)_/g,"$1")
    .replace(/~~([^~]*)~~/g,"$1").replace(/`([^`]*)`/g,"$1");
  s=s.toLowerCase().replace(/[^\p{L}\p{N}\s\-_]/gu,"").replace(/\s+/g,"-")
    .replace(/-+/g,"-").replace(/^-+|-+$/g,"");
  return s;
}
function tocBuild(src,minDepth,maxDepth,bullet,links){
  var headings=[],fence=null;
  src.replace(/\r\n/g,"\n").replace(/\r/g,"\n").split("\n").forEach(function(line){
    var fm=/^\s*(```|~~~)/.exec(line);
    if(fm){
      if(fence===null)fence=fm[1];else if(fence===fm[1])fence=null;
      return;
    }
    if(fence!==null)return;
    var m=/^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if(m)headings.push({level:m[1].length,text:m[2].replace(/\s+#+$/,"").trim()});
  });
  if(!headings.length)return{error:"No headings found in the input."};
  var inRange=headings.filter(function(h){return h.level>=minDepth&&h.level<=maxDepth});
  if(!inRange.length)return{error:"No headings found between depth "+minDepth+" and depth "+maxDepth+"."};
  var seen={},base=inRange.reduce(function(m,h){return Math.min(m,h.level)},Infinity);
  var out=inRange.map(function(h){
    var slug=tocSlug(h.text),count=seen[slug]||0;
    seen[slug]=count+1;
    if(count>0)slug=slug+"-"+count;
    return "  ".repeat(h.level-base)+bullet+" "+(links?"["+h.text+"](#"+slug+")":h.text);
  });
  return{out:out.join("\n")};
}
BUILDERS["toc"]=function(body){
  var depthOpts=function(sel){
    var h="";for(var i=1;i<=6;i++)h+='<option value="'+i+'"'+(i===sel?" selected":"")+">"+i+"</option>";return h;
  };
  ioPanel(body,"in","# Project\n\n## Installation\n\n## Usage\n\n### Basic usage\n\n### Advanced usage\n\n## License","out",
   '<button class="btn" id="run" type="button">Generate table of contents</button>'+
   '<label class="shrink" style="flex:0 1 auto">Minimum depth <select id="minD" style="width:auto;display:inline-block">'+depthOpts(1)+"</select></label>"+
   '<label class="shrink" style="flex:0 1 auto">Maximum depth <select id="maxD" style="width:auto;display:inline-block">'+depthOpts(3)+"</select></label>"+
   '<label class="shrink" style="flex:0 1 auto">Bullet style <select id="bullet" style="width:auto;display:inline-block"><option value="-" selected>-</option><option value="*">*</option></select></label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="links" checked> Include links</label>'+
   '');
  bbNote(body,"Anchor links use GitHub-style slugs (lowercase, spaces become hyphens). Duplicate headings get -1, -2 suffixes, matching GitHub behavior.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some Markdown to build a table of contents.");return}
    var minD=Number($("#minD",body).value),maxD=Number($("#maxD",body).value);
    if(minD>maxD){bbErr(body,"Minimum depth must not be greater than maximum depth.");return}
    var r=tocBuild(src,minD,maxD,$("#bullet",body).value,$("#links",body).checked);
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Table of contents generated ✓");
  };
};

/* ----- 47. Markdown Linter ----- */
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
BUILDERS["html-sanitize"]=function(body){
  ioPanel(body,"in",'<p>Hello <a href="https://example.com" onclick="steal()">world</a></p><\script>ale'+'rt(1)<\/script><img src="x" onerror="ale'+'rt(2)">',"out",
   '<button class="btn" id="run" type="button">Sanitize HTML</button>'+
   '<label class="shrink" style="flex:0 1 auto">Profile <select id="profile" style="width:auto;display:inline-block"><option value="default" selected>Default (DOMPurify allowlist)</option><option value="strict">Strict (text formatting only)</option><option value="text">Text only (strip all tags)</option></select></label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="allowLinks" checked> Allow links</label>'+
   '<label class="checkline" style="flex:0 1 auto"><input type="checkbox" id="allowImages" checked> Allow images</label>'+
   '');
  body.insertAdjacentHTML("beforeend",'<label class="flabel">Sanitized preview</label><div class="mdpreview" id="safePrev"></div>');
  bbNote(body,"Sanitized with DOMPurify 3.5.1 (Apache-2.0). This is a client-side helper — it is not a substitute for server-side sanitization of untrusted content.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){
      $("#safePrev",body).innerHTML="";
      bbErr(body,"Please enter some HTML to sanitize.");return;
    }
    if(!(window.DOMPurify&&DOMPurify.sanitize)){
      $("#safePrev",body).innerHTML="";
      bbErr(body,"Sanitizer library failed to load. Please reload the page.");return;
    }
    var profile=$("#profile",body).value,config=null;
    if(profile==="strict"){
      var tags=["b","i","em","strong","a","p","ul","ol","li","br","code","pre","blockquote","h1","h2","h3","h4","h5","h6"];
      if(!$("#allowLinks",body).checked)tags=tags.filter(function(t){return t!=="a"});
      config={ALLOWED_TAGS:tags,ALLOWED_ATTR:["href","title"]};
    }else if(profile==="text"){
      config={ALLOWED_TAGS:[],ALLOWED_ATTR:[]};
    }else{
      var forbid=[];
      if(!$("#allowLinks",body).checked)forbid.push("a");
      if(!$("#allowImages",body).checked)forbid.push("img");
      if(forbid.length)config={FORBID_TAGS:forbid};
    }
    var clean=config?DOMPurify.sanitize(src,config):DOMPurify.sanitize(src);
    setOut("out",clean);
    $("#safePrev",body).innerHTML=clean;
    if(!clean.trim()){
      $("#st",body).innerHTML='<div class="status show ok">Sanitized ✓<br>'+
        esc("Everything was removed — the input contained only disallowed content.")+"</div>";
    }else{
      $("#st",body).innerHTML=statusBox("ok","Sanitized ✓");
    }
  };
};

/* ----- 49. Meta Tag Generator ----- */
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
function gqlTokenize(src){
  var tokens=[],i=0,line=1;
  while(i<src.length){
    var c=src[i];
    if(c==="\n"){line++;i++;continue}
    if(c===" "||c==="\t"||c==="\r"||c===","||c==="﻿"){i++;continue}
    if(c==="#"){
      var e=src.indexOf("\n",i);if(e===-1)e=src.length;
      tokens.push({type:"comment",value:src.slice(i,e).replace(/\s+$/,""),line:line});
      i=e;continue;
    }
    if(src.slice(i,i+3)==='"""'){
      var be=src.indexOf('"""',i+3);
      var raw=be===-1?src.slice(i):src.slice(i,be+3);
      tokens.push({type:"string",value:raw,line:line});
      line+=(raw.match(/\n/g)||[]).length;i+=raw.length;continue;
    }
    if(c==='"'){
      var j=i+1;
      while(j<src.length&&src[j]!=='"'&&src[j]!=="\n"){if(src[j]==="\\")j++;j++}
      if(j<src.length&&src[j]==='"')j++;
      tokens.push({type:"string",value:src.slice(i,j),line:line});i=j;continue;
    }
    if(src.slice(i,i+3)==="..."){tokens.push({type:"spread",value:"...",line:line});i+=3;continue}
    var nm=/^[_A-Za-z][_0-9A-Za-z]*/.exec(src.slice(i));
    if(nm){tokens.push({type:"name",value:nm[0],line:line});i+=nm[0].length;continue}
    var num=/^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(src.slice(i));
    if(num&&/[0-9]/.test(c)||(c==="-"&&/[0-9]/.test(src[i+1]||""))){
      tokens.push({type:"number",value:num[0],line:line});i+=num[0].length;continue;
    }
    tokens.push({type:"punct",value:c,line:line});i++;
  }
  return tokens;
}
function gqlMinify(src){
  var tokens=gqlTokenize(src).filter(function(t){return t.type!=="comment"});
  var out="";
  tokens.forEach(function(t,idx){
    if(idx>0){
      var prev=tokens[idx-1];
      var wordy=function(x){return x.type==="name"||x.type==="number"||x.type==="string"};
      var need=(wordy(prev)&&wordy(t))||
        (prev.type==="name"&&(t.value==="{"||t.value==="("))||
        (prev.value==="}"&&t.type==="name")||
        (prev.type==="spread"&&t.type==="name"&&t.value==="on");
      if(need)out+=" ";
    }
    out+=t.value;
  });
  return out;
}
function gqlFormat(src,unit){
  var tokens=gqlTokenize(src);
  var first=null;
  for(var fi=0;fi<tokens.length;fi++)if(tokens[fi].type!=="comment"){first=tokens[fi];break}
  if(!first)return{error:"Please enter some GraphQL to format."};
  var KEYWORDS={query:1,mutation:1,subscription:1,fragment:1,type:1,input:1,enum:1,interface:1,union:1,scalar:1,schema:1,directive:1,extend:1};
  if(!(first.type==="name"||first.value==="{")){
    var shown=first.type==="string"?first.value.slice(0,20):first.value;
    return{error:'Invalid GraphQL: unexpected token "'+shown+'" at line '+first.line+"."};
  }
  /* balance check */
  var pairs={"{":"}","(":")","[":"]"},closers={"}":"{",")":"(","]":"["},stack=[];
  for(var bi=0;bi<tokens.length;bi++){
    var bt=tokens[bi];
    if(bt.type!=="punct")continue;
    if(pairs[bt.value])stack.push(bt);
    else if(closers[bt.value]){
      if(!stack.length||stack[stack.length-1].value!==closers[bt.value])
        return{error:"Unbalanced GraphQL: unexpected closing '"+bt.value+"' at line "+bt.line+"."};
      stack.pop();
    }
  }
  if(stack.length){
    var un=stack[stack.length-1];
    return{error:"Unbalanced GraphQL: unclosed '"+un.value+"' opened at line "+un.line+"."};
  }
  var pos=0;
  function peek(){return tokens[pos]||null}
  function next(){return tokens[pos++]}
  function fail(tok){
    var t=tok||peek();
    if(!t)throw{msg:'Invalid GraphQL: unexpected token "end of input" at line '+(tokens.length?tokens[tokens.length-1].line:1)+"."};
    var shown=t.type==="string"?t.value.slice(0,20):t.value;
    throw{msg:'Invalid GraphQL: unexpected token "'+shown+'" at line '+t.line+"."};
  }
  function expectPunct(v){var t=next();if(!t||t.value!==v)fail(t);return t}
  function expectName(){var t=next();if(!t||t.type!=="name")fail(t);return t.value}
  function collectComments(level,lines){
    while(peek()&&peek().type==="comment")lines.push(unit.repeat(level)+next().value);
  }
  function parseValue(){
    var t=next();if(!t)fail(t);
    if(t.type==="number"||t.type==="string"||t.type==="name")return t.value;
    if(t.value==="$")return "$"+expectName();
    if(t.value==="["){
      var items=[];
      while(peek()&&peek().value!=="]"){collectComments(0,[]);items.push(parseValue())}
      expectPunct("]");
      return "["+items.join(", ")+"]";
    }
    if(t.value==="{"){
      var fields=[];
      while(peek()&&peek().value!=="}"){
        collectComments(0,[]);
        var k=expectName();expectPunct(":");
        fields.push(k+": "+parseValue());
      }
      expectPunct("}");
      return fields.length?"{"+fields.join(", ")+"}":"{}";
    }
    fail(t);
  }
  function parseType(){
    var t=peek(),out;
    if(t&&t.value==="["){next();out="["+parseType()+"]";expectPunct("]")}
    else out=expectName();
    if(peek()&&peek().value==="!"){next();out+="!"}
    return out;
  }
  function parseDirectives(){
    var dirs=[];
    while(peek()&&peek().value==="@"){
      next();var d="@"+expectName();
      if(peek()&&peek().value==="(")d+="("+parseArgItems().join(", ")+")";
      dirs.push(d);
    }
    return dirs.length?" "+dirs.join(" "):"";
  }
  function parseArgItems(){
    expectPunct("(");
    var items=[];
    while(peek()&&peek().value!==")"){
      collectComments(0,[]);
      var k=expectName();expectPunct(":");
      items.push(k+": "+parseValue());
    }
    expectPunct(")");
    return items;
  }
  function parseVarItems(){
    expectPunct("(");
    var items=[];
    while(peek()&&peek().value!==")"){
      collectComments(0,[]);
      if(peek()&&peek().type==="string"){items.push(next().value);continue}
      expectPunct("$");
      var vname=expectName();expectPunct(":");
      var item="$"+vname+": "+parseType();
      if(peek()&&peek().value==="="){next();item+=" = "+parseValue()}
      item+=parseDirectives();
      items.push(item);
    }
    expectPunct(")");
    return items;
  }
  function parseInputFieldItems(){
    expectPunct("(");
    var items=[];
    while(peek()&&peek().value!==")"){
      collectComments(0,[]);
      if(peek()&&peek().type==="string"){items.push(next().value);continue}
      var iname=expectName();expectPunct(":");
      var item=iname+": "+parseType();
      if(peek()&&peek().value==="="){next();item+=" = "+parseValue()}
      item+=parseDirectives();
      items.push(item);
    }
    expectPunct(")");
    return items;
  }
  /* Render prefix + optional (items) + suffix, breaking long/many-item
     argument lists to one item per line. Returns lines without the
     selection-set body; suffix carries directives / " {" / ": Type". */
  function renderHead(level,prefix,items,suffix){
    var pad=unit.repeat(level);
    if(items===null)return[pad+prefix+suffix];
    var inline=pad+prefix+"("+items.join(", ")+")"+suffix;
    if(items.length<=5&&inline.length<=80)return[inline];
    var lines=[pad+prefix+"("];
    items.forEach(function(it){lines.push(unit.repeat(level+1)+it)});
    lines.push(pad+")"+suffix);
    return lines;
  }
  function parseSelection(level){
    var t=peek();
    if(t&&t.type==="spread"){
      next();
      if(peek()&&peek().type==="name"&&peek().value==="on"){
        next();var typeName=expectName();
        var dirs=parseDirectives();
        var lines=[unit.repeat(level)+"... on "+typeName+dirs+" {"];
        return lines.concat(parseSelectionSetBody(level));
      }
      if(peek()&&peek().type==="name"){
        var fragName=next().value;
        return[unit.repeat(level)+"..."+fragName+parseDirectives()];
      }
      var d2=parseDirectives();
      return[unit.repeat(level)+"..."+d2+" {"].concat(parseSelectionSetBody(level));
    }
    var name=expectName(),prefix=name;
    if(peek()&&peek().value===":"){next();prefix=name+": "+expectName()}
    var items=null;
    if(peek()&&peek().value==="(")items=parseArgItems();
    var suffix=parseDirectives();
    if(peek()&&peek().value==="{"){
      var head=renderHead(level,prefix,items,suffix+" {");
      return head.concat(parseSelectionSetBody(level));
    }
    return renderHead(level,prefix,items,suffix);
  }
  function parseSelectionSetBody(level){
    /* the opening "{" is already on the head line; consume it here */
    expectPunct("{");
    var lines=[];
    while(peek()&&peek().value!=="}"){
      collectComments(level+1,lines);
      if(peek()&&peek().value==="}")break;
      lines=lines.concat(parseSelection(level+1));
    }
    collectComments(level+1,lines);
    expectPunct("}");
    lines.push(unit.repeat(level)+"}");
    return lines;
  }
  function parseFieldsBlock(level,kind){
    expectPunct("{");
    var lines=[];
    while(peek()&&peek().value!=="}"){
      collectComments(level+1,lines);
      if(peek()&&peek().value==="}")break;
      if(peek()&&peek().type==="string"){
        next().value.split("\n").forEach(function(l){lines.push(unit.repeat(level+1)+l)});
        continue;
      }
      if(kind==="enum"){
        lines.push(unit.repeat(level+1)+expectName()+parseDirectives());
      }else if(kind==="input"||kind==="schema"){
        var fname=expectName();expectPunct(":");
        var fline=fname+": "+parseType();
        if(peek()&&peek().value==="="){next();fline+=" = "+parseValue()}
        lines.push(unit.repeat(level+1)+fline+parseDirectives());
      }else{
        var tname=expectName(),items=null;
        if(peek()&&peek().value==="(")items=parseInputFieldItems();
        expectPunct(":");
        var suffix=": "+parseType()+parseDirectives();
        lines=lines.concat(renderHead(level+1,tname,items,suffix));
      }
    }
    collectComments(level+1,lines);
    expectPunct("}");
    lines.push(unit.repeat(level)+"}");
    return lines;
  }
  function parseDefinition(level,prefixOverride){
    var t=peek();
    if(t&&t.value==="{"){
      var anon=[unit.repeat(level)+"{"].concat(parseSelectionSetBody(level));
      return anon;
    }
    if(t&&t.type==="string"){
      var desc=next().value.split("\n").map(function(l){return unit.repeat(level)+l});
      return desc.concat(parseDefinition(level,prefixOverride));
    }
    var kw=expectName();
    var pre=(prefixOverride?prefixOverride+" ":"");
    if(kw==="query"||kw==="mutation"||kw==="subscription"){
      var head=pre+kw;
      if(peek()&&peek().type==="name")head+=" "+next().value;
      var vitems=null;
      if(peek()&&peek().value==="(")vitems=parseVarItems();
      var suffix=parseDirectives()+" {";
      return renderHead(level,head,vitems,suffix).concat(parseSelectionSetBody(level));
    }
    if(kw==="fragment"){
      var fname=expectName();
      var on=expectName();if(on!=="on")fail(tokens[pos-1]);
      var ftype=expectName();
      var fhead=unit.repeat(level)+pre+"fragment "+fname+" on "+ftype+parseDirectives()+" {";
      return[fhead].concat(parseSelectionSetBody(level));
    }
    if(kw==="type"||kw==="interface"||kw==="input"||kw==="enum"){
      var tname=expectName(),thead=pre+kw+" "+tname;
      if((kw==="type"||kw==="interface")&&peek()&&peek().type==="name"&&peek().value==="implements"){
        next();
        if(peek()&&peek().value==="&")next();
        var impl=[expectName()];
        while(peek()&&peek().value==="&"){next();impl.push(expectName())}
        thead+=" implements "+impl.join(" & ");
      }
      thead+=parseDirectives();
      if(peek()&&peek().value==="{"){
        return[unit.repeat(level)+thead+" {"].concat(parseFieldsBlock(level,kw==="enum"?"enum":kw==="input"?"input":"type"));
      }
      return[unit.repeat(level)+thead];
    }
    if(kw==="union"){
      var uname=expectName(),uhead=pre+"union "+uname+parseDirectives();
      if(peek()&&peek().value==="="){
        next();
        if(peek()&&peek().value==="|")next();
        var members=[expectName()];
        while(peek()&&peek().value==="|"){next();members.push(expectName())}
        uhead+=" = "+members.join(" | ");
      }
      return[unit.repeat(level)+uhead];
    }
    if(kw==="scalar"){
      return[unit.repeat(level)+pre+"scalar "+expectName()+parseDirectives()];
    }
    if(kw==="schema"){
      var shead=pre+"schema"+parseDirectives();
      if(peek()&&peek().value==="{")
        return[unit.repeat(level)+shead+" {"].concat(parseFieldsBlock(level,"schema"));
      return[unit.repeat(level)+shead];
    }
    if(kw==="directive"){
      expectPunct("@");
      var dname=expectName(),ditems=null;
      if(peek()&&peek().value==="(")ditems=parseInputFieldItems();
      var dsuffix="";
      if(peek()&&peek().type==="name"&&peek().value==="repeatable"){next();dsuffix+=" repeatable"}
      var onKw=expectName();if(onKw!=="on")fail(tokens[pos-1]);
      if(peek()&&peek().value==="|")next();
      var locs=[expectName()];
      while(peek()&&peek().value==="|"){next();locs.push(expectName())}
      dsuffix+=" on "+locs.join(" | ");
      return renderHead(level,pre+"directive @"+dname,ditems,dsuffix);
    }
    if(kw==="extend"){
      return parseDefinition(level,pre+"extend");
    }
    if(!KEYWORDS[kw]){
      /* shorthand field at document level */
      pos--;
      return parseSelection(level);
    }
    fail(tokens[pos-1]);
  }
  try{
    var blocks=[];
    while(pos<tokens.length){
      var lead=[];
      collectComments(0,lead);
      if(pos>=tokens.length){if(lead.length)blocks.push(lead);break}
      var def=parseDefinition(0,null);
      blocks.push(lead.concat(def));
    }
    return{out:blocks.map(function(b){return b.join("\n")}).join("\n\n")};
  }catch(e){
    if(e&&e.msg)return{error:e.msg};
    throw e;
  }
}
BUILDERS["graphql-format"]=function(body){
  ioPanel(body,"in","query GetUser($id:ID!){user(id:$id){id name email posts{title}}}","out",
   '<button class="btn" id="run" type="button">Format GraphQL</button>'+bbIndentSelect()+
   ''+
   '<button class="btn secondary" id="min" type="button">Minify to one line</button>');
  bbNote(body,"Lightweight built-in formatter for queries, mutations, subscriptions, fragments and simple schema definitions. It is not Prettier and does not validate against a schema or resolve fragments.");
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some GraphQL to format.");return}
    var r=gqlFormat(src,bbIndent($("#ind",body).value));
    if(r.error){bbErr(body,r.error);return}
    setOut("out",r.out);$("#st",body).innerHTML=statusBox("ok","Formatted ✓");
  };
  $("#min",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){bbErr(body,"Please enter some GraphQL to format.");return}
    setOut("out",gqlMinify(src));$("#st",body).innerHTML=statusBox("ok","Minified ✓");
  };
};
/* ---------- Wave 2 Batch A: JSON / Data / SQL (tools 51-60) ---------- */
function baErr(body,msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
function baCheck(body,text,emptyMsg){
  if(!text.trim()){baErr(body,emptyMsg);return false}
  if(text.length>1000000){baErr(body,"Input is too large — the maximum is 1,000,000 characters.");return false}
  return true;
}
function baJsonMsg(prefix,r){return prefix+r.message+(r.line?" — line "+r.line+", column "+r.col:"")}
function baIndent(v){return v==="tab"?"\t":parseInt(v,10)}
function baOptions(body,html){
  var row=el('<div class="row" style="margin-top:10px">'+html+"</div>");
  body.insertBefore(row,$(".btnrow",body));
}
function baNote(body,text){body.insertAdjacentHTML("beforeend",'<p class="note">'+esc(text)+"</p>")}
function baCheckLine(id,label,checked){
  return '<label class="checkline shrink" style="flex:0 1 auto"><input type="checkbox" id="'+id+'"'+(checked?" checked":"")+" /> "+esc(label)+"</label>";
}
function baIndentSelect(extra){
  return '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2" selected>2</option><option value="4">4</option><option value="tab">Tab</option>'+(extra||"")+"</select></label>";
}
function baWireCopyDownload(body,file,type){
  /* Copy is the corner button on the output block; this wires Download. */
  var dl=$("#dl",body);
  if(dl)dl.onclick=function(){download(file,$("#out",body).textContent,type)};
}

/* ----- 51. JSON to XML ----- */
BUILDERS["json-xml"]=function(body){
  ioPanel(body,"in",'{"catalog":{"book":[{"@_id":"bk101","title":"XML Guide","price":44.95},{"@_id":"bk102","title":"JSON Guide","price":39.95}]}}',"out",
   '<button class="btn" id="run" type="button">Convert to XML</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .xml</button>');
  baOptions(body,
   '<label class="shrink" style="flex:0 1 auto">Root element <input type="text" id="root" class="mono" value="root" placeholder="root" style="width:130px;display:inline-block" /></label>'+
   baIndentSelect('<option value="none">None (single line)</option>')+
   baCheckLine("decl",'Include XML declaration (<?xml version="1.0" encoding="UTF-8"?>)',true)+
   baCheckLine("attrPrefix",'Treat "@_" keys as attributes (fast-xml-parser style)',false));
  baNote(body,'Attributes use the "@_" prefix (for example "@_id"). Array items repeat the element. Text content uses the "#text" key.');
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    if(!(window.XMLBuilder)){baErr(body,"The fast-xml-parser library is unavailable — reload the page.");return}
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var v=r.value;
    if(v===null||typeof v!=="object"){
      baErr(body,"Top-level value must be an object or an array — a single string, number, boolean, or null cannot be converted to XML.");return;
    }
    if(!Array.isArray(v)&&Object.keys(v).length===0){
      baErr(body,"Top-level object is empty — there is nothing to convert.");return;
    }
    var root=$("#root",body).value;
    if(!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(root)){
      baErr(body,'Invalid root element name — use letters, digits, "_", ".", ":" or "-", starting with a letter or "_".');return;
    }
    var useAttrs=$("#attrPrefix",body).checked;
    var badKey=null,badName=null;
    (function scan(x){
      if(badKey||badName||x===null||typeof x!=="object")return;
      if(Array.isArray(x)){for(var i=0;i<x.length;i++)scan(x[i]);return}
      var keys=Object.keys(x);
      for(var j=0;j<keys.length;j++){
        var k=keys[j];
        if(!useAttrs&&(k.indexOf("@_")===0||k==="#text")){badKey=k;return}
        if(useAttrs&&k.indexOf("@_")===0){
          if(!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(k.slice(2))){badName=k.slice(2);return}
        }else if(k!=="#text"&&!/^[A-Za-z_][A-Za-z0-9_.:-]*$/.test(k)){badName=k;return}
        scan(x[k]);
        if(badKey||badName)return;
      }
    })(v);
    if(badKey){
      baErr(body,'Key "'+badKey+'" looks like an attribute (starts with "@_"). Check "Treat "@_" keys as attributes" to use attributes, or rename the key.');return;
    }
    if(badName){baErr(body,'Could not build XML: Invalid XML name "'+badName+'".');return}
    var wrapped;
    if(Array.isArray(v)){wrapped={};wrapped[root]={item:v}}
    else if(Object.keys(v).length===1)wrapped=v;
    else{wrapped={};wrapped[root]=v}
    var ind=$("#ind",body).value;
    var builder=new window.XMLBuilder({
      ignoreAttributes:false,attributeNamePrefix:"@_",textNodeName:"#text",
      format:ind!=="none",
      indentBy:ind==="tab"?"\t":(ind==="4"?"    ":"  "),
      suppressEmptyNode:true,
      processEntities:false,
      tagValueProcessor:function(tagName,value){
        return typeof value==="string"
          ?value.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
          :value;
      },
      attributeValueProcessor:function(attrName,value){
        return String(value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
          .replace(/'/g,"&apos;").replace(/"/g,"&quot;");
      }
    });
    var xml;
    try{xml=builder.build(wrapped)}
    catch(e){baErr(body,"Could not build XML: "+e.message);return}
    xml=xml.replace(/\n+$/,"");
    if($("#decl",body).checked)xml='<?xml version="1.0" encoding="UTF-8"?>'+(ind==="none"?"":"\n")+xml;
    setOut("out",xml);
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.xml","text/xml");
};

/* ----- 52. XML to JSON ----- */
function baXmlStructureError(text){
  var i=0,n=text.length,depth=0,roots=0;
  function lineCol(pos){
    var upto=text.slice(0,pos);
    return {line:upto.split("\n").length,col:pos-upto.lastIndexOf("\n")};
  }
  while(i<n){
    var lt=text.indexOf("<",i);
    if(lt===-1){
      if(depth===0&&roots>0&&text.slice(i).trim()){
        var p=i+text.slice(i).search(/\S/);var lc=lineCol(p);
        return "Invalid XML: Text is not allowed after the root element. (line "+lc.line+", column "+lc.col+")";
      }
      break;
    }
    if(depth===0&&roots>0&&text.slice(i,lt).trim()){
      var p2=i+text.slice(i,lt).search(/\S/);var lc2=lineCol(p2);
      return "Invalid XML: Text is not allowed after the root element. (line "+lc2.line+", column "+lc2.col+")";
    }
    if(text.slice(lt,lt+4)==="<!--"){
      var ce=text.indexOf("-->",lt+4);if(ce===-1)break;i=ce+3;continue;
    }
    if(text.slice(lt,lt+9)==="<![CDATA["){
      var cd=text.indexOf("]]>",lt+9);if(cd===-1)break;i=cd+3;continue;
    }
    if(text.slice(lt,lt+2)==="<?"){
      var pe=text.indexOf("?>",lt+2);if(pe===-1)break;i=pe+2;continue;
    }
    if(text.slice(lt,lt+2)==="<!"){
      var j=lt+2,brackets=0;
      while(j<n){
        if(text[j]==="[")brackets++;
        else if(text[j]==="]")brackets--;
        else if(text[j]===">"&&brackets<=0){j++;break}
        j++;
      }
      i=j;continue;
    }
    var k=lt+1,quote=null;
    while(k<n){
      var c=text[k];
      if(quote){if(c===quote)quote=null}
      else if(c==='"'||c==="'")quote=c;
      else if(c===">"){k++;break}
      k++;
    }
    var tag=text.slice(lt,k);
    if(tag.slice(0,2)==="</"){depth=Math.max(0,depth-1)}
    else{
      var selfClose=/\/\s*>$/.test(tag);
      if(depth===0){
        roots++;
        if(roots>1){
          var lc3=lineCol(lt);
          return "Invalid XML: Multiple root elements are not allowed. (line "+lc3.line+", column "+lc3.col+")";
        }
      }
      if(!selfClose)depth++;
    }
    i=k;
  }
  return null;
}
BUILDERS["xml-json"]=function(body){
  ioPanel(body,"in",'<catalog>\n  <book id="bk101">\n    <title>XML Guide</title>\n    <price>44.95</price>\n  </book>\n</catalog>',"out",
   '<button class="btn" id="run" type="button">Convert to JSON</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .json</button>');
  baOptions(body,
   baIndentSelect()+
   baCheckLine("attrs",'Keep attributes (as "@_" keys)',true)+
   baCheckLine("textNode",'Keep text content (as "#text" keys when mixed with attributes/children)',true)+
   baCheckLine("parseNums",'Parse numbers and booleans (44.95 → number, "true" → boolean)',true));
  baNote(body,'Repeated elements become arrays. Attributes are "@_" keys and mixed text is "#text". Disable "Parse numbers and booleans" to keep every value a string.');
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter XML first — the input is empty."))return;
    if(!(window.XMLParser&&window.XMLValidator)){baErr(body,"The fast-xml-parser library is unavailable — reload the page.");return}
    var valid=window.XMLValidator.validate(text);
    if(valid&&valid.err){
      baErr(body,"Invalid XML: "+valid.err.msg+" (line "+valid.err.line+", column "+valid.err.col+")");return;
    }
    var structErr=baXmlStructureError(text);
    if(structErr){baErr(body,structErr);return}
    var parseNums=$("#parseNums",body).checked;
    var parser=new window.XMLParser({
      ignoreAttributes:!$("#attrs",body).checked,
      attributeNamePrefix:"@_",textNodeName:"#text",
      parseTagValue:parseNums,parseAttributeValue:parseNums,
      trimValues:true,ignoreDeclaration:true,ignorePiTags:true
    });
    var parsed;
    try{parsed=parser.parse(text)}
    catch(e){baErr(body,"Could not parse XML: "+e.message);return}
    if(!$("#textNode",body).checked){
      (function strip(x){
        if(x===null||typeof x!=="object")return;
        if(Array.isArray(x)){x.forEach(strip);return}
        delete x["#text"];
        Object.keys(x).forEach(function(k){strip(x[k])});
      })(parsed);
    }
    setOut("out",JSON.stringify(parsed,null,baIndent($("#ind",body).value)));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.json","application/json");
};

/* ----- 53. JSON Schema Validator ----- */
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
function baPascal(s){
  var parts=String(s).split(/[^A-Za-z0-9]+/).filter(Boolean);
  var out=parts.map(function(p){return p.charAt(0).toUpperCase()+p.slice(1)}).join("");
  return out||"Field";
}
function baSingular(s){
  return s.length>1&&s.charAt(s.length-1)==="s"?s.slice(0,-1):s;
}
BUILDERS["json-ts"]=function(body){
  ioPanel(body,"in",'{"id":1,"name":"Ada","email":"ada@example.com","active":true,"tags":["admin","dev"],"address":{"city":"Cairo","zip":"11511"},"manager":null}',"out",
   '<button class="btn" id="run" type="button">Generate TypeScript</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .ts</button>');
  baOptions(body,
   '<label class="shrink" style="flex:0 1 auto">Root interface name <input type="text" id="rootName" class="mono" value="Root" placeholder="Root" style="width:130px;display:inline-block" /></label>'+
   baCheckLine("optional","Mark fields that are missing in some objects as optional (?)",true)+
   baCheckLine("export",'Add "export" to interfaces',true)+
   baCheckLine("readonly",'Add "readonly" to properties',false));
  baNote(body,"Lightweight built-in type inference — nested objects become interfaces, array item types are merged, and fields missing in some objects become optional. This is not the TypeScript compiler and the output is not type-checked.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var rootName=$("#rootName",body).value;
    if(!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(rootName)){
      baErr(body,'Invalid interface name — use letters, digits, "_" or "$", starting with a letter, "_" or "$".');return;
    }
    var v=r.value;
    if(v===null||typeof v!=="object"){
      baErr(body,"Top-level value must be an object or an array — a single string, number, boolean, or null has no interface to generate.");return;
    }
    function infer(value,hint){
      if(value===null)return {kind:"prim",types:{null:true}};
      if(Array.isArray(value)){
        var elem=null;
        value.forEach(function(item){elem=merge(elem,infer(item,hint))});
        return {kind:"array",elem:elem};
      }
      if(typeof value==="object"){
        var node={kind:"object",hint:hint,fields:{},order:[],total:1};
        Object.keys(value).forEach(function(k){
          var child=value[k];
          var childHint;
          if(Array.isArray(child))childHint=hint+baPascal(baSingular(k));
          else childHint=hint+baPascal(k);
          node.fields[k]={node:infer(child,childHint),count:1};
          node.order.push(k);
        });
        return node;
      }
      var types={};types[typeof value]=true;
      return {kind:"prim",types:types};
    }
    function merge(a,b){
      if(!a)return b;
      if(!b)return a;
      if(a.kind==="prim"&&b.kind==="prim"){
        Object.keys(b.types).forEach(function(t){a.types[t]=true});
        return a;
      }
      if(a.kind==="array"&&b.kind==="array"){
        a.elem=merge(a.elem,b.elem);
        return a;
      }
      if(a.kind==="object"&&b.kind==="object"){
        a.total+=b.total;
        b.order.forEach(function(k){
          if(a.fields[k]){
            a.fields[k].node=merge(a.fields[k].node,b.fields[k].node);
            a.fields[k].count+=b.fields[k].count;
          }else{
            a.fields[k]={node:b.fields[k].node,count:b.fields[k].count};
            a.order.push(k);
          }
        });
        return a;
      }
      var parts=a.kind==="union"?a.parts:[a];
      var merged=false;
      for(var i=0;i<parts.length;i++){
        var p=parts[i];
        if((p.kind==="prim"&&b.kind==="prim")||(p.kind==="array"&&b.kind==="array")||(p.kind==="object"&&b.kind==="object")){
          parts[i]=merge(p,b);merged=true;break;
        }
      }
      if(!merged)parts.push(b);
      return {kind:"union",parts:parts};
    }
    var rootNode;
    if(Array.isArray(v))rootNode=infer(v,rootName+"Item");
    else rootNode=infer(v,rootName);
    var interfaces=[],usedNames={};
    function assignName(node){
      if(node.name)return node.name;
      var base=node.hint||rootName,name=base,suffix=2;
      while(usedNames[name]&&usedNames[name]!==node){name=base+suffix;suffix++}
      usedNames[name]=node;node.name=name;
      return name;
    }
    function visit(node){
      if(!node)return;
      if(node.kind==="object"){
        if(interfaces.indexOf(node)>-1)return;
        assignName(node);interfaces.push(node);
        node.order.forEach(function(k){visit(node.fields[k].node)});
      }else if(node.kind==="array")visit(node.elem);
      else if(node.kind==="union")node.parts.forEach(visit);
    }
    visit(rootNode);
    var missingSomewhere=false;
    function typeOf(node){
      if(!node)return "unknown";
      if(node.kind==="prim"){
        return ["string","number","boolean","null"].filter(function(t){return node.types[t]}).join(" | ");
      }
      if(node.kind==="array"){
        if(!node.elem)return "unknown[]";
        var inner=typeOf(node.elem);
        var needsParens=node.elem.kind==="union"||
          (node.elem.kind==="prim"&&Object.keys(node.elem.types).length>1);
        return (needsParens?"("+inner+")":inner)+"[]";
      }
      if(node.kind==="object")return assignName(node);
      return node.parts.map(typeOf).join(" | ");
    }
    var exportPrefix=$("#export",body).checked?"export ":"";
    var readonlyPrefix=$("#readonly",body).checked?"readonly ":"";
    var useOptional=$("#optional",body).checked;
    var blocks=interfaces.map(function(node){
      var lines=[exportPrefix+"interface "+assignName(node)+" {"];
      node.order.forEach(function(k){
        var field=node.fields[k];
        var optional=field.count<node.total;
        if(optional)missingSomewhere=true;
        var propName=/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k)?k:JSON.stringify(k);
        lines.push("  "+readonlyPrefix+propName+(optional&&useOptional?"?":"")+": "+typeOf(field.node)+";");
      });
      lines.push("}");
      return lines.join("\n");
    });
    var output;
    if(Array.isArray(v)){
      var alias=exportPrefix+"type "+rootName+" = "+typeOf(rootNode)+";";
      output=blocks.length?blocks.join("\n\n")+"\n\n"+alias:alias;
    }else output=blocks.join("\n\n");
    setOut("out",output+"\n");
    if(missingSomewhere&&!useOptional){
      $("#st",body).innerHTML=statusBox("warn","Some fields are missing in some objects but optional markers are off — the output may be stricter than the data.");
    }else{
      $("#st",body).innerHTML=statusBox("ok","Generated ✓");
    }
  };
  baWireCopyDownload(body,"types.ts","text/plain");
};

/* ----- 55. JSON to TOML ----- */
function baTomlType(x){
  if(x===null)return "null";
  if(Array.isArray(x))return "array";
  if(x instanceof Date)return "date";
  if(typeof x==="object")return "table";
  return typeof x;
}
function baIsRealDateTimeString(s){
  var m=/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/.exec(s);
  if(!m)return false;
  var y=+m[1],mo=+m[2],d=+m[3];
  var dt=new Date(Date.UTC(y,mo-1,d));
  if(dt.getUTCFullYear()!==y||dt.getUTCMonth()!==mo-1||dt.getUTCDate()!==d)return false;
  if(m[4]!==undefined&&(+m[4]>23||+m[5]>59||(m[6]!==undefined&&+m[6]>59)))return false;
  return true;
}
BUILDERS["json-toml"]=function(body){
  ioPanel(body,"in",'{"title":"Example","owner":{"name":"Ada","age":36},"ports":[8000,8001],"debug":true,"tags":["a","b"]}',"out",
   '<button class="btn" id="run" type="button">Convert to TOML</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .toml</button>');
  baOptions(body,
   baCheckLine("dates",'Convert ISO-8601 strings to TOML dates (e.g. "2026-01-02T03:04:05Z" → 2026-01-02T03:04:05Z)',true)+
   baCheckLine("bareKeys","Use bare keys when possible (otherwise quote keys)",true));
  baNote(body,"TOML has no null value and no mixed-type arrays — those inputs are rejected below. Dates are only converted when the checkbox is on; otherwise they stay strings.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    if(!(window.smolToml&&window.smolToml.stringify)){baErr(body,"The smol-toml library is unavailable — reload the page.");return}
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var v=r.value;
    if(v===null||typeof v!=="object"||Array.isArray(v)){
      baErr(body,"Top-level value must be a JSON object — a TOML document is a table of key/value pairs.");return;
    }
    var convertDates=$("#dates",body).checked;
    var dateRe=/^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})?)?$/;
    function convert(x){
      if(typeof x==="string"&&convertDates&&dateRe.test(x)&&baIsRealDateTimeString(x)){
        var date=new window.smolToml.TomlDate(x.replace(" ","T"));
        if(date.getUTCMilliseconds()===0){
          var toISOString=date.toISOString.bind(date);
          date.toISOString=function(){
            return toISOString().replace(/\.000(?=(?:Z|[+-]\d{2}:\d{2})?$)/,"");
          };
        }
        return date;
      }
      if(Array.isArray(x))return x.map(convert);
      if(x!==null&&typeof x==="object"){
        var o={};
        Object.keys(x).forEach(function(k){o[k]=convert(x[k])});
        return o;
      }
      return x;
    }
    var converted=convert(v);
    var problem=null;
    (function scan(x,path){
      if(problem)return;
      if(x===null){
        problem='TOML has no null value — key "'+path+'" is null. Remove it or replace it with a string, number, boolean, array, or table.';
        return;
      }
      if(Array.isArray(x)){
        var types=[];
        x.forEach(function(item){
          var t=baTomlType(item);
          if(types.indexOf(t)===-1)types.push(t);
        });
        if(types.length>1){
          problem='TOML arrays must contain a single type — array at "'+path+'" mixes '+types[0]+" and "+types[1]+".";
          return;
        }
        x.forEach(function(item,i){scan(item,path+"["+i+"]")});
        return;
      }
      if(x!==null&&typeof x==="object"&&!(x instanceof Date)){
        Object.keys(x).forEach(function(k){scan(x[k],path?path+"."+k:k)});
      }
    })(converted,"");
    if(problem){baErr(body,problem);return}
    var out;
    try{out=window.smolToml.stringify(converted)}
    catch(e){baErr(body,"Could not convert to TOML: "+e.message);return}
    out=out.replace(/\n$/,"");
    if(!$("#bareKeys",body).checked){
      out=out.split("\n").map(function(line){
        var header=/^(\[\[?)([^\]]+)(\]\]?)$/.exec(line);
        if(header){
          var parts=header[2].split(".").map(function(part){
            part=part.trim();
            return /^[A-Za-z0-9_-]+$/.test(part)?JSON.stringify(part):part;
          });
          return header[1]+parts.join(".")+header[3];
        }
        return line.replace(/^([A-Za-z0-9_-]+)(\s*=)/,function(m,key,eq){
          return JSON.stringify(key)+eq;
        });
      }).join("\n");
    }
    setOut("out",out);
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.toml","text/plain");
};

/* ----- 56. TOML to JSON ----- */
BUILDERS["toml-json"]=function(body){
  ioPanel(body,"in",'title = "Example"\nports = [ 8000, 8001 ]\ndebug = true\n\n[owner]\nname = "Ada"\nage = 36',"out",
   '<button class="btn" id="run" type="button">Convert to JSON</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .json</button>');
  baOptions(body,
   baIndentSelect()+
   baCheckLine("dates",'Output TOML dates as ISO-8601 strings (otherwise as "YYYY-MM-DD…" strings)',true));
  baNote(body,"TOML dates become ISO-8601 strings in JSON. Duplicate keys and invalid TOML are rejected with the line number from the parser.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter TOML first — the input is empty."))return;
    if(!(window.smolToml&&window.smolToml.parse)){baErr(body,"The smol-toml library is unavailable — reload the page.");return}
    var parsed;
    try{parsed=window.smolToml.parse(text)}
    catch(e){baErr(body,"Invalid TOML: "+e.message);return}
    var isoDates=$("#dates",body).checked;
    function pad(n,width){return String(n).padStart(width||2,"0")}
    function formatDate(d){
      var isDate=typeof d.isDate==="function"&&d.isDate();
      var isTime=typeof d.isTime==="function"&&d.isTime();
      var ymd=pad(d.getUTCFullYear(),4)+"-"+pad(d.getUTCMonth()+1)+"-"+pad(d.getUTCDate());
      var hms=pad(d.getUTCHours())+":"+pad(d.getUTCMinutes())+":"+pad(d.getUTCSeconds());
      if(isoDates){
        if(isTime)return hms+"."+pad(d.getUTCMilliseconds(),3);
        return Date.prototype.toISOString.call(d);
      }
      if(isDate)return ymd;
      if(isTime)return hms;
      return ymd+"T"+hms;
    }
    var problem=null;
    function convert(x,path){
      if(problem)return null;
      if(x instanceof Date)return formatDate(x);
      if(typeof x==="number"&&!isFinite(x)){
        problem='TOML value at "'+path+'" is inf or nan, which JSON cannot represent.';
        return null;
      }
      if(Array.isArray(x))return x.map(function(item,i){return convert(item,path+"["+i+"]")});
      if(x!==null&&typeof x==="object"){
        var o={};
        Object.keys(x).forEach(function(k){o[k]=convert(x[k],path?path+"."+k:k)});
        return o;
      }
      return x;
    }
    var converted=convert(parsed,"");
    if(problem){baErr(body,problem);return}
    setOut("out",JSON.stringify(converted,null,baIndent($("#ind",body).value)));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
  };
  baWireCopyDownload(body,"output.json","application/json");
};

/* ----- shared SQL generation (tools 57-58) ----- */
function baSqlOptions(body,extraChecks){
  baOptions(body,
   '<label class="shrink" style="flex:0 1 auto">Table name <input type="text" id="table" class="mono" value="users" placeholder="users" style="width:130px;display:inline-block" /></label>'+
   '<label class="shrink" style="flex:0 1 auto">Dialect <select id="dialect" style="width:auto;display:inline-block"><option value="generic" selected>Generic</option><option value="mysql">MySQL</option><option value="postgresql">PostgreSQL</option><option value="sqlite">SQLite</option></select></label>'+
   (extraChecks||"")+
   baCheckLine("create","Include CREATE TABLE statement",true)+
   baCheckLine("multi","One multi-row INSERT (otherwise one INSERT per row)",true));
}
function baSqlGenerate(table,dialect,columns,types,rows,includeCreate,multi){
  var q=dialect==="mysql"?"`":'"';
  function ident(name){return q+name+q}
  var statements=[];
  if(includeCreate){
    statements.push("CREATE TABLE "+ident(table)+" (\n"+
      columns.map(function(c,i){return "  "+ident(c)+" "+types[i]}).join(",\n")+"\n);");
  }
  var colList="("+columns.map(ident).join(", ")+")";
  if(multi){
    statements.push("INSERT INTO "+table+" "+colList+" VALUES\n"+
      rows.map(function(row){return "  ("+row.join(", ")+")"}).join(",\n")+";");
  }else{
    statements.push(rows.map(function(row){
      return "INSERT INTO "+table+" "+colList+" VALUES ("+row.join(", ")+");";
    }).join("\n"));
  }
  return statements.join("\n\n")+"\n";
}
function baValidTableName(body){
  var table=$("#table",body).value;
  if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(table)||table.length>64){
    baErr(body,'Invalid table name — use letters, digits, and "_", starting with a letter or "_", up to 64 characters.');
    return null;
  }
  return table;
}
function baSqlString(s){return "'"+String(s).replace(/'/g,"''")+"'"}

/* ----- 57. JSON to SQL ----- */
BUILDERS["json-sql"]=function(body){
  ioPanel(body,"in",'[{"id":1,"name":"Ada","age":36,"active":true},{"id":2,"name":"Bob","age":28,"active":false}]',"out",
   '<button class="btn" id="run" type="button">Convert to SQL</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .sql</button>');
  baSqlOptions(body);
  baNote(body,"Strings are escaped by doubling single quotes. Nested objects and arrays are stored as JSON text. Nothing is executed — the output is SQL text for you to run.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter JSON first — the input is empty."))return;
    var r=parseJsonErr(text);
    if(!r.ok){baErr(body,baJsonMsg("Invalid JSON: ",r));return}
    var table=baValidTableName(body);
    if(table===null)return;
    var v=r.value,rows;
    if(Array.isArray(v)){
      if(v.length===0){baErr(body,"The JSON array is empty — there are no rows to convert.");return}
      rows=v;
    }else if(v!==null&&typeof v==="object")rows=[v];
    else{
      baErr(body,"Top-level value must be an object or an array of objects — a single string, number, boolean, or null cannot become a table row.");return;
    }
    if(rows.length>10000){baErr(body,"Too many rows — the maximum is 10,000 rows per conversion.");return}
    for(var i=0;i<rows.length;i++){
      if(rows[i]===null||typeof rows[i]!=="object"||Array.isArray(rows[i])){
        baErr(body,"Row "+(i+1)+" is not an object — every array item must be an object with the same kind of fields.");return;
      }
      if(Object.keys(rows[i]).length===0){
        baErr(body,"Row "+(i+1)+" is an empty object — there are no columns to convert.");return;
      }
    }
    var columns=[];
    rows.forEach(function(row){
      Object.keys(row).forEach(function(k){if(columns.indexOf(k)===-1)columns.push(k)});
    });
    for(var c=0;c<columns.length;c++){
      if(!/^[A-Za-z_][A-Za-z0-9_]*$/.test(columns[c])){
        baErr(body,'Key "'+columns[c]+'" is not a valid column name — use letters, digits, and "_", starting with a letter or "_".');return;
      }
    }
    if(columns.length>64){baErr(body,"Too many columns — the maximum is 64.");return}
    var nonFinite=null;
    (function scan(x,path){
      if(nonFinite)return;
      if(typeof x==="number"&&!isFinite(x)){nonFinite=path;return}
      if(Array.isArray(x)){x.forEach(function(item,j){scan(item,path?path+"."+j:String(j))});return}
      if(x!==null&&typeof x==="object"){
        Object.keys(x).forEach(function(k){scan(x[k],path?path+"."+k:k)});
      }
    })(rows,"");
    if(nonFinite){
      baErr(body,'Number at "'+nonFinite+'" is too large to represent (Infinity) — JSON numbers must be finite.');return;
    }
    var types=columns.map(function(col){
      var seen={};
      rows.forEach(function(row){
        var val=row[col];
        if(val===null||val===undefined)return;
        if(typeof val==="number")seen[Number.isInteger(val)?"integer":"real"]=true;
        else if(typeof val==="boolean")seen.boolean=true;
        else seen.text=true;
      });
      var kinds=Object.keys(seen);
      if(kinds.length===1&&kinds[0]==="integer")return "INTEGER";
      if(kinds.length&&kinds.every(function(k){return k==="integer"||k==="real"}))return "REAL";
      if(kinds.length===1&&kinds[0]==="boolean")return "BOOLEAN";
      return "TEXT";
    });
    function render(val){
      if(val===null||val===undefined)return "NULL";
      if(typeof val==="boolean")return val?"TRUE":"FALSE";
      if(typeof val==="number")return JSON.stringify(val);
      if(typeof val==="string")return baSqlString(val);
      return baSqlString(JSON.stringify(val));
    }
    var rendered=rows.map(function(row){
      return columns.map(function(col){return render(row[col])});
    });
    setOut("out",baSqlGenerate(table,$("#dialect",body).value,columns,types,rendered,
      $("#create",body).checked,$("#multi",body).checked));
    $("#st",body).innerHTML=statusBox("ok","Converted ✓ — "+rows.length+" row(s), "+columns.length+" column(s).");
  };
  baWireCopyDownload(body,"output.sql","text/plain");
};

/* ----- 58. CSV to SQL ----- */
function baCsvUnclosedQuoteRow(text){
  var inQ=false,line=1,quoteLine=1;
  for(var i=0;i<text.length;i++){
    var c=text[i];
    if(c==="\n"&&!inQ)line++;
    else if(c==='"'){
      if(inQ){
        if(text[i+1]==='"')i++;
        else inQ=false;
      }else{inQ=true;quoteLine=line}
    }else if(c==="\n"&&inQ)line++;
  }
  return inQ?quoteLine:null;
}
BUILDERS["csv-sql"]=function(body){
  ioPanel(body,"in","id,name,age,active\n1,Ada,36,true\n2,Bob,28,false","out",
   '<button class="btn" id="run" type="button">Convert to SQL</button>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .sql</button>');
  baSqlOptions(body,
   baCheckLine("header","First row is a header",true)+
   baCheckLine("infer","Infer column types from values (otherwise all columns are TEXT)",true));
  baNote(body,"Header names become column names (spaces and invalid characters are replaced — see the result). Empty cells become NULL. Strings are escaped by doubling single quotes. Nothing is executed.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter CSV first — the input is empty."))return;
    var table=baValidTableName(body);
    if(table===null)return;
    var unclosed=baCsvUnclosedQuoteRow(text);
    if(unclosed!==null){
      baErr(body,"Unclosed quote in the CSV — check row "+unclosed+".");return;
    }
    var rows=parseCSV(text);
    if(!rows.length){baErr(body,"No rows found — the CSV is empty.");return}
    var useHeader=$("#header",body).checked;
    var headerRow,dataRows;
    if(useHeader){
      headerRow=rows[0];dataRows=rows.slice(1);
      if(!dataRows.length){baErr(body,"The CSV contains headers but no data rows.");return}
    }else{
      headerRow=rows[0].map(function(_,i){return "col"+(i+1)});
      dataRows=rows;
    }
    if(headerRow.length>64){baErr(body,"Too many columns — the maximum is 64.");return}
    if(dataRows.length>10000){baErr(body,"Too many rows — the maximum is 10,000 rows per conversion.");return}
    for(var i=0;i<dataRows.length;i++){
      if(dataRows[i].length!==headerRow.length){
        baErr(body,"Row "+(i+1)+" has "+dataRows[i].length+" field(s) but the header has "+headerRow.length+" — every row must have the same number of fields.");return;
      }
    }
    var renames=[],used={};
    var columns=headerRow.map(function(original,index){
      var name;
      if(useHeader){
        name=original.trim().replace(/[^A-Za-z0-9_]+/g,"_").replace(/^\d+/,"").replace(/_+$/,"");
        if(!name||!/^[A-Za-z_]/.test(name))name="col"+(index+1);
      }else name=original;
      var base=name,suffix=2;
      while(used[name]){name=base+"_"+suffix;suffix++}
      used[name]=true;
      if(useHeader&&name!==original)renames.push('"'+original+'" → "'+name+'"');
      return name;
    });
    var infer=$("#infer",body).checked;
    var types=columns.map(function(_,col){
      if(!infer)return "TEXT";
      var values=dataRows.map(function(row){return row[col]}).filter(function(x){return x!==""});
      if(!values.length)return "TEXT";
      if(values.every(function(x){return /^-?\d+$/.test(x)}))return "INTEGER";
      if(values.every(function(x){return /^-?(\d+\.\d*|\.\d+|\d+)([eE][+-]?\d+)?$/.test(x)}))return "REAL";
      if(values.every(function(x){return /^(true|false)$/i.test(x)}))return "BOOLEAN";
      return "TEXT";
    });
    var rendered=dataRows.map(function(row){
      return row.map(function(cell,col){
        if(cell==="")return "NULL";
        if(types[col]==="INTEGER"||types[col]==="REAL")return cell;
        if(types[col]==="BOOLEAN")return /^true$/i.test(cell)?"TRUE":"FALSE";
        return baSqlString(cell);
      });
    });
    setOut("out",baSqlGenerate(table,$("#dialect",body).value,columns,types,rendered,
      $("#create",body).checked,$("#multi",body).checked));
    var summary="Converted ✓ — "+dataRows.length+" row(s), "+columns.length+" column(s).";
    if(renames.length){
      $("#st",body).innerHTML=statusBox("warn",summary+" Headers renamed: "+renames.join(", "));
    }else{
      $("#st",body).innerHTML=statusBox("ok",summary);
    }
  };
  baWireCopyDownload(body,"output.sql","text/plain");
};

/* ----- 59. SQL Minifier ----- */
var BA_SQL_KEYWORDS={};
("SELECT FROM WHERE GROUP BY ORDER HAVING LIMIT OFFSET JOIN LEFT RIGHT INNER OUTER FULL CROSS ON USING UNION ALL DISTINCT AS AND OR NOT IN IS NULL LIKE BETWEEN EXISTS CASE WHEN THEN ELSE END INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE DROP ALTER ADD PRIMARY KEY FOREIGN REFERENCES INDEX ASC DESC")
 .split(" ").forEach(function(k){BA_SQL_KEYWORDS[k]=true});
function baSqlMinify(src,removeComments,uppercase){
  var out="",pendingSpace=false,i=0,n=src.length;
  function lineAt(pos){return src.slice(0,pos).split("\n").length}
  function emit(text){
    if(!text)return;
    if(pendingSpace&&out){
      var prev=out.charAt(out.length-1),next=text.charAt(0);
      if(prev!=="\n"&&prev!=="("&&",);".indexOf(next)===-1)out+=" ";
    }
    pendingSpace=false;
    out+=text;
  }
  while(i<n){
    var c=src[i];
    if(c===" "||c==="\t"||c==="\n"||c==="\r"||c==="\f"||c==="\v"){
      pendingSpace=true;i++;continue;
    }
    if(c==="'"||c==='"'||c==="`"){
      var start=i;i++;
      var closed=false;
      while(i<n){
        if(src[i]===c){
          if(src[i+1]===c){i+=2;continue}
          i++;closed=true;break;
        }
        i++;
      }
      if(!closed){
        if(c==="'")return {error:"Unterminated string literal — a single-quoted string starting at line "+lineAt(start)+" is never closed."};
        return {error:"Unterminated quoted identifier — a "+(c==='"'?"double-quoted":"backtick-quoted")+" identifier starting at line "+lineAt(start)+" is never closed."};
      }
      emit(src.slice(start,i));
      continue;
    }
    if(c==="-"&&src[i+1]==="-"&&(i+2>=n||/\s/.test(src[i+2]))||c==="#"){
      var eol=src.indexOf("\n",i);
      if(eol===-1)eol=n;
      if(removeComments)pendingSpace=true;
      else{
        emit(src.slice(i,eol));
        if(eol<n){out+="\n";pendingSpace=false}
      }
      i=eol;
      continue;
    }
    if(c==="/"&&src[i+1]==="*"){
      var startComment=i;
      var endComment=src.indexOf("*/",i+2);
      if(endComment===-1){
        return {error:"Unterminated block comment — a /* comment starting at line "+lineAt(startComment)+" is never closed."};
      }
      if(removeComments)pendingSpace=true;
      else emit(src.slice(i,endComment+2));
      i=endComment+2;
      continue;
    }
    if(/[A-Za-z_]/.test(c)){
      var wordStart=i;
      while(i<n&&/[A-Za-z0-9_$]/.test(src[i]))i++;
      var word=src.slice(wordStart,i);
      if(uppercase&&BA_SQL_KEYWORDS[word.toUpperCase()])word=word.toUpperCase();
      emit(word);
      continue;
    }
    emit(c);
    i++;
  }
  return {out:out.trim()};
}
BUILDERS["sql-minify"]=function(body){
  ioPanel(body,"in","SELECT  id,  name\nFROM    users\n-- active only\nWHERE   active = 1   AND   age > 18;","out",
   '<button class="btn" id="run" type="button">Minify SQL</button>'+
   '');
  baOptions(body,
   baCheckLine("comments","Remove comments",true)+
   baCheckLine("upper","Uppercase keywords (SELECT, FROM, WHERE, …)",false));
  baNote(body,"Lightweight built-in minifier — it collapses whitespace and (optionally) removes comments; it does not parse or reformat SQL like sql-formatter. String literals are never changed.");
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!baCheck(body,text,"Enter SQL first — the input is empty."))return;
    var result=baSqlMinify(text,$("#comments",body).checked,$("#upper",body).checked);
    if(result.error){baErr(body,result.error);return}
    setOut("out",result.out);
    var saved=Math.max(0,Math.round((1-result.out.length/text.length)*100));
    var summary="Minified: from "+text.length+" to "+result.out.length+" characters (saved "+saved+"%)";
    if(!$("#comments",body).checked&&result.out.indexOf("\n")>-1){
      $("#st",body).innerHTML=statusBox("warn",summary+" — line comments were kept, so the output still has line breaks.");
    }else{
      $("#st",body).innerHTML=statusBox("ok",summary);
    }
  };
};

/* ----- 60. API Response Formatter ----- */
BUILDERS["api-response-format"]=function(body){
  var example="HTTP/1.1 200 OK\nContent-Type: application/json; charset=utf-8\nX-Request-Id: abc-123\nCache-Control: no-cache\n\n{\"id\":1,\"name\":\"Ada\",\"tags\":[\"admin\",\"dev\"]}";
  body.innerHTML=
   '<label class="flabel">Raw HTTP response (paste status line, headers, blank line, then body) — or paste a bare JSON body</label>'+
   '<textarea id="in" spellcheck="false">'+esc(example)+"</textarea>"+
   '<div class="btnrow"><button class="btn" id="run" type="button">Format response</button>'+
   '<button class="btn secondary" id="cpBody" type="button">Copy body</button>'+
   '<button class="btn secondary" id="cpAll" type="button">Copy all</button></div>'+
   '<div id="st"></div><div id="result"></div>';
  baOptions(body,baIndentSelect());
  baNote(body,"Lightweight built-in formatter — the JSON body is pretty-printed with the same built-in formatter as the JSON Formatter tool (not Prettier). Chunked transfer-encoding and gzip bodies are not decoded.");
  var lastAll="";
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    $("#result",body).innerHTML="";
    lastAll="";
  }
  $("#cpBody",body).onclick=function(e){
    var out=$("#out",body);
    copyText(out?out.textContent:"",e.target);
  };
  $("#cpAll",body).onclick=function(e){copyText(lastAll,e.target)};
  $("#run",body).onclick=function(){
    var text=$("#in",body).value;
    if(!text.trim()){fail("Enter a response first — the input is empty.");return}
    if(text.length>1000000){fail("Input is too large — the maximum is 1,000,000 characters.");return}
    var normalized=text.replace(/\r\n/g,"\n").replace(/\r/g,"\n");
    var lines=normalized.split("\n");
    var statusMatch=/^(HTTP\/\d(?:\.\d)?) (\d{3})(?: (.*))?$/.exec(lines[0]);
    var indent=baIndent($("#ind",body).value);
    var headers=[],bodyText="",statusCode=null,version="",reason="",noBlankLine=false;
    if(statusMatch){
      version=statusMatch[1];
      statusCode=parseInt(statusMatch[2],10);
      reason=(statusMatch[3]||"").trim();
      if(statusCode<100||statusCode>599){
        fail('Invalid status code "'+statusMatch[2]+'" — HTTP status codes are 100–599.');return;
      }
      var i=1,foundBlank=false;
      for(;i<lines.length;i++){
        var line=lines[i];
        if(line===""){foundBlank=true;i++;break}
        if(/^[ \t]/.test(line)){
          if(!headers.length){
            fail("Malformed header on line "+(i+1)+" — a continuation line has no header above it.");return;
          }
          headers[headers.length-1].value+=" "+line.trim();
          continue;
        }
        var hm=/^([^:]+):\s*(.*)$/.exec(line);
        if(!hm){
          fail('Malformed header on line '+(i+1)+': "'+line+'" — headers must look like "Name: value".');return;
        }
        headers.push({name:hm[1].trim(),value:hm[2].trim()});
      }
      if(foundBlank)bodyText=lines.slice(i).join("\n");
      else{noBlankLine=true;bodyText=""}
    }else{
      bodyText=normalized;
    }
    var bodyBytes=new TextEncoder().encode(bodyText).length;
    var contentType=null,contentLength=null;
    headers.forEach(function(h){
      var lower=h.name.toLowerCase();
      if(lower==="content-type"&&contentType===null)contentType=h.value.split(";")[0].trim().toLowerCase();
      if(lower==="content-length"&&/^\d+$/.test(h.value.trim()))contentLength=parseInt(h.value.trim(),10);
    });
    var formattedBody,note=null;
    if(bodyText===""){
      formattedBody="(empty body)";
    }else if(!statusMatch||contentType==="application/json"){
      var r=parseJsonErr(bodyText);
      if(!r.ok){
        if(statusMatch)fail(baJsonMsg("Body is not valid JSON although Content-Type says application/json: ",r));
        else fail(baJsonMsg("Invalid JSON: ",r));
        return;
      }
      formattedBody=JSON.stringify(r.value,null,indent);
    }else if(contentType){
      formattedBody=bodyText;
      note="Body is "+contentType+" — shown as-is, not formatted.";
    }else{
      var sniff=parseJsonErr(bodyText);
      if(sniff.ok)formattedBody=JSON.stringify(sniff.value,null,indent);
      else{
        formattedBody=bodyText;
        note="No Content-Type header — body shown as-is (not valid JSON).";
      }
    }
    var labels={200:"OK",201:"Created",204:"No Content",301:"Moved Permanently",302:"Found",304:"Not Modified",400:"Bad Request",401:"Unauthorized",403:"Forbidden",404:"Not Found",405:"Method Not Allowed",409:"Conflict",422:"Unprocessable Entity",429:"Too Many Requests",500:"Internal Server Error",502:"Bad Gateway",503:"Service Unavailable",504:"Gateway Timeout"};
    var resultHtml="";
    if(statusMatch){
      var displayReason=reason||labels[statusCode]||"";
      resultHtml+='<p id="statusLine"><strong>Status: '+statusCode+(displayReason?" "+esc(displayReason):"")+" ("+esc(version)+")</strong></p>";
      if(headers.length){
        resultHtml+='<table class="data"><tr><th>Name</th><th>Value</th></tr>'+
          headers.map(function(h){
            return "<tr><td>"+esc(h.name)+'</td><td class="mono">'+esc(h.value)+"</td></tr>";
          }).join("")+"</table>";
      }
      lastAll=lines[0]+"\n"+headers.map(function(h){return h.name+": "+h.value}).join("\n")+
        (headers.length?"\n":"")+"\n"+formattedBody;
    }else{
      resultHtml+='<p class="note">No status line or headers found — the input was treated as a bare JSON body.</p>';
      lastAll=formattedBody;
    }
    resultHtml+=outPre("out");
    $("#result",body).innerHTML=resultHtml;
    setOut("out",formattedBody);
    if(noBlankLine){
      $("#st",body).innerHTML=statusBox("warn","Formatted with a warning — no blank line separates the headers from the body, so the body may be incomplete.");
    }else if(contentLength!==null&&contentLength!==bodyBytes){
      $("#st",body).innerHTML=statusBox("warn","Formatted — warning: Content-Length says "+contentLength+" byte(s) but the pasted body is "+bodyBytes+" byte(s).");
    }else if(note){
      $("#st",body).innerHTML=statusBox("ok",note);
    }else if(statusMatch){
      $("#st",body).innerHTML=statusBox("ok","Formatted ✓ — status "+statusCode+", "+headers.length+" header(s), body "+bodyBytes+" bytes.");
    }else{
      $("#st",body).innerHTML=statusBox("ok","Formatted ✓ — bare JSON body, "+bodyBytes+" bytes.");
    }
  };
};

/* ---------- Wave 2 Batch C: encoding / web / generators (tools 61-70) ---------- */

/* ----- 61. Case Converter ----- */
BUILDERS["case-converter"]=function(body){
  body.innerHTML='<label class="flabel">Text</label>'+
  '<textarea id="in" spellcheck="false" style="min-height:90px" placeholder="hello world — or paste any text"></textarea>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Convert</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy all</button></div>'+
  '<div id="st"></div><div id="tbl"></div>'+
  '<p class="note">Only A–Z, a–z, and 0–9 are treated as word characters — other characters act as separators.</p>';
  var last=null;
  function cap(w){return w.charAt(0).toUpperCase()+w.slice(1)}
  function convert(){
    var s=$("#in",body).value;
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);$("#tbl",body).innerHTML="";last=null}
    if(!s.trim()){fail("Enter some text first — there is nothing to convert.");return}
    if(s.length>100000){fail("The text is too long — the limit is 100,000 characters.");return}
    if(!/[A-Za-z0-9]/.test(s)){fail("The text contains no letters or digits — nothing to convert.");return}
    var t=s.replace(/[^A-Za-z0-9]+/g," ");
    t=t.replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2");
    t=t.replace(/([a-z0-9])([A-Z])/g,"$1 $2");
    var words=t.split(" ").filter(function(w){return w.length}).map(function(w){return w.toLowerCase()});
    if(!words.length){fail("The text contains no letters or digits — nothing to convert.");return}
    var rows=[
      ["lowercase",words.join(" ")],
      ["UPPERCASE",words.join(" ").toUpperCase()],
      ["Title Case",words.map(cap).join(" ")],
      ["Sentence case",words.map(function(w,i){return i===0?cap(w):w}).join(" ")],
      ["camelCase",words.map(function(w,i){return i===0?w:cap(w)}).join("")],
      ["PascalCase",words.map(cap).join("")],
      ["snake_case",words.join("_")],
      ["kebab-case",words.join("-")],
      ["CONSTANT_CASE",words.join("_").toUpperCase()],
      ["dot.case",words.join(".")]
    ];
    last=rows;
    $("#st",body).innerHTML="";
    var html='<table class="data" id="cases"><thead><tr><th>Case</th><th>Result</th><th>Copy</th></tr></thead><tbody>';
    rows.forEach(function(r,i){
      html+='<tr><td>'+esc(r[0])+'</td><td class="mono">'+esc(r[1])+'</td>'+
      '<td><button class="btn secondary" type="button" data-copy="'+i+'" aria-label="Copy '+esc(r[0])+' result" style="padding:4px 12px;min-height:2.75rem">Copy</button></td></tr>';
    });
    html+='</tbody></table>';
    $("#tbl",body).innerHTML=html;
    Array.prototype.forEach.call($("#tbl",body).querySelectorAll("[data-copy]"),function(btn){
      btn.onclick=function(){copyText(rows[Number(btn.getAttribute("data-copy"))][1],btn)};
    });
  }
  $("#run",body).onclick=convert;
  $("#cp",body).onclick=function(e){
    if(!last){convert();if(!last)return}
    copyText(last.map(function(r){return r[0]+": "+r[1]}).join("\n"),e.target);
  };
};

/* ----- 62. Slug Generator ----- */
BUILDERS["slug-generator"]=function(body){
  body.innerHTML='<label class="flabel">Title or text</label>'+
  '<input type="text" class="mono" id="in" placeholder="My Awesome Blog Post!" />'+
  '<div class="row"><div><label class="flabel">Separator</label>'+
  '<select id="sep"><option value="-">Hyphen (-)</option><option value="_">Underscore (_)</option></select></div>'+
  '<div><label class="flabel">Max length</label><input type="number" id="maxlen" value="80" min="10" max="200" /></div>'+
  '<div class="shrink"><label class="checkline"><input type="checkbox" id="lower" checked /> Lowercase</label></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate slug</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out")+'<p class="note" id="len"></p>';
  var MAP={"ß":"ss","æ":"ae","Æ":"ae","ø":"o","Ø":"o","đ":"d","Đ":"d","ł":"l","Ł":"l","þ":"th","Þ":"th","ð":"d","Ð":"d","œ":"oe","Œ":"oe"};
  /* Basic Arabic transliteration (letter-by-letter; short vowels are
     usually unwritten in Arabic, so this is approximate). */
  var AR={"ا":"a","أ":"a","إ":"i","آ":"a","ب":"b","پ":"p","ت":"t","ث":"th","ج":"j","چ":"ch",
  "ح":"h","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d",
  "ط":"t","ظ":"z","ع":"a","غ":"gh","ف":"f","ڤ":"v","ق":"q","ك":"k","گ":"g","ل":"l",
  "م":"m","ن":"n","ه":"h","ة":"a","و":"w","ؤ":"w","ي":"y","ى":"a","ئ":"y","ء":"",
  "٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9"};
  var CYR={"а":"a","б":"b","в":"v","г":"g","ґ":"g","д":"d","е":"e","ё":"yo","є":"ye","ж":"zh","з":"z","и":"i","і":"i","ї":"yi","й":"y","к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f","х":"kh","ц":"ts","ч":"ch","ш":"sh","щ":"shch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya","ѓ":"gj","ќ":"kj","џ":"dz","ѕ":"dz","љ":"lj","њ":"nj","ћ":"c","ђ":"dj","џ":"dz"};
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","");$("#len",body).textContent=""}
  $("#run",body).onclick=function(){
    var s=$("#in",body).value;
    if(!s.trim()){fail("Enter a title first — a slug cannot be generated from empty input.");return}
    var sep=$("#sep",body).value, lower=$("#lower",body).checked;
    var maxlen=parseFloat($("#maxlen",body).value);
    if(isNaN(maxlen))maxlen=80;
    maxlen=Math.min(200,Math.max(10,Math.floor(maxlen)));
    var hasCjk=/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(s);
    var t=s.replace(/[ßæÆøØđĐłŁþÞðÐœŒ]/g,function(c){return MAP[c]});
    t=t.replace(/[\u0600-\u06ff]/g,function(c){return AR[c]!==undefined?AR[c]:""});
    t=t.replace(/[\u0400-\u04ff]/g,function(c){var l=c.toLowerCase();return CYR[l]!==undefined?CYR[l]:""});
    t=t.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
    if(lower)t=t.toLowerCase();
    t=t.replace(lower?/[^a-z0-9]+/g:/[^A-Za-z0-9]+/g,sep);
    var escSep=sep==="-"?"\\-":"_";
    t=t.replace(new RegExp("^"+escSep+"+|"+escSep+"+$","g"),"");
    if(t.length>maxlen){
      t=t.slice(0,maxlen).replace(new RegExp(escSep+"+$"),"");
    }
    if(!t){fail(hasCjk
      ?"Could not build a slug: Chinese, Japanese, and Korean characters are not transliterated by this tool yet (Arabic and accented Latin are). Enter Latin letters or digits instead."
      :"The text contains no letters or digits this tool can transliterate (Latin, Arabic, and Cyrillic are supported).");return}
    $("#st",body).innerHTML=hasCjk
      ?statusBox("warn","Slug generated, but Chinese/Japanese/Korean characters were dropped \u2014 this tool does not transliterate them yet.")
      :"";
    setOut("out",t);
    $("#len",body).textContent="Length: "+t.length+" characters";
  };
};

/* ----- 63. URL Encoder / Decoder ----- */
BUILDERS["url-encoder"]=function(body){
  ioPanel(body,"in","https://example.com/search?q=hello world&lang=en","out",
   '<label class="shrink" style="flex:1 1 200px;min-width:0">Mode <select id="mode" style="width:100%;display:block;max-width:100%">'+
   '<option value="component">Encode component (encodeURIComponent)</option>'+
   '<option value="full">Encode full URL (encodeURI)</option>'+
   '<option value="form">Encode form data (application/x-www-form-urlencoded)</option></select></label>'+
   '<button class="btn" id="enc" type="button">Encode</button>'+
   '<button class="btn" id="dec" type="button">Decode</button>'+
   ''+
   '<button class="btn secondary" id="swap" type="button">Swap</button>');
  body.insertAdjacentHTML("beforeend",'<p class="note">Encoding uses the browser\'s built-in encodeURIComponent / encodeURI — the same rules as JavaScript.</p>');
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
  function input(action){
    var s=$("#in",body).value;
    if(!s.trim()){fail(action==="encode"?"Enter text first — there is nothing to encode.":"Enter text first — there is nothing to decode.");return null}
    if(s.length>100000){fail("The text is too long — the limit is 100,000 characters.");return null}
    return s;
  }
  $("#enc",body).onclick=function(){
    var s=input("encode"); if(s===null)return;
    var mode=$("#mode",body).value, out;
    try{
      if(mode==="full")out=encodeURI(s);
      else if(mode==="form")out=encodeURIComponent(s).replace(/%20/g,"+");
      else out=encodeURIComponent(s);
    }catch(e){fail("Invalid percent-encoding — the input contains a malformed % sequence (URI malformed).");return}
    $("#st",body).innerHTML=statusBox("ok","Encoded ✓");
    setOut("out",out);
  };
  $("#dec",body).onclick=function(){
    var s=input("decode"); if(s===null)return;
    var mode=$("#mode",body).value;
    try{
      var out=decodeURIComponent(mode==="form"?s.replace(/\+/g," "):s);
      $("#st",body).innerHTML=statusBox("ok","Decoded ✓");
      setOut("out",out);
    }catch(e){
      fail("Invalid percent-encoding — the input contains a malformed % sequence (URI malformed).");
    }
  };
  $("#swap",body).onclick=function(){
    var out=$("#out",body).textContent;
    if(!out)return;
    $("#in",body).value=out;
    setOut("out","");
    $("#st",body).innerHTML="";
  };
};

/* ----- 64. cURL Converter ----- */
BUILDERS["curl-converter"]=function(body){
  var ph='curl -X POST https://api.example.com/users -H "Content-Type: application/json" -d \'{"name":"Sara"}\'';
  body.innerHTML='<label class="flabel">cURL command</label>'+
  '<textarea id="in" spellcheck="false" style="min-height:110px" placeholder="'+esc(ph)+'"></textarea>'+
  '<div class="row"><div><label class="flabel">Output language</label>'+
  '<select id="lang"><option value="js">JavaScript (fetch)</option><option value="py">Python (requests)</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Convert</button></div>'+
  '</div>'+
  '<div id="st"></div><div id="warn"></div>'+outPre("out")+
  '<p class="note">Conversion runs entirely in your browser. Only common curl flags are supported — see the warnings above for anything that was skipped. '+
  'Basic auth from -u is emitted as an Authorization header in both languages. The Python output is a starting point — check string escaping for exotic characters.</p>';
  var lastParsed=null;

  function tokenize(src){
    var s=src.replace(/\\\r?\n/g," ");
    var tokens=[],warnings=[],cur=null,i=0,c;
    function push(){if(cur!==null){tokens.push(cur);cur=null}}
    while(i<s.length){
      c=s[i];
      if(c===" "||c==="\t"||c==="\n"||c==="\r"){push();i++;continue}
      if(cur===null)cur="";
      if(c==="$"&&s[i+1]==="'"){
        warnings.push("$'...' ANSI-C quoting is not supported — the argument was read literally.");
        i+=2;
        var start=i;
        while(i<s.length&&s[i]!=="'")i++;
        if(i>=s.length)return{error:"unbalanced"};
        cur+=s.slice(start,i);i++;continue;
      }
      if(c==="'"){
        i++;var st=i;
        while(i<s.length&&s[i]!=="'")i++;
        if(i>=s.length)return{error:"unbalanced"};
        cur+=s.slice(st,i);i++;continue;
      }
      if(c==='"'){
        i++;var closed=false;
        while(i<s.length){
          var d=s[i];
          if(d==='"'){closed=true;i++;break}
          if(d==="\\"&&i+1<s.length){
            var n=s[i+1];
            if(n==='"'||n==="\\"||n==="$"||n==="`"){cur+=n;i+=2;continue}
            if(n==="n"){cur+="\n";i+=2;continue}
            cur+=d;i++;continue;
          }
          cur+=d;i++;
        }
        if(!closed)return{error:"unbalanced"};
        continue;
      }
      if(c==="\\"){
        if(i+1<s.length){cur+=s[i+1];i+=2}else{cur+="\\";i++}
        continue;
      }
      cur+=c;i++;
    }
    push();
    return{tokens:tokens,warnings:warnings};
  }

  function parseCurl(src){
    var tz=tokenize(src);
    if(tz.error)return{error:"The command has an unbalanced quote — check the quoting around headers and data."};
    var tokens=tz.tokens,warnings=tz.warnings.slice();
    if(!tokens.length||tokens[0]!=="curl")return{error:'Not a curl command — the command must start with "curl".'};
    var url=null,method=null,head=false,get=false;
    var headers=[],dataParts=[],formFields=[],hasData=false;
    function warn(w){if(warnings.indexOf(w)===-1)warnings.push(w)}
    function addHeader(name,value){
      if(value===""){
        headers=headers.filter(function(h){return h.name.toLowerCase()!==name.toLowerCase()});
        return;
      }
      headers.push({name:name,value:value});
    }
    function setUrl(v){
      if(url!==null)return"The command contains two URLs — only one URL is supported.";
      url=v;return null;
    }
    var VALUE_LONG={"--request":"X","--header":"H","--data":"d","--data-raw":"d","--data-binary":"d","--data-ascii":"d",
      "--data-urlencode":"urlencode","--json":"json","--user":"u","--user-agent":"A","--cookie":"b","--form":"F","--url":"url"};
    var VALUE_SHORT={"X":"X","H":"H","d":"d","u":"u","A":"A","b":"b","F":"F"};
    function applyValue(kind,flag,value){
      if(kind==="X"){method=value.toUpperCase();return null}
      if(kind==="url")return setUrl(value);
      if(kind==="H"){
        var idx=value.indexOf(":");
        if(idx===-1)return'Invalid header "'+value+'" — headers must use the format "Name: value".';
        addHeader(value.slice(0,idx).trim(),value.slice(idx+1).trim());
        return null;
      }
      if(kind==="d"){dataParts.push(value);hasData=true;return null}
      if(kind==="urlencode"){
        hasData=true;
        var eq=value.indexOf("="),at=value.indexOf("@");
        if(eq===0||(at!==-1&&(eq===-1||at<eq))){
          warn('--data-urlencode form "'+value+'" is not supported and was skipped.');
        }else if(eq>0){
          dataParts.push(value.slice(0,eq)+"="+encodeURIComponent(value.slice(eq+1)));
        }else{
          dataParts.push(encodeURIComponent(value));
        }
        return null;
      }
      if(kind==="json"){
        dataParts.push(value);hasData=true;
        var hasCT=headers.some(function(h){return h.name.toLowerCase()==="content-type"});
        var hasAccept=headers.some(function(h){return h.name.toLowerCase()==="accept"});
        if(!hasCT)headers.push({name:"Content-Type",value:"application/json"});
        if(!hasAccept)headers.push({name:"Accept",value:"application/json"});
        return null;
      }
      if(kind==="u"){
        var cred=value.indexOf(":")===-1?value+":":value;
        headers.push({name:"Authorization",value:"Basic "+b64encodeUtf8(cred)});
        return null;
      }
      if(kind==="A"){headers.push({name:"User-Agent",value:value});return null}
      if(kind==="b"){headers.push({name:"Cookie",value:value});return null}
      if(kind==="F"){
        var eq2=value.indexOf("=");
        if(eq2===-1){warn('Form field "'+value+'" is not supported and was skipped.');return null}
        var fname=value.slice(0,eq2),fval=value.slice(eq2+1);
        if(fval.charAt(0)==="@"){warn("File upload fields (@file) cannot be converted — the field was skipped.");return null}
        formFields.push({name:fname,value:fval});
        return null;
      }
      return null;
    }
    function applyBool(kind){
      if(kind==="G")get=true;
      else if(kind==="I")head=true;
      else if(kind==="k")warn("-k / --insecure was ignored — browsers cannot disable TLS verification.");
      else if(kind==="L")warn("-L / --location was ignored — fetch follows redirects by default.");
      else if(kind==="compressed")warn("--compressed was ignored — browsers decompress responses automatically.");
    }
    var i=1;
    while(i<tokens.length){
      var tok=tokens[i];
      if(tok==="--"){i++;continue}
      if(tok.slice(0,2)==="--"&&tok.length>2){
        var eqI=tok.indexOf("=");
        var name=eqI===-1?tok:tok.slice(0,eqI);
        var inlineVal=eqI===-1?null:tok.slice(eqI+1);
        if(VALUE_LONG[name]){
          var v=inlineVal;
          if(v===null){
            if(i+1>=tokens.length)return{error:"Flag "+name+" needs a value — add it after the flag."};
            v=tokens[++i];
          }
          var err=applyValue(VALUE_LONG[name],name,v);
          if(err)return{error:err};
        }else if(name==="--get"||name==="--head"||name==="--insecure"||name==="--location"||name==="--compressed"){
          applyBool(name==="--get"?"G":name==="--head"?"I":name==="--insecure"?"k":name==="--location"?"L":"compressed");
        }else{
          warn("Flag "+name+" is not supported and was ignored.");
          if(inlineVal===null&&i+1<tokens.length&&tokens[i+1].charAt(0)!=="-"&&!/^https?:\/\//i.test(tokens[i+1]))i++;
        }
        i++;continue;
      }
      if(tok.charAt(0)==="-"&&tok.length>1&&!/^-\d/.test(tok)){
        var chars=tok.slice(1),j=0,consumedNext=false;
        while(j<chars.length){
          var ch=chars[j];
          if(VALUE_SHORT[ch]){
            var rest=chars.slice(j+1),val;
            if(rest){val=rest.charAt(0)==="="?rest.slice(1):rest}
            else{
              if(i+1>=tokens.length)return{error:"Flag -"+ch+" needs a value — add it after the flag."};
              val=tokens[i+1];consumedNext=true;
            }
            var err2=applyValue(VALUE_SHORT[ch],"-"+ch,val);
            if(err2)return{error:err2};
            j=chars.length;
          }else if(ch==="G"||ch==="I"||ch==="k"||ch==="L"){
            applyBool(ch);j++;
          }else{
            warn("Flag -"+ch+" is not supported and was ignored.");
            if(j===chars.length-1&&i+1<tokens.length&&tokens[i+1].charAt(0)!=="-"&&!/^https?:\/\//i.test(tokens[i+1]))consumedNext=true;
            j++;
          }
        }
        if(consumedNext)i++;
        i++;continue;
      }
      var err3=setUrl(tok);
      if(err3)return{error:err3};
      i++;
    }
    if(url===null)return{error:"No URL found in the command — a curl command must include a URL."};
    var parsed;
    try{parsed=new URL(url)}catch(e){parsed=null}
    if(!parsed||(parsed.protocol!=="http:"&&parsed.protocol!=="https:")){
      return{error:'Invalid URL "'+url+'" — enter a valid URL starting with http:// or https://.'};
    }
    var finalMethod=method||(head?"HEAD":get?"GET":(hasData||formFields.length)?"POST":"GET");
    var body=null;
    if(get&&dataParts.length){
      var qs=dataParts.join("&").split("&").map(function(pair){
        var eq=pair.indexOf("=");
        function enc(x){try{return encodeURIComponent(decodeURIComponent(x))}catch(e){return encodeURIComponent(x)}}
        return eq===-1?enc(pair):enc(pair.slice(0,eq))+"="+enc(pair.slice(eq+1));
      }).join("&");
      url+=(url.indexOf("?")===-1?"?":"&")+qs;
    }else if(dataParts.length){
      body=dataParts.join("&");
    }
    return{url:url,method:finalMethod,headers:headers,body:body,formFields:formFields,warnings:warnings};
  }

  function jsonBody(p){
    if(p.body===null||p.formFields.length)return null;
    var ct=null;
    p.headers.forEach(function(h){if(h.name.toLowerCase()==="content-type")ct=h.value});
    if(!ct||ct.toLowerCase().indexOf("application/json")===-1)return null;
    try{return{value:JSON.parse(p.body)}}catch(e){return null}
  }
  function pyLiteral(v){
    if(v===null)return"None";
    if(v===true)return"True";
    if(v===false)return"False";
    if(typeof v==="number")return String(v);
    if(typeof v==="string")return JSON.stringify(v);
    if(Array.isArray(v))return"["+v.map(pyLiteral).join(", ")+"]";
    return"{"+Object.keys(v).map(function(k){return JSON.stringify(k)+": "+pyLiteral(v[k])}).join(", ")+"}";
  }
  function genJS(p){
    var jb=jsonBody(p);
    var hasBody=p.body!==null||p.formFields.length>0;
    if(p.method==="GET"&&!p.headers.length&&!hasBody)return'fetch('+JSON.stringify(p.url)+');';
    var lines=[];
    if(p.formFields.length){
      lines.push("const formData = new FormData();");
      p.formFields.forEach(function(f){
        lines.push("formData.append("+JSON.stringify(f.name)+", "+JSON.stringify(f.value)+");");
      });
    }
    var opts=[];
    if(p.method!=="GET")opts.push('  method: '+JSON.stringify(p.method));
    if(p.headers.length){
      var hl=p.headers.map(function(h){return"    "+JSON.stringify(h.name)+": "+JSON.stringify(h.value)});
      opts.push("  headers: {\n"+hl.join(",\n")+"\n  }");
    }
    if(p.formFields.length)opts.push("  body: formData");
    else if(jb)opts.push("  body: JSON.stringify("+JSON.stringify(jb.value,null,2).replace(/\n/g,"\n  ")+")");
    else if(p.body!==null)opts.push("  body: "+JSON.stringify(p.body));
    lines.push("fetch("+JSON.stringify(p.url)+", {\n"+opts.join(",\n")+"\n});");
    return lines.join("\n");
  }
  function genPY(p){
    var jb=jsonBody(p);
    var lines=["import requests","","url = "+JSON.stringify(p.url)];
    if(p.headers.length){
      lines.push("headers = {");
      p.headers.forEach(function(h,idx){
        lines.push("    "+JSON.stringify(h.name)+": "+JSON.stringify(h.value)+(idx<p.headers.length-1?",":""));
      });
      lines.push("}");
    }
    var bodyArg=null;
    if(p.formFields.length){
      lines.push("files = {"+p.formFields.map(function(f){
        return JSON.stringify(f.name)+": (None, "+JSON.stringify(f.value)+")";
      }).join(", ")+"}");
      bodyArg="files=files";
    }else if(jb){
      lines.push("data = "+pyLiteral(jb.value));
      bodyArg="json=data";
    }else if(p.body!==null){
      lines.push("data = "+JSON.stringify(p.body));
      bodyArg="data=data";
    }
    var args=["url"];
    if(p.headers.length)args.push("headers=headers");
    if(bodyArg)args.push(bodyArg);
    var known={get:1,post:1,put:1,patch:1,delete:1,head:1,options:1};
    var m=p.method.toLowerCase();
    lines.push("");
    if(known[m])lines.push("response = requests."+m+"("+args.join(", ")+")");
    else lines.push("response = requests.request("+JSON.stringify(p.method)+", "+args.join(", ")+")");
    lines.push("print(response.status_code)");
    lines.push("print(response.text)");
    return lines.join("\n");
  }
  function render(){
    if(!lastParsed)return;
    setOut("out",$("#lang",body).value==="py"?genPY(lastParsed):genJS(lastParsed));
    $("#warn",body).innerHTML=lastParsed.warnings.map(function(w){return statusBox("warn",w)}).join("");
  }
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    $("#warn",body).innerHTML="";
    setOut("out","");
    lastParsed=null;
  }
  $("#run",body).onclick=function(){
    var src=$("#in",body).value;
    if(!src.trim()){fail("Enter a curl command first — there is nothing to convert.");return}
    var p=parseCurl(src);
    if(p.error){fail(p.error);return}
    lastParsed=p;
    $("#st",body).innerHTML=statusBox("ok","Converted ✓");
    render();
  };
  $("#lang",body).onchange=render;
};

/* ----- 65. HTTP Status Codes ----- */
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
BUILDERS["url-parser"]=function(body){
  body.innerHTML='<label class="flabel">URL</label><div class="row">'+
  '<input type="text" class="mono" id="in" placeholder="https://user:pass@example.com:8080/path/to/page?tab=info&lang=en#section" />'+
  '<div class="shrink"><button class="btn" id="run" type="button">Parse</button></div></div>'+
  '<div id="res"></div>';
  $("#run",body).onclick=function(){
    var v=$("#in",body).value.trim(),res=$("#res",body);
    if(!v){res.innerHTML=statusBox("err","Enter a URL first — there is nothing to parse.");return}
    var u;
    try{u=new URL(v)}catch(e){res.innerHTML=statusBox("err","That is not a valid URL — include the scheme and domain, like https://example.com/path.");return}
    function show(x){return x?esc(x):"—"}
    var origin=(u.origin&&u.origin!=="null")?u.origin:"";
    var rows=[
      ["Scheme",show(u.protocol)],
      ["Username",show(u.username)],
      ["Password",show(u.password)],
      ["Host",show(u.hostname)],
      ["Port",u.port?esc(u.port):"(default)"],
      ["Path",show(u.pathname)],
      ["Query string",show(u.search)],
      ["Fragment",show(u.hash)],
      ["Origin",show(origin)]
    ];
    var html=statusBox("ok","Valid URL ✓")+'<table class="data"><tbody>';
    rows.forEach(function(r){
      html+='<tr><td style="width:130px;font-weight:600">'+esc(r[0])+'</td><td class="mono">'+r[1]+'</td></tr>';
    });
    html+='</tbody></table>';
    var params=[],paramObj={};
    u.searchParams.forEach(function(val,key){params.push([key,val]);paramObj[key]=val});
    if(params.length){
      html+='<label class="flabel">Query parameters</label><table class="data"><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody>';
      params.forEach(function(p){
        html+='<tr><td class="mono">'+esc(p[0])+'</td><td class="mono">'+esc(p[1])+'</td></tr>';
      });
      html+='</tbody></table>';
    }
    if(u.username||u.password){
      html+='<p class="note">This URL contains credentials — they are shown only on your screen and never sent anywhere.</p>';
    }
    html+='<div class="btnrow"><button class="btn secondary" id="cpjson" type="button">Copy as JSON</button></div>';
    res.innerHTML=html;
    var obj={scheme:u.protocol,username:u.username,password:u.password,host:u.hostname,port:u.port,
      path:u.pathname,query:u.search,fragment:u.hash,origin:origin,params:paramObj};
    $("#cpjson",body).onclick=function(e){copyText(JSON.stringify(obj,null,2),e.target)};
  };
};

/* ----- 67. Lorem Ipsum ----- */
BUILDERS["lorem-ipsum"]=function(body){
  var WORDS=["lorem", "ipsum", "dolor", "sit", "amet", "consectetur", "adipiscing", "elit", "sed", "do", "eiusmod", "tempor", "incididunt", "ut", "labore", "et", "dolore", "magna", "aliqua", "enim", "ad", "minim", "veniam", "quis", "nostrud", "exercitation", "ullamco", "laboris", "nisi", "aliquip", "ex", "ea", "commodo", "consequat", "duis", "aute", "irure", "in", "reprehenderit", "voluptate", "velit", "esse", "cillum", "fugiat", "nulla", "pariatur", "excepteur", "sint", "occaecat", "cupidatat", "non", "proident", "sunt", "culpa", "qui", "officia", "deserunt", "mollit", "anim", "id", "est", "laborum", "perspiciatis", "unde", "omnis", "iste", "natus", "error", "voluptatem", "accusantium", "doloremque", "laudantium", "totam", "rem", "aperiam", "eaque", "ipsa", "quae", "ab", "illo", "inventore", "veritatis", "quasi", "architecto", "beatae", "vitae", "dicta", "explicabo", "nemo", "enim", "ipsam", "voluptatem", "quia", "voluptas", "aspernatur", "odit", "aut", "fugit", "consequuntur", "magni", "dolores", "eos", "ratione", "sequi", "nesciunt", "neque", "porro", "quisquam", "numquam", "eius", "modi", "tempora", "incidunt", "magnam", "quaerat"];
  var CLASSIC="Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
  body.innerHTML='<div class="row">'+
  '<div><label class="flabel">Generate</label><select id="unit">'+
  '<option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="3" min="1" max="50" /></div>'+
  '<div><label class="flabel">Sentences per paragraph</label><input type="number" id="sentper" value="5" min="1" max="20" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="classic" checked /> Start with the classic opening ("Lorem ipsum dolor sit amet…")</label>'+
  '<label class="checkline"><input type="checkbox" id="html" /> Wrap paragraphs in HTML &lt;p&gt; tags</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out");
  function randInt(n){
    var limit=Math.floor(4294967296/n)*n,a=new Uint32Array(1);
    do{crypto.getRandomValues(a)}while(a[0]>=limit);
    return a[0]%n;
  }
  function word(){return WORDS[randInt(WORDS.length)]}
  function sentence(){
    var n=4+randInt(9),ws=[];
    for(var i=0;i<n;i++)ws.push(word());
    ws[0]=ws[0].charAt(0).toUpperCase()+ws[0].slice(1);
    return ws.join(" ")+".";
  }
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
  function syncUnit(){
    var unit=$("#unit",body).value;
    $("#count",body).max=unit==="paragraphs"?50:unit==="sentences"?100:1000;
    $("#sentper",body).disabled=unit!=="paragraphs";
  }
  $("#unit",body).onchange=syncUnit;
  syncUnit();
  $("#run",body).onclick=function(){
    var unit=$("#unit",body).value;
    var rawCount=$("#count",body).value.trim();
    var count=Number(rawCount);
    if(rawCount===""||isNaN(count)||Math.floor(count)!==count){fail("Enter a whole number for the count.");return}
    var limit=unit==="paragraphs"?50:unit==="sentences"?100:1000;
    if(count<1||count>limit){fail("Count must be between 1 and "+limit+" for "+unit+".");return}
    var sentper=Number($("#sentper",body).value);
    if(unit==="paragraphs"&&(isNaN(sentper)||Math.floor(sentper)!==sentper||sentper<1||sentper>20)){
      fail("Sentences per paragraph must be between 1 and 20.");return;
    }
    var classic=$("#classic",body).checked,wrap=$("#html",body).checked,out;
    if(unit==="words"){
      var ws=[];
      if(classic){
        var cw=CLASSIC.split(" ");
        ws=cw.slice(0,Math.min(count,cw.length));
        while(ws.length<count)ws.push(word());
      }else{
        while(ws.length<count)ws.push(word());
        ws[0]=ws[0].charAt(0).toUpperCase()+ws[0].slice(1);
      }
      out=ws.join(" ");
      if(wrap)out="<p>"+out+"</p>";
    }else if(unit==="sentences"){
      var ss=[];
      for(var i=0;i<count;i++)ss.push(classic&&i===0?CLASSIC:sentence());
      out=ss.join(" ");
      if(wrap)out="<p>"+out+"</p>";
    }else{
      var paras=[];
      for(var p=0;p<count;p++){
        var ps=[];
        for(var s2=0;s2<sentper;s2++)ps.push(classic&&p===0&&s2===0?CLASSIC:sentence());
        paras.push(ps.join(" "));
      }
      out=wrap?paras.map(function(x){return"<p>"+x+"</p>"}).join("\n\n"):paras.join("\n\n");
    }
    $("#st",body).innerHTML="";
    setOut("out",out);
  };
  $("#run",body).click();
};

/* ----- 68. QR Code Reader ----- */
BUILDERS["qr-reader"]=function(body){
  var camSupported=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
  body.innerHTML='<label class="flabel">Choose an image file (PNG, JPG, GIF, WebP, …)</label>'+
  '<input type="file" id="file" accept="image/*" style="width:100%;padding:9px 12px;border:1px solid var(--border-strong);border-radius:9px;background:var(--bg);color:var(--text);font-size:.95rem" />'+
  '<div class="btnrow">'+
  (camSupported?'<button class="btn secondary" id="camBtn" type="button">Use camera instead</button>':"")+
  '<button class="btn secondary hidden" id="stopCam" type="button">Stop camera</button>'+
  '<button class="btn secondary" id="retry" type="button">Decode again</button></div>'+
  '<video id="cam" autoplay playsinline muted class="hidden" style="width:100%;max-width:520px;border-radius:10px;margin-top:12px"></video>'+
  '<div id="st"></div>'+
  '<canvas id="preview" class="hidden" style="max-width:100%;height:auto;border:1px solid var(--border);border-radius:10px;margin-top:12px"></canvas>'+
  '<div id="result" class="hidden"><label class="flabel">Decoded text</label>'+outPre("out")+
  '<p class="note" id="corners"></p>'+
  '<div class="btnrow"></div></div>'+
  '<p class="note">Your image never leaves your device — decoding runs locally with jsQR. Only the first QR code in an image is decoded.</p>';
  var canvas=$("#preview",body),ctx=canvas.getContext("2d");
  var loadedImage=null,loadedW=0,loadedH=0;
  var stream=null,scanTimer=null;

  function clearResult(){
    $("#result",body).classList.add("hidden");
    setOut("out","");
    $("#corners",body).textContent="";
  }
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    clearResult();
  }
  function drawLoaded(){
    canvas.width=loadedW;canvas.height=loadedH;
    ctx.drawImage(loadedImage,0,0,loadedW,loadedH);
    canvas.classList.remove("hidden");
  }
  function decodeCanvas(){
    if(!libGate("jsqr",null,$("#st",body),decodeCanvas))return false;
    var imageData;
    try{imageData=ctx.getImageData(0,0,canvas.width,canvas.height)}catch(e){
      fail("The image could not be read — it may be corrupt or in an unsupported format.");return false;
    }
    var code=jsQR(imageData.data,imageData.width,imageData.height,{inversionAttempts:"attemptBoth"});
    if(!code){
      fail("No QR code found in this image — try a clearer, well-lit photo of the QR code.");
      return false;
    }
    var loc=code.location;
    var pts=[loc.topLeftCorner,loc.topRightCorner,loc.bottomRightCorner,loc.bottomLeftCorner];
    ctx.strokeStyle="#0e7a5f";ctx.lineWidth=4;ctx.beginPath();
    pts.forEach(function(p,i){if(i===0)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});
    ctx.closePath();ctx.stroke();
    $("#st",body).innerHTML=statusBox("ok","QR code found ✓");
    $("#result",body).classList.remove("hidden");
    setOut("out",code.data);
    function pt(p){return"("+Math.round(p.x)+", "+Math.round(p.y)+")"}
    $("#corners",body).textContent="Corners: top-left "+pt(loc.topLeftCorner)+" · top-right "+pt(loc.topRightCorner)+
      " · bottom-right "+pt(loc.bottomRightCorner)+" · bottom-left "+pt(loc.bottomLeftCorner);
    return true;
  }
  function acceptImage(img,w,h){
    var scale=Math.min(1,2000/Math.max(w,h));
    loadedImage=img;
    loadedW=Math.max(1,Math.round(w*scale));
    loadedH=Math.max(1,Math.round(h*scale));
    drawLoaded();
    decodeCanvas();
  }
  function loadFile(file){
    if(!file)return;
    if(!file.type||file.type.indexOf("image/")!==0){
      loadedImage=null;canvas.classList.add("hidden");
      fail("That file is not an image — choose a PNG, JPG, or other image file.");
      return;
    }
    if(file.size>10*1024*1024){
      loadedImage=null;canvas.classList.add("hidden");
      fail("The image is too large ("+(file.size/(1024*1024)).toFixed(1)+" MB) — the limit is 10 MB.");
      return;
    }
    function fallback(){
      var reader=new FileReader();
      reader.onload=function(){
        var img=new Image();
        img.onload=function(){acceptImage(img,img.naturalWidth,img.naturalHeight)};
        img.onerror=function(){loadedImage=null;canvas.classList.add("hidden");
          fail("The image could not be read — it may be corrupt or in an unsupported format.")};
        img.src=reader.result;
      };
      reader.onerror=function(){loadedImage=null;canvas.classList.add("hidden");
        fail("The image could not be read — it may be corrupt or in an unsupported format.")};
      reader.readAsDataURL(file);
    }
    if(window.createImageBitmap){
      try{
        createImageBitmap(file,{imageOrientation:"from-image"}).then(function(bmp){
          acceptImage(bmp,bmp.width,bmp.height);
        },function(){fallback()});
      }catch(e){fallback()}
    }else fallback();
  }
  $("#file",body).addEventListener("change",function(e){loadFile(e.target.files&&e.target.files[0])});
  $("#retry",body).onclick=function(){
    if(!loadedImage){fail("Choose an image file first — there is nothing to decode.");return}
    drawLoaded();
    decodeCanvas();
  };

  function stopCamera(){
    if(scanTimer){clearInterval(scanTimer);scanTimer=null}
    if(stream){stream.getTracks().forEach(function(t){t.stop()});stream=null}
    var video=$("#cam",body);
    if(video){video.srcObject=null;video.classList.add("hidden")}
    var stop=$("#stopCam",body);if(stop)stop.classList.add("hidden");
    var btn=$("#camBtn",body);if(btn)btn.classList.remove("hidden");
  }
  if(camSupported){
    $("#camBtn",body).onclick=function(){
      if(!libGate("jsqr",this,$("#st",body)))return;
      navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}}).then(function(s){
        stream=s;
        var video=$("#cam",body);
        video.srcObject=s;
        video.classList.remove("hidden");
        $("#stopCam",body).classList.remove("hidden");
        $("#camBtn",body).classList.add("hidden");
        scanTimer=setInterval(function(){
          if(!document.body.contains(canvas)){stopCamera();return}
          if(!video.videoWidth)return;
          var scale=Math.min(1,2000/Math.max(video.videoWidth,video.videoHeight));
          canvas.width=Math.max(1,Math.round(video.videoWidth*scale));
          canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
          ctx.drawImage(video,0,0,canvas.width,canvas.height);
          canvas.classList.remove("hidden");
          if(typeof jsQR==="undefined")return;
          var imageData=ctx.getImageData(0,0,canvas.width,canvas.height);
          var code=jsQR(imageData.data,imageData.width,imageData.height,{inversionAttempts:"attemptBoth"});
          if(code){
            loadedImage=null;
            stopCamera();
            decodeCanvas();
          }
        },100);
      }).catch(function(){
        $("#st",body).innerHTML=statusBox("warn","Camera access was denied — you can still upload an image file instead.");
      });
    };
    $("#stopCam",body).onclick=stopCamera;
    window.addEventListener("hashchange",function onHash(){
      if(!document.body.contains(canvas)){stopCamera();window.removeEventListener("hashchange",onHash)}
    });
  }
};

/* ----- 69. Barcode Generator ----- */
BUILDERS["barcode-generator"]=function(body){
  body.innerHTML='<label class="flabel">Value</label>'+
  '<input type="text" class="mono" id="in" placeholder="590123412345" />'+
  '<div class="row"><div><label class="flabel">Format</label><select id="fmt">'+
  '<option value="CODE128" selected>Code 128 (any text)</option>'+
  '<option value="EAN13">EAN-13 (12–13 digits)</option>'+
  '<option value="UPC">UPC-A (11–12 digits)</option>'+
  '<option value="CODE39">Code 39 (A–Z, 0–9)</option></select></div>'+
  '<div><label class="flabel">Bar width</label><input type="number" id="width" value="2" min="1" max="4" /></div>'+
  '<div><label class="flabel">Height (px)</label><input type="number" id="height" value="100" min="10" max="200" /></div>'+
  '<div><label class="flabel">Bar color</label><input type="color" id="fg" value="#000000" /></div>'+
  '<div><label class="flabel">Background</label><input type="color" id="bg" value="#ffffff" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="showval" checked /> Show value text under the barcode</label>'+
  '<label class="checkline"><input type="checkbox" id="showcheck" checked /> Show the computed check digit (EAN-13 / UPC-A only)</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate barcode</button>'+
  '<button class="btn secondary hidden" id="dlpng" type="button">Download PNG</button>'+
  '<button class="btn secondary hidden" id="dlsvg" type="button">Download SVG</button></div>'+
  '<div id="st"></div>'+
  '<div style="border:1px solid var(--border);border-radius:10px;background:#ffffff;padding:16px;margin-top:12px;overflow:auto;text-align:center">'+
  '<svg id="barcode"></svg></div>'+
  '<p class="note" id="fullcode"></p>'+
  '<p class="note">Barcodes are drawn locally with JsBarcode. Verify a barcode scans with a real scanner before printing it on products — EAN/UPC codes also need a registered GS1 number to be valid in stores.</p>';
  function eanCheck(d){
    var sum=0;
    for(var i=0;i<12;i++)sum+=Number(d[i])*(i%2===0?1:3);
    return (10-(sum%10))%10;
  }
  function upcCheck(d){
    var sum=0;
    for(var i=0;i<11;i++)sum+=Number(d[i])*(i%2===0?3:1);
    return (10-(sum%10))%10;
  }
  function luminance(hex){
    var c=[1,3,5].map(function(i){
      var v=parseInt(hex.slice(i,i+2),16)/255;
      return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);
    });
    return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];
  }
  function clearBarcode(){
    var svg=$("#barcode",body);
    svg.innerHTML="";
    svg.removeAttribute("width");svg.removeAttribute("height");svg.removeAttribute("viewBox");
    $("#dlpng",body).classList.add("hidden");
    $("#dlsvg",body).classList.add("hidden");
    $("#fullcode",body).textContent="";
  }
  function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);clearBarcode()}
  $("#run",body).onclick=function(){
    var value=$("#in",body).value.trim(),fmt=$("#fmt",body).value;
    if(!value){fail("Enter a value first — a barcode cannot be generated from empty input.");return}
    if(!libGate("barcode",$("#run",body),$("#st",body)))return;
    var full=value,checkDigit=null;
    if(fmt==="CODE128"){
      for(var i=0;i<value.length;i++){
        var code=value.charCodeAt(i);
        if(code<32||code>126){fail("Code 128 accepts only ASCII characters (letters, digits, and punctuation).");return}
      }
    }else if(fmt==="EAN13"){
      if(!/^\d+$/.test(value)||(value.length!==12&&value.length!==13)){
        fail("EAN-13 needs 12 digits (the check digit is added automatically) or 13 digits including the check digit.");return;
      }
      checkDigit=eanCheck(value.slice(0,12));
      if(value.length===13&&Number(value[12])!==checkDigit){
        fail("The check digit is incorrect — the last digit should be "+checkDigit+".");return;
      }
      full=value.slice(0,12)+checkDigit;
    }else if(fmt==="UPC"){
      if(!/^\d+$/.test(value)||(value.length!==11&&value.length!==12)){
        fail("UPC-A needs 11 digits (the check digit is added automatically) or 12 digits including the check digit.");return;
      }
      checkDigit=upcCheck(value.slice(0,11));
      if(value.length===12&&Number(value[11])!==checkDigit){
        fail("The check digit is incorrect — the last digit should be "+checkDigit+".");return;
      }
      full=value.slice(0,11)+checkDigit;
    }else if(fmt==="CODE39"){
      if(!/^[0-9A-Z \-.$\/+%]+$/.test(value)){
        fail("Code 39 accepts only uppercase letters A–Z, digits 0–9, and the characters space - . $ / + %.");return;
      }
    }
    var width=parseFloat($("#width",body).value);
    if(isNaN(width))width=2;
    width=Math.min(4,Math.max(1,Math.floor(width)));
    var height=parseFloat($("#height",body).value);
    if(isNaN(height))height=100;
    height=Math.min(200,Math.max(10,Math.floor(height)));
    var fg=$("#fg",body).value,bg=$("#bg",body).value;
    try{
      JsBarcode($("#barcode",body),full,{
        format:fmt,width:width,height:height,lineColor:fg,background:bg,
        displayValue:$("#showval",body).checked,margin:10,fontSize:18
      });
    }catch(e){
      fail("Could not generate the barcode — check the value and format.");
      return;
    }
    if(Math.abs(luminance(fg)-luminance(bg))<0.15){
      $("#st",body).innerHTML=statusBox("warn","Warning: the bar and background colors are very close — the barcode may not scan.");
    }else{
      $("#st",body).innerHTML=statusBox("ok","Barcode generated ✓");
    }
    $("#fullcode",body).textContent=(checkDigit!==null&&$("#showcheck",body).checked)
      ?"Check digit: "+checkDigit+" — full code: "+full:"";
    $("#dlpng",body).classList.remove("hidden");
    $("#dlsvg",body).classList.remove("hidden");
  };
  function svgString(){
    var svg=$("#barcode",body);
    if(!svg.getAttribute("xmlns"))svg.setAttribute("xmlns","http://www.w3.org/2000/svg");
    return new XMLSerializer().serializeToString(svg);
  }
  $("#dlsvg",body).onclick=function(){download("barcode.svg",svgString(),"image/svg+xml;charset=utf-8")};
  $("#dlpng",body).onclick=function(){
    var svg=$("#barcode",body);
    var w=parseFloat(svg.getAttribute("width"))||svg.getBoundingClientRect().width;
    var h=parseFloat(svg.getAttribute("height"))||svg.getBoundingClientRect().height;
    var img=new Image();
    img.onload=function(){
      var cv=document.createElement("canvas");
      cv.width=Math.round(w*2);cv.height=Math.round(h*2);
      var cx=cv.getContext("2d");
      cx.fillStyle="#ffffff";cx.fillRect(0,0,cv.width,cv.height);
      cx.drawImage(img,0,0,cv.width,cv.height);
      if(cv.toBlob){
        cv.toBlob(function(blob){
          var a=document.createElement("a");
          a.href=URL.createObjectURL(blob);a.download="barcode.png";a.click();
          setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
        },"image/png");
      }else{
        var a=document.createElement("a");
        a.href=cv.toDataURL("image/png");a.download="barcode.png";a.click();
      }
    };
    img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svgString());
  };
};

/* ----- 70. Random Number ----- */
BUILDERS["random-number"]=function(body){
  body.innerHTML='<div class="row">'+
  '<div><label class="flabel">Minimum</label><input type="number" id="min" value="1" /></div>'+
  '<div><label class="flabel">Maximum</label><input type="number" id="max" value="100" /></div>'+
  '<div><label class="flabel">Count</label><input type="number" id="count" value="5" min="1" max="1000" /></div>'+
  '<div><label class="flabel">Type</label><select id="type">'+
  '<option value="int">Whole numbers (integers)</option><option value="dec">Decimals</option></select></div>'+
  '<div><label class="flabel">Decimal places</label><input type="number" id="places" value="2" min="0" max="10" disabled /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="unique" /> No duplicates (integers only)</label>'+
  '<label class="checkline"><input type="checkbox" id="sort" /> Sort results</label>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy all</button></div>'+
  '<div id="st"></div>'+outPre("out")+'<p class="note" id="summary"></p>'+
  '<p class="note">Numbers use crypto.getRandomValues — the browser\'s secure random source, not Math.random(). "No duplicates" only applies to whole numbers. Decimal results are &gt;= minimum and &lt; maximum.</p>';
  $("#type",body).onchange=function(){$("#places",body).disabled=$("#type",body).value!=="dec"};
  function randUint32(){
    var a=new Uint32Array(1);crypto.getRandomValues(a);return a[0];
  }
  function randIntRange(min,max){
    var r=max-min+1,limit=Math.floor(4294967296/r)*r,v;
    do{v=randUint32()}while(v>=limit);
    return min+(v%r);
  }
  function randUnit(){
    var a=new Uint32Array(2);crypto.getRandomValues(a);
    return ((a[0]>>>5)*67108864+(a[1]>>>6))/9007199254740992;
  }
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    setOut("out","");
    $("#summary",body).textContent="";
  }
  $("#run",body).onclick=function(){
    var type=$("#type",body).value;
    var minRaw=$("#min",body).value.trim(),maxRaw=$("#max",body).value.trim();
    var min=Number(minRaw),max=Number(maxRaw);
    if(minRaw===""||maxRaw===""||isNaN(min)||isNaN(max)){fail("Enter a minimum and a maximum — both must be numbers.");return}
    if(type==="int"&&(Math.floor(min)!==min||Math.floor(max)!==max)){fail("Minimum and maximum must be whole numbers.");return}
    if(min>=max){fail("The minimum must be smaller than the maximum.");return}
    var countRaw=$("#count",body).value.trim(),count=Number(countRaw);
    if(countRaw===""||isNaN(count)||Math.floor(count)!==count){fail("Enter a whole number for the count.");return}
    if(count<1||count>1000){fail("Count must be between 1 and 1000.");return}
    var places=Number($("#places",body).value);
    if(type==="dec"&&(isNaN(places)||Math.floor(places)!==places||places<0||places>10)){
      fail("Decimal places must be between 0 and 10.");return;
    }
    if(type==="int"&&max-min>2147483647){
      fail("The range is too large — the difference between maximum and minimum must be at most 2,147,483,647.");return;
    }
    var unique=$("#unique",body).checked&&type==="int";
    var rangeSize=max-min+1;
    if(unique&&count>rangeSize){
      fail("Cannot generate "+count+" unique numbers in the range "+min+"–"+max+" — only "+rangeSize+" unique values exist.");return;
    }
    var nums=[],i;
    if(type==="int"){
      if(unique){
        var seen={};
        while(nums.length<count){
          var v=randIntRange(min,max);
          if(!seen[v]){seen[v]=1;nums.push(v)}
        }
      }else{
        for(i=0;i<count;i++)nums.push(randIntRange(min,max));
      }
    }else{
      for(i=0;i<count;i++)nums.push(min+randUnit()*(max-min));
    }
    if($("#sort",body).checked)nums.sort(function(a,b){return a-b});
    var lines=nums.map(function(n){return type==="dec"?n.toFixed(places):String(n)});
    $("#st",body).innerHTML="";
    setOut("out",lines.join("\n"));
    $("#summary",body).textContent="Generated "+count+" number(s) between "+min+" and "+max+".";
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#run",body).click();
};


/* ---------- Wave 2 Batch D: crypto / validators / converters (tools 71-80) ---------- */
/* Native WebCrypto / Intl / hand-written JavaScript only — no new libraries.
   Reference repos in the registry are design references only; no code was
   copied or vendored from them. All processing stays in the browser. */
function bdB64EncodeBytes(bytes){
  var bin="",i;
  for(i=0;i<bytes.length;i+=8192){
    bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
  }
  return btoa(bin);
}
function bdB64DecodeBytes(s){
  s=String(s).trim();
  if(!s||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))return null;
  try{
    var bin=atob(s),bytes=new Uint8Array(bin.length),i;
    for(i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    return bytes;
  }catch(e){return null}
}
function bdHexToBytes(hex){
  var bytes=new Uint8Array(hex.length/2),i;
  for(i=0;i<bytes.length;i++)bytes[i]=parseInt(hex.substr(i*2,2),16);
  return bytes;
}
function bdChecks(list){
  return '<ul class="checks">'+list.map(function(c){
    return "<li>"+(c.ok?"✓":"✗")+" "+esc(c.label)+"</li>";
  }).join("")+"</ul>";
}
function bdKv(pairs){
  return '<div class="kv">'+pairs.map(function(p){
    return '<div class="cell"><div class="k">'+esc(p[0])+'</div><div class="v">'+esc(p[1])+"</div></div>";
  }).join("")+"</div>";
}
function bdNote(text){
  return '<p class="note">'+esc(text)+"</p>";
}

/* ----- 71. HMAC Generator ----- */
function bdHmacCompute(key,msg,algo,hexMode,fmt){
  var bits={"SHA-1":160,"SHA-256":256,"SHA-384":384,"SHA-512":512}[algo];
  /* The key is used exactly as typed — never trimmed. Leading or trailing
     spaces are part of the secret and change the MAC. */
  var exactKey=String(key);
  if(exactKey==="")return Promise.resolve({error:"Enter a secret key."});
  var keyBytes;
  if(hexMode){
    if(exactKey.length%2!==0||!/^[0-9a-fA-F]+$/.test(exactKey)){
      return Promise.resolve({error:"Key is not valid hexadecimal — use pairs of hex digits (0-9, a-f) with no spaces."});
    }
    keyBytes=bdHexToBytes(exactKey);
  }else{
    /* Non-ASCII keys and messages are UTF-8 encoded. */
    keyBytes=new TextEncoder().encode(exactKey);
  }
  if(!crypto.subtle)return Promise.resolve({error:"WebCrypto is not available in this browser context."});
  return crypto.subtle.importKey("raw",keyBytes,{name:"HMAC",hash:algo},false,["sign"])
    .then(function(cryptoKey){
      return crypto.subtle.sign("HMAC",cryptoKey,new TextEncoder().encode(msg));
    })
    .then(function(sig){
      var bytes=new Uint8Array(sig);
      return {output:fmt==="base64"?bdB64EncodeBytes(bytes):hexOf(bytes),bits:bits,algo:algo};
    });
}
BUILDERS["hmac"]=function(body){
  body.innerHTML='<label class="flabel">Message</label>'+
  '<textarea id="msg" placeholder="The quick brown fox jumps over the lazy dog" spellcheck="false" style="min-height:90px"></textarea>'+
  '<label class="flabel">Secret key</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="key" placeholder="Enter a secret key (hex example: 001122…ff)" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showKey" type="button" aria-label="Show key" aria-pressed="false">Show</button></div></div>'+
  '<label class="checkline"><input type="checkbox" id="keyHex" /> Key is hexadecimal</label>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo">'+
  '<option value="SHA-256" selected>SHA-256</option><option value="SHA-384">SHA-384</option>'+
  '<option value="SHA-512">SHA-512</option><option value="SHA-1">SHA-1</option></select></div>'+
  '<div><label class="flabel">Output format</label><select id="fmt">'+
  '<option value="hex" selected>Hex</option><option value="base64">Base64</option></select></div></div>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Generate HMAC</button>'+
  '<button class="btn secondary" id="randKey" type="button">Generate random key</button>'+
  '</div>'+
  '<div id="st"></div>'+outPre("out")+
  bdNote("HMAC-MD5 is not available in the WebCrypto API, so this tool does not offer it. The key is used exactly as typed, including any leading or trailing spaces. The key and message never leave your browser.");
  $("#showKey",body).onclick=function(){
    var inp=$("#key",body),show=inp.type==="password";
    inp.type=show?"text":"password";
    var b=$("#showKey",body);
    b.textContent=show?"Hide":"Show";
    b.setAttribute("aria-pressed",show?"true":"false");
    b.setAttribute("aria-label",show?"Hide key":"Show key");
  };
  $("#randKey",body).onclick=function(){
    $("#key",body).value=hexOf(randBytes(32));
    $("#keyHex",body).checked=true;
  };
  $("#run",body).onclick=function(){
    bdHmacCompute($("#key",body).value,$("#msg",body).value,$("#algo",body).value,$("#keyHex",body).checked,$("#fmt",body).value)
    .then(function(r){
      if(r.error){$("#st",body).innerHTML=statusBox("err",r.error);setOut("out","");return}
      setOut("out",r.output);
      $("#st",body).innerHTML=statusBox("ok","HMAC-"+r.algo+" · "+r.bits+" bits");
    })
    .catch(function(){
      $("#st",body).innerHTML=statusBox("err","Could not generate the HMAC in this browser.");
      setOut("out","");
    });
  };
};

/* ----- 72. AES Encryption Demo ----- */
BUILDERS["aes-demo"]=function(body){
  body.innerHTML=statusBox("warn","EDUCATIONAL DEMO ONLY — this is not production encryption. Do not use it to protect real secrets. A fresh random key is generated for each session, it is never stored anywhere, and it is lost when you leave the page. Anyone who can see the key can decrypt the ciphertext.")+
  '<label class="flabel">Current session key (256-bit, hex)</label>'+
  '<input type="text" class="mono" id="keyDisplay" readonly spellcheck="false" />'+
  '<div class="btnrow"><button class="btn secondary" id="newKey" type="button">Generate new key</button>'+
  '<button class="btn secondary" id="clearKey" type="button">Clear key</button>'+
  '<button class="btn secondary" id="cpKey" type="button">Copy key</button></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Plaintext</label>'+
  '<textarea id="plain" placeholder="Text to encrypt…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="encrypt" type="button">Encrypt</button>'+
  '<button class="btn secondary" id="cpCipher" type="button">Copy ciphertext (Base64)</button></div>'+
  '<div id="encOut"></div>'+
  '<label class="flabel">Decrypt — key (hex, 64 characters)</label>'+
  '<input type="text" class="mono" id="dkey" spellcheck="false" />'+
  '<label class="flabel">Decrypt — IV (hex, 24 characters)</label>'+
  '<input type="text" class="mono" id="divIv" spellcheck="false" />'+
  '<label class="flabel">Decrypt — ciphertext (Base64)</label>'+
  '<input type="text" class="mono" id="dcipher" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="decrypt" type="button">Decrypt</button>'+
  '<button class="btn secondary" id="cpPlain" type="button">Copy decrypted text</button></div>'+
  '<div id="dst"></div>'+outPre("dout")+
  bdNote("AES-GCM (256-bit key, 96-bit random IV, 128-bit authentication tag). No password-based encryption (PBKDF2) is offered — this demo uses random keys only. AES-ECB and AES-CBC are intentionally not offered.");
  /* The key lives only in this variable and the readonly display field:
     never in localStorage, cookies, or the URL. */
  var currentKey=null,currentKeyHex="",lastCipherB64="";
  function generateKey(){
    if(!crypto.subtle){
      $("#st",body).innerHTML=statusBox("err","WebCrypto is not available in this browser context.");
      return Promise.resolve(false);
    }
    return crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt","decrypt"])
      .then(function(key){
        currentKey=key;
        return crypto.subtle.exportKey("raw",key);
      })
      .then(function(raw){
        currentKeyHex=hexOf(new Uint8Array(raw));
        $("#keyDisplay",body).value=currentKeyHex;
        return true;
      });
  }
  $("#newKey",body).onclick=function(){
    generateKey().then(function(ok){
      if(ok)$("#st",body).innerHTML=statusBox("ok","A new key was generated.");
    });
  };
  $("#clearKey",body).onclick=function(){
    currentKey=null;currentKeyHex="";
    $("#keyDisplay",body).value="";
    $("#dkey",body).value="";
    $("#st",body).innerHTML=statusBox("ok","Key cleared.");
  };
  $("#cpKey",body).onclick=function(e){copyText($("#keyDisplay",body).value,e.target)};
  $("#encrypt",body).onclick=function(){
    var regenerated=false;
    var ready=currentKey?Promise.resolve(true):generateKey().then(function(ok){regenerated=ok;return ok});
    ready.then(function(ok){
      if(!ok)return null;
      /* A fresh random IV for every encryption — never reuse an IV with
         the same key. Empty plaintext is allowed (output is the tag). */
      var iv=randBytes(12);
      return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},currentKey,new TextEncoder().encode($("#plain",body).value))
        .then(function(buf){
          var bytes=new Uint8Array(buf);
          lastCipherB64=bdB64EncodeBytes(bytes);
          $("#encOut",body).innerHTML=bdKv([
            ["IV (hex, 96-bit, random per encryption)",hexOf(iv)],
            ["Ciphertext (Base64)",lastCipherB64],
            ["Ciphertext (hex)",hexOf(bytes)]
          ]);
          $("#dkey",body).value=currentKeyHex;
          $("#divIv",body).value=hexOf(iv);
          $("#dcipher",body).value=lastCipherB64;
          $("#st",body).innerHTML=statusBox("ok",regenerated?"A new key was generated.":"Encrypted ✓");
        });
    }).catch(function(){
      $("#st",body).innerHTML=statusBox("err","Encryption failed in this browser.");
      $("#encOut",body).innerHTML="";lastCipherB64="";
    });
  };
  $("#cpCipher",body).onclick=function(e){copyText(lastCipherB64,e.target)};
  $("#decrypt",body).onclick=function(){
    function fail(msg){
      $("#dst",body).innerHTML=statusBox("err",msg);
      setOut("dout","");
    }
    var keyHex=$("#dkey",body).value.trim();
    var ivHex=$("#divIv",body).value.trim();
    var cipherB64=$("#dcipher",body).value.trim();
    if(!keyHex){fail("Enter the key (64 hexadecimal characters).");return}
    if(!/^[0-9a-fA-F]{64}$/.test(keyHex)){fail("Key must be 64 hexadecimal characters (256 bits).");return}
    if(!/^[0-9a-fA-F]{24}$/.test(ivHex)){fail("IV must be 24 hexadecimal characters (96 bits).");return}
    var cipherBytes=bdB64DecodeBytes(cipherB64);
    if(!cipherBytes){fail("Ciphertext is not valid Base64.");return}
    if(!crypto.subtle){fail("WebCrypto is not available in this browser context.");return}
    crypto.subtle.importKey("raw",bdHexToBytes(keyHex),"AES-GCM",false,["decrypt"])
      .then(function(key){
        return crypto.subtle.decrypt({name:"AES-GCM",iv:bdHexToBytes(ivHex)},key,cipherBytes);
      })
      .then(function(buf){
        setOut("dout",new TextDecoder().decode(buf));
        $("#dst",body).innerHTML=statusBox("ok","Decrypted ✓");
      })
      .catch(function(){
        fail("Decryption failed — the key, IV, or ciphertext is wrong, or the data was tampered with.");
      });
  };
  $("#cpPlain",body).onclick=function(e){copyText($("#dout",body).textContent,e.target)};
  generateKey();
};

/* ----- 73. Credit Card Validator ----- */
function bdCardCheck(raw){
  var v=String(raw).trim();
  if(!v)return {error:"Enter a card number.",fatal:true};
  if(/[^0-9 -]/.test(v)){
    return {error:"Card number must contain only digits, spaces, and hyphens.",fatal:true};
  }
  var digits=v.replace(/[ -]/g,"");
  if(!digits)return {error:"Enter a card number.",fatal:true};
  var sum=0,i,d;
  for(i=0;i<digits.length;i++){
    d=parseInt(digits[digits.length-1-i],10);
    if(i%2===1){d=d*2;if(d>9)d=d-9}
    sum+=d;
  }
  var luhn=sum%10===0;
  var len=digits.length,brand="Unknown";
  var first2=parseInt(digits.slice(0,2),10),first3=parseInt(digits.slice(0,3),10);
  var first4=parseInt(digits.slice(0,4),10),first6=parseInt(digits.slice(0,6),10);
  if(digits[0]==="4"&&(len===13||len===16||len===19))brand="Visa";
  else if(((first2>=51&&first2<=55)||(first4>=2221&&first4<=2720))&&len===16)brand="Mastercard";
  else if((first2===34||first2===37)&&len===15)brand="American Express";
  else if((first4===6011||(first6>=622126&&first6<=622925)||(first3>=644&&first3<=649)||first2===65)&&(len===16||len===19))brand="Discover";
  else if(first4>=3528&&first4<=3589&&len>=16&&len<=19)brand="JCB";
  else if(([5018,5020,5038,5893,6304,6759].indexOf(first4)>-1||(first4>=6761&&first4<=6763))&&len>=12&&len<=19)brand="Maestro";
  var formatted;
  if(brand==="American Express"){
    formatted=digits.slice(0,4)+" "+digits.slice(4,10)+" "+digits.slice(10);
  }else{
    formatted=digits.replace(/(.{4})/g,"$1 ").trim();
  }
  var checks=[
    {label:"Contains only digits (spaces and hyphens allowed)",ok:true},
    {label:"Length is 12–19 digits",ok:len>=12&&len<=19},
    {label:"Luhn check digit is correct",ok:luhn},
    {label:"Card brand recognized",ok:brand!=="Unknown"},
    {label:"Not a placeholder (repeated digit or leading zero)",ok:!/^(\d)\1+$/.test(digits)&&digits[0]!=="0"}
  ];
  var result={digits:digits,brand:brand,length:len,luhn:luhn,formatted:formatted,checks:checks};
  if(len<12||len>19){result.error="Card number must be 12 to 19 digits long.";return result}
  if(/^(\d)\1+$/.test(digits)||digits[0]==="0"){result.error="Invalid card number — a repeated-digit or leading-zero number is a placeholder, not a plausible card number.";return result}
  if(!luhn){result.error="Invalid card number — the check digit (Luhn) does not match.";return result}
  result.valid=true;
  return result;
}
BUILDERS["cc-valid"]=function(body){
  body.innerHTML='<label class="flabel">Card number</label>'+
  '<div class="row"><div><input type="text" class="mono" id="in" placeholder="4111 1111 1111 1111" spellcheck="false" autocomplete="off" inputmode="numeric" /></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Validate</button></div></div>'+
  '<div id="res"></div>'+
  bdNote("Format check only — a valid format does not mean the card is real, active, or has funds. Never enter a real card number into a tool you do not trust; this check runs locally and nothing is uploaded.");
  $("#run",body).onclick=function(){
    var r=bdCardCheck($("#in",body).value);
    if(r.fatal){$("#res",body).innerHTML=statusBox("err",r.error);return}
    var html=statusBox(r.valid?"ok":"err",r.valid?"Valid card number ✓":r.error)+bdChecks(r.checks);
    if(r.valid&&r.brand==="Unknown"){
      html+=bdNote("Valid format (Luhn check passed) — brand not recognized.");
    }
    html+=bdKv([
      ["Brand",r.brand],
      ["Length (digits)",String(r.length)],
      ["Luhn check",r.luhn?"Passed":"Failed"],
      ["Formatted number",r.formatted]
    ]);
    $("#res",body).innerHTML=html;
  };
};

/* ----- 74. IBAN Validator ----- */
var IBAN_LENGTHS={
AD:24,AE:23,AL:28,AT:20,AZ:28,BA:20,BE:16,BG:22,BH:22,BI:27,BR:29,BY:28,
CH:21,CR:22,CY:28,CZ:24,DE:22,DJ:27,DK:18,DO:28,EE:20,EG:29,ES:24,FI:18,
FK:18,FO:18,FR:27,GB:22,GE:22,GI:23,GL:18,GR:27,GT:28,HR:21,HU:28,IE:22,
IL:23,IQ:23,IS:26,IT:27,JO:30,KW:30,KZ:20,LB:28,LC:32,LI:21,LT:20,LU:20,
LV:21,LY:25,MC:27,MD:24,ME:22,MK:19,MR:27,MT:31,MU:30,NI:28,NL:18,NO:15,
PK:24,PL:28,PS:29,PT:25,QA:29,RO:24,RS:22,SA:24,SC:31,SD:18,SE:24,SI:19,
SK:24,SM:27,ST:25,SV:28,TL:23,TN:24,TR:26,UA:29,VA:22,VG:24,XK:20,YE:30};
var IBAN_COUNTRIES={AD:"Andorra",AE:"United Arab Emirates",AL:"Albania",AT:"Austria",
AZ:"Azerbaijan",BA:"Bosnia and Herzegovina",BE:"Belgium",BG:"Bulgaria",BH:"Bahrain",
BI:"Burundi",BR:"Brazil",BY:"Belarus",CH:"Switzerland",CR:"Costa Rica",CY:"Cyprus",
CZ:"Czechia",DE:"Germany",DJ:"Djibouti",DK:"Denmark",DO:"Dominican Republic",
EE:"Estonia",EG:"Egypt",ES:"Spain",FI:"Finland",FK:"Falkland Islands",
FO:"Faroe Islands",FR:"France",GB:"United Kingdom",GE:"Georgia",GI:"Gibraltar",
GL:"Greenland",GR:"Greece",GT:"Guatemala",HR:"Croatia",HU:"Hungary",IE:"Ireland",
IL:"Israel",IQ:"Iraq",IS:"Iceland",IT:"Italy",JO:"Jordan",KW:"Kuwait",
KZ:"Kazakhstan",LB:"Lebanon",LC:"Saint Lucia",LI:"Liechtenstein",LT:"Lithuania",
LU:"Luxembourg",LV:"Latvia",LY:"Libya",MC:"Monaco",MD:"Moldova",ME:"Montenegro",
MK:"North Macedonia",MR:"Mauritania",MT:"Malta",MU:"Mauritius",NI:"Nicaragua",
NL:"Netherlands",NO:"Norway",PK:"Pakistan",PL:"Poland",PS:"Palestine",PT:"Portugal",
QA:"Qatar",RO:"Romania",RS:"Serbia",SA:"Saudi Arabia",SC:"Seychelles",SD:"Sudan",
SE:"Sweden",SI:"Slovenia",SK:"Slovakia",SM:"San Marino",ST:"Sao Tome and Principe",
SV:"El Salvador",TL:"Timor-Leste",TN:"Tunisia",TR:"Turkiye",UA:"Ukraine",
VA:"Vatican City",VG:"British Virgin Islands",XK:"Kosovo",YE:"Yemen"};
function bdIbanCheck(raw){
  var normalized=String(raw).replace(/[ -]/g,"").toUpperCase();
  if(!normalized)return {error:"Enter an IBAN.",fatal:true};
  if(/[^A-Z0-9]/.test(normalized)){
    return {error:"An IBAN contains only letters (A–Z) and digits (0–9).",fatal:true};
  }
  if(normalized.length<15||normalized.length>34){
    return {error:"An IBAN is 15 to 34 characters long.",fatal:true};
  }
  var cc=normalized.slice(0,2);
  if(!IBAN_LENGTHS[cc]){
    return {error:"Unknown country code '"+cc+"' — the country is not in the IBAN registry used by this tool.",fatal:true};
  }
  /* BBAN structure (the part after country + check digits) for the
     countries with a fixed letter/digit pattern in the IBAN registry.
     Countries not listed get length + mod-97 only, and the checks list
     says so. Patterns are anchored; lengths already checked above. */
  var IBAN_BBAN={DE:/^\d{18}$/,GB:/^[A-Z]{4}\d{14}$/,FR:/^\d{10}[A-Z0-9]{11}\d{2}$/,
  ES:/^\d{20}$/,IT:/^[A-Z]\d{10}[A-Z0-9]{12}$/,NL:/^[A-Z]{4}\d{10}$/,
  CH:/^\d{5}[A-Z0-9]{12}$/,BE:/^\d{12}$/,AT:/^\d{16}$/,PL:/^\d{24}$/,EG:/^\d{25}$/,
  SA:/^\d{2}[A-Z0-9]{18}$/,AE:/^\d{19}$/,TR:/^\d{6}[A-Z0-9]{16}$/,IE:/^[A-Z]{4}\d{14}$/,
  PT:/^\d{21}$/,GR:/^\d{7}[A-Z0-9]{16}$/,CZ:/^\d{20}$/,HU:/^\d{24}$/,
  RO:/^[A-Z]{4}[A-Z0-9]{16}$/,SE:/^\d{20}$/,NO:/^\d{11}$/,DK:/^\d{14}$/,FI:/^\d{14}$/,
  LU:/^\d{3}[A-Z0-9]{13}$/,MT:/^[A-Z]{4}\d{5}[A-Z0-9]{18}$/,CY:/^\d{8}[A-Z0-9]{16}$/,
  HR:/^\d{17}$/,SK:/^\d{20}$/,SI:/^\d{15}$/,BG:/^[A-Z]{4}\d{6}[A-Z0-9]{8}$/,
  LT:/^\d{16}$/,LV:/^[A-Z]{4}[A-Z0-9]{13}$/,EE:/^\d{16}$/,IS:/^\d{22}$/,
  LI:/^\d{5}[A-Z0-9]{12}$/,MC:/^\d{10}[A-Z0-9]{11}\d{2}$/,SM:/^[A-Z]\d{10}[A-Z0-9]{12}$/,
  AD:/^\d{8}[A-Z0-9]{12}$/,GI:/^[A-Z]{4}[A-Z0-9]{15}$/,QA:/^[A-Z]{4}[A-Z0-9]{21}$/,
  KW:/^[A-Z]{4}[A-Z0-9]{22}$/,BH:/^[A-Z]{4}[A-Z0-9]{14}$/,JO:/^[A-Z]{4}\d{4}[A-Z0-9]{18}$/,
  IL:/^\d{19}$/,PK:/^[A-Z]{4}[A-Z0-9]{16}$/,UA:/^\d{6}[A-Z0-9]{19}$/,
  KZ:/^\d{3}[A-Z0-9]{13}$/,AZ:/^[A-Z]{4}[A-Z0-9]{20}$/,GE:/^[A-Z]{2}\d{16}$/,
  MD:/^[A-Z]{2}[A-Z0-9]{18}$/,AL:/^\d{8}[A-Z0-9]{16}$/,RS:/^\d{18}$/,ME:/^\d{18}$/,
  MK:/^\d{3}[A-Z0-9]{10}\d{2}$/,BA:/^\d{16}$/,XK:/^\d{16}$/,TN:/^\d{20}$/};
  var bbanPattern=IBAN_BBAN[cc]||null;
  var bbanOk=bbanPattern?bbanPattern.test(normalized.slice(4)):null;
  var checkDigitsOk=/^\d{2}$/.test(normalized.slice(2,4));
  var rearranged=normalized.slice(4)+normalized.slice(0,4);
  var rem=0,i,ch,digits;
  for(i=0;i<rearranged.length;i++){
    ch=rearranged[i];
    digits=(ch>="A"&&ch<="Z")?String(ch.charCodeAt(0)-55):ch;
    for(var j=0;j<digits.length;j++){
      rem=(rem*10+parseInt(digits[j],10))%97;
    }
  }
  var expected=IBAN_LENGTHS[cc];
  var result={
    normalized:normalized,countryCode:cc,country:IBAN_COUNTRIES[cc],
    expected:expected,actual:normalized.length,mod97:rem,
    formatted:normalized.replace(/(.{4})/g,"$1 ").trim(),
    checks:[
      {label:"Contains only letters and digits",ok:true},
      {label:"Country code is in the IBAN registry",ok:true},
      {label:"Length matches the country ("+expected+" characters)",ok:normalized.length===expected},
      {label:"Check digits are numeric",ok:checkDigitsOk},
      {label:bbanOk===null?"BBAN structure (not checked for this country \u2014 length and checksum only)"
                           :"BBAN structure matches the country format",ok:bbanOk!==false},
      {label:"Check digits are correct (mod-97 = 1)",ok:rem===1}
    ]
  };
  if(normalized.length!==expected){
    result.error="IBANs from "+result.country+" are "+expected+" characters long — this one has "+normalized.length+".";
    return result;
  }
  if(!checkDigitsOk){
    result.error="Invalid IBAN — the two check digits after the country code must be numbers.";
    return result;
  }
  if(bbanOk===false){
    result.error="Invalid IBAN — the account part (BBAN) does not match the "+result.country+" format of letters and digits.";
    return result;
  }
  if(rem!==1){
    result.error="Invalid IBAN — the check digits (mod-97) do not match.";
    return result;
  }
  result.valid=true;
  return result;
}
BUILDERS["iban-valid"]=function(body){
  body.innerHTML='<label class="flabel">IBAN</label>'+
  '<div class="row"><div><input type="text" class="mono" id="in" placeholder="GB29 NWBK 6016 1331 9268 19" spellcheck="false" /></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Validate</button></div></div>'+
  '<div id="res"></div>'+
  bdNote("Format and checksum check only — it does not prove the account exists or belongs to anyone. This tool cannot verify account ownership.");
  $("#run",body).onclick=function(){
    var r=bdIbanCheck($("#in",body).value);
    if(r.fatal){$("#res",body).innerHTML=statusBox("err",r.error);return}
    $("#res",body).innerHTML=statusBox(r.valid?"ok":"err",r.valid?"Valid IBAN ✓":r.error)+
      bdChecks(r.checks)+bdKv([
        ["Country",r.country+" ("+r.countryCode+")"],
        ["Expected length",String(r.expected)],
        ["Actual length",String(r.actual)],
        ["Formatted IBAN",r.formatted]
      ]);
  };
};

/* ----- 75. Phone Validator ----- */
var CALLING_CODES={"1":"United States / Canada (NANP)","7":"Russia / Kazakhstan",
"20":"Egypt","27":"South Africa","31":"Netherlands","33":"France","34":"Spain",
"39":"Italy","41":"Switzerland","43":"Austria","44":"United Kingdom","48":"Poland",
"49":"Germany","52":"Mexico","55":"Brazil","60":"Malaysia","61":"Australia",
"62":"Indonesia","63":"Philippines","64":"New Zealand","65":"Singapore","81":"Japan",
"82":"South Korea","84":"Vietnam","86":"China","90":"Turkiye","91":"India",
"353":"Ireland","380":"Ukraine","966":"Saudi Arabia","971":"United Arab Emirates",
"972":"Israel"};
var BD_PHONE_LENGTHS={"1":[11,11],"44":[12,12],"20":[12,12],"49":[10,13],
"33":[11,11],"91":[12,12],"966":[12,12],"971":[12,12]};
function bdPhoneCheck(raw,selectedCode){
  var v=String(raw).trim();
  if(!v)return {error:"Enter a phone number.",fatal:true};
  var stripped=v.replace(/[ .()-]/g,"");
  if(!/^\+?\d+$/.test(stripped)){
    return {error:"Phone numbers may only contain digits, spaces, hyphens, dots, parentheses, and a leading +.",fatal:true};
  }
  var digits,international=false;
  if(stripped.indexOf("+")===0){
    international=true;digits=stripped.slice(1);
  }else if(stripped.indexOf("00")===0){
    international=true;digits=stripped.slice(2);
  }else if(selectedCode){
    digits=selectedCode+(stripped[0]==="0"?stripped.slice(1):stripped);
    international=true;
  }else{
    digits=stripped;
  }
  var checks=[
    {label:"Contains only allowed characters",ok:true},
    {label:"Starts with + (or 00, or a selected country)",ok:international},
    {label:"Country calling code is known",ok:false},
    {label:"Total length is 7–15 digits (E.164)",ok:digits.length>=7&&digits.length<=15}
  ];
  if(international&&digits[0]==="0"){
    return {error:"A number in international format must not start with 0 after the +.",checks:checks};
  }
  if(digits.length<7){
    return {error:"Phone number is too short — E.164 numbers have 7 to 15 digits.",checks:checks};
  }
  if(digits.length>15){
    return {error:"Phone number is too long — E.164 numbers have at most 15 digits.",checks:checks};
  }
  if(!international){
    return {error:"Select a country to validate a national (non-international) number, or enter the number in international format starting with +.",checks:checks};
  }
  var code=null,i,prefix;
  for(i=3;i>=1;i--){
    prefix=digits.slice(0,i);
    if(CALLING_CODES[prefix]){code=prefix;break}
  }
  if(!code){
    return {error:"Unknown country calling code '+"+digits.slice(0,3)+"' — it is not in the table used by this tool.",checks:checks};
  }
  checks[2].ok=true;
  var country=CALLING_CODES[code];
  var result={normalized:"+"+digits,code:code,country:country,total:digits.length,checks:checks};
  var rule=BD_PHONE_LENGTHS[code];
  if(rule){
    var lengthOk=digits.length>=rule[0]&&digits.length<=rule[1];
    checks.push({label:"Length is normal for "+country,ok:lengthOk});
    if(!lengthOk){
      result.error=rule[0]===rule[1]
        ?"Numbers from "+country+" normally have "+rule[0]+" digits in total — this one has "+digits.length+"."
        :"Numbers from "+country+" normally have "+rule[0]+" to "+rule[1]+" digits in total — this one has "+digits.length+".";
      return result;
    }
  }
  result.valid=true;
  return result;
}
BUILDERS["phone-valid"]=function(body){
  var options='<option value="">Auto-detect (from +code)</option>'+
    Object.keys(CALLING_CODES).map(function(code){
      return '<option value="'+code+'">'+esc(CALLING_CODES[code])+" (+"+code+")</option>";
    }).join("");
  body.innerHTML='<label class="flabel">Phone number</label>'+
  '<input type="text" class="mono" id="in" placeholder="+44 20 7123 4567" spellcheck="false" />'+
  '<label class="flabel">Country (for national numbers)</label>'+
  '<select id="country">'+options+"</select>"+
  '<div class="btnrow"><button class="btn" id="run" type="button">Validate</button></div>'+
  '<div id="res"></div>'+
  bdNote("Format check only — it does not check whether the number is assigned, active, or belongs to anyone, and it does not identify the carrier. Extensions (ext. 123, x123) are not supported.");
  $("#run",body).onclick=function(){
    var r=bdPhoneCheck($("#in",body).value,$("#country",body).value);
    if(r.fatal){$("#res",body).innerHTML=statusBox("err",r.error);return}
    var html=statusBox(r.valid?"ok":"err",r.valid?"Valid phone number format ✓":r.error)+bdChecks(r.checks);
    if(r.normalized){
      html+=bdKv([
        ["Normalized (E.164)",r.normalized],
        ["Country calling code","+"+r.code],
        ["Country",r.country],
        ["Total digits",String(r.total)]
      ]);
    }
    $("#res",body).innerHTML=html;
  };
};

/* ----- 76. Password Strength Checker ----- */
var COMMON_PASSWORDS=["123456","password","123456789","12345678","12345","111111",
"1234567","sunshine","qwerty","iloveyou","princess","admin","welcome","666666","abc123",
"football","123123","monkey","654321","charlie","aa123456","donald","password1",
"qwerty123","letmein","dragon","master","1234567890","superman","michael","shadow",
"ashley","bailey","passw0rd","1234","000000","liverpool","chelsea","arsenal",
"whatever","jordan","killer","trustno1","solo","starwars","freedom","hello",
"123321","baseball","superman1","jesus","ninja","mustang","password123"];
var COMMON_WORDS=["password","sunshine","monkey","dragon","football","master","shadow",
"superman","batman","qwerty","letmein","welcome","admin","princess","iloveyou","charlie",
"michael","jordan","ashley","bailey","liverpool","chelsea","arsenal","starwars","freedom",
"hello","killer","solo","trustno1","whatever","cheese","computer","internet","secret",
"flower","summer","winter","autumn","spring","orange","banana","chocolate","cookie",
"tiger","lion","eagle","soccer","hockey","baseball"];
function bdLeetNormalize(s){
  var map={"0":"o","1":"i","3":"e","4":"a","5":"s","7":"t","@":"a","$":"s","!":"i","+":"t"};
  return s.toLowerCase().split("").map(function(c){return map[c]||c}).join("");
}
function bdHasSequence(pw){
  var s=pw.toLowerCase(),run=1,dir=0,i,diff,sameClass;
  function cls(c){return c>="a"&&c<="z"?"a":c>="0"&&c<="9"?"0":""}
  for(i=1;i<s.length;i++){
    sameClass=cls(s[i])&&cls(s[i])===cls(s[i-1]);
    diff=s.charCodeAt(i)-s.charCodeAt(i-1);
    if(sameClass&&(diff===1||diff===-1)&&(dir===0||dir===diff)){
      dir=diff;run++;
      if(run>=3)return true;
    }else if(sameClass&&(diff===1||diff===-1)){
      dir=diff;run=2;
    }else{
      dir=0;run=1;
    }
  }
  return false;
}
function bdHasKeyboard(pw){
  var s=pw.toLowerCase();
  var rows=["1234567890","qwertyuiop","asdfghjkl","zxcvbnm",
    "1qaz","2wsx","3edc","4rfv","5tgb","6yhn","7ujm","!qaz"];
  for(var r=0;r<rows.length;r++){
    var row=rows[r],rev=row.split("").reverse().join("");
    for(var i=0;i+3<=row.length;i++){
      var sub=row.substr(i,3),rsub=rev.substr(i,3);
      if(s.indexOf(sub)>-1||s.indexOf(rsub)>-1)return true;
    }
  }
  return false;
}
function bdCrackTime(entropy,rate){
  if(entropy<=0)return "instantly";
  var seconds=Math.pow(2,entropy)/rate;
  if(seconds<1)return "less than a second";
  var units=[["year",365.25*86400],["day",86400],["hour",3600],["minute",60],["second",1]];
  for(var i=0;i<units.length;i++){
    var value=seconds/units[i][1];
    if(value>=1){
      if(units[i][0]==="year"&&value>1e9)return "more than a billion years";
      var rounded=Number(value.toPrecision(2));
      var text=rounded.toLocaleString("en-US",{maximumFractionDigits:2});
      return text+" "+units[i][0]+(rounded===1?"":"s");
    }
  }
  return "less than a second";
}
function bdPasswordAnalyze(pw){
  var hasLower=/[a-z]/.test(pw),hasUpper=/[A-Z]/.test(pw);
  var hasDigit=/[0-9]/.test(pw),hasSymbol=/[^A-Za-z0-9\s]/.test(pw); /* a space is a separator, not a symbol */
  var normalized=bdLeetNormalize(pw);
  /* Leet-normalized exact match for word passwords; raw exact match for
     all-digit PINs (digits normalize to letters, so "12345678" would
     otherwise never match the list). */
  var commonExact=COMMON_PASSWORDS.indexOf(normalized)>-1||
    (/^\d+$/.test(pw)&&COMMON_PASSWORDS.indexOf(pw)>-1);
  var sequence=bdHasSequence(pw),keyboard=bdHasKeyboard(pw);
  var repeatRuns=(pw.match(/(.)\1{2,}/g)||[]).length;
  var commonWord=null;
  COMMON_WORDS.forEach(function(w){
    /* "qwerty" as a keyboard row is already penalized as a keyboard
       pattern; do not count the same weakness twice. */
    if(w==="qwerty"&&keyboard)return;
    if(normalized.indexOf(w)>-1&&(!commonWord||w.length>commonWord.length))commonWord=w;
  });
  var words=pw.trim()?pw.trim().split(/\s+/):[];
  var passphrase=words.length>=3;
  var entropy,reason=null;
  if(commonExact){
    entropy=0;reason="This is one of the most common passwords.";
  }else if(passphrase){
    /* 12.9 bits per word = a Diceware-style list of 7,776 words
       (log2(7776) \u2248 12.92), assuming words chosen at random. */
    var digitCount=(pw.match(/[0-9]/g)||[]).length;
    var symbolCount=(pw.match(/[^A-Za-z0-9\s]/g)||[]).length;
    entropy=words.length*12.9+digitCount*(Math.log(10)/Math.log(2))+symbolCount*5;
  }else if(pw.length>0&&pw.split("").every(function(c){return c===pw[0]})){
    entropy=0;reason="All characters are identical.";
  }else{
    var pool=(hasLower?26:0)+(hasUpper?26:0)+(hasDigit?10:0)+(hasSymbol?32:0);
    entropy=pool>0?pw.length*(Math.log(pool)/Math.log(2)):0;
    if(commonWord)entropy-=25;
    if(repeatRuns)entropy-=Math.min(20,repeatRuns*10);
    if(sequence)entropy-=15;
    if(keyboard)entropy-=15;
    if(/(19|20)\d\d/.test(pw))entropy-=10;
    if(entropy<0)entropy=0;
  }
  var verdict,kind;
  if(entropy<28){verdict="Very weak";kind="err"}
  else if(entropy<36){verdict="Weak";kind="err"}
  else if(entropy<60){verdict="Fair";kind="warn"}
  else if(entropy<80){verdict="Good";kind="ok"}
  else if(entropy<128){verdict="Strong";kind="ok"}
  else{verdict="Excellent";kind="ok"}
  var suggestions=[];
  if(entropy>=60){
    suggestions=["Strong password — store it in a password manager and do not reuse it."];
  }else{
    if(pw.length<12)suggestions.push("Make it at least 12 characters long (16+ is better).");
    if(!hasUpper)suggestions.push("Add uppercase letters (A–Z).");
    if(!hasLower)suggestions.push("Add lowercase letters (a–z).");
    if(!hasDigit)suggestions.push("Add digits (0–9).");
    if(!hasSymbol)suggestions.push("Add symbols (!@#$…).");
    if(commonWord)suggestions.push("Avoid the common word “"+commonWord+"” — attackers try it first.");
    if(sequence||keyboard)suggestions.push("Avoid sequences (abc, 123) and keyboard rows (qwerty).");
    if(repeatRuns)suggestions.push("Avoid repeating the same character.");
    if(passphrase&&words.length<5)suggestions.push("Use 5 or more random words for a passphrase.");
    suggestions=suggestions.slice(0,5);
  }
  return {
    entropy:entropy,verdict:verdict,kind:kind,reason:reason,
    passphrase:passphrase,wordCount:words.length,
    commonExact:commonExact,commonWord:commonWord,
    sequence:sequence,keyboard:keyboard,repeatRuns:repeatRuns,
    checks:[
      {label:"At least 12 characters",ok:pw.length>=12},
      {label:"Uppercase letters (A–Z)",ok:hasUpper},
      {label:"Lowercase letters (a–z)",ok:hasLower},
      {label:"Digits (0–9)",ok:hasDigit},
      {label:"Symbols (!@#$…)",ok:hasSymbol},
      {label:"No common password or common word",ok:!commonExact&&!commonWord},
      {label:"No sequence or keyboard pattern",ok:!sequence&&!keyboard},
      {label:"No repeated character",ok:repeatRuns===0}
    ],
    suggestions:suggestions,
    offline:bdCrackTime(entropy,1e10),
    online:bdCrackTime(entropy,100)
  };
}
BUILDERS["password-strength"]=function(body){
  body.innerHTML='<label class="flabel">Password</label>'+
  '<div class="row"><div><input type="password" class="mono" id="in" placeholder="Type a password to check…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="toggle" type="button" aria-label="Show password" aria-pressed="false">Show</button></div></div>'+
  '<div id="st"></div><div id="meterBox"></div><div id="res"></div>'+
  bdNote("Checked locally in your browser — the password is never sent anywhere and never stored. Model: passphrases are scored at about 12.9 bits per word (random words from a 7,776-word list); other passwords by character-pool size minus pattern penalties. This is an estimate, not a guarantee: a password can be strong here and still be unsafe if it was leaked before or is reused elsewhere.");
  $("#toggle",body).onclick=function(){
    var input=$("#in",body);
    var show=input.type==="password";
    input.type=show?"text":"password";
    var tbtn=$("#toggle",body);
    tbtn.textContent=show?"Hide":"Show";
    tbtn.setAttribute("aria-pressed",show?"true":"false");
    tbtn.setAttribute("aria-label",show?"Hide password":"Show password");
  };
  function render(){
    var pw=$("#in",body).value;
    if(!pw){
      $("#st",body).innerHTML=statusBox("warn","Enter a password to check.");
      $("#meterBox",body).innerHTML="";
      $("#res",body).innerHTML="";
      return;
    }
    var r=bdPasswordAnalyze(pw);
    /* Penalized common passwords can compute to ~2 bits, which reads as
       absurd precision; show a floor instead of a fake-exact number. */
    var shown=r.entropy<10?"under 10":Math.min(r.entropy,256).toFixed(1);
    $("#st",body).innerHTML=statusBox(r.kind,
      r.verdict+" — "+(r.entropy<10?"under 10 bits of entropy":"about "+shown+" bits of entropy")+(r.reason?". "+r.reason:""));
    $("#meterBox",body).innerHTML='<div class="meter"><i style="width:'+
      Math.min(100,r.entropy/1.28)+'%"></i></div>';
    $("#res",body).innerHTML=bdKv([
        ["Entropy (bits)",shown],
        ["Offline crack time (10 billion guesses/second)",r.offline],
        ["Online crack time (100 guesses/second)",r.online]
      ])+bdChecks(r.checks)+
      (r.suggestions.length
        ?'<label class="flabel">Suggestions</label><ul>'+
          r.suggestions.map(function(s){return "<li>"+esc(s)+"</li>"}).join("")+"</ul>"
        :"");
  }
  $("#in",body).addEventListener("input",debounce(render,150));
  render();
};

/* ----- 77. Color Contrast Checker ----- */
function bdParseColor(v){
  v=String(v).trim();
  var named=NAMED_COLORS[v.toLowerCase()];
  if(named)v=named;
  var m=/^#?([0-9a-f]{6})$/i.exec(v)||/^#?([0-9a-f]{3})$/i.exec(v);
  if(!m)return null;
  var h=m[1].toLowerCase();
  if(h.length===3)h=h.split("").map(function(c){return c+c}).join("");
  return {
    r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),
    hex:"#"+h
  };
}
function bdLuminance(c){
  function lin(channel){
    var s=channel/255;
    return s<=0.03928?s/12.92:Math.pow((s+0.055)/1.055,2.4);
  }
  return 0.2126*lin(c.r)+0.7152*lin(c.g)+0.0722*lin(c.b);
}
function bdContrastRatio(fg,bg){
  var l1=bdLuminance(fg),l2=bdLuminance(bg);
  var lighter=Math.max(l1,l2),darker=Math.min(l1,l2);
  return (lighter+0.05)/(darker+0.05);
}
BUILDERS["color-contrast"]=function(body){
  body.innerHTML='<div class="row"><div><label class="flabel">Foreground (text) color</label>'+
  '<input type="text" class="mono" id="fg" value="#0e7a5f" spellcheck="false" /></div>'+
  '<div style="flex:0 1 110px"><label class="flabel">Picker</label><input type="color" id="fgPicker" value="#0e7a5f" /></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="swap" type="button">Swap colors</button></div>'+
  '<div class="row"><div><label class="flabel">Background color</label>'+
  '<input type="text" class="mono" id="bg" value="#ffffff" spellcheck="false" /></div>'+
  '<div style="flex:0 1 110px"><label class="flabel">Picker</label><input type="color" id="bgPicker" value="#ffffff" /></div></div>'+
  '<div id="st"></div><div id="res"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy ratio</button></div>'+
  bdNote("WCAG 2.1 contrast ratio. A pass here is about legibility only — it does not check color blindness or design quality.");
  var lastRatio="";
  function fail(msg){
    $("#st",body).innerHTML=statusBox("err",msg);
    $("#res",body).innerHTML="";lastRatio="";
  }
  function render(){
    var fgRaw=$("#fg",body).value,bgRaw=$("#bg",body).value;
    if(!fgRaw.trim()){fail("Enter a foreground color.");return}
    if(!bgRaw.trim()){fail("Enter a background color.");return}
    var fg=bdParseColor(fgRaw);
    if(!fg){fail("Invalid color — enter a HEX value like #0e7a5f or a CSS color name like red");return}
    var bg=bdParseColor(bgRaw);
    if(!bg){fail("Invalid color — enter a HEX value like #0e7a5f or a CSS color name like red");return}
    $("#st",body).innerHTML="";
    $("#fgPicker",body).value=fg.hex;
    $("#bgPicker",body).value=bg.hex;
    var ratio=bdContrastRatio(fg,bg);
    lastRatio=ratio.toFixed(2)+" : 1";
    /* Pass/fail is decided on the unrounded ratio. */
    var rows=[
      ["AA normal text","≥ 4.5:1",ratio>=4.5],
      ["AA large text","≥ 3:1",ratio>=3],
      ["AAA normal text","≥ 7:1",ratio>=7],
      ["AAA large text","≥ 4.5:1",ratio>=4.5]
    ];
    $("#res",body).innerHTML=bdKv([["Contrast ratio",lastRatio]])+
      '<table class="data"><tr><th>Check</th><th>Requirement</th><th>Result</th></tr>'+
      rows.map(function(row){
        return "<tr><td>"+esc(row[0])+"</td><td>"+esc(row[1])+"</td><td>"+
          (row[2]?"Pass ✓":"Fail ✗")+"</td></tr>";
      }).join("")+"</table>"+
      bdNote("Large text = 18pt (24px) or larger, or 14pt (18.66px) or larger when bold (WCAG 2.1).")+
      '<div class="swatch" style="height:auto;padding:12px;background:'+bg.hex+";color:"+fg.hex+'">'+
      "The quick brown fox jumps over the lazy dog</div>"+
      '<div class="swatch" style="height:auto;padding:12px;background:'+bg.hex+";color:"+fg.hex+
      ';font-size:1.5rem;font-weight:700">Large text preview</div>';
  }
  ["fg","bg"].forEach(function(id){
    $("#"+id,body).addEventListener("input",render);
  });
  $("#fgPicker",body).addEventListener("input",function(){
    $("#fg",body).value=$("#fgPicker",body).value;render();
  });
  $("#bgPicker",body).addEventListener("input",function(){
    $("#bg",body).value=$("#bgPicker",body).value;render();
  });
  $("#swap",body).onclick=function(){
    var tmp=$("#fg",body).value;
    $("#fg",body).value=$("#bg",body).value;
    $("#bg",body).value=tmp;
    render();
  };
  $("#cp",body).onclick=function(e){copyText(lastRatio,e.target)};
  render();
};

/* ----- 78. Number Base Converter ----- */
function bdBaseParse(field,value){
  var v=String(value).trim();
  if(!v||v==="-")return {empty:true};
  var sign=1;
  if(v[0]==="-"){sign=-1;v=v.slice(1)}
  var prefix={bin:"0b",oct:"0o",hex:"0x"}[field];
  if(prefix&&v.toLowerCase().indexOf(prefix)===0)v=v.slice(2);
  if(!v)return {empty:true};
  var patterns={
    bin:[/^[01]+$/,"Invalid binary digit — binary uses only 0 and 1.",2],
    oct:[/^[0-7]+$/,"Invalid octal digit — octal uses only 0 to 7.",8],
    dec:[/^[0-9]+$/,"Decimal input must be a whole number — fractions are not supported.",10],
    hex:[/^[0-9a-fA-F]+$/,"Invalid hexadecimal digit — hexadecimal uses 0–9 and a–f.",16]
  };
  var spec=patterns[field];
  if(!spec[0].test(v))return {error:spec[1]};
  var n=sign*parseInt(v,spec[2]);
  if(Math.abs(n)>9007199254740991){
    return {error:"Number is too large — this tool supports integers up to 9,007,199,254,740,991 (2^53 − 1)."};
  }
  return {value:n===0?0:n};
}
BUILDERS["base-convert"]=function(body){
  body.innerHTML='<div class="row">'+
  '<div><label class="flabel">Binary</label><input type="text" class="mono" id="bin" spellcheck="false" /></div>'+
  '<div><label class="flabel">Octal</label><input type="text" class="mono" id="oct" spellcheck="false" /></div></div>'+
  '<div class="row">'+
  '<div><label class="flabel">Decimal</label><input type="text" class="mono" id="dec" value="255" spellcheck="false" /></div>'+
  '<div><label class="flabel">Hexadecimal</label><input type="text" class="mono" id="hex" spellcheck="false" /></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cpAll" type="button">Copy all</button></div>'+
  '<div id="st"></div>'+
  bdNote("Whole numbers only — fractions are not supported. The largest supported value is 9,007,199,254,740,991 (2^53 − 1), the largest integer JavaScript represents exactly.");
  var fields={bin:2,oct:8,dec:10,hex:16};
  function convert(source){
    var r=bdBaseParse(source,$("#"+source,body).value);
    if(r.empty||r.error){
      Object.keys(fields).forEach(function(id){
        if(id!==source)$("#"+id,body).value="";
      });
      $("#st",body).innerHTML=r.error?statusBox("err",r.error):"";
      return;
    }
    $("#st",body).innerHTML="";
    Object.keys(fields).forEach(function(id){
      if(id!==source)$("#"+id,body).value=r.value.toString(fields[id]);
    });
  }
  Object.keys(fields).forEach(function(id){
    $("#"+id,body).addEventListener("input",function(){convert(id)});
  });
  $("#cpAll",body).onclick=function(e){
    copyText("Binary: "+$("#bin",body).value+"\nOctal: "+$("#oct",body).value+
      "\nDecimal: "+$("#dec",body).value+"\nHexadecimal: "+$("#hex",body).value,e.target);
  };
  convert("dec");
};

/* ----- 79. Data Size Converter ----- */
var BD_DATA_UNITS=[
  ["Bit",0.125],["Byte",1],["Kilobyte (KB, 10^3)",1e3],["Megabyte (MB, 10^6)",1e6],
  ["Gigabyte (GB, 10^9)",1e9],["Terabyte (TB, 10^12)",1e12],["Petabyte (PB, 10^15)",1e15],
  ["Kibibit (Kib, 2^10 bits)",128],["Mebibit (Mib)",131072],["Gibibit (Gib)",134217728],
  ["Kibibyte (KiB, 1024)",1024],["Mebibyte (MiB)",1048576],["Gibibyte (GiB)",1073741824],
  ["Tebibyte (TiB)",1099511627776],["Pebibyte (PiB)",1125899906842624]
];
function bdDataSize(valueStr,fromFactor,toFactor){
  var v=String(valueStr).trim();
  if(!v)return {error:"Enter a value."};
  var n=Number(v);
  if(isNaN(n)||!isFinite(n))return {error:"Enter a numeric value."};
  if(n<0)return {error:"Size cannot be negative."};
  /* Values beyond Number.MAX_SAFE_INTEGER are accepted as approximate. */
  var result=n*fromFactor/toFactor;
  var pretty=Math.abs(result)>=1e12||(Math.abs(result)<1e-6&&result!==0)
    ?result.toExponential(4)
    :String(Math.round(result*1e8)/1e8);
  return {result:result,pretty:pretty};
}
BUILDERS["data-size"]=function(body){
  var options=BD_DATA_UNITS.map(function(u,i){
    return '<option value="'+i+'">'+esc(u[0])+"</option>";
  }).join("");
  body.innerHTML='<div class="row"><div><label class="flabel">Category</label>'+
  '<select id="cat" disabled><option>Data</option></select></div>'+
  '<div><label class="flabel">Value</label><input type="text" class="mono" id="val" value="1" inputmode="decimal" spellcheck="false" /></div></div>'+
  '<div class="row"><div><label class="flabel">From</label><select id="from">'+options+'</select></div>'+
  '<div><label class="flabel">To</label><select id="to">'+options+'</select></div>'+
  '<div class="shrink"><button class="btn" id="swap" type="button">Swap ⇅</button></div></div>'+
  '<div id="res"></div>'+
  '<div class="btnrow"><button class="btn secondary" id="cp" type="button">Copy result</button></div>'+
  bdNote("KB = 1,000 bytes (decimal, SI — what storage makers use); KiB = 1,024 bytes (binary, IEC — what operating systems usually show). A '1 TB' drive is 1,000,000,000,000 bytes, which is about 0.91 TiB.");
  $("#from",body).value="4";
  $("#to",body).value="12";
  var lastResult="";
  function convert(){
    var from=BD_DATA_UNITS[Number($("#from",body).value)];
    var to=BD_DATA_UNITS[Number($("#to",body).value)];
    var r=bdDataSize($("#val",body).value,from[1],to[1]);
    if(r.error){
      $("#res",body).innerHTML=statusBox("err",r.error);
      lastResult="";
      return;
    }
    lastResult=r.pretty+" "+to[0];
    $("#res",body).innerHTML=bdKv([["Result",lastResult]]);
  }
  ["val","from","to"].forEach(function(id){
    $("#"+id,body).addEventListener("input",convert);
    $("#"+id,body).addEventListener("change",convert);
  });
  $("#swap",body).onclick=function(){
    var tmp=$("#from",body).value;
    $("#from",body).value=$("#to",body).value;
    $("#to",body).value=tmp;
    convert();
  };
  $("#cp",body).onclick=function(e){copyText(lastResult,e.target)};
  convert();
};

/* ----- 80. Timezone Converter ----- */
var BD_TZ_FALLBACK=["UTC","America/New_York","America/Chicago","America/Denver",
"America/Los_Angeles","America/Toronto","America/Mexico_City","America/Sao_Paulo",
"America/Argentina/Buenos_Aires","Europe/London","Europe/Paris","Europe/Berlin",
"Europe/Madrid","Europe/Rome","Europe/Moscow","Europe/Istanbul","Africa/Cairo",
"Africa/Johannesburg","Africa/Lagos","Asia/Dubai","Asia/Karachi","Asia/Kolkata",
"Asia/Dhaka","Asia/Bangkok","Asia/Singapore","Asia/Shanghai","Asia/Hong_Kong",
"Asia/Tokyo","Asia/Seoul","Australia/Sydney","Australia/Melbourne","Australia/Perth",
"Pacific/Auckland","Pacific/Honolulu"];
var BD_MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var bdTzFormatters={};
function bdTzFormatter(zone){
  if(!bdTzFormatters[zone]){
    bdTzFormatters[zone]=new Intl.DateTimeFormat("en-US",{
      timeZone:zone,hourCycle:"h23",year:"numeric",month:"2-digit",day:"2-digit",
      hour:"2-digit",minute:"2-digit",second:"2-digit"
    });
  }
  return bdTzFormatters[zone];
}
function bdTzWallParts(zone,instantMs){
  var parts={},list=bdTzFormatter(zone).formatToParts(new Date(instantMs)),i;
  for(i=0;i<list.length;i++)parts[list[i].type]=list[i].value;
  return {
    y:parseInt(parts.year,10),mo:parseInt(parts.month,10),d:parseInt(parts.day,10),
    h:parseInt(parts.hour,10)%24,mi:parseInt(parts.minute,10),s:parseInt(parts.second,10)
  };
}
function bdTzOffsetMs(zone,instantMs){
  var p=bdTzWallParts(zone,instantMs);
  return Date.UTC(p.y,p.mo-1,p.d,p.h,p.mi,p.s)-instantMs;
}
function bdSameWall(p,wall){
  return p.y===wall.y&&p.mo===wall.mo&&p.d===wall.d&&p.h===wall.h&&p.mi===wall.mi;
}
function bdPad2(n){return (n<10?"0":"")+n}
function bdWallDateText(wall){
  return wall.d+" "+BD_MONTHS[wall.mo-1]+" "+wall.y;
}
function bdTzWallToUtc(zone,wall){
  var guess=Date.UTC(wall.y,wall.mo-1,wall.d,wall.h,wall.mi);
  var off1=bdTzOffsetMs(zone,guess);
  var utc=guess-off1;
  var off2=bdTzOffsetMs(zone,utc);
  if(off2!==off1)utc=guess-off2;
  if(bdSameWall(bdTzWallParts(zone,utc),wall)){
    /* Valid wall time — but it may occur twice (clocks went back). Check
       the offsets either side; an alternate instant that also formats
       back to the same wall time proves ambiguity. Keep the earlier. */
    var offUtc=bdTzOffsetMs(zone,utc);
    var candidates=[bdTzOffsetMs(zone,utc-7200000),bdTzOffsetMs(zone,utc+7200000)];
    for(var i=0;i<candidates.length;i++){
      if(candidates[i]===offUtc)continue;
      var alt=guess-candidates[i];
      if(alt!==utc&&bdSameWall(bdTzWallParts(zone,alt),wall)){
        var earlier=Math.min(utc,alt);
        var earlierDate=new Date(earlier);
        return {
          utcMs:earlier,
          warning:bdPad2(wall.h)+":"+bdPad2(wall.mi)+" on "+bdWallDateText(wall)+
            " occurs twice in "+zone+" — daylight saving ends and clocks go back. "+
            "The earlier occurrence ("+bdPad2(earlierDate.getUTCHours())+":"+
            bdPad2(earlierDate.getUTCMinutes())+" UTC) is shown."
        };
      }
    }
    return {utcMs:utc,warning:null};
  }
  /* DST gap: the wall time does not exist. Binary-search the transition
     instant, shift the wall time forward by the gap, and convert that. */
  var lo=utc-7200000,hi=utc+7200000,offLo=bdTzOffsetMs(zone,lo);
  while(hi-lo>1000){
    var mid=lo+Math.floor((hi-lo)/2000)*1000;
    if(bdTzOffsetMs(zone,mid)===offLo)lo=mid;else hi=mid;
  }
  var transition=hi;
  var offBefore=bdTzOffsetMs(zone,transition-1000);
  var offAfter=bdTzOffsetMs(zone,transition+1000);
  var gap=offAfter-offBefore;
  var correctedGuess=guess+gap;
  var correctedDate=new Date(correctedGuess);
  var correctedWall={
    y:correctedDate.getUTCFullYear(),mo:correctedDate.getUTCMonth()+1,
    d:correctedDate.getUTCDate(),h:correctedDate.getUTCHours(),mi:correctedDate.getUTCMinutes()
  };
  var jumpFrom=new Date(transition+offBefore);
  var jumpTo=new Date(transition+offAfter);
  return {
    utcMs:correctedGuess-offAfter,
    warning:bdPad2(wall.h)+":"+bdPad2(wall.mi)+" on "+bdWallDateText(wall)+
      " does not exist in "+zone+" — clocks jump forward from "+
      bdPad2(jumpFrom.getUTCHours())+":"+bdPad2(jumpFrom.getUTCMinutes())+" to "+
      bdPad2(jumpTo.getUTCHours())+":"+bdPad2(jumpTo.getUTCMinutes())+
      ". The closest valid time ("+bdPad2(correctedWall.h)+":"+bdPad2(correctedWall.mi)+
      ") is shown instead."
  };
}
function bdTzOffsetText(zone,instantMs){
  var totalMinutes=Math.round(bdTzOffsetMs(zone,instantMs)/60000);
  if(totalMinutes===0)return "GMT+0";
  var sign=totalMinutes<0?"-":"+";
  var abs=Math.abs(totalMinutes);
  var hours=Math.floor(abs/60),minutes=abs%60;
  return "GMT"+sign+hours+(minutes?":"+bdPad2(minutes):"");
}
function bdTzFormatConverted(zone,instantMs){
  var fmt=new Intl.DateTimeFormat("en-US",{
    timeZone:zone,weekday:"short",day:"numeric",month:"short",year:"numeric",
    hour:"2-digit",minute:"2-digit",hourCycle:"h23"
  });
  var parts={},list=fmt.formatToParts(new Date(instantMs)),i;
  for(i=0;i<list.length;i++)parts[list[i].type]=list[i].value;
  return parts.weekday+", "+parts.day+" "+parts.month+" "+parts.year+", "+
    bdPad2(parseInt(parts.hour,10)%24)+":"+parts.minute+
    " ("+bdTzOffsetText(zone,instantMs)+")";
}
BUILDERS["timezone-convert"]=function(body){
  body.innerHTML='<label class="flabel">Date and time</label>'+
  '<input type="datetime-local" id="dt" />'+
  '<div class="row"><div><label class="flabel">From timezone</label><select id="fromTz"></select></div>'+
  '<div><label class="flabel">To timezone</label><select id="toTz"></select></div>'+
  '<div class="shrink"><button class="btn" id="swap" type="button">Swap ⇅</button></div></div>'+
  '<div class="btnrow"><button class="btn secondary" id="now" type="button">Use current time</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy converted time</button></div>'+
  '<div id="st"></div><div id="res"></div><div id="warn"></div>'+
  bdNote("Daylight saving is handled from the browser's own timezone data (IANA database via Intl). Times that do not exist or occur twice because of a clock change are flagged below the result.");
  var zones;
  try{
    zones=(Intl.supportedValuesOf?Intl.supportedValuesOf("timeZone"):[]).slice();
  }catch(e){zones=[]}
  BD_TZ_FALLBACK.forEach(function(z){
    if(zones.indexOf(z)===-1)zones.push(z);
  });
  var localZone="UTC";
  try{localZone=Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(e){}
  if(zones.indexOf(localZone)===-1)zones.push(localZone);
  zones.sort();
  ["fromTz","toTz"].forEach(function(id){
    var sel=$("#"+id,body);
    zones.forEach(function(z){
      var o=document.createElement("option");
      o.value=z;o.textContent=z;sel.appendChild(o);
    });
  });
  $("#fromTz",body).value=localZone;
  $("#toTz",body).value="UTC";
  var lastConverted="";
  function setNow(){
    var now=new Date();
    $("#dt",body).value=now.getFullYear()+"-"+bdPad2(now.getMonth()+1)+"-"+
      bdPad2(now.getDate())+"T"+bdPad2(now.getHours())+":"+bdPad2(now.getMinutes());
  }
  function convert(){
    var value=$("#dt",body).value;
    var m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value||"");
    if(!m){
      $("#st",body).innerHTML=statusBox("err","Pick a date and time.");
      $("#res",body).innerHTML="";$("#warn",body).innerHTML="";lastConverted="";
      return;
    }
    var wall={y:+m[1],mo:+m[2],d:+m[3],h:+m[4],mi:+m[5]};
    var check=new Date(Date.UTC(wall.y,wall.mo-1,wall.d,wall.h,wall.mi));
    if(check.getUTCFullYear()!==wall.y||check.getUTCMonth()!==wall.mo-1||
       check.getUTCDate()!==wall.d||check.getUTCHours()!==wall.h||
       check.getUTCMinutes()!==wall.mi){
      $("#st",body).innerHTML=statusBox("err","Pick a date and time.");
      $("#res",body).innerHTML="";$("#warn",body).innerHTML="";lastConverted="";
      return;
    }
    $("#st",body).innerHTML="";
    var fromZone=$("#fromTz",body).value,toZone=$("#toTz",body).value;
    var converted=bdTzWallToUtc(fromZone,wall);
    lastConverted=bdTzFormatConverted(toZone,converted.utcMs);
    $("#res",body).innerHTML=bdKv([
      ["Converted time",lastConverted],
      ["From offset",bdTzOffsetText(fromZone,converted.utcMs)],
      ["To offset",bdTzOffsetText(toZone,converted.utcMs)],
      ["UTC equivalent",new Date(converted.utcMs).toISOString().replace(/\.\d{3}Z$/,"Z")]
    ]);
    $("#warn",body).innerHTML=converted.warning?statusBox("warn",converted.warning):"";
  }
  ["dt","fromTz","toTz"].forEach(function(id){
    $("#"+id,body).addEventListener("input",convert);
    $("#"+id,body).addEventListener("change",convert);
  });
  $("#swap",body).onclick=function(){
    var tmp=$("#fromTz",body).value;
    $("#fromTz",body).value=$("#toTz",body).value;
    $("#toTz",body).value=tmp;
    convert();
  };
  $("#now",body).onclick=function(){setNow();convert()};
  $("#cp",body).onclick=function(e){copyText(lastConverted,e.target)};
  setNow();
  convert();
};


/* ---------- Wave 3 extra: top-10 highest-demand tools (81-90) ---------- */
var W3_TOO_LARGE="Input is too large — the maximum is 1,000,000 characters.";
function w3TooLarge(s){return s.length>1000000}

/* ----- 81. Subnet Calculator ----- */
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
BUILDERS["xml-format"]=function(body){
  ioPanel(body,"in",'<catalog>\n  <book id="bk101">\n    <title>XML Guide</title>\n    <price>44.95</price>\n  </book>\n</catalog>',"out",
   '<button class="btn" id="run" type="button">Format & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2">2</option><option value="4">4</option><option value="tab">Tab</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .xml</button>');
  body.insertAdjacentHTML("beforeend",bdNote("Lightweight built-in formatter — checks well-formedness only, not XSD/DTD. Comments, CDATA sections, and processing instructions are preserved; the XML declaration is kept when present."));
  function escText(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
  function escAttr(s){return escText(s).replace(/"/g,"&quot;")}
  $("#run",body).onclick=function(){
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter XML first — the input is empty.");setOut("out","");return}
    var doc=new DOMParser().parseFromString(input,"text/xml");
    var perr=doc.getElementsByTagName("parsererror")[0];
    if(perr||!doc.documentElement){
      var text=perr?perr.textContent:"";
      var m=/error on line (\d+) at column (\d+):?\s*([^\n]*)/i.exec(text)||/Line Number (\d+),\s*Column (\d+):?\s*([^\n]*)/i.exec(text);
      var msg;
      if(m){
        var detail=(m[3]||"").trim();
        if(!detail)detail=text.split("\n").map(function(s){return s.trim()}).filter(Boolean)[0]||"parse error";
        msg="Invalid XML: "+detail.slice(0,200)+" (line "+m[1]+", column "+m[2]+")";
      }else{
        var first=text.split("\n").map(function(s){return s.trim()}).filter(Boolean)[0]||"parse error";
        msg="Invalid XML: "+first.slice(0,200);
      }
      $("#st",body).innerHTML=statusBox("err",msg);setOut("out","");return;
    }
    var indVal=$("#ind",body).value;
    var unit=indVal==="tab"?"\t":(indVal==="4"?"    ":"  ");
    function attrs(node){
      var s="";
      for(var i=0;i<node.attributes.length;i++){
        var a=node.attributes[i];
        s+=" "+a.name+'="'+escAttr(a.value)+'"';
      }
      return s;
    }
    function inlineContent(node){
      var s="";
      for(var i=0;i<node.childNodes.length;i++){
        var c=node.childNodes[i];
        if(c.nodeType===3)s+=escText(c.data);
        else if(c.nodeType===4)s+="<![CDATA["+c.data+"]]>";
      }
      return s;
    }
    function serialize(node,depth){
      var pad=unit.repeat(depth);
      if(node.nodeType===8)return pad+"<!--"+node.data+"-->";
      if(node.nodeType===7)return pad+"<?"+node.target+(node.data?" "+node.data:"")+"?>";
      if(node.nodeType===4)return pad+"<![CDATA["+node.data+"]]>";
      if(node.nodeType===3)return pad+escText(node.data.trim());
      var kids=Array.prototype.slice.call(node.childNodes).filter(function(c){
        return !(c.nodeType===3&&!c.data.trim());
      });
      var open="<"+node.nodeName+attrs(node);
      if(!kids.length)return pad+open+"/>";
      var hasElement=kids.some(function(c){return c.nodeType===1});
      var onlyText=kids.every(function(c){return c.nodeType===3||c.nodeType===4});
      if(!hasElement&&onlyText)return pad+open+">"+inlineContent(node)+"</"+node.nodeName+">";
      var lines=[pad+open+">"];
      kids.forEach(function(c){lines.push(serialize(c,depth+1))});
      lines.push(pad+"</"+node.nodeName+">");
      return lines.join("\n");
    }
    var outLines=[];
    var decl=/^\s*(<\?xml[\s\S]*?\?>)/.exec(input);
    if(decl)outLines.push(decl[1]);
    if(doc.doctype){
      var dt="<!DOCTYPE "+doc.doctype.name;
      if(doc.doctype.publicId)dt+=' PUBLIC "'+doc.doctype.publicId+'" "'+(doc.doctype.systemId||"")+'"';
      else if(doc.doctype.systemId)dt+=' SYSTEM "'+doc.doctype.systemId+'"';
      outLines.push(dt+">");
    }
    Array.prototype.forEach.call(doc.childNodes,function(c){
      if(c.nodeType===3&&!c.data.trim())return;
      outLines.push(serialize(c,0));
    });
    setOut("out",outLines.join("\n"));
    var label=indVal==="tab"?"tab":indVal+"-space";
    $("#st",body).innerHTML=statusBox("ok","Valid XML ✓ — formatted ("+label+" indent).");
  };
  $("#dl",body).onclick=function(){download("output.xml",$("#out",body).textContent,"text/xml")};
};

/* ----- 83. SSH Key Generator ----- */
BUILDERS["ssh-keygen"]=function(body){
  body.innerHTML=
  '<div class="row"><div><label class="flabel">Key type</label>'+
  '<select id="type"><option value="Ed25519">Ed25519</option><option value="RSA-2048">RSA-2048</option>'+
  '<option value="RSA-4096">RSA-4096</option><option value="ECDSA P-256">ECDSA P-256</option>'+
  '<option value="ECDSA P-384">ECDSA P-384</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate key pair</button></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Public key (OpenSSH authorized_keys format)</label>'+outPre("outPub")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPub" type="button">Download .pub</button></div>'+
  '<label class="flabel">Private key (PEM, PKCS#8, unencrypted)</label>'+outPre("outPriv")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPriv" type="button">Download private key</button></div>'+
  '<label class="flabel">Fingerprint (SHA-256)</label>'+outPre("outFp")+
  '<div class="btnrow"></div>'+
  bdNote("Keys are generated locally in your browser and never leave it.")+
  bdNote("The private key is unencrypted (PKCS#8) — store it safely and never share it.")+
  bdNote("Ed25519 needs a modern browser with WebCrypto Ed25519 support — if it fails, try RSA or ECDSA.");
  var lastType="Ed25519";
  function b64OfBytes(bytes){
    var bin="";
    for(var i=0;i<bytes.length;i+=8192){
      bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
    }
    return btoa(bin);
  }
  function b64urlToBytes(s){
    s=s.replace(/-/g,"+").replace(/_/g,"/");
    while(s.length%4)s+="=";
    var bin=atob(s),out=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
    return out;
  }
  function sshString(bytes){
    var out=new Uint8Array(4+bytes.length);
    out[0]=(bytes.length>>>24)&255;out[1]=(bytes.length>>>16)&255;
    out[2]=(bytes.length>>>8)&255;out[3]=bytes.length&255;
    out.set(bytes,4);
    return out;
  }
  function sshMpint(bytes){
    var i=0;
    while(i<bytes.length-1&&bytes[i]===0)i++;
    var b=bytes.subarray(i);
    if(b.length&&b[0]&0x80){
      var padded=new Uint8Array(b.length+1);padded.set(b,1);b=padded;
    }
    return sshString(b);
  }
  function concatBytes(parts){
    var len=parts.reduce(function(a,p){return a+p.length},0);
    var out=new Uint8Array(len),off=0;
    parts.forEach(function(p){out.set(p,off);off+=p.length});
    return out;
  }
  function textBytes(s){return new TextEncoder().encode(s)}
  function paramsFor(type){
    if(type==="Ed25519")return {name:"Ed25519"};
    if(type==="RSA-2048"||type==="RSA-4096")
      return {name:"RSASSA-PKCS1-v1_5",modulusLength:type==="RSA-2048"?2048:4096,
        publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"};
    return {name:"ECDSA",namedCurve:type==="ECDSA P-256"?"P-256":"P-384"};
  }
  function wireBlob(type,jwk){
    if(type==="Ed25519"){
      return {name:"ssh-ed25519",blob:concatBytes([sshString(textBytes("ssh-ed25519")),sshString(b64urlToBytes(jwk.x))])};
    }
    if(type.indexOf("RSA")===0){
      return {name:"ssh-rsa",blob:concatBytes([sshString(textBytes("ssh-rsa")),
        sshMpint(b64urlToBytes(jwk.e)),sshMpint(b64urlToBytes(jwk.n))])};
    }
    var curve=type==="ECDSA P-256"?"nistp256":"nistp384";
    var name="ecdsa-sha2-"+curve;
    var point=concatBytes([new Uint8Array([4]),b64urlToBytes(jwk.x),b64urlToBytes(jwk.y)]);
    return {name:name,blob:concatBytes([sshString(textBytes(name)),sshString(textBytes(curve)),sshString(point)])};
  }
  function clearOutputs(){setOut("outPub","");setOut("outPriv","");setOut("outFp","")}
  function generate(){
    var type=$("#type",body).value;
    var btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Generating…";
    if(type==="RSA-4096")
      $("#st",body).innerHTML='<div class="status show">'+esc("Generating RSA-4096 key… this can take a few seconds.")+"</div>";
    else $("#st",body).innerHTML="";
    var keyPair;
    crypto.subtle.generateKey(paramsFor(type),true,["sign","verify"]).then(function(kp){
      keyPair=kp;
      return Promise.all([
        crypto.subtle.exportKey("pkcs8",kp.privateKey),
        crypto.subtle.exportKey("jwk",kp.publicKey)
      ]);
    }).then(function(res){
      var pemBody=b64OfBytes(new Uint8Array(res[0]));
      var lines=[];
      for(var i=0;i<pemBody.length;i+=64)lines.push(pemBody.slice(i,i+64));
      var pem="-----BEGIN PRIVATE KEY-----\n"+lines.join("\n")+"\n-----END PRIVATE KEY-----";
      var w=wireBlob(type,res[1]);
      return crypto.subtle.digest("SHA-256",w.blob).then(function(digest){
        var fp="SHA256:"+b64OfBytes(new Uint8Array(digest)).replace(/=+$/,"");
        lastType=type;
        setOut("outPub",w.name+" "+b64OfBytes(w.blob));
        setOut("outPriv",pem);
        setOut("outFp",fp);
        $("#st",body).innerHTML=statusBox("ok",type+" key pair generated ✓");
      });
    }).catch(function(err){
      clearOutputs();
      var msg=err&&err.message?err.message:String(err);
      if(type==="Ed25519"&&(!keyPair)&&(err.name==="NotSupportedError"||err.name==="SyntaxError"||/ed25519/i.test(msg)))
        $("#st",body).innerHTML=statusBox("err","Ed25519 is not supported in this browser — try RSA or ECDSA.");
      else if(keyPair)
        $("#st",body).innerHTML=statusBox("err","Key export failed: "+msg);
      else
        $("#st",body).innerHTML=statusBox("err","Key generation failed: "+msg);
    }).then(function(){
      btn.disabled=false;btn.textContent="Generate key pair";
    });
  }
  function fileBase(){
    if(lastType.indexOf("RSA")===0)return "id_rsa";
    if(lastType.indexOf("ECDSA")===0)return "id_ecdsa";
    return "id_ed25519";
  }
  $("#gen",body).onclick=generate;
  $("#dlPub",body).onclick=function(){
    var t=$("#outPub",body).textContent; if(t)download(fileBase()+".pub",t+"\n","text/plain");
  };
  $("#dlPriv",body).onclick=function(){
    var t=$("#outPriv",body).textContent; if(t)download(fileBase(),t+"\n","application/x-pem-file");
  };
  generate();
};

/* ----- 84. HTML Entity Encoder / Decoder ----- */
BUILDERS["html-entities"]=function(body){
  ioPanel(body,"in",'<div class="note">Tom & Jerry — "5 > 3" & \'quotes\' © 2026</div>',"out",
   '<button class="btn" id="enc" type="button">Encode</button>'+
   '<button class="btn" id="dec" type="button">Decode</button>'+
   '<label class="shrink" style="flex:0 1 auto">Encode as <select id="style" style="width:auto;display:inline-block">'+
   '<option value="named">Named entities</option><option value="dec">Decimal numeric (&amp;#65;)</option>'+
   '<option value="hex">Hexadecimal numeric (&amp;#x41;)</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .txt</button>');
  body.insertAdjacentHTML("beforeend",bdNote('Named encoding uses the common named entities below; characters without a named entity fall back to decimal numeric. Decoding requires the trailing ";" — "&amp" without it is an error.'));
  var ENC={"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&apos;","\u00a0":"&nbsp;","\u00a1":"&iexcl;","\u00a2":"&cent;","\u00a3":"&pound;","\u00a4":"&curren;","\u00a5":"&yen;","\u00a6":"&brvbar;","\u00a7":"&sect;","\u00a8":"&uml;","\u00a9":"&copy;","\u00aa":"&ordf;","\u00ab":"&laquo;","\u00ac":"&not;","\u00ad":"&shy;","\u00ae":"&reg;","\u00af":"&macr;","\u00b0":"&deg;","\u00b1":"&plusmn;","\u00b4":"&acute;","\u00b5":"&micro;","\u00b6":"&para;","\u00b7":"&middot;","\u00b8":"&cedil;","\u00ba":"&ordm;","\u00bb":"&raquo;","\u00bf":"&iquest;","\u00c0":"&Agrave;","\u00c1":"&Aacute;","\u00c2":"&Acirc;","\u00c3":"&Atilde;","\u00c4":"&Auml;","\u00c5":"&Aring;","\u00c6":"&AElig;","\u00c7":"&Ccedil;","\u00c8":"&Egrave;","\u00c9":"&Eacute;","\u00ca":"&Ecirc;","\u00cb":"&Euml;","\u00cc":"&Igrave;","\u00cd":"&Iacute;","\u00ce":"&Icirc;","\u00cf":"&Iuml;","\u00d0":"&ETH;","\u00d1":"&Ntilde;","\u00d2":"&Ograve;","\u00d3":"&Oacute;","\u00d4":"&Ocirc;","\u00d5":"&Otilde;","\u00d6":"&Ouml;","\u00d7":"&times;","\u00d8":"&Oslash;","\u00d9":"&Ugrave;","\u00da":"&Uacute;","\u00db":"&Ucirc;","\u00dc":"&Uuml;","\u00dd":"&Yacute;","\u00de":"&THORN;","\u00df":"&szlig;","\u00e0":"&agrave;","\u00e1":"&aacute;","\u00e2":"&acirc;","\u00e3":"&atilde;","\u00e4":"&auml;","\u00e5":"&aring;","\u00e6":"&aelig;","\u00e7":"&ccedil;","\u00e8":"&egrave;","\u00e9":"&eacute;","\u00ea":"&ecirc;","\u00eb":"&euml;","\u00ec":"&igrave;","\u00ed":"&iacute;","\u00ee":"&icirc;","\u00ef":"&iuml;","\u00f0":"&eth;","\u00f1":"&ntilde;","\u00f2":"&ograve;","\u00f3":"&oacute;","\u00f4":"&ocirc;","\u00f5":"&otilde;","\u00f6":"&ouml;","\u00f7":"&divide;","\u00f8":"&oslash;","\u00f9":"&ugrave;","\u00fa":"&uacute;","\u00fb":"&ucirc;","\u00fc":"&uuml;","\u00fd":"&yacute;","\u00fe":"&thorn;","\u00ff":"&yuml;","\u20ac":"&euro;","\u201a":"&sbquo;","\u0192":"&fnof;","\u201e":"&bdquo;","\u2026":"&hellip;","\u2020":"&dagger;","\u2021":"&Dagger;","\u2030":"&permil;","\u2039":"&lsaquo;","\u203a":"&rsaquo;","\u0152":"&OElig;","\u0153":"&oelig;","\u0160":"&Scaron;","\u0161":"&scaron;","\u0178":"&Yuml;","\u2018":"&lsquo;","\u2019":"&rsquo;","\u201c":"&ldquo;","\u201d":"&rdquo;","\u2022":"&bull;","\u2013":"&ndash;","\u2014":"&mdash;","\u02dc":"&tilde;","\u2122":"&trade;","\u2190":"&larr;","\u2191":"&uarr;","\u2192":"&rarr;","\u2193":"&darr;","\u2194":"&harr;","\u21b5":"&crarr;","\u2200":"&forall;","\u2202":"&part;","\u2203":"&exist;","\u2205":"&empty;","\u2207":"&nabla;","\u2208":"&isin;","\u2209":"&notin;","\u220b":"&ni;","\u220f":"&prod;","\u2211":"&sum;","\u2212":"&minus;","\u2217":"&lowast;","\u221a":"&radic;","\u221d":"&prop;","\u221e":"&infin;","\u2220":"&ang;","\u2227":"&and;","\u2228":"&or;","\u2229":"&cap;","\u222a":"&cup;","\u222b":"&int;","\u223c":"&sim;","\u2245":"&cong;","\u2248":"&asymp;","\u2260":"&ne;","\u2261":"&equiv;","\u2264":"&le;","\u2265":"&ge;","\u2282":"&sub;","\u2283":"&sup;","\u2284":"&nsub;","\u2286":"&sube;","\u2287":"&supe;","\u2295":"&oplus;","\u2297":"&otimes;","\u22a5":"&perp;","\u22c5":"&sdot;","\u2308":"&lceil;","\u2309":"&rceil;","\u230a":"&lfloor;","\u230b":"&rfloor;","\u27e8":"&lang;","\u27e9":"&rang;","\u25ca":"&loz;","\u2660":"&spades;","\u2663":"&clubs;","\u2665":"&hearts;","\u2666":"&diams;","\u0391":"&Alpha;","\u0392":"&Beta;","\u0393":"&Gamma;","\u0394":"&Delta;","\u0395":"&Epsilon;","\u0396":"&Zeta;","\u0397":"&Eta;","\u0398":"&Theta;","\u0399":"&Iota;","\u039a":"&Kappa;","\u039b":"&Lambda;","\u039c":"&Mu;","\u039d":"&Nu;","\u039e":"&Xi;","\u039f":"&Omicron;","\u03a0":"&Pi;","\u03a1":"&Rho;","\u03a3":"&Sigma;","\u03a4":"&Tau;","\u03a5":"&Upsilon;","\u03a6":"&Phi;","\u03a7":"&Chi;","\u03a8":"&Psi;","\u03a9":"&Omega;","\u03b1":"&alpha;","\u03b2":"&beta;","\u03b3":"&gamma;","\u03b4":"&delta;","\u03b5":"&epsilon;","\u03b6":"&zeta;","\u03b7":"&eta;","\u03b8":"&theta;","\u03b9":"&iota;","\u03ba":"&kappa;","\u03bb":"&lambda;","\u03bc":"&mu;","\u03bd":"&nu;","\u03be":"&xi;","\u03bf":"&omicron;","\u03c0":"&pi;","\u03c1":"&rho;","\u03c2":"&sigmaf;","\u03c3":"&sigma;","\u03c4":"&tau;","\u03c5":"&upsilon;","\u03c6":"&phi;","\u03c7":"&chi;","\u03c8":"&psi;","\u03c9":"&omega;","\u03d1":"&thetasym;","\u03d2":"&upsih;","\u03d6":"&piv;"};
  var DEC={};
  Object.keys(ENC).forEach(function(ch){DEC[ENC[ch].slice(1,-1)]=ch});
  DEC["Tab"]="\t"; DEC["NewLine"]="\n"; /* HTML5 named entities; decode-only, encoding keeps literal tab/newline */
  var ESSENTIALS={"&":1,"<":1,">":1,'"':1,"'":1};
  function guard(){
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return null}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter text first — the input is empty.");setOut("out","");return null}
    return input;
  }
  $("#enc",body).onclick=function(){
    var input=guard(); if(input===null)return;
    var style=$("#style",body).value,out="";
    for(var ch of input){
      var cp=ch.codePointAt(0);
      var control=cp<32&&ch!=="\t"&&ch!=="\n"&&ch!=="\r";
      if(style==="named"){
        if(ENC[ch])out+=ENC[ch];
        else if(control||cp>126)out+="&#"+cp+";";
        else out+=ch;
      }else{
        if(ESSENTIALS[ch])out+=ENC[ch];
        else if(control||cp>126)out+=style==="hex"?"&#x"+cp.toString(16)+";":"&#"+cp+";";
        else out+=ch;
      }
    }
    setOut("out",out);
    $("#st",body).innerHTML=statusBox("ok","Encoded ✓");
  };
  $("#dec",body).onclick=function(){
    var input=guard(); if(input===null)return;
    var out="",i=0;
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","")}
    while(i<input.length){
      var amp=input.indexOf("&",i);
      if(amp<0){out+=input.slice(i);break}
      out+=input.slice(i,amp);
      var rest=input.slice(amp),m;
      if((m=/^&#([0-9]+);/.exec(rest))||(m=/^&#[xX]([0-9a-fA-F]+);/.exec(rest))){
        var cp=parseInt(m[1],m[0].charAt(2)==="x"||m[0].charAt(2)==="X"?16:10);
        if(!(cp>=1&&cp<=0x10FFFF)||(cp>=0xD800&&cp<=0xDFFF))
          return fail('Invalid character reference "'+m[0]+'" at position '+amp+" — the code point is not valid Unicode.");
        out+=String.fromCodePoint(cp);
        i=amp+m[0].length;
      }else if((m=/^&([A-Za-z][A-Za-z0-9]*);/.exec(rest))){
        if(!(m[1] in DEC))return fail('Unknown entity "&'+m[1]+';" at position '+amp+".");
        out+=DEC[m[1]];
        i=amp+m[0].length;
      }else{
        return fail('Malformed entity at position '+amp+' — "&" must start a valid entity like "&amp;", "&#65;", or "&#x41;".');
      }
    }
    setOut("out",out);
    $("#st",body).innerHTML=statusBox("ok","Decoded ✓");
  };
  $("#dl",body).onclick=function(){download("output.txt",$("#out",body).textContent,"text/plain")};
};

/* ----- 85. JSON Diff ----- */
BUILDERS["json-diff"]=function(body){
  body.innerHTML=
  '<label class="flabel">Original JSON (A)</label><textarea id="inA" spellcheck="false">'+
  esc('{"name":"Ada","age":36,"tags":["admin","dev"],"address":{"city":"Cairo","zip":"11511"}}')+"</textarea>"+
  '<label class="flabel">Modified JSON (B)</label><textarea id="inB" spellcheck="false">'+
  esc('{"name":"Ada","age":37,"tags":["admin","ops"],"address":{"city":"Giza","zip":"11511"},"active":true}')+"</textarea>"+
  '<div class="btnrow"><button class="btn" id="run" type="button">Compare</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy patch</button>'+
  '<button class="btn secondary" id="dl" type="button">Download patch</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  bdNote("Hand-rolled structural diff — objects are compared by key, arrays by index, and the output is an RFC 6902 JSON Patch (add / remove / replace). Applying the patch to A reproduces B.");
  var lastPatch="";
  function escPtr(k){return k.replace(/~/g,"~0").replace(/\//g,"~1")}
  function isObj(v){return v!==null&&typeof v==="object"&&!Array.isArray(v)}
  function diff(a,b,path,ops){
    if(a===b)return;
    if(Array.isArray(a)&&Array.isArray(b)){
      var min=Math.min(a.length,b.length),i;
      for(i=0;i<min;i++)diff(a[i],b[i],path+"/"+i,ops);
      if(b.length>a.length)for(i=a.length;i<b.length;i++)ops.push({op:"add",path:path+"/"+i,value:b[i]});
      if(a.length>b.length)for(i=a.length-1;i>=b.length;i--)ops.push({op:"remove",path:path+"/"+i,old:a[i]});
      return;
    }
    if(isObj(a)&&isObj(b)){
      Object.keys(a).forEach(function(k){
        if(!(k in b))ops.push({op:"remove",path:path+"/"+escPtr(k),old:a[k]});
        else diff(a[k],b[k],path+"/"+escPtr(k),ops);
      });
      Object.keys(b).forEach(function(k){
        if(!(k in a))ops.push({op:"add",path:path+"/"+escPtr(k),value:b[k]});
      });
      return;
    }
    ops.push({op:"replace",path:path,value:b,old:a});
  }
  $("#run",body).onclick=function(){
    function fail(msg){$("#st",body).innerHTML=statusBox("err",msg);setOut("out","");lastPatch=""}
    var aText=$("#inA",body).value,bText=$("#inB",body).value;
    if(w3TooLarge(aText)||w3TooLarge(bText))return fail(W3_TOO_LARGE);
    if(!aText.trim())return fail("Enter the original JSON (A) first — the input is empty.");
    if(!bText.trim())return fail("Enter the modified JSON (B) first — the input is empty.");
    var ra=parseJsonErr(aText);
    if(!ra.ok)return fail("Invalid JSON in A: "+ra.message+(ra.line?" — line "+ra.line+", column "+ra.col:""));
    var rb=parseJsonErr(bText);
    if(!rb.ok)return fail("Invalid JSON in B: "+rb.message+(rb.line?" — line "+rb.line+", column "+rb.col:""));
    var ops=[];diff(ra.value,rb.value,"",ops);
    var patch=ops.map(function(o){
      var p={op:o.op,path:o.path};
      if(o.op!=="remove")p.value=o.value;
      return p;
    });
    lastPatch=JSON.stringify(patch,null,2);
    if(!ops.length){
      setOut("out","[]");
      $("#st",body).innerHTML=statusBox("ok","No differences — the two documents are identical.");
      return;
    }
    var added=0,removed=0,changed=0;
    var lines=ops.map(function(o){
      var p=o.path===""?"(root)":o.path;
      if(o.op==="add"){added++;return "+ "+p+": "+JSON.stringify(o.value)}
      if(o.op==="remove"){removed++;return "- "+p+": "+JSON.stringify(o.old)}
      changed++;return "~ "+p+": "+JSON.stringify(o.old)+" → "+JSON.stringify(o.value);
    });
    setOut("out",lines.join("\n")+"\n\nJSON Patch (RFC 6902):\n"+lastPatch);
    $("#st",body).innerHTML=statusBox("ok",ops.length+" change(s): "+added+" added, "+removed+" removed, "+changed+" changed.");
  };
  $("#cp",body).onclick=function(e){copyText(lastPatch,e.target)};
  $("#dl",body).onclick=function(){download("json-patch.json",lastPatch,"application/json")};
};

/* ----- 86. .env Parser & Validator ----- */
BUILDERS["dotenv"]=function(body){
  ioPanel(body,"in",'# App config\nAPP_NAME="My App"\nAPP_PORT=3000\nexport DEBUG=true\nDATABASE_URL="postgres://user:pass@localhost:5432/mydb"\nAPI_KEY=sk-live-9f2c4a1b8e6d0a3f5c7b9e1d2a4f6c8e0a\nEMPTY_VALUE=\nSECRET_TOKEN="abc123"',"out",
   '<button class="btn" id="run" type="button">Parse & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Output format <select id="fmt" style="width:auto;display:inline-block">'+
   '<option value="json">JSON</option><option value="yaml">YAML</option><option value="shell">Shell export</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download</button>');
  body.insertAdjacentHTML("beforeend",bdNote("Values stay in your browser — nothing is uploaded. Secret-like values are flagged below, never sent anywhere. Multiline values must use double quotes."));
  function unescapeDouble(s){
    return s.replace(/\\(.)/g,function(m,c){
      if(c==="n")return "\n";
      if(c==="r")return "\r";
      if(c==="t")return "\t";
      if(c==="\\")return "\\";
      if(c==='"')return '"';
      if(c==="$")return "$";
      return "\\"+c;
    });
  }
  $("#run",body).onclick=function(){
    if($("#fmt",body).value==="yaml"&&!libGate("yaml",this,$("#st",body)))return;
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter .env content first — the input is empty.");setOut("out","");return}
    var lines=input.split("\n").map(function(l){return l.replace(/\r$/,"")});
    var obj={},order=[],firstLine={},errors=[];
    for(var i=0;i<lines.length;i++){
      var startLine=i+1;
      var trimmed=lines[i].trim();
      if(!trimmed||trimmed.charAt(0)==="#")continue;
      var eq=lines[i].indexOf("=");
      if(eq<0){errors.push('Line '+startLine+': missing "=" — every line must be KEY=VALUE (comments start with "#").');continue}
      var key=lines[i].slice(0,eq).trim().replace(/^export\s+/,"");
      var rawValue=lines[i].slice(eq+1);
      if(!key){errors.push('Line '+startLine+': missing key name before "=".');continue}
      var keyOk=/^[A-Za-z_][A-Za-z0-9_]*$/.test(key);
      if(!keyOk)errors.push('Line '+startLine+': invalid key name "'+key+'" — use letters, digits, and "_", starting with a letter or "_".');
      var vLead=rawValue.replace(/^\s+/,"");
      var value=null,valueErr=false;
      if(vLead.charAt(0)==='"'||vLead.charAt(0)==="'"){
        var q=vLead.charAt(0),buf=vLead,close=-1;
        for(;;){
          close=-1;
          for(var j=1;j<buf.length;j++){
            if(q==='"'&&buf.charAt(j)==="\\"){j++;continue}
            if(buf.charAt(j)===q){close=j;break}
          }
          if(close>-1)break;
          if(i+1>=lines.length)break;
          i++;buf+="\n"+lines[i];
        }
        if(close<0){
          errors.push('Line '+startLine+': unterminated quoted value for "'+key+'".');
          valueErr=true;
        }else{
          var content=buf.slice(1,close);
          var rest=buf.slice(close+1).trim();
          if(rest&&rest.charAt(0)!=="#"){
            errors.push('Line '+startLine+': unexpected text after the closing quote for "'+key+'" — only a comment may follow.');
            valueErr=true;
          }
          value=q==='"'?unescapeDouble(content):content;
        }
      }else{
        var v=rawValue.trim();
        var hashIdx=v.indexOf(" #");
        if(hashIdx>-1)v=v.slice(0,hashIdx).replace(/\s+$/,"");
        if(/[ \t]/.test(v)){
          errors.push('Line '+startLine+': unquoted value for "'+key+'" contains spaces — quote the value.');
          valueErr=true;
        }
        value=v;
      }
      if(keyOk){
        if(key in firstLine){
          errors.push('Line '+startLine+': duplicate key "'+key+'" (first defined on line '+firstLine[key]+").");
        }else{
          firstLine[key]=startLine;
          if(!valueErr){obj[key]=value;order.push(key)}
        }
      }
    }
    if(errors.length){
      $("#st",body).innerHTML=statusBox("err",errors.length+" error(s) found — see below.");
      setOut("out",errors.join("\n"));
      return;
    }
    var fmt=$("#fmt",body).value,out;
    if(fmt==="yaml")out=jsyaml.dump(obj,{indent:2});
    else if(fmt==="shell")out=order.map(function(k){
      return "export "+k+"='"+obj[k].replace(/'/g,"'\\''")+"'";
    }).join("\n");
    else out=JSON.stringify(obj,null,2);
    setOut("out",out);
    var flagged=order.filter(function(k){
      if(!/SECRET|KEY|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL/i.test(k))return false;
      var v=obj[k];
      if(/^(sk-|AKIA|ghp_|gho_|xoxb-|xoxp-|-----BEGIN)/.test(v))return true;
      if(v.length<16)return false;
      var classes=0;
      if(/[a-z]/.test(v))classes++;
      if(/[A-Z]/.test(v))classes++;
      if(/[0-9]/.test(v))classes++;
      if(/[^A-Za-z0-9]/.test(v))classes++;
      return classes>=3;
    });
    if(flagged.length)
      $("#st",body).innerHTML=statusBox("warn","Parsed "+order.length+" variable(s) ✓ — "+flagged.length+" value(s) look like secrets: "+flagged.join(", ")+". Values stay in your browser; do not commit this file.");
    else
      $("#st",body).innerHTML=statusBox("ok","Parsed "+order.length+" variable(s) ✓");
  };
  $("#dl",body).onclick=function(){
    var fmt=$("#fmt",body).value;
    var name=fmt==="yaml"?"output.yaml":fmt==="shell"?"output.sh":"output.json";
    var type=fmt==="json"?"application/json":"text/plain";
    download(name,$("#out",body).textContent,type);
  };
};

/* ----- 87. HTTP Headers Parser & Security Audit ----- */
BUILDERS["http-headers"]=function(body){
  ioPanel(body,"in","HTTP/1.1 200 OK\ndate: Tue, 08 Dec 2026 10:00:00 GMT\ncontent-type: text/html; charset=utf-8\nstrict-transport-security: max-age=31536000; includeSubDomains\ncontent-security-policy: default-src 'self'; script-src 'self'\nx-content-type-options: nosniff\nx-frame-options: DENY\nreferrer-policy: strict-origin-when-cross-origin\npermissions-policy: camera=(), microphone=()\ncache-control: max-age=3600\nset-cookie: session=abc123; HttpOnly; Secure; SameSite=Lax","out",
   '<button class="btn" id="run" type="button">Parse & audit</button>'+
   '<button class="btn secondary" id="cp" type="button">Copy audit</button>');
  var directives=["default-src","script-src","style-src","img-src","connect-src","font-src","frame-ancestors"];
  var extra=document.createElement("div");
  extra.innerHTML=
  '<table class="data" id="hdrTable"><thead><tr><th>Header</th><th>Value</th><th>What it means</th></tr></thead><tbody></tbody></table>'+
  '<h3 class="cat-title">Security headers audit</h3><ul class="checks" id="auditList"></ul>'+
  '<h3 class="cat-title">Content-Security-Policy generator</h3>'+
  directives.map(function(d){
    return '<label class="flabel">'+d+'</label><input type="text" class="mono" id="csp-'+d+'" value="'+(d==="frame-ancestors"?"'none'":"'self'")+'" />';
  }).join("")+
  '<div class="btnrow"><button class="btn" id="genCsp" type="button">Generate CSP header</button>'+
  '<button class="btn secondary" id="loadCsp" type="button">Load from parsed CSP</button>'+
  '<button class="btn secondary" id="cpCsp" type="button">Copy CSP</button></div>'+
  '<div id="stCsp"></div>'+outPre("outCsp")+
  bdNote("Paste headers only — this tool does not fetch any URL. Copy headers from curl -i, your browser's DevTools Network tab, or a response dump.");
  body.appendChild(extra);
  /* move the audit-text output under the audit list */
  var outEl=$("#out",body),auditList=$("#auditList",body);
  auditList.parentNode.insertBefore(outEl,auditList.nextSibling);
  var EXPLAIN={
    "content-type":"Media type of the response body, e.g. text/html or application/json.",
    "cache-control":"How browsers and CDNs may cache this response.",
    "set-cookie":"Asks the browser to store a cookie; check HttpOnly, Secure, and SameSite.",
    "strict-transport-security":"Forces HTTPS for this host (HSTS); browsers remember it for max-age seconds.",
    "content-security-policy":"Allow-list of where scripts, styles, and other resources may load from.",
    "x-content-type-options":"nosniff stops browsers guessing a different content type (MIME sniffing).",
    "x-frame-options":"Controls whether this page may be framed (clickjacking protection).",
    "referrer-policy":"How much of the URL is sent as the Referer header to other sites.",
    "permissions-policy":"Which browser features (camera, microphone, geolocation) this page may use.",
    "access-control-allow-origin":"Which origins may read this response cross-origin (CORS).",
    "access-control-allow-methods":"HTTP methods allowed for cross-origin requests (CORS preflight).",
    "access-control-allow-credentials":"Whether cross-origin requests may include cookies (CORS).",
    "server":"Software serving the response; revealing versions is usually unnecessary.",
    "x-powered-by":"Framework that generated the response; usually best removed.",
    "location":"URL the client is redirected to (3xx responses).",
    "expires":"Date after which the response is considered stale (older caching header).",
    "etag":"Validators browsers use to revalidate cached responses.",
    "last-modified":"Validators browsers use to revalidate cached responses.",
    "content-length":"Size of the response body in bytes.",
    "content-encoding":"Compression applied to the body (gzip, br, deflate).",
    "vary":"Which request headers change the cached response.",
    "date":"When the response was generated (server clock).",
    "connection":"Connection options (keep-alive / close).",
    "accept-ranges":"Whether the server supports byte-range requests.",
    "www-authenticate":"Authentication scheme required for this resource (401 responses).",
    "x-request-id":"Request identifier for tracing in logs.",
    "x-correlation-id":"Request identifier for tracing in logs."
  };
  var lastHeaders=[];
  function findHeader(headers,name){
    for(var i=0;i<headers.length;i++)if(headers[i].name.toLowerCase()===name)return headers[i].value;
    return null;
  }
  function audit(headers){
    var rows=[];
    var hsts=findHeader(headers,"strict-transport-security");
    if(hsts===null)rows.push({name:"Strict-Transport-Security",level:"fail",reason:"Missing — add Strict-Transport-Security to force HTTPS.",rec:"max-age=31536000; includeSubDomains"});
    else{
      var mm=/max-age\s*=\s*(\d+)/i.exec(hsts);
      if(!mm)rows.push({name:"Strict-Transport-Security",level:"warn",reason:"max-age is missing — use at least 31536000 (1 year).",rec:"max-age=31536000; includeSubDomains"});
      else if(parseInt(mm[1],10)<31536000)rows.push({name:"Strict-Transport-Security",level:"warn",reason:"max-age is "+mm[1]+" — use at least 31536000 (1 year).",rec:"max-age=31536000; includeSubDomains"});
      else if(!/includesubdomains/i.test(hsts))rows.push({name:"Strict-Transport-Security",level:"warn",reason:"Add includeSubDomains to cover subdomains.",rec:"max-age=31536000; includeSubDomains"});
      else rows.push({name:"Strict-Transport-Security",level:"pass",reason:/preload/i.test(hsts)?"Good — consider submitting to the HSTS preload list.":hsts,rec:"max-age=31536000; includeSubDomains"});
    }
    var csp=findHeader(headers,"content-security-policy");
    var cspRec="default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
    if(csp===null)rows.push({name:"Content-Security-Policy",level:"fail",reason:"Missing — add a Content-Security-Policy to limit where resources load from.",rec:cspRec});
    else if(/'unsafe-inline'/i.test(csp))rows.push({name:"Content-Security-Policy",level:"warn",reason:"Contains 'unsafe-inline' — remove it where possible.",rec:cspRec});
    else if(/'unsafe-eval'/i.test(csp))rows.push({name:"Content-Security-Policy",level:"warn",reason:"Contains 'unsafe-eval' — remove it where possible.",rec:cspRec});
    else{
      var bare=null;
      csp.split(";").forEach(function(part){
        var toks=part.trim().split(/\s+/);
        if((toks[0]==="script-src"||toks[0]==="default-src")&&toks.indexOf("*")>-1)bare=toks[0];
      });
      if(bare)rows.push({name:"Content-Security-Policy",level:"warn",reason:"Contains a bare * in "+bare+" — restrict it to specific origins.",rec:cspRec});
      else rows.push({name:"Content-Security-Policy",level:"pass",reason:csp,rec:cspRec});
    }
    var xcto=findHeader(headers,"x-content-type-options");
    if(xcto===null)rows.push({name:"X-Content-Type-Options",level:"fail",reason:"Missing — add X-Content-Type-Options: nosniff.",rec:"nosniff"});
    else if(xcto.trim().toLowerCase()==="nosniff")rows.push({name:"X-Content-Type-Options",level:"pass",reason:xcto,rec:"nosniff"});
    else rows.push({name:"X-Content-Type-Options",level:"warn",reason:'Should be "nosniff" — this value is "'+xcto+'".',rec:"nosniff"});
    var xfo=findHeader(headers,"x-frame-options");
    if(xfo===null)rows.push({name:"X-Frame-Options",level:"fail",reason:"Missing — add X-Frame-Options: DENY (or SAMEORIGIN).",rec:"DENY (or SAMEORIGIN)"});
    else if(/^(DENY|SAMEORIGIN)$/i.test(xfo.trim()))rows.push({name:"X-Frame-Options",level:"pass",reason:xfo,rec:"DENY (or SAMEORIGIN)"});
    else if(/^ALLOW-FROM\b/i.test(xfo.trim()))rows.push({name:"X-Frame-Options",level:"warn",reason:"ALLOW-FROM is obsolete — use frame-ancestors in CSP instead.",rec:"DENY (or SAMEORIGIN)"});
    else rows.push({name:"X-Frame-Options",level:"warn",reason:'Unrecognized value "'+xfo+'" — use DENY or SAMEORIGIN.',rec:"DENY (or SAMEORIGIN)"});
    var rp=findHeader(headers,"referrer-policy");
    if(rp===null)rows.push({name:"Referrer-Policy",level:"fail",reason:"Missing — add Referrer-Policy: strict-origin-when-cross-origin.",rec:"strict-origin-when-cross-origin"});
    else if(["no-referrer","same-origin","strict-origin","strict-origin-when-cross-origin"].indexOf(rp.trim().toLowerCase())>-1)
      rows.push({name:"Referrer-Policy",level:"pass",reason:rp,rec:"strict-origin-when-cross-origin"});
    else rows.push({name:"Referrer-Policy",level:"warn",reason:'"'+rp+'" leaks more than needed — prefer strict-origin-when-cross-origin.',rec:"strict-origin-when-cross-origin"});
    var pp=findHeader(headers,"permissions-policy");
    if(pp===null)rows.push({name:"Permissions-Policy",level:"warn",reason:"Missing — add Permissions-Policy to disable unused browser features (e.g. camera=(), microphone=(), geolocation=()).",rec:"camera=(), microphone=(), geolocation=()"});
    else rows.push({name:"Permissions-Policy",level:"pass",reason:pp,rec:"camera=(), microphone=(), geolocation=()"});
    return rows;
  }
  $("#run",body).onclick=function(){
    function fail(msg){
      $("#st",body).innerHTML=statusBox("err",msg);
      setOut("out","");
      $("#hdrTable tbody",body).innerHTML="";
      $("#auditList",body).innerHTML="";
      lastHeaders=[];
    }
    var input=$("#in",body).value;
    if(w3TooLarge(input))return fail(W3_TOO_LARGE);
    if(!input.trim())return fail("Enter HTTP headers first — the input is empty.");
    var lines=input.split(/\r\n|\n|\r/);
    var headers=[],first=true;
    for(var i=0;i<lines.length;i++){
      var line=lines[i];
      if(!line.trim())continue;
      if(first&&/^HTTP\/\d/i.test(line)){first=false;continue}
      first=false;
      if(/^[ \t]/.test(line)){
        if(!headers.length)return fail("Line "+(i+1)+" is a continuation line but there is no previous header.");
        headers[headers.length-1].value+=" "+line.trim();
        continue;
      }
      var m=/^([^:\s][^:]*):\s*(.*)$/.exec(line);
      if(!m)return fail('Line '+(i+1)+' is not a valid header — headers look like "Name: value".');
      headers.push({name:m[1].trim(),value:m[2].trim()});
    }
    lastHeaders=headers;
    $("#hdrTable tbody",body).innerHTML=headers.map(function(h){
      return "<tr><td class=\"mono\">"+esc(h.name)+"</td><td class=\"mono\">"+esc(h.value)+"</td><td>"+
        esc(EXPLAIN[h.name.toLowerCase()]||"—")+"</td></tr>";
    }).join("");
    var rows=audit(headers);
    var marks={pass:"✓ pass",warn:"⚠ warn",fail:"✗ fail"};
    $("#auditList",body).innerHTML=rows.map(function(r){
      return "<li>"+marks[r.level]+" "+esc(r.name)+" — "+esc(r.reason)+" (Recommended: "+esc(r.rec)+")</li>";
    }).join("");
    setOut("out",rows.map(function(r){
      return r.level.toUpperCase()+" "+r.name+" — "+r.reason;
    }).join("\n"));
    var p=rows.filter(function(r){return r.level==="pass"}).length;
    var w=rows.filter(function(r){return r.level==="warn"}).length;
    var f=rows.filter(function(r){return r.level==="fail"}).length;
    $("#st",body).innerHTML=statusBox("ok","Parsed "+headers.length+" header(s) ✓ — "+p+" pass, "+w+" warn, "+f+" fail.");
  };
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#genCsp",body).onclick=function(){
    var parts=[];
    directives.forEach(function(d){
      var v=$("#csp-"+d,body).value.trim();
      if(v)parts.push(d+" "+v);
    });
    if(!parts.length){
      $("#stCsp",body).innerHTML=statusBox("err","Enter at least one CSP directive.");
      setOut("outCsp","");return;
    }
    $("#stCsp",body).innerHTML="";
    setOut("outCsp","Content-Security-Policy: "+parts.join("; "));
  };
  $("#loadCsp",body).onclick=function(){
    var csp=findHeader(lastHeaders,"content-security-policy");
    if(csp===null){
      $("#stCsp",body).innerHTML=statusBox("warn","No Content-Security-Policy header was pasted.");
      return;
    }
    csp.split(";").forEach(function(part){
      var t=part.trim(); if(!t)return;
      var sp=t.indexOf(" ");
      var name=sp<0?t:t.slice(0,sp);
      var value=sp<0?"":t.slice(sp+1).trim();
      var input=$("#csp-"+name.toLowerCase(),body);
      if(input)input.value=value;
    });
    $("#stCsp",body).innerHTML=statusBox("ok","Loaded from the parsed CSP header ✓");
  };
  $("#cpCsp",body).onclick=function(e){copyText($("#outCsp",body).textContent,e.target)};
};

/* ----- 88. YAML Formatter & Validator ----- */
BUILDERS["yaml-format"]=function(body){
  ioPanel(body,"in","title: Example\nowner:\n  name: Ada\n  age: 36\nports:\n  - 8000\n  - 8001\ndebug: true\ntags:\n  - a\n  - b","out",
   '<button class="btn" id="run" type="button">Format & validate</button>'+
   '<label class="shrink" style="flex:0 1 auto">Indent <select id="ind" style="width:auto;display:inline-block"><option value="2">2</option><option value="4">4</option></select></label>'+
   ''+
   '<button class="btn secondary" id="dl" type="button">Download .yaml</button>');
  body.insertAdjacentHTML("beforeend",bdNote("Re-serializing drops comments and anchors — the output is the parsed data written back as YAML, not your original text. Formatting is parse + dump with js-yaml (2- or 4-space indent)."));
  $("#run",body).onclick=function(){
    if(!libGate("yaml",this,$("#st",body)))return;
    var input=$("#in",body).value;
    if(w3TooLarge(input)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);setOut("out","");return}
    if(!input.trim()){$("#st",body).innerHTML=statusBox("err","Enter YAML first — the input is empty.");setOut("out","");return}
    var value;
    var hasContent=input.split("\n").some(function(l){var t=l.trim();return t&&t.charAt(0)!=="#"});
    try{value=jsyaml.load(input)}
    catch(e){
      $("#st",body).innerHTML=statusBox("err","That is not valid YAML — check the indentation and that keys end with a colon.");
      setOut("out","");return;
    }
    if(value===undefined||!hasContent){
      setOut("out","");
      $("#st",body).innerHTML=statusBox("ok","Valid YAML ✓ — the document is empty (only comments).");
      return;
    }
    setOut("out",jsyaml.dump(value,{indent:parseInt($("#ind",body).value,10)}));
    $("#st",body).innerHTML=statusBox("ok","Valid YAML ✓ — formatted.");
  };
  $("#dl",body).onclick=function(){download("output.yaml",$("#out",body).textContent,"text/plain")};
};

/* ----- 89. Chmod Calculator ----- */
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
var w3UlidLastMs=-1;
var w3UlidLastRandom=BigInt(0);
BUILDERS["ulid"]=function(body){
  body.innerHTML=
  '<div class="row"><div><label class="flabel">Count</label>'+
  '<input type="number" id="count" value="1" min="1" max="100" /></div></div>'+
  '<label class="checkline"><input type="checkbox" id="mono" /> '+
  "Monotonic — sort within the same millisecond (increments the random part instead of re-rolling it)</label>"+
  '<div class="btnrow"><button class="btn" id="gen" type="button">Generate ULID(s)</button>'+
  ''+
  '<button class="btn secondary" id="dl" type="button">Download .txt</button></div>'+
  '<div id="st"></div>'+outPre("out")+
  '<h3 class="cat-title">Decode a ULID</h3>'+
  '<label class="flabel">ULID</label><input type="text" class="mono" id="dec" value="01ARZ3NDEKTSV4RRFFQ69G5FAV" placeholder="01ARZ3NDEKTSV4RRFFQ69G5FAV" />'+
  '<div class="btnrow"><button class="btn" id="decBtn" type="button">Decode</button></div>'+
  '<div id="stDec"></div><div id="decOut"></div>'+
  '<h3 class="cat-title">ULID ↔ UUID</h3>'+
  '<label class="flabel">UUID</label><input type="text" class="mono" id="uuidIn" value="00558f8e-ad74-f59d-9318-7bee64c0af56" placeholder="00558f8e-ad74-f59d-9318-7bee64c0af56" />'+
  '<div class="btnrow"><button class="btn" id="convBtn" type="button">UUID → ULID</button></div>'+
  '<div id="stConv"></div>'+outPre("outConv");
  var ALPHABET="0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var MAX_RANDOM=(BigInt(1)<<BigInt(80))-BigInt(1);
  function encode128(value){
    var chars=new Array(26);
    for(var i=25;i>=0;i--){
      chars[i]=ALPHABET[Number(value&BigInt(31))];
      value=value>>BigInt(5);
    }
    return chars.join("");
  }
  function freshRandom(){
    var bytes=randBytes(10),v=BigInt(0);
    for(var i=0;i<10;i++)v=(v<<BigInt(8))|BigInt(bytes[i]);
    return v;
  }
  function generateOne(mono,inBatch){
    var now=Date.now(),random;
    if((mono||inBatch)&&now<=w3UlidLastMs){
      now=w3UlidLastMs;
      random=w3UlidLastRandom+BigInt(1);
      if(random>MAX_RANDOM){
        while(Date.now()<=now){/* wait for the next millisecond */}
        now=Date.now();
        random=freshRandom();
      }
    }else{
      random=freshRandom();
    }
    w3UlidLastMs=now;
    w3UlidLastRandom=random;
    return encode128((BigInt(now)<<BigInt(80))|random);
  }
  function generate(){
    var raw=$("#count",body).value.trim();
    if(!/^[0-9]+$/.test(raw)||parseInt(raw,10)<1||parseInt(raw,10)>100){
      $("#st",body).innerHTML=statusBox("err","Enter a count from 1 to 100.");
      setOut("out","");return;
    }
    var count=parseInt(raw,10),mono=$("#mono",body).checked,lines=[];
    for(var i=0;i<count;i++)lines.push(generateOne(mono,i>0));
    setOut("out",lines.join("\n"));
    $("#st",body).innerHTML=statusBox("ok","Generated "+count+" ULID(s) ✓");
  }
  $("#gen",body).onclick=generate;
  $("#dl",body).onclick=function(){download("ulids.txt",$("#out",body).textContent,"text/plain")};
  $("#decBtn",body).onclick=function(){
    function fail(msg){$("#stDec",body).innerHTML=statusBox("err",msg);$("#decOut",body).innerHTML=""}
    var raw=$("#dec",body).value.trim();
    if(w3TooLarge(raw))return fail(W3_TOO_LARGE);
    if(!raw)return fail("Enter a ULID first — the input is empty.");
    var s=raw.toUpperCase();
    if(s.length!==26)return fail("Invalid ULID — a ULID is exactly 26 characters.");
    if(/[ILOU]/.test(s))return fail('Invalid ULID — "I", "L", "O", and "U" are not in the Crockford alphabet.');
    var value=BigInt(0);
    for(var i=0;i<26;i++){
      var idx=ALPHABET.indexOf(s.charAt(i));
      if(idx<0)return fail('Invalid ULID — character "'+s.charAt(i)+'" at position '+i+" is not in the Crockford alphabet.");
      value=(value<<BigInt(5))|BigInt(idx);
    }
    if(value>=(BigInt(1)<<BigInt(128)))
      return fail("Invalid ULID \u2014 value overflow: a ULID is 128 bits, so the first character can be at most \u201C7\u201D (7ZZZZZZZZZZZZZZZZZZZZZZZZZ is the maximum).");
    var ms=Number(value>>BigInt(80));
    var randomHex=(value&MAX_RANDOM).toString(16).padStart(20,"0");
    var hex=value.toString(16).padStart(32,"0");
    var uuid=hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20);
    $("#decOut",body).innerHTML=bdKv([
      ["ULID",s],
      ["Timestamp (ms)",String(ms)],
      ["Timestamp (UTC, ISO 8601)",new Date(ms).toISOString()],
      ["Date (UTC)",new Date(ms).toUTCString()],
      ["Random part (Crockford)",s.slice(10)],
      ["Random part (hex)",randomHex],
      ["UUID (same 128 bits)",uuid]
    ]);
    $("#stDec",body).innerHTML=statusBox("ok","Decoded ✓");
  };
  $("#convBtn",body).onclick=function(){
    function fail(msg){$("#stConv",body).innerHTML=statusBox("err",msg);setOut("outConv","")}
    var raw=$("#uuidIn",body).value.trim();
    if(w3TooLarge(raw))return fail(W3_TOO_LARGE);
    if(!raw)return fail("Enter a UUID first — the input is empty.");
    if(!/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(raw))
      return fail("Invalid UUID — use the 8-4-4-4-12 hexadecimal form (for example 00558f8e-ad74-f59d-9318-7bee64c0af56).");
    setOut("outConv",encode128(BigInt("0x"+raw.replace(/-/g,""))));
    $("#stConv",body).innerHTML=statusBox("ok","Converted ✓");
  };
  generate();
};

/* ---------- Batch Encryption: shared helpers (tools 91-97 + JWT upgrade) ---------- */
/* No key/password/secret is ever stored: no localStorage, sessionStorage, cookies,
   URL hash, or logging. Keys live only in JS variables and input fields. */
function encB64UrlEncode(bytes){
  var b64=bdB64EncodeBytes(bytes);
  return b64.replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
}
function encB64UrlDecode(s){
  s=String(s).trim().replace(/-/g,"+").replace(/_/g,"/");
  while(s.length%4)s+="=";
  return bdB64DecodeBytes(s);
}
function encPemEncode(label,bytes){
  var b64=bdB64EncodeBytes(bytes),lines=[];
  for(var i=0;i<b64.length;i+=64)lines.push(b64.slice(i,i+64));
  return "-----BEGIN "+label+"-----\n"+lines.join("\n")+"\n-----END "+label+"-----";
}
function encPemParse(text){
  /* Returns {label, bytes} or null. Tolerates surrounding text/whitespace. */
  var m=String(text).match(/-----BEGIN ([A-Z0-9 ]+)-----\s*([A-Za-z0-9+/=\s]+?)\s*-----END \1-----/);
  if(!m)return null;
  var bytes=bdB64DecodeBytes(m[2].replace(/\s/g,""));
  if(!bytes)return null;
  return {label:m[1],bytes:bytes};
}
function encDerLen(n){
  if(n<128)return [n];
  var b=[],x=n;
  while(x>0){b.unshift(x&255);x>>=8}
  return [0x80|b.length].concat(b);
}
function encConcat(parts){
  var len=parts.reduce(function(a,p){return a+p.length},0);
  var out=new Uint8Array(len),off=0;
  parts.forEach(function(p){out.set(p,off);off+=p.length});
  return out;
}
function encDerTlv(tag,content){
  var c=(content instanceof Uint8Array)?content:new Uint8Array(content);
  var len=encDerLen(c.length);
  var out=new Uint8Array(1+len.length+c.length);
  out[0]=tag;out.set(len,1);out.set(c,1+len.length);
  return out;
}
function encDerIntBytes(bytes){
  var i=0;
  while(i<bytes.length-1&&bytes[i]===0)i++;
  var b=bytes.subarray(i);
  if(b.length&&b[0]&0x80){
    var p=new Uint8Array(b.length+1);p.set(b,1);b=p;
  }
  if(!b.length)b=new Uint8Array([0]);
  return encDerTlv(0x02,b);
}
function encDerIntNum(n){
  var b=[],x=n;
  if(x===0)b=[0];
  while(x>0){b.unshift(x&255);x=Math.floor(x/256)}
  return encDerIntBytes(new Uint8Array(b));
}
function encDerOid(oidStr){
  var parts=oidStr.split(".").map(function(x){return parseInt(x,10)});
  var out=[40*parts[0]+parts[1]];
  for(var i=2;i<parts.length;i++){
    var v=parts[i],enc=[v&127];v>>=7;
    while(v>0){enc.unshift((v&127)|128);v>>=7}
    out=out.concat(enc);
  }
  return encDerTlv(0x06,new Uint8Array(out));
}
function encUtf8(s){return new TextEncoder().encode(s)}
/* Simple two/three-way tab switcher inside one tool panel. */
function encTabs(body,tabIds){
  tabIds.forEach(function(id){
    var btn=$("#tab-"+id,body);
    if(btn)btn.onclick=function(){
      tabIds.forEach(function(t){
        var p=$("#panel-"+t,body),b=$("#tab-"+t,body);
        if(p)p.classList.toggle("hidden",t!==id);
        if(b)b.classList.toggle("secondary",t!==id);
      });
    };
  });
}
function encTabBar(tabs){
  /* tabs: [[id,label,active]] -> button row html */
  return '<div class="btnrow">'+tabs.map(function(t){
    return '<button class="btn'+(t[2]?"":" secondary")+'" id="tab-'+t[0]+'" type="button">'+esc(t[1])+"</button>";
  }).join("")+"</div>";
}


/* ----- 91. Bcrypt Generator & Verifier (+ Argon2id) ----- */
BUILDERS["bcrypt"]=function(body){
  body.innerHTML=statusBox("warn","TEST PASSWORDS ONLY — never paste a real production password here. Bcrypt only uses the first 72 bytes of a password; longer passwords are rejected, not silently truncated. Hashes and passwords never leave your browser.")+
  encTabBar([["bcrypt","Bcrypt",true],["argon2","Argon2id",false]])+
  '<div id="panel-bcrypt">'+
  '<label class="flabel">Password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="pw" placeholder="Type a password to hash…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showPw" type="button" aria-label="Show password" aria-pressed="false">Show</button></div></div>'+
  '<div class="row"><div><label class="flabel">Cost factor (log2 iterations)</label><select id="cost">'+
  '<option value="4">4 (fastest, testing only)</option><option value="5">5 (testing only)</option>'+
  '<option value="6">6</option><option value="7">7</option><option value="8">8</option><option value="9">9</option>'+
  '<option value="10" selected>10 (recommended)</option><option value="11">11</option><option value="12">12</option>'+
  '<option value="13">13</option><option value="14">14 (slowest)</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate hash</button></div></div>'+
  '<div id="st"></div><label class="flabel">Bcrypt hash</label>'+outPre("outHash")+
  '<div class="btnrow"><button class="btn secondary" id="cpHash" type="button">Copy hash</button></div>'+
  '<h3 class="cat-title">Verify</h3>'+
  '<label class="flabel">Password</label><input type="password" class="mono" id="vpw" placeholder="Type the password to check…" spellcheck="false" autocomplete="off" />'+
  '<label class="flabel">Bcrypt hash</label><input type="text" class="mono" id="vhash" placeholder="$2b$10$…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="verify" type="button">Verify</button>'+
  '<button class="btn secondary" id="useHash" type="button">Use generated hash</button></div>'+
  '<div id="vst"></div>'+
  bdNote("bcrypt.js 3.0.3 (BSD-3-Clause), vendored locally. Salt is random (16 bytes) for every hash; the cost factor is the log2 of the iteration count.")+
  '</div>'+
  '<div id="panel-argon2" class="hidden">'+
  '<label class="flabel">Password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="a-pw" placeholder="Type a password to hash…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="a-showPw" type="button" aria-label="Show Argon2id password" aria-pressed="false">Show</button></div></div>'+
  bdKv([["Memory","19 MiB (OWASP)"],["Iterations","2 (OWASP)"],["Parallelism","1 (OWASP)"],["Output length","32 bytes"],["Salt","16 random bytes"]])+
  '<div class="btnrow"><button class="btn" id="a-gen" type="button">Generate hash</button>'+
  '<button class="btn secondary" id="a-cp" type="button">Copy hash</button></div>'+
  '<div id="a-st"></div><label class="flabel">Argon2id hash (encoded)</label>'+outPre("a-out")+
  '<h3 class="cat-title">Verify</h3>'+
  '<label class="flabel">Password</label><input type="password" class="mono" id="a-vpw" placeholder="Type the password to check…" spellcheck="false" autocomplete="off" />'+
  '<label class="flabel">Argon2id encoded hash</label><input type="text" class="mono" id="a-vhash" placeholder="$argon2id$v=19$…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="a-verify" type="button">Verify</button>'+
  '<button class="btn secondary" id="a-useHash" type="button">Use generated hash</button></div>'+
  '<div id="a-vst"></div>'+
  bdNote("argon2-browser 1.18.0 (MIT), WASM embedded in a local file loaded on first use — nothing leaves your device. Parameters follow the OWASP Password Storage Cheat Sheet (Argon2id, m=19 MiB, t=2, p=1).")+
  '</div>';
  encTabs(body,["bcrypt","argon2"]);
  function toggleShow(inputId,btn){
    var inp=$(inputId,body);
    inp.type=inp.type==="password"?"text":"password";
    var shown=inp.type!=="password";
    btn.textContent=shown?"Hide":"Show";
    btn.setAttribute("aria-pressed",shown?"true":"false");
    var lbl=btn.getAttribute("aria-label")||"";
    btn.setAttribute("aria-label",(shown?"Hide":"Show")+lbl.replace(/^(Show|Hide)/,""));
  }
  $("#showPw",body).onclick=function(e){toggleShow("#pw",e.target)};
  $("#a-showPw",body).onclick=function(e){toggleShow("#a-pw",e.target)};
  $("#cpHash",body).onclick=function(e){copyText($("#outHash",body).textContent,e.target)};
  $("#useHash",body).onclick=function(){$("#vhash",body).value=$("#outHash",body).textContent};
  $("#a-cp",body).onclick=function(e){copyText($("#a-out",body).textContent,e.target)};
  $("#a-useHash",body).onclick=function(){$("#a-vhash",body).value=$("#a-out",body).textContent};
  $("#gen",body).onclick=function(){
    if(!libGate("bcrypt",$("#gen",body),$("#st",body)))return;
    var pw=$("#pw",body).value;
    if(!pw){$("#st",body).innerHTML=statusBox("err","Enter a password first.");setOut("outHash","");return}
    if(w3TooLarge(pw)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    if(encUtf8(pw).length>72){$("#st",body).innerHTML=statusBox("err","Password is too long for bcrypt — bcrypt only uses the first 72 bytes. Use a shorter password (this tool refuses to truncate silently).");setOut("outHash","");return}
    var cost=parseInt($("#cost",body).value,10),t0=Date.now(),btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Hashing…";
    bcrypt.genSalt(cost).then(function(salt){return bcrypt.hash(pw,salt)}).then(function(hash){
      setOut("outHash",hash);
      $("#st",body).innerHTML=statusBox("ok","Bcrypt hash generated ✓ — cost "+cost+", "+(Date.now()-t0)+" ms");
    }).catch(function(e){
      $("#st",body).innerHTML=statusBox("err","Hashing failed in this browser — try a shorter input or a different algorithm.");
      setOut("outHash","");
    }).then(function(){btn.disabled=false;btn.textContent="Generate hash"});
  };
  $("#verify",body).onclick=function(){
    if(!libGate("bcrypt",$("#verify",body),$("#vst",body)))return;
    var pw=$("#vpw",body).value,hash=$("#vhash",body).value.trim();
    if(!pw){$("#vst",body).innerHTML=statusBox("err","Enter a password first.");return}
    if(!hash){$("#vst",body).innerHTML=statusBox("err","Enter a hash to verify against.");return}
    if(!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(hash)){$("#vst",body).innerHTML=statusBox("err","Invalid bcrypt hash — it must look like $2b$10$<22-char salt><31-char hash>.");return}
    var btn=$("#verify",body);
    btn.disabled=true;btn.textContent="Working…";
    bcrypt.compare(pw,hash).then(function(ok){
      $("#vst",body).innerHTML=ok?statusBox("ok","Password matches the hash ✓"):statusBox("err","Password does NOT match the hash.");
    }).catch(function(e){
      $("#vst",body).innerHTML=statusBox("err","Verification could not be completed — check the key matches the token\u2019s algorithm and is pasted in full.");
    }).then(function(){btn.disabled=false;btn.textContent="Verify"});
  };
  $("#a-gen",body).onclick=function(){
    if(!libGate("argon2",$("#a-gen",body),$("#a-st",body)))return;
    var pw=$("#a-pw",body).value;
    if(!pw){$("#a-st",body).innerHTML=statusBox("err","Enter a password first.");setOut("a-out","");return}
    if(w3TooLarge(pw)){$("#a-st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var t0=Date.now(),btn=$("#a-gen",body);
    btn.disabled=true;btn.textContent="Hashing…";
    /* OWASP conservative defaults: m=19 MiB, t=2, p=1. */
    argon2.hash({pass:pw,salt:randBytes(16),time:2,mem:19456,hashLen:32,parallelism:1,type:argon2.ArgonType.Argon2id}).then(function(r){
      setOut("a-out",r.encoded);
      $("#a-st",body).innerHTML=statusBox("ok","Argon2id hash generated ✓ — "+(Date.now()-t0)+" ms");
    }).catch(function(e){
      $("#a-st",body).innerHTML=statusBox("err","Hashing failed in this browser — try a shorter input or a different algorithm.");
      setOut("a-out","");
    }).then(function(){btn.disabled=false;btn.textContent="Generate hash"});
  };
  $("#a-verify",body).onclick=function(){
    if(!libGate("argon2",$("#a-verify",body),$("#a-vst",body)))return;
    var pw=$("#a-vpw",body).value,enc=$("#a-vhash",body).value.trim();
    if(!pw){$("#a-vst",body).innerHTML=statusBox("err","Enter a password first.");return}
    if(!enc){$("#a-vst",body).innerHTML=statusBox("err","Enter an Argon2id encoded hash to verify against.");return}
    if(enc.indexOf("$argon2id$")!==0){$("#a-vst",body).innerHTML=statusBox("err","Invalid Argon2id hash — it must start with $argon2id$.");return}
    /* argon2-browser verify() resolves with no value on match and throws on mismatch. */
    var btn=$("#a-verify",body);
    btn.disabled=true;btn.textContent="Working…";
    argon2.verify({pass:pw,encoded:enc}).then(function(){
      $("#a-vst",body).innerHTML=statusBox("ok","Argon2id: password matches the hash ✓");
    }).catch(function(){
      $("#a-vst",body).innerHTML=statusBox("err","Argon2id: password does NOT match the hash.");
    }).then(function(){btn.disabled=false;btn.textContent="Verify"});
  };
};


/* ----- 92. AES Encrypt / Decrypt ----- */
BUILDERS["aes-encrypt"]=function(body){
  body.innerHTML=statusBox("warn","If you lose the password, the data is lost forever — there is no recovery. The password and the derived key never leave your browser. Do not use this to protect secrets you cannot afford to lose.")+
  bdNote("Format (v1): Base64 of salt (16 bytes) ‖ IV (12 bytes) ‖ ciphertext + 16-byte GCM tag. Key: PBKDF2-HMAC-SHA-256, 600,000 iterations, AES-256-GCM. Decrypting a v1 envelope with the same password returns the original bytes exactly.")+
  encTabBar([["text","Text",true],["file","File",false]])+
  '<div id="panel-text">'+
  '<label class="flabel">Encryption password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="pw" placeholder="Encryption password…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showPw" type="button" aria-label="Show password" aria-pressed="false">Show</button></div></div>'+
  '<label class="flabel">Plaintext</label><textarea id="plain" placeholder="Text to encrypt…" spellcheck="false" style="min-height:90px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="encrypt" type="button">Encrypt</button>'+
  '<button class="btn secondary" id="cpCipher" type="button">Copy ciphertext</button></div>'+
  '<div id="st"></div><div id="encKv"></div><label class="flabel">Ciphertext (v1 envelope, Base64)</label>'+outPre("out")+
  '<h3 class="cat-title">Decrypt</h3>'+
  '<label class="flabel">Password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="dpw" placeholder="Encryption password…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showDpw" type="button" aria-label="Show decryption password" aria-pressed="false">Show</button></div></div>'+
  '<label class="flabel">Envelope (Base64)</label><textarea id="env" placeholder="Paste a v1 envelope (Base64)…" spellcheck="false" style="min-height:70px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="decrypt" type="button">Decrypt</button>'+
  '<button class="btn secondary" id="cpPlain" type="button">Copy decrypted text</button></div>'+
  '<div id="dst"></div><label class="flabel">Decrypted text</label>'+outPre("dout")+
  bdNote("PBKDF2 600,000 iterations follows the OWASP Password Storage Cheat Sheet (2023). AES-ECB and AES-CBC are intentionally not offered.")+
  '</div>'+
  '<div id="panel-file" class="hidden">'+
  '<label class="flabel">File (max 100 MB)</label><input type="file" id="file" /><div id="finfo"></div>'+
  '<label class="flabel">Encryption password</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="fpw" placeholder="Encryption password…" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showFpw" type="button" aria-label="Show file encryption password" aria-pressed="false">Show</button></div></div>'+
  '<div class="btnrow"><button class="btn" id="encFile" type="button">Encrypt file</button>'+
  '<button class="btn" id="decFile" type="button">Decrypt file</button></div>'+
  '<div id="fst"></div>'+
  bdNote("Files are processed entirely in memory in your browser — the 100 MB cap exists because the whole file is held in memory during encryption. Nothing is uploaded.")+
  '</div>';
  encTabs(body,["text","file"]);
  function toggleShow(inputId,btn){
    var inp=$(inputId,body);
    inp.type=inp.type==="password"?"text":"password";
    var shown=inp.type!=="password";
    btn.textContent=shown?"Hide":"Show";
    btn.setAttribute("aria-pressed",shown?"true":"false");
    var lbl=btn.getAttribute("aria-label")||"";
    btn.setAttribute("aria-label",(shown?"Hide":"Show")+lbl.replace(/^(Show|Hide)/,""));
  }
  $("#showPw",body).onclick=function(e){toggleShow("#pw",e.target)};
  $("#showDpw",body).onclick=function(e){toggleShow("#dpw",e.target)};
  $("#showFpw",body).onclick=function(e){toggleShow("#fpw",e.target)};
  $("#cpCipher",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#cpPlain",body).onclick=function(e){copyText($("#dout",body).textContent,e.target)};
  function checkPw(pw,stId){
    if(!pw){$(stId,body).innerHTML=statusBox("err","Enter an encryption password.");return false}
    if(pw.length<8){$(stId,body).innerHTML=statusBox("err","Password is too short — use at least 8 characters.");return false}
    return true;
  }
  function deriveKey(pw,salt){
    return crypto.subtle.importKey("raw",encUtf8(pw),"PBKDF2",false,["deriveKey"]).then(function(base){
      return crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:600000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
    });
  }
  /* Envelope layout: salt (16) ‖ IV (12) ‖ ciphertext + 16-byte GCM tag. */
  function makeEnvelope(pw,plainBytes){
    var salt=randBytes(16),iv=randBytes(12);
    return deriveKey(pw,salt).then(function(key){
      return crypto.subtle.encrypt({name:"AES-GCM",iv:iv},key,plainBytes);
    }).then(function(buf){
      return encConcat([salt,iv,new Uint8Array(buf)]);
    });
  }
  function openEnvelope(envBytes,pw){
    if(envBytes.length<44)return Promise.resolve({error:"The envelope is too short to be a v1 envelope (salt + IV + tag)."});
    var salt=envBytes.subarray(0,16),iv=envBytes.subarray(16,28),data=envBytes.subarray(28);
    return deriveKey(pw,salt).then(function(key){
      return crypto.subtle.decrypt({name:"AES-GCM",iv:iv},key,data);
    }).then(function(buf){return {bytes:new Uint8Array(buf)}}).catch(function(){
      return {error:"Decryption failed — the password is wrong or the data was tampered with."};
    });
  }
  $("#encrypt",body).onclick=function(){
    var pw=$("#pw",body).value;
    if(!checkPw(pw,"#st")){setOut("out","");return}
    var plain=$("#plain",body).value;
    if(w3TooLarge(plain)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var salt,iv,btn=$("#encrypt",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#st",body).innerHTML=statusBox("ok","Encrypting… (600,000 PBKDF2 iterations)");
    /* Fresh random salt + IV for every encryption — never reused. */
    makeEnvelope(pw,encUtf8(plain)).then(function(env){
      salt=env.subarray(0,16);iv=env.subarray(16,28);
      setOut("out",bdB64EncodeBytes(env));
      $("#encKv",body).innerHTML=bdKv([["Salt (hex, 16 bytes, random)",hexOf(salt)],["IV (hex, 12 bytes, random)",hexOf(iv)],["Iterations","600,000"]]);
      $("#st",body).innerHTML=statusBox("ok","Encrypted ✓");
    }).catch(function(){
      $("#st",body).innerHTML=statusBox("err","Encryption failed in this browser.");
      setOut("out","");
    }).then(function(){btn.disabled=false;btn.textContent="Encrypt"});
  };
  $("#decrypt",body).onclick=function(){
    var pw=$("#dpw",body).value;
    if(!checkPw(pw,"#dst")){setOut("dout","");return}
    var raw=$("#env",body).value.trim();
    if(!raw){$("#dst",body).innerHTML=statusBox("err","Paste an encrypted envelope first.");setOut("dout","");return}
    if(w3TooLarge(raw)){$("#dst",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var envBytes=bdB64DecodeBytes(raw);
    if(!envBytes){$("#dst",body).innerHTML=statusBox("err","The envelope is not valid Base64.");setOut("dout","");return}
    var btn=$("#decrypt",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#dst",body).innerHTML=statusBox("ok","Decrypting… (600,000 PBKDF2 iterations)");
    openEnvelope(envBytes,pw).then(function(r){
      if(r.error){$("#dst",body).innerHTML=statusBox("err",r.error);setOut("dout","");return}
      setOut("dout",new TextDecoder().decode(r.bytes));
      $("#dst",body).innerHTML=statusBox("ok","Decrypted ✓");
    }).then(function(){btn.disabled=false;btn.textContent="Decrypt"});
  };
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0];
    $("#finfo",body).innerHTML=f?bdKv([["File",f.name],["Size",f.size.toLocaleString()+" bytes"]]):"";
  });
  function fileOrFail(){
    var f=$("#file",body).files[0];
    if(!f){$("#fst",body).innerHTML=statusBox("err","Choose a file first.");return null}
    if(f.size>100*1024*1024){$("#fst",body).innerHTML=statusBox("err","File is too large — the maximum is 100 MB.");return null}
    return f;
  }
  $("#encFile",body).onclick=function(){
    var f=fileOrFail();if(!f)return;
    var pw=$("#fpw",body).value;
    if(!checkPw(pw,"#fst"))return;
    var btn=$("#encFile",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#fst",body).innerHTML=statusBox("ok","Encrypting "+f.name+"…");
    f.arrayBuffer().then(function(buf){
      return makeEnvelope(pw,new Uint8Array(buf));
    }).then(function(env){
      download(f.name+".enc",env,"application/octet-stream");
      $("#fst",body).innerHTML=statusBox("ok","Encrypted ✓ — downloaded "+f.name+".enc (v1 envelope: salt ‖ IV ‖ ciphertext + tag).");
    }).catch(function(){
      $("#fst",body).innerHTML=statusBox("err","Encryption failed in this browser.");
    }).then(function(){btn.disabled=false;btn.textContent="Encrypt file"});
  };
  $("#decFile",body).onclick=function(){
    var f=fileOrFail();if(!f)return;
    var pw=$("#fpw",body).value;
    if(!checkPw(pw,"#fst"))return;
    if(f.size<44){$("#fst",body).innerHTML=statusBox("err","This file is too short to be a v1 encrypted file.");return}
    var btn=$("#decFile",body);
    btn.disabled=true;btn.textContent="Working…";
    $("#fst",body).innerHTML=statusBox("ok","Decrypting "+f.name+"…");
    f.arrayBuffer().then(function(buf){
      return openEnvelope(new Uint8Array(buf),pw);
    }).then(function(r){
      if(r.error){$("#fst",body).innerHTML=statusBox("err",r.error);return}
      var name=f.name.replace(/\.enc$/i,"")||"decrypted";
      if(name===f.name)name=f.name+".decrypted";
      download(name,r.bytes,"application/octet-stream");
      $("#fst",body).innerHTML=statusBox("ok","Decrypted ✓ — downloaded "+name+".");
    }).catch(function(){
      $("#fst",body).innerHTML=statusBox("err","Decryption failed — the password is wrong or the data was tampered with.");
    }).then(function(){btn.disabled=false;btn.textContent="Decrypt file"});
  };
};


/* ----- 93. TOTP Generator (RFC 6238 / RFC 4226) ----- */
BUILDERS["totp"]=function(body){
  body.innerHTML=statusBox("warn","TEST SECRETS ONLY — never paste a real 2FA secret here. Anyone who can see the secret can generate your codes. This tool only generates codes; it cannot log you in anywhere.")+
  '<label class="flabel">Secret (Base32)</label>'+
  '<div class="row"><div style="flex:1"><input type="password" class="mono" id="secret" placeholder="Base32 secret (e.g. JBSWY3DPEHPK3PXP)" spellcheck="false" autocomplete="off" /></div>'+
  '<div class="shrink"><button class="btn secondary" id="showSecret" type="button" aria-label="Show secret" aria-pressed="false">Show</button></div>'+
  '<div class="shrink"><button class="btn secondary" id="genSecret" type="button">Generate new secret</button></div></div>'+
  '<div class="row"><div><label class="flabel">Issuer</label><input type="text" class="mono" id="issuer" value="Developer Tools" spellcheck="false" /></div>'+
  '<div><label class="flabel">Account</label><input type="text" class="mono" id="account" value="demo" spellcheck="false" /></div></div>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo"><option value="SHA-1" selected>SHA-1</option><option value="SHA-256">SHA-256</option><option value="SHA-512">SHA-512</option></select></div>'+
  '<div><label class="flabel">Digits</label><select id="digits"><option value="6" selected>6</option><option value="8">8</option></select></div>'+
  '<div><label class="flabel">Period</label><select id="period"><option value="30" selected>30 seconds</option><option value="60">60 seconds</option></select></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Current code</label><pre class="out" id="out" style="font-size:1.6rem"></pre>'+
  '<div class="meter"><i id="meterBar"></i></div><p id="countdown" style="font-size:.92rem;color:var(--muted)"></p>'+
  '<p id="neighbors" style="font-size:.92rem;color:var(--muted)"></p>'+
  '<div class="btnrow"><button class="btn secondary" id="showQr" type="button">Show QR code</button>'+
  '<button class="btn secondary" id="cpCode" type="button">Copy code</button></div>'+
  '<div class="qrbox" id="qrbox"></div><div id="qrUrl"></div>'+
  '<h3 class="cat-title">Verify a code</h3>'+
  '<label class="flabel">Code</label><input type="text" class="mono" id="vcode" placeholder="123456" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="verify" type="button">Verify</button></div>'+
  '<div id="vst"></div>'+
  bdNote("Implements RFC 6238 (TOTP) over RFC 4226 (HOTP) with WebCrypto HMAC. The counter is floor(unixTime / period). Codes are never stored.");
  var B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  function b32encode(bytes){
    var out="",bits=0,val=0;
    for(var i=0;i<bytes.length;i++){val=(val<<8)|bytes[i];bits+=8;
      while(bits>=5){out+=B32[(val>>>(bits-5))&31];bits-=5}
    }
    if(bits>0)out+=B32[(val<<(5-bits))&31];
    return out;
  }
  function b32decode(s){
    s=String(s).toUpperCase().replace(/[\s\-=]/g,"");
    if(!/^[A-Z2-7]*$/.test(s))return null;
    var bits=0,val=0,out=[];
    for(var i=0;i<s.length;i++){val=(val<<5)|B32.indexOf(s.charAt(i));bits+=5;
      if(bits>=8){out.push((val>>>(bits-8))&255);bits-=8}
    }
    return new Uint8Array(out);
  }
  var secretEl=$("#secret",body);
  $("#showSecret",body).onclick=function(){
    var show=secretEl.type==="password";
    secretEl.type=show?"text":"password";
    var b=$("#showSecret",body);
    b.textContent=show?"Hide":"Show";
    b.setAttribute("aria-pressed",show?"true":"false");
    b.setAttribute("aria-label",show?"Hide secret":"Show secret");
  };
  function secretBytes(){
    var raw=secretEl.value.trim();
    if(!raw)return {error:"Enter a Base32 secret, or generate a new one."};
    if(w3TooLarge(raw))return {error:W3_TOO_LARGE};
    var bytes=b32decode(raw);
    if(!bytes)return {error:"Invalid Base32 secret — use only letters A–Z and digits 2–7."};
    if(bytes.length<10)return {error:"Secret is too short — it must decode to at least 10 bytes (16 Base32 characters)."};
    return {bytes:bytes};
  }
  function hotp(keyBytes,counter,algo,digits){
    /* RFC 4226 dynamic truncation. Counter is 8-byte big-endian. */
    var msg=new Uint8Array(8),c=BigInt(counter);
    for(var i=7;i>=0;i--){msg[i]=Number(c&0xffn);c>>=8n}
    return crypto.subtle.importKey("raw",keyBytes,{name:"HMAC",hash:algo},false,["sign"]).then(function(key){
      return crypto.subtle.sign("HMAC",key,msg);
    }).then(function(sig){
      var h=new Uint8Array(sig),off=h[h.length-1]&0x0f;
      var val=((h[off]&0x7f)<<24)|((h[off+1]&255)<<16)|((h[off+2]&255)<<8)|(h[off+3]&255);
      return String(val%Math.pow(10,digits)).padStart(digits,"0");
    });
  }
  function currentCounter(){
    var period=parseInt($("#period",body).value,10);
    return {counter:Math.floor(Date.now()/1000/period),period:period};
  }
  var refreshSeq=0; /* Only the latest refresh may write the outputs —
    hotp() is async, so an older refresh resolving late must not overwrite
    a newer one (e.g. right after the secret or the clock changes). */
  var shownErr=null;
  function refresh(){
    var mySeq=++refreshSeq;
    /* Tool switched away: our elements are detached. Check the captured
       secret element, not a fresh query \u2014 the next tool may reuse the
       same ids (#out) and a query would find ITS element instead. */
    if(!document.contains(secretEl)){clearInterval(timer);return}
    var outEl=$("#out",body);
    var s=secretBytes();
    if(s.error){
      setOut("out","");$("#countdown",body).textContent="";$("#neighbors",body).textContent="";
      if(shownErr!==s.error){shownErr=s.error;$("#st",body).innerHTML=statusBox("err",s.error)}
      return;
    }
    if(shownErr){shownErr=null;$("#st",body).innerHTML=""}
    var algo=$("#algo",body).value,digits=parseInt($("#digits",body).value,10);
    var cc=currentCounter(),now=Math.floor(Date.now()/1000);
    var remain=cc.period-(now%cc.period);
    var bar=$("#meterBar",body);
    if(bar)bar.style.width=Math.round(remain/cc.period*100)+"%";
    $("#countdown",body).textContent="Time left in this step: "+remain+"s";
    Promise.all([hotp(s.bytes,cc.counter-1,algo,digits),hotp(s.bytes,cc.counter,algo,digits),hotp(s.bytes,cc.counter+1,algo,digits)]).then(function(codes){
      if(mySeq!==refreshSeq)return; /* a newer refresh has started */
      if(!document.contains(outEl))return;
      setOut("out",codes[1]);
      $("#neighbors",body).textContent="Previous: "+codes[0]+" · Next: "+codes[2];
    }).catch(function(){
      $("#st",body).innerHTML=statusBox("err","Could not generate the code in this browser.");
    });
  }
  var timer=setInterval(refresh,1000);
  ["secret","algo","digits","period"].forEach(function(id){
    $("#"+id,body).addEventListener("input",debounce(refresh,200));
    $("#"+id,body).addEventListener("change",refresh);
  });
  $("#genSecret",body).onclick=function(){
    secretEl.value=b32encode(randBytes(20));
    $("#qrbox",body).innerHTML="";$("#qrUrl",body).innerHTML="";
    refresh();
  };
  $("#cpCode",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  $("#showQr",body).onclick=function(){
    var s=secretBytes();
    if(s.error){$("#st",body).innerHTML=statusBox("err",s.error);return}
    if(typeof qrcode==="undefined"){$("#st",body).innerHTML=statusBox("err","The qrcode-generator library is unavailable — reload the page.");return}
    /* Label encoding follows the Google Authenticator otpauth examples:
       encodeURIComponent, except "@" is left raw (alice@example.com). */
    function encLabel(s){return encodeURIComponent(s).replace(/%40/g,"@")}
    var issuer=encodeURIComponent($("#issuer",body).value.trim()||"Developer Tools");
    var algoName=$("#algo",body).value.replace("-","");
    var url="otpauth://totp/"+encLabel($("#issuer",body).value.trim()||"Developer Tools")+":"+encLabel($("#account",body).value.trim()||"demo")+"?secret="+b32encode(s.bytes)+"&issuer="+issuer+"&algorithm="+algoName+"&digits="+$("#digits",body).value+"&period="+$("#period",body).value;
    try{
      var qr=qrcode(0,"M");qr.addData(url);qr.make();
      $("#qrbox",body).innerHTML=qr.createSvgTag(6,8);
      $("#qrUrl",body).innerHTML='<label class="flabel">Setup URL (otpauth://)</label><pre class="out" id="qrText">'+esc(url)+'</pre><div class="btnrow"><button class="btn secondary" id="cpUrl" type="button">Copy URL</button></div>';
      $("#cpUrl",body).onclick=function(e){copyText(url,e.target)};
      $("#st",body).innerHTML=statusBox("ok","QR code generated ✓ — scan it with an authenticator app (test secret only).");
    }catch(e){
      $("#st",body).innerHTML=statusBox("err","That text is too long for a QR code — shorten it and try again.");
    }
  };
  $("#verify",body).onclick=function(){
    var s=secretBytes();
    if(s.error){$("#vst",body).innerHTML=statusBox("err",s.error);return}
    var code=$("#vcode",body).value.trim();
    var digits=parseInt($("#digits",body).value,10);
    if(!code){$("#vst",body).innerHTML=statusBox("err","Enter a code to verify.");return}
    if(!/^\d+$/.test(code)||code.length!==digits){$("#vst",body).innerHTML=statusBox("err","Enter a "+digits+"-digit code.");return}
    var algo=$("#algo",body).value,cc=currentCounter();
    Promise.all([hotp(s.bytes,cc.counter-1,algo,digits),hotp(s.bytes,cc.counter,algo,digits),hotp(s.bytes,cc.counter+1,algo,digits)]).then(function(codes){
      if(code===codes[1])$("#vst",body).innerHTML=statusBox("ok","Code is valid ✓ (current step)");
      else if(code===codes[0]||code===codes[2])$("#vst",body).innerHTML=statusBox("ok","Code is valid ✓ (adjacent step — clock skew)");
      else $("#vst",body).innerHTML=statusBox("err","Code is not valid for the current time window.");
    }).catch(function(){
      $("#vst",body).innerHTML=statusBox("err","Could not verify the code in this browser.");
    });
  };
  refresh();
};


/* ----- 94. RSA Key Pair Generator (RSA-OAEP) ----- */
BUILDERS["rsa-keygen"]=function(body){
  body.innerHTML=statusBox("warn","Keys are generated locally in your browser and never leave it. The private key is unencrypted — store it safely and never share it. RSA-OAEP only: this tool cannot sign, and it cannot encrypt messages longer than the limit below.")+
  '<div class="row"><div><label class="flabel">Key size</label><select id="size"><option value="2048" selected>2048 bits</option><option value="4096">4096 bits</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate key pair</button></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Public key (PEM, SPKI)</label>'+outPre("outPub")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPub" type="button">Download public-key.pem</button></div>'+
  '<label class="flabel">Private key (PEM, PKCS#8, unencrypted)</label>'+outPre("outPriv")+
  '<div class="btnrow">'+
  '<button class="btn secondary" id="dlPriv" type="button">Download private-key.pem</button></div>'+
  '<label class="flabel">Public key (JWK)</label>'+outPre("outJwk")+
  '<div class="btnrow"></div>'+
  '<div id="infoKv"></div>'+
  '<h3 class="cat-title">Encrypt</h3>'+
  '<label class="flabel">Public key (PEM or JWK)</label><textarea id="encPub" placeholder="Paste a public key (PEM or JWK)…" spellcheck="false" style="min-height:70px"></textarea>'+
  '<label class="flabel">Plaintext</label><input type="text" class="mono" id="encPlain" placeholder="Text to encrypt…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="encrypt" type="button">Encrypt</button>'+
  '<button class="btn secondary" id="cpCipher" type="button">Copy ciphertext</button></div>'+
  '<div id="est"></div><label class="flabel">Ciphertext (Base64)</label>'+outPre("encOut")+
  '<h3 class="cat-title">Decrypt</h3>'+
  '<label class="flabel">Private key (PEM or JWK)</label><textarea id="decPriv" placeholder="Paste a private key (PEM or JWK)…" spellcheck="false" style="min-height:70px"></textarea>'+
  '<label class="flabel">Ciphertext (Base64)</label><input type="text" class="mono" id="decCipher" placeholder="Paste Base64 ciphertext…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="decrypt" type="button">Decrypt</button>'+
  '<button class="btn secondary" id="cpPlain" type="button">Copy decrypted text</button></div>'+
  '<div id="dst"></div><label class="flabel">Decrypted text</label>'+outPre("decOut")+
  bdNote("RSA-OAEP with SHA-256 (WebCrypto). OAEP padding means the plaintext must be shorter than the key size minus padding — 190 bytes for a 2048-bit key, 446 bytes for a 4096-bit key. Longer messages need hybrid encryption (not offered here). The SSH Key Generator tool can also make RSA keys in OpenSSH format.");
  function maxPlain(bits){return Math.floor(bits/8)-2*32-2}
  function importPublicKey(text){
    var t=String(text).trim();
    if(!t)return Promise.resolve({error:"Paste a public key (PEM or JWK) first."});
    if(t.charAt(0)==="{"){
      var obj;try{obj=JSON.parse(t)}catch(e){return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."})}
      if(!obj||obj.kty!=="RSA")return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."});
      return crypto.subtle.importKey("jwk",obj,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."}});
    }
    var pem=encPemParse(t);
    if(!pem||pem.label!=="PUBLIC KEY")return Promise.resolve({error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."});
    return crypto.subtle.importKey("spki",pem.bytes,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the public key — paste a PEM (BEGIN PUBLIC KEY) or a JWK with kty RSA."}});
  }
  function importPrivateKey(text){
    var t=String(text).trim();
    if(!t)return Promise.resolve({error:"Paste a private key (PEM or JWK) first."});
    if(t.charAt(0)==="{"){
      var obj;try{obj=JSON.parse(t)}catch(e){return Promise.resolve({error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."})}
      if(!obj||obj.kty!=="RSA"||!obj.d)return Promise.resolve({error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."});
      return crypto.subtle.importKey("jwk",obj,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."}});
    }
    var pem=encPemParse(t);
    if(!pem||pem.label!=="PRIVATE KEY")return Promise.resolve({error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."});
    return crypto.subtle.importKey("pkcs8",pem.bytes,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]).then(function(k){return {key:k}}).catch(function(){return {error:"Could not parse the private key — paste a PEM (BEGIN PRIVATE KEY) or a JWK containing the private parts."}});
  }
  function clearOutputs(){setOut("outPub","");setOut("outPriv","");setOut("outJwk","")}
  function generate(){
    var bits=parseInt($("#size",body).value,10);
    var btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Generating…";
    if(bits===4096)$("#st",body).innerHTML='<div class="status show">'+esc("Generating RSA-4096 key… this can take a few seconds.")+"</div>";
    else $("#st",body).innerHTML="";
    crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:bits,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]).then(function(kp){
      return Promise.all([
        crypto.subtle.exportKey("spki",kp.publicKey),
        crypto.subtle.exportKey("pkcs8",kp.privateKey),
        crypto.subtle.exportKey("jwk",kp.publicKey)
      ]);
    }).then(function(res){
      var pubPem=encPemEncode("PUBLIC KEY",new Uint8Array(res[0]));
      var privPem=encPemEncode("PRIVATE KEY",new Uint8Array(res[1]));
      setOut("outPub",pubPem);
      setOut("outPriv",privPem);
      setOut("outJwk",JSON.stringify(res[2],null,2));
      $("#encPub",body).value=pubPem;
      $("#decPriv",body).value=privPem;
      $("#infoKv",body).innerHTML=bdKv([["Key size",bits+" bits"],["Max plaintext (bytes)",String(maxPlain(bits))],["Hash","SHA-256"],["Format","RSA-OAEP"]]);
      $("#st",body).innerHTML=statusBox("ok",bits+"-bit RSA key pair generated ✓");
    }).catch(function(err){
      clearOutputs();
      $("#st",body).innerHTML=statusBox("err","Key generation failed in this browser — try a smaller key size or another algorithm.");
    }).then(function(){btn.disabled=false;btn.textContent="Generate key pair"});
  }
  $("#gen",body).onclick=generate;
  $("#dlPub",body).onclick=function(){download("public-key.pem",$("#outPub",body).textContent,"application/x-pem-file")};
  $("#dlPriv",body).onclick=function(){download("private-key.pem",$("#outPriv",body).textContent,"application/x-pem-file")};
  $("#cpCipher",body).onclick=function(e){copyText($("#encOut",body).textContent,e.target)};
  $("#cpPlain",body).onclick=function(e){copyText($("#decOut",body).textContent,e.target)};
  $("#encrypt",body).onclick=function(){
    var plain=$("#encPlain",body).value;
    if(!plain){$("#est",body).innerHTML=statusBox("err","Enter text to encrypt.");setOut("encOut","");return}
    if(w3TooLarge(plain)){$("#est",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var pubText=$("#encPub",body).value;
    importPublicKey(pubText).then(function(r){
      if(r.error){$("#est",body).innerHTML=statusBox("err",r.error);setOut("encOut","");return}
      /* The limit comes from the key itself (modulusLength on the imported
         key), falling back to the selected size for the generated pair. */
      var bits=(r.key.algorithm&&r.key.algorithm.modulusLength)||parseInt($("#size",body).value,10);
      var limit=maxPlain(bits);
      if(encUtf8(plain).length>limit){
        $("#est",body).innerHTML=statusBox("err","Text is too long for a "+bits+"-bit key — RSA-OAEP with SHA-256 can encrypt at most "+limit+" bytes (UTF-8). Use a shorter message.");
        setOut("encOut","");return;
      }
      return crypto.subtle.encrypt({name:"RSA-OAEP"},r.key,encUtf8(plain)).then(function(buf){
        setOut("encOut",bdB64EncodeBytes(new Uint8Array(buf)));
        $("#est",body).innerHTML=statusBox("ok","Encrypted ✓");
      });
    }).catch(function(){
      $("#est",body).innerHTML=statusBox("err","Encryption failed in this browser.");
      setOut("encOut","");
    });
  };
  $("#decrypt",body).onclick=function(){
    var cipher=$("#decCipher",body).value.trim();
    if(!cipher){$("#dst",body).innerHTML=statusBox("err","Paste a Base64 ciphertext first.");setOut("decOut","");return}
    var bytes=bdB64DecodeBytes(cipher);
    if(!bytes){$("#dst",body).innerHTML=statusBox("err","Ciphertext is not valid Base64.");setOut("decOut","");return}
    importPrivateKey($("#decPriv",body).value).then(function(r){
      if(r.error){$("#dst",body).innerHTML=statusBox("err",r.error);setOut("decOut","");return}
      return crypto.subtle.decrypt({name:"RSA-OAEP"},r.key,bytes).then(function(buf){
        setOut("decOut",new TextDecoder().decode(buf));
        $("#dst",body).innerHTML=statusBox("ok","Decrypted ✓");
      }).catch(function(){
        $("#dst",body).innerHTML=statusBox("err","Decryption failed — the key or the ciphertext is wrong.");
        setOut("decOut","");
      });
    }).catch(function(){
      $("#dst",body).innerHTML=statusBox("err","Decryption failed — the key or the ciphertext is wrong.");
      setOut("decOut","");
    });
  };
  generate();
};


/* ----- 95. File Hasher / Checksum ----- */
BUILDERS["file-hasher"]=function(body){
  body.innerHTML=statusBox("warn","SHA-1 is for integrity checks only, never for security — use SHA-256 or stronger for anything security-related.")+
  '<label class="flabel">File (max 1 GB)</label><input type="file" id="file" /><div id="finfo"></div>'+
  '<div class="row"><div><label class="flabel">Algorithm</label><select id="algo"><option value="SHA-256" selected>SHA-256</option><option value="SHA-1">SHA-1</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select></div>'+
  '<div><label class="flabel">Output format</label><select id="fmt"><option value="hex" selected>Hex</option><option value="base64">Base64</option></select></div>'+
  '<div class="shrink"><button class="btn" id="run" type="button">Compute hash</button></div></div>'+
  '<div class="meter"><i id="meterBar"></i></div><div id="st"></div>'+
  '<label class="flabel">Hash</label>'+outPre("out")+
  '<div class="btnrow"></div>'+
  '<div id="infoKv"></div>'+
  '<h3 class="cat-title">Compare with an expected hash</h3>'+
  '<label class="flabel">Expected hash (hex or Base64)</label><input type="text" class="mono" id="expected" placeholder="Paste the expected hash (hex or base64)…" spellcheck="false" />'+
  '<div class="btnrow"><button class="btn" id="compare" type="button">Compare</button></div><div id="cst"></div>'+
  '<h3 class="cat-title">Subresource Integrity (SRI)</h3>'+
  '<label class="checkline"><input type="checkbox" id="sri" /> Show SRI output</label>'+
  '<div id="sriWrap" class="hidden"><label class="flabel">SRI</label>'+outPre("sriOut")+
  '<div class="btnrow"><button class="btn secondary" id="cpSri" type="button">Copy SRI</button></div></div>'+
  bdNote("Files are read in 4 MB chunks and hashed with @noble/hashes (MIT, vendored locally) — WebCrypto has no streaming digest, so chunked reading keeps memory flat. Nothing is uploaded.");
  var lastHex="",lastB64="",lastAlgo="";
  $("#file",body).addEventListener("change",function(ev){
    var f=ev.target.files[0];
    $("#finfo",body).innerHTML=f?bdKv([["File",f.name],["Size",f.size.toLocaleString()+" bytes"]]):"";
    lastHex="";lastB64="";setOut("out","");
  });
  $("#cpSri",body).onclick=function(e){copyText($("#sriOut",body).textContent,e.target)};
  function renderSri(){
    var show=$("#sri",body).checked;
    $("#sriWrap",body).classList.toggle("hidden",!show);
    if(!show)return;
    var algo=$("#algo",body).value;
    if(algo==="SHA-1"){setOut("sriOut","SHA-1 is not allowed for SRI — pick SHA-256, SHA-384, or SHA-512.");return}
    if(!lastB64){setOut("sriOut","Compute the file hash first.");return}
    setOut("sriOut",'integrity="'+algo.toLowerCase().replace("-","")+"-"+lastB64+'"');
  }
  $("#sri",body).addEventListener("change",renderSri);
  $("#algo",body).addEventListener("change",function(){
    if(lastHex){
      /* The stored hash belongs to the previous algorithm — it must not be
         shown (or used for SRI/compare) under the new one. */
      lastHex="";lastB64="";lastAlgo="";
      setOut("out","");setOut("sriOut","");$("#infoKv",body).innerHTML="";
      $("#st",body).innerHTML=statusBox("ok","Algorithm changed — compute the hash again.");
    }
    renderSri();
  });
  $("#fmt",body).addEventListener("change",function(){
    if(lastHex)setOut("out",$("#fmt",body).value==="hex"?lastHex:lastB64);
  });
  $("#run",body).onclick=function(){
    if(typeof NobleHashes==="undefined"){$("#st",body).innerHTML=statusBox("err","The hashing library failed to load — reload the page.");return}
    var f=$("#file",body).files[0];
    if(!f){$("#st",body).innerHTML=statusBox("err","Choose a file first.");return}
    if(f.size>1024*1024*1024){$("#st",body).innerHTML=statusBox("err","File is too large — the maximum is 1 GB.");return}
    var algo=$("#algo",body).value;
    var hasher=NobleHashes[{"SHA-1":"sha1","SHA-256":"sha256","SHA-384":"sha384","SHA-512":"sha512"}[algo]].create();
    var CHUNK=4*1024*1024,offset=0,chunks=0,totalChunks=Math.max(1,Math.ceil(f.size/CHUNK));
    var bar=$("#meterBar",body);
    $("#st",body).innerHTML=statusBox("ok","Reading… 0%");
    function step(){
      if(offset>=f.size){
        var digest=hasher.digest();
        lastHex=hexOf(digest);
        lastB64=bdB64EncodeBytes(digest);
        lastAlgo=algo;
        setOut("out",$("#fmt",body).value==="hex"?lastHex:lastB64);
        if(bar)bar.style.width="100%";
        $("#infoKv",body).innerHTML=bdKv([["File name",f.name],["File size",f.size.toLocaleString()+" bytes"],["Algorithm",algo],["Chunks read",String(chunks)]]);
        $("#st",body).innerHTML=statusBox("ok",algo+" hash computed ✓");
        renderSri();
        return;
      }
      var slice=f.slice(offset,Math.min(offset+CHUNK,f.size));
      slice.arrayBuffer().then(function(buf){
        hasher.update(new Uint8Array(buf));
        offset+=buf.byteLength;chunks++;
        var pct=Math.round(offset/f.size*100);
        if(bar)bar.style.width=pct+"%";
        $("#st",body).innerHTML=statusBox("ok","Reading… "+pct+"%");
        /* Yield so the progress bar repaints between chunks. */
        setTimeout(step,0);
      }).catch(function(e){
        $("#st",body).innerHTML=statusBox("err","That file could not be read — try choosing it again, or pick a smaller file.");
      });
    }
    step();
  };
  $("#compare",body).onclick=function(){
    if(!lastHex){$("#cst",body).innerHTML=statusBox("err","Compute the file hash first.");return}
    var exp=$("#expected",body).value.trim();
    if(!exp){$("#cst",body).innerHTML=statusBox("err","Paste an expected hash to compare with.");return}
    var norm=exp.replace(/\s/g,"");
    var ok=false,known=false;
    if(/^[0-9a-fA-F]+$/.test(norm)&&norm.length%2===0){
      known=true;ok=norm.toLowerCase()===lastHex.toLowerCase();
    }else{
      var b=bdB64DecodeBytes(norm);
      if(b){known=true;ok=hexOf(b).toLowerCase()===lastHex.toLowerCase()}
    }
    if(!known){$("#cst",body).innerHTML=statusBox("err","The expected hash is neither valid hex nor valid Base64.");return}
    $("#cst",body).innerHTML=ok?statusBox("ok","Match ✓ — the hashes are identical."):statusBox("err","No match — the file hash differs from the expected hash.");
  };
};


/* ----- 96. X.509 Certificate Decoder ----- */
BUILDERS["x509-decoder"]=function(body){
  body.innerHTML=statusBox("warn","DECODE ONLY — this tool does not check trust, expiry against a trust store, or revocation. Chain validation, OCSP, and CRL checks need the network and a trust store, which this offline tool does not have. A certificate that decodes cleanly here can still be untrusted or revoked.")+
  '<label class="flabel">Certificate (PEM, DER Base64, or hex)</label>'+
  '<textarea id="in" placeholder="-----BEGIN CERTIFICATE-----…" spellcheck="false" style="min-height:110px"></textarea>'+
  '<div class="btnrow"><button class="btn" id="run" type="button">Decode</button>'+
  '<button class="btn secondary" id="sample" type="button">Try an example</button>'+
  '<button class="btn secondary" id="cp" type="button">Copy JSON</button></div>'+
  '<div id="st"></div><div id="infoKv"></div><div id="extWrap"></div>'+
  '<label class="flabel">Summary (JSON)</label>'+outPre("out")+
  bdNote("Parsed with @peculiar/x509 3.1.0 (MIT), vendored locally. Only the first certificate in the input is decoded; paste one certificate at a time.");
  var EXAMPLE_PEM="-----BEGIN CERTIFICATE-----\nMIIDVzCCAj+gAwIBAgIURcQcBAP12l0tRTFoM2w4m/72yrEwDQYJKoZIhvcNAQEL\nBQAwOzELMAkGA1UEBhMCRUcxETAPBgNVBAoMCFRlc3QgT3JnMRkwFwYDVQQDDBB0\nZXN0LmV4YW1wbGUuY29tMB4XDTI2MTIwOTA5MzczNFoXDTI3MTIwOTA5MzczNFow\nOzELMAkGA1UEBhMCRUcxETAPBgNVBAoMCFRlc3QgT3JnMRkwFwYDVQQDDBB0ZXN0\nLmV4YW1wbGUuY29tMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAn7qR\nmNvZomSNSUAzkYqiuendz10o5VywsJIp8sAbHcgyImOG4jx4X8WgfPHoR4ceMK4z\nMS48pEXc7xp1uQ8Ymo0NqvSlDwCVhVGc4MCdG3oaQZRVXolY3qDRi2FNCgb2ewyt\nPMWWY0Ypm/dnxHCbEFkI4y3S+hI0RXPLCN9VHCyOiNg0ZjPWnaEUkLhKyW0sd+Sg\nLlL735SGm9eZoALMpdp1Ex2VZ2efNG/FyVvr7dNX+ejzA1mfBlqyNJNXfLGpPrcI\nx4FS7mr0KWN1bzWNiOOUP9RNeL33Jk2iAMF8YEuBYv2Pknm4asLAlBxluTctd0n4\nLYYJqvTY+jcYc2CiAwIDAQABo1MwUTAdBgNVHQ4EFgQUUqL4N+gqQUjZVbBQ9akt\nmMyhofEwHwYDVR0jBBgwFoAUUqL4N+gqQUjZVbBQ9aktmMyhofEwDwYDVR0TAQH/\nBAUwAwEB/zANBgkqhkiG9w0BAQsFAAOCAQEAa7ivgf+PJX7MdkISRHwmLb1BM1dH\n6wu+fdYSWSJB7cCtf2yeZT3MT7Ln+eadsEEFNWpJ281dCsANZvt94Z3bdD4kaYqu\noChu/kSH0J8bNOyLMyd4oQ5lHkop2OsBUXMJ6dg7RQzGGDOfrPTp10w8sqjC2a01\nn1o6f3JVxUdNIc6wxuk/pfhF9Ib+dcbmQxgGP+is+RgGma3QK1JYezmghQl/f2pW\nVhpQ+1cRuvJ/Tf5zj02F7tR6oKvU5r9eWCBWncrU7ZnlLP57MZriiG5akbMR4Hw7\ntoYl4o7WVbZDKS2Lhuo7TZfEYGHKSBv38T8INcfknnhaQv8zM1oWHupSDg==\n-----END CERTIFICATE-----";
  $("#sample",body).onclick=function(){$("#in",body).value=EXAMPLE_PEM;$("#run",body).click()};
  $("#cp",body).onclick=function(e){copyText($("#out",body).textContent,e.target)};
  var EXT_NAMES={
    "2.5.29.17":"Subject Alternative Name","2.5.29.15":"Key Usage","2.5.29.37":"Extended Key Usage",
    "2.5.29.19":"Basic Constraints","2.5.29.35":"Authority Key Identifier","2.5.29.14":"Subject Key Identifier",
    "2.5.29.31":"CRL Distribution Points","2.5.29.32":"Certificate Policies","1.3.6.1.5.5.7.1.1":"Authority Information Access",
    "2.5.29.30":"Name Constraints","2.5.29.36":"Policy Mappings","2.5.29.33":"Policy Constraints"
  };
  function extValueText(ext){
    try{
      var v=ext.value;
      if(typeof v==="string")return v;
      if(v instanceof ArrayBuffer||v instanceof Uint8Array){
        var b=new Uint8Array(v);
        var decoded=decodeExtension(ext.type,b);
        if(decoded!==null)return decoded;
        if(b.length<=64)return hexOf(b);
        return "raw DER, "+b.length+" bytes";
      }
      if(Array.isArray(v))return v.map(function(x){return (x&&typeof x==="object")?(x.value!==undefined?String(x.value):JSON.stringify(x)):String(x)}).join(", ");
      if(v&&typeof v==="object")return JSON.stringify(v);
      return String(v);
    }catch(e){return "raw DER"}
  }
  /* Human-readable decoding for the common extensions. The library hands us
     the raw DER of the extension value; these are structure decodings only. */
  function derChildren(buf){
    var out=[],p=0;
    while(p<buf.length){
      var tag=buf[p];
      var lenByte=buf[p+1],len=lenByte,hl=2;
      if(lenByte>=128){var n=lenByte&127;len=0;for(var i=0;i<n;i++)len=(len<<8)|buf[p+2+i];hl=2+n}
      out.push({tag:tag,content:buf.subarray(p+hl,p+hl+len),end:p+hl+len});
      p+=hl+len;
    }
    return out;
  }
  function decodeExtension(oid,der){
    try{
      if(oid==="2.5.29.17"){
        /* SubjectAlternativeName: SEQUENCE OF GeneralName; [2] = dNSName (IA5String). */
        var names=derChildren(derChildren(der)[0].content).map(function(g){
          var text=new TextDecoder().decode(g.content);
          if(g.tag===0x82)return "DNS:"+text;
          if(g.tag===0x81)return "email:"+text;
          if(g.tag===0x86)return "URI:"+text;
          if(g.tag===0x87){
            if(g.content.length===4)return "IP:"+Array.from(g.content).join(".");
            if(g.content.length===16){
              var parts=[];for(var i=0;i<16;i+=2)parts.push(g.content[i].toString(16)+g.content[i+1].toString(16).padStart(2,"0"));
              return "IP:"+parts.join(":");
            }
            return "IP:"+hexOf(g.content);
          }
          return "other:"+text;
        });
        return names.join(", ");
      }
      if(oid==="2.5.29.15"){
        /* KeyUsage: BIT STRING. */
        var bits=der[0]===0x03?der.subarray(3):der;
        var names=["digitalSignature","nonRepudiation","keyEncipherment","dataEncipherment","keyAgreement","keyCertSign","cRLSign","encipherOnly","decipherOnly"];
        var used=[];
        for(var i=0;i<names.length;i++){
          var byte=bits[Math.floor(i/8)];
          if(byte!==undefined&&((byte>>(7-(i%8)))&1))used.push(names[i]);
        }
        return used.join(", ")||"—";
      }
      if(oid==="2.5.29.19"){
        /* BasicConstraints: SEQUENCE { BOOLEAN cA OPTIONAL, INTEGER pathLen OPTIONAL }. */
        var kids=derChildren(derChildren(der)[0].content);
        var ca=false,pathLen=null;
        kids.forEach(function(k){
          if(k.tag===0x01)ca=k.content[0]!==0;
          if(k.tag===0x02){pathLen=0;for(var i=0;i<k.content.length;i++)pathLen=(pathLen<<8)|k.content[i]}
        });
        return "CA:"+String(ca).toUpperCase()+(pathLen!==null?", pathlen:"+pathLen:"");
      }
      if(oid==="2.5.29.37"){
        /* ExtendedKeyUsage: SEQUENCE OF OID. */
        var ekuNames={"1.3.6.1.5.5.7.3.1":"serverAuth","1.3.6.1.5.5.7.3.2":"clientAuth","1.3.6.1.5.5.7.3.3":"codeSigning","1.3.6.1.5.5.7.3.4":"emailProtection","1.3.6.1.5.5.7.3.8":"timeStamping","1.3.6.1.5.5.7.3.9":"OCSPSigning"};
        var seq=derChildren(der)[0];
        return derChildren(seq.content).map(function(k){
          var oidStr=decodeOid(k.content);
          return ekuNames[oidStr]||oidStr;
        }).join(", ");
      }
    }catch(e){return null}
    return null;
  }
  function decodeOid(content){
    var parts=[Math.floor(content[0]/40),content[0]%40];
    var v=0;
    for(var i=1;i<content.length;i++){
      v=(v<<7)|(content[i]&127);
      if(!(content[i]&128)){parts.push(v);v=0}
    }
    return parts.join(".");
  }
  function certVersion(der){
    /* DER structure walk: Certificate SEQ -> TBSCertificate SEQ -> first
       child [0] EXPLICIT version INTEGER (absent = v1). */
    try{
      function readLen(buf,p){var l=buf[p];if(l<128)return {len:l,next:p+1};var n=l&127,v=0;for(var i=0;i<n;i++)v=(v<<8)|buf[p+1+i];return {len:v,next:p+1+n}}
      function readTlvAt(buf,p){var tag=buf[p];var r=readLen(buf,p+1);return {tag:tag,content:buf.subarray(r.next,r.next+r.len),end:r.next+r.len}}
      var outer=readTlvAt(der,0);
      var tbs=readTlvAt(outer.content,0);
      var first=readTlvAt(tbs.content,0);
      if(first.tag===0xa0){
        var v=readTlvAt(first.content,0);
        return "v"+(v.content[0]+1);
      }
      return "v1";
    }catch(e){return "—"}
  }
  function pubkeySize(cert){
    try{
      var alg=cert.publicKey.algorithm;
      if(alg&&alg.name==="RSASSA-PKCS1-v1_5"&&alg.modulusLength)return String(alg.modulusLength)+" bits";
      if(alg&&alg.name==="ECDSA"&&alg.namedCurve)return alg.namedCurve==="P-256"?"256 bits":alg.namedCurve==="P-384"?"384 bits":alg.namedCurve;
      if(alg&&alg.name==="Ed25519")return "256 bits";
    }catch(e){}
    return "—";
  }
  $("#run",body).onclick=function(){
    if(!libGate("x509",$("#run",body),$("#st",body)))return;
    var raw=$("#in",body).value.trim();
    if(!raw){$("#st",body).innerHTML=statusBox("err","Paste a certificate first.");return}
    if(w3TooLarge(raw)){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var pemCount=(raw.match(/-----BEGIN CERTIFICATE-----/g)||[]).length;
    var der=null;
    var pem=encPemParse(raw);
    if(pem&&pem.label==="CERTIFICATE")der=pem.bytes;
    else if(/^[0-9a-fA-F\s]+$/.test(raw)&&raw.replace(/\s/g,"").length%2===0&&raw.replace(/\s/g,"").length>0){
      der=bdHexToBytes(raw.replace(/\s/g,""));
    }else{
      var b64=raw.replace(/\s/g,"");
      if(/^[A-Za-z0-9+/]+={0,2}$/.test(b64))der=bdB64DecodeBytes(b64);
    }
    if(!der){$("#st",body).innerHTML=statusBox("err","Could not read the certificate — paste a PEM certificate, a Base64 DER certificate, or a hex DER certificate.");return}
    var cert;
    try{
      cert=new PeculiarX509.X509Certificate(der);
    }catch(e){
      $("#st",body).innerHTML=statusBox("err","That certificate could not be parsed — paste a complete PEM certificate including the BEGIN/END lines.");
      return;
    }
    cert.getThumbprint("SHA-256").then(function(tp256){
      return cert.getThumbprint("SHA-1").then(function(tp1){return {tp256:tp256,tp1:tp1}});
    }).then(function(fps){
      var now=new Date();
      var status=now<cert.notBefore?"Not yet valid":now>cert.notAfter?"Expired":"Valid now";
      var fp256=hexOf(new Uint8Array(fps.tp256)).toUpperCase().match(/../g).join(":");
      var fp1=hexOf(new Uint8Array(fps.tp1)).toUpperCase().match(/../g).join(":");
      var sigAlg="—";
      try{sigAlg=cert.signatureAlgorithm.name||String(cert.signatureAlgorithm)}catch(e){}
      var pubAlg="—";
      try{pubAlg=cert.publicKey.algorithm.name||String(cert.publicKey.algorithm)}catch(e){}
      var summary={
        subject:cert.subject,issuer:cert.issuer,serialNumber:cert.serialNumber,
        notBefore:cert.notBefore.toISOString(),notAfter:cert.notAfter.toISOString(),
        status:status,signatureAlgorithm:sigAlg,publicKeyAlgorithm:pubAlg,
        publicKeySize:pubkeySize(cert),
        sha256Fingerprint:fp256,sha1Fingerprint:fp1,
        extensions:[]
      };
      var rows=[];
      try{
        (cert.extensions||[]).forEach(function(ext){
          var name=EXT_NAMES[ext.type]||("OID "+ext.type);
          var val=extValueText(ext);
          rows.push([name+(ext.critical?" (critical)":""),val]);
          summary.extensions.push({oid:ext.type,name:name,critical:!!ext.critical,value:val});
        });
      }catch(e){}
      $("#infoKv",body).innerHTML=bdKv([
        ["Subject",cert.subject],["Issuer",cert.issuer],["Serial number (hex)",cert.serialNumber],
        ["Version",certVersion(der)],["Signature algorithm",sigAlg],["Public key algorithm",pubAlg],
        ["Public key size",pubkeySize(cert)],
        ["Valid from",cert.notBefore.toUTCString()],["Valid to",cert.notAfter.toUTCString()],
        ["Status (dates only)",status],
        ["SHA-256 fingerprint",fp256],["SHA-1 fingerprint",fp1]
      ]);
      if(rows.length){
        $("#extWrap",body).innerHTML='<label class="flabel">Extensions</label><div style="overflow:auto"><table class="data"><tr><th>Extension</th><th>Value</th></tr>'+
          rows.map(function(r){return "<tr><td>"+esc(r[0])+'</td><td class="mono">'+esc(r[1])+"</td></tr>"}).join("")+"</table></div>";
      }else{
        $("#extWrap",body).innerHTML='<label class="flabel">Extensions</label><p style="color:var(--muted);font-size:.92rem">No extensions.</p>';
      }
      setOut("out",JSON.stringify(summary,null,2));
      if(pemCount>1)$("#st",body).innerHTML=statusBox("warn","Decoded the first certificate — only one certificate is decoded at a time.");
      else $("#st",body).innerHTML=statusBox("ok","Certificate decoded ✓ — decode only, trust was NOT checked.");
    }).catch(function(e){
      $("#st",body).innerHTML=statusBox("err","That certificate could not be parsed — paste a complete PEM certificate including the BEGIN/END lines.");
    });
  };
};


/* ----- 97. CSR Generator (PKCS#10, RFC 2986) ----- */
BUILDERS["csr-generator"]=function(body){
  body.innerHTML=statusBox("warn","SAVE THE PRIVATE KEY NOW — it is shown once, never stored, and cannot be recovered. You need it to install the certificate the CA issues. Keep it secret: anyone with the private key can impersonate your site.")+
  '<div class="row"><div><label class="flabel">Key type</label><select id="type"><option value="RSA-2048" selected>RSA-2048</option><option value="RSA-4096">RSA-4096</option><option value="ECDSA P-256">ECDSA P-256</option><option value="ECDSA P-384">ECDSA P-384</option></select></div>'+
  '<div class="shrink"><button class="btn" id="gen" type="button">Generate CSR</button></div></div>'+
  '<div id="st"></div>'+
  '<label class="flabel">Common Name (CN) — required</label><input type="text" class="mono" id="cn" placeholder="example.com" spellcheck="false" />'+
  '<div class="row"><div><label class="flabel">Organization (O)</label><input type="text" class="mono" id="o" placeholder="Test Org" spellcheck="false" /></div>'+
  '<div><label class="flabel">Organizational Unit (OU)</label><input type="text" class="mono" id="ou" placeholder="" spellcheck="false" /></div></div>'+
  '<div class="row"><div><label class="flabel">Country (C) — 2 letters</label><input type="text" class="mono" id="c" placeholder="EG" spellcheck="false" /></div>'+
  '<div><label class="flabel">State (ST)</label><input type="text" class="mono" id="st-in" placeholder="" spellcheck="false" /></div>'+
  '<div><label class="flabel">Locality (L)</label><input type="text" class="mono" id="l" placeholder="" spellcheck="false" /></div></div>'+
  '<label class="flabel">Email (optional)</label><input type="text" class="mono" id="email" placeholder="admin@example.com" spellcheck="false" />'+
  '<label class="flabel">Subject Alternative Names (optional — DNS names, comma-separated)</label><input type="text" class="mono" id="san" placeholder="www.example.com, api.example.com" spellcheck="false" />'+
  '<div id="infoKv"></div>'+
  '<label class="flabel">CSR (PEM, PKCS#10)</label>'+outPre("outCsr")+
  '<div class="btnrow"><button class="btn secondary" id="cpCsr" type="button">Copy CSR</button>'+
  '<button class="btn secondary" id="dlCsr" type="button">Download request.csr</button></div>'+
  '<label class="flabel">Private key (PEM, PKCS#8, unencrypted)</label>'+outPre("outPriv")+
  '<div class="btnrow"><button class="btn secondary" id="cpPriv" type="button">Copy private key</button>'+
  '<button class="btn secondary" id="dlPriv" type="button">Download private-key.pem</button>'+
  '<button class="btn secondary" id="clearPriv" type="button">Clear private key</button></div>'+
  bdNote("No Ed25519 — public CAs do not issue certificates for Ed25519 keys.")+
  bdNote("The CSR is signed with the private key in your browser. Verify it with openssl req -in request.csr -text -noout -verify before sending it to a CA.");
  var OIDS={"cn":"2.5.4.3","o":"2.5.4.10","ou":"2.5.4.11","c":"2.5.4.6","st":"2.5.4.8","l":"2.5.4.7","email":"1.2.840.113549.1.9.1"};
  function rdn(oid,tag,value){
    /* SET OF SEQUENCE { OID, value } */
    return encDerTlv(0x31,encDerTlv(0x30,encConcat([encDerOid(oid),encDerTlv(tag,encUtf8(value))])));
  }
  function buildSubject(fields){
    /* fields: [[oid, tag, value], ...] in order CN, O, OU, C, ST, L, email */
    var parts=fields.map(function(f){return rdn(f[0],f[1],f[2])});
    return encDerTlv(0x30,encConcat(parts));
  }
  function buildSanAttribute(sans){
    /* Attribute extensionRequest (1.2.840.113549.1.9.14) carrying a
       subjectAltName extension (2.5.29.17) with dNSName ([2]) entries. */
    var names=sans.map(function(s){
      return encDerTlv(0x82,encUtf8(s));
    });
    var generalNames=encDerTlv(0x30,encConcat(names));
    var ext=encDerTlv(0x30,encConcat([
      encDerOid("2.5.29.17"),
      encDerTlv(0x04,generalNames)
    ]));
    /* Extensions = SEQUENCE OF Extension (one SEQUENCE, children are the
       Extension SEQUENCEs — no extra nesting). */
    var extsSeq=encDerTlv(0x30,ext);
    var attr=encDerTlv(0x30,encConcat([encDerOid("1.2.840.113549.1.9.14"),encDerTlv(0x31,extsSeq)]));
    return encDerTlv(0xA0,attr);
  }
  function ecSigToDer(raw){
    /* WebCrypto ECDSA signatures are raw R‖S; PKCS#10 needs DER SEQUENCE of two INTEGERs. */
    var half=raw.length/2;
    return encDerTlv(0x30,encConcat([encDerIntBytes(raw.subarray(0,half)),encDerIntBytes(raw.subarray(half))]));
  }
  $("#cpCsr",body).onclick=function(e){copyText($("#outCsr",body).textContent,e.target)};
  $("#cpPriv",body).onclick=function(e){copyText($("#outPriv",body).textContent,e.target)};
  $("#dlCsr",body).onclick=function(){download("request.csr",$("#outCsr",body).textContent,"application/x-pem-file")};
  $("#dlPriv",body).onclick=function(){download("private-key.pem",$("#outPriv",body).textContent,"application/x-pem-file")};
  $("#clearPriv",body).onclick=function(){
    setOut("outPriv","");
    $("#st",body).innerHTML=statusBox("ok","Private key cleared.");
  };
  $("#gen",body).onclick=function(){
    var cn=$("#cn",body).value.trim();
    if(!cn){$("#st",body).innerHTML=statusBox("err","Enter a Common Name (CN) — usually the domain, for example example.com.");return}
    var country=$("#c",body).value.trim();
    if(country&&!/^[A-Za-z]{2}$/.test(country)){$("#st",body).innerHTML=statusBox("err","Country (C) must be exactly 2 letters (for example EG, US).");return}
    var email=$("#email",body).value.trim();
    if(email&&!/.+@.+\..+/.test(email)){$("#st",body).innerHTML=statusBox("err","Enter a valid email address, or leave the email field empty.");return}
    var sanRaw=$("#san",body).value.trim();
    var sans=[];
    if(sanRaw){
      sans=sanRaw.split(",").map(function(s){return s.trim()}).filter(function(s){return s});
      for(var i=0;i<sans.length;i++){
        if(!/^[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/.test(sans[i])){
          $("#st",body).innerHTML=statusBox("err","Invalid SAN entry '"+sans[i]+"' — use DNS names like www.example.com, separated by commas.");
          return;
        }
      }
    }
    var allFields=["#cn","#o","#ou","#c","#st-in","#l","#email","#san"].map(function(s){return $(s,body).value});
    if(allFields.some(function(v){return w3TooLarge(v)})){$("#st",body).innerHTML=statusBox("err",W3_TOO_LARGE);return}
    var type=$("#type",body).value,btn=$("#gen",body);
    btn.disabled=true;btn.textContent="Generating…";
    if(type==="RSA-4096")$("#st",body).innerHTML='<div class="status show">'+esc("Generating RSA-4096 key… this can take a few seconds.")+"</div>";
    else $("#st",body).innerHTML="";
    var genParams,signAlg,sigOid;
    if(type==="RSA-2048"||type==="RSA-4096"){
      genParams={name:"RSASSA-PKCS1-v1_5",modulusLength:type==="RSA-2048"?2048:4096,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"};
      signAlg={name:"RSASSA-PKCS1-v1_5"};sigOid="1.2.840.113549.1.1.11";
    }else{
      var curve=type==="ECDSA P-256"?"P-256":"P-384";
      genParams={name:"ECDSA",namedCurve:curve};
      signAlg={name:"ECDSA",hash:curve==="P-256"?"SHA-256":"SHA-384"};
      sigOid=curve==="P-256"?"1.2.840.10045.4.3.2":"1.2.840.10045.4.3.3";
    }
    var fields=[["2.5.4.3",0x0C,cn]];
    var o=$("#o",body).value.trim();if(o)fields.push(["2.5.4.10",0x0C,o]);
    var ou=$("#ou",body).value.trim();if(ou)fields.push(["2.5.4.11",0x0C,ou]);
    if(country)fields.push(["2.5.4.6",0x13,country.toUpperCase()]);
    var stt=$("#st-in",body).value.trim();if(stt)fields.push(["2.5.4.8",0x0C,stt]);
    var loc=$("#l",body).value.trim();if(loc)fields.push(["2.5.4.7",0x0C,loc]);
    if(email)fields.push(["1.2.840.113549.1.9.1",0x16,email]);
    var subject=buildSubject(fields);
    var subjectStr=fields.map(function(f){
      var short={"2.5.4.3":"CN","2.5.4.10":"O","2.5.4.11":"OU","2.5.4.6":"C","2.5.4.8":"ST","2.5.4.7":"L","1.2.840.113549.1.9.1":"emailAddress"}[f[0]];
      return short+" = "+f[2];
    }).join(", ");
    crypto.subtle.generateKey(genParams,true,["sign","verify"]).then(function(kp){
      return Promise.all([
        crypto.subtle.exportKey("spki",kp.publicKey),
        crypto.subtle.exportKey("pkcs8",kp.privateKey)
      ]).then(function(res){
        var spki=new Uint8Array(res[0]);
        var attrs=sans.length?buildSanAttribute(sans):encDerTlv(0xA0,new Uint8Array(0));
        var cri=encDerTlv(0x30,encConcat([encDerIntNum(0),subject,spki,attrs]));
        return crypto.subtle.sign(signAlg,kp.privateKey,cri).then(function(sig){
          var sigBytes=new Uint8Array(sig);
          if(signAlg.name==="ECDSA")sigBytes=ecSigToDer(sigBytes);
          /* RSA signature algorithms carry NULL parameters; ECDSA ones
             (RFC 5480) carry NO parameters. */
          var sigAlgSeq=signAlg.name==="ECDSA"
            ?encDerTlv(0x30,encDerOid(sigOid))
            :encDerTlv(0x30,encConcat([encDerOid(sigOid),encDerTlv(0x05,new Uint8Array(0))]));
          var bitString=encDerTlv(0x03,encConcat([new Uint8Array([0]),sigBytes]));
          var csr=encDerTlv(0x30,encConcat([cri,sigAlgSeq,bitString]));
          var privPem=encPemEncode("PRIVATE KEY",new Uint8Array(res[1]));
          setOut("outCsr",encPemEncode("CERTIFICATE REQUEST",csr));
          setOut("outPriv",privPem);
          var sigName=type.indexOf("RSA")===0?"sha256WithRSAEncryption":(type==="ECDSA P-256"?"ecdsa-with-SHA256":"ecdsa-with-SHA384");
          $("#infoKv",body).innerHTML=bdKv([
            ["Key type",type],["Signature algorithm",sigName],
            ["Subject",subjectStr],["SANs",sans.length?sans.join(", "):"—"]
          ]);
          $("#st",body).innerHTML=statusBox("ok","CSR generated ✓ — save the private key now, it is shown only here.");
        });
      });
    }).catch(function(err){
      setOut("outCsr","");setOut("outPriv","");
      var msg=err&&err.message?err.message:String(err);
      $("#st",body).innerHTML=statusBox("err","CSR generation failed: "+msg);
    }).then(function(){btn.disabled=false;btn.textContent="Generate CSR"});
  };
};


/* open tool from hash after all builders are registered */
(function(){ var id=PAGE_TOOL||(location.hash&&location.hash.length>1?location.hash.slice(1):""); if(id&&BUILDERS[id]&&!(CLEAN_URL&&!PAGE_TOOL&&TOOLS.some(function(t){return t.id===id})))openTool(id); })();
