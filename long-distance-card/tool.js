/* One line of the words in white. An emoji keeps its face: its light parts light up and its dark parts stay dark,
   each one measured against itself, so a red heart is lit as well. Used by the 3D version too. */
window.FarLine = function (k, l, x, y, f, s, font) {
  function pen(q) { q.fillStyle = '#fff'; q.font = font; q.textAlign = 'center'; q.textBaseline = 'alphabetic'; try { q.letterSpacing = k.letterSpacing || '0px'; } catch (e) {} }
  if (!/[\u2300-\u27bf\u2b00-\u2bff\u3000-\u33ff\ud800-\udfff\ufe0f\u00a9\u00ae]/.test(l)) { pen(k); k.fillText(l, x, y); return; }
  var c = document.createElement('canvas'), w = c.width = Math.ceil(x * 2 * s), h = c.height = Math.ceil(f * 1.9 * s), q = c.getContext('2d', { willReadFrequently: true }); q.scale(s, s); pen(q); q.fillText(l, x, f * 1.3);
  var im = q.getImageData(0, 0, w, h), p = im.data, X, Y, j, from = -1, R = [], at = 0, Z = .84;
  function lum(j) { return p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11; }
  function ink(j) { return p[j + 3] > 128 && (Math.min(p[j], p[j + 1], p[j + 2]) < 225); }
  for (X = 0; X <= w; X++) {
    var hit = false; if (X < w) for (Y = 0; Y < h && !hit; Y++) hit = ink((Y * w + X) * 4);
    if (hit && from < 0) from = X; if (hit || from < 0) continue;
    var n = [], N = 0, i; for (i = 0; i < 256; i++) n.push(0); for (Y = 0; Y < h; Y++) for (i = from; i < X; i++) { j = (Y * w + i) * 4; if (ink(j)) { n[lum(j) | 0]++; N++; } }
    var ref = 0, sum = 0; while (ref < 255 && sum < N * .7) sum += n[ref++];
    for (Y = 0; Y < h; Y++) for (i = Math.max(0, from - 1); i < Math.min(w, X + 1); i++) { j = (Y * w + i) * 4; if (p[j + 3]) p[j + 3] *= Math.max(0, Math.min(1, (lum(j) / ref - .58) / .22)); }
    R.push([Math.max(0, from - 1), Math.min(w, X + 1)]); from = -1;
  }
  for (j = 0; j < p.length; j += 4) p[j] = p[j + 1] = p[j + 2] = 255;
  q.putImageData(im, 0, 0);
  /* a little smaller, so it clears the tail of a letter above it */
  function put(a, b, z) { if (b > a) k.drawImage(c, a, 0, b - a, h, ((a + b) / 2 - (b - a) / 2 * z) / s, y - f * .34 - f * .96 * z, (b - a) * z / s, h / s * z); }
  R.forEach(function (r) { put(at, r[0], 1); put(r[0], r[1], Z); at = r[1]; }); put(at, w, 1);
};
/* The simple version: seven still pictures and a slow zoom, on a plain canvas. Used when there is no 3D, when the pictures are late, or when the device cannot keep up.
   Every scene is first drawn from shapes, so there is something to see before any picture arrives. */
