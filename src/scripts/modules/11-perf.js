(function(){
  "use strict";
  try {
    var root = document.documentElement;
    root.classList.add("evo-js");
    var sections = document.querySelectorAll("main section.section");
    if (!sections.length) return;
    var show = function(el){ el.classList.add("evo-in"); };
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      sections.forEach(show);
      return;
    }
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) { show(e.target); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    sections.forEach(function(el){ io.observe(el); });
    setTimeout(function(){ sections.forEach(show); }, 2500);
  } catch (err) {  }
})();
