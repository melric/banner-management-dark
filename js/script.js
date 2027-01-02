// Custom Select Multiple
var x, i, j, selElmnt, a, b, c;
x = document.getElementsByClassName("custom-select");
for (i = 0; i < x.length; i++) {
  selElmnt = x[i].getElementsByTagName("select")[0];
  a = document.createElement("div");
  a.setAttribute("class", "select-selected");
  a.innerHTML = selElmnt.options[selElmnt.selectedIndex].innerHTML;
  x[i].appendChild(a);
  b = document.createElement("ul");
  b.setAttribute("class", "select-items select-hide");
  for (j = 1; j < selElmnt.length; j++) {
    c = document.createElement("li");
    c.innerHTML = selElmnt.options[j].innerHTML;
    c.addEventListener("click", function(e) {
        var y, i, k, s, h;
        s = this.parentNode.parentNode.getElementsByTagName("select")[0];
        h = this.parentNode.previousSibling;
        for (i = 0; i < s.length; i++) {
          if (s.options[i].innerHTML == this.innerHTML) {
            s.selectedIndex = i;
            h.innerHTML = this.innerHTML;
            y = this.parentNode.getElementsByClassName("same-as-selected");
            for (k = 0; k < y.length; k++) {
              y[k].removeAttribute("class");
            }
            this.setAttribute("class", "same-as-selected");
            s.dispatchEvent(new Event("change", { bubbles: true }));
            break;
          }
        }
        h.click();
    });
    b.appendChild(c);
  }
  x[i].appendChild(b);
  a.addEventListener("click", function(e) {
      e.stopPropagation();
      closeAllSelect(this);
      this.nextSibling.classList.toggle("select-hide");
      this.classList.toggle("select-arrow-active");
    });
}
function closeAllSelect(elmnt) {
  var x, y, i, arrNo = [];
  x = document.getElementsByClassName("select-items");
  y = document.getElementsByClassName("select-selected");
  for (i = 0; i < y.length; i++) {
    if (elmnt == y[i]) {
      arrNo.push(i)
    } else {
      y[i].classList.remove("select-arrow-active");
    }
  }
  for (i = 0; i < x.length; i++) {
    if (arrNo.indexOf(i)) {
      x[i].classList.add("select-hide");
    }
  }
}
document.addEventListener("click", closeAllSelect);
// End Custom Select

// The Back button can bring back an old copy of the page: load it again so it shows the latest changes
window.addEventListener("pageshow", function(e) {
  if (e.persisted) location.reload();
});

// Saved changes. Kept in this browser only, because the app has no database.
var GROUPS_KEY = "bannerManagement.groups";   // edits: { widget code: { name, location, placement, on } }
var CREATED_KEY = "bannerManagement.created"; // groups made with Create: { widget code: { name, date } }
var BANNERS_KEY = "bannerManagement.banners"; // added images: { widget code: [{ id, name, dates, size, src }] }
var DEPLOYED_KEY = "bannerManagement.deployed"; // live banners: { widget code: { name, location, on, at, items: [banner ids] } }
var SAMPLE_EDITS_KEY = "bannerManagement.sampleEdits"; // edits to the five sample banners: { widget code: { banner id: {...} } }
var PREVIEW_KEY = "bannerManagement.preview"; // the banner opened with Preview: { widget, id }
var OPEN_GROUP_KEY = "bannerManagement.openGroup"; // the group shown on the banner images page
var memoryStore = {}; // used when the browser blocks storage

function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key)) || memoryStore[key] || {}; } catch (e) { return memoryStore[key] || {}; }
}
// Returns false only when the storage is full
function writeStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    if (e && (e.name === "QuotaExceededError" || e.name === "NS_ERROR_DOM_QUOTA_REACHED")) return false;
    memoryStore[key] = value;
  }
  return true;
}

// Where the group shows on the store. Until it is chosen in Edit, a name with "middle" in it means Middle.
function placementOf(name, chosen) {
  return chosen || (/middle/i.test(name) ? "Middle" : "Top");
}
function testPageLink(placement) {
  return "test-store.html#" + (placement === "Middle" ? "slot-2" : "slot-1");
}

function readOpenGroup() {
  var group = $.extend({
    name: "Contrast Stitch Flap",
    widget: "banner-product-mngt-display001",
    size: "200 x 200",
    location: "PC"
  }, readStore(OPEN_GROUP_KEY));
  $.extend(group, readStore(GROUPS_KEY)[group.widget]);
  group.placement = placementOf(group.name, (readStore(GROUPS_KEY)[group.widget] || {}).placement);
  return group;
}

function saveGroup(card) {
  var groups = readStore(GROUPS_KEY);
  groups[card.attr("data-widget")] = {
    name: card.data("sortName"),
    location: card.attr("data-location"),
    placement: card.attr("data-placement"), // left out until chosen in Edit
    on: card.find(".status-switch input").prop("checked")
  };
  return writeStore(GROUPS_KEY, groups);
}

// Adds images to a group. Returns false when the storage is full.
function saveBanners(widget, banners) {
  var all = readStore(BANNERS_KEY);
  all[widget] = (all[widget] || []).concat(banners);
  return writeStore(BANNERS_KEY, all);
}

