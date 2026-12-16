/* Apply saved light/dark choice before first paint. No cookies, no tracking. */
try{var t=localStorage.getItem("dt-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t);}catch(e){}
