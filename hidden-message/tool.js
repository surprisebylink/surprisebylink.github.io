/* Words hidden in a shadow. The drawing is in shadow3d.min.js; this file is the page around it.
   The words come from the link after "#h=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, MAX = { m: 28, l: 90, n: 24 }, stage = $('stage'), body = document.body, P, D = null, solved = false, S, words = '', byKey = false, T = window.SurpriseTry, trying = false, round = 0, enough = 0, band = 0, going = false;
  /* wall before, wall after, dim light before, dim light after */
  var LOOK = { rose: ['#8b93c4', '#ff9f78', '#4a3f9a', '#7a2348'], sea: ['#7fa3c9', '#7fe3d0', '#2f4a9a', '#0f5a6b'], gold: ['#9a8cc8', '#ffd25e', '#4a3a92', '#8a5a12'] };

  function chime() {
    var ac = P.audio(); if (!ac) return;
    [392, 494, 587, 784].forEach(function (f, i) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .13; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.14, t + .04); g.gain.exponentialRampToValueAtTime(.0001, t + 1.8); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 1.9); });
  }
  function found() {
    solved = true; body.classList.add('is-found'); P.say(''); $('help').hidden = true; $('plain').textContent = words + '. ' + P.state.l; $('flat').hidden = !!D;
    if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); }
    if (trying) { clearTimeout(enough); enough = setTimeout(function () { if (trying && solved) T.done(round > 0); }, P.reduce ? 900 : 2700); }
  }
  function hide() {
    solved = false; body.classList.remove('is-found'); $('flat').hidden = true; $('plain').textContent = ''; $('help').hidden = false;
    P.say(D ? 'Drag the lamp. The mess is hiding something.' : 'There is a sentence hiding in here.');
  }
  /* The still picture lies on top until the lamp is there, then it melts into it. */
  function melt() { var w = $('wait'); if (!w || w.hidden) return; if (P.reduce) { w.hidden = true; return; } w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }
  /* Nothing to try without the lamp */
  function plain() { stage.classList.add('is-flat'); body.classList.add('no-try'); melt(); if (trying) T.stop(); }
  /* The lights go out for a moment, and the heap is back in the dark. */
  function dark() { if (D && !P.reduce) { stage.classList.remove('has-3d'); setTimeout(function () { stage.classList.add('has-3d'); }, 260); } hide(); if (D) D.scramble(); }

  /* ---------- Try it first: find the words that are in the form now ---------- */
  document.addEventListener('try:start', function () {
    if (stage.classList.contains('is-flat')) { T.stop(); return; }
    trying = true; round = 0; S.hear(); S.play('lamp', .5); go(); if (!P.state.m) { words = 'STAY A LITTLE LONGER'; if (D) D.set(words, LOOK[P.state.c]); } dark();
    clearInterval(band); band = setInterval(function () { if (S.has('music')) { clearInterval(band); if (trying) S.level('music', 1, 1); } }, 200);
  });
  document.addEventListener('try:more', function () { round++; clearTimeout(enough); dark(); $('help').focus({ preventScroll: true }); });
  document.addEventListener('try:stop', function () { trying = false; clearTimeout(enough); clearInterval(band); S.level('music', 0, .12); if (!P.isRecipient) view(P.state, P.step()); });
  function view(s, step) {
    words = (s.m || 'Your words').toLocaleUpperCase('en'); $('flat').textContent = words; $('line').textContent = s.l; $('line').hidden = !s.l; $('from').textContent = s.f; $('from').hidden = !s.f;
    var open = step === 'words' || step === 'line'; if (D) D.set(words, LOOK[s.c]);
    if (open) { if (D) D.solve(); found(); } else { hide(); if (D) D.scramble(); }
  }

  P = window.SurprisePlay({
    key: 'h', first: 'words', share: ['Something is hidden here', 'I hid something for you. You will need the lamp.'],
    title: function () { return 'Something is hiding in the mess'; },
    read: function (v, r) { return { m: v('f-m'), l: v('f-line'), f: v('f-from'), c: r('look') }; },
    normalize: function (d) { return { m: P.text(d.m, MAX.m), l: P.text(d.l, MAX.l), f: P.text(d.f, MAX.n), c: Object.prototype.hasOwnProperty.call(LOOK, d.c) ? d.c : 'rose' }; },
    pack: function (s) { var o = { m: s.m }; if (s.l) o.l = s.l; if (s.f) o.f = s.f; if (s.c !== 'rose') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write the words to hide']; },
    /* While the words are being written the lamp is already in the right place. */
    show: function (s, step) { if (trying) T.stop(); view(s, step); }
  });
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; S.hear(); S.play('lamp', .5); if (D) D.show(); else { found(); chime(); } });
  $('art').addEventListener('keydown', function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d || !D || solved) return; e.preventDefault(); byKey = true; S.hear(); D.nudge(d[0], d[1]); });

  function go() {
    if (going) return; going = true; var s = document.createElement('script'); s.src = 'shadow3d.min.js';
    s.onload = function () {
      try { D = window.Shadow3D.mount($('art'), { still: P.reduce, seen: function () { return P.seen; }, touch: function () { S.hear(); S.play('lamp', .5); P.say(''); }, find: function () { S.duck(2.500); if (!S.play('found', .8)) chime(); found(); } }); } catch (e) { D = null; }
      if (!D) { plain(); return; }
      stage.classList.add('has-3d'); melt(); $('flat').hidden = true; D.set(words, LOOK[P.state.c]); if (trying) hide(); else if (P.step() === 'words' || P.step() === 'line') D.solve(); else if (solved) D.solve(); else hide();
    };
    s.onerror = plain;
    document.head.appendChild(s);
  }
  S = window.PlaySound(P, {"music": [0.15, 24.16, 0.42, 1]}, ['lamp', 'found', 'music']);
  P.start();
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  window.__play = { get sounds() { return S.names; } };
  window.__shadow = { get trying() { return trying; }, get done() { return solved; }, get d() { return D; } };
})();