// Random-looking sample code, such as BNR-7K3QXD. The same banner always gets the same code.
function bannerCode(seed) {
  var letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0 or 1, which look alike
  var hash = 2166136261;
  var code = "";
  for (var i = 0; i < seed.length; i++) {
    hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  }
  for (var j = 0; j < 6; j++) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507) + j | 0;
    code += letters.charAt(hash >>> 27);
  }
  return "BNR-" + code;
}
function cardBannerCode(card) {
  return bannerCode(readOpenGroup().widget + (card.data("codeSeed") || card.data("sortName")));
}

// Saves changes to one banner. Returns false when the storage is full.
function updateBanner(widget, id, changes) {
  var all = readStore(BANNERS_KEY);
  var added = (all[widget] || []).filter(function(banner) { return banner.id === id; })[0];
  if (added) {
    $.extend(added, changes);
    return writeStore(BANNERS_KEY, all);
  }
  var edits = readStore(SAMPLE_EDITS_KEY);
  edits[widget] = edits[widget] || {};
  edits[widget][id] = $.extend(edits[widget][id] || {}, changes);
  return writeStore(SAMPLE_EDITS_KEY, edits);
}

// Puts a banner's details on its card
function fillBannerCard(card, banner) {
  if (banner.size) card.attr("data-size", banner.size);
  if (banner.src) card.find(".folder-icon img").attr("src", banner.src);
  card.find(".folder_title").text(banner.name);
  card.find(".folder__date").removeAttr("data-date-en").text(banner.dates);
  return card.data({ sortName: banner.name, sortDate: Date.parse(banner.dates.split("~")[0]) });
}

// The original groups start with five sample banners. Created groups start empty.
function sampleCount(widget) {
  return readStore(CREATED_KEY)[widget] ? 0 : 5;
}
function bannerCount(widget) {
  return sampleCount(widget) + (readStore(BANNERS_KEY)[widget] || []).length;
}

// A new group card, copied from the layout of the first card in the page
var groupTemplate = $(".bannergroup-holder li[data-widget]").first().clone();
function buildGroupCard(widget, group) {
  var card = groupTemplate.clone().attr("data-widget", widget).removeAttr("data-size data-location data-placement");
  card.find(".folder_title").text(group.name);
  card.find(".folder__date").text(group.date);
  return card.attr("data-location", "PC").data({ sortName: group.name, sortDate: Date.parse(group.date) });
}
function nextWidget() {
  var highest = Object.keys(readStore(CREATED_KEY)).reduce(function(top, widget) {
    return Math.max(top, Number(widget.replace(/\D/g, "")));
  }, 12); // the page has 12 original groups
  return "banner-product-mngt-display" + padNumber(highest + 1, 3);
}
// Dimensions of a created group: those of its first banner
function groupSize(card) {
  var first = (readStore(BANNERS_KEY)[card.attr("data-widget")] || [])[0];
  return card.attr("data-size") || (first && first.size);
}

// Shrinks a picture so it fits in the browser's storage. Gives { src, size }, or null if it isn't an image.
function prepareImage(file, done) {
  var url = URL.createObjectURL(file);
  var picture = new Image();
  picture.onload = function() {
    var width = picture.naturalWidth || 300;
    var height = picture.naturalHeight || 150;
    var scale = Math.min(1, 1280 / Math.max(width, height));
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    var context = canvas.getContext("2d");
    context.fillStyle = "#fff"; // behind transparent pictures
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    done({ src: canvas.toDataURL("image/jpeg", 0.82), size: width + " x " + height });
  };
  picture.onerror = function() {
    URL.revokeObjectURL(url);
    done(null);
  };
  picture.src = url;
}

function padNumber(number, length) {
  return String(number).padStart(length, "0");
}
function englishDate(date) {
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}
function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function buildBannerCard(banner) {
  var card = $(
    '<li><label class="checkbox-holder checkbox-hidden"><input class="child" type="checkbox" autocomplete="off"><span class="checkmark"></span></label>' +
    '<div class="folder-icon"><img alt=""></div>' +
    '<div class="folder-info"><span class="use-status"></span><span class="folder_title"></span><span class="folder__date"></span></div></li>'
  );
  card.attr({ "data-banner": banner.id, "data-added": banner.id }).data("codeSeed", banner.id);
  return fillBannerCard(card, banner);
}

// Opens and closes the form popups
function openFormModal(modal, focusField) {
  $(".toast-notif").stop(true, true).hide();
  modal.show().find(".modal-container").scrollTop(0);
  $("body").css("overflow", "hidden");
  $(".header, .content").prop("inert", true);
  focusField.trigger("focus");
}
function closeFormModal(modal, opener) {
  modal.hide();
  $("body").css("overflow", "auto");
  $(".header, .content").prop("inert", false);
  opener.trigger("focus");
}
function showFormError(modal, message, field) {
  modal.find(".add-error").text(message);
  modal.find("[aria-invalid]").removeAttr("aria-invalid");
  if (field) field.attr("aria-invalid", "true").trigger("focus");
  translatePage();
}

