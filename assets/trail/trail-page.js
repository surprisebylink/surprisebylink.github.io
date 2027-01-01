/* The card page: write on the ground, pick a scene, send the link, ride it.
   Shared by every occasion. A page sets its own start values on <body>: data-scene, data-draw, data-note, data-color. */
(function () {
  'use strict';
  /* tune.js is optional: with it every star is a note of a song, and the ride ends with candles. */
  var L = window.SurpriseLink, M = window.Motion, S = window.Strokes, T = window.Tune || null;
  var here = document.currentScript.src.replace(/[^/]*$/, '');
  var $ = function (id) { return document.getElementById(id); };

  /* Every word this file writes. A page in another language sets window.CARD_TEXT first. "@" and "#" stand for numbers. */
  var X = Object.assign({
    write: 'Write or draw here', example: 'This is an example. Draw over it', takes: 'The ride takes about @ seconds', full: 'That is a full ride. Undo a line to change it',
    of: '@ of #', spin: 'Tap to spin', wish: 'The trail is a drawing made for you, in candles. Make a wish and blow them out.',
    all: 'You played every note.', some: 'You played @ of # notes.', hearts: 'You picked up @ of # hearts.', stars: 'You picked up @ of # stars.', made: 'The trail is a drawing made for you.',
    slide: 'Slide a finger to steer', keys: 'Move the mouse or use the arrow keys', song: 'Play the birthday song', stop: 'Stop the song', soundOn: 'Sound on', soundOff: 'Sound off',
    nothing: 'Draw something first', letters: 'Only letters and numbers can be typed. For anything else, write it by hand.', colors: ['Red', 'Orange', 'Green', 'Blue', 'Purple', 'Navy'], scenes: null,
    copied: 'Copied. Paste it into any chat.', copyBad: 'Could not copy. Select the link above and copy it by hand.', openIt: 'Open it', seeIt: 'See it', openLine: 'Open it to see what it says.'
  }, window.CARD_TEXT);
  function say(line, a, b) { return line.split('@').join(a).split('#').join(b); }

  /* Add a new look here and in scenes.js; `sky` is the plain background used when 3D is off. */
  var SCENES = [
    { id: 'snow', name: 'Snowy dusk', what: 'hearts', sky: 'linear-gradient(#5a2a80, #a86bb5)', line: '#fff3c4' },
    { id: 'sea', name: 'Lantern sea', what: 'stars', sky: 'linear-gradient(#073a5a, #0c6a80)', line: '#e9fff2' },
    { id: 'sky', name: 'Above the clouds', what: 'stars', sky: 'linear-gradient(#b9d6f7, #fff0e4)', line: '#e01f45' },
    { id: 'cake', name: 'Birthday cake', what: 'stars', sky: 'linear-gradient(#3a2f86, #c0356f)', line: '#fff8df', only: true },
    /* Its own engine and models, loaded only when somebody picks it. flat: the cake from above, for the still version; meet: shown until the engine is there. */
    { id: 'dessert', name: 'Raspberry cake', what: 'hearts', sky: '#8f2329', line: '#d3142b', only: true, engine: 'sweet3d.min.js', data: 'sweet.bin', sound: 'sweet-sound.m4a', flat: 'sweet-flat.webp', meet: 'sweet-meet.webp' }
  ];
  if (X.scenes) SCENES.forEach(function (s, i) { s.name = X.scenes[i] || s.name; });
  /* A page can choose its own scenes with data-scenes. Links open with any scene. */
  var OFFER = document.body.dataset.scenes ? document.body.dataset.scenes.split(' ').map(function (id) { return SCENES.find(function (s) { return s.id === id; }); }) : SCENES.filter(function (s) { return !s.only; });
  var COLORS = ['#e2203c', '#ff8a1f', '#1f9d6b', '#1f6fe0', '#7a45d6', '#22253f'];
  var MOST = 1300;

  var body = document.body, stage = $('stage'), pad = $('pad'), ctx = pad.getContext('2d');
  var state = { s: body.dataset.scene || 'snow', c: +body.dataset.color || 0, t: '', m: '', f: '' };
  var kind, job = 0; // which engine runs, and which load is the latest
  var strokes = [], example = true, current = null, trail = null, playing = false, recipient = false, seconds = 0, ready = false;
  var W = 1, H = 1, brought = null;

  /* "Try it first" (assets/try.js), on the pages that have it: a short stretch of the ride, then the view from above. */
  var Y = document.getElementById('try-start') ? window.SurpriseTry : null, trying = false, whole = false, since = 0, cutAt = 0, pending = false;
  function room() { return Math.min(.5, ((stage.clientWidth >= 640 ? 100 : 176) + (window.innerWidth > 900 ? Math.max(0, stage.clientHeight - window.innerHeight + 74) : 0)) / stage.clientHeight); }
  /* The first seconds and the last turn are enough to see what it is: a puff of sugar hides the jump between them. */
  function cut() {
    cutAt = 0; var puff = document.createElement('i'); puff.className = 'try-puff'; stage.appendChild(puff);
    setTimeout(function () { if (trying && playing && trail && trail.mode === 'ride') trail.skip(); }, 260); setTimeout(function () { puff.remove(); }, 900);
  }

  var LEFT = body.dataset.title || 'Someone left you a trail';

  function scene() { return SCENES.find(function (x) { return x.id === state.s; }) || SCENES[0]; }

  /* ---------- Sound: a few soft notes made on the spot ---------- */
  var audio = null, muted = false, step = 0, SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function wake() { if (T) { T.wake(); return; } if (!audio && !muted) try { audio = new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; } if (audio && trail && trail.wake) { trail.hush(muted); trail.wake(audio); } }
  function note(n, when, long, loud) {
    if (!audio || muted || (trail && trail.heard && trail.heard())) return;
    var t = audio.currentTime + (when || 0), o = audio.createOscillator(), o2 = audio.createOscillator(), g = audio.createGain();
    o.type = 'sine'; o2.type = 'triangle';
    o.frequency.value = 392 * Math.pow(2, n / 12); o2.frequency.value = o.frequency.value * 2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud || .09, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + (long || .7));
    var soft = audio.createGain(); soft.gain.value = .22;
    o.connect(g); o2.connect(soft); soft.connect(g); g.connect(audio.destination);
    o.start(t); o2.start(t); o.stop(t + (long || .7) + .05); o2.stop(t + (long || .7) + .05);
  }

  /* ---------- The writing area ---------- */
  function measure() {
    var w = pad.clientWidth, h = pad.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) return;
    W = w; H = h; pad.width = w * d; pad.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    paint();
  }
  function unit() { return Math.sqrt(17500 / (W * H)); }
  function area() { var k = unit(); return [W * k, H * k]; }

  function line(s, k, ox, oz) {
    ctx.beginPath();
    /* Soft curves through the points, so a shortened drawing still looks hand-made. */
    var q = s.map(function (p) { return [(p[0] - ox) / k + W / 2, (p[1] - oz) / k + H / 2]; });
    ctx.moveTo(q[0][0], q[0][1]);
    for (var i = 1; i < q.length - 1; i++) ctx.quadraticCurveTo(q[i][0], q[i][1], (q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2);
    if (q.length > 1) ctx.lineTo(q[q.length - 1][0], q[q.length - 1][1]);
    if (s.length === 1) ctx.lineTo((s[0][0] - ox) / k + W / 2 + .1, (s[0][1] - oz) / k + H / 2);
    ctx.stroke();
  }

  /* With 3D on, only the stroke under the finger is drawn here. Without it, everything is. */
  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.strokeStyle = scene().line;
    var k = unit(), ox = 0, oz = 0;
    if (!trail && scene().flat) { if (!recipient || playing) cake(); }
    else if (!trail) {
      if (recipient && !playing) return;
      if (playing && strokes.length) {
        var b = S.box(strokes), low = $('end').hidden ? 0 : $('end').offsetHeight + 60;
        k = Math.max((b[2] - b[0]) / (W * .84), (b[3] - b[1]) / ((H - low) * .8), .05);
        ox = (b[0] + b[2]) / 2; oz = (b[1] + b[3]) / 2 + low / 2 * k;
      }
      ctx.lineWidth = 1.7 / k;
      strokes.forEach(function (s) { line(s, k, ox, oz); });
      if (T && playing) candles(k, ox, oz);
    }
    if (current) {
      ctx.lineWidth = 1.7 / k;
      ctx.shadowColor = scene().line; ctx.shadowBlur = 16;
      line(current, k, ox, oz);
      ctx.shadowBlur = 0;
    }
  }

  /* The still version of the cake: a picture from above, the words laid into the sugar with a brush. */
  var pictures = {};
  function picture(name) {
    var p = pictures[name];
    if (!p) { p = pictures[name] = new Image(); p.onload = function () { if (!trail) paint(); }; p.src = here + name; }
    return p.complete && p.naturalWidth ? p : null;
  }
  function cake() {
    var s = scene(), img = picture(s.flat), k = unit(), ox = 0, oz = 0, low = 0, r = 46 + 7;
    if (strokes.length) strokes.forEach(function (l) { l.forEach(function (p) { r = Math.max(r, Math.hypot(p[0], p[1]) + 7); }); });
    if (playing && strokes.length) {
      var b = S.box(strokes); low = $('end').hidden ? 0 : $('end').offsetHeight + 60;
      ox = (b[0] + b[2]) / 2; oz = (b[1] + b[3]) / 2; r = Math.max(24, Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + 7);
      k = Math.max(r * 2.04 / W, r * 2.1 / (H - low)); oz += low / 2 * k;
    }
    /* In the picture the cake has a radius of .2 of the width and sits in the middle. */
    if (img) { var w = r / k / .2; ctx.drawImage(img, W / 2 - w / 2, H / 2 - low / 2 - w / 2, w, w); }
    var wide = Math.min(2.3, r / 23) / k, lay = function (color, much, dx, dy) { ctx.strokeStyle = color; ctx.lineWidth = wide * much; strokes.forEach(function (l) { line(l, k, ox - dx * k, oz - dy * k); }); };
    ctx.shadowColor = 'rgb(90 60 90 / .5)'; ctx.shadowBlur = wide * .5; ctx.shadowOffsetX = wide * .25; ctx.shadowOffsetY = wide * .3; lay('#efe2de', 1.75, 0, 0);
    ctx.shadowColor = 'transparent'; lay('#fbf3ef', 1.45, -wide * .06, -wide * .08); lay('#7c0717', 1, 0, 0); lay('#cf1a2c', .8, wide * .05, wide * .06); lay('rgb(255 190 180 / .55)', .1, wide * .24, wide * .25);
    ctx.strokeStyle = s.line;
  }

  /* The still version of the candles. */
  function candles(k, ox, oz) {
    var gap = Math.max(17, S.length(strokes) / k / 160), spots = [];
    strokes.forEach(function (s) {
      s.forEach(function (p, i) {
        var a = i ? s[i - 1] : p, n = Math.max(1, Math.ceil(Math.hypot(p[0] - a[0], p[1] - a[1]) / k / 4));
        for (var j = 1; j <= n; j++) {
          var x = (a[0] + (p[0] - a[0]) * j / n - ox) / k + W / 2, y = (a[1] + (p[1] - a[1]) * j / n - oz) / k + H / 2;
          if (!spots.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < gap * .9; })) spots.push([x, y]);
        }
      });
    });
    spots.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p, i) {
      var x = p[0], y = p[1];
      ctx.fillStyle = ['#ff9db8', '#9fdcff', '#ffe08a', '#a5ecc8'][i % 4]; ctx.fillRect(x - 2.5, y - 11, 5, 11);
      ctx.fillStyle = '#ff9a2e'; ctx.beginPath(); ctx.moveTo(x, y - 25); ctx.quadraticCurveTo(x + 7, y - 14, x, y - 12); ctx.quadraticCurveTo(x - 7, y - 14, x, y - 25); ctx.fill();
      ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(x, y - 15.5, 2, 0, 7); ctx.fill();
    });
  }

  function changed(quiet) {
    seconds = trail ? trail.setStrokes(strokes) : S.length(strokes) / 14;
    paint();
    if (recipient) return;
    var empty = !strokes.length; body.classList.toggle('is-own', !example);
    $('btn-ride').disabled = $('btn-undo').disabled = $('btn-clear').disabled = empty;
    $('btn-copy').disabled = $('btn-share').disabled = empty;
    $('pad-note').textContent = empty ? X.write : example ? X.example : say(X.takes, Math.max(9, Math.round(seconds)));
    if (!quiet) sync();
  }

  function at(e) { var b = pad.getBoundingClientRect(), k = unit(); return [(e.clientX - b.left - W / 2) * k, (e.clientY - b.top - H / 2) * k]; }
  var used = 0;
  pad.addEventListener('pointerdown', function (e) {
    if (playing || recipient || e.button) return;
    e.preventDefault();
    if (example) { strokes = []; example = false; $('f-type').value = ''; changed(); }
    used = S.length(strokes);
    if (used > MOST || strokes.length >= 60) { full(); return; }
    pad.setPointerCapture(e.pointerId);
    current = [at(e)];
    paint();
  });
  pad.addEventListener('pointermove', function (e) {
    if (!current) return;
    (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (q) {
      var p = at(q), l = current[current.length - 1], d = Math.hypot(p[0] - l[0], p[1] - l[1]);
      if (d > .7 && used < MOST) { used += d; current.push(p); }
    });
    paint();
  });
  function lift() {
    if (!current) return;
    strokes.push(current); current = null;
    changed();
    if (used >= MOST) full();
  }
  pad.addEventListener('pointerup', lift);
  pad.addEventListener('pointercancel', lift);
  function full() { $('pad-note').textContent = X.full; }

  /* ---------- Riding ---------- */
  function show(id, on) { $(id).hidden = !on; }
  function hud(on) { show('hud', on); body.classList.toggle('riding', on); }

  function fill() {
    $('end-to').textContent = state.t ? state.t + ',' : '';
    show('end-to', !!state.t);
    M.setLine($('end-note'), state.m || body.dataset.note);
    $('end-from').textContent = state.f;
    show('end-from', !!state.f);
    $('intro-title').textContent = state.t ? state.t + ', ' + LEFT.charAt(0).toLowerCase() + LEFT.slice(1) : LEFT;
  }

  var hooks = {
    pick: function (n, all, p) { $('count').textContent = say(X.of, n, all); if (T) T.star(p.note, p.round, true); else note(SCALE[step++ % SCALE.length], 0, .6, .08); },
    miss: function (p) { T.star(p.note, p.round, false); },
    jump: function () { $('tip').textContent = X.spin; },
    land: function () { $('tip').textContent = ''; if (!T) note(-12, 0, .3, .08); },
    progress: function (k) { if (trying && !whole) { since = since || performance.now(); if (cutAt && performance.now() - since > 6500) cut(); } $('bar').style.transform = 'scaleX(' + k + ')'; if (k > .16 && $('tip').dataset.first) { $('tip').dataset.first = ''; $('tip').textContent = ''; } },
    rise: function () {
      hud(false);
      if (trying) { if (kind === 'sweet3d.min.js' && stage.clientHeight <= 520 && stage.clientWidth > stage.clientHeight * 1.25) trail.inset(0, .4); else trail.inset(room()); if (T) T.light(); else [0, 4, 7, 12, 16, 19].forEach(function (n, i) { note(n, .5 + i * .28, 1.8, .06); }); return; }
      /* The words wait at the bottom, so the camera knows how much room to leave. */
      $('end').hidden = false; $('end').classList.add('is-off');
      if (kind !== 'sweet3d.min.js') trail.inset(Math.min(.5, ($('end').offsetHeight + 40) / stage.clientHeight));
      /* On the cake: exactly the part the note covers, or the left half on a phone held sideways. */
      else if (recipient && matchMedia('(orientation: landscape) and (max-height: 560px)').matches) trail.inset(0, .5);
      else trail.inset(Math.min(.62, ($('end').offsetHeight + (recipient ? 64 : 18) + 12) / stage.clientHeight));
      if (T) T.light(); else [0, 4, 7, 12, 16, 19].forEach(function (n, i) { note(n, .5 + i * .28, 1.8, .06); });
    },
    wish: function () {
      show('wish', true);
      $('live').textContent = X.wish;
      $('btn-blow').focus({ preventScroll: true });
      /* Nobody has to press anything to reach the note. */
      waiting = setTimeout(function () { blow(); }, 15000);
    },
    reveal: function (n, all) {
      if (T) T.finale();
      if (trying) { $('live').textContent = X.made; Y.done(whole); return; }
      $('end').classList.remove('is-off');
      $('end-count').textContent = T ? (n === all ? X.all : say(X.some, n, all)) : say(X[scene().what], n, all);
      $('live').textContent = X.made + ' ' + (state.m || body.dataset.note);
      M.sequence().line($('end-note'), 100);
      if (recipient) $('end').focus({ preventScroll: true });
    }
  };

  /* ---------- Candles ---------- */
  var waiting = 0;
  function blow(x, y) {
    if (!trail || !trail.blow(x, y)) return;
    clearTimeout(waiting);
    show('wish', false);
    T.blow();
  }
  function calm() { clearTimeout(waiting); if (T) { T.begin(); show('wish', false); } }

  function ride() {
    if (!strokes.length) return;
    if (typing) { clearTimeout(typing); typing = 0; if (trail && kind) changed(); }
    calm();
    playing = true; step = 0; since = 0; cutAt = seconds > 13 ? 1 : 0;
    fill();
    show('intro', false); show('end', false); show('pad-ui', false);
    body.classList.add('playing');
    if (!trail) { show('end', true); show('btn-again', false); $('end-count').textContent = ''; if (T) show('btn-song', true); paint(); return; }
    show('btn-again', true);
    wake();
    $('count').textContent = '0'; $('bar').style.transform = 'scaleX(0)';
    $('tip').textContent = matchMedia('(pointer: coarse)').matches ? X.slide : X.keys;
    $('tip').dataset.first = '1';
    hud(true);
    trail.inset(0);
    trail.ride(hooks);
  }

  function stopRide() {
    calm();
    playing = false;
    body.classList.remove('playing');
    hud(false); show('end', false); show('pad-ui', true);
    if (trail) trail.write();
    paint();
  }

  $('btn-ride').addEventListener('click', ride);
  $('btn-start').addEventListener('click', ride);
  if (T) {
    var song = $('btn-song'), ends = 0;
    var ended = function () { clearTimeout(ends); ends = 0; song.textContent = X.song; };
    $('btn-quiet').addEventListener('click', function () { if (!muted) $('btn-mute').click(); ride(); });
    $('btn-blow').addEventListener('click', function () { var b = stage.getBoundingClientRect(), r = this.getBoundingClientRect(); blow(r.left + r.width / 2 - b.left, r.top - b.top); });
    song.addEventListener('click', function () {
      if (ends) { T.stop(); ended(); return; }
      ends = setTimeout(ended, T.whole() * 1000);
      song.textContent = X.stop;
    });
    $('btn-back').addEventListener('click', ended);
  }
  $('btn-again').addEventListener('click', ride);
  $('btn-back').addEventListener('click', stopRide);
  $('btn-skip').addEventListener('click', function () { if (trail) trail.skip(); });
  $('btn-mute').addEventListener('click', function () {
    muted = !muted;
    this.setAttribute('aria-pressed', muted);
    this.textContent = muted ? X.soundOff : X.soundOn;
    if (T) T.mute(muted); else { if (!muted) wake(); if (trail && trail.hush) trail.hush(muted); }
  });

  /* Touch: slide from where the finger lands. Mouse: position on the stage. Keys: left and right. */
  function spin() { if (T) T.spin(); else note(19, 0, .4, .06); }
  var grab = null, base = 0, aim = 0, moved = 0;
  stage.addEventListener('pointerdown', function (e) {
    if (!playing || !trail || e.target.closest('button, a')) return;
    grab = e.clientX; base = aim; moved = 0;
    if (trail.mode === 'wish') { var w = stage.getBoundingClientRect(); blow(e.clientX - w.left, e.clientY - w.top); return; }
    if (trail.trick()) spin();
  });
  window.addEventListener('pointermove', function (e) {
    if (!playing || !trail) return;
    if (e.pointerType === 'mouse') { var b = stage.getBoundingClientRect(); aim = -((e.clientX - b.left) / b.width * 2 - 1) * 1.5; }
    else if (grab !== null) aim = Math.max(-1, Math.min(1, base - (e.clientX - grab) / Math.min(120, stage.clientWidth * .28)));
    else return;
    trail.steer(aim);
  });
  window.addEventListener('pointerup', function () { grab = null; });
  window.addEventListener('pointercancel', function () { grab = null; });
  window.addEventListener('keydown', function (e) {
    if (!playing || !trail || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'ArrowLeft') trail.keys(1); else if (e.key === 'ArrowRight') trail.keys(-1);
    else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { if (trail.trick()) spin(); } else return;
    e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { if (trail && /^Arrow(Left|Right)$/.test(e.key)) trail.keys(0); });
  stage.addEventListener('touchmove', function (e) { if (playing && !$('hud').hidden) e.preventDefault(); }, { passive: false });

  /* ---------- Maker ---------- */
  function choices(box, name, list, on) {
    list.forEach(function (o, i) {
      var l = document.createElement('label'), r = document.createElement('input');
      r.type = 'radio'; r.name = name; r.value = o.value; r.checked = o.checked;
      r.addEventListener('change', function () { on(o.value); });
      l.appendChild(r);
      l.insertAdjacentHTML('beforeend', o.html);
      box.appendChild(l);
    });
  }

  function applyScene() {
    stage.dataset.scene = state.s;
    stage.style.background = scene().sky;
    $('pick-icon').textContent = T ? '\u266a' : scene().what === 'hearts' ? '\u2665' : '\u2605';
    if (job && kind !== scene().engine) load(); else if (trail && !kind) trail.setScene(state.s);
    if (scene().meet && recipient && !trail) stage.style.background = scene().sky + ' url(' + here + scene().meet + ') center / cover';
    paint();
  }

  function link() { return L.url('g', { v: 1, s: state.s, c: state.c, t: state.t, m: state.m, f: state.f }) + '&d=' + S.pack(strokes); }
  function sync() {
    if (recipient) return;
    var has = strokes.length > 0, u = has ? link() : '';
    $('link-out').value = u || X.nothing;
    $('btn-open').href = u || '#';
    $('btn-open').toggleAttribute('aria-disabled', !has);
    $('copy-status').textContent = '';
  }

  var typing = 0;
  function typed(text) {
    var a = area();
    example = false;
    strokes = S.write(text, a[0] * .82, a[1] * .58);
    $('type-note').textContent = S.can(text) ? '' : X.letters;
    if (trail && kind) { clearTimeout(typing); typing = setTimeout(changed, 140); sync(); } else changed();
  }

  function maker() {
    choices($('scene-list'), 'scene', OFFER.map(function (s) { return { value: s.id, checked: s.id === state.s, html: '<b>' + s.name + '</b>' }; }), function (v) {
      state.s = v; if (playing) stopRide(); applyScene(); sync();
    });
    choices($('color-list'), 'color', COLORS.map(function (c, i) { return { value: i, checked: i === state.c, html: '<span><i class="sw" style="background:' + c + '"></i><span class="sr">' + X.colors[i] + '</span></span>' }; }), function (v) {
      state.c = +v; if (trail) trail.setCoat(COLORS[state.c]); sync();
    });
    $('f-type').addEventListener('input', function () { if (playing) stopRide(); typed(this.value); });
    document.querySelectorAll('[data-shape]').forEach(function (b) {
      b.addEventListener('click', function () { if (trying) Y.stop();
        if (playing) stopRide();
        var a = area();
        example = false; $('f-type').value = ''; $('type-note').textContent = '';
        strokes = S.shape(b.dataset.shape, a[0] * .7, a[1] * .58); changed();
      });
    });
    [['f-to', 't', 24], ['f-note', 'm', 140], ['f-from', 'f', 40]].forEach(function (f) {
      $(f[0]).addEventListener('input', function () { state[f[1]] = L.clean(this.value, f[2]); if (playing) fill(); sync(); });
    });
    $('btn-undo').addEventListener('click', function () { example = false; strokes = strokes.slice(0, -1); $('f-type').value = ''; changed(); });
    $('btn-clear').addEventListener('click', function () { example = false; strokes = []; $('f-type').value = ''; changed(); });
    $('btn-copy').addEventListener('click', function () {
      L.copy(link()).then(function (ok) { $('copy-status').textContent = ok ? X.copied : X.copyBad; });
    });
    if (L.canShare) {
      $('btn-share').hidden = false;
      $('btn-share').addEventListener('click', function () { L.share({ title: LEFT, url: link() }); });
    }
    $('btn-open').addEventListener('click', function (e) { if (!strokes.length) e.preventDefault(); });
  }

  if (Y) {
    document.addEventListener('try:start', function () { trying = true; whole = false; if (playing) stopRide(); if (!strokes.length) typed(body.dataset.draw); if (trail) ride(); else { pending = true; wake(); } });
    document.addEventListener('try:more', function () { whole = true; ride(); });
    document.addEventListener('try:stop', function () { trying = pending = false; if (playing) stopRide(); });
    document.addEventListener('fill:step', function () { if (trying) Y.stop(); });
  }

  /* ---------- Start ---------- */
  function fromLink() {
    var hash = location.hash.replace(/^#/, '');
    if (!hash) return;
    /* #start=<drawing>&s=<scene>: a drawing brought along from the home page, still to be finished here. */
    var b = /^start=([^&]+)(?:&s=(\w+))?$/.exec(hash), begun = b && S.unpack(b[1]);
    if (begun) {
      brought = begun; example = false;
      if (SCENES.some(function (x) { return x.id === b[2]; })) state.s = b[2];
      history.replaceState(null, '', location.pathname);
      return;
    }
    var g = L.read('g'), d = /(?:^|&)d=([^&]+)/.exec(hash), s = d && S.unpack(d[1]);
    if (!g || !s) { $('bad-link').hidden = false; return; }
    recipient = true; strokes = s; example = false;
    state = { s: SCENES.some(function (x) { return x.id === g.s; }) ? g.s : 'snow', c: COLORS[g.c] ? +g.c : 0, t: L.clean(g.t, 24), m: L.clean(g.m, 140), f: L.clean(g.f, 40) };
    body.classList.add('is-recipient');
    document.title = LEFT;
    fill();
    show('intro', true); show('pad-ui', false);
  }

  fromLink();
  if (!recipient) maker();
  applyScene();
  measure();
  if (!recipient) { var a0 = area(); strokes = brought ? S.fit(brought, a0[0] * .84, a0[1] * .62, 1.2) : S.write(body.dataset.draw, a0[0] * .8, a0[1] * .56); changed(); }
  new ResizeObserver(measure).observe(pad);

  function flat() {
    trail = null; if (Y && !recipient) { body.classList.add('no-try'); if (trying) Y.stop(); }
    if (T) show('btn-quiet', false);
    stage.classList.add('is-flat');
    $('btn-start').disabled = false; $('btn-start').textContent = X.openIt;
    $('btn-ride').textContent = X.seeIt;
    $('intro-line').textContent = X.openLine;
    paint();
  }
  /* Two engines: the four older places share one, the cake has its own. Only the one that is needed is loaded. */
  var scripts = {}, words = ['btn-start', 'btn-ride', 'intro-line'].map(function (id) { return [id, $(id).textContent]; });
  function script(file) {
    return scripts[file] = scripts[file] || new Promise(function (ok, no) { var s = document.createElement('script'); s.src = here + file; s.onload = ok; s.onerror = function () { scripts[file] = null; no(); }; document.head.appendChild(s); });
  }
  function load() {
    if (M.reduce || !window.WebGLRenderingContext) { flat(); return; }
    var s = scene(), mine = ++job;
    if (trail) { trail.destroy(); trail = window.__trail = null; stage.classList.remove('has-3d'); paint(); }
    kind = s.engine;
    var ready = s.engine ? Promise.all([script(s.engine), fetchOnce(s.data)]).then(function (r) { return r[1]; }) : script('trail3d.min.js');
    ready.then(function (models) {
      if (mine !== job) return;
      trail = s.engine ? window.Sweet3D.create(stage, { coat: COLORS[state.c], models: models, voice: here + s.sound, slow: function () { trail.destroy(); flat(); if (playing) ride(); } })
        : window.Trail3D.create(stage, { scene: state.s, coat: COLORS[state.c], tune: T && T.score, candles: !!T });
      if (stage.classList.contains('is-flat')) { stage.classList.remove('is-flat'); words.forEach(function (w) { $(w[0]).textContent = w[1]; }); }
      if (Y) body.classList.remove('no-try');
      stage.classList.add('has-3d');
      window.__trail = trail;
      $('btn-start').disabled = false;
      if (recipient) { trail.setStrokes(strokes); trail.wait(); } else { changed(true); trail.write(); if (pending) { pending = false; if (trying) ride(); } }
      paint();
    }).catch(function () { if (mine === job) flat(); });
  }
  var parts = {};
  function fetchOnce(file) { return parts[file] = parts[file] || script(scene().engine).then(function () { return window.Sweet3D.load(here + file); }); }
  if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
})();
