(function(){
  "use strict";
  var done = false;
  function load(){
    if (done) return; done = true;
    var s = document.createElement("script");
    s.async = true; s.charset = "utf-8";
    s.src = "https://platform.x.com/widgets.js";
    document.body.appendChild(s);
  }
  var target = document.getElementById("news");
  if (target && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { load(); io.disconnect(); } });
    }, { rootMargin: "800px 0px" });
    io.observe(target);
  }
  window.addEventListener("load", function(){ setTimeout(load, 3500); });
  setTimeout(load, 6000);
})();
