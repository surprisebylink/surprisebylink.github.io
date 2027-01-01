/* One long track over all phones. No server and no pairing: every phone draws its own stretch,
   and all of them read the time from their own clock. The words come from the link after "#t=". */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, MAX = { m: 60, n: 20 }, body = document.body, P;
  var cv = $('art'), g = cv.getContext('2d'), w = 1, h = 1, CW = 0, CH = 0, K = 0, N = 3, ME = 0, CARS = [], lens = [], LEN = 0, RUN = 1, T = 1, nudge = 0, drift = 0, ended = false, rode = false, Q, was = -1, Y = window.SurpriseTry, trying = false, from = 0, shown;
  var V = .42, ENG = .62, GAP = .035, WAIT = 6, PARTY = 6, TINT = ['#ff6b5c', '#ffd23f', '#4fd1b8', '#ff9fc4', '#8fb4ff', '#ff9a4d'];
  var LOOK = {
    dusk: { sky: ['#1a1f52', '#6a3f8f', '#ff8f6b'], orb: '#fff1c4', stars: 1, far: '#54357f', near: '#3a2a6e', tree: '#251d55', ground: '#1d1745' },
    night: { sky: ['#071233', '#12306b', '#2f6a9e'], orb: '#f3f6ff', stars: 1, far: '#1b3d74', near: '#12295a', tree: '#0a1a40', ground: '#081331' },
    day: { sky: ['#2f8fd8', '#7cc6f2', '#fbe6b0'], orb: '#ffd84a', stars: 0, far: '#6cbf8f', near: '#3f9b6c', tree: '#1f6b4a', ground: '#184a38' } };
  function size() { var d = Math.min(devicePixelRatio || 1, 2), a = cv.clientWidth, b = cv.clientHeight; if (a === CW && b === CH && K === d) return; CW = a; CH = b; K = d; cv.width = a * d; cv.height = b * d; }
  /* All lengths along the track are in phone widths, so phones of different sizes still line up. */
  function build(s) {
    var k = (s.m || 'YOUR WORDS HERE').toLocaleUpperCase('en').split(' '); if (s.f) k.push('FROM ' + s.f.toLocaleUpperCase('en'));
    while (k.length > 8) { var at = 0, best = 99; for (var i = 0; i < k.length - 1; i++) if ((k[i] + k[i + 1]).length < best) { best = (k[i] + k[i + 1]).length; at = i; } k.splice(at, 2, k[at] + ' ' + k[at + 1]); }
    CARS = k; lens = k.map(function (c) { return Math.max(.44, .1 * c.length + .12); }); LEN = ENG + lens.reduce(function (a, b) { return a + b + GAP; }, 0);
    V = trying ? Math.max(.42, (N + LEN + .3) / 10) : .42; RUN = (N + LEN + .3) / V; T = WAIT + RUN + PARTY; Q = LOOK[s.c];
  }
  function noise(v, len, f) { var ac = v < .02 ? null : P.audio(); if (!ac) return; var b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5); var s = ac.createBufferSource(), l = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; a.gain.value = v; s.connect(l); l.connect(a); a.connect(ac.destination); s.start(); }
  function pip(f) { var ac = P.audio(); if (!ac) return; var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.frequency.value = f; a.gain.setValueAtTime(.12, t); a.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + .2); }
  var chuffs = -1, S, tooted = false, burst = false;

  function hash(n) { var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
  function hills(base, amp, f, col, off) { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (var x = 0; x <= w + 8; x += 8) { var X = off + x / w; g.lineTo(x, base - amp * (.5 + .3 * Math.sin(X * f) + .2 * Math.sin(X * f * 2.3 + 1))); } g.lineTo(w, h); g.fill(); }
  function rr(x, y, a, b, r) { g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); }
  function wheel(x, y, r, a) { g.fillStyle = '#11153a'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#cfd6ff'; g.lineWidth = r * .17; g.beginPath(); g.arc(x, y, r * .66, 0, 7); for (var i = 0; i < 3; i++) { g.moveTo(x + Math.cos(a + i * 1.047) * r * .66, y + Math.sin(a + i * 1.047) * r * .66); g.lineTo(x - Math.cos(a + i * 1.047) * r * .66, y - Math.sin(a + i * 1.047) * r * .66); } g.stroke(); }

  /* The rails lie the same distance from the bottom edge on tall and short phones. */
  function low() { return h - Math.min(w * .52, h * .24); }
  /* One phone's stretch of the track. L is how many phones are to its left; t is seconds since the train set off. */
  function draw(L, t, clock, sounds) {
    var head = t * V, track = low(), u = Math.min(w, h * .62), sx = function (X) { return (X - L) * w; }, sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, Q.sky[0]); sky.addColorStop(.55, Q.sky[1]); sky.addColorStop(.8, Q.sky[2]); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 46; i++) { var X = hash(i + 1) * N; if (Math.abs(X - L - .5) > .6) continue; g.globalAlpha = Q.stars * (.4 + .6 * Math.abs(Math.sin(clock * 1.3 + i))); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx(X), hash(i + 99) * h * .46, 1 + hash(i + 40) * 1.8, 0, 7); g.fill(); } g.globalAlpha = 1;
    g.fillStyle = Q.orb; g.beginPath(); g.arc(sx(N * .5 + .33), h * .37, u * .14, 0, 7); g.fill();
    hills(h * .66, h * .2, 4.1, Q.far, L * .999); hills(h * .74, h * .13, 6.7, Q.near, L + 5);
    /* Trees stand along the whole track, so they run on from phone to phone */
    for (i = 0; i < N * 5; i++) { X = (i + hash(i + 7) * .7) / 5; if (X < L - .2 || X > L + 1.2) continue; var s = u * (.09 + hash(i + 3) * .07), x = sx(X); g.fillStyle = Q.tree; g.beginPath(); g.moveTo(x, track - s * 2.4); g.lineTo(x + s * .6, track + 4); g.lineTo(x - s * .6, track + 4); g.fill(); }
    g.fillStyle = Q.ground; g.fillRect(0, track, w, h - track); g.fillStyle = '#6b4a3a'; for (i = Math.floor(L * 14) - 1; i < (L + 1) * 14 + 1; i++) g.fillRect(sx(i / 14), track + 6, w * .032, 12); g.fillStyle = '#b9c2e8'; g.fillRect(0, track, w, 6);

    /* Smoke stays where it was puffed, so it is left behind on the phone before */
    var dt = .16, k0 = Math.floor(Math.max(0, t) / dt); for (i = 0; i < 26; i++) { var k = k0 - i, te = k * dt, age = t - te, xe = N - te * V + ENG * .26; if (t < 0 || te < 0 || te > RUN || xe < L - .5 || xe > L + 1.5) continue; g.globalAlpha = Math.max(0, .75 - age / 4.4); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx(xe) + age * 9 + Math.sin(k) * 6, track - u * .43 - age * u * .13, u * (.025 + age * .028), 0, 7); g.fill(); } g.globalAlpha = 1;
    var bob = function (n) { return Math.sin(clock * 13 + n * 2) * u * .004; }, spin = -head * w / (u * .055), wy = track - u * .05;
    var x1 = 0, y = bob(0);
    if (t >= 0 && t < RUN) {
      var a = head - ENG; CARS.forEach(function (c, n) {
        a -= GAP + lens[n]; var cw = lens[n] * w, cx = sx(N - a) - cw, cy = track - u * .31 + bob(n + 1); if (cx > w + 20 || cx + cw < -20) return;
        g.fillStyle = '#11153a'; g.fillRect(cx - GAP * w - 4, track - u * .1, GAP * w + 8, 6);
        g.fillStyle = TINT[n % TINT.length]; rr(cx, cy, cw, u * .235, u * .03); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(cx, cy + u * .195, cw, u * .04); g.fillStyle = '#fff8e8'; rr(cx + cw * .05, cy + u * .035, cw * .9, u * .145, u * .02);
        var fs = u * .135; g.font = '800 ' + fs + 'px "Bricolage Grotesque", system-ui, sans-serif'; var m = g.measureText(c).width; if (m > cw * .82) g.font = '800 ' + fs * cw * .82 / m + 'px "Bricolage Grotesque", system-ui, sans-serif'; g.fillStyle = '#1a1f52'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, cx + cw / 2, cy + u * .113);
        [.17, .83].forEach(function (f) { wheel(cx + cw * f, wy, u * .05, spin); });
      });
      var ew = ENG * w, front = sx(N - head), e = -ew; if (front < w * 1.05 && front + ew > -w * .8) { g.save(); g.translate(front, 0); g.scale(-1, 1); spin = -spin;
        var light = g.createLinearGradient(x1, 0, x1 + w * .7, 0); light.addColorStop(0, 'rgba(255,240,170,.55)'); light.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = light; g.beginPath(); g.moveTo(x1 - 6, track - u * .2); g.lineTo(x1 + w * .7, track - u * .36); g.lineTo(x1 + w * .7, track + 6); g.lineTo(x1 - 6, track - u * .14); g.fill();
        g.fillStyle = '#d8343f'; rr(e, track - u * .4 + y, ew * .36, u * .33, u * .02); g.fillStyle = '#ffd23f'; rr(e - ew * .02, track - u * .425 + y, ew * .4, u * .045, u * .02); g.fillStyle = '#ffe9a8'; rr(e + ew * .07, track - u * .345 + y, ew * .22, u * .11, u * .015);
        g.fillStyle = '#e8505a'; rr(e + ew * .3, track - u * .27 + y, ew * .66, u * .19, u * .09); g.fillStyle = '#ffd23f'; g.fillRect(e + ew * .52, track - u * .27 + y, ew * .035, u * .19); g.fillStyle = '#11153a'; rr(e + ew * .68, track - u * .4 + y, ew * .1, u * .15, 3); rr(e + ew * .65, track - u * .42 + y, ew * .16, u * .035, 3); g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(x1 - ew * .03, track - u * .175 + y, u * .032, 0, 7); g.fill();
        g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(x1 - ew * .06, track - u * .08); g.lineTo(x1 + ew * .07, track); g.lineTo(x1 - ew * .06, track); g.fill();
        wheel(e + ew * .16, track - u * .075, u * .075, spin * .7); wheel(e + ew * .4, track - u * .075, u * .075, spin * .7); wheel(e + ew * .66, wy, u * .05, spin); wheel(e + ew * .85, wy, u * .05, spin);
        g.strokeStyle = '#cfd6ff'; g.lineWidth = u * .018; g.beginPath(); g.moveTo(e + ew * .16 + Math.cos(spin * .7) * u * .035, track - u * .075 + Math.sin(spin * .7) * u * .035); g.lineTo(e + ew * .4 + Math.cos(spin * .7) * u * .035, track - u * .075 + Math.sin(spin * .7) * u * .035); g.stroke(); g.restore();
      }
      if (sounds) { var beat = Math.floor(t * 6.2); if (beat !== chuffs) { chuffs = beat; var far = Math.abs(N - head + .3 - L - .5); noise(Math.max(0, .5 - far * .3) * (S.has('chug') ? .35 : 1), .13, beat % 4 ? 500 : 900); } }
    }
    /* After the last car every phone sets off its fireworks together */
    if (t > RUN - .3) { var pt = t - RUN + .3; for (i = 0; i < N * 9; i++) { X = hash(i + 11) * N; var st = i * .42 / N + hash(i + 5) * .5, ag = pt - st; if (ag < 0 || ag > 1.7 || Math.abs(X - L - .5) > .9) continue; var fy = h * (.14 + hash(i + 21) * .34), rad = u * .34 * (1 - Math.pow(1 - Math.min(1, ag / 1.1), 3)); g.fillStyle = TINT[i % TINT.length]; g.globalAlpha = Math.max(0, 1 - ag / 1.7); for (var d = 0; d < 26; d++) { var an = d * .2417, rr2 = rad * (d % 2 ? 1 : .62); g.beginPath(); g.arc(sx(X) + Math.cos(an) * rr2, fy + Math.sin(an) * rr2 + ag * ag * 22, u * .011, 0, 7); g.fill(); } } g.globalAlpha = 1; }
  }
  /* Less motion: the train stands still and every phone shows one word at a time, moving on together. */
  function calm(L, clock) {
    var n = CARS.length, i = (Math.floor(clock / 2) + L) % n, u = Math.min(w, h * .62), fs = u * .2; g.fillStyle = Q.sky[1]; g.fillRect(0, 0, w, h); g.fillStyle = Q.ground; g.fillRect(0, low(), w, h);
    g.fillStyle = TINT[i % TINT.length]; rr(w * .06, low() - u * .5, w * .88, u * .42, u * .04); g.fillStyle = '#fff8e8'; rr(w * .1, low() - u * .45, w * .8, u * .28, u * .03);
    g.font = '800 ' + fs + 'px "Bricolage Grotesque", system-ui, sans-serif'; var m = g.measureText(CARS[i]).width; if (m > w * .72) g.font = '800 ' + fs * w * .72 / m + 'px "Bricolage Grotesque", system-ui, sans-serif'; g.fillStyle = '#1a1f52'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(CARS[i], w / 2, low() - u * .31); wheel(w * .25, low() - u * .05, u * .06, 0); wheel(w * .75, low() - u * .05, u * .06, 0);
  }
  function count(t) { var s = Math.ceil(-t); return s > 0 ? s : 0; }
  function number(n, y, fs) { g.font = '800 ' + fs + 'px "Bricolage Grotesque", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(n, w / 2, y); }

  function frame() {
    if (P.reduce) setTimeout(frame, 200); else requestAnimationFrame(frame);
    if (!P.seen || !Q) return; size(); g.setTransform(K, 0, 0, K, 0, 0);
    var clock = Date.now() / 1000 + drift + nudge, t = clock % T - WAIT, n = count(t);
    /* Trying it out: this screen is the only phone, and the train sets off at once. */
    if (trying) {
      var s = (performance.now() - from) / 1000; w = CW; h = CH; t = s - 3; n = P.reduce ? 0 : count(t);
      if (P.reduce) calm(0, ended ? CARS.length * 2 - .1 : s); else { draw(0, t, clock, true); hearTrain(t); if (n) number(n, h * .42, Math.min(w * .5, h * .34)); }
      if (n !== was) { if (n) pip(n === 1 ? 880 : 587); was = n; }
      if (!ended && (P.reduce ? s > CARS.length * 2 : t > RUN + 1.2)) { ended = true; Y.done(true); }
      return;
    }
    if (P.isRecipient) {
      w = CW; h = CH; if (P.reduce) calm(ME ? ME - 1 : 0, clock); else draw(ME ? ME - 1 : 0, t, clock, !!ME);
      if (!ME) return; if (!P.reduce) hearTrain(t);
      if (n && !P.reduce) { number(n, h * .42, Math.min(w * .5, h * .34)); }
      if (n !== was) { if (n && ME && was >= 0) pip(n === 1 ? 880 : 587); was = n; P.say(P.reduce ? '' : n ? 'Counting together? If not, tap Earlier or Later.' : ''); }
      /* Someone who joins during the fireworks waits for a train of their own before the end shows. */
      if (P.reduce ? clock % T > 2 : t < RUN * .6) rode = true;
      if (rode && !ended && (P.reduce ? clock % T < 1 : t > RUN + 3)) { ended = true; $('plain').textContent = CARS.join(' '); P.end(true); }
      return;
    }
    /* The preview: all the phones side by side. */
    g.fillStyle = '#e9e4f2'; g.fillRect(0, 0, CW, CH); var gap = 8, pw = Math.min((CW - 30 - gap * (N - 1)) / N, CH * .4), ph = Math.min(pw * 1.95, CH * .66), x0 = (CW - pw * N - gap * (N - 1)) / 2, y0 = (CH - ph) / 2 + 16;
    for (var i = 0; i < N; i++) {
      g.save(); g.translate(x0 + i * (pw + gap), y0); g.fillStyle = '#15122a'; rr(-4, -4, pw + 8, ph + 8, pw * .1 + 4); g.beginPath(); g.roundRect(0, 0, pw, ph, pw * .1); g.clip(); w = pw; h = ph;
      if (P.reduce) calm(i, clock); else { draw(i, t, clock, false); if (n) number(n, h * .42, w * .5); } g.restore();
    }
  }

  /* A phone whose clock is wrong by more than a second would miss the train. The time in the site's own answer puts it right. */
  function ask() { var a = Date.now(); return fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (r) { var d = Date.parse(r.headers.get('date')), b = Date.now(); return d ? [d, (a + b) / 2] : null; }); }
  function setClock() {
    if (!window.fetch) return;
    ask().then(function (r) {
      if (!r) return; var rough = (r[0] + 500 - r[1]) / 1000, first = r[0], tries = 0; if (Math.abs(rough) > 1.6) drift = rough;
      /* The answer only counts whole seconds. Asking until the second changes shows where it begins, to about a tenth. */
      (function again() { if (++tries > 12) return; setTimeout(function () { ask().then(function (s) { if (!s) return; if (s[0] === first) { again(); return; } var fine = (s[0] - s[1]) / 1000 + .06; if (Math.abs(fine) > .3 && Math.abs(fine - rough) < 1.2) drift = fine; }).catch(function () {}); }, 110); })();
    }).catch(function () {});
  }

  /* The first phone plays the tune. The engine is heard where it is: louder as it rolls onto this phone, softer as it leaves. */
  function hearTrain(t) {
    var on = t >= 0 && t < RUN, at = N - t * V + ENG / 2 - (ME - 1) - .5, far = Math.abs(at); S.level('music', ME === 1 ? 1 : 0, .6); S.level('chug', on ? Math.round(Math.max(0, 1 - Math.max(0, far - .4) * .55) * 20) / 20 : 0, .15);
    if (t < 0) { tooted = burst = false; } else if (!tooted && on && at < .95) { tooted = true; if (at > -.6) S.play('whistle', .5); }
    if (t > RUN - .3 && !burst) { burst = true; if (t < RUN + 1.500) S.play('works', .6, .97 + ME * .01, .15 * (ME % 3)); }
  }
  function choose(n, all) {
    ME = n; N = all; build(P.state); ended = rode = false; was = -1; tooted = burst = false; S.hear(); $('pick').hidden = true; $('bar').hidden = false; $('swap').textContent = all > 1 ? 'Phone ' + n + ' of ' + all : 'One phone'; $('swap').setAttribute('aria-label', $('swap').textContent + '. Tap to change'); $('early').hidden = $('late').hidden = all < 2 || P.reduce;
    body.classList.add('is-late'); $('swap').focus({ preventScroll: true });
    if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () {});
  }
  function pick() {
    ME = 0; S.level('music', 0, .3); S.level('chug', 0, .3); N = P.state.n; build(P.state); P.end(false); P.say(''); $('pick').hidden = false; $('bar').hidden = true; body.classList.remove('is-late'); $('plain').textContent = '';
    $('p-from').textContent = P.state.f ? P.state.f.charAt(0).toUpperCase() + P.state.f.slice(1) + ' sent you a train' : 'Someone sent you a train';
    var row = $('nums'); row.textContent = '';
    for (var i = 1; i <= N; i++) (function (n) { var b = document.createElement('button'); b.type = 'button'; b.className = 'num'; b.textContent = n; b.setAttribute('aria-label', 'This is phone ' + n); b.onclick = function () { choose(n, P.state.n); }; row.appendChild(b); })(i);
  }
  $('solo').addEventListener('click', function () { choose(1, 1); });
  $('swap').addEventListener('click', function () { pick(); $('nums').firstChild.focus({ preventScroll: true }); });
  /* One tap is a tenth of a second; holding the button keeps going. */
  [['early', .1], ['late', -.1]].forEach(function (k) {
    var b = $(k[0]), wait = 0, held = false; function off() { clearInterval(wait); clearTimeout(wait); wait = 0; }
    b.addEventListener('pointerdown', function () { held = false; off(); wait = setTimeout(function () { held = true; wait = setInterval(function () { nudge += k[1]; }, 90); }, 450); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (n) { b.addEventListener(n, off); });
    b.addEventListener('click', function () { if (!held) nudge += k[1]; held = false; }); b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  P = window.SurprisePlay({
    key: 't', first: 'words', share: ['A train is coming', 'Everyone open this and put your phones in a row.'],
    title: function () { return 'A train is coming. Put your phones in a row'; },
    read: function (v, r) { return { m: v('f-m'), f: v('f-from'), n: r('phones'), c: r('look') }; },
    normalize: function (d) { var n = Math.round(+d.n); return { m: P.text(d.m, MAX.m), f: P.text(d.f, MAX.n), n: n >= 2 && n <= 6 ? n : 3, c: Object.prototype.hasOwnProperty.call(LOOK, d.c) ? d.c : 'dusk' }; },
    pack: function (s) { var o = { m: s.m, n: s.n }; if (s.f) o.f = s.f; if (s.c !== 'dusk') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write what the train carries']; },
    show: shown = function (s, step) { if (trying) Y.stop(); if (step === null) { nudge = 0; pick(); } else { N = s.n; build(s); P.say('One train, ' + ['', '', 'two', 'three', 'four', 'five', 'six'][N] + ' phones'); $('pick').hidden = $('bar').hidden = true; } }
  });
  S = window.PlaySound(P, {"music": [0.15, 17.3, 0.34], "chug": [0.15, 2.15, 0.4]}, ['whistle', 'chug', 'works', 'music']);
  if (Y) {
    document.addEventListener('try:start', function () { trying = true; ended = false; was = -1; tooted = burst = false; ME = N = 1; build(P.state); P.say(''); S.hear(); from = performance.now(); });
    document.addEventListener('try:stop', function () { trying = false; ME = 0; S.level('music', 0, .12); S.level('chug', 0, .1); if (!P.isRecipient) shown(P.state, P.step()); });
  }
  P.start(); setClock(); frame();
  if (document.fonts) document.fonts.load('800 40px "Bricolage Grotesque"');
  window.__play = { get sounds() { return S.names; } };
  window.__train = { get trying() { return trying; }, get ended() { return ended; }, get T() { return T; }, get RUN() { return RUN; }, get me() { return ME; }, get n() { return N; }, get cars() { return CARS; }, get t() { return (Date.now() / 1000 + drift + nudge) % T - WAIT; }, get drift() { return drift; }, get nudge() { return nudge; }, jump: function (t) { nudge = 0; nudge = (t + WAIT - (Date.now() / 1000 + drift) % T); } };
})();
