/* Handwriting for the foil card: strokes and ready-made drawings, painted on a page and packed into a few characters for the link.
   The page is 256 units wide and 364 high. An item is { w, c, p: [x, y, x, y…] } (a stroke) or { s, z, c, x, y } (a ready-made drawing).
   w: 0 fine, 1 medium, 2 bold, 3 filled shape. c: 0 gold, 1 rose gold, 2 silver. z: 0 small, 1 medium, 2 large. */
(function () {
  'use strict';
  var GW = 256, GH = 364, PEN = [2.1, 3.7, 6.4, 2.2], SIZE = [70, 120, 190], TINT = ['#ffd894', '#fbc4b0', '#f4f5f7'], CODE = 'a';

  /* ---------- Packing: small steps, guessed from the steps before, then written with an adaptive binary coder ---------- */
  function model() { var m = {}; return function (k) { return m[k] || (m[k] = [2048, 0]); }; }
  function learn(q, bit) { var s = q[1] < 2 ? 2 : q[1] < 6 ? 3 : 4; q[1]++; q[0] += bit ? (4095 - q[0]) >> s : -(q[0] >> s); }
  function Writer() {
    var a = 0, b = 0xffffffff, out = [], m = model();
    this.bit = function (k, v) { var q = m(k), mid = a + Math.floor((b - a) / 4096) * Math.max(24, Math.min(4072, q[0])); if (v) b = mid; else a = mid + 1; learn(q, v); while (((a ^ b) & 0xff000000) === 0) { out.push(b >>> 24); a = (a << 8) >>> 0; b = ((b << 8) | 255) >>> 0; } return v; };
    this.end = function () { out.push((a >>> 24) + 1 & 255 || 255); return out; };
  }
  function Reader(d) {
    var a = 0, b = 0xffffffff, x = 0, i = 0, m = model(), next = function () { return i < d.length ? d[i++] : (i++, 0); }; for (var n = 0; n < 4; n++) x = ((x << 8) | next()) >>> 0;
    this.bit = function (k) { var q = m(k), mid = a + Math.floor((b - a) / 4096) * Math.max(24, Math.min(4072, q[0])), v = x <= mid ? 1 : 0; if (v) b = mid; else a = mid + 1; learn(q, v); while (((a ^ b) & 0xff000000) === 0) { a = (a << 8) >>> 0; b = ((b << 8) | 255) >>> 0; x = ((x << 8) | next()) >>> 0; } return v; };
    this.over = function () { return i > d.length + 5; };
  }
  /* The same walk writes and reads: io.bit() returns the bit either way. */
  function num(io, k, v) { var n = 0, w = v === undefined ? 0 : v, len = 0, t = w; while (t) { len++; t >>= 1; } while (n < 9 && io.bit(k + 'n' + n, n < len ? 1 : 0)) n++; if (!n) return 0; var r = 1; for (var i = n - 2; i >= 0; i--) r = r * 2 + io.bit(k + 'm' + n + (i === n - 2 ? 'h' : i), (w >> i) & 1); return r; }
  function signed(io, k, v, sk) { var a = num(io, k, v === undefined ? undefined : Math.abs(v)); return a && io.bit(k[0] + 's' + sk, v < 0 ? 1 : 0) ? -a : a; }
  function cat(v) { v = Math.abs(v); return v === 0 ? 0 : v < 3 ? 1 : v < 7 ? 2 : v < 15 ? 3 : 4; }
  function walk(io, items) {
    var writing = !!items, list = items || [], n = 0, px = 128, py = 182;
    for (;;) {
      if (!io.bit('go', writing ? (n < list.length ? 1 : 0) : 0)) break; if (!writing && (n > 600 || io.over())) return null;
      var it = writing ? list[n] : {}, stamp = io.bit('st', it.s !== undefined ? 1 : 0), two = function (k, v) { return io.bit(k + 'a', v >> 1 & 1) * 2 + io.bit(k + 'b', v & 1); };
      it.c = Math.min(2, two('c', it.c || 0));
      if (stamp) { it.s = two('q', (it.s || 0) >> 2) * 4 + two('r', (it.s || 0) & 3); it.z = Math.min(2, two('z', it.z || 0)); it.x = px + signed(io, 'X', writing ? it.x - px : undefined, ''); it.y = py + signed(io, 'Y', writing ? it.y - py : undefined, ''); px = it.x; py = it.y; }
      else {
        it.w = two('w', it.w || 0); var p = it.p = it.p || [], x = px + signed(io, 'X', writing ? p[0] - px : undefined, ''), y = py + signed(io, 'Y', writing ? p[1] - py : undefined, ''), dx = 0, dy = 0, i = 2; p[0] = x; p[1] = y;
        while (io.bit(i < 6 ? 'mf' : 'mo', writing ? (i < p.length ? 1 : 0) : 0)) { if (!writing && (i > 6000 || io.over())) return null; var ax = signed(io, 'x' + cat(dx) + cat(dy), writing ? p[i] - x : undefined, Math.sign(dx) + '' + Math.sign(dy)), ay = signed(io, 'y' + cat(dy) + cat(ax), writing ? p[i + 1] - y : undefined, Math.sign(dy) + '' + Math.sign(ax)); dx = ax; dy = ay; x += dx; y += dy; p[i++] = x; p[i++] = y; }
        px = x; py = y;
      }
      if (!writing) list.push(it); n++;
    }
    return list;
  }
  /* Bytes to text: 13 bits in two characters that JSON leaves alone. */
  var ABC = ''; for (var c0 = 33; c0 < 127; c0++) if (c0 !== 34 && c0 !== 92) ABC += String.fromCharCode(c0);
  function toText(b) { var s = '', v = 0, n = 0, put = function (x) { s += ABC[x % 92] + ABC[Math.floor(x / 92)]; }; b.forEach(function (k) { v = v * 256 + k; n += 8; if (n >= 13) { n -= 13; var q = Math.floor(v / Math.pow(2, n)); put(q); v -= q * Math.pow(2, n); } }); if (n) put(v * Math.pow(2, 13 - n)); return s; }
  function toBytes(s) { var o = [], v = 0, n = 0; for (var i = 0; i + 1 < s.length; i += 2) { var a = ABC.indexOf(s[i]), b = ABC.indexOf(s[i + 1]); if (a < 0 || b < 0) return null; v = v * 8192 + Math.min(8191, a + b * 92); n += 13; while (n >= 8) { n -= 8; var q = Math.floor(v / Math.pow(2, n)); o.push(q); v -= q * Math.pow(2, n); } } return o; }
  function pack(items) { if (!items.length) return ''; var w = new Writer(); walk(w, items.map(function (i) { return Object.assign({}, i, i.p ? { p: i.p.slice() } : {}); })); return CODE + toText(w.end()); }
  function unpack(s) {
    if (typeof s !== 'string' || s[0] !== CODE || s.length > 12000) return []; var b = toBytes(s.slice(1)); if (!b) return []; var l; try { l = walk(new Reader(b)); } catch (e) { l = null; } if (!l) return [];
    return l.filter(function (i) { return i.p ? i.p.every(function (v) { return v > -200 && v < 600; }) : i.s < ART.length && i.x > -100 && i.x < 400 && i.y > -100 && i.y < 500; });
  }
  /* Fewer points, same line: anything closer than e to a straight run is left out. */
  function thin(p, e) {
    var n = p.length / 2; if (n < 3) return p.map(Math.round); var keep = new Uint8Array(n), stack = [[0, n - 1]]; keep[0] = keep[n - 1] = 1;
    while (stack.length) { var s = stack.pop(), a = s[0], b = s[1], ax = p[a * 2], ay = p[a * 2 + 1], dx = p[b * 2] - ax, dy = p[b * 2 + 1] - ay, L = Math.hypot(dx, dy), far = 0, at = -1; for (var i = a + 1; i < b; i++) { var qx = p[i * 2] - ax, qy = p[i * 2 + 1] - ay, d = L < .01 ? Math.hypot(qx, qy) : Math.abs(qx * dy - qy * dx) / L; if (d > far) { far = d; at = i; } } if (far > e) { keep[at] = 1; stack.push([a, at], [at, b]); } }
    var o = []; for (i = 0; i < n; i++) if (keep[i]) { var x = Math.round(p[i * 2]), y = Math.round(p[i * 2 + 1]), k = o.length; if (k && o[k - 2] === x && o[k - 1] === y) continue; o.push(x, y); } return o;
  }

  /* ---------- Painting ---------- */
  /* A smooth curve through the points, cut into short steps. */
  function curve(p) {
    var n = p.length / 2, o = [[p[0], p[1]]], at = function (i) { i = Math.max(0, Math.min(n - 1, i)); return [p[i * 2], p[i * 2 + 1]]; }; if (n < 3) { if (n === 2) o.push(at(1)); return o; }
    for (var i = 0; i < n - 1; i++) {
      var a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(1, Math.ceil(L / 1.6)), la = Math.hypot(b[0] - a[0], b[1] - a[1]) || L, ld = Math.hypot(d[0] - c[0], d[1] - c[1]) || L, ta = L / (la + L), td = L / (ld + L);
      var m1 = [(c[0] - a[0]) * ta, (c[1] - a[1]) * ta], m2 = [(d[0] - b[0]) * td, (d[1] - b[1]) * td];
      for (var j = 1; j <= k; j++) { var t = j / k, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = 3 * t2 - 2 * t3, h4 = t3 - t2; o.push([h1 * b[0] + h2 * m1[0] + h3 * c[0] + h4 * m2[0], h1 * b[1] + h2 * m1[1] + h3 * c[1] + h4 * m2[1]]); }
    } return o;
  }
  /* A broad nib: strokes swell on the way down and thin out on the way up. */
  function pen(g, p, w) {
    if (p.length < 4 || (p.length === 4 && Math.hypot(p[2] - p[0], p[3] - p[1]) < 1)) { g.beginPath(); g.arc(p[0], p[1], w * .72, 0, 7); g.fill(); return; }
    var q = curve(p), n = q.length, W = [], i, s = w; for (i = 0; i < n; i++) { var a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), want = w * (.62 + .62 * Math.pow(Math.abs(Math.sin(an + .62)), 1.3)); s = i ? s + (want - s) * .28 : want; W.push(s * Math.min(1, .45 + i * .11, .30 + (n - 1 - i) * .11)); }
    g.lineCap = 'round'; for (i = 1; i < n; i++) { g.lineWidth = (W[i] + W[i - 1]) / 2; g.beginPath(); g.moveTo(q[i - 1][0], q[i - 1][1]); g.lineTo(q[i][0], q[i][1]); g.stroke(); }
  }
  function item(g, it) {
    g.save(); g.fillStyle = g.strokeStyle = TINT[it.c] || TINT[0]; g.lineJoin = g.lineCap = 'round';
    if (it.p) { if (it.w === 3 && it.p.length > 5) { var q = curve(it.p.concat(it.p[0], it.p[1])); g.lineWidth = 1.4; g.beginPath(); q.forEach(function (a, i) { if (i) g.lineTo(a[0], a[1]); else g.moveTo(a[0], a[1]); }); g.closePath(); g.fill(); g.stroke(); } else pen(g, it.p, PEN[it.w]); }
    else if (ART[it.s]) { var z = SIZE[it.z] / 100; g.translate(it.x, it.y); g.scale(z, z); g.translate(-50, -50); ART[it.s][2](g, z); }
    g.restore();
  }
  function paint(g, items, W) { g.save(); g.scale(W / GW, W / GW); items.forEach(function (i) { item(g, i); }); g.restore(); }

  /* ---------- Ready-made drawings, 100 by 100 ---------- */
  function line(g, w, f) { g.lineWidth = w; g.beginPath(); f(g); g.stroke(); }
  function solid(g, f) { g.beginPath(); f(g); g.closePath(); g.fill(); }
  function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  function hole(g, f) { g.save(); g.globalCompositeOperation = 'destination-out'; f(); g.restore(); }
  function heartPath(g, x, y, s) { g.moveTo(x, y + s * .92); g.bezierCurveTo(x - s * 1.45, y - s * .05, x - s * .98, y - s * 1.02, x - s * .42, y - s * .92); g.bezierCurveTo(x - s * .14, y - s * .88, x, y - s * .62, x, y - s * .46); g.bezierCurveTo(x, y - s * .62, x + s * .14, y - s * .88, x + s * .42, y - s * .92); g.bezierCurveTo(x + s * .98, y - s * 1.02, x + s * 1.45, y - s * .05, x, y + s * .92); }
  /* A cut star: every point has a full half and an outlined half, so it looks folded. */
  function cut(g, x, y, R, r, n, off) { for (var i = 0; i < n; i++) { var a = off + i * 6.28319 / n, b = a + 3.14159 / n, c = a - 3.14159 / n, L = R[i % R.length]; solid(g, function () { g.moveTo(x, y); g.lineTo(x + Math.cos(c) * r, y + Math.sin(c) * r); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); }); line(g, .8, function () { g.moveTo(x, y); g.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); }); } }
  function leaf(g, x, y, a, s) { g.save(); g.translate(x, y); g.rotate(a); solid(g, function () { g.moveTo(0, 0); g.quadraticCurveTo(s * .45, -s * .36, s, 0); g.quadraticCurveTo(s * .45, s * .06, 0, 0); }); line(g, .8, function () { g.moveTo(0, 0); g.quadraticCurveTo(s * .45, s * .36, s, 0); }); g.restore(); }
  var ART = [
    ['tree', 'Christmas tree', function (g) { // 一根丝带绕成的树
      cut(g, 50, 12, [10, 5], 2.6, 8, -1.5708);
      for (var i = 0; i < 6; i++) { var y = 23 + i * 10.6, w = 6 + i * 5.6, x0 = 50 - w, x1 = 50 + w, y1 = y + 7.5; line(g, 2.6, function () { g.moveTo(x0, y); g.bezierCurveTo(50 - w * .3, y + 7, 50 + w * .5, y + 6, x1, y + 1.5); }); if (i < 5) line(g, 1.1, function () { g.moveTo(x1, y + 1.5); g.bezierCurveTo(x1 + 5, y + 5, 50 + w * .2, y1 + 2, 50 - w - 5.6, y + 10.6); }); dot(g, 50 + (i % 2 ? -1 : 1) * w * .35, y + 9.4, 1.9 + (i % 3) * .4); if (i > 1) dot(g, 50 - (i % 2 ? -1 : 1) * w * .62, y + 8, 1.2); }
      solid(g, function () { g.moveTo(46.5, 85); g.lineTo(53.5, 85); g.lineTo(54.500, 95); g.lineTo(45.5, 95); }); line(g, 1.2, function () { g.moveTo(32, 97); g.lineTo(68, 97); });
    }],
    ['star', 'Star', function (g) { cut(g, 50, 50, [47, 25], 9, 8, -1.5708); [[22, 20, 2.2], [80, 24, 1.5], [82, 77, 2.2], [19, 79, 1.5]].forEach(function (d) { dot(g, d[0], d[1], d[2]); }); }],
    ['heart', 'Heart', function (g) {
      solid(g, function () { heartPath(g, 50, 52, 33); }); hole(g, function () { line(g, 1.3, function () { heartPath(g, 50, 51.5, 27.5); }); g.lineWidth = 2; g.beginPath(); g.moveTo(31, 45); g.quadraticCurveTo(30.5, 35, 38.5, 33); g.stroke(); });
      for (var i = 0; i < 26; i++) { var t = i / 26 * 6.2832, x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); dot(g, 50 + x * 2.86, 49 + y * 2.72, i % 2 ? .9 : 1.6); }
    }],
    ['cake', 'Cake', function (g) {
      [[14, 66, 72, 26], [26, 43, 48, 23]].forEach(function (b, n) { line(g, 1.8, function () { g.moveTo(b[0], b[1] + 3); g.lineTo(b[0], b[1] + b[3]); g.lineTo(b[0] + b[2], b[1] + b[3]); g.lineTo(b[0] + b[2], b[1] + 3); }); var k = n ? 5 : 7, w = b[2] / k; solid(g, function () { g.moveTo(b[0] - 1, b[1]); g.lineTo(b[0] + b[2] + 1, b[1]); for (var i = k - 1; i >= 0; i--) { g.lineTo(b[0] + (i + 1) * w, b[1] + 4); g.quadraticCurveTo(b[0] + (i + .5) * w, b[1] + (i % 2 ? 11 : 15), b[0] + i * w, b[1] + 4); } }); for (var j = 0; j < k; j++) dot(g, b[0] + (j + .5) * w, b[1] + b[3] - 4.5, 1.3); });
      line(g, 2, function () { g.moveTo(7, 95); g.lineTo(93, 95); }); [[38, 24], [50, 20], [62, 24]].forEach(function (c) { g.fillRect(c[0] - 1.7, c[1], 3.4, 41 - c[1]); solid(g, function () { g.moveTo(c[0], c[1] - 15); g.bezierCurveTo(c[0] + 6, c[1] - 7, c[0] + 4, c[1] - 2, c[0], c[1] - 2); g.bezierCurveTo(c[0] - 4, c[1] - 2, c[0] - 5, c[1] - 7, c[0], c[1] - 15); }); });
    }],
    ['flower', 'Flower', function (g) {
      var i, x = 50, y = 33; for (i = 0; i < 8; i++) { g.save(); g.translate(x, y); g.rotate(i * .7854); if (i % 2) solid(g, function () { g.moveTo(0, -7); g.bezierCurveTo(-13, -15, -9, -30, 0, -27); g.bezierCurveTo(9, -30, 13, -15, 0, -7); }); line(g, 1.5, function () { g.moveTo(0, -7); g.bezierCurveTo(-15, -14, -11, -31, 0, -28.5); g.bezierCurveTo(11, -31, 15, -14, 0, -7); }); if (i % 2) hole(g, function () { line(g, 1, function () { g.moveTo(0, -11); g.quadraticCurveTo(-1.5, -17, 0, -22); }); }); else line(g, 1, function () { g.moveTo(0, -11); g.quadraticCurveTo(1.5, -17, 0, -22); }); g.restore(); }
      hole(g, function () { dot(g, x, y, 8); }); dot(g, x, y, 4); for (i = 0; i < 10; i++) dot(g, x + Math.cos(i * .6283) * 6.4, y + Math.sin(i * .6283) * 6.4, .9);
      line(g, 2, function () { g.moveTo(50.5, 62); g.bezierCurveTo(53, 74, 49, 86, 44, 98); }); leaf(g, 51, 76, -.7, 25); leaf(g, 48.5, 85, 3.7, 26); leaf(g, 50.5, 68, 3.95, 15);
    }],
    ['rings', 'Two rings', function (g) {
      [[37, 63, 25], [64, 66, 22]].forEach(function (r) { line(g, 4.2, function () { g.arc(r[0], r[1], r[2], 0, 7); }); line(g, .9, function () { g.arc(r[0], r[1], r[2] - 4.4, 0, 7); }); }); hole(g, function () { line(g, 6.6, function () { g.arc(37, 63, 25, -.72, -.32); }); }); line(g, 4.2, function () { g.arc(37, 63, 25, -.8, -.24); });
      g.save(); g.translate(29, 33); g.rotate(-.31); solid(g, function () { g.moveTo(-11, -9); g.lineTo(-6.500, -16); g.lineTo(-2, -9); g.lineTo(0, 5); }); solid(g, function () { g.moveTo(2, -9); g.lineTo(6.500, -16); g.lineTo(11, -9); g.lineTo(0, 5); }); line(g, 1, function () { g.moveTo(-6.5, -16); g.lineTo(6.5, -16); g.lineTo(2, -9); g.lineTo(0, 5); g.lineTo(-2, -9); g.closePath(); }); g.restore();
      [[14, 14], [46, 11], [55, 26]].forEach(function (p, i) { cut(g, p[0], p[1], [6 - i], 1.4, 4, -1.5708); });
    }],
    ['snow', 'Snowflake', function (g) {
      for (var i = 0; i < 6; i++) { g.save(); g.translate(50, 50); g.rotate(i * 1.0472); line(g, 2.2, function () { g.moveTo(0, -5); g.lineTo(0, -45); }); [[-16, 9], [-26, 12], [-36, 7]].forEach(function (b) { line(g, 1.7, function () { g.moveTo(-b[1] * .87, b[0] - b[1] * .5); g.lineTo(0, b[0]); g.lineTo(b[1] * .87, b[0] - b[1] * .5); }); }); dot(g, 0, -47, 2); g.rotate(.5236); solid(g, function () { g.moveTo(0, -7); g.lineTo(3.2, -14); g.lineTo(0, -23); g.lineTo(-3.2, -14); }); dot(g, 0, -29, 1.3); g.restore(); } cut(g, 50, 50, [7], 3, 6, -1.5708);
    }],
    ['balloon', 'Balloons', function (g) {
      [[30, 33, 17, -.12, 48], [70, 30, 16, .14, 53], [50, 22, 18, 0, 50]].forEach(function (b, n) { g.save(); g.translate(b[0], b[1]); g.rotate(b[3]); var f = function () { g.moveTo(0, b[2] * 1.2); g.bezierCurveTo(-b[2] * .9, b[2] * .7, -b[2] * 1.15, -b[2] * 1.12, 0, -b[2] * 1.12); g.bezierCurveTo(b[2] * 1.15, -b[2] * 1.12, b[2] * .9, b[2] * .7, 0, b[2] * 1.2); }; hole(g, function () { g.lineWidth = 3; g.beginPath(); f(); g.fill(); g.stroke(); }); if (n < 2) { line(g, 1.6, f); line(g, 1, function () { g.arc(0, -b[2] * .1, b[2] * .62, 3.3, 4.6); }); } else { solid(g, f); hole(g, function () { line(g, 1.8, function () { g.arc(0, -b[2] * .1, b[2] * .66, 3.3, 4.5); }); }); } solid(g, function () { g.moveTo(0, b[2] * 1.18); g.lineTo(-2.4, b[2] * 1.18 + 4); g.lineTo(2.4, b[2] * 1.18 + 4); }); g.restore(); });
      [[32.500, 57], [67, 53], [50, 47.500]].forEach(function (s, i) { line(g, 1, function () { g.moveTo(s[0], s[1]); g.bezierCurveTo(s[0] + (i - 1) * 3 + 3, s[1] + 14, 50 - (i - 1) * 4, 76, 50, 84); }); }); [-1, 1].forEach(function (d) { solid(g, function () { g.moveTo(50, 84); g.bezierCurveTo(50 + d * 8, 75, 50 + d * 16, 80, 50 + d * 13, 85); g.bezierCurveTo(50 + d * 11, 90, 50 + d * 5, 88, 50, 84); }); line(g, 1.2, function () { g.moveTo(50, 84); g.quadraticCurveTo(50 + d * 3, 92, 50 + d * 8, 98); }); });
    }]
  ];
  window.FoilInk = { W: GW, H: GH, PEN: PEN, SIZE: SIZE, TINT: TINT, ART: ART, pack: pack, unpack: unpack, thin: thin, paint: paint, item: item, heart: heartPath, cut: cut };
})();