$(function() {
  // Escape closes an open form popup
  $(document).on("keydown", function(e) {
    if (e.key === "Escape") $(".modal__form:visible .btn-cancel").trigger("click");
  });
  $(".modal__form").on("dragover drop", function(e) { e.preventDefault(); }); // a missed drop must not open the file
  $(".modal__form .drop-zone").on("dragover", function() { $(this).addClass("is-over"); })
    .on("dragleave drop", function() { $(this).removeClass("is-over"); });
  $(".toast-notif__added .x-icon, .toast-notif__edited .x-icon, .toast-notif__deployed .x-icon").on("click", function() {
    $(this).closest(".toast-notif").stop(true, true).hide();
  });

  // Bring back saved changes
  var groups = readStore(GROUPS_KEY);
  var created = readStore(CREATED_KEY);
  if (groupTemplate.length) {
    Object.keys(created).forEach(function(widget) {
      $(".bannergroup-holder > ul").append(buildGroupCard(widget, created[widget]));
    });
  }
  $(".bannergroup-holder li[data-widget]").each(function() {
    var saved = groups[$(this).attr("data-widget")];
    if (!saved) return;
    if (saved.name) $(this).find(".folder_title").text(saved.name);
    if (saved.location) $(this).attr("data-location", saved.location);
    if (saved.placement) $(this).attr("data-placement", saved.placement);
    if (typeof saved.on === "boolean") $(this).find(".status-switch input").prop("checked", saved.on);
  });
  if ($(".modal__add--image").length) {
    if (!sampleCount(readOpenGroup().widget)) $(".bannergroup-holder li[data-banner]").remove();
    var sampleEdits = readStore(SAMPLE_EDITS_KEY)[readOpenGroup().widget] || {};
    $(".bannergroup-holder li[data-banner]").each(function() {
      var edit = sampleEdits[$(this).attr("data-banner")];
      $(this).data("codeSeed", $(this).find(".folder_title").text().trim()); // the code stays when the name changes
      if (edit) fillBannerCard($(this), edit);
    });
    (readStore(BANNERS_KEY)[readOpenGroup().widget] || []).forEach(function(banner) {
      $(".bannergroup-holder > ul").append(buildBannerCard(banner));
    });
  }
});
// End Saved changes

// Search bar: shows only the cards whose name, date or code matches every word typed
function searchField() {
  return $(".header .search-field");
}
function cleanText(text) {
  return String(text || "").normalize("NFKC").toLowerCase();
}
function matchesSearch(card, words) {
  var text = cleanText([card.find(".folder_title").text(), card.data("sortName"), card.find(".folder__date").text()].join(" "));
  var code = cleanText(card.is("[data-banner]") ? cardBannerCode(card) : card.attr("data-widget"));
  return words.every(function(word) {
    // Codes share the word "banner", so they count only for words that look like a code
    var codeWord = word.length > 2 && (/\d/.test(word) || /^(bnr|banner-)/.test(word));
    return text.indexOf(word) >= 0 || (codeWord && code.indexOf(word) >= 0);
  });
}

function applySearch() {
  var query = cleanText(searchField().val()).trim();
  var words = query ? query.split(/\s+/) : [];
  var cards = $(".bannergroup-holder > ul > li");
  cards.each(function() {
    $(this).toggleClass("is-filtered", !matchesSearch($(this), words));
  });
  cards.filter(".is-filtered").find(".child").prop("checked", false); // nothing hidden stays selected
  $(".search-holder").toggleClass("has-text", words.length > 0);
  $(".searh-icon").attr("aria-label", words.length ? "Clear search" : "Search");
  updateSelection();

  var shown = cards.not(".is-filtered");
  if (shown.length && !shown.is(".is-active")) $(document).trigger("groupedited", [shown.first()]); // panel
}
function clearSearch() {
  if (!searchField().val()) return;
  searchField().val("");
  applySearch();
}
function updateSearchMessage() {
  var cards = $(".bannergroup-holder > ul > li");
  $(".search-empty").prop("hidden", !searchField().val().trim() || cards.not(".is-filtered").length > 0 || !cards.length);
}

$(function() {
  searchField().attr("aria-label", "Search").on("input", applySearch).on("keydown", function(e) {
    if (e.key === "Escape") clearSearch();
  });
  $(".searh-icon, .search-empty button").on("click", function() {
    clearSearch();
    searchField().trigger("focus");
  });
});
// End Search bar

// App on/off switch in the header
$(function() {
  var KEY = "bannerManagement.appOn"; // remembered, so the other page matches
  var toggle = $(".header .on-off-switch input").attr("aria-label", "App on or off");
  var parts = $(".header .logo, .header .container-right, .content");
  var notice = $('<p class="app-off-notice" role="status"></p>').insertAfter(".header");

  function applyState() {
    var on = toggle.prop("checked");
    $("body").toggleClass("app-off", !on);
    parts.prop("inert", !on); // blocks clicks, typing and keyboard focus
    notice.text(on ? "" : "The app is off. Turn on the switch above to use it.");
    translatePage();
    if (!on) $(".toast-notif").stop(true, true).hide();
  }

  try {
    var saved = localStorage.getItem(KEY);
    toggle.prop("checked", saved !== "off");
  } catch (e) {}
  toggle.on("change", function() {
    try { localStorage.setItem(KEY, this.checked ? "on" : "off"); } catch (e) {}
    applyState();
  });
  applyState();
});
// End App switch

