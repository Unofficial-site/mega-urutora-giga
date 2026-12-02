/* youtube embed fallback
   Reachability of the embed host is probed with a no-cors fetch: it
   resolves when the host answers at all and rejects when the host is
   unreachable. Three dead ends that must not be retried:
   - the iframe "load" event also fires for error pages;
   - an <img> probe of the ICO favicon misjudges in Safari, which
     cannot decode ICO;
   - a fetch to the bare "/favicon.ico" path is dropped by browsers
     (Chrome and WebKit alike) before it reaches the network.
   The probe therefore targets the host's /generate_204 endpoint. */
(function(){
  "use strict";
  var frame = document.querySelector("#video .video-ratio iframe");
  var note = document.getElementById("videoFallback");
  if (!frame || !note) return;
  var settled = false;
  function ok(){ if (!settled) { settled = true; note.hidden = true; } }
  function fail(){ if (!settled) { settled = true; note.hidden = false; } }
  if (!("IntersectionObserver" in window) || !("fetch" in window)) { ok(); return; }
  var started = false;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var timer = setTimeout(function(){ if (ctrl) ctrl.abort(); fail(); }, 8000);
      fetch("https://www.youtube.com/generate_204", {
        mode: "no-cors", cache: "no-store", credentials: "omit",
        signal: ctrl ? ctrl.signal : undefined
      }).then(function(){ clearTimeout(timer); ok(); },
              function(){ clearTimeout(timer); fail(); });
      setTimeout(function(){ if (!settled) fail(); }, 12000);
    });
  }, { rootMargin: "400px 0px" });
  io.observe(frame);
})();