/* The folded card itself: two leaves of thick paper with real metal on them, held over a table.
   Plain WebGL 2, no library. FoilGL(canvas) returns { face(name, canvas), look(paper), desk(image), draw(state), spot(state, leaf, u, v) } or throws. */
window.FoilGL = function (cv) {
  'use strict';
  var RATIO = 1.42, THICK = .013, CAM = 5.4, gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw Error('no webgl2');
  var rgb = function (h) { return [1, 3, 5].map(function (i) { return Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2); }); };

  /* ---------- Shaders ---------- */
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  /* What the metal sees: a dark room with a tall window on the left, a long lamp on the right and candles all round. Angles in degrees. */
  var ENV = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}' +
    'float bx(vec2 d,vec2 h,float s){vec2 q=smoothstep(h+s,h-s,abs(d));return q.x*q.y;}' +
    'vec3 env(vec3 r,float s){vec2 a=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)))*57.3;float up=r.y*.5+.5;vec3 c=mix(vec3(.020,.010,.006),vec3(.052,.036,.028),smoothstep(.15,.9,up));' +
    'vec2 w=a-vec2(-31.,24.);c+=vec3(1.,.90,.76)*.42*exp(-dot(w*vec2(1.,.8),w*vec2(1.,.8))/520.);vec2 m=abs(fract(w/vec2(13.,15.)+.5)-.5)*vec2(13.,15.);c+=vec3(1.,.94,.84)*7.5*bx(w,vec2(13.,22.5),s)*mix(1.,smoothstep(0.,.9+s,m.x)*smoothstep(0.,.9+s,m.y),step(s,5.));' +
    'vec2 b=a-vec2(43.,6.);c+=vec3(1.,.80,.56)*4.2*bx(b,vec2(3.6,40.),s)+vec3(1.,.74,.50)*  .30*exp(-b.x*b.x/260.-b.y*b.y/3000.);vec2 d=a-vec2(5.,-37.);c+=vec3(1.,.76,.50)*3.*bx(d,vec2(30.,4.5),s)+vec3(1.,.66,.40)*.16*exp(-d.x*d.x/1500.-d.y*d.y/200.)+vec3(1.,.84,.64)*1.5*bx(a-vec2(8.,9.),vec2(1.5,26.),s)+vec3(1.,.86,.70)*2.2*bx(a-vec2(-7.,-14.),vec2(10.,1.2),s);c+=vec3(1.,.93,.86)*2.4*bx(a-vec2(12.,61.),vec2(50.,7.),s);' +
    'for(int i=0;i<9;i++){float n=float(i);vec2 q=a-vec2(h21(vec2(n,3.1))*150.-75.,h21(vec2(n,8.7))*76.-40.);float z=2.1+s*.7;c+=vec3(1.,.70,.36)*(11./(1.+s*.5))*exp(-dot(q,q)/(z*z));}' +
    'float back=smoothstep(.1,-.5,r.z);return mix(c,vec3(.16,.085,.045)*(1.+.6*r.y),back);}' +
    'vec3 tone(vec3 c){c*=.86;return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2));}';
  var LEAF_V = HEAD + 'layout(location=0) in vec3 a;layout(location=1) in float k;uniform float phi,bend,side,S;uniform mat3 M;uniform vec3 Q,lift;uniform vec2 c,res;out vec3 P,N,T,B;out vec2 q;out float dep;flat out int kind;' +
    'void main(){float b=abs(bend)<.001?.001:bend,u=a.x,f=phi+b*(1.-2.*u);vec2 C=vec2(sin(phi+b)-sin(f),cos(f)-cos(phi+b))/(2.*b),t=vec2(cos(f),sin(f)),n=side*vec2(-t.y,t.x);' +
    'vec2 at=C-n*a.z*' + THICK.toFixed(4) + ';vec3 nn=k<.5?vec3(n.x,0.,n.y):k<1.5?-vec3(n.x,0.,n.y):k<2.5?vec3(t.x,0.,t.y):vec3(0.,k<3.5?1.:-1.,0.);if(k>4.5){float g=mix(phi,a.x,1.);vec2 e=vec2(cos(g),sin(g));at=e*' + THICK.toFixed(4) + '*a.z;nn=vec3(e.x,0.,e.y);}' +
    'vec3 p=vec3(at.x,a.y*' + RATIO + ',at.y);P=M*(p-Q)+lift;N=M*nn;T=M*vec3(t.x,0.,t.y);B=M*vec3(0.,1.,0.);q=vec2(k>4.5?.5:u,a.y+.5);kind=int(k+.5);dep=a.z;float w=(' + CAM + '-P.z)/' + CAM + ';vec2 s=(c+P.xy*S/w)/res*2.-1.;gl_Position=vec4(s*w,-P.z*.12*w,w);}';
  var LEAF_F = HEAD + 'in vec3 P,N,T,B;in vec2 q;in float dep;flat in int kind;uniform sampler2D tint,ink,grain,oTint;uniform vec3 paper,oPaper,inkC,gilt,oO,oT,oN,oB,L;uniform vec4 liner,oLiner;uniform mat3 turn;uniform float t,mirror,oMirror,hasInk,flick;out vec4 o;' + ENV +
    'vec3 lin(vec3 c){return pow(c,vec3(2.2));}' +
    /* Where a ray meets the other leaf: x,y on that leaf, z distance, or -1. */
    'vec3 meet(vec3 p,vec3 d){float k=dot(d,oN);if(abs(k)<.0005)return vec3(0.,0.,-1.);float z=dot(oO-p,oN)/k;vec3 h=p+d*z-oO;return vec3(dot(h,oT),dot(h,oB)/' + RATIO + '+.5,z);}' +
    'void main(){vec3 V=normalize(vec3(0.,0.,' + CAM + ')-P),n=normalize(N),tx=normalize(T),ty=normalize(B);vec3 c;float bloom=0.;' +
    'if(kind>1){vec3 e=normalize(n+tx*(vn(q*vec2(3.,260.))-.5)*.16+ty*(vn(q*vec2(220.,3.)+9.)-.5)*.16);float ply=vn(vec2(dep*7.,(q.x+q.y)*90.));vec3 mid=mix(paper,vec3(dot(paper,vec3(.33))),.12)*(1.10+.35*ply);c=mid*(.24+.80*max(dot(e,L),0.)+.10*(e.y*.5+.5))*mix(.62,1.1,smoothstep(-.1,1.,q.y))*(1.-.35*smoothstep(.30,.0,dep));if(kind==5)c=paper*(.30+.75*max(dot(n,L),0.));else c=mix(c,gilt*min(env(turn*reflect(-V,e),7.)*.55+.02,vec3(.85)),smoothstep(.80,.90,dep)*.8);o=vec4(tone(c),0.);return;}' +
    'bool in0=kind==0;vec2 uv=vec2(mix(q.x,1.-q.x,mirror),1.-q.y),g=vec2(q.x,q.y*' + RATIO + ');float sx=mirror>.5?-1.:1.;' +
    'vec4 a=texture(tint,uv,-.4);vec2 px=vec2(1.7/1024.,1.7/1454.);float hx=textureLod(tint,uv+vec2(px.x,0.),1.2).a-textureLod(tint,uv-vec2(px.x,0.),1.2).a,hy=textureLod(tint,uv-vec2(0.,px.y),1.2).a-textureLod(tint,uv+vec2(0.,px.y),1.2).a;vec2 em=vec2(hx*sx,hy);' +
    'vec4 f1=texture(grain,g*2.6),f2=texture(grain,g*7.3+.37);vec2 fib=(f1.rg-.5)*1.05+(f2.rg-.5)*.62;' +
    /* Paper: coloured stock, or the cream sheet that is glued in on the right */
    'vec3 base=paper;vec2 lb=min(uv,1.-uv)*vec2(1.,' + RATIO + ');float ld=min(lb.x,lb.y)-liner.a,on=liner.a>0.?smoothstep(-.0012,.0012,ld):0.;base=mix(base,liner.rgb,on);float ridge=liner.a>0.?smoothstep(.006,0.,abs(ld)):0.;vec2 rd=lb.x<lb.y?vec2(uv.x<.5?-1.:1.,0.)*sx:vec2(0.,uv.y<.5?1.:-1.);base*=1.-.38*(liner.a>0.?smoothstep(-.016,0.,ld)*(1.-on):0.);' +
    'float ik=hasInk>.5?pow(texture(ink,uv,-.8).a,.62):0.;' +
    'vec3 np=normalize(n+tx*(fib.x*.46+em.x*.62+rd.x*ridge*.35)+ty*(fib.y*.46+em.y*.62+rd.y*ridge*.35));' +
    /* Light on paper: a key light, the room, and what the other leaf throws back or keeps out */
    'float x=q.x,th=dot(oT,tx),occ=in0?.5*(1.+(th-x)/sqrt(1.+x*x-2.*x*th)):0.;occ=clamp(occ,0.,1.);vec3 mk=meet(P,L);float sh=1.;if(mk.z>.002){float pw=.012+mk.z*.10;sh=1.-smoothstep(-pw,pw,mk.x)*smoothstep(1.+pw,1.-pw,mk.x)*smoothstep(-pw,pw,mk.y)*smoothstep(1.+pw,1.-pw,mk.y);}' +
    'float key=max(dot(np,L),0.)*sh;vec3 c2=vec3(-1.3,-1.4,1.5)-P;float d2=dot(c2,c2);float pool=mix(1.16,.80,smoothstep(.2,1.9,distance(P.xy,vec2(-.35,.55))));vec3 light=vec3(1.,.93,.83)*key*1.10*pool+vec3(.30,.25,.22)*(.72+.28*np.y)*(1.-occ*.86)+vec3(1.,.60,.30)*.62*flick*max(dot(np,normalize(c2)),0.)/d2*1.6;' +
    'float oOn=1.;vec3 oc=mix(oPaper,oLiner.rgb,step(.001,oLiner.a));light+=oc*occ*.62*vec3(1.,.93,.84);if(!in0)light*=1.;' +
    'c=base*light*(.94+.42*(f1.b-.5)+.40*(f2.b-.5));c+=pow(1.-max(dot(np,V),0.),4.)*.05*light;c*=1.-.35*smoothstep(.022,0.,x)*(in0?1.:.35);' +
    'if(ik>0.)c=mix(c,inkC*light*(.42+.2*f2.b),ik*.96);' +
    /* Metal */
    'if(a.a>.004){vec3 tc=lin(a.rgb/max(a.a,.01));vec2 w=vec2(vn(g*7.+3.)-.5,vn(g*7.+41.)-.5)*.17+vec2(vn(g*23.)-.5,vn(g*23.+17.)-.5)*.058+vec2(vn(g*74.)-.5,vn(g*74.+5.)-.5)*.030;' +
    'vec3 nf=normalize(n+tx*(w.x+fib.x*.050+em.x*.75)+ty*(w.y+fib.y*.050+em.y*.75)),r=reflect(-V,nf),rr=turn*r;vec3 s=env(rr,2.6)*.80+env(rr,11.)*.20;' +
    'if(in0){vec3 h=meet(P+n*.002,r);if(h.z>.001&&h.x>0.&&h.x<1.&&h.y>0.&&h.y<1.){vec4 ot=textureLod(oTint,vec2(mix(h.x,1.-h.x,oMirror),1.-h.y),2.5);vec3 oc2=mix(oc*.62,lin(ot.rgb/max(ot.a,.01))*.8,ot.a);s=mix(s,oc2,smoothstep(0.,.03,min(min(h.x,1.-h.x),min(h.y,1.-h.y))));}}' +
    'vec2 ce=floor(g*250.),cf=fract(g*250.)-.5;float hs=h21(ce);if(hs>.90){vec2 j=vec2(h21(ce+3.),h21(ce+7.))-.5;vec3 fr=turn*reflect(-V,normalize(nf+tx*j.x*.62+ty*j.y*.62));s+=env(fr,2.)*.62*smoothstep(.5,.1,length(cf))*step(.93,hs);}' +
    'float fz=pow(1.-max(dot(nf,V),0.),5.);vec3 m=s*mix(tc,vec3(1.),fz*.8);m*=mix(1.,.80+.20*sh,1.);m*=1.-occ*.22;m+=tc*.020;float pale=smoothstep(.30,.60,dot(base,vec3(.3,.6,.1)));m=mix(m,(m/(1.+m*1.3))*mix(vec3(1.),tc,.55)*.92,pale);c=mix(c,m,smoothstep(.15,.75,a.a));bloom=a.a*smoothstep(1.1,4.6,max(m.r,m.g))*(1.-pale);}' +
    'o=vec4(tone(c),bloom);}';
  var DESK_V = HEAD + 'out vec2 v;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);v=a;gl_Position=vec4(a*2.-1.,.999,1.);}';
  var DESK_F = HEAD + 'in vec2 v;uniform sampler2D img;uniform vec2 res,c,crop,slide,A[8];uniform float ha[8],S,z,t,flick,dim,glare;uniform vec3 wash;out vec4 o;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float quad(vec2 p,int k){float d=-1e3;vec2 m=(A[k]+A[k+1]+A[k+2]+A[k+3])*.25;for(int i=0;i<4;i++){vec2 a=A[k+i],b=A[k+((i+1)&3)],e=b-a,n=normalize(vec2(e.y,-e.x)+1e-6);if(dot(m-a,n)>0.)n=-n;d=max(d,dot(p-a,n));}return d;}' +
    'float shade(vec2 p,int k){float w=0.,s=0.;for(int i=0;i<4;i++){float g=1./(.02+dot(p-A[k+i],p-A[k+i]));w+=g;s+=g*ha[k+i];}float pen=.02+.30*max(0.,s/w);float d=quad(p,k);return smoothstep(pen,-pen*.75,d)*mix(.86,.60,clamp(s/w*1.1,0.,1.));}' +
    'void main(){vec2 u=(v-.5)*crop+.5+slide;vec3 k=texture(img,vec2(u.x,1.-u.y)).rgb;k*=k;k=mix(k,k*wash,.55);vec2 p=((v*res-c)/S)*(' + CAM + '+z)/' + CAM + ';float s=max(shade(p,0),shade(p,4))*(1.-smoothstep(.45,.85,k.r));k*=1.-s;float far=length((v-.5)*vec2(1.,1.1));k*=mix(1.10,.60,smoothstep(.2,.8,far))*dim;k/=1.+max(0.,max(k.r,k.g)-.42)*glare;k*=mix(vec3(1.),vec3(1.10,.94,.74),smoothstep(.34,.62,k.r));k*=1.+(flick-1.)*.35;o=vec4(sqrt(max(k,0.)),smoothstep(.40,.75,k.r)*.22);}';
  var SOFT_F = HEAD + 'in vec2 v;uniform sampler2D img;uniform vec2 d;uniform float cut;out vec4 o;void main(){vec4 s=vec4(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)*.085);vec4 c=texture(img,v+d*float(i));s+=(cut>.5?vec4(c.rgb*c.a,1.):c)*k;w+=k;}o=s/w;}';
  var LAST_F = HEAD + 'in vec2 v;uniform sampler2D img,near,wide;uniform float t;out vec4 o;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}void main(){vec3 c=texture(img,v).rgb;vec3 b=texture(near,v).rgb*.75+texture(wide,v).rgb*vec3(1.,.86,.66)*1.25;c=c+b*(1.-c*.65);c+=(h(gl_FragCoord.xy+fract(t)*61.)-.5)*.014;o=vec4(c,1.);}';
  function prog(vs, fs) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); gl.attachShader(p, s); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('shader ' + gl.getAttachedShaders(p).map(function (s) { return gl.getShaderInfoLog(s); }).join(' ') + gl.getProgramInfoLog(p)); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u }; }
  var leaf = prog(LEAF_V, LEAF_F), desk = prog(DESK_V, DESK_F), soft = prog(DESK_V, SOFT_F), last = prog(DESK_V, LAST_F);

  /* ---------- One leaf: inside, outside, three edges ---------- */
  var V = [], part = [], NX = 28, i, j; function quad(a, b, c, d) { V.push.apply(V, [].concat(a, b, c, c, b, d)); } function begin() { part.push(V.length / 4); }
  [0, 1].forEach(function (s) { begin(); for (i = 0; i < NX; i++) for (j = 0; j < 4; j++) { var u0 = i / NX, u1 = (i + 1) / NX, v0 = j / 4 - .5, v1 = (j + 1) / 4 - .5; quad([u0, v0, s, s], [u1, v0, s, s], [u0, v1, s, s], [u1, v1, s, s]); } });
  begin(); quad([1, -.5, 0, 2], [1, -.5, 1, 2], [1, .5, 0, 2], [1, .5, 1, 2]); for (i = 0; i < NX; i++) [[.5, 3], [-.5, 4]].forEach(function (e) { quad([i / NX, e[0], 0, e[1]], [(i + 1) / NX, e[0], 0, e[1]], [i / NX, e[0], 1, e[1]], [(i + 1) / NX, e[0], 1, e[1]]); }); begin();
  var vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);
  var fold = gl.createVertexArray(), foldB = gl.createBuffer(), none = gl.createVertexArray(); gl.bindVertexArray(fold); gl.bindBuffer(gl.ARRAY_BUFFER, foldB); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 16, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 16, 12);

  /* ---------- Textures ---------- */
  var tex = {}, fine = gl.getExtension('EXT_texture_filter_anisotropic');
  function make(n, wrap, mip) { var t = tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip && fine) gl.texParameterf(gl.TEXTURE_2D, fine.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0])); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; }
  ['cover', 'left', 'right', 'back', 'ink'].forEach(function (n) { make(n, gl.CLAMP_TO_EDGE, true); }); make('grain', gl.REPEAT, true); make('desk', gl.CLAMP_TO_EDGE, false);
  function put(n, src, pre, mip) { gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); }
  /* Cotton paper: thousands of short fibres pressed together, turned into bumps. */
  (function () {
    var n = 512, c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), seed = 5, R = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; c.width = c.height = n; g.fillStyle = '#808080'; g.fillRect(0, 0, n, n); g.lineCap = 'round';
    for (var i = 0; i < 5200; i++) { var x = R() * n, y = R() * n, a = R() * 6.283, l = 5 + R() * 26, k = (R() - .5) * 1.4, up = R() > .5; g.strokeStyle = up ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.12)'; g.lineWidth = .8 + R() * 2.2; [0, x < 40 ? n : x > n - 40 ? -n : null].forEach(function (sx) { if (sx === null) return; [0, y < 40 ? n : y > n - 40 ? -n : null].forEach(function (sy) { if (sy === null) return; g.beginPath(); g.moveTo(x + sx, y + sy); g.quadraticCurveTo(x + sx + Math.cos(a) * l * .5, y + sy + Math.sin(a) * l * .5, x + sx + Math.cos(a + k) * l, y + sy + Math.sin(a + k) * l); g.stroke(); }); }); }
    var d = g.getImageData(0, 0, n, n).data, H = new Float32Array(n * n), o = new Uint8Array(n * n * 4), at = function (x, y) { return H[((y + n) % n) * n + (x + n) % n]; }; for (i = 0; i < n * n; i++) H[i] = d[i * 4] / 255; for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) { var q = (yy * n + xx) * 4; o[q] = Math.max(0, Math.min(255, 128 + (at(xx - 1, yy) - at(xx + 1, yy)) * 420)); o[q + 1] = Math.max(0, Math.min(255, 128 - (at(xx, yy - 1) - at(xx, yy + 1)) * 420)); o[q + 2] = Math.max(0, Math.min(255, H[yy * n + xx] * 255)); o[q + 3] = 255; }
    gl.bindTexture(gl.TEXTURE_2D, tex.grain); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.generateMipmap(gl.TEXTURE_2D);
  })();

  /* ---------- Off-screen pictures, for smooth edges and the glow round bright metal ---------- */
  var buf = {}, BW = 0, BH = 0;
  function size(w, h) {
    if (w === BW && h === BH) return; BW = w; BH = h; Object.keys(buf).forEach(function (k) { gl.deleteFramebuffer(buf[k].f); if (buf[k].t) gl.deleteTexture(buf[k].t); (buf[k].r || []).forEach(function (r) { gl.deleteRenderbuffer(r); }); });
    var f = gl.createFramebuffer(), c = gl.createRenderbuffer(), z = gl.createRenderbuffer(), ms = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.bindRenderbuffer(gl.RENDERBUFFER, z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, z); buf.ms = { f: f, r: [c, z], w: w, h: h };
    [['all', 1], ['a4', 4], ['b4', 4], ['a16', 14], ['b16', 14]].forEach(function (q) { var W = Math.max(2, Math.round(w / q[1])), H = Math.max(2, Math.round(h / q[1])), t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); buf[q[0]] = { f: f, t: t, w: W, h: H }; });
  }
  function use(n, t, name, slot) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(n.u[name], slot); }
  function blur(from, to, dx, dy, cut) { gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, to.w, to.h); gl.uniform2f(soft.u.d, dx, dy); gl.uniform1f(soft.u.cut, cut ? 1 : 0); use(soft, from.t, 'img', 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

  /* ---------- The same sums as the shader, for shadows and for finding the finger on the page ---------- */
  function turnOf(s) { var a = s.yaw, b = s.pitch, r = s.roll || 0, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cr = Math.cos(r), sr = Math.sin(r), m = [[ca, 0, sa], [sb * sa, cb, -sb * ca], [-cb * sa, sb, cb * ca]]; return [m[0].map(function (x, i) { return cr * x - sr * m[1][i]; }), m[0].map(function (x, i) { return sr * x + cr * m[1][i]; }), m[2]]; }
  function mul(m, p) { return m.map(function (r) { return r[0] * p[0] + r[1] * p[1] + r[2] * p[2]; }); }
  function local(phi, bend, u, v) { var b = Math.abs(bend) < .001 ? .001 : bend, f = phi + b * (1 - 2 * u); return [(Math.sin(phi + b) - Math.sin(f)) / (2 * b), v * RATIO, (Math.cos(f) - Math.cos(phi + b)) / (2 * b)]; }
  function world(s, m, p) { var q = mul(m, [p[0] - s.Q[0], p[1] - s.Q[1], p[2] - s.Q[2]]); q[2] += s.lift || 0; return q; }
  function spot(s, side, u, v) { var p = world(s, turnOf(s), local(side < 0 ? s.left : s.right, side < 0 ? s.bend : s.bend2 || .03, u, v)), w = (CAM - p[2]) / CAM; return [s.cx + p[0] * s.S / w, s.cy - p[1] * s.S / w]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]); return a.map(function (x) { return x / l; }); }

  var paper = { c: [.1, .1, .1], g: [1, .8, .4], ink: [.1, .1, .2], liner: [.8, .75, .65], wash: [1, 1, 1], back: [.1, .1, .1] }, shape = 1;
  function draw(s) {
    var W = cv.width, H = cv.height, d = s.dpr, m = turnOf(s), flat = [].concat([0, 1, 2].map(function (i) { return m[0][i]; }), m[1], m[2]), M = [flat[0], flat[3], flat[6], flat[1], flat[4], flat[7], flat[2], flat[5], flat[8]], L = norm([-.40, .46, .80]), Ls = [-.24, .34, 1]; size(W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, buf.ms.f); gl.viewport(0, 0, W, H); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    /* Table */
    var u = desk.u, z = s.deskZ, A = [], hA = []; gl.useProgram(desk.p); gl.bindVertexArray(none);
    [[s.right, .03], [s.left, s.bend]].forEach(function (q) { [[0, -.5], [1, -.5], [1, .5], [0, .5]].forEach(function (k) { var p = world(s, m, local(q[0], q[1], k[0], k[1])), h = Math.max(0, p[2] + z); A.push(p[0] - Ls[0] * h, p[1] - Ls[1] * h); hA.push(h); }); });
    var ar = W / H, crop = ar > shape ? [1, shape / ar] : [ar / shape, 1]; gl.uniform2f(u.res, W, H); gl.uniform2f(u.c, s.cx * d, H - s.cy * d); gl.uniform1f(u.S, s.S * d); gl.uniform1f(u.z, z); gl.uniform2fv(u.A, A); gl.uniform1fv(u.ha, hA); gl.uniform2f(u.crop, crop[0] * .96, crop[1] * .96); gl.uniform2f(u.slide, Math.max(-.018, Math.min(.018, Math.sin(s.yaw) * .03)), Math.max(-.018, Math.min(.018, -Math.sin(s.pitch) * .03))); gl.uniform1f(u.t, s.t); gl.uniform1f(u.flick, s.flick); gl.uniform1f(u.glare, ar < 1 ? 1.5 : .5); gl.uniform1f(u.dim, s.dim === undefined ? 1 : s.dim); gl.uniform3fv(u.wash, paper.wash); use(desk, tex.desk, 'img', 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    /* Card */
    gl.enable(gl.DEPTH_TEST); gl.clearDepth(1); gl.clear(gl.DEPTH_BUFFER_BIT); u = leaf.u; gl.useProgram(leaf.p); gl.uniform1f(u.S, s.S * d); gl.uniformMatrix3fv(u.M, false, M); gl.uniform3fv(u.Q, s.Q); gl.uniform3f(u.lift, 0, 0, s.lift || 0); gl.uniform2f(u.c, s.cx * d, H - s.cy * d); gl.uniform2f(u.res, W, H); gl.uniform1f(u.t, s.t); gl.uniform1f(u.flick, s.flick); gl.uniform3fv(u.L, L); gl.uniform3fv(u.gilt, paper.g); gl.uniform3fv(u.inkC, paper.ink);
    var lx = s.light[0], ly = s.light[1], cx = Math.cos(lx), sx = Math.sin(lx), cy = Math.cos(ly), sy = Math.sin(ly); gl.uniformMatrix3fv(u.turn, false, [cx, sx * sy, -sx * cy, 0, cy, sy, sx, -cx * sy, cx * cy]); use(leaf, tex.grain, 'grain', 2); use(leaf, tex.ink, 'ink', 1); gl.bindVertexArray(vao);
    var O = world(s, m, [0, 0, 0]), up = mul(m, [0, 1, 0]), axis = function (phi, side) { return [mul(m, [Math.cos(phi), 0, Math.sin(phi)]), mul(m, [-side * Math.sin(phi), 0, side * Math.cos(phi)])]; }, R = axis(s.right, 1), Lf = axis(s.left, -1), ln = paper.liner.concat(.042), no = [0, 0, 0, 0];
    gl.uniform3fv(u.oO, O); gl.uniform3fv(u.oB, up);
    [[1, s.right, .03, Lf, 'right', 'back', 0, 1, ln, no], [-1, s.left, s.bend, R, 'left', 'cover', 1, 0, no, ln]].forEach(function (q) {
      gl.uniform1f(u.side, q[0]); gl.uniform1f(u.phi, q[1]); gl.uniform1f(u.bend, q[2]); gl.uniform3fv(u.oT, q[3][0]); gl.uniform3fv(u.oN, q[3][1]); gl.uniform3fv(u.paper, paper.c); gl.uniform3fv(u.oPaper, paper.c); gl.uniform4fv(u.oLiner, q[9]); gl.uniform1f(u.oMirror, 1 - q[6]); use(leaf, tex[q[4] === 'right' ? 'left' : 'right'], 'oTint', 3);
      use(leaf, tex[q[4]], 'tint', 0); gl.uniform1f(u.mirror, q[6]); gl.uniform1f(u.hasInk, q[0] > 0 ? 1 : 0); gl.uniform4fv(u.liner, q[8]); gl.drawArrays(gl.TRIANGLES, part[0], part[1] - part[0]);
      use(leaf, tex[q[5]], 'tint', 0); gl.uniform1f(u.mirror, q[7]); gl.uniform1f(u.hasInk, 0); gl.uniform4fv(u.liner, no); gl.drawArrays(gl.TRIANGLES, part[1], part[3] - part[1]);
    });
    /* The fold: a narrow round spine between the two outsides */
    var a0 = s.right - Math.PI / 2, a1 = s.left + Math.PI / 2 - Math.PI * 2, F = [], n = 10; for (var i = 0; i < n; i++) { var g0 = a0 + (a1 - a0) * i / n, g1 = a0 + (a1 - a0) * (i + 1) / n; F.push(g0, -.5, 1, 5, g1, -.5, 1, 5, g0, .5, 1, 5, g0, .5, 1, 5, g1, -.5, 1, 5, g1, .5, 1, 5); } gl.bindVertexArray(fold); gl.bindBuffer(gl.ARRAY_BUFFER, foldB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n * 6);
    /* Glow */
    gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, buf.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, buf.all.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindVertexArray(none); gl.useProgram(soft.p); blur(buf.all, buf.a4, 1.6 / W * 1, 0, true); blur(buf.a4, buf.b4, 0, 1 / buf.a4.h); blur(buf.b4, buf.a4, .9 / buf.a4.w, 0); blur(buf.a4, buf.a16, 1 / buf.a4.w * 1.5, 0); blur(buf.a16, buf.b16, 0, 1 / buf.a16.h); blur(buf.b16, buf.a16, 1 / buf.a16.w, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(last.p); use(last, buf.all.t, 'img', 0); use(last, buf.a4.t, 'near', 1); use(last, buf.a16.t, 'wide', 2); gl.uniform1f(last.u.t, s.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  return { RATIO: RATIO, draw: draw, spot: spot, face: function (n, c) { put(n, c, true, true); }, desk: function (im) { put('desk', im, false, false); shape = im.width / im.height; }, look: function (o) { Object.keys(o).forEach(function (k) { paper[k] = typeof o[k] === 'string' ? rgb(o[k]) : o[k]; }); } };
};

/* A folded card with real foil on it. The cover opens with a finger; inside, the left page is drawn by hand in metal and the right page holds the words.
   Everything travels in the link after "#f=": m cover words, l message, f name, c paper, k foil, o pattern, d the drawing, t typed words on the left page. Nothing is uploaded.
   foil-ink.js packs and paints the drawing, foil-gl.js draws the card. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, cv = $('art'), stage = $('stage'), I = window.FoilInk, P, S, gl = null;
  var PAPER = {
    navy: { c: '#252c49', ink: '#1a2348', liner: '#f1e8d6', wash: [.92, .92, 1.02] }, wine: { c: '#5e1827', ink: '#5a1323', liner: '#f3e6d6', wash: [1, .92, .90] },
    green: { c: '#1b4336', ink: '#123a2e', liner: '#f0e9d6', wash: [.95, 1, .92] }, ivory: { c: '#efe4cf', ink: '#4c3420', liner: '#fbf5e9', wash: [1, .97, .92] }
  };
  var METAL = ['gold', 'rose', 'silver'], GILT = ['#f2c36a', '#f0b3a0', '#dfe2e8'], MOTIF = ['rays', 'hearts', 'stars'], FACE = '"Foil Italic", Georgia, serif', TEXT = '"Foil Text", "Foil Italic", Georgia, serif', RATIO = 1.42, OPEN = 2.86, SHUT = .035, LIMIT = 2000, PI2 = 6.28319;
  var card = { m: '', l: '', f: '', t: '', c: 'navy', k: 'gold', o: 'rays' }, ink = [], art = {}, dirty = { cover: 1, left: 1, right: 1 }, timers = [], NAMES = ['cover', 'left', 'right'];
  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- What is on each page. The metal colour is painted straight on; the ink of the message has a sheet of its own. ---------- */
  var PW = 1024, PH = Math.round(PW * RATIO), U = PW / 1000, w = 1000, h = PH / U;
  function sheet(n) { var a = art[n] = art[n] || document.createElement('canvas'); if (a.width !== PW) { a.width = PW; a.height = PH; } var g = a.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, PW, PH); g.setTransform(U, 0, 0, U, 0, 0); g.lineCap = g.lineJoin = 'round'; return g; }
  function wrap(g, s, w) { var out = [], l = ''; s.split(' ').forEach(function (k) { var t = l ? l + ' ' + k : k; if (g.measureText(t).width <= w) { l = t; return; } if (l) out.push(l); l = ''; Array.from(k).forEach(function (ch) { if (l && g.measureText(l + ch).width > w) { out.push(l); l = ''; } l += ch; }); }); if (l) out.push(l); return out; }
  function whole(g, s, w) { return s.split(' ').every(function (k) { return g.measureText(k).width <= w; }); }
  /* The largest size that fits, then the narrowest wrap with as many lines, so the lines come out even. */
  function fit(g, s, w, h, max, min, lead, font) {
    var z = max, L; for (; z > min; z -= 3) { g.font = font(z); L = wrap(g, s, w); if (L.length * z * lead <= h && whole(g, s, w)) break; } z = Math.max(z, min); g.font = font(z); L = wrap(g, s, w);
    if (whole(g, s, w)) for (var i = 0, lo = w * .3, hi = w; i < 9; i++) { var mid = (lo + hi) / 2, M = wrap(g, s, mid); if (M.length === L.length && whole(g, s, mid)) { hi = mid; L = M; } else lo = mid; } return [L, z];
  }
  function rnd(n) { var x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); }
  function big(z) { return '800 ' + z + 'px ' + FACE; }
  function small(z) { return '520 ' + z + 'px ' + TEXT; }
  function frame(g, lines) { lines.forEach(function (f) { var o = f[0], r = f[2]; g.lineWidth = f[1]; g.beginPath(); if (!r) { g.rect(o, o, w - 2 * o, h - 2 * o); g.stroke(); return; } g.moveTo(o + r, o); g.lineTo(w - o - r, o); g.arc(w - o, o, r, 3.1416, 1.5708, true); g.lineTo(w - o, h - o - r); g.arc(w - o, h - o, r, -1.5708, 3.1416, true); g.lineTo(o + r, h - o); g.arc(o, h - o, r, 0, -1.5708, true); g.lineTo(o, o + r); g.arc(o, o, r, 1.5708, 0, true); g.stroke(); }); }
  /* The pattern that fills a page, with a quiet space of half size bw by bh in the middle. */
  function pattern(g, bw, bh) {
    var i, c = w / 2, mid = h / 2; g.save(); g.beginPath(); g.rect(60, 60, w - 120, h - 120); g.clip();
    if (card.o === 'rays') for (i = 0; i < 96; i++) { var t = i / 96 * PI2, cx = Math.cos(t), sy = Math.sin(t), a = 1 / Math.hypot(cx / (bw + 70), sy / (bh + 70)) + (i % 2 ? 0 : i % 4 ? 26 : -4), r1 = Math.max(a + 46, i % 2 ? 1100 : i % 4 ? 640 : 860); g.lineWidth = i % 2 ? 2.6 : 5; g.beginPath(); g.moveTo(c + cx * a, mid + sy * a); g.lineTo(c + cx * r1, mid + sy * r1); g.stroke(); if (!(i % 4)) { g.beginPath(); g.arc(c + cx * (a - 15), mid + sy * (a - 15), 4.5, 0, 7); g.fill(); } }
    else for (i = 0; i < 187; i++) {
      var row = Math.floor(i / 11), x = 70 + (i % 11) / 10 * (w - 140) + (row % 2 ? 22 : -22) + (rnd(i) - .5) * 44, y = 76 + row / 16 * (h - 152) + (rnd(i + 200) - .5) * 40, s = 13 + rnd(i + 400) * rnd(i + 90) * 34; if (x < 84 || x > w - 84 || y < 84 || y > h - 84 || Math.hypot(Math.max(0, Math.abs(x - c) - bw), Math.max(0, Math.abs(y - mid) - bh)) < s + 14) continue;
      g.save(); g.translate(x, y); g.rotate((rnd(i + 600) - .5) * .7); if (card.o === 'hearts') { g.beginPath(); I.heart(g, 0, 0, s * .82); if (i % 4) g.fill(); else { g.lineWidth = 3; g.stroke(); } } else if (i % 5 === 0) { g.beginPath(); g.arc(0, 0, s * .26, 0, 7); g.fill(); } else if (s > 24) I.cut(g, 0, 0, [s * 1.25, s * .7], s * .26, 8, 0); else { g.beginPath(); for (var q = 0; q < 8; q++) { var rr = q % 2 ? s * .2 : s; g.lineTo(Math.cos(q * .7854) * rr, Math.sin(q * .7854) * rr); } g.closePath(); g.fill(); } g.restore();
    }
    g.restore(); g.save(); g.globalCompositeOperation = 'destination-out'; [[44, 44], [w - 44, 44], [44, h - 44], [w - 44, h - 44]].forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], 58, 0, 7); g.fill(); }); g.restore(); frame(g, [[36, 8, 42], [54, 2.6, 32]]);
  }
  function rows(g, L, z, y, lead) { g.textAlign = 'center'; g.textBaseline = 'alphabetic'; L.forEach(function (l, i) { g.fillText(l, w / 2, y + (i + .5) * z * lead + z * .3); }); }
  /* The cover, or a left page that is typed: words in the middle of the pattern. */
  function stamped(g, text) { var b = fit(g, text, w * .70, h * .60, 200, 46, 1.06, big), z = b[1], bh = b[0].length * z * 1.06, bw = 0; b[0].forEach(function (l) { bw = Math.max(bw, g.measureText(l).width / 2); }); pattern(g, bw + 34, bh / 2 + 10); g.font = big(z); rows(g, b[0], z, (h - bh) / 2, 1.06); }
  /* A left page with nothing on it gets the whole pattern and one large shape. */
  function sun(g) { pattern(g, 178, 178); g.save(); g.translate(w / 2, h / 2); if (card.o === 'hearts') { g.scale(3.5, 3.5); g.translate(-50, -50); I.ART[2][2](g); } else I.cut(g, 0, 0, [196, 118], 40, 8, -1.5708); g.restore(); }
  /* The sample is only an example on the drawing step. It is never sent, so no other step shows it. */
  function real() { return sample ? [] : ink; }
  function paintFace(n) {
    var g = sheet(n); g.fillStyle = g.strokeStyle = I.TINT[METAL.indexOf(card.k)];
    if (n === 'cover') stamped(g, card.m || 'Your words');
    if (n === 'left') {
      var drawn = drawStep() ? ink : real(); if (!drawn.length && (!drawStep() || card.t)) { if (card.t) stamped(g, card.t); else sun(g); }
      else { frame(g, [[34, 3, 0]]); if (card.t) { var b = fit(g, card.t, w * .78, 190, 104, 40, 1.08, big); g.font = big(b[1]); rows(g, b[0], b[1], h - 84 - b[0].length * b[1] * 1.08, 1.08); } g.setTransform(1, 0, 0, 1, 0, 0); I.paint(g, drawn, PW); }
    }
    if (n === 'right') {
      var q = sheet('ink'), c = w / 2, name = card.f ? 180 : 0, T = card.l ? fit(q, card.l, w * .70, h - 330 - name, 92, 34, 1.34, small) : [[], 0], bh = T[0].length * T[1] * 1.34, y0 = (h - 96 - bh - name) / 2; frame(g, [[82, 2.6, 0]]);
      var bare = !card.l && !card.f; g.save(); g.translate(c, bare ? h / 2 : y0 + 22); if (bare) g.scale(3.4, 3.4); if (card.o === 'hearts') { g.beginPath(); I.heart(g, 0, 0, 25); g.fill(); } else I.cut(g, 0, 0, [34, 20], 8, 8, -1.5708); g.lineWidth = 2.6; if (!bare) [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(s * 54, 0); g.lineTo(s * 168, 0); g.stroke(); g.beginPath(); g.arc(s * 180, 0, 4, 0, 7); g.fill(); }); g.restore();
      q.fillStyle = '#000'; q.font = small(T[1]); rows(q, T[0], T[1], y0 + 96, 1.34);
      if (name) { g.textAlign = 'center'; g.textBaseline = 'alphabetic'; for (var z = 104; z > 24; z -= 3) { g.font = big(z); if (g.measureText(card.f).width <= w * .66) break; } g.fillText(card.f, c, y0 + 96 + bh + 126); }
      if (gl) gl.face('ink', art.ink);
    }
    if (gl) gl.face(n, art[n]);
  }
  function repaint() { NAMES.forEach(function (n) { if (dirty[n]) { dirty[n] = 0; paintFace(n); } }); }

  /* ---------- Where the card is ---------- */
  var table = '', W = 0, H = 0, K = 0, last = performance.now(), clock = 0, slow = 0, res = 2, cur = { left: SHUT, right: 0, bend: .02, yaw: 0, pitch: 0, roll: 0, Q: [.5, 0, 0], S: 200, cx: 0, cy: 0, deskZ: .15, lift: 0, light: [0, 0], flick: 1, t: 0, dpr: 1 }, vel = 0, goal = SHUT, first = true;
  var open = false, done = false, touched = false, mayAsk = false, byKey = false, hold = null, spin = [0, 0], own = [0, 0], tiltTo = [0, 0], tilt = [0, 0], swing = [0, 0, 0], zoom = 1, zoomTo = 1, focus = '', tour = 0, idle = 0, fingers = {}, pinch = null, free = null, aim = [0, 0], shine = 0, base = null, sensor = false, asked = false, T = window.SurpriseTry, trying = false, told = false, tune = false, melting = false, due = 2, laid = false;
  function rec() { return P.isRecipient || trying; }
  function drawStep() { return !!P && !rec() && P.step() === 'draw'; }
  function playable() { return rec() || P.step() === 'send'; }
  function openness() { return clamp((cur.left - SHUT) / (OPEN - SHUT), 0, 1); }
  function pose() {
    var maker = !rec(), step = trying ? '' : P.step(), draw = step === 'draw', side = !maker && W / H > 1.15, f = draw ? 'left' : step === 'inside' ? 'right' : focus, q = openness();
    var cut = P.isRecipient ? 0 : under, rim = Math.max(18, H * .06), up = side ? rim : maker ? (draw ? 68 : 30) : H < 620 ? 88 : 104, low = trying ? foot() : side ? rim : maker ? (draw ? toolH + 24 : step === 'cover' ? H <= 480 ? 84 : 130 : 30) : 84, wide = W - (W < 500 ? 34 : 70), tall = H - up - low - cut, lie = draw && H < 460 && W / H > 1.15;
    /* A phone on its side: the hint on the left, the page in the middle, the tools on the right. */
    if (lie) { up = 12; tall = H - 24; wide = W - 366; }
    /* As wide as the card is at this moment, so a half open card stays on the screen too. */
    var a0 = Math.min(0, Math.cos(cur.left)), a1 = Math.cos(cur.right), o = { S: Math.min(lerp(wide, W - (W < 500 ? 14 : 60), q) * (side ? .86 : 1) / (a1 - a0) / lerp(1, 1.055, q), tall / RATIO / (lerp(1, 1.06, q) + .13 * Math.sin(Math.min(cur.left, 3.14))), 620), Q: [(a0 + a1) / 2, 0, lerp(0, .12, q)], cx: W / 2, cy: up + tall / 2, yaw: 0 };
    /* Held sideways, the open card leaves the right edge to the buttons. */
    if (side && !trying && !(free && !free.ui)) { o.S = Math.min(o.S, lerp(1e4, (W - 196) / 2.06, q)); o.cx = lerp(W / 2, Math.min(W / 2, W - 184 - o.S * 1.03), q); }
    if (f && q > .6) { var a = f === 'left' ? cur.left : cur.right; o.S = Math.min(wide, tall / RATIO, 700); o.Q = [Math.cos(a) * .5, 0, Math.sin(a) * .5]; o.yaw = f === 'left' ? a - Math.PI : a; if (lie) o.cx = 142 + wide / 2; } return o;
  }
  /* What the panel at the end of the try-out needs, or the button before it. */
  function foot() { return !open ? 84 : H <= 480 ? 74 : W >= 640 ? 108 : 186; }
  /* On a computer the stage can reach below the window: the card and its tools stay in the part that shows. */
  var under = 0; function room() { measure(); var b = stage.getBoundingClientRect(), n = P.isRecipient || innerWidth <= 900 ? 0 : clamp(b.bottom + scrollY - innerHeight, 0, Math.max(0, H - 460)); if (n !== under) { under = n; stage.style.setProperty('--under', n + 'px'); } }
  function restart() { timers.forEach(clearTimeout); timers = []; open = done = touched = sensor = mayAsk = false; stage.classList.remove('is-open'); goal = SHUT; focus = ''; tour = idle = 0; zoomTo = 1; own = [0, 0]; spin = [0, 0]; tiltTo = [0, 0]; hold = base = null; }
  function help(s) { $('help').hidden = !s; if (s) $('help').textContent = s; }
  function words() { return [card.m + '.', card.t && card.t + '.', real().length && 'A drawing in foil.', card.l, card.f].filter(Boolean).join(' '); }
  function begin() { if (!touched) { touched = true; S.play('card', .6); } S.hear(); }
  /* On a phone the right page stays up long enough to read. A long message stays until they tap. */
  function stay() { return trying ? 2 : clamp(card.l.length * .05, 2.1, 4.5); }
  function openUp() {
    if (open) return; var narrow = W / H < .9; begin(); open = true; stage.classList.toggle('is-open', P.isRecipient); goal = OPEN; own = [0, 0]; tiltTo = [0, 0]; P.say(''); help(''); S.play('card', .7, .9); if (P.reduce) { cur.left = OPEN; vel = 0; } if (!gl) flat();
    later(P.reduce ? 0 : 700, function () { S.duck(2.4); S.play('glow', .7); $('plain').textContent = words(); if (rec() && gl && !P.reduce && narrow) tour = .001; });
    later(P.reduce ? 0 : 1500, function () {
      done = true; if (!rec()) return; if (gl && !narrow && H > 460) P.say('Turn it in the light.');
      /* Trying it out: a few seconds in the light, then the panel. */
      if (trying) { later(P.reduce || !gl ? 900 : narrow ? 4400 : 4200, function () { if (!trying) return; told = true; P.say(''); T.done(true); }); return; }
      later(P.reduce || !gl ? 0 : narrow ? 2100 + stay() * 1000 : 1200, function () { P.end(true); mayAsk = true; if (byKey) $('btn-back').focus({ preventScroll: true }); if (gl && narrow && !P.reduce) P.say(focus ? 'Tap the page to step back.' : 'Turn it. Tap a page to look closer.'); later(5200, function () { P.say(''); }); });
    });
  }

  /* ---------- Hands ---------- */
  function at(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function spotAt(n, u, v) { return gl ? gl.spot(cur, n === 'left' ? -1 : 1, u, v - .5) : flatSpot(n, u, v); }
  function catchIt(e) { try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
  cv.addEventListener('pointerdown', function (e) {
    if (e.button) return; var p = at(e); byKey = false; if (drawStep()) { penDown(e, p); return; } if (!gl) { if (playable()) openUp(); return; } fingers[e.pointerId] = p; catchIt(e); var ids = Object.keys(fingers);
    if (ids.length === 2) { var a = fingers[ids[0]], b = fingers[ids[1]]; pinch = [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, zoomTo]; hold = null; tour = 0; return; }
    if (playable()) begin(); tour = 0; var fold = spotAt('left', 0, .5)[0], edge = spotAt('left', 1, .5)[0]; hold = { x: p[0], y: p[1], px: p[0], py: p[1], t: e.timeStamp, moved: 0, flip: playable() && !open && p[0] > fold - 30 && p[0] < edge + 40, flipped: false, grab: 0, vx: 0 }; hold.grab = Math.max(.3, (p[0] - fold) / cur.S); spin = [0, 0];
  });
  cv.addEventListener('pointermove', function (e) {
    var p = at(e); if (W && H) aim = [p[0] / W - .5, p[1] / H - .5]; /* W is 0 until the next frame after a change */ if (drawStep()) { penMove(e); return; } if (!fingers[e.pointerId]) return; fingers[e.pointerId] = p; var ids = Object.keys(fingers);
    if (pinch && ids.length > 1) { var a = fingers[ids[0]], b = fingers[ids[1]]; zoomTo = clamp(pinch[1] * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch[0], .7, 4); return; } if (!hold) return;
    var dx = p[0] - hold.px, dy = p[1] - hold.py, r = 2.6 / Math.max(300, Math.min(W, H)); hold.px = p[0]; hold.py = p[1]; hold.moved = Math.max(hold.moved, Math.hypot(p[0] - hold.x, p[1] - hold.y)); hold.vx = hold.vx * .6 + dx * .4;
    if (hold.flip) { if (hold.moved > 6) { hold.flipped = true; goal = clamp(Math.acos(clamp((p[0] - spotAt('left', 0, .5)[0]) / (cur.S * hold.grab), -1, 1)), SHUT, OPEN); tiltTo = [0, clamp((p[1] - hold.y) / H, -.3, .3)]; } return; }
    own[0] += dx * r; own[1] = clamp(own[1] + dy * r, -1.15, 1.15); spin = [dx * r * 60, dy * r * 60]; idle = 0;
  });
  function lift(e, off) {
    if (drawStep()) { penUp(e); return; } delete fingers[e.pointerId]; if (Object.keys(fingers).length < 2) pinch = null; if (!hold) return; var k = hold; hold = null; idle = 0; if (off) { if (k.flip) goal = open ? OPEN : SHUT; return; }
    if (k.flip) { tiltTo = [0, 0]; if (!k.flipped || goal > 1.1 || k.vx < -7) openUp(); else { goal = SHUT; P.say('A little further.'); } return; }
    if (k.moved < 9 && e.timeStamp - k.t < 420 && open) { var p = at(e); if (focus || zoomTo > 1.3) { focus = ''; zoomTo = 1; } else if (Math.cos(cur.yaw) > .3) focus = p[0] < spotAt('left', 0, .5)[0] ? 'left' : 'right'; own = [0, 0]; spin = [0, 0]; P.say(''); }
  }
  cv.addEventListener('pointerup', function (e) { lift(e); }); cv.addEventListener('pointercancel', function (e) { lift(e, true); });
  cv.addEventListener('wheel', function (e) { if (!P.isRecipient) return; e.preventDefault(); zoomTo = clamp(zoomTo * Math.exp(-e.deltaY * .0014), .7, 4); tour = 0; }, { passive: false });
  cv.addEventListener('keydown', function (e) {
    if (drawStep()) return; if (e.key === 'Enter' || e.key === ' ') { if (playable()) { e.preventDefault(); byKey = true; openUp(); } return; } if (e.key === '+' || e.key === '=') { zoomTo = clamp(zoomTo * 1.2, .7, 4); return; } if (e.key === '-') { zoomTo = clamp(zoomTo / 1.2, .7, 4); return; } if (e.key === 'Escape') { P.say(''); focus = ''; zoomTo = 1; own = [0, 0]; return; }
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); byKey = true; tour = idle = 0; if (playable()) begin(); own[0] += d[0] * .14; own[1] = clamp(own[1] + d[1] * .12, -1.15, 1.15);
  });
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; openUp(); });
  /* Phones: the card follows the way the phone is held. Asking is only needed on an iPhone, and only from a tap. */
  function feel(e) {
    if (e.gamma === null || e.beta === null || !rec()) return; var a = (screen.orientation && screen.orientation.angle) || window.orientation || 0, x = e.gamma, y = e.beta; if (a === 90) { x = e.beta; y = -e.gamma; } else if (a === 270 || a === -90) { x = -e.beta; y = e.gamma; }
    if (!base) base = [x, y]; var dx = x - base[0], dy = y - base[1]; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; if (Math.hypot(dx, dy) > 4) sensor = true; if (!sensor || (hold && hold.flip)) return; tiltTo = [clamp(dx / 38, -.75, .75), clamp(dy / 44, -.6, .6)]; base[0] += dx * .004; base[1] += dy * .004;
  }
  /* Not at the first touch, when the card is still the only thing on their mind: at the first tap after the tour. */
  cv.addEventListener('click', function () { if (mayAsk && P.isRecipient) ask(); });
  function ask() { if (asked) return; asked = true; var D = window.DeviceOrientationEvent; if (D && D.requestPermission) D.requestPermission().then(function (r) { if (r === 'granted') { removeEventListener('deviceorientation', feel); addEventListener('deviceorientation', feel); } }).catch(function () {}); }
  addEventListener('deviceorientation', feel);

  /* ---------- Drawing on the left page ---------- */
  var tool = { w: 1, c: -1 }, live = null, stampOn = false, sample = false, before = [], kept = null, was, long = false, EMPTY = $('link-out').placeholder, toolH = 110;
  /* The page faces the reader while drawing, so it is a plain rectangle on the screen. */
  function onPage(p) { var a = spotAt('left', 1, 1), b = spotAt('left', 0, 0); return [(p[0] - a[0]) / (b[0] - a[0]) * I.W, (p[1] - a[1]) / (b[1] - a[1]) * I.H]; }
  function changed() { dirty.left = 1; $('controls').dispatchEvent(new Event('input', { bubbles: true })); }
  function mark() { before.push([ink, sample]); if (before.length > 80) before.shift(); ink = ink.slice(); }
  function topStamp() { var t = ink[ink.length - 1]; return stampOn && t && t.s !== undefined ? t : null; }
  function swap(o) { mark(); ink[ink.length - 1] = Object.assign({}, ink[ink.length - 1], o); }
  function color() { return tool.c < 0 ? METAL.indexOf(card.k) : tool.c; }
  function fresh() { mark(); if (sample) { ink = []; sample = false; } }
  function penDown(e, p) {
    if (live) return; var q = onPage(p); if (q[0] < -14 || q[0] > I.W + 14 || q[1] < -14 || q[1] > I.H + 14) return; catchIt(e); var t = topStamp(); if (t) { swap({}); live = { id: e.pointerId, move: [q[0] - t.x, q[1] - t.y] }; return; }
    fresh(); q = [clamp(q[0], 3, I.W - 3), clamp(q[1], 3, I.H - 3)]; live = { id: e.pointerId, raw: q, it: { w: tool.w, c: color(), p: q } }; ink.push(live.it); dirty.left = 1; P.say('');
  }
  function penMove(e) {
    if (!live || e.pointerId !== live.id) return; if (live.move) { var t = ink[ink.length - 1], q = onPage(at(e)); t.x = Math.round(clamp(q[0] - live.move[0], 10, I.W - 10)); t.y = Math.round(clamp(q[1] - live.move[1], 10, I.H - 10)); dirty.left = 1; return; }
    var L = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (L.length ? L : [e]).forEach(function (c) { var q = onPage(at(c)), r = live.raw, n = r.length, x = clamp(q[0], 3, I.W - 3), y = clamp(q[1], 3, I.H - 3); if (Math.hypot(x - r[n - 2], y - r[n - 1]) > .7) r.push(lerp(r[n - 2], x, .75), lerp(r[n - 1], y, .75)); }); dirty.left = 1;
  }
  function penUp(e) { if (!live || e.pointerId !== live.id) return; if (live.it) live.it.p = I.thin(live.raw, live.it.w === 3 ? .8 : .55); live = null; S.hear(); changed(); }
  function addStamp(n) { fresh(); var k = ink.filter(function (i) { return i.s !== undefined; }).length, a = ink.length && !k ? [128, 92, 1] : [[128, 176, 2], [62, 70, 0], [194, 292, 0], [194, 70, 0], [62, 292, 0]][k % 5]; ink.push({ s: n, z: a[2], c: color(), x: a[0], y: a[1] }); stampOn = true; changed(); }
  function measure() { toolH = $('tools').offsetHeight || 110; }
  function bar() {
    var t = topStamp(), press = function (id, on) { $(id).setAttribute('aria-pressed', String(!!on)); }; if (!t) stampOn = false; $('ink-undo').disabled = !before.length; $('ink-clear').disabled = !ink.length; stage.classList.toggle('is-stamp', !!t); measure();
    [0, 1, 2, 3].forEach(function (i) { press('pen-' + i, tool.w === i); }); [0, 1, 2].forEach(function (i) { press('size-' + i, t && t.z === i); press('metal-' + i, (t ? t.c : color()) === i); }); if (drawStep()) P.say(long ? 'Too long for a link. Undo a few lines.' : t ? 'Drag it where you want it.' : !ink.length ? 'Write or draw here.' : sample ? 'Only an example. Draw your own.' : '');
  }
  [0, 1, 2, 3].forEach(function (i) { $('pen-' + i).addEventListener('click', function () { tool.w = i; stampOn = false; bar(); }); });
  [0, 1, 2].forEach(function (i) { $('size-' + i).addEventListener('click', function () { if (topStamp()) { swap({ z: i }); changed(); } }); $('metal-' + i).addEventListener('click', function () { tool.c = i; if (topStamp()) { swap({ c: i }); changed(); } else bar(); }); });
  $('size-done').addEventListener('click', function () { stampOn = false; bar(); });
  $('ink-undo').addEventListener('click', function () { if (before.length) { var b = before.pop(); ink = b[0]; sample = b[1]; stampOn = false; changed(); } }); $('ink-clear').addEventListener('click', function () { if (ink.length) { mark(); ink = []; sample = stampOn = false; changed(); } });
  /* On a phone the card is further down than the form: one button leads there, one leads on. */
  $('to-card').addEventListener('click', function () { stage.scrollIntoView({ block: 'start', behavior: P.reduce ? 'auto' : 'smooth' }); });
  $('ink-next').addEventListener('click', function () { document.querySelector('.fill-next').click(); document.querySelector('.fill').scrollIntoView({ block: 'start' }); });
  /* Typed words take the place of the sample too. */
  $('f-in').addEventListener('input', function () { if (this.value.trim() && sample) { fresh(); dirty.left = 1; } });
  I.ART.forEach(function (a, n) { var b = document.createElement('button'), c = document.createElement('canvas'), g = c.getContext('2d'); b.type = 'button'; b.setAttribute('aria-label', 'Add: ' + a[1]); b.title = a[1]; c.width = c.height = 112; g.scale(1.12, 1.12); g.fillStyle = g.strokeStyle = '#7a5410'; g.lineCap = g.lineJoin = 'round'; a[2](g); b.appendChild(c); b.addEventListener('click', function () { addStamp(n); if (innerWidth <= 900) stage.scrollIntoView({ block: 'nearest' }); }); $('stamps').appendChild(b); });

  /* ---------- Phones that cannot draw the card: the same pages, flat ---------- */
  var flatCv = $('flat'), flatBox = {}; NAMES.forEach(function (n) { flatBox[n] = [0, 0, 1, 1]; });
  function flatSpot(n, u, v) { var b = flatBox[n]; return [b[0] + (n === 'left' ? 1 - u : u) * b[2], b[1] + (1 - v) * b[3]]; }
  function flat() {
    if (gl || !P) return; var d = Math.min(devicePixelRatio || 1, 2), sw = stage.clientWidth, sh = stage.clientHeight, g = flatCv.getContext('2d'), p = PAPER[card.c], maker = !rec(); W = sw; H = sh; if (!sw) return; repaint(); room(); flatCv.width = sw * d; flatCv.height = sh * d; g.scale(d, d); g.imageSmoothingQuality = 'high';
    var show = drawStep() ? ['left'] : P.step() === 'inside' && !trying ? ['right'] : open ? ['left', 'right'] : ['cover'], two = show.length > 1, stack = two && sw / sh < 1, top = maker ? 60 : 100, low = (trying ? foot() : drawStep() ? toolH + 24 : maker ? P.step() === 'cover' ? 122 : 24 : 84) + (P.isRecipient ? 0 : under), tall = sh - top - low, pw = Math.min((sw - 28) / (two && !stack ? 2 : 1), tall / RATIO / (stack ? 2.03 : 1)), ph = pw * RATIO, x0 = (sw - pw * (two && !stack ? 2 : 1)) / 2, y0 = top + (tall - ph * (stack ? 2.03 : 1)) / 2;
    show.forEach(function (n, i) {
      var x = x0 + (stack ? 0 : i * pw), y = y0 + (stack ? i * ph * 1.03 : 0), a = document.createElement('canvas'), q = a.getContext('2d'); flatBox[n] = [x, y, pw, ph]; g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.fillStyle = p.c; g.fillRect(x, y, pw, ph); g.restore(); if (n === 'right') { g.fillStyle = p.liner; g.fillRect(x + pw * .042, y + pw * .042, pw * .916, ph - pw * .084); }
      a.width = PW; a.height = PH; q.drawImage(art[n], 0, 0); q.globalCompositeOperation = 'source-atop'; var G = q.createLinearGradient(0, 0, PW, PH); [[0, '#5b3a0c'], [.28, '#c98f38'], [.42, '#fff'], [.56, '#b87c28'], [.8, '#6a4210'], [1, '#d8a850']].forEach(function (s) { G.addColorStop(s[0], s[1]); }); q.globalAlpha = card.c === 'ivory' || n === 'right' ? .72 : .5; q.fillStyle = G; q.fillRect(0, 0, PW, PH); g.drawImage(a, x, y, pw, ph);
      if (n === 'right') { q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.drawImage(art.ink, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = p.ink; q.fillRect(0, 0, PW, PH); g.drawImage(a, x, y, pw, ph); }
    });
  }

  /* ---------- The page: form, link, opening a link ---------- */
  function mine() { if (kept) { ink = kept[0]; sample = kept[1]; kept = null; dirty.left = 1; } return ink; }
  P = window.SurprisePlay({
    key: 'f', first: 'cover', share: ['A card for you', 'Open it, and turn it in the light.'],
    title: function () { return 'A card for you'; },
    read: function (v, r) { return { m: v('f-m'), l: v('f-line'), f: v('f-from'), t: v('f-in'), c: r('paper'), k: r('foil'), o: r('motif'), ink: mine(), own: true }; },
    normalize: function (d) { var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); }, own = d.own === true && d.ink === ink; return { m: P.text(d.m, 40), l: P.text(d.l, 240), f: P.text(d.f, 24), t: P.text(d.t, 40), c: has(PAPER, d.c) ? d.c : 'navy', k: METAL.indexOf(d.k) >= 0 ? d.k : 'gold', o: MOTIF.indexOf(d.o) >= 0 ? d.o : 'rays', ink: own ? real() : I.unpack(d.d), own: own }; },
    pack: function (s) { var o = { m: s.m }; if (s.l) o.l = s.l; if (s.f) o.f = s.f; if (s.c !== 'navy') o.c = s.c; if (s.k !== 'gold') o.k = s.k; if (s.o !== 'rays') o.o = s.o; if (s.t) o.t = s.t; if (s.ink.length) o.d = I.pack(s.ink); return o; },
    missing: function (s) { if (s.own) { long = false; $('ink-long').hidden = true; $('link-out').placeholder = EMPTY; } if (!s.m) return ['cover', 'Write the words for the cover']; if (!s.own) return null; var n = window.SurpriseLink.url('f', this.pack(s)).length; long = n > LIMIT; $('ink-long').hidden = !long; if (long) $('link-out').placeholder = 'Make the drawing simpler first'; return n > LIMIT ? ['draw', 'The drawing is too long for a link. Draw it a little simpler.'] : null; },
    show: function (s, step) { if (trying) T.stop(); view(s, step); }
  });
  function view(s, step) {
      restart(); if (P.isRecipient && ink !== s.ink) { if (!kept) kept = [ink, sample]; ink = s.ink; sample = false; dirty.left = 1; } ['m', 'l', 'f', 't', 'c', 'k', 'o'].forEach(function (k) { if (card[k] !== s[k]) dirty.cover = dirty.left = dirty.right = 1; card[k] = s[k]; }); if (was !== step) { was = step; dirty.left = 1; }
      if (gl) look(); $('plain').textContent = ''; stage.classList.toggle('is-drawing', step === 'draw'); P.say(''); help(''); bar();
      if (step && step !== 'send') { open = step !== 'cover'; goal = open ? OPEN : SHUT; done = true; } else if (P.reduce) openUp(); else { help('Open it'); if (P.isRecipient) { P.say('A card for you'); later(2600, function () { if (!touched) P.say('Pull the cover open.'); }); } }
      if (first) { first = false; cur.left = goal; } W = gl ? 0 : W; flat();
  }
  /* Try it first: pull the cover open, turn it in the light. */
  if (T) {
    document.addEventListener('try:start', function () { trying = true; melt(); tune = told = false; S.hear(); restart(); dirty.left = 1; stage.classList.remove('is-drawing', 'is-stamp'); W = gl ? 0 : W; P.say('Pull the cover open.'); help('Open it'); flat(); });
    document.addEventListener('try:stop', function () { trying = false; S.level('music', 0, .12); S.level('shimmer', 0, .1); if (!P.isRecipient) view(P.state, P.step()); });
  }
  S = window.PlaySound(P, {"music": [0.15, 26.78, 0.42, 1], "shimmer": [0.15, 6.13, 0.5]}, ['card', 'shimmer', 'glow', 'music']);
  /* The still picture lies on top until the real one is there, then it melts into it. */
  function melt() { var w = $('wait'); if (!w || w.hidden || melting) return; melting = true; if (P.reduce) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }
  function settled() { if (--due === 0) melt(); }
  function look() { var p = PAPER[card.c]; gl.look({ c: p.c, ink: p.ink, liner: p.liner, wash: p.wash, g: GILT[METAL.indexOf(card.k)] }); }

  function tick(now) {
    requestAnimationFrame(tick); if (trying && !tune && S.has('music')) { tune = true; S.level('music', 1, 1); } var raw = now - last, dt = Math.min(.04, raw / 1000), i; last = now; if (!P.seen || !gl) return; if (!P.reduce) clock += dt; var cw = cv.clientWidth, ch = cv.clientHeight; if (!cw || !ch) return;
    /* Slow phones get fewer pixels, not fewer frames. */
    slow = slow * .97 + (raw > 30 && raw < 200 ? .03 : 0); if (slow > .6 && res > 1.1) { res = Math.max(1, Math.min(res, devicePixelRatio || 1) * .8); slow = 0; }
    var d = Math.min(devicePixelRatio || 1, res), jump = cw !== W || ch !== H; if (jump || d !== K) { W = cw; H = ch; K = d; cv.width = Math.round(cw * d); cv.height = Math.round(ch * d); lay(); room(); } repaint(); if (free) { film(); show(); return; }
    if (tour) { tour += dt; focus = tour < .8 ? '' : tour < 2.9 ? 'left' : tour < 2.9 + stay() || card.l.length > 90 && !trying ? 'right' : ''; if (tour > 3 + stay()) tour = 0; }
    /* The cover is on a spring, so it swings a little past and settles; the paper bends as it moves. */
    var drawing = drawStep(), byHand = hold && hold.flip, st = byHand ? 190 : 42, da = byHand ? 25 : 8.2; if (P.reduce) { cur.left = goal; vel = 0; } else for (i = 0; i < 4; i++) { vel += ((goal - cur.left) * st - vel * da) * dt / 4; cur.left += vel * dt / 4; if (cur.left < SHUT * .8) { cur.left = SHUT * .8; vel *= -.25; } if (cur.left > 3.05) { cur.left = 3.05; vel *= -.2; } }
    var q = openness(), T = pose(), k = P.reduce || jump ? 1 : 1 - Math.exp(-dt * (tour ? 3.2 : 6)), ease = function (a, b, r) { return a + (b - a) * (P.reduce ? 1 : Math.min(1, dt * r)); }; cur.right = .24 * q; cur.bend = ease(cur.bend, drawing ? 0 : clamp(-vel * .045, -.32, .32) + .045 * Math.sin(q * 3.14) + .035, 14); zoom = ease(zoom, zoomTo, 10);
    if (drawing) own = [0, 0]; else if (!hold) { own[0] += spin[0] * dt; own[1] = clamp(own[1] + spin[1] * dt, -1.15, 1.15); var fr = Math.exp(-dt * 2.6); spin[0] *= fr; spin[1] *= fr; idle += dt; if (idle > 4 && !P.reduce) { var b = 1 - Math.exp(-dt * 1.1); own[0] += (Math.round(own[0] / PI2) * PI2 - own[0]) * b; own[1] -= own[1] * b; } }
    tilt[0] = ease(tilt[0], tiltTo[0], 9); tilt[1] = ease(tilt[1], tiltTo[1], 9); var sway = P.reduce || drawing || hold ? 0 : clamp(idle * .6, 0, 1); cur.S += (T.S * zoom - cur.S) * k; cur.cx += (T.cx - cur.cx) * k; cur.cy += (T.cy - cur.cy) * k; for (i = 0; i < 3; i++) cur.Q[i] += (T.Q[i] - cur.Q[i]) * k;
    swing[0] += (T.yaw - swing[0]) * k; swing[1] = ease(swing[1], Math.sin(clock * .62) * .15 * sway, 5); swing[2] = ease(swing[2], (Math.sin(clock * .47 + 1) * .07 - .02) * sway, 5); var oy = cur.yaw, op = cur.pitch; cur.yaw = swing[0] + own[0] + tilt[0] + swing[1]; cur.pitch = own[1] + tilt[1] + swing[2]; cur.roll = -.012 * Math.sin(clock * .5) * sway; cur.deskZ = ease(cur.deskZ, lerp(.10, .62, q) + Math.abs(Math.sin(cur.yaw)) * .25, 6);
    /* While drawing, the page stays still and the light walks over it instead. */
    cur.light[0] = ease(cur.light[0], drawing ? Math.sin(clock * .7) * .20 + aim[0] * .5 : -tilt[0] * .3, 4); cur.light[1] = ease(cur.light[1], drawing ? Math.sin(clock * .53) * .12 + aim[1] * .35 : 0, 4);
    var sp = open && !drawing ? Math.hypot(cur.yaw - oy, cur.pitch - op) / Math.max(dt, .001) : 0; shine += (clamp(sp - .5, 0, 1) - shine) * Math.min(1, dt * 6); S.level('shimmer', shine > .25 ? .7 : 0, .2); show();
  }
  function show() { cur.t = clock; cur.dpr = K; cur.flick = P.reduce ? 1 : 1 + .10 * Math.sin(clock * 7.3) * Math.sin(clock * 3.1) + .05 * Math.sin(clock * 13.7); gl.draw(cur); }

  function boot() { gl = window.FoilGL(cv); dirty = { cover: 1, left: 1, right: 1 }; look(); table = ''; }
  function lay() { var n = W / H > 1.1 ? 'wide' : 'tall', im; if (n === table) return; table = n; im = new Image(); im.onload = function () { if (gl && table === n) gl.desk(im); if (!laid) { laid = true; settled(); } }; im.onerror = function () { if (!laid) { laid = true; settled(); } }; im.src = 'art/desk-' + n + '.webp'; }
  function lost() { gl = null; stage.classList.add('is-flat'); flat(); melt(); }
  try { boot(); } catch (e) { gl = null; stage.classList.add('is-flat'); if (window.console) console.warn(e); }
  addEventListener('resize', flat); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost(); }); cv.addEventListener('webglcontextrestored', function () { try { boot(); stage.classList.remove('is-flat'); W = 0; } catch (x) { lost(); } });
  ink = I.unpack($('stamps').dataset.sample || ''); sample = ink.length > 0; P.start(); requestAnimationFrame(tick); if (!gl) melt();
  if (document.fonts) Promise.all(['800 90px "Foil Italic"', '520 40px "Foil Text"'].map(function (f) { return document.fonts.load(f); })).then(function () { dirty = { cover: 1, left: 1, right: 1 }; flat(); settled(); }, settled); else settled();
  window.__play = { get trying() { return trying; }, get told() { return told; }, get sounds() { return S.names; }, get done() { return done; }, get open() { return openness(); }, get opened() { return open; }, get gl() { return !!gl; }, get turn() { return [cur.yaw, cur.pitch]; }, get focus() { return focus; }, get zoom() { return zoom; }, get ink() { return ink; }, spot: spotAt };

  /* For filming. __card.set({ open: 0..1, yaw, pitch, roll (degrees), zoom, light: [x, y] (degrees), page: 'left', 'right' or '', bend, ui: true to keep the words and buttons }) holds the card there; __card.free() lets go. */
  function film() { var q = clamp(free.open, 0, 1), r = Math.PI / 180, f = focus; cur.left = lerp(SHUT, OPEN, q); cur.right = .24 * q; cur.bend = free.bend === null ? .035 + .10 * Math.sin(q * 3.14) : free.bend; focus = free.page; var T = pose(); focus = f; cur.S = T.S * free.zoom; cur.Q = T.Q; cur.cx = T.cx; cur.cy = T.cy; cur.yaw = T.yaw + free.yaw * r; cur.pitch = free.pitch * r; cur.roll = free.roll * r; cur.deskZ = lerp(.10, .62, q) + Math.abs(Math.sin(cur.yaw)) * .25; cur.light = [free.light[0] * r, free.light[1] * r]; }
  window.__card = { set: function (o) { free = Object.assign(free || { open: 0, yaw: 0, pitch: 0, roll: 0, zoom: 1, light: [0, 0], page: '', bend: null, ui: false }, o); stage.classList.toggle('is-film', !free.ui); return free; }, free: function () { free = null; stage.classList.remove('is-film'); }, get now() { return { open: openness(), yaw: cur.yaw * 57.3, pitch: cur.pitch * 57.3 }; } };
})();