// Sort cards by date, then by name when the dates match
$(function() {
  var sortSelect = $(".sort-select select");
  var list = $(".bannergroup-holder > ul");

  // Keep the English date and name of each card, so the order is the same in every language
  list.children("li").each(function() {
    // Banner images show a range ("May 18, 2019 ~ June 1, 2019"): use its start
    $(this).data({
      sortDate: Date.parse(($(this).find(".folder__date").attr("data-date-en") || $(this).find(".folder__date").text()).split("~")[0]) || 0,
      sortName: $(this).find(".folder_title").text().trim()
    });
  });

  function isDescending() {
    return sortSelect.val() === "2";
  }

  // The icon shows the current order, and clicking it switches the order
  var sortToggle = $('<button type="button" class="sort-toggle"></button>').appendTo(".sort-select");
  sortToggle.on("click", function() {
    var index = isDescending() ? 1 : 2; // options: 1 = Ascending, 2 = Descending
    sortSelect.prop("selectedIndex", index);
    $(".sort-select .select-selected").text(sortSelect.find("option").eq(index).text());
    $(".sort-select .select-items li").removeClass("same-as-selected").eq(index - 1).addClass("same-as-selected");
    sortSelect.trigger("change");
  });

  function sortCards() {
    var direction = isDescending() ? -1 : 1;
    sortToggle
      .toggleClass("is-descending", direction === -1)
      .attr("aria-label", direction === -1 ? "Sort ascending" : "Sort descending");
    var cards = list.children("li").get();
    cards.sort(function(a, b) {
      var order = $(a).data("sortDate") - $(b).data("sortDate") ||
        $(a).data("sortName").localeCompare($(b).data("sortName"), "en", { numeric: true });
      return order * direction;
    });
    list.append(cards); // moves the cards, so ticked boxes stay ticked
    translatePage();
  }

  sortSelect.on("change", sortCards);
  sortCards();
});
// End Sort

// Select All checkbox / Indeterminate
// Reads the checkboxes on the page each time, so it stays right after items are deleted.
// Showing checkboxes on hover is done in css/responsive.css.
function updateSelection() {
  var items = $(".bannergroup-holder li:not(.is-filtered) .child");
  var total = items.length;
  var checked = items.filter(":checked").length;

  $("#parent").prop({
    checked: total > 0 && checked === total,
    indeterminate: checked > 0 && checked < total
  });
  $(".bannergroup-holder").toggleClass("has-selection", checked > 0);
  $(".addBannerImage").prop("disabled", checked > 0)
    .attr("title", checked > 0 ? "Unselect the banners first" : null);
  $(".createBannerGroup").prop("disabled", checked > 0)
    .attr("title", checked > 0 ? "Unselect the groups first" : null);

  if (checked > 0) {
    $(".action-holder").stop(true, true).fadeIn(100);
  } else {
    $(".action-holder").stop(true, true).fadeOut(100);
  }
  updateSearchMessage();
  updateDisableButton();
}

// Disable / Enable button: works on the ticked groups
function tickedGroups() {
  return $(".child:checked").closest("li").has(".status-switch");
}

// Offers "Enable" only when every ticked group is already disabled
function updateDisableButton() {
  var groups = tickedGroups();
  var enable = groups.length > 0 && groups.not(".is-disabled").length === 0;
  var button = $(".toggleItemsBanner");
  button.find("img").attr("src", enable ? "images/enable-icon.svg" : "images/disable-icon.svg");
  button.find(".action-txt").text(enable ? "Enable" : "Disable");

  // Disabled groups can't be deleted, edited or opened
  var usable = groups.not(".is-disabled").length;
  var hint = groups.length && !usable ? "Enable the group first" : null;
  $(".delItemsBanner, .previewItemsBanner").prop("disabled", !usable).attr("title", hint);
  $(".editItemsBanner").prop("disabled", groups.length !== 1 || !usable)
    .attr("title", hint || (groups.length > 1 ? "Select one group to edit" : null));
  updateBannerButtons();
  translatePage();
}

// Greys out each group whose green switch is off, and blocks its link
function updateDisabledGroups() {
  $(".bannergroup-holder li").has(".status-switch").each(function() {
    var off = !$(this).find(".status-switch input").prop("checked");
    $(this).toggleClass("is-disabled", off).find(".link-icon").prop("inert", off);
  });
  updateDisableButton();
}

$(function() {
  $(".bannergroup-holder").on("change", ".status-switch input", function() {
    updateDisabledGroups();
    saveGroup($(this).closest("li"));
  });
  $(".toggleItemsBanner").on("click", function() {
    var groups = tickedGroups();
    var enable = groups.not(".is-disabled").length === 0;
    groups.find(".status-switch input").prop("checked", enable);
    groups.each(function() { saveGroup($(this)); });
    updateDisabledGroups();
    $(document).trigger("groupstatuschange");
  });
  updateDisabledGroups();
});

$(function() {
  $("#parent").on("change", function() {
    $(".bannergroup-holder li:not(.is-filtered) .child").prop("checked", this.checked);
    updateSelection();
  });
  $(".bannergroup-holder").on("change", ".child", updateSelection);
  updateSelection(); // browsers can restore ticked boxes on reload
});
// End Select All checkbox / Indeterminate

// Deploy / Undeploy button (banner images page): works on the ticked banners. They show on test-store.html.
function isLive(card) {
  var entry = readStore(DEPLOYED_KEY)[readOpenGroup().widget];
  // An entry without a list was made when whole groups were deployed: all its banners are live
  return !!entry && (!entry.items || entry.items.indexOf(card.attr("data-banner")) >= 0);
}

function includesToday(card) {
  var dates = (card.find(".folder__date").attr("data-date-en") || "").split(" ~ ");
  var today = new Date().setHours(0, 0, 0, 0);
  return today >= Date.parse(dates[0]) && today <= Date.parse(dates[1]);
}

