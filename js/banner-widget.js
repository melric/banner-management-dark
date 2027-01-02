// Shows deployed banners on a page. Used by test-store.html.
// It reads what the app saved in this browser. For a real store, replace loadData() with a call to
// an online database; the rest can stay.
var BannerWidget = (function() {
  var SAMPLE_BANNERS = [1, 2, 3, 4, 5].map(function(n) {
    return { name: "Banner 00" + n, dates: "May 18, 2019 ~ June 1, 2019", src: "images/banner-sample.svg" };
  });

  function read(key) {
    try { return JSON.parse(localStorage.getItem("bannerManagement." + key)) || {}; } catch (e) { return {}; }
  }

  function loadData() {
    return { deployed: read("deployed"), edits: read("groups"), banners: read("banners") };
  }

  // Deployed groups, newest first
  function groups() {
    var data = loadData();
    return Object.keys(data.deployed).map(function(code) {
      var group = Object.assign({ on: true, location: "PC" }, data.deployed[code], data.edits[code]);
      group.code = code;
      group.at = data.deployed[code].at;
      group.banners = SAMPLE_BANNERS.concat(data.banners[code] || []);
      return group;
    }).sort(function(a, b) { return b.at - a.at; });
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

    var counter = document.createElement("span");
    counter.className = "bw-count";
    function current() { return Math.round(track.scrollLeft / track.clientWidth) || 0; }
    function count() { counter.textContent = (current() + 1) + " / " + banners.length; }
    function go(step) {
      track.scrollTo({ left: ((current() + step + banners.length) % banners.length) * track.clientWidth, behavior: "smooth" });
    }
    [["Previous banner", "\u2039", -1], ["Next banner", "\u203a", 1]].forEach(function(item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "bw-arrow " + (item[2] < 0 ? "bw-prev" : "bw-next");
      button.setAttribute("aria-label", item[0]);
      button.textContent = item[1];
      button.addEventListener("click", function() { go(item[2]); });
      holder.appendChild(button);
    });
    holder.appendChild(counter);
    track.addEventListener("scroll", count);
    count();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      holder.bannerTimer = setInterval(function() {
        if (!holder.matches(":hover") && !holder.contains(document.activeElement)) go(1);
      }, 5000);
    }
  }

  return { groups: groups, result: result, render: render };
})();
