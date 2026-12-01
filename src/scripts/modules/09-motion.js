(function(){
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var targets = document.querySelectorAll(".hero, .marquee, footer");
  if (!targets.length) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      e.target.classList.toggle("anim-off", !e.isIntersecting);
    });
  }, { rootMargin:"160px 0px" });
  targets.forEach(function(el){ io.observe(el); });
})();
