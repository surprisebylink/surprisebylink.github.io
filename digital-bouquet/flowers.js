/* Eight flowers, a sheet of wrapping paper and a cloud, all drawn with code for this site. No pictures are loaded.
   Every flower is drawn around 0,0 with a head about 1 unit in radius; `o` is how far it is open, 0 to 1.
   Links carry the one-letter ids below. Never rename or remove one: old links need them. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;

  function clamp(v, a, b) { return v < (a || 0) ? (a || 0) : v > (b == null ? 1 : b) ? (b == null ? 1 : b) : v; }
  function mix(a, b, k) { return a + (b - a) * k; }
  function soft(k) { k = clamp(k); return k * k * (3 - 2 * k); }
  function spring(k) { k = clamp(k); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); }
  /* The same "random" number every time, so a flower does not change between two frames. */
  function odd(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  function down(c, l, stops) {
    var g = c.createLinearGradient(0, 0, 0, -l);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function round(c, r, stops, x, y) {
    var g = c.createRadialGradient(x || 0, y || 0, 0, 0, 0, r);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); }

  /* One petal from 0,0 upward. tip 0 is pointed, .5 is blunt; bulge pushes the rim out or notches it. */
  function petal(c, w, l, tip, bulge) {
    c.beginPath();
    c.moveTo(0, 0);
    c.bezierCurveTo(-w * .75, -l * .18, -w * 1.18, -l * .92, -tip * w, -l);
    c.quadraticCurveTo(0, -l * (1 + bulge), tip * w, -l);
    c.bezierCurveTo(w * 1.18, -l * .92, w * .75, -l * .18, 0, 0);
    c.closePath();
  }

  /* A ring of petals. Rings further in open first; the outer ones fold down last. */
  function ring(c, o, p) {
    var k = spring(clamp((o - (p.late || 0)) / (1 - (p.late || 0))));
    if (o <= (p.late || 0)) k = 0;
    var l = p.l * mix(.42, 1, k), w = p.w * mix(.5, 1, k), fill = down(c, l, p.fill);
    for (var i = 0; i < p.n; i++) {
      c.save();
      c.rotate((i + (p.turn || 0)) / p.n * TAU + (1 - k) * (p.twist || .5) + (odd(i + p.n * 7 + p.l * 31) - .5) * (p.loose || 0));
      var s = 1 + (odd(i * 3 + p.n) - .5) * (p.vary || 0);
      c.scale(s, s);
      petal(c, w, l, p.tip, p.bulge || 0);
      c.fillStyle = fill; c.fill();
      if (p.edge) { c.lineWidth = p.line || .02; c.strokeStyle = p.edge; c.stroke(); }
      if (p.vein) {
        c.strokeStyle = p.vein; c.lineWidth = .014; c.beginPath();
        for (var v = -1; v <= 1; v++) { c.moveTo(v * w * .12, -l * .22); c.quadraticCurveTo(v * w * .5, -l * .55, v * w * .52, -l * .84); }
        c.stroke();
      }
      c.restore();
    }
  }
  var wide = 1;
  function hollow(c, r, color) { r *= wide; disc(c, 0, 0, r); c.fillStyle = round(c, r, [[0, color], [.55, color], [1, 'rgba(0,0,0,0)']]); c.fill(); }

  function rose(c, o) {
    var deep = 'rgba(82,0,22,.62)';
    ring(c, o, { n: 5, l: 1.06, w: .7, tip: .42, bulge: .02, late: .34, loose: .2, vary: .1, fill: [[0, '#6d0420'], [.55, '#c3142f'], [.92, '#ee3f52'], [1, '#ff7c82']], edge: 'rgba(255,170,170,.35)' });
    hollow(c, .92, deep);
    ring(c, o, { n: 5, l: .84, w: .58, tip: .44, bulge: 0, turn: .5, late: .22, loose: .25, vary: .1, fill: [[0, '#5d031b'], [.6, '#b80f2b'], [1, '#f2495a']], edge: 'rgba(255,170,170,.4)' });
    hollow(c, .72, deep);
    ring(c, o, { n: 5, l: .63, w: .46, tip: .45, bulge: 0, turn: .2, late: .12, loose: .3, vary: .12, fill: [[0, '#4d0217'], [.6, '#a80c27'], [1, '#e33a4e']], edge: 'rgba(255,170,170,.42)' });
    hollow(c, .52, deep);
    ring(c, o, { n: 4, l: .43, w: .34, tip: .46, bulge: 0, turn: .6, late: .04, loose: .3, fill: [[0, '#430114'], [.6, '#980a23'], [1, '#d62f45']], edge: 'rgba(255,170,170,.45)' });
    c.lineCap = 'round'; c.lineWidth = .045; c.strokeStyle = '#e8566a'; c.beginPath();
    for (var i = 0; i <= 26; i++) { var a = i / 26 * 9 + 1, r = .02 + i / 26 * .2; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r * .9); }
    c.stroke();
  }

  function peony(c, o) {
    var deep = 'rgba(170,40,90,.42)', L = [[9, 1.1, .46, .36], [9, .93, .42, .27], [8, .76, .37, .18], [8, .59, .31, .1], [7, .42, .24, .04], [5, .27, .18, 0]];
    L.forEach(function (r, i) {
      ring(c, o, { n: r[0], l: r[1], w: r[2], tip: .56, bulge: -.13, turn: i * .37, late: r[3], loose: .34, vary: .2, line: .018,
        fill: [[0, '#d2487f'], [.5, i > 3 ? '#f58fb4' : '#f9a9c5'], [.9, '#ffd9e6'], [1, '#fff2f6']], edge: 'rgba(214,84,136,.3)' });
      if (i < 5) hollow(c, r[1] * .8, deep);
    });
    for (var i = 0; i < 9; i++) { disc(c, Math.cos(i * 2.4) * .1 * odd(i), Math.sin(i * 2.4) * .1 * odd(i + 4), .03); c.fillStyle = '#ffd76a'; c.fill(); }
  }

  function tulip(c, o) {
    var k = spring(o), l = 1.75, f = [[0, '#ffcf5c'], [.2, '#ff8a4a'], [.55, '#f2456b'], [1, '#ff8fa3']], b = [[0, '#d98a3a'], [.4, '#c42a55'], [1, '#e55c7d']];
    c.translate(0, .8);
    [[-.2, .56, b], [.2, .56, b], [0, .5, b]].forEach(function (p) { c.save(); c.rotate(p[0] * mix(.5, 1.5, k)); petal(c, p[1] * mix(.55, 1, k), l * .97, .12, .04); c.fillStyle = down(c, l, p[2]); c.fill(); c.restore(); });
    [[-.3, .58], [.3, .58], [0, .62]].forEach(function (p, i) {
      c.save(); c.rotate(p[0] * mix(.35, 1.05, k)); petal(c, p[1] * mix(.5, .95, k), l * (i === 2 ? .9 : .96), .1, .05);
      c.fillStyle = down(c, l, f); c.fill(); c.lineWidth = .02; c.strokeStyle = 'rgba(160,16,60,.34)'; c.stroke();
      c.beginPath(); c.moveTo(0, -.25); c.quadraticCurveTo(.03, -l * .5, 0, -l * .82); c.strokeStyle = 'rgba(255,236,214,.45)'; c.lineWidth = .035; c.lineCap = 'round'; c.stroke();
      c.restore();
    });
  }

  function daisy(c, o) {
    ring(c, o, { n: 15, l: 1.02, w: .17, tip: .5, bulge: .05, late: .2, loose: .12, vary: .12, fill: [[0, '#b9c4e6'], [.5, '#e9edfb'], [1, '#ffffff']], edge: 'rgba(120,130,180,.3)' });
    ring(c, o, { n: 14, l: .9, w: .16, tip: .5, bulge: .05, turn: .5, late: .08, loose: .14, vary: .12, fill: [[0, '#c9d2ee'], [.45, '#f4f6ff'], [1, '#ffffff']], edge: 'rgba(120,130,180,.34)' });
    var r = .3; hollow(c, r * 1.5, 'rgba(70,70,120,.35)');
    disc(c, 0, 0, r); c.fillStyle = round(c, r, [[0, '#ffe680'], [.6, '#ffc42e'], [1, '#d98a0c']], -.08, -.1); c.fill();
    seeds(c, r * .92, 46, .026, ['#fff0a0', '#e39a12']);
  }

  function seeds(c, r, n, s, colors) {
    for (var i = 1; i < n; i++) { var a = i * 2.39996, d = Math.sqrt(i / n) * r; disc(c, Math.cos(a) * d, Math.sin(a) * d, s); c.fillStyle = colors[i % colors.length]; c.fill(); }
  }

  function sunflower(c, o) {
    var f = [[0, '#c65a06'], [.35, '#f39a0f'], [.75, '#ffc526'], [1, '#ffe066']];
    ring(c, o, { n: 17, l: 1.16, w: .2, tip: .03, bulge: .05, late: .22, loose: .14, vary: .14, fill: [[0, '#a84705'], [.4, '#df830a'], [1, '#ffc22c']], edge: 'rgba(150,70,0,.3)' });
    ring(c, o, { n: 16, l: 1.02, w: .2, tip: .03, bulge: .05, turn: .5, late: .06, loose: .16, vary: .14, fill: f, edge: 'rgba(150,70,0,.35)' });
    hollow(c, .68, 'rgba(70,24,0,.5)');
    disc(c, 0, 0, .5); c.fillStyle = round(c, .5, [[0, '#6f3a12'], [.55, '#40200b'], [.8, '#5b2f0e'], [1, '#2c1405']]); c.fill();
    seeds(c, .47, 130, .022, ['#8a4c18', '#2a1204', '#b8701f']);
  }

  function poppy(c, o) {
    var k = spring(o), f = [[0, '#5a0a08'], [.22, '#c9210f'], [.7, '#f4452a'], [1, '#ff8a5c']];
    [0, 2, 1, 3].forEach(function (i, n) {
      c.save(); c.rotate(i * TAU / 4 + .35); var l = (n < 2 ? 1.1 : 1) * mix(.5, 1, k), w = .98 * mix(.42, 1, k);
      petal(c, w, l * .96, .36, .1); c.fillStyle = down(c, l, f); c.fill(); c.strokeStyle = 'rgba(120,10,0,.34)'; c.lineWidth = .02; c.stroke();
      c.beginPath(); for (var v = -3; v <= 3; v++) { c.moveTo(v * .05, -l * .28); c.quadraticCurveTo(v * w * .2, -l * .6, v * w * .24, -l * .92); }
      c.strokeStyle = 'rgba(255,205,170,.22)'; c.lineWidth = .02; c.stroke(); c.restore();
      if (n === 1) hollow(c, .66, 'rgba(80,0,0,.4)');
    });
    disc(c, 0, 0, .3); c.fillStyle = round(c, .3, [[0, '#22101c'], [.7, '#22101c'], [1, 'rgba(34,16,28,0)']]); c.fill();
    for (var i = 0; i < 26; i++) { var a = i / 26 * TAU, r = (.27 + odd(i) * .12) * k; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.strokeStyle = '#2b1424'; c.lineWidth = .014; c.stroke(); disc(c, Math.cos(a) * r, Math.sin(a) * r, .027); c.fillStyle = i % 3 ? '#3a1d33' : '#e8d08a'; c.fill(); }
    disc(c, 0, 0, .13); c.fillStyle = round(c, .13, [[0, '#d6e29a'], [1, '#6f8a3c']], -.03, -.04); c.fill();
    c.strokeStyle = '#4b6124'; c.lineWidth = .016; c.beginPath(); for (i = 0; i < 8; i++) { c.moveTo(0, 0); c.lineTo(Math.cos(i * TAU / 8) * .11, Math.sin(i * TAU / 8) * .11); } c.stroke();
  }

  function cornflower(c, o) {
    function frill(n, l, w, late, turn, fill) {
      var k = spring(clamp((o - late) / (1 - late)));
      if (o <= late) k = 0;
      for (var i = 0; i < n; i++) {
        c.save(); c.rotate((i + turn) / n * TAU + (odd(i + n) - .5) * .18); var L = l * mix(.4, 1, k), W = w * mix(.35, 1, k);
        c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-W * .2, -L * .5, -W, -L * .88); c.lineTo(-W * .55, -L * .84); c.lineTo(-W * .36, -L * 1.03); c.lineTo(0, -L * .87); c.lineTo(W * .36, -L * 1.03); c.lineTo(W * .55, -L * .84); c.lineTo(W, -L * .88); c.quadraticCurveTo(W * .2, -L * .5, 0, 0);
        c.fillStyle = down(c, L, fill); c.fill(); c.strokeStyle = 'rgba(20,24,120,.35)'; c.lineWidth = .016; c.stroke(); c.restore();
      }
    }
    frill(10, 1.06, .36, .2, 0, [[0, '#2a1a86'], [.5, '#2f55e0'], [1, '#7fb0ff']]);
    hollow(c, .7, 'rgba(18,10,90,.4)');
    frill(9, .8, .29, .06, .5, [[0, '#2a1580'], [.5, '#3c66f0'], [1, '#9cc4ff']]);
    hollow(c, .42, 'rgba(40,6,90,.75)');
    for (var i = 0; i < 22; i++) { var a = i * 2.4, r = Math.sqrt(i / 22) * .3 * mix(.5, 1, o); c.beginPath(); c.moveTo(Math.cos(a) * r * .4, Math.sin(a) * r * .4); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.strokeStyle = '#a14be0'; c.lineWidth = .03; c.stroke(); disc(c, Math.cos(a) * r, Math.sin(a) * r, .028); c.fillStyle = '#f3dcff'; c.fill(); }
  }

  function lavender(c, o) {
    c.lineCap = 'round'; c.strokeStyle = '#6f8f63'; c.lineWidth = .07; c.beginPath(); c.moveTo(0, 1.3); c.quadraticCurveTo(.05, 0, 0, -1.35); c.stroke();
    var P = ['#7a55cf', '#9b7be8', '#6643b8', '#b79bf5'];
    for (var i = 0; i < 12; i++) {
      var k = spring(clamp(o * 1.9 - i * .075)), y = 1.02 - i * .2, w = .34 * (1 - i / 15) * (i === 0 ? .8 : 1);
      if (i === 1) continue;
      for (var j = -2; j <= 2; j++) {
        var q = Math.abs(j) === 2 ? 0 : 1, x = j * w * .5;
        c.save(); c.translate(x * k, y + Math.abs(j) * .035); c.rotate(j * .42); c.scale(mix(.4, 1, k), mix(.4, 1, k));
        c.beginPath(); c.ellipse(0, -.05, .085, .15, 0, 0, TAU); c.fillStyle = P[(i * 3 + j + 8 + q) % 4]; c.fill();
        disc(c, 0, -.16, .038); c.fillStyle = 'rgba(236,224,255,.85)'; c.fill(); c.restore();
      }
    }
  }

  var KINDS = {
    r: { name: 'Rose', tint: '#e2324a', draw: rose, size: 1, leaf: 'oval' }, e: { name: 'Peony', tint: '#ffb3cd', draw: peony, size: 1.08, leaf: 'oval' }, t: { name: 'Tulip', tint: '#ff6f7d', draw: tulip, size: 1.06, leaf: 'blade', up: true },
    d: { name: 'Daisy', tint: '#ffffff', draw: daisy, size: .92, leaf: 'fern' }, s: { name: 'Sunflower', tint: '#ffc526', draw: sunflower, size: 1.12, leaf: 'oval' }, p: { name: 'Poppy', tint: '#f4452a', draw: poppy, size: .98, leaf: 'fern' },
    c: { name: 'Cornflower', tint: '#4f7df5', draw: cornflower, size: .9, leaf: 'blade' }, l: { name: 'Lavender', tint: '#9b7be8', draw: lavender, size: .98, leaf: 'blade', up: true }
  };

  /* Before it opens: a green bud with a bit of color showing. */
  function bud(c, k, tint) {
    if (k <= 0) return;
    c.save(); c.scale(mix(.6, 1, k), mix(.6, 1, k)); c.globalAlpha = clamp(k * 1.6);
    c.beginPath(); c.moveTo(-.2, .1); c.bezierCurveTo(-.42, -.3, -.14, -.72, 0, -.8); c.bezierCurveTo(.14, -.72, .42, -.3, .2, .1); c.closePath(); c.fillStyle = tint; c.fill();
    [[-.24, -.32], [.24, .32], [0, 0]].forEach(function (q) { c.save(); c.translate(q[0] * .3, .26); c.rotate(q[1]); petal(c, .25, .78, 0, 0); c.fillStyle = down(c, .8, [[0, '#2b6e43'], [1, '#7cc47a']]); c.fill(); c.restore(); });
    disc(c, 0, .24, .2); c.fillStyle = '#2f7a49'; c.fill(); c.restore();
  }

  /* A flower that is fully open never changes, so it is drawn once and then copied. */
  var store = {};
  function sprite(kind, r) {
    var px = Math.ceil(r / 12) * 12, key = kind + px;
    if (!store[key]) {
      var v = document.createElement('canvas'), s = Math.ceil(px * 3.4); v.width = v.height = s;
      var c = v.getContext('2d'); c.translate(s / 2, s / 2); c.scale(px, px); KINDS[kind].draw(c, 1); store[key] = v;
    }
    return store[key];
  }
  /* r is the radius on the canvas, px the same in real pixels. */
  function head(c, kind, x, y, r, turn, open, px) {
    var K = KINDS[kind]; r *= K.size; px *= K.size;
    if (r < .5) return;
    c.save(); c.translate(x, y); c.rotate(K.up ? turn * .5 : turn);
    if (open >= 1) { var v = sprite(kind, px), s = r * 3.4; c.drawImage(v, -s / 2, -s / 2, s, s); }
    else {
      c.scale(r, r);
      if (open > .02) { c.save(); wide = mix(.3, 1, soft(open * 1.6)); K.draw(c, open); wide = 1; c.restore(); }
      if (!K.up && open < .4) bud(c, 1 - soft((open - .06) / .3), K.tint);
      else if (open <= .02) { c.translate(0, K.leaf === 'blade' && kind === 't' ? .5 : .9); bud(c, .8, K.tint); }
    }
    c.restore();
  }

  /* ---------- Stems and leaves ---------- */
  function on(a, m, b, k) { var q = 1 - k; return [q * q * a[0] + 2 * q * k * m[0] + k * k * b[0], q * q * a[1] + 2 * q * k * m[1] + k * k * b[1]]; }

  function leaf(c, shape, l) {
    c.beginPath(); c.moveTo(0, 0);
    if (shape === 'blade') { c.bezierCurveTo(l * .16, -l * .4, l * .1, -l, l * .34, -l * 1.25); c.bezierCurveTo(-l * .02, -l * 1.05, -l * .16, -l * .4, 0, 0); }
    else { c.bezierCurveTo(-l * .42, -l * .3, -l * .3, -l * .82, 0, -l); c.bezierCurveTo(l * .3, -l * .82, l * .42, -l * .3, 0, 0); }
    var g = c.createLinearGradient(-l * .3, 0, l * .3, -l * .2); g.addColorStop(0, '#2f7d4a'); g.addColorStop(.5, '#4fa662'); g.addColorStop(1, '#256b45');
    c.fillStyle = g; c.fill();
    if (shape !== 'blade') { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l * .9); c.strokeStyle = 'rgba(214,244,190,.42)'; c.lineWidth = l * .03; c.stroke(); }
  }

  /* a, m, b: start, bend and end of the stem; g: how much of it has grown; r: size of the head it carries. */
  function stem(c, a, m, b, g, r, shape, leaves) {
    if (g <= .01) return a;
    var am = [mix(a[0], m[0], g), mix(a[1], m[1], g)], tip = on(a, m, b, g);
    c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(am[0], am[1], tip[0], tip[1]);
    c.strokeStyle = '#23623f'; c.lineWidth = r * .15; c.stroke(); c.strokeStyle = '#5fb068'; c.lineWidth = r * .06; c.stroke();
    if (leaves > 0) (shape === 'blade' ? [[.06, -1], [.1, 1]] : [[.3, -1], [.5, 1], [.68, -1]]).forEach(function (q) {
      var k = soft((g - q[0]) / .3) * leaves; if (k <= 0) return;
      var p = on(a, m, b, q[0]); c.save(); c.translate(p[0], p[1]); c.rotate(q[1] * (shape === 'blade' ? .34 : 1.02)); c.scale(q[1], 1); leaf(c, shape, r * (shape === 'blade' ? 1.5 : shape === 'fern' ? .62 : .86) * k); c.restore();
    });
    return tip;
  }

  /* ---------- The bouquet ---------- */
  /* x, y of every head in head sizes from the middle; later ones lie on top. */
  var NEST = {
    3: [[0, -.95], [-.98, .3], [.98, .3]],
    4: [[-.92, -.75], [.92, -.8], [-1.05, .62], [.98, .6]],
    5: [[0, -1.45], [-1.42, -.5], [1.42, -.52], [-.78, .68], [.8, .66]],
    6: [[-.8, -1.42], [.84, -1.38], [-1.76, -.2], [1.76, -.22], [0, -.02], [0, 1.02]],
    7: [[0, -1.78], [-1.4, -1.06], [1.42, -1.04], [-1.62, .2], [1.68, .26], [0, -.18], [-.12, .98]]
  };
  var PAPER = {
    kraft: { name: 'Kraft', a: '#d8ab78', b: '#b98350', c: '#8e5d33', ribbon: ['#f3efe6', '#cfc6b4'] },
    blush: { name: 'Blush', a: '#ffd7dd', b: '#f5a9b8', c: '#cf7488', ribbon: ['#c8213f', '#8a0f2a'] },
    sage: { name: 'Sage', a: '#c7dcc0', b: '#93b58e', c: '#5f8763', ribbon: ['#fff3d2', '#dcc88f'] },
    night: { name: 'Midnight', a: '#48508f', b: '#2b3068', c: '#171a40', ribbon: ['#ffd768', '#c9942a'] }
  };

  function poly(c, pts) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); }
  function shade(c, x0, y0, x1, y1, stops) { var g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; }

  var KNOT = 3.35;
  function wrapBack(c, P) {
    [[-3.05, -.55, -1.5, -2.15, .1], [3.05, -.6, 1.55, -2.1, -.1]].forEach(function (q) {
      poly(c, [[0, KNOT], [q[0], q[1]], [q[2], q[3]], [q[4] * 3, -1.7]]);
      c.fillStyle = shade(c, q[0], q[1], 0, KNOT, [[0, P.a], [.5, P.b], [1, P.c]]); c.fill();
      c.lineWidth = .03; c.strokeStyle = 'rgba(255,255,255,.35)'; c.stroke();
    });
  }
  function greens(c, k) {
    [[-2.35, -1.25, -.75], [2.1, -1.2, .7], [-1.1, -2.45, -.3], [1.2, -2.4, .32], [-2.7, .25, -1.12], [2.2, .1, 1]].forEach(function (q, i) {
      var kk = spring(clamp(k * 1.7 - i * .1)); if (kk <= 0) return;
      c.save(); c.translate(q[0] * .55, q[1] * .55 + .5); c.rotate(q[2]); c.scale(kk, kk);
      if (i % 2) {
        c.strokeStyle = '#7d9a6a'; c.lineWidth = .035; c.lineCap = 'round';
        for (var j = 0; j < 9; j++) { var x = (odd(j + i) - .5) * 1.05, y = -1.2 - odd(j * 2 + i) * .75; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * .3, y * .6, x, y); c.stroke(); disc(c, x, y, .095); c.fillStyle = '#fffdf6'; c.fill(); disc(c, x, y, .035); c.fillStyle = '#e9d9a0'; c.fill(); }
      } else {
        c.strokeStyle = '#5d8a78'; c.lineWidth = .05; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -2.1); c.stroke();
        for (j = 0; j < 10; j++) { c.save(); c.translate(0, -.5 - j * .17); c.rotate((j % 2 ? 1 : -1) * 1.05); c.beginPath(); c.ellipse(0, -.24, .15 - j * .006, .25 - j * .01, 0, 0, TAU); c.fillStyle = j % 3 ? '#8dbba4' : '#6fa38d'; c.fill(); c.restore(); }
      }
      c.restore();
    });
  }
  /* Leaves behind the heads, so no gap shows bare paper. */
  function bed(c, k) {
    for (var i = 0; i < 13; i++) {
      var kk = spring(clamp(k * 1.6 - odd(i) * .5)), a = (i / 12 - .5) * 3.1; if (kk <= 0) continue;
      c.save(); c.translate(Math.sin(a) * .7, .5); c.rotate(a); c.scale(kk * 1.05, kk * (1.5 + odd(i + 3) * .45)); leaf(c, 'oval', 1.25); c.restore();
    }
  }
  function wrapFront(c, P, k) {
    /* Tail under the knot */
    poly(c, [[-.3, KNOT], [-.98, KNOT + 1.2], [-.3, KNOT + 1.02], [.12, KNOT + 1.26], [.55, KNOT + 1], [1, KNOT + 1.16], [.3, KNOT]]);
    c.fillStyle = shade(c, 0, KNOT, 0, KNOT + 1.2, [[0, P.c], [1, P.a]]); c.fill();
    /* Left sheet, then the right one folded over it */
    c.beginPath(); c.moveTo(-3, .1); c.quadraticCurveTo(-1.7, 1.35, .5, 1.62); c.lineTo(.3, KNOT); c.lineTo(-.34, KNOT); c.quadraticCurveTo(-1.5, 2, -3, .1); c.closePath();
    c.fillStyle = shade(c, -2.7, .2, .5, 2.6, [[0, P.a], [.45, P.b], [1, P.c]]); c.fill();
    c.save(); c.shadowColor = 'rgba(30,10,20,.38)'; c.shadowBlur = 14; c.shadowOffsetX = -3;
    c.beginPath(); c.moveTo(3, .05); c.quadraticCurveTo(1.2, .95, -.95, 1.78); c.lineTo(-.34, KNOT); c.lineTo(.34, KNOT); c.quadraticCurveTo(1.5, 2, 3, .05); c.closePath();
    c.fillStyle = shade(c, 2.7, .1, -.5, 2.9, [[0, P.a], [.5, P.b], [1, P.c]]); c.fill(); c.restore();
    c.beginPath(); c.moveTo(3, .05); c.quadraticCurveTo(1.2, .95, -.95, 1.78); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = .045; c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.09)'; c.lineWidth = .04; c.beginPath();
    [[2.1, .62], [1.3, 1.02], [.4, 1.4], [-1.9, 1.05], [-1.3, 1.5]].forEach(function (q) { c.moveTo(q[0], q[1]); c.quadraticCurveTo(q[0] * .5, 2.1, q[0] * .1, KNOT - .1); }); c.stroke();
    /* Bow */
    var b = spring(clamp((k - .55) / .45)); if (b <= 0) return;
    c.save(); c.translate(0, KNOT); c.fillStyle = shade(c, -.4, 0, .4, 0, [[0, P.ribbon[1]], [.5, P.ribbon[0]], [1, P.ribbon[1]]]); c.fillRect(-.37, -.15, .74, .3); c.scale(b, b);
    [-1, 1].forEach(function (s) {
      c.save(); c.scale(s, 1);
      c.beginPath(); c.moveTo(.02, .02); c.quadraticCurveTo(.5, .5, .55, 1.25); c.lineTo(.72, 1.02); c.lineTo(.93, 1.14); c.quadraticCurveTo(.72, .4, .1, -.04); c.closePath(); c.fillStyle = shade(c, 0, 0, .7, 1.2, [[0, P.ribbon[1]], [1, P.ribbon[0]]]); c.fill();
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(.35, -.72, 1.3, -.66, 1.2, -.05); c.bezierCurveTo(1.14, .42, .45, .36, 0, 0); c.fillStyle = shade(c, 0, 0, 1.2, -.2, [[0, P.ribbon[1]], [.45, P.ribbon[0]], [1, P.ribbon[0]]]); c.fill();
      c.beginPath(); c.moveTo(.18, -.03); c.bezierCurveTo(.5, -.36, .98, -.36, .95, -.05); c.bezierCurveTo(.9, .16, .5, .14, .18, -.03); c.fillStyle = P.ribbon[1]; c.fill(); c.restore();
    });
    c.beginPath(); c.ellipse(0, 0, .19, .23, 0, 0, TAU); c.fillStyle = P.ribbon[0]; c.fill(); c.restore();
  }

  function cloud(w) {
    var v = document.createElement('canvas'), h = w * .62; v.width = Math.ceil(w); v.height = Math.ceil(h);
    var c = v.getContext('2d'), B = [[.2, .62, .15], [.36, .44, .2], [.57, .36, .23], [.76, .52, .18], [.86, .66, .11], [.5, .64, .22], [.33, .66, .17], [.68, .68, .17]];
    c.beginPath(); B.forEach(function (b) { c.moveTo((b[0] + b[2]) * w, b[1] * h); c.arc(b[0] * w, b[1] * h, b[2] * w * .8, 0, TAU); }); c.save(); c.clip();
    c.fillStyle = shade(c, 0, 0, 0, h, [[0, '#ffffff'], [.5, '#dfe6fb'], [1, '#93a3d6']]); c.fillRect(0, 0, w, h);
    B.slice(0, 5).forEach(function (b) { c.save(); c.translate(b[0] * w, b[1] * h); disc(c, 0, 0, b[2] * w * .8); c.fillStyle = round(c, b[2] * w * .8, [[0, 'rgba(255,255,255,.95)'], [.6, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']], -b[2] * w * .2, -b[2] * w * .3); c.fill(); c.restore(); });
    c.restore(); return v;
  }

  window.Flowers = { warm: function (kind, px) { sprite(kind, px * KINDS[kind].size); }, KINDS: KINDS, PAPER: PAPER, NEST: NEST, KNOT: KNOT, head: head, stem: stem, wrapBack: wrapBack, wrapFront: wrapFront, greens: greens, bed: bed, SCALE: { 3: 1.3, 4: 1.16, 5: 1.06, 6: 1, 7: 1 }, cloud: cloud, clamp: clamp, mix: mix, soft: soft, spring: spring, odd: odd };
})();
