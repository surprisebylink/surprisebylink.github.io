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

/* Photos in the box: up to three. The maker picks them, the box hands them over, and they hang under the words at the end.
   Making them small and locking them is in acts-photo.js, talking to the service is in acts-store.js. Used by both versions of the page. */
window.RibbonPhotos = function (o) {
  'use strict';
  var L = window.SurpriseLink, Store = window.PhotoStore, Photo = window.ActsPhoto, $ = function (id) { return document.getElementById(id); }, P = null, S = null, MAXP = 3;
  var pics = [], packed = null, packing = false, sent = false, trouble = '', shut = '', olds = [], kd = '', imgs = [], settled = true, why = '', gone = {}, late = false, me = {};
  var WHY = { full: 'Photo storage is full, so photos are switched off for a while. Everything else works.', day: 'Photos have reached today’s limit. Try again tomorrow, or send the box without them.', off: 'Photos are switched off right now. Everything else works.', slow: 'That was a lot at once. Wait a minute, then try again.', offline: 'No connection, so the photos are not stored yet.', big: 'These photos are too large to store.', human: 'The check for robots did not finish.', busy: 'The photo storage did not answer.' };
  var ANSWER = { ok: 'Deleted. It can take a minute to reach everywhere.', code: 'That code does not fit this box.', none: 'There are no photos stored for this box any more.', offline: 'No connection. The photos are still stored. Try again.', slow: 'Too many tries. Wait a minute, then try again.', busy: 'The photo storage did not answer. Try again in a moment.' };
  var GONE = { expired: 'The photos in this box have expired.', gone: 'The photos in this box are no longer available.', lost: 'The photos could not be loaded.' }, IDS = /^[0-9a-f]{32}$/, KEY = /^[\w-]{43}$/;
  function el(t, c, s) { var e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; }
  function day(t) { return new Date((t + 90) * 864e5).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }); }

  /* ---------- The maker's side ---------- */
  function thumbs() {
    var box = $('pics'); box.textContent = ''; pics.forEach(function (p, i) { var d = el('div', 'pic'), im = new Image(), b = el('button', '', '×'); im.src = p.url; im.alt = 'Photo ' + (i + 1); b.type = 'button'; b.setAttribute('aria-label', 'Remove photo ' + (i + 1)); b.addEventListener('click', function () { URL.revokeObjectURL(p.url); pics.splice(i, 1); changed(); $('btn-pics').focus(); }); d.append(im, b); box.append(d); });
    $('btn-pics').disabled = pics.length >= MAXP || !!shut; $('btn-pics').textContent = pics.length ? pics.length >= MAXP ? 'Three is the most' : 'Add another photo' : 'Add up to 3 photos'; $('pic-ok').hidden = !pics.length;
  }
  function agreed() { return $('f-ok').checked; }
  /* A package that was never handed out is deleted when the photos change. One that may be in somebody's hands stays, and its delete code too. */
  function forget() { if (packed && !sent) Store.del(packed.i, packed.code); else if (packed) { olds.push({ i: packed.i, code: packed.code, until: day(packed.t) }); older(); } packed = null; sent = false; trouble = ''; }
  function older() { var box = $('kept-old'); box.textContent = ''; box.hidden = !olds.length; olds.forEach(function (q) { var p = el('p'); p.append('Your earlier link keeps its photos until ' + q.until + '. Its delete code: ', el('span', 'code', q.code)); box.append(p); }); }
  function poke() { $('controls').dispatchEvent(new Event('change')); kept(); }
  function changed(fresh) { forget(); imgs = pics.map(function (p) { return p.img; }); thumbs(); poke(); o.pictures(imgs, !!fresh); if (P.step() === 'send') pack(); }
  function pack() {
    if (packed || packing || !pics.length || !agreed()) return; packing = true; trouble = ''; var mine = pics.slice(); poke();
    Photo.lock(mine.map(function (p) { return p.blob; })).then(function (r) { packing = false; if (!agreed()) { Store.del(r.i, r.code); poke(); return; } if (mine.length !== pics.length || mine.some(function (p, i) { return p !== pics[i]; })) { Store.del(r.i, r.code); pack(); return; } packed = r; poke(); }, function (e) { packing = false; trouble = WHY[e.why] ? e.why : 'busy'; poke(); });
  }
  function kept() { // under the link: until when, the delete code, or what went wrong
    var box = $('kept'), now = !pics.length ? '' : packed ? 'ok' + packed.i : trouble; if (now === kd) return; kd = now; box.hidden = !now; $('kept-ok').hidden = !packed; $('kept-bad').hidden = !!packed || !trouble; $('kept-sure').hidden = true; $('btn-del').hidden = false; $('kept-say').textContent = '';
    if (packed) { $('kept-until').textContent = 'Your photos are stored, locked, until ' + day(packed.t) + '.'; $('kept-code').textContent = packed.code; } else if (trouble) $('kept-why').textContent = WHY[trouble];
  }
  function drop() { pics.forEach(function (p) { URL.revokeObjectURL(p.url); }); pics = []; }
  function room() { if (!Photo.can || !Store.on) return; Store.status().then(function (s) { shut = s.open || s.why === 'offline' || s.why === 'busy' ? '' : s.why; var n = $('pic-note'); if (shut) n.textContent = WHY[shut] || WHY.off; else if (n.dataset.shut) n.textContent = ''; n.dataset.shut = shut; thumbs(); }); }
  if (!Photo.can || !Store.on) { shut = 'off'; $('btn-pics').disabled = true; $('pic-note').textContent = Store.on ? 'Photos need a newer browser. The rest of the box works.' : WHY.off; }
  $('btn-pics').addEventListener('click', function () { $('f-pics').click(); });
  $('f-pics').addEventListener('input', function (e) { e.stopPropagation(); });
  $('f-pics').addEventListener('change', function (e) {
    e.stopPropagation(); var l = Array.prototype.slice.call(this.files || []), note = $('pic-note'), left = MAXP - pics.length, bad = 0, extra = l.length > left, had = pics.length; this.value = ''; if (!l.length) return; note.textContent = 'Making them smaller…'; $('btn-pics').disabled = true;
    l.slice(0, left).reduce(function (p, f) { return p.then(function () { return Photo.shrink(f); }).then(function (r) { return new Promise(function (ok, no) { var u = URL.createObjectURL(r.blob), im = new Image(); im.onload = function () { pics.push({ blob: r.blob, img: im, url: u, w: r.w, h: r.h }); ok(); }; im.onerror = no; im.src = u; }); }).catch(function () { bad++; }); }, Promise.resolve()).then(function () {
      note.textContent = bad ? (bad > 1 ? bad + ' of those files are' : 'That file is') + ' not a photo this browser can open. Try a JPG or PNG.' : extra ? 'Three photos fit. The others were left out.' : ''; if (pics.length > had) changed(true); else thumbs();
    });
  });
  /* Taking the tick away takes the photos back: the link goes, and so does a package nobody was given. */
  $('f-ok').addEventListener('change', function () { if (!agreed()) { if (packed) { forget(); poke(); } } else if (P.step() === 'send') pack(); });
  document.addEventListener('fill:step', function (e) { if (e.detail.name === 'send') pack(); if (e.detail.name === 'box') room(); kept(); });
  ['btn-copy', 'btn-open', 'btn-share'].forEach(function (i) { $(i).addEventListener('click', function () { sent = true; }); });
  /* A long press or a right click can copy a link too, and Safari does not say so: touching one counts as handing it out. */
  ['link-out', 'btn-open'].forEach(function (i) { ['pointerdown', 'contextmenu'].forEach(function (n) { $(i).addEventListener(n, function () { sent = true; }); }); }); document.addEventListener('copy', function (e) { if (e.target === $('link-out')) sent = true; });
  $('btn-try').addEventListener('click', pack); $('btn-plain').addEventListener('click', function () { drop(); changed(); $('btn-copy').focus(); });
  $('btn-code').addEventListener('click', function () { if (packed) L.copy(packed.code).then(function (ok) { $('kept-say').textContent = ok ? 'Delete code copied.' : 'Could not copy. Write the code down.'; }); });
  $('btn-del').addEventListener('click', function () { this.hidden = true; $('kept-sure').hidden = false; $('btn-yes').focus(); }); $('btn-no').addEventListener('click', function () { $('kept-sure').hidden = true; $('btn-del').hidden = false; $('btn-del').focus(); });
  $('btn-yes').addEventListener('click', function () { var p = packed, b = this; if (!p) return; b.disabled = true; Store.del(p.i, p.code).then(function (a) { b.disabled = false; if (a === 'ok' || a === 'none') { packed = null; sent = false; drop(); changed(); $('kept').hidden = false; $('kept-ok').hidden = $('kept-bad').hidden = true; kd = 'said'; $('kept-say').textContent = ANSWER[a] + ' Boxes you already sent still open, without the photos.'; $('btn-copy').focus(); } else $('kept-say').textContent = ANSWER[a] || ANSWER.busy; }); });
  /* Photos of a box sent earlier: the link stays on this page, only the box number and the code go out. */
  $('btn-old').addEventListener('click', function () {
    var say = $('old-say'), m = /#(?:.*&)?[rbo]=([\w-]+)/.exec($('f-old').value), id = '', b = this; try { id = L.decode(m[1]).p.i; } catch (e) { id = ''; } if (!IDS.test(id)) { say.textContent = 'Paste the whole link of a box with photos.'; $('f-old').focus(); return; } if (!$('f-code').value.trim()) { say.textContent = 'The delete code is missing. It was shown next to the link.'; $('f-code').focus(); return; }
    b.disabled = true; say.textContent = 'Deleting…'; Store.del(id, $('f-code').value).then(function (a) { b.disabled = false; say.textContent = ANSWER[a] || ANSWER.busy; if (a === 'ok' || a === 'none') { olds = olds.filter(function (q) { return q.i !== id; }); older(); } if (a === 'ok') { $('f-old').value = $('f-code').value = ''; if (packed && packed.i === id) { packed = null; drop(); changed(); } } });
  });
  ['f-old', 'f-code'].forEach(function (i) { ['input', 'change'].forEach(function (n) { $(i).addEventListener(n, function (e) { e.stopPropagation(); }); }); });
  $('old-pics').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); e.stopPropagation(); $('btn-old').click(); } });

  /* ---------- The other side: the prints under the words, one at a time when touched, and a way to report them ---------- */
  function prints(on) {
    late = !!on; var box = $('prints'), note = $('card'); $('big').hidden = true; if (note.classList.contains('is-bare')) { note.classList.remove('is-bare'); note.hidden = !$('c-text').textContent; } if (!on || !imgs.length) { box.hidden = true; box.textContent = ''; return; } if (note.hidden) { note.classList.add('is-bare'); note.hidden = false; }
    box.textContent = ''; box.dataset.n = imgs.length; imgs.forEach(function (im, i) { var b = el('button', 'print'), c = new Image(); b.type = 'button'; b.style.setProperty('--i', i); b.setAttribute('aria-label', 'Look at photo ' + (i + 1)); c.src = im.src; c.alt = ''; b.append(c); b.addEventListener('click', function () { look(i); }); box.append(b); }); box.hidden = false;
  }
  function look(i) { var c = new Image(), b = $('big'); c.src = imgs[i].src; c.alt = 'Photo ' + (i + 1); b.textContent = ''; b.append(c); b.dataset.i = i; b.hidden = false; b.focus({ preventScroll: true }); }
  function shutBig() { var b = $('big'), k = $('prints').children[+b.dataset.i]; b.hidden = true; if (k) k.focus({ preventScroll: true }); }
  $('big').addEventListener('click', shutBig); $('big').addEventListener('keydown', function (e) { if (e.key === 'Escape') shutBig(); });
  function ask(on) { $('report').hidden = !on; $('end').inert = $('prints').inert = on; if (on) { $('report-say').textContent = 'Report the photos in this box? They will be hidden from everyone. We only get the box’s number and cannot see the photos.'; $('btn-send-report').hidden = false; $('btn-send-report').disabled = false; $('btn-no-report').textContent = 'Cancel'; $('btn-no-report').focus(); } else ($('btn-report').hidden ? $('btn-again') : $('btn-report')).focus(); }
  $('btn-report').addEventListener('click', function () { ask(true); }); $('btn-no-report').addEventListener('click', function () { ask(false); }); $('report').addEventListener('keydown', function (e) { if (e.key === 'Escape') ask(false); });
  $('btn-send-report').addEventListener('click', function () {
    var b = this; if (!S || !S.p) return; b.disabled = true; Store.report(S.p.i).then(function (a) { b.disabled = false; if (a === 'ok' || a === 'none') { gone[S.p.i] = 1; imgs = []; why = 'gone'; prints(false); o.pictures(imgs, false); $('btn-report').hidden = true; b.hidden = true; $('btn-no-report').textContent = 'Close'; $('report-say').textContent = a === 'ok' ? 'Thank you. The photos are hidden now. If there is something we should know, write to us on the ' : 'These photos are already gone.'; if (a === 'ok') { var w = el('a', '', 'Contact page'); w.href = '../contact/'; $('report-say').append(w, '.'); } } else $('report-say').textContent = a === 'slow' ? 'Too many tries. Wait a minute, then try again.' : 'That did not go through. Check your connection and try again.'; $('btn-no-report').focus(); });
  });

  /* The page may have to start again by itself. The delete codes of photos that are stored go with it, or nobody could delete them early. */
  me.codes = function () { return olds.concat(packed ? [{ i: packed.i, code: packed.code, until: day(packed.t) }] : []); };
  if (Array.isArray(window.RibbonCodes)) { olds = window.RibbonCodes.filter(function (q) { return q && IDS.test(q.i) && typeof q.code === 'string' && typeof q.until === 'string'; }); older(); }
  me.use = function (play) { P = play; thumbs(); };
  me.read = function () { return packed ? { k: packed.k, i: packed.i, t: packed.t } : null; };
  me.clean = function (p) { return p && typeof p === 'object' && KEY.test(p.k) && IDS.test(p.i) ? { k: p.k, i: p.i, t: Math.max(0, Math.floor(+p.t) || 0) } : null; };
  me.missing = function (s) { return P && !P.isRecipient && pics.length && !s.p && document.body.dataset.step ? ['box', !$('f-ok').checked ? 'Tick the box under your photos' : trouble ? 'Your photos are not stored yet' : 'Storing your photos…'] : null; };
  me.show = function (s) { // a box is shown, on either side
    var hidden = !!(s.p && gone[s.p.i]); S = s; prints(false); $('report').hidden = true; $('end').inert = $('prints').inert = false; $('btn-report').hidden = !(P.isRecipient && s.p) || hidden;
    if (!P.isRecipient) { me.of = null; settled = true; why = ''; imgs = pics.map(function (p) { return p.img; }); o.pictures(imgs, false); return; }
    if (settled && s.p && me.of === s.p.i && imgs.length) { o.pictures(imgs, false); return; } // played again
    me.of = s.p && s.p.i; imgs = []; why = hidden && s.p ? 'gone' : ''; settled = !s.p || hidden; if (!settled && packed && packed.k === s.p.k) { imgs = pics.map(function (p) { return p.img; }); settled = true; } o.pictures(imgs, false); if (settled) return;
    Photo.open(s.p).then(function (l) { if (S !== s) return; imgs = gone[s.p.i] ? [] : l.imgs; why = imgs.length ? '' : l.why || 'gone'; settled = true; if (!imgs.length) $('btn-report').hidden = true; o.pictures(imgs, false); if (late && imgs.length) prints(true); }); // the words may be up already
  };
  me.prints = prints; Object.defineProperties(me, { settled: { get: function () { return settled; } }, why: { get: function () { return why && GONE[why]; } }, count: { get: function () { return imgs.length; } }, imgs: { get: function () { return imgs; } }, packed: { get: function () { return packed; } }, pics: { get: function () { return pics.map(function (p) { return [p.w, p.h, p.blob.size]; }); } }, blob: { value: function (i) { return pics[i].blob; } } });
  return me;
};

