(function(){
  "use strict";
  var core = { errors: [], perf: {} };
  window.MegaCore = core;
  window.addEventListener("error", function(e){
    try {
      core.errors.push({ message: String((e && e.message) || "error"), line: (e && e.lineno) || 0 });
      if (core.errors.length > 20) core.errors.shift();
    } catch (ignore) {}
  }, true);
  window.addEventListener("unhandledrejection", function(e){
    try {
      var r = e && e.reason;
      core.errors.push({ message: "unhandledrejection: " + String((r && r.message) || r || "") });
      if (core.errors.length > 20) core.errors.shift();
    } catch (ignore) {}
  });
  try {
    var navs = performance.getEntriesByType ? performance.getEntriesByType("navigation") : [];
    var nav = navs && navs[0];
    if (nav) {
      core.perf.ttfb = Math.round(nav.responseStart);
      core.perf.domContentLoaded = Math.round(nav.domContentLoadedEventEnd);
      core.perf.loadEvent = Math.round(nav.loadEventEnd);
    }
    var lcp = 0, cls = 0;
    if ("PerformanceObserver" in window) {
      try {
        new PerformanceObserver(function(list){
          list.getEntries().forEach(function(en){ if (en.startTime) lcp = en.startTime; });
        }).observe({ type: "largest-contentful-paint", buffered: true });
      } catch (ignore) {}
      try {
        new PerformanceObserver(function(list){
          list.getEntries().forEach(function(en){ if (!en.hadRecentInput) cls += en.value; });
        }).observe({ type: "layout-shift", buffered: true });
      } catch (ignore) {}
    }
    var reported = false;
    function report(){
      if (reported) return;
      reported = true;
      try {
        core.perf.lcp = Math.round(lcp);
        core.perf.cls = Math.round(cls * 1000) / 1000;
        // Route through MegaAnalytics so the consent gate applies
        // (ANALYTICS.md: nothing is sent before consent). MegaAnalytics
        // is defined by 18-analytics, which loads after this module;
        // report() only runs seconds after window load, so it exists.
        if (window.MegaAnalytics) {
          window.MegaAnalytics.send("web_vitals", {
            lcp_ms: core.perf.lcp,
            cls: core.perf.cls,
            ttfb_ms: core.perf.ttfb || 0,
            non_interaction: true
          });
        }
      } catch (ignore) {}
    }
    window.addEventListener("load", function(){ setTimeout(report, 3000); });
    document.addEventListener("visibilitychange", function(){
      if (document.visibilityState === "hidden") report();
    });
  } catch (ignore) {}
})();
