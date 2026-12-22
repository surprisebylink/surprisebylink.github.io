/* The birthday melody, one note per star, played by the browser itself. No recordings.
   Melody: "Good Morning to All" (Mildred J. and Patty S. Hill, 1893), in the public domain. Arrangement and sound made for this site.
   score: what trail3d.js needs to place the stars (when each note comes, in beats). */
(function () {
  'use strict';
  /* [half steps from C5, beat, chord, 1 = first beat of a bar] */
  var N = [
    [-5, 0, 0, 0], [-5, .67, 0, 0], [-3, 1, 'C', 1], [-5, 2, 'C', 0], [0, 3, 'C', 0], [-1, 4, 'G', 1],
    [-5, 6, 0, 0], [-5, 6.67, 0, 0], [-3, 7, 'G', 1], [-5, 8, 'G', 0], [2, 9, 'G', 0], [0, 10, 'C', 1],
    [-5, 12, 0, 0], [-5, 12.67, 0, 0], [7, 13, 'C', 1], [4, 14, 'C', 0], [0, 15, 'C', 0], [-1, 16, 'F', 1], [-3, 17, 'F', 0],
    [5, 18, 0, 0], [5, 18.67, 0, 0], [4, 19, 'C', 1], [0, 20, 'C', 0], [2, 21, 'G', 1], [0, 22, 'C', 1]
  ];
  var BASS = { C: -24, G: -29, F: -31 }, TOP = { C: [-12, -8], G: [-13, -10], F: [-15, -12] };
  var HUES = { '-5': '#ff6b8b', '-3': '#ff9f43', '-1': '#ffd23f', 0: '#5fe0a0', 2: '#4fd2ff', 4: '#7f9bff', 5: '#c98bff', 7: '#ff8be0' };

  var ctx = null, out = null, wet = null, quiet = false, live = [], heard = [];

  function wake() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; return; }
    ctx.resume();
    out = ctx.createGain(); out.gain.value = quiet ? 0 : .9;
    var limit = ctx.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 6;
    out.connect(limit); limit.connect(ctx.destination);
    /* A small room, made from fading noise. */
    var len = Math.floor(ctx.sampleRate * 1.7), room = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) for (var d = room.getChannelData(c), i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    var echo = ctx.createConvolver(); echo.buffer = room;
    wet = ctx.createGain(); wet.gain.value = .3; wet.connect(echo); echo.connect(out);
  }

  function keep(o) { live.push(o); o.onended = function () { live.splice(live.indexOf(o), 1); }; }
  /* One struck tine: a clear tone with two short, higher partials. */
  function tine(n, when, loud, long) {
    if (!ctx) return;
    var t = ctx.currentTime + when, f = 523.251 * Math.pow(2, n / 12);
    [[1, 1, 1], [2, .16, .55], [4.02, .13, .16]].forEach(function (p) {
      var o = ctx.createOscillator(), g = ctx.createGain(), l = long * p[2];
      o.frequency.value = f * p[0];
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud * p[1], t + .006); g.gain.exponentialRampToValueAtTime(.0002, t + l);
      o.connect(g); g.connect(out); g.connect(wet);
      o.start(t); o.stop(t + l + .03); keep(o);
    });
  }
  function soft(n, when, loud, long) {
    if (!ctx) return;
    var t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 523.251 * Math.pow(2, n / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .02); g.gain.exponentialRampToValueAtTime(.0002, t + long);
    o.connect(g); g.connect(out); g.connect(wet);
    o.start(t); o.stop(t + long + .03); keep(o);
  }

  /* Each time the song comes round again, a little more joins in. A missed star still sounds, but from far away. */
  function strike(i, round, got, when) {
    var n = N[i], loud = got ? .3 : .07;
    tine(n[0], when, loud, 1.5);
    if (!got || !n[2]) return;
    if (n[3]) soft(BASS[n[2]], when, .2, 1.5);
    if (round > 0) TOP[n[2]].forEach(function (k) { soft(k, when, n[3] ? .07 : .05, .6); });
    if (round > 1) tine(n[0] + 12, when, .07, .8);
  }

  function halt() { live.slice().forEach(function (o) { try { o.stop(); } catch (e) {} }); }

  window.Tune = {
    score: { at: N.map(function (n) { return n[1]; }), beats: 24, color: N.map(function (n) { return HUES[n[0]]; }), lift: N.map(function (n) { return (n[0] + 5) / 12; }) },
    notes: N.map(function (n) { return n[0]; }), heard: heard, wake: wake, stop: halt,
    get state() { return ctx ? ctx.state : 'none'; },
    mute: function (v) { quiet = v; if (!v) wake(); if (out) { out.gain.cancelScheduledValues(0); out.gain.setTargetAtTime(v ? 0 : .9, ctx.currentTime, .015); } },
    begin: function () { heard.length = 0; halt(); },
    star: function (i, round, got) { heard.push([i, round, got, performance.now()]); strike(i, round, got, 0); },
    spin: function () { [12, 16, 19].forEach(function (n, i) { tine(n, i * .06, .05, .5); }); },
    /* The candles catch, one after another. */
    light: function () { [-12, -8, -5, 0, 4, 7, 12, 16].forEach(function (n, i) { tine(n, .7 + i * .24, .1, 1.8); }); soft(-24, .7, .14, 3.2); },
    blow: function () {
      if (!ctx) return;
      var t = ctx.currentTime, len = Math.floor(ctx.sampleRate * 1.3), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = b; f.type = 'bandpass'; f.Q.value = .8;
      f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1500, t + .25); f.frequency.exponentialRampToValueAtTime(300, t + 1.25);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .14); g.gain.exponentialRampToValueAtTime(.0005, t + 1.25);
      s.connect(f); f.connect(g); g.connect(out); s.start(t); keep(s);
    },
    /* The last line once more, with everything. */
    finale: function () {
      for (var i = 19; i < 25; i++) strike(i, 2, true, (N[i][1] - 18) * .5);
      [0, 4, 7, 12, 16, 19, 24].forEach(function (n, k) { tine(n, 2.5 + k * .09, .1, 2.2); });
    },
    /* The whole song, for the version without the ride. Returns its length in seconds. */
    whole: function () { halt(); wake(); N.forEach(function (n, i) { strike(i, 1, true, .1 + n[1] * .56); }); return 24 * .56; }
  };
})();
