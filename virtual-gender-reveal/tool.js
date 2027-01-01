/* Virtual gender reveal link maker.
   Two views on one page:
   - maker view: a form, a playable preview and the link to copy
   - recipient view: opened from a link that carries the reveal in the address after "#g="
   Nothing is uploaded. The answer travels as a number inside the encoded link,
   so the address never contains the word. That hides it from a glance, not from a decoder. */
(function () {
  'use strict';

  var L = window.SurpriseLink;
  var Scratch = window.SurpriseScratch;
  var confetti = window.SurpriseConfetti;

  var KEY = 'g';
  var LIMITS = { p: 40, n: 40, d: 30, msg: 140 };
  var RESULTS = ['boy', 'girl', 'boys', 'girls', 'mix'];   // stored in the link as 1 to 5
  var METHODS = ['scratch', 'count', 'balloon'];

  var RESULT_TEXT = {
    boy:   { pre: 'It\u2019s a', word: 'Boy!', tone: 'boy' },
    girl:  { pre: 'It\u2019s a', word: 'Girl!', tone: 'girl' },
    boys:  { pre: 'Twins!', word: 'Two boys!', tone: 'boy', long: true },
    girls: { pre: 'Twins!', word: 'Two girls!', tone: 'girl', long: true },
    mix:   { pre: 'Twins!', word: 'A boy and a girl!', tone: 'mix', long: true }
  };
  var GUESS_LABEL = { boy: 'Team Boy', girl: 'Team Girl', boys: 'Two boys', girls: 'Two girls', mix: 'One of each' };
  var GUESS_WORD = { boy: 'boy', girl: 'girl', boys: 'two boys', girls: 'two girls', mix: 'one of each' };
  var HOW_HINTS = {
    scratch: 'A gold panel hides the answer. They rub it off with a finger or the mouse. There is also a button that reveals it without scratching.',
    count: 'One tap starts a 3-2-1 count, then the answer appears. Best for sharing your screen on a video call.',
    balloon: 'Three balloons, one holds the answer. The other two are empty, so it can take up to three taps.'
  };
  var CONFETTI = {
    boy: ['#1f7fd6', '#8fc6f6', '#ffffff', '#f2b01e'],
    girl: ['#e0457f', '#ff9fc6', '#ffffff', '#f2b01e'],
    mix: ['#1f7fd6', '#e0457f', '#ffffff', '#f2b01e']
  };
  var NOTE = 'This page does not tell them you opened it. Tap the button to message them yourself.';

  var $ = function (id) { return document.getElementById(id); };
  var card = $('card');
  var panes = { empty: $('pane-empty'), intro: $('pane-intro'), scratch: $('pane-scratch'), count: $('pane-count'), balloon: $('pane-balloon'), result: $('pane-result') };
  var balloons = Array.prototype.slice.call(document.querySelectorAll('.g-balloon'));

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var state = normalize({});
  var isRecipient = false;
  var guess = null;
  var Y = window.SurpriseTry, trying = false;   // "Try it first": an example with an answer picked at random, never theirs
  var winner = 0;
  var M = window.Motion;
  var run = M.sequence();
  var bits = M.bits(card);
  var wipe = $('wipe');
  var air = null;           // the 3D balloons, once they have loaded
  var at = null;            // where the color starts to spread from
  var BLUE = '#1560c4', PINK = '#cf2568';
  var FLOOD = { boy: BLUE, girl: PINK, mix: 'linear-gradient(100deg, ' + BLUE + ' 50%, ' + PINK + ' 50%)' };
  var MIXED = ['#2f86ea', '#f2609a', '#ffffff'];
  var AIR = {
    boy: ['#3d95f5', '#8cc6ff', '#ffffff', '#1c4f9e', '#ffd23f'],
    girl: ['#ff6fa8', '#ffb3d0', '#ffffff', '#a3174f', '#ffd23f'],
    mix: ['#3d95f5', '#ff6fa8', '#ffffff', '#ffd23f']
  };

  var pad = Scratch.create($('g-canvas'), {
    paint: Scratch.cover({ color: 'gold', pattern: 'stars', label: 'Scratch here' }),
    threshold: 0.55,
    onScratch: function (x, y) { bits.emit(x, y, { count: 2, colors: Scratch.tones('gold'), speed: 150, up: 60, size: 8, life: 1.2 }); },
    onReveal: function (info) { later(reveal, info.byButton || reduceMotion ? 0 : 900); }
  });

  /* ---------- data ---------- */

  function text(value, max) {
    /* Cutting at the length limit must not leave half of an emoji behind. */
    return L.clean(value, max).replace(/[\uD800-\uDBFF]$/, '');
  }

  function normalize(raw) {
    raw = raw || {};
    var r = typeof raw.r === 'number' && RESULTS[raw.r - 1] ? RESULTS[raw.r - 1] : null;
    return {
      r: r,
      m: typeof raw.m === 'number' && METHODS[raw.m] ? METHODS[raw.m] : METHODS[0],
      g: raw.g !== 0,
      p: text(raw.p, LIMITS.p),
      n: text(raw.n, LIMITS.n),
      d: text(raw.d, LIMITS.d),
      msg: text(raw.msg, LIMITS.msg)
    };
  }

  /* Only what differs from the defaults goes into the link, to keep it short. */
  function pack(s) {
    var out = { r: RESULTS.indexOf(s.r) + 1 };
    if (s.m !== METHODS[0]) out.m = METHODS.indexOf(s.m);
    if (!s.g) out.g = 0;
    if (s.p) out.p = s.p;
    if (s.n) out.n = s.n;
    if (s.d) out.d = s.d;
    if (s.msg) out.msg = s.msg;
    return out;
  }

  function isTwins() { return state.r === 'boys' || state.r === 'girls' || state.r === 'mix'; }

  /* ---------- card ---------- */

  function later(fn, ms) {
    run.later(ms || 0, fn);
  }

  function show(name) {
    Object.keys(panes).forEach(function (k) { panes[k].hidden = k !== name; });
  }

  function setLine(id, value) {
    var el = $(id);
    el.textContent = value || '';
    el.hidden = !value;
  }

  function render() {
    $('g-eyebrow').textContent = state.p ? 'News from ' + state.p : 'Someone has news for you';
    if (!state.r) return;

    var twins = isTwins();
    M.setLine($('g-q'), twins ? 'Boys, girls, or one of each?' : 'Boy or girl?');

    var box = $('g-guesses');
    box.textContent = '';
    if (state.g) {
      (twins ? ['boys', 'girls', 'mix'] : ['boy', 'girl']).forEach(function (key) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'g-btn is-' + RESULT_TEXT[key].tone;
        b.textContent = GUESS_LABEL[key];
        b.addEventListener('click', function () { start(key); });
        box.appendChild(b);
      });
    } else {
      var go = document.createElement('button');
      go.type = 'button';
      go.className = 'g-btn';
      go.textContent = 'Find out';
      go.addEventListener('click', function () { start(null); });
      box.appendChild(go);
    }
    $('g-guess-label').textContent = state.g ? 'Take a guess first.' : 'Tap when you are ready.';
    $('g-skip-row').hidden = !state.g;

    var res = RESULT_TEXT[state.r];
    var under = $('g-under');
    under.className = 'g-under is-' + res.tone;
    under.textContent = res.word;

    $('g-pre').textContent = res.pre;
    M.setLine($('g-word'), res.word);
    $('g-word').classList.toggle('is-long', !!res.long);
    setLine('g-name', state.n ? 'Say hello to ' + state.n : '');
    setLine('g-due', state.d ? 'Due: ' + state.d : '');
    setLine('g-msg', state.msg);
  }

  function resetCard() {
    run.stop();
    bits.clear();
    at = null;
    card.style.background = '';
    guess = null;
    winner = Math.floor(Math.random() * balloons.length);
    card.classList.remove('is-boy', 'is-girl', 'is-mix', 'is-ticking');
    if (air) { air.setColors(MIXED); air.drift(); }
    confetti.clear(card);

    $('g-count').textContent = '';
    $('g-count').classList.remove('is-tick');
    $('g-count-start').hidden = false;
    $('h-count').textContent = 'Ready?';

    balloons.forEach(function (b, i) {
      b.classList.remove('is-empty', 'is-pop');
      b.removeAttribute('aria-disabled');
      b.setAttribute('aria-label', 'Balloon ' + (i + 1));
    });
    $('g-balloon-hint').textContent = '';
    $('g-note').textContent = NOTE;

    show(state.r ? 'intro' : 'empty');
    pad.reset();
  }

  function start(picked) {
    guess = picked;
    show(state.m);
    if (state.m === 'scratch') pad.reset();
    if (air) air.poke.apply(null, M.middle(card).concat(12));
    run.rest([$('h-' + state.m), panes[state.m].querySelector('.g-sub'), panes[state.m].querySelector('.g-btns'), $('g-balloons')], 0);
    $('h-' + state.m).focus();
  }

  function reveal() {
    if (!state.r) return;
    var res = RESULT_TEXT[state.r];
    var from = at || M.middle(card);
    run.flood(card, wipe, from, FLOOD[res.tone], 620, function () {
      card.style.background = '';
      card.classList.remove('is-ticking');
      card.classList.add('is-' + res.tone);
      var line = '';
      if (guess) line = guess === state.r ? 'You guessed right!' : 'You guessed ' + GUESS_WORD[guess] + '. Surprise!';
      setLine('g-guessline', line);
      show('result');
      run.rest([$('g-pre')], 80);
      var end = run.line($('g-word'), 160);
      run.rest([$('g-name'), $('g-due'), $('g-msg'), $('g-guessline'), $('g-congrats').parentNode, $('g-note')], end);
      $('g-big').focus({ preventScroll: true });
      if (air) { air.setColors(AIR[res.tone]); air.rise(from[0], from[1]); }
      confetti(card, CONFETTI[res.tone]);
      if (trying) later(function () { if (trying) Y.done(true); }, reduceMotion ? 300 : 1900);
    });
  }

  $('g-skip').addEventListener('click', function () { start(null); });
  $('g-scratch-reveal').addEventListener('click', function () { pad.reveal(); });

  $('g-count-start').addEventListener('click', function () {
    var num = $('g-count');
    $('g-count-start').hidden = true;
    $('h-count').textContent = 'Here it comes';
    card.classList.add('is-ticking');
    function tick(n) {
      if (n === 0) { at = M.middle(num); reveal(); return; }
      /* Blue, pink, white: the color gives nothing away. */
      card.style.background = [null, '#ffffff', PINK, BLUE][n];
      num.style.color = n === 1 ? '#1b1440' : '#ffffff';
      $('h-count').style.color = num.style.color;
      if (air) air.poke.apply(null, M.middle(num).concat(13));
      num.textContent = String(n);
      num.classList.remove('is-tick');
      void num.offsetWidth;            // restart the pop animation
      num.classList.add('is-tick');
      later(function () { tick(n - 1); }, 1000);
    }
    tick(3);
  });

  function burst(b, count) {
    var c = M.middle(b), tone = window.getComputedStyle(b).getPropertyValue('--b').trim();
    bits.emit(c[0], c[1] - 20, { count: count, colors: [tone, tone, '#ffffff'], speed: 620, up: 120, size: 15, gravity: 1100, life: 1.3 });
    if (air) air.poke(c[0], c[1], 12);
  }

  balloons.forEach(function (b, i) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-disabled') === 'true' || panes.balloon.hidden) return;
      if (i === winner) {
        balloons.forEach(function (x) { x.setAttribute('aria-disabled', 'true'); });
        b.classList.add('is-pop');
        $('g-balloon-hint').textContent = 'This is the one!';
        at = M.middle(b);
        burst(b, 60);
        later(reveal, reduceMotion ? 0 : 260);
      } else {
        burst(b, 26);
        b.classList.add('is-empty');
        b.setAttribute('aria-disabled', 'true');
        b.setAttribute('aria-label', 'Balloon ' + (i + 1) + ', empty');
        $('g-balloon-hint').textContent = 'Empty! Try another one.';
      }
    });
  });

  $('g-again').addEventListener('click', function () {
    resetCard();
    run.line($('g-q'), 0);
    $('g-q').focus({ preventScroll: true });
  });

  $('g-congrats').addEventListener('click', function () {
    var msg = 'Congratulations' + (state.p ? ', ' + state.p : '') + '! I just opened your reveal. \uD83C\uDF89';
    var note = $('g-note');
    L.share({ text: msg }).then(function (shared) {
      if (shared) return;
      return L.copy(msg).then(function (ok) {
        note.textContent = ok
          ? 'Copied: \u201C' + msg + '\u201D Paste it in a message to them.'
          : 'Could not copy. Send a message that says: ' + msg;
      });
    });
  });

  /* ---------- maker view ---------- */

  function radio(name) {
    var el = document.querySelector('input[name="' + name + '"]:checked');
    return el ? el.value : '';
  }

  function readForm() {
    state = normalize({
      r: RESULTS.indexOf(radio('res')) + 1,
      m: METHODS.indexOf(radio('how')),
      g: $('f-guess').checked ? 1 : 0,
      p: $('f-p').value,
      n: $('f-n').value,
      d: $('f-d').value,
      msg: $('f-msg').value
    });
  }

  function currentLink() { return state.r ? L.url(KEY, pack(state)) : ''; }

  function updateMaker() {
    readForm();
    render();
    resetCard();
    var link = currentLink();
    $('link-out').value = link;
    $('btn-copy').disabled = !link;
    $('btn-share').disabled = !link;
    $('btn-open').hidden = !link;
    $('btn-open').href = link || '#';
    $('how-hint').textContent = HOW_HINTS[state.m];
    $('copy-status').textContent = '';
  }

  function initMaker() {
    var form = $('controls');
    form.addEventListener('input', updateMaker);
    form.addEventListener('change', updateMaker);

    $('link-out').addEventListener('focus', function () { this.select(); });

    $('btn-copy').addEventListener('click', function () {
      var link = currentLink();
      if (!link) return;
      L.copy(link).then(function (ok) {
        $('copy-status').textContent = ok ? 'Link copied. Paste it into a message.' : 'Could not copy. Select the link above and copy it by hand.';
        if (!ok) $('link-out').select();
      });
    });

    if (L.canShare) {
      $('btn-share').hidden = false;
      $('btn-share').addEventListener('click', function () {
        var link = currentLink();
        if (link) L.share({ title: 'We have news for you', text: 'We have news. Tap to find out.', url: link });
      });
    }

    $('btn-reset').addEventListener('click', resetCard);
  }

  if (Y) {
    document.addEventListener('try:start', function () {
      trying = true;
      state = normalize({ r: Math.random() < .5 ? 1 : 2, m: METHODS.indexOf(state.m) });
      render();
      resetCard();
    });
    document.addEventListener('try:stop', function () { trying = false; if (!isRecipient) updateMaker(); });
    document.addEventListener('fill:step', function () { if (trying) Y.stop(); });
  }

  /* ---------- which view? ---------- */

  function route() {
    var data = L.read(KEY);
    /* A link without a readable answer is treated as broken. */
    if (data && !normalize(data).r) data = null;
    isRecipient = !!data;
    document.body.classList.toggle('is-recipient', isRecipient);
    $('bad-link').hidden = data !== null;

    if (isRecipient) {
      state = normalize(data);
      document.title = 'We have news for you';
      render();
      resetCard();
      run.rest([$('g-eyebrow')], 100);
      run.rest([$('g-guess-label'), $('g-guesses'), $('g-skip-row')], run.line($('g-q'), 250));
      window.scrollTo(0, 0);
    } else {
      updateMaker();
    }
  }

  initMaker();
  route();
  M.stage(card, { shapes: ['balloon'], colors: MIXED, bands: true, drift: [10, 18], max: [17, 32], size: 1.25 }, function (layer) {
    air = layer;
    var tone = card.className.match(/is-(boy|girl|mix)/);
    if (tone) { air.setColors(AIR[tone[1]]); air.rise.apply(null, M.middle(card)); } else air.drift();
  });
  window.addEventListener('hashchange', route);
})();
