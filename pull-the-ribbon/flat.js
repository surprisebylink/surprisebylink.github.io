/* A gift box with a bow. Pull the ribbon: it comes loose, flies up and writes the words in one line of silk.
   The joined-up alphabet was drawn for this page. The words come from the link after "#r=" and are not uploaded. */
(function () {
  'use strict';
  /* One-line joined letters. Baseline at 10, small letters from 5, tall ones from 0, tails down to 15.
     The first line of each runs in and out along the baseline; the rest (dots, bars) are laid on top. */
  var ABC = {
    a: [9, 'M0 10C2 9.600 4 5 6.500 5.200C2.500 4.200 1.200 10 3.800 10C5.500 10 6.400 7 6.600 5.200C6.200 8 6.300 10 9 10'],
    b: [8.4, 'M0 10C3 8 5 2 3.800 0C2.200-.6 1.800 5 2.200 8C2.400 10.600 6.400 10.600 6.300 7.400C6.200 5.200 3.400 5.400 2.500 8.200C4 10.400 6.500 10 8.400 10'],
    c: [7.8, 'M0 10C2 9 4 5 6.200 5.900C4.500 4 1.600 6 2 8.200C2.400 10.600 5.500 10.200 7.800 10'],
    d: [9.4, 'M0 10C2 9.600 4 5 6.500 5.400C2.500 4.200 1.200 10 3.800 10C6 10 7.600 3 7.500 0C6.600 4 6 10 9.400 10'],
    e: [7.6, 'M0 10C3 9.500 6 7 5.200 5.400C4.200 4 1.800 6 2 8.200C2.300 10.600 5.300 10.200 7.600 10'],
    f: [7.4, 'M0 10C3 8 6 2 4.600 .2C3-.8 2.500 6 2.500 13.500C2.700 16 5 14 4.300 11C4 9.700 5.500 10 7.400 10'],
    g: [9.2, 'M0 10C2 9.600 4 5 6.500 5.200C2.500 4.200 1.200 10 3.800 10C5.500 10 6.400 7 6.600 5.200C6.500 9 6.600 14.500 4.400 15C2 15 4 11.500 9.200 10'],
    h: [8.6, 'M0 10C3 8 5 2 3.800 0C2.200-.6 2 5 1.800 10C2.600 6.500 5.800 3.800 6 6.500C6.100 8.500 5.500 10 8.600 10'],
    i: [5.8, 'M0 10C1.600 9 3 7 3.400 5C3 8 3 10 5.800 10M3.500 2.400L4.200 2.900'],
    j: [5.8, 'M0 10C1.600 9 3 7 3.400 5C3.400 9 3.600 14.500 1.400 15C-.6 15 1 11.500 5.800 10M3.500 2.400L4.200 2.900'],
    k: [8.2, 'M0 10C3 8 5 2 3.800 0C2.200-.6 2 5 1.800 10C2.600 7 5.700 4 5.900 5.800C5.900 7.400 3.600 7.600 2.700 7.600C4.500 7.600 5 10 8.200 10'],
    l: [6, 'M0 10C3 8 5 2 3.800 0C2.200-.6 1.600 4 1.900 8C2.200 10.400 4 10 6 10'],
    m: [11, 'M0 10C1 8 1.800 5 2.600 5.200C3.400 5.400 2.400 8 2 10C2.800 7 4.800 4.400 5.400 5.600C5.800 6.600 5.200 8.500 4.900 10C5.600 7 7.800 4.400 8.500 5.600C9 7 7.800 10 11 10'],
    n: [8.2, 'M0 10C1 8 1.800 5 2.600 5.200C3.400 5.400 2.400 8 2 10C2.800 7 5 4.400 5.700 5.600C6.200 7 5 10 8.200 10'],
    o: [9, 'M0 10C1.600 10.100 3 10.300 4.600 10.300C8.200 10.300 8.200 4.900 4.900 4.900C1.500 4.900 1.500 10.300 4.900 10.300C6.600 10.300 7.600 10 9 10'],
    p: [9, 'M0 10C1.600 9 3 7 3.400 5C3 9 2.600 12 2.400 15C2.600 11 3 6 5.400 5.200C8 5 7.600 10 5 10C4 10 3.400 9.600 3.100 9C4.500 10.400 7 10 9 10'],
    q: [9.4, 'M0 10C2 9.600 4 5 6.500 5.200C2.500 4.200 1.200 10 3.800 10C5.500 10 6.400 7 6.600 5.200C6.300 9 6 12 6.200 15C7.600 14 7 11 9.400 10'],
    r: [7.6, 'M0 10C1.500 9 2.500 6 2.700 3.900C3.100 5.900 5 5.900 6 5C5.300 7 4.700 10 7.600 10'],
    s: [7.2, 'M0 10C2 9 3.600 6.500 4 4.500C4 6.500 6.200 8 5.100 9.600C4.100 10.700 2.400 10.200 1.800 9.200C3.500 10.400 5.500 10 7.200 10'],
    t: [6.6, 'M0 10C2 8 3.600 4 3.900 .8C3.200 5 2.200 10 4.400 10C5.200 10 5.800 10 6.600 10M1.300 4L6.600 3.500'],
    u: [9.2, 'M0 10C1.600 9 2.800 7 3 5C2.400 8 2.200 10 4 10C5.800 10 6.800 7 7 5C6.600 8 6.600 10 9.200 10'],
    v: [8.6, 'M0 10C1.500 10 2.700 10.100 3.900 10.100L1.500 5L3.900 10.100L6.500 5C6.700 4.600 7.200 4.600 7.500 4.900C7.200 4.600 6.700 4.600 6.500 5L3.900 10.100C5.500 10.100 7 10 8.600 10'],
    w: [11.8, 'M0 10C1.600 9 2.600 7 2.800 5C2.200 8 2.200 10 3.700 10C5.200 10 6 7.500 6.200 5C5.600 8 5.700 10 7.200 10C8.900 10 9.700 7 9.400 5C9.600 6.600 10.300 9.400 11.800 10'],
    x: [8, 'M0 10C1.400 8 2.200 5 3.200 5.200C4.600 5.600 4.400 10 6 10C6.700 10 7.300 10 8 10M6.500 5.200L1.500 10'],
    y: [9.4, 'M0 10C1.600 9 2.800 7 3 5C2.400 8 2.200 10 4 10C5.800 10 6.800 7 7 5C7 9 7.200 14.500 5 15C2.600 15 4.600 11.500 9.400 10'],
    z: [8.4, 'M0 10C1.600 9 2.400 6 3.600 5.200C5.400 5 5.200 7.500 2.600 10C5.200 9 6 11 5.400 13C4.800 15.500 2.600 15 3 13.500C3.400 12 6 10.400 8.400 10'],
    0: [8, 'M0 10C2.600 10-.4 1.500 4 1.500C8 1.500 7.500 10 4 10C1.500 10 1 6 2 4M4 10L8 10'], 1: [5, 'M0 10L.6 10M1.200 4L3.200 1.500L2.900 10L5 10'], 2: [8, 'M0 10L.6 10M1.200 4C1.500 .6 7 .6 6.200 4C5.600 6.500 2 8 1 10L8 10'], 3: [7.6, 'M0 10L.6 10M1.200 2.600C3.500 .4 7.500 3 3.500 5.300C8.500 5.500 6 11.500 1 9.300M4 10L7.600 10'], 4: [8, 'M0 10L.6 10M4.500 1.500L1 7L7.200 7M5.500 4.500L5.200 10L8 10'],
    5: [7.6, 'M0 10L.6 10M6.500 1.500L2.400 1.500L1.800 5C7.500 3.800 7.500 11.500 1.200 9.400M4 10L7.600 10'], 6: [8, 'M0 10L.6 10M5.800 1.500C2 3 .6 7 1.800 8.800C3.400 11 7 9.800 6.400 7C5.600 4.800 2 5.500 1.500 7.800M4 10L8 10'], 7: [7.2, 'M0 10L.6 10M1 1.500L6.800 1.500L3 10L7.200 10'], 8: [7.8, 'M0 10L.6 10M4 5.300C-.4 3.800 2 1.500 4 1.500C6 1.500 8.300 3.800 4 5.300C-.8 7 1.600 10 4 10C6.400 10 8.600 7 4 5.300M4.500 10L7.800 10'], 9: [7.6, 'M0 10L.6 10M6.400 3.200C5 .4 .6 1.400 1.300 4.200C2 6.400 6 6 6.400 3.200C6.700 6 5 9 2.400 10L7.600 10'],
    '!': [3.6, 'M0 10L.4 10M2.600 1.500L1.900 7M1.600 9.400L1.600 10'], '?': [6, 'M0 10L.4 10M1 3.400C1.300 .6 6 .8 5.400 3.800C5 5.600 3 5.400 2.800 7.200M2.600 9.400L2.600 10'], '&': [8.4, 'M0 10L.4 10M7.400 10L2.200 3.600C.6 .6 5.800 .4 5 3.200C4.200 5.400 .8 6 .8 8C1.200 11 6 10.600 7 6.800M7.400 10L8.400 10'], "'": [2.4, 'M0 10L2.400 10M1.700 0L1.300 2.400'], '-': [5, 'M0 10L.3 10M.8 7.200L4.200 7.200'], '.': [2.6, 'M0 10L2.600 10'], ',': [2.6, 'M0 10L2.600 10M1.600 10L.9 12']
  };
  var LOOK = { red: { t: ['#7c0b18', '#c81d30', '#ff8d8d'], bg: ['#eef3f8', '#c3d3e2'], ink: '#33202a' }, green: { t: ['#083f2c', '#17825a', '#8fe3bb'], bg: ['#fbf3e4', '#ecd9b8'], ink: '#2b2a1c' }, blue: { t: ['#10225f', '#2f55c4', '#a5c3ff'], bg: ['#fdeef0', '#f0cdd4'], ink: '#2c2233' }, gold: { t: ['#6d4508', '#d79a26', '#ffecb0'], bg: ['#1f2b52', '#10162f'], ink: '#ffffff' } };
  /* The box and the room behind it were modelled and rendered for this page. Until the pictures arrive, plain shapes stand in. */
  var PIC = {}, BOX = [-190.5, -352, 381, 381], ROOM = [761.700, 732.700, 409.600];
  function pic(n) { if (PIC[n]) return PIC[n].ok ? PIC[n] : null; var i = PIC[n] = new Image(); i.decoding = 'async'; i.onload = function () { i.ok = 1; }; i.src = 'art/' + n + '.webp'; return null; }
  var $ = function (i) { return document.getElementById(i); }, KX = -58, P, D, g, art = $('art'), stage = 'tied', S, rub = 0, since = 0, pull = 0, tip = null, grab = null, head = 0, lines = [], total = 0, tones = [], lid = 0, slip = 0, built = '', byKey = false, timers = [], Q = LOOK.red;
  var probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), CACHE = {};
  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function plain(s) { return s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u2013|\u2014/g, '-').replace(/\u00df/g, 'ss').replace(/\u00e6/g, 'ae').replace(/\u0153/g, 'oe').replace(/\u00f8/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function odd(s) { return Array.from(plain(s)).find(function (c) { return c !== ' ' && !Object.prototype.hasOwnProperty.call(ABC, c); }); }
  function glyph(c) {
    if (CACHE[c]) return CACHE[c]; var parts = ABC[c][1].split('M').slice(1).map(function (d) { probe.setAttribute('d', 'M' + d); var n = Math.max(2, Math.ceil(probe.getTotalLength() / .3)), out = []; for (var i = 0; i <= n; i++) { var p = probe.getPointAtLength(probe.getTotalLength() * i / n); out.push([p.x, p.y]); } return out; });
    return CACHE[c] = { w: ABC[c][0], main: parts[0], more: parts.slice(1) };
  }
  function width(words) { return words.reduce(function (a, w) { return a + Array.from(w).reduce(function (b, c) { return b + ABC[c][0]; }, 0); }, 0) + (words.length - 1) * 4.500; }
  /* Lays the words out in the space there is and turns every line into one long path of points. */
  function build() {
    var W = D.W, H = D.H, wide = D.wide, area = wide ? [W * .04, H * .14, W * .46, H * (H < 460 ? .56 : .66)] : [14, P.isRecipient ? 104 : 58, W - 28, H * .4], key = [P.state.m, W, H, P.isRecipient].join('|'); if (key === built) return; built = key;
    var words = plain(P.state.m || 'your words').split(' ').filter(Boolean), best = null;
    for (var n = 1; n <= Math.min(4, words.length); n++) {
      var goal = width(words) / n, L = [], l = []; words.forEach(function (w) { if (l.length && L.length < n - 1 && width(l.concat(w)) > goal * 1.15) { L.push(l); l = []; } l.push(w); }); L.push(l);
      var k = Math.min(area[2] / (Math.max.apply(null, L.map(width)) + 19), area[3] / (L.length * 15.500 + 3), 17); if (!best || k > best.k) best = { L: L, k: k };
    }
    var k2 = best.k, y0 = area[1] + (area[3] - (best.L.length * 15.500) * k2) / 2; total = 0;
    lines = best.L.map(function (ws, i) {
      var x = 0, p = [], more = []; ws.forEach(function (w, j) { if (j) x += 4.500; Array.from(w).forEach(function (c) { var q = glyph(c); q.main.forEach(function (a) { p.push([a[0] + x, a[1]]); }); q.more.forEach(function (m) { more.push({ at: p.length, p: m.map(function (a) { return [a[0] + x, a[1]]; }) }); }); x += q.w; }); });
      var lead = [], tail = [], t; for (t = 0; t < 1; t += .05) lead.push([-9 + 9 * t, 10 + Math.sin(t * 6.28) * 1.300]); for (t = .05; t <= 1; t += .05) tail.push([x + 7 * t, 10 - Math.sin(t * 5.500) * 1.900]); more.forEach(function (m) { m.at += lead.length; });
      p = lead.concat(p, tail); for (var r = 0; r < 2; r++) p = p.map(function (a, n) { var b = p[n - 1] || a, c = p[n + 1] || a; return [(a[0] * 2 + b[0] + c[0]) / 4, (a[1] * 2 + b[1] + c[1]) / 4]; });
      var ox = area[0] + (area[2] - x * k2) / 2, oy = y0 + i * 15.500 * k2, put = function (a) { return [ox + (a[0] - (a[1] - 10) * .22) * k2, oy + a[1] * k2]; };
      var o = { p: p.map(put), more: more.map(function (m) { return { at: m.at, p: m.p.map(put) }; }), from: total, w: k2 * .66 }; total += p.length; return o;
    });
  }
  function mix(a, b, t) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = function (s) { return Math.round(((A >> s) & 255) + (((B >> s) & 255) - ((A >> s) & 255)) * t); }; return 'rgb(' + f(16) + ',' + f(8) + ',' + f(0) + ')'; }
  function paint(c) { Q = LOOK[c]; tones = []; for (var i = 0; i < 24; i++) { var t = i / 23; tones.push(t < .6 ? mix(Q.t[0], Q.t[1], t / .6) : mix(Q.t[1], Q.t[2], (t - .6) / .4)); } }
  /* Silk: a flat band held at one angle, like a broad pen. The shade follows the direction it runs in, so it looks folded. */
  function silk(p, n, w, t) {
    if (n < 2) return; var ax = Math.cos(-.75) * w, ay = Math.sin(-.75) * w, i; n = Math.min(n, p.length);
    g.save(); g.globalAlpha = .13; g.strokeStyle = '#0a1024'; g.lineWidth = w * 1.500; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0][0] + w * .5, p[0][1] + w * .9); for (i = 1; i < n; i++) g.lineTo(p[i][0] + w * .5, p[i][1] + w * .9); g.stroke(); g.restore();
    g.lineWidth = Math.max(.8, w * .34); g.lineJoin = 'round';
    for (i = 1; i < n; i++) {
      var a = p[i - 1], b = p[i], th = Math.atan2(b[1] - a[1], b[0] - a[0]), s = .5 + .5 * Math.cos(2 * (th + .75) + 1.900 + Math.sin(i * .045 + t * .9) * .75), c = tones[Math.max(0, Math.min(23, Math.round(s * 23)))];
      g.fillStyle = g.strokeStyle = c; g.beginPath(); g.moveTo(a[0] - ax, a[1] - ay); g.lineTo(b[0] - ax, b[1] - ay); g.lineTo(b[0] + ax, b[1] + ay); g.lineTo(a[0] + ax, a[1] + ay); g.closePath(); g.fill(); g.stroke();
    }
  }
  function curve(a, b, c, d, n) { var o = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); } return o; }

  function untie() {
    if (stage !== 'tied') return; stage = 'fly'; since = 0; grab = null; P.say(''); PlayDraw.help(''); document.body.classList.add('is-late'); S.duck(1.200); if (!S.play('fly', .9)) { D.hiss(.7, .22, 3200); D.note(420, .5, .06, 'sine', 900); }
    if (P.reduce) finish();
  }
  /* The button that pulls for them: after three seconds, or when a pull was too short. */
  function offer() { if (stage === 'tied' && !grab) PlayDraw.help('Pull the ribbon'); }
  function finish() {
    stage = 'done'; head = total + 99; since = 0; $('plain').textContent = P.state.m; if (!S.play('open', .75)) [523, 659, 784, 1047].forEach(function (f, i) { later(i * 100, function () { D.note(f, .9, .08); }); });
    later(P.reduce ? 0 : 700, function () { tuck(); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } });
  }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; S.hear(); untie(); });

  var Ph = window.RibbonPhotos({ pictures: function () { if (stage === 'done') tuck(); } });
  function tuck() { PlayDraw.card('', P.state.n || (P.state.f && 'From ' + P.state.f), P.state.n && P.state.f); Ph.prints(true); P.say(P.isRecipient ? Ph.why || '' : ''); }
  P = window.SurprisePlay({
    key: 'r', first: 'words', share: ['There is a box for you', 'I wrapped something for you. Pull the ribbon.'],
    title: function () { return 'There is a box for you'; },
    read: function (v, r) { return { m: v('f-m'), n: v('f-note'), to: v('f-to'), f: v('f-from'), c: r('silk'), p: Ph.read() }; },
    normalize: function (d) { return { m: P.text(d.m, 28), n: P.text(d.n, 120), to: P.text(d.to, 20), f: P.text(d.f, 24), c: Object.prototype.hasOwnProperty.call(LOOK, d.c) ? d.c : 'red', p: Ph.clean(d.p) }; },
    pack: function (s) { var o = { m: s.m }; ['n', 'to', 'f', 'p'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'red') o.c = s.c; return o; },
    missing: function (s) { var x = s.m && odd(s.m); return !s.m ? ['words', 'Write the words for the ribbon'] : x ? ['words', 'The ribbon cannot write \u201c' + x + '\u201d yet'] : Ph.missing(s); },
    show: function (s, step) {
      timers.forEach(clearTimeout); timers = []; paint(s.c); $('stage').style.setProperty('--say', Q.ink); document.body.classList.remove('is-late'); $('plain').textContent = ''; since = 0; pull = 0; tip = grab = null; stage = ''; Ph.show(s);
      if (step === 'words' || step === 'box') { if (odd(s.m)) s = P.state = Object.assign({}, s, { m: Array.from(plain(s.m)).filter(function (c) { return c === ' ' || ABC[c]; }).join('').trim() }); stage = 'done'; head = 1e6; lid = 1; slip = 1; P.say(''); PlayDraw.help(''); tuck(); return; }
      stage = 'tied'; head = 0; lid = 0; slip = 0; PlayDraw.card('', ''); P.say(s.to ? s.to + ', pull the ribbon.' : 'Pull the ribbon.'); PlayDraw.help('Pull the ribbon', !P.reduce); later(3000, offer);
    }
  });
  Ph.use(P); D = window.PlayDraw(P, art); g = D.g; S = window.PlaySound(P, {"music": [0.15, 20.78, 0.34, 1], "slide": [0.15, 0.87, 0.5]}, ['slide', 'fly', 'open', 'music']);
  var REST = [34, -176];
  art.addEventListener('pointerdown', function (e) { var p = D.at(e); if (stage !== 'tied' || (Math.hypot(p[0] - KX, p[1] + 246) > 105 && Math.hypot(p[0] - REST[0], p[1] - REST[1]) > 60)) return; S.hear(); byKey = false; grab = p; tip = p; art.setPointerCapture(e.pointerId); });
  art.addEventListener('pointermove', function (e) { if (!grab) return; tip = D.at(e); var d = Math.hypot(tip[0] - grab[0], tip[1] - grab[1]); if (Math.abs(d / 150 - pull) > .01) rub = 1; if (!S.has('slide') && d / 150 - pull > .12) D.hiss(.12, .06, 3600); pull = Math.max(pull * .98, Math.min(1, d / 150)); if (pull >= 1) untie(); });
  ['pointerup', 'pointercancel'].forEach(function (n) { art.addEventListener(n, function () { if (grab && stage === 'tied' && pull > .15) P.say('Further. All the way.'); var was = grab; grab = null; if (was) offer(); }); });

  /* The flat band that runs down the front, woven, with a thin shadow on the paper. */
  function strap(y, h) {
    if (slip >= 1) return; g.save(); g.globalAlpha = 1 - slip; g.translate(0, -slip * 60); g.fillStyle = 'rgba(60,30,20,.10)'; g.fillRect(KX - 19, y, 40, h); g.fillStyle = 'rgba(60,30,20,.16)'; g.fillRect(KX - 17.500, y, 36, h);
    var r = g.createLinearGradient(KX - 17, 0, KX + 17, 0); [[0, 0, 0], [.08, .55, 0], [.3, 1, 0], [.5, 1, .55], [.62, 1, .2], [.86, .8, 0], [.94, .4, 0], [1, .1, 0]].forEach(function (q) { r.addColorStop(q[0], q[2] ? mix(Q.t[1], Q.t[2], q[2]) : mix(Q.t[0], Q.t[1], q[1])); }); g.fillStyle = r; g.fillRect(KX - 17, y, 34, h);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (var i = y; i < y + h; i += 2.400) g.fillRect(KX - 17, i, 34, .9); g.restore();
  }
  function box(t) {
    var body = pic('body'), top = pic('lid'), open = pic('inside'); if (!body || !top || !open) return plainBox(t);
    var o = lid * lid * (3 - 2 * lid), foil = g.createLinearGradient(-20, -120, 110, -50), s = P.reduce ? .4 : (t * .22) % 1.600 - .3; foil.addColorStop(0, '#8f5f12'); [[-.16, '#b98022'], [0, '#ffe9a8'], [.16, '#b98022']].forEach(function (q) { foil.addColorStop(Math.max(.01, Math.min(.99, s + q[0])), q[1]); }); foil.addColorStop(1, '#94651a');
    g.drawImage(o > .01 ? open : body, BOX[0], BOX[1], BOX[2], BOX[3]);
    D.label('For', 39, -118, 19, 100, foil); D.label(P.state.to || 'you', 39, -88, 38, 106, foil); strap(-173, 173);
    if (o > .01) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = o * (.6 + (P.reduce ? 0 : .06 * Math.sin(t * 2))); var l = g.createRadialGradient(0, -190, 8, 0, -190, 210); l.addColorStop(0, 'rgba(255,226,150,.9)'); l.addColorStop(.4, 'rgba(255,206,120,.32)'); l.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = l; g.fillRect(-220, -410, 440, 400); g.restore(); }
    g.save(); g.translate(-126, -176); g.rotate(-o * .5); g.translate(126, 176 - o * 26); g.drawImage(top, BOX[0], BOX[1], BOX[2], BOX[3]); strap(-232, 58); g.restore();
  }
  function room() {
    var im = pic('bg-' + P.state.c); if (!im) return false; D.scene(); g.drawImage(im, -ROOM[0], -ROOM[1], ROOM[0] * 2, ROOM[1] + ROOM[2]); D.page(); return true;
  }
  function plainBox(t) {
    var foil = g.createLinearGradient(-20, -120, 130, -60), s = P.reduce ? .4 : (t * .22) % 1.6 - .3; foil.addColorStop(0, '#9a6a16'); [[-.16, '#c9962f'], [0, '#fff4c4'], [.16, '#c9962f']].forEach(function (q) { foil.addColorStop(Math.max(.01, Math.min(.99, s + q[0])), q[1]); }); foil.addColorStop(1, '#a87420');
    g.fillStyle = 'rgba(15,20,40,.18)'; D.ell(0, -8, 150, 13); var o = lid * lid * (3 - 2 * lid);
    if (o > .01) { g.fillStyle = '#b9ab96'; g.fillRect(-116, -196, 232, 40); g.globalAlpha = o * .75; var l = g.createLinearGradient(0, -330, 0, -190); l.addColorStop(0, 'rgba(255,240,190,0)'); l.addColorStop(1, 'rgba(255,240,190,.95)'); g.fillStyle = l; D.poly([[-116, -190], [116, -190], [170, -330], [-170, -330]]); g.globalAlpha = 1; }
    var b = g.createLinearGradient(-120, 0, 120, 0); b.addColorStop(0, '#fffdf8'); b.addColorStop(.7, '#f3ebdd'); b.addColorStop(1, '#ddd0bb'); g.fillStyle = b; g.fillRect(-120, -188, 240, 178); g.fillStyle = 'rgba(80,60,30,.10)'; g.fillRect(-120, -188, 240, 12);
    g.strokeStyle = foil; g.lineWidth = 2.500; g.strokeRect(-26, -148, 130, 104); g.lineWidth = 1; g.strokeRect(-21, -143, 120, 94); D.label(P.state.to ? 'For' : 'For', 39, -120, 20, 100, foil); D.label(P.state.to || 'you', 39, -86, 40, 108, foil); g.fillStyle = foil; [-14, 0, 14].forEach(function (x) { D.ell(39 + x, -60, 2.500, 2.500); });
    var ribbon = function (y, h) { if (slip >= 1) return; g.save(); g.globalAlpha = 1 - slip; g.translate(0, -slip * 60); var r = g.createLinearGradient(KX - 17, 0, KX + 17, 0); r.addColorStop(0, Q.t[0]); r.addColorStop(.3, Q.t[1]); r.addColorStop(.55, Q.t[2]); r.addColorStop(.8, Q.t[1]); r.addColorStop(1, Q.t[0]); g.fillStyle = r; g.fillRect(KX - 17, y, 34, h); g.restore(); };
    ribbon(-188, 178); g.save(); g.translate(-128, -186); g.rotate(-o * .5); g.translate(128, 186 - o * 26); g.fillStyle = b; D.rr(-128, -228, 256, 44, 4); g.fillStyle = 'rgba(80,60,30,.12)'; g.fillRect(-128, -190, 256, 6); ribbon(-228, 44); g.restore();
  }
  function bow(t) {
    if (slip >= 1) return; var y = -230, k = 1 - pull * .82, tied = stage === 'tied', w = 13; g.save(); g.globalAlpha = 1 - slip; if (!tied) g.translate(0, -slip * 90);
    var sway = P.reduce ? 0 : Math.sin(t * 1.800) * 3, end = tip && tied && (grab || pull > .02) ? tip : [REST[0] + sway, REST[1]];
    silk(curve([KX, y], [KX - 30, y + 6], [KX - 60, y + 20], [KX - 82 * (1 - pull * .7), y + 62 * (1 - pull * .6)], 24), 25, w * .8, t);
    [-1, 1].forEach(function (s) { silk(curve([KX, y], [KX + s * 40 * k, y - 78 * k], [KX + s * 118 * k, y - 70 * k], [KX + s * 92 * k, y - 18 * k], 30).concat(curve([KX + s * 92 * k, y - 18 * k], [KX + s * 66 * k, y + 12 * k], [KX + s * 26 * k, y + 6 * k], [KX, y], 20)), 99, w * (.7 + .3 * k), t + s); });
    var far = Math.hypot(end[0] - KX, end[1] - y), sag = Math.max(0, 60 - far * .25); silk(curve([KX, y], [KX + (end[0] - KX) * .33, y + (end[1] - y) * .2 + sag * .6], [KX + (end[0] - KX) * .7, y + (end[1] - y) * .75 + sag], end, 40), 41, w * .8, t);
    g.fillStyle = Q.t[1]; D.rr(KX - 15, y - 14, 30, 28, 9); g.fillStyle = Q.t[2]; g.globalAlpha *= .6; D.rr(KX - 8, y - 11, 9, 20, 5); g.restore();
  }
  function draw(dt, t) {
    D.page(); var b = g.createLinearGradient(0, 0, 0, D.H); b.addColorStop(0, Q.bg[0]); b.addColorStop(1, Q.bg[1]); g.fillStyle = b; g.fillRect(0, 0, D.W, D.H); room(); g.fillStyle = 'rgba(255,240,205,.55)'; for (var i = 0; i < 26; i++) { D.ell((i * 137.500) % D.W, (i * 83.100 + (P.reduce ? 0 : t * (6 + i % 5))) % D.H, (1.200 + i % 3) * .8, (1.200 + i % 3) * .8); }
    D.scene(); box(t); bow(t); D.page();
    if (stage === 'fly') { // 丝带从盒子上飞出去，绕到左边
      var s = [D.X + KX * D.S, D.Y - 230 * D.S], w = lines[0], e = w.p[0], c = curve(s, [s[0] + D.W * .35, s[1] - D.H * .3], [D.W * .1, e[1] + D.H * .3], e, 90), f = Math.min(1, since / .85), n0 = Math.floor(Math.max(0, f * 1.35 - .35) * 90), n1 = Math.floor(Math.min(1, f * 1.2) * 90); silk(c.slice(n0, n1 + 1), 99, w.w, t);
    }
    if (stage === 'write' || stage === 'done') lines.forEach(function (l) { var n = Math.floor(head - l.from); if (n < 2) return; silk(l.p, n, l.w, t); l.more.forEach(function (m) { if (n > m.at + 6) silk(m.p, 999, l.w * .85, t); }); });
    D.drawBits(dt);
  }
  document.body.classList.remove('is-late'); P.start(); if (window.RibbonAtEnd && P.isRecipient) { stage = 'fly'; P.say(''); PlayDraw.help(''); document.body.classList.add('is-late'); finish(); }
  D.loop(function (dt, t) {
    D.fit(330, 300, P.isRecipient ? 104 + D.H * .4 : 60 + D.H * .4); if (!D.wide) { D.S = Math.min(D.S, 1.25); } D.S = Math.max(D.S, D.X / ROOM[0], (D.W - D.X) / ROOM[0], D.Y / ROOM[1], (D.H - D.Y) / ROOM[2]); build(); since += dt; rub *= Math.exp(-dt * 9); S.level('slide', grab && rub > .25 ? 1 : 0, .05);
    if (stage === 'tied' && !grab) { pull += (0 - pull) * Math.min(1, dt * 7); if (pull < .02) tip = null; else if (tip) tip = [tip[0] + (REST[0] - tip[0]) * Math.min(1, dt * 7), tip[1] + (REST[1] - tip[1]) * Math.min(1, dt * 7)]; }
    if (stage !== 'tied') slip = Math.min(1, slip + dt * 2.600);
    if (stage === 'fly' && since > .85) { stage = 'write'; since = 0; head = 0; }
    if (stage === 'write') { head += dt * Math.max(230, total / 5); if (!S.has('music') && Math.random() < dt * 9) D.note(900 + Math.random() * 500, .12, .012, 'sine'); if (head > total + 12) finish(); }
    if (stage === 'done') lid = Math.min(1, lid + dt * 1.800);
    draw(dt, t);
  });
  window.__play = { Ph: Ph, get sounds() { return S.names; }, get stage() { return stage; }, get pull() { return pull; }, get spot() { return [D.X + REST[0] * D.S, D.Y + REST[1] * D.S, D.S]; }, get lines() { return lines.length; }, get ready() { return !!(pic('body') && pic('lid') && pic('inside') && pic('bg-' + P.state.c)); }, get bounds() { var x = [], y = []; lines.forEach(function (l) { l.p.forEach(function (a) { x.push(a[0]); y.push(a[1]); }); }); return [Math.min.apply(null, x), Math.min.apply(null, y), Math.max.apply(null, x), Math.max.apply(null, y)].map(Math.round); } };
})();
