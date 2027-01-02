// Shows deployed banners on a page. Used by test-store.html.
// It reads what the app saved in this browser. For a real store, replace loadData() with a call to
// an online database; the rest can stay.
var BannerWidget = (function() {
  var ROTATE_SECONDS = 4; // how long each banner stays
  var SAMPLE_BANNERS = [1, 2, 3, 4, 5].map(function(n) {
    return { id: "sample-" + n, name: "Banner 00" + n, dates: "May 18, 2019 ~ June 1, 2019", src: "images/banner-sample.svg" };
  });

  function read(key) {
    try { return JSON.parse(localStorage.getItem("bannerManagement." + key)) || {}; } catch (e) { return {}; }
  }

  function loadData() {
    return { deployed: read("deployed"), edits: read("groups"), banners: read("banners"), sampleEdits: read("sampleEdits"), created: read("created") };
  }

  // Same rule as placementOf() in script.js
  function placement(code) {
    var data = loadData();
    var group = Object.assign({ name: "" }, data.deployed[code], data.edits[code]);
    return group.placement || (/middle/i.test(group.name) ? "Middle" : "Top");
  }

  // Every banner of a group, live or not
  function allBanners(data, code) {
    var edits = data.sampleEdits[code] || {};
    if (data.created[code]) return data.banners[code] || []; // created groups have no sample banners
    return SAMPLE_BANNERS.map(function(banner) {
      return Object.assign({}, banner, edits[banner.id]);
    }).concat(data.banners[code] || []);
  }
  function find(code, id) {
    return allBanners(loadData(), code).find(function(banner) { return banner.id === id; });
  }

  // Groups with live banners, newest first
  function groups() {
    var data = loadData();
    return Object.keys(data.deployed).map(function(code) {
      var group = Object.assign({ on: true, location: "PC" }, data.deployed[code], data.edits[code]);
      group.code = code;
      group.placement = placement(code);
      group.at = data.deployed[code].at;
      var items = data.deployed[code].items; // no list: every banner is live
      group.banners = allBanners(data, code).filter(function(banner) { return !items || items.indexOf(banner.id) >= 0; });
      return group;
    }).filter(function(group) { return group.banners.length; }).sort(function(a, b) { return b.at - a.at; });
  }

  function isActive(banner, day) { // both the first and the last day count
    var dates = banner.dates.split(" ~ ").map(function(d) { return new Date(d); });
    return day >= dates[0] && day <= dates[1];
  }

  // What the group shows on this day and device: { banners } or { reason }
  function result(group, day, device) {
    if (group.on === false) return { reason: "disabled", banners: [] };
    if (group.location !== device) return { reason: "location", banners: [] };
    var active = group.banners.filter(function(banner) { return isActive(banner, day); });
    return active.length ? { banners: active } : { reason: "dates", banners: [] };
  }

  function render(holder, banners) {
    clearInterval(holder.bannerTimer);
    holder.textContent = "";
    var track = document.createElement("div");
    track.className = "bw-track";
    track.tabIndex = 0;
    track.setAttribute("aria-label", "Banners");
    banners.forEach(function(banner) {
      var slide = document.createElement("div");
      var image = document.createElement("img");
      slide.className = "bw-slide";
      image.src = banner.src;
      image.alt = banner.name;
      slide.appendChild(image);
      track.appendChild(slide);
    });
    holder.appendChild(track);
    if (banners.length < 2) return;

    // Two or more banners rotate. The dots, arrows and pause button control them.
    var bar = document.createElement("div");
    var paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
    bar.className = "bw-bar";

    function current() { return Math.round(track.scrollLeft / track.clientWidth) || 0; }
    function show(index) {
      track.scrollTo({ left: ((index + banners.length) % banners.length) * track.clientWidth, behavior: "smooth" });
    }
    function restart() { // a full wait after every change
      clearInterval(holder.bannerTimer);
      if (!paused) holder.bannerTimer = setInterval(function() { show(current() + 1); }, ROTATE_SECONDS * 1000);
    }
    function makeButton(parent, className, label, text, action) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = className;
      button.setAttribute("aria-label", label);
      button.textContent = text;
      button.addEventListener("click", function() { action(); restart(); });
      parent.appendChild(button);
      return button;
    }

    makeButton(holder, "bw-arrow bw-prev", "Previous banner", "\u2039", function() { show(current() - 1); });
    makeButton(holder, "bw-arrow bw-next", "Next banner", "\u203a", function() { show(current() + 1); });
    var dots = banners.map(function(banner, i) {
      return makeButton(bar, "bw-dot", "Banner " + (i + 1) + " of " + banners.length, "", function() { show(i); });
    });
    var toggle = makeButton(bar, "bw-toggle", "", "", function() {
      paused = !paused;
      markToggle();
    });
    function markToggle() {
      toggle.classList.toggle("is-paused", paused);
      toggle.setAttribute("aria-label", paused ? "Start rotating" : "Pause rotating");
    }
    function markDots() {
      dots.forEach(function(dot, i) {
        if (i === current()) dot.setAttribute("aria-current", "true"); else dot.removeAttribute("aria-current");
      });
    }
    holder.appendChild(bar);
    track.addEventListener("scroll", markDots);
    ["touchstart", "wheel", "keydown"].forEach(function(name) { track.addEventListener(name, restart, { passive: true }); });
    markDots();
    markToggle();
    restart();
  }

  return { groups: groups, find: find, placement: placement, result: result, render: render };
})();
