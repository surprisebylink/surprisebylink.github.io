/* Home page of Surprise by Link. A line is written on the snow, scrolling rides along it,
   and the same line carries on down the page to every link maker. */
(function () {
  'use strict';
  var S = window.Strokes, L = window.SurpriseLink, here = document.currentScript.src.replace(/[^/]*$/, '');
  var $ = function (id) { return document.getElementById(id); };
  var root = document.body, story = $('story'), view = $('view'), ink = $('ink'), ctx = ink.getContext('2d');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var TAN = Math.tan(52 * Math.PI / 360);
  /* A page in another language sets window.HOME_TEXT first. */
  var X = Object.assign({ page: 'digital-valentine-card/', note: 'Now make one for somebody else', letters: 'Typing works with the letters A to Z. On a computer you can also draw on the snow.', again: 'Start over', pen: null }, window.HOME_TEXT);
  var trail = null, W = 1, H = 1, strokes = [], sample = true;

  /* The example: "love", written in one go. */
  var PEN = [[.1, .5], [.2, .42], [.24, .22], [.18, .2], [.17, .45], [.24, .52], [.33, .42], [.3, .38], [.29, .5], [.37, .5], [.38, .4], [.44, .4], [.48, .52], [.54, .4], [.6, .43], [.68, .46], [.72, .4], [.67, .38], [.66, .5], [.74, .53], [.88, .44]];
  function curve(p, count) {
    var out = [], n = p.length - 1;
    for (var i = 0; i <= count; i++) {
      var t = i / count, k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, g = function (j) { return p[clamp(j, 0, n)]; };
      out.push([0, 1].map(function (c) {
        var a = g(k - 1)[c], b = g(k)[c], d = g(k + 1)[c], e = g(k + 2)[c];
        return 50 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u);
      }));
    }
    return out;
  }

  /* ---------- Where the drawing sits next to the words ---------- */
  var BOX = [-56, -31, 56, 31];
  function tall() { return W <= 860 || W <= H; }
  function frame() {
    if (tall() && root.classList.contains('is-still')) { /* the word goes between the name of the site and the headline */
      var v = view.getBoundingClientRect().top, a = document.querySelector('header.top').offsetHeight + 6, b = $('hello').querySelector('h1').getBoundingClientRect().top - v - 14;
      return { box: BOX, top: a / H, low: 1 - Math.max(b, a + 60) / H, left: 0 };
    }
    var low = tall() ? clamp(($('hello').offsetHeight + 24) / H, .3, .84) : 0, box = BOX;
    if (tall()) { /* more ground above the word until it clears the logo; on short phones that also makes the word smaller */
      var b = document.querySelector('.brand'), need = b.offsetTop + b.offsetHeight + 10, room = H * (1 - low), more = 0, per;
      do {
        box = [BOX[0], BOX[1] - more, BOX[2], BOX[3]];
        per = Math.min(W / ((BOX[2] - BOX[0]) * 1.1 + 8), room / ((BOX[3] - box[1]) * 1.1 + 8));
        more += 2;
      } while (more < 300 && room / 2 + (BOX[1] - (box[1] + BOX[3]) / 2) * per < need);
    }
    return { box: box, low: low, left: tall() ? 0 : .45, low2: tall() ? .3 : .34, left2: 0 };
  }
  /* Same sums as the camera in trail3d.js, so the pen line and the 3D line lie on top of each other. */
  function lens() {
    var f = frame(), up = f.top || 0, a = W / H, o = f.box, w = (o[2] - o[0]) * 1.1 + 8, h = (o[3] - o[1]) * 1.1 + 8;
    var d = Math.max(w / (2 * TAN * a * (1 - f.left)), h / (2 * TAN * (1 - f.low - up)));
    return { k: 2 * d * TAN / H, x: -d * TAN * a * f.left, z: (o[1] + o[3]) / 2 + d * TAN * (f.low - up), d: d };
  }
  function measure() {
    var w = view.clientWidth, h = root.classList.contains('is-still') ? innerHeight : view.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    W = w; H = h; ink.width = w * r; ink.height = h * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    view.style.setProperty('--low', frame().low * 100 + '%');
    if (trail) trail.frame(frame());
    pen(1);
  }

  function draw(list, upto) {
    var c = lens(), total = S.length(list) * upto, gone = 0, wide = 1.36 * clamp(c.d / 62, 1, 2.1);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.beginPath();
    list.some(function (s) {
      ctx.moveTo((s[0][0] - c.x) / c.k + W / 2, (s[0][1] - c.z) / c.k + H / 2);
      for (var i = 1; i < s.length; i++) {
        gone += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
        if (gone > total) return true;
        ctx.lineTo((s[i][0] - c.x) / c.k + W / 2, (s[i][1] - c.z) / c.k + H / 2);
      }
    });
    ctx.strokeStyle = 'rgba(255,95,143,.4)'; ctx.lineWidth = wide * 2 / c.k; ctx.stroke();
    ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = wide / c.k; ctx.stroke();
  }

  /* The first seconds: the word is written while the 3D part is still loading. */
  var written = 0, live = false, holding = false;
  function pen(k) { if (live || !written) return; draw(strokes, k === 1 ? written : k); }
  function begin() {
    if (reduce) { written = 1; pen(1); return; }
    var t0 = 0;
    requestAnimationFrame(function step(now) {
      t0 = t0 || now;
      var t = clamp((now - t0) / 1900, .001, 1);
      written = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      if (!live) draw(strokes, written);
      if (t < 1) requestAnimationFrame(step); else { written = 1; show(); }
    });
  }
  function show() {
    if (!trail || written < 1 || live) return;
    trail.setStrokes(strokes);
    root.classList.add('is-live');
    if (tall()) measure();
    var o = frame(); o.turns = TURNS; o.tell = words; trail.story(o);
    setTimeout(function () { if (!trail) return; live = true; if (!holding) ctx.clearRect(0, 0, W, H); }, 820);
    read();
  }

  function change(list) {
    strokes = list;
    if (trail && root.classList.contains('is-live')) trail.setStrokes(strokes); else pen(1);
    $('make').href = X.page + (strokes.length ? '#start=' + S.pack(strokes) + '&s=snow' : '');
  }

  /* ---------- Try it: type a word or draw one ---------- */
  function type(text) {
    var list = S.write(text, 108, 56);
    $('word-note').textContent = S.can(text) ? '' : X.letters;
    sample = !text.trim();
    change(sample ? example() : list);
  }
  function example() { return S.fit((X.pen || [PEN]).map(function (p) { return curve(p, 150); }), 112, 58); }
  $('word').addEventListener('input', function () { type(this.value); if (scrollY > 40) scrollTo({ top: 0 }); });
  $('try').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!strokes.length) { $('word').focus(); return; }
    location.href = X.page + L.url('g', { v: 1, s: 'snow', c: 0, t: '', m: X.note, f: '' }).split(/(?=#)/)[1] + '&d=' + S.pack(strokes);
  });

  var stroke = null;
  function drawing() { return trail && live && trail.at < .03 && !root.classList.contains('is-still'); }
  view.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button || !drawing() || e.target.closest('a, button, input, form')) return;
    e.preventDefault();
    if (document.activeElement) document.activeElement.blur();
    if (sample || $('word').value) { sample = false; $('word').value = ''; change([]); }
    if (S.length(strokes) > 900) return;
    holding = true; trail.frame({ mx: 0, my: 0 });
    stroke = [spot(e)];
    view.setPointerCapture(e.pointerId);
  });
  function spot(e) { var b = view.getBoundingClientRect(); return trail.ground(e.clientX - b.left, e.clientY - b.top); }
  view.addEventListener('pointermove', function (e) {
    if (stroke) {
      var p = spot(e), l = stroke[stroke.length - 1];
      if (Math.hypot(p[0] - l[0], p[1] - l[1]) > .7) { stroke.push(p); draw([stroke], 1); }
      return;
    }
    if (e.pointerType === 'mouse' && trail && !holding) trail.frame({ mx: e.clientX / W * 2 - 1, my: e.clientY / H * 2 - 1 });
  });
  function lift() {
    if (!stroke) return;
    var s = stroke; stroke = null;
    change(strokes.concat([s.length > 1 ? s : [s[0], [s[0][0] + .5, s[0][1]]]]));
    ctx.clearRect(0, 0, W, H);
    $('word-note').innerHTML = '';
    var again = document.createElement('a');
    again.href = '#'; again.textContent = X.again;
    again.addEventListener('click', function (e) { e.preventDefault(); sample = true; holding = false; $('word-note').textContent = ''; change(example()); });
    $('word-note').appendChild(again);
  }
  view.addEventListener('pointerup', lift);
  view.addEventListener('pointercancel', lift);

  /* ---------- Scrolling is riding ---------- */
  var lines = Array.prototype.map.call(document.querySelectorAll('.line'), function (el) { return { el: el, from: +el.dataset.from, to: +el.dataset.to }; });
  /* Where one place turns into the next. The words stay clear of these stretches. */
  var TURNS = [[.402, .447, 'snow', 'sea'], [.582, .627, 'sea', 'sky'], [.785, .83, 'sky', 'snow']];
  function words(k) { lines.forEach(function (l) { l.el.classList.toggle('on', k >= l.from && k < l.to); }); }
  function read() {
    if (root.classList.contains('is-still')) { follow(); return; }
    var room = story.offsetHeight - innerHeight, k = clamp(scrollY / room, 0, 1);
    if (trail) {
      trail.scroll(k);
      root.classList.toggle('can-draw', k < .03 && live);
    }
    if (k > .01) holding = false;
    $('hello').classList.toggle('off', k > .035);
    $('scroll').classList.toggle('off', k > .02);
    if (!trail || !root.classList.contains('is-live')) words(k);
    follow();
  }

  /* ---------- The same line, all the way down ---------- */
  var svg = $('thread'), core = svg.querySelector('.t-core'), glow = svg.querySelector('.t-glow'), tip = svg.querySelector('.t-tip'), table = [], length = 0;
  function weave() {
    var box = $('cards').getBoundingClientRect(), w = box.width, narrow = w < 861, y0 = box.top;
    var pts = [[w * .5, -30], [w * .53, 60]];
    var items = Array.prototype.slice.call(document.querySelectorAll('.msg')).map(function (m) { var r = m.getBoundingClientRect(); return { l: r.left - box.left, r: r.right - box.left, t: r.top - y0, b: r.bottom - y0 }; });
    var title = document.querySelector('.cards-title').getBoundingClientRect();
    pts.push([w * (narrow ? .93 : .8), title.top - y0 + title.height * .45]);
    items.forEach(function (m, i) {
      /* Down the empty side of each card, with a loop in every gap, the way a pen moves on to the next word. */
      var right = i % 2 === 0, side = narrow ? (right ? w - 6 : 6) : right ? Math.min(w - 40, m.r + (w - m.r) * .5) : Math.max(40, m.l * .5);
      pts.push([side, m.t + (m.b - m.t) * .22], [side, narrow ? m.b + 6 : m.t + (m.b - m.t) * .68]);
      var next = items[i + 1];
      if (!next) { pts.push([side + (right ? -20 : 20), m.b + 50]); return; }
      var gap = next.t - m.b, cy = m.b + gap * .52, cx = w * (right ? .56 : .44), r = Math.min(gap * .3, narrow ? 30 : 74), s = right ? -1 : 1;
      pts.push([cx - s * r * 1.9, cy + r * .5], [cx, cy + r], [cx + s * r, cy], [cx, cy - r], [cx - s * r, cy], [cx, cy + r * .95], [cx + s * r * 1.9, cy + r * .9]);
    });
    /* It ends as a heart around the last words. */
    var t = $('turn').getBoundingClientRect(), hw = Math.min(w * (narrow ? .47 : .36), 430), hh = Math.min(t.height * .42, hw * (narrow ? 1.5 : 1.02)), hx = w / 2, hy = t.top - y0 + t.height * .47;
    var heart = [[0, -.52], [.2, -.86], [.56, -1], [.9, -.8], [1, -.38], [.82, .06], [.46, .5], [.05, .95], [0, 1], [-.05, .95], [-.46, .5], [-.82, .06], [-1, -.38], [-.9, -.8], [-.56, -1], [-.2, -.86], [0, -.52]];
    pts.push([hx + (narrow ? 30 : 0), hy - hh * 1.28]);
    heart.forEach(function (p) { pts.push([hx + p[0] * hw, hy + p[1] * hh]); });
    var d = 'M' + pts[0].join(' ');
    for (var i = 0; i < pts.length - 1; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
      /* Handles follow the length of each piece, so small loops stay round and long sweeps stay calm. */
      var q = Math.hypot(c[0] - b[0], c[1] - b[1]) * .38, m1 = q / (Math.hypot(c[0] - a[0], c[1] - a[1]) || 1), m2 = q / (Math.hypot(e[0] - b[0], e[1] - b[1]) || 1);
      d += 'C' + [b[0] + (c[0] - a[0]) * m1, b[1] + (c[1] - a[1]) * m1, c[0] - (e[0] - b[0]) * m2, c[1] - (e[1] - b[1]) * m2, c[0], c[1]].map(function (v) { return v.toFixed(1); }).join(' ');
    }
    core.setAttribute('d', d); glow.setAttribute('d', d);
    length = core.getTotalLength(); table = [];
    var deep = 0, heartFrom = hy - hh * .9;
    for (var j = 0; j <= 260; j++) { var y = core.getPointAtLength(length * j / 260).y; deep = Math.max(deep, y); table.push(deep); }
    /* The heart is drawn over the last stretch of scrolling. */
    var h0 = table.findIndex(function (y) { return y > heartFrom; });
    for (j = h0; j <= 260; j++) table[j] = heartFrom + (j - h0) / (260 - h0) * hh * 1.35;
    [core, glow].forEach(function (p) { p.style.strokeDasharray = length; });
    shown = -1; follow();
  }
  var shown = 0, target = 0, moving = 0;
  function follow() {
    if (!table.length) return;
    var top = $('cards').getBoundingClientRect().top, y = innerHeight * .66 - top;
    var i = table.findIndex(function (v) { return v > y; });
    target = i < 0 ? length : i === 0 ? 0 : length * (i - 1 + (y - table[i - 1]) / Math.max(1, table[i] - table[i - 1])) / 260;
    if (reduce) target = length;
    if (!moving) moving = requestAnimationFrame(glide);
  }
  function glide() {
    moving = 0;
    if (shown < 0) shown = target;
    shown += (target - shown) * (reduce ? 1 : .13);
    if (Math.abs(target - shown) < .4) shown = target;
    [core, glow].forEach(function (p) { p.style.strokeDashoffset = length - shown; p.style.visibility = shown > 1 ? 'visible' : 'hidden'; });
    var a = core.getPointAtLength(Math.max(0, shown - 3)), b = core.getPointAtLength(shown);
    tip.setAttribute('transform', 'translate(' + b.x + ' ' + b.y + ') rotate(' + (Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI - 90) + ')');
    tip.style.visibility = shown > 1 ? 'visible' : 'hidden';
    if (shown !== target) moving = requestAnimationFrame(glide);
  }

  /* ---------- Cards ---------- */
  var seen = new IntersectionObserver(function (list) {
    list.forEach(function (e) {
      var v = e.target.querySelector('video');
      if (e.isIntersecting) {
        if (!v.src) v.src = v.dataset.src;
        if (!reduce) v.play().catch(function () {});
      } else v.pause();
    });
  }, { rootMargin: '10% 0px' });
  var near = new IntersectionObserver(function (list) { list.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); near.unobserve(e.target); } }); }, { threshold: .4 });
  document.querySelectorAll('.msg').forEach(function (m) {
    seen.observe(m); near.observe(m);
    var shot = m.querySelector('.shot');
    if (reduce) return;
    m.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var b = shot.getBoundingClientRect();
      shot.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 9 + 'deg');
      shot.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 7 + 'deg');
    });
    m.addEventListener('pointerleave', function () { shot.style.removeProperty('--rx'); shot.style.removeProperty('--ry'); });
  });

  /* ---------- Start ---------- */
  /* The page without the ride. Whoever is already further down stays at the same words. */
  function still() {
    var k = scrollY / Math.max(1, story.offsetHeight - innerHeight), mark = $('cards').getBoundingClientRect().top < innerHeight ? $('cards') : null, far = k;
    if (!mark) lines.forEach(function (l) { var d = Math.max(l.from - k, k - l.to, 0); if (d < far) { far = d; mark = l.el; } });
    var top = mark && mark.getBoundingClientRect().top;
    if (trail) trail.destroy();
    root.classList.add('is-still'); root.classList.remove('is-live', 'can-draw'); trail = null; live = false; stroke = null; written = 1; $('hello').classList.remove('off'); measure(); weave();
    if (mark) scrollBy({ top: mark.getBoundingClientRect().top - top, behavior: 'instant' });
    read();
  }
  /* A browser that draws 3D without a graphics card says so here. It gets the still page and skips the 3D file. */
  function weak() {
    var g = null;
    try { g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }); } catch (e) {}
    var i = g && g.getExtension('WEBGL_debug_renderer_info'), soft = i && /swiftshader|llvmpipe|softpipe|basic render/i.test(g.getParameter(i.UNMASKED_RENDERER_WEBGL));
    var x = g && g.getExtension('WEBGL_lose_context');
    if (x) x.loseContext();
    return !g || !!soft;
  }
  change(example());
  if (reduce || !window.WebGLRenderingContext || weak()) { root.classList.add('is-still'); written = 1; }
  measure();
  begin();
  weave();
  read();
  addEventListener('scroll', read, { passive: true });
  new ResizeObserver(function () { measure(); read(); }).observe(view);
  new ResizeObserver(weave).observe($('cards'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); weave(); });

  function load() {
    if (root.classList.contains('is-still')) return;
    var s = document.createElement('script');
    s.src = here + 'trail/trail3d.min.js';
    s.onerror = still;
    s.onload = function () {
      try { trail = window.Trail3D.create(view, { scene: 'snow', coat: '#e2203c', keep: ['snow', 'sea', 'sky'], pixels: 3400000, slow: still }); } catch (e) { still(); return; }
      window.__trail = trail;
      show();
    };
    document.head.appendChild(s);
  }
  if (document.readyState === 'complete') load(); else addEventListener('load', load);
})();
