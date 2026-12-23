/* The shapes behind the words. They keep to the free corner and jump when touched. */
(function () {
  'use strict';
  var box = document.getElementById('poster'), M = window.Motion;
  if (!box || !M || (document.body.classList.contains('w-contact') && window.innerWidth <= 900)) return;
  var kinds = box.dataset.shapes.split(','), given = box.dataset.colors && box.dataset.colors.split(',');
  var C = { heart: ['#ffffff', '#ff8fa3'], balloon: ['#ffd23f', '#ff8fa3', '#ffffff'], tooth: ['#ffffff', '#f3f7ff'], star: ['#ffd23f', '#ffffff', '#7a5bd6'], coin: ['#ffc62e', '#ffb01f'], egg: ['#ff7fa8', '#4fc3f7', '#ffffff', '#b48cff', '#ff9a4d'] };
  var colors = {}; kinds.forEach(function (k) { colors[k] = given || C[k]; });
  function area() { var w = box.clientWidth, h = box.clientHeight; return w <= 900 ? [0, 60, w, h * .42] : [w * .52, 60, w, h * .66]; }
  if (document.body.classList.contains('w-contact')) area = function () { var w = box.clientWidth, h = box.clientHeight; return w <= 900 ? [0, 60, w, h * .3] : [w * .4, 50, w, h]; };
  M.stage(box, { shapes: kinds, colors: colors, drift: [10, 18], max: [14, 26], size: 1.35, area: area }, function (l) {
    l.drift();
    box.addEventListener('pointerdown', function (e) { if (!e.target.closest('a, input, textarea, button, label')) l.poke(e.clientX, e.clientY, 14); });
  });
})();
