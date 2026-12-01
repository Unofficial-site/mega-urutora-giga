/* guide detail view */
(function(){
  "use strict";
  var view = document.getElementById("guideArchive");
  var openBtn = document.getElementById("guideAllBtn");
  if (!view || !openBtn) return;
  function setGuide(open){
    view.classList.toggle("open", open);
    view.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) {
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      view.scrollTop = 0;
      var back = view.querySelector("[data-guide-back]");
      if (back) back.focus({ preventScroll:true });
    } else {
      if (!document.body.classList.contains("menu-open")) {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
      openBtn.focus({ preventScroll:true });
    }
  }
  openBtn.addEventListener("click", function(){ setGuide(true); });
  Array.prototype.forEach.call(view.querySelectorAll("[data-guide-back]"), function(b){
    b.addEventListener("click", function(){ setGuide(false); });
  });
  document.addEventListener("keydown", function(e){
    if ((e.key === "Escape" || e.key === "Esc") && view.classList.contains("open")) setGuide(false);
  });
})();
