/* Home page: a pile of hearts, balloons and stars to push around, and a real piece of foil to scratch. */
(function () {
  'use strict';
  var M = window.Motion, stage = document.getElementById('stage'), title = document.querySelector('.hero h1'), run = M.sequence();
  M.setLine(title, title.textContent);
  run.line(title, 60);

  M.stage(stage, {
    shapes: ['heart', 'balloon', 'star'], drift: [0, 0], max: [34, 72], size: 1.15,
    colors: { heart: ['#ff5269', '#ffb8c4', '#fff0f2', '#a50f25'], balloon: ['#ff8fab', '#ffd23f', '#ffffff'], star: ['#ffd23f', '#ffffff'] }
  }, function (layer) { layer.pour.apply(null, M.middle(stage)); });

  var tile = document.querySelector('.t-scr'), bits = M.bits(tile);
  window.SurpriseScratch.create(document.getElementById('foil'), {
    paint: window.SurpriseScratch.cover({ color: 'silver', pattern: 'plain', label: 'Scratch me' }),
    onScratch: function (x, y) { bits.emit(x, y, { count: 2, colors: window.SurpriseScratch.tones('silver'), speed: 140, up: 60, size: 7, life: 1.2 }); },
    onReveal: function () { var c = M.middle(document.getElementById('foil')); bits.emit(c[0], c[1], { count: 50, colors: ['#ffd23f', '#ffffff', '#9dbbff'], speed: 560, up: 160, size: 11, life: 1.6 }); }
  });
})();
