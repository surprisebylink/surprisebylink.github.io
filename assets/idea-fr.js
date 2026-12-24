/* Opens a maker page half finished: /fr/veux-tu-etre-ma-valentine/#idea=dog
   Load it right after link.js, before the page's own script. */
(function () {
  'use strict';
  var m = /^#idea=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  var SETS = {"dog":{"theme":"peach","no":"shrink","f-q":"Veux-tu être ma Valentine ? Je paie en chaussettes.","f-from":"Biscuit (le chien)","f-yes":"Mon humain préféré, c’est toi. Bon, et ma gamelle ?","f-plan":"Une très longue balade"},"date":{"theme":"peach","no":"plain","f-q":"Ça te dirait, un premier rendez-vous ?","f-plan":"Un café samedi ?"},"number":{"f-type":"30","scene":"sea"},"friends":{"theme":"berry","no":"shrink","f-q":"On fête la Saint-Valentin entre copines ?"},"prom":{"theme":"night","no":"shrink","f-q":"On va au bal de promo ensemble ?"},"witness":{"theme":"rose","no":"plain","f-q":"Veux-tu être ma témoin ?","f-yes":"Je ne pourrais pas faire ça sans toi."}};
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
