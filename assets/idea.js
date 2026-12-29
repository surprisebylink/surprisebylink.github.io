/* Opens a maker page half finished: /digital-scratch-card/#idea=dinner
   Load it right after link.js, before the page's own script. */
(function () {
  'use strict';
  var m = /^#idea=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  var SETS = {"paper-cut-doves":{"f-m":"Be my Valentine","cut":"dove","paper":"rose"},"rain-bouquet":{"mix":"love","paper":"blush","f-m":"I would pick you again every time"},"from-the-dog":{"f-q":"Will you be my Valentine? I can pay in socks.","f-from":"Biscuit (the dog)","theme":"peach","no":"shrink","f-yes":"Best human. Now, about dinner.","f-plan":"A very long walk"},"gender-scratch":{"how":"scratch"},"marry-me":{"f-type":"MARRY ME","scene":"sea","f-note":"Now turn around."},"dinner":{"f-m":"Dinner is on me tonight!","emoji":"7","color":"gold","pattern":"stars"},"soulmate-pizza":{"f-t":"Your one true love is...","f-m":"Pizza. It was always pizza.","emoji":"7","color":"rose","pattern":"dots"},"prom":{"f-q":"Will you go to prom with me?","theme":"night","no":"shrink"},"be-mine":{"f-type":"BE MINE","scene":"snow"},"balloon-pop":{"how":"balloon"},"galentine":{"f-q":"Be my Galentine?","theme":"berry","no":"shrink"},"trip":{"f-t":"Clear your weekend","f-m":"Pack a bag. We are going to the sea!","emoji":"3","color":"teal","pattern":"stripes"},"miss-you":{"f-type":"MISS YOU","scene":"sky","f-note":"Come home soon."},"first-date":{"f-q":"Will you go on a date with me?","theme":"peach","no":"plain","f-plan":"Coffee on Saturday?"},"baby-news":{"f-t":"We have some news","f-m":"We are having a baby!","emoji":"1","color":"rose","pattern":"dots"},"big-birthday":{"f-type":"30","scene":"sea"},"bridesmaid":{"f-q":"Will you be my bridesmaid?","theme":"rose","no":"plain","f-yes":"I could not do this without you."},"countdown":{"how":"count"},"birthday-dinner":{"f-t":"Happy birthday!","f-m":"One birthday dinner. You pick the place.","emoji":"6","color":"night","pattern":"stars"},"thank-you":{"f-t":"You saved my week","f-m":"Thank you! Next coffee is on me.","emoji":"8","color":"silver","pattern":"plain"}};
  var set = Object.prototype.hasOwnProperty.call(SETS, m[1]) && SETS[m[1]];
  /* The page script must not take this for a broken surprise link. */
  history.replaceState(null, '', location.pathname + location.search);
  if (!set) return;
  document.addEventListener('DOMContentLoaded', function () {
    Object.keys(set).forEach(function (k) {
      var e = document.getElementById(k);
      if (e) { e.value = set[k]; e.dispatchEvent(new Event('input', { bubbles: true })); return; }
      e = document.querySelector('input[type=radio][name="' + k + '"][value="' + set[k] + '"]');
      if (e && !e.checked) e.click();
    });
  });
})();
