(function(){
  "use strict";
  var KEY = "ga-consent";
  var banner = document.getElementById("cookieBanner");
  if (!banner) return;
  var saved = null;
  try { saved = window.localStorage.getItem(KEY); } catch (e) {}
  if (saved) return;
  banner.hidden = false;
  function choose(value){
    try { window.localStorage.setItem(KEY, value); } catch (e) {}
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        "analytics_storage": value === "granted" ? "granted" : "denied"
      });
    }
    banner.hidden = true;
  }
  var accept = document.getElementById("cbAccept");
  var deny = document.getElementById("cbDeny");
  if (accept) accept.addEventListener("click", function(){ choose("granted"); });
  if (deny) deny.addEventListener("click", function(){ choose("denied"); });
})();
