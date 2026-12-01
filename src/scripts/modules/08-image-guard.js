(function(){
  "use strict";
  function onImg(e){
    var t = e.target;
    return t && t.closest && t.closest("img, canvas.pview, .pshield");
  }
  document.addEventListener("contextmenu", function(e){
    if (onImg(e)) e.preventDefault();
  });
  document.addEventListener("dragstart", function(e){
    if (onImg(e)) e.preventDefault();
  });
  function fix(img){ img.draggable = false; }
  document.querySelectorAll("img").forEach(fix);
  new MutationObserver(function(list){
    list.forEach(function(m){
      m.addedNodes.forEach(function(n){
        if (n.nodeType !== 1) return;
        if (n.tagName === "IMG") fix(n);
        if (n.querySelectorAll) n.querySelectorAll("img").forEach(fix);
      });
    });
  }).observe(document.documentElement, { childList:true, subtree:true });
})();
