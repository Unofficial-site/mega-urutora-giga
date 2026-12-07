(function(){
  "use strict";
  var done = false;
  /* McDonald's ban countdown: 148 days starting 2026-12-06 (JST), -1 per day */
  var macEl = document.getElementById("macBanLeft");
  if (macEl) {
    try {
      var macParts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()).split("-");
      var macToday = Date.UTC(+macParts[0], +macParts[1] - 1, +macParts[2]);
      var macDiff = Math.round((macToday - Date.UTC(2026, 11, 6)) / 86400000);
      var macLeft = 148 - macDiff;
      if (macLeft < 0) macLeft = 0;
      if (macLeft > 148) macLeft = 148;
      macEl.textContent = String(macLeft);
    } catch (e) {}
  }
  /* X panel: match the NEWS list height; scroll the embed inside (desktop only) */
  var xList = document.querySelector(".news-list");
  var xEmbed = document.querySelector(".x-embed");
  var xHead = document.querySelector(".x-panel-head");
  var xMq = window.matchMedia ? window.matchMedia("(min-width: 960px)") : null;
  function xSync(){
    if (!xList || !xEmbed) return;
    if (!xMq || !xMq.matches) { xEmbed.style.maxHeight = ""; return; }
    var target = xList.offsetHeight - (xHead ? xHead.offsetHeight : 0) - 3;
    if (target > 120) xEmbed.style.maxHeight = target + "px";
    else xEmbed.style.maxHeight = "";
  }
  var xRt;
  window.addEventListener("resize", function(){ clearTimeout(xRt); xRt = setTimeout(xSync, 120); });
  if (xMq) {
    if (xMq.addEventListener) xMq.addEventListener("change", xSync);
    else if (xMq.addListener) xMq.addListener(xSync);
  }
  if ("ResizeObserver" in window && xList) new ResizeObserver(function(){ xSync(); }).observe(xList);
  window.addEventListener("load", xSync);
  function load(){
    if (done) return; done = true;
    var s = document.createElement("script");
    s.async = true; s.charset = "utf-8";
    s.src = "https://platform.x.com/widgets.js";
    s.onload = function(){
      if (window.twttr && window.twttr.ready) {
        window.twttr.ready(function(t){ if (t.events) t.events.bind("rendered", xSync); });
      }
      setTimeout(xSync, 800);
      setTimeout(xSync, 2500);
    };
    document.body.appendChild(s);
  }
  xSync();
  var target = document.getElementById("news");
  if (target && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { load(); io.disconnect(); } });
    }, { rootMargin: "800px 0px" });
    io.observe(target);
  } else {
    load();
  }
})();
