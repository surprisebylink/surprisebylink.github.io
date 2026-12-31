/* The cat as a comic strip: it moves by changing drawings, like hand-drawn animation, and is never stretched to fake a movement.
   Also the desk, the paper and the steam. Until the drawings are here, or if they fail, cat.js draws its simple cat. */
window.CatArt = function (P) {
  'use strict';
  var FRAMES = ['a1', 'a2', 'a3', 'a4', 'a5', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3', 'd1', 'd2', 'e1', 'e2', 'f1', 'f2', 'f3', 'g1', 'g2', 'g3'], NEED = { loaf: 'a', flop: 'bc', high: 'de', box: 'fg' };
  /* How wide each set of drawings is on the letter, and where the middle of the drawing goes. */
  var SET = { a: [396, 0, -14], b: [396, 0, -14], c: [404, -12, -10], d: [404, -4, -14], e: [404, -4, -14], f: [400, 0, 0], g: [330, 0, -16] };
  var AT = { b2: [410, 4, 26], b3: [410, -6, 6], f3: [330, 0, -16] };
  /* From one pose to the next: drawing, seconds. */
  var WAY = { flop: [['b1', .13], ['b2', .12], ['b3', .30], ['c1', .34]], high: [['d1', .17], ['d2', .52], ['e1', .3]], box: [['f1', .24], ['f2', .26], ['f3', .46], ['g1', .30]] };
  var A = { fur: '', ok: false, fail: false, art: {}, k: 0 }, DESK = {}, EMPTY = null, desk = '';
  function img(src, ok, no) { var i = new Image(); i.decoding = 'async'; i.onload = function () { ok(i); }; i.onerror = no || function () {}; i.src = 'art/' + src + '.webp'; return i; }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /* The flat shadow of a drawing. */
  function flat(i) { var c = canvas(i.width >> 1, i.height >> 1), g = c.getContext('2d'); g.drawImage(i, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#170f10'; g.fillRect(0, 0, c.width, c.height); return c; }

  /* ---------- Drawings ---------- */
  var late = 0;
  A.load = function (fur) {
    if (A.fur === fur) return; A.fur = fur; A.ok = false; A.fail = false; A.k = 0; var art = A.art = {}, mine = fur, old = false;
    function bad() { if (A.fur === mine) { A.ok = false; A.fail = true; } }
    A.arm = function () { clearTimeout(late); late = setTimeout(function () { if (!A.ok) bad(); }, 7000); }; A.arm(); /* a slow line gets the simple cat first */
    function get(list, then) { var n = list.length; list.forEach(function (k) { img(fur + '-' + k, function (i) { if (A.fur !== mine) return; art[k] = { i: i, s: flat(i) }; if (!--n && then) then(); }, bad); }); }
    function rest() { get(FRAMES.filter(function (k) { return k[0] === 'b' || k[0] === 'c'; }), function () { get(FRAMES.filter(function (k) { return k > 'd'; }), ready); }); }
    function ready() { if (!A.fail && !A.ok && A.has(cur)) { A.ok = true; if (A.here) A.here(); } }
    if (cur === 'box') get(['g2', 'g3'], function () { ready(); get(FRAMES.filter(function (k) { return k[0] === 'a'; }), function () { ready(); rest(); }); });
    else get(FRAMES.filter(function (k) { return k[0] === 'a'; }), function () { ready(); rest(); });
    if (!EMPTY) img('box', function (i) { EMPTY = { i: i, s: flat(i) }; });
  };
  A.scene = function (c) { desk = c; if (DESK[c]) return; DESK[c] = {}; img('desk-' + c, function (i) { DESK[c].tall = i; }); };
  A.has = function (k) { return A.fail || FRAMES.every(function (f) { return NEED[k].indexOf(f[0]) < 0 || A.art[f]; }) || k === 'box' && cur === 'box' && !way && !!(A.art.g2 && A.art.g3); };

  /* ---------- Which drawing, when ---------- */
  var cur = 'loaf', way = null, wi = 0, wt = 0, f = 'a1', ft = 0, idle = 2.5, look = 0, kn = 0, pop = 0, mood = 0;
  A.pose = function (p, now) {
    if (p === cur && !now) return; cur = p; way = null; ft = 9;
    /* Straight into a pose whose drawings are not here yet: wait for them again. */
    if (now && A.fur && A.ok && !A.has(p)) { A.ok = false; A.k = 0; A.arm(); }
    if (now) { f = { loaf: 'a1', flop: 'c1', high: 'e1', box: 'g2' }[p]; return; } way = WAY[p]; wi = 0; wt = 0; turn(way[0][0]); };
  function turn(k) { if (k === f) return; f = k; ft = 0; pop = 1; }
  A.step = function (dt, t, o) {
    A.k = Math.min(1, A.k + (A.ok ? dt * 5 : 0)); ft += dt; pop = Math.max(0, pop - dt * 7);
    if (way) { wt += dt; if (wt >= way[wi][1]) { wt -= way[wi][1]; wi++; if (wi >= way.length) { way = null; wt = 0; } else turn(way[wi][0]); } if (way) return; }
    var shut = o.blink > 0 || o.happy > .2, w = SET.a[0], u = (o.x - o.cx) / w, want = f;
    mood = o.touch ? Math.min(1, mood + dt * 6) : Math.max(0, mood - dt * 1.6);
    if (cur === 'loaf') {
      if (mood > .25) want = u < -.10 ? 'a3' : u > .10 ? 'a4' : f === 'a3' || f === 'a4' ? f : 'a2';
      else if (o.happy > .2) want = 'a2';
      else if (look > 0) { look -= dt; want = 'a5'; }
      else { idle -= dt; if (idle < 0 && !P.reduce) { idle = 3.5 + Math.random() * 4; look = 1.1; } want = o.blink > 0 ? 'a2' : 'a1'; }
      /* The head passes through the middle on its way to the other side. */
      if (want !== f) { var side = { a3: 1, a4: 1 }; if (ft < (side[f] ? .24 : f === 'a2' && o.blink <= 0 ? .08 : .05)) return; if (side[want] && f !== 'a2' || side[f] && want !== 'a2') want = 'a2'; }
    } else if (cur === 'flop') { if (mood > .1 || o.happy > .2) { kn += dt; if (P.reduce) want = 'c3'; else if (kn > .26) { kn = 0; want = f === 'c2' ? 'c3' : 'c2'; } else want = f === 'c1' ? 'c3' : f; } else want = o.blink > 0 ? 'c3' : 'c1'; if (want !== f && ft < .1) return; }
    else if (cur === 'high') want = shut ? 'e2' : 'e1';
    else want = shut && !(o.happy === .5 && o.blink <= 0 && Math.sin(t * .8) < .1) ? 'g3' : 'g2';
    if (want !== f) { var soft = 'a1a2a1e1e2e1g2g3g2'.indexOf(f + want) >= 0; turn(want); if (soft) pop = 0; }
  };
  function put(g, k, cx, cy, o, up, rot, al) {
    var a = A.art[k], s = AT[k] || SET[k[0]]; if (!a) return; var w = s[0], h = w * a.i.height / a.i.width, p = P.reduce ? 0 : pop * pop, br = P.reduce || k[0] === 'f' || k[0] === 'b' || k === 'g1' ? 0 : Math.sin(performance.now() / 560) * .006, x = cx + s[1], y = cy + s[2] + h * .42;
    /* Each new drawing lands with a small bounce; between drawings only the breath moves. */
    var sx = 1 + p * .035 - br * .5, sy = 1 - p * .045 + br;
    g.save(); g.translate(x + 9 + up * .10, y + 11 + up * .5); g.rotate(rot); g.scale(sx, sy); g.globalAlpha = al * .24; g.drawImage(a.s, -w / 2, -h * .92, w, h); g.restore();
    g.save(); g.translate(x, y - up); g.rotate(rot); g.scale(sx, sy); g.globalAlpha = al; g.drawImage(a.i, -w / 2, -h * .92, w, h); g.restore();
  }
  A.cat = function (g, o) {
    var k = f, x = o.cx, y = o.cy, up = 0, rot = 0;
    if (way && cur === 'box') { var c = o.from;
      if (k === 'f1') { x = c[0] + (P.reduce ? 0 : Math.round(Math.sin(wt * 46)) * 3); y = c[1]; }
      else if (k === 'f2') { var q = wt / way[1][1]; x = c[0] + (o.cx - c[0]) * q; y = c[1] + (o.cy - 90 - c[1]) * q; up = Math.sin(q * 3.14) * 90; rot = (q - .4) * .5; if (Math.abs(o.cx - c[0]) < 60) rot += .35; }
      else if (k === 'f3') rot = Math.round(Math.sin(wt * 30)) * .022;
    }
    put(g, k, x, y, o, up, rot, A.k);
  };
  A.empty = function (g, cx, cy, al) { if (!EMPTY) return false; var s = SET.g, w = s[0], h = w * EMPTY.i.height / EMPTY.i.width, x = cx + s[1] - w / 2, y = cy + s[2] + h * .42 - h * .92; g.save(); g.globalAlpha = al * .24; g.drawImage(EMPTY.s, x + 9, y + 11, w, h); g.globalAlpha = al; g.drawImage(EMPTY.i, x, y, w, h); g.restore(); return true; };
  A.boxed = function () { return cur === 'box' && !(way && wi < 2); };

  /* ---------- Desk, steam, leaves ---------- */
  var cup = null, LEAF = null;
  A.desk = function (g, w, h) {
    var d = DESK[desk], wide = w > h * 1.15; cup = null; if (!d) return; if (wide && !d.w) { d.w = 1; img('desk-' + desk + '-wide', function (i) { d.wide = i; }); }
    var i = wide ? d.wide || d.tall : d.tall; if (!i) return; var s = Math.max(w / i.width, h / i.height), x = (w - i.width * s) / 2, y = (h - i.height * s) / 2; if (!wide) { x = Math.min(0, Math.max(w - i.width * s, x * .55)); } g.drawImage(i, x, y, i.width * s, i.height * s); cup = [x + i.width * s * (i === d.wide ? .058 : .085), y + i.height * s * (i === d.wide ? .085 : .062), i.width * s * (i === d.wide ? .05 : .075)];
    /* a darker band of ink behind the words at the top */
    var q = g.createLinearGradient(0, 0, 0, h * .22); q.addColorStop(0, 'rgba(14,10,20,.62)'); q.addColorStop(.55, 'rgba(14,10,20,.34)'); q.addColorStop(1, 'rgba(14,10,20,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h * .22);
  };
  A.air = function (g, w, h, t) {
    if (P.reduce) t = 1; var b = Math.floor(t * 8) / 8; g.lineCap = 'round';
    /* steam, redrawn eight times a second like the rest of the strip */
    if (cup) [-.5, .1, .6].forEach(function (n, j) { var r = cup[2], q = (b * .32 + j * .37) % 1; g.beginPath(); for (var i = 0; i <= 12; i++) { var v = i / 12; g.lineTo(cup[0] + n * r + Math.sin(v * 6 + b * 3 + j * 2) * r * .20 * (.4 + v), cup[1] - (v * .9 + q * .8) * r * 1.3 + r * .9); } g.globalAlpha = Math.sin(q * 3.14) * .85; g.strokeStyle = '#170f10'; g.lineWidth = r * .16; g.stroke(); g.strokeStyle = '#fff6e6'; g.lineWidth = r * .085; g.stroke(); });
    g.globalAlpha = 1; if (desk === 'night') { /* a few stars of dust in the lamp light */ g.fillStyle = '#ffe9a8'; for (var i = 0; i < 9; i++) { var a = Math.sin(b * 2 + i * 2.1), z = 3 + a * 2.4, x = ((i * .137 + .06) % 1) * w, y = ((i * .291 + .2 + b * .006) % 1) * h; if (z < 1.4) continue; g.beginPath(); for (var k = 0; k < 8; k++) { var m = k % 2 ? z * .32 : z * 1.5, e = k * .785; g.lineTo(x + Math.cos(e) * m, y + Math.sin(e) * m); } g.fill(); } return; }
    if (!LEAF) { LEAF = canvas(220, 300); var c = LEAF.getContext('2d'); c.fillStyle = '#170f10'; for (var s = 0; s < 3; s++) for (var j = 0; j < 7; j++) { c.save(); c.translate(30 + s * 62 + j * 8, 10 + (s % 2) * 50 + j * 27); c.rotate((j % 2 ? 1 : -1) * .85 + .4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -13, 42, 0); c.quadraticCurveTo(18, 13, 0, 0); c.fill(); c.restore(); } }
    g.save(); g.globalAlpha = .13; g.translate(w * .80 + Math.sin(b * .7) * 8, h * .10 + Math.sin(b * .5 + 1) * 5); g.rotate(.5 + Math.sin(b * .8) * .03); var l = Math.max(w, h * .6) * .62; g.drawImage(LEAF, -l * .5, -l * .3, l, l * 1.36); g.restore();
  };

  /* The letter: cream stock, an ink edge, two folds and a dog-ear shaded with dots. */
  var sheet = null;
  A.paper = function (g, x, y, w, h) {
    if (!sheet) {
      var W = w * 2 + 20, H = h * 2 + 20, c = sheet = canvas(W, H), q = c.getContext('2d'), n, s = 5, e = 64; function r() { s = s * 16807 % 2147483647; return s / 2147483647; } function edge() { q.beginPath(); q.moveTo(10, 11); for (n = 0; n <= w * 2; n += 40) q.lineTo(10 + n, 10 + r() * 3); q.lineTo(W - 10, 12); for (n = 0; n <= h * 2 - e; n += 40) q.lineTo(W - 10 - r() * 3, 12 + n); q.lineTo(W - 10, H - 10 - e); q.lineTo(W - 10 - e, H - 10); for (n = w * 2 - e; n >= 0; n -= 40) q.lineTo(10 + n, H - 10 - r() * 3); q.lineTo(10, H - 11); for (n = h * 2; n >= 0; n -= 40) q.lineTo(10 + r() * 3, 10 + n); q.closePath(); }
      s = 5; edge(); q.fillStyle = '#fff6e2'; q.fill(); q.save(); q.clip(); q.fillStyle = '#f0ddb9'; [1 / 3, 2 / 3].forEach(function (v) { q.fillRect(0, H * v, W, 9); for (n = 0; n < W; n += 13) for (var j = 0; j < 3; j++) { q.beginPath(); q.arc(n + (j % 2) * 6.5, H * v + 17 + j * 11, 3.6 - j * 1.05, 0, 7); q.fill(); } }); q.restore();
      s = 5; edge(); q.strokeStyle = '#170f10'; q.lineWidth = 6; q.lineJoin = 'round'; q.stroke(); [1 / 3, 2 / 3].forEach(function (v) { q.lineWidth = 2.5; q.beginPath(); q.moveTo(10, H * v); q.lineTo(74, H * v + 2); q.moveTo(W - 60, H * v + 1); q.lineTo(W - 10, H * v); q.stroke(); });
      q.fillStyle = '#f0ddb9'; q.lineWidth = 5; q.beginPath(); q.moveTo(W - 10, H - 10 - e); q.lineTo(W - 10 - e + 8, H - 10 - e + 8); q.lineTo(W - 10 - e, H - 10); q.closePath(); q.fill(); q.stroke(); sheet.sh = flat(sheet);
    }
    g.save(); g.globalAlpha = .28; g.drawImage(sheet.sh, x + 6, y + 9, w + 10, h + 10); g.restore(); g.drawImage(sheet, x - 5, y - 5, w + 10, h + 10);
  };
  /* An inked heart; now and then the purr itself. */
  A.heart = function (g, x, y, s, al, r, w) {
    g.save(); g.globalAlpha = al; g.translate(x, y); g.rotate(r); g.lineJoin = 'round'; g.strokeStyle = '#170f10';
    if (w > 5.2) { g.font = 'italic 800 ' + s * 1.9 + 'px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.lineWidth = s * .42; g.strokeText('prrr', 0, 0); g.fillStyle = '#ffe14d'; g.fillText('prrr', 0, 0); g.restore(); return; }
    g.scale(s / 16, s / 16); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-18, 2, -15, -13, -7, -13); g.bezierCurveTo(-3, -13, 0, -10, 0, -7); g.bezierCurveTo(0, -10, 3, -13, 7, -13); g.bezierCurveTo(15, -13, 18, 2, 0, 14); g.closePath(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#ff4d5e'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-7, -6, 3, 2, -.7, 0, 7); g.fill(); g.restore();
  };
  window.__catFrame = function () { return f; };
  return A;
};

/* A cat sits on your letter. Pet it and it moves, just not off the letter. Only a box works.
   Drawn on one canvas, with the drawings from cat-comic.js; the words come from the link after "#c=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, FURS = {
    orange: ['#f39a3d', '#d97a1f', '#fff1dc'], black: ['#34313c', '#1f1c26', '#f4f1f7'], grey: ['#9aa3ad', '#7a848f', '#f5f7f9'], cream: ['#f3dfc1', '#a87b56', '#fffaf2'] };
  var MAX = { m: 200, n: 24, p: 16 }, BACK = ['green', 'rose', 'night'], FONT = '"Bricolage Grotesque", system-ui, sans-serif';
  var MSG = '', TO = '', FROM = '', PET = '', FUR = FURS.orange, timers = [], P, A, from = [200, 268];
  var cv = $('art'), g = cv.getContext('2d'), VW = 400, S = 1, OX = 0, OY = 0, BX = 0, BY = 50, CW = 0, CH = 0, K = 1, T = window.SurpriseTry, trying = false, told = 0, lift = 0, tune = false, melting = false;
  /* Tall screens keep the box under the letter, wide ones put it beside. */
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === CW && h === CH && K === d)) return;
    CW = w; CH = h; K = d; cv.width = w * d; cv.height = h * d;
    layout();
  }
  function rec() { return P.isRecipient || trying; }
  /* The panel at the end of the try-out, or the button before it, and what a low window cuts off. */
  function foot(wide) {
    if (P.isRecipient) return wide ? 0 : 72; var under = innerWidth > 900 ? Math.max(0, CH - innerHeight + 74) : 0, low = CH <= 480, from = wide ? 14 : 76;
    return under + (trying ? from + ((low ? 72 : CW >= 640 ? 104 : 162) - from) * lift : P.step() === 'letter' ? low ? 84 : 134 : wide ? 0 : 72);
  }
  function layout() {
    var w = CW, h = CH; if (!w) return;
    if (w / h > 1.15) { h -= foot(true); BX = 296; BY = -215; S = Math.min(w / 880, h / 500, 1.75); OX = (w - 880 * S) / 2; if (trying && CH <= 480) OX = Math.max(OX, 184 - 32 * S); OY = (h - 500 * S) / 2 - 62 * S; }
    else { var top = trying ? 136 - 26 * lift : P.isRecipient ? 122 : 66, room = h - foot(false) - top; BX = 0; BY = 50; S = Math.min(w / VW, room / 681); OX = (w - VW * S) / 2; OY = top - 109 * S + Math.max(0, room - 681 * S) / 3; }
    place();
  }

  /* body x y w h tilt | head x y tilt | paws | tail end + bend | belly | eyes open */
  var POSE = {
    loaf: [200, 345, 292, 330, 0, 200, 222, 0, 158, 492, 242, 492, 330, 520, 380, 430, 0, 1],
    flop: [214, 452, 344, 178, .03, 86, 392, -.34, 60, 500, 116, 526, 396, 380, 392, 470, 1, .3],
    high: [200, 268, 300, 262, 0, 200, 158, .06, 146, 392, 254, 392, 60, 420, 30, 330, 0, 1],
    box: [200, 640, 150, 110, 0, 200, 556, 0, 158, 622, 242, 622, 318, 560, 330, 640, 0, .0]
  };
  /* The last pose moves with the box. */
  function pose(p) { var v = POSE[p].slice(); if (p === 'high' && brief) { [1, 6, 9, 11, 13, 15].forEach(function (i) { v[i] += 92; }); } if (p === 'box') { [0, 5, 8, 10, 12, 14].forEach(function (i) { v[i] += BX; v[i + 1] += BY; }); } return v; }
  function place() { aim = pose(goal); if (goal === 'box') { now = aim.slice(); vel = now.map(function () { return 0; }); } }
  var brief = false, aim = POSE.loaf, now = POSE.loaf.slice(), vel = now.map(function () { return 0; }), goal = 'loaf', stage = 0, rub = 0, bits = [], hop = 0, box = 0, boxGo = 0, blink = 0, swat = 0, happy = 0, t0 = performance.now(), last = t0;
  var ptr = { x: 200, y: 700, on: false, down: false };

  /* ---------- Sound: recorded; a plain synthetic meow stands in until the files are here ---------- */
  var SND = null;
  function sound() { SND.hear(); }
  function meow(hi) {
    if (SND.play('meow', .7, hi)) return; var ac = P.audio(); if (!ac) return; var o = ac.createOscillator(), v = ac.createGain(), f = ac.createBiquadFilter(), t = ac.currentTime;
    o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3; o.frequency.setValueAtTime(420 * hi, t); o.frequency.linearRampToValueAtTime(680 * hi, t + .12); o.frequency.linearRampToValueAtTime(380 * hi, t + .42);
    f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1700, t + .15); f.frequency.linearRampToValueAtTime(800, t + .42); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(.16, t + .06); v.gain.exponentialRampToValueAtTime(.0001, t + .45);
    o.connect(f); f.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + .5);
  }

  /* ---------- What happens, in order ---------- */
  var byKey = false;
  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function to(p) { from = [now[0], now[1]]; A.pose(p, P.reduce); goal = p; aim = pose(p); if (P.reduce) now = aim.slice(); }
  function help(t, shy) { var b = $('help'); b.hidden = !t; if (t) b.textContent = t; b.classList.toggle('is-shy', !!shy && !trying); }
  function next() {
    rub = 0;
    if (stage === 0) { stage = 1; SND.play('chirp', .6); to('flop'); P.say((PET || 'It') + ' likes that. Not leaving, though.'); }
    else if (stage === 1) {
      stage = 2; swat = 1; meow(1.2); later(260, function () { to('high'); }); P.say('Now ' + (PET || 'it') + ' is on the other half.'); help('');
      later(P.reduce ? 600 : trying ? 1300 : 1900, function () { boxGo = 1; SND.play('box', .6); document.body.classList.add('is-late'); help(PET ? 'Give ' + PET + ' a box' : 'Give it a box'); P.say('Only one thing works.'); if (byKey) $('help').focus({ preventScroll: true }); });
    }
  }
  /* On a slow line the next pose may still be on its way: wait for it. */
  function go() { var n = stage, k = n ? 'high' : 'flop'; if (A.has(k)) next(); else later(150, function () { if (stage === n) go(); }); }
  /* The same for the box: the tap counts, the cat jumps as soon as it can. */
  var leaping = false;
  function leap() { if (leaping || stage !== 2 || !boxGo) return; if (A.has('box')) jump(); else { leaping = true; later(150, function () { leaping = false; leap(); }); } }
  function jump() {
    if (stage !== 2 || !boxGo) return;
    stage = 3; if (P.reduce) box = 1; help(''); hop = P.reduce ? 0 : 1; if (!SND.play('chirp', .7, 1.080)) meow(1); SND.play('box', .5, 1.300, P.reduce ? 0 : .55); later(P.reduce ? 0 : 320, function () { to('box'); });
    later(P.reduce ? 0 : 1250, function () {
      P.say('If it fits, it sits.'); happy = 1; for (var i = 0; i < 14; i++) heart(200 + BX + (i - 6.5) * 17, 560 + BY - Math.random() * 90); tell();
      if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); }
      if (trying) later(P.reduce ? 300 : 1100, function () { told = 1; T.done(true); });
    });
  }
  function tell() { $('plain').textContent = (TO ? 'Dear ' + TO + ', ' : '') + MSG + (FROM ? ' ' + FROM : ''); }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; sound(); if (!here()) return; if (stage < 2) { happy = 1; go(); } else leap(); });
  function here() { return A.ok || A.fail; }
  function hello() { if (!here()) return 'A letter for you.'; return PET ? PET + ' is on your letter.' : 'There is a cat on your letter.'; }
  function nudge() { later(2000, function () { if (!here()) nudge(); else if (!stage && !rub) P.say(hello() + ' Try petting it.'); }); }
  /* The cat has arrived, as a picture or as the simple drawing. */
  function arrived() { if (stage !== 0 || $('help').textContent && !$('help').hidden) return; help('Pet ' + (PET || 'the cat'), !P.reduce); P.say(hello()); }
  function reset(done) {
    timers.forEach(clearTimeout); timers = []; leaping = false; told = lift = 0; stage = done ? 3 : 0; rub = hop = swat = happy = 0; bits = []; box = boxGo = done ? 1 : 0; goal = done ? 'box' : 'loaf'; aim = pose(goal); now = aim.slice(); vel = now.map(function () { return 0; });
    A.pose(goal, true); document.body.classList.remove('is-late'); $('plain').textContent = '';
    if (done) { help(''); P.say('This is what the cat is hiding'); tell(); return; }
    help('Pet ' + (PET || 'the cat'), !P.reduce); P.say(hello()); nudge(); if (!here()) help('');
  }

  function at(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left - OX) / S, (e.clientY - b.top - OY) / S]; }
  function onCat(x, y) { var c = now, dx = (x - c[0]) / (c[2] / 2 + 10), dy = (y - c[1]) / (c[3] / 2 + 10); return dx * dx + dy * dy < 1 || Math.hypot(x - c[5], y - c[6]) < 78; }
  function heart(x, y) { bits.push({ x: x, y: y, a: 0, v: 40 + Math.random() * 50, s: 7 + Math.random() * 9, w: Math.random() * 6 }); }
  cv.addEventListener('pointerdown', function (e) { sound(); byKey = false; var p = at(e); ptr.down = true; ptr.x = p[0]; ptr.y = p[1]; ptr.on = true; if (boxGo && stage === 2 && Math.abs(p[0] - 200 - BX) < 135 && Math.abs(p[1] - 670 - BY) < 100) leap(); });
  addEventListener('pointermove', function (e) {
    var p = at(e), d = Math.hypot(p[0] - ptr.x, p[1] - ptr.y); ptr.x = p[0]; ptr.y = p[1]; ptr.on = true;
    if (!here() || !onCat(p[0], p[1]) || (e.pointerType !== 'mouse' && !ptr.down)) return;
    happy = Math.min(1, happy + d / 260); rub += d; if (Math.random() < d / 70) heart(p[0], p[1]);
    if (rub > (trying ? 320 : 560) && stage < 2 && !swat && A.has(stage ? 'high' : 'flop')) next();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { ptr.down = false; }); });

  /* ---------- Drawing ---------- */
  /* Breaks at spaces, and inside a word only when the word alone is too wide. */
  function wrap(s, w) {
    var out = [], l = '', wide = function (t) { return g.measureText(t).width > w; };
    s.split(' ').forEach(function (k) {
      var t = l ? l + ' ' + k : k; if (!wide(t)) { l = t; return; }
      if (l) out.push(l); l = ''; Array.from(k).forEach(function (ch) { if (l && wide(l + ch)) { out.push(l); l = ''; } l += ch; });
    });
    if (l) out.push(l); return out;
  }
  function letter() {
    g.save(); g.translate(200, 325); g.rotate(-.025);
    A.paper(g, -168, -216, 336, 434);
    if (!A.fail && stage !== 3 && (!A.ok || A.k < 1)) { g.restore(); return; } /* no reading ahead while the cat is on its way, or through it while it fades in */
    g.fillStyle = '#170f10'; g.textBaseline = 'top'; g.textAlign = 'left';
    if (TO) line('Dear ' + TO + ',', -186);
    var y0 = TO ? -144 : -180, room = (FROM ? 164 : 200) - y0, fs = 35, L;
    do { fs--; g.font = '800 ' + fs + 'px ' + FONT; L = wrap(MSG, 284); } while (L.length * fs * 1.14 > room && fs > 11);
    /* A few words go where the cat sits, in the middle, so they cannot be read past it. */
    if (brief) { g.textAlign = 'center'; y0 = 46 - L.length * fs * .57; }
    L.forEach(function (s, i) { g.fillText(s, brief ? 0 : -140, y0 + i * fs * 1.14); }); g.textAlign = 'left';
    if (FROM) line(FROM, 176);
    g.restore();
  }
  function short() { g.save(); g.font = '800 34px ' + FONT; var n = wrap(MSG, 284).length; g.restore(); return n < 4; }
  function line(s, y) { g.font = '700 23px ' + FONT; var m = g.measureText(s).width; if (m > 288) g.font = '700 ' + 23 * 288 / m + 'px ' + FONT; g.fillText(s, -140, y); }
  function ell(x, y, a, b, r) { g.beginPath(); g.ellipse(x, y, Math.max(1, a), Math.max(1, b), r || 0, 0, 7); g.fill(); }
  function blob(x, y, w, h, r) { g.save(); g.translate(x, y); g.rotate(r); var a = w / 2, b = h / 2, k = .74; g.beginPath(); g.moveTo(0, -b); g.bezierCurveTo(a * k, -b, a, -b * .5, a, b * .14); g.bezierCurveTo(a, b * .86, a * .7, b, 0, b); g.bezierCurveTo(-a * .7, b, -a, b * .86, -a, b * .14); g.bezierCurveTo(-a, -b * .5, -a * k, -b, 0, -b); g.fill(); g.restore(); }
  function paw(x, y) { g.fillStyle = FUR[2]; ell(x, y, 27, 20); g.strokeStyle = 'rgba(60,30,10,.28)'; g.lineWidth = 2.5; g.lineCap = 'round'; [-8, 6].forEach(function (d) { g.beginPath(); g.moveTo(x + d, y + 4); g.lineTo(x + d, y + 14); g.stroke(); }); }
  function cat(t) {
    var c = now, br = 1 + Math.sin(t * 2.1) * .012 + (happy > .3 ? Math.sin(t * 40) * .0025 : 0), wag = Math.sin(t * 1.7) * 16;
    /* tail */
    g.strokeStyle = FUR[1]; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(c[0] + (c[12] > c[0] ? 1 : -1) * c[2] * .3, c[1] + c[3] * .32); g.quadraticCurveTo(c[14] + wag, c[15], c[12] + wag, c[13] - 40); g.stroke();
    g.fillStyle = 'rgba(0,0,0,.13)'; blob(c[0] + 5, c[1] + 13, c[2], c[3], c[4]);
    g.fillStyle = FUR[0]; blob(c[0], c[1], c[2] * br, c[3] * br, c[4]);
    /* stripes on the back, belly when it flops */
    g.save(); g.translate(c[0], c[1]); g.rotate(c[4]); g.strokeStyle = FUR[1]; g.lineWidth = 13;
    for (var i = -1; i < 2; i++) for (var s = -1; s < 2; s += 2) { g.beginPath(); g.moveTo(s * c[2] * .47, i * c[3] * .17 + c[3] * .06); g.quadraticCurveTo(s * c[2] * .36, i * c[3] * .17 - 6 + c[3] * .06, s * c[2] * .29, i * c[3] * .17 + 6 + c[3] * .06); g.stroke(); }
    g.fillStyle = FUR[2]; ell(0, c[3] * (.18 - c[16] * .02), c[2] * (.2 + c[16] * .12), c[3] * (.27 + c[16] * .06)); g.restore();
    if (box > .01) boxFront();
    var sx = 0, sy = 0; if (swat > 0) { sx = (ptr.x - c[10]) * swat; sy = (ptr.y - c[11]) * swat; }
    paw(c[8], c[9]); paw(c[10] + sx * .8, c[11] + sy * .8);
    head(c, t);
  }
  function head(c, t) {
    g.save(); g.translate(c[5], c[6]); g.rotate(c[7] + Math.sin(t * 1.1) * .02);
    var f = FUR[0]; g.fillStyle = f;
    [-1, 1].forEach(function (s) { g.fillStyle = f; g.beginPath(); g.moveTo(s * 78, 2); g.quadraticCurveTo(s * 86, -74, s * 70, -86); g.quadraticCurveTo(s * 40, -74, s * 18, -52); g.fill(); g.fillStyle = '#ffb3b8'; g.beginPath(); g.moveTo(s * 68, -26); g.quadraticCurveTo(s * 72, -62, s * 65, -68); g.quadraticCurveTo(s * 48, -60, s * 38, -48); g.fill(); });
    g.fillStyle = f; ell(0, 0, 86, 68);
    g.strokeStyle = FUR[1]; g.lineWidth = 9; g.lineCap = 'round'; [[-18, -61, -14, -40], [0, -64, 0, -38], [18, -61, 14, -40], [-84, 4, -64, 6], [-80, 22, -62, 20], [84, 4, 64, 6], [80, 22, 62, 20]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.fillStyle = FUR[2]; ell(-17, 27, 26, 20); ell(17, 27, 26, 20); ell(0, 40, 18, 12);
    var open = Math.max(0, Math.min(1, c[17] * (1 - happy * 1.2))) * (blink > 0 ? .06 : 1), a = Math.atan2(ptr.y - c[6], ptr.x - c[5]) - c[7], k = ptr.on ? 5 : 0;
    [-36, 36].forEach(function (x) {
      if (open < .22) { g.strokeStyle = '#2a1a10'; g.lineWidth = 5; g.beginPath(); g.arc(x, happy > .2 || c[17] < .2 ? 2 : -8, 13, happy > .2 || c[17] < .2 ? 3.5 : .4, happy > .2 || c[17] < .2 ? 5.9 : 2.74); g.stroke(); return; }
      g.fillStyle = '#e8f26b'; ell(x, -5, 18, 18 * open); g.save(); g.beginPath(); g.ellipse(x, -5, 18, 18 * open, 0, 0, 7); g.clip(); g.fillStyle = '#1c130c'; ell(x + Math.cos(a) * k, -5 + Math.sin(a) * k, 7.5, 15); g.fillStyle = '#fff'; ell(x + Math.cos(a) * k + 4, -11 + Math.sin(a) * k, 3.4, 3.4); g.restore();
    });
    g.fillStyle = '#e8697a'; g.beginPath(); g.moveTo(-8, 14); g.quadraticCurveTo(0, 10, 8, 14); g.quadraticCurveTo(4, 23, 0, 23); g.quadraticCurveTo(-4, 23, -8, 14); g.fill();
    g.strokeStyle = '#4a2c1c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-15, 27); g.quadraticCurveTo(-7, 36, 0, 25); g.quadraticCurveTo(7, 36, 15, 27); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; [-1, 1].forEach(function (s) { [[-2, -7], [6, 5], [13, 17]].forEach(function (w) { g.beginPath(); g.moveTo(s * 42, 20 + w[0] * .5); g.lineTo(s * 104, 22 + w[1]); g.stroke(); }); });
    g.restore();
  }
  function boxY() { return (1 - box) * 320 + BY; }
  function boxBack() { g.save(); g.translate(BX, boxY()); g.fillStyle = '#8a5a2c'; g.beginPath(); g.moveTo(92, 632); g.lineTo(112, 600); g.lineTo(288, 600); g.lineTo(308, 632); g.fill(); g.restore(); }
  function boxFront() { g.save(); g.translate(BX, boxY()); g.fillStyle = 'rgba(0,0,0,.18)'; ell(200, 736, 128, 10); g.fillStyle = '#d9a15f'; g.fillRect(92, 630, 216, 104); g.fillStyle = '#c58b49'; g.beginPath(); g.moveTo(92, 630); g.lineTo(56, 656); g.lineTo(66, 668); g.lineTo(92, 652); g.moveTo(308, 630); g.lineTo(344, 656); g.lineTo(334, 668); g.lineTo(308, 652); g.fill(); g.fillStyle = '#efc98f'; g.fillRect(186, 630, 28, 40); g.restore(); }
  function step(dt, t) {
    var p = aim; for (var i = 0; i < now.length; i++) { vel[i] += ((p[i] - now[i]) * 62 - vel[i] * 10.5) * dt; now[i] += vel[i] * dt; }
    if (hop > 0) hop = Math.max(0, hop - dt * 1.5); if (swat > 0) swat = Math.max(0, swat - dt * 3.2);
    box += ((boxGo ? 1 : 0) - box) * Math.min(1, dt * 7); happy = Math.max(stage > 2 ? .5 : 0, happy - dt * .5);
    if (blink > 0) blink -= dt; else if (Math.random() < dt * .3) blink = .13;
    if (told && lift < 1) { lift = Math.min(1, lift + dt * 2.4); layout(); } if (trying && !tune && SND.has('music')) { tune = true; SND.level('music', 1, 1); }
    SND.level('purr', rec() && happy > .25 && P.seen ? 1 : 0, .25);
    A.step(dt, t, me()); bits = bits.filter(function (b) { b.a += dt; b.y -= b.v * dt; return b.a < 1.5; });
  }
  /* What the picture cat needs to know: where it is, where the hand is. */
  function me() { var b = goal === 'box'; return { cx: b ? 200 + BX : now[0], cy: b ? 640 + BY : now[1], x: ptr.x, y: ptr.y, on: ptr.on, happy: happy, blink: blink, from: from, bs: 1, touch: ptr.on && onCat(ptr.x, ptr.y) && (ptr.down || rec() && matchMedia('(hover: hover)').matches) }; }
  /* The still picture lies on top until the real one is there, then it melts into it. */
  function melt() { var w = $('wait'); if (!w || w.hidden || melting) return; melting = true; if (P.reduce) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }
  function draw(ts) {
    var dt = Math.min(.033, (ts - last) / 1000), t = (ts - t0) / 1000; last = ts; requestAnimationFrame(draw); if (!P.seen) return; size(); step(dt, t);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(K, 0, 0, K, 0, 0); A.desk(g, CW, CH); g.restore(); g.setTransform(K * S, 0, 0, K * S, OX * K, OY * K);
    if (!melting && here()) melt(); if (A.fail && !stage && $('help').hidden) arrived(); letter(); var o = me();
    if (A.ok) { if (box > .01 && !A.boxed()) { if (!A.empty(g, 200 + BX, 640 + boxY(), Math.min(1, box * 2), o)) { boxBack(); boxFront(); } } A.cat(g, o); }
    else if (A.fail) { if (box > .01) boxBack(); g.save(); if (hop > 0) g.translate(0, -Math.sin((1 - hop) * 3.14) * 120); cat(t); g.restore(); }
    g.save(); g.setTransform(K, 0, 0, K, 0, 0); A.air(g, CW, CH, t); g.restore();
    bits.forEach(function (b) { A.heart(g, b.x + Math.sin(b.a * 4 + b.w) * 8, b.y, b.s * (.7 + Math.min(.4, b.a)) * 1.25, Math.max(0, Math.min(1, 2 - b.a * 1.4)), Math.sin(b.a * 3 + b.w) * .25, b.w); });
  }

  P = window.SurprisePlay({
    key: 'c', first: 'letter', share: ['A letter for you', 'I wrote you a letter. There is one small problem.'],
    title: function () { return 'There is a cat on your letter'; },
    read: function (v, r) { return { m: v('f-m'), to: v('f-to'), f: v('f-from'), p: v('f-pet'), fur: r('fur'), c: r('back') }; },
    normalize: function (d) { return { m: P.text(d.m, MAX.m), to: P.text(d.to, MAX.n), f: P.text(d.f, MAX.n), p: P.text(d.p, MAX.p), fur: Object.prototype.hasOwnProperty.call(FURS, d.fur) ? d.fur : 'orange', c: BACK.indexOf(d.c) >= 0 ? d.c : 'green' }; },
    pack: function (s) { var o = { m: s.m }; ['to', 'f', 'p'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.fur !== 'orange') o.fur = s.fur; if (s.c !== 'green') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['letter', 'Write the letter first']; },
    /* While the letter is being written the cat is already in its box, so the words can be read. */
    show: function (s, step) { if (trying) T.stop(); view(s, step); }
  });
  function view(s, step) {
      MSG = s.m || 'Your words go here.'; TO = s.to; FROM = s.f; PET = s.p; FUR = FURS[s.fur]; brief = short(); if (step !== 'letter') A.pose('loaf', true); else if (stage !== 3) A.pose('box', true); A.load(s.fur); A.scene(s.c); CW = 0; size();
      if (step !== 'letter') reset(false); else if (stage !== 3) reset(true); else tell();
  }
  /* Try it first: the same cat, a little less stubborn. */
  if (T) {
    document.addEventListener('try:start', function () { trying = true; tune = false; SND.hear(); A.pose('loaf', true); CW = 0; size(); reset(false); });
    document.addEventListener('try:stop', function () { trying = false; ptr.down = false; SND.level('music', 0, .12); SND.level('purr', 0, .1); stage = -1; if (!P.isRecipient) view(P.state, P.step()); });
  }
  SND = window.PlaySound(P, {"music": [0.15, 23.0, 0.24, 1], "purr": [0.15, 6.13, 0.85]}, ['purr', 'chirp', 'meow', 'box', 'music']);
  A = window.CatArt(P); A.here = function () { melt(); arrived(); }; stage = -1; P.start(); requestAnimationFrame(draw);
  if (document.fonts) document.fonts.load('800 32px "Bricolage Grotesque"');
  window.__play = { get sounds() { return SND.names; } };
  window.__cat = { get trying() { return trying; }, get brief() { return brief; }, get photo() { return A.ok && A.has('flop') && A.has('high') && A.has('box') && !A.fail; }, get stage() { return stage; }, get ready() { return stage === 2 && !!boxGo; }, get ok() { return A.ok; }, get fade() { return A.k; }, get fail() { return A.fail; }, get now() { return now; }, get view() { return [OX, OY, S, BX, BY]; } };
})();