function updateBannerButtons() {
  var ticked = $(".child:checked").closest("li[data-banner]");
  if (!$(".deployItemsImages").length) return;
  var live = ticked.filter(function() { return isLive($(this)); }).length;
  $(".deployItemsImages").prop("disabled", readOpenGroup().on === false)
    .attr("title", readOpenGroup().on === false ? "Enable the group first" : null)
    .find(".action-txt").text(ticked.length && live === ticked.length ? "Undeploy" : "Deploy");
  $(".editItemsImages").prop("disabled", ticked.length !== 1)
    .attr("title", ticked.length > 1 ? "Select one banner to edit" : null);
}

function cardPlacement(card) {
  return placementOf(card.data("sortName") || card.find(".folder_title").text(), card.attr("data-placement"));
}

function updateLiveBadges() {
  var deployed = readStore(DEPLOYED_KEY);
  $(".bannergroup-holder li[data-widget]").each(function() { // groups
    $(this).find(".live-badge").remove();
    if (deployed[$(this).attr("data-widget")]) {
      $('<a class="live-badge">Live</a>').attr("href", testPageLink(cardPlacement($(this)))).appendTo(this);
    }
  });
  $(".bannergroup-holder li[data-banner]").each(function() { // banners
    var live = isLive($(this));
    $(this).find(".use-status").text(live ? "Used" : "Unused").toggleClass("is-unused", !live);
  });
  updateDisableButton();
}

// Makes exactly these banners of the open group live
function setLiveBanners(ids) {
  var group = readOpenGroup();
  var deployed = readStore(DEPLOYED_KEY);
  if (ids.length) {
    deployed[group.widget] = { name: group.name, location: group.location, on: true, at: Date.now(), items: ids };
  } else {
    delete deployed[group.widget];
  }
  writeStore(DEPLOYED_KEY, deployed);
  updateLiveBadges();
}

function bannerIds(cards) {
  return cards.map(function() { return $(this).attr("data-banner"); }).get();
}

$(function() {
  var banners = function() { return $(".bannergroup-holder li[data-banner]"); };
  var live = function() { return banners().filter(function() { return isLive($(this)); }); };

  $(".deployItemsImages").on("click", function() {
    var ticked = $(".child:checked").closest("li[data-banner]");
    var remove = ticked.not(live()).length === 0;
    setLiveBanners(bannerIds(remove ? live().not(ticked) : live().add(ticked)));
    var anyToday = ticked.filter(function() { return includesToday($(this)); }).length > 0;
    $(".toast-notif").stop(true, true).hide();
    $(".deploy-message").text(remove ? "Banner undeployed." :
      anyToday ? "Banner deployed." : "Banner deployed, but its dates don't include today.");
    $(document).trigger("groupstatuschange"); // refreshes the Information panel
    translatePage();
    $(".toast-notif__deployed a").attr("href", testPageLink(readOpenGroup().placement));
    $(".toast-notif__deployed").show().delay(8000).fadeOut();
  });

  // Deleted groups and banners are no longer live
  $(".btn-delete__group").on("click", function() {
    setTimeout(function() {
      function gone(code) { return !$('.bannergroup-holder li[data-widget="' + code + '"]').length; }
      function forget(key, codes) {
        var saved = readStore(key);
        codes.forEach(function(code) { delete saved[code]; });
        writeStore(key, saved);
      }
      forget(DEPLOYED_KEY, Object.keys(readStore(DEPLOYED_KEY)).filter(gone));
      // Created groups are deleted for good, with everything in them
      var deleted = Object.keys(readStore(CREATED_KEY)).filter(gone);
      [BANNERS_KEY, GROUPS_KEY, DEPLOYED_KEY, CREATED_KEY].forEach(function(key) { forget(key, deleted); });
    });
  });
  $(".btn-delete__images").on("click", function() {
    setTimeout(function() {
      if (readStore(DEPLOYED_KEY)[readOpenGroup().widget]) setLiveBanners(bannerIds(live()));
    });
  });
  updateLiveBadges();
});
// End Deploy

// Ripple Effect Hover
(function() { var cleanUp, debounce, i, len, ripple, rippleContainer, ripples, showRipple;

  debounce = function(func, delay) {
    var inDebounce;
    inDebounce = undefined;
    return function() {
      var args, context;
      context = this;
      args = arguments;
      clearTimeout(inDebounce);
      return inDebounce = setTimeout(function() {
        return func.apply(context, args);
      }, delay);
    };
  };
  
  showRipple = function(e) {
    var pos, ripple, rippler, size, style, x, y;
    ripple = this;
    rippler = document.createElement('span');
    size = ripple.offsetWidth;
    pos = ripple.getBoundingClientRect();
    x = e.pageX - pos.left - (size / 2);
    y = e.pageY - pos.top - (size / 2);
    style = 'top:' + y + 'px; left: ' + x + 'px; height: ' + size + 'px; width: ' + size + 'px;';
    ripple.rippleContainer.appendChild(rippler);
    return rippler.setAttribute('style', style);
  };
  
  cleanUp = function() {
    while (this.rippleContainer.firstChild) {
      this.rippleContainer.removeChild(this.rippleContainer.firstChild);
    }
  };
  
  ripples = document.querySelectorAll('[ripple]');
  
  for (i = 0, len = ripples.length; i < len; i++) {
    ripple = ripples[i];
    rippleContainer = document.createElement('div');
    rippleContainer.className = 'ripple--container';
    ripple.addEventListener('mousedown', showRipple);
    ripple.addEventListener('mouseup', debounce(cleanUp, 2000));
    ripple.rippleContainer = rippleContainer;
    ripple.appendChild(rippleContainer);
  }
   }());

