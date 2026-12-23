/* The birthday tune as four lines of stars to tap. Sound and notes come from tune.js. */
(function () {
  'use strict';
  var T = window.Tune, box = document.getElementById('stave');
  if (!T || !box) return;
  var NAMES = ['C', 'C sharp', 'D', 'D sharp', 'E', 'F', 'F sharp', 'G', 'G sharp', 'A', 'A sharp', 'B'];
  var STAR = '<svg viewBox="-2 -2 52 52" aria-hidden="true"><path d="M24 2l6.500 14.200 15.500 1.700-11.600 10.400 3.300 15.300L24 35.800 10.300 43.600l3.300-15.300L2 17.900l15.500-1.700z"/></svg>';
  function hit(b) {
    T.wake(); T.star(+b.dataset.i, 1, true);
    b.classList.add('on'); setTimeout(function () { b.classList.remove('on'); }, 110);
  }
  [[0, 6], [6, 12], [12, 19], [19, 25]].forEach(function (part) {
    var line = document.createElement('div'), from = T.score.at[part[0]], to = T.score.at[part[1] - 1];
    for (var i = part[0]; i < part[1]; i++) {
      var b = document.createElement('button'), n = T.notes[i];
      b.type = 'button'; b.dataset.i = i; b.innerHTML = STAR;
      b.setAttribute('aria-label', NAMES[(n + 12) % 12]);
      b.style.cssText = 'left:' + (6 + 88 * (T.score.at[i] - from) / (to - from)).toFixed(1) + '%;top:' + (86 - (n + 5) / 12 * 72).toFixed(1) + '%;--n:' + T.score.color[i];
      line.appendChild(b);
    }
    box.appendChild(line);
  });
  /* Slide across the stars to play them in a row. */
  var last = null;
  box.addEventListener('pointerdown', function (e) { var b = e.target.closest('button'); if (b) { last = b; hit(b); } });
  box.addEventListener('pointermove', function (e) {
    if (!e.buttons) { last = null; return; }
    var u = document.elementFromPoint(e.clientX, e.clientY), b = u && u.closest('#stave button');
    if (b && b !== last) hit(b);
    last = b;
  });
  box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && e.detail === 0) hit(b); });
})();
