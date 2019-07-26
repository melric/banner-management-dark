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

// Select All checkbox / Indeterminate
$(function() {
  
  var masterCheck = $("#parent");
  var listCheckItems = $(".child");
  var boxHolder = $(".bannergroup-holder > ul > li");

  masterCheck.on("click", function() { 
    var isMasterChecked = $(this).is(":checked");
    listCheckItems.prop("checked", isMasterChecked);
    getSelectedItems();
  });

  listCheckItems.on("change", function() {    
    var totalItems = listCheckItems.length;    
    var checkedItems = listCheckItems.filter(":checked").length;
  
  if (totalItems == checkedItems) { 
    masterCheck.prop("indeterminate", false);
    masterCheck.prop("checked", true);
    $('.action-holder').fadeIn(100);
  }
   
  else if (checkedItems > 0 && checkedItems < totalItems) { 
    masterCheck.prop("indeterminate", true);
    $('.checkbox-hidden').show();
    $(boxHolder).unbind("mouseenter mouseleave");
    $('.action-holder').fadeIn(100);
  }
   
  else { 
    masterCheck.prop("indeterminate", false);
    masterCheck.prop("checked", false);
    $('.action-holder').fadeOut(100);
    
  }
    getSelectedItems();
  });

  // Diable #parent when delete all checkbox
  // $(".btn-delete").on("click", function(){
  //   $(".child:checkbox").each(function() {
  //       if ($(this).is(":checked")) {
  //         $('#parent').prop( "disabled", true);
  //       } 
  //   });
  // });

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

// Show all checkbox
$(function(){

  var boxHolder = $(".bannergroup-holder > ul > li");

  $('#parent').change(function(){
    if($(this).prop("checked")) {
      $('.checkbox-hidden').show();
      $('.action-holder').fadeIn(100);
    } else {
      $('.checkbox-hidden').hide();
      $(boxHolder).bind("hover");
      $('.action-holder').fadeOut(100);
    }
  });

  $(boxHolder).hover(function() { 
    $(this).find('.checkbox-hidden').show();
  }, function() { 
    $(this).find('.checkbox-hidden').hide();
  });

});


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
          $("#parent").prop("indeterminate", false);
          $("#parent").prop("checked", false);
          $('.child:checked').parent().parent().remove();
          $('.modal__delete--group').hide();
          $('.modal__delete--images').hide();
          $('body').css({'overflow': 'auto'});
          $('.action-holder').fadeOut(100);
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
          $("#parent").prop("indeterminate", false);
          $("#parent").prop("checked", false);
          $('.child:checked').parent().parent().remove();
          $('.modal__delete--group').hide();
          $('.modal__delete--images').hide();
          $('body').css({'overflow': 'auto'});
          $('.action-holder').fadeOut(100);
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




