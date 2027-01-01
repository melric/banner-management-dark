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
      sortDate: Date.parse($(this).find(".folder__date").text().split("~")[0]) || 0,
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
  var items = $(".child");
  var total = items.length;
  var checked = items.filter(":checked").length;

  $("#parent").prop({
    checked: total > 0 && checked === total,
    indeterminate: checked > 0 && checked < total
  });
  $(".bannergroup-holder").toggleClass("has-selection", checked > 0);

  if (checked > 0) {
    $(".action-holder").stop(true, true).fadeIn(100);
  } else {
    $(".action-holder").stop(true, true).fadeOut(100);
  }
}

$(function() {
  $("#parent").on("change", function() {
    $(".child").prop("checked", this.checked);
    updateSelection();
  });
  $(".bannergroup-holder").on("change", ".child", updateSelection);
  updateSelection(); // browsers can restore ticked boxes on reload
});
// End Select All checkbox / Indeterminate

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
          $('.child:checked').parent().parent().remove();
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
          $('.child:checked').parent().parent().remove();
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

// Information panel: shows the group under the pointer (banner groups page)
$(function() {
  var list = $(".bannergroup-holder > ul");
  var panel = $(".info-content");
  if (!panel.find("[data-info]").length) return;

  function setInfo(name, value) {
    panel.find('[data-info="' + name + '"]').removeAttr("data-date-en").text(value);
  }

  function showGroup(card) {
    list.children().removeClass("is-active");
    card.addClass("is-active");
    var found = card.length > 0;
    setInfo("name", found ? card.find(".folder_title").text() : "-");
    setInfo("date", found ? card.find(".folder__date").attr("data-date-en") || card.find(".folder__date").text() : "-");
    ["widget", "size", "count", "location"].forEach(function(name) {
      setInfo(name, found ? card.attr("data-" + name) : "-");
    });
    setInfo("status", !found ? "-" : card.find(".status-switch input").prop("checked") ? "Enable" : "Disabled");
    translatePage();
  }

  // The last group stays shown after the pointer leaves, so Preview can still be reached
  list.on("mouseenter focusin click", "> li", function() {
    if (!$(this).hasClass("is-active")) showGroup($(this));
  });
  list.on("change", ".status-switch input", function() {
    showGroup($(this).closest("li"));
  });
  $(".btn-delete__group").on("click", function() {
    if (!list.children(".is-active").length) showGroup(list.children().first());
  });
  showGroup(list.children().first());
});
// End Information panel
