(function(){
  "use strict";
  var HISTORY_ITEMS = window.HISTORY_ITEMS || [];
  function yearOf(it){ return it.date.slice(0, 4); }
  
  var CATEGORIES = window.CATEGORIES || [];
  function categoryById(id){
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return null;
  }
  
  function categoryOf(it){
    if (it.cat) {
      var fixed = categoryById(it.cat);
      if (fixed) return fixed;
    }
    var text = it.text;
    if (/[0-9０-９]+位/.test(text)) return CATEGORIES[0];
    for (var i = 0; i < CATEGORIES.length - 1; i++) {
      var ks = CATEGORIES[i].keys;
      for (var j = 0; j < ks.length; j++) {
        if (text.indexOf(ks[j]) !== -1) return CATEGORIES[i];
      }
    }
    return CATEGORIES[CATEGORIES.length - 1];
  }
  function categoryLabel(id){
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i].label;
    return "";
  }
  function buildItem(it, inArchive){
    var cat = categoryOf(it);
    var d = document.createElement("div");
    d.className = "tl-item" + (inArchive ? " tl-on" : "");
    d.setAttribute("data-cat", cat.id);
    if (!inArchive) d.setAttribute("data-reveal", "");
    var t = document.createElement("time");
    t.className = "tl-date";
    t.setAttribute("datetime", it.date);
    t.textContent = it.label;
    var p = document.createElement("p");
    p.className = "tl-text";
    p.textContent = it.text;
    d.appendChild(t);
    d.appendChild(p);
    if (inArchive || it.url) {
      var meta = document.createElement("div");
      meta.className = "tl-meta";
      if (inArchive) {
        var chip = document.createElement("span");
        chip.className = "tl-cat cat-" + cat.id;
        chip.textContent = cat.label;
        meta.appendChild(chip);
      }
      if (it.url) {
        
        var a = document.createElement("a");
        a.className = "tl-link";
        a.href = it.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = it.url.indexOf("x.com/") !== -1 ? "↗ Xのポスト" : "↗ 関連リンク";
        a.setAttribute("aria-label", it.text + " の関連リンク（外部サイト）");
        meta.appendChild(a);
      }
      d.appendChild(meta);
    }
    return d;
  }
  function buildYear(year, count, inArchive){
    var h = document.createElement("h3");
    h.className = "tl-year" + (inArchive ? " tl-on" : "");
    if (!inArchive) h.setAttribute("data-reveal", "");
    h.appendChild(document.createTextNode(year + "年"));
    var s = document.createElement("span");
    s.className = "yr-chip";
    s.textContent = count + "件";
    h.appendChild(s);
    return h;
  }
  function renderInto(container, items, inArchive){
    
    var counts = {};
    HISTORY_ITEMS.forEach(function(it){ var y = yearOf(it); counts[y] = (counts[y] || 0) + 1; });
    var lastYear = null;
    items.forEach(function(it){
      var y = yearOf(it);
      if (y !== lastYear) { container.appendChild(buildYear(y, counts[y], inArchive)); lastYear = y; }
      container.appendChild(buildItem(it, inArchive));
    });
  }
  
  function renderArchive(container, items){
    var years = [], groups = {};
    items.forEach(function(it){
      var y = yearOf(it);
      if (!groups[y]) { groups[y] = []; years.push(y); }
      groups[y].push(it);
    });
    years.forEach(function(y, yi){
      var block = document.createElement("div");
      block.className = "ha-year-block" + (yi === 0 ? "" : " closed");
      block.setAttribute("data-year", y);
      var h = document.createElement("h3");
      h.className = "tl-year tl-on";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ha-acc-btn";
      btn.setAttribute("aria-expanded", yi === 0 ? "true" : "false");
      var lab = document.createElement("span");
      lab.className = "ha-year-label";
      lab.textContent = y + "年";
      var chip = document.createElement("span");
      chip.className = "yr-chip";
      chip.textContent = groups[y].length + "件";
      var icon = document.createElement("span");
      icon.className = "ha-acc-icon";
      icon.setAttribute("aria-hidden", "true");
      btn.appendChild(lab);
      btn.appendChild(chip);
      btn.appendChild(icon);
      btn.addEventListener("click", function(){
        var closed = block.classList.toggle("closed");
        btn.setAttribute("aria-expanded", closed ? "false" : "true");
      });
      h.appendChild(btn);
      var wrap = document.createElement("div");
      wrap.className = "ha-year-items";
      groups[y].forEach(function(it){ wrap.appendChild(buildItem(it, true)); });
      block.appendChild(h);
      block.appendChild(wrap);
      container.appendChild(block);
    });
  }
  
  var byNewest = HISTORY_ITEMS.slice().sort(function(a, b){
    return a.date < b.date ? 1 : (a.date > b.date ? -1 : 0);
  });
  var mainTimeline = document.getElementById("timeline");
  if (mainTimeline) renderInto(mainTimeline, byNewest.slice(0, 10), false);
  var archiveTimeline = document.getElementById("archiveTimeline");
  if (archiveTimeline) renderArchive(archiveTimeline, byNewest);
  var totalLabel = "全" + HISTORY_ITEMS.length + "件";
  var btnCount = document.getElementById("historyCount");
  if (btnCount) btnCount.textContent = totalLabel;
  var barCount = document.getElementById("haCount");
  if (barCount) barCount.textContent = totalLabel;

  
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll("[data-ha-filter]"));
  var filterStatus = document.getElementById("haFilterStatus");
  (function fillFilterCounts(){
    var counts = { all: HISTORY_ITEMS.length };
    HISTORY_ITEMS.forEach(function(it){
      var id = categoryOf(it).id;
      counts[id] = (counts[id] || 0) + 1;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-ha-count]"), function(el){
      var id = el.getAttribute("data-ha-count");
      el.textContent = (counts[id] || 0) + "件";
    });
  })();
  function setBlockOpen(block, open){
    block.classList.toggle("closed", !open);
    var b = block.querySelector(".ha-acc-btn");
    if (b) b.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function applyFilter(id, resetAccordion){
    filterBtns.forEach(function(btn){
      var on = btn.getAttribute("data-ha-filter") === id;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    var shown = 0;
    if (archiveTimeline) {
      Array.prototype.forEach.call(archiveTimeline.querySelectorAll(".ha-year-block"), function(block, bi){
        var vis = 0;
        Array.prototype.forEach.call(block.querySelectorAll(".tl-item"), function(item){
          var hit = id === "all" || item.getAttribute("data-cat") === id;
          item.classList.toggle("ha-hide", !hit);
          if (hit) vis++;
        });
        block.classList.toggle("ha-hide", vis === 0);
        if (vis > 0) {
          if (id !== "all") setBlockOpen(block, true);
          else if (resetAccordion) setBlockOpen(block, bi === 0);
        }
        shown += vis;
      });
    }
    if (filterStatus) {
      filterStatus.textContent = id === "all"
        ? "全" + HISTORY_ITEMS.length + "件を表示中"
        : "「" + categoryLabel(id) + "」" + shown + "件を表示中";
    }
  }
  filterBtns.forEach(function(btn){
    btn.addEventListener("click", function(){
      var id = btn.getAttribute("data-ha-filter");
      applyFilter(id, id === "all");
    });
  });
  applyFilter("all", true);

  
  var view = document.getElementById("historyArchive");
  var openBtn = document.getElementById("historyAllBtn");
  if (!view || !openBtn) return;
  function setArchive(open){
    view.classList.toggle("open", open);
    view.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) {
      applyFilter("all", true); 
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      view.scrollTop = 0;
      var back = view.querySelector("[data-ha-back]");
      if (back) back.focus({ preventScroll:true });
    } else {
      if (!document.body.classList.contains("menu-open")) {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
      }
      openBtn.focus({ preventScroll:true });
    }
  }
  openBtn.addEventListener("click", function(){ setArchive(true); });
  Array.prototype.forEach.call(view.querySelectorAll("[data-ha-back]"), function(b){
    b.addEventListener("click", function(){ setArchive(false); });
  });
  document.addEventListener("keydown", function(e){
    if ((e.key === "Escape" || e.key === "Esc") && view.classList.contains("open")) setArchive(false);
  });
})();
