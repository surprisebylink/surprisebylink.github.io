/* Small motion helpers shared by both sites. No network calls apart from loading the 3D file next to this one.
   window.Motion = { reduce, SPRING, GLIDE, stage(), sequence(), setLine(), bits() } */
(function () {
  'use strict';

  var here = document.currentScript.src.replace(/[^/]*$/, '');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SPRING = 'cubic-bezier(.2, 1.35, .35, 1)';
  var GLIDE = 'cubic-bezier(.16, 1, .3, 1)';

  /* Loads the 3D layer once the page is ready. It is extra: every page works without it. */
  function stage(el, options, ready) {
    if (reduce || !window.WebGLRenderingContext || !el) return;
    function go() {
      var s = document.createElement('script');
      s.src = here + 'party3d.min.js';
      s.onload = function () {
        var layer;
        try { if (window.StageArea && !options.area) options.area = window.StageArea; layer = window.Party3D.createStage(el, options); } catch (e) { return; }
        el.classList.add('has-3d');
        ready(layer);
      };
      document.head.appendChild(s);
    }
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }

  /* Timers and animations that one call can stop together. */
  function sequence() {
    var timers = [], moves = [];
    var me = {
      later: function (ms, fn) { if (ms <= 0) fn(); else timers.push(setTimeout(fn, ms)); },
      move: function (el, frames, options) { var a = el.animate(frames, options); moves.push(a); return a; },
      stop: function () {
        timers.forEach(clearTimeout);
        moves.forEach(function (a) { a.cancel(); });
        timers = []; moves = [];
      },
      line: function (el, delay) {
        if (reduce) return delay;
        var chars = el.querySelectorAll('.word > span');
        var gap = Math.min(34, 700 / Math.max(1, chars.length));
        chars.forEach(function (s, i) {
          me.move(s, [
            { transform: 'translateY(.9em) rotate(14deg) scale(.6)', opacity: 0 },
            { opacity: 1, offset: .35 },
            { transform: 'none', opacity: 1 }
          ], { duration: 620, delay: delay + i * gap, easing: SPRING, fill: 'backwards' });
        });
        return delay + chars.length * gap;
      },
      rest: function (els, delay) {
        if (reduce) return;
        els.forEach(function (el, i) {
          if (!el || el.hidden || !el.textContent) return;
          me.move(el, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
            { duration: 500, delay: delay + i * 80, easing: GLIDE, fill: 'backwards' });
        });
      },
      /* A color spreads over the stage from one point; done() runs when it is covered. */
      flood: function (box, cover, at, background, ms, done) {
        if (reduce) { done(); return; }
        var b = box.getBoundingClientRect();
        var x = at[0] - b.left, y = at[1] - b.top;
        var far = Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y));
        cover.style.background = background;
        var a = me.move(cover, [
          { clipPath: 'circle(10px at ' + x + 'px ' + y + 'px)', visibility: 'visible' },
          { clipPath: 'circle(' + Math.ceil(far) + 'px at ' + x + 'px ' + y + 'px)', visibility: 'visible' }
        ], { duration: ms, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'forwards' });
        me.later(ms, function () { done(); a.cancel(); });
      }
    };
    return me;
  }

  /* Letters become separate boxes. Screen readers get the plain sentence. */
  function setLine(el, text) {
    el.textContent = '';
    var plain = document.createElement('span');
    plain.className = 'sr';
    plain.textContent = text;
    el.appendChild(plain);
    var line = document.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach(function (word, i) {
      if (i) line.appendChild(document.createTextNode(' '));
      var w = document.createElement('span');
      w.className = 'word';
      Array.from(word).forEach(function (ch) {
        var s = document.createElement('span');
        s.textContent = ch;
        w.appendChild(s);
      });
      line.appendChild(w);
    });
    el.appendChild(line);
  }

  function middle(el) {
    var b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  }

  /* A light 2D particle layer over a stage: foil flakes, balloon scraps, fairy dust.
     It draws only while something is in the air. */
  function bits(box) {
    if (reduce) return { emit: function () {}, clear: function () {} };
    var canvas = document.createElement('canvas');
    canvas.className = 'bits no-print';
    canvas.setAttribute('aria-hidden', 'true');
    box.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var list = [], raf = 0, last = 0, w = 0, h = 0;

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (w === box.clientWidth && h === box.clientHeight) return;
      w = box.clientWidth; h = box.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function frame(now) {
      var dt = Math.min((now - last) / 1000 || .016, .04);
      last = now;
      ctx.clearRect(0, 0, w, h);
      list = list.filter(function (p) { return (p.age += dt) < p.life && p.y < h + 30; });
      list.forEach(function (p) {
        p.vy += p.gravity * dt;
        p.vx *= Math.exp(-p.drag * dt); p.vy *= Math.exp(-p.drag * dt);
        p.x += p.vx * dt; p.y += p.vy * dt; p.turn += p.spin * dt;
        var left = 1 - p.age / p.life;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.turn);
        ctx.fillStyle = p.color;
        if (p.spark) {
          /* A four-point glint that twinkles as it fades. */
          var r = p.size * left * (.7 + .3 * Math.sin(p.age * 18 + p.spin));
          ctx.beginPath();
          for (var i = 0; i < 8; i++) {
            var a = i * Math.PI / 4, d = i % 2 ? r * .28 : r;
            ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d);
          }
          ctx.fill();
        } else {
          ctx.globalAlpha = Math.min(1, left * 3);
          ctx.scale(1, Math.cos(p.age * 9 + p.spin));
          ctx.fillRect(-p.size / 2, -p.size * p.ratio / 2, p.size, p.size * p.ratio);
        }
        ctx.restore();
      });
      if (list.length) raf = requestAnimationFrame(frame);
      else { raf = 0; ctx.clearRect(0, 0, w, h); }
    }

    return {
      /* o: count, colors, speed, up, size, gravity, drag, life, spark */
      emit: function (clientX, clientY, o) {
        size();
        var b = box.getBoundingClientRect();
        for (var i = 0; i < o.count && list.length < 420; i++) {
          var a = Math.random() * Math.PI * 2, v = (o.speed || 200) * (.25 + Math.random() * .75);
          list.push({
            x: clientX - b.left, y: clientY - b.top, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0),
            size: (o.size || 9) * (.5 + Math.random()), ratio: .5 + Math.random() * .8,
            color: o.colors[Math.floor(Math.random() * o.colors.length)], gravity: o.gravity == null ? 900 : o.gravity, drag: o.drag || .8,
            life: (o.life || 1.6) * (.6 + Math.random() * .6), age: 0, turn: Math.random() * 6, spin: -8 + Math.random() * 16, spark: !!o.spark
          });
        }
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      },
      clear: function () { list = []; }
    };
  }

  window.Motion = { reduce: reduce, SPRING: SPRING, GLIDE: GLIDE, stage: stage, sequence: sequence, setLine: setLine, middle: middle, bits: bits };
})();
