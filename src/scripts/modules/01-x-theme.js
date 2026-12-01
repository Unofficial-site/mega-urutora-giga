(function(){
  var bq = document.querySelector(".x-embed blockquote.twitter-tweet");
  if (!bq) return;
  var dark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  bq.setAttribute("data-theme", dark ? "dark" : "light");
})();
