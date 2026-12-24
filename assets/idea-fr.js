/* Opens a maker page half finished: /fr/veux-tu-etre-ma-valentine/#idea=dog
   Load it right after link.js, before the page's own script. */
(function () {
  'use strict';
  var m = /^#idea=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  var SETS = {"dog":{"theme":"peach","no":"shrink","f-q":"Veux-tu être ma Valentine ? Je paie en chaussettes.","f-from":"Biscuit (le chien)","f-yes":"Mon humain préféré, c’est toi. Bon, et ma gamelle ?","f-plan":"Une très longue balade"},"date":{"theme":"peach","no":"plain","f-q":"Ça te dirait, un premier rendez-vous ?","f-plan":"Un café samedi ?"},"number":{"f-type":"30","scene":"sea"},"friends":{"theme":"berry","no":"shrink","f-q":"On fête la Saint-Valentin entre copines ?"},"prom":{"theme":"night","no":"shrink","f-q":"On va au bal de promo ensemble ?"},"witness":{"theme":"rose","no":"plain","f-q":"Veux-tu être ma témoin ?","f-yes":"Je ne pourrais pas faire ça sans toi."},"dinner":{"emoji":"7","color":"gold","pattern":"stars","f-m":"Ce soir, c’est moi qui invite !"},"baby":{"emoji":"1","color":"rose","pattern":"dots","f-t":"On a une grande nouvelle","f-m":"On va avoir un bébé !"},"godmother":{"emoji":"2","color":"silver","pattern":"dots","f-t":"On a une question pour toi","f-m":"Veux-tu être la marraine de notre bébé ?"},"trip":{"emoji":"3","color":"teal","pattern":"stripes","f-t":"Libère ton week-end","f-m":"Fais ta valise. On part à la mer !"},"resto":{"emoji":"6","color":"night","pattern":"stars","f-t":"Joyeux anniversaire !","f-m":"Un resto pour ton anniversaire. C’est toi qui choisis."}};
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
