/* A snow globe. Shake it, and the snow comes down as words. Up to three shakes, three lines.
   The words come from the link after "#g=". Nothing is uploaded. */
(function () {
  'use strict';
  var PLATE = -80.5, $ = function (i) { return document.getElementById(i); }, MAX = 26, P, D, g, R = 150, CY = -286.5, N = 1900, BASE = { red: '#8f1420', green: '#0f4a35', gold: '#b9862b' }, PIC = {}, IMG = [400, 533.3], FOOT = 524.4, BG = [1600, 1107.7], dust = [], shown;
  var lines = ['MERRY CHRISTMAS'], Y = window.SurpriseTry, trying = false, turn = 0, phase = 'rest', since = 0, energy = 0, flakes = [], pts = [], font = null, off = [0, 0], want = [0, 0], vel = [0, 0], hold = null, byKey = false, auto = 0, timers = [];
  for (var i = 0; i < N; i++) flakes.push({ x: 0, y: 0, vx: 0, vy: 0, r: 1 + Math.random() * 1.4, d: Math.random(), t: 0 });

  /* Where every loose piece stands: place in the picture, place in the globe, and the point it stands on. Written by the packing script. */
  var ART = {"parts":{"t1":[0,0,253,297,-132.67,-321.4,101.33,118.67,-82.67,-205.57],"house":[255,0,236,289,-17.0,-308.07,94.33,115.67,29.57,-203.0],"t4":[493,0,217,251,54.33,-301.4,86.67,100.33,97.4,-202.97],"t2":[712,0,190,219,-79.33,-294.4,76.0,87.67,-42.13,-207.33],"t5":[0,299,155,177,44.33,-273.07,62.0,70.67,75.8,-202.67],"t3":[157,299,132,162,-130.0,-256.07,53.0,64.67,-102.8,-193.87],"front":[291,299,323,160,-25.33,-249.07,129.33,64.0,-20.17,-193.77],"t6":[616,299,115,138,-34.33,-260.4,46.0,55.33,-11.23,-204.17],"t7":[733,299,102,120,84.33,-239.07,41.0,48.0,105.4,-193.63],"t8":[837,299,102,118,13.33,-249.73,40.67,47.0,32.67,-203.53],"man":[0,478,98,118,-63.0,-231.4,39.33,47.0,-43.03,-187.63],"hat":[100,478,41,32,-51.33,-239.73,16.33,12.67,-43.17,-228.9]},"rail":[[86.74,-213.02,-0.08,-0.04],[85.84,-214.32,0.16,-0.08],[84.0,-215.78,0.0,0.05],[81.25,-216.17,0.08,0.1],[77.66,-215.87,0.01,0.14],[73.28,-215.65,0.05,-0.08],[68.22,-216.1,0.11,0.03],[62.55,-216.54,0.12,0.14],[56.36,-216.04,-0.02,-0.02],[49.75,-215.21,-0.08,0.14],[42.84,-214.63,0.16,-0.1],[35.72,-214.56,-0.06,0.16],[28.52,-216.14,0.15,0.07],[21.33,-217.06,0.0,-0.01],[14.27,-216.27,0.07,-0.13],[7.44,-215.81,-0.11,0.08],[0.96,-216.89,0.04,0.16],[-5.08,-217.48,0.08,0.08],[-10.58,-217.5,-0.09,0.1],[-15.44,-218.39,0.11,-0.01],[-19.58,-219.53,-0.08,0.13],[-22.93,-219.98,-0.07,-0.09],[-25.42,-219.65,0.08,-0.08],[-26.99,-218.33,-0.01,-0.07],[-27.61,-217.62,-0.06,-0.11],[-27.25,-216.48,-0.08,0.08],[-25.9,-214.21,-0.1,0.14],[-23.58,-211.71,-0.09,-0.02],[-20.31,-208.75,-0.02,0.02],[-16.14,-205.98,0.14,-0.09],[-11.14,-204.09,0.14,0.02],[-5.39,-202.81,0.05,0.08],[1.02,-202.37,-0.02,-0.03],[7.96,-202.7,0.04,-0.03],[15.31,-202.93,0.02,-0.14],[22.94,-203.29,0.06,-0.11],[30.69,-203.0,-0.03,-0.07],[38.43,-202.3,-0.09,-0.1],[45.99,-202.66,0.01,-0.07],[53.24,-201.97,0.09,-0.1],[60.05,-202.4,-0.05,-0.0],[66.29,-204.07,0.04,0.0],[71.85,-205.49,0.15,0.09],[76.64,-207.34,0.03,-0.06],[80.56,-208.51,0.11,0.11],[83.56,-209.88,0.1,0.14],[85.61,-211.3,0.06,-0.1],[86.67,-212.72,-0.01,-0.01]],"cell":[112,92,45.33,37.33]};
  var BACK = ['t6', 't8', 't5', 't2'], FRONT = ['t4', 'house', 't1', 't3', 't7'], CARS = [0, -.485, -.915], lean = {}, train = { a: -2.4, v: .5, hop: 0, hv: 0 }, man = { y: 0, v: 0, hat: 0, hv: 0, spin: 0, next: 5 }, puffs = [], puffIn = 0, words = null, plate = null, wind = [], clock = 0;
  ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8', 'man'].forEach(function (k, i) { lean[k] = { a: 0, v: 0, k: k === 'man' ? 70 : 85 + i * 9, p: i * 1.700 }; });
  for (i = 0; i < 80; i++) wind.push([Math.random() * 2 - 1, Math.random(), .5 + Math.random() * .8, Math.random() * 6.3]);
  function soft(size, stops) { var c = document.createElement('canvas'), q = c.getContext('2d'), h = q.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2); c.width = c.height = size; stops.forEach(function (s) { h.addColorStop(s[0], s[1]); }); q.fillStyle = h; q.fillRect(0, 0, size, size); return c; }
  var FLAKE = soft(24, [[0, '#fff'], [.6, '#f6faff'], [.86, 'rgba(240,246,255,.7)'], [1, 'rgba(240,246,255,0)']]), WARM = soft(24, [[0, '#fff8ea'], [.6, '#fff0d6'], [.86, 'rgba(255,236,205,.7)'], [1, 'rgba(255,236,205,0)']]), PUFF = soft(64, [[0, 'rgba(240,244,255,.95)'], [.5, 'rgba(230,237,252,.45)'], [1, 'rgba(220,230,250,0)']]), LIGHT = soft(96, [[0, 'rgba(255,196,96,.9)'], [.3, 'rgba(255,170,70,.36)'], [1, 'rgba(255,150,50,0)']]);

  /* Recorded sounds, fetched after the first touch. Loops hold a little of the other end on both sides, so the seam is never heard. */
  var LOOP = {"music": [0.15, 19.1, 0.34], "train": [0.15, 5.15, 0.22]}, SOUND = {}, runs = {}, asked = false;
  function hear() {
    var ac = P.audio(); if (!ac || asked) return; asked = true;
    ['shake', 'words', 'train', 'bells', 'hat', 'whistle', 'music'].forEach(function (n) { fetch('sound/' + n + '.mp3').then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); }).then(function (b) { SOUND[n] = b; if (LOOP[n] && (P.isRecipient || trying)) run(n); }).catch(function () {}); });
  }
  function run(n) { var ac = P.audio() || null; if (!ac || runs[n]) return; var s = ac.createBufferSource(), v = ac.createGain(); s.buffer = SOUND[n]; s.loop = true; s.loopStart = LOOP[n][0]; s.loopEnd = LOOP[n][1]; v.gain.value = 0; s.connect(v); v.connect(ac.destination); s.start(0, LOOP[n][0]); runs[n] = { s: s, v: v }; if (n === 'music') v.gain.setTargetAtTime(LOOP[n][2], ac.currentTime, 1.200); }
  /* Trying it out has the music and the train too; both stop with it. */
  function loops(on) { Object.keys(LOOP).forEach(function (n) { if (on && SOUND[n] && !runs[n]) run(n); else if (runs[n] && (n === 'music' || !on)) { var q = runs[n].v.gain, t = runs[n].v.context.currentTime; q.cancelScheduledValues(t); q.setTargetAtTime(on ? LOOP[n][2] : 0, t, on ? .6 : .1); } }); }
  function play(n, vol, rate, wait) { var ac = P.audio(); if (!ac || !SOUND[n]) return false; var s = ac.createBufferSource(), v = ac.createGain(); s.buffer = SOUND[n]; s.playbackRate.value = rate || 1; v.gain.value = vol; s.connect(v); v.connect(ac.destination); s.start(ac.currentTime + (wait || 0)); return true; }
  document.addEventListener('visibilitychange', function () { if (!asked || P.quiet) return; var ac = P.audio(); if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });

  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  /* The pictures were modelled and rendered for this page. Until one has loaded the scene is drawn in plain shapes. */
  function pic(n) { if (PIC[n]) return PIC[n].ok ? PIC[n] : null; var i = PIC[n] = new Image(); i.decoding = 'async'; i.onload = function () { i.ok = 1; }; i.src = 'art/' + n + '.webp'; return null; }
  for (i = 0; i < 46; i++) dust.push([Math.random(), Math.random(), .3 + Math.random() * .7, Math.random() * 6.3]);

  function floor(x, d) { var k = Math.sqrt(Math.max(0, 1 - x * x / 12500)); return Math.min(105 + ((d || 0) * 2 - 1) * 10 * k, Math.sqrt(Math.max(0, (R - 8) * (R - 8) - x * x))); }
  function lie(f) { f.x = Math.cos(Math.random() * 3.1416) * 106; f.y = floor(f.x, f.d); f.vx = f.vy = 0; }
  /* Where the snow has to land for a line: every flake gets a spot inside the letters. */
  function shape(s) {
    var c = document.createElement('canvas'), q = c.getContext('2d', { willReadFrequently: true }), fs = 84, L; c.width = 520; c.height = 400;
    do { fs -= 2; q.font = '800 ' + fs + 'px ' + D.FONT; L = D.wrap(s, 480, q); } while (fs > 26 && (L.length * fs * .98 > 270 || L.some(function (l, i) { var y = Math.abs((i + .5 - L.length / 2) * fs) + fs * .5 + 40; return q.measureText(l).width / 2 > Math.sqrt(Math.max(1, 270 * 270 - y * y)) - 14; })));
    q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; L.forEach(function (l, i) { q.fillText(l, 260, 200 + (i + .5 - L.length / 2) * fs * .98); });
    var px = q.getImageData(0, 0, 520, 400).data, all = []; for (var y = 0; y < 400; y += 3) for (var x = 0; x < 520; x += 3) if (px[(y * 520 + x) * 4 + 3] > 130) all.push([(x - 260) / 2, (y - 200) / 2 - 44]);
    for (i = all.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), k = all[i]; all[i] = all[j]; all[j] = k; }
    pts = all; font = { L: L, fs: fs / 2 };
    /* The letters are drawn once, with their glow, and reused. */
    words = document.createElement('canvas'); words.width = 1200; words.height = 900; var w = words.getContext('2d'); w.scale(4, 4); w.translate(150, 112.500); w.font = '800 ' + fs / 2 + 'px ' + D.FONT; w.textAlign = 'center'; w.textBaseline = 'middle'; w.shadowColor = 'rgba(255,205,120,.85)'; w.shadowBlur = 40; w.fillStyle = '#fffaf0'; L.forEach(function (l, i) { w.fillText(l, 0, (i + .5 - L.length / 2) * fs / 2 * .98); });
    flakes.forEach(function (f, i) { f.t = all.length ? all[i % all.length] : [0, 0]; });
  }
  function count() { return lines.length; }
  function loose(v) { phase = 'loose'; since = 0; flakes.forEach(function (f) { var a = Math.random() * 6.28, k = v * (.3 + Math.random()); f.vx += Math.cos(a) * k; f.vy += Math.sin(a) * k - v * .5; }); }
  function shaken() { if (phase === 'read' && turn < count() - 1) turn++; else if (phase === 'read') turn = 0; shape(lines[turn]); P.say(''); PlayDraw.help(''); P.end(false); document.body.classList.add('is-late'); loose(240); kick(); energy = 0; }
  function kick() { play('shake', .6, .95 + Math.random() * .1); play('bells', .32, 1, .15); play('hat', .3, 1, .12); man.v = -70; man.hv = -150; man.spin = Math.random() < .5 ? -1 : 1; train.hv = -46; }
  function read() {
    phase = 'read'; since = 0; energy = 0; $('plain').textContent = lines[turn]; if (play('words', .5)) { if (turn === count() - 1 && (P.isRecipient || trying)) play('whistle', .3, 1, .9); } else [659, 784, 988].forEach(function (f, i) { later(i * 110, function () { D.note(f, 1.4, .07, 'sine'); }); });
    if (trying) { later(P.reduce ? 900 : 2200, function () { if (trying) Y.done(true); }); return; }
    if (!P.isRecipient) { P.say(''); return; }
    if (turn < count() - 1) { P.say(turn ? 'One more shake.' : 'There is more. Shake it again.'); PlayDraw.help('Shake again'); if (byKey) $('help').focus({ preventScroll: true }); }
    else { P.say(P.state.f ? 'From ' + P.state.f : ''); P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); }
  }
  function shake() { if (phase === 'loose' || phase === 'form') return; auto = 1; shaken(); if (P.reduce) { flakes.forEach(function (f) { f.x = f.t[0]; f.y = f.t[1]; }); read(); } }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; hear(); shake(); });

  P = window.SurprisePlay({
    key: 'g', first: 'words', share: ['Shake this', 'I sent you a snow globe. Shake it.'],
    title: function () { return 'Someone sent you a snow globe'; },
    read: function (v, r) { return { m: v('f-m'), m2: v('f-m2'), m3: v('f-m3'), to: v('f-to'), f: v('f-from'), c: r('base') }; },
    normalize: function (d) { return { m: P.text(d.m, MAX), m2: P.text(d.m2, MAX), m3: P.text(d.m3, MAX), to: P.text(d.to, 20), f: P.text(d.f, 24), c: Object.prototype.hasOwnProperty.call(BASE, d.c) ? d.c : 'red' }; },
    pack: function (s) { var o = { m: s.m }; ['m2', 'm3', 'to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'red') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write what the snow says first']; },
    show: shown = function (s, step) {
      if (trying && step !== 'try') { Y.stop(); return; }
      timers.forEach(clearTimeout); timers = []; lines = [s.m || 'Your words', s.m2, s.m3].filter(Boolean).slice(0, trying ? 1 : 3); energy = 0; auto = 0; document.body.classList.remove('is-late');
      if (step === 'words') { var a = document.activeElement && document.activeElement.id, k = a === 'f-m2' && s.m2 ? s.m2 : a === 'f-m3' && s.m3 ? s.m3 : lines[0]; turn = lines.indexOf(k); shape(k); phase = 'read'; flakes.forEach(function (f) { f.x = f.t[0]; f.y = f.t[1]; }); P.say(''); PlayDraw.help(''); $('plain').textContent = k; return; }
      turn = 0; phase = 'rest'; flakes.forEach(lie); $('plain').textContent = ''; P.say(step ? 'Try it. Shake the globe.' : 'Shake it.'); PlayDraw.help('Shake it', !P.reduce); if (step === null || step === undefined || trying) later(3000, tip);
    }
  });
  D = window.PlayDraw(P, $('art')); g = D.g;

  $('art').addEventListener('pointerdown', function (e) { var p = D.at(e); if (Math.hypot(p[0] - off[0], p[1] - CY - off[1]) > R + 50 && !(Math.abs(p[0]) < 165 && p[1] > -120 && p[1] < 12)) return; hear(); byKey = false; hold = [p[0] - want[0], p[1] - want[1], e.pointerId]; $('art').setPointerCapture(e.pointerId); });
  $('art').addEventListener('pointermove', function (e) { if (!hold) return; var p = D.at(e), q = hold.last || p; energy += Math.min(40, Math.hypot(p[0] - q[0], p[1] - q[1])) * .35; hold.last = p; want = [Math.max(-70, Math.min(70, p[0] - hold[0])), Math.max(-60, Math.min(60, p[1] - hold[1]))]; });
  ['pointerup', 'pointercancel'].forEach(function (n) { $('art').addEventListener(n, function () { if (hold) later(500, tip); hold = null; want = [0, 0]; }); });
  function tip() { if (phase === 'rest' && (trying || P.step() !== 'words')) { PlayDraw.help('Shake it'); if (P.isRecipient || trying) P.say('Drag it back and forth, or tap the button.'); } }
  /* Phones that share their motion without asking can simply be shaken. */
  if (window.DeviceMotionEvent && !DeviceMotionEvent.requestPermission) window.addEventListener('devicemotion', function (e) { var a = e.acceleration; if (!a || a.x === null || !P.isRecipient && !trying) return; var f = Math.abs(a.x) + Math.abs(a.y); if (f > 14) { want = [Math.max(-50, Math.min(50, -a.x * 4)), Math.max(-40, Math.min(40, a.y * 4))]; energy += f * 1.6; clearTimeout(want.t); setTimeout(function () { if (!hold) want = [0, 0]; }, 90); } });

  /* Trees bend and spring back, the snowman hops and loses his hat for a moment, the train hurries, the chimney smokes. */
  function alive(dt, dx, sp) {
    Object.keys(lean).forEach(function (k) { var l = lean[k]; l.v += (-l.a * l.k - l.v * 5) * dt - dx * .055; l.v = Math.max(-5, Math.min(5, l.v)); l.a = Math.max(-.34, Math.min(.34, l.a + l.v * dt)); });
    var fast = phase === 'loose' ? 2.600 : phase === 'form' ? 1.200 : .5; train.v += (fast - train.v) * Math.min(1, dt * 2.200); train.a += train.v * dt; train.hv += 420 * dt; train.hop += train.hv * dt; if (train.hop > 0) { train.hop = 0; train.hv = phase === 'loose' && sp > 1 ? -30 : 0; }
    man.v += 420 * dt; man.y += man.v * dt; if (man.y > 0) { man.y = 0; man.v = phase === 'loose' && sp > 1 ? -45 : 0; }
    man.hv += 330 * dt; man.hat += man.hv * dt; if (man.hat > 0) { man.hat = 0; man.hv = 0; }
    if (phase !== 'loose' && clock > man.next) { man.next = clock + 5 + Math.random() * 3; man.hv = -62; man.spin = .5; if (asked) play('hat', .12, 1.100); lean.man.v += .9; } // now and then he lifts his hat
    if (runs.train && !P.quiet && (P.isRecipient || trying)) { var ac = P.audio(); if (ac) { runs.train.v.gain.setTargetAtTime(LOOP.train[2] * (.55 + train.v * .35), ac.currentTime, .15); runs.train.s.playbackRate.setTargetAtTime(.86 + train.v * .24, ac.currentTime, .15); } }
    puffIn -= dt; if (puffIn < 0 && ART.rail) { puffIn = .26; puffs.push({ x: 46, y: -24, vx: 3 + Math.random() * 4, vy: -15, a: 0, l: 3.400, r: 5 }); var e = car(0); puffs.push({ x: e[0] + 5 * Math.cos(train.a + 1.570), y: e[1] - CY - 15 + train.hop, vx: 0, vy: -9, a: 0, l: 1.100 + train.v * .2, r: 2.200 }); }
    puffs = puffs.filter(function (p) { p.a += dt; p.vx -= dx * 3; p.x += (p.vx + Math.sin(p.a * 2 + p.y * .1) * 3) * dt; p.y += p.vy * dt; p.vy *= 1 - dt * .4; return p.a < p.l; });
  }
  function car(i) { var n = ART.rail.length, f = (((train.a + CARS[i]) / 6.28318 % 1) + 1) % 1 * n, k = Math.round(f) % n, a = ART.rail[Math.floor(f) % n], b = ART.rail[(Math.floor(f) + 1) % n], q = f % 1, c = ART.rail[k]; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, k, c[2], c[3], Math.sin(train.a + CARS[i])]; }
  function part(im, k) {
    var p = ART.parts[k], l = lean[k === 'hat' ? 'man' : k]; g.save(); g.translate(p[8], p[9]);
    if (k === 'man') { g.translate(0, man.y); g.rotate(l.a * .8); g.scale(1 - Math.max(-.06, man.v * .0004), 1 + Math.max(-.06, man.v * .0004)); }
    else if (k === 'hat') { var h = ART.parts.man[9] - p[9]; g.translate(0, man.y + h); g.rotate(l.a * .8); g.translate(0, -h + man.hat); g.rotate(man.hat * -.022 * man.spin); }
    else if (l) g.transform(1, 0, -(l.a + (P.reduce ? 0 : Math.sin(clock * 1.100 + l.p) * .012)), 1, 0, 0);
    g.drawImage(im, p[0], p[1], p[2], p[3], p[4] - p[8], p[5] - p[9], p[6], p[7]); g.restore();
  }
  function cars(im, back) { [2, 1, 0].forEach(function (i) { var c = car(i); if ((c[5] > .02) !== back) return; var w = ART.cell, x = c[0] + c[3], y = c[1] + c[4] + train.hop * (1 + i * .3); g.drawImage(im, c[2] % 12 * w[0], (i * 4 + Math.floor(c[2] / 12)) * w[1], w[0], w[1], x - w[2] / 2, y - w[3] / 2, w[2], w[3]); if (!i) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = back ? .35 : .55; var d = Math.cos(train.a + 1.570) * 16; g.drawImage(LIGHT, x + d - 15, y - 13, 30, 30); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }); }
  function world() {
    var im = pic('parts'), tr = pic('train'); if (!im || !ART.parts) return; BACK.forEach(function (k) { part(im, k); }); if (tr) cars(tr, true); FRONT.forEach(function (k) { part(im, k); });
    g.save(); g.translate(0, CY); g.globalCompositeOperation = 'lighter'; [[11, 63, 24, 0], [49, 63, 24, 2], [30, 27, 14, 4], [-20, 45, 20, 1]].forEach(function (q) { g.globalAlpha = P.reduce ? .3 : .3 + .09 * Math.sin(clock * 7 + q[3]) + .07 * Math.sin(clock * 2.300 + q[3] * 3); g.drawImage(LIGHT, q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2); }); g.restore();
    if (tr) cars(tr, false); part(im, 'front'); part(im, 'man'); part(im, 'hat');
  }

  function move(dt) {
    since += dt; clock += dt; if (auto > 0) { auto = Math.max(0, auto - dt * 1.3); if (!hold) want = auto > .15 ? [Math.sin(auto * 38) * 40, Math.cos(auto * 30) * 14] : [0, 0]; }
    var o0 = off[0], o1 = off[1]; for (var i = 0; i < 2; i++) { vel[i] += ((want[i] - off[i]) * 420 - vel[i] * 24) * dt; off[i] += vel[i] * dt; }
    var dx = off[0] - o0, dy = off[1] - o1, sp = Math.abs(dx) + Math.abs(dy);
    if (!P.reduce) alive(dt, dx, sp);
    if ((phase === 'rest' || phase === 'read') && !P.reduce) { energy = Math.max(0, energy + sp - dt * 22); if (phase === 'read' && since < .7) energy = 0; /* the end of one shake is not the start of the next */ if (energy > 70 && (trying || P.step() !== 'words')) { shaken(); } }
    if (phase === 'loose' && since > 1.1 && sp < 2.5) { phase = 'form'; since = 0; }
    if (phase === 'form' && since > 2.3) read();
    flakes.forEach(function (f) {
      if (phase === 'read') { f.x += (f.t[0] - f.x) * Math.min(1, dt * 9); f.y += (f.t[1] - f.y) * Math.min(1, dt * 9); return; }
      if (phase === 'form' && since > f.d * 1.1) { f.vx += ((f.t[0] - f.x) * 34 - f.vx * 10) * dt; f.vy += ((f.t[1] - f.y) * 34 - f.vy * 10) * dt; }
      else if (phase === 'rest' && sp < .2) { f.vx = f.vy = 0; }
      else { f.vx += (-dx * 26 * (.5 + f.d) + Math.sin(f.y * .05 + since * 3 + f.d * 6) * 260 * dt) ; f.vy += (-dy * 26 * (.5 + f.d) + 90 * dt); f.vx *= 1 - dt * 1.5; f.vy *= 1 - dt * 1.5; }
      f.x += f.vx * dt; f.y += f.vy * dt; var r = Math.hypot(f.x, f.y); if (r > R - 9) { f.x *= (R - 9) / r; f.y *= (R - 9) / r; f.vx *= -.4; f.vy *= -.4; } if (phase !== 'form' && f.y > floor(f.x, f.d)) { f.y = floor(f.x, f.d); f.vy *= -.2; f.vx *= .8; }
    });
  }
  function draw(t) {
    var bg = pic('table'), ball = pic('globe-' + P.state.c), shine = pic('glass'), i; D.page(); g.fillStyle = '#0b2140'; g.fillRect(0, 0, D.W, D.H);
    if (bg) { // 背景按雪花球的位置和大小对齐；盖不满的地方放大一点
      var k = D.S * BG[0] / 16 / 100, ax = 800, ay = 811.6, x = D.X, y = D.Y - FOOT * 0, z = Math.max(k, x / ax, (D.W - x) / (BG[0] - ax), y / ay, (D.H - y) / (BG[1] - ay)); g.drawImage(bg, x - ax * z, y - ay * z, BG[0] * z, BG[1] * z);
      var v = g.createLinearGradient(0, 0, 0, D.H); v.addColorStop(0, 'rgba(5,14,34,.62)'); v.addColorStop(.3, 'rgba(5,14,34,.05)'); v.addColorStop(.75, 'rgba(5,10,24,0)'); v.addColorStop(1, 'rgba(5,10,24,.5)'); g.fillStyle = v; g.fillRect(0, 0, D.W, D.H);
    }
    g.globalCompositeOperation = 'lighter'; dust.forEach(function (d) { var a = .1 + .16 * Math.sin(t * .8 + d[3]) * d[2]; if (a <= .01) return; var X = ((d[0] + (P.reduce ? 0 : t * .004 * d[2])) % 1) * D.W, Y = ((d[1] - (P.reduce ? 0 : t * .008 * d[2]) + 99) % 1) * D.H, q = 2 + d[2] * 5; g.globalAlpha = a; g.drawImage(WARM, X - q, Y - q, q * 2, q * 2); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    D.scene(); g.save(); g.translate(off[0], off[1] - Math.abs(off[0]) * .12); g.rotate(off[0] * .0022);
    if (ball) g.drawImage(ball, -200, -FOOT, IMG[0], IMG[1]); else { g.fillStyle = 'rgba(120,160,210,.35)'; D.ell(0, CY, R, R); g.fillStyle = BASE[P.state.c]; D.poly([[-122, -128], [122, -128], [164, -4], [-164, -4]]); }
    if (P.state.to) { var id = P.state.to + (document.fonts ? document.fonts.status : ''); if (!plate || plate.id !== id) { plate = document.createElement('canvas'); plate.id = id; plate.width = 400; plate.height = 160; var q = plate.getContext('2d'), z = 25, T = 'For ' + P.state.to; q.scale(4, 4); q.translate(50, 20); q.font = '700 25px ' + D.FONT; z = Math.min(25, 25 * 84 / q.measureText(T).width); q.font = '700 ' + z + 'px ' + D.FONT; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff4d2'; q.shadowColor = 'rgba(30,14,0,.9)'; q.shadowBlur = 18; q.fillText(T, 0, 0); q.fillText(T, 0, 0); } g.drawImage(plate, -50, PLATE - 20, 100, 40); }
    g.save(); g.beginPath(); g.arc(0, CY, R - 4, 0, 7); g.clip(); world(); g.translate(0, CY);
    puffs.forEach(function (p) { var k = p.a / p.l, z = p.r + k * p.r * 3; g.globalAlpha = Math.min(1, p.a * 5) * (1 - k); g.drawImage(PUFF, p.x - z, p.y - z, z * 2, z * 2); }); g.globalAlpha = 1;
    if (!P.reduce) wind.forEach(function (w) { var y = ((w[1] + clock * .045 * w[2]) % 1) * 232 - 138, x = w[0] * 128 + Math.sin(clock * .7 + w[3]) * 9, z = w[2] * 1.500; if (y > floor(x, w[1])) return; g.globalAlpha = .8; g.drawImage(FLAKE, x - z, y - z, z * 2, z * 2); }); g.globalAlpha = 1;
    /* Once the words are down, the real letters fade in under the snow so they are easy to read. */
    var a = phase === 'read' ? Math.min(1, since * 1.5 + (P.step() === 'words' && !trying ? 1 : 0)) : 0;
    if (a) { var dim = g.createRadialGradient(0, -44, 10, 0, -44, R); dim.addColorStop(0, 'rgba(6,18,44,' + .62 * a + ')'); dim.addColorStop(.75, 'rgba(6,18,44,' + .3 * a + ')'); dim.addColorStop(1, 'rgba(6,18,44,0)'); g.fillStyle = dim; g.fillRect(-R, -R, R * 2, R * 1.5); }
    if (a && words) { g.globalAlpha = a; g.drawImage(words, -150, -44 - 112.500, 300, 225); g.globalAlpha = 1; }
    /* Near flakes are bigger and softer, far ones small; those by the windows catch the warm light. */
    flakes.forEach(function (f, i) { var q = f.r * (1 - a * .6) * (phase === 'loose' ? .7 + (i % 7) * .13 : 1), warm = Math.hypot(f.x - 34, f.y - 74) < 24 + (i % 11) * 3 && i % 3 === 0, down = phase !== 'form' && phase !== 'read' && f.y > floor(f.x, f.d) - 1; if (down) { q *= .8; warm = false; } g.globalAlpha = (phase === 'loose' && i % 5 === 0 ? .55 : .95) * (1 - a * (i % 9 ? .95 : .3)) * (down ? .3 : 1); if (g.globalAlpha < .04) return; q *= 1.150; g.drawImage(warm ? WARM : FLAKE, f.x - q, f.y - q, q * 2, q * 2); }); g.globalAlpha = 1;
    g.restore();
    if (shine) { g.globalCompositeOperation = 'screen'; g.globalAlpha = .75; g.drawImage(shine, -200, -FOOT, IMG[0], IMG[1]); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    g.restore();
  }
  /* Trying it out: their first line, one shake. */
  if (Y) {
    document.addEventListener('try:start', function () { trying = true; hear(); loops(true); shown(P.state, 'try'); });
    document.addEventListener('try:stop', function () { trying = false; hold = null; want = [0, 0]; loops(false); shown(P.state, P.step()); });
  }
  P.start(); if (document.fonts) document.fonts.load('800 40px "Bricolage Grotesque"').then(function () { shape(lines[turn]); }); var was = 0; D.loop(function (dt, t) { D.fit(345, 448, P.isRecipient ? 104 : trying ? 124 : 44); var gap = Math.min(.2, t - was || 0); was = t; do { move(Math.min(.033, gap)); gap -= .033; } while (gap > .004); draw(t); }); // slow screens catch up in small steps
  window.__play = { get trying() { return trying; }, get phase() { return phase; }, get turn() { return turn; }, get train() { return train.a; }, get sounds() { return Object.keys(SOUND).sort().join(); }, get spot() { return [D.X + off[0] * D.S, D.Y + (CY + off[1]) * D.S, D.S]; } };
})();
