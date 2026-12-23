/* Three locks: a short quiz that guards a message.
   Maker view: three questions, three keys each, the words in the box, the link.
   Recipient view: opened from a link that carries it all in the address after "#k=". Nothing is uploaded. */
(function () {
  'use strict';
  var L = window.SurpriseLink, M = window.Motion;
  var KEY = 'k', MAX = { q: 70, a: 26, m: 140, n: 24 }, THEMES = ['sea', 'plum', 'sun'];
  var EXAMPLE = ['Oat milk latte', 'My charger', 'On the night bus'];
  var AIR = { sea: { heart: ['#ff9fb9', '#ffffff'], star: ['#ffd23f'] }, plum: { heart: ['#ff7a5c', '#ffd23f'], star: ['#ffffff'] }, sun: { heart: ['#ff5c7c', '#ffffff'], star: ['#2447d8'] } };
  var WRONG = ['Snap. Not that one.', 'That key broke. Who told you that?', 'Nope. Try to look less surprised.', 'So close. Well, not really.'];
  var RIGHT = ['Click. One down.', 'Click. One more to go.', 'Click. That was the last one.'];
  var SCORE = ['None on the first try, and you still got in.', 'One of three on the first try.', 'Two of three on the first try.', 'Three out of three, first try.'];
  var KEY_ART = '<svg class="k-art" viewBox="0 0 44 88" aria-hidden="true"><path d="M19 4q3-3 6 0v46h-6z"/><path d="M25 8h10v7H25zM25 20h7v7h-7z"/><path fill-rule="evenodd" d="M22 46a20 20 0 1 1 0 40 20 20 0 0 1 0-40zm0 11a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/></svg>';

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), keys = $('keys'), say = $('say'), end = $('end'), scene = $('scene');
  var run = M.sequence(), bits = M.bits(stage), air = null, title0 = document.title;
  var state, isRecipient = false, now = 0, firsts = 0, missed = false, busy = false, wrongs = 0, turn = 0, poured = false;

  /* ---------- Data ---------- */
  function text(v, n) { return L.clean(v, n).replace(/[\uD800-\uDBFF]$/, ''); }
  function lock(r) { r = Array.isArray(r) ? r : []; return [text(r[0], MAX.q), text(r[1], MAX.a), text(r[2], MAX.a), text(r[3], MAX.a)]; }
  function normalize(d) {
    var q = Array.isArray(d.q) ? d.q : [];
    return { q: [lock(q[0]), lock(q[1]), lock(q[2])], m: text(d.m, MAX.m), to: text(d.to, MAX.n), f: text(d.f, MAX.n), c: THEMES.indexOf(d.c) >= 0 ? d.c : THEMES[0] };
  }
  function pack(s) { var o = { q: s.q, m: s.m }; if (s.to) o.to = s.to; if (s.f) o.f = s.f; if (s.c !== THEMES[0]) o.c = s.c; return o; }
  function same(a, b) { return a.toLowerCase() === b.toLowerCase(); }
  function twins(k) { return same(k[1], k[2]) || same(k[1], k[3]) || same(k[2], k[3]); }
  /* What still stops the link: [step, words], or null. */
  function missing(s) {
    for (var i = 0; i < 3; i++) {
      var k = s.q[i];
      if (!k[0]) return ['lock' + (i + 1), 'Write a question for lock ' + (i + 1)];
      if (!k[1]) return ['lock' + (i + 1), 'Add your answer for lock ' + (i + 1)];
      if (!k[2] || !k[3]) return ['lock' + (i + 1), 'Lock ' + (i + 1) + ' needs two wrong keys'];
      if (twins(k)) return ['lock' + (i + 1), 'Two keys on lock ' + (i + 1) + ' say the same thing'];
    }
    return s.m ? null : ['inside', 'Write what is in the box'];
  }
  /* The same link always hangs the keys in the same order. */
  function order(k, i) {
    var h = 7 + i, s = k.join('|'), a = [1, 2, 3];
    for (var n = 0; n < s.length; n++) h = (h * 31 + s.charCodeAt(n)) >>> 0;
    var x = a.splice(h % 3, 1), y = a.splice((h >>> 5) % 2, 1);
    return x.concat(y, a);
  }

  /* ---------- Sound: short clicks made here, no files ---------- */
  var ctx = null, quiet = false;
  function tone(f, at, len, type, vol, to) {
    if (quiet) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
      var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + len);
    } catch (e) { quiet = true; }
  }
  var SOUND = {
    turn: function () { tone(1900, 0, .03, 'square', .05); tone(1300, .09, .04, 'square', .06); },
    open: function () { tone(240, 0, .12, 'triangle', .3, 90); tone(880, .05, .3, 'sine', .12); tone(1320, .12, .4, 'sine', .1); },
    snap: function () { tone(420, 0, .07, 'sawtooth', .14, 90); tone(150, .06, .16, 'triangle', .2, 60); },
    box: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * .09, .7, 'triangle', .13); }); }
  };
  $('btn-mute').addEventListener('click', function () { quiet = !quiet; this.setAttribute('aria-pressed', String(quiet)); this.textContent = quiet ? 'Sound off' : 'Sound on'; });

  /* ---------- Drawing the state ---------- */
  function shown(i) { var k = state.q[i].slice(); if (!isRecipient) { k[0] = k[0] || 'Your question'; k[1] = k[1] || EXAMPLE[i]; k[2] = k[2] || 'A wrong key'; k[3] = k[3] || 'Another wrong key'; } return k; }
  function hang() {
    var k = shown(now);
    $('ask').textContent = k[0]; $('ask').classList.toggle('is-long', k[0].length > 38);
    $('nth').textContent = 'Lock ' + (now + 1) + ' of 3';
    keys.textContent = '';
    order(k, now).forEach(function (n, i) {
      var b = document.createElement('button'), tag = document.createElement('span');
      b.type = 'button'; b.className = 'key key-' + i; b.innerHTML = KEY_ART;
      tag.className = 'tag'; tag.textContent = k[n]; if (k[n].length > 15) tag.classList.add('is-long');
      b.appendChild(tag); b._ok = n === 1; keys.appendChild(b);
    });
    missed = false;
  }
  function locks() {
    for (var i = 0; i < 3; i++) {
      $('lock-' + i).setAttribute('class', 'lock' + (i < now ? ' is-off' : i === now ? ' is-now' : ''));
      $('band-' + i).setAttribute('class', 'band' + (i < now ? ' is-off' : ''));
    }
  }
  function card() {
    $('e-to').textContent = state.to ? 'For ' + state.to : ''; $('e-from').textContent = state.f;
    var m = state.m || 'Your words go here.'; $('e-msg').textContent = m; $('e-msg').classList.toggle('is-long', m.length > 60);
  }
  function show(n, open) {
    run.stop(); turn++; busy = false; now = open ? 3 : n; stage.dataset.theme = state.c; if (air) { air.setColors(AIR[state.c]); if (poured) { poured = false; air.leave(); } }
    stage.classList.toggle('is-open', !!open); end.hidden = !open; $('e-score').hidden = !isRecipient; $('play').hidden = keys.hidden = say.hidden = !!open;
    locks(); card(); say.textContent = '';
    if (!open) hang();
  }
  function start() { firsts = 0; wrongs = 0; show(0); $('for').textContent = isRecipient ? (state.f ? state.f + ' locked something up for you' : 'Someone locked something up for you') : ''; say.textContent = 'Pick the key with the right answer.'; }

  /* ---------- Trying a key ---------- */
  function tip(b) { var r = b.querySelector('.k-art').getBoundingClientRect(); return [r.left + r.width / 2, r.top + 3]; }
  function hole() { return M.middle($('hole-' + now)); }
  function at(b) { var m = /^translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(b.style.transform); return m ? [+m[1], +m[2]] : [0, 0]; }

  function attempt(b, byKey) {
    if (busy || b.disabled || now > 2) return;
    busy = true; var mine = turn, ok = b._ok, a = at(b), t = tip(b), h = hole(), to = 'translate(' + (a[0] + h[0] - t[0]) + 'px, ' + (a[1] + h[1] - t[1]) + 'px)';
    function then(ms, f) { run.later(M.reduce ? 0 : ms, function () { if (mine === turn) f(); }); }
    b.classList.add('is-in');
    if (!M.reduce) run.move(b, [{ transform: b.style.transform || 'none' }, { transform: to }], { duration: 380, easing: 'cubic-bezier(.3, 1.15, .4, 1)', fill: 'forwards' });
    then(380, function () {
      SOUND.turn(); var art = b.querySelector('.k-art'), lockEl = $('lock-' + now);
      if (!M.reduce) run.move(art, ok ? [{ rotate: '0deg' }, { rotate: '90deg' }] : [{ rotate: '0deg' }, { rotate: '16deg' }, { rotate: '-12deg' }, { rotate: '18deg' }, { rotate: '-8deg' }, { rotate: '14deg' }], { duration: ok ? 300 : 420, easing: ok ? 'ease-in-out' : 'linear', fill: 'forwards' });
      if (!ok && !M.reduce) run.move(lockEl.querySelector('.sway'), [{ transform: 'none' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 420 });
      then(ok ? 330 : 430, function () { (ok ? right : wrong)(b, byKey, then); });
    });
  }

  function wrong(b, byKey, then) {
    SOUND.snap(); missed = true; say.textContent = WRONG[wrongs++ % WRONG.length];
    var h = hole(); bits.emit(h[0], h[1] + 20, { count: 14, colors: ['#ffd23f', '#ffffff', '#b98717'], speed: 340, up: 120, size: 7, life: 1 });
    b.disabled = true;
    if (!M.reduce) {
      /* The key breaks in two: a copy keeps the top half, the original keeps the bottom. */
      var art = b.querySelector('.k-art'), top = art.cloneNode(true); top.classList.add('half'); b.appendChild(top);
      run.move(top, [{ clipPath: 'inset(0 0 58% 0)', transform: 'none' }, { clipPath: 'inset(0 0 58% 0)', transform: 'translate(46px, -50px) rotate(130deg)', offset: .35 }, { clipPath: 'inset(0 0 58% 0)', transform: 'translate(90px, 480px) rotate(420deg)', opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.4, 0, .8, .6)', fill: 'forwards' });
      run.move(art, [{ clipPath: 'inset(42% 0 0 0)', transform: 'none' }, { clipPath: 'inset(42% 0 0 0)', transform: 'translate(-34px, 480px) rotate(-200deg)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' });
    }
    then(620, function () { b.classList.add('is-gone'); busy = false; if (byKey) focusKey(); });
  }

  function right(b, byKey, then) {
    var was = now, lockEl = $('lock-' + was), h = hole(); if (!missed) firsts++;
    SOUND.open(); say.textContent = RIGHT[was]; b.classList.add('is-gone');
    bits.emit(h[0], h[1], { count: 34, colors: ['#ffd23f', '#ffffff', '#ff9fb9'], speed: 420, up: 160, size: 9, life: 1.3 });
    if (!M.reduce) {
      run.move(lockEl.querySelector('.shackle'), [{ transform: 'none' }, { transform: 'translateY(-15px) rotate(-16deg)' }], { duration: 170, easing: 'ease-out', fill: 'forwards' });
      run.move(lockEl.querySelector('.sway'), [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-6deg)', offset: .3 }, { transform: 'translate(-24px, 420px) rotate(-70deg)' }], { duration: 760, delay: 170, easing: 'cubic-bezier(.5, 0, .8, .5)', fill: 'forwards' });
      var parts = $('band-' + was).children;
      run.move(parts[0], [{ transform: 'none' }, { transform: 'translate(10px, -230px) rotate(28deg)', opacity: 0 }], { duration: 520, delay: 300, easing: 'ease-in', fill: 'forwards' });
      run.move(parts[1], [{ transform: 'none' }, { transform: 'translate(-12px, 230px) rotate(-24deg)', opacity: 0 }], { duration: 520, delay: 300, easing: 'ease-in', fill: 'forwards' });
    }
    then(was < 2 ? 960 : 820, function () {
      if (was < 2) {
        run.stop(); now++; locks(); hang(); busy = false;
        if (!M.reduce) { Array.prototype.forEach.call(keys.children, function (k, i) { run.move(k, [{ transform: 'translateY(60px) rotate(8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 70, easing: M.SPRING, fill: 'backwards' }); }); run.rest([$('ask')], 0); }
        if (byKey) focusKey();
      } else open();
    });
  }
  function focusKey() { var k = keys.querySelector('.key:not(:disabled)'); if (k) k.focus({ preventScroll: true }); }

  function open() {
    var h0 = scene.getBoundingClientRect();
    show(3, true); SOUND.box();
    $('e-score').textContent = SCORE[firsts]; $('e-score').hidden = false;
    $('score-status').textContent = '';
    var p = M.middle(scene), c = $('e-card').getBoundingClientRect();
    if (!M.reduce) {
      run.move(scene, [{ transform: 'translateY(' + (h0.top - scene.getBoundingClientRect().top) + 'px)' }, { transform: 'none' }], { duration: 620, easing: M.GLIDE });
      run.move($('lid'), [{ transform: 'none' }, { transform: 'translateY(10px) scaleY(.9)', offset: .2 }, {}], { duration: 620, easing: 'cubic-bezier(.3, 1.3, .5, 1)' });
      run.move($('e-card'), [{ transform: 'translateY(' + (p[1] - c.top - c.height / 2) + 'px) scale(.2) rotate(-14deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 160, easing: 'cubic-bezier(.2, 1.15, .3, 1)', fill: 'backwards' });
      bits.emit(p[0], p[1], { count: 90, colors: ['#ffd23f', '#ffffff', '#ff9fb9', '#ff7a5c'], speed: 820, up: 420, size: 13, life: 2 });
      if (air) { poured = true; air.burst(p[0], p[1]); run.later(700, function () { if (poured) air.pour(p[0], p[1]); }); }
    }
    $('e-card').focus({ preventScroll: true });
  }

  /* A key can be dragged to the lock or simply tapped. */
  var drag = null;
  keys.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.key'); if (!b || busy || b.disabled || e.button) return;
    drag = { b: b, x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var x = e.clientX - drag.x, y = e.clientY - drag.y;
    if (!drag.on && Math.hypot(x, y) < 7) return;
    if (!drag.on) { drag.on = true; drag.b.classList.add('is-held'); }
    drag.b.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
    $('lock-' + now).classList.toggle('is-near', near(drag.b));
  });
  function near(b) { var t = tip(b), h = hole(); return Math.hypot(t[0] - h[0], t[1] - h[1]) < 80; }
  var dropped = 0;
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; if (!d.on) return;
    dropped = Date.now(); d.b.classList.remove('is-held'); if (now < 3) $('lock-' + now).classList.remove('is-near');
    if (e.type === 'pointerup' && near(d.b)) { attempt(d.b, false); return; }
    var from = d.b.style.transform; d.b.style.transform = '';
    if (!M.reduce) run.move(d.b, [{ transform: from }, { transform: 'none' }], { duration: 380, easing: M.SPRING });
  }
  window.addEventListener('pointerup', drop); window.addEventListener('pointercancel', drop);
  keys.addEventListener('click', function (e) { var b = e.target.closest('.key'); if (b && Date.now() - dropped > 80) attempt(b, e.detail === 0); });

  $('btn-again').addEventListener('click', function () { start(); focusKey(); });
  $('btn-score').addEventListener('click', function () {
    var words = (state.f ? state.f + ', ' : '') + 'I opened your three locks. ' + SCORE[firsts];
    function done(ok) { $('score-status').textContent = ok ? 'Copied. Paste it in your chat.' : words; }
    if (L.canShare) L.share({ text: words }).then(function (ok) { if (!ok) L.copy(words).then(done); }); else L.copy(words).then(done);
  });
  /* The other person's turn: same page, names swapped, answers empty. */
  $('btn-back').addEventListener('click', function () {
    var to = state.f, from = state.to; history.pushState(null, '', location.pathname + location.search);
    $('f-to').value = to; $('f-from').value = from; [1, 2, 3].forEach(function (i) { $('f-a' + i).value = ''; });
    route(); document.querySelector('.fill-tabs button').click(); window.scrollTo(0, 0);
  });

  /* ---------- Maker ---------- */
  function radio(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function link() { return L.url(KEY, pack(state)); }
  function step() { return document.body.dataset.step || 'lock1'; }
  function preview() {
    var s = step(), n = { lock1: 0, lock2: 1, lock3: 2 }[s];
    if (s === 'inside') { show(3, true); $('e-score').hidden = true; } else { firsts = 0; show(n || 0); say.textContent = 'Try it. Drag a key to the lock, or tap one.'; }
  }
  function update() {
    var v = function (id) { return $(id).value; };
    state = normalize({ q: [1, 2, 3].map(function (i) { return [v('f-q' + i), v('f-a' + i), v('f-b' + i), v('f-c' + i)]; }), m: v('f-m'), to: v('f-to'), f: v('f-from'), c: radio('box') });
    var no = missing(state), url = no ? '' : link();
    $('btn-copy').disabled = !!no; $('link-out').value = url; $('btn-open').hidden = !!no; if (url) $('btn-open').href = url; else $('btn-open').removeAttribute('href');
    $('btn-share').hidden = !L.canShare || !!no; $('copy-status').textContent = '';
    if (no) { $('btn-need').textContent = no[1]; $('btn-need').dataset.goto = no[0]; }
    preview();
  }
  function maker() {
    var f = $('controls'); f.addEventListener('input', update); f.addEventListener('change', update);
    document.addEventListener('fill:step', function () { if (!isRecipient) preview(); });
    /* A ready-made question brings its two wrong keys along. */
    f.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ask]'); if (!b) return;
      var d = JSON.parse(b.dataset.ask), i = d[0]; $('f-q' + i).value = b.textContent; $('f-b' + i).value = d[1]; $('f-c' + i).value = d[2]; $('f-a' + i).value = '';
      update(); $('f-a' + i).focus();
    });
    $('link-out').addEventListener('focus', function () { this.select(); });
    $('btn-copy').addEventListener('click', function () { L.copy(link()).then(function (ok) { $('copy-status').textContent = ok ? 'Link copied. Paste it into a message.' : 'Could not copy. Select the link below and copy it by hand.'; if (!ok) $('link-out').select(); }); });
    $('btn-share').addEventListener('click', function () { L.share({ title: 'Three locks', text: 'I locked something up for you.', url: link() }); });
  }

  function route() {
    var d = L.read(KEY), s = d && normalize(d);
    if (s && missing(s)) d = s = null;
    isRecipient = !!s; document.body.classList.toggle('is-recipient', isRecipient); $('bad-link').hidden = d !== null;
    if (s) { state = s; document.title = 'Three locks, one box'; start(); window.scrollTo(0, 0); } else { document.title = title0; $('for').textContent = ''; update(); }
  }
  maker(); route();
  M.stage(stage, { shapes: ['heart', 'star'], colors: AIR[state.c], drift: [16, 28], max: [26, 48] }, function (layer) { air = layer; air.setColors(AIR[state.c]); });
  window.addEventListener('hashchange', route); window.addEventListener('popstate', route);
  window.__locks = { get now() { return now; }, get firsts() { return firsts; }, get busy() { return busy; } };
})();