// Delete Items Group & Images
$(function(){

  // Show notification message first - Group 
  $('.delItemsBanner').click(function(){
    if ($('.child').prop('checked') + true) {     
      $('.modal__delete--group').show();
      $('body').css({'overflow': 'hidden'});
      $('.toast-notif__group').hide();
    }
  });

  // Confirm deletion -- Group
  $(".btn-delete__group").on("click",function(){
    $(".child:checkbox").each(function() {
       if ($(this).is(":checked")) {
          $('.child:checked').closest('li').not('.is-disabled').remove(); // disabled groups stay
          updateSelection();
          $('.modal__delete--group').hide();
          $('.modal__delete--images').hide();
          $('body').css({'overflow': 'auto'});
          $('.toast-notif__group').show().delay(5000).fadeOut();
       } 
    });
  });

  // Show notification message first - Images 
  $('.delItemsImages').click(function(){
    if ($('.child').prop('checked') + true) {     
      $('.modal__delete--images').show();
      $('body').css({'overflow': 'hidden'});
      $('.toast-notif__images').hide();
    }
  });

  // Confirm deletion -- Images
  $(".btn-delete__images").on("click",function(){
    $(".child:checkbox").each(function() {
       if ($(this).is(":checked")) {
          $('.child:checked').closest('li').not('.is-disabled').remove(); // disabled groups stay
          updateSelection();
          $('.modal__delete--group').hide();
          $('.modal__delete--images').hide();
          $('body').css({'overflow': 'auto'});
          $('.toast-notif__images').show().delay(5000).fadeOut();
       } 
    });
  });

  // Cancel Deletion - Group & Images
  $(".btn-cancel").click(function(){
    $('.modal').hide();
    $('body').css({'overflow': 'auto'});
  });
  
  // Close Toast notif
  $(".x-icon").click(function(){
    $(".toast-notif__group").hide();
    $(".toast-notif__images").hide();
  });

});

// Information panel: shows the card under the pointer.
// Groups page: the group. Banner images page: the banner, plus the group that was opened.
$(function() {
  var list = $(".bannergroup-holder > ul");
  var panel = $(".info-content");
  var isBannerPage = panel.find('[data-info="banner"]').length > 0;
  var openGroup = readOpenGroup();

  function groupInfo(card) {
    return {
      name: card.data("sortName"),
      date: card.find(".folder__date").attr("data-date-en"),
      widget: card.attr("data-widget"),
      size: groupSize(card),
      count: String(bannerCount(card.attr("data-widget"))),
      placement: cardPlacement(card),
      location: card.attr("data-location"),
      status: card.find(".status-switch input").prop("checked") ? "Enabled" : "Disabled"
    };
  }

  function bannerInfo(card) {
    var name = card.data("sortName");
    return {
      banner: name,
      name: openGroup.name,
      date: card.find(".folder__date").attr("data-date-en"),
      code: cardBannerCode(card),
      size: card.attr("data-size") || openGroup.size,
      placement: openGroup.placement,
      location: openGroup.location,
      status: card.find(".use-status").text()
    };
  }

  function showCard(card) {
    list.children().removeClass("is-active");
    card.addClass("is-active");
    var info = card.length ? (isBannerPage ? bannerInfo(card) : groupInfo(card)) :
      isBannerPage ? { name: openGroup.name, placement: openGroup.placement, location: openGroup.location } : {};
    if (isBannerPage) $(".info-btn-holder .action-btn__block").prop("disabled", !card.length);
    panel.find("[data-info]").each(function() {
      $(this).removeAttr("data-date-en").text(info[$(this).attr("data-info")] || "-");
    });
    translatePage();
  }

  // The last card stays shown after the pointer leaves, so Preview can still be reached
  list.on("mouseenter focusin click", "> li", function() {
    if (!$(this).hasClass("is-active")) showCard($(this));
  });
  list.on("change", ".status-switch input", function() {
    showCard($(this).closest("li"));
  });
  $(document).on("groupstatuschange", function() {
    showCard(list.children(".is-active"));
  });
  $(document).on("groupedited", function(e, card) {
    showCard(card);
  });
  // Open shows the banner images page of the first ticked group
  function openCard(card) {
    if (card.length) card.find(".link-icon")[0].click();
  }
  $(".previewItemsBanner").on("click", function() {
    openCard(tickedGroups().not(".is-disabled").first());
  });
  if (isBannerPage) {
    $(".info-btn-holder .action-btn__block").on("click", function() { // shows the banner on the test page
      var card = list.children(".is-active");
      if (!card.length) return;
      writeStore(PREVIEW_KEY, { widget: openGroup.widget, id: card.attr("data-banner") });
      location.href = "test-store.html#preview";
    });
  }
  $(".btn-delete__group, .btn-delete__images").on("click", function() {
    if (!list.children(".is-active").length) showCard(list.children().first());
  });
  list.on("click auxclick", ".link-icon", function() {
    writeStore(OPEN_GROUP_KEY, groupInfo($(this).closest("li")));
  });
  showCard(list.children().first());
});
// End Information panel

