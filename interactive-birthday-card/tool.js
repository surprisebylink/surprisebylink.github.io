/* Everything that makes this card a birthday card: pictures, colors, lamps, words, where things stand.
   A new occasion = a new block here plus its pictures. The play itself (acts.js) and the drawing (acts-gl.js) stay as they are.
   art:    name -> file in art/. A name can be a function instead: it returns a drawn canvas (see "plain").
   lamps:  per scene [everything, key lamp, footlights, backdrop], each a color where 1 is full.
   Positions inside a picture run 0..1 from its top left corner. */
window.ActsThemes = {
  birthday: {
    name: 'Birthday',
    art: {
      header: 'header', pillar: 'pillar', apron: 'apron', curtain: 'curtain', ticket: 'ticket', tassel: 'tassel',
      'back-search': 'backstage', lamp: 'lamp', clip: 'clip', hat: 'hat', gift: 'gift', horn: 'gramophone',
      'back-cake': 'night', cloud: 'cloud', star: 'star', cake: 'cake', candle: 'candle',
      'back-crowd': 'audience', row: 'frontrow', wrap: 'wrap', f0: 'poppy', f1: 'ranunculus', f2: 'anemone', f3: 'dahlia', f4: 'cornflower', sprig: 'sprig',
      'back-letter': 'dawn', envelope: 'envelope', flap: 'flap', seal: 'seal', paper: 'paper'
    },
    colors: { back: [.045, .04, .11], ink: [.03, .02, .10], text: '#1b1e4b', soft: '#a5432f', paper: '#fbeed3', floor: ['#8d4450', '#7a3846', '#9c5058'], bits: ['#e2452b', '#f3a71e', '#f6b9a8', '#2f8f7b', '#fbeed3', '#4a5ac0'] },
    lamps: {
      ticket: [[.36, .33, .44], [.74, .60, .46], [.80, .44, .20], [.3, .3, .4]],
      rope: [[.36, .33, .44], [.74, .60, .46], [.80, .44, .20], [.3, .3, .4]],
      search: [[.64, .60, .56], [.62, .52, .40], [.50, .32, .18], [.55, .48, .40]],
      cake: [[.28, .31, .55], [.22, .24, .44], [.42, .22, .12], [.50, .56, .92]],
      dark: [[.12, .14, .30], [.07, .08, .18], [.06, .04, .05], [.30, .36, .70]],
      wish: [[.42, .40, .58], [.52, .42, .38], [.75, .44, .22], [.62, .62, .90]],
      crowd: [[.62, .57, .52], [.60, .48, .36], [.60, .38, .20], [.66, .56, .42]],
      letter: [[.60, .54, .58], [.58, .48, .44], [.50, .30, .20], [.52, .46, .48]]
    },
    /* how much of each backdrop is hidden above the opening */
    crop: { search: .02, cake: 0, crowd: .02, letter: .02 },
    /* the ticket: where the empty part is [left, top, width, height], where the stub is torn off, what is printed */
    ticket: { foil: [.285, .345, .553, .405], tear: .166, gold: ['#c98a1f', '#ffe08a', '#eab23c', '#a8690f'], rub: 'Rub the gold', top: 'Admit one', guest: 'You', seat: 'Row 1 · Seat 1' },
    cake: { candles: [[.5, .025, 1], [.40, .035, .94], [.60, .035, .94], [.245, .225, .84], [.755, .225, .84]] },
    flowers: { mouth: .42 },
    sign: { box: [.225, .455, .55, .275], open: ['Tonight only', 'A little show'], end: ['Starring', ''], endNoName: ['Starring', 'you'] },
    letter: { hello: 'Dear', side: .15, top: .13, bottom: .12 },
    words: {
      wait: 'Setting the stage…',
      ticket: 'There is a ticket for tonight', seat: 'That’s you. Best seat in the house.',
      rope: 'Pull the rope to begin', ropeMore: 'A bit further',
      search: 'Someone forgot the lights. Take the lamp.', more: 'There is more back there', photo: 'Remember this?', props: ['One party hat, barely used', 'This one has your name on it', 'It still plays!'], lit: 'There go the lights',
      cake: 'Make a wish', blowing: 'Keep going…', wished: 'Wish sent',
      turn: 'Wait. They are all looking at you.', crowd: 'Catch what they throw', catching: { 1: 'Got it!', 3: 'They love you', 5: 'Two more' }, crowdDone: 'It was your show all along',
      expired: 'The photos in this card have expired.', gone: 'The photos in this card are no longer available.', lost: 'The photos did not load. The show goes on.', letter: 'One last thing'
    },
    buttons: { ticket: 'Rub it for me', rope: 'Pull the rope', search: 'Show me', more: 'Keep looking', last: 'And then?', cake: 'Hold to blow', crowd: 'Catch one', letter: 'Open the letter', write: 'Show it all' }
  },

  /* A stand-in that proves the parts can be swapped: other colors, other words, plain drawn shapes. Not finished art. */
  plain: {
    name: 'Placeholder',
    art: (function () {
      function pic(w, h, f) { return function () { var c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }; }
      function block(w, h, a, b) { return pic(w, h, function (g) { g.fillStyle = a; g.fillRect(0, 0, w, h); g.strokeStyle = b; g.lineWidth = w * .03; g.strokeRect(w * .03, w * .03, w * .94, h - w * .06); }); }
      function heart(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.6, y - r * .3, x - r * .7, y - r * 1.2, x, y - r * .35); g.bezierCurveTo(x + r * .7, y - r * 1.2, x + r * 1.6, y - r * .3, x, y + r * .9); g.fill(); }
      function hearts(col) { return pic(256, 256, function (g) { g.fillStyle = col; heart(g, 128, 128, 88); }); }
      return {
        header: pic(1024, 400, function (g) { g.fillStyle = '#5b1036'; g.fillRect(0, 0, 1024, 340); g.fillStyle = '#ffd9e2'; g.fillRect(200, 120, 624, 170); g.fillStyle = '#d61f55'; for (var i = 0; i < 8; i++) { g.beginPath(); g.arc(64 + i * 128, 336, 64, 0, Math.PI); g.fill(); } }),
        pillar: block(160, 640, '#5b1036', '#ff9db5'), apron: block(1024, 250, '#5b1036', '#ff9db5'),
        curtain: pic(512, 768, function (g) { for (var i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#c2184b' : '#d92a5f'; g.fillRect(i * 32, 0, 33, 768); } }),
        ticket: pic(1024, 508, function (g) { g.fillStyle = '#d61f55'; g.fillRect(0, 0, 1024, 508); g.fillStyle = '#ffe3ea'; g.fillRect(14, 14, 996, 480); g.fillStyle = '#ff9db5'; heart(g, 86, 254, 50); }),
        tassel: pic(256, 420, function (g) { g.fillStyle = '#ff9db5'; g.fillRect(116, 0, 24, 160); g.fillStyle = '#d61f55'; heart(g, 128, 280, 110); }),
        'back-search': block(512, 768, '#8a1c4a', '#5b1036'), lamp: pic(256, 256, function (g) { g.fillStyle = '#ffd9e2'; g.fillRect(20, 80, 180, 90); g.fillStyle = '#ff6f91'; g.fillRect(190, 60, 40, 130); }), clip: block(48, 128, '#5b1036', '#ff9db5'),
        hat: hearts('#ffd9e2'), gift: hearts('#ff6f91'), horn: hearts('#fff0f4'),
        'back-cake': block(512, 768, '#2a0a2e', '#5b1036'), cloud: pic(512, 128, function (g) { g.fillStyle = '#6b2b63'; g.fillRect(0, 40, 512, 60); }), star: hearts('#ff9db5'),
        cake: pic(512, 512, function (g) { g.fillStyle = '#ffd9e2'; g.fillRect(156, 90, 200, 130); g.fillStyle = '#ff9db5'; g.fillRect(106, 220, 300, 130); g.fillStyle = '#d61f55'; g.fillRect(56, 350, 400, 160); }), candle: pic(32, 160, function (g) { g.fillStyle = '#fff'; g.fillRect(4, 10, 24, 150); }),
        'back-crowd': block(512, 768, '#c2184b', '#ffd9e2'), row: pic(1024, 420, function (g) { g.fillStyle = '#ff9db5'; for (var i = 0; i < 7; i++) heart(g, 80 + i * 144, 170, 76); g.fillStyle = '#5b1036'; g.fillRect(0, 280, 1024, 140); }),
        wrap: pic(512, 512, function (g) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(40, 150); g.lineTo(472, 150); g.lineTo(320, 500); g.lineTo(192, 500); g.fill(); }), f0: hearts('#d61f55'), f1: hearts('#ff6f91'), f2: hearts('#fff0f4'), f3: hearts('#ff9db5'), f4: hearts('#8a1c4a'), sprig: pic(96, 320, function (g) { g.fillStyle = '#5f8557'; g.fillRect(38, 0, 20, 320); }),
        'back-letter': block(512, 768, '#ffd9e2', '#ff9db5'), envelope: pic(984, 994, function (g) { g.fillStyle = '#ff9db5'; g.beginPath(); g.moveTo(0, 437); g.lineTo(492, 0); g.lineTo(984, 437); g.fill(); g.fillStyle = '#fff'; g.fillRect(0, 437, 984, 557); }), flap: pic(984, 557, function (g) { g.fillStyle = '#ffe3ea'; g.fillRect(0, 0, 984, 557); }), seal: hearts('#d61f55'), paper: block(512, 768, '#fffafc', '#ff9db5')
      };
    })(),
    colors: { back: [.12, .02, .08], ink: [.12, .0, .06], text: '#5b1036', soft: '#c2184b', paper: '#ffe3ea', floor: ['#8a1c4a', '#7a1640', '#9a2a58'], bits: ['#d61f55', '#ff9db5', '#fff0f4', '#ff6f91'] },
    ticket: { foil: [.2, .16, .76, .68], tear: .166, gold: ['#ff6f91', '#ffd9e2', '#ff9db5', '#d61f55'], rub: 'Rub here', top: 'For two', guest: 'My love', seat: 'Same sofa, same seats' },
    cake: { candles: [[.5, .18, 1], [.38, .18, 1], [.62, .18, 1]] }, flowers: { mouth: .3 },
    sign: { box: [.2, .3, .6, .42], open: ['Tonight', 'Two seats'], end: ['Be mine', ''], endNoName: ['Be', 'mine'] },
    words: { ticket: 'Someone saved you a seat', cake: 'One wish each', wished: 'Heard you', photo: 'Us', turn: 'All eyes on you', crowdDone: 'Yours, always', letter: 'Read this one slowly' },
    buttons: {}
  }
};
/* A theme says only what is different; the rest comes from the birthday card. */
window.ActsTheme = function (id) {
  var T = window.ActsThemes, base = T.birthday, t = T[id] || base, o = {};
  Object.keys(base).forEach(function (k) { var a = base[k], b = t[k]; o[k] = k === 'art' || Array.isArray(a) || typeof a !== 'object' ? (b || a) : Object.assign({}, a, b); });
  o.id = T[id] ? id : 'birthday'; return o;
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

/* A cardboard theatre, drawn piece by piece from back to front. Every piece is a painted flat standing at its own depth:
   it takes the light of the lamps near it, has a cut edge, and throws a soft shadow on whatever stands behind.
   Units: the window is 1000 high at depth 0. x to the right, y up, z away from you.
   A piece: { t: picture, x, y, z, w, h, ax, ay (pivot 0..1), r (turn), ry, rx (lean), fx (-1 mirrors), a (alpha), lit (0..1 ignores the lamps),
              sh (how far it stands from what is behind it), uv [u0,v0,u1,v1], sp (how much the dark takes it, 0..1), k: kind }
   Kinds: none = flat, c = curtain, w = number wheel, f = flame, g = glow, b = beam of light. */
(function () {
  'use strict';
  var D = 1800, KIND = { c: 1, w: 2, f: 3, g: 4, b: 5 };
  var VS = '#version 300 es\nprecision highp float;in vec2 p;uniform vec4 uR,uUV;uniform vec3 uP,uRot,uCam;uniform vec2 uView,uAx,uPan;uniform float uK,uT,uOpen,uSway,uFx;out vec2 v;out vec3 q;out float fold;out vec2 s;' +
    'void main(){s=p;vec2 l=(p-uAx)*uR.xy;vec3 o=vec3(l.x*uFx,l.y,0.);fold=0.;' +
    'if(uK==1.){float low=1.-p.y,op=clamp(uOpen+uSway*low*low,0.,1.),w=mix(1.,.2,op);float f=p.x*(38.+op*8.);o.x=uFx*p.x*uR.x*w;o.z=sin(f+low*.7+sin(uT*.7+p.x*5.)*.25*low)*(9.+op*16.);fold=cos(f+low*.7)*(.22+op*.55)*uFx;o.x+=sin(uT*.9+p.y*4.)*3.*low;}' +
    'float c=cos(uRot.z),n=sin(uRot.z);o.xy=vec2(o.x*c-o.y*n,o.x*n+o.y*c);c=cos(uRot.y);n=sin(uRot.y);o.xz=vec2(o.x*c-o.z*n,o.x*n+o.z*c);c=cos(uRot.x);n=sin(uRot.x);o.yz=vec2(o.y*c-o.z*n,o.y*n+o.z*c);' +
    'q=o+uP;float w=(' + D + '.+q.z-uR.z)/' + D + '.;v=mix(uUV.xy,uUV.zw,vec2(p.x,1.-p.y));gl_Position=vec4((q.xy-uCam.xy*(1.-w)-uPan*w)*uCam.z/uView,0.,w);}';
  /* uCam.xy is where the eye is, uPan what it looks at: moving the eye slides near pieces against far ones, depth 0 stays put. */
  var FS = '#version 300 es\nprecision highp float;in vec2 v;in vec3 q;in float fold;in vec2 s;uniform sampler2D uTex;uniform float uK,uA,uLit,uBlur,uT,uShade,uPos,uWind,uSeed,uDim,uVig;uniform vec2 uPx,uRes;uniform vec4 uSpot;uniform float uSp;uniform vec3 uAmb,uCol,uEye;uniform vec4 uL[4];uniform vec3 uC[4];out vec4 o;' +
    'float L(vec3 c){return dot(c,vec3(.3,.59,.11));}float H(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){' +
    /* flame: a teardrop that leans with the breath */
    'if(uK==3.){vec2 p=vec2(s.x*2.-1.,s.y);p.x+=-uWind*p.y*p.y*1.1+(N(vec2(uSeed,uT*3.2-p.y*2.2))-.5)*.55*p.y;float h=clamp(uShade,0.,1.2),y=p.y/max(h,.05);float w=.34*sqrt(max(y,0.))*(1.-y)*1.9*(.7+.3*h);float d=smoothstep(w,w*.42,abs(p.x))*step(y,1.)*smoothstep(0.,.09,y);vec3 c=mix(vec3(1.,.36,.08),vec3(1.,.84,.42),smoothstep(w,w*.2,abs(p.x)));c=mix(c,vec3(1.,.97,.82),smoothstep(w*.55,0.,abs(p.x))*smoothstep(.75,.2,y));c=mix(vec3(.32,.42,1.),c,smoothstep(.02,.2,y));o=vec4(c*d,d*.92)*uA;return;}' +
    'if(uK==4.){float d=length(s*2.-1.);float g=pow(max(0.,1.-d),2.2);o=vec4(uCol*g*uA,0.);return;}' +
    'if(uK==5.){float w=mix(.10,.5,1.-s.y);float g=smoothstep(w,w*.35,abs(s.x-.5))*smoothstep(0.,.32,s.y)*(.55+.45*s.y);g*=.78+.22*N(vec2(s.x*7.+uT*.05,s.y*3.-uT*.08));o=vec4(uCol*g*uA,0.);return;}' +
    'vec2 u=v;float cyl=1.;if(uK==2.){float y=s.y*2.-1.;cyl=sqrt(max(0.,1.-y*y*.93));u=vec2(v.x,(uPos+.5-asin(clamp(y,-1.,1.)*.96)*.62)/10.);}' +
    'if(uBlur>0.){float a=0.;vec2 e=uPx*exp2(uBlur)*.55;a+=textureLod(uTex,u,uBlur).a*2.;a+=textureLod(uTex,u+vec2(e.x,0.),uBlur).a+textureLod(uTex,u-vec2(e.x,0.),uBlur).a+textureLod(uTex,u+vec2(0.,e.y),uBlur).a+textureLod(uTex,u-vec2(0.,e.y),uBlur).a;a/=6.;vec2 b=smoothstep(vec2(0.),vec2(.03),s)*smoothstep(vec2(0.),vec2(.03),1.-s);o=vec4(uCol,1.)*a*uA*b.x*b.y;return;}' +
    'vec4 t=texture(uTex,u);if(t.a<.004)discard;vec3 c=t.rgb/max(t.a,.004);' +
    /* thick paint and a cut edge: how light the paint is next door, and where the card ends */
    'vec4 r=texture(uTex,u+vec2(uPx.x*1.6,0.)),d=texture(uTex,u+vec2(0.,uPx.y*1.6));vec2 e=uPx*3.;float ea=textureLod(uTex,u+vec2(e.x,0.),1.5).a-textureLod(uTex,u-vec2(e.x,0.),1.5).a,eb=textureLod(uTex,u+vec2(0.,e.y),1.5).a-textureLod(uTex,u-vec2(0.,e.y),1.5).a;' +
    'vec3 n=normalize(vec3((L(t.rgb)-L(r.rgb))*1.5-ea*.9+fold,-(L(t.rgb)-L(d.rgb))*1.5+eb*.9,1.));' +
    'vec3 sum=uAmb*(1.+n.y*.18);float gold=smoothstep(.16,.42,c.r-c.b)*smoothstep(.30,.62,c.g)*smoothstep(.55,.15,abs(c.r-c.g*1.32)*2.);vec3 shine=vec3(0.);' +
    'for(int i=0;i<4;i++){if(uL[i].w<=0.)continue;vec3 to=vec3(uL[i].xy-q.xy,max(q.z-uL[i].z,70.));float ds=length(to);to/=ds;float at=1./(1.+ds*ds/(uL[i].w*uL[i].w));sum+=uC[i]*max(dot(n,to),0.)*at;vec3 hv=normalize(to+normalize(vec3(uEye.xy-q.xy,1500.)));shine+=uC[i]*pow(max(dot(n,hv),0.),42.)*at;}' +
    'sum=mix(sum,vec3(1.),uLit);c*=sum;c+=shine*gold*.5*(1.-uLit)+shine*.05*(1.-uLit);if(uK==2.)c*=.35+.65*cyl;if(uK==1.)c*=1.+fold*.10;c*=1.-uDim;vec2 z=gl_FragCoord.xy/uRes-vec2(.5,.52);c*=1.-uVig*smoothstep(.18,.62,dot(z,z)*2.2);if(uSpot.w>0.){float sd=distance(gl_FragCoord.xy,uSpot.xy)/uSpot.z,m=smoothstep(1.05,.84,sd);c*=mix(vec3(1.),mix(vec3(.085,.11,.24),vec3(1.46,1.32,1.08)*(1.12-.28*sd),m),uSpot.w*uSp);}c=mix(c,1.-exp(-c*1.2),smoothstep(.8,1.6,L(c)));c+=(H(gl_FragCoord.xy+floor(uT*8.))-.5)*.018;o=vec4(c*t.a,t.a)*uA;}';
  var PV = '#version 300 es\nprecision highp float;in vec2 c;in vec4 a;in vec4 col;in vec4 b;uniform vec3 uCam;uniform vec2 uView,uPan;uniform float uDolly;out vec2 s;out vec4 k;out float m;void main(){s=c;k=col;m=b.w;float w=(' + D + '.+a.z-uDolly)/' + D + '.;vec2 l=vec2(c.x*b.x,c.y*b.y);float n=sin(a.w),h=cos(a.w);l=vec2(l.x*h-l.y*n,l.x*n+l.y*h);l.y*=b.z;gl_Position=vec4((a.xy+l-uCam.xy*(1.-w)-uPan*w)*uCam.z/uView,0.,w);}';
  var PF = '#version 300 es\nprecision highp float;in vec2 s;in vec4 k;in float m;out vec4 o;void main(){float a=1.;if(m>.5&&m<1.5)a=pow(max(0.,1.-length(s)),1.6);else if(m>1.5&&m<2.5)a=smoothstep(1.,.86,length(vec2(s.x*(1.35-.35*s.y),s.y)));else if(m>2.5){vec2 q=abs(s);a=pow(max(0.,1.-(sqrt(q.x)+sqrt(q.y))),.8);}float z=m>.5&&m<1.5||m>2.5?0.:1.;o=vec4(k.rgb*a*k.a,a*k.a*z);}';

  /* ---------- With a graphics card ---------- */
  window.ActsGL = function (cv) {
    var g = cv.getContext('webgl2', { alpha: false, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!g) return null;
    function sh(t, s) { var x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; }
    function prog(a, b) { var p = g.createProgram(), u = {}; g.attachShader(p, sh(g.VERTEX_SHADER, a)); g.attachShader(p, sh(g.FRAGMENT_SHADER, b)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); for (var i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { var x = g.getActiveUniform(p, i).name; u[x.replace('[0]', '')] = g.getUniformLocation(p, x); } return { p: p, u: u }; }
    var A, B; try { A = prog(VS, FS); B = prog(PV, PF); } catch (e) { return null; }
    /* a plain piece is one square; the curtain needs folds */
    function strip(n) { var a = []; for (var i = 0; i <= n; i++) for (var j = 0; j <= 6; j++) a.push(i / n, j / 6); var x = []; for (i = 0; i < n; i++) for (j = 0; j < 6; j++) { var k = i * 7 + j; x.push(k, k + 7, k + 1, k + 1, k + 7, k + 8); } return [new Float32Array(a), new Uint16Array(x)]; }
    function mesh(m) { var v = g.createVertexArray(); g.bindVertexArray(v); var b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, m[0], g.STATIC_DRAW); var i = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, i); g.bufferData(g.ELEMENT_ARRAY_BUFFER, m[1], g.STATIC_DRAW); var l = g.getAttribLocation(A.p, 'p'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); return { v: v, n: m[1].length }; }
    var ONE = mesh([new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), new Uint16Array([0, 1, 2, 2, 1, 3])]), CUR = mesh(strip(72));
    var pv = g.createVertexArray(), pb = g.createBuffer(), cb = g.createBuffer(), data = new Float32Array(420 * 12);
    g.bindVertexArray(pv); g.bindBuffer(g.ARRAY_BUFFER, cb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); var cl = g.getAttribLocation(B.p, 'c'); g.enableVertexAttribArray(cl); g.vertexAttribPointer(cl, 2, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ARRAY_BUFFER, pb); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW); ['a', 'col', 'b'].forEach(function (n, i) { var l = g.getAttribLocation(B.p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 48, i * 16); g.vertexAttribDivisor(l, 1); }); g.bindVertexArray(null);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    var an = g.getExtension('EXT_texture_filter_anisotropic'), T = {};
    function put(name, src, wrap) {
      var t = T[name] || (T[name] = { x: g.createTexture() }); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t.x); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wrap ? g.REPEAT : g.CLAMP_TO_EDGE); if (an) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      t.w = src.naturalWidth || src.width; t.h = src.naturalHeight || src.height;
    }
    /* a small square of a picture that is already here */
    function part(name, src, x, y) { var t = T[name]; if (!t) return; g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t.x); g.texSubImage2D(g.TEXTURE_2D, 0, x, y, g.RGBA, g.UNSIGNED_BYTE, src); g.generateMipmap(g.TEXTURE_2D); }
    function drop(name) { if (T[name]) { g.deleteTexture(T[name].x); delete T[name]; } }
    /* s: { W, H (canvas), VW (world width), cam [eye x, eye y, zoom, dolly, look x, look y], amb, lights [[x,y,z,r,[c]]], t, back [r,g,b] } */
    function draw(list, s, bits) {
      var u = A.u, vx = s.VW / 2, vy = 500, lit = new Float32Array(16), col = new Float32Array(12), lastT = null, lastM = null;
      g.viewport(0, 0, s.W, s.H); g.clearColor(s.back[0], s.back[1], s.back[2], 1); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(A.p);
      s.lights.slice(0, 4).forEach(function (l, i) { lit.set([l[0], l[1], l[2], l[3]], i * 4); col.set(l[4], i * 3); });
      g.uniform4fv(u.uL, lit); g.uniform3fv(u.uC, col); g.uniform3fv(u.uAmb, s.amb); g.uniform2f(u.uView, vx, vy); g.uniform3f(u.uCam, s.cam[0], s.cam[1], s.cam[2]); g.uniform2f(u.uPan, s.cam[4], s.cam[5]); g.uniform3f(u.uEye, s.eye[0], s.eye[1], 0); g.uniform1f(u.uT, s.t); g.uniform1i(u.uTex, 0); g.uniform2f(u.uRes, s.W, s.H); g.uniform1f(u.uVig, .34); var sp = s.spot || [0, 0, 1, 0]; g.uniform4f(u.uSpot, sp[0], sp[1], sp[2], sp[3]);
      function one(n, shadow) {
        var t = n.t && T[n.t], k = KIND[n.k] || 0; if (!t && k < 3) return; var m = k === 1 ? CUR : ONE; if (lastM !== m) { g.bindVertexArray(m.v); lastM = m; } if (t && lastT !== t) { g.bindTexture(g.TEXTURE_2D, t.x); lastT = t; }
        var ox = 0, oy = 0; if (shadow) { ox = (n.x - s.sun[0]) * .05 * n.sh / 60 + n.sh * .10; oy = -n.sh * .34; ox = Math.max(-n.sh * .7, Math.min(n.sh * .7, ox)); }
        g.uniform4f(u.uR, n.w, n.h, s.cam[3] || 0, 0); g.uniform3f(u.uP, n.x + ox, n.y + oy, n.z + (shadow ? n.sh * .5 : 0)); g.uniform3f(u.uRot, n.rx || 0, n.ry || 0, n.r || 0); g.uniform2f(u.uAx, n.ax == null ? .5 : n.ax, n.ay == null ? .5 : n.ay); g.uniform1f(u.uFx, n.fx || 1);
        var q = n.uv || [0, 0, 1, 1]; g.uniform4f(u.uUV, q[0], q[1], q[2], q[3]); g.uniform1f(u.uK, k); g.uniform1f(u.uOpen, n.open || 0); g.uniform1f(u.uSway, n.sway || 0);
        g.uniform1f(u.uA, (n.a == null ? 1 : n.a) * (shadow ? s.dark * (n.shA || 1) : 1)); g.uniform1f(u.uLit, n.lit || 0); g.uniform1f(u.uSp, n.sp != null ? n.sp : n.over ? 0 : n.z < 1 && !n.fz ? .55 : 1); g.uniform1f(u.uDim, n.dim || 0); g.uniform1f(u.uBlur, shadow ? Math.max(1.2, Math.min(5.5, Math.log2(Math.max(1, n.sh * .42 * (t.w / n.w))))) : 0); if (t) g.uniform2f(u.uPx, 1 / t.w, 1 / t.h);
        g.uniform1f(u.uShade, n.s || 0); g.uniform1f(u.uPos, n.pos || 0); g.uniform1f(u.uWind, n.wind || 0); g.uniform1f(u.uSeed, n.seed || 0); var c = shadow ? s.ink : n.c || [1, 1, 1]; g.uniform3f(u.uCol, c[0], c[1], c[2]);
        g.drawElements(g.TRIANGLES, m.n, g.UNSIGNED_SHORT, 0);
      }
      function some(l) {
        if (!l.length) return; var n = Math.min(420, l.length); for (var i = 0; i < n; i++) { var b = l[i], o = i * 12; data[o] = b.x; data[o + 1] = b.y; data[o + 2] = b.z; data[o + 3] = b.r; data[o + 4] = b.c[0]; data[o + 5] = b.c[1]; data[o + 6] = b.c[2]; data[o + 7] = b.a; data[o + 8] = b.w; data[o + 9] = b.h; data[o + 10] = b.f; data[o + 11] = b.m; }
        g.useProgram(B.p); g.bindVertexArray(pv); g.bindBuffer(g.ARRAY_BUFFER, pb); g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, n * 12)); g.uniform2f(B.u.uView, vx, vy); g.uniform3f(B.u.uCam, s.cam[0], s.cam[1], s.cam[2]); g.uniform2f(B.u.uPan, s.cam[4], s.cam[5]); g.uniform1f(B.u.uDolly, s.cam[3]); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); g.useProgram(A.p); lastM = null;
      }
      var far = bits.filter(function (b) { return b.z >= 0; }), done = false;
      list.forEach(function (n) { if (!done && n.z < 0) { some(far); done = true; } if ((n.a == null || n.a > .003)) { if (n.sh && !n.k) one(n, true); one(n, false); } });
      if (!done) some(far); some(bits.filter(function (b) { return b.z < 0; }));
    }
    return { put: put, part: part, drop: drop, draw: draw, has: function (n) { return !!T[n]; }, lost: function () { return g.isContextLost(); }, flat: false };
  };

  /* ---------- Without one: the same pieces, no lamps, fewer frames ---------- */
  window.ActsFlat = function (cv) {
    var g = cv.getContext('2d'), T = {}; if (!g) return null;
    function put(name, src) { T[name] = { i: src, w: src.naturalWidth || src.width || 300, h: src.naturalHeight || src.height || 300 }; }
    function shade(t) { if (t.s) return t.s; var k = Math.min(1, 160 / Math.max(t.w, t.h)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.max(1, t.w * k); c.height = Math.max(1, t.h * k); x.drawImage(t.i, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0c0a26'; x.fillRect(0, 0, c.width, c.height); return t.s = c; }
    function css(c, a) { return 'rgba(' + c.map(function (v) { return Math.round(Math.max(0, Math.min(1, v)) * 255); }).join() + ',' + a + ')'; }
    function draw(list, s, bits) {
      var S = s.H / 1000, z = s.cam[2]; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = css(s.back, 1); g.fillRect(0, 0, s.W, s.H);
      function at(x, y, d) { var w = (D + d - (s.cam[3] || 0)) / D; return [s.W / 2 + ((x - s.cam[0] * (1 - w)) / w - s.cam[4]) * z * S, s.H / 2 - ((y - s.cam[1] * (1 - w)) / w - s.cam[5]) * z * S, z * S / w]; }
      function one(n) {
        var t = T[n.t], o = at(n.x, n.y, n.z), k = o[2], a = n.a == null ? 1 : n.a, w = n.w * k, h = n.h * k, ax = n.ax == null ? .5 : n.ax, ay = n.ay == null ? .5 : n.ay, q = n.uv; g.save(); g.globalAlpha = Math.min(1, a);
        if (n.k === 'g') { g.globalCompositeOperation = 'lighter'; var r = Math.max(1, w / 2), gr = g.createRadialGradient(o[0], o[1], 0, o[0], o[1], r); gr.addColorStop(0, css(n.c, .8)); gr.addColorStop(.4, css(n.c, .25)); gr.addColorStop(1, css(n.c, 0)); g.fillStyle = gr; g.fillRect(o[0] - r, o[1] - r, r * 2, r * 2); g.restore(); return; }
        if (n.k === 'b') { g.restore(); return; }
        if (n.k === 'f') { if (n.s > .03) { g.translate(o[0], o[1]); g.transform(1, 0, -(n.wind || 0) * .9, 1, 0, 0); h *= n.s; w *= .3; g.fillStyle = '#ff9a35'; g.beginPath(); g.moveTo(0, -h); g.bezierCurveTo(w, -h * .5, w, 0, 0, 0); g.bezierCurveTo(-w, 0, -w, -h * .5, 0, -h); g.fill(); g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(0, -h * .28, w * .38, h * .24, 0, 0, 7); g.fill(); } g.restore(); return; }
        if (!t) { g.restore(); return; }
        if (n.rx) { var A = at(n.x, n.y, n.z), Z = at(n.x, n.y, n.z + n.h); g.translate(A[0], 0); g.drawImage(t.i, -n.w * Z[2] / 2, Z[1], n.w * Z[2], A[1] - Z[1]); g.restore(); return; }
        g.translate(o[0], o[1]); g.rotate(-(n.r || 0)); g.scale((n.fx || 1) * Math.max(.02, Math.cos(n.ry || 0)), 1);
        if (n.k === 'c') { w *= 1 - .8 * (n.open || 0); g.drawImage(t.i, 0, -h * (1 - ay), w, h); g.restore(); return; }
        if (n.k === 'w') { var row = t.h / 10, p = ((n.pos % 10) + 10) % 10; g.beginPath(); g.rect(-w / 2, -h / 2, w, h); g.clip(); for (var i = -1; i <= 1; i++) { var d = (Math.round(p) + i + 10) % 10, off = Math.round(p) + i - p; g.drawImage(t.i, 0, d * row, t.w, row, -w / 2, -h / 2 + off * h * .8, w, h); } g.restore(); return; }
        if (n.sh) { var c = shade(t), m = n.sh * k * .22; g.globalAlpha = .26 * a; if (q) g.drawImage(c, q[0] * c.width, q[1] * c.height, (q[2] - q[0]) * c.width, (q[3] - q[1]) * c.height, -w * ax + m * .4, -h * (1 - ay) + m, w, h); else g.drawImage(c, -w * ax + m * .4, -h * (1 - ay) + m, w, h); g.globalAlpha = a; }
        if (q) g.drawImage(t.i, q[0] * t.w, q[1] * t.h, (q[2] - q[0]) * t.w, (q[3] - q[1]) * t.h, -w * ax, -h * (1 - ay), w, h); else g.drawImage(t.i, -w * ax, -h * (1 - ay), w, h); g.restore();
      }
      /* the room light as one tint over everything behind the flames */
      var mood = false, tint = s.tint; function moody() { if (mood) return; mood = true; if (tint) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = css(tint, 1); g.fillRect(0, 0, s.W, s.H); g.globalCompositeOperation = 'source-over'; } }
      /* the hand-held light: everything outside the circle goes dark */
      function night() { var p = s.spot; if (!p) return; g.setTransform(1, 0, 0, 1, 0, 0); var y = s.H - p[1], q = g.createRadialGradient(p[0], y, p[2] * .82, p[0], y, p[2] * 1.06); q.addColorStop(0, 'rgba(8,10,34,0)'); q.addColorStop(1, 'rgba(8,10,34,' + .87 * p[3] + ')'); g.fillStyle = q; g.fillRect(0, 0, s.W, s.H); }
      list.forEach(function (n) { if (n.a != null && n.a < .01) return; if (n.over || n.k === 'f' || n.k === 'g') return; one(n); }); moody(); night(); list.forEach(function (n) { if (n.a != null && n.a < .01) return; if (n.over || n.k === 'f' || n.k === 'g') one(n); });
      bits.forEach(function (b) { var o = at(b.x, b.y, b.z); g.save(); g.globalAlpha = Math.min(1, b.a); g.translate(o[0], o[1]); g.rotate(-b.r); g.fillStyle = css(b.c, 1); var w = b.w * o[2], h = b.h * o[2] * Math.abs(b.f); if (b.m) { g.beginPath(); g.arc(0, 0, w * (b.m === 1 ? .4 : .7), 0, 7); g.fill(); } else g.fillRect(-w, -h, w * 2, h * 2); g.restore(); });
    }
    return { put: put, drop: function (n) { delete T[n]; }, draw: draw, has: function (n) { return !!T[n]; }, lost: function () { return false; }, flat: true };
  };
  window.ActsDepth = D;
})();

