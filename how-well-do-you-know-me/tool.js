/* Three locks: a short quiz that guards a message.
   Maker view: three questions, three keys each, the words in the box, the link.
   Recipient view: opened from a link that carries it all in the address after "#k=". Nothing is uploaded. */
(function () {
  'use strict';
  var L = window.SurpriseLink, M = window.Motion;
  var KEY = 'k', MAX = { q: 70, a: 26, m: 140, n: 24 }, THEMES = ['sea', 'plum', 'sun'];
  var EXAMPLE = ['Oat milk latte', 'My charger', 'On the night bus'];
  var METAL = ['#e0ad4c', '#d9d6cf', '#d98a58'], THREAD = '<svg class="thread" viewBox="0 0 350 330" aria-hidden="true"><path d="M170 118C140 150 146 230 158 262S170 296 174 304M181 116C214 160 198 214 196 250S184 292 178 304"/></svg>';
  var WRONG = ['Snap. Not that one.', 'That key broke. Who told you that?', 'Nope. Try to look less surprised.', 'So close. Well, not really.'];
  var RIGHT = ['Click. One down.', 'Click. One more to go.', 'Click. That was the last one.'];
  var SCORE = ['None on the first try, and you still got in.', 'One of three on the first try.', 'Two of three on the first try.', 'Three out of three, first try.'];
  var KEY_ART = '<svg class="k-art" viewBox="0 0 44 88" aria-hidden="true"><path d="M19 4q3-3 6 0v46h-6z"/><path d="M25 8h10v7H25zM25 20h7v7h-7z"/><path fill-rule="evenodd" d="M22 46a20 20 0 1 1 0 40 20 20 0 0 1 0-40zm0 11a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"/></svg>';

  var $ = function (id) { return document.getElementById(id); };
  var stage = $('stage'), keys = $('keys'), say = $('say'), end = $('end'), scene = $('scene');
  var run = M.sequence(), bits = M.bits(stage), title0 = document.title;
  var state, isRecipient = false, now = 0, firsts = 0, missed = false, busy = false, wrongs = 0, turn = 0, sheets = [], hint = '', T = window.SurpriseTry, trying = false, went = false;

  /* The rendered scene. When its pictures cannot load, the plain drawing in the page takes over. */
  var here = document.currentScript.src.replace(/[^/]*$/, '') + 'art/';
  var S = window.LockScene(stage, scene, { base: here, reduce: M.reduce, eager: /^#k=/.test(location.hash), metal: METAL, ready: function () { stage.classList.add('is-ready'); stage.classList.remove('is-waiting'); melt(); if (hint) { say.textContent = hint; hint = ''; } }, more: turnSheets });
  /* The still chest lies on top until the real one is there, then it melts into it. */
  function melt() { var w = $('still'); if (!w || w.hidden) return; if (M.reduce || !stage.classList.contains('has-art')) { w.hidden = true; return; } w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 700); }
  function el(n, i) { return $((S.art ? '' : 's-') + n + '-' + i); }
  function turnSheets() { [0, 1, 2].forEach(function (i) { if (!sheets[i]) { sheets[i] = new Image(); sheets[i].onload = function () { sheets[i].ok = true; }; sheets[i].src = here + 'k' + i + '-turn.webp'; } }); }
  /* A point of the scene, in its own units, as page coordinates. */
  function spot(x, y) { var b = scene.getBoundingClientRect(), u = b.width / 4.9; return [b.left + b.width / 2 + x * u, b.top + (parseFloat(getComputedStyle(scene).getPropertyValue('--t')) - y) * u, u]; }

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

  /* ---------- Sound: recordings, fetched at the first touch; until they are here, short clicks made on the spot ---------- */
  var ctx = null, quiet = false, out = null, heard = null;
  function audio() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); if (!out) { out = ctx.createGain(); out.connect(ctx.destination); } return ctx; }
  function listen() {
    if (heard || quiet) return; heard = {};
    try {
      audio(); ['turn', 'open', 'drop', 'snap', 'box', 'glow'].forEach(function (n) {
        fetch('art/sound/' + n + '.mp3').then(function (r) { return r.ok ? r.arrayBuffer() : Promise.reject(); }).then(function (b) { return new Promise(function (y, x) { ctx.decodeAudioData(b, y, x); }); }).then(function (b) { heard[n] = b; }).catch(function () {});
      });
    } catch (e) { quiet = true; }
  }
  function clip(n, vol, at, rate) {
    if (quiet) return true; if (!heard || !heard[n]) return false;
    try { audio(); var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = heard[n]; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(out); s.start(ctx.currentTime + (at || 0)); return true; } catch (e) { return false; }
  }
  function tone(f, at, len, type, vol, to) {
    if (quiet) return;
    try {
      audio();
      var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + len);
    } catch (e) { quiet = true; }
  }
  var SOUND = {
    turn: function () { if (clip('turn', .8)) return; tone(1900, 0, .03, 'square', .05); tone(1300, .09, .04, 'square', .06); },
    open: function () { if (clip('open', .9, 0, [1, .94, 1.06][now] || 1)) return; tone(240, 0, .12, 'triangle', .3, 90); tone(880, .05, .3, 'sine', .12); tone(1320, .12, .4, 'sine', .1); },
    drop: function (k) { if (clip('drop', k === 1 ? .9 : .28, 0, k === 1 ? 1 : 1.12)) return; tone(210, 0, .13, 'triangle', .34 * k, 70); tone(1250, .005, .06, 'square', .035 * k); },
    snap: function () { if (clip('snap', .8)) return; tone(420, 0, .07, 'sawtooth', .14, 90); tone(150, .06, .16, 'triangle', .2, 60); },
    box: function () { if (clip('box', .8)) { clip('glow', .55, M.reduce ? .1 : .95); return; } [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, i * .09, .7, 'triangle', .13); }); }
  };
  $('btn-mute').addEventListener('click', function () { quiet = !quiet; if (out) out.gain.value = quiet ? 0 : 1; this.setAttribute('aria-pressed', String(quiet)); this.textContent = quiet ? 'Sound off' : 'Sound on'; });

  /* ---------- Drawing the state ---------- */
  function shown(i) { var k = state.q[i].slice(); if (!isRecipient) { k[0] = k[0] || 'Your question'; k[1] = k[1] || EXAMPLE[i]; k[2] = k[2] || 'A wrong key'; k[3] = k[3] || 'Another wrong key'; } return k; }
  function hang() {
    var k = shown(now);
    $('ask').textContent = k[0]; $('ask').classList.toggle('is-long', k[0].length > 38);
    $('nth').textContent = 'Lock ' + (now + 1) + ' of 3';
    keys.textContent = '';
    order(k, now).forEach(function (n, i) {
      var b = document.createElement('button'), tag = document.createElement('span');
      var peg = document.createElement('div'), hang = document.createElement('span');
      peg.className = 'peg'; peg.innerHTML = '<img class="hook" src="' + here + 'hook.webp" alt="">'; hang.className = 'hang';
      hang.innerHTML = THREAD + '<span class="k-art" style="--k0:url(' + here + 'k' + i + '.webp);--k1:url(' + here + 'k' + i + '-turn.webp)">' + KEY_ART + '</span>';
      b.type = 'button'; b.className = 'key key-' + i; b.appendChild(hang); b._i = i;
      tag.className = 'tag'; tag.textContent = k[n]; if (k[n].length > 15) tag.classList.add('is-long');
      hang.appendChild(tag); b._ok = n === 1; peg.appendChild(b); keys.appendChild(peg);
    });
    missed = false;
  }
  function locks() {
    for (var i = 0; i < 3; i++) {
      ['', 's-'].forEach(function (p) { $(p + 'lock-' + i).setAttribute('class', 'lock' + (i < now ? ' is-off' : i === now ? ' is-now' : '')); });
      $('s-band-' + i).setAttribute('class', 'band' + (i < now ? ' is-off' : ''));
    }
  }
  function card() {
    $('e-to').textContent = state.to ? 'For ' + state.to : ''; $('e-from').textContent = state.f;
    var m = state.m || 'Your words go here.'; $('e-msg').textContent = m; $('e-msg').classList.toggle('is-long', m.length > 60);
  }
  function show(n, open) {
    run.stop(); turn++; busy = false; now = open ? 3 : n; stage.dataset.theme = state.c; S.use(state.c);
    stage.classList.toggle('is-open', !!open); end.hidden = !open; $('e-score').hidden = !isRecipient; $('play').hidden = keys.hidden = say.hidden = !!open;
    locks(); S.set(now, open); card(); say.textContent = hint = ''; stage.classList.toggle('is-waiting', !S.ready);
    if (!open) hang();
  }
  function start() { firsts = 0; wrongs = 0; show(0); $('for').textContent = isRecipient ? (state.f ? state.f + ' locked something up for you' : 'Someone locked something up for you') : ''; tell('Pick the key with the right answer.'); }
  /* Until the box is there the keys stay out of sight, and so does the line that asks for one. */
  function tell(words) { if (S.ready) say.textContent = words; else hint = words; }

  /* ---------- Trying a key ---------- */
  function keyPic(b) { return b.querySelector('.k-art'); }
  function tip(b) { var r = keyPic(b).getBoundingClientRect(); return S.art ? [r.left + r.width / 2, r.top + r.height * .88] : [r.left + r.width / 2, r.top + 3]; }
  function hole() { return M.middle(el('hole', now)); }
  function at(b) { var m = /^translate\(([-\d.]+)px, ([-\d.]+)px\)/.exec(b.style.transform); return m ? [+m[1], +m[2]] : [0, 0]; }
  /* The key was filmed from 20 sides: 0 to 7 swing to the lock, 8 to 12 go in, 13 to 19 turn. */
  function face(a, f) { a.classList.toggle('is-turn', f > 0); a.style.backgroundPosition = f > 0 ? (f % 5) * 25 + '% ' + Math.floor(f / 5) * 100 / 3 + '%' : ''; }
  function faces(a, list, ms, mine) { list.forEach(function (f, i) { run.later(1 + ms * i / list.length, function () { if (mine === turn) face(a, f); }); }); }

  function attempt(b, byKey) {
    if (busy || b.disabled || now > 2 || !S.ready) return;
    busy = true; S.more(); listen(); var mine = turn, ok = b._ok, k = keyPic(b), a = at(b), film = S.art && !M.reduce && sheets[b._i] && sheets[b._i].ok, t = S.art ? M.middle(k) : tip(b), h = hole(), to = 'translate(' + (a[0] + h[0] - t[0]) + 'px, ' + (a[1] + h[1] - t[1]) + 'px)';
    function then(ms, f) { run.later(M.reduce ? 0 : ms, function () { if (mine === turn) f(); }); }
    b.classList.add('is-in');
    if (!M.reduce) run.move(b, [{ transform: b.style.transform || 'none' }, { transform: to }], { duration: film ? 460 : 380, easing: film ? 'cubic-bezier(.4, 0, .25, 1)' : 'cubic-bezier(.3, 1.15, .4, 1)', fill: 'forwards' });
    if (film) { faces(k, [1, 2, 3, 4, 5, 6, 7], 440, mine); then(470, function () { faces(k, [8, 9, 10, 11, 12], 130, mine); run.move(el('lock', now).querySelector('.sway'), [{ transform: 'none' }, { transform: 'rotate(1.6deg) scale(.985)', offset: .3 }, { transform: 'none' }], { duration: 300 }); }); }
    then(film ? 640 : 380, function () {
      SOUND.turn(); var sway = el('lock', now).querySelector('.sway');
      if (film) faces(k, ok ? [13, 14, 15, 16, 17, 18, 19] : [13, 14, 12, 14, 13, 15, 13, 15], ok ? 260 : 430, mine);
      else if (!M.reduce) run.move(k, ok ? [{ rotate: '0deg' }, { rotate: '90deg' }] : [{ rotate: '0deg' }, { rotate: '16deg' }, { rotate: '-12deg' }, { rotate: '18deg' }, { rotate: '-8deg' }, { rotate: '14deg' }], { duration: ok ? 300 : 420, easing: ok ? 'ease-in-out' : 'linear', fill: 'forwards' });
      if (!ok && !M.reduce) run.move(sway, [{ transform: 'none' }, { transform: 'rotate(7deg)' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(5deg)' }, { transform: 'none' }], { duration: 420 });
      then(ok ? 330 : 430, function () { (ok ? right : wrong)(b, byKey, then); });
    });
  }

  function wrong(b, byKey, then) {
    SOUND.snap(); missed = true; say.textContent = WRONG[wrongs++ % WRONG.length];
    var h = hole(); if (!S.art) bits.emit(h[0], h[1] + 20, { count: 14, colors: ['#ffd23f', '#ffffff', '#b98717'], speed: 340, up: 120, size: 7, life: 1 });
    b.disabled = true;
    if (S.art) {
      S.burst('metal', h);
      if (!M.reduce) {
        /* It breaks at the lock: the handle tumbles down, the end that was inside falls out after it. */
        var bow = keyPic(b), bit = bow.cloneNode(true), flat = !bow.classList.contains('is-turn'), u = bow.offsetHeight / 2.9, far = innerHeight - h[1] + 60;
        face(bit, 0); bit.classList.add('half'); b.querySelector('.hang').appendChild(bit);
        run.move(bow, [{ transform: 'none', clipPath: flat ? 'inset(0 0 44% 0)' : 'none' }, { transform: 'translate(' + u * .5 + 'px, ' + -u * .5 + 'px) rotate(70deg) scale(1.08)', offset: .22, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: 'translate(' + u * 1.3 + 'px, ' + far + 'px) rotate(330deg) scale(1.2)', clipPath: flat ? 'inset(0 0 44% 0)' : 'none' }], { duration: 900, fill: 'forwards' });
        run.move(bit, [{ transform: 'translate(0, ' + -u * .75 + 'px) scale(.8)', clipPath: 'polygon(30% 63%, 44% 60%, 48% 65%, 52% 59%, 70% 63%, 70% 100%, 30% 100%)', opacity: 0 }, { opacity: 1, offset: .18 }, { transform: 'translate(' + -u * .25 + 'px, ' + -u * .5 + 'px) rotate(-20deg) scale(.9)', offset: .25, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: 'translate(' + -u * .8 + 'px, ' + far + 'px) rotate(-260deg)', clipPath: 'polygon(30% 63%, 44% 60%, 48% 65%, 52% 59%, 70% 63%, 70% 100%, 30% 100%)', opacity: 1 }], { duration: 840, fill: 'both' });
      }
    } else if (!M.reduce) {
      /* The key breaks in two: a copy keeps the top half, the original keeps the bottom. */
      var art = b.querySelector('.k-art'), top = art.cloneNode(true); top.classList.add('half'); b.appendChild(top);
      run.move(top, [{ clipPath: 'inset(0 0 58% 0)', transform: 'none' }, { clipPath: 'inset(0 0 58% 0)', transform: 'translate(46px, -50px) rotate(130deg)', offset: .35 }, { clipPath: 'inset(0 0 58% 0)', transform: 'translate(90px, 480px) rotate(420deg)', opacity: 0 }], { duration: 850, easing: 'cubic-bezier(.4, 0, .8, .6)', fill: 'forwards' });
      run.move(art, [{ clipPath: 'inset(42% 0 0 0)', transform: 'none' }, { clipPath: 'inset(42% 0 0 0)', transform: 'translate(-34px, 480px) rotate(-200deg)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' });
    }
    then(S.art ? 860 : 620, function () { b.classList.add('is-gone'); busy = false; if (byKey) focusKey(); });
  }

  function right(b, byKey, then) {
    var was = now, lockEl = el('lock', was), h = hole(), long = 0; if (!missed) firsts++;
    SOUND.open(); say.textContent = RIGHT[was];
    if (S.art) {
      long = S.fall(was, function (k) { SOUND.drop(k); S.burst('dust', spot([-1.3, 0, 1.36][was], -1.62), k); if (k === 1) { run.move(scene, [{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 190 }); try { if (navigator.vibrate) navigator.vibrate(16); } catch (e) {} } });
      S.burst('metal', h, .4);
      if (long) { lockEl.classList.add('is-off'); run.move(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 110, fill: 'forwards' }); }
      else if (!M.reduce) { b.classList.add('is-gone'); run.move(lockEl.querySelector('.sway'), [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(-6deg)', offset: .3 }, { transform: 'translate(-24px, 260px) rotate(-70deg)', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.5, 0, .8, .5)', fill: 'forwards' }); }
    } else b.classList.add('is-gone');
    if (!S.art) bits.emit(h[0], h[1], { count: 34, colors: ['#ffd23f', '#ffffff', '#ff9fb9'], speed: 420, up: 160, size: 9, life: 1.3 });
    if (!M.reduce && !S.art) {
      run.move(lockEl.querySelector('.shackle'), [{ transform: 'none' }, { transform: 'translateY(-15px) rotate(-16deg)' }], { duration: 170, easing: 'ease-out', fill: 'forwards' });
      run.move(lockEl.querySelector('.sway'), [{ transform: 'none' }, { transform: 'translateY(-16px) rotate(-6deg)', offset: .3 }, { transform: 'translate(-24px, 420px) rotate(-70deg)' }], { duration: 760, delay: 170, easing: 'cubic-bezier(.5, 0, .8, .5)', fill: 'forwards' });
      var parts = $('s-band-' + was).children;
      run.move(parts[0], [{ transform: 'none' }, { transform: 'translate(10px, -230px) rotate(28deg)', opacity: 0 }], { duration: 520, delay: 300, easing: 'ease-in', fill: 'forwards' });
      run.move(parts[1], [{ transform: 'none' }, { transform: 'translate(-12px, 230px) rotate(-24deg)', opacity: 0 }], { duration: 520, delay: 300, easing: 'ease-in', fill: 'forwards' });
    }
    then(long || (was < 2 ? 960 : 820), function () {
      if (was < 2) {
        run.stop(); now++; locks(); S.set(now); hang(); busy = false;
        if (trying && !went) { T.done(); return; } /* one lock is enough to see what it is */
        if (!M.reduce) { keys.querySelectorAll('.key').forEach(function (k, i) { run.move(k, [{ transform: 'translateY(-26px) rotate(9deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: i * 80, easing: M.SPRING, fill: 'backwards' }); }); run.rest([$('ask')], 0); }
        if (byKey) focusKey();
      } else open();
    });
  }
  function focusKey() { var k = keys.querySelector('.key:not(:disabled)'); if (k) k.focus({ preventScroll: true }); }

  function open() {
    var was = scene.getBoundingClientRect(), p0 = spot(0, 0), art_ = S.art;
    show(3, true); SOUND.box();
    $('e-score').textContent = SCORE[firsts]; $('e-score').hidden = false;
    $('score-status').textContent = '';
    if (!M.reduce) {
      var long = art_ ? S.lift() : 0, wait = long ? 1250 : 160, p1 = spot(0, 0), p = art_ ? spot(0, .75) : M.middle(scene), c = $('e-card').getBoundingClientRect(), mine = turn;
      if (art_) {
        /* The camera eases back while the lid creaks; then the light comes, and the card rises out of it. */
        scene.style.transformOrigin = '50% ' + (p1[1] - scene.getBoundingClientRect().top) + 'px';
        run.move(scene, [{ transform: 'translate(' + (p0[0] - p1[0]) + 'px, ' + (p0[1] - p1[1]) + 'px) scale(' + p0[2] / p1[2] + ')' }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.5, 0, .15, 1)' });
        run.move(scene.querySelector('.glow'), [{ opacity: 0 }, { opacity: 0, offset: .12 }, { opacity: .35, offset: .38 }, { opacity: 1, offset: .75 }, { opacity: .8 }], { duration: long || 900, fill: 'backwards' });
        [.7, 1, 1.4, 1.8, 2.3, 3, 4.2, 5.6, 7.2].forEach(function (k, i) { run.later(long ? k * 1000 : k * 600, function () { if (mine === turn) S.burst('gold', spot(0, .85), i < 4 ? 1 : .35); }); });
      } else {
        run.move(scene, [{ transform: 'translateY(' + (was.top - scene.getBoundingClientRect().top) + 'px)' }, { transform: 'none' }], { duration: 620, easing: M.GLIDE });
        run.move($('s-lid'), [{ transform: 'none' }, { transform: 'translateY(10px) scaleY(.9)', offset: .2 }, {}], { duration: 620, easing: 'cubic-bezier(.3, 1.3, .5, 1)' });
        bits.emit(p[0], p[1], { count: 90, colors: ['#ffd23f', '#ffffff', '#ff9fb9', '#ff7a5c'], speed: 820, up: 420, size: 13, life: 2 });
      }
      run.move($('e-card'), [{ transform: 'translateY(' + (p[1] - c.top - c.height / 2) + 'px) scale(.16, .1)', opacity: 0, filter: 'brightness(2.4)' }, { opacity: 1, offset: .22 }, { transform: 'translateY(' + (p[1] - c.top - c.height / 2) * .35 + 'px) scale(.62)', filter: 'brightness(1.5)', offset: .55 }, { transform: 'none', opacity: 1, filter: 'none' }], { duration: long ? 1250 : 900, delay: wait, easing: 'cubic-bezier(.25, .7, .25, 1)', fill: 'backwards' });
      if (art_) [$('e-score'), document.querySelector('.e-btns')].forEach(function (e, i) { run.move(e, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: wait + (long ? 1050 : 500) + i * 110, easing: M.GLIDE, fill: 'backwards' }); });
    }
    $('e-card').focus({ preventScroll: true });
    if (trying) { var now_ = turn; setTimeout(function () { if (trying && now_ === turn) T.done(true); }, M.reduce ? 900 : 4400); }
  }

  /* A key can be dragged to the lock or simply tapped. */
  var drag = null;
  keys.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('.key'); if (!b || busy || b.disabled || e.button) return; S.more(); listen();
    drag = { b: b, h: b.querySelector('.hang'), lx: e.clientX, r: 0, x: e.clientX, y: e.clientY, id: e.pointerId, on: false };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var x = e.clientX - drag.x, y = e.clientY - drag.y;
    if (!drag.on && Math.hypot(x, y) < 7) return;
    if (!drag.on) { drag.on = true; drag.b.classList.add('is-held'); }
    drag.b.style.transform = 'translate(' + x + 'px, ' + y + 'px)';
    /* It swings behind the hand. */
    drag.r += (Math.max(-24, Math.min(24, (drag.lx - e.clientX) * 2.2)) - drag.r) * .35; drag.lx = e.clientX; if (!M.reduce) drag.h.style.rotate = drag.r.toFixed(1) + 'deg';
    el('lock', now).classList.toggle('is-near', near(drag.b));
  });
  function near(b) { var h = hole(); return [tip(b), M.middle(keyPic(b))].some(function (t) { return Math.hypot(t[0] - h[0], t[1] - h[1]) < (S.art ? 66 : 80); }); }
  var dropped = 0;
  function drop(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null; if (!d.on) return;
    dropped = Date.now(); d.b.classList.remove('is-held'); d.h.style.rotate = ''; if (now < 3) el('lock', now).classList.remove('is-near');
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

  /* ---------- Try it first: the first lock, with the question that is in the form now ---------- */
  document.addEventListener('try:start', function () { trying = true; went = false; firsts = wrongs = 0; listen(); S.more(); show(0); tell('One key is right. The other two snap.'); });
  document.addEventListener('try:more', function () {
    went = true; say.textContent = 'Two locks to go.';
    if (!M.reduce) keys.querySelectorAll('.key').forEach(function (k, i) { run.move(k, [{ transform: 'translateY(-26px) rotate(9deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 460, delay: i * 80, easing: M.SPRING, fill: 'backwards' }); });
    focusKey();
  });
  document.addEventListener('try:stop', function () { trying = went = false; if (!isRecipient) preview(); });

  /* ---------- Maker ---------- */
  function radio(n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; }
  function link() { return L.url(KEY, pack(state)); }
  function step() { return document.body.dataset.step || 'lock1'; }
  function preview() {
    if (trying) { T.stop(); return; }
    var s = step(), n = { lock1: 0, lock2: 1, lock3: 2 }[s];
    if (s === 'inside') { show(3, true); $('e-score').hidden = true; } else { firsts = 0; show(n || 0); tell('Try it. Drag a key to the lock, or tap one.'); }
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
    /* Until something is written the button to try it hangs where the keys will be. */
    function typed() { document.body.classList.add('is-typed'); }
    var f = $('controls'); f.addEventListener('input', typed); f.addEventListener('change', typed); f.addEventListener('input', update); f.addEventListener('change', update);
    document.addEventListener('fill:step', function () { if (!isRecipient) preview(); });
    /* A ready-made question brings its two wrong keys along. */
    f.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ask]'); if (!b) return;
      var d = JSON.parse(b.dataset.ask), i = d[0]; $('f-q' + i).value = b.textContent; $('f-b' + i).value = d[1]; $('f-c' + i).value = d[2]; $('f-a' + i).value = '';
      typed(); update(); $('f-a' + i).focus();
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
  window.addEventListener('hashchange', route); window.addEventListener('popstate', route);
  window.__locks = { get trying() { return trying; }, get heard() { return heard ? Object.keys(heard).length : 0; }, get now() { return now; }, get firsts() { return firsts; }, get busy() { return busy; }, scene: S };
})();
