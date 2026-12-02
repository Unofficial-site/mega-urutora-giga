/* youtube embed fallback
   The iframe "load" event is not a reliable signal: a blocked embed
   still fires load for its error page. Probe the embed host itself
   (favicon) instead — if the host answers, the player can load. */
(function(){
  "use strict";
  var frame = document.querySelector("#video .video-ratio iframe");
  var note = document.getElementById("videoFallback");
  if (!frame || !note) return;
  var settled = false;
  function ok(){ if (!settled) { settled = true; note.hidden = true; } }
  function fail(){ if (!settled) { settled = true; note.hidden = false; } }
  if (!("IntersectionObserver" in window)) { ok(); return; }
  var started = false;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      var probe = new Image();
      probe.onload = ok;
      probe.onerror = fail;
      probe.src = "https://www.youtube.com/favicon.ico?probe=" + Date.now();
      setTimeout(function(){ if (!settled) fail(); }, 12000);
    });
  }, { rootMargin: "400px 0px" });
  io.observe(frame);
})();
