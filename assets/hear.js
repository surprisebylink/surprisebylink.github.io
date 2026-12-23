/* Recorded sounds for the play pages, fetched after the first touch.
   LOOP: name -> [start, end, volume, plays from the start]. A loop holds a little of its other end on both sides, so the seam is never heard. */
window.PlaySound = function (P, LOOP, list) {
  'use strict';
  var SOUND = {}, runs = {}, want = {}, asked = false;
  function ctx() { return P.audio(); }
  function hear() {
    var ac = ctx(); if (!ac || asked) return; asked = true;
    list.forEach(function (n) { fetch('sound/' + n + '.mp3').then(function (x) { if (!x.ok) throw 0; return x.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b, ok, no); }); }).then(function (b) { SOUND[n] = b; if (LOOP[n] && P.isRecipient && (n in want || LOOP[n][3])) level(n, n in want ? want[n] : 1, n === 'music' ? 1 : .3); }).catch(function () {}); });
  }
  /* Sets a loop to a share of its own volume; 0 is silence. */
  function level(n, v, t) {
    want[n] = v; var ac = SOUND[n] && ctx(); if (!ac) return;
    if (!runs[n]) { if (!v) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = SOUND[n]; s.loop = true; s.loopStart = LOOP[n][0]; s.loopEnd = LOOP[n][1]; g.gain.value = 0; s.connect(g); g.connect(ac.destination); s.start(0, LOOP[n][0]); runs[n] = { g: g, s: s, v: -1 }; }
    if (runs[n].v === v) return; runs[n].v = v; var q = runs[n].g.gain, now = ac.currentTime; q.cancelScheduledValues(now); q.setTargetAtTime(LOOP[n][2] * v, now, t || .1);
  }
  function play(n, vol, rate, wait) { var ac = SOUND[n] && ctx(); if (!ac) return false; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = SOUND[n]; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + (wait || 0)); return true; }
  /* The music steps back for a few seconds. */
  function duck(t) { var ac = runs.music && ctx(); if (!ac) return; var q = runs.music.g.gain, now = ac.currentTime, v = LOOP.music[2] * Math.max(0, runs.music.v); q.cancelScheduledValues(now); q.setTargetAtTime(v * .3, now, .08); q.setTargetAtTime(v, now + t, .7); }
  document.addEventListener('visibilitychange', function () { if (!asked || P.quiet) return; var ac = ctx(); if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
  return { hear: hear, level: level, play: play, duck: duck, has: function (n) { return !!SOUND[n]; }, get names() { return Object.keys(SOUND).sort().join(); } };
};
