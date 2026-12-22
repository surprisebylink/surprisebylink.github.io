/* Shared scratch-off layer for every page that hides something under a cover.

   Markup the page provides:
     <div class="scratch-box">
       <div> ...what is hidden... </div>
       <canvas></canvas>
     </div>

   Use:
     var pad = SurpriseScratch.create(canvas, {
       paint: SurpriseScratch.cover({ color: 'gold', pattern: 'stars', label: 'Scratch here' }),
       threshold: 0.55,                       // share of the cover that must be cleared
       onReveal: function (info) { ... },     // info.byButton is true when reveal() was called
       onScratch: function (x, y, color) { }  // page coordinates, for flakes
     });
     pad.reveal();   // for a keyboard / screen reader button
     pad.reset();    // cover it again
     pad.refresh();  // call after the box becomes visible or changes size
     pad.setPaint(fn);
     pad.light(0.3); // move the reflection: 0 is the left edge, 1 the right edge

   The cover is only a drawing in this browser. Nothing is sent anywhere. */
(function () {
  'use strict';

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var COLORS = {
    silver: { a: '#eef0f3', b: '#b9bfc8', c: '#8d95a2', ink: '#333a47' },
    gold:   { a: '#fff0b8', b: '#e9bd4b', c: '#b98717', ink: '#4a3300' },
    rose:   { a: '#ffd3e1', b: '#ef7fa6', c: '#c9457a', ink: '#4f0f2b' },
    teal:   { a: '#c9f3ee', b: '#4fbfb3', c: '#1f8c82', ink: '#06342f' },
    night:  { a: '#5a5391', b: '#2f2860', c: '#17122f', ink: '#f4efff' }
  };
  var PATTERNS = ['plain', 'dots', 'stripes', 'stars'];

  function star(ctx, cx, cy, r) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 ? r * 0.45 : r;
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
  }

  /* Returns a paint function for create(). */
  function cover(o) {
    o = o || {};
    var col = COLORS[o.color] || COLORS.silver;
    var pattern = PATTERNS.indexOf(o.pattern) >= 0 ? o.pattern : 'plain';
    var label = o.label == null ? 'Scratch here' : String(o.label);

    return function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, col.a);
      g.addColorStop(0.45, col.b);
      g.addColorStop(0.7, col.a);
      g.addColorStop(1, col.c);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = col.ink;
      ctx.strokeStyle = col.ink;
      var x, y, row;
      if (pattern === 'dots') {
        for (y = 12, row = 0; y < h + 12; y += 22, row++) {
          for (x = row % 2 ? 23 : 12; x < w + 12; x += 22) {
            ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (pattern === 'stripes') {
        ctx.lineWidth = 7;
        for (x = -h; x < w + h; x += 24) {
          ctx.beginPath(); ctx.moveTo(x, h); ctx.lineTo(x + h, 0); ctx.stroke();
        }
      } else if (pattern === 'stars') {
        for (y = 18, row = 0; y < h + 18; y += 36, row++) {
          for (x = row % 2 ? 38 : 18; x < w + 18; x += 40) star(ctx, x, y, 7);
        }
      }
      ctx.restore();

      if (label) {
        var size = Math.max(14, Math.min(24, Math.round(w / 11)));
        ctx.font = '700 ' + size + 'px "Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        while (size > 11 && ctx.measureText(label).width > w - 48) {
          size--;
          ctx.font = '700 ' + size + 'px "Bricolage Grotesque", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        }
        var tw = ctx.measureText(label).width;
        var bw = tw + 28, bh = size + 18;
        ctx.fillStyle = col.a;
        ctx.globalAlpha = 0.86;
        roundRect(ctx, (w - bw) / 2, (h - bh) / 2, bw, bh, bh / 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = col.ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, w / 2, h / 2 + 1);
      }
    };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function create(canvas, opts) {
    opts = opts || {};
    var threshold = typeof opts.threshold === 'number' ? opts.threshold : 0.55;
    var view = canvas.getContext('2d');
    /* The foil and the part already rubbed away are kept apart, so the reflection can be redrawn at any time. */
    var foil = document.createElement('canvas'), mask = document.createElement('canvas');
    var ctx = foil.getContext('2d'), cut = mask.getContext('2d');
    var light = -0.5, queued = false, touched = false, sweepRaf = 0, sweepTimer = 0;
    var box = canvas.parentNode;
    var w = 0, h = 0, dpr = 1;
    var brush = 24, cell = 12, cols = 0, rows = 0, grid = null, marked = 0;
    var done = false, drawing = false, last = null;

    /* The layout the module depends on is set here, so pages only style the looks. */
    if (window.getComputedStyle(box).position === 'static') box.style.position = 'relative';
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';          /* a finger on the cover scratches, it does not scroll */
    canvas.style.userSelect = 'none';
    canvas.style.webkitUserSelect = 'none';
    canvas.style.cursor = 'grab';
    canvas.setAttribute('aria-hidden', 'true');

    function paintCover() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, w, h);
      if (!done) (opts.paint || cover())(ctx, w, h);
      cut.setTransform(1, 0, 0, 1, 0, 0);
      cut.globalCompositeOperation = 'source-over';
      cut.fillStyle = '#000';
      cut.fillRect(0, 0, mask.width, mask.height);
      brush = opts.brush || Math.max(18, Math.min(32, Math.round(Math.min(w, h) * 0.12)));
      cell = Math.max(6, Math.round(brush / 2));
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      grid = new Uint8Array(cols * rows);
      marked = 0;
      draw();
      box.classList.add('scratch-ready');
    }

    function draw() {
      queued = false;
      var W = canvas.width, H = canvas.height, i;
      view.globalCompositeOperation = 'source-over';
      view.clearRect(0, 0, W, H);
      view.drawImage(foil, 0, 0);
      /* A rainbow band with a white glint in the middle, like holographic foil. */
      var x = light * (W + H) - H / 2, r = (W + H) * 0.3;
      var band = view.createLinearGradient(x - r, 0, x + r, r * 0.7);
      for (i = 0; i <= 8; i++) band.addColorStop(i / 8, 'hsla(' + (i * 45 + light * 160) + ',100%,62%,' + (Math.sin(i / 8 * Math.PI) * 0.75).toFixed(3) + ')');
      view.globalCompositeOperation = 'overlay';
      view.fillStyle = band;
      view.fillRect(0, 0, W, H);
      var glint = view.createLinearGradient(x - r * 0.28, 0, x + r * 0.28, r * 0.2);
      glint.addColorStop(0, 'rgba(255,255,255,0)');
      glint.addColorStop(0.5, 'rgba(255,255,255,.62)');
      glint.addColorStop(1, 'rgba(255,255,255,0)');
      view.globalCompositeOperation = 'screen';
      view.fillStyle = glint;
      view.fillRect(0, 0, W, H);
      view.globalCompositeOperation = 'destination-in';
      view.drawImage(mask, 0, 0);
    }
    function queue() { if (!queued) { queued = true; window.requestAnimationFrame(draw); } }

    /* Until somebody touches the foil, a reflection passes over it now and then. */
    function sweep() {
      clearTimeout(sweepTimer);
      window.cancelAnimationFrame(sweepRaf);
      if (reduceMotion || touched || done) return;
      sweepTimer = setTimeout(function () {
        if (!canvas.offsetParent || document.hidden) { sweep(); return; }
        var start = null;
        sweepRaf = window.requestAnimationFrame(function step(t) {
          if (touched || done) return;
          if (start === null) start = t;
          var p = Math.min(1, (t - start) / 1500);
          light = -0.5 + p * 2;
          draw();
          if (p < 1) sweepRaf = window.requestAnimationFrame(step); else sweep();
        });
      }, 1100);
    }

    function refresh(force) {
      /* Layout size, not the size on screen: the card may be tilted or flying in right now. */
      var nw = canvas.offsetWidth, nh = canvas.offsetHeight;
      if (!nw || !nh) return;                    /* hidden right now; try again when shown */
      if (!force && nw === w && nh === h) return;
      w = nw; h = nh;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      foil.width = mask.width = canvas.width;
      foil.height = mask.height = canvas.height;
      paintCover();
    }

    function point(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * w / r.width, y: (e.clientY - r.top) * h / r.height };
    }

    function markAt(px, py) {
      var c0 = Math.max(0, Math.floor((px - brush) / cell));
      var c1 = Math.min(cols - 1, Math.floor((px + brush) / cell));
      var r0 = Math.max(0, Math.floor((py - brush) / cell));
      var r1 = Math.min(rows - 1, Math.floor((py + brush) / cell));
      for (var r = r0; r <= r1; r++) {
        for (var c = c0; c <= c1; c++) {
          var i = r * cols + c;
          if (grid[i]) continue;
          var dx = (c + 0.5) * cell - px, dy = (r + 0.5) * cell - py;
          if (dx * dx + dy * dy <= brush * brush) { grid[i] = 1; marked++; }
        }
      }
    }

    function scratch(a, b) {
      cut.setTransform(dpr, 0, 0, dpr, 0, 0);
      cut.globalCompositeOperation = 'destination-out';
      cut.lineWidth = brush * 2;
      cut.lineCap = 'round';
      cut.lineJoin = 'round';
      cut.beginPath();
      cut.moveTo(a.x, a.y);
      cut.lineTo(b.x + 0.01, b.y);
      cut.stroke();

      queue();

      var dist = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
      var steps = Math.max(1, Math.ceil(dist / cell));
      for (var i = 0; i <= steps; i++) markAt(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps);

      var share = grid.length ? marked / grid.length : 0;
      if (opts.onProgress) opts.onProgress(share);
      if (share >= threshold) finish(false);
    }

    function finish(byButton) {
      if (done) return;
      done = true;
      drawing = false;
      canvas.style.pointerEvents = 'none';
      canvas.style.transition = reduceMotion ? 'none' : 'opacity .45s ease';
      canvas.style.opacity = '0';
      box.classList.add('scratch-done');
      if (opts.onReveal) opts.onReveal({ byButton: !!byButton });
    }

    function reset() {
      done = false;
      drawing = false;
      last = null;
      canvas.style.transition = 'none';
      canvas.style.opacity = '1';
      touched = false;
      sweep();
      canvas.style.pointerEvents = '';
      box.classList.remove('scratch-done');
      refresh(true);
    }

    canvas.addEventListener('pointerdown', function (e) {
      if (done || (e.pointerType === 'mouse' && e.button !== 0)) return;
      e.preventDefault();
      refresh(false);
      touched = true;
      drawing = true;
      canvas.style.cursor = 'grabbing';
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not fatal */ }
      last = point(e);
      scratch(last, last);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drawing || done) return;
      e.preventDefault();
      var p = point(e);
      scratch(last, p);
      if (opts.onScratch) opts.onScratch(e.clientX, e.clientY);
      last = p;
    });
    function stop() { drawing = false; last = null; canvas.style.cursor = 'grab'; }
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);
    canvas.addEventListener('lostpointercapture', stop);

    /* Older touch browsers that ignore touch-action: stop the page from scrolling under the finger. */
    function block(e) { if (!done && e.cancelable) e.preventDefault(); }
    canvas.addEventListener('touchstart', block, { passive: false });
    canvas.addEventListener('touchmove', block, { passive: false });

    if (window.ResizeObserver) new ResizeObserver(function () { refresh(false); }).observe(canvas);
    else window.addEventListener('resize', function () { refresh(false); });

    refresh(true);
    sweep();
    /* The label is drawn again once the web font is in. */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!touched && !done) refresh(true); });

    return {
      light: function (v) { if (done) return; touched = true; light = v; queue(); },
      reveal: function () { finish(true); },
      reset: reset,
      refresh: function () { refresh(false); },
      setPaint: function (fn) { opts.paint = fn; if (!done) refresh(true); },
      isDone: function () { return done; },
      progress: function () { return grid && grid.length ? marked / grid.length : 0; }
    };
  }

  window.SurpriseScratch = { create: create, cover: cover, colors: Object.keys(COLORS), patterns: PATTERNS, swatch: function (name) { return (COLORS[name] || COLORS.silver).b; }, tones: function (name) { var c = COLORS[name] || COLORS.silver; return [c.a, c.b, c.c]; } };
})();
