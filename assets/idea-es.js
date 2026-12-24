/* Opens a maker page half finished: /es/quieres-ser-mi-san-valentin/#idea=dog
   Load it right after link.js, before the page's own script. */
(function () {
  'use strict';
  var m = /^#idea=([\w-]+)$/.exec(location.hash);
  if (!m) return;
  var SETS = {"dog":{"theme":"peach","no":"shrink","f-q":"¿Quieres ser mi San Valentín? Pago con calcetines.","f-from":"Toby (el perro)","f-yes":"Mi humano favorito eres tú. Bueno, ¿y mi cena?","f-plan":"Un paseo larguísimo"},"date":{"theme":"peach","no":"plain","f-q":"¿Te gustaría tener una cita conmigo?","f-plan":"¿Un café el sábado?"},"number":{"f-type":"30","scene":"sea"},"friends":{"theme":"berry","no":"shrink","f-q":"¿Celebramos San Valentín entre amigas?"},"prom":{"theme":"night","no":"shrink","f-q":"¿Vienes conmigo a la graduación?"},"witness":{"theme":"rose","no":"plain","f-q":"¿Quieres ser mi dama de honor?","f-yes":"No podría hacerlo sin ti."}};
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
