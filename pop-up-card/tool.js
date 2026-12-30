/* made by 声音/build.py: name -> [starts at, lasts, where it really hits] in seconds; music = length of one round */
window.StoryCues = {"mark": [0.15, 0.045, 0.0007], "whoosh": [0.315, 0.87, 0.3529], "snap": [1.305, 0.2, 0.061], "leaf1": [1.625, 0.135, 0.0385], "leaf2": [1.88, 0.108, 0.0346], "leaf3": [2.108, 0.095, 0.0128], "swing": [2.323, 0.9, 0.5761], "land": [3.343, 0.52, 0.1088], "fold": [3.983, 0.54, 0.4316], "step1": [4.643, 0.127, 0.0149], "step2": [4.89, 0.11, 0.0153], "step3": [5.12, 0.06, 0.0116], "shutter": [5.3, 0.5802, 0.0427], "tick": [6.0003, 0.092, 0.0107], "letter": [6.2123, 1.3, 0.8422], "camera": [7.6323, 1.07, 0.9678], "slide": [8.9023, 2.7, 0], "pen": [11.8823, 4.7, 0], "music": 60.01286};

/* All sounds of the paper road: one short file with every noise in it (story-cues.js says where), and the music, which comes later.
   Nothing is fetched before the first touch. */
window.StorySound = function (P, light) {
  'use strict';
  var LOUD = 1.72, master = null, C = window.StoryCues, buf = null, song = null, asked = false, shift = 0, bus = null, loops = {}, mus = null, want = 0, tries = 0, last = {}, log = [];
  function ac() { return P.audio(); }
  function get(f) { return fetch(f).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { ac().decodeAudioData(b, ok, no); }); }); }
  function hear() {
    var a = ac(); if (!a || asked) return; asked = true; if (bus) bus.disconnect(); bus = a.createDynamicsCompressor(); bus.threshold.value = -14; bus.ratio.value = 4; bus.attack.value = .004; bus.release.value = .16; var pre = a.createGain(), lim = a.createDynamicsCompressor(), top = a.createWaveShaper(), cv = new Float32Array(2049), i; pre.gain.value = LOUD; lim.threshold.value = -9; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .12;
    /* the last gate: straight up to -5.5 dB, then it rounds off and never goes past -3 */
    for (i = 0; i < 2049; i++) { var x = i / 1024 - 1, m = Math.abs(x); cv[i] = (x < 0 ? -1 : 1) * (m < .53 ? m : .53 + .18 * Math.tanh((m - .53) / .18)); } top.curve = cv; top.oversample = '2x'; bus.connect(pre); pre.connect(lim); lim.connect(top); top.connect(a.destination); master = pre;
    /* some browsers add a few hundredths of a second in front of the file: the first knock tells how much */
    get('story-sound.m4a').then(function (b) { var d = b.getChannelData(0), m = 0, i, n = Math.floor(.4 * b.sampleRate); for (i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (i = 0; i < n && Math.abs(d[i]) < m * .3; i++); shift = i / b.sampleRate - C.mark[0] - C.mark[2]; if (Math.abs(shift) > .1) shift = 0; buf = b; }).catch(function () { if (++tries < 4) asked = false; });
    if (!light && !tries) setTimeout(function () { get('story-music.m4a').then(function (b) { song = b; music(want); }).catch(function () {}); }, 900);
  }
  /* lead: how long until the picture gets there. The knock inside the sound is laid on that moment. */
  function play(n, vol, rate, lead) {
    var a = buf && ac(), c = C[n]; if (!a || !c) return; rate = rate || 1; var s = a.createBufferSource(), g = a.createGain(), at = Math.max(0, (lead || 0) - c[2] / rate), skip = Math.max(0, c[2] - (lead || 0) * rate); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; if (skip > .01) { /* it comes in halfway: soften the edge */ g.gain.setValueAtTime(0, a.currentTime + at); g.gain.linearRampToValueAtTime(vol, a.currentTime + at + .03); } s.connect(g); g.connect(bus); s.start(a.currentTime + at, c[0] + shift + skip, c[1] - skip); log.push([n, a.currentTime + at]); if (log.length > 80) log.shift();
  }
  /* steps, ticks and stitches never come closer together than gap seconds */
  function often(n, vol, rate, gap, lead) { var a = buf && ac(); if (!a || a.currentTime - (last[n] || -9) < gap) return; last[n] = a.currentTime; play(n, vol, rate, lead); }
  function loop(n, vol) {
    var a = buf && ac(), l = loops[n]; if (!a) return; if (!l) { if (!vol) return; var s = a.createBufferSource(), g = a.createGain(), c = C[n]; s.buffer = buf; s.loop = true; s.loopStart = c[0] + shift; s.loopEnd = c[0] + shift + c[1]; g.gain.value = 0; s.connect(g); g.connect(bus); s.start(0, c[0] + shift); l = loops[n] = { g: g, v: -1 }; }
    if (Math.abs(l.v - vol) < .01 && vol) return; if (l.v === vol) return; l.v = vol; l.g.gain.setTargetAtTime(vol, a.currentTime, vol ? .06 : .12);
  }
  function music(v) { want = v; var a = song && ac(); if (!a) return; if (!mus) { if (!v) return; var s = a.createBufferSource(), g = a.createGain(); s.buffer = song; s.loop = true; s.loopStart = .05 + shift; s.loopEnd = song.duration > .2 ? Math.min(song.duration, window.StoryCues.music + .05 + shift) : 0; g.gain.value = 0; s.connect(g); g.connect(master || a.destination); s.start(0, .05 + shift); mus = g; } mus.gain.cancelScheduledValues(a.currentTime); mus.gain.setTargetAtTime(v, a.currentTime, .8); }
  document.addEventListener('visibilitychange', function () { if (!asked || P.quiet) return; var a = ac(); if (a) { if (document.hidden) a.suspend(); else a.resume(); } });
  function r(a, b) { return a + Math.random() * (b - a); }
  /* what the engine tells -> what is heard */
  var ON = {
    open: function () { play('whoosh', .9, 1); play('snap', .8, .82, .34); music(.17); },
    pop: function (d) { if (d.k) { play('whoosh', 1, 1.05); play('snap', .9, .9, .34); } }, leaf: function (d) { if (d.order) play('leaf' + (1 + d.order % 3), .62, r(.92, 1.12) - d.order * .03, [.34, .25, .21, .19, .167][d.order] || .2); },
    stand: function () { play('leaf2', .7, .95, .2); play('leaf1', .6, 1.1, .27); }, unfold: function () { play('swing', .8, 1.1); }, land: function () { play('land', .9, r(.95, 1.05)); }, twig: function (d) { often('leaf3', .42, 1.35 - d.h * .1 + r(-.05, .05), .07, .18); },
    lift: function () { play('leaf1', .5, .8, .03); play('step2', .4, 1.15, .06); }, put: function () { play('land', .55, 1.25); play('step2', .5, .8, .04); }, fold: function () { play('fold', .5, 1); }, step: function (d) { often('step' + (1 + Math.floor(r(0, 3))), d.who ? .5 : .62, r(.9, 1.12) * (d.who ? 1.1 : 1), .05); }, stitch: function () { often('tick', .24, r(1.5, 1.7), .12); },
    shutter: function (d) { play('shutter', d.big ? .95 : .5, d.big ? .92 : 1.05, .02); }, say: function () { play('swing', .5, 1.35); }, camera: function () { play('camera', .9, .95, .26); }, film: function () { play('swing', .6, 1.1); },
    ratchet: function (d) { often('tick', Math.min(.75, .4 + d.v * .05), r(.95, 1.06), .045); }, rollend: function () { play('snap', .7, .8); }, letter: function () { play('letter', .9, 1, .55); music(.12); }, pen: function (d) { loop('pen', d.on ? .3 : 0); }, wide: function () { play('whoosh', .8, .8); music(.2); }, flick: function () { often('leaf3', .45, r(.8, 1), .09); }
  };
  return { hear: hear, on: function (e, d) { if (ON[e] && !P.quiet) ON[e](d || {}); }, slide: function (v) { loop('slide', v); }, stop: function () { for (var n in loops) loop(n, 0); music(0); }, music: music, get log() { return log; }, get state() { return { buf: !!buf, song: !!song, shift: shift, slide: loops.slide ? loops.slide.v : 0 }; } };
};