// Add and Edit Banner Image popup (banner images page)
$(function() {
  var modal = $(".modal__add--image");
  if (!modal.length) return;

  var list = $(".bannergroup-holder > ul");
  var opener = $(".btn-create");
  var zone = modal.find(".drop-zone");
  var preview = modal.find(".drop-preview");
  var fileInput = $("#add-file");
  var nameInput = $("#add-name");
  var startInput = $("#add-start");
  var endInput = $("#add-end");
  var image = null; // { src, size } of the chosen picture
  var editing = null; // the card being edited, or null when adding

  function inputDate(date) {
    return date.getFullYear() + "-" + padNumber(date.getMonth() + 1, 2) + "-" + padNumber(date.getDate(), 2);
  }
  function fromInput(value) { // "2019-05-18" -> that day in the viewer's own time zone
    var p = value.split("-");
    return new Date(p[0], p[1] - 1, p[2]);
  }
  function nextName() {
    var highest = 0;
    list.children("li").each(function() {
      var match = String($(this).data("sortName")).match(/^Banner (\d+)$/);
      if (match) highest = Math.max(highest, Number(match[1]));
    });
    return { en: "Banner", ko: "배너", ja: "バナー" }[pageLanguage] + " " + padNumber(highest + 1, 3);
  }

  function clearImage() {
    image = null;
    fileInput.val("");
    preview.prop("hidden", true).removeAttr("src");
    zone.removeClass("has-image");
  }
  function useFile(file) {
    if (!file) return;
    prepareImage(file, function(result) {
      fileInput.val("");
      if (!result) return showFormError(modal, "This file can't be opened as an image. Try a JPG or PNG.", fileInput);
      showImage(result);
      showFormError(modal, "");
    });
  }
  function showImage(result) {
    image = result;
    preview.attr("src", result.src).prop("hidden", false);
    zone.addClass("has-image");
  }
  function setMode(card) {
    editing = card;
    opener = card ? $(".editItemsImages") : $(".btn-create");
    $("#add-title").text(card ? "Edit banner image" : "Add a new banner image");
    modal.find(".submit-text").text(card ? "Save" : "Add");
    clearImage();
    showFormError(modal, "");
  }

  $(".editItemsImages").on("click", function() {
    var card = $(".child:checked").closest("li[data-banner]").first();
    if (!card.length) return;
    var dates = card.find(".folder__date").attr("data-date-en").split(" ~ ");
    setMode(card);
    showImage({ src: card.find(".folder-icon img").attr("src"), size: card.attr("data-size") });
    nameInput.val(card.find(".folder_title").text().trim());
    startInput.val(inputDate(new Date(dates[0])));
    endInput.val(inputDate(new Date(dates[1])));
    openFormModal(modal, nameInput);
  });
  opener.on("click", function() {
    var start = new Date();
    setMode(null);
    nameInput.val(nextName());
    startInput.val(inputDate(start));
    endInput.val(inputDate(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 14)));
    openFormModal(modal, fileInput);
  });
  modal.find(".btn-cancel").on("click", function() {
    clearImage();
    closeFormModal(modal, opener);
  });
  fileInput.on("change", function() { useFile(this.files[0]); });
  zone.on("drop", function(e) { useFile(e.originalEvent.dataTransfer.files[0]); });

  modal.find("form").on("submit", function(e) {
    e.preventDefault();
    var name = nameInput.val().trim().replace(/^(배너|バナー) (?=\d+$)/, "Banner ");
    var start = startInput.val();
    var end = endInput.val();
    if (!image) return showFormError(modal, "Choose an image first.", fileInput);
    if (!name) return showFormError(modal, "Enter a banner name.", nameInput);
    if (!start || !end) return showFormError(modal, "Enter the start and end dates.", start ? endInput : startInput);
    if (end < start) return showFormError(modal, "The end date can't be before the start date.", endInput);

    if (editing) {
      var changes = {
        name: name,
        dates: englishDate(fromInput(start)) + " ~ " + englishDate(fromInput(end)),
        size: image.size,
        src: image.src
      };
      if (!updateBanner(readOpenGroup().widget, editing.attr("data-banner"), changes)) {
        return showFormError(modal, "The browser's storage is full. Use fewer images.", fileInput);
      }
      fillBannerCard(editing, changes);
      $(".sort-select select").trigger("change");
      clearSearch(); // so the card is on show even if its new name doesn't match
      $(document).trigger("groupedited", [editing]); // shows it in the Information panel
      clearImage();
      closeFormModal(modal, opener);
      $(".toast-notif__added .toast-text").text("Banner image successfully updated.");
      translatePage();
      $(".toast-notif__added").show().delay(5000).fadeOut();
      return;
    }

    var banner = {
      id: newId(),
      name: name,
      dates: englishDate(fromInput(start)) + " ~ " + englishDate(fromInput(end)),
      size: image.size,
      src: image.src
    };
    if (!saveBanners(readOpenGroup().widget, [banner])) {
      return showFormError(modal, "The browser's storage is full. Use fewer images.", fileInput);
    }

    var card = buildBannerCard(banner);
    list.append(card);
    $(".sort-select select").trigger("change"); // puts the card in its sorted place
    updateLiveBadges();
    clearSearch();
    updateSelection();
    clearImage();
    closeFormModal(modal, opener);
    $(".toast-notif__added .toast-text").text("Banner image successfully added.");
    card.trigger("click"); // shows it in the Information panel
    card[0].scrollIntoView({ block: "nearest" });
    $(".toast-notif__added").show().delay(5000).fadeOut();
  });

  // Deleting an added image also removes it from the saved ones
  $(".btn-delete__images").on("click", function() {
    var widget = readOpenGroup().widget;
    var all = readStore(BANNERS_KEY);
    var before = all[widget] || [];
    all[widget] = before.filter(function(banner) {
      return list.children('[data-added="' + banner.id + '"]').length > 0;
    });
    if (all[widget].length === before.length) return;
    writeStore(BANNERS_KEY, all);
  });
});
// End Add and Edit Banner Image popup

