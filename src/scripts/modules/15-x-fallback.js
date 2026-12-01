/* x embed fallback */
(function(){
  "use strict";
  var note = document.getElementById("xFallback");
  var embed = document.querySelector(".x-embed");
  if (!note || !embed) return;
  var ticks = 0;
  var timer = setInterval(function(){
    ticks++;
    if (embed.querySelector(".twitter-tweet-rendered, iframe")) {
      note.hidden = true;
      clearInterval(timer);
      return;
    }
    if (ticks >= 8) note.hidden = false;
    if (ticks > 240) clearInterval(timer);
  }, 1500);
})();
