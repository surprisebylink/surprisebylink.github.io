/* Digital scratch card maker.
   Two views on one page:
   - maker view: a form, a live card to try and the link to copy
   - recipient view: opened from a link that carries the card in the address after "#s="
   Nothing is uploaded. */
(function () {
  'use strict';

  var L = window.SurpriseLink;
  var Scratch = window.SurpriseScratch;
  var confetti = window.SurpriseConfetti;

  var KEY = 's';
  var LIMITS = { t: 50, to: 24, m: 120, s: 60 };
  var COLORS = Scratch.colors;       // silver, gold, rose, teal, night
  var PATTERNS = Scratch.patterns;   // plain, dots, stripes, stars
  var EMOJI = ['', '\uD83C\uDF89', '\u2764\uFE0F', '\uD83C\uDF81', '\uD83C\uDF40', '\u2B50', '\uD83C\uDF82', '\uD83C\uDF55', '\u2615'];
  /* Every word the script writes. A page in another language sets window.CARD_TEXT before this file loads. "@" stands for a name. */
  var X = window.CARD_TEXT || {
    t: 'A little something for you', m: 'Surprise!', forName: 'For @', label: 'Scratch here',
    hint: 'Rub the panel with a finger or the mouse.', done: 'The card is uncovered.',
    emoji: ['None', 'Party popper', 'Heart', 'Gift', 'Four-leaf clover', 'Star', 'Birthday cake', 'Pizza', 'Coffee'],
    copied: 'Link copied. Paste it into a message.', failed: 'Could not copy. Select the link above and copy it by hand.',
    tab: 'A scratch card for you', shareText: 'I made you a scratch card.'
  };

  var $ = function (id) { return document.getElementById(id); };
  var card = $('card');
  var under = $('s-under');
  var ticket = $('ticket');
  var M = window.Motion;
  var run = M.sequence();
  var bits = M.bits(card);
  var air = null;           // the 3D stars and coins, once they have loaded
  var AIR = {
    silver: { star: ['#ffffff', '#ffd23f', '#9dbbff'], coin: ['#e9eef7'] },
    gold: { star: ['#ffffff', '#ffe28a'], coin: ['#ffc02e'] },
    rose: { star: ['#ff5c8d', '#ffffff'], coin: ['#ffb3c9'] },
    teal: { star: ['#ffffff', '#ffd23f'], coin: ['#5fe0d0'] },
    night: { star: ['#ffffff', '#5b4bd6'], coin: ['#ff9a3d'] }
  };

  var state = normalize({});
  var isRecipient = false;
  var Y = window.SurpriseTry, trying = false;   // "Try it first": their own card with the foil closed

  var pad = Scratch.create($('s-canvas'), {
    paint: coverFor(state),
    threshold: 0.55,
    onScratch: function (x, y) { bits.emit(x, y, { count: 2, colors: Scratch.tones(state.c), speed: 150, up: 60, size: 8, life: 1.3 }); },
    onReveal: function (info) {
      under.removeAttribute('aria-hidden');
      $('s-hint').textContent = X.done;
      $('s-reveal').hidden = true;
      $('s-again').hidden = false;
      /* After the button, move to the message so a screen reader reads it. */
      if (info.byButton) under.focus();
      var c = M.middle($('s-box'));
      bits.emit(c[0], c[1], { count: 70, colors: Scratch.tones(state.c), speed: 700, up: 200, size: 14, life: 1.8 });
      if (air) air.pour(c[0], c[1]); else confetti(card, ['#d6336c', '#f2b01e', '#5b3cc4', '#2fa58f']);
      if (!M.reduce) run.move(under, [{ transform: 'scale(.86)' }, { transform: 'scale(1.06)', offset: .5 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      if (trying) run.later(M.reduce ? 300 : 1300, function () { if (trying) Y.done(true); });
    }
  });

  /* ---------- data ---------- */

  function text(value, max) {
    /* Cutting at the length limit must not leave half of an emoji behind. */
    return L.clean(value, max).replace(/[\uD800-\uDBFF]$/, '');
  }

  function normalize(raw) {
    raw = raw || {};
    return {
      t: text(raw.t, LIMITS.t) || X.t,
      to: text(raw.to, LIMITS.to),
      m: text(raw.m, LIMITS.m) || X.m,
      s: text(raw.s, LIMITS.s),
      e: typeof raw.e === 'number' && EMOJI[raw.e] ? raw.e : 0,
      c: COLORS.indexOf(raw.c) >= 0 ? raw.c : COLORS[0],
      k: PATTERNS.indexOf(raw.k) >= 0 ? raw.k : PATTERNS[0]
    };
  }

  /* French puts a space before ! and ?. Keep the sign on the same line as its word. */
  function glue(s) { return s.replace(/ ([?!:;»])/g, '\u00a0$1'); }

  /* Only what differs from the defaults goes into the link, to keep it short. */
  function pack(s) {
    var out = { m: s.m };
    if (s.t !== X.t) out.t = s.t;
    if (s.to) out.to = s.to;
    if (s.s) out.s = s.s;
    if (s.e) out.e = s.e;
    if (s.c !== COLORS[0]) out.c = s.c;
    if (s.k !== PATTERNS[0]) out.k = s.k;
    return out;
  }

  function coverFor(s) {
    return Scratch.cover({ color: s.c, pattern: s.k, label: X.label });
  }

  /* ---------- card ---------- */

  function render() {
    card.dataset.foil = state.c;
    if (air) air.setColors(AIR[state.c]);
    $('s-to').textContent = state.to ? X.forName.replace('@', function () { return state.to; }) : '';
    $('s-title').textContent = glue(state.t);

    var emoji = $('s-emoji');
    emoji.textContent = EMOJI[state.e];
    emoji.hidden = !state.e;

    var msg = $('s-msg');
    msg.textContent = glue(state.m);
    msg.classList.toggle('is-mid', state.m.length > 30 && state.m.length <= 70);
    msg.classList.toggle('is-long', state.m.length > 70);

    var small = $('s-small');
    small.textContent = state.s;
    small.hidden = !state.s;
  }

  function resetCard() {
    confetti.clear(card);
    run.stop();
    if (air) air.drift();
    /* Never hide the element that holds the focus. */
    if (document.activeElement === under) under.blur();
    under.setAttribute('aria-hidden', 'true');
    $('s-hint').textContent = X.hint;
    $('s-reveal').hidden = false;
    $('s-again').hidden = true;
    pad.setPaint(coverFor(state));
    pad.reset();
  }

  /* The ticket leans toward the pointer and the foil catches the light. It lies still while someone scratches. */
  card.addEventListener('pointermove', function (e) {
    if (M.reduce) return;
    var b = card.getBoundingClientRect();
    var x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
    pad.light(x);
    if (e.pointerType !== 'mouse') return;
    ticket.style.transform = e.target === $('s-canvas') ? '' : 'perspective(1200px) rotateY(' + ((x - .5) * 16).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 12).toFixed(2) + 'deg)';
  }, { passive: true });
  card.addEventListener('pointerleave', function () { ticket.style.transform = ''; });
  /* On a phone the same light follows the tilt of the hand, where the browser allows it without asking. */
  window.addEventListener('deviceorientation', function (e) {
    if (!M.reduce && e.gamma != null) pad.light(.5 + Math.max(-45, Math.min(45, e.gamma)) / 60);
  });

  $('s-reveal').addEventListener('click', function () { pad.reveal(); });
  $('s-again').addEventListener('click', function () {
    resetCard();
    $('s-reveal').focus();
  });

  /* ---------- maker view ---------- */

  function radio(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function readForm() {
    state = normalize({
      t: $('f-t').value,
      to: $('f-to').value,
      m: $('f-m').value,
      s: $('f-s').value,
      e: parseInt(radio('emoji'), 10) || 0,
      c: radio('color'),
      k: radio('pattern')
    });
  }

  function currentLink() { return L.url(KEY, pack(state)); }

  function updateMaker() {
    readForm();
    render();
    resetCard();
    var link = currentLink();
    $('link-out').value = link;
    $('btn-open').href = link;
    $('copy-status').textContent = '';
  }

  function initMaker() {
    var chips = $('emoji-chips');
    for (var i = 1; i < EMOJI.length; i++) {
      var label = document.createElement('label');
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'emoji';
      input.value = String(i);
      input.setAttribute('aria-label', X.emoji[i]);
      var b = document.createElement('b');
      b.textContent = EMOJI[i];
      b.setAttribute('aria-hidden', 'true');
      label.title = X.emoji[i];
      label.appendChild(input);
      label.appendChild(b);
      chips.appendChild(label);
    }

    var form = $('controls');
    form.addEventListener('input', updateMaker);
    form.addEventListener('change', updateMaker);

    $('link-out').addEventListener('focus', function () { this.select(); });

    $('btn-copy').addEventListener('click', function () {
      L.copy(currentLink()).then(function (ok) {
        $('copy-status').textContent = ok ? X.copied : X.failed;
        if (!ok) $('link-out').select();
      });
    });

    if (L.canShare) {
      $('btn-share').hidden = false;
      $('btn-share').addEventListener('click', function () {
        L.share({ title: X.tab, text: X.shareText, url: currentLink() });
      });
    }
  }

  if (Y) {
    document.addEventListener('try:start', function () { trying = true; resetCard(); });
    document.addEventListener('try:stop', function () { trying = false; if (!isRecipient) resetCard(); });
    document.addEventListener('fill:step', function () { if (trying) Y.stop(); });
  }

  /* ---------- which view? ---------- */

  function route() {
    var data = L.read(KEY);
    /* A card with no message is treated as a broken link. */
    if (data && !text(data.m, LIMITS.m)) data = null;
    isRecipient = !!data;
    document.body.classList.toggle('is-recipient', isRecipient);
    $('bad-link').hidden = data !== null;

    if (isRecipient) {
      state = normalize(data);
      document.title = X.tab;
      render();
      resetCard();
      if (!M.reduce) run.move(ticket, [{ transform: 'perspective(1200px) translateY(110vh) rotateX(-50deg) rotate(12deg)' }, { transform: 'perspective(1200px)' }], { duration: 1000, easing: 'cubic-bezier(.2, 1.1, .3, 1)' });
      window.scrollTo(0, 0);
    } else {
      updateMaker();
    }
  }

  initMaker();
  route();
  M.stage(card, { shapes: ['star', 'coin'], colors: AIR[state.c], drift: [16, 24], max: [44, 80] }, function (layer) {
    air = layer;
    air.setColors(AIR[state.c]);
    if (pad.isDone()) air.pour.apply(null, M.middle(card)); else air.drift();
  });
  window.addEventListener('hashchange', route);
})();
