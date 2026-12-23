/* A cat sits on your letter. Pet it and it moves, just not off the letter. Only a box works.
   Drawn on one canvas; the words come from the link after "#c=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, FURS = {
    orange: ['#f39a3d', '#d97a1f', '#fff1dc'], black: ['#34313c', '#1f1c26', '#f4f1f7'], grey: ['#9aa3ad', '#7a848f', '#f5f7f9'], cream: ['#f3dfc1', '#a87b56', '#fffaf2'] };
  var MAX = { m: 200, n: 24, p: 16 }, BACK = ['green', 'rose', 'night'], FONT = '"Bricolage Grotesque", system-ui, sans-serif';
  var MSG = '', TO = '', FROM = '', PET = '', FUR = FURS.orange, timers = [], P;
  var cv = $('art'), g = cv.getContext('2d'), VW = 400, S = 1, OX = 0, OY = 0, BX = 0, BY = 50, CW = 0, CH = 0, K = 1;
  /* Tall screens keep the box under the letter, wide ones put it beside. */
  function size() {
    var d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w || (w === CW && h === CH && K === d)) return;
    CW = w; CH = h; K = d; cv.width = w * d; cv.height = h * d;
    if (w / h > 1.15) { BX = 312; BY = -190; S = Math.min(w / 880, h / 500, 1.75); OX = (w - 880 * S) / 2; OY = (h - 500 * S) / 2 - 62 * S; }
    else { var top = P.isRecipient ? 122 : 66, room = h - 72 - top; BX = 0; BY = 50; S = Math.min(w / VW, room / 681); OX = (w - VW * S) / 2; OY = top - 109 * S + Math.max(0, room - 681 * S) / 3; }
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
  function pose(p) { var v = POSE[p].slice(); if (p === 'box') { [0, 5, 8, 10, 12, 14].forEach(function (i) { v[i] += BX; v[i + 1] += BY; }); } return v; }
  function place() { aim = pose(goal); if (goal === 'box') { now = aim.slice(); vel = now.map(function () { return 0; }); } }
  var aim = POSE.loaf, now = POSE.loaf.slice(), vel = now.map(function () { return 0; }), goal = 'loaf', stage = 0, rub = 0, bits = [], hop = 0, box = 0, boxGo = 0, blink = 0, swat = 0, happy = 0, t0 = performance.now(), last = t0;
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
  function to(p) { goal = p; aim = pose(p); if (P.reduce) now = aim.slice(); }
  function help(t, shy) { var b = $('help'); b.hidden = !t; if (t) b.textContent = t; b.classList.toggle('is-shy', !!shy); }
  function next() {
    rub = 0;
    if (stage === 0) { stage = 1; SND.play('chirp', .6); to('flop'); P.say((PET || 'It') + ' likes that. Not leaving, though.'); }
    else if (stage === 1) {
      stage = 2; swat = 1; meow(1.2); later(260, function () { to('high'); }); P.say('Now ' + (PET || 'it') + ' is on the other half.'); help('');
      later(P.reduce ? 600 : 1900, function () { boxGo = 1; SND.play('box', .6); document.body.classList.add('is-late'); help(PET ? 'Give ' + PET + ' a box' : 'Give it a box'); P.say('Only one thing works.'); if (byKey) $('help').focus({ preventScroll: true }); });
    }
  }
  function jump() {
    if (stage !== 2 || !boxGo) return;
    stage = 3; if (P.reduce) box = 1; help(''); hop = P.reduce ? 0 : 1; if (!SND.play('chirp', .7, 1.080)) meow(1); SND.play('box', .5, 1.300, P.reduce ? 0 : .55); later(P.reduce ? 0 : 320, function () { to('box'); });
    later(P.reduce ? 0 : 1100, function () {
      P.say('If it fits, it sits.'); happy = 1; for (var i = 0; i < 14; i++) heart(200 + BX + (i - 6.5) * 17, 560 + BY - Math.random() * 90); tell();
      if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); }
    });
  }
  function tell() { $('plain').textContent = (TO ? 'Dear ' + TO + ', ' : '') + MSG + (FROM ? ' ' + FROM : ''); }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; sound(); if (stage < 2) { happy = 1; next(); } else jump(); });
  function hello() { return PET ? PET + ' is on your letter.' : 'There is a cat on your letter.'; }
  function reset(done) {
    timers.forEach(clearTimeout); timers = []; stage = done ? 3 : 0; rub = hop = swat = happy = 0; bits = []; box = boxGo = done ? 1 : 0; goal = done ? 'box' : 'loaf'; aim = pose(goal); now = aim.slice(); vel = now.map(function () { return 0; });
    document.body.classList.remove('is-late'); $('plain').textContent = '';
    if (done) { help(''); P.say('This is what the cat is hiding'); tell(); return; }
    help('Pet ' + (PET || 'the cat'), !P.reduce); P.say(hello()); later(2000, function () { if (!stage && !rub) P.say(hello() + ' Try petting it.'); });
  }

  function at(e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left - OX) / S, (e.clientY - b.top - OY) / S]; }
  function onCat(x, y) { var c = now, dx = (x - c[0]) / (c[2] / 2 + 10), dy = (y - c[1]) / (c[3] / 2 + 10); return dx * dx + dy * dy < 1 || Math.hypot(x - c[5], y - c[6]) < 78; }
  function heart(x, y) { bits.push({ x: x, y: y, a: 0, v: 40 + Math.random() * 50, s: 7 + Math.random() * 9, w: Math.random() * 6 }); }
  cv.addEventListener('pointerdown', function (e) { sound(); byKey = false; var p = at(e); ptr.down = true; ptr.x = p[0]; ptr.y = p[1]; ptr.on = true; if (boxGo && stage === 2 && Math.abs(p[0] - 200 - BX) < 135 && Math.abs(p[1] - 670 - BY) < 100) jump(); });
  addEventListener('pointermove', function (e) {
    var p = at(e), d = Math.hypot(p[0] - ptr.x, p[1] - ptr.y); ptr.x = p[0]; ptr.y = p[1]; ptr.on = true;
    if (!onCat(p[0], p[1]) || (e.pointerType !== 'mouse' && !ptr.down)) return;
    happy = Math.min(1, happy + d / 260); rub += d; if (Math.random() < d / 70) heart(p[0], p[1]);
    if (rub > 560 && stage < 2 && !swat) next();
  });
  ['pointerup', 'pointercancel'].forEach(function (n) { addEventListener(n, function () { ptr.down = false; }); });

  /* ---------- Drawing ---------- */
  function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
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
    g.fillStyle = 'rgba(0,0,0,.2)'; rr(-164, -206, 336, 434, 8); g.fill(); g.fillStyle = '#fffaf0'; rr(-168, -216, 336, 434, 8); g.fill();
    g.fillStyle = '#1c2b27'; g.textBaseline = 'top'; g.textAlign = 'left';
    if (TO) line('Dear ' + TO + ',', -186);
    var y0 = TO ? -144 : -180, room = (FROM ? 164 : 200) - y0, fs = 35, L;
    do { fs--; g.font = '800 ' + fs + 'px ' + FONT; L = wrap(MSG, 284); } while (L.length * fs * 1.14 > room && fs > 11);
    L.forEach(function (s, i) { g.fillText(s, -140, y0 + i * fs * 1.14); });
    if (FROM) line(FROM, 176);
    g.restore();
  }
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
    SND.level('purr', P.isRecipient && happy > .25 && P.seen ? 1 : 0, .25);
    bits = bits.filter(function (b) { b.a += dt; b.y -= b.v * dt; return b.a < 1.5; });
  }
  function draw(ts) {
    var dt = Math.min(.033, (ts - last) / 1000), t = (ts - t0) / 1000; last = ts; requestAnimationFrame(draw); if (!P.seen) return; size(); step(dt, t);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.restore(); g.setTransform(K * S, 0, 0, K * S, OX * K, OY * K);
    letter(); if (box > .01) boxBack();
    g.save(); if (hop > 0) { g.translate(0, -Math.sin((1 - hop) * 3.14) * 120); } cat(t); g.restore();
    bits.forEach(function (b) { g.save(); g.globalAlpha = Math.min(1, 2 - b.a * 1.4); g.translate(b.x + Math.sin(b.a * 4 + b.w) * 8, b.y); g.scale(b.s / 12, b.s / 12); g.fillStyle = '#ff5c7c'; g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-16, 0, -11, -12, -4.500, -11); g.bezierCurveTo(-1.500, -11, 0, -8, 0, -6); g.bezierCurveTo(0, -8, 1.500, -11, 4.500, -11); g.bezierCurveTo(11, -12, 16, 0, 0, 11); g.fill(); g.restore(); });
  }

  P = window.SurprisePlay({
    key: 'c', first: 'letter', share: ['A letter for you', 'I wrote you a letter. There is one small problem.'],
    title: function () { return 'There is a cat on your letter'; },
    read: function (v, r) { return { m: v('f-m'), to: v('f-to'), f: v('f-from'), p: v('f-pet'), fur: r('fur'), c: r('back') }; },
    normalize: function (d) { return { m: P.text(d.m, MAX.m), to: P.text(d.to, MAX.n), f: P.text(d.f, MAX.n), p: P.text(d.p, MAX.p), fur: Object.prototype.hasOwnProperty.call(FURS, d.fur) ? d.fur : 'orange', c: BACK.indexOf(d.c) >= 0 ? d.c : 'green' }; },
    pack: function (s) { var o = { m: s.m }; ['to', 'f', 'p'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.fur !== 'orange') o.fur = s.fur; if (s.c !== 'green') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['letter', 'Write the letter first']; },
    /* While the letter is being written the cat is already in its box, so the words can be read. */
    show: function (s, step) {
      MSG = s.m || 'Your words go here.'; TO = s.to; FROM = s.f; PET = s.p; FUR = FURS[s.fur]; CW = 0; size();
      if (step !== 'letter') reset(false); else if (stage !== 3) reset(true); else tell();
    }
  });
  SND = window.PlaySound(P, {"music": [0.15, 23.0, 0.24, 1], "purr": [0.15, 6.13, 0.85]}, ['purr', 'chirp', 'meow', 'box', 'music']);
  stage = -1; P.start(); requestAnimationFrame(draw);
  if (document.fonts) document.fonts.load('800 32px "Bricolage Grotesque"');
  window.__play = { get sounds() { return SND.names; } };
  window.__cat = { get stage() { return stage; }, get ready() { return stage === 2 && !!boxGo; }, get now() { return now; }, get view() { return [OX, OY, S, BX, BY]; } };
})();