// Create and Edit group popup (banner groups page)
$(function() {
  var modal = $(".modal__edit--group");
  if (!modal.length) return;

  var opener = $(".editItemsBanner");
  var nameInput = $("#edit-name");
  var fileInput = $("#edit-files");
  var uploads = modal.find(".upload-list");
  var card = $(); // the group being edited, or empty when creating one
  var shownName = "";
  var images = []; // new pictures: { id, src, size }

  function radio(name, value) {
    return modal.find('input[name="' + name + '"][value="' + value + '"]');
  }
  // Any number of pictures, added in the order they were chosen
  function useFiles(files) {
    var queue = Array.prototype.slice.call(files);
    showFormError(modal, "");
    fileInput.val(""); // lets the same file be chosen again
    (function next() {
      if (!queue.length) return;
      prepareImage(queue.shift(), function(result) {
        if (result) addImage(result);
        else showFormError(modal, "This file can't be opened as an image. Try a JPG or PNG.", fileInput);
        next();
      });
    })();
  }
  function addImage(result) {
    var image = { id: newId(), src: result.src, size: result.size };
    var item = $('<li><img alt=""><button type="button" aria-label="Remove image">&times;</button></li>');
    images.push(image);
    item.find("img").attr("src", image.src);
    item.find("button").on("click", function() {
      images.splice(images.indexOf(image), 1);
      item.remove();
      fileInput.trigger("focus");
    });
    uploads.append(item);
    translatePage();
  }

  function openModal(button, group) {
    opener = button;
    card = group;
    images = [];
    uploads.empty();
    fileInput.val("");
    showFormError(modal, "");
    shownName = card.find(".folder_title").text().trim();
    $("#edit-title").text(card.length ? "Edit banner group" : "Create banner group");
    modal.find(".submit-text").text(card.length ? "Save" : "Create");
    nameInput.val(shownName);
    radio("edit-placement", card.length ? cardPlacement(card) : "Top").prop("checked", true);
    radio("edit-location", card.attr("data-location") || "PC").prop("checked", true);
    radio("edit-status", card.find(".status-switch input").is(":not(:checked)") ? "Disabled" : "Enabled").prop("checked", true);
    translatePage();
    openFormModal(modal, nameInput);
  }
  opener.on("click", function() {
    var group = tickedGroups().first();
    if (group.length) openModal($(this), group);
  });
  $(".createBannerGroup").on("click", function() { openModal($(this), $()); });
  modal.find(".btn-cancel").on("click", function() { closeFormModal(modal, opener); });
  fileInput.on("change", function() { useFiles(Array.prototype.slice.call(this.files)); });
  modal.find(".drop-zone").on("drop", function(e) { useFiles(e.originalEvent.dataTransfer.files); });

  modal.find("form").on("submit", function(e) {
    e.preventDefault();
    var name = nameInput.val().trim();
    if (!name) return showFormError(modal, "Enter a group name.", nameInput);

    var creating = !card.length;
    var widget = creating ? nextWidget() : card.attr("data-widget");
    if (images.length) {
      var highest = (readStore(BANNERS_KEY)[widget] || []).reduce(function(top, banner) {
        var match = banner.name.match(/^Banner (\d+)$/);
        return match ? Math.max(top, Number(match[1])) : top;
      }, creating ? 0 : sampleCount(widget)); // sample banners are numbered 001 to 005
      var today = new Date();
      var dates = englishDate(today) + " ~ " +
        englishDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 14));
      var banners = images.map(function(image, i) {
        return { id: image.id, name: "Banner " + padNumber(highest + i + 1, 3), dates: dates, size: image.size, src: image.src };
      });
      if (!saveBanners(widget, banners)) {
        return showFormError(modal, "The browser's storage is full. Use fewer images.", fileInput);
      }
    }

    if (creating) {
      var created = readStore(CREATED_KEY);
      created[widget] = { name: name, date: englishDate(new Date()) };
      writeStore(CREATED_KEY, created);
      card = buildGroupCard(widget, created[widget]).appendTo(".bannergroup-holder > ul");
    } else if (name !== shownName) { // an untouched name keeps its translations
      card.data("sortName", name).find(".folder_title").text(name);
    }
    card.attr({
      "data-placement": modal.find('input[name="edit-placement"]:checked').val(),
      "data-location": modal.find('input[name="edit-location"]:checked').val()
    });
    card.find(".status-switch input").prop("checked", radio("edit-status", "Enabled").prop("checked"));
    saveGroup(card);
    updateDisabledGroups();
    updateLiveBadges();
    $(".sort-select select").trigger("change");
    clearSearch();
    updateSelection();
    $(document).trigger("groupedited", [card]);
    closeFormModal(modal, opener);
    if (creating) card[0].scrollIntoView({ block: "nearest" });
    $(".toast-notif__edited .toast-text").text(creating ? "Banner group successfully created." : "Banner group successfully updated.");
    translatePage();
    $(".toast-notif__edited").show().delay(5000).fadeOut();
  });
});
// End Create and Edit group popup
