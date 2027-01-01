/* Pass the parcel on one phone. Music plays while the phone goes round; when it stops, whoever holds it tears off a layer and does what the slip says.
   The party tune is recorded; until it is here (or if it never comes) the chorus of "Jingle Bells" (1857, public domain) plays in small tones made here.
   The table, the papers and the box are pictures rendered for this page (art/). Tearing, ragged edges, falling strips and light are drawn live.
   If a picture does not arrive, the flat drawing takes its place, so everybody can still finish the parcel.
   The words come from the link after "#p=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, BOX = [150, 130], P, D, g, S = null, layer = 0, slips = [], mode = 'ready', left = 0, torn = [0, 0, 0], dir = [1, 1, 1], grab = null, byKey = false, beat = 0, idx = 0, timers = [], pop = 0, lid = 0, lastTear = 0, Y = window.SurpriseTry, trying = false, shown;
  var PAPER = [['#d3303c', '#fff1e0', 'stripe'], ['#1f7a57', '#ffd98a', 'dot'], ['#3557c4', '#ffffff', 'star'], ['#f0b429', '#b3202c', 'check'], ['#8b3fa8', '#ffd1ec', 'dot']];
  var E = 659, F = 698, G = 784, C = 523, DD = 587, TUNE = [[E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [DD, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [E, 1], [DD, 1], [DD, 1], [E, 1], [DD, 2], [G, 2], [E, 1], [E, 1], [E, 2], [E, 1], [E, 1], [E, 2], [E, 1], [G, 1], [C, 1.5], [DD, .5], [E, 4], [F, 1], [F, 1], [F, 1.5], [F, .5], [F, 1], [E, 1], [E, 1], [E, .5], [E, .5], [G, 1], [G, 1], [F, 1], [DD, 1], [C, 4]];
  /* Pictures. The table and the first two layers come first, the rest while the music plays. */
  var pic = {}, off = [], scraps = [], glow = [], tall = true, low = 0, cam = 0, untie = 0, bare = 0, TINY = { tall: 'data:image/webp;base64,UklGRjwBAABXRUJQVlA4IDABAAAQBwCdASoSACUAPtFaoE0oJSKiKqwBABoJZAC7MwN+qnoPBrF8EpJF/zF9gXl4QizNVKepJi5laP3BJ+xTZp2PAAD+72bDxRgMTZHdTvxo6pdcX7iJ7qBvTruRXQ+al1JQXWwPc7ZbVm4nAaxxxwQ5/S3aIjNHv+N/xH34hpWlfCJwHeVnV9eENDod8QY+uqX2bB+xEd09kcELpSydFWi/hwCQ7RdqG5gxbfQAvWcrFDYhIMadFMesKxDJb/nxlYn6A+DpYqHcTLlLmJu7fsR4mDB0XvJTdPMAkPIgCYxBCIQ5pzqZPu1ysIFmjmnxslbJbw/g8LlJN+dbUan2I+hZep4wy1dOItPNSzzIDkWDaGdtV8ivk4Ed+sTE1S9wqGaOpSq6fLhaMiqHupNkr7gA', wide: 'data:image/webp;base64,UklGRnwAAABXRUJQVlA4IHAAAABwBACdASoSAAsAPtFUo0uoJKMhsAgBABoJaACdMoR3ACob9Kvlus71Q5n5ZAD+9thMJvvueDSySmq8X5odPMsqzqYL22FX9+ZjrT+BkJzwdQz4J8bBRjnH6QLYrZSuZRN1o/0OXjB3YkB5iSCBQAAA' };
  function get(n, src) { if (pic[n]) return; var i = pic[n] = new Image(); i._t = performance.now(); i.decoding = 'async'; i.onerror = function () { i._bad = true; }; i.src = src || 'art/' + n + '.webp'; }
  function ok(n) { var i = pic[n]; return !!i && i.complete && i.naturalWidth > 0; }
  function late(n) { var i = pic[n]; return !!i && (i._bad || !ok(n) && performance.now() - i._t > 6000); }
  function fetchLayer(i) { var m = i % 5; if (i <= slips.length) ['wrap_' + m, 'bow_' + m, 'scrap_' + m].forEach(function (n) { get(n); }); else ['boxopen', 'lid'].forEach(function (n) { get(n); }); }
  function pick() { if (TINY.tall) { get('tiny-tall', TINY.tall); get('tiny-wide', TINY.wide); } ['shade', 'roll', 'notes'].forEach(function (n) { get(n); }); fetchLayer(layer); fetchLayer(layer + 1); }
  function later(ms, f) { timers.push(setTimeout(f, ms)); }
  function music() { mode = 'music'; left = trying ? 2.4 : 4.5 + Math.random() * 5; beat = 0; fetchLayer(layer); fetchLayer(layer + 1); PlayDraw.card('', ''); PlayDraw.help(''); P.end(false); S.level('music', 1, .02); P.say('Pass it on!'); document.body.classList.add('is-late'); }
  function stop() { mode = 'tear'; torn = [0, 0, 0]; S.level('music', 0, .012); if (!S.play('scratch', .7)) D.note(180, .3, .2, 'square', 70); P.say('Stop! Whoever has it, tear the paper.'); PlayDraw.help('Tear it for me', !P.reduce && !byKey && !trying); if (byKey) $('help').focus({ preventScroll: true }); }
  function size(i) { return [BOX[0] - i * 11, BOX[1] - i * 9]; }
  function rip(b) { if (torn[b] >= 1) return; torn[b] = 1; var s = size(layer), c = PAPER[layer % PAPER.length]; toss(b, layer); D.puff(0, -20 - s[1] * 2 + (b + .5) * s[1] * 2 / 3, 16, [c[0], '#f1e8da', c[1]], { v: 260, w: s[0] * 1.6, g: 620, up: 130, r: 3.4, sq: true, life: 1.1 }); if (!S.play(b % 2 ? 'rip2' : 'rip1', .75, .94 + b * .06)) D.hiss(.32, .5, 1800); if (torn.every(function (v) { return v >= 1; })) opened(); }
  function opened() {
    var was = layer; layer++; torn = [0, 0, 0]; grab = null; PlayDraw.help(''); pop = 1; fetchLayer(layer + 1);
    if (was < slips.length) { mode = 'slip'; P.say(''); later(P.reduce ? 0 : 450, function () { PlayDraw.card('Your turn', slips[was]); place(); PlayDraw.help(was === slips.length - 1 ? 'Done. Last layer!' : 'Done. Music!'); if (byKey) $('help').focus({ preventScroll: true }); }); return; }
    mode = 'open'; P.say('It is for all of you.'); later(P.reduce ? 0 : 500, function () { if (!S.play('tada', .8)) [523, 659, 784, 1047, 1319].forEach(function (f, i) { later(i * 90, function () { D.note(f, .7, .1); }); }); burst(); PlayDraw.card('', P.state.m || 'Your words go here.', P.state.f); place(); if (trying) later(2600, function () { if (trying) Y.done(true); }); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } });
  }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; S.hear(); if (mode === 'ready' || mode === 'slip') music(); else if (mode === 'tear') [0, 1, 2].forEach(function (b) { later(P.reduce ? 0 : b * 170, function () { if (mode === 'tear') rip(b); }); }); });

  P = window.SurprisePlay({
    key: 'p', first: 'inside', share: ['Pass the parcel', 'Get everyone together and open this on one phone.'],
    title: function () { return 'Pass the parcel, on one phone'; },
    read: function (v) { return { m: v('f-m'), f: v('f-from'), l: [1, 2, 3, 4].map(function (i) { return v('f-l' + i); }) }; },
    normalize: function (d) { return { m: P.text(d.m, 140), f: P.text(d.f, 24), l: (Array.isArray(d.l) ? d.l : []).slice(0, 4).map(function (x) { return P.text(x, 70); }).filter(Boolean) }; },
    pack: function (s) { var o = { m: s.m, l: s.l }; if (s.f) o.f = s.f; return o; },
    missing: function (s) { return !s.m ? ['inside', 'Write what is in the middle'] : !s.l.length ? ['layers', 'Write at least one slip'] : null; },
    show: shown = function (s, step) {
      if (trying && step !== 'try') { Y.stop(); return; }
      timers.forEach(clearTimeout); timers = []; if (D) D.bits = []; if (S) S.level('music', 0, .1); slips = trying ? [s.l[0] || 'Do your best reindeer.'] : s.l; scraps = []; glow = []; document.body.classList.remove('is-late'); torn = [0, 0, 0]; grab = null;
      if (step === 'inside') { layer = slips.length + 1; mode = 'open'; lid = 1; P.say(''); PlayDraw.help(''); PlayDraw.card('', s.m || 'Your words go here.', s.f); place(); pick(); return; }
      if (step === 'layers') { var a = /^f-l(\d)$/.exec(document.activeElement ? document.activeElement.id : ''), v = a && P.text(document.activeElement.value, 70); layer = v ? Math.max(0, slips.indexOf(v)) + 1 : 0; mode = 'slip'; lid = 0; P.say(v ? '' : (slips.length + 1) + ' layers of paper'); PlayDraw.help(''); PlayDraw.card(v ? 'Your turn' : '', v || ''); place(); pick(); return; }
      layer = 0; mode = 'ready'; lid = 0; pick(); PlayDraw.card('', ''); P.say(step ? 'Try it. Start the music.' : 'Pass the parcel. Sit in a circle, one phone.'); PlayDraw.help('Start the music');
    }
  });
  D = window.PlayDraw(P, $('art')); g = D.g; S = window.PlaySound(P, {"music": [0.15, 18.34, 0.55]}, ['scratch', 'rip1', 'rip2', 'tada', 'music']);
  $('controls').addEventListener('focusin', function (e) { if (/^f-l\d$/.test(e.target.id)) e.target.dispatchEvent(new Event('input', { bubbles: true })); });

  function band(p) { var s = size(layer), y = (p[1] + 20 + s[1] * 2) / (s[1] * 2 / 3); return Math.abs(p[0]) < s[0] + 40 && y > -.4 && y < 3.4 ? Math.max(0, Math.min(2, Math.floor(y))) : -1; }
  $('art').addEventListener('pointerdown', function (e) { S.hear(); byKey = false; if (mode !== 'tear') return; grab = D.at(e); $('art').setPointerCapture(e.pointerId); });
  $('art').addEventListener('pointermove', function (e) { if (!grab || mode !== 'tear') return; var p = D.at(e), b = band(p), dx = p[0] - grab[0], d = Math.hypot(dx, p[1] - grab[1]); grab = p; if (b < 0 || torn[b] >= 1) return; if (!torn[b]) dir[b] = dx < 0 ? -1 : 1; var w = size(layer)[0] * 2, f = dir[b] > 0 ? (p[0] + w / 2) / w : (w / 2 - p[0]) / w; torn[b] = Math.min(.99, torn[b] + Math.max(d / w * .5, Math.min(f - torn[b], d / w * 2.5))); if (performance.now() - lastTear > 90) { lastTear = performance.now(); D.hiss(.1, .22, 2300); } if (torn[b] >= .9) rip(b); });
  ['pointerup', 'pointercancel'].forEach(function (n) { $('art').addEventListener(n, function () { grab = null; }); });

  /* Where things are, in scene units: the front of the parcel stands on y -20, up is negative. */
  function ease(k) { return k * k * (3 - 2 * k); }
  function fit(dt) {
    D.fit(360, 350, 200); var w = D.W, h = D.H, up = $('card').hidden ? 0 : 1; D.wide = w / h > 1.15; cam += (up - cam) * (P.reduce ? 1 : Math.min(1, dt * 7));
    if (D.wide) { D.X = w * .72; D.S = Math.max(Math.min(h / 520, w * .28 / 185), w * .72 / 895, w * .28 / 398); D.Y = h - 92 * D.S; tall = false; D.S = Math.max(D.S, D.Y / 697); return; }
    D.S = Math.max(Math.min(w / 372, h / 600), h / 925); D.X = w / 2; D.Y = h - Math.max(100, h * .19); tall = w / D.S <= 450;
    if (cam > .01) { var s = Math.max(w / 446, h / 925), y = D.Y; s = D.S + (Math.min(D.S, s) - D.S) * cam; y += Math.max(0, Math.min(low + 8 + 285 * s - y, h - 84 - y)) * cam; if (tall || w / s <= 450) { tall = w / s <= 450; D.S = s; } D.Y = y; }
    var hi = tall ? 757 : 697, lo = tall ? 168 : 128; D.S = Math.max(D.S, h / (hi + lo)); D.Y = Math.min(hi * D.S, Math.max(h - lo * D.S, D.Y));
  }
  /* The slip starts below the headline and never runs off a short screen. */
  function place() {
    var c = $('card'), st = $('stage').getBoundingClientRect(), s = $('say'), n = document.createRange(); c.style.top = c.style.maxHeight = ''; if (c.hidden) { low = 0; return; }
    n.selectNodeContents(s); var b = s.textContent ? n.getBoundingClientRect().bottom - st.top + 12 : 0, t = parseFloat(getComputedStyle(c).top) || 0; if (b > t) c.style.top = (t = b) + 'px';
    var short = st.height <= 460 && st.width / st.height > 1.15; c.style.maxHeight = Math.max(90, st.height - t - (short ? 62 : 84)) + 'px'; c.tabIndex = c.scrollHeight > c.clientHeight + 1 ? 0 : -1; low = t + c.offsetHeight;
  }
  window.addEventListener('resize', function () { requestAnimationFrame(place); });

  function at(c, n, x0, x1, top, bottom) { c.drawImage(pic[n], x0, -top, x1 - x0, top - bottom); }
  function hash(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function rag(x, k) { var a = Math.floor(x), f = x - a; f = f * f * (3 - 2 * f); return (hash(a + k * 57) * (1 - f) + hash(a + 1 + k * 57) * f) * 2 - 1; }
  function rough(x, k) { return rag(x / 23, k) * 5 + rag(x / 7, k + 9) * 2.4 + rag(x / 2.3, k + 21) * 1.1; }
  function gone(b, x, s) { if (b < 0 || b > 2) return false; var v = torn[b]; return v >= 1 || v > 0 && (dir[b] > 0 ? x < -s[0] + v * s[0] * 2 : x > s[0] - v * s[0] * 2); }
  /* The paper that is still on, one shape for each band. inner is the printed side; the strip between inner and outer is the white torn edge. */
  function paper(c, s, inner) {
    var h = s[1] * 2 / 3, top = -20 - s[1] * 2; c.beginPath();
    torn.forEach(function (v, b) {
      if (v >= 1) return; var L = -s[0] - 14, R = s[0] + 14, cut = v * s[0] * 2, x, y, y0 = top + b * h, k; if (v && dir[b] > 0) L = -s[0] + cut; if (v && dir[b] < 0) R = s[0] - cut; if (R - L < 4) return;
      function edge(k, X, side) { if (k === 0) return top - 64; if (k === 3) return -4; var Y = top + k * h + rough(X + layer * 90, k); if (inner && gone(side < 0 ? k - 1 : k, X, s)) Y -= side * (2.6 + 2.2 * (1 + rag(X / 5, k + 40))); return Y; }
      for (x = L; x < R; x += 5) { if (x === L) c.moveTo(x, edge(b, x, -1)); else c.lineTo(x, edge(b, x, -1)); } c.lineTo(R, edge(b, R, -1));
      if (v && dir[b] < 0) for (y = y0; y < y0 + h; y += 4) c.lineTo(R + rough(y, b + 5) * 1.3 - (inner ? 4 + 2 * rag(y / 6, b) : 0), y);
      for (x = R; x > L; x -= 5) c.lineTo(x, edge(b + 1, x, 1)); c.lineTo(L, edge(b + 1, L, 1));
      if (v && dir[b] > 0) for (k = y0 + h; k > y0; k -= 4) c.lineTo(L + rough(k, b + 5) * 1.3 + (inner ? 4 + 2 * rag(k / 6, b) : 0), k); c.closePath();
    });
  }
  function sheet(i) { var m = i % 5; return { w: 'wrap_' + m, b: 'bow_' + m, s: size(i), r: size(m) }; }
  function wrapAt(c, i) { var o = sheet(i); at(c, o.w, -o.s[0] - 14, o.s[0] + 14, o.s[1] * 2 + 60, 6); }
  function bowAt(c, i) { var o = sheet(i); if (ok(o.b)) at(c, o.b, -o.s[0] - 14, o.s[0] + 14, o.s[1] * 2 + 145, 6); }
  function box(o, t) {
    var s = size(slips.length + 1), k = s[0] / 139; if (!ok('boxopen') || !ok('lid')) { if (late('boxopen') || late('lid')) flatPlain(o); return; } g.save(); g.translate(0, -20); g.scale(k, k); g.translate(0, 20); g.save(); g.beginPath(); var rise = -224 - 90 * Math.min(1, o * 2.5); g.rect(-160, rise, 320, 240 - rise); g.clip(); at(g, 'boxopen', -150, 150, 300, 6); g.restore();
    if (o > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = o * (.62 + (P.reduce ? 0 : .08 * Math.sin(t * 3))); var y = -226, l = g.createRadialGradient(0, y, 4, 0, y, 210); l.addColorStop(0, 'rgba(255,214,130,.85)'); l.addColorStop(.3, 'rgba(255,170,70,.34)'); l.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = l; g.fillRect(-220, y - 210, 440, 420); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    if (o < 1) { var e = ease(o); g.globalAlpha = Math.min(1, (1 - o) * 2.4); g.translate(e * 70, -e * 190); g.rotate(e * .5); at(g, 'lid', -150, 150, 300, 6); } g.restore(); g.globalAlpha = 1;
  }
  /* The top layer goes through its own canvas, so the torn edge can throw a shadow on the layer below. */
  function top(i) {
    var s = size(i), any = torn.some(Boolean); if (!any) { wrapAt(g, i); return; }
    var z = D.S * Math.min(devicePixelRatio || 1, 2), W = Math.ceil(350 * z), H = Math.ceil(345 * z); [0, 1].forEach(function (q) { var c = off[q] || (off[q] = document.createElement('canvas')); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } });
    var a = off[0].getContext('2d'), b = off[1].getContext('2d'); [a, b].forEach(function (c) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); c.setTransform(z, 0, 0, z, 175 * z, 340 * z); });
    wrapAt(a, i); a.globalCompositeOperation = 'source-in'; a.fillStyle = '#efe5d3'; a.fillRect(-175, -340, 350, 345); a.globalCompositeOperation = 'destination-in'; paper(a, s, false); a.fill(); a.globalCompositeOperation = 'source-over';
    wrapAt(b, i); b.globalCompositeOperation = 'destination-in'; paper(b, s, true); b.fill(); a.drawImage(off[1], -175, -340, W / z, H / z);
    g.save(); g.shadowColor = 'rgba(12,4,0,.6)'; g.shadowBlur = 11 * z; g.shadowOffsetX = 2 * z; g.shadowOffsetY = 5 * z; g.drawImage(off[0], -175, -340, W / z, H / z); g.restore();
    torn.forEach(function (v, q) { // 撕到的地方，纸卷起来
      if (v <= 0 || v >= 1 || !ok('roll')) return; var h = s[1] * 2 / 3, r = 15 + 25 * v, x = dir[q] * (-s[0] + v * s[0] * 2 + r * .35), y = -20 - s[1] * 2 + (q + .5) * h, k = (h + 14) / 86; g.save(); g.shadowColor = 'rgba(12,4,0,.55)'; g.shadowBlur = 12 * z; g.shadowOffsetX = dir[q] * 7 * z; g.shadowOffsetY = 5 * z; g.translate(x, y); g.rotate(dir[q] * .05 + (P.reduce ? 0 : Math.sin(v * 20) * .02)); g.scale(dir[q] * r / 19, k); g.drawImage(pic.roll, -30, -55, 60, 110); g.restore();
    });
  }
  function toss(b, i) { if (P.reduce) return; var s = size(i); for (var k = 0; k < 2; k++) scraps.push({ n: 'scrap_' + i % 5, q: (b + k) % 3, x: (Math.random() * 2 - 1) * s[0] * .8, y: -20 - s[1] * 2 + (b + .5) * s[1] * 2 / 3, vx: (k ? -1 : 1) * dir[b] * (60 + Math.random() * 190), vy: -170 - Math.random() * 150, a: 0, r: Math.random() * 6, vr: (Math.random() - .5) * 9, z: .62 + Math.random() * .3, floor: 14 + Math.random() * 62, rest: false }); if (scraps.length > 10) scraps.splice(0, scraps.length - 10); }
  function litter(dt, front) {
    scraps.forEach(function (o) {
      if (!front !== !!(o.rest && o.floor < 20)) return; if (!o.rest) { o.vy += 640 * dt; o.vx *= 1 - dt * 1.5; o.vy *= 1 - dt * 1.1; o.x += o.vx * dt; o.y += o.vy * dt; o.r += o.vr * dt; if (o.y > o.floor && o.vy > 0) { o.y = o.floor; o.rest = true; } o.x = Math.max(-205, Math.min(205, o.x)); }
      if (!ok(o.n)) return; var im = pic[o.n], cw = im.naturalWidth / 3, sq = o.rest ? .72 : .75 + .25 * Math.cos(o.r * 1.7); if (o.rest) { g.fillStyle = 'rgba(14,5,0,.30)'; D.ell(o.x, o.y + 12, 52 * o.z, 9); } g.save(); g.translate(o.x, o.y); g.rotate(o.rest ? Math.sin(o.r) * .5 : o.r); g.scale(o.z, o.z * sq); g.drawImage(im, o.q * cw, 0, cw, im.naturalHeight, -68, -68, 136, 136); g.restore();
    });
  }
  function draw(dt, t) {
    var total = slips.length + 1, mus = mode === 'music' && !P.reduce, v = tall ? 'table-tall' : 'table-wide', x0 = tall ? -225 : -900, x1 = tall ? 225 : 400, hi = tall ? 760 : 700, lo = tall ? -170 : -130; get(v); D.page(); g.fillStyle = '#160d08'; g.fillRect(0, 0, D.W, D.H); D.scene(); g.imageSmoothingQuality = 'high';
    if (ok(v)) at(g, v, x0, x1, hi, lo); else if (ok('tiny' + v.slice(5))) at(g, 'tiny' + v.slice(5), x0, x1, hi, lo);
    if (!P.reduce) { g.globalCompositeOperation = 'lighter'; for (var i = 0; i < 16; i++) { var bx = tall || i % 2 ? (hash(i) - .5) * 430 : -hash(i) * 860, by = -250 - hash(i + 30) * 380 - ((t * 5 * (1 + hash(i + 7))) % 60), br = 9 + hash(i + 60) * 17; g.globalAlpha = (.05 + .07 * (1 + Math.sin(t * (mus ? 5.6 : .9) + i * 2))) * (mus ? 1.5 : 1); g.fillStyle = i % 3 ? '#ffb45a' : '#ff7a4a'; D.ell(bx, by, br, br); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    var b = mus ? Math.abs(Math.sin(t * 5.6)) : 0, s = size(Math.min(layer, total)), kx = s[0] / 150; if (ok('shade')) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1 - b * .35; g.save(); g.translate(0, -20); g.scale(kx * (1 - b * .05), 1 - b * .1); g.translate(0, 20); at(g, 'shade', -300, 300, 150, -110); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } else { g.fillStyle = 'rgba(0,0,0,.35)'; D.ell(0, -16, s[0] * 1.1, 13); }
    litter(dt, false); g.save(); g.translate(mus ? Math.sin(t * 2.8) * 22 : 0, -b * 20); g.translate(0, -20); g.rotate(mus ? Math.sin(t * 2.8) * .075 : mode === 'tear' && !P.reduce && !torn.some(Boolean) ? Math.sin(t * 30) * .007 : 0); pop = Math.max(0, pop - dt * 2.6); var z = 1 + Math.sin(pop * 9.4) * pop * .05; g.scale(z, 2 - z); g.translate(0, 20);
    if (layer < total) {
      var on = ok(sheet(layer).w), next = layer + 1 < total; if (torn.some(Boolean)) { untie = Math.min(1, untie + dt * 2.6); bare = torn[0] >= 1 ? Math.min(1, bare + dt * 4) : 0; } else { untie = 0; bare = 0; }
      if (!on) { if (late(sheet(layer).w)) { if (next) { flatWrap(layer + 1); } else flatPlain(0); g.save(); if (torn.some(Boolean)) flatRest(layer); flatWrap(layer); g.restore(); if (!torn.some(Boolean)) flatRibbon(layer); } }
      else {
        if (torn.some(Boolean)) { if (next) { if (ok(sheet(layer + 1).w)) wrapAt(g, layer + 1); if (bare) { g.save(); g.globalAlpha = Math.min(1, bare * 2); var n = size(layer + 1), q = P.reduce ? 1 : 1 + Math.sin(bare * 3.14) * .12; g.translate(0, -20 - n[1] * 2); g.scale(q, q); g.translate(0, 20 + n[1] * 2); bowAt(g, layer + 1); g.restore(); } } else box(0, t); }
        top(layer); if (untie < 1) { g.save(); g.globalAlpha = 1 - untie * untie; var u = P.reduce ? 0 : ease(untie); g.translate(u * 60, u * 120 - Math.sin(u * 3.14) * 60); g.rotate(u * .5); bowAt(g, layer); g.restore(); }
      }
    } else { lid = Math.min(1, lid + dt * 1.5); box(lid, t); }
    g.restore(); litter(dt, true);
    if (mus && ok('notes')) for (i = 0; i < 6; i++) { var a = (t * .33 + i / 6) % 1, nx = Math.sin(i * 2.4 + a * 1.6) * 165, ny = -150 - a * 330; g.save(); g.globalAlpha = Math.sin(a * 3.14); g.translate(nx, ny); g.rotate(Math.sin(t * 2 + i) * .22); g.scale(.62, .62); var nw = pic.notes.naturalWidth / 2; g.drawImage(pic.notes, i % 2 * nw, 0, nw, pic.notes.naturalHeight, -62, -70, 125, 140); g.restore(); }
    if (glow.length) { g.globalCompositeOperation = 'lighter'; glow = glow.filter(function (o) { o.a += dt; return o.a < o.life; }); glow.forEach(function (o) { var k = o.a / o.life; o.vy += 46 * dt; o.vx *= 1 - dt * .9; o.vy *= 1 - dt * .9; o.x += o.vx * dt; o.y += o.vy * dt; g.globalAlpha = Math.min(1, (1 - k) * 1.6) * (.55 + .45 * Math.sin(o.a * 13 + o.p)); g.fillStyle = 'rgba(255,170,70,.25)'; D.ell(o.x, o.y, o.r * 3.4, o.r * 3.4); g.fillStyle = '#ffdf9e'; D.ell(o.x, o.y, o.r, o.r); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    D.drawBits(dt); D.page(); var l = D.wide ? g.createLinearGradient(0, 0, D.W * .58, 0) : g.createLinearGradient(0, 0, 0, D.H * .30); l.addColorStop(0, 'rgba(20,9,4,.76)'); l.addColorStop(.6, 'rgba(20,9,4,.44)'); l.addColorStop(1, 'rgba(20,9,4,0)'); g.fillStyle = l; g.fillRect(0, 0, D.W, D.H); D.scene();
  }
  function burst() { if (P.reduce) return; for (var i = 0; i < 90; i++) glow.push({ x: (Math.random() - .5) * 170, y: -210, vx: (Math.random() - .5) * 210, vy: -90 - Math.random() * 290, a: 0, life: 1.4 + Math.random() * 2.2, r: .9 + Math.random() * 1.8, p: Math.random() * 6 }); }

  /* The flat stand-in, used only when a picture is missing. */
  function flatWrap(i) { // 一层包装纸
    var s = size(i), c = PAPER[i % PAPER.length], x = -s[0], y = -20 - s[1] * 2, w = s[0] * 2, h = s[1] * 2, k; g.fillStyle = c[0]; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = c[1]; g.globalAlpha = .9;
    if (c[2] === 'stripe') for (k = -h; k < w; k += 52) D.poly([[x + k, y + h], [x + k + 20, y + h], [x + k + h + 20, y], [x + k + h, y]]);
    if (c[2] === 'dot') for (k = 0; k < 70; k++) D.ell(x + 18 + (k % 8) * 42 + (Math.floor(k / 8) % 2) * 21, y + 16 + Math.floor(k / 8) * 34, 7, 7);
    if (c[2] === 'check') { g.globalAlpha = .45; for (k = 0; k < 9; k++) { g.fillRect(x + k * 46, y, 16, h); g.fillRect(x, y + k * 46, w, 16); } }
    if (c[2] === 'star') for (k = 0; k < 42; k++) { var X = x + 24 + (k % 6) * 56 + (Math.floor(k / 6) % 2) * 28, Y = y + 22 + Math.floor(k / 6) * 42, q = []; for (var j = 0; j < 10; j++) q.push([X + Math.sin(j * .628) * (j % 2 ? 4 : 10), Y - Math.cos(j * .628) * (j % 2 ? 4 : 10)]); D.poly(q); }
    g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + w - 26, y, 26, h); g.fillRect(x, y + h - 20, w, 20); g.restore();
  }
  function flatRibbon(i) { var s = size(i), c = PAPER[(i + 3) % PAPER.length][0], y = -20 - s[1] * 2; g.fillStyle = c; g.fillRect(-15, y, 30, s[1] * 2); g.beginPath(); [-1, 1].forEach(function (k) { g.moveTo(0, y); g.bezierCurveTo(k * 26, y - 62, k * 92, y - 48, k * 66, y - 8); g.quadraticCurveTo(k * 40, y + 10, 0, y); }); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; D.ell(0, y - 2, 15, 13); }
  /* The paper that is still on: each of three bands, shorter where it has been torn, with a ragged edge. */
  function flatRest(i) { var s = size(i), h = s[1] * 2 / 3; g.beginPath(); torn.forEach(function (v, b) { if (v >= 1) return; var y = -20 - s[1] * 2 + b * h, x0 = -s[0], x1 = s[0], cut = v * s[0] * 2; if (v && dir[b] > 0) x0 += cut; if (v && dir[b] < 0) x1 -= cut; g.moveTo(x0, y); g.lineTo(x1, y); for (var k = 0; k <= 6; k++) g.lineTo(x1 - (v && dir[b] < 0 && k % 2 ? 9 : 0), y + h * k / 6); for (k = 6; k >= 0; k--) g.lineTo(x0 + (v && dir[b] > 0 && k % 2 ? 9 : 0), y + h * k / 6); g.closePath(); }); g.clip(); }
  function flatPlain(o) { var s = size(slips.length + 1), y = -20 - s[1] * 1.7; if (o > .02) { g.fillStyle = '#5d3a1c'; g.fillRect(-s[0] + 6, y - 14, s[0] * 2 - 12, 40); g.globalAlpha = o * .8; var l = g.createLinearGradient(0, y - 190, 0, y); l.addColorStop(0, 'rgba(255,232,150,0)'); l.addColorStop(1, 'rgba(255,232,150,.9)'); g.fillStyle = l; D.poly([[-s[0] + 6, y], [s[0] - 6, y], [s[0] + 60, y - 190], [-s[0] - 60, y - 190]]); g.globalAlpha = 1; } g.fillStyle = '#d9a15f'; g.fillRect(-s[0], y, s[0] * 2, -20 - y); g.fillStyle = '#efc98f'; g.fillRect(-14, y, 28, 60); g.save(); g.translate(-s[0] - 6, y); g.rotate(-o * 1.9); g.fillStyle = '#c58b49'; g.fillRect(0, -26, s[0] * 2 + 12, 28); g.restore(); }
  /* Trying it out: two layers instead of five, and the music stops sooner. */
  if (Y) {
    document.addEventListener('try:start', function () { trying = true; S.hear(); shown(P.state, 'try'); });
    document.addEventListener('try:stop', function () { trying = false; shown(P.state, P.step()); });
  }
  P.start(); if (document.fonts) document.fonts.ready.then(place); D.loop(function (dt, t) {
    fit(dt); if (trying && mode === 'music') S.level('music', 1, .02); // the first time, the tune may arrive after the button
    if (mode === 'music') { left -= dt; beat -= dt; if (beat <= 0 && !S.has('music')) { var n = TUNE[idx++ % TUNE.length]; beat += n[1] * .23; D.note(n[0], Math.min(.5, n[1] * .24), .13); if (n[1] >= 1) D.note(n[0] / 2, .16, .05, 'sine'); } if (left <= 0) stop(); }
    draw(dt, t);
  });
  window.__play = { get trying() { return trying; }, get sounds() { return S.names; }, get mode() { return mode; }, get layer() { return layer; }, hurry: function () { left = Math.min(left, .05); }, get spot() { var s = size(layer); return [D.X, D.Y - 20 * D.S, D.S, s[0], s[1]]; } };
})();
