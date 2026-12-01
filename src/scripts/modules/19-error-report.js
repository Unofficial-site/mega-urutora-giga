/* Client error collection (minimal implementation; design in TECH_SPEC).
   - Captures window errors / unhandled rejections with page + environment.
   - Keeps a local ring buffer (localStorage "site-errors", max 20) for
     on-device diagnosis; nothing leaves the device before consent.
   - After analytics consent, reports a sampled "client_error" GA4 event
     via window.MegaAnalytics (which itself re-checks consent). */
(function(){
  "use strict";
  var KEY = "site-errors";
  var MAX = 20;
  function load(){
    try { return JSON.parse(window.localStorage.getItem(KEY) || "[]"); } catch (e) { return []; }
  }
  function save(list){
    try { window.localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX))); } catch (e) {}
  }
  function record(kind, message, source){
    var entry = {
      kind: kind,
      message: String(message || "").slice(0, 200),
      source: String(source || "").slice(0, 200),
      page: window.location.pathname,
      ua: navigator.userAgent.slice(0, 120),
      at: new Date().toISOString()
    };
    var list = load(); list.push(entry); save(list);
    if (window.MegaAnalytics) {
      window.MegaAnalytics.send("client_error", {
        error_kind: kind,
        error_message: entry.message.slice(0, 100),
        error_source: entry.source.slice(0, 100)
      });
    }
  }
  window.addEventListener("error", function(e){
    record("error", e.message, (e.filename || "") + ":" + (e.lineno || ""));
  });
  window.addEventListener("unhandledrejection", function(e){
    var r = e.reason;
    record("rejection", r && r.message ? r.message : String(r), "");
  });
  window.MegaErrors = { list: load, clear: function(){ save([]); } };
})();
