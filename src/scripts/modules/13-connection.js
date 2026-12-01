(function(){
  "use strict";
  try {
    var conn = navigator.connection || {};
    if (conn.saveData) return;
    if (conn.effectiveType && /2g/.test(conn.effectiveType)) return;
    var warm = ["costume2.webp", "costume3.webp", "news.webp", "logo-footer.webp"];
    var started = false;
    function go(){
      if (started) return; started = true;
      warm.forEach(function(src){ var im = new Image(); im.src = src; });
    }
    if (document.readyState === "complete") setTimeout(go, 400);
    else window.addEventListener("load", function(){ setTimeout(go, 400); });
  } catch (err) {  }
})();
