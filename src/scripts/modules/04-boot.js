(function(){
  "use strict";
  
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasGsap = function(){ return typeof window.gsap !== "undefined"; };

  
  var track = document.getElementById("marqueeTrack");
  if (track) track.innerHTML += track.innerHTML;
  var footGhost = document.querySelector(".footer-ghost span");
  if (footGhost) footGhost.textContent += footGhost.textContent;

  
  var loaderLocked = false;
  function lockTouchMove(e){ e.preventDefault(); }
  function lockWheel(e){ e.preventDefault(); }
  var LOCK_KEYS = { " ":1, Spacebar:1, PageUp:1, PageDown:1, ArrowUp:1, ArrowDown:1, Home:1, End:1 };
  function lockKeys(e){ if (LOCK_KEYS[e.key]) e.preventDefault(); }
  function loaderLock(on){
    if (on === loaderLocked) return;
    loaderLocked = on;
    document.documentElement.style.overflow = on ? "hidden" : "";
    document.body.style.overflow = on ? "hidden" : "";
    if (on) {
      document.addEventListener("touchmove", lockTouchMove, { passive:false });
      document.addEventListener("wheel", lockWheel, { passive:false });
      document.addEventListener("keydown", lockKeys, false);
    } else {
      document.removeEventListener("touchmove", lockTouchMove, { passive:false });
      document.removeEventListener("wheel", lockWheel, { passive:false });
      document.removeEventListener("keydown", lockKeys, false);
    }
  }

  
  var loader = document.getElementById("loader");
  var ldFill = document.getElementById("ldFill");
  var ldPct = document.getElementById("ldPct");
  loaderLock(true);
  
  var ldShownPct = -1, ldShownNum = -1;
  function paintLoad(pct){
    var num = Math.min(222, Math.round(pct * 2.22));
    if (ldPct && num !== ldShownNum) { ldShownNum = num; ldPct.textContent = num; }
    if (ldFill && pct !== ldShownPct) { ldShownPct = pct; ldFill.style.width = pct + "%"; }
  }
  
  var ldSlices = document.querySelector("#loader .ld-slices");
  if (ldSlices) setTimeout(function(){ ldSlices.style.display = "none"; }, 1600);
  var bootStart = Date.now(), bootDone = false;
  var IMG_LIST = ["logo.webp","logo-footer.webp","icon-header.webp","costume1.webp","costume2.webp","costume3.webp","news.webp","newss.webp"];
  var st = { fonts:false, imgs:0, lib:false, page:false };
  var UNITS = 2 + IMG_LIST.length + 1; 
  function targetPct(){
    var done = (st.fonts ? 1 : 0) + st.imgs + (st.lib ? 1 : 0) + (st.page ? 1 : 0);
    return Math.round(done / UNITS * 100);
  }
  IMG_LIST.forEach(function(src){
    var im = new Image();
    im.onload = im.onerror = function(){
      st.imgs++;
      maybeBoot();
    };
    im.src = src;
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function(){ st.fonts = true; maybeBoot(); });
  } else { st.fonts = true; }
  var libPoll = setInterval(function(){
    if (hasGsap() || Date.now() - bootStart > 1500) {
      st.lib = true; clearInterval(libPoll); maybeBoot();
    }
  }, 120);
  window.addEventListener("load", function(){ st.page = true; maybeBoot(); });
  
  setTimeout(function(){
    if (bootDone) return;
    st.fonts = st.lib = st.page = true; st.imgs = IMG_LIST.length;
    bootDone = true; shown = 100;
    paintLoad(100);
    openSite();
  }, 2500);

  var shown = 0;
  var lastMile = 0;
  (function lerp(){
    
    var t = targetPct();
    var floorPct = Math.min(96, Math.floor((Date.now() - bootStart) / 1500 * 100));
    if (t < 100) t = Math.max(t, Math.min(floorPct, 96));
    if (shown < t) shown = Math.min(t, shown + Math.max(1, Math.round((t - shown) * .18)));
    
    paintLoad(shown);
    if (shown >= 50 && loader) loader.classList.add("phase2");
    var mile = Math.floor(shown / 25);
    if (mile > lastMile && ldPct) {
      lastMile = mile;
      var pctBox = ldPct.parentElement;
      if (pctBox) { pctBox.classList.add("mile"); setTimeout(function(){ pctBox.classList.remove("mile"); }, 190); }
    }
    if (!bootDone || shown < 100) requestAnimationFrame(lerp);
  })();

  function maybeBoot(){
    if (bootDone || targetPct() < 100) return;
    var wait = Math.max(0, 1500 - (Date.now() - bootStart));
    setTimeout(function(){
      if (bootDone) return; bootDone = true;
      var iv = setInterval(function(){ if (shown >= 100) { clearInterval(iv); openSite(); } }, 40);
    }, wait);
  }
  function openSite(){
    
    document.body.classList.add("loaded");
    loaderLock(false); 
    heroIntro();
    setTimeout(function(){ document.body.classList.add("intro-done"); }, 1700);
    setTimeout(function(){ loader.style.display = "none"; }, 1050);
  }

  
  var introDone = false;
  function heroIntro(){
    if (introDone) return; introDone = true;
    if (hasGsap() && !reduced) {
      window.gsap.fromTo(".hero-logo .logo-plate", { opacity:0, y:56, rotate:-5 }, { opacity:1, y:0, rotate:-1.1, duration:1, ease:"power3.out", delay:.15 });
      window.gsap.fromTo(".hero-logo .logo-en", { opacity:0, y:24 }, { opacity:1, y:0, duration:.8, ease:"power3.out", delay:.4 });
      window.gsap.fromTo(".hero-lead, .hero-meta", { opacity:0, y:24 }, { opacity:1, y:0, duration:.8, ease:"power3.out", delay:.55, stagger:.12 });
      window.gsap.fromTo("[data-hero-art]", { opacity:0, y:70 }, { opacity:1, y:0, duration:1.15, ease:"power3.out", delay:.3 });
    }
  }

  
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (!reduced && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          
          e.target.classList.add("rv-play");
          io.unobserve(e.target);
        }
      });
    }, { threshold:.1, rootMargin:"0px 0px 6% 0px" });
    revealEls.forEach(function(el){ io.observe(el); });
  }

  
  var pEls = document.querySelectorAll("[data-parallax]");
  var art = document.querySelector("[data-hero-art]");
  if (!reduced && pEls.length) {
    var ticking = false;
    function onScroll(){
      if (ticking) return; ticking = true;
      requestAnimationFrame(function(){
        var y = window.scrollY || 0;
        if (y < window.innerHeight * 1.2) {
          pEls.forEach(function(el){
            var d = parseFloat(el.getAttribute("data-parallax")) || 10;
            el.style.translate = "0 " + (y * d / 100) + "px";
          });
          if (art) art.style.translate = "0 " + (y * -0.06) + "px";
        }
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive:true });
    
    if (window.matchMedia("(pointer:fine)").matches && art) {
      var hero = document.querySelector(".hero");
      
      var artPtrX = 0, artPtrQueued = false;
      hero.addEventListener("mousemove", function(ev){
        artPtrX = ev.clientX;
        if (artPtrQueued) return;
        artPtrQueued = true;
        requestAnimationFrame(function(){
          artPtrQueued = false;
          var r = hero.getBoundingClientRect();
          var dx = (artPtrX - r.left) / r.width - .5;
          art.style.marginLeft = (dx * -14) + "px";
        });
      });
    }
  }

  
  var burger = document.getElementById("burger");
  var overlay = document.getElementById("menuOverlay");
  var menuOpen = false;
  function lockScroll(lock){
    document.documentElement.style.overflow = lock ? "hidden" : "";
    document.body.style.overflow = lock ? "hidden" : "";
  }
  function setMenu(open){
    menuOpen = open;
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    overlay.setAttribute("aria-hidden", open ? "false" : "true");
    lockScroll(open);
  }
  
  function closeMenuNow(){
    overlay.classList.add("snap");
    menuOpen = false;
    document.body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "メニューを開く");
    overlay.setAttribute("aria-hidden", "true");
    lockScroll(false);
    void overlay.offsetWidth; 
    setTimeout(function(){ overlay.classList.remove("snap"); }, 80);
  }
  burger.addEventListener("click", function(){ setMenu(!menuOpen); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && menuOpen) setMenu(false); });

  
  var wipe = document.getElementById("wipe");
  var bars = wipe ? wipe.querySelectorAll("i") : [];
  var navTl = null;
  function killWipe(){
    if (navTl) { navTl.kill(); navTl = null; }
    if (wipe) wipe.style.pointerEvents = "none";
    if (bars.length) {
      if (hasGsap()) { window.gsap.killTweensOf(bars); window.gsap.set(bars, { scaleY:0 }); }
      else bars.forEach(function(b){ b.style.transform = "scaleY(0)"; });
    }
  }
  function goTo(hash, instant){
    var target = document.querySelector(hash);
    if (!target) return;
    var headerH = 58;
    var y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerH);
    if (instant || reduced) {
      
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, y);
      root.style.scrollBehavior = prev;
    } else {
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }
  
  var navBusy = false;
  var NAV_LOAD_MS = 1500;  
  var NAV_LOAD_CAP = 2500; 
  function runNavLoader(done){
    var startedAt = Date.now();
    var finished = false;
    loader.style.display = "";
    document.body.classList.remove("loaded");
    void loader.offsetWidth; 
    paintLoad(0);
    if (loader) loader.classList.remove("phase2");
    function finish(){
      if (finished) return; finished = true;
      paintLoad(100);
      document.body.classList.add("loaded"); 
      setTimeout(function(){ loader.style.display = "none"; }, 1050);
      done();
    }
    (function step(){
      if (finished) return;
      var p = Math.min(1, (Date.now() - startedAt) / NAV_LOAD_MS);
      paintLoad(p * 100);
      if (p >= .5 && loader) loader.classList.add("phase2");
      if (p >= 1) { finish(); return; }
      requestAnimationFrame(step);
    })();
    setTimeout(finish, NAV_LOAD_CAP); 
  }
  function menuNavigate(hash){
    if (navBusy) return;
    navBusy = true;
    closeMenuNow();   
    goTo(hash, true); 
    loaderLock(true); 
    runNavLoader(function(){
      loaderLock(false); 
      navBusy = false;
    });
  }
  
  function safeSetHash(href){
    try { history.replaceState(null, "", href); } catch (err) {  }
  }
  
  function bindActivate(el, fn){
    var startX = 0, startY = 0, startT = 0, lastTouch = 0;
    el.addEventListener("touchstart", function(e){
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      startX = t.clientX; startY = t.clientY; startT = Date.now();
    }, { passive:true });
    el.addEventListener("touchend", function(e){
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) return;
      var moved = Math.max(Math.abs(t.clientX - startX), Math.abs(t.clientY - startY));
      if (moved > 12 || Date.now() - startT > 600) return; 
      e.preventDefault(); 
      lastTouch = Date.now();
      fn(e);
    }, { passive:false });
    el.addEventListener("click", function(e){
      if (Date.now() - lastTouch < 900) { e.preventDefault(); return; } 
      fn(e);
    });
  }
  document.querySelectorAll("[data-nav]").forEach(function(a){
    bindActivate(a, function(e){
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      e.preventDefault();
      if (menuOpen || overlay.contains(a)) {
        
        killWipe();
        menuNavigate(href);
        safeSetHash(href);
        return;
      }
      safeSetHash(href);
      killWipe();
      if (hasGsap() && !reduced && bars.length) {
        navTl = window.gsap.timeline({ onComplete:function(){ navTl = null; } });
        navTl.set(wipe, { pointerEvents:"auto" })
          .fromTo(bars, { scaleY:0, transformOrigin:"bottom" }, { scaleY:1, duration:.38, stagger:.05, ease:"power3.inOut" })
          .add(function(){ goTo(href, false); })
          .to(bars, { scaleY:0, transformOrigin:"top", duration:.38, stagger:.05, ease:"power3.inOut", delay:.05 })
          .set(wipe, { pointerEvents:"none" });
        
        setTimeout(function(){ if (navTl) killWipe(); }, 2200);
      } else {
        goTo(href, false);
      }
    });
  });
  document.getElementById("toTop").addEventListener("click", function(){
    window.scrollTo({ top:0, behavior: reduced ? "auto" : "smooth" });
  });

  
  var costumes = [
    { src:"costume1.webp", no:"01", alt:"メガ・ウルトラギガ 衣装1の立ち絵", w:1200, h:2207 },
    { src:"costume2.webp", no:"02", alt:"メガ・ウルトラギガ 衣装2の立ち絵", w:1000, h:1840 },
    { src:"costume3.webp", no:"03", alt:"メガ・ウルトラギガ 衣装3の立ち絵", w:1000, h:1839 }
  ];
  
  window.addEventListener("load", function(){
    costumes.forEach(function(c){ var i = new Image(); i.src = c.src; });
  });
  var stageImg = document.getElementById("stageImg");
  var stageNo = document.getElementById("stageNo");
  var tabs = document.querySelectorAll(".costume-tab");
  tabs.forEach(function(tab){
    tab.addEventListener("click", function(){
      var idx = parseInt(tab.getAttribute("data-costume"), 10);
      if (tab.getAttribute("aria-selected") === "true") return;
      tabs.forEach(function(t){ t.setAttribute("aria-selected", "false"); });
      tab.setAttribute("aria-selected", "true");
      var c = costumes[idx];
      function swap(){
        stageImg.src = c.src; stageImg.alt = c.alt;
        stageImg.width = c.w; stageImg.height = c.h;
        stageNo.textContent = c.no;
        stageImg.classList.remove("swap-out");
      }
      var swapped = false;
      function swapOnce(){ if (swapped) return; swapped = true; swap(); }
      if (document.startViewTransition && !reduced) {
        stageImg.classList.add("swap-out");
        setTimeout(function(){
          try {
            document.startViewTransition(function(){ swapOnce(); stageImg.classList.remove("swap-out"); });
          } catch (err) { swapOnce(); }
          setTimeout(swapOnce, 600);
        }, 120);
      } else if (!reduced) {
        stageImg.classList.add("swap-out");
        setTimeout(swap, 200);
      } else { swap(); }
    });
  });

  
  var copyToast = document.getElementById("copyToast");
  var toastTimer = null;
  function showToast(msg){
    if (!copyToast) return;
    copyToast.textContent = msg;
    copyToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ copyToast.classList.remove("show"); }, 1800);
  }
  function fallbackCopy(text, done){
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      done(ok);
    } catch (e) { done(false); }
  }
  function copyText(text, done){
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){ done(true); }, function(){ fallbackCopy(text, done); });
    } else { fallbackCopy(text, done); }
  }
  document.querySelectorAll(".tag-copy").forEach(function(btn){
    btn.addEventListener("click", function(){
      var text = btn.getAttribute("data-copy");
      if (!text) return;
      copyText(text, function(ok){
        if (ok) {
          btn.classList.add("copied");
          setTimeout(function(){ btn.classList.remove("copied"); }, 1600);
          showToast(text + " をコピーしました");
        } else {
          showToast("コピーできませんでした");
        }
      });
    });
  });

  
  
  if (!reduced && window.matchMedia("(pointer:fine)").matches) {
    var depthEls = document.querySelectorAll("[data-depth]");
    var heroEl = document.querySelector(".hero");
    if (heroEl && depthEls.length) {
      
      var depthX = 0, depthY = 0, depthQueued = false;
      heroEl.addEventListener("mousemove", function(ev){
        depthX = ev.clientX; depthY = ev.clientY;
        if (depthQueued) return;
        depthQueued = true;
        requestAnimationFrame(function(){
          depthQueued = false;
          var r = heroEl.getBoundingClientRect();
          var dx = (depthX - r.left) / r.width - .5;
          var dy = (depthY - r.top) / r.height - .5;
          depthEls.forEach(function(el){
            var d = parseFloat(el.getAttribute("data-depth")) || 10;
            el.style.translate = (dx * d) + "px " + (dy * d * .6) + "px";
          });
        });
      });
    }
  }

  
  var timeline = document.getElementById("timeline");
  var tlFill = document.getElementById("tlFill");
  if (timeline && tlFill && !reduced) {
    
    var TL_RATE = 1.2; 
    var tlShown = null, tlChaseOn = false, tlLastT = 0;
    function tlTarget(){
      var r = timeline.getBoundingClientRect();
      var vh = window.innerHeight;
      return Math.min(1, Math.max(0, (vh * .62 - r.top) / r.height));
    }
    
    function tlApply(frac){
      tlShown = frac;
      tlFill.style.transform = "scaleY(" + frac + ")";
    }
    function tlFrame(now){
      var dt = Math.min(100, now - tlLastT); 
      tlLastT = now;
      var step = TL_RATE * dt / 1000;
      var passed = tlTarget();
      if (tlShown === null){ tlApply(passed); tlChaseOn = false; return; }
      var d = passed - tlShown;
      if (d === 0){ tlChaseOn = false; return; }
      var next = Math.abs(d) <= step ? passed : tlShown + (d > 0 ? step : -step);
      tlApply(next);
      if (next !== passed) requestAnimationFrame(tlFrame);
      else tlChaseOn = false;
    }
    function tlUpdate(){
      if (tlChaseOn) return;
      tlChaseOn = true;
      tlLastT = performance.now();
      requestAnimationFrame(tlFrame);
    }
    window.addEventListener("scroll", tlUpdate, { passive:true });
    window.addEventListener("resize", tlUpdate);
    tlUpdate();
    if ("IntersectionObserver" in window) {
      var tlIo = new IntersectionObserver(function(entries){
        entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add("tl-on"); tlIo.unobserve(e.target); } });
      }, { threshold:.35 });
      timeline.querySelectorAll(".tl-item, .tl-year").forEach(function(el){ tlIo.observe(el); });
    } else {
      timeline.querySelectorAll(".tl-item, .tl-year").forEach(function(el){ el.classList.add("tl-on"); });
    }
  } else if (timeline) {
    timeline.querySelectorAll(".tl-item, .tl-year").forEach(function(el){ el.classList.add("tl-on"); });
    if (tlFill) { tlFill.style.height = "100%"; tlFill.style.transform = "scaleY(1)"; }
  }
})();
