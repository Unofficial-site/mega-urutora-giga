/* GA4 event measurement (see ANALYTICS.md).
   Events are sent only after the visitor has granted analytics consent
   (Consent Mode v2 + localStorage flag managed by 17-consent-banner).
   Before consent, nothing is queued or sent. */
(function(){
  "use strict";
  var KEY = "ga-consent";
  function consented(){
    try { return window.localStorage.getItem(KEY) === "granted"; } catch (e) { return false; }
  }
  function send(name, params){
    if (!consented()) return;
    if (typeof window.gtag !== "function") return;
    window.gtag("event", name, params || {});
  }
  // Outbound link clicks (official accounts / external services)
  document.addEventListener("click", function(e){
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (!/^https?:\/\//i.test(href)) return;
    var url;
    try { url = new URL(href); } catch (err) { return; }
    if (url.hostname === window.location.hostname) return;
    send("outbound_click", {
      link_domain: url.hostname,
      link_url: url.href,
      link_text: (a.textContent || "").trim().slice(0, 80)
    });
  }, true);
  // Video facade play clicks (static + API-generated facades)
  document.addEventListener("click", function(e){
    var btn = e.target && e.target.closest ? e.target.closest(".facade-btn") : null;
    if (!btn) return;
    var facade = btn.closest(".facade");
    var id = facade ? facade.getAttribute("data-video") : "";
    send("video_play_click", { video_id: id || "" });
  }, true);
  // Consent choices (the grant itself is applied by 17-consent-banner;
  // the "granted" event is sent right after consent update so it is measurable)
  function onConsent(value){
    try { window.localStorage.setItem(KEY + "-event", value); } catch (e) {}
    if (value === "granted" && typeof window.gtag === "function") {
      window.gtag("event", "consent_choice", { choice: "granted" });
    }
    // "denied" cannot be reported to GA (no consent); it is only visible
    // as absence of data. See ANALYTICS.md.
  }
  var accept = document.getElementById("cbAccept");
  var deny = document.getElementById("cbDeny");
  if (accept) accept.addEventListener("click", function(){ onConsent("granted"); });
  if (deny) deny.addEventListener("click", function(){ onConsent("denied"); });
  window.MegaAnalytics = { send: send };
})();