/* Where locked photos are kept: talks to the photo service (照片存放\worker.js). What goes out is already locked; the key, the words and
   the part of the address after the # sign are never sent. The address of the service is in <meta name="photo-store">.
     status()          -> { open, why }                       why: full, day, off, offline, busy
     put(bytes)        -> { id, code }, or fails with .why     as above, or slow, big, human, bad
     get(id)           -> { bytes } or { why }                 why: none (expired or never there), gone (deleted or hidden), offline, busy
     del(id, code)     -> ok, code (wrong), none, offline, slow, busy
     report(id)        -> ok, none, offline, slow, busy */
window.PhotoStore = (function () {
  'use strict';
  var meta = document.querySelector('meta[name="photo-store"]'), API = meta ? meta.content.replace(/\/+$/, '') : 'off', me = { on: !!API && API !== 'off', human: turnstile }, key = '', last = null, lastAt = 0;
  function ask(path, o, ms) {
    if (!me.on) return Promise.resolve({ ok: false, body: {}, why: 'off' }); var stop = window.AbortController ? new AbortController() : null, t = setTimeout(function () { if (stop) stop.abort(); }, ms || 15000);
    o = Object.assign({ cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' }, o); if (stop) o.signal = stop.signal;
    return fetch(API + '/v1' + path, o).then(function (r) { return (o.raw && r.ok ? r.arrayBuffer() : r.status === 204 ? Promise.resolve({}) : r.json().catch(function () { return {}; })).then(function (b) { clearTimeout(t); return { ok: r.ok, body: b, why: r.ok ? '' : b.why || 'busy' }; }); }).catch(function () { clearTimeout(t); return { ok: false, body: {}, why: 'offline' }; });
  }
  function fail(why) { var e = new Error(why); e.why = why; throw e; }
  function wait(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  me.status = function (fresh) {
    if (!me.on) return Promise.resolve({ open: false, why: 'off' }); if (last && !fresh && Date.now() - lastAt < 60000) return Promise.resolve(last);
    return ask('/status').then(function (r) { var s = r.ok ? { open: !!r.body.open, why: r.body.why || '' } : { open: false, why: r.why }; if (r.ok) { key = r.body.human || ''; last = s; lastAt = Date.now(); } return s; });
  };
  me.put = function (bytes) {
    return me.status(true).then(function (s) { if (!s.open) fail(s.why); return key ? Promise.resolve(me.human(key)).catch(function () { fail('human'); }) : ''; }).then(function (token) {
      var h = { 'Content-Type': 'application/octet-stream' }; if (token) h['X-Human'] = token; return ask('/cards', { method: 'POST', headers: h, body: bytes }, 60000);
    }).then(function (r) { last = null; if (!r.ok || !r.body.id) fail(r.why || 'busy'); return { id: r.body.id, code: r.body.code }; });
  };
  /* A weak signal gets a second and a third try. */
  me.get = function (id) { var n = 0; return (function go() { return ask('/cards/' + id, { raw: true }).then(function (r) { if (r.ok) return { bytes: new Uint8Array(r.body) }; if (r.why === 'none' || r.why === 'gone' || ++n > 2) return { why: r.why }; return wait(n * 700).then(go); }); })(); };
  me.del = function (id, code) { return ask('/cards/' + id, { method: 'DELETE', headers: { 'X-Delete-Code': String(code).replace(/[^\w -]/g, '') } }).then(function (r) { return r.ok ? 'ok' : r.why; }); };
  me.report = function (id) { return ask('/cards/' + id + '/report', { method: 'POST' }).then(function (r) { return r.ok ? 'ok' : r.why; }); };

  /* Cloudflare's check for robots. Its script is only fetched when the service asks for it, and only on the sender's side. */
  function turnstile(site) {
    return new Promise(function (ok, no) {
      var box = document.getElementById('human') || document.getElementById('pic-box').appendChild(Object.assign(document.createElement('div'), { id: 'human' })), t = setTimeout(no, 60000);
      function show() { box.textContent = ''; var d = box.appendChild(document.createElement('div')); window.turnstile.render(d, { sitekey: site, callback: function (x) { clearTimeout(t); ok(x); }, 'error-callback': function () { clearTimeout(t); no(); } }); }
      if (window.turnstile) { show(); return; } var e = document.createElement('script'); e.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; e.onload = show; e.onerror = no; document.head.appendChild(e);
    });
  }
  return me;
})();

/* Photos: make them small, lock them, open them again.
   Drawing a photo on a canvas and saving that canvas leaves the place, the time and the camera behind.
   The key is made here and goes only into the part of the link after the # sign. */
window.ActsPhoto = (function () {
  'use strict';
  var SIDE = 1280, GOAL = 200 * 1024, MOST = 350 * 1024 - 28, DAYS = 90;
  function b64(u) { var s = ''; u.forEach(function (x) { s += String.fromCharCode(x); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function un64(s) { var b = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function picture(blob) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(blob), i = new Image();
      i.onload = function () { if (i.naturalWidth) ok({ img: i, free: function () { URL.revokeObjectURL(u); } }); else { URL.revokeObjectURL(u); no(new Error('empty')); } };
      i.onerror = function () { URL.revokeObjectURL(u); no(new Error('not a photo')); };
      i.src = u;
    });
  }
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  /* Halving a few times keeps fine detail from turning into jagged dots. A huge photo starts at 4096. */
  function fit(src, w, h, side) {
    var k = Math.min(1, side / Math.max(w, h)), tw = w * k, th = h * k, now = src, cw = w, ch = h, first = Math.min(1, 4096 / Math.max(w, h)), c;
    function to(a, b) { c = sheet(a, b); var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(now, 0, 0, c.width, c.height); now = c; cw = c.width; ch = c.height; }
    if (first < 1) to(w * first, h * first);
    while (cw / 2 > tw) to(cw / 2, ch / 2);
    to(tw, th); return c;
  }
  function save(c, q) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('could not save')); }, 'image/jpeg', q); }); }
  function shrink(file) {
    return picture(file).then(function (p) {
      var side = SIDE, c = fit(p.img, p.img.naturalWidth, p.img.naturalHeight, side); p.free();
      function go(q) {
        return save(c, q).then(function (b) {
          if (b.size <= GOAL) return b;
          if (q > .56) return go(q - .09);
          if (side <= 800 && b.size <= MOST || side <= 300) return b;
          side -= 200; c = fit(c, c.width, c.height, side); return go(.74);
        });
      }
      return go(.84).then(function (b) { return { blob: b, w: c.width, h: c.height }; });
    });
  }
  function secret(raw, use) { return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [use]); }

  /* One key for the card, a fresh starting value for every photo, one package for them all:
     "SBL1", how many, then for each photo its length (4 bytes) and [12 bytes][locked picture]. The service refuses anything else. */
  function lock(blobs) {
    var raw = crypto.getRandomValues(new Uint8Array(32)), out = [];
    return secret(raw, 'encrypt').then(function (key) {
      return blobs.reduce(function (p, b) {
        return p.then(function () { return b.arrayBuffer(); }).then(function (plain) {
          var iv = crypto.getRandomValues(new Uint8Array(12)); return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, plain).then(function (x) { var u = new Uint8Array(12 + x.byteLength); u.set(iv); u.set(new Uint8Array(x), 12); out.push(u); });
        });
      }, Promise.resolve());
    }).then(function () {
      var u = new Uint8Array(out.reduce(function (n, x) { return n + 4 + x.length; }, 5)), v = new DataView(u.buffer), at = 5; u.set([83, 66, 76, 49, out.length]); out.forEach(function (x) { v.setUint32(at, x.length); u.set(x, at + 4); at += 4 + x.length; }); return window.PhotoStore.put(u);
    }).then(function (r) { return { k: b64(raw), i: r.id, t: Math.floor(Date.now() / 864e5), code: r.code }; });
  }
  function unpack(u) {
    var l = [], v = new DataView(u.buffer, u.byteOffset, u.byteLength), at = 5, n = 0; if (u.length < 6 || u[0] !== 83 || u[1] !== 66 || u[2] !== 76 || u[3] !== 49) return l;
    while (l.length < Math.min(3, u[4]) && at + 4 <= u.length) { n = v.getUint32(at); at += 4; if (n < 29 || at + n > u.length) break; l.push(u.slice(at, at + n)); at += n; } return l;
  }

  /* -> { imgs, why }. why: expired, gone (deleted or hidden), lost (no connection). A photo that does not open is left out without an error. */
  function open(p) {
    var raw = null, none = function (why) { return { imgs: [], why: why }; };
    if (!p || !p.i || !window.crypto || !crypto.subtle) return Promise.resolve(none('gone'));
    try { raw = un64(p.k); } catch (e) { return Promise.resolve(none('gone')); }
    if (raw.length !== 32) return Promise.resolve(none('gone'));
    return window.PhotoStore.get(p.i).then(function (r) {
      if (!r.bytes) return none(r.why === 'gone' ? 'gone' : r.why === 'none' ? !p.t || Date.now() / 864e5 - p.t >= DAYS - 1 ? 'expired' : 'gone' : 'lost');
      return secret(raw, 'decrypt').then(function (key) {
        return Promise.all(unpack(r.bytes).map(function (u) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)).then(function (x) { return picture(new Blob([x], { type: 'image/jpeg' })); }).then(function (q) { return q.img; }).catch(function () { return null; }); }));
      }).then(function (l) { l = l.filter(Boolean); return l.length ? { imgs: l, why: '' } : none('gone'); });
    }).catch(function () { return none('lost'); });
  }
  return { shrink: shrink, lock: lock, open: open, DAYS: DAYS, can: !!(window.crypto && crypto.subtle) };
})();

