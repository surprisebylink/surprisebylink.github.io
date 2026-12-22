/* A short burst of paper confetti inside one element. Shared by the link pages.
   SurpriseConfetti(container, ['#f00', '#0f0']) draws on a canvas laid over the container
   and removes it when the burst is over. Does nothing when the visitor asked for reduced motion. */
(function () {
  'use strict';

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function clear(container) {
    var old = container.querySelectorAll('canvas.confetti-layer');
    for (var i = 0; i < old.length; i++) {
      old[i].dataset.stop = '1';
      if (old[i].parentNode) old[i].parentNode.removeChild(old[i]);
    }
  }

  function burst(container, colors, opts) {
    clear(container);
    if (reduceMotion || !container) return;
    opts = opts || {};
    colors = colors && colors.length ? colors : ['#d6336c', '#f2b01e', '#5b3cc4', '#2fa58f'];
    var count = opts.count || 110;
    var life = opts.duration || 3800;

    var box = container.getBoundingClientRect();
    var w = Math.round(box.width), h = Math.round(box.height);
    if (!w || !h) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    var canvas = document.createElement('canvas');
    canvas.className = 'confetti-layer';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:5';
    container.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    var bits = [];
    for (var i = 0; i < count; i++) {
      bits.push({
        x: Math.random() * w,
        y: -20 - Math.random() * h * 0.6,
        vx: -1.2 + Math.random() * 2.4,
        vy: 1.6 + Math.random() * 2.8,
        w: 6 + Math.random() * 6,
        h: 8 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        spin: -0.2 + Math.random() * 0.4,
        sway: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      });
    }

    var start = null;
    function frame(t) {
      if (canvas.dataset.stop) return;
      if (start === null) start = t;
      var age = t - start;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = age > life - 700 ? Math.max(0, (life - age) / 700) : 1;
      for (var i = 0; i < bits.length; i++) {
        var b = bits[i];
        b.sway += 0.05;
        b.x += b.vx + Math.sin(b.sway) * 0.8;
        b.y += b.vy;
        b.rot += b.spin;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillStyle = b.color;
        ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h * Math.abs(Math.cos(b.sway)) + 1);
        ctx.restore();
      }
      if (age < life) window.requestAnimationFrame(frame);
      else if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }
    window.requestAnimationFrame(frame);
  }

  burst.clear = clear;
  window.SurpriseConfetti = burst;
})();
