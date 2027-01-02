// Test page: shows the groups deployed in the app, on a sample store
(function() {
  var store = document.getElementById("store");
  var dayInput = document.getElementById("day");
  var picks = [document.getElementById("pick-1"), document.getElementById("pick-2")];
  var slots = [document.getElementById("slot-1"), document.getElementById("slot-2")];
  var chosen = [null, null]; // null = pick for me: the newest group, then the second newest
  var messages = {
    disabled: ["is disabled", "Enable it in the app to show its banners."],
    location: ["is for the other view", "Its location is set to "],
    dates: ["has no banner for this date", "Deploy a banner for this date in the app, or test another date."]
  };

  function pad(n) { return String(n).padStart(2, "0"); }
  function inputDate(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function day() {
    var p = dayInput.value.split("-");
    return p.length === 3 ? new Date(p[0], p[1] - 1, p[2]) : new Date(new Date().setHours(0, 0, 0, 0));
  }
  function device() { return document.querySelector('[name="device"]:checked').value; }
  function setDevice(value) { document.querySelector('[name="device"][value="' + value + '"]').checked = true; }

  function add(parent, tag, text) {
    var el = document.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  }
  function showMessage(slot, title, text) {
    clearInterval(slot.bannerTimer);
    slot.textContent = "";
    var box = add(slot, "div", "");
    box.className = "empty";
    add(box, "b", title);
    add(box, "p", text);
    return box;
  }
  function addButton(box, text, action) {
    var button = add(box, "button", text);
    button.type = "button";
    button.addEventListener("click", function() { action(); update(); });
  }

  function fillSlot(slot, group, index) {
    if (!group) {
      var box = showMessage(slot, index ? "Middle banner" : "No banner is deployed yet",
        index ? "Deploy a banner from another group to fill this place." : "In the app, open a group, tick a banner and press Deploy. It will show here.");
      if (!index) add(box, "a", "Open the app").href = "index.html";
      return;
    }
    var shown = BannerWidget.result(group, day(), device());
    if (!shown.reason) return BannerWidget.render(slot, shown.banners);

    var message = messages[shown.reason];
    var note = showMessage(slot, group.name + " " + message[0], message[1] + (shown.reason === "location" ? group.location + "." : ""));
    if (shown.reason === "location") {
      addButton(note, "View as " + group.location, function() { setDevice(group.location); });
    } else if (shown.reason === "dates") {
      var last = group.banners[group.banners.length - 1].dates.split(" ~ ")[0];
      addButton(note, "Test " + last, function() { dayInput.value = inputDate(new Date(last)); });
    }
  }

  // Preview of one banner, opened from the app. It shows even if it isn't live or its dates are over.
  function previewed() {
    if (location.hash !== "#preview") return null;
    try {
      var wanted = JSON.parse(localStorage.getItem("bannerManagement.preview"));
      return BannerWidget.find(wanted.widget, wanted.id) || null;
    } catch (e) { return null; }
  }

  function update() {
    var preview = previewed();
    document.getElementById("preview-note").hidden = !preview;
    document.getElementById("back").href = preview ? "create-banner-group.html" : "index.html";
    var groups = BannerWidget.groups();
    store.classList.toggle("mobile", device() === "Mobile");
    var shown = [0, 1].map(function(i) {
      return groups.find(function(g) { return g.code === chosen[i]; });
    });
    // Places without a choice get the newest groups that aren't shown yet
    shown.forEach(function(group, i) {
      if (!group) shown[i] = groups.find(function(g) { return shown.indexOf(g) < 0; });
    });
    picks.forEach(function(pick, i) {
      var group = shown[i];
      pick.textContent = "";
      if (!groups.length || (i && !group)) add(pick, "option", "Nothing deployed").value = "";
      groups.forEach(function(g) { add(pick, "option", g.name).value = g.code; });
      pick.value = group ? group.code : "";
      pick.disabled = !groups.length;
      if (preview && !i) {
        pick.disabled = true;
        document.getElementById("preview-name").textContent = preview.name + ", " + preview.dates;
        BannerWidget.render(slots[0], [preview]);
      } else {
        fillSlot(slots[i], group, i);
      }
    });
  }

  // Sample products, drawn as simple shapes
  var shapes = {
    dress: "M84 50l8 26h16l8-26 12 6-10 44 26 82H56l26-82-10-44z",
    jacket: "M78 52l22 14 22-14 30 16 12 70-20 4-8-34v74H64v-74l-8 34-20-4 12-70z",
    shirt: "M76 56q24 18 48 0l38 20-14 32-20-8v82H72v-82l-20 8-14-32z",
    trousers: "M68 48h64l10 136h-32l-10-88-10 88H58z"
  };
  [[["Linen dress", "$68", "dress", "#f2b8a8", "#c4472f"], ["Canvas jacket", "$95", "jacket", "#f5d97e", "#8a5a12"],
    ["Cotton shirt", "$42", "shirt", "#a9cdea", "#1f5c93"], ["Wide trousers", "$58", "trousers", "#d9c9f2", "#5b3fa6"]],
   [["Everyday tee", "$24", "shirt", "#f5d97e", "#c4472f"], ["Slip dress", "$54", "dress", "#a9cdea", "#23305e"],
    ["Straight trousers", "$49", "trousers", "#f2b8a8", "#7a2c3c"], ["Work jacket", "$88", "jacket", "#d9c9f2", "#3b3654"]]
  ].forEach(function(list, i) {
    document.getElementById("products-" + (i + 1)).innerHTML = list.map(function(p) {
      return '<div><svg viewBox="0 0 200 230" aria-hidden="true"><path fill="' + p[3] + '" d="M0 0h200v230H0z"/><path fill="' + p[4] +
        '" stroke="' + p[4] + '" stroke-width="6" stroke-linejoin="round" d="' + shapes[p[2]] + '"/></svg><p>' + p[0] + "</p><p>" + p[1] + "</p></div>";
    }).join("");
  });

  setDevice(innerWidth <= 640 ? "Mobile" : "PC");
  dayInput.value = inputDate(new Date());
  document.querySelectorAll('[name="device"]').forEach(function(el) { el.addEventListener("change", update); });
  dayInput.addEventListener("change", update);
  picks.forEach(function(pick, i) {
    pick.addEventListener("change", function() { chosen[i] = pick.value; update(); });
  });
  document.getElementById("end-preview").addEventListener("click", function() { location.hash = "top"; });
  addEventListener("hashchange", update);
  addEventListener("storage", update); // changes made in the app in another tab show right away
  addEventListener("pageshow", function(e) { if (e.persisted) update(); });
  update();
})();
