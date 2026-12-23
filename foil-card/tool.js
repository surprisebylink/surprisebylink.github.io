/* A card with foil on it. Held straight it looks blank; tilted, the light runs over the words and they turn to gold.
   One WebGL picture: thick paper, stamped foil, a dark room with candles behind it. The words come from the link after "#f=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, cv = $('art'), stage = $('stage'), body = document.body, P, S;
  var PAPER = { navy: [.043, .070, .175], wine: [.215, .022, .062], green: [.022, .118, .090], ivory: [.900, .852, .765] };
  /* dark, middle, light: what the foil looks like away from the light, near it and in it */
  var FOIL = { gold: [[.40, .22, .035], [.90, .60, .15], [1, .93, .66]], rose: [[.42, .16, .13], [.93, .54, .44], [1, .88, .82]], silver: [[.26, .29, .34], [.68, .73, .80], [.98, .99, 1]] };
  var MOTIF = ['rays', 'hearts', 'stars'], FACE = 'Foil Italic', RATIO = 1.42;
  var gl = null, bg, card, tex = {}, W = 0, H = 0, K = 0, dirty = true, words = '', lineText = '', fromText = '', look = { p: 'navy', k: 'gold', o: 'rays' };
  var tx = 0, ty = 0, wx = 0, wy = 0, hold = null, touched = false, sensor = false, base = null, byKey = false, demo = 0, done = false, glow = 0, sweep = 0, idle = 0, last = performance.now(), clock = 0, timers = [];
  var GX = 40, GY = 56, seen = new Uint8Array(GX * GY), need = [], lit = 0, seenDirty = true, box = { w: 1, h: 1, x: 0, y: 0 };
  function later(ms, f) { timers.push(setTimeout(f, ms)); }

  /* ---------- What is stamped on the card: red = everything, green = words only ---------- */
  function wrap(g, s, w) { var out = [], l = ''; s.split(' ').forEach(function (k) { var t = l ? l + ' ' + k : k; if (l && g.measureText(t).width > w) { out.push(l); l = k; } else l = t; }); if (l) out.push(l); return out; }
  function fit(g, s, w, h, max, min, lead) { for (var z = max; z >= min; z -= 3) { g.font = '800 ' + z + 'px "' + FACE + '", Georgia, serif'; var L = wrap(g, s, w); if (L.length * z * lead <= h && L.every(function (l) { return g.measureText(l).width <= w; })) { var lo = w * .35, hi = w; for (var i = 0; i < 9; i++) { var mid = (lo + hi) / 2, M = wrap(g, s, mid); if (M.length === L.length && M.every(function (l) { return g.measureText(l).width <= mid; })) { hi = mid; L = M; } else lo = mid; } return [L, z]; } } return [L, min]; }
  function rnd(n) { var x = Math.sin(n * 91.7) * 43758.5453; return x - Math.floor(x); }
  function stamp() {
    var w = 1000, h = Math.round(w * RATIO), a = document.createElement('canvas'), g = a.getContext('2d', { willReadFrequently: true }), c = w / 2, i; a.width = w; a.height = h; g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; var small = lineText ? fit(g, lineText, w * .70, 170, 50, 26, 1.24) : null, foot = (small ? small[0].length * small[1] * 1.24 + 34 : 0) + (fromText ? 74 : 0), room = h - 420 - foot, big = fit(g, words, w * .76, room, 210, 44, 1.02), z = big[1], bh = big[0].length * z * 1.02, top = (h - bh - foot) / 2 + 10, mid = top + bh / 2;
    /* The drawing goes on first; a soft gap is left around the words so they stay easy to read. */
    g.strokeStyle = g.fillStyle = '#f00'; g.lineCap = 'round';
    if (look.o === 'rays') { for (i = 0; i < 72; i++) { var t = i / 72 * 6.2832, r0 = i % 2 ? 330 : 300, r1 = i % 2 ? 1000 : 640 + (i % 4 ? 0 : 200); g.lineWidth = i % 2 ? 3 : 5.5; g.beginPath(); g.moveTo(c + Math.cos(t) * r0 * 1.02, mid + Math.sin(t) * r0); g.lineTo(c + Math.cos(t) * r1, mid + Math.sin(t) * r1); g.stroke(); } }
    var rows = look.o === 'rays' ? 0 : 150; for (i = 0; i < rows; i++) {
      var x = 90 + (i % 10) / 9 * (w - 180) + (Math.floor(i / 10) % 2 ? 41 : -41) * .9 + (rnd(i) - .5) * 56, y = 100 + Math.floor(i / 10) / 14 * (h - 200) + (rnd(i + 200) - .5) * 50, s = 9 + rnd(i + 400) * 17; if (x < 80 || x > w - 80) continue; g.save(); g.translate(x, y); g.rotate((rnd(i + 600) - .5) * .7); g.scale(s / 12, s / 12);
      if (look.o === 'hearts') { g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-16, 0, -11, -12, -4.500, -11); g.bezierCurveTo(-1.500, -11, 0, -8, 0, -6); g.bezierCurveTo(0, -8, 1.500, -11, 4.500, -11); g.bezierCurveTo(11, -12, 16, 0, 0, 11); if (i % 3) g.fill(); else { g.lineWidth = 2.200; g.stroke(); } }
      else { g.beginPath(); for (var q = 0; q < 8; q++) { var rr = q % 2 ? 2.600 : 14, an = q * .7854; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); if (i % 4) g.fill(); else { g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); } }
      g.restore();
    }
    g.save(); g.fillStyle = '#000'; g.shadowColor = '#000'; g.shadowBlur = 50; var pad = look.o === 'rays' ? 40 : 34; g.font = '800 ' + z + 'px "' + FACE + '", Georgia, serif'; big[0].forEach(function (l, n) { var m = g.measureText(l).width / 2 + pad; g.fillRect(c - m, top + n * z * 1.02 - pad * .3, m * 2, z * 1.02 + pad * .6); }); if (foot) g.fillRect(c - w * .39, top + bh + 6, w * .78, foot + 34); g.restore();
    /* Frame: a thick and a thin line with turned-in corners */
    g.save(); g.strokeStyle = '#000'; g.lineWidth = 84; g.strokeRect(34, 34, w - 68, h - 68); g.strokeStyle = '#f00'; [[44, 9, 40], [66, 3, 28]].forEach(function (f) { var o = f[0], r = f[2]; g.lineWidth = f[1]; g.beginPath(); g.moveTo(o + r, o); g.lineTo(w - o - r, o); g.arc(w - o, o, r, 3.1416, 1.5708, true); g.lineTo(w - o, h - o - r); g.arc(w - o, h - o, r, -1.5708, 3.1416, true); g.lineTo(o + r, h - o); g.arc(o, h - o, r, 0, -1.5708, true); g.lineTo(o, o + r); g.arc(o, o, r, 1.5708, 0, true); g.stroke(); }); g.restore();
    g.fillStyle = '#ff0'; g.font = '800 ' + z + 'px "' + FACE + '", Georgia, serif'; big[0].forEach(function (l, n) { g.fillText(l, c, top + n * z * 1.02 + z * .79); }); var y2 = top + bh + 34;
    if (small) { g.font = '800 ' + small[1] + 'px "' + FACE + '", Georgia, serif'; small[0].forEach(function (l, n) { g.fillText(l, c, y2 + (n + .8) * small[1] * 1.24); }); y2 += small[0].length * small[1] * 1.24 + 10; }
    if (fromText) { var fz = 46; do { g.font = '800 ' + fz + 'px "' + FACE + '", Georgia, serif'; fz -= 2; } while (g.measureText(fromText).width > w * .6 && fz > 20); g.fillText(fromText, c, y2 + 48); var u = g.measureText(fromText).width / 2 + 24; g.strokeStyle = '#ff0'; g.lineWidth = 3; g.beginPath(); g.moveTo(c - u - 70, y2 + 34); g.lineTo(c - u, y2 + 34); g.moveTo(c + u, y2 + 34); g.lineTo(c + u + 70, y2 + 34); g.stroke(); }
    /* Which cells hold words: those are the ones the light has to pass over. */
    var d = g.getImageData(0, 0, w, h).data; need = []; for (var gy = 0; gy < GY; gy++) for (var gx = 0; gx < GX; gx++) { var hit = 0; for (var yy = Math.floor(gy * h / GY); yy < (gy + 1) * h / GY; yy += 6) for (var xx = Math.floor(gx * w / GX); xx < (gx + 1) * w / GX; xx += 6) if (d[(Math.floor(yy) * w + xx) * 4 + 1] > 128) hit++; if (hit > 1) need.push(gy * GX + gx); }
    /* Blue: a soft copy, used as height, so the edges of the stamp catch the light. */
    var b = document.createElement('canvas'), e = b.getContext('2d'); b.width = w; b.height = h; e.filter = 'blur(2.5px)'; e.drawImage(a, 0, 0); e.filter = 'none'; var f = e.getImageData(0, 0, w, h).data; for (i = 0; i < d.length; i += 4) d[i + 2] = f[i]; g.putImageData(new ImageData(d, w, h), 0, 0); return a;
  }

  /* ---------- Shaders ---------- */
  var NOISE = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}';
  var BG_V = 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0,1);}';
  var BG_F = 'precision highp float;varying vec2 v;uniform vec2 res,tilt;uniform vec4 box;uniform vec3 paper;uniform float t,glow,ivory;' + NOISE +
    'float rb(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}' +
    'void main(){vec2 p=v*vec2(res.x/res.y,1.);float vig=length(p*vec2(.8,.62));vec3 warm=mix(paper*1.1+vec3(.055,.030,.020),vec3(.30,.19,.13),ivory);vec3 c=mix(warm*1.35,warm*.24,smoothstep(.05,1.25,vig));' +
    'for(int i=0;i<16;i++){float n=float(i);vec2 o=vec2((h21(vec2(n,1.7))*2.-1.)*res.x/res.y*1.06,h21(vec2(n,9.1))*1.75-.72);o+=vec2(sin(t*.13+n)*.02,cos(t*.11+n*2.)*.015)-tilt*(.03+.05*h21(vec2(n,3.)));float r=.045+.10*h21(vec2(n,5.3));float d=length(p-o);float k=smoothstep(r,r*.82,d)*(.5+.5*smoothstep(r*.3,r,d));float f=.72+.28*sin(t*(1.1+h21(vec2(n,2.))*2.)+n*3.);c+=mix(vec3(1.,.55,.20),vec3(1.,.80,.50),h21(vec2(n,7.)))*k*f*(.10+.10*h21(vec2(n,8.)))*(1.+glow*.7);}' +
    'vec2 q=(gl_FragCoord.xy-box.xy)/res.y;float sd=rb(q+vec2(tilt.x*.030,.030+tilt.y*.02),box.zw/res.y,.012);c*=1.-.68*smoothstep(.10,-.05,sd);c+=glow*vec3(.30,.19,.07)*exp(-max(sd,0.)*7.)*.8;c+=(h21(gl_FragCoord.xy+fract(t))-.5)*.012;gl_FragColor=vec4(c,1.);}';
  var CARD_V = 'attribute vec2 a;varying vec2 v;uniform vec2 res,tilt;uniform vec4 box;void main(){v=a;float ax=tilt.x*.34,ay=tilt.y*.30;vec3 p=vec3(a*box.zw,0.);p=vec3(p.x*cos(ax),p.y,p.x*sin(ax));p=vec3(p.x,p.y*cos(ay)-p.z*sin(ay),p.y*sin(ay)+p.z*cos(ay));float d=res.y*2.1,w=1.+p.z/d;vec2 c=box.xy+p.xy/w;gl_Position=vec4((c/res*2.-1.)*w,0.,w);}';
  var CARD_F = 'precision highp float;varying vec2 v;uniform sampler2D ink,seen;uniform vec2 tilt,px;uniform vec3 paper,lo,mi,hi;uniform float t,glow,ivory,aspect,bandS;' + NOISE +
    'float band(float u){float a=exp(-u*u*26.);float b=exp(-(u-.36)*(u-.36)*150.)*.5;float c=exp(-(u+.30)*(u+.30)*260.)*.32;return a+b+c;}' +
    'void main(){vec2 uv=vec2(v.x*.5+.5,.5-v.y*.5);vec2 p=vec2(v.x,v.y*aspect);vec2 e=vec2(1./1000.,1./1420.);vec4 k=texture2D(ink,uv);' +
    'float hx=texture2D(ink,uv+vec2(e.x*2.,0.)).b-texture2D(ink,uv-vec2(e.x*2.,0.)).b,hy=texture2D(ink,uv-vec2(0.,e.y*2.)).b-texture2D(ink,uv+vec2(0.,e.y*2.)).b;vec2 n=vec2(hx,hy);' +
    'float fib=vn(v*vec2(170.,250.))*.5+vn(v*vec2(420.,560.))*.35+vn(v*vec2(30.,42.))*.35-.6;' +
    'float u=dot(p,vec2(.90,.36))-bandS;float u2=u+3.1;float near=band(u+n.x*.5+n.y*.35)+band(u2+n.x*.5+n.y*.35);' +
    'float soft=exp(-u*u*3.2)+exp(-u2*u2*3.2);vec3 c=paper*(1.+fib*mix(.34,.075,ivory));c*=mix(.74,.90,ivory)+soft*mix(.62,.13,ivory)+(v.y*.10+.02);c+=vec3(1.,.72,.42)*soft*.030*(1.-ivory);' +
    'float em=dot(n,normalize(vec2(-.6+tilt.x,.8+tilt.y)));c+=paper*em*mix(.55,.022,ivory)*(.5+soft);c+=vec3(.05)*em*(1.-ivory)*soft;' +
    'float gr=vn(v*vec2(900.,60.)+7.)*.5+vn(v*vec2(240.,330.))*.5-.5;float m=band(u+n.x*.55+n.y*.4+gr*.11)+band(u2+n.x*.55+n.y*.4+gr*.11);float was=texture2D(seen,uv).r;' +
    'float roam=.5+.5*sin(dot(p,vec2(3.1,2.2))-tilt.x*5.-tilt.y*3.+t*.55+n.x*2.5+gr*.8);roam*=roam;float keep=max(was*.46,glow*(.46+.46*roam));float L=clamp(m+keep,0.,1.6);' +
    'vec3 dark=mix(paper*(.80+gr*.05),c*(.992+gr*.012),ivory);vec3 f=L<.5?mix(dark,mix(lo,mi,smoothstep(.12,.5,L)),smoothstep(.0,.30,L)):mix(mi,hi,smoothstep(.5,1.05,L));f+=hi*pow(max(L-.72,0.),2.)*.85;f*=1.+(n.x-n.y)*.30*smoothstep(.1,.5,L);' +
    'vec2 cell=floor(v*vec2(150.,150.*aspect)),in1=fract(v*vec2(150.,150.*aspect))-.5;float sp=h21(cell);float tw=pow(.5+.5*sin(sp*80.+t*2.6+tilt.x*22.+tilt.y*17.),26.);f+=vec3(1.,.96,.86)*step(.80,sp)*tw*smoothstep(.42,.05,length(in1))*smoothstep(.25,.7,L)*1.3;' +
    'c=mix(c,f,smoothstep(.25,.75,k.r));vec2 ed=(1.-abs(v))*px;float edge=min(ed.x,ed.y);c+=(vec3(.9,.8,.7)*(.10+.25*soft)*(1.-ivory)+vec3(.10)*ivory)*smoothstep(2.4,.6,edge)*step(0.,v.y+.9);float al=smoothstep(0.,1.4,edge);gl_FragColor=vec4(c*al,al);}';
  function prog(vs, fs) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(function (q) { var s = gl.createShader(q[0]); gl.shaderSource(s, q[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('link'); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); } return { p: p, u: u }; }
  function texture(n, linear) { var t = tex[n] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, linear); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }
  function boot() {
    var f = document.createElement('canvas'); void f; gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' }); if (!gl) return false;
    bg = prog(BG_V, BG_F); card = prog(CARD_V, CARD_F); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); texture('ink', gl.LINEAR); texture('seen', gl.LINEAR); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); dirty = seenDirty = true; return true;
  }

  /* ---------- Play ---------- */
  function bandAt() { return 1.500 + 2.950 * tx + .620 * ty; }
  function light(dt) { // 光扫过的格子记下来
    if (!touched || done) return; var s = bandAt(), more = 0; for (var i = 0; i < seen.length; i++) { if (seen[i] > 250) continue; var x = (i % GX + .5) / GX * 2 - 1, y = (1 - (Math.floor(i / GX) + .5) / GY * 2) * RATIO, u = x * .9 + y * .36 - s, v = u + 3.1, k = Math.max(Math.exp(-u * u * 26), Math.exp(-v * v * 26)); if (k > .3) { var was = seen[i]; seen[i] = Math.min(255, was + k * 2300 * dt); more += seen[i] - was; } }
    if (more) seenDirty = true; sweep += ((more > 160 ? 1 : 0) - sweep) * Math.min(1, dt * 7); var n = 0; for (i = 0; i < need.length; i++) if (seen[need[i]] > 120) n++; lit = need.length ? n / need.length : 1; if (lit > .965) finish();
  }
  function finish() {
    if (done) return; done = true; demo = 0; S.duck(2.800); S.play('glow', .8); P.say(''); help(''); plain();
    later(P.reduce ? 0 : 1500, function () { if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } });
  }
  function plain() { $('plain').textContent = words + '. ' + lineText + (fromText ? ' ' + fromText : ''); $('flat-m').textContent = words; $('flat-l').textContent = lineText; $('flat-f').textContent = fromText; stage.classList.toggle('is-read', done); }
  function help(s) { $('help').hidden = !s; if (s) $('help').textContent = s; }
  function start() { if (!touched) { touched = true; S.play('card', .6); P.say(''); } S.hear(); }
  /* Phones: the card follows the way the phone is held. Asking is only needed on an iPhone, and only from a tap. */
  function feel(e) {
    if (e.gamma === null || e.beta === null || !P.isRecipient) return; var a = (screen.orientation && screen.orientation.angle) || window.orientation || 0, x = e.gamma, y = e.beta; if (a === 90) { x = e.beta; y = -e.gamma; } else if (a === 270 || a === -90) { x = -e.beta; y = e.gamma; }
    if (!base) base = [x, y]; var dx = x - base[0], dy = y - base[1]; if (dx > 180) dx -= 360; if (dx < -180) dx += 360; if (!sensor && Math.hypot(dx, dy) > 5) { sensor = true; start(); } if (!sensor || hold || demo) return; wx = Math.max(-1.1, Math.min(1.1, dx / 26)); wy = Math.max(-1, Math.min(1, dy / 30));
  }
  var asked = false; function ask() { if (asked) return; asked = true; var D = window.DeviceOrientationEvent; if (!D) return; if (D.requestPermission) D.requestPermission().then(function (r) { if (r === 'granted') { removeEventListener('deviceorientation', feel); addEventListener('deviceorientation', feel); } }).catch(function () {}); }
  addEventListener('deviceorientation', feel);
  cv.addEventListener('pointerdown', function (e) { if (!P.isRecipient && done && !touched) { } byKey = false; hold = [e.clientX, e.clientY, wx, wy]; demo = 0; start(); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (!hold) return; var r = Math.max(120, box.w); wx = Math.max(-1.1, Math.min(1.1, hold[2] + (e.clientX - hold[0]) / r * 1.150)); wy = Math.max(-1, Math.min(1, hold[3] - (e.clientY - hold[1]) / r * .9)); });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function (e) { if (hold && n === 'pointerup') ask(); hold = null; }); });
  cv.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d) return; e.preventDefault(); byKey = true; start(); wx = Math.max(-1.1, Math.min(1.1, wx + d[0] * .09)); wy = Math.max(-1, Math.min(1, wy + d[1] * .12)); });
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; start(); if (P.reduce || !gl) { glow = 1; finish(); } else if (!demo) { demo = .001; help(''); } });

  P = window.SurprisePlay({
    key: 'f', first: 'words', share: ['A card for you', 'It looks blank. Tilt it to the light.'],
    title: function () { return 'A blank card for you'; },
    read: function (v, r) { return { m: v('f-m'), l: v('f-line'), f: v('f-from'), c: r('paper'), k: r('foil'), o: r('motif') }; },
    normalize: function (d) { var has = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); }; return { m: P.text(d.m, 40), l: P.text(d.l, 90), f: P.text(d.f, 24), c: has(PAPER, d.c) ? d.c : 'navy', k: has(FOIL, d.k) ? d.k : 'gold', o: MOTIF.indexOf(d.o) >= 0 ? d.o : 'rays' }; },
    pack: function (s) { var o = { m: s.m }; if (s.l) o.l = s.l; if (s.f) o.f = s.f; if (s.c !== 'navy') o.c = s.c; if (s.k !== 'gold') o.k = s.k; if (s.o !== 'rays') o.o = s.o; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write the words in foil']; },
    show: function (s, step) {
      timers.forEach(clearTimeout); timers = []; if (words !== (s.m || 'Your words') || lineText !== s.l || fromText !== s.f || look.o !== s.o) dirty = true; words = s.m || 'Your words'; lineText = s.l; fromText = s.f; look = { p: s.c, k: s.k, o: s.o };
      if (step === 'words' || step === 'card') { done = true; touched = false; demo = 0; P.say(''); help(''); plain(); return; }
      done = touched = false; glow = demo = sweep = 0; lit = 0; wx = wy = tx = ty = 0; base = null; sensor = false; seen.fill(0); seenDirty = true; $('plain').textContent = ''; stage.classList.remove('is-read'); help('Show me'); P.say('A blank card. Or is it?'); later(2400, function () { if (!touched) P.say('Tilt it to the light.'); });
    }
  });
  S = window.PlaySound(P, {"music": [0.15, 26.78, 0.42, 1], "shimmer": [0.15, 6.13, 0.5]}, ['card', 'shimmer', 'glow', 'music']);

  function frame(now) {
    requestAnimationFrame(frame); var dt = Math.min(.04, (now - last) / 1000); last = now; if (!P.seen || !gl) return; if (!P.reduce) clock += dt;
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return; if (w !== W || h !== H || d !== K) { W = w; H = h; K = d; cv.width = w * d; cv.height = h * d; }
    /* Held sideways, the words and buttons go beside the card, so it can use the full height. */
    var side = P.isRecipient && w / h > 1.15, up = side ? Math.max(12, h * .05) : P.isRecipient ? 112 : 26, low = side ? up : P.isRecipient ? 92 : 26, ch = Math.min(h - up - low, (side ? w * .61 - 130 : w - 44) * RATIO, 860); box = { h: ch, w: ch / RATIO, x: side ? Math.max(w / 2, w * .39 + ch / RATIO / 2) : w / 2, y: up + (h - up - low) / 2 };
    if (dirty) { dirty = false; var a = stamp(); gl.bindTexture(gl.TEXTURE_2D, tex.ink); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a); }
    if (demo) { demo += dt / 3.400; var q = Math.min(1, demo), z = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q); wx = -.02 - z * 1.080 + (q > .86 ? (q - .86) * 4 : 0); wy = Math.sin(z * 3.14) * .25; if (q >= 1) { demo = 0; seen.fill(255); seenDirty = true; finish(); } }
    else if (!hold && !sensor) { var back = Math.exp(-dt * (done ? .9 : 1.7)); wx *= back; wy *= back; }
    idle = !touched || (done && !hold && !sensor) ? Math.min(1, idle + dt) : Math.max(0, idle - dt * 3); var sway = P.reduce ? 0 : idle, gx = wx + sway * (done ? Math.sin(clock * .7) * .42 : -.055 + Math.sin(clock * 1.300) * .085), gy = wy + sway * Math.sin(clock * .9) * (done ? .22 : .10), k = P.reduce ? 1 : Math.min(1, dt * 11); tx += (gx - tx) * k; ty += (gy - ty) * k;
    light(dt); if (done) { glow = P.reduce ? 1 : Math.min(1, glow + dt / 1.300); sweep *= Math.exp(-dt * 3); } S.level('shimmer', !done && sweep > .3 ? 1 : 0, .15);
    if (seenDirty) { seenDirty = false; gl.bindTexture(gl.TEXTURE_2D, tex.seen); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, GX, GY, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, seen); }
    gl.viewport(0, 0, cv.width, cv.height); var B = [box.x * d, (h - box.y) * d, box.w * d / 2, box.h * d / 2], paper = PAPER[look.p], iv = look.p === 'ivory' ? 1 : 0, F = FOIL[look.k];
    gl.useProgram(bg.p); gl.uniform2f(bg.u.res, cv.width, cv.height); gl.uniform2f(bg.u.tilt, tx, ty); gl.uniform4f(bg.u.box, B[0], B[1], B[2], B[3]); gl.uniform3fv(bg.u.paper, paper); gl.uniform1f(bg.u.t, clock); gl.uniform1f(bg.u.glow, glow); gl.uniform1f(bg.u.ivory, iv); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    var u = card.u; gl.useProgram(card.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.seen); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.ink); gl.uniform1i(u.ink, 0); gl.uniform1i(u.seen, 1); gl.uniform2f(u.res, cv.width, cv.height); gl.uniform2f(u.tilt, tx, ty); gl.uniform4f(u.box, B[0], B[1], B[2], B[3]); gl.uniform2f(u.px, B[2], B[3]); gl.uniform3fv(u.paper, paper); gl.uniform3fv(u.lo, F[0]); gl.uniform3fv(u.mi, iv ? F[1].map(function (m, n) { return m * .60 + F[0][n] * .36; }) : F[1]); gl.uniform3fv(u.hi, iv ? F[1] : F[2]); gl.uniform1f(u.t, clock); gl.uniform1f(u.glow, glow); gl.uniform1f(u.ivory, iv); gl.uniform1f(u.aspect, RATIO); gl.uniform1f(u.bandS, bandAt()); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  /* If the phone cannot draw this, the card is printed plainly and the button shows the words. */
  try { if (!boot()) gl = null; } catch (e) { gl = null; if (window.console) console.warn(e); }
  if (!gl) stage.classList.add('is-flat'); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; stage.classList.add('is-flat'); }); cv.addEventListener('webglcontextrestored', function () { try { if (boot()) stage.classList.remove('is-flat'); } catch (x) { gl = null; } });
  P.start(); requestAnimationFrame(frame);
  if (document.fonts) document.fonts.load('800 90px "' + FACE + '"').then(function () { dirty = true; }, function () {});
  window.__play = { get sounds() { return S.names; }, get lit() { return lit; }, get done() { return done; }, get gl() { return !!gl; }, get tilt() { return [tx, ty]; }, get box() { return [box.x - box.w / 2, box.y - box.h / 2, box.w, box.h]; } };
})();
