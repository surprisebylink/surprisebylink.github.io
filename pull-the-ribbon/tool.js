/* A gift box with a bow. Pull it loose, follow the ribbon through a snowy forest to a lit cabin, and look up: it writes the words.
   The picture is drawn live by journey3d.min.js. If the phone cannot do that, or asks for less motion, flat.js shows the quieter version.
   The joined-up alphabet was drawn for this page. The words come from the link after "#r=". Nothing is uploaded. */
(function () {
  'use strict';
  var body = document.body, art = document.getElementById('art');
  function script(src, ok, no) { var e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.body.appendChild(e); }
  /* Somebody opened a present: show that at once, while the picture is still on its way. */
  var gift = window.SurpriseLink.read('r'), KEEP = 'ribbon-kept', LOST = 'ribbon-lost', kept = null, lost = 0;
  if (gift && typeof gift.m === 'string' && gift.m.trim()) { body.classList.add('is-recipient', 'is-late'); document.getElementById('say').textContent = 'One moment.'; document.getElementById('stage').style.setProperty('--say', '#33202a'); }
  /* If the phone drops the picture, the page is loaded again once, and after that in the quieter version. It carries on where it was. */
  try { lost = +sessionStorage.getItem(LOST) || 0; kept = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP); } catch (e) { kept = null; }
  if (kept && kept.hash !== location.hash) kept = null;
  if (kept && kept.form) Object.keys(kept.form).forEach(function (k) { var e = document.getElementById(k) || document.querySelector('input[name="' + k + '"][value="' + kept.form[k] + '"]'); if (!e) return; if (e.type === 'radio') e.checked = true; else e.value = kept.form[k]; });
  window.RibbonAtEnd = !!(kept && kept.end);
  function dropped(end) {
    var form = {}; if (!body.classList.contains('is-recipient')) document.querySelectorAll('#controls input, #controls textarea').forEach(function (e) { if (e.type === 'radio') { if (e.checked) form[e.name] = e.value; } else if (e.id) form[e.id] = e.value; });
    try { sessionStorage.setItem(LOST, lost + 1); sessionStorage.setItem(KEEP, JSON.stringify({ hash: location.hash, end: end, form: form })); } catch (e) { return; }
    location.reload();
  }
  function flat() { body.classList.add('is-simple'); script('flat.js'); }
  function able() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { return false; } }
  if (window.Motion.reduce || lost > 1 || !able() || /[?&]flat\b/.test(location.search)) return flat();
  script('journey3d.min.js', function () { try { play(); } catch (e) { if (window.console) console.warn(e); if (!window.__play) flat(); } }, flat);

  function play() {
    var ABC = {
    a: [9, 'M0 10C2 9.600 4 5 6.500 5.200C2.500 4.200 1.200 10 3.800 10C5.500 10 6.400 7 6.600 5.200C6.200 8 6.300 10 9 10'],
    b: [8.4, 'M0 10C3 8 5 2 3.800 0C2.200-.6 1.800 5 2.200 8C2.400 10.600 6.400 10.600 6.300 7.400C6.200 5.200 3.400 5.400 2.500 8.200C4 10.400 6.500 10 8.400 10'],
    c: [7.8, 'M0 10C2 9 4 5 6.200 5.900C4.500 4 1.600 6 2 8.200C2.400 10.600 5.500 10.200 7.800 10'],
    d: [9.4, 'M0 10C2 9.600 4 5 6.500 5.400C2.500 4.200 1.200 10 3.800 10C6 10 7.600 3 7.500 0C6.600 4 6 10 9.400 10'],
    e: [7.6, 'M0 10C3 9.500 6 7 5.200 5.400C4.200 4 1.800 6 2 8.200C2.300 10.600 5.300 10.200 7.600 10'],
    f: [7.4, 'M0 10C3 8 6 2 4.600 .2C3-.8 2.500 6 2.500 13.500C2.700 16 5 14 4.300 11C4 9.700 5.500 10 7.400 10'],
    g: [9.2, 'M0 10C2 9.600 4 5 6.500 5.200C2.500 4.200 1.200 10 3.800 10C5.500 10 6.400 7 6.600 5.200C6.500 9 6.600 14.500 4.400 15C2 15 4 11.500 9.200 10'],
    h: [8.6, 'M0 10C3 8 5 2 3.800 0C2.200-.6 2 5 1.800 10C2.600 6.500 5.800 3.800 6 6.500C6.100 8.500 5.500 10 8.600 10'],
    i: [5.8, 'M0 10C1.600 9 3 7 3.400 5C3 8 3 10 5.800 10M3.500 2.400L4.200 2.900'],
    j: [5.8, 'M0 10C1.600 9 3 7 3.400 5C3.400 9 3.600 14.500 1.400 15C-.6 15 1 11.500 5.800 10M3.500 2.400L4.200 2.900'],
    k: [8.2, 'M0 10C3 8 5 2 3.800 0C2.200-.6 2 5 1.800 10C2.600 7 5.700 4 5.900 5.800C5.900 7.400 3.600 7.600 2.700 7.600C4.500 7.600 5 10 8.200 10'],
    l: [6, 'M0 10C3 8 5 2 3.800 0C2.200-.6 1.600 4 1.900 8C2.200 10.400 4 10 6 10'],
    m: [11, 'M0 10C1 8 1.800 5 2.600 5.200C3.400 5.400 2.400 8 2 10C2.800 7 4.800 4.400 5.400 5.600C5.800 6.600 5.200 8.500 4.900 10C5.600 7 7.800 4.400 8.500 5.600C9 7 7.800 10 11 10'],
    n: [8.2, 'M0 10C1 8 1.800 5 2.600 5.200C3.400 5.400 2.400 8 2 10C2.800 7 5 4.400 5.700 5.600C6.200 7 5 10 8.200 10'],
    o: [9, 'M0 10C1.600 10.100 3 10.300 4.600 10.300C8.200 10.300 8.200 4.900 4.900 4.900C1.500 4.900 1.500 10.300 4.900 10.300C6.600 10.300 7.600 10 9 10'],
    p: [9, 'M0 10C1.600 9 3 7 3.400 5C3 9 2.600 12 2.400 15C2.600 11 3 6 5.400 5.200C8 5 7.600 10 5 10C4 10 3.400 9.600 3.100 9C4.500 10.400 7 10 9 10'],
    q: [9.4, 'M0 10C2 9.600 4 5 6.500 5.200C2.500 4.200 1.200 10 3.800 10C5.500 10 6.400 7 6.600 5.200C6.300 9 6 12 6.200 15C7.600 14 7 11 9.400 10'],
    r: [7.6, 'M0 10C1.500 9 2.500 6 2.700 3.900C3.100 5.900 5 5.900 6 5C5.300 7 4.700 10 7.600 10'],
    s: [7.2, 'M0 10C2 9 3.600 6.500 4 4.500C4 6.500 6.200 8 5.100 9.600C4.100 10.700 2.400 10.200 1.800 9.200C3.500 10.400 5.500 10 7.200 10'],
    t: [6.6, 'M0 10C2 8 3.600 4 3.900 .8C3.200 5 2.200 10 4.400 10C5.200 10 5.800 10 6.600 10M1.300 4L6.600 3.500'],
    u: [9.2, 'M0 10C1.600 9 2.800 7 3 5C2.400 8 2.200 10 4 10C5.800 10 6.800 7 7 5C6.600 8 6.600 10 9.200 10'],
    v: [8.6, 'M0 10C1.500 10 2.700 10.100 3.900 10.100L1.500 5L3.900 10.100L6.500 5C6.700 4.600 7.200 4.600 7.500 4.900C7.200 4.600 6.700 4.600 6.500 5L3.900 10.100C5.500 10.100 7 10 8.600 10'],
    w: [11.8, 'M0 10C1.600 9 2.600 7 2.800 5C2.200 8 2.200 10 3.700 10C5.200 10 6 7.500 6.200 5C5.600 8 5.700 10 7.200 10C8.900 10 9.700 7 9.400 5C9.600 6.600 10.300 9.400 11.800 10'],
    x: [8, 'M0 10C1.400 8 2.200 5 3.200 5.200C4.600 5.600 4.400 10 6 10C6.700 10 7.300 10 8 10M6.500 5.200L1.500 10'],
    y: [9.4, 'M0 10C1.600 9 2.800 7 3 5C2.400 8 2.200 10 4 10C5.800 10 6.800 7 7 5C7 9 7.200 14.500 5 15C2.600 15 4.600 11.500 9.400 10'],
    z: [8.4, 'M0 10C1.600 9 2.400 6 3.600 5.200C5.400 5 5.200 7.500 2.600 10C5.200 9 6 11 5.400 13C4.800 15.500 2.600 15 3 13.500C3.400 12 6 10.400 8.400 10'],
    0: [8, 'M0 10C2.600 10-.4 1.500 4 1.500C8 1.500 7.500 10 4 10C1.500 10 1 6 2 4M4 10L8 10'], 1: [5, 'M0 10L.6 10M1.200 4L3.200 1.500L2.900 10L5 10'], 2: [8, 'M0 10L.6 10M1.200 4C1.500 .6 7 .6 6.200 4C5.600 6.500 2 8 1 10L8 10'], 3: [7.6, 'M0 10L.6 10M1.200 2.600C3.500 .4 7.500 3 3.500 5.300C8.500 5.500 6 11.500 1 9.300M4 10L7.600 10'], 4: [8, 'M0 10L.6 10M4.500 1.500L1 7L7.200 7M5.500 4.500L5.200 10L8 10'],
    5: [7.6, 'M0 10L.6 10M6.500 1.500L2.400 1.500L1.800 5C7.500 3.800 7.500 11.500 1.200 9.400M4 10L7.600 10'], 6: [8, 'M0 10L.6 10M5.800 1.500C2 3 .6 7 1.800 8.800C3.400 11 7 9.800 6.400 7C5.600 4.800 2 5.500 1.500 7.800M4 10L8 10'], 7: [7.2, 'M0 10L.6 10M1 1.500L6.800 1.500L3 10L7.200 10'], 8: [7.8, 'M0 10L.6 10M4 5.300C-.4 3.800 2 1.500 4 1.500C6 1.500 8.300 3.800 4 5.300C-.8 7 1.600 10 4 10C6.400 10 8.600 7 4 5.300M4.500 10L7.800 10'], 9: [7.6, 'M0 10L.6 10M6.400 3.200C5 .4 .6 1.400 1.300 4.200C2 6.400 6 6 6.400 3.200C6.700 6 5 9 2.400 10L7.600 10'],
    '!': [3.6, 'M0 10L.4 10M2.600 1.500L1.900 7M1.600 9.400L1.600 10'], '?': [6, 'M0 10L.4 10M1 3.400C1.300 .6 6 .8 5.400 3.800C5 5.600 3 5.400 2.800 7.200M2.600 9.400L2.600 10'], '&': [8.4, 'M0 10L.4 10M7.400 10L2.200 3.600C.6 .6 5.800 .4 5 3.200C4.200 5.400 .8 6 .8 8C1.200 11 6 10.600 7 6.800M7.400 10L8.400 10'], "'": [2.4, 'M0 10L2.400 10M1.700 0L1.300 2.400'], '-': [5, 'M0 10L.3 10M.8 7.200L4.200 7.200'], '.': [2.6, 'M0 10L2.600 10'], ',': [2.6, 'M0 10L2.600 10M1.600 10L.9 12']
  };
    var COLORS = ['red', 'green', 'blue', 'gold'], $ = function (i) { return document.getElementById(i); }, J = window.Journey3D.mount(art), T = J.T, P, S, view = $('stage');
    var stage = 'tied', at = 0, pull = 0, grab = null, held = false, sway = 0, swayTo = 0, speed = .6, rub = 0, clock = 0, last = 0, W = 0, H = 0, D = 0, built = '', lines = [], byKey = false, timers = [], heldFor = 0, slow = 0, frames = 0, words = null;
    var probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), CACHE = {};
    function later(ms, f) { timers.push(setTimeout(f, ms)); }
    function plain(s) { return s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\u2013|\u2014/g, '-').replace(/\u00df/g, 'ss').replace(/\u00e6/g, 'ae').replace(/\u0153/g, 'oe').replace(/\u00f8/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
    function odd(s) { return Array.from(plain(s)).find(function (c) { return c !== ' ' && !Object.prototype.hasOwnProperty.call(ABC, c); }); }
    function glyph(c) {
      if (CACHE[c]) return CACHE[c];
      var parts = ABC[c][1].split('M').slice(1).map(function (d) { probe.setAttribute('d', 'M' + d); var n = Math.max(2, Math.ceil(probe.getTotalLength() / .3)), o = []; for (var i = 0; i <= n; i++) { var p = probe.getPointAtLength(probe.getTotalLength() * i / n); o.push([p.x, p.y]); } return o; });
      return CACHE[c] = { w: ABC[c][0], main: parts[0], more: parts.slice(1) };
    }
    function width(l) { return l.reduce(function (a, w) { return a + Array.from(w).reduce(function (b, c) { return b + ABC[c][0]; }, 0); }, 0) + (l.length - 1) * 4.5; }
    /* Lays the words out in the space there is; every line becomes one long path of points. */
    function build() {
      var key = [P.state.m, W, H, P.isRecipient].join('|'); if (key === built) return; built = key;
      var wide = W / H > 1.15, top = P.isRecipient ? (wide ? H * .09 : 104) : (wide ? 40 : 54), area = wide ? [W * .16, top, W * .68, H * .44] : [16, top, W - 32, H * .37], list = plain(P.state.m || 'your words').split(' ').filter(function (w) { return w; }), best = null;
      for (var n = 1; n <= Math.min(4, list.length); n++) {
        var goal = width(list) / n, L = [], l = []; list.forEach(function (w) { if (l.length && L.length < n - 1 && width(l.concat(w)) > goal * 1.15) { L.push(l); l = []; } l.push(w); }); L.push(l);
        var k = Math.min(area[2] / (Math.max.apply(null, L.map(width)) + 21), area[3] / (L.length * 15.5 + 3), 19); if (!best || k > best.k) best = { L: L, k: k };
      }
      var z = best.k, y0 = area[1] + (area[3] - best.L.length * 15.5 * z) / 2, total = 0;
      lines = best.L.map(function (ws, i) {
        var x = 0, p = [], more = []; ws.forEach(function (w, j) { if (j) x += 4.5; Array.from(w).forEach(function (c) { var q = glyph(c); q.main.forEach(function (a) { p.push([a[0] + x, a[1]]); }); q.more.forEach(function (m) { more.push({ at: p.length, p: m.map(function (a) { return [a[0] + x, a[1]]; }) }); }); x += q.w; }); });
        var lead = [], tail = [], t; for (t = 0; t < 1; t += .05) lead.push([-9 + 9 * t, 10 + Math.sin(t * 6.28) * 1.3]); for (t = .05; t <= 1; t += .05) tail.push([x + 7 * t, 10 - Math.sin(t * 5.5) * 1.9]); more.forEach(function (m) { m.at += lead.length; });
        p = lead.concat(p, tail); for (var r = 0; r < 2; r++) p = p.map(function (a, n) { var b = p[n - 1] || a, c = p[n + 1] || a; return [(a[0] * 2 + b[0] + c[0]) / 4, (a[1] * 2 + b[1] + c[1]) / 4]; });
        var ox = area[0] + (area[2] - x * z) / 2, oy = y0 + i * 15.5 * z, put = function (a) { return [ox + (a[0] - (a[1] - 10) * .22) * z, oy + a[1] * z]; }, o = { p: p.map(put), more: more.map(function (m) { return { at: m.at, p: m.p.map(put) }; }), from: total, w: z * .66 }; total += p.length; return o;
      });
      J.words(lines);
    }

    function help(s, shy) { var b = $('help'); b.hidden = !s; b.classList.toggle('is-shy', !!shy); if (s) b.textContent = s; }
    function card(text, from) { $('card').hidden = !text; $('c-to').textContent = ''; $('c-text').textContent = text || ''; $('c-from').textContent = from || ''; }
    function ink() { view.style.setProperty('--say', at < T.forest - .2 ? '#33202a' : '#fff'); }
    function untie() { if (stage !== 'tied') return; stage = 'go'; at = Math.max(at, .01); grab = null; pull = 1; P.say(''); help(''); body.classList.add('is-late'); S.play('fly', .9); }
    function offer() { if (stage === 'tied' && !grab) help('Pull the ribbon'); }
    function finish() {
      stage = 'done'; at = T.end; $('plain').textContent = P.state.m; S.duck(1.2); S.play('open', .75);
      later(700, function () { card(P.state.n || (P.state.f && 'From ' + P.state.f), P.state.n && P.state.f); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } });
    }
    $('help').addEventListener('click', function (e) { byKey = e.detail === 0; S.hear(); if (stage === 'go') { at = Math.max(at, T.write - .5); help(''); } else untie(); });

    P = window.SurprisePlay({
      key: 'r', first: 'words', share: ['There is a box for you', 'I wrapped something for you. Pull the ribbon.'],
      title: function () { return 'There is a box for you'; },
      read: function (v, r) { return { m: v('f-m'), n: v('f-note'), to: v('f-to'), f: v('f-from'), c: r('silk') }; },
      normalize: function (d) { return { m: P.text(d.m, 28), n: P.text(d.n, 120), to: P.text(d.to, 20), f: P.text(d.f, 24), c: COLORS.indexOf(d.c) >= 0 ? d.c : 'red' }; },
      pack: function (s) { var o = { m: s.m }; ['n', 'to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'red') o.c = s.c; return o; },
      missing: function (s) { var x = s.m && odd(s.m); return !s.m ? ['words', 'Write the words for the ribbon'] : x ? ['words', 'The ribbon cannot write \u201c' + x + '\u201d yet'] : null; },
      show: function (s, step) {
        timers.forEach(clearTimeout); timers = []; body.classList.remove('is-late'); $('plain').textContent = ''; grab = null; held = false; pull = 0; heldFor = 0; speed = .6; sway = swayTo = 0;
        if (odd(s.m)) s = P.state = Object.assign({}, s, { m: Array.from(plain(s.m)).filter(function (c) { return c === ' ' || ABC[c]; }).join('').trim() });
        var look = s.c + '|' + s.to; if (look !== words) { words = look; J.set({ c: s.c, to: s.to }); }
        if (step) { stage = step === 'box' ? 'shown' : 'done'; at = step === 'box' ? 0 : T.end; P.say(''); help(''); card(step === 'box' ? s.n || (s.f && 'From ' + s.f) : '', s.n && s.f); ink(); return; }
        stage = 'tied'; at = 0; told = ''; card(''); P.say(s.to ? s.to + ', pull the ribbon.' : 'Pull the ribbon.'); help('Pull the ribbon', true); ink(); later(3000, offer);
      }
    });
    S = window.PlaySound(P, { music: [.15, 20.78, .34, 1], slide: [.15, .87, .5] }, ['slide', 'fly', 'open', 'music']);

    function spot(e) { var r = art.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    art.addEventListener('pointerdown', function (e) { if (!P.isRecipient) return; S.hear(); byKey = false; var p = spot(e); try { art.setPointerCapture(e.pointerId); } catch (x) {} if (stage === 'tied') { grab = p; help(''); } else if (stage === 'go') { held = true; grab = p; } });
    art.addEventListener('pointermove', function (e) {
      if (!grab) return; var p = spot(e), d = Math.hypot(p[0] - grab[0], p[1] - grab[1]);
      if (stage === 'tied') { var k = Math.min(1, d / Math.min(150, W * .36)); if (Math.abs(k - pull) > .01) rub = 1; pull = Math.max(pull * .98, k); if (pull >= 1) { untie(); held = true; grab = p; } }
      else swayTo = Math.max(-1, Math.min(1, (p[0] - grab[0]) / (W * .35)));
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { art.addEventListener(n, function () { if (grab && stage === 'tied') { if (pull > .15) P.say('Further. All the way.'); offer(); } grab = null; held = false; swayTo = 0; }); });
    addEventListener('keydown', function (e) { if (stage === 'go' && (e.key === 'ArrowUp' || e.key === ' ') && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)) { held = true; e.preventDefault(); } }); addEventListener('keyup', function (e) { if (e.key === 'ArrowUp' || e.key === ' ') held = false; });

    var told = '';
    function tell() { // short lines on the way
      if (stage !== 'go' || !P.isRecipient) return; var s = at < T.forest + .2 ? '' : at < T.clear - 1 ? (heldFor > .8 ? '' : 'Hold to go faster.') : at > T.clear + .4 && at < T.write ? 'Look up.' : ''; if (s !== told) { told = s; P.say(s); }
      var skip = at > T.forest + .3 && at < T.clear; if (skip !== !$('help').hidden) help(skip ? 'Skip to the words' : '');
    }
    function frame(now) {
      requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!P.seen) return; clock += dt;
      var w = view.clientWidth, h = view.clientHeight, d = Math.min(devicePixelRatio || 1, 1.75) * (slow ? .62 : 1); if (!w || !h) return; if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; J.size(w, h, d); built = ''; } build();
      if (stage === 'go') { // too slow for this phone: fewer pixels
        frames++; if (!slow && frames > 20 && frames < 200 && dt > .042) { frames += 4; if (++heavy > 14) slow = 1; }
        var run = at > T.forest && at < T.clear - .5; if (held && run) heldFor += dt; speed += ((run ? (held ? 1.35 : .62) : 1) - speed) * Math.min(1, dt * 3); at += dt * speed; if (at >= T.end - .7) finish();
      }
      if (stage === 'tied' && !grab) pull += (0 - pull) * Math.min(1, dt * 7); rub *= Math.exp(-dt * 9); S.level('slide', stage === 'tied' && grab && rub > .25 ? 1 : 0, .05);
      sway += (swayTo - sway) * Math.min(1, dt * 4); ink(); tell(); J.draw(at, clock, pull, sway, stage === 'done' ? 1e6 : null);
    }
    var heavy = 0;
    art.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dropped(P.isRecipient && stage === 'done'); });
    body.classList.remove('is-late'); P.start(); if (window.RibbonAtEnd && P.isRecipient) { body.classList.add('is-late'); P.say(''); help(''); finish(); } requestAnimationFrame(frame);
    if (document.fonts) document.fonts.load('800 60px "Bricolage Grotesque"').then(function () { J.set({ c: P.state.c, to: P.state.to }); });
    window.__play = { get sounds() { return S.names; }, get stage() { return stage; }, get pull() { return pull; }, get at() { return at; }, jump: function (t) { at = t; }, get spot() { return J.tail(); }, get lines() { return lines.length; }, get ready() { return true; }, get slow() { return slow; }, J: J, get bounds() { var x = [], y = []; lines.forEach(function (l) { l.p.forEach(function (a) { x.push(a[0]); y.push(a[1]); }); }); return [Math.min.apply(null, x), Math.min.apply(null, y), Math.max.apply(null, x), Math.max.apply(null, y)].map(Math.round); } };
  }
})();
