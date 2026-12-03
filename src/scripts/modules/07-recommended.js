(function(){
  "use strict";
  var rail = document.getElementById("filmRail");
  if (!rail || !("fetch" in window)) return;
  var API_KEY = "AIzaSyAUMqNJkYkB4LSK_5a2W_0szX6hW49ONRI";
  var PLAYLIST_ID = "PLLMULpTQYni0";
  var API_URL = "https://www.googleapis.com/youtube/v3/playlistItems"
    + "?part=snippet&maxResults=10"
    + "&playlistId=" + PLAYLIST_ID
    + "&key=" + API_KEY;
  var started = false;

  function pad(n){ return (n < 10 ? "0" : "") + n; }

  
  function buildFrame(video, index){
    var frame = document.createElement("div");
    frame.className = "film-frame film-video";
    var tag = document.createElement("div");
    tag.className = "film-frame-tag";
    var s1 = document.createElement("span");
    s1.textContent = "VIDEO";
    tag.appendChild(s1);
    var facade = document.createElement("div");
    facade.className = "facade";
    facade.setAttribute("data-video", video.id);
    var btn = document.createElement("button");
    btn.className = "facade-btn";
    btn.type = "button";
    btn.setAttribute("aria-label", "動画を再生：" + video.title);
    var img = document.createElement("img");
    img.className = "facade-thumb";
    img.src = video.thumb;
    img.alt = video.title + " のサムネイル";
    img.loading = "lazy";
    img.decoding = "async";
    img.width = 480;
    img.height = 360;
    var play = document.createElement("span");
    play.className = "facade-play";
    play.setAttribute("aria-hidden", "true");
    play.textContent = "▶";
    btn.appendChild(img);
    btn.appendChild(play);
    var p = document.createElement("p");
    p.className = "facade-title";
    p.textContent = video.title;
    facade.appendChild(btn);
    facade.appendChild(p);
    frame.appendChild(tag);
    frame.appendChild(facade);
    
    window.MegaSite.bindFacade(facade);
    return frame;
  }

  function applyVideos(videos){
    var info = rail.querySelector(".film-info");
    if (!info) return;
    
    var old = rail.querySelectorAll(".film-video");
    Array.prototype.forEach.call(old, function(el){
      el.parentNode.removeChild(el);
    });
    videos.forEach(function(v, i){
      rail.insertBefore(buildFrame(v, i), info);
    });

    window.dispatchEvent(new Event("resize"));
  }

  function load(){
    if (started) return;
    started = true;
    fetch(API_URL).then(function(res){
      if (!res.ok) throw new Error("YouTube Data API " + res.status);
      return res.json();
    }).then(function(data){
      var items = (data && data.items) || [];
      var videos = [];
      items.forEach(function(item){
        var sn = item && item.snippet;
        if (!sn) return;
        var title = sn.title || "";
        
        if (title === "Deleted video" || title === "Private video") return;
        var id = sn.resourceId && sn.resourceId.videoId;
        if (!id) return;
        var thumbs = sn.thumbnails || {};
        var thumb = (thumbs.high && thumbs.high.url)
          || (thumbs.medium && thumbs.medium.url)
          || (thumbs.default && thumbs.default.url)
          || ("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg");
        videos.push({ id: id, title: title, thumb: thumb });
      });
      if (!videos.length) return; 
      applyVideos(videos.slice(0, 10));
    }).catch(function(){
      
    });
  }

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      for (var i = 0; i < entries.length; i++){
        if (entries[i].isIntersecting){ io.disconnect(); load(); break; }
      }
    }, { rootMargin:"240px 0px" });
    io.observe(rail);
  } else {
    load();
  }
})();
