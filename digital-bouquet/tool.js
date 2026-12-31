/* The bouquet that has to be watered.
   Maker: pick flowers and words, see the finished bouquet, copy the link.
   Recipient: drag a cloud over a dark garden. Each flower that opens gives up a word, then they gather into a bouquet.
   Everything is in the address after "#b=". Nothing is uploaded. */
(function () {
  'use strict';
  var L = window.SurpriseLink, M = window.Motion, F = window.Flowers;
  var $ = function (id) { return document.getElementById(id); };
  var clamp = F.clamp, mix = F.mix, soft = F.soft, odd = F.odd;

  var LIMITS = { m: 80, n: 140, t: 24, s: 40 }, LEAST = 3, MOST = 7;
  var MIXES = { garden: 'edcpl', love: 'rertl', sunny: 'sdtsd', wild: 'pclsdcp' };
  var DEFAULT_M = 'You make ordinary days better';

  var stage = $('stage'), canvas = $('scene'), ctx = canvas.getContext('2d'), line = $('line'), end = $('end');
  var bits = M.bits(stage);
  var state = { f: MIXES.garden, m: DEFAULT_M, n: '', t: '', s: '', p: 'kraft' };
  var T = window.SurpriseTry, trying = false;
  var recipient = false, mode = 'show';      // show, intro, rain, gather, end
  var W = 0, H = 0, D = 1, plants = [], tufts = [], drops = [], slots = [], nights, dawns, cloudPic;
  var time = 0, dawn = 1, k = 1, nest = { x: 0, y: 0, r: 40 };
  var cloud = { x: 0, y: 0, vx: 0, tx: 0, ty: 0, rain: false, wet: 0, auto: false, key: 0 };

  /* ---------- Data ---------- */
  function text(v, max) { return L.clean(v, max).replace(/[\uD800-\uDBFF]$/, ''); }
  function flowersOf(v) { return Array.from(String(v || '')).filter(function (c) { return Object.prototype.hasOwnProperty.call(F.KINDS, c); }).slice(0, MOST).join(''); }
  function normalize(r) {
    var f = flowersOf(r.f);
    return { f: f.length < LEAST ? MIXES.garden : f, m: text(r.m, LIMITS.m) || DEFAULT_M, n: text(r.n, LIMITS.n), t: text(r.t, LIMITS.t), s: text(r.s, LIMITS.s), p: Object.prototype.hasOwnProperty.call(F.PAPER, r.p) ? r.p : 'kraft' };
  }
  function pack() {
    var o = { v: 1, f: state.f, m: state.m };
    ['n', 't', 's'].forEach(function (q) { if (state[q]) o[q] = state[q]; });
    if (state.p !== 'kraft') o.p = state.p;
    return o;
  }

  /* ---------- Sound: soft plucks and quiet rain, made on the spot ---------- */
  var audio = null, hiss = null, muted = false, SCALE = [0, 4, 7, 12, 16, 19, 24];
  function wake() {
    if (audio || muted) return;
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
      var b = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), d = b.getChannelData(0), n = audio.createBufferSource(), low = audio.createBiquadFilter();
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      n.buffer = b; n.loop = true; low.type = 'lowpass'; low.frequency.value = 1500;
      hiss = audio.createGain(); hiss.gain.value = 0; n.connect(low); low.connect(hiss); hiss.connect(audio.destination); n.start();
    } catch (e) { audio = null; hiss = null; }
  }
  function note(n, when, long, loud) {
    if (!audio || muted) return;
    var t = audio.currentTime + (when || 0), g = audio.createGain();
    [[1, 1, 'sine'], [2, .25, 'triangle']].forEach(function (q) {
      var o = audio.createOscillator(), v = audio.createGain(); o.type = q[2]; o.frequency.value = 349.2 * Math.pow(2, n / 12) * q[0]; v.gain.value = q[1];
      o.connect(v); v.connect(g); o.start(t); o.stop(t + long + .05);
    });
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + long); g.connect(audio.destination);
  }

  /* ---------- The place ---------- */
  function ground(x, h, w) { return h * (.845 - .03 * Math.sin((x / w) * Math.PI) - .008 * Math.sin(x / w * 9)); }

  function backdrop(w, h, day) {
    var v = document.createElement('canvas'), q = Math.min(D, 1.5); v.width = Math.ceil(w * q); v.height = Math.ceil(h * q);
    var c = v.getContext('2d'); c.scale(q, q);
    var g = c.createLinearGradient(0, 0, 0, h * .86);
    (day ? [[0, '#3b3a86'], [.34, '#8a549c'], [.62, '#e47d86'], [.84, '#ffbf8a'], [1, '#ffe3ad']] : [[0, '#0b1436'], [.45, '#16305c'], [.8, '#2a5c7c'], [1, '#4a8790']]).forEach(function (s) { g.addColorStop(s[0], s[1]); });
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    var m = Math.min(w, h), x = w * (day ? .5 : .86), y = h * (day ? .74 : .33), r = m * (day ? .8 : .42);
    g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, day ? 'rgba(255,240,196,.95)' : 'rgba(190,214,255,.4)'); g.addColorStop(.35, day ? 'rgba(255,214,150,.4)' : 'rgba(150,190,250,.12)'); g.addColorStop(1, 'rgba(255,220,170,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (!day) {
      for (var i = 0; i < 90; i++) { c.globalAlpha = .25 + odd(i) * .7; c.fillStyle = '#fff'; c.beginPath(); c.arc(odd(i + 50) * w, Math.pow(odd(i + 90), 1.4) * h * .62, .5 + odd(i + 7) * 1.1, 0, 7); c.fill(); }
      c.globalAlpha = 1; c.fillStyle = '#fdf6dc'; c.beginPath(); c.arc(x, y, m * .052, 0, 7); c.fill();
      c.fillStyle = 'rgba(214,204,176,.55)'; [[-.018, -.012, .012], [.014, .012, .016], [.004, -.024, .007]].forEach(function (q2) { c.beginPath(); c.arc(x + q2[0] * m, y + q2[1] * m, q2[2] * m, 0, 7); c.fill(); });
    }
    /* Hills, far to near */
    (day ? ['#b9688f', '#8a4f83', '#5f4478'] : ['#234f6d', '#1a3f5a', '#133148']).forEach(function (col, n) {
      c.beginPath(); c.moveTo(0, h);
      for (var x2 = 0; x2 <= w + 8; x2 += 8) c.lineTo(x2, h * (.69 + n * .045) - Math.sin(x2 / w * (4.2 + n * 1.7) + n * 2.1) * h * .028 - Math.sin(x2 / w * 11 + n) * h * .007);
      c.lineTo(w, h); c.fillStyle = col; c.fill();
    });
    c.beginPath(); c.moveTo(0, h); for (var gx = 0; gx <= w + 6; gx += 6) c.lineTo(gx, ground(gx, h, w)); c.lineTo(w, h); c.closePath();
    g = c.createLinearGradient(0, h * .8, 0, h); g.addColorStop(0, day ? '#5a7a4a' : '#1f5a4a'); g.addColorStop(1, day ? '#2d4a3d' : '#0a2a2c'); c.fillStyle = g; c.fill();
    c.lineCap = 'round';
    for (i = 0; i < w / 2.6; i++) {
      var bx = odd(i) * w, by = ground(bx, h, w) + Math.pow(odd(i + 300), 2) * h * .13, len = 7 + odd(i + 900) * 13; c.beginPath(); c.moveTo(bx, by + 2); c.quadraticCurveTo(bx, by - len * .6, bx + (odd(i + 60) - .5) * 12, by - len);
      c.strokeStyle = (day ? ['#7fa35c', '#4d7046', '#a2b866'] : ['#2c7460', '#174a42', '#3c8a6c'])[i % 3]; c.globalAlpha = .75; c.lineWidth = 1.6; c.stroke();
    }
    c.globalAlpha = 1; return v;
  }

  function measure() {
    var w = stage.clientWidth, h = stage.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) return;
    if (w !== W || h !== H || d !== D) {
      W = w; H = h; D = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d);
      nights = backdrop(W, H, false); dawns = backdrop(W, H, true);
      cloud.w = clamp(Math.min(W * .4, H * .3), 110, 230); cloudPic = F.cloud(cloud.w * d);
      cloud.x = cloud.tx = W / 2; cloud.y = cloud.ty = H * .27;
      tufts = []; for (var i = 0; i < 54; i++) tufts.push({ x: (i + odd(i + 5)) / 54 * W, w: 0, s: .7 + odd(i + 40) * .7, c: i % 4 });
    }
    plant(); settle(); draw();
  }

  /* Where every flower stands in the garden. Flowers keep how far they have grown. */
  function plant() {
    var n = state.f.length, span = Math.min(W - 56, 900), gap = span / n, r = clamp(Math.min(gap * .64, H * .068), 19, 58), old = plants;
    var tall = [.3, .4, .27, .37, .31, .41, .285];
    plants = Array.from(state.f).map(function (kind, i) {
      var x = W / 2 - span / 2 + gap * (i + .5) + (odd(i + 3) - .5) * gap * .16, y = ground(x, H, W) + H * .012, o = old[i] || { water: 0, grown: 0, open: 0, done: false };
      return { kind: kind, x: x, y: y, h: H * tall[(i + (n > 5 ? 0 : 1)) % 7] * (n > 4 ? 1 : .92), lean: (odd(i + 12) - .5) * gap * .3, r: r, water: o.water, grown: o.grown, open: o.open, done: o.done };
    });
  }

  /* Room for the finished bouquet: below the words, above the note. */
  function settle() {
    var card = !end.hidden && end.offsetHeight > 0;
    stage.classList.toggle('is-beside', card && W >= 700);
    var top = line.offsetTop + line.offsetHeight, beside = card && W >= 700, side = trying && H <= 480 && W > H * 1.2, low = side ? 12 : trying ? (W >= 640 ? 100 : 176) + (window.innerWidth > 900 ? Math.max(0, H - window.innerHeight) : 0) : !card || beside ? (recipient ? 30 : 18) : end.offsetHeight + (H - end.offsetTop - end.offsetHeight);
    var room = Math.max(120, H - top - low), r = clamp(Math.min(room / 8.3, W / 6.6), 14, 84);
    nest = { x: side ? W * .62 : beside ? W * .33 : !recipient && stage.dataset.mode === 'show' && window.innerWidth > 900 ? W * .7 : W / 2, y: top + room / 2 - 1.05 * r, r: r };
  }

  /* ---------- Drawing ---------- */
  function units(c, x, y, r, fn) { c.save(); c.translate(x, y); c.scale(r, r); fn(); c.restore(); }

  /* Paper and greens stop changing once the bouquet is tied, so they are drawn once and copied. */
  var kept = { key: '' };
  function keep(c, b, P, px, layer) {
    var key = [state.p, Math.round(b.r * px)].join();
    if (kept.key !== key) {
      kept = { key: key }; [['back', function (q) { F.wrapBack(q, P); }], ['green', function (q) { F.greens(q, 1); F.bed(q, 1); }], ['front', function (q) { F.wrapFront(q, P, 1); }]].forEach(function (l) {
        var v = document.createElement('canvas'), u = b.r * px; v.width = v.height = Math.ceil(u * 9.4); var q = v.getContext('2d'); q.scale(u, u); q.translate(4.7, 4.1); l[1](q); kept[l[0]] = v;
      });
    }
    if (layer) c.drawImage(kept[layer], b.x - 4.7 * b.r, b.y - 4.1 * b.r, 9.4 * b.r, 9.4 * b.r);
  }

  /* a: 0 the garden, 1 the bouquet. px: canvas pixels per unit. */
  /* One size of copy per flower for the whole visit: making a new one takes time a phone would notice. */
  function crisp() { return clamp(Math.min(H * .58 / 8.3, W / 6.6), 14, 84) * F.SCALE[state.f.length] * D; }
  function flowers(c, a, b, px) {
    var n = plants.length, spots = F.NEST[n], big = F.SCALE[n], paper = soft((a - .52) / .34), P = F.PAPER[state.p];
    if (a >= 1) keep(c, b, P, px, 'back');
    else if (paper > 0) units(c, b.x, b.y + F.KNOT * b.r, b.r * paper, function () { c.translate(0, -F.KNOT); F.wrapBack(c, P); });
    var set = plants.map(function (p, i) {
      var q = soft(clamp(a * 1.75 - (i % 4) * .1)), s = spots[i], sway = M.reduce ? 0 : Math.sin(time * 1.15 + i * 1.7) * p.r * .1, up = Math.sin(q * Math.PI) * H * .05;
      var g = clamp(p.grown), root = [mix(p.x, b.x - s[0] * .13 * b.r, q), mix(p.y, b.y + (F.KNOT + 1.72) * b.r, q) - up], top = [mix(p.x + p.lean + sway, b.x + s[0] * b.r + sway * .35, q), mix(p.y - p.h, b.y + s[1] * b.r, q) - up];
      var bend = [mix(p.x - p.lean * .8, b.x + s[0] * .08 * b.r, q), mix(p.y - p.h * .5, b.y + 2 * b.r, q) - up], r = mix(p.r, b.r * big, q);
      return { p: p, g: g, root: root, top: top, bend: bend, r: r, turn: mix((i % 2 ? .1 : -.1) + sway * .012, s[0] * .22 + sway * .004, q), q: q };
    });
    set.forEach(function (s) { s.tip = F.stem(c, s.root, s.bend, s.top, s.g, mix(s.p.r, b.r * .8, s.q), F.KINDS[s.p.kind].leaf, 1 - soft(s.q * 2.4)); });
    if (a >= 1) keep(c, b, P, px, 'green');
    else if (paper > 0) units(c, b.x, b.y, b.r, function () { F.greens(c, soft((a - .6) / .4)); F.bed(c, soft((a - .55) / .4)); });
    set.forEach(function (s) {
      var bud = clamp((s.g - .16) / .5); if (bud <= 0) return;
      var size = s.r * mix(.35 + .3 * bud, 1, soft(s.p.open * 1.4)) * bud;
      F.head(c, s.p.kind, s.tip[0], s.tip[1], size, s.turn, s.p.open, crisp());
      s.p.at = s.tip;
    });
    if (a >= 1) keep(c, b, P, px, 'front');
    else if (paper > 0) units(c, b.x, b.y + F.KNOT * b.r, b.r * paper, function () { c.translate(0, -F.KNOT); F.wrapFront(c, P, soft((a - .62) / .38)); });
  }

  function draw() {
    if (!W || !nights) return;
    var c = ctx; c.setTransform(D, 0, 0, D, 0, 0);
    c.globalAlpha = 1; if (dawn < 1) c.drawImage(nights, 0, 0, W, H);
    if (dawn > 0) { c.globalAlpha = dawn; c.drawImage(dawns, 0, 0, W, H); c.globalAlpha = 1; }
    if (dawn < 1 && !M.reduce) for (var i = 0; i < 12; i++) {
      /* Fireflies */
      var x = (odd(i) + Math.sin(time * .13 + i * 2) * .06) * W, y = H * (.56 + odd(i + 20) * .3) + Math.sin(time * .5 + i) * 12; c.globalAlpha = (1 - dawn) * (.35 + .35 * Math.sin(time * 1.6 + i * 2.3)); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(x, y, 2, 0, 7); c.fill(); c.globalAlpha *= .3; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill();
    }
    c.globalAlpha = 1; c.lineCap = 'round';
    if (k < .9) tufts.forEach(function (t, n) {
      if (t.w <= 0) return; var q = F.spring(t.w) * t.s, gy = ground(t.x, H, W) + 5 + (n % 3) * 5, s = Math.sin(time * 1.4 + n) * 2; c.strokeStyle = ['#58b07c', '#7cc97f', '#3d9670', '#9bd488'][t.c]; c.lineWidth = 2;
      c.beginPath(); for (var j = -1; j <= 1; j++) { c.moveTo(t.x + j * 2, gy); c.quadraticCurveTo(t.x + j * 3, gy - 12 * q, t.x + j * 8 * q + s, gy - (20 - Math.abs(j) * 5) * q); } c.stroke();
      if (n % 3 === 0) { c.fillStyle = ['#fff7d6', '#ffd1e0', '#d6e4ff', '#fff7d6'][t.c]; for (j = 0; j < 5; j++) { c.beginPath(); c.arc(t.x + s + Math.cos(j * 1.257) * 2.6 * q, gy - 22 * q + Math.sin(j * 1.257) * 2.6 * q, 2.1 * q, 0, 7); c.fill(); } c.fillStyle = '#f2b52e'; c.beginPath(); c.arc(t.x + s, gy - 22 * q, 1.7 * q, 0, 7); c.fill(); }
    });
    /* Seeds waiting under the grass */
    if (mode === 'intro' || mode === 'rain') plants.forEach(function (p, n) {
      if (p.grown > .22) return; var a = 1 - p.grown / .22, g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26), b = a * (.62 + .3 * Math.sin(time * 2.4 + n));
      g.addColorStop(0, 'rgba(255,228,140,' + b + ')'); g.addColorStop(1, 'rgba(255,228,140,0)'); c.fillStyle = g; c.fillRect(p.x - 26, p.y - 26, 52, 52);
      c.globalAlpha = a; c.fillStyle = '#fff3c0'; c.beginPath(); c.ellipse(p.x, p.y, 3.6, 5.2, .4, 0, 7); c.fill(); c.globalAlpha = 1;
    });
    flowers(c, k, nest, D);
    if (mode === 'rain' || (mode === 'intro' && !M.reduce) || (mode === 'gather' && k < .3)) {
      c.strokeStyle = 'rgba(196,224,255,.75)'; c.lineWidth = 1.8; c.beginPath();
      drops.forEach(function (d) { if (!d.hit) { c.moveTo(d.x, d.y); c.lineTo(d.x - cloud.vx * .012, d.y - 13); } }); c.stroke();
      c.strokeStyle = 'rgba(214,236,255,.6)'; c.lineWidth = 1.3; drops.forEach(function (d) { if (d.hit) { c.globalAlpha = 1 - d.hit; c.beginPath(); c.ellipse(d.x, d.y, 2 + d.hit * 9, .8 + d.hit * 2.6, 0, 0, 7); c.stroke(); } });
      c.globalAlpha = mode === 'gather' ? clamp(1 - k / .25) : 1; var tilt = clamp(cloud.vx / 1600, -.16, .16), w = cloud.w, h = w * .62; c.save(); c.translate(cloud.x, cloud.y + Math.sin(time * 1.3) * 4); c.rotate(tilt); c.scale(1 + Math.abs(tilt) * .5, 1 - Math.abs(tilt) * .4); c.drawImage(cloudPic, -w / 2, -h / 2, w, h); c.restore(); c.globalAlpha = 1;
    }
  }

  /* ---------- Time ---------- */
  var raf = 0, last = 0, seen = true;
  function frame(now) {
    raf = 0; var dt = Math.min((now - last) / 1000 || .016, .05); last = now; time += dt;
    step(dt); draw(); run();
  }
  function run() { if (!raf && !M.reduce && seen && !document.hidden) raf = requestAnimationFrame(frame); }

  function step(dt) {
    if (mode === 'rain') {
      if (cloud.auto) {
        var next = plants.find(function (p) { return p.water < 1; });
        if (next) { cloud.tx = next.x; cloud.ty = H * .28; }
      } else if (cloud.key) cloud.tx = clamp(cloud.tx + cloud.key * dt * Math.max(260, W * .55), 20, W - 20);
    } else if (mode === 'intro') { cloud.tx = W / 2 + Math.sin(time * .5) * W * .16; cloud.ty = H * .6; }
    var was = cloud.x, e = 1 - Math.exp(-dt * 9); cloud.x += (cloud.tx - cloud.x) * e; cloud.y += (cloud.ty - cloud.y) * e; cloud.vx = mix(cloud.vx, (cloud.x - was) / dt, .3);
    var rain = mode === 'rain' && (cloud.rain || cloud.key || cloud.auto);
    if (hiss) hiss.gain.setTargetAtTime(rain && !muted ? .05 : 0, audio.currentTime, .12);
    if (rain) {
      cloud.wet += dt * 95; while (cloud.wet > 1) { cloud.wet--; if (drops.length < 170) drops.push({ x: cloud.x + (Math.random() - .5) * cloud.w * .74, y: cloud.y + cloud.w * .16 + Math.random() * 14, v: 560 + Math.random() * 180, hit: 0 }); }
      var half = cloud.w * .4;
      plants.forEach(function (p) { if (p.water < 1 && Math.abs(p.x - cloud.x) < half) p.water = Math.min(1, p.water + dt / (trying ? .6 : .95)); });
      tufts.forEach(function (t) { if (Math.abs(t.x - cloud.x) < half) t.w = Math.min(1, t.w + dt * .9); });
    }
    drops = drops.filter(function (d) { if (d.hit) { d.hit += dt * 3.4; return d.hit < 1; } d.y += d.v * dt; if (d.y > ground(d.x, H, W) + 6 + odd(d.v) * 18) { d.hit = .01; } return true; });
    if (mode === 'rain' || mode === 'gather') {
      plants.forEach(function (p, i) {
        p.grown += (p.water - p.grown) * (1 - Math.exp(-dt * 4.2)); if (p.water >= 1 && p.grown > .985) p.grown = 1;
        if (p.water >= 1 && p.grown > .9) { if (!p.done) bloomed(p, i); p.open = Math.min(1, p.open + dt / 1.05); }
      });
      if (mode === 'rain' && plants.every(function (p) { return p.open >= 1; })) { wait += dt; if (wait > .9) gather(); }
    }
    if (mode === 'gather') { k = Math.min(1, k + dt / 3.7); dawn = soft(k * 1.25); if (k >= 1) finish(); }
  }
  var wait = 0;

  /* ---------- The words ---------- */
  function pieces() {
    var words = state.m.split(' '), glue = ' ', n = state.f.length;
    /* Languages written without spaces go by character. */
    if (words.length === 1 && /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(state.m)) { words = Array.from(state.m); glue = ''; }
    var out = Array.from({ length: n }, function () { return []; });
    words.forEach(function (w, i) { out[Math.floor(words.length <= n ? (i + .5) * n / words.length : i * n / words.length)].push(w); });
    return out.map(function (p) { return p.join(glue); }).map(function (p, i, all) { return { word: p, glue: all.slice(i + 1).some(Boolean) ? glue : '' }; });
  }
  function words(shown) {
    line.textContent = ''; line.classList.toggle('is-long', state.m.length > 40); line.setAttribute('aria-hidden', String(!shown));
    slots = pieces().map(function (p) {
      if (!p.word) return null;
      var s = document.createElement('span'); s.textContent = p.word; s.className = shown ? 'in' : ''; line.appendChild(s); if (p.glue) line.appendChild(document.createTextNode(p.glue)); return s;
    });
  }
  function bloomed(p, i) {
    p.done = true; var n = plants.filter(function (q) { return q.done; }).length, b = stage.getBoundingClientRect(), at = p.at || [p.x, p.y - p.h];
    note(SCALE[Math.min(n - 1, 6)], 0, 1.5, .1); note(SCALE[Math.min(n - 1, 6)] + 7, .09, 1.2, .045);
    bits.emit(b.left + at[0], b.top + at[1], { count: 20, colors: ['#fff6cf', F.KINDS[p.kind].tint, '#ffffff'], speed: 230, up: 60, size: 11, gravity: 120, drag: 1.6, life: 1.2, spark: true });
    $('hint').textContent = '';
    var s = slots[i];
    $('live').textContent = F.KINDS[p.kind].name + ' open, ' + n + ' of ' + plants.length + (s ? ': ' + s.textContent : '');
    if (!s) return;
    var r = s.getBoundingClientRect(), f = document.createElement('span'); f.className = 'fly'; f.setAttribute('aria-hidden', 'true'); f.textContent = s.textContent; f.style.fontSize = getComputedStyle(line).fontSize; stage.appendChild(f);
    var w = f.offsetWidth, h = f.offsetHeight, x0 = clamp(at[0] - w / 2, 6, W - w - 6), y0 = at[1] - p.r - h * (i % 2 ? 2.1 : 1), x1 = r.left - b.left + r.width / 2 - w / 2, y1 = r.top - b.top + r.height / 2 - h / 2;
    f.animate([{ transform: 'translate(' + x0 + 'px,' + (y0 + 26) + 'px) scale(.3)', opacity: 0, easing: M.SPRING }, { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(1.06)', opacity: 1, offset: .32 }, { transform: 'translate(' + x0 + 'px,' + y0 + 'px)', opacity: 1, offset: .56, easing: 'cubic-bezier(.6,0,.2,1)' }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px)', opacity: 1 }], { duration: 1500, fill: 'both' }).onfinish = function () { f.remove(); s.className = 'in'; };
  }

  /* ---------- Acts ---------- */
  function show(id, on) { $(id).hidden = !on; }
  function to(m) { mode = m; stage.dataset.mode = m; }
  function dry() { stage.querySelectorAll('.fly').forEach(function (f) { f.remove(); }); bits.clear(); drops = []; wait = 0; plants.forEach(function (p) { p.water = p.grown = p.open = 0; p.done = false; }); tufts.forEach(function (t) { t.w = 0; }); cloud.rain = cloud.auto = false; cloud.key = 0; }
  function full() { plants.forEach(function (p) { p.water = p.grown = p.open = 1; p.done = true; }); k = dawn = 1; }

  function bouquet() { dry(); to('show'); show('end', false); show('hud', false); show('intro', false); show('btn-stop', false); show('btn-try', !M.reduce); $('hint').textContent = ''; plant(); full(); words(true); settle(); draw(); }

  function rain() {
    if (M.reduce) { to('end'); show('intro', false); card(); plant(); full(); words(true); settle(); draw(); $('end').focus({ preventScroll: true }); return; }
    wake(); plant(); dry(); k = dawn = 0; words(false); to('rain'); show('intro', false); show('end', false); show('hud', true); show('btn-all', true);
    if (!recipient && !trying) { show('btn-stop', true); show('btn-try', false); }
    cloud.tx = W / 2; cloud.ty = H * .27;
    $('hint').textContent = matchMedia('(pointer: coarse)').matches ? 'Drag the cloud over the glowing seeds' : 'Move the cloud over the glowing seeds';
    $('live').textContent = 'A dark garden with ' + plants.length + ' seeds. Move the cloud with the left and right arrow keys, or use the button that waters them all.';
    run();
  }
  function card() {
    $('end-to').textContent = state.t ? 'For ' + state.t : ''; show('end-to', !!state.t);
    $('end-note').textContent = state.n; show('end-note', !!state.n);
    $('end-from').textContent = state.s; show('end-from', !!state.s);
    show('end', true); show('btn-again', !M.reduce); show('btn-back', recipient);
  }
  function gather() {
    to('gather'); show('btn-all', false); $('hint').textContent = ''; cloud.rain = cloud.auto = false; cloud.key = 0;
    if (!trying) { card(); end.classList.add('is-off'); } settle(); keep(ctx, nest, F.PAPER[state.p], D);
    [0, 4, 7, 12, 16, 19, 24].forEach(function (n, i) { note(n, .5 + i * .3, 2.2, .055); });
  }
  function finish() {
    to('end'); show('hud', true); end.classList.remove('is-off'); line.setAttribute('aria-hidden', 'false');
    slots.forEach(function (s) { if (s) s.className = 'in'; });
    $('live').textContent = 'The flowers are a bouquet now. It says: ' + state.m;
    var c = M.middle(stage); bits.emit(c[0], c[1] - H * .1, { count: 46, colors: ['#fff6cf', '#ffd1dc', '#ffffff'], speed: 520, up: 80, size: 12, gravity: 90, drag: 1.5, life: 1.9, spark: true });
    if (recipient) end.focus({ preventScroll: true });
    if (trying) setTimeout(function () { if (trying && mode === 'end') T.done(true); }, 900);
  }

  $('btn-start').addEventListener('click', rain);
  $('btn-again').addEventListener('click', rain);
  $('btn-try').addEventListener('click', rain);
  $('btn-stop').addEventListener('click', bouquet);
  $('btn-all').addEventListener('click', function () { cloud.auto = true; this.hidden = true; $('hint').textContent = ''; });
  $('btn-mute').addEventListener('click', function () { muted = !muted; this.setAttribute('aria-pressed', muted); this.textContent = muted ? 'Sound off' : 'Sound on'; if (!muted) wake(); });

  /* Try it first: the same garden with the words and flowers of the form; the seeds only drink faster. */
  document.addEventListener('try:start', function () { trying = true; rain(); });
  document.addEventListener('try:stop', function () { trying = false; if (hiss) hiss.gain.value = 0; bouquet(); });

  /* Touch: the cloud floats above the finger. Mouse: it follows and rains. Keys: left and right. */
  function aim(e) { var b = stage.getBoundingClientRect(); cloud.tx = clamp(e.clientX - b.left, 10, W - 10); cloud.ty = clamp(e.clientY - b.top - (e.pointerType === 'mouse' ? 10 : 90), H * .2, H * .38); }
  canvas.addEventListener('pointerdown', function (e) { if (mode !== 'rain') return; e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} cloud.auto = false; show('btn-all', true); cloud.rain = true; aim(e); });
  canvas.addEventListener('pointermove', function (e) { if (mode !== 'rain' || cloud.auto) return; if (e.pointerType === 'mouse') cloud.rain = true; if (cloud.rain) aim(e); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { canvas.addEventListener(t, function (e) { if (t !== 'pointerup' || e.pointerType !== 'mouse') cloud.rain = false; }); });
  canvas.addEventListener('touchmove', function (e) { if (mode === 'rain') e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) {
    if (mode !== 'rain' || !/^Arrow(Left|Right)$/.test(e.key) || /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    cloud.auto = false; show('btn-all', true); cloud.key = e.key === 'ArrowLeft' ? -1 : 1; e.preventDefault();
  });
  window.addEventListener('keyup', function (e) { if (/^Arrow/.test(e.key)) cloud.key = 0; });
  window.addEventListener('blur', function () { cloud.key = 0; });

  /* ---------- A picture to keep ---------- */
  function picture() {
    var w = 1080, h = 1350, v = document.createElement('canvas'), was = [W, H, D, plants, k]; v.width = w; v.height = h; var c = v.getContext('2d');
    W = w; H = h; D = 1; c.drawImage(backdrop(w, h, true), 0, 0, w, h);
    plants = plants.map(function (p) { return Object.assign({}, p, { grown: 1, open: 1, at: null }); });
    var size = state.m.length > 40 ? 62 : 82, rows = []; c.textAlign = 'center'; c.fillStyle = '#fff';
    do { c.font = '800 ' + size + 'px "Bricolage Grotesque", system-ui, sans-serif'; rows = ['']; state.m.split(' ').forEach(function (q) { var t = (rows[rows.length - 1] + ' ' + q).trim(); if (c.measureText(t).width > 920 && rows[rows.length - 1]) rows.push(q); else rows[rows.length - 1] = t; }); size -= 4; } while (size > 30 && (rows.length > 3 || rows.some(function (r) { return c.measureText(r).width > 960; })));
    rows.forEach(function (r, i) { c.fillText(r, w / 2, 130 + i * (size + 8)); });
    var top = 130 + rows.length * (size + 8), low = h - (state.s || state.t ? 150 : 90), r = Math.min((low - top) / 8.1, 136);
    flowers(c, 1, { x: w / 2, y: (top + low) / 2 - 1.15 * r, r: r }, 1);
    c.font = '600 38px "Bricolage Grotesque", system-ui, sans-serif'; c.fillText([state.t && 'For ' + state.t, state.s].filter(Boolean).join('  ·  '), w / 2, h - 88, 980);
    c.font = '500 24px "Bricolage Grotesque", system-ui, sans-serif'; c.globalAlpha = .8; c.fillText('Surprise by Link', w / 2, h - 36);
    W = was[0]; H = was[1]; D = was[2]; plants = was[3]; k = was[4]; return v;
  }
  $('btn-save').addEventListener('click', function () {
    picture().toBlob(function (b) {
      if (!b) return; var name = 'bouquet.png', file = window.File && new File([b], name, { type: 'image/png' });
      if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }, 'image/png');
  });

  /* ---------- Maker ---------- */
  function link() { return L.url('b', pack()); }
  function sync() { $('link-out').value = link(); $('btn-open').href = link(); $('copy-status').textContent = ''; }

  function little(kind, size) { var v = document.createElement('canvas'), d = Math.min(window.devicePixelRatio || 1, 2); v.width = v.height = size * d; v.style.width = v.style.height = size + 'px'; v.setAttribute('aria-hidden', 'true'); var c = v.getContext('2d'); c.scale(d, d); F.head(c, kind, size / 2, size / 2, size * (F.KINDS[kind].up && kind === 'l' ? .33 : .4), 0, 1, size * .4 * d); return v; }

  function chosen() {
    var box = $('picked'); box.textContent = '';
    Array.from(state.f).forEach(function (kind, i) {
      var b = document.createElement('button'); b.type = 'button'; b.appendChild(little(kind, 46)); b.setAttribute('aria-label', 'Take out ' + F.KINDS[kind].name.toLowerCase() + ', number ' + (i + 1)); b.disabled = state.f.length <= LEAST;
      b.addEventListener('click', function () { change(state.f.slice(0, i) + state.f.slice(i + 1)); var all = box.querySelectorAll('button'), t = all[Math.min(i, all.length - 1)]; (t.disabled ? $('kinds').querySelector('button') : t).focus(); });
      box.appendChild(b);
    });
    $('picked-note').textContent = state.f.length + ' of ' + MOST + (state.f.length <= LEAST ? '. Three is the fewest.' : state.f.length >= MOST ? '. Tap one here to take it out.' : '. Tap one here to take it out, or add more above.');
    document.querySelectorAll('#kinds button').forEach(function (b) { b.disabled = state.f.length >= MOST; });
  }
  function change(f, keep) {
    state.f = f; if (!keep) document.querySelectorAll('input[name=mix]').forEach(function (r) { r.checked = MIXES[r.value] === f; });
    chosen(); bouquet(); sync();
  }
  function maker() {
    Object.keys(F.KINDS).forEach(function (kind) {
      var b = document.createElement('button'); b.type = 'button'; b.appendChild(little(kind, 58)); var s = document.createElement('span'); s.textContent = F.KINDS[kind].name; b.appendChild(s); b.setAttribute('aria-label', 'Add a ' + F.KINDS[kind].name.toLowerCase());
      b.addEventListener('click', function () { if (state.f.length < MOST) change(state.f + kind); }); $('kinds').appendChild(b);
    });
    document.querySelectorAll('input[name=mix]').forEach(function (r) { r.addEventListener('change', function () { change(MIXES[r.value], true); }); });
    document.querySelectorAll('input[name=paper]').forEach(function (r) { r.addEventListener('change', function () { state.p = r.value; if (mode !== 'show') bouquet(); draw(); sync(); }); });
    [['f-m', 'm'], ['f-note', 'n'], ['f-to', 't'], ['f-from', 's']].forEach(function (q) {
      $(q[0]).addEventListener('input', function () { state[q[1]] = text(this.value, LIMITS[q[1]]) || (q[1] === 'm' ? DEFAULT_M : ''); bouquet(); sync(); });
    });
    $('link-out').addEventListener('focus', function () { this.select(); });
    $('btn-copy').addEventListener('click', function () { L.copy(link()).then(function (ok) { $('copy-status').textContent = ok ? 'Copied. Paste it into any chat.' : 'Could not copy. Select the link above and copy it by hand.'; if (!ok) $('link-out').select(); }); });
    if (L.canShare) { $('btn-share').hidden = false; $('btn-share').addEventListener('click', function () { L.share({ title: 'Someone planted this for you', url: link() }); }); }
    chosen(); bouquet(); sync();
  }

  /* ---------- Start ---------- */
  function route() {
    var d = L.read('b');
    if (d && flowersOf(d.f).length < LEAST) d = null;
    show('bad-link', d === null); recipient = !!d; document.body.classList.toggle('is-recipient', recipient);
    if (!recipient) return;
    state = normalize(d); document.title = 'Someone planted this for you';
    $('intro-title').textContent = (state.t ? state.t + ', someone' : 'Someone') + ' planted this for you';
    if (M.reduce) { $('intro-line').textContent = 'Open it to see the bouquet and what it says.'; $('btn-start').textContent = 'Open the bouquet'; }
    show('btn-try', false); show('intro', true); setTimeout(function () { Array.from(state.f).forEach(function (q) { F.warm(q, crisp()); }); }, 60); plant(); dry(); words(false); to('intro'); k = dawn = 0; window.scrollTo(0, 0);
  }
  route();
  if (M.reduce) document.body.classList.add('no-try');
  if (!recipient) maker();
  measure();
  new ResizeObserver(measure).observe(stage);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { settle(); draw(); });
  window.addEventListener('hashchange', function () { if (/^#b=/.test(location.hash)) location.reload(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && hiss) hiss.gain.value = 0; last = performance.now(); run(); });
  if (window.IntersectionObserver) new IntersectionObserver(function (l) { seen = l[0].isIntersecting; last = performance.now(); run(); }).observe(stage);
  run();
  window.__bouquet = { get trying() { return trying; }, get mode() { return mode; }, get plants() { return plants; }, get state() { return state; }, picture: picture };
})();
