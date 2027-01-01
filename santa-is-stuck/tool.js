/* Someone is stuck in the chimney. Two boots stick out of the fireplace; pull them until he comes down with the letter.
   The room, the boots and the man are pictures rendered for this page (art/). Light, soot, sparks and movement are drawn live on top.
   If a picture does not arrive, the flat drawing at the end of this file takes its place, so the letter can always be read.
   The words come from the link after "#s=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, SUIT = { red: ['#d3303c', '#a81f2b'], green: ['#2f8a57', '#1f6640'], blue: ['#3b66c9', '#284a9c'] }, NEED = 4;
  var P, D, g, tugs = 0, pull = 0, pv = 0, len = 0, down = null, out = 0, stage = 'stuck', kick = 0, byKey = false, timers = [], blink = 0, spent = false, shiver = 0, fallen = 0, Y = window.SurpriseTry, trying = false, shown;
  var LINES = ['Something moved. Maybe the chimney.', 'Careful, those are new boots.', 'Almost. One more.'];
  /* Pictures. The room and the legs come first; the man is fetched while they pull. */
  var pic = {}, puffs = [], embers = [], tall = true, low = 0, hole = null, TINY = { tall: 'data:image/webp;base64,UklGRhQBAABXRUJQVlA4IAgBAABQBgCdASoSACUAPtFiqlAoJSOipWmZABoJYgC1F+YgQAtU3osV12zH36qRvRvobXkb7+/dqrssG8XQoAD+9E7/O0pcvZQlllTDFIMAc6+HYIfktrxWI42G2ulKoaYJSJFRBwAeL0RGfUWJqDLdpTBZ05D7Ia9zKFtWX/kPtvNtjvdiVVscPWFet1vy2DcVQAY7SXeoCyjrpyorNTi7/TU2ir8J+oeo6idEIgQL+idQR8HbXIdeFKV/PXaJOfxN+jwUha7OJJCwSvBsqmqgQRjGYdBc/cgyY3nZubMvfxGgKDo7CI9o8oPQGtB8HlLUQ/MQmeMJqvOnKqZlS7glgJXyTxh+VxG8QAA=', wide: 'data:image/webp;base64,UklGRnQAAABXRUJQVlA4IGgAAAAwBACdASoSAAsAPtFUo0uoJKMhsAgBABoJaACdMoADQycY2rRERzbehgAA/vGjCK8LVcm7Ib2gyM/mZ9pq2Zk2jTZVA/pPtmQVopZ7GFoQ4/iS+F0VfF4REty0TZmKJyFS8F0SGPwAAA==' };
  function get(n, src) { if (pic[n]) return; var i = pic[n] = new Image(); i._t = performance.now(); i.decoding = 'async'; i.onerror = function () { i._bad = true; }; i.src = src || 'art/' + n + '.webp'; }
  function ok(n) { var i = pic[n]; return !!i && i.complete && i.naturalWidth > 0; }
  function late(n) { var i = pic[n]; return !!i && (i._bad || !ok(n) && performance.now() - i._t > 6000); }
  function need(n) { get(n); if (ok(n)) { var v = n.slice(4); ['fire', 'fairya', 'fairyb'].forEach(function (k) { get(k + v); }); } }
  function pick(c) { if (TINY.tall) { get('tiny-tall', TINY.tall); get('tiny-wide', TINY.wide); } ['leg_L_' + c, 'leg_R_' + c, 'mask', 'shade-legs'].forEach(function (n) { get(n); }); setTimeout(function () { ['smoke', 'santa_' + c, 'arm_' + c, 'blink_' + c, 'shade-santa'].forEach(function (n) { get(n); }); }, stage === 'out' ? 0 : 350); }
  /* Recorded sounds, fetched after the first touch. Loops hold a little of the other end on both sides, so the seam is never heard. */
  var LOOP = {"music": [0.15, 17.91, 0.3], "fire": [0.15, 8.15, 0.5]}, SOUND = {}, runs = {}, asked = false;
  function hear() {
    var ac = P.audio(); if (!ac || asked) return; asked = true;
    ['tug', 'giggle', 'crash', 'ho', 'paper', 'fire', 'music'].forEach(function (n) { fetch('sound/' + n + '.mp3').then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); }).then(function (b) { SOUND[n] = b; if (LOOP[n] && (P.isRecipient || trying)) run(n); }).catch(function () {}); });
  }
  function run(n) { var ac = P.audio(); if (!ac || runs[n]) return; var s = ac.createBufferSource(), v = ac.createGain(); s.buffer = SOUND[n]; s.loop = true; s.loopStart = LOOP[n][0]; s.loopEnd = LOOP[n][1]; v.gain.value = 0; s.connect(v); v.connect(ac.destination); s.start(0, LOOP[n][0]); runs[n] = v; v.gain.setTargetAtTime(LOOP[n][2], ac.currentTime, n === 'music' ? 1 : .4); }
  /* Trying it out has the music and the fire too; both stop with it. */
  function loops(on) { Object.keys(LOOP).forEach(function (n) { if (on && SOUND[n] && !runs[n]) run(n); else if (runs[n]) { var q = runs[n].gain, t = runs[n].context.currentTime; q.cancelScheduledValues(t); q.setTargetAtTime(on ? LOOP[n][2] : 0, t, on ? .6 : .1); } }); }
  function play(n, vol, rate, wait) { var ac = P.audio(); if (!ac || !SOUND[n]) return false; var s = ac.createBufferSource(), v = ac.createGain(); s.buffer = SOUND[n]; s.playbackRate.value = rate || 1; v.gain.value = vol; s.connect(v); v.connect(ac.destination); s.start(ac.currentTime + (wait || 0)); return true; }
  /* The music steps back while he falls and laughs. */
  function duck(t) { var ac = runs.music && P.audio(); if (!ac) return; var q = runs.music.gain, n = ac.currentTime; q.cancelScheduledValues(n); q.setTargetAtTime(LOOP.music[2] * .3, n, .08); q.setTargetAtTime(LOOP.music[2], n + t, .7); }
  document.addEventListener('visibilitychange', function () { if (!asked || P.quiet) return; var ac = P.audio(); if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
  function who() { return P.state.w || 'Santa'; }
  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function soot(n) { D.puff(0, -228, n, ['#14100e', '#2a221e', '#3a2f29'], { v: 70, w: 170, g: 520, r: 1.1, life: 1.3 }); smoke(0, -214, 7, { w: 150, v: 26, down: 60, r: 26, life: 1.9, a: .75 }); sparks(9); }
  function tug() {
    if (stage !== 'stuck') return; tugs++; spent = true; soot(24); shiver = 1; if (!play('tug', .6, .92 + tugs * .05)) { D.hiss(.3, .35, 500); D.note(150, .22, .2, 'sawtooth', 90); }
    if (tugs < NEED) { P.say(LINES[tugs - 1]); PlayDraw.help('Pull harder'); return; }
    stage = 'fall'; duck(2.800); play('crash', .85); down = null; fallen = 0; PlayDraw.help(''); P.say(''); document.body.classList.add('is-late'); smoke(0, -200, 12, { w: 170, v: 50, down: 150, r: 34, life: 1.8, a: .9 }); later(P.reduce ? 0 : 480, land);
  }
  function land() {
    stage = 'out'; if (!SOUND.crash) { D.note(90, .5, .4, 'sine', 40); D.hiss(.5, .4, 260); } var laughs = play('ho', .7, 1, .75); D.puff(0, -60, 60, ['#14100e', '#2a221e', '#4a3d35'], { v: 340, w: 160, g: 620, r: 1.2, up: 120, life: 1.4 }); smoke(0, -110, 30, { w: 240, v: 190, r: 66, life: 2.5, a: 1 }); smoke(0, -20, 16, { w: 330, v: 120, r: 46, life: 3.1, a: .8, flat: 1 }); sparks(26);
    P.say(who() + ' brought this for you.'); later(P.reduce ? 0 : 900, function () { if (!play('paper', .4) && !laughs) [523, 659, 784, 1047].forEach(function (f, i) { later(i * 90, function () { D.note(f, .6, .1); }); }); PlayDraw.card(P.state.to && 'Dear ' + P.state.to + ',', P.state.m || 'Your words go here.', P.state.f); place(); if (trying) later(2600, function () { if (trying) Y.done(true); }); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } });
  }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; hear(); pv += 600; tug(); });

  P = window.SurprisePlay({
    key: 's', first: 'letter', share: ['Help, quickly', 'Somebody is stuck in your chimney.'],
    title: function () { return 'Somebody is stuck in your chimney'; },
    read: function (v, r) { return { m: v('f-m'), to: v('f-to'), f: v('f-from'), w: v('f-who'), c: r('suit') }; },
    normalize: function (d) { return { m: P.text(d.m, 140), to: P.text(d.to, 24), f: P.text(d.f, 24), w: P.text(d.w, 16) || 'Santa', c: Object.prototype.hasOwnProperty.call(SUIT, d.c) ? d.c : 'red' }; },
    pack: function (s) { var o = { m: s.m }; if (s.to) o.to = s.to; if (s.f) o.f = s.f; if (s.w !== 'Santa') o.w = s.w; if (s.c !== 'red') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['letter', 'Write the letter first']; },
    show: shown = function (s, step) {
      if (trying && step !== 'try') { Y.stop(); return; }
      timers.forEach(clearTimeout); timers = []; document.body.classList.remove('is-late'); pull = pv = kick = 0; down = null; fallen = 0; puffs = []; if (D) D.bits = []; pick(s.c);
      if (step === 'letter') { stage = 'out'; out = 1; tugs = NEED; P.say(''); PlayDraw.help(''); PlayDraw.card(s.to && 'Dear ' + s.to + ',', s.m || 'Your words go here.', s.f); place(); return; }
      stage = 'stuck'; tugs = 0; out = 0; len = 0; PlayDraw.card('', ''); P.say(who() + ' is stuck in your chimney.'); PlayDraw.help('Pull the boots'); later(2200, function () { if (!tugs && stage === 'stuck') P.say(who() + ' is stuck in your chimney. Pull the boots.'); });
    }
  });
  D = window.PlayDraw(P, $('art')); g = D.g;

  function foot() { return -112 + len + pull * .62; }
  $('art').addEventListener('pointerdown', function (e) { var p = D.at(e); if (stage !== 'stuck' || Math.abs(p[0]) > 120 || p[1] < -250 || p[1] > foot() + 84) return; hear(); byKey = false; spent = false; down = [p[1] - pull, p[0], 0]; $('art').setPointerCapture(e.pointerId); });
  $('art').addEventListener('pointermove', function (e) { if (!down) return; var p = D.at(e), y = p[1] - down[0]; down[2] = Math.max(down[2], Math.abs(y)); if (spent) return; pull = Math.max(-12, y > 0 ? 95 * (1 - Math.exp(-y / 90)) : y * .3); if (pull > 58) tug(); });
  ['pointerup', 'pointercancel'].forEach(function (n) { $('art').addEventListener(n, function () { if (down && down[2] < 6 && stage === 'stuck') { kick = 1; if (!play('giggle', .55, .96 + Math.random() * .08)) D.note(500, .16, .1, 'triangle', 760); if (!tugs) P.say('That tickles. Pull, do not poke.'); } down = null; }); });

  /* Where things are, in scene units: the hearth is y 0, the opening is 236 wide, up is negative. */
  function fit() {
    D.fit(400, 372, 200); var w = D.W, h = D.H; D.wide = w / h > 1.15;
    if (D.wide) { D.X = w * .72; D.S = Math.max(Math.min(h / 560, w * .28 / 205), w * .72 / 895, w * .28 / 398); D.Y = h - 84 * D.S; }
    else { D.S = Math.max(Math.min(w / 400, h / 610), h / 860); D.X = w / 2; D.Y = h - Math.max(88, h * .13); }
    tall = w / D.S <= 450; D.S = Math.max(D.S, D.Y / (tall ? 757 : 697)); if (stage === 'out' && !D.wide) D.Y += Math.max(0, Math.min(low - (D.Y - 292 * D.S), (tall ? 757 : 697) * D.S - D.Y, 92 * D.S)) * ease(out);
  }
  function ease(k) { return k * k * (3 - 2 * k); }
  /* The letter starts below the headline, however long the name is, and never runs off a short screen. */
  function place() {
    var c = $('card'), st = $('stage').getBoundingClientRect(), s = $('say'), n = document.createRange(); c.style.top = c.style.maxHeight = ''; if (c.hidden) { low = 0; return; }
    n.selectNodeContents(s); var b = s.textContent ? n.getBoundingClientRect().bottom - st.top + 12 : 0, t = parseFloat(getComputedStyle(c).top) || 0; if (b > t) c.style.top = (t = b) + 'px';
    var short = st.height <= 460 && st.width / st.height > 1.15; c.style.maxHeight = Math.max(90, st.height - t - (short ? 62 : 84)) + 'px'; c.tabIndex = c.scrollHeight > c.clientHeight + 1 ? 0 : -1; low = t + c.offsetHeight;
  }
  window.addEventListener('resize', function () { requestAnimationFrame(place); });

  function smoke(x, y, n, o) { if (P.reduce) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = o.v * (.35 + Math.random()); puffs.push({ x: x + (Math.random() - .5) * o.w, y: y + (Math.random() - .5) * 30, vx: Math.cos(a) * v * (o.flat ? 1.7 : 1), vy: Math.sin(a) * v * (o.flat ? .25 : 1) + (o.down || 0), r: o.r * (.6 + Math.random() * .8), q: i % 4, rot: a, sp: (Math.random() - .5) * 1.1, a: 0, life: o.life * (.6 + Math.random() * .6), al: o.a }); } }
  function sparks(n) { if (P.reduce) return; for (var i = 0; i < n; i++) embers.push({ x: (Math.random() - .5) * 130, y: -18 - Math.random() * 24, v: 60 + Math.random() * 120, a: 0, life: .8 + Math.random() * 1.4, p: Math.random() * 6.28, r: .7 + Math.random() * 1.3 }); }
  function drawSmoke(dt) {
    puffs = puffs.filter(function (b) { b.a += dt; return b.a < b.life; });
    puffs.forEach(function (b) {
      var k = b.a / b.life, d = Math.exp(-dt * 2.1); b.vx *= d; b.vy = b.vy * d - 16 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.sp * dt * (1 - k * .6); var r = b.r * (1 + 1.5 * Math.sqrt(k)); g.globalAlpha = b.al * Math.min(1, b.a * 9) * Math.pow(1 - k, 1.35);
      g.save(); g.translate(b.x, b.y); g.rotate(b.rot * .35); if (ok('smoke')) g.drawImage(pic.smoke, (b.q % 2) * 256, (b.q >> 1) * 256, 256, 256, -r, -r, r * 2, r * 2); else { g.fillStyle = '#3d3430'; D.ell(0, 0, r * .7, r * .7); } g.restore();
    }); g.globalAlpha = 1;
  }
  function drawSparks(dt, t) {
    if (!P.reduce && stage !== 'out' && Math.random() < dt * 5) sparks(1); embers = embers.filter(function (b) { b.a += dt; return b.a < b.life; }); if (!embers.length) return; g.globalCompositeOperation = 'lighter';
    embers.forEach(function (b) { var k = b.a / b.life; b.y -= b.v * dt * (1 - k * .5); b.x += Math.sin(t * 5 + b.p) * 22 * dt; g.globalAlpha = Math.min(1, (1 - k) * 1.8); g.fillStyle = 'rgba(255,120,30,.22)'; D.ell(b.x, b.y, b.r * 3.6, b.r * 3.6); g.fillStyle = k < .5 ? '#ffd48a' : '#ff8a3a'; D.ell(b.x, b.y, b.r, b.r); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function at(n, x0, x1, top, bottom) { g.drawImage(pic[n], x0, -top, x1 - x0, top - bottom); }
  function add(n, a, x0, x1, top, bottom) { if (a > .01 && ok(n)) { g.globalAlpha = Math.min(1, a); at(n, x0, x1, top, bottom); } }
  function wob(a, b, t) { return .5 + .25 * Math.sin(t * a) + .25 * Math.sin(t * b + 1.3); }
  function room(t) {
    var v = tall ? '-tall' : '-wide', x0 = tall ? -225 : -900, x1 = tall ? 225 : 400, hi = tall ? 760 : 700, lo = tall ? -170 : -130, a = P.reduce ? .5 : ease(wob(.9, 1.7, t)), f = P.reduce ? .45 : wob(5.3, 8.9, t) * .75 + .25 * shiver;
    D.page(); g.fillStyle = '#0d1714'; g.fillRect(0, 0, D.W, D.H); D.scene(); g.imageSmoothingQuality = 'high';
    if (!ok('room' + v)) { if (ok('tiny' + v)) at('tiny' + v, x0, x1, hi, lo); return; }
    at('room' + v, x0, x1, hi, lo); g.globalCompositeOperation = 'lighter'; add('fairya' + v, a, x0, x1, hi, 230); add('fairyb' + v, 1 - a, x0, x1, hi, 230); add('fire' + v, stage === 'out' ? f * (1 - .8 * out) : f, x0, x1, 330, lo); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function shade(n, a) { if (!ok(n) || a < .02) return; g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, a); at(n, -215, 215, 340, -80); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
  /* One leg, drawn in thin slices so the cloth can bend and stretch. */
  function leg(c, s, t) {
    var im = pic[(s < 0 ? 'leg_L_' : 'leg_R_') + P.state.c], N = 30, h = 360 / N, ih = im.naturalHeight / N, x0 = s < 0 ? -104 : 0, dy = len + pull * .62 + fallen, k = Math.sin(kick * 9.4) * kick * (s > 0 ? 1 : -.45), sway = P.reduce ? 0 : Math.sin(t * 2.3 + s) * (tugs ? 2.5 : 5) + Math.sin(t * 5.1 + s * 2) * (tugs ? 1 : 2) + Math.sin(shiver * 46 + s) * shiver * 5, st = 1 + Math.max(0, pull) / 1500;
    c.save(); c.translate(s * 41, -330); c.rotate(-k * .13 * s); c.translate(-s * 41, 330);
    for (var i = 0; i < N; i++) { var u = Math.max(0, (i / N - .28) / .72), y = i * h; c.drawImage(im, 0, i * ih, im.naturalWidth, ih, x0 + sway * u * u * s * .9 + Math.sin(u * 5 + t * 3) * (P.reduce ? 0 : .8) * u + k * 16 * u * u * s, y * st - 400 + dy, 104, h * st + .7); } c.restore();
  }
  function legs(t) {
    var a = P.state.c, on = ok('leg_L_' + a) && ok('leg_R_' + a) && ok('mask'); if (!on) { if (!late('leg_L_' + a) && !late('leg_R_' + a) && !late('mask')) return; g.save(); g.beginPath(); g.moveTo(-116, 40); g.lineTo(-116, -190); g.quadraticCurveTo(0, -270, 116, -190); g.lineTo(116, 40); g.clip(); flatLegs(t); g.restore(); return; }
    var z = D.S * Math.min(devicePixelRatio || 1, 2), w = Math.ceil(260 * z), h = Math.ceil(280 * z); if (!hole) hole = document.createElement('canvas'); if (hole.width !== w || hole.height !== h) { hole.width = w; hole.height = h; }
    var c = hole.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h); c.setTransform(z, 0, 0, z, 130 * z, 240 * z); leg(c, -1, t); leg(c, 1, t); c.globalCompositeOperation = 'destination-in'; c.drawImage(pic.mask, -130, -240, 260, 280); g.drawImage(hole, -130, -240, w / z, h / z);
  }
  function santa(t) {
    var a = P.state.c; if (!ok('santa_' + a)) { if (late('santa_' + a)) flatSanta(t); return; } var e = P.reduce ? 1 : out, d = Math.max(0, Math.min(1, (e - .16) / .2)), b = e > .36 ? Math.exp(-(e - .36) * 7) * Math.cos((e - .36) * 24) : 0, z = .7 + .3 * d * (2 - d), sq = 1 - b * .09 + (P.reduce ? 0 : Math.sin(t * 1.9) * .005), wave = P.reduce ? 0 : Math.sin(t * 2.6) * .05 + Math.sin(t * 7.5) * .055 * Math.max(0, Math.sin(t * .8));
    if (d <= 0) return; g.save(); g.globalAlpha = Math.min(1, d * 3); g.translate(0, 22 - 26 * (1 - d)); g.scale((2 - sq) * z, sq * z); g.translate(0, -22); if (ok('arm_' + a)) { g.save(); g.translate(70, -158); g.rotate(wave); g.translate(-70, 158); at('arm_' + a, 40, 196, 335, 110); g.restore(); } at('santa_' + a, -206, 206, 355, -60); if (blink > 0 && ok('blink_' + a)) at('blink_' + a, -60, 60, 270, 200); g.restore();
  }
  function air(t) { // 灰尘和压暗，让字好读
    if (!P.reduce) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 16; i++) { var u = (t * .012 * (1 + i % 3) + i * .37) % 1, x = Math.sin(i * 7.3 + t * .16) * 210, y = -40 - u * 560; g.globalAlpha = .16 * Math.sin(u * 3.14); g.fillStyle = '#ffdca0'; D.ell(x, y, 1 + i % 3 * .7, 1 + i % 3 * .7); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    D.page(); var l = D.wide ? g.createLinearGradient(0, 0, D.W * .58, 0) : g.createLinearGradient(0, 0, 0, D.H * .27); l.addColorStop(0, 'rgba(6,14,12,.74)'); l.addColorStop(.6, 'rgba(6,14,12,.42)'); l.addColorStop(1, 'rgba(6,14,12,0)'); g.fillStyle = l; g.fillRect(0, 0, D.W, D.H); D.scene();
  }

  /* The flat stand-in, used only when a picture is missing. */
  function boot(x, y, r) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#241c22'; D.rr(-19, -34, 38, 48, 9); D.rr(x < 0 ? -44 : -19, -6, 63, 28, 13); g.fillStyle = '#4a3c46'; g.fillRect(x < 0 ? -40 : -17, 16, 57, 6); g.fillStyle = '#f7f3ee'; D.rr(-24, -46, 48, 19, 9); g.restore(); }
  function flatLegs(t) {
    var S = SUIT[P.state.c], y = foot(), w = P.reduce ? 0 : Math.sin(t * 5) * (tugs ? 3 : 7) + Math.sin(shiver * 50) * shiver * 6, k = Math.sin(kick * 9.4) * kick * 30;
    [-1, 1].forEach(function (s) { var x = s * 34, bx = s * (38 + (s > 0 ? k : -k) * .5) + w * s; g.strokeStyle = s < 0 ? S[1] : S[0]; g.lineWidth = 46; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x, -262); g.quadraticCurveTo(x + w * .3, y - 60, bx, y - 30); g.stroke(); boot(bx, y, (w * .012 + (s > 0 ? -k : 0) * .012) * s); });
  }
  function flatSanta(t) {
    var S = SUIT[P.state.c], e = P.reduce ? 1 : out, y = -260 * (1 - e) * (1 - e), sq = 1 - Math.sin(Math.min(1, e) * 3.14) * .06, wave = P.reduce ? .3 : Math.sin(t * 6) * .25; g.save(); g.translate(0, y - 6); g.scale(1 / sq, sq);
    g.strokeStyle = S[1]; g.lineWidth = 34; g.lineCap = 'round'; g.beginPath(); g.moveTo(-46, -92); g.lineTo(-88, -62); g.stroke(); g.save(); g.translate(48, -100); g.rotate(-.7 + wave); g.beginPath(); g.moveTo(0, 0); g.lineTo(46, -34); g.stroke(); g.fillStyle = '#f7f3ee'; D.ell(44, -32, 17, 17); g.fillStyle = '#2c2228'; D.ell(58, -43, 15, 15); g.restore(); g.fillStyle = '#f7f3ee'; D.ell(-86, -62, 17, 17); g.fillStyle = '#2c2228'; D.ell(-98, -50, 15, 15);
    g.fillStyle = S[0]; D.ell(0, -70, 76, 70); g.fillStyle = '#f7f3ee'; D.rr(-9, -136, 18, 128, 8); g.fillStyle = '#2c2228'; g.fillRect(-75, -62, 150, 19); g.fillStyle = '#ffd23f'; D.rr(-17, -67, 34, 29, 5); g.fillStyle = '#2c2228'; D.rr(-9, -60, 18, 15, 3);
    g.strokeStyle = S[1]; g.lineWidth = 40; [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(s * 30, -22); g.lineTo(s * 66, -14); g.stroke(); g.save(); g.translate(s * 92, -20); g.fillStyle = '#f7f3ee'; D.rr(-14, -24, 14, 46, 6); g.fillStyle = '#241c22'; D.rr(s > 0 ? 0 : -8, -22, 30, 44, 12); g.restore(); });
    g.fillStyle = '#f2b996'; D.ell(0, -162, 41, 40); g.fillStyle = '#fbf8f4'; g.beginPath(); g.moveTo(-43, -166); g.bezierCurveTo(-58, -110, -28, -88, 0, -84); g.bezierCurveTo(28, -88, 58, -110, 43, -166); g.quadraticCurveTo(24, -146, 0, -148); g.quadraticCurveTo(-24, -146, -43, -166); g.fill(); D.ell(-13, -147, 17, 9, .2); D.ell(13, -147, 17, 9, -.2); g.fillStyle = '#e58a72'; D.ell(0, -157, 9, 8); g.fillStyle = '#7c2f2a'; D.ell(0, -133, 8, 5);
    if (blink > 0) { g.strokeStyle = '#2c2228'; g.lineWidth = 3.5; [-15, 15].forEach(function (x) { g.beginPath(); g.moveTo(x - 6, -170); g.lineTo(x + 6, -170); g.stroke(); }); } else { g.fillStyle = '#fff'; D.ell(-15, -171, 8, 9); D.ell(15, -171, 8, 9); g.fillStyle = '#2c2228'; D.ell(-15, -170, 4, 5); D.ell(15, -170, 4, 5); }
    g.fillStyle = 'rgba(42,35,32,.5)'; D.ell(-27, -158, 10, 5, .5); D.ell(29, -180, 9, 5, -.4); D.ell(22, -112, 15, 7, .3); D.ell(-34, -86, 17, 8, .7); D.ell(40, -42, 14, 6);
    g.fillStyle = S[0]; g.beginPath(); g.moveTo(-40, -186); g.quadraticCurveTo(-26, -252, 26, -240); g.quadraticCurveTo(66, -226, 70, -190); g.quadraticCurveTo(50, -212, 38, -188); g.fill(); g.fillStyle = '#f7f3ee'; D.rr(-47, -198, 94, 21, 10); D.ell(71, -184, 13, 13); g.restore();
  }
  function flatRoom(t) {
    D.page(); g.fillStyle = '#1f4a45'; g.fillRect(0, 0, D.W, D.H); g.fillStyle = 'rgba(255,255,255,.05)'; for (var x = D.X % 46 - 46; x < D.W; x += 46) g.fillRect(x, 0, 21, D.H); g.fillStyle = '#6b3f29'; g.fillRect(0, D.Y - 16 * D.S, D.W, D.H); g.fillStyle = '#573220'; g.fillRect(0, D.Y - 16 * D.S, D.W, 5 * D.S);
    D.scene(); g.fillStyle = '#8f4434'; g.fillRect(-172, -336, 344, 330); g.save(); g.beginPath(); g.rect(-172, -336, 344, 330); g.clip(); g.fillStyle = '#a85642'; for (var r = 0; r < 12; r++) for (var c = -4; c < 4; c++) D.rr(c * 58 + (r % 2 ? 27 : -2) + 2, -334 + r * 28, 54, 24, 3); g.restore();
    g.fillStyle = '#120d0f'; g.beginPath(); g.moveTo(-118, -6); g.lineTo(-118, -206); g.quadraticCurveTo(0, -266, 118, -206); g.lineTo(118, -6); g.fill(); g.fillStyle = '#2a1f1c'; D.ell(0, -12, 104, 15); g.fillStyle = '#573220'; [-40, 30].forEach(function (x) { D.rr(x - 38, -34, 76, 17, 8); });
  }
  function flatFront(t) { // 壁炉台、袜子、灯串
    g.fillStyle = '#e9dccb'; D.rr(-198, -362, 396, 30, 5); g.fillStyle = '#c9b8a2'; g.fillRect(-190, -334, 380, 7); g.strokeStyle = '#17352f'; g.lineWidth = 4; g.beginPath(); g.moveTo(-192, -352); for (var i = 0; i < 4; i++) g.quadraticCurveTo(-144 + i * 96, -308, -96 + i * 96, -352); g.stroke();
    for (i = 0; i < 16; i++) { var f = (i % 4 + .5) / 4, X = -192 + (Math.floor(i / 4) + f) * 96, Y = -352 + 88 * f * (1 - f) + 6; g.globalAlpha = P.reduce ? 1 : .55 + .45 * Math.sin(t * 2.4 + i * 1.7); g.fillStyle = ['#ffd23f', '#ff7a6b', '#7fe0c0', '#9cc4ff'][i % 4]; D.ell(X, Y, 6, 8); } g.globalAlpha = 1;
    [-150, 150].forEach(function (x, i) { g.save(); g.translate(x, -318); g.rotate(P.reduce ? 0 : Math.sin(t * 1.6 + i) * .04); g.fillStyle = i ? '#3b66c9' : '#d3303c'; D.rr(-17, 0, 34, 62, 6); D.rr(-17, 44, 52, 28, 13); g.fillStyle = '#f7f3ee'; D.rr(-21, -4, 42, 19, 6); g.restore(); });
  }
  /* Trying it out: the whole thing, with their own letter. */
  if (Y) {
    document.addEventListener('try:start', function () { trying = true; hear(); loops(true); shown(P.state, 'try'); });
    document.addEventListener('try:stop', function () { trying = false; loops(false); shown(P.state, P.step()); });
  }
  P.start(); if (document.fonts) document.fonts.ready.then(place); D.loop(function (dt, t) {
    if (stage === 'out') out = Math.min(1, out + dt * 1.05); fit(); shiver = Math.max(0, shiver - dt * 2); kick = Math.max(0, kick - dt * 1.6); if (blink > 0) blink -= dt; else if (Math.random() < dt * .35) blink = .14;
    len += (tugs * 10 - len) * Math.min(1, dt * 9); if (!down || spent) { pv += (-pull * 260 - pv * 15) * dt; pull += pv * dt; } if (stage === 'fall') fallen += dt * (120 + fallen * 5);
    var r = tall ? 'room-tall' : 'room-wide'; need(r); var flat = !ok(r) && late(r), here = flat || ok(r); if (flat) flatRoom(t); else room(t);
    if (stage !== 'out' && here) { if (!flat) shade('shade-legs', 1 - fallen / 60); if (fallen < 260) legs(t); } if (flat) flatFront(t); drawSparks(dt, t); if (stage === 'out' && here) { if (!flat) shade('shade-santa', P.reduce ? 1 : (out - .2) * 4); santa(t); } drawSmoke(dt); D.drawBits(dt); if (!flat) air(t);
  });
  window.__play = { get trying() { return trying; }, get sounds() { return Object.keys(SOUND).sort().join(); }, get stage() { return stage; }, get tugs() { return tugs; }, get spot() { return [D.X + 34 * D.S, D.Y + (foot() - 10) * D.S, D.S]; } };
})();
