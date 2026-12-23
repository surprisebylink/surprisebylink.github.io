/* Drawing helpers for the winter pages: one canvas, a scene that fits any screen, soft notes made on the page. */
(function () {
  'use strict';
  var FONT = '"Bricolage Grotesque", system-ui, sans-serif';
  window.PlayDraw = function (P, cv) {
    var g = cv.getContext('2d'), me = { g: g, W: 1, H: 1, S: 1, X: 0, Y: 0, wide: false, FONT: FONT, bits: [] }, K = 1, last = 0;
    /* The scene is cw by ch units and stands on its bottom middle. Wide screens put it on the right and leave the left for words. */
    me.fit = function (cw, ch, topRoom) {
      var d = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      if (w !== me.W || h !== me.H || d !== K || !cv._on) { cv._on = 1; me.W = w; me.H = h; K = d; cv.width = w * d; cv.height = h * d; }
      me.wide = w / h > 1.15; var top = me.wide ? 14 : topRoom, low = me.wide ? 14 : 74;
      me.S = Math.min((me.wide ? w * .5 : w) / cw, (h - top - low) / ch, 1.9); me.X = me.wide ? w * .72 : w / 2; me.Y = me.wide ? h - 14 - Math.max(0, h - 28 - ch * me.S) / 2 : h - low - Math.max(0, h - top - low - ch * me.S) * .35;
    };
    me.page = function () { g.setTransform(K, 0, 0, K, 0, 0); };
    me.scene = function () { g.setTransform(K * me.S, 0, 0, K * me.S, me.X * K, me.Y * K); };
    me.at = function (e) { var b = cv.getBoundingClientRect(); return [(e.clientX - b.left - me.X) / me.S, (e.clientY - b.top - me.Y) / me.S]; };
    me.rr = function (x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    me.ell = function (x, y, a, b, r) { g.beginPath(); g.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), r || 0, 0, 7); g.fill(); };
    me.poly = function (p) { g.beginPath(); p.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); g.fill(); };
    me.wrap = function (s, w, c) {
      c = c || g; var out = [], l = '', wide = function (t) { return c.measureText(t).width > w; };
      s.split(' ').forEach(function (k) { var t = l ? l + ' ' + k : k; if (!wide(t)) { l = t; return; } if (l) out.push(l); l = ''; Array.from(k).forEach(function (ch) { if (l && wide(l + ch)) { out.push(l); l = ''; } l += ch; }); });
      if (l) out.push(l); return out;
    };
    me.label = function (s, x, y, size, w, col) { g.font = '700 ' + size + 'px ' + FONT; var m = g.measureText(s).width; if (m > w) g.font = '700 ' + size * w / m + 'px ' + FONT; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); };
    me.puff = function (x, y, n, cols, o) { if (P.reduce) return; for (var i = 0; i < n; i++) { var a = Math.random() * 6.28, v = (o.v || 200) * (.3 + Math.random()); me.bits.push({ x: x + (Math.random() - .5) * (o.w || 0), y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g === undefined ? 500 : o.g, r: (o.r || 5) * (.5 + Math.random()), c: cols[i % cols.length], a: 0, life: (o.life || 1.4) * (.6 + Math.random() * .6), sq: !!o.sq, sp: Math.random() * 9 }); } };
    me.drawBits = function (dt) {
      me.bits = me.bits.filter(function (b) { b.a += dt; b.vy += b.g * dt; b.vx *= 1 - dt * .8; b.x += b.vx * dt; b.y += b.vy * dt; return b.a < b.life; });
      me.bits.forEach(function (b) { g.globalAlpha = Math.min(1, (b.life - b.a) / b.life * 1.8); g.fillStyle = b.c; if (b.sq) { g.save(); g.translate(b.x, b.y); g.rotate(b.a * b.sp); g.fillRect(-b.r, -b.r * .6, b.r * 2, b.r * 1.2); g.restore(); } else me.ell(b.x, b.y, b.r, b.r); }); g.globalAlpha = 1;
    };
    me.loop = function (f) { requestAnimationFrame(function go(ts) { requestAnimationFrame(go); var dt = Math.min(.033, (ts - last) / 1000 || 0); last = ts; if (P.seen) f(dt, ts / 1000); }); };
    me.note = function (f, len, vol, type, to) { var ac = P.audio(); if (!ac) return; var o = ac.createOscillator(), a = ac.createGain(), t = ac.currentTime; o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol || .12, t + .012); a.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(a); a.connect(ac.destination); o.start(t); o.stop(t + len + .05); };
    me.hiss = function (len, vol, f) { var ac = P.audio(); if (!ac) return; var b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); var s = ac.createBufferSource(), q = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; a.gain.value = vol; s.connect(q); q.connect(a); a.connect(ac.destination); s.start(); };
    if (document.fonts) document.fonts.load('800 32px "Bricolage Grotesque"');
    return me;
  };
  /* The button that does the next thing for people who tap or use a keyboard. */
  window.PlayDraw.help = function (t, shy) { var b = document.getElementById('help'); b.hidden = !t; if (t) b.textContent = t; b.classList.toggle('is-shy', !!shy); };
  window.PlayDraw.card = function (to, text, from) {
    var $ = function (i) { return document.getElementById(i); }; $('card').hidden = !text; if (!text) return;
    $('c-to').textContent = to || ''; $('c-to').hidden = !to; $('c-text').textContent = text; $('c-text').classList.toggle('is-long', text.length > 55); $('c-from').textContent = from || ''; $('c-from').hidden = !from;
  };
})();