/* The letter in handwriting. It is laid out once, then written stroke by stroke: a wide pen follows the middle line of every letter
   (hand.js) and uncovers the ink under it. Anything the handwriting font does not have, such as emoji, Chinese or Arabic, is drawn with
   the reader's own fonts and uncovered along the line. */
window.ActsWrite = (function () {
  'use strict';
  var FW = 1024, FH = 1536, C = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', PUA = 0xE000, TILE = 256;
  var HAND = '"Acts Hand", "Acts Letter", Georgia, serif', REST = '"Acts Letter", Georgia, "Times New Roman", serif', RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/;
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var at = null; function data() { /* only when both the font and the strokes are here */
    var H = window.ActsHand; if (!H || !document.fonts || !document.fonts.check('40px "Acts Hand"')) return null;
    if (!at) { at = {}; Array.from(H.has).forEach(function (c, i) { at[c] = i; }); var n = Array.from(H.has).length; for (var i = 0; i < H.alt.length * 2; i++) at[String.fromCharCode(PUA + i)] = n + i; } return H;
  }
  /* The same letter is written a little differently the second and the third time. */
  function dress(s, n) {
    var H = data(); s = s.normalize ? s.normalize('NFC') : s;
    return Array.from(s).map(function (c) { if (/[\ue000-\uf8ff]/.test(c)) return ''; var i = H ? H.alt.indexOf(c) : -1; if (i < 0) return c; var k = n[c] = (n[c] == null ? -1 : n[c]) + 1; return k % 3 ? String.fromCharCode(PUA + i + (k % 3 - 1) * H.alt.length) : c; }).join('');
  }
  /* Split a line into parts written by hand and parts in another script. */
  function parts(s) {
    if (!data() || RTL.test(s)) return [[false, s]]; var l = [], a = Array.from(s);
    a.forEach(function (c, i) { var h = at[c] != null && !/[\u0300-\u036f\ufe0f\u20e3\u200d]/.test(a[i + 1] || ''), q = l[l.length - 1]; if (q && q[0] === h) q[1] += c; else l.push([h, c]); }); return l;
  }
  function font(g, hand, px) { g.font = hand ? '400 ' + px + 'px ' + HAND : '400 ' + Math.round(px * .76) + 'px ' + REST; }
  /* Letters inside a word sit a touch closer than the font sets them, so that the end of one runs into the next. */
  function close(s) { var m = s.match(/[^\s.,!?:;'"’“”()&\d-](?=[^\s.,!?:;'"’“”()&\d-])/g); return m ? m.length * .026 : 0; }
  function long(g, p, px) { font(g, p[0], px); return g.measureText(p[1]).width - (p[0] ? close(p[1]) * px : 0); }
  function width(g, s, px) { return parts(s).reduce(function (w, p) { return w + long(g, p, px); }, 0); }
  /* Words wrap; a word wider than the page is broken. Nothing is cut off. */
  function wrap(g, text, w, px) {
    var out = [], m = {}, W = function (s) { return m[s] == null ? m[s] = width(g, s, px) : m[s]; };
    text.split('\n').forEach(function (para) {
      var line = ''; para.split(/(\s+)/).forEach(function (word) {
        if (W(line + word) <= w) { line += word; return; } if (line.trim()) out.push(line.trim()); line = ''; if (/^\s+$/.test(word)) return; if (W(word) <= w) { line = word; return; }
        Array.from(word).forEach(function (ch) { if (W(line + ch) > w) { out.push(line); line = ''; } line += ch; });
      }); out.push(line.trim());
    }); return out;
  }
  function fit(g, s, px, w) { while (px > 30 && width(g, s, px) > w) px -= 2; return px; }

  /* o: { head, msg, from, side, top, bottom, ink, soft, paper (picture or null), blank (colour) } */
  return function (o) {
    var paper = sheet(FW, FH), ink = sheet(FW, FH), page = sheet(FW, FH), g = paper.getContext('2d'), n = ink.getContext('2d'), path = [], used = {}, H = data();
    if (o.paper) g.drawImage(o.paper, 0, 0, FW, FH); else { g.fillStyle = o.blank; g.fillRect(0, 0, FW, FH); }
    var x = FW * o.side, w = FW - x * 2, y0 = FH * o.top, y1 = FH * (1 - o.bottom), head = dress(o.head, used), msg = dress(o.msg, used), from = dress(o.from, used), px = 136, hp = head ? fit(n, head, 112, w) : 0, fp = from ? fit(n, from, 116, w * .92) : 0, l, lh, need;
    do { px -= 3; l = wrap(n, msg, w, px); lh = px * 1.16; need = l.length * lh + (head ? hp * 1.5 : 0) + (from ? fp * 1.75 : 0); } while (need > y1 - y0 && px > 30);
    var y = y0 + Math.max(0, (y1 - y0 - need) * .42);

    function line(s, px, X, Y, right, pause) {
      if (!s) return; var rtl = RTL.test((s.match(/\p{L}/u) || [''])[0]), wd = width(n, s, px), first = pause; if (right || rtl) X = FW - x - wd;
      parts(s).forEach(function (p) {
        var W = long(n, p, px); n.textBaseline = 'alphabetic'; n.textAlign = 'left';
        if (!p[0]) {
          n.direction = rtl ? 'rtl' : 'ltr'; n.textAlign = rtl ? 'right' : 'left'; n.fillText(p[1], rtl ? X + W : X, Y); n.direction = 'ltr';
          path.push({ p: rtl ? [X + W + 6, Y - px * .22, X - 6, Y - px * .22] : [X - 6, Y - px * .22, X + W + 6, Y - px * .22], w: px * 1.5, gap: first, k: 2.6, flat: true }); first = 0; X += W; return;
        }
        var so = '', e = px / 200; Array.from(p[1]).forEach(function (c) {
          so += c; if (/\s/.test(c)) { first += .6; return; } var cx = X + n.measureText(so).width - n.measureText(c).width - close(so) * px, cy = Y + Math.sin(cx * .021 + Y) * px * .016; n.fillText(c, cx, cy);
          H.path[at[c]].split('.').forEach(function (t) { var q = []; for (var j = 0; j + 3 < t.length; j += 4) q.push(cx + (C.indexOf(t[j]) * 64 + C.indexOf(t[j + 1]) - 100) * e, cy + (C.indexOf(t[j + 2]) * 64 + C.indexOf(t[j + 3]) - 220) * e); if (q.length === 2) q.push(q[0] + 1, q[1]); if (q.length) path.push({ p: q, w: px * .165, gap: first, k: 1 }); first = .12; }); first = .1;
        }); X += W;
      });
    }
    n.fillStyle = o.soft; if (head) { line(head, hp, x, y + hp * .85, false, 0); y += hp * 1.5; }
    n.fillStyle = o.ink; l.forEach(function (s, i) { y += lh; line(s, px, x, y - lh * .3, false, i ? 1.4 : 3); });
    n.fillStyle = o.soft; if (from) line(from, fp, x, y + fp * 1.15, true, 4);
    g = page.getContext('2d'); g.drawImage(paper, 0, 0);

    /* lengths first, then a speed that gives a short note time to be watched and a long one no time to bore */
    var chars = Array.from(o.head + o.msg + o.from).length, total = 0, now = 0, secs = Math.max(2.4, Math.min(8.5, 1.4 + chars * .05)), mask = null, m, tile, t, i0 = 0;
    path.forEach(function (s) { var d = 0, p = s.p; s.at = [0]; for (var i = 2; i < p.length; i += 2) s.at.push(d += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1])); s.len = d; s.t0 = total += s.gap * 60; s.t1 = total += d * s.k; });
    /* the part of a stroke between two lengths */
    function stroke(s, a, b, box) {
      var p = s.p, on = false; m.lineWidth = s.w; m.lineCap = s.flat ? 'butt' : 'round'; m.beginPath();
      function pt(i, d) {
        var k = Math.max(0, Math.min(1, (d - s.at[i]) / ((s.at[i + 1] - s.at[i]) || 1))), X = p[i * 2] + (p[i * 2 + 2] - p[i * 2]) * k, Y = p[i * 2 + 1] + (p[i * 2 + 3] - p[i * 2 + 1]) * k; if (on) m.lineTo(X, Y); else m.moveTo(X, Y); on = true;
        box[0] = Math.min(box[0], X - s.w); box[1] = Math.min(box[1], Y - s.w); box[2] = Math.max(box[2], X + s.w); box[3] = Math.max(box[3], Y + s.w);
      }
      for (var i = 0; i + 1 < s.at.length; i++) { if (s.at[i + 1] < a || s.at[i] > b) continue; pt(i, Math.max(a, s.at[i])); pt(i, Math.min(b, s.at[i + 1])); } m.stroke();
    }
    var me = { page: page, secs: secs, px: px, done: !path.length, get part() { return total ? now / total : 1; },
      /* everything at once */
      full: function () { me.done = true; g.clearRect(0, 0, FW, FH); g.drawImage(paper, 0, 0); g.drawImage(ink, 0, 0); return page; },
      /* writes on for dt seconds and hands over the squares that changed */
      step: function (dt, changed) {
        if (me.done) return false; if (!mask) { mask = sheet(FW, FH); m = mask.getContext('2d'); m.strokeStyle = '#000'; m.lineJoin = 'round'; tile = sheet(TILE, TILE); t = tile.getContext('2d'); }
        var was = now, box = [1e9, 1e9, -1e9, -1e9]; now = Math.min(total, now + total * dt / secs);
        for (var i = i0; i < path.length && path[i].t0 <= now; i++) { var s = path[i]; if (s.t1 <= was) { if (i === i0) i0++; continue; } stroke(s, Math.max(0, (was - s.t0) / s.k), Math.min(s.len, (now - s.t0) / s.k), box); }
        if (box[2] > box[0]) for (var Y = Math.max(0, Math.floor(box[1])); Y < Math.min(FH, box[3]); Y += TILE) for (var X = Math.max(0, Math.floor(box[0])); X < Math.min(FW, box[2]); X += TILE) {
          var a = Math.min(X, FW - TILE), b = Math.min(Y, FH - TILE); t.globalCompositeOperation = 'copy'; t.drawImage(mask, a, b, TILE, TILE, 0, 0, TILE, TILE); t.globalCompositeOperation = 'source-in'; t.drawImage(ink, a, b, TILE, TILE, 0, 0, TILE, TILE); t.globalCompositeOperation = 'destination-over'; t.drawImage(paper, a, b, TILE, TILE, 0, 0, TILE, TILE);
          g.clearRect(a, b, TILE, TILE); g.drawImage(tile, a, b); changed(tile, a, b);
        }
        if (now >= total) me.done = true; return !me.done;
      },
      /* for the tests: how much of the ink the pen has gone over */
      covered: function () { var a = n.getImageData(0, 0, FW, FH).data, b = mask ? m.getImageData(0, 0, FW, FH).data : null, all = 0, hit = 0; for (var i = 3; i < a.length; i += 4) if (a[i] > 100) { all++; if (b && b[i] > 100) hit++; } return all ? hit / all : 1; } };
    return me;
  };
})();

/* Tonight's star: a ticket, a rope, a dark stage, a cake, a full house and a letter, on one small cardboard stage.
   They think they came to watch a show. Then the lamp turns round.
   The scenery is changed the way a theatre does it: backdrops fly up, wings slide out, the cake goes down the trapdoor.
   Pictures, colors, lamps and words are in acts-theme.js; the drawing is in acts-gl.js; photos are in acts-photo.js. */
(function () {
  'use strict';
  var L = window.SurpriseLink, $ = function (id) { return document.getElementById(id); }, stage = $('stage'), RM = window.Motion.reduce, P, S, TH = window.ActsTheme('birthday'), Y = window.SurpriseTry, trying = false, shown, melting = false, mus = 0;
  /* ORDER is what the maker can turn on and off. The rope and the letter are always there. */
  var ORDER = ['ticket', 'search', 'cake', 'crowd'], CODE = { ticket: 't', search: 'h', cake: 'c', crowd: 'f' }, SHUT = { ticket: 1, rope: 1, '': 1 }, MAX = { n: 24, m: 240 }, LATE = 7000;
  var con = navigator.connection || {};
  if (con.saveData) Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) { v.removeAttribute('data-src'); });
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- Time: moves and things that happen later ---------- */
  var EASE = { out: function (u) { return 1 - Math.pow(1 - u, 3); }, in: function (u) { return u * u * u; }, io: function (u) { return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }, back: function (u) { var c = 1.35; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }, pop: function (u) { return u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 11); }, line: function (u) { return u; } };
  var moves = [], later = [];
  function move(o, to, sec, ease, wait, done) {
    moves = moves.filter(function (m) { if (m.o !== o) return true; Object.keys(to).forEach(function (k) { delete m.to[k]; }); return Object.keys(m.to).length || m.done; });
    if (RM) sec = wait = 0; moves.push({ o: o, to: Object.assign({}, to), s: null, d: sec, e: EASE[ease || 'out'], w: wait || 0, t: 0, done: done });
  }
  function after(sec, f, full) { later.push({ t: RM && !full ? Math.min(sec, .5) : sec, f: f }); }
  function step(dt) {
    var end = []; moves.slice().forEach(function (m) {
      m.t += dt; if (m.t < m.w) return; if (!m.s) { m.s = {}; Object.keys(m.to).forEach(function (k) { m.s[k] = m.o[k] || 0; }); }
      var u = m.d ? Math.min(1, (m.t - m.w) / m.d) : 1, v = m.e(u); Object.keys(m.to).forEach(function (k) { m.o[k] = m.s[k] + (m.to[k] - m.s[k]) * v; }); if (u >= 1) end.push(m);
    });
    if (end.length) { moves = moves.filter(function (m) { return end.indexOf(m) < 0; }); end.forEach(function (m) { if (m.done) m.done(); }); }
    var now = []; later = later.filter(function (l) { l.t -= dt; if (l.t > 0) return true; now.push(l); return false; }); now.forEach(function (l) { l.f(); });
  }

  /* ---------- The canvas, the pictures, and what happens when either is missing ---------- */
  var cv = $('art'), G = null, plainArt = false, got = {}, dyn = {}, asked = {}, W = 0, H = 0, DR = 1, Q = 1, VW = 600, TW = 460, FL = -380, U = 1, wide = false;
  function put(name, src, wrap) { dyn[name] = [src, wrap]; if (G) G.put(name, src, wrap); }
  function tiny(name) { var t = (window.ActsTiny || {})[name]; if (!t || got[name]) return; var i = new Image(); i.onload = function () { got[name] = i; if (G) G.put(name, i); }; i.src = 'data:image/svg+xml,' + encodeURIComponent(t); }
  /* The simple shapes are only fetched when the pictures are slow. If even they do not come, the card still plays on its words and buttons. */
  var tinyAsked = false; function shapes(go) {
    if (window.ActsTiny) { if (go) go(); return; } if (go) shapes.go = go; if (tinyAsked) return; tinyAsked = true; var e = document.createElement('script'); e.src = 'simple.js'; e.onload = function () { if (shapes.go) shapes.go(); }; e.onerror = function () { window.ActsTiny = {}; if (shapes.go) shapes.go(); }; document.head.appendChild(e);
  }
  function load(name) {
    if (asked[name]) return asked[name]; var a = TH.art[name];
    if (typeof a === 'function') { got[name] = a(); if (G) G.put(name, got[name]); return asked[name] = Promise.resolve(); }
    return asked[name] = new Promise(function (ok) { line.push([name, a, ok]); pull(); });
  }
  /* Five at a time: browsers open six connections, and the simple shapes must be able to get through. */
  var line = [], going = []; function pull() {
    while (going.length < 5 && line.length && !plainArt) (function (q) {
      var name = q[0], ok0 = q[2], i = new Image(), ok = function () { going = going.filter(function (x) { return x !== i; }); ok0(); pull(); }; going.push(i); i.decoding = 'async';
      i.onload = function () { var go = function () { if (!plainArt) { got[name] = i; if (G) G.put(name, i); } ok(); }; if (i.decode) i.decode().then(go, go); else go(); };
      i.onerror = function () { ok(); if (!plainArt) simple('missing'); }; i.src = 'art/' + q[1] + '.webp';
    })(line.shift());
  }
  var FLOWERS = ['wrap', 'f0', 'f1', 'f2', 'f3', 'f4', 'sprig'], HOUSE = ['header', 'pillar', 'apron', 'curtain'], NEED = { ticket: ['ticket'], rope: ['tassel'], search: ['back-search', 'lamp', 'clip', 'cloud', 'star', 'hat', 'gift', 'horn'], cake: ['back-cake', 'cloud', 'star', 'cake', 'candle'], crowd: ['back-crowd', 'row'].concat(FLOWERS), letter: ['back-letter', 'cloud', 'envelope', 'flap', 'seal', 'paper'] };
  function have(l) { return l.every(function (n) { return got[n]; }); }
  /* Waits for the pictures of an act. After seven seconds, or when one is missing, the simple version takes over and stays. */
  function need(l, go) {
    if (have(l)) { go(); return; } var done = false, t = setTimeout(function () { simple('late'); }, LATE), t2 = setTimeout(function () { shapes(); }, 2500), mine = run;
    (function look() { if (done) return; if (have(l)) { done = true; clearTimeout(t); clearTimeout(t2); if (mine === run) go(); } else setTimeout(look, 60); })(); l.forEach(function (n) { if (plainArt) tiny(n); else load(n); });
  }
  function swap(make) { var c = document.createElement('canvas'), old = cv; c.className = old.className; c.id = 'art'; c.setAttribute('aria-hidden', 'true'); old.parentNode.replaceChild(c, old); cv = c; hands(); G = make(c); W = 0; size(); if (G) { Object.keys(got).forEach(function (n) { G.put(n, got[n]); }); Object.keys(dyn).forEach(function (n) { G.put(n, dyn[n][0], dyn[n][1]); }); } }
  function flat() { if (G && G.flat) return; stage.classList.add('is-flat'); swap(window.ActsFlat); }
  function simple() { if (plainArt) return; plainArt = true; line = []; going.forEach(function (i) { i.onload = i.onerror = null; i.src = ''; }); going = []; flat(); shapes(function () { var first = HOUSE.concat(NEED[act || play[0]] || [], NEED.rope, NEED[play[idx + 1]] || []); first.concat(Object.keys(TH.art)).forEach(function (n, i) { if (i >= first.length) { setTimeout(function () { one(n); }, 500 + i * 60); return; } one(n); }); function one(n) { if (typeof TH.art[n] === 'function' || got[n]) return; if (window.ActsTiny[n]) tiny(n); else { got[n] = sheet(2, 2); if (G) G.put(n, got[n]); } } }); }
  function size(force) {
    var w = stage.clientWidth, h = stage.clientHeight, dr = Math.min(window.devicePixelRatio || 1, G && G.flat ? 1.5 : window.__actsDpr || 2) * Q; if (!w || !h || (!force && w === W && h === H && dr === DR)) return;
    W = w; H = h; DR = dr; cv.width = Math.round(w * dr); cv.height = Math.round(h * dr); VW = 1000 * w / h; TW = Math.min(VW, 660); wide = VW > 1150; U = TW / 460; FL = -500 + TW * .248 * .70; place();
  }
  /* what the lamps, the eye and the zoom are doing; every number moves toward its aim */
  var cam = { x: 0, y: 0, z: 1, d: 0, lx: 0, ly: 0 }, aim = [0, 0], tilt = [0, 0], lamp = null, lampTo = null, lampGo = 1.6, fade = { a: 0 };
  function light(n, speed) { lampTo = TH.lamps[n]; lampGo = speed || 1.6; if (!lamp || RM) lamp = JSON.parse(JSON.stringify(lampTo)); }

  /* ---------- Words painted on the scenery ---------- */
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  var SIGN = '"Acts Sign", "Cooper Black", Georgia, serif';
  function fitText(g, text, font, px, w) { do { g.font = font.replace('$', px); if (g.measureText(text).width <= w || px < 14) return px; px -= 2; } while (true); }
  function paintSign(end) {
    var b = TH.sign, two = !end ? b.open : S && S.to ? [b.end[0], S.to] : b.endNoName, c = sheet(900, 300), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (!two[0]) { g.fillStyle = TH.colors.text; fitText(g, two[1], '400 $px ' + SIGN, 120, 860); g.fillText(two[1], 450, 156); }
    else { g.fillStyle = TH.colors.soft; fitText(g, two[0], '400 $px ' + SIGN, 66, 700); g.fillText(two[0], 450, 78); g.fillStyle = TH.colors.text; fitText(g, two[1], '400 $px ' + SIGN, 138, 860); g.fillText(two[1], 450, 196); }
    put('sign', c);
  }
  /* The ticket: what is printed on it, and the gold on top. The gold is really rubbed away, so any stroke works. */
  var FW = 620, FH = 226, CX = 24, CY = 9, foil = null, cells = null, rubbed = 0;
  function paintTicket() {
    var T = TH.ticket, c = sheet(1100, 400), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = TH.colors.soft; fitText(g, T.top, '400 $px ' + SIGN, 66, 900); g.fillText(T.top, 550, 58);
    g.fillStyle = TH.colors.text; var n = S && S.to || T.guest; fitText(g, n, '400 $px ' + SIGN, 190, 1030); g.fillText(n, 550, 196); g.fillStyle = TH.colors.soft; fitText(g, T.seat, '400 $px ' + SIGN, 70, 1000); g.fillText(T.seat, 550, 338); put('seat', c);
  }
  function paintFoil() {
    foil = sheet(FW, FH); cells = new Uint8Array(CX * CY); rubbed = 0; var g = foil.getContext('2d'), a = g.createLinearGradient(0, 0, FW, FH), C = TH.ticket.gold; [0, .22, .4, .58, .8, 1].forEach(function (s, i) { a.addColorStop(s, C[i % C.length]); }); g.fillStyle = a; g.fillRect(0, 0, FW, FH);
    for (var i = 0; i < 1500; i++) { g.globalAlpha = rnd(.04, .22); g.fillStyle = i % 2 ? '#fff3c4' : '#7a4a10'; g.fillRect(rnd(0, FW), rnd(0, FH), rnd(1, 9), rnd(.6, 1.6)); } g.globalAlpha = .34; g.fillStyle = C[3 % C.length];
    for (var y = 0; y < 5; y++) for (var x = 0; x < 13; x++) star(g, (x + (y % 2 ? .5 : 0)) * 52, y * 52 + 10, 9); g.globalAlpha = 1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = TH.colors.text; fitText(g, TH.ticket.rub, '400 $px ' + SIGN, 64, FW * .8); g.fillText(TH.ticket.rub, FW / 2, FH / 2); put('foil', foil);
  }
  function star(g, x, y, r) { g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, q = i % 2 ? r * .34 : r; g.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } g.fill(); }
  function paintFloor() {
    var c = sheet(512, 512), g = c.getContext('2d'), f = TH.colors.floor; for (var i = 0; i < 9; i++) { g.fillStyle = f[i % 3]; g.fillRect(i * 57, 0, 58, 512); for (var j = 0; j < 46; j++) { g.globalAlpha = rnd(.04, .16); g.fillStyle = Math.random() < .5 ? '#fff0dd' : '#2a0d1c'; g.fillRect(i * 57 + rnd(2, 48), rnd(0, 500), rnd(1, 4), rnd(30, 190)); } g.globalAlpha = .5; g.fillStyle = '#2a0d1c'; g.fillRect(i * 57, 0, 2.5, 512); g.globalAlpha = 1; } put('floor', c);
    c = sheet(8, 64); g = c.getContext('2d'); for (i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e9d3a2' : '#c9a767'; g.fillRect(0, i * 4, 8, 4); } put('string', c); c = sheet(8, 8); g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 8, 8); put('black', c);
  }
  /* The letter is written by hand (acts-write.js). While it is still to be written the sheet is empty. */
  var pen = null; function toWrite() { return !RM && !posed && !A.read; }
  function paintLetter(blank) {
    if (!S) return; var T = TH.letter; pen = window.ActsWrite({ head: S.to ? T.hello + ' ' + S.to + ',' : '', msg: S.m || 'Your last words go here', from: S.f || '', side: T.side, top: T.top, bottom: T.bottom, ink: TH.colors.text, soft: TH.colors.soft, paper: got.paper, blank: TH.colors.paper });
    if (!blank) pen.full(); put('letter', pen.page);
  }
  /* The prints are made one by one while the curtain is still down, so the scene change does not wait for them. */
  var prints = []; function print(i, img) { var p = prints[i]; if (!p || p.of !== img || !dyn['ph' + i]) p = prints[i] = { of: img, r: paintPhoto(i, img) }; return p.r; }
  function printNext() { for (var i = 0; i < imgs.length; i++) if (!prints[i] || prints[i].of !== imgs[i]) { print(i, imgs[i]); return; } }
  function paintPhoto(i, img) {
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = 1100 / Math.max(w, h), b = 34, c = sheet(w * k + b * 2, h * k + b * 2 + 46), g = c.getContext('2d'); g.fillStyle = '#fdf6e6'; g.fillRect(0, 0, c.width, c.height); for (var j = 0; j < 260; j++) { g.globalAlpha = .05; g.fillStyle = j % 2 ? '#b98f4e' : '#fff'; g.fillRect(rnd(0, c.width), rnd(0, c.height), rnd(8, 60), 2); } g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; g.drawImage(img, b, b, w * k, h * k); g.strokeStyle = 'rgba(60,30,10,.25)'; g.lineWidth = 2; g.strokeRect(b, b, w * k, h * k); put('ph' + i, c); return c.width / c.height;
  }

  /* ---------- Pieces of scenery ---------- */
  var set = [], old = [], act = '', busy = true, clock = 0, bits = [], open = { v: 0, sway: 0 }, A = {}, play = [], idx = -1, imgs = [], gone = '', lost = '', hidden = false, ready = false, over = false, run = 0, posed = false;
  function piece(o) { o.ox = o.oy = o.oz = 0; o.g = o.g == null ? 1 : o.g; set.push(o); return o; }
  function fromOf(o) { var f = o.from || [0, 0]; return { ox: f[0], oy: f[1] }; }
  function enter(l) { l.forEach(function (o) { var f = fromOf(o); if (RM || posed) return; o.ox = f.ox; o.oy = f.oy; move(o, { ox: 0, oy: 0 }, o.slow || 1.05, o.how || 'back', o.d || 0); }); }
  function leave(l) { l.forEach(function (o) { var f = o.to ? { ox: o.to[0], oy: o.to[1] } : fromOf(o); o.dying = true; move(o, f, o.slow ? o.slow * .8 : .7, 'io', (o.d || 0) * .25); }); if (RM) { old = []; return; } old = l; after(1.35, function () { old = old.filter(function (o) { return l.indexOf(o) < 0; }); }); }
  function ratio(n) { var i = got[n] || (dyn[n] || [])[0]; return i ? (i.naturalWidth || i.width) / (i.naturalHeight || i.height) : 1; }
  function back(n) { var w = Math.max(TW * 1.62, 760), h = Math.max(w / ratio(n), 1000); return piece({ t: n, x: 0, y: Math.min(FL - 10, (500 - TW * .33) * 1.4 - h * (1 - (TH.crop[act] || 0))), z: 700, w: w, h: h, ay: 0, from: [0, 1500], to: [0, 1500], slow: 1.15, how: 'out', back: 1 }); }
  function strung(o) { o.str = 1; return piece(o); }
  function spark(x, y, z, n, o) { o = o || {}; if (RM) return; for (var i = 0; i < n; i++) { var a = rnd(0, 6.28), v = rnd(.2, 1) * (o.v || 420); bits.push({ x: x, y: y, z: z + rnd(-40, 40), vx: Math.cos(a) * v * (o.sx || 1), vy: Math.sin(a) * v + (o.up || 260), vz: rnd(-60, 30), r: rnd(0, 6), vr: rnd(-6, 6), f: 1, p: rnd(0, 6), w: o.w || rnd(4, 8), h: o.h || rnd(6, 12), c: hex(o.c || TH.colors.bits[i % TH.colors.bits.length]), a: 1, l: 0, life: rnd(1.6, 3.2) * (o.life || 1), gr: o.gr == null ? 520 : o.gr, m: o.m || 0 }); } if (bits.length > 400) bits.splice(0, bits.length - 400); }
  var HEX = {}; function hex(s) { return HEX[s] || (HEX[s] = [1, 3, 5].map(function (i) { return parseInt(s.slice(i, i + 2), 16) / 255; })); }

  /* where the ticket hangs, and one stroke of a finger over its gold; u and v run 0..1 across the gold */
  function ticketBox() { var w = Math.min(TW * .97, 600), h = w / ratio('ticket'), sw = RM ? 0 : 1, F = TH.ticket.foil; return { x: 0, y: 40 + (A.oy || 0), w: w, h: h, r: sw * Math.sin(clock * .9) * .014 - .02, fx: (F[0] + F[2] / 2 - .5) * w, fy: (.5 - F[1] - F[3] / 2) * h, fw: F[2] * w, fh: F[3] * h, z: -60 }; }
  function foilAt(sx, sy) { var b = ticketBox(), p = fromScr(sx, sy, b.z), x = p[0] - b.x, y = p[1] - b.y, c = Math.cos(-b.r), s = Math.sin(-b.r), X = x * c - y * s, Y = x * s + y * c; return [(X - b.fx) / b.fw + .5, .5 - (Y - b.fy) / b.fh]; }
  function rub(u, v) {
    if (act !== 'ticket' || busy || A.clear) return; var x = u * FW, y = v * FH, R = FW * .066, g = foil.getContext('2d'), l = A.last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - l[0], y - l[1]) / (R * .5))), i, j; A.last = [x, y]; if (x < -R * 2 || x > FW + R * 2 || y < -R * 2 || y > FH + R * 2) return;
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = R * 1.7; g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(x + .1, y); g.stroke(); for (i = 0; i < 7; i++) { g.beginPath(); g.arc(x + rnd(-R, R), y + rnd(-R, R), rnd(2, R * .3), 0, 7); g.fill(); } g.globalCompositeOperation = 'source-over'; A.dirty = true;
    for (i = 0; i <= n; i++) { var px = l[0] + (x - l[0]) * i / n, py = l[1] + (y - l[1]) * i / n; for (j = 0; j < cells.length; j++) if (!cells[j] && Math.hypot((j % CX + .5) / CX * FW - px, (Math.floor(j / CX) + .5) / CY * FH - py) < R) { cells[j] = 1; rubbed++; } }
    var b = ticketBox(); spark(b.x + b.fx + (u - .5) * b.fw, b.y + b.fy + (.5 - v) * b.fh, -70, 2, { v: 110, up: 60, w: rnd(2, 4), h: rnd(2, 5), c: TH.ticket.gold[Math.floor(rnd(0, 3))], life: .6 }); if (!(A.rubT > 0)) { A.rubT = .23; snd('scratch', .55, rnd(.88, 1.15)); } if (rubbed > cells.length * .5) bare();
  }
  function bare() {
    A.clear = true; busy = true; helper(''); var b = ticketBox(); move(A, { foil: 0 }, .45, 'out'); snd('shimmer', .7); talk(TH.words.seat); spark(b.x + b.fx, b.y + b.fy, -70, 40, { v: 330, up: 120, sx: 1.5, w: 4, h: 5, c: TH.ticket.gold[1], life: .8 });
    after(1.5, function () { if (act !== 'ticket') return; snd('seal', .7); move(A, { tear: 1 }, .8, 'in'); move(A, { oy: 900 }, .7, 'in', .35); }); after(2.35, function () { if (act === 'ticket') next(); });
  }

  /* the light they hold: where it points (0..1 of the window), where it is asked to go, how dark the rest is */
  var spot = { x: .5, y: .45, tx: .5, ty: .45, on: 0, k: 1 }; function spotR() { return 122 * U * H / 1000 * cam.z * spot.k; }
  /* photos (or, without photos, props) wait in the dark; st 0 hidden, 1 in front of you, 2 found and put away */
  function sit(p, st, sec) {
    var n = A.it.length - 1, to; p.st = st; if (st === 0) to = { x: p.hid[0] * TW, y: p.hid[1], z: 300, k: p.small }; else if (st === 1) to = { x: 0, y: p.photo ? -6 : -30, z: -40, k: 1 };
    else if (p.photo) to = { x: n > 0 ? (p.i - n / 2) * TW * (n > 1 ? .29 : .42) : -TW * .22, y: Math.min(226, 356 - TW * 1.03 / ratio('header') * .74), z: 330, k: Math.min(1, TW * .27 / p.w, 150 / p.h) * 1.12 }; else to = { x: [-.27, .27, 0][p.i] * TW, y: FL + p.h * .31, z: 150 - p.i * 20, k: .62 };
    if (sec) move(p, to, sec, st === 1 ? 'back' : 'io'); else Object.assign(p, to); if (!st) p.rot = p.hid[2]; else if (!sec) p.rot = 0;
  }
  var AIR = 7; /* flowers to catch; three when somebody only tries it out */
  function build(n) {
    A = { t: 0 }; AIR = trying ? 3 : 7;
    if (n === 'ticket') { paintTicket(); paintFoil(); A.foil = posed ? 0 : 1; A.tear = 0; A.oy = 0; if (!posed && !RM) { A.oy = 900; move(A, { oy: 0 }, 1.1, 'back', .25); } }
    if (n === 'rope') { A.pull = 0; A.oy = 0; if (!posed && !RM) { A.oy = 760; move(A, { oy: 0 }, .8, 'back'); } }
    if (n === 'search') {
      back('back-search'); piece({ t: 'cloud', x: -TW * .42, y: FL + 70, z: 500, w: TW * .62, h: TW * .62 / ratio('cloud'), sh: 30, r: .9 }); strung({ t: 'star', x: TW * .36, y: 250, z: 460, w: 46 * U, h: 46 * U, sh: 26 }); strung({ t: 'star', x: TW * .20, y: 316, z: 540, w: 34 * U, h: 34 * U, sh: 22 });
      var real = imgs.length > 0; A.it = (real ? imgs : gone ? [] : ['hat', 'gift', 'horn']).map(function (im, i) { var r = real ? print(i, im) : ratio(im), w = real ? Math.min(TW * .80, 520, 540 * r) : Math.min(TW * .56, 330) * Math.min(1, r), h = w / r, m = (real ? 148 : 128) * U; return { i: i, t: real ? 'ph' + i : im, photo: real, r: r, w: w, h: h, small: Math.min(m / w, m / h), hid: [[.27, 96, -.22], [-.25, -90, .2], [.17, -262, .13]][i], x: 0, y: 0, z: 300, k: 1, rot: 0, vr: 0, heat: 0 }; }); A.front = -1; A.left = posed ? 0 : A.it.length; A.idle = 0; A.go = null; A.it.forEach(function (p) { sit(p, posed ? 2 : 0); });
    }
    if (n === 'cake') {
      back('back-cake'); piece({ t: 'cloud', x: -TW * .30, y: 60, z: 520, w: TW * .85, h: TW * .85 / ratio('cloud'), sh: 30, from: [-TW * 1.4, 0], d: .1, drift: 9 }); piece({ t: 'cloud', x: TW * .36, y: FL + 190, z: 400, w: TW * .8, h: TW * .8 / ratio('cloud'), sh: 34, fx: -1, from: [TW * 1.4, 0], d: .18, drift: -12 });
      [[-.36, 250, 420, 46], [-.15, 330, 560, 34], [.10, 268, 480, 40], [.33, 330, 380, 52], [.44, 170, 540, 36], [-.46, 120, 330, 44]].forEach(function (s, i) { strung({ t: 'star', x: s[0] * TW * 1.1, y: s[1], z: s[2], w: s[3] * U, h: s[3] * U, sh: 26, from: [0, 700], d: .2 + i * .07, star: i }); });
      var w = Math.min(TW * .80, 430), h = w / ratio('cake'); A.cake = piece({ t: 'cake', x: 0, y: FL - 14, z: 60, w: w, h: h, ay: 0, sh: 60, from: [0, -h - 260], d: .35, slow: 1.25 }); A.can = TH.cake.candles.map(function (c, i) { return { x: c[0], y: c[1], s: c[2], on: 1, heat: posed || RM ? 1 : 0, seed: i * 3.7 }; }); A.wind = 0; A.left = A.can.length; if (!posed) A.can.forEach(function (c, i) { move(c, { heat: 1 }, .5, 'back', 1.15 + i * .1); });
    }
    if (n === 'crowd') {
      back('back-crowd').from = [0, 0]; var rw = TW * 1.22, rh = rw / ratio('row'); piece({ t: 'row', x: 0, y: FL - 8, z: 300, w: rw, h: rh, ay: 0, sh: 44, bob: 1 }); piece({ t: 'row', x: 0, y: FL - 8, z: 298, w: rw, h: rh * .24, ay: 0, uv: [0, .76, 1, 1] });
      var ww = Math.min(TW * .46, 270), M = TH.flowers.mouth, wh = ww / ratio('wrap'); A.b = piece({ none: 1, x: 0, y: -508, z: -90, w: ww, h: wh, from: [0, -wh - 330], d: 1.3, slow: .9 }); A.wrap = { w: ww, h: wh, mouth: wh * (1 - M) }; A.got = posed ? AIR : 0; A.sent = 0; A.fl = []; A.air = []; A.hx = 0; A.miss = 0; A.wait = .1; A.joy = 0; A.flare = 0;
      [[0, 0, .47, .44], [3, .29, .42, .44], [2, -.29, .40, .42], [1, -.02, .20, .50], [0, -.36, .18, .30], [0, .36, .20, .30], [4, 0, .62, .26], [4, -.45, .30, .27], [1, .47, .28, .32], [1, -.24, .63, .32], [2, .22, .65, .31], [3, -.17, .05, .38], [2, .18, .07, .38], [4, .43, .53, .24], [3, -.46, .53, .26]].forEach(function (f, i) { A.fl.push({ t: 'f' + f[0], x: f[1] * ww * 1.22, y: (f[2] + .13) * ww * 1.12, w: f[3] * ww * 1.26, g: posed ? 1 : 0, r: rnd(-.3, .3), z: i < 7 && i > 3 ? 4 : i > 8 ? 3 : 0 }); });
      A.sp = [-1.05, -.62, -.2, .22, .64, 1.02].map(function (a, i) { return { a: a, g: posed ? 1 : .55, h: ww * (1.22 + (i % 2) * .2) }; });
    }
    if (n === 'letter') {
      back('back-letter'); piece({ t: 'cloud', x: -TW * .34, y: FL + 120, z: 420, w: TW * .95, h: TW * .95 / ratio('cloud'), sh: 30, from: [-TW * 1.5, 0], d: .1, drift: 8 }); piece({ t: 'cloud', x: TW * .36, y: 230, z: 520, w: TW * .8, h: TW * .8 / ratio('cloud'), fx: -1, sh: 30, from: [TW * 1.5, 0], d: .2, drift: -10 });
      var ew = Math.min(TW * .80, 420); paintLetter(toWrite()); A.e = piece({ none: 1, x: 0, y: -40, z: 20, w: ew, from: [0, 1000], d: .45, slow: 1.3 }); A.flap = 0; A.seal = { oy: 0, r: 0, a: 1 }; A.up = { v: 0 }; A.big = { v: 0 }; A.read = false; if (posed) { A.flap = 1; A.up.v = A.big.v = 1; A.seal.a = 0; A.e.oy = -1100; }
    }
  }
  function place() {
    if (!act || !ready || act === 'ticket' || act === 'rope') return; var was = A, p = posed, done = act === 'letter' && was.read; set = []; posed = true; build(act); posed = p; if (p) return;
    if (act === 'cake') { A.can = was.can; A.left = was.left; A.wished = was.wished; }
    if (act === 'search') { ['front', 'left', 'free', 'go', 'idle'].forEach(function (k) { A[k] = was[k]; }); A.it.forEach(function (q, i) { sit(q, was.it[i].st); }); }
    if (act === 'crowd') { ['got', 'sent', 'air', 'hx', 'miss', 'wait', 'joy', 'flare', 'given'].forEach(function (k) { A[k] = was[k]; }); A.fl.forEach(function (f, i) { f.g = was.fl[i].g; }); A.sp.forEach(function (f, i) { f.g = was.sp[i].g; }); if (was.given) give(true); }
    if (act === 'letter' && !done) { A.flap = was.flap; A.up = was.up; A.big = was.big; A.seal = was.seal; A.e.oy = was.e.oy; } A.read = was.read; if (act === 'letter' && !over) { if (was.pen) { A.pen = pen = was.pen; put('letter', pen.page); } else if (toWrite()) paintLetter(true); } if (over) curtainCall(true);
  }

  /* ---------- What each act does with a tap or the button ---------- */
  function helper(t) { var b = $('help'); b.hidden = !t; if (t && b.textContent !== t) b.textContent = t; }
  var SAY = $('say'); function talk(t) { if (SAY.textContent === t) return; SAY.textContent = t || ''; SAY.classList.remove('in'); void SAY.offsetWidth; SAY.classList.add('in'); }
  function hot() { return P && (P.isRecipient || P.step() === 'send' || trying); }
  function tapped() {
    if (!hot() || !ready) return; hear(); if (A.pen) { written(); return; } if (busy) return;
    if (act === 'ticket') { if (RM) bare(); else if (!A.auto) A.auto = .001; } else if (act === 'rope') pulled(); else if (act === 'search') seek(); else if (act === 'cake') puff(true); else if (act === 'crowd') grab(); else if (act === 'letter') { if (!A.read) openLetter(); else if (over && !P.isRecipient) restart(); }
  }
  /* rope */
  function pulled() { if (act !== 'rope' || busy) return; busy = true; helper(''); talk(''); snd('rope', .8); move(A, { pull: 1 }, .32 * (1 - A.pull) + .02, 'io'); after(.36, function () { if (act !== 'rope') return; move(A, { oy: 1100 }, .55, 'in'); parting(); }); }
  function parting() { snd('curtain', .8, 1, .16); hearMusic(play[idx + 1] === 'search' ? .3 : 1); move(open, { v: 1 }, 1.7, 'io'); open.sway = 0; move(open, { sway: -.16 }, .5, 'out'); move(open, { sway: 0 }, 1.6, 'out', .55); next(); }
  function next() {
    var from = act, n = play[++idx]; busy = true; helper('');
    if (n === 'search' && !settled) { var mine = run, until = Date.now() + LATE; idx--; talk(TH.words.wait); (function w() { if (mine !== run) return; if (settled || Date.now() > until) { if (!settled) { settled = true; gone = lost = 'lost'; } next(); } else setTimeout(w, 80); })(); return; }
    var wait = !have(NEED[n]); if (wait) talk(TH.words.wait); need(NEED[n], function () { change(n, from); }); var soon = play[idx + 1]; if (soon) after(.9, function () { NEED[soon].forEach(function (x) { if (!plainArt) load(x); }); });
  }
  function change(n, from) {
    var l = set, was = A; set = []; act = n; stage.dataset.act = n; if (from === 'rope') l = [{ none: 1, ox: 0, oy: 0, extra: function (add, t, sw) { ropeList(add, was, t, sw); } }];
    if (!SHUT[from]) { /* candles, flowers and photos go out with the piece they stand on */
      if (from === 'cake') was.cake.extra = function (add, t, sw) { cakeList(add, was, t, sw); }; if (from === 'crowd') was.b.extra = function (add, t, sw) { bouquet(add, was, t, sw); }; if (from === 'search') { l.push({ none: 1, ox: 0, oy: 0, extra: function (add, t, sw) { itemList(add, was, t, sw); lampList(add, was, t, sw); } }); was.it.forEach(function (p, i) { move(p, { y: p.photo ? 1200 : -1100 }, .7, 'in', i * .06); }); }
      if (n !== 'crowd') snd('set', .7, 1, .18);
    }
    leave(l); if (RM) { fade.a = 1; fade.go = true; }
    build(n); spot.on = 0; if (n === 'search') { spot.x = spot.tx = .5; spot.y = spot.ty = .45; spot.k = RM ? 1 : .01; spot.on = 1; if (G.flat && !RM) { spot.on = .5; move(spot, { on: 1 }, .9, 'io', .7); } } if (n === 'crowd') { starring = true; fade = { a: 1, z: 30, go: RM }; }
    enter(set); if (n === 'crowd') turn(); else light(n); shot(n); A.busyIn = true; talk('');
    after({ ticket: .9, rope: .7, search: 2.0, crowd: 2.7 }[n] || 1.55, function () { if (act !== n) return; A.busyIn = false; busy = false; arrive(n); });
  }
  /* the camera leans in for each act */
  function shot(n, sec) {
    var z = { rope: 1.03, search: 1.04, cake: 1.12, letter: 1.06 }[n] || 1, y = { cake: -22, letter: -10 }[n] || 0; move(cam, { z: z, ly: y }, sec || 1.9, 'io'); if (!RM && !SHUT[n]) { cam.d = Math.max(cam.d, 0); move(cam, { d: 90 }, .8, 'io'); move(cam, { d: 0 }, 1.1, 'io', .85); }
    if (n === 'search') after(1.35, function () { if (act !== 'search') return; snd('lamp', .8); move(spot, { k: 1 }, .5, 'back'); });
  }
  function arrive(n) { var W0 = TH.words, B = TH.buttons; if (n === 'search') A.idle = 0; if (n === 'search' && gone) { noPhotos(); return; } talk(W0[n]); helper(B[n]); }
  /* The photos have expired, were taken away or did not load: say so once, turn the lights on and go on. */
  function noPhotos() { busy = true; A.idle = 0; talk(TH.words[gone]); after(3.6, function () { if (act !== 'search') return; snd('lamp', .8); hearMusic(1); move(spot, { on: 0 }, .3, 'out'); A.lampUp = 0; move(A, { lampUp: 700 }, .9, 'in', .1); }); after(RM ? 3.6 : 4.8, function () { if (act === 'search') next(); }, true); }
  /* the dark stage */
  function seek() { if (act !== 'search' || busy) return; if (A.front >= 0) { away(); return; } var best = null, d = 1e9; A.it.forEach(function (p) { if (p.st) return; var s = toScr(p.x, p.y, p.z), q = Math.hypot(s[0] - spot.x * W, s[1] - spot.y * H); if (q < d) { d = q; best = p; } }); if (best) { A.go = best.i; if (RM) found(best); } }
  function found(p) {
    busy = true; A.front = p.i; A.go = null; A.left--; helper(''); snd('peg', .7, rnd(.95, 1.05)); snd('pop', .5, 1); spark(p.x, p.y, p.z - 20, 16, { v: 260, up: 160, m: 3, w: 9, h: 9, gr: 120, life: .5, c: '#ffe39a' }); sit(p, 1, .7); p.vr = p.i % 2 ? -2.4 : 2.4; var W0 = TH.words, k = A.it.length - A.left;
    talk(p.photo ? k === 1 ? W0.photo : k + ' of ' + A.it.length : W0.props[p.i]); if (p.t === 'horn') hearMusic(.8);
    if (p.photo) after(.7, function () { if (act !== 'search') return; busy = false; helper(A.left ? TH.buttons.more : TH.buttons.last); }); else after(1.7, function () { if (act !== 'search') return; busy = false; away(); });
  }
  function away() {
    var p = A.it[A.front]; if (!p) return; A.front = -1; A.idle = 0; p.vr += 1.2; sit(p, 2, .8); if (A.left) { talk(TH.words.more); helper(TH.buttons.search); return; }
    busy = true; helper(''); after(.5, function () { if (act !== 'search') return; snd('lamp', .8); hearMusic(1); move(spot, { on: 0 }, .3, 'out'); A.lampUp = 0; move(A, { lampUp: 700 }, .9, 'in', .25); talk(TH.words.lit); spark(-TW * .3, 330, 60, 14, { v: 160, up: -60, m: 3, w: 8, h: 8, gr: 60, c: '#ffe39a' }); }); after(RM ? 1 : 2.2, function () { if (act === 'search') next(); });
  }
  /* cake */
  function puff(one) {
    if (act !== 'cake' || busy || A.wished) return; if (one && trying) { A.hold = true; A.tick = 0; } else if (one) { A.gust = Math.max(A.gust || 0, .42); A.tick = 0; blowOne(); snd('breath', .30, 1.3); }
  }
  function blowOne() { var c = A.can.filter(function (c) { return c.on; })[0]; if (!c) return; c.on = 0; move(c, { heat: 0 }, .16, 'in'); A.left--; snd('puff', .55, rnd(.9, 1.15)); var p = tip(c); for (var i = 0; i < 6 && !RM; i++) bits.push({ x: p[0], y: p[1], z: 50, vx: rnd(-8, 24), vy: rnd(50, 110), vz: 0, r: 0, vr: 0, f: 1, p: 0, w: 9 + i * 2, h: 9 + i * 2, c: [.75, .75, .92], a: .22, l: -i * .09, life: 1.9, gr: -14, m: 1, grow: 16, fadeA: .20 }); if (!A.left) wish(); else talk(TH.words.blowing); }
  function wish() {
    A.wished = true; busy = true; helper(''); A.hold = false; talk(''); hearMusic(.25); light('dark', 5);
    after(1.0, function () { if (act !== 'cake') return; snd('shimmer', .8); hearMusic(1); light('wish', 2.4); talk(TH.words.wished); set.forEach(function (o) { if (o.star != null) { o.glow = 0; move(o, { glow: 1 }, .4, 'out', o.star * .11); } }); });
    after(1.55, function () { if (act !== 'cake') return; snd('confetti', .5); spark(-TW * .42, FL + 60, 20, 60, { v: 330, up: 640, sx: .7 }); spark(TW * .42, FL + 60, 20, 60, { v: 330, up: 640, sx: .7 }); });
    after(trying ? 2.7 : 3.4, function () { if (act === 'cake') next(); });
  }
  function tip(c) { var k = A.cake, w = k.w, s = c.s * w * .034; return [k.x + (k.ox || 0) + (c.x - .5) * w, k.y + (k.oy || 0) + (1 - c.y) * k.h + s * 5.4]; }
  /* the full house: the lamp swings round, and everybody is looking at you */
  function turn() {
    if (RM) { light('crowd', 9); paintSign(true); return; } light('dark', 9); after(.75, function () { if (act !== 'crowd') return; snd('lamp', .9); hearMusic(1); fade.go = true; light('crowd', 5); A.flare = 1; move(A, { flare: 0 }, 1.9, 'out', .12); paintSign(true); talk(TH.words.turn); }); after(1.25, function () { if (act !== 'crowd') return; snd('cheer', .75); A.joy = 1; move(A, { joy: .35 }, 2.2, 'io', 1); });
  }
  function hand() { return A.b.y + A.b.oy + A.wrap.mouth; }
  function toss(x1) { var k = A.sent++, side = k % 2 ? 1 : -1, f = { t: 'f' + [0, 3, 2, 1, 4][k % 5], x0: side * rnd(.08, .4) * TW, x1: x1, u: 0, d: rnd(1.55, 1.8), top: rnd(400, 470), r: rnd(0, 6), vr: rnd(2, 4) * side, w: rnd(92, 108) * U }; A.air.push(f); return f; }
  function flight(f) { /* where a thrown flower is: x, y, z, how visible */
    var u = f.u, y0 = FL + 190, b = A.b; if (f.g) { var e = f.g.u * f.g.u, a = f.g.at; return [a[0] + (b.x - a[0]) * e, a[1] + (hand() - a[1]) * e, a[2] + (b.z - a[2]) * e, a[3]]; } if (u > 1) { var q = (u - 1) * f.d; return [f.x1, hand() + 20 - 300 * q - 900 * q * q, b.z - 4, 1]; }
    return [f.x0 + (f.x1 - f.x0) * u, y0 + (hand() + 20 - y0) * u + 4 * f.top * u * (1 - u), 290 + (b.z - 294) * u, Math.min(1, u * 5)];
  }
  /* the button, or a finger on a flower: that one goes straight into your arms */
  function grab(f) { if (act !== 'crowd' || busy) return; if (RM) { caught(); return; } if (A.got + A.air.filter(function (x) { return x.g; }).length >= AIR) return; f = f || A.air.filter(function (x) { return !x.g && x.u < 1; }).sort(function (a, b) { return b.u - a.u; })[0] || toss(0); f.g = { at: flight(f), u: 0 }; }
  function caught() {
    var k = A.got++; A.fl.slice(k * 2, k === AIR - 1 ? 15 : k * 2 + 2).forEach(function (x, i) { move(x, { g: 1 }, .8, 'pop', i * .12); }); A.sp.forEach(function (s, i) { if (i === k) move(s, { g: 1 }, .8, 'pop'); }); snd('catch', 1, .92 + k * .03); snd('pop', .55, .85 + k * .07, .06); A.kick = 1; move(A, { kick: 0 }, .6, 'out'); spark(A.b.x, hand() + 60, -100, 9, { v: 190, up: 190, m: 2, w: 7, h: 9, gr: 260, life: .6 });
    if (A.got < AIR) { if (TH.words.catching[A.got]) talk(TH.words.catching[A.got]); return; }
    busy = true; helper(''); A.air = []; talk(TH.words.crowdDone); snd('cheer', .8, 1, .1); move(A, { joy: 1 }, .4, 'out'); give(); after(.5, function () { if (act !== 'crowd') return; snd('confetti', .5); spark(-TW * .42, FL + 60, 20, 60, { v: 330, up: 660, sx: .7 }); spark(TW * .42, FL + 60, 20, 60, { v: 330, up: 660, sx: .7 }); }); if (trying) after(1.9, function () { if (trying && act === 'crowd') Y.done(true); }); else after(3.5, function () { if (act === 'crowd') { A.b.to = [0, -1300]; A.b.d = 0; next(); } });
  }
  function give(now) { A.given = true; A.b.d = 0; A.hx = 0; var to = { oz: -330, oy: 218, x: 0 }; if (now || RM) Object.assign(A.b, to); else move(A.b, to, 1.3, 'io'); }
  /* letter */
  function openLetter() {
    if (act !== 'letter' || busy || A.read) return; busy = true; helper(''); talk(''); snd('seal', .9); var s = A.seal, e = A.e; move(s, { r: .5 }, .14, 'out'); after(.14, function () { spark(0, e.y - 20, -10, 12, { v: 160, up: 60, c: TH.colors.bits[0], w: 4, h: 4 }); move(s, { oy: -700, r: 2.4 }, .7, 'in'); });
    move(A, { flap: 1 }, .55, 'io', .28); move(A.up, { v: 1 }, .7, 'out', .72); after(1.35, function () { if (act !== 'letter') return; e.to = [0, -1200]; move(e, { oy: -1200 }, .8, 'in'); move(A.big, { v: 1 }, 1.0, 'io'); }); after(2.2, function () { if (act === 'letter') { A.read = true; $('plain').textContent = [S.to ? TH.letter.hello + ' ' + S.to + ',' : '', S.m, S.f].filter(Boolean).join(' '); write(); } });
  }
  /* The words appear as they are written. A tap or the button shows the rest at once. */
  function write() {
    if (RM || !pen || pen.done) { curtainCall(); return; } A.pen = pen; helper(TH.buttons.write); hearMusic(.55); nib(1); played.push('pen');
  }
  function nib(v) { if (SND) SND.level('pen', v, .07); if (window.__log) window.__log.push([window.__pt, 'pen', v, 1, 0]); }
  function written() {
    if (!A.pen) return; A.pen.full(); put('letter', A.pen.page); A.pen = null; helper(''); nib(0); hearMusic(1); after(.35, function () { if (act === 'letter' && !over) curtainCall(); });
  }
  /* everyone comes back for a bow */
  var bow = null; function curtainCall(now) {
    over = true; starring = true; paintSign(true); if (!imgs.length) $('btn-report').hidden = true; var l = []; if (play.indexOf('cake') >= 0) l.push('cake'); if (play.indexOf('crowd') >= 0) l.push('flowers'); bow = { l: l, v: now || RM ? 1 : 0, amp: 0 }; if (now) { busy = false; if (P.isRecipient) P.end(true); return; }
    move(cam, { z: 1, ly: 0 }, 1.4, 'io'); move(bow, { v: 1 }, 1.0, 'back', .5); snd('clap', .5, 1, .35); after(.6, function () { snd('confetti', .5); spark(-TW * .45, -120, 70, 70, { v: 380, up: 700, sx: .8 }); spark(TW * .45, -120, 70, 70, { v: 380, up: 700, sx: .8 }); });
    after(1.5, function () { if (!over) return; busy = false; if (P.isRecipient) { P.end(true); if (document.activeElement === document.body || document.activeElement === $('help')) $('btn-back').focus({ preventScroll: true }); } });
  }

  /* ---------- From the top ---------- */
  var settled = true, starring = false;
  function wipe() { run++; if (SND) SND.level('pen', 0, .05); moves = []; later = []; bits = []; set = []; old = []; over = starring = false; bow = null; busy = true; act = stage.dataset.act = ''; A = {}; idx = -1; gone = ''; open = { v: 0, sway: 0 }; cam = { x: 0, y: 0, z: 1, d: 0, lx: 0, ly: 0 }; fade = { a: 0 }; spot.on = 0; spot.k = 1; $('plain').textContent = ''; helper(''); if (P) P.end(false); }
  /* the ticket if there is one, then always the rope, the chosen surprises, and the letter */
  function running() { if (trying) return ['rope', 'cake', 'crowd']; var s = ORDER.filter(function (n) { return S.s.indexOf(n) >= 0; }); s.splice(s[0] === 'ticket' ? 1 : 0, 0, 'rope'); return s.concat('letter'); }
  function restart() {
    wipe(); posed = false; ready = false; play = running(); if (settled && !imgs.length) gone = P.isRecipient && play.indexOf('search') >= 0 && S.p ? lost || 'gone' : '';
    light('ticket', 9); paintSign(); talk(TH.words.wait); var f = play[0]; need(HOUSE.concat(NEED[f]), function () { ready = true; idx = 0; act = stage.dataset.act = f; build(f); talk(''); busy = true; after(f === 'ticket' ? 1.1 : .8, function () { if (act !== f) return; busy = false; arrive(f); }); NEED[play[1]].concat(NEED[play[2]] || []).forEach(function (n) { if (!plainArt) load(n); }); });
  }
  /* One act standing still, for the person who is making the card. */
  function pose(n) {
    wipe(); posed = true; ready = false; play = running(); starring = n === 'crowd' || n === 'letter'; paintSign(starring); light(n, 9); talk('');
    need(HOUSE.concat(NEED[n]), function () { ready = true; busy = false; act = stage.dataset.act = n; open.v = SHUT[n] ? 0 : 1; build(n); cam.z = { cake: 1.12, letter: 1 }[n] || 1.02; cam.ly = { cake: -22 }[n] || 0; });
  }

  /* ---------- Hands ---------- */
  var hold = null;
  function toScr(x, y, z) { var w = (window.ActsDepth + z - cam.d) / window.ActsDepth; return [W / 2 + ((x - eye[0] * (1 - w)) / w - cam.lx) * cam.z * H / 1000, H / 2 - ((y - eye[1] * (1 - w)) / w - cam.ly) * cam.z * H / 1000, cam.z * H / 1000 / w]; }
  function fromScr(sx, sy, z) { var w = (window.ActsDepth + z - cam.d) / window.ActsDepth, k = 1000 / H / cam.z; return [((sx - W / 2) * k + cam.lx) * w + eye[0] * (1 - w), ((H / 2 - sy) * k + cam.ly) * w + eye[1] * (1 - w)]; }
  /* the light sits a little above a finger, so the finger does not cover what it finds */
  function follow(x, y, e) { A.free = true; A.go = null; spot.tx = clamp(x / W, .04, .96); spot.ty = clamp((y - (e.pointerType === 'touch' ? 46 : 0)) / H, .1, .95); }
  function carry(x) { A.hx = clamp(fromScr(x, 0, A.b.z)[0], -TW * .36, TW * .36); }
  function hands() {
    cv.addEventListener('pointerdown', function (e) {
      if (!hot() || !ready || e.button > 0) return; hear(); var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; hold = { x: x, y: y, id: e.pointerId, act: act, far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (z) {} if (busy) return;
      if (act === 'cake') startBlow(); if (act === 'ticket') { A.last = null; A.auto = 0; rub.apply(null, foilAt(x, y)); } if (act === 'rope') hold.pull = A.pull; if (act === 'search' && A.front < 0) follow(x, y, e);
      if (act === 'crowd' && !RM) { carry(x); var best = null, d = 58; A.air.forEach(function (f) { if (f.g || f.u >= 1) return; var p = flight(f), s = toScr(p[0], p[1], p[2]), q = Math.hypot(s[0] - x, s[1] - y); if (q < d) { d = q; best = f; } }); if (best) grab(best); }
    });
    cv.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; aim = [clamp(x / W * 2 - 1, -1, 1), clamp(1 - y / H * 2, -1, 1)]; var mine = hold && hold.id === e.pointerId; if (mine) hold.far = Math.max(hold.far, Math.hypot(x - hold.x, y - hold.y)); if (busy || !hot() || !ready || !(mine || e.pointerType === 'mouse')) return;
      /* a mouse does not have to press for the lamp and the flowers */
      if (act === 'search' && A.front < 0) follow(x, y, e); if (act === 'crowd' && !RM) carry(x); if (!mine || hold.act !== act) return;
      if (act === 'ticket') rub.apply(null, foilAt(x, y)); if (act === 'search' && A.front >= 0 && hold.far > 26) { hold.used = true; away(); }
      if (act === 'rope') { var v = clamp(hold.pull + (y - hold.y) / (H * .20), 0, 1); move(A, { pull: v }, 0); A.pull = v; move(open, { v: v * .07 }, 0); if (v > .06 && !hold.said) { hold.said = true; snd('rope', .4, 1.2); } if (v >= .86) pulled(); }
    });
    function up(e) {
      if (!hold || hold.id !== e.pointerId) return; var h = hold; hold = null; var long = stopBlow(); if (act === 'ticket') A.last = null; if (A.pen && h.act === act) { if (h.far < 14 && e.type === 'pointerup') written(); return; } if (busy || h.act !== act) return;
      if (act === 'rope') { if (e.type === 'pointerup' && h.far < 14) { pulled(); return; } move(A, { pull: 0 }, .7, 'pop'); move(open, { v: 0 }, .5, 'out'); talk(TH.words.ropeMore); return; } if (e.type === 'pointercancel') return;
      if (act === 'cake' && !long) puff(true); if (act === 'search' && A.front >= 0 && h.far < 26 && !h.used) away(); if (act === 'crowd' && RM) grab(); if (act === 'letter' && h.far < 14) tapped();
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', function (e) { if (hot()) e.preventDefault(); });
  }
  function startBlow() { if (act !== 'cake' || busy || A.wished) return; A.hold = true; A.tick = .16; A.t0 = performance.now(); snd('breath', .55); }
  function stopBlow() { if (!A.hold) return false; A.hold = false; return performance.now() - A.t0 > 220; }
  var skipClick = false, hb = $('help');
  hb.addEventListener('pointerdown', function (e) { if (act === 'cake' && !busy && hot()) { hear(); startBlow(); try { hb.setPointerCapture(e.pointerId); } catch (z) {} } });
  hb.addEventListener('pointerup', function () { if (stopBlow()) skipClick = true; }); hb.addEventListener('pointercancel', function () { stopBlow(); }); hb.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  hb.addEventListener('click', function () { if (skipClick) { skipClick = false; return; } tapped(); });
  window.addEventListener('pointermove', function (e) { if (!hold && e.pointerType === 'mouse') { var r = stage.getBoundingClientRect(); aim = [clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1), clamp(1 - (e.clientY - r.top) / r.height * 2, -1, 1)]; } });

  /* ---------- Every frame ---------- */
  var eye = [0, 0], last = 0, slow = [], crawl = 0, drawn = 0, tick0 = 0, Qm = 0, Qoff = false, printT = .6;
  function list(t) {
    var o = [], sw = RM ? 0 : 1;
    function add(n) { o.push(n); return n; }
    /* the room beside a wide window, the frame, the floor */
    if (VW > TW + 4) { var side = (VW - TW) / 2 + 160, cw = 330, n = Math.ceil(side / cw); for (var i = 0; i < n; i++) [-1, 1].forEach(function (f) { add({ t: 'curtain', k: 'c', x: f * (TW / 2 - 26 + i * cw), y: 0, z: 46 + i, w: cw + 20, h: 1120, ay: .5, fx: f, open: 0, dim: .62, sway: 0, uv: [0, 0, .955, .97] }); }); }
    var hh = TW * 1.03 / ratio('header'), ah = TW * 1.03 / ratio('apron'), pw = TW * .185, pr = ratio('pillar'), ph = pw / pr, y1 = 500 - hh * .74, y0 = -500 + ah * .52;
    add({ t: 'header', x: 0, y: 506, z: -6, w: TW * 1.03, h: hh, ay: 1, sh: 46, shA: 1.1 }); add({ t: 'apron', x: 0, y: -506, z: -20, w: TW * 1.03, h: ah, ay: 0, sh: 26 });
    var B = TH.sign.box; add({ t: 'sign', x: (B[0] + B[2] / 2 - .5) * TW * 1.03, y: 506 - (B[1] + B[3] / 2) * hh, z: -7, w: Math.min(B[2] * TW * 1.03, B[3] * hh * 3), h: Math.min(B[2] * TW * 1.03 / 3, B[3] * hh) });
    [-1, 1].forEach(function (f) { /* top, two lengths of shaft, foot: a pillar as tall as the window needs */
      var x = f * (TW / 2 - pw * .30), cap = ph * .135, foot = ph * .145, mid = (y1 - y0 - cap - foot) / 2; if (ph > (y1 - y0) * .9) { add({ t: 'pillar', x: x, y: y0, z: 0, w: pw, h: y1 - y0, ay: 0, fx: f, sh: 40 }); return; }
      add({ t: 'pillar', x: x, y: y0, z: 0, w: pw, h: foot, ay: 0, fx: f, uv: [0, .855, 1, 1], sh: 40 }); add({ t: 'pillar', x: x, y: y0 + foot, z: 0, w: pw, h: mid + .5, ay: 0, fx: f, uv: [0, .135, 1, .855], sh: 40 }); add({ t: 'pillar', x: x, y: y0 + foot + mid, z: 0, w: pw, h: mid + .5, ay: 0, fx: f, uv: [0, .855, 1, .135], sh: 40 }); add({ t: 'pillar', x: x, y: y1 - cap, z: 0, w: pw, h: cap, ay: 0, fx: f, uv: [0, 0, 1, .135], sh: 40 });
    });
    add({ t: 'floor', x: 0, y: FL, z: 0, w: TW * 1.7, h: 720, ay: 0, rx: Math.PI / 2, fz: 640 });
    [-1, 1].forEach(function (f) { add({ t: 'curtain', k: 'c', x: -f * (TW / 2 + 6), y: 420, z: 24, w: TW / 2 + 14, h: 420 - y0 + 26, ay: 1, fx: f, sp: .25 + .6 * clamp(open.v, 0, 1), open: open.v, sway: open.sway + (RM ? 0 : Math.sin(t * .8) * .004) }); if (open.v < .98) return; });
    /* footlights */
    for (i = 0; i < 5; i++) add({ k: 'g', x: (i - 2) * TW * .189, y: -506 + ah * .84, z: -24, w: 150 * U, h: 150 * U, c: [1 * lamp[2][0], .62 * lamp[2][0], .26 * lamp[2][0]], a: .30 + (RM ? 0 : Math.sin(t * 2.1 + i * 2) * .025) });

    /* the scenery */
    old.concat(set).forEach(function (p) {
      if (p.none) return; var n = Object.assign({}, p); n.x = p.x + p.ox; n.y = p.y + p.oy; n.z = p.z + (p.dying && p.back ? -4 : 0); if (p.drift) n.x += sw * Math.sin(t * .22 + p.z) * p.drift * 2.2; if (p.breeze) n.r = sw * Math.sin(t * .9 + p.z) * .016; if (p.str) { var a = sw * Math.sin(t * (.7 + (p.z % 7) * .05) + p.z) * .05; n.x += a * 60; n.r = (p.r || 0) - a; add({ t: 'string', x: n.x, y: n.y + n.h * .40, z: n.z + 1, w: 2, h: 900, ay: 0, lit: .1 }); }
      if (p.bob) { n.y += sw * Math.abs(Math.sin(t * (2.1 + (A.joy || 0) * 2.4) + p.bob * 1.4)) * (7 + (A.joy || 0) * 26); n.r = sw * Math.sin(t * 1.7 + p.bob * 2) * .012; } if (p.star != null && p.glow) { n.lit = p.glow * .55; add({ k: 'g', x: n.x, y: n.y, z: n.z - 2, w: n.w * 4, h: n.w * 4, c: [1, .72, .30], a: p.glow * (.42 + sw * Math.sin(t * 3 + p.star * 1.7) * .1) }); } add(n);
    });
    old.forEach(function (p) { if (p.extra) p.extra(add, t, sw); });
    if (act === 'ticket') ticketList(add, t, sw); if (act === 'rope') ropeList(add, A, t, sw); if (act === 'search') { itemList(add, A, t, sw); lampList(add, A, t, sw); } if (act === 'cake') cakeList(add, A, t, sw); if (act === 'crowd') { airList(add, t); bouquet(add, A, t, sw); } if (act === 'letter') letterList(add, A, t, sw);
    if (bow) bowList(add, t, sw);
    /* a beam from the left gallery */
    if (!SHUT[act] && act !== 'search' && !RM) { var k = act === 'cake' ? .10 : .15; add({ k: 'b', x: -TW * .42, y: 520, z: 26, w: 620, h: 980, ay: 1, r: .40, c: [lamp[1][0], lamp[1][1] * .92, lamp[1][2] * .75], a: k * clamp(open.v, 0, 1) }); }
    if (fade.a > .01) add({ t: 'black', x: 0, y: 0, z: fade.z || -600, w: 4000, h: 3000, a: fade.a, lit: 1, over: !fade.z });
    o.forEach(function (n, i) { n.i = i; }); return o.sort(function (a, b) { return (b.fz || b.z) - (a.fz || a.z) || a.i - b.i; });
  }
  function ticketList(add, t, sw) {
    if (A.oy > 890) return; var b = ticketBox(), c = Math.cos(b.r), s = Math.sin(b.r), T = TH.ticket.tear; function at(x, y) { return [b.x + x * c - y * s, b.y + x * s + y * c]; }
    [-.30, .30].forEach(function (f) { var p = at(f * b.w, b.h * .5 - 6); add({ t: 'string', x: p[0], y: p[1], z: 12, w: 3, h: 900, ay: 0 }); }); var m = at(b.w * T / 2, 0), k = A.tear || 0, q = at(-b.w * (.5 - T / 2), 0);
    add({ t: 'ticket', x: q[0] - k * 70, y: q[1] - k * k * 760, z: b.z - k * 20, w: b.w * T, h: b.h, uv: [0, 0, T, 1], r: b.r + k * 1.1, sh: 46, over: 1 }); add({ t: 'ticket', x: m[0], y: m[1], z: b.z, w: b.w * (1 - T), h: b.h, uv: [T, 0, 1, 1], r: b.r, sh: 46, over: 1 });
    var f = at(b.fx, b.fy); add({ t: 'seat', x: f[0], y: f[1], z: b.z - 1, w: b.fw * .98, h: b.fw * .98 * 400 / 1100, r: b.r, lit: .3, over: 1 }); if (A.foil < .01) return; add({ t: 'foil', x: f[0], y: f[1], z: b.z - 2, w: b.fw * (1 + (1 - A.foil) * .05), h: b.fh, r: b.r, a: A.foil, over: 1 });
    var u = (t * .34) % 1.6; if (sw && !A.clear && u < 1) add({ k: 'g', x: f[0] + (u - .5) * b.fw, y: f[1], z: b.z - 3, w: 150 * U, h: b.fh * 1.25, c: [1, .86, .5], a: .38 * Math.sin(u * Math.PI) });
  }
  function ropeList(add, A, t, sw) {
    var h = 300 * U, w = h * ratio('tassel'), top = 336 + A.oy - A.pull * 200 - sw * (1 - A.pull) * Math.max(0, Math.sin(t * 2.6)) * 9; add({ t: 'string', x: 0, y: top - 14, z: 14, w: 12, h: 1300, ay: 0, sh: 16 }); add({ t: 'tassel', x: 0, y: top, z: -54, w: w, h: h * (1 + A.pull * .06), ay: 1, r: sw * Math.sin(t * 1.1) * .035 * (1 - A.pull), sh: 44, over: 1 });
  }
  function lampList(add, A, t, sw) {
    var s = 150 * U, x = -TW * .315, y = 200 + (A.lampUp || 0), g = fromScr(spot.x * W, spot.y * H, 90), r = clamp(Math.atan2(g[1] - y, g[0] - x) + .35, -.75, .5) + sw * Math.sin(t * .8) * .01, lx = x + Math.cos(r) * s * .34, ly = y + Math.sin(r) * s * .34, a = Math.atan2(g[1] - ly, g[0] - lx), on = spot.on * clamp(spot.k, 0, 1);
    add({ t: 'string', x: x - s * .17 - Math.sin(r) * s * .4, y: y + s * .42, z: 92, w: 5, h: 900, ay: 0, sp: .3 }); add({ t: 'lamp', x: x, y: y, z: 88, w: s, h: s / ratio('lamp'), r: r, sh: 24, sp: .3, lit: .25, over: G.flat });
    if (on > .02) { add({ k: 'b', x: lx, y: ly, z: 87, w: 122 * U * 2.7, h: Math.max(200, Math.hypot(g[0] - lx, g[1] - ly) * 1.32), ay: 1, r: a + Math.PI / 2, c: [1, .86, .58], a: .30 * on }); add({ k: 'g', x: lx, y: ly, z: 86, w: s * 1.2, h: s * 1.2, c: [1, .85, .55], a: .8 * on }); }
  }
  function itemList(add, A, t, sw) {
    A.it.forEach(function (p) {
      if (p.y > 1090 || p.y < -1000) return; var w = p.w * p.k, h = p.h * p.k, X = p.x, Y = p.y, py = p.photo && p.st ? Y + h / 2 + 34 * p.k : Y, r = p.rot + (p.st ? sw * Math.sin(t * .8 + p.i * 2) * .012 : 0), c = Math.cos(r), s = Math.sin(r), front = p.st === 1, sp = front ? 0 : p.st ? .3 : 1; function at(x, y) { x -= X; y -= py; return [X + x * c - y * s, py + x * s + y * c]; } var q = at(X, Y);
      add({ t: p.t, x: q[0], y: q[1] + (p.st === 2 && !p.photo ? sw * Math.abs(Math.sin(t * 2.4 + p.i)) * 5 : 0), z: p.z, w: w, h: h, r: r, ry: p.st ? sw * Math.sin(t * .6 + p.i) * .05 : 0, sh: front ? 80 : 26, lit: front ? .62 : .3, over: front, sp: sp });
      if (p.photo && p.st) [-.36, .36].forEach(function (f) { var a = at(X + f * w, Y + h / 2 + 6 * p.k); add({ t: 'string', x: a[0], y: a[1], z: p.z + 2, w: 2.4, h: 900, ay: 0, sp: sp }); add({ t: 'clip', x: a[0], y: a[1] - 2, z: p.z - 2, over: front, w: 58 * p.k * ratio('clip') * U, h: 58 * p.k * U, r: r, sh: 10, sp: sp }); });
    });
  }
  function airList(add, t) {
    /* two follow spots at the back of the house, pointing at you */
    if (!RM) [-1, 1].forEach(function (f) { add({ k: 'g', x: f * TW * .30, y: 236, z: 640, w: 250 * U * (1 + A.flare), h: 250 * U * (1 + A.flare), c: [1, .88, .62], a: (1 - fade.a) * (.24 + Math.sin(t * 1.4 + f) * .04) + A.flare * .8 }); }); if (A.flare > .01) add({ k: 'g', x: 0, y: 130, z: -300, w: 2300, h: 2300, c: [1, .9, .7], a: A.flare * 1.1 });
    A.air.forEach(function (f) { var p = flight(f); add({ t: f.t, x: p[0], y: p[1], z: p[2], w: f.w, h: f.w, r: f.r, ry: Math.sin(f.r * 1.3) * .5, a: p[3] * (f.u > 1 ? clamp(1 - (f.u - 1) * 2, 0, 1) : 1), sh: 24, shA: .7, lit: .15 }); });
  }
  function cakeList(add, A, t, sw) {
    if (!A.can) return; var k = A.cake, w = k.w; A.can.forEach(function (c, i) {
      var s = c.s * w * .034, x = k.x + k.ox + (c.x - .5) * w, y = k.y + k.oy + (1 - c.y) * k.h, z = k.z - 2 - c.y; add({ t: 'candle', x: x, y: y - s * .4, z: z, w: s * 6 * ratio('candle'), h: s * 6, ay: 0, sh: 10 }); if (c.heat > .02) { var f = c.heat * (1 + sw * (Math.sin(t * 9 + c.seed) * .05 + Math.sin(t * 23 + c.seed * 2) * .03)) * (1 - A.wind * .35); add({ k: 'f', x: x, y: y + s * 5.1, z: z - 1, w: s * 4.4, h: s * 5.2, ay: 0, s: f, wind: A.wind + sw * Math.sin(t * 1.7 + c.seed) * .06, seed: c.seed }); add({ k: 'g', x: x, y: y + s * 6.6, z: z - 2, w: s * 26, h: s * 26, c: [1, .56, .20], a: c.heat * .34 * (.9 + sw * Math.sin(t * 11 + c.seed) * .1) }); }
    });
  }
  function bouquet(add, A, t, sw, o) {
    if (!A.wrap) return; var b = o || A.b, w = A.wrap, X = b.x + b.ox, Y = b.y + b.oy, Z = b.z + (b.oz || 0), m = Y + w.mouth, k = (A.kick || 0), sq = 1 + k * .05 * Math.sin(k * 9), sway = sw * Math.sin(t * .9) * .02;
    A.sp.forEach(function (s, i) { if (s.g > .01) add({ t: 'sprig', x: X + s.a * w.w * .10, y: m - w.h * .22, z: Z + 9, w: s.h * s.g * ratio('sprig'), h: s.h * s.g, ay: 0, r: -s.a * .62 + sway * 1.6, sh: 14, lit: b.lit, over: b.over }); });
    A.fl.forEach(function (f, i) { if (f.g < .01) return; var g = f.g, x = X + f.x * (.35 + .65 * Math.min(1.1, g)) - sway * f.y * 1.4, y = m + (f.y - 20) * g - w.h * .04 + sw * Math.sin(t * 1.3 + i) * 1.6; add({ t: f.t, x: x, y: y, z: Z + 2 + f.z + (15 - i) * .1, w: f.w * g, h: f.w * g, r: f.r + (1 - Math.min(1, g)) * 1.2 + sway, sh: 16, lit: b.lit, over: b.over }); });
    add({ t: 'wrap', x: X, y: Y, z: Z, w: w.w * (2 - sq), h: w.h * sq, ay: 0, sh: 44, r: sway * .3, lit: b.lit, over: b.over });
  }
  function letterList(add, A, t, sw) {
    var e = A.e, X = e.x + e.ox, Y = e.y + e.oy + sw * Math.sin(t * .9) * 4, w = e.w, h = w * 994 / 984, body = h * .562, top = Y - h / 2 + body, r = sw * Math.sin(t * .7) * .012;
    /* card behind, letter, pocket in front, flap, wax */
    var pap = 1024 / 1536, small = w * .88, roof = 506 - TW * 1.03 / ratio('header') * .74, bigW = wide || H < 480 ? Math.min(620, VW * .8) : Math.min(TW * .90, (roof + 300) * pap / 1.04), b = A.big.v, lw = small + (bigW - small) * b, lh = lw / pap, ly = (Y - h / 2 + 14 + small / pap * .5 - small / pap * .34 * 0) , up = A.up.v;
    if (e.oy > -1190) { if (e.oy > -200) { add({ t: 'string', x: X - w * .3, y: top - 10, z: 24, w: 2.4, h: 1200, ay: 0 }); add({ t: 'string', x: X + w * .3, y: top - 10, z: 24, w: 2.4, h: 1200, ay: 0 }); } add({ t: 'envelope', x: X, y: Y - h / 2, z: 20, w: w, h: body, ay: 0, uv: [0, .438, 1, 1], sh: 50, r: 0 }); if (A.flap > .5) add({ t: 'envelope', x: X, y: top - 1, z: 19.5, w: w, h: h * .438 * (A.flap - .5) * 2, ay: 0, uv: [0, 0, 1, .438], sh: 20 }); }
    if (up > .001) { var y0 = Y - h / 2 + 10 - (small / pap - body) , yy = y0 + small / pap / 2 + up * body * .95, cy = wide || H < 480 ? 0 : (roof - 300) / 2.08; if (b > 0 || e.oy < -5) yy = A.fromY == null ? (A.fromY = yy) : A.fromY; var ty = yy + (cy - yy) * b + lh / 2, part = clamp((ty - (Y - e.oy - h / 2) - 6) / lh + b * 3, .05, 1); add({ t: 'letter', x: 0, y: ty, z: b > 0 ? -64 : 19, w: lw, h: lh * part, ay: 1, sh: b > .02 ? 40 + b * 40 : 8, lit: .25 + b * .42, over: b > .5, r: b * sw * Math.sin(t * .5) * .004, uv: [0, 0, 1, part] }); }
    if (e.oy > -1190) { if (up > .001 && b <= 0) { /* the pocket hides the part still inside */ add({ t: 'pocket', x: X, y: Y - h / 2, z: 18, w: w, h: body, ay: 0 }); add({ t: 'black', x: 0, y: Y - h / 2, z: 18.5, w: 1, h: 1, a: 0 }); } if (A.flap < .5) add({ t: 'flapcut', x: X, y: top, z: 17, w: w, h: body * .66 * (1 - A.flap * 2), ay: 1, sh: 12 }); }
    if (A.seal.a && A.seal.oy > -690) add({ t: 'seal', x: X, y: top - body * .60 + A.seal.oy, z: 14, w: w * .23, h: w * .23 / ratio('seal'), r: A.seal.r, sh: 12 });
  }
  function bowList(add, t, sw) {
    var v = bow.v, big = wide || H < 480, side = big ? Math.min(620, VW * .8) / 2 + 118 * U : TW / 2 - 80, y = -505 + TW * .10, hop = sw * Math.abs(Math.sin(t * 2.4)) * 7;
    if (bow.l.indexOf('cake') >= 0) { var w = big ? 196 * U : 180, h = w / ratio('cake'), x = -side, Y = y - (1 - v) * 420 + hop; add({ t: 'cake', x: x, y: Y, z: -120, w: w, h: h, ay: 0, r: sw * Math.sin(t * 2.4) * .03, sh: 44, lit: .5, over: 1 }); TH.cake.candles.slice(0, 3).forEach(function (c, i) { var s = c[2] * w * .034, R = sw * Math.sin(t * 2.4) * .03, px = (c[0] - .5) * w, py = (1 - c[1]) * h, at = function (d) { return [x + px * Math.cos(R) - (py + d) * Math.sin(R), Y + px * Math.sin(R) + (py + d) * Math.cos(R)]; }, q0 = at(-s * .4), q1 = at(s * 5.1), q2 = at(s * 6.6); add({ t: 'candle', r: R, x: q0[0], y: q0[1], z: -121, w: s * 6 * ratio('candle'), h: s * 6, ay: 0, over: 1 }); add({ k: 'f', r: R, x: q1[0], y: q1[1], z: -122, w: s * 4.4, h: s * 5.2, ay: 0, s: 1 + sw * Math.sin(t * 9 + i) * .06, seed: i * 3, wind: 0 }); add({ k: 'g', x: q2[0], y: q2[1], z: -122.5, w: s * 26, h: s * 26, c: [1, .56, .2], a: .22 }); }); }
    if (bow.l.indexOf('flowers') >= 0) { if (!bow.b) { var keep = A, k = set, p = posed; set = []; posed = true; build('crowd'); bow.b = A; A = keep; set = k; posed = p; var z = (big ? 152 * U : 134) / bow.b.wrap.w; bow.b.wrap = { w: bow.b.wrap.w * z, h: bow.b.wrap.h * z, mouth: bow.b.wrap.mouth * z }; bow.b.fl.forEach(function (f) { f.x *= z; f.y *= z; f.w *= z; }); bow.b.sp.forEach(function (s) { s.h *= z; }); } bouquet(add, bow.b, t, sw, { x: side * .96, y: y, z: -124, lit: .5, over: 1, ox: 0, oy: -(1 - v) * 420 + sw * Math.abs(Math.sin(t * 2.4 + 1.2)) * 7, oz: 0 }); }
  }
  function lights(t) {
    var l = lamp, f = RM ? 0 : 1, a = [[-TW * .22 + tilt[0] * 160, 330 + tilt[1] * 80, -430, 640, l[1]], [0, FL - 70, -150, 250 * U, l[2]], null, [0, 160, 330, 620, l[3]]];
    if (act === 'cake' && A.can) { var h = A.can.reduce(function (s, c) { return s + c.heat; }, 0) / A.can.length * (.94 + f * (Math.sin(t * 11) * .035 + Math.sin(t * 17.3) * .025)); a[2] = [0, A.cake.y + A.cake.oy + A.cake.h * .95, -30, 360 * U, [1.9 * h, 1.12 * h, .46 * h]]; } else a[2] = [tilt[0] * TW * .4, tilt[1] * 260, -340, 300, [.20, .16, .11]]; return a;
  }
  /* The show runs on the real clock. When frames come slowly the picture jumps ahead and the show keeps its length: the time since the
     last frame is worked through in small steps, so rubbing, catching and blowing add up as if every frame had come. A page that
     was out of sight (hidden, or no frame at all for some seconds) waits there and goes on where it was. */
  var STEP = 1 / 30, AWAY = 2.5; document.addEventListener('visibilitychange', function () { last = 0; });
  function pass(dt) { var n = Math.max(1, Math.ceil(dt / STEP - .1)), h = dt / n; for (var i = 0; i < n; i++) { clock += h; step(h); world(h); } }
  function tick(now) {
    requestAnimationFrame(tick); if (!G || !lamp) { last = now; return; } var real = Math.max(0, (now - last) / 1000); last = now; if (real > AWAY) real = .016; var dt = real * (window.__actsSpeed || 1); size(); /* the tests play faster */
    if (!P || !P.seen || document.hidden) { slow = []; crawl = 0; last = 0; return; }
    if (G.lost()) flat();
    /* A device that cannot keep up first gets fewer dots, then the simple version. */
    if (ready && !G.flat && hot0()) { crawl = real > .2 ? crawl + 1 : crawl > 90 ? crawl : 0; slow.push(real); if (slow.length >= 45) { var m = slow.sort(function (a, b) { return a - b; })[22]; slow = []; if (m > .036 && !Qoff) { if (Q < 1 && m > Qm * .9) { Q = 1; Qoff = true; size(true); /* fewer dots did not help: something else is slow, so keep the picture sharp */ } else if (Q > .56) { Qm = m; Q *= .8; size(true); } else if (m > .1) crawl = 9; } } if (crawl >= 6) { crawl = 0; flat(); } }
    pass(dt); if (G.flat && real < .03 && (tick0 = (tick0 + 1) % 2)) return; if (!W) return;
    var t = RM ? 3 : clock, o = ready || got.header ? list(t) : []; if (!o.length) return; var a = lights(t), k = lamp[0], F = lamp[1];
    G.draw(o, { W: cv.width, H: cv.height, VW: VW, cam: [eye[0], eye[1], cam.z, cam.d, cam.lx, cam.ly], eye: [tilt[0] * 300, tilt[1] * 200], amb: k, lights: a, t: t, back: TH.colors.back, spot: spot.on > .01 ? [spot.x * cv.width, (1 - spot.y) * cv.height, Math.max(1, spotR() * DR), spot.on] : null, sun: [a[0][0] * -.6, 0], ink: TH.colors.ink, dark: .50, tint: [0, 1, 2].map(function (i) { return Math.min(1, k[i] * 1.12 + F[i] * .5); }) }, bits); drawn++; if (ready) melt();
  }
  function hot0() { return true; }
  /* The picture that stands in while the page loads goes once the stage itself has been drawn. */
  function melt() { var w = $('wait'); if (!w || w.hidden || melting) return; melting = true; if (RM) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }
  function world(dt) {
    if (trying && mus && SND) SND.level('music', mus, .5); /* the first time, the music may arrive after the curtain is open */
    var i, j, k = Math.min(1, dt * lampGo * 2); for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) lamp[i][j] += (lampTo[i][j] - lamp[i][j]) * k; for (i = 0; i < 2; i++) tilt[i] += ((RM ? 0 : aim[i]) - tilt[i]) * Math.min(1, dt * 3); eye = RM ? [0, 0] : [tilt[0] * 70 + Math.sin(clock * .31) * 26, tilt[1] * 34 + Math.sin(clock * .23) * 10 + 20]; if (fade.go) { fade.a -= dt * 2.4; if (fade.a <= 0) fade = { a: 0 }; }
    if (SHUT[act] && settled && imgs.length && !posed && (printT -= dt) < 0) { printT = .3; printNext(); }
    if (A.pen && !A.pen.step(dt, function (c, x, y) { if (G.part) G.part('letter', c, x, y); })) written();
    if (act === 'ticket') { A.rubT = (A.rubT || 0) - dt; if (A.auto && !busy) { A.auto += dt / 1.15; var au = Math.min(1, A.auto); rub(.03 + au * .94, .5 + .44 * Math.sin(au * 30)); if (A.auto >= 1 && !A.clear) A.auto = 0; } if (A.dirty) { A.dirty = false; put('foil', foil); } }
    if (act === 'search') {
      A.it.forEach(function (p) { if (p.st) { p.vr += (-p.rot * 34 - p.vr * 2.2) * dt; p.rot += p.vr * dt * .5; if (RM) p.rot = 0; } }); A.idle += dt; if (A.go != null) { var gp = A.it[A.go], gs = toScr(gp.x, gp.y, gp.z); spot.tx = gs[0] / W; spot.ty = gs[1] / H; } else if (!A.free && !RM && A.front < 0) { spot.tx = .5 + Math.sin(clock * .8) * .20; spot.ty = .47 + Math.sin(clock * 1.6) * .06; }
      var sk = Math.min(1, dt * (A.go != null ? 4.5 : A.free ? 14 : 3)); spot.x += (spot.tx - spot.x) * sk; spot.y += (spot.ty - spot.y) * sk;
      if (!busy && A.front < 0 && (A.free || A.go != null)) for (i = 0; i < A.it.length; i++) { var it = A.it[i]; if (it.st) continue; var ip = toScr(it.x, it.y, it.z); it.heat = Math.hypot(ip[0] - spot.x * W, ip[1] - spot.y * H) < spotR() * .62 ? it.heat + dt : 0; if (it.heat > .2) { found(it); break; } }
      /* what is still hidden catches a little light now and then */
      if (!RM && !busy && A.front < 0 && bits.length < 300) A.it.forEach(function (p) { if (!p.st && Math.random() < dt * (A.idle > 6 ? 5 : 1.6)) bits.push({ x: p.x + rnd(-.4, .4) * p.w * p.k, y: p.y + rnd(-.4, .4) * p.h * p.k, z: p.z - 30, vx: 0, vy: 0, vz: 0, r: 0, vr: 0, f: 1, p: 0, w: rnd(7, 13), h: 0, c: [1, .88, .55], a: 0, l: 0, life: .9, gr: 0, m: 3, dust: 1 }); });
    }
    if (act === 'crowd') {
      if (!busy && !RM) { A.wait -= dt; var flying = A.air.filter(function (f) { return f.u < 1; }).length; if (A.wait <= 0 && flying < 3 && A.got + flying < AIR) { A.wait = .72; toss(!A.sent ? 0 : A.miss > 1 || trying ? A.b.x + rnd(-.05, .05) * TW : rnd(-.33, .33) * TW); } } if (!A.given) A.b.x += (A.hx - A.b.x) * Math.min(1, dt * 12);
      A.air = A.air.filter(function (f) { if (busy) return false; f.r += f.vr * dt; if (f.g) { f.g.u += dt / .24; if (f.g.u < 1) return true; caught(); return false; } var was = f.u; f.u += dt / f.d; if (was < 1 && f.u >= 1) { if (Math.abs(f.x1 - A.b.x) < A.wrap.w * .55 + A.miss * 10) { caught(); return false; } A.miss++; } return f.u < 1.5; });
    }
    if (act === 'cake') { A.gust = Math.max(0, (A.gust || 0) - dt); var w = A.hold || A.gust ? 1 : 0; A.wind += (w - A.wind) * Math.min(1, dt * (w ? 9 : 4)); if (A.hold && !busy) { A.tick -= dt; if (A.tick <= 0) { A.tick = .30; blowOne(); } if (!RM && Math.random() < dt * 26) bits.push({ x: -TW * .3, y: A.cake.y + A.cake.h * rnd(.85, 1.2), z: -20, vx: rnd(500, 800), vy: rnd(-20, 40), vz: 0, r: 0, vr: 0, f: 1, p: 0, w: rnd(16, 34), h: 1.4, c: [.8, .85, 1], a: .25, l: 0, life: .5, gr: 0, m: 1, fadeA: .3 }); } }
    /* dust in the light */
    if (!RM && !SHUT[act] && bits.length < 300 && Math.random() < dt * 5) bits.push({ x: rnd(-TW * .5, TW * .4), y: rnd(-200, 380), z: rnd(-120, 300), vx: rnd(-8, 8), vy: rnd(-12, 6), vz: 0, r: 0, vr: 0, f: 1, p: 0, w: rnd(1.6, 3.4), h: 0, c: [1, .9, .7], a: 0, l: 0, life: rnd(4, 7), gr: 0, m: 1, dust: 1 });
    if (over && !RM && bits.length < 150 && Math.random() < dt * 9) { var c = TH.colors.bits; bits.push({ x: rnd(-TW * .55, TW * .55), y: 520, z: Math.random() < .2 ? -150 : rnd(5, 200), vx: rnd(-20, 20), vy: -60, vz: 0, r: rnd(0, 6), vr: rnd(-3, 3), f: 1, p: rnd(0, 6), w: rnd(4, 7), h: rnd(6, 10), c: hex(c[Math.floor(rnd(0, c.length))]), a: 1, l: 0, life: 9, gr: 60, m: 0 }); }
    bits = bits.filter(function (b) { b.l += dt; if (b.l < 0) return true; var e = Math.exp(-dt * (b.m === 0 || b.m === 2 ? 1.5 : .6)); b.vx *= e; b.vy = b.vy * e - b.gr * dt; b.x += b.vx * dt + (b.m === 0 ? Math.sin(b.l * 4 + b.p) * 22 * dt : 0); b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.vr * dt; b.f = b.m === 1 ? 1 : Math.cos(b.l * 6 + b.p); var u = b.l / b.life; if (b.grow) { b.w += b.grow * dt; b.h = b.w; } b.a = b.dust ? .55 * Math.sin(Math.min(1, u) * Math.PI) : b.fadeA ? b.fadeA * (1 - u) : Math.min(1, (1 - u) * 4); if (b.dust) b.h = b.w; return b.l < b.life && b.y > -560; });
  }

  /* ---------- Sound ---------- */
  var SND = null, NAMES = ['music', 'scratch', 'rope', 'lamp', 'catch', 'cheer', 'curtain', 'set', 'breath', 'puff', 'shimmer', 'pop', 'confetti', 'peg', 'seal', 'clap', 'pen'];
  function hear() { if (SND && hot()) SND.hear(); }
  function snd(n, v, rate, wait) { if (SND && !posed && !(n === 'clap' && RM && 0)) { SND.play(n, v, rate, wait); if (window.__log) window.__log.push([window.__pt, n, v, rate || 1, wait || 0]); played.push(n); if (played.length > 60) played.shift(); } } var played = [];
  function hearMusic(v) { mus = v; if (SND) SND.level('music', v, .5); if (window.__log) window.__log.push([window.__pt, 'music', v, 1, 0]); }

  /* ---------- Photos on the maker's side ---------- */
  var pics = [], packed = null, packing = false, sent = false, trouble = '', MAXP = 3, Store = window.PhotoStore, shut = '';
  var WHY = { full: 'Photo storage is full, so photos are switched off for a while. Everything else works.', day: 'Photos have reached today’s limit. Try again tomorrow, or send the card without them.', off: 'Photos are switched off right now. Everything else works.', slow: 'That was a lot at once. Wait a minute, then try again.', offline: 'No connection, so the photos are not stored yet.', big: 'These photos are too large to store.', human: 'The check for robots did not finish.', busy: 'The photo storage did not answer.' };
  function thumbs() {
    var box = $('pics'); box.textContent = ''; pics.forEach(function (p, i) { var d = document.createElement('div'), im = document.createElement('img'), b = document.createElement('button'); d.className = 'pic'; im.src = p.url; im.alt = 'Photo ' + (i + 1); b.type = 'button'; b.textContent = '×'; b.setAttribute('aria-label', 'Remove photo ' + (i + 1)); b.addEventListener('click', function () { URL.revokeObjectURL(p.url); pics.splice(i, 1); changed(); ($('btn-pics').disabled ? $('pics') : $('btn-pics')).focus(); }); d.appendChild(im); d.appendChild(b); box.appendChild(d); });
    $('btn-pics').disabled = pics.length >= MAXP || !!shut; $('btn-pics').textContent = pics.length ? pics.length >= MAXP ? 'Three is the most' : 'Add another photo' : 'Add up to 3 photos'; $('pic-ok').hidden = !pics.length; $('pic-none').hidden = !!pics.length;
  }
  /* A package that was never handed out is deleted when the photos change. One that may be in somebody's hands stays. */
  function forget() { if (packed && !sent) Store.del(packed.i, packed.code); else if (packed) { olds.push({ i: packed.i, code: packed.code, until: day(packed.t) }); older(); } packed = null; sent = false; trouble = ''; }
  /* Its delete code stays on the page: without it nobody could remove those photos early. */
  var olds = []; function day(t) { return new Date((t + 90) * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); }
  function older() { var box = $('kept-old'); box.textContent = ''; box.hidden = !olds.length; olds.forEach(function (o) { var p = document.createElement('p'), b = document.createElement('span'); b.className = 'code'; b.textContent = o.code; p.append('Your earlier link keeps its photos until ' + o.until + '. Its delete code: ', b); box.appendChild(p); }); }
  function changed() { forget(); imgs = pics.map(function (p) { return p.img; }); thumbs(); poke(); if (P.step() === 'send') pack(); }
  function poke() { $('controls').dispatchEvent(new Event('change')); kept(); }
  function pack() {
    if (packed || packing || !pics.length || !on('search') || !$('f-ok').checked) return; packing = true; trouble = ''; var mine = pics.slice(); poke();
    window.ActsPhoto.lock(mine.map(function (p) { return p.blob; })).then(function (r) { packing = false; if (mine.length !== pics.length || mine.some(function (p, i) { return p !== pics[i]; })) { Store.del(r.i, r.code); pack(); return; } packed = r; poke(); }, function (e) { packing = false; trouble = WHY[e.why] ? e.why : 'busy'; poke(); });
  }
  /* Under the link: until when the photos are kept, the delete code, or what went wrong. */
  var until = '', kd = ''; function kept() {
    var box = $('kept'), now = !pics.length || !on('search') ? '' : packed ? 'ok' + packed.i : trouble; if (now === kd) return; kd = now; box.hidden = !now; $('kept-ok').hidden = !packed; $('kept-bad').hidden = !!packed || !trouble; $('kept-sure').hidden = true; $('btn-del').hidden = false; $('kept-say').textContent = '';
    if (packed) { until = day(packed.t); $('kept-until').textContent = 'Your photos are stored, locked, until ' + until + '.'; $('kept-code').textContent = packed.code; } else if (trouble) $('kept-why').textContent = WHY[trouble];
  }
  function on(n) { var e = document.querySelector('input[name="acts"][value="' + n + '"]'); return !!e && e.checked; }
  function drop() { pics.forEach(function (p) { URL.revokeObjectURL(p.url); }); pics = []; }
  $('btn-try').addEventListener('click', pack);
  $('btn-plain').addEventListener('click', function () { drop(); changed(); $('btn-copy').focus(); });
  $('btn-code').addEventListener('click', function () { if (packed) L.copy(packed.code).then(function (ok) { $('kept-say').textContent = ok ? 'Delete code copied.' : 'Could not copy. Write the code down.'; }); });
  $('btn-del').addEventListener('click', function () { this.hidden = true; $('kept-sure').hidden = false; $('btn-yes').focus(); });
  $('btn-no').addEventListener('click', function () { $('kept-sure').hidden = true; $('btn-del').hidden = false; $('btn-del').focus(); });
  var ANSWER = { ok: 'Deleted. It can take a minute to reach everywhere.', code: 'That code does not fit this card.', none: 'There are no photos stored for this card any more.', offline: 'No connection. The photos are still stored. Try again.', slow: 'Too many tries. Wait a minute, then try again.', busy: 'The photo storage did not answer. Try again in a moment.' };
  $('btn-yes').addEventListener('click', function () {
    var p = packed, b = this; if (!p) return; b.disabled = true; Store.del(p.i, p.code).then(function (a) { b.disabled = false; if (a === 'ok' || a === 'none') { packed = null; sent = false; drop(); imgs = []; thumbs(); poke(); $('kept').hidden = false; $('kept-ok').hidden = $('kept-bad').hidden = true; kd = 'said'; $('kept-say').textContent = ANSWER[a] + ' Cards you already sent still open, without the photos.'; $('btn-copy').focus(); } else $('kept-say').textContent = ANSWER[a] || ANSWER.busy; });
  });
  /* Photos of a card sent earlier: the link stays on this page, only the card number and the code go out. */
  $('btn-old').addEventListener('click', function () {
    var say = $('old-say'), m = /#(?:.*&)?b=([\w-]+)/.exec($('f-old').value), id = '', b = this; try { id = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }))).p.i; } catch (e) { id = ''; }
    if (!IDS.test(id)) { say.textContent = 'Paste the whole link of a card with photos.'; $('f-old').focus(); return; } if (!$('f-code').value.trim()) { say.textContent = 'The delete code is missing. It was shown next to the link.'; $('f-code').focus(); return; }
    b.disabled = true; say.textContent = 'Deleting…'; Store.del(id, $('f-code').value).then(function (a) { b.disabled = false; say.textContent = ANSWER[a] || ANSWER.busy; if (a === 'ok' || a === 'none') { olds = olds.filter(function (o) { return o.i !== id; }); older(); } if (a === 'ok') { $('f-old').value = $('f-code').value = ''; if (packed && packed.i === id) { packed = null; drop(); changed(); } } });
  });
  ['f-old', 'f-code'].forEach(function (i) { ['input', 'change'].forEach(function (n) { $(i).addEventListener(n, function (e) { e.stopPropagation(); }); }); });
  $('old-pics').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.stopPropagation(); $('btn-old').click(); } });
  /* Is there room? Asked when the maker reaches the photos. */
  function room() { if (!window.ActsPhoto.can || !Store.on) return; Store.status().then(function (s) { shut = s.open || s.why === 'offline' || s.why === 'busy' ? '' : s.why; if (shut) $('pic-note').textContent = WHY[shut] || WHY.off; else if ($('pic-note').dataset.shut) $('pic-note').textContent = ''; $('pic-note').dataset.shut = shut; thumbs(); }); }
  if (!window.ActsPhoto.can || !Store.on) { shut = 'off'; $('btn-pics').disabled = true; $('pic-note').textContent = Store.on ? 'Photos need a newer browser. The rest of the card works.' : WHY.off; }
  $('btn-pics').addEventListener('click', function () { $('f-pics').click(); });
  $('f-pics').addEventListener('change', function (e) {
    e.stopPropagation(); var l = Array.prototype.slice.call(this.files || []), note = $('pic-note'), left = MAXP - pics.length, bad = 0, extra = l.length > left; this.value = ''; if (!l.length) return; note.textContent = 'Making them smaller…'; $('btn-pics').disabled = true;
    l.slice(0, left).reduce(function (p, f) { return p.then(function () { return window.ActsPhoto.shrink(f); }).then(function (r) { return new Promise(function (ok, no) { var u = URL.createObjectURL(r.blob), im = new Image(); im.onload = function () { pics.push({ blob: r.blob, img: im, url: u, w: r.w, h: r.h }); ok(); }; im.onerror = no; im.src = u; }); }).catch(function () { bad++; }); }, Promise.resolve()).then(function () {
      note.textContent = bad ? (bad > 1 ? bad + ' of those files are' : 'That file is') + ' not a photo this browser can open. Try a JPG or PNG.' : extra ? 'Three photos fit. The others were left out.' : ''; if (pics.length) { var c = document.querySelector('input[name="acts"][value="search"]'); if (!c.checked) c.checked = true; $('pic-box').hidden = false; look = 'search'; } changed();
    });
  });
  $('f-pics').addEventListener('input', function (e) { e.stopPropagation(); });
  document.addEventListener('fill:step', function (e) { if (e.detail.name === 'send') pack(); if (e.detail.name === 'surprises') room(); kept(); });
  $('btn-copy').addEventListener('click', function () { sent = true; }); $('btn-open').addEventListener('click', function () { sent = true; }); $('btn-share').addEventListener('click', function () { sent = true; }); document.addEventListener('copy', function (e) { if (e.target === $('link-out')) sent = true; }); $('link-out').addEventListener('contextmenu', function () { sent = true; });
  var look = 'cake', lookAt = 0; Array.prototype.forEach.call(document.querySelectorAll('input[name="acts"]'), function (e) { e.addEventListener('change', function () { if (e.checked) look = e.value; else if (look === e.value) look = ''; if (e.value === 'search') $('pic-box').hidden = !e.checked; }); });

  /* ---------- The other side: report a card with photos ---------- */
  function ask(on) { $('report').hidden = !on; $('end').inert = on; if (on) { $('report-say').textContent = 'Report the photos in this card? They will be hidden from everyone. We only get the card’s number and cannot see the photos.'; $('btn-send-report').hidden = false; $('btn-send-report').disabled = false; $('btn-no-report').textContent = 'Cancel'; $('btn-no-report').focus(); } else $('btn-report').hidden ? $('btn-again').focus() : $('btn-report').focus(); }
  $('btn-report').addEventListener('click', function () { ask(true); }); $('btn-no-report').addEventListener('click', function () { ask(false); });
  $('report').addEventListener('keydown', function (e) { if (e.key === 'Escape') ask(false); });
  $('btn-send-report').addEventListener('click', function () {
    var b = this; if (!S || !S.p) return; b.disabled = true; Store.report(S.p.i).then(function (a) { b.disabled = false; if (a === 'ok' || a === 'none') { hidden = true; imgs = []; $('btn-report').hidden = true; b.hidden = true; $('btn-no-report').textContent = 'Close'; $('report-say').textContent = a === 'ok' ? 'Thank you. The photos are hidden now. If there is something we should know, write to us on the ' : 'These photos are already gone.'; if (a === 'ok') { var w = document.createElement('a'); w.href = '../contact/'; w.textContent = 'Contact page'; $('report-say').append(w, '.'); } } else $('report-say').textContent = a === 'slow' ? 'Too many tries. Wait a minute, then try again.' : 'That did not go through. Check your connection and try again.'; $('btn-no-report').focus(); });
  });

  /* ---------- The form, the link, opening a link ---------- */
  var sig = ''; function theme(id) { if (TH.id === id) return; TH = window.ActsTheme(id); got = {}; asked = {}; lamp = null; wide = false; paintFloor(); }
  var IDS = /^[0-9a-f]{32}$/, KEY = /^[\w-]{43}$/;
  P = window.SurprisePlay({
    key: 'b', first: 'names', share: ['A ticket for you', 'Row 1, seat 1. The curtain is still down.'],
    title: function (s) { return (s.to ? s.to + ', your' : 'Your') + ' seat is ready'; },
    read: function (v) { return { to: v('f-to'), f: v('f-from'), m: v('f-m'), s: ORDER.filter(on).map(function (n) { return CODE[n]; }).join(''), p: on('search') && packed ? { k: packed.k, i: packed.i, t: packed.t } : null, c: document.body.dataset.kind || 'birthday' }; },
    normalize: function (d) {
      var s = String(d.s || ''), p = d.p && typeof d.p === 'object' && typeof d.p.k === 'string' && typeof d.p.i === 'string' && KEY.test(d.p.k) && IDS.test(d.p.i) ? { k: d.p.k, i: d.p.i, t: Math.max(0, Math.min(99999, Math.floor(+d.p.t) || 0)) } : null, m = String(d.m == null ? '' : d.m).split(/\r?\n/).map(function (x) { return L.clean(x, MAX.m); }).join('\n').trim().slice(0, MAX.m).replace(/[\uD800-\uDBFF]$/, '');
      return { to: P.text(d.to, MAX.n), f: P.text(d.f, MAX.n), m: m, s: ORDER.filter(function (n) { return s.indexOf(CODE[n]) >= 0; }), p: p, c: Object.prototype.hasOwnProperty.call(window.ActsThemes, d.c) ? d.c : 'birthday' };
    },
    pack: function (s) { var o = { m: s.m, s: s.s.map(function (n) { return CODE[n]; }).join('') }; ['to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.p && s.s.indexOf('search') >= 0) o.p = s.p; if (s.c !== 'birthday') o.c = s.c; return o; },
    missing: function (s) {
      if (!s.s.length) return ['surprises', 'Keep at least one surprise']; if (!s.m) return ['letter', 'Write the letter first']; if (P && !P.isRecipient && pics.length && s.s.indexOf('search') >= 0 && !s.p && document.body.dataset.step) return ['surprises', !$('f-ok').checked ? 'Tick the box under your photos' : trouble ? 'Your photos are not stored yet' : 'Storing your photos…']; return null;
    },
    show: shown = function (s, st) {
      if (trying) Y.stop(); S = s; theme(s.c); boot(); $('btn-report').hidden = !(P.isRecipient && s.p && s.s.indexOf('search') >= 0) || hidden; if (P.isRecipient) { lost = ''; settled = !s.p || s.s.indexOf('search') < 0; if (settled) imgs = []; else if (pics.length && packed && packed.k === s.p.k) { imgs = pics.map(function (p) { return p.img; }); settled = true; } else { imgs = []; var mine = s; window.ActsPhoto.open(s.p).then(function (l) { if (S !== mine || settled) return; imgs = l.imgs; lost = l.why; settled = true; if (!imgs.length) gone = lost; }); } sig = ''; restart(); return; }
      imgs = pics.map(function (p) { return p.img; }); settled = true; var n = st === 'surprises' ? (s.s.indexOf(look) >= 0 ? look : s.s[s.s.length - 1] || 'letter') : st === 'names' ? 'ticket' : st, key = [n, st === 'send' ? JSON.stringify(s) : '', pics.length, s.c].join('|');
      if (key !== sig || (n === 'send' && !act && !ready)) { sig = key; if (n === 'send') restart(); else pose(n); return; }
      paintSign(starring); if (n === 'letter') paintLetter(); if (n === 'ticket') paintTicket();
    }
  });
  function boot() { if (G) return; G = location.protocol === 'file:' ? null : window.ActsGL(cv); /* a page opened from a folder may not use pictures in 3D */ if (!G) { stage.classList.add('is-flat'); G = window.ActsFlat(cv); } if (!lamp) light('ticket', 9); paintFloor(); size(); }
  /* envelope parts are cut from the two envelope pictures once they are here */
  function cut() {
    if (!got.envelope || !got.flap || cut.of === got.envelope) return; cut.of = got.envelope; var e = got.envelope, w = e.naturalWidth || e.width, h = e.naturalHeight || e.height, c = sheet(w, h * .562), g = c.getContext('2d'), b = c.height; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .42, b * .43); g.quadraticCurveTo(w * .5, b * .49, w * .58, b * .43); g.lineTo(w, 0); g.lineTo(w, b); g.lineTo(0, b); g.fill(); g.globalCompositeOperation = 'source-in'; g.drawImage(e, 0, h * .438, w, h * .562, 0, 0, w, b); put('pocket', c);
    var f = got.flap, fw = f.naturalWidth || f.width, fh = f.naturalHeight || f.height; c = sheet(fw, fh * .66); g = c.getContext('2d'); g.beginPath(); g.moveTo(0, 0); g.lineTo(fw * .455, c.height * .975); g.quadraticCurveTo(fw * .5, c.height * 1.02, fw * .545, c.height * .975); g.lineTo(fw, 0); g.fill(); g.globalCompositeOperation = 'source-in'; g.drawImage(f, 0, 0, fw, fh * .66, 0, 0, fw, c.height); put('flapcut', c);
  }
  var need0 = need; need = function (l, go) { need0(l, function () { cut(); go(); }); };
  hands(); SND = window.PlaySound(P, { music: [.2, 45.501, .34, false], pen: [.15, 6.15, .42, false] }, NAMES);
  $('btn-again').addEventListener('click', function () { hearMusic(.6); });
  /* Trying it out: the rope, the cake and the full house, with the maker's own name on the sign. No photos and no letter. */
  if (Y) {
    document.addEventListener('try:start', function () { trying = true; imgs = []; sig = ''; hear(); restart(); });
    document.addEventListener('try:stop', function () { trying = false; hold = null; hearMusic(0); sig = ''; if (!P.isRecipient) shown(P.state, P.step()); });
  }
  P.start(); if (document.fonts) { Promise.all([document.fonts.load('400 40px "Acts Sign"'), document.fonts.load('400 40px "Acts Letter"'), document.fonts.load('400 40px "Acts Hand"').catch(function () {}), new Promise(function (ok) { var e = document.createElement('script'); e.src = 'hand.js'; e.onload = e.onerror = ok; document.head.appendChild(e); })]).then(function () { paintSign(starring); if (act === 'ticket') { paintTicket(); if (foil && !rubbed && !posed) paintFoil(); } if (act === 'letter' && !A.pen) paintLetter(toWrite()); }, function () {}); }
  requestAnimationFrame(tick);
  window.__acts = { get trying() { return trying; }, get act() { return act; }, get busy() { return busy; }, get ready() { return ready; }, get over() { return over; }, get flat() { return !!G && G.flat; }, get plain() { return plainArt; }, get play() { return play.slice(); }, get gone() { return !!gone; }, get why() { return gone; }, get rubbed() { return cells ? rubbed / cells.length : 0; }, get pull() { return A.pull; }, get lit() { return A.can ? A.left : null; }, get got() { return A.got; }, get left() { return A.it ? A.left : null; }, get front() { return A.front; }, get photos() { return imgs.length; }, get px() { return [cv.width, cv.height, Q]; }, get drawn() { return drawn; }, get sounds() { return SND.names; }, played: played, get packed() { return packed; }, get pics() { return pics.map(function (p) { return [p.w, p.h, p.blob.size]; }); }, blob: function (i) { return pics[i].blob; }, get theme() { return TH.id; }, get pen() { return pen; }, get writing() { return !!A.pen; }, lose: function () { crawl = 99; },
    /* where things are on the screen, for the tests and the demo film */
    foil: function (u, v) { var b = ticketBox(), x = b.fx + (u - .5) * b.fw, y = b.fy + (.5 - v) * b.fh, c = Math.cos(b.r), s = Math.sin(b.r); return toScr(b.x + x * c - y * s, b.y + x * s + y * c, b.z).slice(0, 2); }, get hidden() { return A.it ? A.it.filter(function (p) { return !p.st; }).map(function (p) { return toScr(p.x, p.y, p.z).slice(0, 2); }) : []; }, get spot() { return [spot.x * W, spot.y * H, spotR()]; }, get air() { return A.air ? A.air.filter(function (f) { return !f.g && f.u < .95; }).map(function (f) { var p = flight(f); return toScr(p[0], p[1], p[2]).slice(0, 2).concat(f.u, toScr(f.x1, 0, A.b.z)[0]); }) : []; } };
})();
