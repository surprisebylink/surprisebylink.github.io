/* The picture behind Three locks: rendered layers, two short films, light that follows the hand, dust and sparks.
   tool.js runs the game and works without this file's pictures; then the plain drawing is used. */
window.LockScene = (function () {
  'use strict';
  /* All layers share one camera. Units: 0,0 is the aim point, y goes up. */
  var PLATE = [-3.35, 3.35, -2.35, 4.45], FILM = [-2.32, 2.32, -2.35, 1.45], P3 = [195 / 190 - 3.35, 1077 / 190 - 3.35, 4.45 - 1292 / 190, 4.45 - 570 / 190];
  var EDGE = [-2.32, -.645, .645, 2.32], PPU = 190;
  /* Seconds of each picture in the fall film; the lock hits the desk at LAND. */
  var FALL = []; (function () { for (var i = 0; i < 27; i++) FALL.push(i / 30); for (i = 28; i <= 37; i += 2) FALL.push(i / 30); })();
  var LAND = [.73, .72, .70], AGAIN = 1.0, OPEN_STEP = 1 / 13, SLOW = 7000;
  /* Phones set to save data play without the two films. */
  var LITE = !!(navigator.connection && navigator.connection.saveData);

  return function (stage, scene, o) {
    var reduce = o.reduce, base = o.base, sets = {}, cur = null, name = '', state = { now: 0, open: false }, film = null, dead = false;
    var canvas = scene.querySelector('.plate'), ctx = canvas.getContext('2d'), back = scene.querySelector('.back'), W = canvas.width, H = canvas.height;
    var still = document.createElement('canvas'), sctx = still.getContext('2d'), strip = document.createElement('canvas'), tctx = strip.getContext('2d'); still.width = W; still.height = H;
    function X(u) { return (u - PLATE[0]) * PPU; } function Y(u) { return (PLATE[3] - u) * PPU; }

    /* ---------- Loading ---------- */
    function pic(src, yes, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { yes(i); }; i.onerror = no || function () {}; i.src = src; return i; }
    function pack(url, list, done) {
      if (list.asked) return; list.asked = true;
      fetch(url).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) {
        var h = new DataView(b), n = h.getUint32(0, true), at = 4 + 4 * n, left = n;
        for (var i = 0; i < n; i++) (function (i) {
          var len = h.getUint32(4 + 4 * i, true), u = URL.createObjectURL(new Blob([new Uint8Array(b, at, len)], { type: 'image/webp' })); at += len;
          pic(u, function (im) { list[i] = im; URL.revokeObjectURL(u); if (!--left) { list.ready = true; done && done(); } });
        })(i);
      }).catch(function () { list.asked = false; });
    }
    function use(t) {
      if (t === name) return; name = t; var s = sets[t];
      if (!s) {
        s = sets[t] = { fall: [], open: [], p: base + t + '/' };
        /* The box and its three locks come together or not at all; a slow line gets the plain drawing. */
        var left = 4, plate = null;
        var bad = function () { if (s.plate || s.bad) return; s.bad = true; if (cur === s) fail(); };
        var got = function () {
          if (--left || s.bad) return;
          s.plate = plate; if (cur === s) { stage.classList.add('has-art'); stage.classList.remove('no-art'); paint(); o.ready(); if (o.eager) setTimeout(more, 250); }
        };
        pic(s.p + 'plate.webp', function (i) { plate = i; got(); }, bad);
        for (var n = 0; n < 3; n++) pic(s.p + 'lock' + n + '.webp', got, bad);
        setTimeout(bad, SLOW);
      }
      cur = s; dead = !!s.bad; back.src = s.p + 'back.webp';
      for (var i = 0; i < 3; i++) { var L = scene.querySelector('#lock-' + i); L.querySelector('.l-pic').src = s.p + 'lock' + i + '.webp'; L.querySelectorAll('.l-shine').forEach(function (e, k) { e.src = s.p + 'shine' + i + k + '.webp'; }); }
      scene.querySelectorAll('.sweep').forEach(function (e, k) { e.src = s.p + 'sweep' + k * 2 + '.webp'; });
      if (dead) fail(); else if (s.plate) { stage.classList.add('has-art'); stage.classList.remove('no-art'); paint(); o.ready(); }
      if (s.films) more(); else if (o.eager && s.plate) more();
    }
    function fail() { dead = true; stage.classList.add('no-art'); stage.classList.remove('has-art'); o.ready(); }
    /* What comes later: the films and the end pictures. */
    function ends() {
      var s = cur; if (!s || s.bad || s.more) return; s.more = true;
       s.p3 = null; pic(s.p + 'plate3.webp', function (i) { s.p3 = i; if (cur === s && !film) paint(); }); pic(s.p + 'open3.webp', function (i) { s.o3 = i; if (cur === s && !film) paint(); });
    }
    function more() {
      var s = cur; if (!s || s.bad) return; ends(); s.films = true;
      if (!reduce) { if (!LITE) { pack(s.p + 'fall.bin', s.fall); pack(s.p + 'open.bin', s.open); } o.more(); }
    }

    /* ---------- Painting ---------- */
    /* Lays one third of a picture over the box, with soft edges so the light of the neighbours matches. */
    function column(to, img, box, i) {
      var f = .09, a = EDGE[i] - (i ? f : 0), b = EDGE[i + 1] + (i < 2 ? f : 0), top = box[3], low = box[2], w = Math.round((b - a) * PPU), h = Math.round((top - low) * PPU), kx = img.width / (box[1] - box[0]);
      if (strip.width !== w || strip.height !== h) { strip.width = w; strip.height = h; } else { tctx.globalCompositeOperation = 'source-over'; tctx.clearRect(0, 0, w, h); }
      tctx.globalCompositeOperation = 'source-over'; tctx.drawImage(img, (a - box[0]) * kx, 0, (b - a) * kx, img.height, 0, 0, w, h);
      tctx.globalCompositeOperation = 'destination-in';
      var g = tctx.createLinearGradient(0, 0, w, 0), e = 2 * f * PPU / w; g.addColorStop(0, i ? 'rgba(0,0,0,0)' : '#000'); g.addColorStop(e, '#000'); g.addColorStop(1 - e, '#000'); g.addColorStop(1, i < 2 ? 'rgba(0,0,0,0)' : '#000'); tctx.fillStyle = g; tctx.fillRect(0, 0, w, h);
      g = tctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.06, '#000'); tctx.fillStyle = g; tctx.fillRect(0, 0, w, h);
      to.drawImage(strip, X(a), Y(top));
    }
    function settle(c, now, open) {
      if (open && cur.o3) { c.drawImage(cur.o3, 0, 0, W, H); return; }
      c.drawImage(cur.plate, 0, 0, W, H); if (cur.p3) for (var i = 0; i < now; i++) column(c, cur.p3, P3, i);
    }
    function paint() { if (!cur || !cur.plate) return; settle(ctx, state.now, state.open); }
    function set(now, open) { film = null; state.now = Math.min(3, now); state.open = !!open; if (now) ends(); paint(); aim(); }

    /* ---------- Films ---------- */
    /* Lock i springs, drops and bounces. Calls hit() twice when it lands. Returns its length in ms, or 0 when the film is not there. */
    function fall(i, hit) {
      if (reduce || !cur || !cur.fall.ready || !cur.p3) return 0;
      settle(sctx, i, false); film = { kind: 'fall', i: i, t0: performance.now(), hit: hit, land: LAND[i], s: cur }; wake(); return 1180;
    }
    function lift() {
      if (reduce || !cur || !cur.open.ready || !cur.o3) { return 0; }
      film = { kind: 'open', t0: performance.now(), s: cur }; wake(); return 2240;
    }
    function play(now) {
      var f = film, t = Math.max(0, now - f.t0) / 1000, n;
      if (f.kind === 'fall') {
        for (n = 0; n < FALL.length - 1 && FALL[n + 1] <= t; n++);
        ctx.drawImage(still, 0, 0); column(ctx, f.s.fall[n], FILM, f.i);
        if (f.hit && t >= f.land) { f.hit(1); f.hit2 = f.hit; f.hit = null; } if (f.hit2 && t >= AGAIN) { f.hit2(.35); f.hit2 = null; }
        if (t > FALL[FALL.length - 1] + .05) { film = null; if (state.now <= f.i) state.now = f.i + 1; paint(); }
      } else {
        var L = f.s.open, q = t / OPEN_STEP; n = Math.min(L.length - 1, Math.floor(q)); ctx.globalAlpha = 1; ctx.drawImage(L[n], 0, 0, W, H);
        if (n < L.length - 1) { ctx.globalAlpha = q - n; ctx.drawImage(L[n + 1], 0, 0, W, H); ctx.globalAlpha = 1; }
        else { var k = Math.min(1, (q - n) / 4); ctx.globalAlpha = k; ctx.drawImage(f.s.o3, 0, 0, W, H); ctx.globalAlpha = 1; if (k >= 1) film = null; }
      }
    }

    /* ---------- Light: slides over the metal with the finger, the mouse or the tilt of the phone ---------- */
    var want = 0, lx = 0, hand = 0, tilt0 = null, shines = [], sweeps = scene.querySelectorAll('.sweep'), shade = scene.querySelector('.shade'), last = [];
    for (var n = 0; n < 3; n++) shines.push(scene.querySelectorAll('#lock-' + n + ' .l-shine'));
    function op(el, v, id) { v = Math.round(v * 50) / 50; if (last[id] === v) return; last[id] = v; el.style.opacity = v; }
    function aim() {
      for (var i = 0; i < 3; i++) { var x = lx * 1.5 - (i - 1) * .35; for (var k = 0; k < 3; k++) op(shines[i][k], Math.max(0, 1 - Math.abs(x - (k - 1))) * (i === state.now ? 1 : .55), i * 3 + k); }
      op(sweeps[0], state.open ? 0 : Math.max(0, -lx) * .9, 20); op(sweeps[1], state.open ? 0 : Math.max(0, lx) * .9, 21);
    }
    function toward(x) { want = Math.max(-1, Math.min(1, x)); hand = performance.now(); }
    if (!reduce) {
      window.addEventListener('pointermove', function (e) { toward(e.clientX / innerWidth * 2 - 1); }, { passive: true });
      window.addEventListener('pointerdown', function (e) { toward(e.clientX / innerWidth * 2 - 1); }, { passive: true });
      window.addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; if (tilt0 === null) tilt0 = e.gamma; tilt0 += (e.gamma - tilt0) * .01; if (Math.abs(e.gamma - tilt0) > 2) toward((e.gamma - tilt0) / 18); });
    }

    /* ---------- Air: dust in the light, wood dust, metal splinters, gold ---------- */
    var fx = stage.querySelector('.air'), f2 = fx.getContext('2d'), fw = 0, fh = 0, motes = [], list = [], raf = 0, prev = 0, seen = true, dot = {};
    function sprite(col) { if (dot[col]) return dot[col]; var c = document.createElement('canvas'), g = (c.width = c.height = 32, c.getContext('2d')), r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(' + col + ',1)'); r.addColorStop(.25, 'rgba(' + col + ',.55)'); r.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return dot[col] = c; }
    function R(a, b) { return a + Math.random() * (b - a); }
    function size() { var w = stage.clientWidth, h = stage.clientHeight; if (w === fw && h === fh) return; fw = fx.width = w; fh = fx.height = h; }
    if (!reduce) for (n = 0; n < 46; n++) motes.push({ x: Math.random(), y: Math.random(), z: R(.3, 1), p: R(0, 6), vx: R(-.006, .010), vy: R(-.010, .004) });
    function local(p) { var b = stage.getBoundingClientRect(); return [p[0] - b.left, p[1] - b.top]; }
    /* kind: 'dust', 'metal' or 'gold' */
    function burst(kind, at, k) {
      if (reduce) return; size(); var p = local(at), u = scene.offsetWidth / 4.9, m = kind === 'gold' ? 60 : kind === 'metal' ? 22 : 14; k = k || 1;
      for (var i = 0; i < m * k && list.length < 260; i++) {
        var a = Math.random() * 6.283, v = u * (kind === 'gold' ? R(.6, 3.4) : kind === 'metal' ? R(1.4, 6) : R(.4, 1.7)) * Math.sqrt(k);
        if (kind === 'gold') list.push({ k: 0, x: p[0] + R(-1.7, 1.7) * u, y: p[1] + R(-.1, .15) * u, vx: Math.cos(a) * v * .35, vy: -v, g: -u * .1, d: 1.1, s: R(1.5, 5.5), c: Math.random() < .3 ? '255,250,225' : '255,205,105', t: 0, l: R(1.2, 3.2), p: R(0, 6) });
        else if (kind === 'dust') list.push({ k: 1, x: p[0] + Math.cos(a) * u * .35, y: p[1] + R(-.05, .05) * u, vx: Math.cos(a) * v, vy: -Math.abs(Math.sin(a)) * v * .45, g: 0, d: 3.2, s: R(.10, .26) * u, c: '222,196,158', t: 0, l: R(.5, 1.1), p: 0 });
        else list.push({ k: 2, x: p[0], y: p[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - u * 2.2, g: u * 17, d: .3, s: R(1.5, 5), c: o.metal[Math.floor(Math.random() * 3)], t: 0, l: R(.5, 1), p: R(0, 6), r: R(-14, 14), f: p[1] + u * R(1.3, 2.1) });
      }
      wake();
    }
    function air(dt, now) {
      size(); f2.clearRect(0, 0, fw, fh); var sun = name === 'sun', im = sprite(sun ? '255,255,240' : '255,224,170');
      f2.globalCompositeOperation = 'lighter';
      motes.forEach(function (m) {
        m.x += (m.vx + lx * .006 * m.z) * dt * 2; m.y += m.vy * dt * 2; if (m.x < -.03) m.x = 1.03; if (m.x > 1.03) m.x = -.03; if (m.y < -.03) m.y = 1.03; if (m.y > 1.03) m.y = -.03;
        /* Bright only where it crosses the beam from the upper left. */
        var q = m.x - (.12 + m.y * .75), b = Math.exp(-q * q * 9) * (.35 + .65 * Math.abs(Math.sin(now / 1700 + m.p))) * (state.open ? 1 : .8), s = 2.5 + 5 * m.z * m.z; f2.globalAlpha = b * .8; f2.drawImage(im, m.x * fw - s / 2, m.y * fh - s / 2, s, s);
      });
      list = list.filter(function (p) { return (p.t += dt) < p.l; });
      list.forEach(function (p) {
        p.vy += p.g * dt; var d = Math.exp(-p.d * dt); p.vx *= d; p.vy *= d; p.x += p.vx * dt; p.y += p.vy * dt; var k = 1 - p.t / p.l;
        if (p.k === 2) { if (p.y > p.f && p.vy > 0) { p.y = p.f; p.vy *= -.35; p.vx *= .5; } p.p += p.r * dt; f2.globalCompositeOperation = 'source-over'; f2.globalAlpha = Math.min(1, k * 3); f2.save(); f2.translate(p.x, p.y); f2.rotate(p.p); f2.fillStyle = Math.sin(p.p * 2) > .55 ? '#fffbe8' : p.c; f2.beginPath(); f2.moveTo(-p.s, -p.s * .3); f2.lineTo(p.s, 0); f2.lineTo(-p.s * .4, p.s * .45); f2.fill(); f2.restore(); }
        else if (p.k === 1) { f2.globalCompositeOperation = 'source-over'; f2.globalAlpha = k * k * .16; var s = p.s * (2 - k) * 2; f2.drawImage(sprite(p.c), p.x - s / 2, p.y - s / 2, s, s); }
        else { p.x += Math.sin(now / 400 + p.p) * .3; f2.globalCompositeOperation = 'lighter'; f2.globalAlpha = Math.min(1, k * 2) * (.55 + .45 * Math.sin(now / 90 + p.p * 3)); s = p.s * 2.6; f2.drawImage(sprite(p.c), p.x - s / 2, p.y - s / 2, s, s); }
      });
      f2.globalAlpha = 1;
    }

    /* ---------- One clock for everything; it sleeps when the page is out of sight ---------- */
    function frame(now) {
      raf = 0; var dt = Math.min(.05, (now - prev) / 1000 || .016); prev = now;
      if (film) play(now);
      if (now - hand > 2600) want = Math.sin(now / 1900) * .75;
      lx += (want - lx) * Math.min(1, dt * 5); aim(); air(dt, now);
      op(shade, .05 + .035 * Math.sin(now / 173) + .03 * Math.sin(now / 71 + 1) + .035 * Math.sin(now / 523), 30);
      wake();
    }
    function wake() { if (!raf && !reduce && seen && !document.hidden) raf = requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', wake);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; wake(); }).observe(stage);
    if (reduce) { lx = -.35; } aim(); wake();

    return { use: use, get ready() { return !!cur && (dead || !!cur.plate); }, set: set, fall: fall, lift: lift, more: more, burst: burst, get art() { return !!(cur && cur.plate) && !dead; }, get films() { return !!(cur && cur.fall.ready && cur.open.ready && cur.p3 && cur.o3); }, get playing() { return film ? film.kind : ''; }, get light() { return lx; }, get gold() { return list.length; } };
  };
})();
