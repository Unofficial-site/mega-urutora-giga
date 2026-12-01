(function(){
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var pendingReveal = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  var timeline = document.getElementById("timeline");
  var pendingTl = timeline ? Array.prototype.slice.call(timeline.querySelectorAll(".tl-item:not(.tl-on), .tl-year:not(.tl-on)")) : [];

  function sweep(settlePass){
    var vh = window.innerHeight;
    if (pendingReveal.length){
      pendingReveal = pendingReveal.filter(function(el){
        if (el.classList.contains("rv-play")) return false;
        var r = el.getBoundingClientRect();
        if (r.bottom <= 0){
          
          el.classList.add("rv-play", "rv-snap");
          return false;
        }
        if (settlePass && r.top < vh){
          
          el.classList.add("rv-play");
          return false;
        }
        return true;
      });
    }
    if (pendingTl.length){
      pendingTl = pendingTl.filter(function(el){
        if (el.classList.contains("tl-on")) return false;
        var r = el.getBoundingClientRect();
        if (r.bottom < vh * 0.75){
          el.classList.add("tl-on");
          return false;
        }
        return true;
      });
    }
  }

  var ticking = false, settleTimer = 0;
  function onScroll(){
    if (!ticking){
      ticking = true;
      requestAnimationFrame(function(){ ticking = false; sweep(false); });
    }
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(function(){ sweep(true); }, 160);
  }
  window.addEventListener("scroll", onScroll, { passive:true });
  window.addEventListener("resize", function(){ sweep(true); });
  if ("onscrollend" in window) window.addEventListener("scrollend", function(){
    if (settleTimer) clearTimeout(settleTimer);
    sweep(true);
  }, { passive:true });
  sweep(true);
})();
