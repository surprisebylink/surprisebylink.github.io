/* Drawing helpers for the trail page: a one-line alphabet, and a very short way to put a drawing in a link.
   Strokes are lists of [x, z] in world units, centered on 0,0. */
(function () {
  'use strict';

  /* One-line letters, 10 units tall, drawn for this site. */
  var O = 'M4.500 0C-1.500 0-1.500 10 4.500 10C10.500 10 10.500 0 4.500 0';
  var FONT = {
    A: 'M0 10L4 0L8 10M1.700 6.500L6.300 6.500', B: 'M0 10L0 0C8-.5 8 5 .5 5C9 5 9 10.500 0 10', C: 'M7 1.800C3-2-.5 2 0 5.500C.5 10.500 5 11 7.500 8.200',
    D: 'M0 10L0 0C10 0 10 10 0 10', E: 'M6.500 0L0 0L0 10L6.500 10M0 5L5 5', F: 'M6.500 0L0 0L0 10M0 5L5 5', G: 'M7.500 1.800C3-2-.5 2 0 5.500C.5 11 8 11 8 6L4.800 6',
    H: 'M0 0L0 10M0 5L7 5M7 0L7 10', I: 'M0 0L0 10', J: 'M5 0L5 7C5 11 0 11 0 7.500', K: 'M0 0L0 10M6.500 0L.5 5.500L7 10', L: 'M0 0L0 10L6 10',
    M: 'M0 10L1 0L5 7L9 0L10 10', N: 'M0 10L0 0L7.500 10L7.500 0', O: O, P: 'M0 10L0 0C9-.5 9 6 0 5.500', Q: O + 'M5.500 7L9 10.800',
    R: 'M0 10L0 0C9-.5 9 5.500 .5 5.300L7 10', S: 'M6.800 1.500C4-1.500-.5 .5 .5 3C1.500 5.500 7 4.500 7 7.500C7 11 1.500 11 0 8.300', T: 'M0 0L8 0M4 0L4 10',
    U: 'M0 0L0 6C0 11.300 7.500 11.300 7.500 6L7.500 0', V: 'M0 0L4 10L8 0', W: 'M0 0L2.500 10L5.500 3L8.500 10L11 0', X: 'M0 0L7 10M7 0L0 10',
    Y: 'M0 0L4 5L8 0M4 5L4 10', Z: 'M0 0L7 0L0 10L7 10',
    0: 'M3.500 0C-1 0-1 10 3.500 10C8 10 8 0 3.500 0', 1: 'M0 2L3 0L3 10', 2: 'M0 2.500C.5-1 7-1 6.500 3C6 6 1 8 0 10L7 10', 3: 'M.5 1C4-1.500 8 3 3 4.800C9 5 7 11.500 0 9.200',
    4: 'M5 10L5 0L0 7L7 7', 5: 'M6.500 0L1 0L.5 4.500C9 2 8.500 11.500 0 9.500', 6: 'M5.500 0C1 2-.5 6 .5 8C2 11.500 7.500 10 6.500 6.500C5.500 4 1 4.500 .5 8',
    7: 'M0 0L7 0L2.500 10', 8: 'M3.500 4.800C-1.500 3 1 0 3.500 0C6 0 8.500 3 3.500 4.800C-2 6.500 .5 10 3.500 10C6.500 10 9 6.500 3.500 4.800', 9: 'M6.500 2C5-1.500-.5 0 .5 3.500C1.500 6 6 5.500 6.500 2C7 5 5 9 2 10',
    '\u2665': 'M5.500 10C-6 3 1-3.500 5.500 2.500C10-3.500 17 3 5.500 10', '!': 'M0 0L0 6.500M0 9.200L0 10', '?': 'M0 2C.5-1 7-1 6.500 3C6 5 3.500 4.500 3.500 7M3.500 9.200L3.500 10',
    '&': 'M8 10L1.500 3C-.5-1 6-1 5 2.500C4 4.500 0 5 0 7.500C.5 11 6 10.500 7.500 6', '+': 'M3 3L3 9M0 6L6 6', '-': 'M0 5.500L4 5.500', '.': 'M0 9.200L0 10', "'": 'M0 0L0 2.200'
  };
  /* Accents sit above (or under) a capital. x is counted from the middle of the letter. */
  var MARKS = { '\u0301': 'M-1-1.800L1.500-4.200', '\u0300': 'M1-1.800L-1.500-4.200', '\u0302': 'M-2-1.800L0-4L2-1.800', '\u0308': 'M-1.800-4.200L-1.800-2.200M1.800-4.200L1.800-2.200', '\u0303': 'M-2.600-2C-1.500-4 1-1 2.600-3', '\u0327': 'M.3 10.500C2.500 11 2 13.200-.8 12.800', '\u030a': 'M0-1.800C-2-1.800-2-4.400 0-4.400C2-4.400 2-1.800 0-1.800' };
  var SHAPES = {
    heart: 'M50 92C-55 28 8-32 50 24C92-32 155 28 50 92',
    star: 'M50 0L79 90L2 34L98 34L21 90L50 0',
    smile: 'M50 0C-15 0-15 100 50 100C115 100 115 0 50 0M33 34L33 46M67 34L67 46M25 62C35 84 65 84 75 62',
    cake: 'M4 100L4 58C4 48 96 48 96 58L96 100L4 100M4 76C14 88 24 88 34 76C44 88 56 88 66 76C76 88 86 88 96 76M50 50L50 26M50 22C38 14 48 4 50 -4C52 4 62 14 50 22',
    balloon: 'M50 70C4 62 8 0 50 0C92 0 96 62 50 70L43 78L57 78L50 70M50 78C36 90 64 98 50 112',
    ring: 'M50 28C2 28 2 100 50 100C98 100 98 28 50 28M50 26L34 12L42 0L58 0L66 12L50 26',
    infinity: 'M50 25C70-6 100 0 100 25C100 50 70 56 50 25C30-6 0 0 0 25C0 50 30 56 50 25'
  };

  var probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  function trace(d, step) {
    return d.split('M').slice(1).map(function (part) {
      probe.setAttribute('d', 'M' + part);
      var len = probe.getTotalLength(), n = Math.max(1, Math.ceil(len / step)), out = [];
      for (var i = 0; i <= n; i++) { var p = probe.getPointAtLength(len * i / n); out.push([p.x, p.y]); }
      return out;
    });
  }

  function box(strokes) {
    var b = [1e9, 1e9, -1e9, -1e9];
    strokes.forEach(function (s) { s.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); }); });
    return b;
  }

  /* Centers strokes in an area of w by h, never larger than `most` times. */
  function fit(strokes, w, h, most) {
    if (!strokes.length) return strokes;
    var b = box(strokes), k = Math.min(w / Math.max(1, b[2] - b[0]), h / Math.max(1, b[3] - b[1]), most || 99);
    return strokes.map(function (s) { return s.map(function (p) { return [(p[0] - (b[0] + b[2]) / 2) * k, (p[1] - (b[1] + b[3]) / 2) * k]; }); });
  }

  function lettersOnly(text) { return text.toUpperCase().replace(/<3|\u2764\ufe0f?|\u2661|\u{1F497}|\u{1F495}/gu, '\u2665').replace(/[\u2018\u2019]/g, "'").normalize('NFC').replace(/\u0152/g, 'OE').replace(/\u00c6/g, 'AE'); }
  /* One written letter: the plain letter first, then its accents. */
  function parts(c) { return FONT[c] ? [c] : Array.from(c.normalize('NFD')); }
  function known(c) { var p = parts(c); return !!FONT[p[0]] && p.slice(1).every(function (m) { return MARKS[m]; }); }

  /* Breaks words into as many lines as fill the area best. */
  function write(text, w, h) {
    var words = lettersOnly(text).split(/\s+/).map(function (t) { return Array.from(t).filter(known); }).filter(function (t) { return t.length; });
    if (!words.length) return [];
    var made = words.map(function (word) {
      var x = 0, all = [];
      word.forEach(function (c) {
        var part = parts(c), g = trace(FONT[part[0]], .5), b = box(g);
        g.forEach(function (s) { all.push(s.map(function (p) { return [p[0] - b[0] + x, p[1]]; })); });
        part.slice(1).forEach(function (m) { trace(MARKS[m], .5).forEach(function (s) { all.push(s.map(function (p) { return [p[0] + (b[2] - b[0]) / 2 + x, p[1]]; })); }); });
        x += b[2] - b[0] + 3;
      });
      return { s: all, w: x - 3 };
    });
    /* Lines with accents need more air. */
    var pitch = words.some(function (w) { return w.some(function (c) { return parts(c).length > 1; }); }) ? 18 : 14.500;
    var best = null;
    for (var lines = 1; lines <= Math.min(4, made.length); lines++) {
      var total = made.reduce(function (a, m) { return a + m.w + 6; }, 0), limit = total / lines, rows = [[]], at = 0;
      made.forEach(function (m) { if (at > 0 && at + m.w / 2 > limit && rows.length < lines) { rows.push([]); at = 0; } rows[rows.length - 1].push(m); at += m.w + 6; });
      var out = [], wide = 0;
      rows.forEach(function (row, r) {
        var width = row.reduce(function (a, m) { return a + m.w + 6; }, -6), x = -width / 2;
        wide = Math.max(wide, width);
        row.forEach(function (m) { m.s.forEach(function (s) { out.push(s.map(function (p) { return [p[0] + x, p[1] + r * pitch]; })); }); x += m.w + 6; });
      });
      var k = Math.min(w / wide, h / (rows.length * pitch - pitch + 10));
      if (!best || k > best.k * 1.05) best = { k: k, out: out };
    }
    return fit(best.out, w, h, 4.500);
  }

  function shape(name, w, h) { return fit(trace(SHAPES[name], 1.500), w, h, 1); }

  /* ---------- Links: two characters per point ---------- */
  var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', UNIT = .5, HALF = 2048;

  function thin(p, tol) {
    if (p.length < 3) return p;
    var a = p[0], b = p[p.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), far = 0, at = 0;
    for (var i = 1; i < p.length - 1; i++) {
      var d = len < .01 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((p[i][0] - a[0]) * dy - (p[i][1] - a[1]) * dx) / len;
      if (d > far) { far = d; at = i; }
    }
    if (far <= tol) return [a, b];
    return thin(p.slice(0, at + 1), tol).slice(0, -1).concat(thin(p.slice(at), tol));
  }

  function two(n) { return ABC[n >> 6 & 63] + ABC[n & 63]; }

  function pack(strokes) {
    return strokes.map(function (s) {
      var pts = thin(s, .42), x = Math.round(pts[0][0] / UNIT), y = Math.round(pts[0][1] / UNIT);
      var out = two(x + HALF) + two(y + HALF), n = 0;
      for (var i = 1; i < pts.length; i++) {
        var X = Math.round(pts[i][0] / UNIT), Y = Math.round(pts[i][1] / UNIT);
        var parts = Math.ceil(Math.max(Math.abs(X - x), Math.abs(Y - y)) / 31), ox = x, oy = y;
        for (var k = 1; k <= parts; k++) {
          var nx = Math.round(ox + (X - ox) * k / parts), ny = Math.round(oy + (Y - oy) * k / parts);
          out += ABC[nx - x + 32] + ABC[ny - y + 32];
          x = nx; y = ny; n++;
        }
      }
      return out;
    }).join('.');
  }

  function unpack(text) {
    if (typeof text !== 'string' || !text || text.length > 9000 || !/^[A-Za-z0-9_.-]+$/.test(text)) return null;
    var strokes = [];
    var ok = text.split('.').every(function (part) {
      if (part.length < 4 || part.length % 2) return false;
      var v = Array.from(part).map(function (c) { return ABC.indexOf(c); });
      var x = v[0] * 64 + v[1] - HALF, y = v[2] * 64 + v[3] - HALF, s = [[x * UNIT, y * UNIT]];
      for (var i = 4; i < v.length; i += 2) { x += v[i] - 32; y += v[i + 1] - 32; s.push([x * UNIT, y * UNIT]); }
      strokes.push(s);
      return s.every(function (p) { return Math.abs(p[0]) < 130 && Math.abs(p[1]) < 130; });
    });
    return ok && strokes.length <= 90 ? strokes : null;
  }

  function length(strokes) {
    return strokes.reduce(function (sum, s) { for (var i = 1; i < s.length; i++) sum += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]); return sum; }, 0);
  }

  window.Strokes = { write: write, shape: shape, fit: fit, box: box, pack: pack, unpack: unpack, length: length, can: function (t) { return Array.from(lettersOnly(t)).every(function (c) { return /\s/.test(c) || known(c); }); } };
})();
