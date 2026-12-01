(function(){
  "use strict";
  var rail = document.getElementById("filmRail");
  if (!rail) return;
  var prev = document.getElementById("filmPrev");
  var next = document.getElementById("filmNext");
  var prog = document.getElementById("filmProg");
  var rewind = document.getElementById("filmRewind");
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  
  var EPS = 2;
  function max(){ return Math.max(0, rail.scrollWidth - rail.clientWidth); }
  function update(){
    var m = max();
    var p = m > 0 ? rail.scrollLeft / m : 0;
    if (prog) prog.style.transform = "scaleX(" + p + ")";
    if (prev) prev.classList.toggle("off", rail.scrollLeft <= EPS);
    if (next) next.classList.toggle("off", m <= 0 || rail.scrollLeft >= m - EPS);
  }
  
  var snapOff = false;
  function suspendSnap(){
    if (snapOff) return;
    snapOff = true;
    rail.style.scrollSnapType = "none";
  }
  function restoreSnap(){
    endWheelGesture(); 
    if (!snapOff) return;
    snapOff = false;
    rail.style.scrollSnapType = "";
  }
  rail.addEventListener("pointerdown", restoreSnap);
  rail.addEventListener("touchstart", restoreSnap, { passive:true });
  rail.addEventListener("keydown", restoreSnap);
  function step(dir){
    restoreSnap();
    var frame = rail.querySelector(".film-frame");
    var w = frame ? frame.offsetWidth + 14 : rail.clientWidth * 0.8;
    rail.scrollBy({ left: dir * w, behavior: reduced ? "auto" : "smooth" });
  }
  if (prev) prev.addEventListener("click", function(){ step(-1); });
  if (next) next.addEventListener("click", function(){ step(1); });
  if (rewind) rewind.addEventListener("click", function(){
    restoreSnap();
    rail.scrollTo({ left: 0, behavior: reduced ? "auto" : "smooth" });
  });
  
  
  function bindFacade(facade){
    var btn = facade.querySelector(".facade-btn");
    if (!btn) return;
    btn.addEventListener("click", function(){
      var id = facade.getAttribute("data-video");
      if (!id) return;
      var title = facade.querySelector(".facade-title");
      var ratio = document.createElement("div");
      ratio.className = "video-ratio";
      var f = document.createElement("iframe");
      f.src = "https://www.youtube.com/embed/" + id + "?autoplay=1";
      f.title = title ? title.textContent : "YouTube video player";
      f.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      f.allowFullscreen = true;
      ratio.appendChild(f);
      facade.replaceChild(ratio, btn);
    });
  }
  (window.MegaSite || (window.MegaSite = {})).bindFacade = bindFacade;
  rail.querySelectorAll(".facade").forEach(bindFacade);
  var ticking = false;
  rail.addEventListener("scroll", function(){
    if (ticking) return; ticking = true;
    requestAnimationFrame(function(){ ticking = false; update(); });
  }, { passive:true });
  
  var ptrX = null, ptrY = null;
  function notePointer(e){
    if (e && typeof e.clientX === "number"){ ptrX = e.clientX; ptrY = e.clientY; }
  }
  document.addEventListener("pointermove", notePointer, { passive:true });
  document.addEventListener("mousemove", notePointer, { passive:true });
  document.addEventListener("pointerdown", notePointer, { passive:true });
  var wheelPos = null;   
  var wheelTimer = null; 
  var wheelRaf = false;
  function applyWheelPos(){
    if (wheelPos === null) return;
    var m = max();
    var t = wheelPos;
    if (t < 0) t = 0;
    if (t > m) t = m;
    wheelPos = t;
    rail.scrollLeft = t;
    update();
  }
  function endWheelGesture(){
    if (wheelTimer){ clearTimeout(wheelTimer); wheelTimer = null; }
    applyWheelPos();     
    wheelPos = null;
  }
  document.addEventListener("wheel", function(e){
    if (e.ctrlKey) return; 
    
    if (document.documentElement.style.overflow === "hidden") return;
    notePointer(e);
    if (ptrX === null) return;
    var r = rail.getBoundingClientRect();
    if (ptrX < r.left || ptrX > r.right || ptrY < r.top || ptrY > r.bottom) return;
    
    e.preventDefault();
    var factor = e.deltaMode === 1 ? 16 : (e.deltaMode === 2 ? rail.clientWidth : 1);
    var dx = e.deltaX * factor, dy = e.deltaY * factor;
    var d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (!d) return;
    if (wheelPos === null){
      wheelPos = rail.scrollLeft;
      suspendSnap();
    }
    var m = max();
    wheelPos += d;
    if (wheelPos < 0) wheelPos = 0;
    if (wheelPos > m) wheelPos = m;
    if (wheelTimer) clearTimeout(wheelTimer);
    wheelTimer = setTimeout(endWheelGesture, 220);
    if (!wheelRaf){
      wheelRaf = true;
      requestAnimationFrame(function(){ wheelRaf = false; applyWheelPos(); });
    }
  }, { capture:true, passive:false });
  window.addEventListener("resize", update);
  update();
})();
