/* Opens a maker page half finished: /de/willst-du-mein-valentin-sein/#idea=dog
   Load it right after link.js, before the page's own script. */
(function () {
  'use strict';
  var m = /^#idea=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  var SETS = {"dog":{"theme":"peach","no":"shrink","f-q":"Willst du mein Valentin sein? Ich zahle in Socken.","f-from":"Keks (der Hund)","f-yes":"Bester Mensch der Welt. So, und wann gibt’s Futter?","f-plan":"Eine sehr lange Gassirunde"},"date":{"theme":"peach","no":"plain","f-q":"Hast du Lust auf ein Date mit mir?","f-plan":"Kaffee am Samstag?"},"number":{"f-type":"30","scene":"sea"},"friends":{"theme":"berry","no":"shrink","f-q":"Feiern wir Valentinstag unter Freundinnen?"},"prom":{"theme":"night","no":"shrink","f-q":"Gehst du mit mir zum Abiball?"},"witness":{"theme":"rose","no":"plain","f-q":"Willst du meine Trauzeugin sein?","f-yes":"Ohne dich würde ich das nicht schaffen."},"dinner":{"emoji":"7","color":"gold","pattern":"stars","f-m":"Heute Abend lade ich dich ein!"},"baby":{"emoji":"1","color":"rose","pattern":"dots","f-t":"Wir haben Neuigkeiten","f-m":"Wir bekommen ein Baby!"},"godmother":{"emoji":"2","color":"silver","pattern":"dots","f-t":"Wir haben eine Frage an dich","f-m":"Möchtest du Patentante werden?"},"trip":{"emoji":"3","color":"teal","pattern":"stripes","f-t":"Halt dir das Wochenende frei","f-m":"Pack deine Tasche. Wir fahren ans Meer!"},"resto":{"emoji":"6","color":"night","pattern":"stars","f-t":"Alles Gute zum Geburtstag!","f-m":"Ein Geburtstagsessen. Du suchst das Restaurant aus."}};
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