/* Our story: the page around the paper road. The road itself is story3d.js, the noises are story-sound.js, photos are acts-store.js and acts-photo.js.
   Without 3D the same words become a plain picture book. */
(function () {
  'use strict';
  var L = window.SurpriseLink, $ = function (id) { return document.getElementById(id); }, all = function (q, f) { return Array.prototype.map.call(document.querySelectorAll(q), f || function (e) { return e; }); }, stage = $('stage'), RM = window.Motion.reduce, con = navigator.connection || {}, P, SND, S = null;
  var SCENES = ['cafe', 'beach', 'park', 'station', 'home', 'mountain', 'fair', 'city'], NAMES = { cafe: 'a small café at dusk', beach: 'the seaside in the morning', park: 'a park with a big tree', station: 'a little station', home: 'a warm room', mountain: 'a tent under the stars', fair: 'a fairground with a big wheel', city: 'a roof garden above the city' }, MAX = { n: 28, t: 110, to: 24, m: 320 }, LATE = 12000;
  var SAY = { cover: 'Open the book', walk: RM ? 'Go to the first stop' : 'Drag along the road. They will follow.', next: 'Keep walking', film: 'Pull the film down', why: { expired: 'The photos in this story have expired. The words are all here.', gone: 'The photos in this story are no longer available. The words are all here.', lost: 'The photos could not be loaded. The words are all here.' } }, DO = { cover: 'Open the book', walk: RM ? 'Next stop' : 'Walk for me', film: 'Pull it for me', read: 'See the whole road' };

  /* ---------- The road, or the picture book ---------- */
  var G = null, making = null, flat = false, W = 0, H = 0, cv = $('art'), run = 0, live = false, shown = '', phase = '', walked = false, over = false, why = '', tier = 2, trying = false, T = window.SurpriseTry;
  function guess() { var m = navigator.deviceMemory || 4, c = navigator.hardwareConcurrency || 4, touch = matchMedia('(pointer: coarse)').matches; return touch && (m <= 3 || c <= 4) ? 1 : 2; }
  function dpr() { return Math.min(window.devicePixelRatio || 1, tier > 1 ? 2 : tier ? 1.6 : 1.25); }
  function script(src) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function canDo() { if (window.__noGL || location.protocol === 'file:') return false; try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  function boot() {
    if (making) return making; if (!canDo()) { goFlat(); return making = Promise.reject(new Error('no 3d')); } tier = guess();
    var fonts = document.fonts ? Promise.all(['Story Title', 'Story Text', 'Story Hand'].map(function (f) { return document.fonts.load('400 40px "' + f + '"').catch(function () {}); })) : Promise.resolve();
    making = Promise.all([script('story3d.min.js?v=2'), fetch('art/art.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }), fonts]).then(function (a) { if (flat) throw new Error('late'); G = window.Story3D.create(cv, { art: a[1], base: 'art/', tier: tier, reduce: RM, on: heard, watch: slow }); size(true); return G; });
    making.catch(function () { goFlat(); }); return making;
  }
  function slow() { if (tier > 0) { tier--; G.tier(tier); size(true); } }
  function size(force) { if (!G) return; var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || (!force && w === W && h === H)) return; W = w; H = h; G.foot = trying ? (w >= 640 ? 100 : 158) + (window.innerWidth > 900 ? Math.max(0, h - window.innerHeight + 74) : 0) : P && P.isRecipient ? 78 : 18; G.lift = trying ? .26 : 0; /* trying it: room for the panel at the end */ G.size(w, h, dpr()); }
  window.addEventListener('resize', function () { size(); }); if (window.ResizeObserver) new ResizeObserver(function () { size(); }).observe(stage);

  var fade = 0; function wait(on) { var w = $('wait'); clearTimeout(fade); if (on || RM || !P || P.isRecipient || w.hidden) { w.classList.remove('off'); w.hidden = !on; return; } w.classList.add('off'); /* the still melts into the real thing */ fade = setTimeout(function () { w.hidden = true; }, 600); }
  /* builds the road for these words; mine tells whether something newer was asked for in the meantime */
  function lay(data, then) { var mine = ++run; if (flat) { book(data); return; } var t = setTimeout(function () { if (mine === run && !live) goFlat(); }, LATE); boot().then(function (g) { if (mine !== run) return; return g.set(data).then(function () { clearTimeout(t); if (mine !== run || flat) return; if (g.missing) { goFlat(); return; } live = true; wait(false); g.start(); then(g); }); }).catch(function () { clearTimeout(t); }); }
  function words(s, imgs) { return { calm: !!(P && P.isRecipient || trying), to: s.to, from: s.f, a: s.a, b: s.b, m: s.m || 'Your last words go here', stops: s.s.map(function (q) { return { n: q.n || 'Somewhere', t: q.t, sc: q.s, img: q.p ? imgs[q.p - 1] || null : null }; }) }; }

  /* ---------- What the road tells us ---------- */
  function hint(t) { var e = $('say'); if (e.textContent === t) return; e.textContent = t; e.classList.remove('in'); if (t && !RM) { void e.offsetWidth; e.classList.add('in'); } }
  function button(t) { $('help').hidden = !t; if (t) $('help').textContent = t; }
  function read(t) { var p = document.createElement('p'); p.textContent = t; $('plain').appendChild(p); }
  var idle = 0; function finger(on) { $('finger').hidden = !on; }
  function mine() { return P.isRecipient || trying || P.step() === 'send'; }
  function heard(e, d) {
    if (SND && P && mine()) SND.on(e, d); if (!P) return; var play = mine();
    if (e === 'say') { G.say(d.i); if (play) read('Stop ' + (d.i + 1) + ': ' + S.s[d.i].n + '. ' + S.s[d.i].t); } if (!play) return; stage.dataset.now = G.mode.is;
    if (e === 'open') { hint(''); button(''); } if (e === 'land' && d.k === 1) { hint(SAY.walk); button(DO.walk); walked = false; phase = 'walk'; finger(!RM); }
    if (e === 'step' && !walked && G.sNow() > 5) { walked = true; hint(''); finger(false); }
    if (e === 'pop' && d.k) { hint(''); button(''); finger(false); } if (e === 'go') { button(DO.walk); idle = 0; phase = 'stop'; if (why && d.i === 0) { hint(SAY.why[why]); why = ''; } if (trying && d.i === 0) { /* one page is enough to see what it is */ button(''); clearTimeout(enough); enough = setTimeout(function () { if (trying && G.mode.is === 'stop') T.done(); }, RM ? 1600 : 3200); } } if (e === 'leave') { G.hush(); hint(''); if (trying) { clearTimeout(enough); T.hush(); } }
    if (e === 'camera') { button(''); hint(''); } if (e === 'film') { hint(SAY.film); button(DO.film); phase = 'film'; } if (e === 'frame' && d.i > 0) hint(''); if (e === 'rollend') { button(''); }
    if (e === 'letter') { button(''); hint(''); phase = 'letter'; read((S.to ? 'Dear ' + S.to + ', ' : '') + S.m + (S.f ? ' Love, ' + S.f : '')); } if (e === 'read') { button(DO.read); phase = 'read'; } if (e === 'wide') { button(''); over = true; phase = 'wide'; setTimeout(function () { if (over && P.isRecipient) P.end(true); else if (over && trying) T.done(true); }, RM ? 0 : 1600); }
  }
  function press() { hear(); if (!G || !live) return; if (phase === 'read') G.wide(); else if (phase === 'letter') G.skipInk(); else { G.next(); if (G.mode.is === 'walk') { hint(''); finger(false); } } }
  $('help').addEventListener('click', press);
  function hear() { if (SND) SND.hear(); }
  function playable() { return P && live && !flat && mine(); }

  /* hands: one finger, a mouse, or the keyboard */
  function xy(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; } var down = null;
  cv.addEventListener('pointerdown', function (e) { if (!playable() || e.button > 0 || down !== null) return; down = e.pointerId; try { cv.setPointerCapture(down); } catch (z) {} hear(); var p = xy(e); G.down(p[0], p[1]); });
  cv.addEventListener('pointermove', function (e) { if (!live || (down !== null && e.pointerId !== down) || (down === null && e.pointerType !== 'mouse')) return; var p = xy(e); if (playable()) G.move(p[0], p[1]); });
  function up(e) { if (e.pointerId !== down) return; down = null; hear(); var p = xy(e); if (G) G.up(p[0], p[1]); } cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.addEventListener('keydown', function (e) {
    if (!playable() || !(P.isRecipient || trying) || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; var k = e.key, v = k === 'ArrowRight' || k === 'ArrowUp' ? 1 : k === 'ArrowLeft' || k === 'ArrowDown' ? -1 : 0; if (phase === 'film' && v) v = k === 'ArrowDown' || k === 'ArrowRight' ? 1 : -1;
    if (v) { e.preventDefault(); hear(); G.nudge(v); } else if ((k === ' ' || k === 'Enter') && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { e.preventDefault(); press(); }
  });
  /* small things that follow the clock: the finger that shows the way, the slide of the film, a reminder when nothing happens */
  setInterval(function () {
    if (!live || !G || !P || !P.seen || document.hidden) return; var is = G.mode.is, F = G.debug.film(); if (SND) SND.slide(is === 'film' && F ? Math.min(.55, Math.abs(F.v) * .06 + (F.held ? .12 * Math.min(1, F.wave) : 0)) : 0);
    if (!$('finger').hidden) { var p = G.screenOf(G.sNow() + .3), q = G.screenOf(G.sNow() + 2.6), f = $('finger').style; f.setProperty('--x', p[0] + 'px'); f.setProperty('--y', p[1] + 'px'); f.setProperty('--dx', q[0] - p[0] + 'px'); f.setProperty('--dy', q[1] - p[1] + 'px'); }
    if (is === 'stop' && phase === 'stop' && down === null) { idle += .1; if (idle > 5 && !$('say').textContent && !(trying && !$('try-end').hidden)) hint(SAY.next); }
    if (G.lost()) goFlat();
  }, 100);

  /* ---------- The picture book, for devices without 3D ---------- */
  function goFlat() { if (flat) return; flat = true; document.body.classList.add('no-try'); if (trying) T.stop(); live = false; run++; wait(false); stage.classList.add('is-flat'); $('flat').hidden = false; finger(false); hint(''); button(''); if (G) { G.live = false; } if (S) book(words(S, imgs)); }
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function book(d) {
    var b = $('flat'); if (b.contains($('end'))) stage.append($('end')); /* The buttons sit inside the book: take them out before it is emptied. */
    b.textContent = ''; b.scrollTop = 0; var h = el('header', 'f-cover'); h.append(el('h2', '', 'Our Story')); if (d.to) h.append(el('p', '', 'for ' + d.to)); if (d.from) h.append(el('p', '', 'from ' + d.from)); b.append(h); if (why && P && P.isRecipient) b.append(el('p', 'f-why', SAY.why[why]));
    d.stops.forEach(function (s, i) { var f = el('section', 'f-stop'), im = new Image(); im.src = s.img ? s.img.src : 'flat/' + s.sc + '.webp'; im.alt = s.img ? 'A photo' : 'A paper scene: ' + NAMES[s.sc]; im.className = s.img ? 'is-photo' : ''; f.append(im, el('h3', '', (i + 1) + '. ' + s.n), el('p', '', s.t)); b.append(f); });
    var l = el('section', 'f-letter'); if (d.to) l.append(el('p', '', 'Dear ' + d.to + ',')); d.m.split('\n').forEach(function (x) { l.append(el('p', '', x)); }); if (d.from) l.append(el('p', 'f-sign', 'Love, ' + d.from)); b.append(l); if (P && P.isRecipient) { P.end(true); b.append($('end')); }
  }

  /* ---------- Photos on the maker's side: one for a stop, three in all ---------- */
  var pics = [], packed = null, packing = false, sent = false, trouble = '', MAXP = 3, Store = window.PhotoStore, shut = '', forStop = 0, imgs = [], count = 3, tab = 0;
  var WHY = { full: 'Photo storage is full, so photos are switched off for a while. Everything else works.', day: 'Photos have reached today’s limit. Try again tomorrow, or send the story without them.', off: 'Photos are switched off right now. Everything else works.', slow: 'That was a lot at once. Wait a minute, then try again.', offline: 'No connection, so the photos are not stored yet.', big: 'These photos are too large to store.', human: 'The check for robots did not finish.', busy: 'The photo storage did not answer.' };
  function used() { return pics.filter(function (p) { return p.stop < count; }).sort(function (a, b) { return a.stop - b.stop; }); }
  function thumbs() {
    var u = used(); all('.photo', function (box) { var i = +box.dataset.photo, p = u.find(function (q) { return q.stop === i; }), add = box.querySelector('.add'); box.querySelector('.thumb').hidden = !p; add.hidden = !!p; add.disabled = !!shut || u.length >= MAXP; add.textContent = u.length >= MAXP ? 'Three photos is the most' : 'Add a photo here'; if (p) box.querySelector('img').src = p.url; else box.querySelector('img').removeAttribute('src'); }); $('pic-ok').hidden = !u.length; $('pic-about').hidden = false;
  }
  function day(t) { return new Date((t + 90) * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); }
  var olds = []; function older() { var box = $('kept-old'); box.textContent = ''; box.hidden = !olds.length; olds.forEach(function (o) { var p = el('p'), b = el('span', 'code', o.code); p.append('Your earlier link keeps its photos until ' + o.until + '. Its delete code: ', b); box.appendChild(p); }); }
  /* A package that was never handed out is deleted when the photos change. One that may be in somebody's hands stays. */
  function forget() { if (packed && !sent) Store.del(packed.i, packed.code); else if (packed) { olds.push({ i: packed.i, code: packed.code, until: day(packed.t) }); older(); } packed = null; sent = false; trouble = ''; }
  function changed() { forget(); thumbs(); poke(); if (P.step() === 'send') pack(); }
  function poke() { $('controls').dispatchEvent(new Event('change')); kept(); }
  function pack() {
    var mine = used(); if (packed || packing || !mine.length || !$('f-ok').checked) return; packing = true; trouble = ''; poke();
    window.ActsPhoto.lock(mine.map(function (p) { return p.blob; })).then(function (r) { packing = false; var now = used(); if (mine.length !== now.length || mine.some(function (p, i) { return p !== now[i]; })) { Store.del(r.i, r.code); pack(); return; } packed = r; packed.stops = mine.map(function (p) { return p.stop; }); poke(); }, function (e) { packing = false; trouble = WHY[e.why] ? e.why : 'busy'; poke(); });
  }
  var kd = ''; function kept() {
    var box = $('kept'), now = !used().length ? '' : packed ? 'ok' + packed.i : trouble; if (now === kd) return; kd = now; box.hidden = !now; $('kept-ok').hidden = !packed; $('kept-bad').hidden = !!packed || !trouble; $('kept-sure').hidden = true; $('btn-del').hidden = false; $('kept-say').textContent = '';
    if (packed) { $('kept-until').textContent = 'Your photos are stored, locked, until ' + day(packed.t) + '.'; $('kept-code').textContent = packed.code; } else if (trouble) $('kept-why').textContent = WHY[trouble];
  }
  function drop() { pics.forEach(function (p) { URL.revokeObjectURL(p.url); }); pics = []; }
  $('btn-try').addEventListener('click', pack); $('btn-plain').addEventListener('click', function () { drop(); changed(); $('btn-copy').focus(); });
  $('btn-code').addEventListener('click', function () { if (packed) L.copy(packed.code).then(function (ok) { $('kept-say').textContent = ok ? 'Delete code copied.' : 'Could not copy. Write the code down.'; }); });
  $('btn-del').addEventListener('click', function () { this.hidden = true; $('kept-sure').hidden = false; $('btn-yes').focus(); }); $('btn-no').addEventListener('click', function () { $('kept-sure').hidden = true; $('btn-del').hidden = false; $('btn-del').focus(); });
  var ANSWER = { ok: 'Deleted. It can take a minute to reach everywhere.', code: 'That code does not fit this card.', none: 'There are no photos stored for this card any more.', offline: 'No connection. The photos are still stored. Try again.', slow: 'Too many tries. Wait a minute, then try again.', busy: 'The photo storage did not answer. Try again in a moment.' }, IDS = /^[0-9a-f]{32}$/, KEY = /^[\w-]{43}$/;
  $('btn-yes').addEventListener('click', function () { var p = packed, b = this; if (!p) return; b.disabled = true; Store.del(p.i, p.code).then(function (a) { b.disabled = false; if (a === 'ok' || a === 'none') { packed = null; sent = false; drop(); thumbs(); poke(); $('kept').hidden = false; $('kept-ok').hidden = $('kept-bad').hidden = true; kd = 'said'; $('kept-say').textContent = ANSWER[a] + ' Cards you already sent still open, without the photos.'; $('btn-copy').focus(); } else $('kept-say').textContent = ANSWER[a] || ANSWER.busy; }); });
  /* Photos of a card sent earlier: the link stays on this page, only the card number and the code go out. */
  $('btn-old').addEventListener('click', function () {
    var say = $('old-say'), m = /#(?:.*&)?[bo]=([\w-]+)/.exec($('f-old').value), id = '', b = this; try { id = L.decode(m[1]).p.i; } catch (e) { id = ''; } if (!IDS.test(id)) { say.textContent = 'Paste the whole link of a card with photos.'; $('f-old').focus(); return; } if (!$('f-code').value.trim()) { say.textContent = 'The delete code is missing. It was shown next to the link.'; $('f-code').focus(); return; }
    b.disabled = true; say.textContent = 'Deleting…'; Store.del(id, $('f-code').value).then(function (a) { b.disabled = false; say.textContent = ANSWER[a] || ANSWER.busy; if (a === 'ok' || a === 'none') { olds = olds.filter(function (o) { return o.i !== id; }); older(); } if (a === 'ok') { $('f-old').value = $('f-code').value = ''; if (packed && packed.i === id) { packed = null; drop(); changed(); } } });
  });
  ['f-old', 'f-code'].forEach(function (i) { ['input', 'change'].forEach(function (n) { $(i).addEventListener(n, function (e) { e.stopPropagation(); }); }); });
  $('old-pics').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.stopPropagation(); $('btn-old').click(); } });
  function room() { if (!window.ActsPhoto.can || !Store.on) return; Store.status().then(function (s) { shut = s.open || s.why === 'offline' || s.why === 'busy' ? '' : s.why; if (shut) $('pic-note').textContent = WHY[shut] || WHY.off; else if ($('pic-note').dataset.shut) $('pic-note').textContent = ''; $('pic-note').dataset.shut = shut; thumbs(); }); }
  if (!window.ActsPhoto.can || !Store.on) { shut = 'off'; $('pic-note').textContent = Store.on ? 'Photos need a newer browser. The rest works.' : WHY.off; }
  all('.photo', function (box) { box.querySelector('.add').addEventListener('click', function () { forStop = +box.dataset.photo; $('f-pics').click(); }); box.querySelector('.off').addEventListener('click', function () { pics = pics.filter(function (p) { if (p.stop !== +box.dataset.photo) return true; URL.revokeObjectURL(p.url); return false; }); changed(); box.querySelector('.add').focus(); }); });
  $('f-pics').addEventListener('input', function (e) { e.stopPropagation(); });
  $('f-pics').addEventListener('change', function (e) {
    e.stopPropagation(); var f = (this.files || [])[0], i = forStop, note = $('pic-note'); this.value = ''; if (!f) return; note.textContent = 'Making it smaller…';
    window.ActsPhoto.shrink(f).then(function (r) { return new Promise(function (ok, no) { var u = URL.createObjectURL(r.blob), im = new Image(); im.onload = function () { pics = pics.filter(function (p) { return p.stop !== i; }); pics.push({ stop: i, blob: r.blob, img: im, url: u }); ok(); }; im.onerror = no; im.src = u; }); }).then(function () { note.textContent = ''; changed(); }, function () { note.textContent = 'That file is not a photo this browser can open. Try a JPG or PNG.'; });
  });
  ['btn-copy', 'btn-open', 'btn-share'].forEach(function (i) { $(i).addEventListener('click', function () { sent = true; }); }); document.addEventListener('copy', function (e) { if (e.target === $('link-out')) sent = true; }); $('link-out').addEventListener('contextmenu', function () { sent = true; });

  /* ---------- Stops: three to five ---------- */
  function tabs(go) { if (go != null) tab = go; tab = Math.max(0, Math.min(count - 1, tab)); all('[data-tab]', function (b) { var i = +b.dataset.tab; b.hidden = i >= count; b.setAttribute('aria-pressed', String(i === tab)); }); all('.stop', function (f) { f.hidden = +f.dataset.stop !== tab; }); $('stop-more').hidden = count >= 5; $('stop-less').hidden = count <= 3; window.dispatchEvent(new Event('resize')); }
  all('[data-tab]', function (b) { b.addEventListener('click', function () { tabs(+b.dataset.tab); poke(); }); });
  $('stop-more').addEventListener('click', function () { count = Math.min(5, count + 1); tabs(count - 1); if (pics.length) changed(); else { thumbs(); poke(); } $('s' + tab + '-n').focus(); });
  /* the stop in view goes; the ones after it move up */
  $('stop-less').addEventListener('click', function () { if (count <= 3) return; var i; for (i = tab; i < 4; i++) { $('s' + i + '-n').value = $('s' + (i + 1) + '-n').value; $('s' + i + '-t').value = $('s' + (i + 1) + '-t').value; var q = document.querySelector('input[name="s' + (i + 1) + '-s"]:checked').value; document.querySelector('input[name="s' + i + '-s"][value="' + q + '"]').checked = true; } pics = pics.filter(function (p) { return p.stop !== tab; }); pics.forEach(function (p) { if (p.stop > tab) p.stop--; }); count--; tabs(); changed(); document.querySelector('[data-tab="' + tab + '"]').focus(); });

  /* ---------- The other side: report a card with photos ---------- */
  var hidden = false; function ask(on) { $('report').hidden = !on; $('end').inert = on; if (on) { $('report-say').textContent = 'Report the photos in this card? They will be hidden from everyone. We only get the card’s number and cannot see the photos.'; $('btn-send-report').hidden = false; $('btn-send-report').disabled = false; $('btn-no-report').textContent = 'Cancel'; $('btn-no-report').focus(); } else ($('btn-report').hidden ? $('btn-again') : $('btn-report')).focus(); }
  $('btn-report').addEventListener('click', function () { ask(true); }); $('btn-no-report').addEventListener('click', function () { ask(false); }); $('report').addEventListener('keydown', function (e) { if (e.key === 'Escape') ask(false); });
  $('btn-send-report').addEventListener('click', function () {
    var b = this; if (!S || !S.p) return; b.disabled = true; Store.report(S.p.i).then(function (a) { b.disabled = false; if (a === 'ok' || a === 'none') { hidden = true; imgs = []; if (flat) book(words(S, imgs)); else if (G && live) G.dropPhotos(); else restart(); $('btn-report').hidden = true; b.hidden = true; $('btn-no-report').textContent = 'Close'; $('report-say').textContent = a === 'ok' ? 'Thank you. The photos are hidden now. If there is something we should know, write to us on the ' : 'These photos are already gone.'; if (a === 'ok') { var w = document.createElement('a'); w.href = '../contact/'; w.textContent = 'Contact page'; $('report-say').append(w, '.'); } } else $('report-say').textContent = a === 'slow' ? 'Too many tries. Wait a minute, then try again.' : 'That did not go through. Check your connection and try again.'; $('btn-no-report').focus(); });
  });

  /* ---------- The form, the link, opening a link ---------- */
  function restart() { over = false; walked = false; phase = ''; P.end(false); finger(false); $('plain').textContent = ''; if (SND) SND.stop(); if (!flat) { wait(!live); hint(''); button(''); } lay(words(S, imgs), function (g) { hint(SAY.cover); button(DO.cover); phase = 'cover'; stage.dataset.now = 'cover'; size(); }); }
  var bones = '', wordsNow = '', timer = 0;
  /* ---------- Try it first: the road with the words that are in the form now, from the cover to the first page ---------- */
  var enough = 0;
  document.addEventListener('try:start', function () {
    if (flat) { T.stop(); return; } hear(); clearTimeout(timer); trying = true; over = walked = false; phase = ''; finger(false); hint(''); button(''); $('plain').textContent = ''; wait(!live); size(true);
    var d = words(S, imgs); d.to = d.to || 'Sam'; d.from = d.from || 'Alex'; lay(d, function (g) { size(true); phase = 'cover'; stage.dataset.now = 'cover'; setTimeout(function () { if (trying && phase === 'cover') g.next(); }, RM ? 0 : 900); });
  });
  document.addEventListener('try:more', function () { button(DO.walk); if (G) { idle = 0; hint(SAY.next); } $('help').focus({ preventScroll: true }); });
  document.addEventListener('try:stop', function () {
    trying = over = false; clearTimeout(enough); phase = ''; finger(false); hint(''); button(''); $('plain').textContent = ''; if (SND) SND.stop(); bones = wordsNow = ''; size(true);
    if (flat || P.isRecipient) return; if (G) G.hush(); if (P.step() !== 'send') preview(S, P.step());
  });
  function preview(s, st) {
    var d = words(s, imgs), i = st === 'places' ? tab : st === 'letter' ? s.s.length - 1 : -1, b = JSON.stringify([s.a, s.b, s.s.map(function (q) { return q.s; }), used().map(function (p) { return [p.stop, p.url]; }), st === 'people' ? [s.to, s.f] : 0]), w = JSON.stringify([st, i, s.s, s.m, s.to, s.f]); if (w === wordsNow && b === bones) return; var same = b === bones && live, turned = !same || JSON.parse(wordsNow || '[0,-9]')[1] !== i; bones = b; wordsNow = w; clearTimeout(timer);
    timer = setTimeout(function () { if (flat) { book(d); return; } function look(g) { g.peek(i, i >= 0 && turned && !RM, turned); if (st === 'letter') g.showLetter(); else if (i >= 0) g.say(i); else g.hush(); } if (same) { G.words(d); look(G); } else lay(d, look); }, live ? 180 : 0);
  }
  P = window.SurprisePlay({
    key: 'o', first: 'people', share: ['A story in paper, for you', 'Open the book. Two paper people are waiting for you.'],
    title: function (s) { return (s.to ? s.to + ', a' : 'A') + ' story in paper'; },
    read: function (v, radio) { var u = used(); return { to: v('f-to'), f: v('f-from'), m: v('f-m'), a: radio('a'), b: radio('b'), p: packed ? { k: packed.k, i: packed.i, t: packed.t } : null, s: Array.apply(null, Array(count)).map(function (_, i) { return [v('s' + i + '-n'), v('s' + i + '-t'), radio('s' + i + '-s'), u.findIndex(function (p) { return p.stop === i; }) + 1]; }) }; },
    normalize: function (d) {
      var p = d.p && typeof d.p === 'object' && typeof d.p.k === 'string' && typeof d.p.i === 'string' && KEY.test(d.p.k) && IDS.test(d.p.i) ? { k: d.p.k, i: d.p.i, t: Math.max(0, Math.min(99999, Math.floor(+d.p.t) || 0)) } : null, m = String(d.m == null ? '' : d.m).split(/\r?\n/).map(function (x) { return L.clean(x, MAX.m); }).join(' ').trim().slice(0, MAX.m).replace(/[\uD800-\uDBFF]$/, ''), look = function (v, o) { v = Math.floor(+v); return v >= 1 && v <= 8 ? v : o; };
      return { to: P.text(d.to, MAX.to), f: P.text(d.f, MAX.to), m: m, a: look(d.a, 2), b: look(d.b, 1), p: p, s: (Array.isArray(d.s) ? d.s : []).slice(0, 5).filter(Array.isArray).map(function (q) { return { n: P.text(q[0], MAX.n), t: P.text(q[1], MAX.t), s: SCENES.indexOf(q[2]) >= 0 ? q[2] : 'cafe', p: Math.max(0, Math.min(3, Math.floor(+q[3]) || 0)) }; }) };
    },
    pack: function (s) { var o = { a: s.a, b: s.b, m: s.m, s: s.s.map(function (q) { return s.p && q.p ? [q.n, q.t, q.s, q.p] : [q.n, q.t, q.s]; }) }; if (s.to) o.to = s.to; if (s.f) o.f = s.f; if (s.p) o.p = s.p; return o; },
    missing: function (s) {
      if (s.s.length < 3) return ['places', 'Keep at least three stops']; var e = s.s.findIndex(function (q) { return !q.n; }); if (e >= 0) return ['places', 'Give stop ' + (e + 1) + ' a name']; e = s.s.findIndex(function (q) { return !q.t; }); if (e >= 0) return ['places', 'Write a line for stop ' + (e + 1)]; if (!s.m) return ['letter', 'Write the letter first'];
      if (P && !P.isRecipient && used().length && !s.p && document.body.dataset.step) return ['places', !$('f-ok').checked ? 'Tick the box under your photo' : trouble ? 'Your photos are not stored yet' : 'Storing your photos…']; return null;
    },
    show: function (s, st) {
      if (trying) { S = s; T.stop(); } S = s; $('btn-report').hidden = !(P.isRecipient && s.p) || hidden; bones = P.isRecipient ? '' : bones;
      if (P.isRecipient) { clearTimeout(timer); why = ''; if (!s.p || hidden) { imgs = []; restart(); return; } if (packed && packed.k === s.p.k) { imgs = used().map(function (p) { return p.img; }); restart(); return; } imgs = []; if (!flat) wait(true); boot().catch(function () {}); var mine = s; window.ActsPhoto.open(s.p).then(function (l) { if (S !== mine) return; imgs = hidden ? [] : l.imgs; why = l.imgs.length ? '' : l.why; if (!imgs.length) $('btn-report').hidden = true; restart(); }); return; }
      imgs = used().map(function (p) { return p.img; }); if (st === 'send') { var k = JSON.stringify([s.s, s.a, s.b, s.to, s.f, s.m]); if (k === wordsNow) return; wordsNow = k; bones = ''; clearTimeout(timer); restart(); return; } if (SND) SND.stop(); if (G) { finger(false); hint(''); button(''); } preview(s, st);
    }
  });
  SND = window.StorySound(P, !!con.saveData); document.addEventListener('fill:step', function (e) { if (e.detail.name === 'send') pack(); if (e.detail.name === 'places') room(); kept(); }); $('f-ok').addEventListener('change', function () { if (P.step() === 'send') pack(); });
  $('btn-need').addEventListener('click', function () { var m = /stop (\d)/.exec(this.textContent); if (m) tabs(+m[1] - 1); });
  tabs(); thumbs(); P.start();
  window.__story = { get trying() { return trying; }, get g() { return G; }, get flat() { return flat; }, get live() { return live; }, get phase() { return phase; }, get over() { return over; }, get tier() { return tier; }, get imgs() { return imgs.length; }, get why() { return why; }, get packed() { return packed; }, get sound() { return SND; }, goFlat: goFlat, get count() { return count; } };
})();