window.FarFlat = function (img) {
  'use strict';
  /* where the lit window sits in each picture: three corners, as a share of the picture (top left, top right, bottom left) */
  var AT = /*QUADS*/{"t":[[0.1753,0.3004,0.8334,0.2968,0.1831,0.6927],[0.362,0.4116,0.6297,0.4189,0.3663,0.5756],[0.3093,0.4599,0.4031,0.4675,0.3124,0.5262],[0.2769,0.5074,0.3152,0.5124,0.2792,0.5318]],"w":[[0.3807,0.2406,0.6217,0.2361,0.3832,0.7532],[0.4475,0.3813,0.554,0.3839,0.4491,0.6088],[0.4617,0.4463,0.5018,0.4552,0.4626,0.5406],[0.4218,0.4755,0.4378,0.4812,0.4227,0.517]]}/*END*/;
  var N = 7, STOP = [0, .13, .27, .40, .55, .74, 1], PL = {}, WHO = {}, S = {}, card = null, CR = null, text = null, LN = null, glow = null, bits = [], set0 = '', shape = '', seen = {};
  function cl(x) { return Math.max(0, Math.min(1, x)); } function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function h(a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }
  var TINT = { gold: ['#ffcf7a', '#fff1cf', '#ff9a3c', '70,130,255'], rose: ['#ff8fae', '#ffe3ea', '#ff4f7e', '130,110,255'], aurora: ['#b4f5e2', '#f2fffb', '#4fd6b4', '60,190,230'] };
  function fetchAll() { if (PL[shape]) return; PL[shape] = []; for (var i = 0; i < N; i++) (function (i, s) { img('flat-' + s + i).then(function (p) { PL[s][i] = p; }).catch(function () {}); })(i, shape); }
  function set(s, note, at) { S = s; card = note; CR = at; if (!WHO[s.w]) { WHO[s.w] = 1; Promise.all([img(s.w), img(s.w + '-arm')]).then(function (p) { WHO[s.w] = p; }) /* both or neither: without the arm the sleeve ends at the elbow */.catch(function () {}); } if (set0 !== s.m + s.c) { set0 = s.m + s.c; words(); } }

  function words() {
    var c = text || document.createElement('canvas'), k = c.getContext('2d'), w = (S.m || 'Your words here').split(' '), best = null, F = '"Bricolage Grotesque", sans-serif'; c.width = c.height = 1024; text = c;
    if (w.length > 12) w = w.slice(0, 11).concat(w.slice(11).join(' '));
    function fit(L) { var f = 360; do { f -= 4; k.font = '800 ' + f + 'px ' + F; } while (f > 30 && L.some(function (l, i) { var y = Math.abs((i - (L.length - 1) / 2) * f * .94) + f * .36; return k.measureText(l).width / 2 > Math.sqrt(Math.max(1, 480 * 480 - y * y)); })); return f; }
    (function go(i, L) { if (i === w.length) { var f = fit(L); if (!best || f > best.f) best = { f: f, L: L }; return; } if (L.length > 4) return; for (var j = i + 1; j <= w.length; j++) go(j, L.concat(w.slice(i, j).join(' '))); })(0, []);
    LN = best; k.clearRect(0, 0, 1024, 1024); k.font = '800 ' + best.f + 'px ' + F; k.textAlign = 'center'; var T = TINT[S.c] || TINT.gold, q = k.createLinearGradient(0, 100, 0, 924); q.addColorStop(0, T[1]); q.addColorStop(.5, T[0]); q.addColorStop(1, T[1]); best.L.forEach(function (l, i) { window.FarLine(k, l, 512, 512 + (i - (best.L.length - 1) / 2) * best.f * .94 + best.f * .33, best.f, 1, '800 ' + best.f + 'px ' + F); }); k.globalCompositeOperation = 'source-in'; k.fillStyle = q; k.fillRect(0, 0, 1024, 1024);
    /* streets and lit houses inside the letters */
    k.globalCompositeOperation = 'source-atop'; k.strokeStyle = 'rgba(70,24,10,.30)'; k.lineWidth = 1.6; k.beginPath(); for (var i = 0; i < 1024; i += 13) { k.moveTo(i, 0); k.lineTo(i + 60 * Math.sin(i), 1024); k.moveTo(0, i); k.lineTo(1024, i + 50 * Math.cos(i)); } k.stroke(); k.fillStyle = 'rgba(255,255,255,.75)'; for (i = 0; i < 5200; i++) k.fillRect(h(i, 1) * 1024, h(i, 2) * 1024, 2, 2); k.globalCompositeOperation = 'source-over';
    glow = document.createElement('canvas'); glow.width = glow.height = 64; k = glow.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(text, 0, 0, 64, 64);
  }

  /* Somebody at a window, when the picture of them has not come */
  function someone(g, t) {
    var q = g.createRadialGradient(410, 190, 10, 360, 260, 620); q.addColorStop(0, '#fff0c4'); q.addColorStop(.3, '#f3ad55'); q.addColorStop(1, '#6a2b14'); g.fillStyle = q; g.fillRect(0, 0, 624, 780); var w = Math.sin(t * 5) * .35;
    g.fillStyle = g.strokeStyle = '#2c1410'; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(230, 230, 84, 0, 7); g.fill(); g.beginPath(); g.moveTo(40, 780); g.bezierCurveTo(30, 420, 120, 340, 230, 336); g.bezierCurveTo(350, 340, 420, 430, 410, 780); g.fill(); g.lineWidth = 58; g.beginPath(); g.moveTo(370, 420); g.lineTo(440, 330); g.lineTo(440 + Math.sin(w) * 110, 330 - Math.cos(w) * 110); g.stroke(); g.fillStyle = '#ead5b0'; g.fillRect(CR[0] * 624, CR[1] * 780, CR[2] * 624, CR[3] * 780);
  }
  function pane(g, a, t) { // the lit window, laid over its three corners
    g.save(); g.transform((a[2] - a[0]) / 624, (a[3] - a[1]) / 624, (a[4] - a[0]) / 780, (a[5] - a[1]) / 780, a[0], a[1]); var p = WHO[S.w]; if (p && p !== 1) { g.drawImage(p[0], 0, 0, 624, 780); g.drawImage(p[1], 385, 118.5, 160, 380); } else someone(g, t); if (card) g.drawImage(card, CR[0] * 624, CR[1] * 780, CR[2] * 624, CR[3] * 780); g.restore();
  }
  function shapes(g, i, W, H, t) {
    var q = g.createLinearGradient(0, 0, 0, H), x, y, k, n; if (i === 0) { g.fillStyle = '#4a2a25'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.18)'; for (y = 0; y < H; y += 14) for (x = (y / 14 & 1) * 17; x < W; x += 34) g.fillRect(x, y, 32, 1.5); return; }
    if (i < 4) { q.addColorStop(0, '#1a2352'); q.addColorStop(.45, '#7d4a5e'); q.addColorStop(.6, '#241d38'); g.fillStyle = q; g.fillRect(0, 0, W, H); n = [0, 5, 9, 16][i]; for (k = 0; k < 3; k++) for (x = 0; x < n; x++) { var bw = W / n * 1.06, bh = H * (.75 - k * .18) * (.55 + .45 * h(x, k + i * 7)), bx = x * W / n, by = H - bh * .9; g.fillStyle = ['#2b2a4c', '#26233f', '#1c1a31'][k]; g.fillRect(bx, by, bw, bh); var c = bw / 6; for (y = by + c; y < H; y += c * 1.4) for (var j = 0; j < 5; j++) if (h(x * 31 + j + k * 7, Math.round(y) + i) > .55) { g.fillStyle = 'rgba(255,203,120,.8)'; g.fillRect(bx + c * (j + .75), y, c * .5, c * .7); } } return; }
    g.fillStyle = '#080c20'; g.fillRect(0, 0, W, H); if (i === 6) { stars(g, W, H, t); ball(g, W, H, t); return; } g.strokeStyle = 'rgba(255,186,96,.55)'; g.lineWidth = i === 4 ? 1.6 : 1; g.beginPath(); n = i === 4 ? 26 : 13; for (x = -H; x < W + H; x += n) { g.moveTo(x, 0); g.lineTo(x + H * .2, H); g.moveTo(0, x); g.lineTo(W, x - W * .2); } g.stroke(); for (k = 0; k < 9; k++) { x = h(k, 3) * W; y = h(k, 5) * H; var r = Math.max(W, H) * .2; q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(150,164,210,.55)'); q.addColorStop(1, 'rgba(150,164,210,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
  }
  function stars(g, W, H, t) { for (var i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,255,255,' + (.25 + .5 * h(i, 9) * (.7 + .3 * Math.sin(t * 2 + i))) + ')'; g.fillRect(h(i, 1) * W, h(i, 2) * H, 1.6, 1.6); } }
  function rad0(W, H) { return .5 * Math.min(W * 1.13, H); }
  /* the planet's radius on screen: from the picture when there is one, else worked out the way the 3D version does */
  var RP = 0, DY = 0; function rad() { return RP; }
  function ball(g, W, H) { var r = rad(W, H), T = TINT[S.c] || TINT.gold, q = g.createRadialGradient(W / 2, H / 2, r * .9, W / 2, H / 2, r * 1.14); q.addColorStop(0, 'rgba(' + T[3] + ',.8)'); q.addColorStop(1, 'rgba(' + T[3] + ',0)'); g.fillStyle = q; g.beginPath(); g.arc(W / 2, H / 2, r * 1.14, 0, 7); g.fill(); q = g.createRadialGradient(W / 2 + r * .3, H / 2 - r * .3, r * .2, W / 2, H / 2, r); q.addColorStop(0, '#10204e'); q.addColorStop(.8, '#0a1434'); q.addColorStop(1, '#3c62c8'); g.fillStyle = q; g.beginPath(); g.arc(W / 2, H / 2, r, 0, 7); g.fill(); }

  function scene(g, i, W, H, s, z, al) {
    if (al <= 0) return; var P = PL[shape], p = P && P[i]; if (p && seen[i] !== 2) seen[i] = 1; if (!p) seen[i] = 2; /* a picture that comes while its scene is up waits for the next time */
    g.save(); g.globalAlpha = al; g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); var A, k = i === 6 && p ? RP / rad0(p.width, p.height) : Math.max(W / (p ? p.width : W), H / (p ? p.height : H)); if (i === 6) g.translate(0, DY); var w = (p ? p.width : W) * k, hh = (p ? p.height : H) * k, x = (W - w) / 2, y = (H - hh) / 2;
    if (p && seen[i] === 1) { if (i === 6) { stars(g, W, H, s.t); g.save(); g.beginPath(); g.arc(W / 2, H / 2, RP * 1.09, 0, 7); g.clip(); } g.drawImage(p, x, y, w, hh); if (i === 6) g.restore(); A = AT[shape] && AT[shape][i]; if (A) { A = A.map(function (v, j) { return j & 1 ? y + v * hh : x + v * w; }); pane(g, A, s.t); } }
    else { shapes(g, i, W, H, s.t); if (i < 4) { w = Math.min(W * .84, H * .42) * [1, .42, .12, .05][i]; x = W / 2 - w / 2; y = H / 2 - w * .625; g.fillStyle = '#c9b79c'; g.fillRect(x - w * .05, y - w * .05, w * 1.1, w * 1.35); pane(g, [x, y, x + w, y, x, y + w * 1.25], s.t); } }
    if (i === 6) lights(g, W, H, s); g.restore();
  }
  function lights(g, W, H, s) {
    var r = rad(W, H), a = r * 1.62, x = W / 2 - a / 2 + s.sx * r * .5, y = H / 2 - a / 2 + s.sy * r * .5; if (s.wave > 0) { g.save(); g.beginPath(); g.arc(W / 2, H / 2, r * Math.min(1, s.wave * 1.08), 0, 7); g.clip(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingQuality = 'high'; g.globalAlpha *= .5; g.drawImage(glow, x, y, a, a); g.globalAlpha *= 2; g.globalCompositeOperation = 'source-over'; g.drawImage(text, x, y, a, a); g.restore(); }
    for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.l -= s.dt; if (b.l <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * s.dt; b.y += b.vy * s.dt; b.vx *= 1 - s.dt * 1.6; b.vy = b.vy * (1 - s.dt * 1.6) + r * .06 * s.dt; g.globalAlpha = cl(b.l); g.fillStyle = b.c; g.beginPath(); g.arc(W / 2 + b.x * r, H / 2 + b.y * r, 1.7, 0, 7); g.fill(); }
  }
  function draw(g, W, H, s) {
    RP = s.r; DY = s.dy;     var sh = W > H ? 'w' : 't'; if (sh !== shape) { shape = sh; seen = {}; fetchAll(); } if (s.Z <= 0) seen = {}; var i = 0; while (i < N - 2 && s.Z >= STOP[i + 1]) i++; var u = cl((s.Z - STOP[i]) / (STOP[i + 1] - STOP[i])), last = i === N - 2; if (last) u = cl((s.Z - .74) / .22);
    var v = s.still ? 1 : last && u > .5 ? 0 : u; g.globalAlpha = 1; g.fillStyle = '#05070f'; g.fillRect(0, 0, W, H); var z = s.still && i ? 1 : 1 + .35 * (1 - v);
    if (last) { if (u < 1) scene(g, i, W, H, s, 1 + .35 * (1 - u), 1); scene(g, 6, W, H, s, 1 + .35 * (1 - ez(u)), s.still ? (u >= 1 ? 1 : 0) : ez((u - .35) / .5)); } else { g.save(); if (i === 0 && s.top) { var win = Math.min(W * 1.1086, H / 1.42); g.translate(0, Math.min(H * .17, Math.max(0, s.top - .05 * win - (H - win) / 2)) * (1 - v)); } scene(g, i, W, H, s, z, 1); g.restore(); if (!s.still) scene(g, i + 1, W, H, s, 1.35, ez((u - .84) / .16)); }
    if (s.rise > 0 && s.Z > .9) { var r = rad(W, H), an = W > H ? .72 : .86, x = W / 2 + Math.sin(an) * r, y = H / 2 + DY - Math.cos(an) * r, q = g.createRadialGradient(x, y, 0, x, y, r * .8); q.addColorStop(0, 'rgba(255,236,205,' + .95 * s.rise + ')'); q.addColorStop(.09, 'rgba(255,205,150,' + .6 * s.rise + ')'); q.addColorStop(1, 'rgba(255,160,90,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1;
  }
  return {
    set: set, draw: draw, get lines() { return LN; }, get shown() { return seen; },
    pick: function (x, y, W, H) { var r = rad(W, H), a = [(x - .5) * W / r, ((y - .5) * H - DY) / r]; return Math.hypot(a[0], a[1]) < 1 ? a : null; },
    burst: function (n) { var T = TINT[S.c] || TINT.gold, a = Math.random() * 6.28, r = .6 + Math.random() * .3; n = n || [Math.cos(a) * r, Math.sin(a) * r]; for (var i = 0; i < 26; i++) { var q = Math.random() * 6.28, v = .22 * (.6 + Math.random() * .5); if (bits.length < 260) bits.push({ x: n[0], y: n[1], vx: Math.cos(q) * v, vy: Math.sin(q) * v, l: 1.3, c: T[i % 3] }); } }
  };
};

/* One window, then the whole world. They pull back from somebody waving, past the street and the clouds, until the lights spell your words.
   far3d.min.js draws the city and the planet, far-flat.js is the simple stand-in. The words come from the link after "#d=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, MAX = { m: 40, h: 16, n: 18 }, LIGHT = ['gold', 'rose', 'aurora'], WHO = ['bear', 'long', 'short'];
  var cv = $('art'), fx = $('fx'), g2 = fx.getContext('2d'), stage = $('stage'), P, G = null, F2 = null, RM = window.Motion.reduce, NET = navigator.connection || {};
  var S = { m: '', h: 'hi', to: '', f: '', c: 'gold', w: 'bear' }, W = 0, H = 0, D = 1, level = 0, T = window.SurpriseTry, trying = false, enough = 0, melting = false;
  function cl(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function str(x) { return typeof x === 'string' ? x : ''; }
  function coarse() { return matchMedia('(pointer: coarse)').matches; }

  /* On a data saver the clips further down stay off; their pictures still show. Runs before studio.js looks for them. */
  if (NET.saveData) Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) { v.removeAttribute('data-src'); });

  /* ---------- Size: as sharp as the screen, up to a budget that shrinks on a slow device ---------- */
  var BUDGET = Math.min(screen.width, screen.height) < 600 ? [2.5e6, 1.6e6, 1.0e6, .6e6] : [3.4e6, 1.9e6, 1.0e6, .6e6];
  if ((navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) level = 1;
  function size(force) {
    var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; var d = Math.min(devicePixelRatio || 1, 3, Math.sqrt((G ? BUDGET[level] : 2.6e6) / (w * h)));
    if (!force && w === W && h === H && d === D) return; W = w; H = h; D = d; if (G) G.size(W, H, D, level); else { fx.width = Math.round(W * D); fx.height = Math.round(H * D); }
  }

  /* ---------- The note they hold up ---------- */
  var FACE = '"Far Note", "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive', CARD = [171 / 1248, 810 / 1560, 463 / 1248, 285 / 1560], ARM = [770 / 1248, 237 / 1560, 320 / 1248, 760 / 1560];
  function up(r) { return [r[0], 1 - r[1] - r[3], r[2], r[3]]; }
  function note() {
    var c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 926; c.height = 570; var t = S.h || 'hi', x0 = 104, x1 = 866, w = x1 - x0, words = t.split(' '), best = { f: 0 };
    for (var i = 1; i <= words.length; i++) { var L = i === words.length ? [t] : [words.slice(0, i).join(' '), words.slice(i).join(' ')], f = L.length > 1 ? 205 : 290; for (; f > 60; f -= 6) { k.font = f + 'px ' + FACE; if (L.every(function (l) { return k.measureText(l).width <= w; })) break; } if (f * (L.length > 1 ? 1.12 : 1) > best.f) best = { f: f, L: L }; }
    k.font = best.f + 'px ' + FACE; k.fillStyle = '#35201a'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.translate((x0 + x1) / 2, 292); k.rotate(-.02); best.L.forEach(function (l, i) { k.fillText(l, 0, (i - (best.L.length - 1) / 2) * best.f * 1.02); }); return c;
  }

  /* ---------- Pictures ---------- */
  var ready = false, lamp = 0, asked = false, PIC = {}, why = '';
  function img(n) { return PIC[n] || (PIC[n] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(function () { ok(i); }, function () { ok(i); }); else ok(i); }; i.onerror = function () { delete PIC[n]; no(new Error(n)); }; i.src = 'art/' + n + '.webp'; })); }
  function script(s) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function simple(r) {
    if (F2) return; why = r; clearTimeout(lamp); if (G) try { G.stop(); } catch (e) {} G = null; F2 = window.FarFlat(img); stage.classList.add('is-flat'); size(true); F2.set(S, note(), CARD); if (document.fonts) document.fonts.load('60px "Far Note"').then(function () { F2.set(S, note(), CARD); }).catch(function () {}); if (!ready) arrived();
  }
  function person(w) { return Promise.all([img(w), img(w + '-arm'), w]); }
  function wear(a) { G.person({ base: a[0], arm: a[1], armAt: up(ARM), elbow: a[2] === 'bear' ? [905, 902, 722, 922] : [930, 922, 782, 947], /* the arm is its own layer: it turns at the elbow and the room behind it never moves */ cardAt: up(CARD) }); }
  function dress(w) { person(w).then(function (a) { if (G && S.w === w) wear(a); }).catch(function () {}); }
  function load() {
    if (asked) return; asked = true;
    /* Seven seconds is the longest anybody waits. After that the simple version stays, even if the rest turns up. */
    lamp = setTimeout(function () { simple('late'); }, 7000);
    var can = false; try { can = !!document.createElement('canvas').getContext('webgl2'); } catch (e) {} if (!can) { simple('nogl'); return; }
    var fonts = document.fonts ? Promise.all([document.fonts.load('60px "Far Note"'), document.fonts.load('800 60px "Bricolage Grotesque"')]).catch(function () {}) : null, who = S.w;
    Promise.all([script('far3d.min.js'), img('clouds'), person(who), fonts]).then(function (a) {
      if (F2) return; try { G = window.Far3D.create(cv, { small: level > 0 || Math.min(screen.width, screen.height) < 500 }); } catch (e) { simple('nogl'); return; }
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); simple('lost'); });
      G.art({ clouds: a[1] }); size(true); words(); if (S.w === who) wear(a[2]); else dress(S.w);
      return G.warm().then(function () { if (F2) return; clearTimeout(lamp); arrived(); });
    }).catch(function () { simple('missing'); });
  }
  function words() { if (G) { G.message(S.m || 'Your words here', S.c, '"Bricolage Grotesque", sans-serif'); G.card(note()); } else if (F2) F2.set(S, note(), CARD); }
  function arrived() { ready = true; first = true; stage.classList.add('is-in'); melt(); if (P) { if (trying) reset(false); else begin(); early(); } }
  /* The still picture lies on top until the real one is there, then it melts into it. */
  function melt() { var w = $('wait'); if (!w || w.hidden || melting) return; melting = true; if (RM) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }

  /* ---------- State ---------- */
  var STOPS = [0, .13, .27, .40, .55, .74, 1], phase = 'load', tP = 0, Z = 0, goal = 0, vel = 0, wave = 0, rise = 0, idle = 0, auto = false, line = -1, shown = '', sayT = 0, spin = [0, 0], spinV = [0, 0], bt = 0, sparks = 0, step = 0, peek = 'planet', lastStep = '', first = true, byKey = false, passed = false;
  function LINES() { var to = S.to && (S.to + S.f).length < 21 ? S.to : ''; /* two long names would hide the face */ return [[0, (to ? to + ', ' : '') + (S.f || (to ? 'someone' : 'Someone')) + ' is waving at you.\n' + (RM ? 'Pull back.' : coarse() ? 'Drag down to pull back.' : 'Scroll down to pull back.')], [.085, 'Further.'], [.20, 'There is the whole street.'], [.34, 'And the whole city.'], [.55, 'Up through the clouds.'], [.72, 'Nearly there.'], [.90, '']].filter(function (l) { return !trying || l[0] !== .085 && l[0] !== .72; }); }
  function say(t) {
    if (shown === t) return; shown = t; var e = $('say'); clearTimeout(sayT); e.classList.remove('is-on');
    sayT = setTimeout(function () { e.textContent = ''; t.split('\n').forEach(function (l, i) { if (!l) return; if (i) e.appendChild(document.createElement('br')); var s = document.createElement('span'); s.textContent = l; e.appendChild(s); }); if (t) e.classList.add('is-on'); }, RM ? 0 : 260);
  }
  function helper(on) { $('help').hidden = !on; }
  function shy(on) { $('help').classList.toggle('is-shy', on && !trying); document.body.classList.toggle('is-late', !on); $('cue').classList.toggle('is-on', phase === 'pull' && Z < .05 && on && !RM); }
  function reset(done) {
    clearTimeout(enough);
    phase = done ? 'done' : 'intro'; tP = 0; vel = 0; idle = 0; auto = false; line = -1; spin = [0, 0]; spinV = [0, 0]; step = 0; byKey = false; passed = false; sparks = 0;
    var far = done && peek !== 'window'; Z = goal = wave = rise = far ? 1 : 0; shown = '-'; say(''); helper(false); shy(true); $('plain').textContent = ''; $('cue').classList.remove('is-on'); if (done) tell(); mix();
  }
  function begin() { if (!P.state) return; reset(!P.isRecipient && P.step() !== 'send'); }
  function tell() { $('plain').textContent = (S.to ? 'For ' + S.to + '. ' : '') + 'The lights on the planet spell: ' + S.m + (S.f ? '. From ' + S.f : ''); }

  /* ---------- Hands: drag, scroll, pinch, keys ---------- */
  var fingers = new Map(), pinch = 0, moved = 0, lastT = 0;
  function rec() { return P.isRecipient || trying; }
  function here() { return rec() || P.step() === 'send'; }
  function live() { return ready && phase === 'pull' && here(); }
  function pull(d) { if (!live()) return; idle = 0; auto = false; if (RM) return; goal = cl(goal + d); if (d > 0) { shy(true); play1('air', .5); } }
  function local(e) { var b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function onDown(e) { hear(); byKey = false; if (!ready || !here()) return; try { this.setPointerCapture(e.pointerId); } catch (x) {} fingers.set(e.pointerId, local(e)); moved = 0; pinch = 0; vel = 0; lastT = performance.now(); idle = 0; }
  function onMove(e) {
    var o = fingers.get(e.pointerId); if (!o) return; var p = local(e), dx = p[0] - o[0], dy = p[1] - o[1], now = performance.now(); fingers.set(e.pointerId, p); moved += Math.hypot(dx, dy); idle = 0;
    if (phase === 'end') { if (RM) return; spinV = [dx / W * 66, dy / H * 66]; spin[0] = cl(spin[0] + dx / W * 1.1, -.9, .9); spin[1] = cl(spin[1] + dy / H * 1.1, -.6, .6); return; }
    if (fingers.size === 1) { var d = dy / Math.min(H, 760) * .36; pull(d); vel = cl(vel * .6 + d / Math.max(8, now - lastT) * 400, -.3, .3); lastT = now; }
    else if (fingers.size === 2) { var a = Array.from(fingers.values()), q = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); if (pinch) pull((pinch - q) / Math.min(W, H) * .42); pinch = q; }
  }
  function onUp(e) { if (!fingers.has(e.pointerId)) return; var p = fingers.get(e.pointerId); fingers.delete(e.pointerId); pinch = 0; if (e.type === 'pointercancel') { vel = 0; return; } if (performance.now() - lastT > 90) vel = 0; if (phase === 'end') { if (moved < 12) spark(p[0] / W, p[1] / H); } else if (RM && live()) next(); }
  [cv, fx].forEach(function (c) { c.addEventListener('pointerdown', onDown); c.addEventListener('pointermove', onMove); c.addEventListener('pointerup', onUp); c.addEventListener('pointercancel', onUp); });
  stage.addEventListener('wheel', function (e) { if (!live()) return; e.preventDefault(); hear(); var d = e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? 400 : 1); if (RM) { if (d > 0) next(); return; } pull(cl(d, -260, 260) * .00034); }, { passive: false });
  document.addEventListener('keydown', function (e) { if (!rec() || !live() || e.target.closest && e.target.closest(trying ? 'input,textarea' : 'button,a')) return; var d = { ArrowDown: 1, PageDown: 1, '-': 1, ArrowUp: -1, PageUp: -1, '+': -1 }[e.key]; if (!d) return; e.preventDefault(); hear(); byKey = true; if (RM) { if (d > 0) next(); } else pull(d * .07); });
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; hear(); if (!live()) return; if (RM) { next(); return; } auto = true; idle = 0; shy(true); if (trying) helper(false); $('cue').classList.remove('is-on'); play1('air', .5); });

  /* Without motion each press is one still picture further out, through a short fade. */
  var veil = $('veil'), hop = false;
  function next() {
    if (hop || step >= STOPS.length - 1) return; step++; hop = true; veil.classList.add('is-on'); play('air', .35);
    setTimeout(function () { hop = false; veil.classList.remove('is-on'); if (phase !== 'pull') return; goal = Z = STOPS[step]; if (Z === 1) { phase = 'light'; tP = 0; wave = rise = 1; helper(false); shy(true); say(''); ignite(); } }, 240);
  }

  function ignite() { play('ignite', .85); mix(); }
  function spark(x, y) { if (RM) return; var n = G ? G.pick(x, y) : F2.pick(x, y, W, H); if (!n) return; if (G) G.burst(n, true); else F2.burst(n); sparks++; play('spark', .42, .88 + Math.random() * .3); }
  function finish() { phase = 'end'; tP = 0; Z = goal = wave = 1; tell(); say(S.f ? 'From ' + S.f + ', at one small window.' : 'It all started at one small window.'); mix(); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } if (trying) enough = setTimeout(function () { if (trying) T.done(true); }, RM ? 500 : 1000); }

  /* ---------- Sound: the room, the street, the wind, then only the tune ---------- */
  var AC = null, BUF = {}, BUS = {}, RAW = {}, lastPlay = {}, LOOPS = { music: 1, room: 1, street: 1, wind: 1 }, FILES = ['air', 'cloud', 'ignite', 'spark', 'music', 'room', 'street', 'wind'], tone = null;
  function raw(n) { return RAW[n] || (RAW[n] = fetch('sound/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })); }
  /* The short sounds are fetched early, so they are heard on time. Nothing plays before a touch. */
  function early() { var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = OC && new OC(1, 1, 44100); if (off && P.isRecipient && !NET.saveData) FILES.forEach(function (n) { if (!LOOPS[n]) decode(n, off).catch(function () {}); }); }
  function decode(n, ac) { return BUF[n] ? Promise.resolve(BUF[n]) : raw(n).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b.slice(0), ok, no); }); }).then(function (b) { return BUF[n] = BUF[n] || b; }); }
  function hear() {
    if (!rec()) return; var ac = P.audio(); if (!ac || AC) return; AC = ac; tone = ac.createBiquadFilter(); tone.type = 'lowpass'; tone.frequency.value = 700; tone.connect(ac.destination);
    Object.keys(LOOPS).forEach(function (n) { var b = BUS[n] = ac.createGain(); b.gain.value = 0; b.connect(n === 'music' ? tone : ac.destination); }); mix();
    FILES.forEach(function (n) { decode(n, ac).then(function (b) { if (!LOOPS[n]) return; var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .15; s.loopEnd = b.duration - .15; s.connect(BUS[n]); s.start(0, .15); }).catch(function () {}); });
  }
  function play(n, v, rate) { var ac = BUF[n] && rec() && P.audio(); if (!ac) return; lastPlay[n] = performance.now(); var s = ac.createBufferSource(), k = ac.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; k.gain.value = v; s.connect(k); k.connect(ac.destination); s.start(); }
  function play1(n, v) { if (performance.now() - (lastPlay[n] || -1e9) > 2600) play(n, v, .92 + Math.random() * .16); }
  function hill(x, a, b, c, d) { return ez((x - a) / (b - a)) * (1 - ez((x - c) / (d - c))); }
  function mix() {
    if (!AC) return; if (!rec()) { Object.keys(BUS).forEach(function (n) { BUS[n].gain.setTargetAtTime(0, AC.currentTime, .12); }); return; } var t = AC.currentTime, over = phase === 'end' || phase === 'light', m = { room: .34 * (1 - ez(Z / .17)), street: .40 * hill(Z, .03, .22, .36, .56), wind: .36 * hill(Z, .40, .58, .70, .92), music: phase === 'end' ? .62 : phase === 'light' ? .34 : .20 + .26 * ez((Z - .3) / .6) };
    Object.keys(m).forEach(function (n) { BUS[n].gain.setTargetAtTime(m[n], t, .35); }); tone.frequency.setTargetAtTime(over ? 18000 : 620 * Math.pow(22, ez(Z / .75)), t, .3);
  }
  document.addEventListener('visibilitychange', function () { skipOne = true; if (!AC || P.quiet) return; if (document.hidden) AC.suspend(); else AC.resume(); });

  /* ---------- A device that cannot keep up ----------
     Counted by the clock, so a device that draws one frame a second is caught as surely as one that draws twenty. */
  var skipOne = true, gA = 0, gN = 0, strikes = 0, seenFps = 0, was = 0, from = 0, low = 0, stuck = false, crawl = 0;
  function guard(gone) {
    if (skipOne) { skipOne = false; gA = gN = crawl = 0; return; }
    /* six frames in a row under five a second: the simple version takes over, right where they are */
    crawl = gone < 200 ? 0 : crawl + 1; if (crawl > 5) { simple('slow'); return; } gA += gone; gN++; if (gA < 1200) return; var fps = seenFps = gN / gA * 1000, lone = gN < 2; gA = gN = 0;
    /* one single long pause can be the phone doing something else; two in a row are not */
    if (fps < 5) { if (!lone || ++strikes > 1) simple('slow'); return; } strikes = 0; if (!P.isRecipient && phase === 'done') return;
    if (fps < 13 && (level >= 2 || stuck)) { if (++low > 1) simple('slow'); return; } low = 0; if (fps * 36 >= 1000 || stuck) return; /* over 36 ms a frame: fewer pixels */
    /* fewer pixels did not help, so it is not the pixels: give the sharpness back and leave it there */
    if (was && fps < was * 1.08) { stuck = true; level = from; } else if (level < 3) { was = fps; from = level; level = Math.min(3, level + (fps < 13 ? 2 : 1)); } else return;
    size(true); skipOne = true;
  }

  /* the wave, in radians: a steady swing that settles as the window gets small; the hand trails the arm a little */
  function wag(late) { return RM ? 0 : (Math.sin(clock * 5.6 - late) * .21 - .035) * Math.max(0, Math.min(1, (.34 - Z) / .1)); }

  /* ---------- Every frame ---------- */
  var last = performance.now(), clock = 0, half = false, mixT = 0;
  function tick(ts) {
    requestAnimationFrame(tick); var gone = ts - last; last = ts; if (!P.seen || !P.state || !ready) { skipOne = true; return; } if (first) { first = false; skipOne = true; } if (G) guard(gone);
    var dt = Math.max(0, Math.min(.25, gone / 1000)) /* real time: a slow device skips ahead instead of playing in slow motion */, rest = !P.isRecipient && phase === 'done'; clock += dt; if (rest && (half = !half)) return; if (rest) dt *= 2; size(); if (!W) return; tP += dt; idle += dt;
    if (phase === 'intro' && tP > (RM || trying ? .4 : .9)) { phase = 'pull'; tP = 0; idle = 0; helper(true); shy(!RM); }
    if (phase === 'pull') {
      if (!RM) {
        if (auto) goal = Math.min(1, goal + dt * (trying ? .19 : .095)); else if (!fingers.size) { goal = cl(goal + vel * dt); vel *= Math.exp(-dt * 2.6); if (goal > .03) goal = Math.min(1, goal + dt * (trying ? .10 : .010)); }
        /* never faster than about seven seconds from the window to the sky */
        Z += cl((goal - Z) * (1 - Math.exp(-dt * 3.6)), -.22 * dt, (trying ? .20 : .145) * dt); goal = cl(goal, Z - .12, Math.min(1, Z + .20)); if (Z > .90) goal = 1;
        if (Z > .55 && !passed) { passed = true; play('cloud', .55); } if (Z < .4) passed = false;
        if (Z > .955) { phase = 'light'; tP = 0; fingers.clear(); helper(false); shy(true); ignite(); }
      }
      if (phase === 'pull') { var L = LINES(), i = 0; while (i < L.length - 1 && Z >= L[i + 1][0]) i++; if (i !== line) { line = i; say(L[i][1]); if (!auto) shy(!RM); } if (idle > 8 && !auto && !RM && $('help').classList.contains('is-shy')) shy(false); }
    }
    if (phase === 'light') { if (!RM) { Z += (1 - Z) * (1 - Math.exp(-dt * 1.4)); wave = ez(tP / (trying ? 2.2 : 2.7)); rise = ez((tP - (trying ? 1.4 : 2.0)) / (trying ? 2.0 : 2.6)); } if (tP > (RM ? .8 : trying ? 3.2 : 4.0)) finish(); }
    if (phase === 'end' && !RM) {
      rise = Math.min(1, rise + dt * .4); if (!fingers.size) { spin[0] = cl(spin[0] + spinV[0] * dt, -.9, .9); spin[1] = cl(spin[1] + spinV[1] * dt, -.6, .6); spinV[0] *= Math.exp(-dt * 4); spinV[1] *= Math.exp(-dt * 4); if (idle > 3) { spin[0] *= Math.exp(-dt * .6); spin[1] *= Math.exp(-dt * .6); } }
      if ((bt -= dt) < 0) { bt = .5 + Math.random() * 1.3; if (G) G.burst(G.around()); else F2.burst(null); }
    }
    if ((mixT += dt) > .15) { mixT = 0; mix(); } paint(dt);
  }
  /* How big the planet may be and how far it moves, so the words stay clear of the line above and the buttons below. */
  /* The panel at the end of the try-out, or the button before it, and what a low window cuts off. */
  function foot(low) { var under = innerWidth > 900 ? Math.max(0, H - innerHeight + 74) : 0; return under + (trying ? low ? 74 : W >= 640 ? 104 : 184 : P.step() === 'words' ? low ? 84 : 132 : 14); }
  function room3() {
    var full = rec(), low = H <= 480, top = full ? (low ? 62 : Math.max(70, H * .095) + 50) : 14, bot = !P.isRecipient ? foot(low) : low ? 74 : W < 440 ? 146 : 92, L = G ? G.lines : F2 && F2.lines, use = H - top - bot, r = W < H ? W * .565 : H * .5, under = P.isRecipient || innerWidth <= 900 ? 0 : Math.max(0, H - innerHeight + 74), tall = L ? cl((L.L.length * .94 + .12) * L.f / 940, .3) : 1;
    return [Math.min(r, (H - under) * .5, use / 1.62 / tall), (top - bot) / 2, (full ? low ? 14 : Math.max(70, H * .095) : low ? 14 : H * .07) + 3.3 * cl(Math.min(W * .055, H * .034), 18.9, 30.4)];
  }
  function paint(dt) {
    var v = room3(), s = { r: v[0], dy: v[1], top: v[2],  Z: Z, t: RM ? 4 : clock + 3, dt: dt, wave: wave, rise: rise, wag: wag(0), lag: wag(.9) - wag(0), still: RM, sx: spin[0], sy: spin[1] };
    if (G) G.draw(s); else if (F2) { g2.setTransform(D, 0, 0, D, 0, 0); F2.draw(g2, W, H, s); }
  }

  /* ---------- Keeping it: a picture in the shape of their own screen ---------- */
  function picture() {
    var k = Math.min(3, Math.sqrt(3.6e6 / (W * H)), 2400 / Math.max(W, H)), c = document.createElement('canvas'), x = c.getContext('2d'), sp = spin; c.width = Math.round(W * k); c.height = Math.round(H * k); spin = [0, 0];
    if (G) { G.size(W, H, k, Math.min(level, 1)); paint(0); x.drawImage(cv, 0, 0, c.width, c.height); G.size(W, H, D, level); spin = sp; paint(0); } else { x.setTransform(k, 0, 0, k, 0, 0); F2.draw(x, W, H, { r: room3()[0], dy: room3()[1], Z: 1, t: 4, dt: 0, wave: 1, rise: 1, wag: 0, lag: 0, still: true, sx: 0, sy: 0 }); x.setTransform(1, 0, 0, 1, 0, 0); spin = sp; }
    var z = Math.max(18, 13 * k); x.font = '600 ' + z + 'px "Bricolage Grotesque", sans-serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(226,234,255,.80)'; x.fillText('surprisebylink.com', c.width / 2, c.height - Math.max(30, 26 * k)); return c;
  }
  $('btn-save').addEventListener('click', function () {
    var b = this, tx = 'Save as wallpaper', say2 = function (s) { b.textContent = s; setTimeout(function () { b.textContent = tx; }, 2200); }, c = picture(); window.__far.saved = [c.width, c.height]; skipOne = true;
    c.toBlob(function (x) {
      if (!x) { say2('Could not save'); return; } var f = null; try { f = new File([x], 'our-planet.jpg', { type: 'image/jpeg' }); } catch (e) {}
      function down() { var a = document.createElement('a'), u = URL.createObjectURL(x); a.href = u; a.download = 'our-planet.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); say2('Saved'); }
      if (f && coarse() && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { say2('Done'); }, function (e) { if (e.name !== 'AbortError') down(); }); else down();
    }, 'image/jpeg', .92);
  });

  /* ---------- Try it first: the whole way out, only quicker ---------- */
  if (T) {
    document.addEventListener('try:start', function () { trying = true; hear(); if (ready) reset(false); });
    document.addEventListener('try:stop', function () { trying = false; fingers.clear(); if (ready && !P.isRecipient) begin(); mix(); });
  }

  /* ---------- The form: how much room is left ---------- */
  var box = $('f-m'), left = $('m-left');
  function room() { var v = box.value.replace(/\s+/g, ' ').trim(), n = v.length, long = v.split(' ').reduce(function (a, w) { return Math.max(a, w.length); }, 0); left.textContent = n >= MAX.m ? 'That is all the room there is: ' + MAX.m + ' characters.' : long > 13 ? 'One very long word makes all the letters smaller.' : n > 28 ? n + ' of ' + MAX.m + '. Still easy to read, but fewer words come out bigger.' : n + ' of ' + MAX.m + ' characters.'; left.classList.toggle('is-full', n >= MAX.m || long > 13); }

  P = window.SurprisePlay({
    key: 'd', first: 'words', share: ['Someone is waving at you', 'Open it and pull back, all the way.'],
    title: function (s) { return (s.to ? s.to + ', ' : '') + (s.f || (s.to ? 'someone' : 'Someone')) + ' is waving at you'; },
    read: function (v, r) { return { m: v('f-m'), h: v('f-h'), to: v('f-to'), f: v('f-from'), c: r('light'), w: r('who') }; },
    normalize: function (d) { return { m: P.text(str(d.m), MAX.m), h: P.text(str(d.h), MAX.h) || 'hi', to: P.text(str(d.to), MAX.n), f: P.text(str(d.f), MAX.n), c: LIGHT.indexOf(d.c) >= 0 ? d.c : 'gold', w: WHO.indexOf(d.w) >= 0 ? d.w : 'bear' }; },
    pack: function (s) { var o = { m: s.m }; if (s.h !== 'hi') o.h = s.h; ['to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'gold') o.c = s.c; if (s.w !== 'bear') o.w = s.w; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write the words first']; },
    /* While they write, the finished planet is on show; the window comes up while they change the window. The last step plays it from the start. */
    show: function (s, at) {
      if (trying) T.stop();
      var o = S, moved_ = lastStep !== at, pk = at !== 'window' ? 'planet' : o.c !== s.c ? 'planet' : moved_ || o.h !== s.h || o.w !== s.w ? 'window' : peek, turned = pk !== peek || moved_; S = s; peek = pk; lastStep = at; room(); load();
      if (!ready) return; if (G) { if (o.m !== s.m || o.h !== s.h || o.c !== s.c) words(); if (o.w !== s.w) dress(s.w); } else F2.set(S, note(), CARD);
      var done = !P.isRecipient && at !== 'send'; if (!done || phase !== 'done' || turned) reset(done); else tell();
    }
  });
  P.start(); if (ready) begin(); requestAnimationFrame(tick);
  window.__far = { get trying() { return trying; }, get phase() { return phase; }, get z() { return Z; }, get ready() { return ready; }, get flat() { return !!F2; }, get why() { return why; }, get level() { return level; }, get fps() { return seenFps; }, get state() { return S; }, get wave() { return wave; }, get rise() { return rise; }, get sparks() { return sparks; }, get spin() { return spin; }, get lines() { return G ? G.lines : F2 && F2.lines; }, get px() { return [cv.width, cv.height, D]; }, get sounds() { return Object.keys(BUF).sort().join(); }, get audio() { return AC && AC.state; }, get peek() { return peek; }, get d() { return G && G.d; }, get view() { return room3(); }, jump: function (z) { Z = goal = z; } };
})();
