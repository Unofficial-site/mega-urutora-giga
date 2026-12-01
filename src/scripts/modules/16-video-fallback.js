/* youtube embed fallback */
(function(){
  "use strict";
  var frame = document.querySelector("#video .video-ratio iframe");
  var note = document.getElementById("videoFallback");
  if (!frame || !note) return;
  var loaded = false;
  frame.addEventListener("load", function(){
    loaded = true;
    note.hidden = true;
  });
  if (!("IntersectionObserver" in window)) return;
  var started = false;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting && !started) {
        started = true;
        io.disconnect();
        setTimeout(function(){ if (!loaded) note.hidden = false; }, 12000);
      }
    });
  }, { rootMargin: "400px 0px" });
  io.observe(frame);
})();
