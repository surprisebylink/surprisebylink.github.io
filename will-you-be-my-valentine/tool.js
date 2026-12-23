/* Will You Be My Valentine? link maker.
   Two views on one page:
   - maker view: a form, a live preview and the link to copy
   - recipient view: opened from a link that carries the card in the address after "#v="
   Nothing is uploaded. */
(function () {
  'use strict';

  var L = window.SurpriseLink;
  var KEY = 'v';
  var LIMITS = { to: 24, from: 24, q: 80, yes: 140, plan: 80 };
  var THEMES = ['rose', 'berry', 'peach', 'night'];
  var NO_MODES = ['run', 'shrink', 'plain'];
  /* Every word the script writes. A page in another language sets window.CARD_TEXT before this file loads. "@" stands for a name. */
  var studioCopy = document.body.classList.contains('studio');
  var T = Object.assign({
    q: 'Will you be my Valentine?',
    run: ['No', 'Are you sure?', 'Really sure?', 'Think again', 'Last chance', 'Almost had it', 'Okay, I will hold still'],
    shrink: ['No', 'Are you sure?', 'Really sure?', 'Pretty please?', 'Final answer?'],
    hintRun: 'The No button jumps away for the first few tries, then holds still.',
    hintShrink: 'Each tap on No makes the Yes button bigger. The fifth tap counts as a real no.',
    hintPlain: 'No tricks. One tap on No is a no.',
    forName: 'For @', forYou: 'For you', open: 'Open the envelope', openFor: 'Open the envelope for @', from: 'From @',
    yay: 'Yay!', yayName: 'Yay, @!', made: 'You just made someone\u2019s day.', madeName: 'You just made @\u2019s day.',
    tell: 'Tell them', tellName: 'Tell @', tellNote: 'This page does not send your answer. Tap the button to message it yourself.',
    stopped: 'The No button has stopped running. It works now.', oneMore: 'One more tap on No and it counts.',
    said: 'I said YES! \uD83D\uDC98', saidPlan: 'I said YES! \uD83D\uDC98 @ Sounds perfect.',
    told: 'Copied: \u201C@\u201D. Paste it in a message.', toldName: 'Copied: \u201C@\u201D. Paste it in a message to #.', toldBad: 'Could not copy. Send a message that says: @',
    copied: 'Link copied. Paste it into a message.', copyBad: studioCopy ? 'Could not copy. Select this link and copy it by hand.' : 'Could not copy. Select the link above and copy it by hand.',
    title: 'A question for you', share: 'I have a question for you.'
  }, window.CARD_TEXT);
  var say = function (line, name) { return line.split('@').join(name); };
  var DEFAULT_Q = T.q;
  var RUN_LIMIT = 6;      // dodges before the No button holds still
  var SHRINK_LIMIT = 4;   // taps on No that grow Yes; the next tap is a real no

  var RUN_LINES = T.run;
  var SHRINK_LINES = T.shrink;
  var NO_HINTS = { run: T.hintRun, shrink: T.hintShrink, plain: T.hintPlain };

  var $ = function (id) { return document.getElementById(id); };
  var card = $('card');
  var panes = { env: $('pane-env'), ask: $('pane-ask'), yes: $('pane-yes'), no: $('pane-no') };
  var yesBtn = $('v-yes');
  var noBtn = $('v-no');
  var hint = $('v-hint');
  var slot = $('no-slot');
  var env = $('env-open');
  var wipe = $('wipe');
  var hearts = null;      // the 3D layer, once it has loaded
  var timers = [];
  var moves = [];
  var SPRING = 'cubic-bezier(.2, 1.35, .35, 1)';
  var GLIDE = 'cubic-bezier(.16, 1, .3, 1)';
  var TONES = {
    rose: ['#e2203c', '#ff5269', '#ffb8c4', '#b30f2b', '#ffe3e6'],
    berry: ['#a11f6b', '#d9468f', '#ffb3d9', '#5e0d3b', '#ffe0f0'],
    peach: ['#ff7a45', '#ffb08c', '#e2491a', '#ffe2d3', '#ff9468'],
    night: ['#4a42c8', '#7d78f0', '#ff6f9f', '#2f2a86', '#dcdbff']
  };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var state = normalize({});
  var isRecipient = false;
  var tries = 0;

  /* Pages with <body class="studio"> are edited on the letter itself: the maker sees one part of the surprise at a time. */
  var studio = document.body.classList.contains('studio');
  var scene = 'ask';
  function making() { return studio && !isRecipient; }
  function edit(on) {
    if (!studio) return;
    document.body.classList.toggle('is-editing', on && !isRecipient);
    if (on) fit();
  }
  /* Text boxes on the letter grow with the words. */
  function fit() {
    if (!making()) return;
    ['f-yes'].forEach(function (id) {
      var el = $(id);
      el.style.height = 'auto';
      if (el.scrollHeight) el.style.height = el.scrollHeight + 'px';
    });
  }
  function mood() {
    if (!hearts) return;
    if (making() && scene === 'env') hearts.rest();
    else hearts.drift();
  }
  /* While the maker is open, the hearts keep to the letter's side of the page, clear of the words. */
  function area() {
    var w = card.clientWidth, h = card.clientHeight;
    if (!making()) return null;
    var c = card.getBoundingClientRect(), i = document.querySelector('.intro').getBoundingClientRect();
    if (window.innerWidth <= 900) return [0, i.bottom - c.top - 6, w, h];
    return [i.right - c.left, 66, w, h];
  }
  function go(name) { scene = name; resetCard(); edit(true); mood(); }

  /* ---------- data ---------- */

  function normalize(raw) {
    raw = raw || {};
    var s = {
      to: L.clean(raw.to, LIMITS.to),
      from: L.clean(raw.from, LIMITS.from),
      q: L.clean(raw.q, LIMITS.q) || DEFAULT_Q,
      yes: L.clean(raw.yes, LIMITS.yes),
      plan: L.clean(raw.plan, LIMITS.plan),
      theme: THEMES.indexOf(raw.theme) >= 0 ? raw.theme : THEMES[0],
      no: NO_MODES.indexOf(raw.no) >= 0 ? raw.no : NO_MODES[0]
    };
    return s;
  }

  /* Only what differs from the defaults goes into the link, to keep it short. */
  function pack(s) {
    var out = {};
    if (s.to) out.to = s.to;
    if (s.from) out.from = s.from;
    if (s.q !== DEFAULT_Q) out.q = s.q;
    if (s.yes) out.yes = s.yes;
    if (s.plan) out.plan = s.plan;
    if (s.theme !== THEMES[0]) out.theme = s.theme;
    if (s.no !== NO_MODES[0]) out.no = s.no;
    return out;
  }

  /* ---------- card ---------- */

  function show(name) {
    Object.keys(panes).forEach(function (k) { panes[k].hidden = k !== name; });
    card.classList.toggle('is-yes', name === 'yes');
    if (studio) {
      document.body.dataset.scene = name;
    }
  }

  /* Every timer and animation goes through these two, so a reset can stop them all. */
  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

  function move(el, frames, opts) {
    var a = el.animate(frames, opts);
    moves.push(a);
    return a;
  }

  function stopAll() {
    timers.forEach(clearTimeout);
    moves.forEach(function (a) { a.cancel(); });
    timers = [];
    moves = [];
  }

  function middle(el) {
    var b = el.getBoundingClientRect();
    return [b.left + b.width / 2, b.top + b.height / 2];
  }

  /* Letters are separate boxes for the entrance. Screen readers get the plain sentence. */
  function setLine(el, text) {
    el.textContent = '';
    var plain = document.createElement('span');
    plain.className = 'sr';
    plain.textContent = text;
    el.appendChild(plain);
    var line = document.createElement('span');
    line.setAttribute('aria-hidden', 'true');
    text.split(' ').forEach(function (word, i) {
      if (i) line.appendChild(document.createTextNode(' '));
      var w = document.createElement('span');
      w.className = 'word';
      Array.from(word).forEach(function (ch) {
        var s = document.createElement('span');
        s.textContent = ch;
        w.appendChild(s);
      });
      line.appendChild(w);
    });
    el.appendChild(line);
  }

  function playLine(el, delay) {
    var chars = el.querySelectorAll('.word > span');
    var gap = Math.min(34, 700 / chars.length);
    chars.forEach(function (s, i) {
      move(s, [
        { transform: 'translateY(.9em) rotate(14deg) scale(.6)', opacity: 0 },
        { opacity: 1, offset: .35 },
        { transform: 'none', opacity: 1 }
      ], { duration: 620, delay: delay + i * gap, easing: SPRING, fill: 'backwards' });
    });
    return delay + chars.length * gap;
  }

  function playRest(els, delay) {
    els.forEach(function (el, i) {
      if (el.hidden || !el.textContent) return;
      move(el, [{ transform: 'translateY(18px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
        { duration: 500, delay: delay + i * 80, easing: GLIDE, fill: 'backwards' });
    });
  }

  function effectiveNoMode() {
    return state.no === 'run' && reduceMotion ? 'plain' : state.no;
  }

  /* Seal pops off, flap turns, letter rises, then that same letter grows into the question. */
  function openEnvelope() {
    if (env.classList.contains('is-open')) return;
    env.classList.add('is-open');
    env.style.transform = '';
    edit(false);
    if (making()) scene = 'ask';
    if (reduceMotion) { show('ask'); edit(true); $('v-q').focus({ preventScroll: true }); return; }

    var q = function (s) { return env.querySelector(s); };
    var letter = q('.env-letter');
    var flap = q('.env-flap');
    var hold = { fill: 'forwards' };
    var o = function (duration, delay, easing) { return Object.assign({ duration: duration, delay: delay, easing: easing }, hold); };

    move(env, [{ transform: 'scale(1)' }, { transform: 'scale(.95)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
    /* The seal squashes, then pops off toward the viewer. */
    move(q('.seal'), [
      { transform: 'none', opacity: 1 },
      { transform: 'scale(1.12, .82)', opacity: 1, offset: .22, easing: 'cubic-bezier(.2, .8, .4, 1)' },
      { transform: 'translateY(-150%) scale(1.9) rotate(-24deg)', opacity: 1, offset: .7 },
      { transform: 'translateY(-190%) scale(2.6) rotate(-38deg)', opacity: 0 }
    ], o(620, 0, 'linear'));
    move(q('.env-seal'), [{ translate: '0 0 90px' }, { translate: '0 0 240px' }], o(260, 60, 'ease-out')); // clear of the turning flap
    move(flap, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], o(520, 200, 'cubic-bezier(.5, 0, .2, 1)'));
    later(430, function () { flap.style.zIndex = 0; });
    move(letter, [{ transform: 'none' }, { transform: making() ? 'translateY(-64%)' : 'translateY(-94%)' }], o(680, 520, 'cubic-bezier(.3, 0, .2, 1)'));
    move($('env-cta'), [{ opacity: 1 }, { opacity: 0 }], o(200, 0, 'linear'));
    later(560, function () {
      var b = env.getBoundingClientRect();
      if (hearts) hearts.burst(b.left + b.width / 2, b.top + b.height * .1);
    });

    later(1140, function () {
      var from = letter.getBoundingClientRect();
      panes.ask.hidden = false;
      var sheet = panes.ask.querySelector('.sheet');
      var to = sheet.getBoundingClientRect();
      letter.style.visibility = 'hidden';
      move(sheet, [
        { transform: 'translate(' + (from.left - to.left) + 'px,' + (from.top - to.top) + 'px) scale(' + from.width / to.width + ',' + from.height / to.height + ')' },
        { transform: 'none' }
      ], { duration: 760, easing: 'cubic-bezier(.3, 1.2, .3, 1)' });
      move(env, [{ transform: 'none' }, { transform: 'translateY(110vh) rotate(9deg)' }], o(620, 0, 'cubic-bezier(.5, 0, .9, .5)'));
      var end = playLine($('v-q'), 260);
      playRest([$('v-to')], 200);
      playRest([$('v-from'), $('v-btns')], end + 60);
      $('v-q').focus({ preventScroll: true });
      later(640, function () { panes.env.hidden = true; });
      if (making()) { later(300, function () { show('ask'); panes.env.hidden = false; }); later(end + 700, function () { edit(true); }); }
    });
  }

  /* The answer spreads out from the Yes button and becomes the new background. */
  function sayYes() {
    edit(false);
    if (making()) scene = 'yes';
    if (reduceMotion) { show('yes'); edit(true); $('v-yes-title').focus(); return; }
    var at = middle(yesBtn);
    var box = card.getBoundingClientRect();
    var x = at[0] - box.left;
    var y = at[1] - box.top;
    var far = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
    move(wipe, [
      { clipPath: 'circle(28px at ' + x + 'px ' + y + 'px)', visibility: 'visible' },
      { clipPath: 'circle(' + Math.ceil(far) + 'px at ' + x + 'px ' + y + 'px)', visibility: 'visible' }
    ], { duration: 620, easing: 'cubic-bezier(.6, 0, .2, 1)', fill: 'forwards' });
    later(620, function () {
      show('yes');
      moves.forEach(function (a) { if (a.effect && a.effect.target === wipe) a.cancel(); });
      if (hearts) hearts.pour(at[0], at[1]); else celebrate();
      move(panes.yes.querySelector('.sheet'), [{ transform: 'translateY(60%) rotate(5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 720, easing: 'cubic-bezier(.2, 1.25, .35, 1)' });
      var end = playLine($('v-yes-title'), 200);
      playRest([$('v-yes-msg'), $('v-plan'), $('v-tell'), $('v-tell-note')], end);
      $('v-yes-title').focus({ preventScroll: true });
      if (making()) later(end + 900, function () { edit(true); });
    });
  }

  function resetCard() {
    stopAll();
    env.classList.remove('is-open');
    env.style.transform = '';
    env.querySelector('.env-flap').style.zIndex = '';
    env.querySelector('.env-letter').style.visibility = '';
    slot.style.width = slot.style.height = '';
    yesBtn.style.marginRight = '';
    tries = 0;
    noBtn.classList.remove('is-loose');
    noBtn.style.left = '';
    noBtn.style.top = '';
    noBtn.style.transform = '';
    noBtn.textContent = RUN_LINES[0];
    yesBtn.style.removeProperty('--grow');
    hint.textContent = '';
    $('v-hearts').textContent = '';
    show(making() ? scene : 'ask');
  }

  function renderCard() {
    THEMES.forEach(function (t) { card.classList.toggle('theme-' + t, t === state.theme); });
    if (studio) document.body.dataset.theme = state.theme;
    $('v-to').textContent = state.to ? state.to + ',' : '';
    setLine($('v-q'), state.q);
    $('v-q').classList.toggle('is-long', state.q.length > 34);
    $('env-name').textContent = state.to ? say(T.forName, state.to) : T.forYou;
    env.setAttribute('aria-label', state.to ? say(T.openFor, state.to) : T.open);
    $('v-from').textContent = state.from ? say(T.from, state.from) : '';

    setLine($('v-yes-title'), state.to ? say(T.yayName, state.to) : T.yay);
    if (hearts) hearts.setColors(TONES[state.theme]);
    $('v-yes-msg').textContent = state.yes || (state.from ? say(T.madeName, state.from) : T.made);
    if (studio) {
      $('f-yes').placeholder = state.from ? say(T.madeName, state.from) : T.made;
    }
    $('v-plan').textContent = state.plan;
    $('v-plan').hidden = !state.plan;
    $('v-tell').textContent = state.from ? say(T.tellName, state.from) : T.tell;
  }

  function moveNoButton() {
    var cardBox = card.getBoundingClientRect();
    var room = making() ? panes.ask.getBoundingClientRect() : cardBox;
    var dx = room.left - cardBox.left, dy = room.top - cardBox.top;
    var w = noBtn.offsetWidth;
    var h = noBtn.offsetHeight;
    var pad = 12;
    var maxX = Math.max(pad, room.width - w - pad);
    var maxY = Math.max(pad, room.height - h - pad - (isRecipient ? 56 : 0)); // stay clear of the link at the bottom
    var yesBox = yesBtn.getBoundingClientRect();
    var cur = noBtn.getBoundingClientRect();
    var best = null;

    for (var i = 0; i < 24; i++) {
      var x = dx + pad + Math.random() * (maxX - pad);
      var y = dy + pad + Math.random() * (maxY - pad);
      var ax = cardBox.left + x;
      var ay = cardBox.top + y;
      var hitsYes = ax < yesBox.right + 10 && ax + w > yesBox.left - 10 && ay < yesBox.bottom + 10 && ay + h > yesBox.top - 10;
      var far = Math.abs(ax - cur.left) + Math.abs(ay - cur.top) > 90;
      if (!hitsYes && far) { best = [x, y]; break; }
      if (!hitsYes && !best) best = [x, y];
    }
    if (!best) best = [dx + pad, dy + pad];

    noBtn.classList.add('is-loose');
    noBtn.style.left = Math.round(best[0]) + 'px';
    noBtn.style.top = Math.round(best[1]) + 'px';
    if (hearts) hearts.poke(cardBox.left + best[0] + w / 2, cardBox.top + best[1] + h / 2, 7);
  }

  function dodge() {
    if (!tries) {
      /* Keep the gap the button leaves, so Yes does not slide under the pointer. */
      slot.style.width = noBtn.offsetWidth + 'px';
      slot.style.height = noBtn.offsetHeight + 'px';
    }
    tries++;
    noBtn.textContent = RUN_LINES[Math.min(tries, RUN_LINES.length - 1)];
    /* Write the hint first: it can move Yes, and the No button must land clear of it. */
    if (tries >= RUN_LIMIT) hint.textContent = T.stopped;
    moveNoButton();
  }

  function canDodge() {
    return effectiveNoMode() === 'run' && tries < RUN_LIMIT && !panes.ask.hidden;
  }

  /* Mouse: jump away when the pointer arrives. Touch: jump away on the first contact. */
  noBtn.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse' && canDodge()) dodge();
  });
  noBtn.addEventListener('pointerdown', function (e) {
    delete noBtn.dataset.skipClick;
    if (e.pointerType !== 'mouse' && canDodge()) {
      e.preventDefault();
      /* The tap that made the button jump must not also count as a click on it. */
      noBtn.dataset.skipClick = '1';
      setTimeout(function () { delete noBtn.dataset.skipClick; }, 500);
      dodge();
    }
  });

  noBtn.addEventListener('click', function (e) {
    if (noBtn.dataset.skipClick) { delete noBtn.dataset.skipClick; return; }
    var mode = effectiveNoMode();
    var fromKeyboard = e.detail === 0;

    /* A keyboard or switch user can always answer no directly. */
    if (mode === 'run' && !fromKeyboard && canDodge()) { dodge(); return; }

    if (mode === 'shrink' && !fromKeyboard && tries < SHRINK_LIMIT) {
      tries++;
      yesBtn.style.setProperty('--grow', String(1 + tries * 0.18));
      yesBtn.style.marginRight = Math.round(yesBtn.offsetWidth * tries * 0.18) + 'px';
      noBtn.style.transform = 'scale(' + (1 - tries * 0.1) + ')';
      noBtn.textContent = SHRINK_LINES[Math.min(tries, SHRINK_LINES.length - 1)];
      if (hearts) hearts.poke.apply(null, middle(yesBtn).concat(4 + tries * 2));
      if (tries >= SHRINK_LIMIT) hint.textContent = T.oneMore;
      return;
    }

    show('no');
    if (hearts) hearts.leave();
    $('v-no-title').focus();
  });

  yesBtn.addEventListener('click', function () {
    if (!wipe.getAnimations || wipe.getAnimations().length) return;
    $('v-tell-note').textContent = T.tellNote;
    sayYes();
  });

  $('v-back').addEventListener('click', function () {
    scene = 'ask';
    resetCard();
    if (hearts) hearts.drift();
    yesBtn.focus();
  });

  env.addEventListener('click', openEnvelope);

  $('btn-replay').addEventListener('click', function () {
    scene = 'env';
    resetCard();
    show('env');
    if (hearts) hearts.rest();
  });

  /* The envelope leans toward the pointer. */
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    panes.env.addEventListener('pointermove', function (e) {
      if (env.classList.contains('is-open')) return;
      var m = middle(env);
      env.style.transform = 'rotateY(' + ((e.clientX - m[0]) / 22).toFixed(2) + 'deg) rotateX(' + ((m[1] - e.clientY) / 18).toFixed(2) + 'deg)';
    });
    panes.env.addEventListener('pointerleave', function () { env.style.transform = ''; });
  }

  /* The 3D layer is extra: the page works the same without it. */
  function loadHearts() {
    window.Motion.stage(card, studio ? { shapes: ['heart'], colors: TONES[state.theme], drift: [18, 34], max: [48, 84], size: 1.15, area: area } : { shapes: ['heart'], colors: TONES[state.theme] }, function (layer) {
      hearts = layer;
      hearts.setColors(TONES[state.theme]);
      if (making()) mood();
      else if (!panes.yes.hidden) hearts.pour.apply(null, middle(card));
      else if (!panes.ask.hidden) hearts.drift();
    });
  }

  $('v-tell').addEventListener('click', function () {
    var text = state.plan ? say(T.saidPlan, state.plan) : T.said;
    var note = $('v-tell-note');
    L.share({ text: text }).then(function (shared) {
      if (shared) return;
      return L.copy(text).then(function (ok) {
        note.textContent = ok
          ? (state.from ? T.toldName.split('#').join(state.from) : T.told).split('@').join(text)
          : say(T.toldBad, text);
      });
    });
  });

  function celebrate() {
    if (reduceMotion) return;
    var box = $('v-hearts');
    box.textContent = '';
    for (var i = 0; i < 26; i++) {
      var s = document.createElement('span');
      s.textContent = '\u2665';
      s.style.left = Math.round(Math.random() * 94) + '%';
      s.style.setProperty('--size', Math.round(14 + Math.random() * 26) + 'px');
      s.style.setProperty('--dur', (2.4 + Math.random() * 2).toFixed(2) + 's');
      s.style.setProperty('--delay', (Math.random() * 1.2).toFixed(2) + 's');
      s.style.setProperty('--drift', Math.round(-50 + Math.random() * 100) + 'px');
      s.style.setProperty('--spin', Math.round(-60 + Math.random() * 120) + 'deg');
      box.appendChild(s);
    }
    setTimeout(function () { box.textContent = ''; }, 6000);
  }

  /* ---------- maker view ---------- */

  function radio(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function readForm() {
    state = normalize({
      to: $('f-to').value,
      from: $('f-from').value,
      q: $('f-q').value,
      yes: $('f-yes').value,
      plan: $('f-plan').value,
      theme: radio('theme'),
      no: radio('no')
    });
  }

  function currentLink() { return L.url(KEY, pack(state)); }

  function updateMaker() {
    readForm();
    renderCard();
    resetCard();
    edit(true);
    if (making()) mood(); else if (hearts) hearts.drift();
    var link = currentLink();
    $('link-out').value = link;
    $('btn-open').href = link;
    $('no-hint').textContent = NO_HINTS[state.no];
    $('copy-status').textContent = '';
  }

  function initMaker() {
    var form = $('controls');
    form.addEventListener('input', updateMaker);
    form.addEventListener('change', updateMaker);
    if (studio) {
      document.addEventListener('fill:step', function (e) { go(e.detail.scene); });
      window.addEventListener('resize', fit);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    }

    $('link-out').addEventListener('focus', function () { this.select(); });

    $('btn-copy').addEventListener('click', function () {
      L.copy(currentLink()).then(function (ok) {
        if (ok && hearts) hearts.poke.apply(null, middle(card).concat(14));
        $('copy-status').textContent = ok ? T.copied : T.copyBad;
        if (!ok) $('link-out').select();
      });
    });

    if (L.canShare) {
      $('btn-share').hidden = false;
      $('btn-share').addEventListener('click', function () {
        L.share({ title: T.title, text: T.share, url: currentLink() });
      });
    }

    $('btn-reset').addEventListener('click', function () {
      resetCard();
      if (hearts) hearts.drift();
    });

    $('ideas').addEventListener('click', function (e) {
      if (e.target.tagName !== 'BUTTON') return;
      $('f-q').value = e.target.textContent;
      scene = 'ask';
      updateMaker();
    });
  }

  /* ---------- which view? ---------- */

  function route() {
    var data = L.read(KEY);
    isRecipient = !!data;
    document.body.classList.toggle('is-recipient', isRecipient);
    if (studio && hearts) hearts.resize();
    $('bad-link').hidden = data !== null;

    if (isRecipient) {
      state = normalize(data);
      document.title = T.title;
      renderCard();
      resetCard();
      show('env');
      if (hearts) hearts.rest();
      window.scrollTo(0, 0);
    } else {
      updateMaker();
    }
  }

  initMaker();
  route();
  loadHearts();
  window.addEventListener('hashchange', route);
})();