/* A gift box with a bow. Pull it loose, follow the ribbon through a snowy forest to a lit cabin, and look up: it writes the words.
   The picture is drawn live by journey3d.min.js. If the phone cannot do that, or asks for less motion, flat.js shows the quieter version.
   The joined-up alphabet was drawn for this page. The words come from the link after "#r=" and are not uploaded.
   Photos are the exception: ribbon-photos.js locks them first, and the key stays in the link. */
(function () {
  'use strict';
  var body = document.body, art = document.getElementById('art'), Ph = null;
  function script(src, ok, no) { var e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.body.appendChild(e); }
  /* Somebody opened a present: show that at once, while the picture is still on its way. */
  var gift = window.SurpriseLink.read('r'), KEEP = 'ribbon-kept', LOST = 'ribbon-lost', kept = null, lost = 0;
  if (gift && typeof gift.m === 'string' && gift.m.trim()) { body.classList.add('is-recipient', 'is-late'); document.getElementById('say').textContent = 'One moment.'; document.getElementById('stage').style.setProperty('--say', '#33202a'); }
  /* If the phone drops the picture, the page is loaded again once, and after that in the quieter version. It carries on where it was. */
  try { lost = +sessionStorage.getItem(LOST) || 0; kept = JSON.parse(sessionStorage.getItem(KEEP)); sessionStorage.removeItem(KEEP); } catch (e) { kept = null; }
  if (kept && kept.hash !== location.hash) kept = null;
  if (kept && kept.form) Object.keys(kept.form).forEach(function (k) { var e = document.getElementById(k) || document.querySelector('input[name="' + k + '"][value="' + kept.form[k] + '"]'); if (!e) return; if (e.type === 'radio') e.checked = true; else e.value = kept.form[k]; });
  window.RibbonAtEnd = !!(kept && kept.end); window.RibbonCodes = kept && kept.codes; if (kept && kept.pics && !body.classList.contains('is-recipient')) document.getElementById('pic-note').textContent = 'The picture had to start again. Please add your photos once more.';
  function dropped(end) {
    var form = {}; if (!body.classList.contains('is-recipient')) document.querySelectorAll('#controls input, #controls textarea').forEach(function (e) { if (e.type === 'radio') { if (e.checked) form[e.name] = e.value; } else if (e.id) form[e.id] = e.value; });
    try { sessionStorage.setItem(LOST, lost + 1); sessionStorage.setItem(KEEP, JSON.stringify({ hash: location.hash, end: end, form: form, pics: Ph ? Ph.pics.length : 0, codes: Ph ? Ph.codes() : [] })); } catch (e) { return; }
    location.reload();
  }
  /* The quieter version has no try-out: its pictures are the whole of it. */
  function flat() { var w = document.getElementById('wait'); if (w) w.hidden = true; body.classList.add('no-try'); if (window.SurpriseTry) window.SurpriseTry.stop(); body.classList.add('is-simple'); script('flat.js?v=2'); }
  function able() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { return false; } }
  if (window.Motion.reduce || lost > 1 || !able() || /[?&]flat\b/.test(location.search)) return flat();
  script('journey3d.min.js?v=2', function () { try { play(); } catch (e) { if (window.console) console.warn(e); if (!window.__play) flat(); } }, flat);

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
    var stage = 'tied', at = 0, pull = 0, grab = null, held = false, sway = 0, swayTo = 0, speed = .6, rub = 0, clock = 0, last = 0, W = 0, H = 0, D = 0, built = '', lines = [], byKey = false, timers = [], heldFor = 0, slow = 0, frames = 0, words = null, ph = 0, grown = 0, sad = 0, T1 = window.SurpriseTry, trying = false, tune = false, melting = false, seen = 0;
    var probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), CACHE = {};
    function later(ms, f) { timers.push(setTimeout(f, ms)); }
    function rec() { return P.isRecipient || trying; }
    /* The still picture lies on top until the real one is there, then it melts into it. */
    function melt() { var w = $('wait'); if (!w || w.hidden || melting) return; melting = true; if (P.reduce) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }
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
      var few = Ph.count && P.isRecipient && H < 700 ? (H < 600 ? .28 : .33) : .37, key = [P.state.m, W, H, rec(), few].join('|'); if (key === built) return; built = key;
      var wide = W / H > 1.15, top = rec() ? (wide ? trying ? Math.max(H * .09, 66) : H * .09 : 104) : (wide ? 40 : 54), area = wide ? [W * .16, top, W * .68, H * .44] : [16, top, W - 32, H * few], list = plain(P.state.m || 'your words').split(' ').filter(function (w) { return w; }), best = null;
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
    function ink() { view.style.setProperty('--say', at < T.forest - .2 && at !== T.end ? '#33202a' : '#fff'); }
    function untie() { if (stage !== 'tied') return; stage = 'go'; at = Math.max(at, .01); grab = null; pull = 1; P.say(''); help(''); body.classList.add('is-late'); S.play('fly', .9); }
    function offer() { if (stage === 'tied' && !grab) help('Pull the ribbon'); }
    function finish() {
      stage = 'done'; at = T.end; $('plain').textContent = P.state.m; S.duck(1.2); S.play('open', .75);
      later(700, function () { card(P.state.n || (P.state.f && 'From ' + P.state.f), P.state.n && P.state.f); if (trying) { later(900, function () { if (trying) T1.done(true); }); return; } Ph.prints(true); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } });
    }
    /* The open box waits here for the photos: until they have arrived, until they have been seen, or long enough to say that they are gone. */
    function show() { return Ph.count ? J.showing(Ph.count) : 0; }
    function next() { if (stage === 'go' && at === T.hold && Ph.count && ph < show() - 1.2) { ph = Math.min(show() - 1.2, (Math.floor((ph - .12) / J.STEP) + 1) * J.STEP + .12); S.play('open', .3); } }
    function waiting(dt) {
      if (trying) { ph = 1e3; return false; } // the try-out leaves the photos in the box
      if (at < T.hold || ph >= 1e3) return false; if (at > T.hold + .3) { ph += 1e3; return false; } at = T.hold; grown += dt; if (!Ph.settled) { if (grown > 1) P.say('One moment.'); return true; }
      if (Ph.count) { var i = Math.floor((ph + dt - .12) / J.STEP); if (i < Ph.count && i !== Math.floor((ph - .12) / J.STEP)) S.play('fly', .45); ph += dt; P.say(Ph.count > 1 && ph > 1 && ph < (Ph.count - 1) * J.STEP ? 'Tap for the next one.' : ''); if (ph < show()) return true; }
      else if (Ph.why && (sad += dt) < 3.2) { P.say(Ph.why); return true; }
      ph += 1e3; P.say(''); return false; // 1000 and up: the show is over, the prints fly off
    }
    $('help').addEventListener('click', function (e) { byKey = e.detail === 0; S.hear(); if (stage === 'go') { at = Math.max(at, T.write - .5); ph = Math.max(ph, 1e3); help(''); } else untie(); });

    Ph = window.RibbonPhotos({ pictures: function (l, fresh) {
      J.photos(l); if (stage === 'shown') { at = l.length ? T.hold : 0; grown = 3; ph = l.length ? fresh ? .13 + (l.length - 1) * J.STEP : show() : 0; card(l.length ? '' : P.state.n || (P.state.f && 'From ' + P.state.f), P.state.n && P.state.f); }
    } });
    P = window.SurprisePlay({
      key: 'r', first: 'words', share: ['There is a box for you', 'I wrapped something for you. Pull the ribbon.'],
      title: function () { return 'There is a box for you'; },
      read: function (v, r) { return { m: v('f-m'), n: v('f-note'), to: v('f-to'), f: v('f-from'), c: r('silk'), p: Ph.read() }; },
      normalize: function (d) { return { m: P.text(d.m, 28), n: P.text(d.n, 120), to: P.text(d.to, 20), f: P.text(d.f, 24), c: COLORS.indexOf(d.c) >= 0 ? d.c : 'red', p: Ph.clean(d.p) }; },
      pack: function (s) { var o = { m: s.m }; ['n', 'to', 'f', 'p'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'red') o.c = s.c; return o; },
      missing: function (s) { var x = s.m && odd(s.m); return !s.m ? ['words', 'Write the words for the ribbon'] : x ? ['words', 'The ribbon cannot write \u201c' + x + '\u201d yet'] : Ph.missing(s); },
      show: function (s, step) { if (trying) T1.stop(); setUp(s, step); }
    });
    function setUp(s, step) {
        timers.forEach(clearTimeout); timers = []; body.classList.remove('is-late'); $('plain').textContent = ''; grab = null; held = false; pull = 0; heldFor = 0; speed = .6; sway = swayTo = 0; ph = grown = sad = 0; stage = '';
        if (odd(s.m)) s = P.state = Object.assign({}, s, { m: Array.from(plain(s.m)).filter(function (c) { return c === ' ' || ABC[c]; }).join('').trim() });
        var look = s.c + '|' + s.to; if (look !== words) { words = look; J.set({ c: s.c, to: s.to }); }
        if (step) { stage = step === 'box' ? 'shown' : 'done'; at = step === 'box' ? 0 : T.end; P.say(''); help(''); card(step === 'box' ? s.n || (s.f && 'From ' + s.f) : '', s.n && s.f); Ph.show(s); if (stage === 'done') Ph.prints(true); ink(); return; }
        if (!trying) Ph.show(s);
        stage = 'tied'; at = 0; told = ''; card(''); P.say(s.to ? s.to + ', pull the ribbon.' : 'Pull the ribbon.'); help('Pull the ribbon', true); ink(); if (trying) help('Pull the ribbon'); later(3000, offer);
    }
    /* Try it first: the whole ride, only quicker. */
    function tryOut() { trying = true; tune = false; S.hear(); Ph.prints(false); setUp(P.state, null); }
    if (T1) {
      document.addEventListener('try:start', tryOut);
      document.addEventListener('try:stop', function () { trying = false; S.level('music', 0, .12); S.level('slide', 0, .05); if (!P.isRecipient) setUp(P.state, P.step()); });
    }
    Ph.use(P); S = window.PlaySound(P, { music: [.15, 20.78, .34, 1], slide: [.15, .87, .5] }, ['slide', 'fly', 'open', 'music']);

    function spot(e) { var r = art.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    art.addEventListener('pointerdown', function (e) { if (!rec()) return; S.hear(); byKey = false; var p = spot(e); try { art.setPointerCapture(e.pointerId); } catch (x) {} if (stage === 'tied') { grab = p; if (!trying) help(''); } else if (stage === 'go') { next(); held = true; grab = p; } });
    art.addEventListener('pointermove', function (e) {
      if (!grab) return; var p = spot(e), d = Math.hypot(p[0] - grab[0], p[1] - grab[1]);
      if (stage === 'tied') { var k = Math.min(1, d / Math.min(150, W * .36)); if (Math.abs(k - pull) > .01) rub = 1; pull = Math.max(pull * .98, k); if (pull >= 1) { untie(); held = true; grab = p; } }
      else swayTo = Math.max(-1, Math.min(1, (p[0] - grab[0]) / (W * .35)));
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { art.addEventListener(n, function () { if (grab && stage === 'tied') { if (pull > .15) P.say('Further. All the way.'); offer(); } grab = null; held = false; swayTo = 0; }); });
    addEventListener('keydown', function (e) { if (stage === 'go' && (e.key === 'ArrowUp' || e.key === ' ') && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName)) { if (!e.repeat) next(); held = true; e.preventDefault(); } }); addEventListener('keyup', function (e) { if (e.key === 'ArrowUp' || e.key === ' ') held = false; });

    var told = '';
    function tell() { // short lines on the way
      if (stage !== 'go' || !rec() || at === T.hold) return; var s = at < T.forest + .2 ? '' : at < T.clear - 1 ? (heldFor > .8 || trying ? '' : 'Hold to go faster.') : at > T.clear + .4 && at < T.write ? 'Look up.' : ''; if (s !== told) { told = s; P.say(s); }
      var skip = !trying && at > T.forest + .3 && at < T.clear; if (skip !== !$('help').hidden) help(skip ? 'Skip to the words' : '');
    }
    function frame(now) {
      requestAnimationFrame(frame); var dt = Math.min(.05, (now - last) / 1000 || .016); last = now; if (!P.seen) return; clock += dt;
      var w = view.clientWidth, h = view.clientHeight, d = Math.min(devicePixelRatio || 1, 1.75) * (slow ? .62 : 1); if (!w || !h) return; if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; J.size(w, h, d); built = ''; } build();
      if (stage === 'go') { // too slow for this phone: fewer pixels
        frames++; if (!slow && frames > 20 && frames < 200 && dt > .042) { frames += 4; if (++heavy > 14) slow = 1; }
        var run = at > T.forest && at < T.clear - .5; if (held && run) heldFor += dt; speed += ((run ? trying ? 1.9 : (held ? 1.35 : .62) : trying && at > T.forest && at < T.write ? 1.4 : 1) - speed) * Math.min(1, dt * 3); if (!waiting(dt)) at += dt * speed; if (at >= T.end - .7) finish();
      }
      if (stage === 'tied' && !grab) pull += (0 - pull) * Math.min(1, dt * 7); rub *= Math.exp(-dt * 9); S.level('slide', stage === 'tied' && grab && rub > .25 ? 1 : 0, .05);
      sway += (swayTo - sway) * Math.min(1, dt * 4); if (stage === 'shown' && Ph.count) ph = Math.min(show(), ph + dt); ink(); tell(); J.draw(at, clock, pull, sway, stage === 'done' ? 1e6 : null, ph, grown);
      if (++seen === 3) melt(); if (trying && !tune && S.has('music')) { tune = true; S.level('music', 1, 1); }
    }
    var heavy = 0;
    art.addEventListener('webglcontextlost', function (e) { e.preventDefault(); dropped(P.isRecipient && stage === 'done'); });
    body.classList.remove('is-late'); P.start(); if (T1 && T1.on) tryOut(); if (window.RibbonAtEnd && P.isRecipient) { body.classList.add('is-late'); P.say(''); help(''); finish(); } requestAnimationFrame(frame);
    if (document.fonts) document.fonts.load('800 60px "Bricolage Grotesque"').then(function () { J.set({ c: P.state.c, to: P.state.to }); });
    window.__play = { get trying() { return trying; }, get sounds() { return S.names; }, get stage() { return stage; }, get pull() { return pull; }, get at() { return at; }, jump: function (t) { at = t; }, get spot() { return J.tail(); }, get lines() { return lines.length; }, get ready() { return true; }, get slow() { return slow; }, get ph() { return ph; }, jumpShow: function (t) { ph = t; }, Ph: Ph, J: J, get bounds() { var x = [], y = []; lines.forEach(function (l) { l.p.forEach(function (a) { x.push(a[0]); y.push(a[1]); }); }); return [Math.min.apply(null, x), Math.min.apply(null, y), Math.max.apply(null, x), Math.max.apply(null, y)].map(Math.round); } };
  }
})();
