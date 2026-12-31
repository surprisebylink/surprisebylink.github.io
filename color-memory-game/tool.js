/* Color, the way the page thinks about it: hue, strength and depth in OKLCH (Bjorn Ottosson's Oklab), so equal steps look equal. Strength 1 is the strongest color a screen can show at that hue and depth. */
window.Tone = (function () {
  'use strict';
  var PI2 = Math.PI * 2, LO = .13, HI = .97;
  function cl(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function enc(x) { x = cl(x, 0, 1); return x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055; }
  function dec(x) { return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }
  function lin(L, C, h) {
    var a = C * Math.cos(h), b = C * Math.sin(h), l = L + .3963377774 * a + .2158037573 * b, m = L - .1055613458 * a - .0638541728 * b, s = L - .0894841775 * a - 1.2914855480 * b; l = l * l * l; m = m * m * m; s = s * s * s;
    return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s];
  }
  /* the strongest color that still fits the screen */
  function top(L, h) { var a = 0, b = .4, i, c, m; for (i = 0; i < 14; i++) { m = (a + b) / 2; c = lin(L, m, h); if (Math.min(c[0], c[1], c[2]) < -.0005 || Math.max(c[0], c[1], c[2]) > 1.0005) b = m; else a = m; } return a; }
  function hex(c) { return c.map(function (x) { return ('0' + Math.round(enc(x) * 255).toString(16)).slice(-2); }).join(''); }
  function rgb(x) { return [0, 2, 4].map(function (i) { return dec(parseInt(x.substr(i, 2), 16) / 255); }); }
  /* three hands on it: h 0..1 round the bowl, s 0..1 out from the middle, d 0..1 pale to deep */
  function depth(d) { return HI - (HI - LO) * cl(d, 0, 1); }
  function mix(k) { var L = depth(k.d), h = k.h * PI2; return hex(lin(L, top(L, h) * cl(k.s, 0, 1), h)); }
  function lab(x) { var c = rgb(x), l = Math.cbrt(.4122214708 * c[0] + .5363325363 * c[1] + .0514459929 * c[2]), m = Math.cbrt(.2119034982 * c[0] + .6806995451 * c[1] + .1073969566 * c[2]), s = Math.cbrt(.0883024619 * c[0] + .2817188376 * c[1] + .6299787005 * c[2]); return [.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s]; }
  function parts(x) { var o = lab(x), C = Math.hypot(o[1], o[2]), h = Math.atan2(o[2], o[1]); if (h < 0) h += PI2; var L = cl(o[0], LO, HI), t = top(L, h); return { h: C < .004 ? .2 : h / PI2, s: t > .001 && C >= .004 ? cl(C / t, 0, 1) : 0, d: (HI - L) / (HI - LO), L: o[0], C: C }; }
  /* How much was remembered. The distance between two colors as the eye sees it; 100 is no difference anyone would notice. */
  function same(a, b) { var p = lab(a), q = lab(b), d = Math.hypot(cl(p[0], LO, HI) - cl(q[0], LO, HI), p[1] - q[1], p[2] - q[2]); return cl(Math.round(100 * Math.exp(-Math.pow(d / .24, 1.3)) + .35), 3, 100); }
  /* A plain name, for anyone who would rather read a color than see it. */
  function name(x) {
    var p = parts(x), L = p.L, h = p.h * 360, C = p.C, base; if (C < .022) return L > .94 ? 'white' : L > .78 ? 'pale gray' : L > .55 ? 'gray' : L > .3 ? 'dark gray' : 'black';
    base = h < 15 ? 'pink' : h < 38 ? 'red' : h < 77 ? 'orange' : h < 112 ? 'yellow' : h < 133 ? 'lime green' : h < 163 ? 'green' : h < 212 ? 'teal' : h < 246 ? 'sky blue' : h < 278 ? 'blue' : h < 310 ? 'violet' : h < 338 ? 'purple' : 'pink';
    if (base === 'yellow' && C < .07 && L > .8) return L > .93 ? 'cream' : 'sand';
    if (base === 'pink' && L < .5) base = h < 15 ? 'red' : 'plum'; else if (base === 'red' && L > .72) base = 'coral pink'; else if (base === 'orange' && L < .62) base = 'brown'; else if (base === 'orange' && L > .82) base = 'peach'; else if (base === 'yellow' && (L < .7 || (h > 100 && L < .8))) base = 'olive'; else if (base === 'sky blue' && L < .6) base = 'blue'; else if (base === 'lime green' && L < .62) base = 'moss green';
    return (L > .86 ? 'pale ' : L < .38 ? 'deep ' : p.s < .34 ? 'soft ' : p.s > .86 && L > .5 ? 'bright ' : '') + base;
  }
  return { lin: lin, top: top, hex: hex, rgb: rgb, enc: enc, depth: depth, mix: mix, parts: parts, lab: lab, same: same, name: name, ok: function (x) { return typeof x === 'string' && /^[0-9a-f]{6}$/i.test(x); } };
})();

/* One piece of silk on a washing line: a grid of points that hang, pull on their neighbors and catch the wind. Lengths are in cloth widths, y points down, z towards us. */
window.Silk = (function () {
  'use strict';
  var NX = 32, NY = 36, HI = 1.05, WALL = -.16, DT = 1 / 60, SPAN = .925;
  function rope(x) { return -.014 * x * x; }
  function Silk(x, still) {
    var n = NX * NY, i, j, k, u, v; this.n = n; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.out = new Float32Array(n * 7); this.x = x; this.still = still; this.t = Math.random() * 40; this.spare = 0; this.hue = new Float32Array(192); this.pins = [1, NX >> 1, NX - 2]; this.held = [1, 1, 1]; this.gone = false; this.push = null;
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { k = (j * NX + i) * 3; u = i / (NX - 1) - .5; v = j / (NY - 1); this.p[k] = x + u * .93; this.p[k + 1] = rope(x + u) + v * HI; this.p[k + 2] = .02 * Math.sin(u * 19 + 1.3) * (1 - .3 * v) + .012 * Math.sin(u * 37 + v * 2); }
    this.q.set(this.p); for (i = 0; i < 160; i++) this.step(.35); this.shape();
  }
  Silk.prototype.pinX = function (k) { return this.x + (this.pins[k] / (NX - 1) - .5) * SPAN; };
  Silk.prototype.pin = function () { for (var k = 0; k < 3; k++) if (this.held[k]) { var i = this.pins[k] * 3, x = this.pinX(k), y = rope(x); this.p[i] = this.q[i] = x; this.p[i + 1] = this.q[i + 1] = y; this.p[i + 2] = this.q[i + 2] = 0; } };
  function pull(p, a, b, L, s) { a *= 3; b *= 3; var x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (d - L) / d * s; x *= f; y *= f; z *= f; p[a] += x; p[a + 1] += y; p[a + 2] += z; p[b] -= x; p[b + 1] -= y; p[b + 2] -= z; }
  Silk.prototype.step = function (wind) {
    var p = this.p, q = this.q, n = this.n, k, i, j, r, t = this.t += DT, W = SPAN / (NX - 1) * 1.066, H = HI / (NY - 1), D = Math.hypot(W, H), drag = .986, g = 5.2 * DT * DT, push = this.push;
    for (k = 0, r = 0; r < n; r++, k += 3) {
      var x = p[k], y = p[k + 1], z = p[k + 2], vx = (x - q[k]) * drag, vy = (y - q[k + 1]) * drag, vz = (z - q[k + 2]) * drag; q[k] = x; q[k + 1] = y; q[k + 2] = z;
      var gust = wind * (Math.sin(t * 1.1 + x * 2.1) * .6 + Math.sin(t * 2.3 - x * 4.3 + y * 1.7) * .5 + .25 + Math.sin(t * .37) * .5), az = gust * .62, ax = wind * (.35 * Math.sin(t * .8 + y) + .1 * Math.sin(t * .31));
      if (push) { var dx = x - push[0], dy = y - push[1], f = Math.exp(-(dx * dx + dy * dy) / .025); az += f * push[4]; ax += f * push[2]; vy += f * push[3] * DT * DT; }
      p[k] = x + vx + ax * DT * DT; p[k + 1] = y + vy + g; p[k + 2] = z + vz + az * DT * DT; if (p[k + 2] < WALL) { p[k + 2] = WALL; q[k + 2] = WALL; }
    }
    for (var it = 0; it < 7; it++) {
      this.pin();
      for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
        r = j * NX + i; if (i < NX - 1) pull(p, r, r + 1, W, .5); if (j < NY - 1) pull(p, r, r + NX, H, .5);
        if (i < NX - 1 && j < NY - 1) { pull(p, r, r + NX + 1, D, .16); pull(p, r + 1, r + NX, D, .16); }
        if (it > 4) { if (i < NX - 2) pull(p, r, r + 2, W * 2, .1); if (j < NY - 2) pull(p, r, r + NX * 2, H * 2, .12); }
      }
    }
    this.pin(); if (p[(NX >> 1) * 3 + 1] > 4) this.gone = true;
  };
  /* moves the whole piece along the line; a quick move leaves the hem behind */
  Silk.prototype.slide = function (x) { var d = x - this.x, k, f = this.still ? 1 : .55; this.x = x; if (!d) return; for (k = 0; k < this.n * 3; k += 3) { this.p[k] += d * f; this.q[k] += d * f; } if (this.still) this.shape(); };
  Silk.prototype.run = function (dt, wind) { if (this.still) return; this.spare = Math.min(this.spare + dt, DT * 3); while (this.spare >= DT) { this.step(wind); this.spare -= DT; } this.shape(); };
  /* the color climbs from the hem, as dye does; now = every thread at once */
  Silk.prototype.dye = function (c, now) { var h = this.hue, i; if (now) { for (i = 0; i < 192; i += 3) { h[i] = c[0]; h[i + 1] = c[1]; h[i + 2] = c[2]; } return; } h.copyWithin(3, 0, 189); h[0] = c[0]; h[1] = c[1]; h[2] = c[2]; };
  /* position, the way the surface faces, and how deep it lies in a fold */
  Silk.prototype.shape = function () {
    var p = this.p, o = this.out, i, j, r, k, m; for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) {
      r = j * NX + i; k = r * 3; m = r * 7; var a = (i ? r - 1 : r) * 3, b = (i < NX - 1 ? r + 1 : r) * 3, c = (j ? r - NX : r) * 3, d = (j < NY - 1 ? r + NX : r) * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[d] - p[c], vy = p[d + 1] - p[c + 1], vz = p[d + 2] - p[c + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z) || 1;
      var e = (i > 1 ? r - 2 : r) * 3, f = (i < NX - 2 ? r + 2 : r) * 3; o[m] = p[k]; o[m + 1] = p[k + 1]; o[m + 2] = p[k + 2]; o[m + 3] = x / l; o[m + 4] = y / l; o[m + 5] = z / l; o[m + 6] = (p[e + 2] + p[f + 2]) / 2 - p[k + 2];
    }
  };
  Silk.prototype.at = function (u, v) { var k = (Math.round(v * (NY - 1)) * NX + Math.round(u * (NX - 1))) * 3; return [this.p[k], this.p[k + 1], this.p[k + 2]]; };
  Silk.NX = NX; Silk.NY = NY; Silk.H = HI; Silk.rope = rope; return Silk;
})();

/* The yard: a limewashed wall, a washing line, silk, a stone ledge with an enamel bowl of dye, and a woven label. All of it is drawn here, in linear light, so the silk shows the color that was picked. */
window.ToneGL = function (cv, o) {
  'use strict';
  var gl = cv.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'low-power' }); if (!gl) throw Error('no webgl2');
  var W = 1, H = 1, D = 1, N = window.Silk.NX, M = window.Silk.NY, small = o.small;
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;\n';
  var LIB = 'float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}\nfloat fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}\nvec3 en(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}\nvec4 done(vec3 c){return vec4(en(c)+(h1(gl_FragCoord.xy)-.5)/255.,1.);}\nvec3 ok(float L,float C,float h){float a=C*cos(h),b=C*sin(h),l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.2914855480*b;l=l*l*l;m=m*m*m;s=s*s*s;return max(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s),0.);}\n';
  var FULL = 'out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}';
  /* a rectangle in stage pixels, turned by r */
  var RECT = 'uniform vec4 R;uniform float r;uniform vec2 S;out vec2 q;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);q=a*2.-1.;vec2 d=q*R.zw,c=vec2(cos(r),sin(r));vec2 p=R.xy+vec2(d.x*c.x-d.y*c.y,d.x*c.y+d.y*c.x);gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}';
  var CAM = 'uniform vec3 cam;uniform vec2 S;vec2 see(vec3 p){vec2 s=vec2(S.x*.5+(p.x-cam.x)*cam.z,cam.y+p.y*cam.z),v=vec2(S.x*.5,cam.y+cam.z*.4);return v+(s-v)*(1.+p.z*.16);}vec4 clip(vec2 s){return vec4(s.x/S.x*2.-1.,1.-s.y/S.y*2.,0,1);}';
  function prog(v, f) { var p = gl.createProgram(), U = {}; [[gl.VERTEX_SHADER, HEAD + v], [gl.FRAGMENT_SHADER, HEAD + LIB + f]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s) || 'shader'); gl.attachShader(p, s); }); gl.bindAttribLocation(p, 0, 'P'); gl.bindAttribLocation(p, 1, 'Q'); gl.bindAttribLocation(p, 2, 'T'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'link'); var n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i).name; U[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p: p, u: U }; }
  function tex(w, h, f, d, fm, ty, wrap, mip) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, f || gl.RGBA8, w, h, 0, fm || gl.RGBA, ty || gl.UNSIGNED_BYTE, d || null); par(wrap, mip); return t; }
  function par(wrap, mip) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE); }
  function fbo(t) { var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }
  function put(i, t, u) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (u) gl.uniform1i(u, i); }
  function use(p) { gl.useProgram(p.p); if (p.u.S) gl.uniform2f(p.u.S, W, H); return p.u; }

  /* ---------- Wall and stone, painted once ---------- */
  var bake = prog(FULL, 'in vec2 uv;out vec4 c;uniform float ledge,wide;' +
    'float hole(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float r=h1(i+3.3);vec2 o=(vec2(h1(i+1.7),h1(i+9.1))-.5)*.7;return step(.80,r)*smoothstep(.02+.13*fract(r*17.),.0,length((f-o)*vec2(1.,1.25)));}float tall(vec2 p){vec2 r=mat2(.94,.34,-.34,.94)*p;float w=fb(p*1.6);float tr=fb(vec2(r.x*1.7+w*2.2,r.y*11.+w*3.)),t2=fb(vec2(r.y*2.1-w*2.,r.x*13.+w*2.)),b=fb(p*2.3+4.),g=vn(p*92.)*.5+vn(p*171.+3.)*.5;return b*.52+mix(tr,t2,smoothstep(.42,.58,fb(p*1.1+8.)))*.20+g*.030-hole(p*17.)*.075;}' +
    'float rock(vec2 p){float g=vn(p*vec2(88.,150.))*.5+vn(p*vec2(160.,290.))*.5,b=fb(p*vec2(2.6,5.)),m=fb(p*vec2(9.,17.));return b*.46+m*.13+g*.035-hole(p*vec2(13.,23.))*.11-hole(p*vec2(29.,51.)+5.)*.05;}' +
    'void main(){vec2 p=vec2((uv.x-.5)*wide+.5,uv.y)*4.,e=vec2(.0045,0);if(ledge<.5){float a=tall(p),x=tall(p+e)-a,y=tall(p+e.yx)-a;float l=1.+clamp((x*.6+y)*-7.5,-.26,.2);float w=fb(p*.9+11.),k=fb(p*5.);vec3 al=mix(vec3(.55,.535,.505),vec3(.685,.67,.635),smoothstep(.25,.75,w*.7+k*.4));' +
    'float old=smoothstep(.62,.70,fb(p*1.5+31.))*.5;al=mix(al,vec3(.60,.545,.47),old*.6);c=vec4(al*l,1);}' +
    'else{float a=rock(p),x=rock(p+e)-a,y=rock(p+e.yx)-a;float l=1.+clamp((x*.5+y)*-6.5,-.3,.2);float k=fb(p*vec2(2.6,5.));vec3 al=mix(vec3(.50,.475,.43),vec3(.66,.64,.60),smoothstep(.2,.75,k));al*=1.-.24*smoothstep(.60,.72,fb(p*vec2(9.,15.)+4.));c=vec4(al*l,1);}c.rgb=sqrt(c.rgb);}');
  var BT = small ? 1024 : 2048, WX = !small && gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096 ? 2 : 1, wallT = tex(BT * WX, BT, 0, 0, 0, 0, gl.MIRRORED_REPEAT, true), stoneT = tex(1024, 1024, 0, 0, 0, 0, gl.MIRRORED_REPEAT, true), vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  [[wallT, 0, BT, WX], [stoneT, 1, 1024, 1]].forEach(function (x) { var f = fbo(x[0]), u = use(bake); gl.viewport(0, 0, x[2] * x[3], x[2]); gl.uniform1f(u.ledge, x[1]); gl.uniform1f(u.wide, x[3]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.bindTexture(gl.TEXTURE_2D, x[0]); gl.generateMipmap(gl.TEXTURE_2D); });

  /* ---------- An olive branch somewhere above, only ever seen as shade ---------- */
  var leafT = (function () {
    var c = document.createElement('canvas'), g = c.getContext('2d'), s = 11, i, k; c.width = c.height = 512; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; } g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = 'round';
    for (i = 0; i < 15; i++) { var x = rnd() * 512, y = rnd() * 512, a = rnd() * 6.28, n = 12 + rnd() * 9; for (k = 0; k < n; k++) { var nx = x + Math.cos(a) * 13, ny = y + Math.sin(a) * 13; [-512, 0, 512].forEach(function (ox) { [-512, 0, 512].forEach(function (oy) { g.lineWidth = 3.4 - k * .13; g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(nx + ox, ny + oy); g.stroke(); for (var d = -1; d < 2; d += 2) { g.save(); g.translate(nx + ox, ny + oy); g.rotate(a + d * (.75 + (k * 37 % 10) * .035)); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(17, -6.5, 36, 0); g.quadraticCurveTo(17, 6.5, 0, 0); g.fill(); g.restore(); } }); }); x = nx; y = ny; a += (rnd() - .5) * .34; } }
    var b = document.createElement('canvas'), q = b.getContext('2d'); b.width = b.height = 128; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 128, 128); var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, b); par(gl.REPEAT, true); gl.generateMipmap(gl.TEXTURE_2D); return t;
  })();
  var GOBO = 'uniform sampler2D leaf;uniform float t;float shade(vec2 w,float b){vec2 s=vec2(sin(t*.55+w.y*.9)*.012+sin(t*1.7+w.x*3.)*.0035,cos(t*.47+w.x)*.010);float a=textureLod(leaf,w*.34+s,b).r,c=textureLod(leaf,w*.21+vec2(.37,.11)-s*1.6,b+.9).r;float m=smoothstep(-.25,.75,sin(w.x*.8+w.y*.55+1.1)*.6+.32);return clamp(a*1.25+c*.9,0.,1.)*m;}';

  /* ---------- Background: wall down to the ledge, then stone coming towards us ---------- */
  var back = prog(FULL, GOBO + 'in vec2 uv;out vec4 c;uniform sampler2D wall,stone,sh;uniform vec3 cam;uniform vec2 S;uniform float ledge,sun,wide;uniform vec4 bowl;uniform vec3 dye;' +
    'void main(){vec2 s=vec2(uv.x,1.-uv.y)*S,w=(s-vec2(S.x*.5-cam.x*0.,cam.y))/cam.z;w.x+=cam.x;float d=s.y-ledge;vec4 k=texture(sh,uv);vec3 near=textureLod(sh,uv,4.6).rgb;float na=textureLod(sh,uv,4.6).a;' +
    'if(d<0.){vec3 a=texture(wall,vec2(w.x*.25/wide+.5,w.y*.25+.5)).rgb;a*=a;float g=shade(w,.80);float l=mix(1.30,.66,g*.90*sun);l*=1.-.16*smoothstep(-.3,1.6,w.y)-.10*length((uv-.5)*vec2(.9,.6));vec3 col=a*mix(vec3(1.07,1.,.905),vec3(.985,.99,.995),g*sun)*l;' +
    'vec3 tint=k.a>.003?k.rgb/k.a:vec3(1);col*=mix(vec3(1),mix(vec3(.36,.375,.41),tint*.92+.06,.42),k.a*.80);col+=a*near*.055;float e=-d/cam.z;col*=1.-.46*exp(-e*22.)-.16*exp(-e*5.);c=done(col);}' +
    'else{float z=d/max(60.,S.y-ledge),px=(s.x-S.x*.5)/cam.z;vec2 q=vec2(px/(.72+z*.5),pow(z+.02,.78)*1.35);vec3 a=texture(stone,q*.25+.5).rgb;a*=a;float g=shade(vec2(q.x,q.y*.8+1.4),.9);float l=mix(1.30,.64,g*.85*sun)*(.90+.14*z);l*=1.-.30*exp(-z*26.);vec3 col=a*vec3(1.03,1.,.95)*l;' +
    'if(bowl.z>1.){vec2 b=(s-bowl.xy-vec2(bowl.z*.13,bowl.w*.62))/vec2(bowl.z*.92,bowl.w*.74);float r=length(b);col*=1.-.62*smoothstep(1.22,.55,r);vec2 f=(s-bowl.xy-vec2(-bowl.z*.05,bowl.w*.42))/vec2(bowl.z*1.35,bowl.w*1.25);col+=a*dye*.10*exp(-dot(f,f)*1.6);}' +
    'col=mix(col,col*(near/max(na,.02)*.5+.5),na*.22);c=done(col);}}');

  /* ---------- Silk ---------- */
  var idx = [], i, j, r; for (j = 0; j < M - 1; j++) for (i = 0; i < N - 1; i++) { r = j * N + i; if ((i + j) & 1) idx.push(r, r + 1, r + N, r + 1, r + N + 1, r + N); else idx.push(r, r + N + 1, r + N, r, r + 1, r + N + 1); }
  var ib = gl.createBuffer(), ub = gl.createBuffer(), uvs = new Float32Array(N * M * 2); for (j = 0; j < M; j++) for (i = 0; i < N; i++) { uvs[(j * N + i) * 2] = i / (N - 1); uvs[(j * N + i) * 2 + 1] = j / (M - 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferData(gl.ARRAY_BUFFER, uvs, gl.STATIC_DRAW);
  function mesh() { var a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, N * M * 28, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bindVertexArray(vao); return { a: a, b: b, h: tex(64, 1, gl.RGBA16F, 0, gl.RGBA, gl.FLOAT) }; }
  gl.bindVertexArray(vao); var pool = [mesh(), mesh(), mesh()]; gl.bindVertexArray(pool[0].a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); gl.bindVertexArray(vao);
  var VC = CAM + 'in vec3 P;in vec4 Q;in vec2 T;out vec4 n;out vec2 u;out vec3 w;uniform float shad;void main(){vec3 p=P;if(shad>.5)p=vec3(p.xy+(p.z+.17)*vec2(.46,.50)+vec2(.012,.02),0.);n=Q;u=T;w=P;gl_Position=clip(see(p));gl_Position.z=-P.z*.5;}';
  var silk = prog(VC, GOBO + 'in vec4 n;in vec2 u;in vec3 w;out vec4 c;uniform sampler2D hue;uniform float px,sun,fade;' +
    'void main(){vec3 a=texture(hue,vec2((1.-u.y)*.40+.008,.5)).rgb,N=normalize(n.xyz);if(N.z<0.)N=-N;vec2 f=u*vec2(1.,1.05);float w1=vn(f*vec2(9.,3.)+3.),dx=vn(f*vec2(9.,3.)+vec2(3.05,3.))-w1;N=normalize(N+vec3(-dx*1.6+(vn(f*vec2(46.,7.))-.5)*.10,(vn(f*vec2(12.,24.))-.5)*.07,0.));' +
    'vec3 L=normalize(vec3(-.42,-.50,.76));float d=max(dot(N,L),0.)/.758,sky=.5-.5*N.y;float s=.24+.70*d+.07*sky;float ao=clamp(1.-max(n.w,0.)*9.,.45,1.);s*=ao;s*=mix(1.,.66,shade(w.xy+vec2(-.10,-.12),1.9)*sun);' +
    'vec3 H=normalize(L+vec3(0,0,1)),T=normalize(vec3(.05,1.,0)-N*N.y);float th=dot(T,H),sp=pow(max(1.-th*th,0.),26.)*pow(max(dot(N,H),0.),14.);vec3 T2=normalize(vec3(1,0,0)-N*N.x);float t2=dot(T2,H);sp+=.45*pow(max(1.-t2*t2,0.),50.)*pow(max(dot(N,H),0.),30.);' +
    'float g=dot(a,vec3(.3,.6,.1));vec3 col=pow(max(a,vec3(.0006)),vec3(1.+.30*clamp(1.-s,-.2,1.)))*s;col+=(vec3(1.,.97,.9)*.6+a*.8)*sp*ao*(.035+.085*(1.-g));col+=a*vec3(1.,.93,.82)*.05*(1.-clamp(d,0.,1.));' +
    'vec2 th2=u*vec2(210.,220.);float vis=clamp(1.6-210./px*1.1,0.,1.);float we=(sin(th2.x*6.283)*.5+sin(th2.y*6.283)*.5);col*=1.+we*.055*vis;col*=1.+(vn(vec2(u.x*170.,u.y*5.))-.5)*.07;' +
    'float ex=min(u.x,1.-u.x),hy=1.-u.y,e=1.5/px;float hem=max(smoothstep(.013+e,.013,ex),smoothstep(.030+e,.030,hy));float line=max(smoothstep(e*1.2,0.,abs(ex-.013)),max(smoothstep(e*1.2,0.,abs(hy-.030)),smoothstep(e*1.2,0.,abs(u.y-.026))));col*=1.-.10*hem*0.6-.20*line;' +
    'float st=smoothstep(.40,.30,abs(fract(u.x*64.)-.5))*smoothstep(e*1.3,e*.3,abs(hy-.024));col=mix(col,col*1.35+.03,st*.55);c=done(col);c*=fade;}');
  var shad = prog(VC, 'in vec4 n;in vec2 u;in vec3 w;out vec4 c;uniform sampler2D hue;uniform float fade;void main(){vec3 a=texture(hue,vec2((1.-u.y)*.40+.008,.5)).rgb;c=vec4(a,1.)*fade;}');
  var blur = prog(FULL, 'in vec2 uv;out vec4 c;uniform sampler2D a;uniform vec2 d;void main(){c=texture(a,uv)*.227;c+=(texture(a,uv+d*1.385)+texture(a,uv-d*1.385))*.316;c+=(texture(a,uv+d*3.231)+texture(a,uv-d*3.231))*.0703;}');
  var SW = 1, SH = 1, sa, sb, fa, fb;

  /* ---------- Rope and pegs ---------- */
  var ropeP = prog(CAM + 'uniform float shad;out vec2 q;out float X;void main(){float i=float(gl_VertexID>>1)/48.,s=float(gl_VertexID&1)*2.-1.;float hw=S.x*.5/cam.z+.1;X=cam.x-hw+2.*hw*i;q=vec2(i,s);float y=-.014*X*X;vec2 p=see(vec3(X+shad*.09,y+shad*.105,0.));p.y+=s*max(1.7,cam.z*.0095);gl_Position=clip(p);}', 'in vec2 q;in float X;out vec4 c;uniform float off,shad,px;void main(){float a=smoothstep(1.,.72,abs(q.y));if(shad>.5){c=vec4(vec3(.2),1.)*a*.7;return;}float k=(X-off)*46.+q.y*.42,f=abs(fract(k)-.5)*2.;float l=(1.-.6*q.y*q.y)*(1.-.34*q.y)*(.52+.62*smoothstep(0.,.7,f))*(1.+(h1(floor(vec2(k*9.,q.y*5.)))-.5)*.18);c=vec4(en(vec3(.60,.52,.39)*l),1.)*a;}');
  var pegT = (function () {
    var c = document.createElement('canvas'), g = c.getContext('2d'), i, s = 5; c.width = 96; c.height = 256; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function leg(x0, x1, b0, b1, lite) { g.save(); g.beginPath(); g.moveTo(x0, 14); g.quadraticCurveTo(x0, 5, x0 + 9, 5); g.lineTo(x1 - 9, 5); g.quadraticCurveTo(x1, 5, x1, 14); g.lineTo(b1, 240); g.quadraticCurveTo((b0 + b1) / 2, 256, b0, 240); g.closePath(); g.clip(); var q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, lite ? '#efd3a4' : '#c79a63'); q.addColorStop(.35, lite ? '#e0bd88' : '#c08f57'); q.addColorStop(1, lite ? '#b98a54' : '#8f6236'); g.fillStyle = q; g.fillRect(0, 0, 96, 256); for (i = 0; i < 40; i++) { g.strokeStyle = 'rgba(' + (rnd() > .5 ? '110,66,28,' : '255,232,190,') + (.05 + rnd() * .15) + ')'; g.lineWidth = .8 + rnd() * 1.4; var x = x0 + rnd() * (x1 - x0); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rnd() * 6 - 3, 90, x + rnd() * 6 - 3, 170, x + rnd() * 5 - 2, 256); g.stroke(); } g.fillStyle = 'rgba(60,30,8,.30)'; g.fillRect(0, 238, 96, 20); g.restore(); }
    leg(44, 80, 46, 76, 0); leg(16, 54, 20, 50, 1); g.strokeStyle = 'rgba(60,34,12,.5)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(53, 12); g.lineTo(49, 244); g.stroke();
    g.fillStyle = 'rgba(50,28,8,.35)'; g.fillRect(10, 118, 76, 9); for (i = 0; i < 4; i++) { var y = 88 + i * 8, q = g.createLinearGradient(0, y, 0, y + 8); q.addColorStop(0, '#73777c'); q.addColorStop(.35, '#f2f5f7'); q.addColorStop(1, '#5c6066'); g.fillStyle = q; g.beginPath(); g.roundRect ? g.roundRect(9, y, 78, 7.4, 3.6) : g.rect(9, y, 78, 7.4); g.fill(); }
    var t = gl.createTexture(); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); par(0, true); gl.generateMipmap(gl.TEXTURE_2D); return { t: t, c: c };
  })();
  var pegP = prog(RECT, 'in vec2 q;out vec4 c;uniform sampler2D a;uniform float shad;void main(){vec4 k=texture(a,q*.5+.5);c=shad>.5?vec4(vec3(.2),1.)*k.a*.8:k;}');

  /* ---------- The bowl of dye ---------- */
  var RN = 72, ha = new Float32Array(RN * RN), hb = new Float32Array(RN * RN), wet = tex(RN, RN, gl.R16F, ha, gl.RED, gl.FLOAT), cmT = tex(256, 1, gl.R16F, new Float32Array(256), gl.RED, gl.FLOAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  function water() { var x, y, k, n = RN, a = ha, b = hb, m = n / 2; for (y = 1; y < n - 1; y++) for (x = 1; x < n - 1; x++) { k = y * n + x; var X = (x - m) / m, Y = (y - m) / m; if (X * X + Y * Y > .97) { b[k] = 0; continue; } b[k] = ((a[k - 1] + a[k + 1] + a[k - n] + a[k + n]) * .5 - b[k]) * .972; } ha = b; hb = a; }
  function drip(x, y, v, w) { var m = RN / 2, cx = m + x * m, cy = m + y * m, r = w || 2.4, i, j; for (j = Math.max(1, cy - 7 | 0); j < Math.min(RN - 1, cy + 8); j++) for (i = Math.max(1, cx - 7 | 0); i < Math.min(RN - 1, cx + 8); i++) ha[j * RN + i] += v * Math.exp(-((i - cx) * (i - cx) + (j - cy) * (j - cy)) / (r * r)); }
  var bowl = prog(RECT, GOBO + 'in vec2 q;out vec4 c;uniform sampler2D wet,cm;uniform vec4 R;uniform vec2 tip,lean;uniform float dep,px,stick,ring,sun;' +
    'float cap(vec2 p,vec2 a,vec2 b,out float k){vec2 d=b-a;k=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*k);}' +
    'vec4 o;void lay(vec3 k,float a){float n=max(o.a,a);o.rgb=mix(o.rgb,k,n>.001?clamp(a/n,0.,1.):0.);o.a=n;}vec3 dyeAt(vec2 l,float amt){float rr=length(l),n=fb(l*2.3+vec2(t*.05,-t*.04)),m=fb(l*3.1+n*1.9-t*.035);float near=exp(-dot(l-tip,l-tip)*26.);float s=clamp(rr/.94,0.,1.),h=atan(l.y,l.x);h+=(m-.5)*.34*amt*(1.-near)*smoothstep(.12,.5,rr);s=clamp(s+(n-.5)*.22*amt*(1.-near)*smoothstep(0.,.3,rr),0.,1.);return ok(dep,texture(cm,vec2(h/6.2831853,.5)).r*s,h);}' +
    'void main(){vec2 p=q*vec2(1.40,2.60)+vec2(0.,-.10);float e=1.6/px,r=length(p);o=vec4(0);float ry=R.w/2.60/(R.z/1.40);' +
    /* outside of the bowl */
    'float bd=9.,bt=0.;for(int i=0;i<=30;i++){float f=float(i)/30.;float dd=length(p-vec2(0.,.80*f))-mix(1.,.60,pow(f,1.7));if(dd<bd){bd=dd;bt=f;}}float ba=smoothstep(e,-e,bd);vec3 white=vec3(.80,.80,.775);' +
    'float nx=p.x/max(mix(1.,.60,pow(bt,1.7)),.1),li=.62+.40*sqrt(max(0.,1.-pow(nx+.34,2.)))-.34*smoothstep(.2,1.,nx);float und=smoothstep(.1,1.,bt);vec3 col=white*li*(1.-.46*und);col+=smoothstep(.10,.0,abs(nx+.46))*.13*(1.-und);col*=mix(1.,.75,shade(p*.6+4.,1.8)*sun);' +
    'o=vec4(col,ba);' +
    /* inside */
    'float in1=smoothstep(.945+e,.945-e,r);vec2 lc=vec2(0.,.085);float lr=length(p-lc)/.862;float iw=.60+.30*smoothstep(-.9,.9,p.x*.75+p.y*.5);iw*=1.-.35*smoothstep(1.35,.98,lr)*(1.-smoothstep(-.6,.6,p.y));vec3 inn=white*iw;inn*=mix(1.,.74,shade(p*.6+4.,1.8)*sun);vec2 l=(p-lc)/.862;' +
    'vec3 edge=dyeAt(l*.90/max(lr,.9),.4);inn=mix(inn,inn*(edge*.75+.25),.42*smoothstep(1.42,1.,lr));lay(inn,in1);' +
    /* the dye */
    'if(lr<1.03){vec2 hu=l*.5+.5;float E=1./72.;float h0=texture(wet,hu).r,hx=texture(wet,hu+vec2(E,0)).r-texture(wet,hu-vec2(E,0)).r,hy=texture(wet,hu+vec2(0,E)).r-texture(wet,hu-vec2(0,E)).r;vec2 g=vec2(hx,hy);g+=.05*vec2(cos(l.x*9.+t*1.1+l.y*4.),sin(l.y*8.-t*.9+l.x*5.))*.35;' +
    'vec3 d=dyeAt(l-g*.05,1.);vec3 n=normalize(vec3(-g*1.7,1.));d*=1.+clamp(dot(n.xy,vec2(-.5,-.62)),-.3,.34);d*=1.-.30*smoothstep(.72,1.,lr);d*=mix(1.,.80,shade(p*.6+4.,2.)*sun);float gl=pow(max(dot(n,normalize(vec3(-.30,-.36,1.35))),0.),420.);vec2 w=l+n.xy*.9;float win=smoothstep(.95,.15,length((w-vec2(-.42,-.50))*vec2(1.,1.5)));float cut=1.-smoothstep(.12,.42,textureLod(leaf,w*.30+vec2(.1,.52)+vec2(sin(t*.5)*.008,0.),.6).r);d=mix(d,vec3(.90,.94,.97),win*cut*.20);d+=gl*.5+max(0.,h0)*.05;' +
    'd+=.16*smoothstep(.035,.0,abs(lr-.985))*(.5+.5*p.y);' +
    /* where the stick stands */
    'float rg=length((l-tip));d=mix(d,vec3(1.),ring*smoothstep(.012+e,.004,abs(rg-.105))*.85);d*=1.-ring*.25*smoothstep(.03,.0,abs(rg-.125));o.rgb=mix(o.rgb,d,smoothstep(1.+e,1.-e,lr));}' +
    /* rolled rim, dark blue as on old enamel */
    'float rm=abs(r-.97);float ra=smoothstep(.036+e,.036-e,rm);if(ra>0.){float k=(r-.97)/.036;vec2 dir=p/max(r,.01);float z=sqrt(max(0.,1.-k*k));vec3 n=vec3(dir*k,z);float lm=.35+.75*max(0.,dot(n,normalize(vec3(-.5,-.6,.62))));float chip=smoothstep(.70,.74,vn(dir*7.+2.))*smoothstep(.2,.6,vn(dir*31.));vec3 b=mix(vec3(.016,.030,.085),vec3(.10,.06,.045),chip);vec3 rc=b*lm*1.7+pow(max(0.,dot(n,normalize(vec3(-.42,-.5,.95)))),50.)*.65;lay(rc,ra);}' +
    /* a stick to stir with */
    'if(stick>.01){vec2 T0=tip*.862+lc,A=vec2(T0.x,T0.y*ry),P=vec2(p.x,p.y*ry),B=A+lean;float k,k2;float ds=cap(P-vec2(.035,.050),A,A+lean*vec2(1.3,.42),k2);float sh=smoothstep(.075,.0,ds)*in1*.36*stick*smoothstep(.0,.10,k2);o.rgb*=1.-sh;float dd=cap(P,A,B,k);float wd=mix(.026,.033,k);float a=smoothstep(wd+e,wd-e,dd)*stick;vec2 ax=normalize(lean),nr=vec2(-ax.y,ax.x);float ac=clamp(dot(P-A,nr)/wd,-1.,1.);float gn=vn(vec2(k*7.,ac*3.+k))*.5+vn(vec2(k*36.,ac*9.))*.3;vec3 wood=mix(vec3(.58,.38,.20),vec3(.36,.205,.095),gn)*(.42+.80*sqrt(max(0.,1.-pow(ac+.42,2.)*.6)));vec3 dip=ok(dep,texture(cm,vec2(atan(tip.y,tip.x)/6.2831853,.5)).r*min(length(tip)/.94,1.),atan(tip.y,tip.x));wood=mix(wood,dip*(.45+.6*sqrt(max(0.,1.-ac*ac))),smoothstep(.27,.18,k+.03*vn(P*40.)));lay(wood,a);}' +
    'c=vec4(en(o.rgb),1.)*o.a;}');

  /* ---------- Drops from the hem ---------- */
  var dropP = prog(RECT, 'in vec2 q;out vec4 c;uniform vec3 dye;void main(){vec2 p=q*vec2(1.,1.35);p.x*=1.+.55*max(0.,-p.y);float r=length(p),a=smoothstep(1.,.84,r);vec3 k=dye*(.62+.5*smoothstep(.9,-.5,p.x+p.y))+pow(max(0.,1.-length(p-vec2(-.3,-.15))*2.6),2.)*.8;c=vec4(en(k),1.)*a;}');

  /* ---------- The label: every letter is made of threads ---------- */
  var labP = prog('uniform vec4 R;uniform float r,flip,shad;uniform vec2 S;out vec2 q;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1);q=vec2(a.x*2.-1.,a.y);float cf=cos(flip),sf=sin(flip);vec2 d=vec2(q.x*R.z*(1.+sf*.16*a.y),a.y*2.*R.w*cf);vec2 c=vec2(cos(r),sin(r));if(shad>.5){d*=vec2(1.03,1.02);d+=vec2(5.,8.);}vec2 p=R.xy+vec2(d.x*c.x-d.y*c.y,d.x*c.y+d.y*c.x);gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}',
    'in vec2 q;out vec4 c;uniform sampler2D a;uniform vec4 R;uniform vec3 one,two;uniform float shad,flip,band,cell,dp,t,solo,sharp;' +
    'void main(){vec2 sz=vec2(R.z*2.,R.w*2.),p=vec2((q.x*.5+.5)*sz.x,q.y*sz.y);vec2 ed=min(p,sz-p);if(shad>.5){float m=min(ed.x,ed.y);c=vec4(vec3(.05,.04,.03),1.)*smoothstep(0.,14.,m)*.34;return;}' +
    'vec2 ce=vec2(cell,cell*1.12),id=floor(p/ce),f=fract(p/ce);vec2 at=p/sz;float ink=smoothstep(.16,.80,texture(a,at,-.7).r)*(1.-sharp);float bd=clamp((band-p.y)*dp+.5,0.,1.);float lu=1.;' +
    'vec3 ground=vec3(.845,.805,.715),th=mix(one,two,step(sz.x*.5,p.x));if(solo>.5)th=one;' +
    'float over=mod(id.x+id.y*2.,5.)<1.?1.:0.;float raised=max(ink,bd*.6);vec3 col=mix(ground,vec3(.018,.021,.042),ink);col=mix(col,th,bd);' +
    'float across=ink>.45||bd>.5?f.y:f.x;float round_=.70+.42*sqrt(max(0.,1.-pow(across*2.-1.,2.)));float vis=clamp(cell*dp*.62-.45,0.,1.);float tw=1.+(h1(id)-.5)*.10;lu=mix(1.,round_,vis*mix(.72,.34,ink))*tw;lu*=1.-over*.13*vis*(1.-raised);' +
    'float up=texture(a,at-vec2(0.,ce.y*1.2/sz.y)).r*(1.-sharp);lu*=1.-.13*clamp(up-ink,0.,1.);' +
    'float wav=sin(q.x*3.4+.6)*.5+sin(q.y*5.+q.x*2.)*.35;lu*=1.+.055*wav*(1.-bd);float sh=pow(max(0.,1.-abs(q.x*.9+q.y*.55-.35+.05*wav)*1.5),3.);col=col*lu+sh*.055*(1.-ink*.6)*(1.-bd);' +
    'float rib=smoothstep(4.5,3.2,ed.x);col*=1.-.26*rib*(.5+.5*sin(p.y*2.1));float fold=smoothstep(7.,0.,p.y);col*=1.-.26*fold;' +
    'vec2 k=vec2(min(p.x,sz.x-p.x)-9.,p.y-6.);float s1=smoothstep(1.5,.6,abs(k.y-.35*k.x+1.))*smoothstep(8.,6.5,abs(k.x)),s2=smoothstep(1.5,.6,abs(k.y+.35*k.x-1.))*smoothstep(8.,6.5,abs(k.x));col=mix(col,vec3(.70,.66,.58),max(s1,s2)*.0+0.);col=mix(col,vec3(.93,.90,.82),max(s1,s2)*.9);' +
    'float back_=step(1.5708,flip);col=mix(col,ground*.72,back_);col*=.80+.24*cos(flip);float al=smoothstep(0.,1.,ed.x)*smoothstep(0.,1.,ed.y);c=vec4(en(col*1.02),1.)*al;}');
  var labT = tex(2, 2), labS = [1, 1];

  /* ---------- One frame ---------- */
  function rect(u, x, y, w, h, r) { gl.uniform4f(u.R, x, y, w, h); gl.uniform1f(u.r, r || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function see(v, x, y, z) { var c = v.cam, sx = W / 2 + (x - c.x) * c.z, sy = c.y + y * c.z, vx = W / 2, vy = c.y + c.z * .4, k = 1 + (z || 0) * .16; return [vx + (sx - vx) * k, vy + (sy - vy) * k]; }
  function camera(u, v) { gl.uniform3f(u.cam, v.cam.x, v.cam.y, v.cam.z); }
  function sheets(p, v, castOn) { v.cloths.forEach(function (c, i) { if (!pool[i]) return; var u = use(p); camera(u, v); gl.uniform1f(u.shad, castOn ? 1 : 0); put(0, pool[i].h, u.hue); gl.uniform1f(u.fade, c.fade === undefined ? 1 : c.fade); if (!castOn) { put(1, leafT, u.leaf); gl.uniform1f(u.t, v.t); gl.uniform1f(u.sun, v.dapple); gl.uniform1f(u.px, v.cam.z * D); } gl.bindVertexArray(pool[i].a); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }); gl.bindVertexArray(vao); }
  function pegs(v, castOn) { var u = use(pegP), h = v.cam.z * .064; put(0, pegT.t, u.a); gl.uniform1f(u.shad, castOn ? 1 : 0); v.pegs.forEach(function (p) { var s = see(v, p.x + (castOn ? .075 : 0), p.y + (castOn ? .09 : 0), castOn ? 0 : .03); rect(u, s[0], s[1], h * .375, h, p.r); }); }
  var hist = new Float32Array(256);
  function draw(v) {
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(vao);
    v.cloths.forEach(function (c, i) { if (!pool[i]) return; gl.bindBuffer(gl.ARRAY_BUFFER, pool[i].b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, c.out); for (var k = 0; k < 64; k++) { hist[k * 4] = c.hue[k * 3]; hist[k * 4 + 1] = c.hue[k * 3 + 1]; hist[k * 4 + 2] = c.hue[k * 3 + 2]; hist[k * 4 + 3] = 1; } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pool[i].h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 64, 1, gl.RGBA, gl.FLOAT, hist); });
    /* shade on the wall */
    gl.viewport(0, 0, SW, SH); gl.bindFramebuffer(gl.FRAMEBUFFER, fa); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); sheets(shad, v, true); var u = use(ropeP); camera(u, v); gl.uniform1f(u.shad, 1); gl.uniform1f(u.off, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 98); pegs(v, true); gl.disable(gl.BLEND);
    for (var n = 0; n < 2; n++) { u = use(blur); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); put(0, sa, u.a); gl.uniform2f(u.d, (1 + n) / SW, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, fa); put(0, sb, u.a); gl.uniform2f(u.d, 0, (1 + n) / SH); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindTexture(gl.TEXTURE_2D, sa); gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
    u = use(back); camera(u, v); put(0, wallT, u.wall); put(1, stoneT, u.stone); put(2, sa, u.sh); put(3, leafT, u.leaf); gl.uniform1f(u.t, v.t); gl.uniform1f(u.sun, 1); gl.uniform1f(u.wide, WX); gl.uniform1f(u.ledge, v.ledge); var b = v.bowl; gl.uniform4f(u.bowl, b.x, b.y, b.on ? b.rx : 0, b.ry); gl.uniform3fv(u.dye, v.dye); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    u = use(ropeP); camera(u, v); gl.uniform1f(u.shad, 0); gl.uniform1f(u.off, v.line); gl.uniform1f(u.px, D); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 98);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); sheets(silk, v, false); gl.disable(gl.DEPTH_TEST); pegs(v, false);
    if (b.on) {
      if (!v.calm) water(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, wet); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, RN, RN, gl.RED, gl.FLOAT, ha); gl.bindTexture(gl.TEXTURE_2D, cmT); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 1, gl.RED, gl.FLOAT, v.cm);
      u = use(bowl); put(0, wet, u.wet); put(1, cmT, u.cm); put(2, leafT, u.leaf); gl.uniform1f(u.t, v.t); gl.uniform1f(u.sun, .8); gl.uniform1f(u.dep, v.L); gl.uniform1f(u.px, b.rx * D); gl.uniform2f(u.tip, v.tip[0], v.tip[1]); gl.uniform2f(u.lean, v.lean[0], v.lean[1]); gl.uniform1f(u.stick, v.stick); gl.uniform1f(u.ring, v.ring); rect(u, b.x, b.y - b.ry * .10, b.rx * 1.40, b.ry * 2.60);
    }
    v.drops.forEach(function (d) { u = use(dropP); gl.uniform3fv(u.dye, v.dye); rect(u, d.x, d.y, d.r, d.r * 1.35); });
    var l = v.label; if (l && l.on) for (n = 1; n >= 0; n--) { u = use(labP); put(0, labT, u.a); gl.uniform1f(u.shad, n); gl.uniform1f(u.flip, l.flip); gl.uniform1f(u.band, l.band); gl.uniform1f(u.cell, l.cell); gl.uniform1f(u.dp, D); gl.uniform1f(u.solo, l.solo ? 1 : 0); gl.uniform1f(u.sharp, l.sharp || 0); gl.uniform3fv(u.one, l.one); gl.uniform3fv(u.two, l.two); rect(u, l.x, l.y, l.w / 2, l.h / 2, l.r); }
  }
  return {
    draw: draw, see: see, drip: drip, peg: pegT.c,
    size: function (w, h, d) { W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); var k = Math.min(1, 340 / Math.max(w, h)); SW = Math.max(8, Math.round(w * k)); SH = Math.max(8, Math.round(h * k)); [sa, sb].forEach(function (t) { if (t) gl.deleteTexture(t); }); [fa, fb].forEach(function (f) { if (f) gl.deleteFramebuffer(f); }); sa = tex(SW, SH, 0, 0, 0, 0, 0, true); gl.generateMipmap(gl.TEXTURE_2D); fa = fbo(sa); sb = tex(SW, SH); fb = fbo(sb); gl.bindFramebuffer(gl.FRAMEBUFFER, null); },
    label: function (c) { gl.bindTexture(gl.TEXTURE_2D, labT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, c); par(0, true); gl.generateMipmap(gl.TEXTURE_2D); labS = [c.width, c.height]; },
    calm: function () { ha.fill(0); hb.fill(0); }, stop: function () { var e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); }
  };
};

/* The simple stand-in for browsers without WebGL: the same line, silk, bowl and label, drawn flat. Takes the same calls as ToneGL. */
window.ToneFlat = function (cv) {
  'use strict';
  var g = cv.getContext('2d'), W = 1, H = 1, D = 1, lab = null, T = window.Tone, NX = window.Silk.NX, NY = window.Silk.NY, rope = window.Silk.rope;
  function css(c, k) { k = k === undefined ? 1 : k; return 'rgb(' + c.map(function (x) { return Math.round(T.enc(x * k) * 255); }).join() + ')'; }
  function see(v, x, y) { return [W / 2 + (x - v.cam.x) * v.cam.z, v.cam.y + y * v.cam.z]; }
  function sheet(v, c) {
    var o = c.out, i, j, z = v.cam.z, k, a, b; function P(i, j) { k = (j * NX + i) * 7; return see(v, o[k], o[k + 1]); }
    g.save(); g.translate(z * .05, z * .06); g.beginPath(); for (i = 0; i < NX; i++) { a = P(i, 0); g[i ? 'lineTo' : 'moveTo'](a[0], a[1]); } for (j = 1; j < NY; j++) { a = P(NX - 1, j); g.lineTo(a[0], a[1]); } for (i = NX - 2; i >= 0; i--) { a = P(i, NY - 1); g.lineTo(a[0], a[1]); } for (j = NY - 2; j > 0; j--) { a = P(0, j); g.lineTo(a[0], a[1]); } g.closePath(); g.fillStyle = 'rgba(50,45,38,.26)'; g.fill(); g.restore();
    for (j = 0; j < NY - 1; j += 5) for (i = 0; i < NX - 1; i++) { var e = Math.min(NY - 1, j + 5), m = (j * NX + i) * 7, h = Math.min(63, Math.round((1 - j / NY) * 25)) * 3, s = .80 + .30 * Math.max(0, -o[m + 3] * .55 + o[m + 5] * .72); g.fillStyle = css([c.hue[h], c.hue[h + 1], c.hue[h + 2]], s); g.beginPath(); a = P(i, j); g.moveTo(a[0] - .4, a[1] - .4); b = P(i + 1, j); g.lineTo(b[0] + .4, b[1] - .4); b = P(i + 1, e); g.lineTo(b[0] + .4, b[1] + .4); b = P(i, e); g.lineTo(b[0] - .4, b[1] + .4); g.fill(); }
  }
  function draw(v) {
    var i, r, b = v.bowl, l = v.label, q; g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = '#d5cfc3'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,250,238,.35)'; g.beginPath(); g.moveTo(0, H * .1); g.lineTo(W, -H * .25); g.lineTo(W, H * .45); g.lineTo(0, H * .85); g.fill(); g.fillStyle = '#bfb7a8'; g.fillRect(0, v.ledge, W, H); g.fillStyle = 'rgba(70,60,45,.35)'; g.fillRect(0, v.ledge - 3, W, 3);
    g.strokeStyle = '#8b7a5c'; g.lineWidth = Math.max(3, v.cam.z * .016); g.beginPath(); for (i = 0; i <= 20; i++) { var x = v.cam.x + (i / 20 - .5) * (W / v.cam.z + .2); q = see(v, x, rope(x)); g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } g.stroke();
    v.cloths.forEach(function (c) { sheet(v, c); }); v.pegs.forEach(function (p) { q = see(v, p.x, p.y); g.save(); g.translate(q[0], q[1]); g.rotate(p.r); g.fillStyle = '#c1915a'; g.fillRect(-v.cam.z * .017, -v.cam.z * .06, v.cam.z * .034, v.cam.z * .12); g.fillStyle = '#7d7f82'; g.fillRect(-v.cam.z * .02, -v.cam.z * .02, v.cam.z * .04, v.cam.z * .014); g.restore(); });
    if (b.on) {
      g.save(); g.translate(b.x, b.y); g.scale(b.rx, b.ry); g.fillStyle = '#b9b6ae'; g.beginPath(); g.ellipse(0, .55, .80, .84, 0, 0, 7); g.fill(); g.fillStyle = '#1d2a4a'; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.fillStyle = '#e9e7e0'; g.beginPath(); g.arc(0, 0, .945, 0, 7); g.fill(); g.translate(0, .085); g.scale(.862, .862); g.beginPath(); g.arc(0, 0, .98, 0, 7); g.clip();
      for (i = 0; i < 72; i++) { var h = (i + .5) / 72 * Math.PI * 2, C = v.cm[Math.floor((i + .5) / 72 * 256)]; for (r = 8; r > 0; r--) { g.fillStyle = css(T.lin(v.L, C * Math.min(1, (r - .5) / 7.5), h).map(function (x) { return Math.max(0, x); })); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r / 8, h - .052, h + .052); g.fill(); } }
      g.restore(); g.save(); g.translate(b.x + v.tip[0] * .862 * b.rx, b.y + (v.tip[1] * .862 + .085) * b.ry); g.lineCap = 'round'; g.strokeStyle = '#7d4f28'; g.lineWidth = 9; if (v.stick > .3) { g.beginPath(); g.moveTo(0, 0); g.lineTo(v.lean[0] * b.rx, v.lean[1] * b.rx); g.stroke(); } g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.stroke(); g.restore();
    }
    if (l && l.on && lab && Math.cos(l.flip) > 0) { g.save(); g.translate(l.x, l.y); g.rotate(l.r); g.scale(1, Math.cos(l.flip)); g.fillStyle = 'rgba(40,30,20,.25)'; g.fillRect(-l.w / 2 + 5, 6, l.w, l.h); g.fillStyle = '#ece7db'; g.fillRect(-l.w / 2, 0, l.w, l.h); g.fillStyle = css(l.one); g.fillRect(-l.w / 2, 0, l.solo ? l.w : l.w / 2, l.band); if (!l.solo) { g.fillStyle = css(l.two); g.fillRect(0, 0, l.w / 2, l.band); } g.globalCompositeOperation = 'multiply'; g.drawImage(lab, -l.w / 2, 0, l.w, l.h); g.restore(); }
  }
  return {
    draw: draw, see: see, drip: function () {}, calm: function () {}, stop: function () {}, size: function (w, h, d) { W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); },
    label: function (c) { lab = document.createElement('canvas'); lab.width = c.width; lab.height = c.height; var q = lab.getContext('2d'); q.filter = 'none'; q.drawImage(c, 0, 0); q.globalCompositeOperation = 'difference'; q.fillStyle = '#fff'; q.fillRect(0, 0, lab.width, lab.height); }
  };
};

/* Remember this color. One person picks a color that means something. The other sees it for three seconds, dyes a white piece of silk to match from memory, and then reads what the color was.
   tone-color.js does the color, tone-cloth.js the silk, tone-gl.js the picture, tone-flat.js the simple stand-in. The color and the words come from the link after "#d=". Nothing is uploaded, and a photo used to pick a color never leaves the device. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, T = window.Tone, Silk = window.Silk, PI2 = Math.PI * 2, MAX = { m: 70, x: 120, n: 18 }, RAW = 'efebe2', FACE = '"Tone Label", Georgia, serif', RM = window.Motion.reduce, OFF = 2.1, SIDE = .452;
  var cv = $('art'), fx = $('fx'), stage = $('stage'), reel = $('reel'), R = null, flat = false, why = '', P, S = { k: '1f6f78', m: '', x: '', to: '', f: '', b: '' }, W = 0, H = 0, D = 1, level = 0, mode = '', was = '', TR = window.SurpriseTry, trying = false, told = 0;
  /* What the try-out asks for: not the color in the form, because that one is in plain sight. */
  var SAMPLE = { k: 'e07b39', m: 'The kitchen we painted twice' };
  if ((navigator.connection || {}).saveData) Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) { v.removeAttribute('data-src'); });
  function cl(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function str(x) { return typeof x === 'string' ? x : ''; }
  var phone = Math.min(screen.width, screen.height) < 600, BUDGET = phone ? [2.2e6, 1.2e6, .6e6] : [3.4e6, 2.2e6, 1.4e6]; if ((navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) level = 1;
  function size(force) { var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || !R) return; var d = Math.min(devicePixelRatio || 1, 3, Math.sqrt((flat ? 1.6e6 : BUDGET[level]) / (w * h))); if (!force && w === W && h === H && d === D) return; var moved = w !== W || h !== H; W = w; H = h; D = d; R.size(w, h, d); if (moved) { jump = true; yarnKey = ''; if (label.on) weave(); } }

  /* ---------- Getting ready ---------- */
  var ready = false, asked = false;
  function simple(r) { if (flat) return; why = r; var old = R; flat = true; if (old) try { old.stop(); } catch (e) {} R = window.ToneFlat(fx); stage.classList.add('is-flat'); size(true); if (label.on) weave(); if (!ready) arrived(); }
  function load() {
    if (asked) return; asked = true; var font = document.fonts ? Promise.all([document.fonts.load('30px "Tone Label"'), document.fonts.load('700 14px "Bricolage Grotesque"')]).catch(function () {}) : Promise.resolve();
    Promise.race([font, new Promise(function (ok) { setTimeout(ok, 1800); })]).then(function () { try { R = window.ToneGL(cv, { small: phone || level > 0 }); } catch (e) { simple('nogl'); return; } cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); simple('lost'); }); size(true); arrived(); });
    font.then(function () { if (label.on) weave(); });
  }
  function melt() { var w = $('wait'); if (!w || w.hidden) return; if (RM) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }
  function arrived() { ready = true; stage.classList.add('is-in'); melt(); if (P && P.state) start(); }

  /* ---------- Where everything goes ---------- */
  function plan(k, raw) {
    var full = P.isRecipient || mode === 'play', low = H <= 480 && W > H * 1.2, fs = cl(Math.min(W * .053, H * .032), 18.2, 28), top = full && !low ? 62 + fs * 3.3 + 16 : 44, o = { x: 0, ledge: H + 80, bowl: { x: W / 2, y: H + 420, rx: Math.min(W * .4, 250), ry: Math.min(W * .24, 150) } }, z, ry, sy, room;
    if (k === 'tune') {
      if (low) { z = Math.min(W * .27, (H - 74) / Silk.H); o.x = (.5 - .475) * W / z; o.y = 40; ry = Math.min(W * .17 * .6, (H - 118) / 2.5); o.bowl = { x: W * .805, y: 58 + ry, rx: ry / .6, ry: ry }; o.strip = [W * .805 - Math.min(W * .17, 170), H - 62, Math.min(W * .34, 340)]; }
      else { sy = H - (full ? 80 : 18) - 48; room = sy - 20 - top; ry = Math.min(W * .42 * .6, room * .20, 150); z = Math.min((room - ry * 2.25) / Silk.H, W * .80, 560); o.y = top + Math.max(0, (room - ry * 2.25 - z * Silk.H) * .4); o.bowl = { x: W / 2, y: sy - 20 - ry * 1.47, rx: ry / .6, ry: ry }; var sw = Math.min(W - 32, 470); o.strip = [(W - sw) / 2, sy, sw]; }
      o.ledge = low ? H * .40 : o.bowl.y - o.bowl.ry * 1.22; o.z = z; return o;
    }
    if (k === 'look') { z = low ? Math.min(W * .4, (H - 74) / Silk.H) : Math.min(W * .80, (H - top - 130) / Silk.H, 640); o.z = z; o.y = low ? 40 : top + Math.max(0, (H - top - 110 - z * Silk.H) * .34); o.x = low ? -.05 * W / z : 0; o.ledge = H - (low ? 14 : 58); return o; }
    room = H - top - (trying ? W >= 640 ? 100 : 176 : full ? (W < 480 ? 130 : 84) : 24); var one = k === 'solo'; z = low ? Math.min(W * (one ? .26 : .19), (H - 60) * .62) : Math.min(W * (one ? .60 : .475), room * (one ? .52 : .46), one ? 430 : 350); o.z = z; o.y = low ? 38 : top; o.x = low ? .01 * W / z : 0; o.ledge = H - (low ? 12 : 54); o.low = low; o.room = room; o.top = top; if (!low && !raw && label.on && !label.tag) o.y += label.free; return o;
  }
  var cam = { x: 0, y: 0, z: 300 }, ledge = 0, bowl = { x: 0, y: 0, rx: 100, ry: 60, on: false }, where = 'look', goal = null, jump = true;
  function go(k, now) { where = k; if (now) jump = true; }
  function camera(dt) { goal = plan(where); var k = jump || RM ? 1 : 1 - Math.exp(-dt * 3.4); jump = false; cam.x += (goal.x - cam.x) * k; cam.y += (goal.y - cam.y) * k; cam.z += (goal.z - cam.z) * k; ledge += (goal.ledge - ledge) * k; ['x', 'y', 'rx', 'ry'].forEach(function (a) { bowl[a] += (goal.bowl[a] - bowl[a]) * k; }); bowl.on = bowl.y - bowl.ry * 2 < H; }

  /* ---------- What hangs on the line ---------- */
  var mine = null, their = null, pair = [], flying = [], drops = [], line = 0, lineV = 0;
  function hang(x, hex) { var s = new Silk(x, RM); s.dye(T.rgb(hex), true); s.to = x; return s; }
  function glide(s, dt, v) { if (!s) return; var d = s.to - s.x; if (!d) return; var m = RM || Math.abs(d) < .0008 ? d : d * (1 - Math.exp(-dt * (v || 3))); s.slide(s.x + m); lineV = m; }
  function unpeg(k, quiet) { if (!their || !their.held[k]) return; var x = their.pinX(k); their.held[k] = 0; if (!RM) flying.push({ x: x, y: Silk.rope(x) + .012, vx: (Math.random() - .5) * .9, vy: -1.5 - Math.random() * .4, r: 0, vr: (Math.random() < .5 ? -1 : 1) * (6 + Math.random() * 5) }); if (!quiet) { play('peg', .8, .92 + k * .09); note(-5 + k * 2, .3); } }
  function pegs() { var o = []; [their, mine].concat(pair).forEach(function (s) { if (!s) return; for (var k = 0; k < 3; k++) if (s.held[k]) { var x = s.pinX(k); o.push({ x: x, y: Silk.rope(x) + .012, r: (k - 1) * .05 + .03 * Math.sin(k * 7 + s.x) }); } }); if (label.tag && label.on) [-.4, 0, .4].forEach(function (x, k) { x += tagX; o.push({ x: x, y: Silk.rope(x) + .012, r: (k - 1) * .07 }); }); return o.concat(flying); }
  var tagX = 0, tagTo = 0;

  /* ---------- The dye ---------- */
  var g = { h: .2, s: 0, d: .06 }, tip = [.0, .0], lean = [.55, -1.02], stick = 0, ring = 0, cm = new Float32Array(256), cmL = -1, stirred = false, slid = false, target = T.rgb(RAW), wet = 0;
  function table() { var L = T.depth(g.d); if (L === cmL) return; cmL = L; for (var i = 0; i < 256; i++) cm[i] = T.top(L, (i + .5) / 256 * PI2); }
  function toTip() { var a = g.h * PI2; tip = [Math.cos(a) * g.s * .94, Math.sin(a) * g.s * .94]; }
  function hexNow() { return T.mix(g); }
  function mixed(by) { target = T.rgb(hexNow()); table(); knobs(); if (mode === 'make' && by !== 'form') toForm(); }
  function knobs() { var n = T.name(hexNow()); [['s-h', Math.round(g.h * 360)], ['s-s', Math.round(g.s * 100)], ['s-d', Math.round(g.d * 1000)]].forEach(function (a) { var e = $(a[0]); if (+e.value !== a[1]) e.value = a[1]; e.setAttribute('aria-valuetext', n); }); }
  /* A card wound with thread, pale to deep, in the color of the moment */
  var yarn = $('yarn'), yarnKey = '';
  function wind() {
    var w = reel.clientWidth, h = reel.clientHeight, key = [Math.round(g.h * 200), Math.round(g.s * 60), w, h, Math.round(g.d * 500)].join(); if (!w || key === yarnKey) return; yarnKey = key; var d = Math.min(devicePixelRatio || 1, 2.5), c = yarn.getContext('2d'), n = Math.round(w / 3.4), i, t = w / n; if (yarn.width !== Math.round(w * d)) { yarn.width = Math.round(w * d); yarn.height = Math.round(h * d); } c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.fillStyle = '#c9a26b'; c.beginPath(); if (c.roundRect) c.roundRect(0, 3, w, h - 6, 5); else c.rect(0, 3, w, h - 6); c.fill(); c.fillStyle = 'rgba(80,45,15,.35)'; c.fillRect(0, h - 5, w, 2);
    for (i = 2; i < n - 2; i++) { var p = pad(w), v = cl((i * t + t / 2 - p) / (w - 2 * p)), L = T.depth(v), a = g.h * PI2, rgb = T.lin(L, T.top(L, a) * g.s, a), q = function (k) { return 'rgb(' + rgb.map(function (x) { return Math.round(T.enc(x * k) * 255); }).join() + ')'; }, o = Math.sin(i * 12.9) * .9, lo = 5 + o, x = i * t; c.fillStyle = q(.62); c.fillRect(x, lo, t + .3, h - 10); c.fillStyle = q(1); c.fillRect(x + t * .12, lo + .5, t * .62, h - 11); c.fillStyle = q(1.22); c.fillRect(x + t * .24, lo + 1.5, t * .24, h - 14); }
    var s = c.createLinearGradient(0, 4, 0, h - 4); s.addColorStop(0, 'rgba(255,255,255,.26)'); s.addColorStop(.3, 'rgba(255,255,255,0)'); s.addColorStop(.75, 'rgba(20,10,0,.0)'); s.addColorStop(1, 'rgba(20,10,0,.34)'); c.fillStyle = s; c.fillRect(2 * t, 4, w - 4 * t, h - 8);
    var X = pad(w) + g.d * (w - 2 * pad(w)); c.save(); c.shadowColor = 'rgba(40,20,0,.5)'; c.shadowBlur = 5 * d; c.shadowOffsetX = 1.5 * d; c.shadowOffsetY = 2.5 * d; if (R && R.peg) c.drawImage(R.peg, X - 11, -3, 22, 58); else { c.fillStyle = '#c1915a'; c.fillRect(X - 7, 0, 14, h); } c.restore();
  }
  function pad() { return 18; }
  function stir(q, first) {
    var x = (q[0] - bowl.x) / bowl.rx, y = ((q[1] - bowl.y) / bowl.ry - .085), l = [x / .862, y / .862], r = Math.hypot(l[0], l[1]), o = tip; if (first && r > 1.12) return false; if (r > .94) { l[0] *= .94 / r; l[1] *= .94 / r; r = .94; } var d = Math.hypot(l[0] - o[0], l[1] - o[1]); tip = l; if (r > .015) g.h = (Math.atan2(l[1], l[0]) / PI2 + 1) % 1; g.s = r / .94; stirred = true; wet = Math.min(1, wet + d * 1.6); if (!RM) R.drip(l[0] * .97, l[1] * .97, -Math.min(.5, .05 + d * 1.5), 2.6); mixed(); chime(d); idle = 0; return true;
  }

  /* ---------- The label ---------- */
  var label = { on: false, flip: 2.7, w: 300, h: 180, x: 0, y: 0, r: 0, vr: 0, band: 50, cell: 1, one: [0, 0, 0], two: [0, 0, 0], solo: true, at: 0 }, woven = document.createElement('canvas'), script = $('words'), photo = false;
  /* The words are drawn on a layer of their own, always as sharp as the screen, however coarse the picture behind them has to be.
     The picture gets the same letters as a mask: it shows them while the label turns, and in the saved picture. */
  function ink(w, h) {
    var n = script.width, m = script.height, q; script.style.width = w + 'px'; script.style.height = h + 'px';
    woven.width = n; woven.height = m; q = woven.getContext('2d'); q.drawImage(script, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#fff'; q.fillRect(0, 0, n, m); q.globalCompositeOperation = 'destination-over'; q.fillStyle = '#000'; q.fillRect(0, 0, n, m); q.globalCompositeOperation = 'source-over';
    if (R) R.label(woven);
  }
  function lay() {
    if (photo) { label.sharp = 0; return; } var f = Math.abs(label.flip), a = label.on ? 1 - cl((f - .02) / .16) : 0, k = Math.cos(label.r), s = Math.sin(label.r), v = Math.cos(label.flip); label.sharp = a; script.hidden = !a; if (!a) return;
    script.style.opacity = a; script.style.transform = 'matrix(' + [k, s, -s * v, k * v, label.x - k * label.w / 2, label.y - s * label.w / 2].map(function (n) { return n.toFixed(4); }).join() + ')';
  }
  function wrap(c, text, w) { var o = [], l = ''; text.split(' ').forEach(function (word) { var t = l ? l + ' ' + word : word; if (c.measureText(t).width <= w) { l = t; return; } if (l) o.push(l); l = ''; Array.from(word).forEach(function (ch) { if (c.measureText(l + ch).width > w && l) { o.push(l); l = ch; } else l += ch; }); }); if (l) o.push(l); return o; }
  function even(c, text, w) { var o = wrap(c, text, w), n = o.length, p; while (n > 1 && w > 60) { w -= 8; p = wrap(c, text, w); if (p.length > n) break; o = p; } return o; }
  function pct() { return T.same(S.k, hexNow()); }
  /* On a big screen the label grows with the room. It is laid out at its normal size and drawn u times as large. */
  function grow() { return cl(Math.min(W / 1000, H / 760), 1, 1.5); }
  function weave() {
    var u = grow(), q = plan(label.solo ? 'solo' : 'meet', true), low = q.low, w = Math.round(Math.min(W * (low ? .35 : .86) / u, 440)), roomY, k = 1, c = script.getContext('2d'), lines, extra, h, band, i, y, dp = Math.min(3, Math.max(2, (devicePixelRatio || 1) * 1.34)); label.w = w * u; if (label.tag) { tagged(c, dp, u); return; } var foot = q.top + q.room + 4; roomY = (low ? H - 50 : foot - (q.y + q.z * .46)) / u;
    function font(px, bold) { return (bold ? '700 ' : '') + px + 'px ' + (bold ? '"Bricolage Grotesque", sans-serif' : FACE); }
    for (;; k -= .06) { band = Math.round((label.solo ? 40 : 58) * k); c.font = font(Math.max(17, 28 * k)); lines = even(c, S.m || 'What the color was', w - 40); c.font = font(Math.max(14, 17.5 * k)); extra = S.x ? even(c, S.x, w - 44) : []; h = band + 40 * Math.max(.86, k) + lines.length * Math.max(17, 28 * k) * 1.16 + (extra.length ? 8 + extra.length * Math.max(14, 17.5 * k) * 1.26 : 0) + 62; if (k < .82 && !low) roomY = (foot - (q.y + q.z * .22)) / u; if (h <= roomY || k < .56) break; }
    h = Math.round(h); var hh = h * u; label.h = hh; label.max = low ? H - 10 - hh : foot - hh; label.v = low ? .6 : cl((foot - hh - q.y) / q.z / Silk.H / 1.12, .2, .90); label.free = cl((foot - hh - q.y - q.z * Silk.H * 1.02) * .36, 0, 70); label.band = band * u; label.cell = D >= 1.8 ? .92 : 1.15; script.width = Math.round(w * u * dp); script.height = Math.round(hh * dp); c.setTransform(dp * u, 0, 0, dp * u, 0, 0); c.fillStyle = '#242739'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    function small(t, x, yy, room) { c.font = font(13.5, true); if ('letterSpacing' in c) c.letterSpacing = '.7px'; c.fillText(t, x, yy, room); if ('letterSpacing' in c) c.letterSpacing = '0px'; }
    y = band + 18; if (label.solo) { small((S.f ? S.f + '’s color: ' : '') + T.name(S.k), w / 2, y, w - 30); y += 6; } else { small((S.f || 'Theirs') + (S.f ? '’s' : ''), w * .25, y, w / 2 - 18); small('Yours', w * .75, y, w / 2 - 18); y += 15; small(T.name(S.k), w * .25, y, w / 2 - 18); small(T.name(hexNow()), w * .75, y, w / 2 - 18); }
    y += 14 * k; var f = Math.max(17, 28 * k); c.font = font(f); for (i = 0; i < lines.length; i++) { y += i ? f * 1.16 : f * .92; c.fillText(lines[i], w / 2, y); } if (extra.length) { y += 8; f = Math.max(14, 17.5 * k); c.font = font(f); for (i = 0; i < extra.length; i++) { y += f * 1.26; c.fillText(extra[i], w / 2, y); } }
    y = h - 33; c.fillRect(w / 2 - 22, y - 18, 44, 1.6); var n = pct(); small(label.solo ? '100% for ' + (S.to || 'you') : n === 100 ? '100% remembered' : n + '% remembered, ' + (100 - n) + '% imagined', w / 2, y, w - 30); small('Made by ' + (S.f || 'a friend') + (label.solo ? '' : ' and ' + (S.to || 'you')), w / 2, y + 17, w - 30);
    label.one = T.rgb(S.k); label.two = T.rgb(hexNow()); ink(w * u, hh); label.lines = lines.length; label.k = k;
  }
  function tagged(c, dp, u) { var w = Math.round(Math.min(W * .52 / u, 216)), h = 104, f = 29, t = 'For ' + (S.to || 'you'); label.w = w * u; label.h = h * u; label.band = 0; label.cell = D >= 1.8 ? .92 : 1.15; script.width = Math.round(w * u * dp); script.height = Math.round(h * u * dp); c.setTransform(dp * u, 0, 0, dp * u, 0, 0); c.fillStyle = '#242739'; c.textAlign = 'center'; do { c.font = --f + 'px ' + FACE; } while (f > 15 && c.measureText(t).width > w - 28); c.fillText(t, w / 2, 58); c.font = '700 13.5px "Bricolage Grotesque", sans-serif'; c.fillText(S.f ? 'from ' + S.f : 'with love', w / 2, 82, w - 28); ink(w * u, h * u); }
  function tie() { label.tag = true; label.solo = true; label.on = true; label.flip = 0; label.vf = 0; label.at = 0; tagX = tagTo = 0; weave(); }
  function sew(solo, now) { label.tag = false; label.solo = solo; label.on = true; label.flip = now || RM ? 0 : 2.75; label.at = 0; label.vf = 0; weave(); }
  function labelMove(dt) {
    if (!label.on) return; label.at += dt; var q = goal, a, y; if (label.tag) { a = R.see({ cam: cam }, tagX, Silk.rope(tagX) + .035, 0); label.x = a[0]; label.y = a[1]; if (tagX !== tagTo) { var m = RM ? tagTo - tagX : (tagTo - tagX) * (1 - Math.exp(-dt * 3)); tagX += m; lineV = lineV || m; } if (Math.abs(tagX) > OFF * .9) { label.on = false; return; } } else if (q.low) { label.x = W * .49; label.y = Math.max(34, Math.min(q.y + q.z * .62, label.max)); } else { var s = label.solo ? (their || mine) : null, p = s ? s.at(.5, label.v) : their && mine ? [(their.at(1, label.v)[0] + mine.at(0, label.v)[0]) / 2, (their.at(1, label.v)[1] + mine.at(0, label.v)[1]) / 2, 0] : [0, .8, 0], e = R.see({ cam: cam }, p[0], p[1], 0); label.x = cl(W / 2 + (e[0] - W / 2) * .4, label.w / 2 + 6, W - label.w / 2 - 6); label.y = Math.min(e[1], label.max); }
    if (RM) { label.flip = 0; label.r = 0; return; } label.vf += (-label.flip * 38 - label.vf * 6.4) * dt; label.flip += label.vf * dt; if (label.flip < -.35) { label.flip = -.35; label.vf *= -.3; } label.vr += (-label.r * 14 - label.vr * 1.6 + Math.sin(clock * .9) * .05 * wind_ + lineV * 2) * dt; label.r += label.vr * dt; label.r = cl(label.r, -.06, .06);
  }

  /* ---------- Where we are ---------- */
  var phase = 'load', tP = 0, clock = 0, idle = 0, shown = '-', sayT = 0, wind_ = 1, byKey = false, popped = 0, rang = false, pulled = 0;
  function say(t, quick) {
    if (shown === t) return; shown = t; var e = $('say'), put = function () { e.textContent = ''; t.split('\n').forEach(function (l, i) { if (!l) return; if (i) e.appendChild(document.createElement('br')); var s = document.createElement('span'); s.textContent = l; e.appendChild(s); }); if (t) e.classList.add('is-on'); }; clearTimeout(sayT); if (quick || RM) { put(); return; } e.classList.remove('is-on'); sayT = setTimeout(put, 240);
  }
  function who() { return S.f || 'Someone'; }
  function acts(a, b) { $('go').hidden = !a; if (a) $('go').textContent = a; $('skip').hidden = !b; $('acts').hidden = !a && !b; }
  function to(p) { phase = p; tP = 0; idle = 0; stage.dataset.phase = p; reel.hidden = !(p === 'tune' || p === 'make'); document.body.classList.toggle('is-busy', p !== 'load'); }
  function clear() { mine = their = null; pair = []; flying = []; drops = []; label.on = false; popped = 0; rang = false; told = 0; stick = 0; ring = 0; held = null; stirred = slid = false; shown = '-'; say('', true); $('plain').textContent = ''; if (R) R.calm(); acts(); }
  function plain(solo) { $('plain').textContent = (S.f || 'Theirs') + (S.f ? '’s color' : '') + ': ' + T.name(S.k) + '. ' + (solo ? '' : 'Yours: ' + T.name(hexNow()) + ', ' + pct() + ' percent remembered. ') + 'The label says: ' + S.m + (S.x ? '. ' + S.x : ''); }
  /* Nobody has to be good with dye to get on: one button brings it close. */
  function assist() { var p = pick(S.k); g = { h: (p.h + .02) % 1, s: cl(p.s * .92), d: cl(p.d + .03) }; toTip(); stirred = slid = true; wet = .6; play('plop', .5); mixed(); idle = 0; }
  function start() { if (mode === 'play') intro(); else if (mode === 'sample') sample(); else make(); }
  function make() { clear(); go('tune', true); g = pick(S.k); toTip(); mine = hang(0, S.k); mixed('form'); stick = 1; to('make'); }
  function pick(hex) { var p = T.parts(hex); return { h: p.h, s: p.s, d: p.d }; }
  function sample() { clear(); go('solo', true); their = hang(0, S.k); sew(true, true); to('sample'); }
  function intro() { clear(); g = pick(RAW); toTip(); mixed('form'); if (S.b) { pair = [hang(-SIDE, S.b.slice(0, 6)), hang(SIDE, S.b.slice(6))]; go('meet', true); } else { go('look', true); tie(); } to('intro'); }
  function pull() { if (phase !== 'intro') return; hear(); play('rope', .7); go('look'); their = hang(OFF, S.k); their.to = 0; pair.forEach(function (s) { s.to = s.x - OFF * 1.6; }); tagTo = -OFF; acts('', !trying); say('Look closely.'); to('pull'); }
  function words() { hear(); if (phase === 'words' || phase === 'end') return; play('rope', .6); if (!their || !their.held[0] || !their.held[1] || !their.held[2]) { their = hang(RM ? 0 : -OFF, S.k); } their.to = 0; if (mine) mine.to = OFF; pair.forEach(function (s) { s.to = OFF * 1.6; }); tagTo = OFF; acts(); say(''); go('solo'); to('words'); }
  function done() { if (phase !== 'tune' || !(stirred || slid)) return; hear(); held = null; acts(); say(''); go('meet'); their = hang(RM ? -SIDE : -SIDE - OFF, S.k); their.to = -SIDE; mine.to = SIDE; mine.dye(target, true); play('rope', .7); to('meet'); }
  function finish(solo) { to('end'); if (trying) { told = 2; setTimeout(function () { if (trying && phase === 'end') TR.done(true); }, RM ? 300 : 1100); return; } P.end(true); if (byKey) $('btn-back').focus(); void solo; }
  function verdict(n) { return n >= 97 ? 'You could not pass a thread\nbetween them.' : n >= 86 ? 'So close, you could sew them\ninto one.' : n >= 68 ? 'The same family,\nat the very least.' : n >= 40 ? 'You remember it\nin your own way.' : 'Memory has ideas\nof its own.'; }

  /* ---------- Hands ---------- */
  var held = null;
  function spot(e) { var b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function down(e) {
    hear(); byKey = false; if (!ready || held) return; var q = spot(e); held = { id: e.pointerId, a: q, l: q, t: performance.now() }; idle = 0; try { this.setPointerCapture(e.pointerId); } catch (x) {}
    if ((phase === 'tune' || phase === 'make') && stir(q, true)) { held.stir = 1; play('plop', .35, .9 + Math.random() * .3); e.preventDefault(); } else if (phase === 'intro') held.pull = 1; else held.poke = 1;
  }
  function move(e) {
    if (!held || e.pointerId !== held.id) return; var q = spot(e), v = [q[0] - held.l[0], q[1] - held.l[1]]; idle = 0; if (held.stir) stir(q); else if (held.pull) { if (Math.abs(q[0] - held.a[0]) > 36) { held = null; pull(); return; } line += v[0] / cam.z; } else if (held.poke) { var w = [cam.x + (q[0] - W / 2) / cam.z, (q[1] - cam.y) / cam.z, cl(v[0], -30, 30) * .22, cl(v[1], -30, 30) * .10, -Math.min(5, Math.hypot(v[0], v[1]) * .28)]; [mine, their].concat(pair).forEach(function (s) { if (s) s.push = w; }); held.w = 1; } held.l = q;
  }
  function up(e) { if (!held || e.pointerId !== held.id) return; var h = held; held = null; if (h.pull && performance.now() - h.t < 500) pull(); [mine, their].concat(pair).forEach(function (s) { if (s) s.push = null; }); if (h.stir) idle = 0; }
  stage.addEventListener('pointerdown', function (e) { if (e.target === cv || e.target === fx) down.call(e.target, e); }); stage.addEventListener('pointermove', move); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  function main() { hear(); if (!ready) return; if (phase === 'intro') pull(); else if (phase === 'tune') { if (trying && !stirred && !slid) assist(); else done(); } }
  $('go').addEventListener('click', main); $('skip').addEventListener('click', words);
  document.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { byKey = true; if (P.isRecipient && (e.target === document.body || e.target === stage) && phase === 'intro') { e.preventDefault(); main(); } } });
  [['s-h', 'h', 360], ['s-s', 's', 100], ['s-d', 'd', 1000]].forEach(function (a) {
    $(a[0]).addEventListener('input', function (e) { e.stopPropagation(); hear(); if (phase !== 'tune' && phase !== 'make') return; var o = g[a[1]]; g[a[1]] = +this.value / a[2]; if (a[1] === 'd') { slid = true; tock(o, g.d); } else { stirred = true; toTip(); chime(.05); } mixed(); idle = 0; });
    $(a[0]).addEventListener('change', function (e) { e.stopPropagation(); }); $(a[0]).addEventListener('focus', function () { if (this.matches(':focus-visible')) stage.classList.add('is-keys'); }); $(a[0]).addEventListener('blur', function () { stage.classList.remove('is-keys'); });
  });

  /* ---------- Sound: rope, pegs and water, and a small bell whose pitch is the color ---------- */
  var snd = null, bub = null, lastBin = -1, lastBell = 0, SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
  function hear() { if (snd) snd.hear(); }
  function here() { return P && (P.isRecipient || mode === 'play'); }
  function play(n, v, r, w) { if (snd && here()) snd.play(n, v, r, w); }
  function heard() { return P && (P.isRecipient || trying); }
  function note(s, v, wait) { if (!heard()) return; var ac = P.audio(); if (!ac) return; var t = ac.currentTime + (wait || 0), o; [[1, 1, 1.5], [2.76, .22, .5], [5.4, .07, .22]].forEach(function (p) { o = ac.createOscillator(); var q = ac.createGain(); o.frequency.value = 392 * Math.pow(2, s / 12) * p[0]; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(v * .16 * p[1], t + .006); q.gain.exponentialRampToValueAtTime(.0001, t + p[2]); o.connect(q); q.connect(ac.destination); o.start(t); o.stop(t + p[2] + .05); }); }
  function pitch(k) { return SC[Math.floor(k.h * 9.99)] + (k.d > .62 ? -12 : 0); }
  function chime(d) { var b = Math.floor(g.h * 9.99), now = performance.now(); if (b !== lastBin && now - lastBell > 90) { lastBin = b; lastBell = now; note(pitch(g), .28 + .3 * g.s); } void d; }
  function tock(a, b) { if (Math.floor(a * 24) !== Math.floor(b * 24) && performance.now() - lastBell > 45) { lastBell = performance.now(); if (!heard()) return; var ac = P.audio(); if (!ac) return; var o = ac.createOscillator(), q = ac.createGain(), t = ac.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(620 - b * 330, t); o.frequency.exponentialRampToValueAtTime(240 - b * 90, t + .04); q.gain.setValueAtTime(.09, t); q.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(q); q.connect(ac.destination); o.start(t); o.stop(t + .08); } }
  /* water that moves as fast as the hand */
  function slosh() { if (!heard() || (!bub && !wet)) return; var ac = P.audio(); if (!ac) return; if (!bub) { var n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), i, lp = 0; for (i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * .22; d[i] = lp; } for (i = 0; i < 4000; i++) d[i] = d[i] * (i / 4000) + d[n - 4000 + i] * (1 - i / 4000); var s = ac.createBufferSource(), f = ac.createBiquadFilter(), q = ac.createGain(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / ac.sampleRate; f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .9; q.gain.value = 0; s.connect(f); f.connect(q); q.connect(ac.destination); s.start(); bub = { f: f, g: q }; } var t = ac.currentTime; bub.g.gain.setTargetAtTime(wet * .34, t, .05); bub.f.frequency.setTargetAtTime(330 + wet * 700 + Math.sin(clock * 9) * 90, t, .06); if (wet > .12 && Math.random() < wet * .16) { var o = ac.createOscillator(), z = ac.createGain(), fr = 300 + Math.random() * 480; o.frequency.setValueAtTime(fr, t); o.frequency.exponentialRampToValueAtTime(fr * 1.9, t + .07); z.gain.setValueAtTime(.0001, t); z.gain.linearRampToValueAtTime(.045 * wet, t + .012); z.gain.exponentialRampToValueAtTime(.0001, t + .09); o.connect(z); z.connect(ac.destination); o.start(t); o.stop(t + .1); } }

  /* ---------- Time ---------- */
  var last = 0, seenFps = 60, slow = 0, quick = 0, ups = 0, bad = 0, warmT = 0;
  function tick(now) {
    requestAnimationFrame(tick); if (!ready || !P || !P.state) { last = now; return; } var raw = (now - last) / 1000; last = now; if (!P.seen || document.hidden || raw <= 0) return; var dt = Math.min(raw, .1); clock += dt; tP += dt; idle += dt; warmT += dt; size();
    if (raw < 1) { seenFps += (1 / raw - seenFps) * .06; if (!flat && warmT > 2) { bad = raw > .22 ? bad + 1 : 0; if (bad > 8) { simple('slow'); return; } if (raw > .036) slow += raw; else slow = Math.max(0, slow - raw * .7); quick = raw < .021 && level ? quick + raw : 0; if (slow > 1.6 && level < 2) { level++; slow = 0; warmT = 1; size(true); } else if (quick > 4 && ups < 2) { ups++; level--; quick = 0; warmT = 1; size(true); } } }
    run(dt); paint(dt);
  }
  function run(dt) {
    lineV = 0; var k; if (phase !== 'make' && phase !== 'sample') { glide(their, dt, phase === 'pull' ? 3.4 : 3); glide(mine, dt, 3); pair.forEach(function (s) { glide(s, dt, 2.4); }); } line += lineV; wind_ = phase === 'tune' ? .55 : phase === 'end' ? .8 : 1; camera(dt);
    if (mine) { mine.spareDye = (mine.spareDye || 0) + dt; if (RM) mine.dye(target, true); else while (mine.spareDye > 1 / 60) { mine.dye(target); mine.spareDye -= 1 / 60; } }
    [mine, their].concat(pair).forEach(function (s) { if (s) s.run(dt, wind_); });
    for (k = flying.length; k--;) { var f = flying[k]; f.vy += 6.5 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += f.vr * dt; if (f.y > 5) flying.splice(k, 1); }
    wet *= Math.exp(-dt * 5); slosh(); stick += (((phase === 'tune' || phase === 'make') ? 1 : 0) - stick) * (RM ? 1 : 1 - Math.exp(-dt * 6)); ring += ((held && held.stir ? 1 : phase === 'tune' && !stirred ? .75 + .25 * Math.sin(clock * 4) : .5) - ring) * (1 - Math.exp(-dt * 9)); if (goal.strip && !reel.hidden) { reel.style.left = goal.strip[0] + 'px'; reel.style.top = goal.strip[1] + 'px'; reel.style.width = goal.strip[2] + 'px'; wind(); }
    if (!RM && (phase === 'tune' || phase === 'make') && mine && stirred && Math.random() < dt * (held ? 3.2 : .8) && drops.length < 8) { var a = mine.at(.18 + Math.random() * .64, 1), e = R.see({ cam: cam }, a[0], a[1], a[2]); if (Math.abs(e[0] - bowl.x) < bowl.rx * .72 && e[1] < bowl.y) drops.push({ x: e[0], y: e[1], v: 0, r: Math.max(1.8, cam.z * .0095), end: bowl.y + (Math.random() * .7 - .2) * bowl.ry * Math.sqrt(1 - Math.pow((e[0] - bowl.x) / bowl.rx, 2)) }); }
    for (k = drops.length; k--;) { var q = drops[k]; q.v += 1500 * dt; q.y += q.v * dt; if (q.y > q.end) { R.drip((q.x - bowl.x) / bowl.rx / .862, ((q.end - bowl.y) / bowl.ry - .085) / .862, -.8, 1.7); if (Math.random() < .5) play('plop', .12, 1.3 + Math.random() * .5); drops.splice(k, 1); } }
    labelMove(dt);
    if (phase === 'intro') { if (S.b) say((S.f || 'They') + ' remembered\n' + T.same(S.b.slice(0, 6), S.b.slice(6)) + '% of yours. Your turn.'); else say(who().length > 10 ? 'From ' + who() + ':\none color, three seconds.' : who() + ' picked a color for you.\nYou get three seconds.'); if (trying) { if (tP > (RM ? 1.2 : 1.9)) pull(); } else acts('Pull the line', true); }
    else if (phase === 'pull') { if (Math.abs(their.x) < .05 || RM) { their.to = 0; pair = []; label.on = false; to('look'); } }
    else if (phase === 'look') { k = Math.min(3, Math.floor(tP)); say('Look closely.\n' + (k > 2 ? 'Gone' : 3 - k + (k === 2 ? ' second' : ' seconds')), tP > .02); if (popped < k) { if (!RM) unpeg([2, 0, 1][popped]); else note(-5 + popped * 2, .3); popped++; } if (popped > 2) { play('smooth', .55, 1.15); acts('', !trying); to('fall'); } }
    else if (phase === 'fall') { if (tP > (RM ? .4 : 1.0)) { their = null; say('Gone. Now bring it back.'); mine = hang(RM ? 0 : OFF, RAW); mine.to = 0; go('tune'); play('rope', .6); to('blank'); } }
    else if (phase === 'blank') { if (Math.abs(mine.x) < .03 && tP > 1) { to('tune'); } }
    else if (phase === 'tune') { say(!stirred ? 'Stir the dye until the silk\nis the color you saw.' : !slid ? 'Slide the peg for\nlighter or deeper.' : idle > 1.2 || shown.indexOf('Is') === 0 ? 'Is that the one?' : shown); acts(stirred || slid ? 'That’s the one' : trying && idle > 5 ? 'Dye it for me' : '', !trying); }
    else if (phase === 'meet') { if (!rang && Math.abs(their.x + SIDE) < .12) { rang = true; play('unfold', .3, 1.2); note(pitch(T.parts(S.k)), .7); note(pitch(g), .7, .32); say((S.f ? S.f + '’s' : 'Theirs') + ' on the left.\nYours on the right.'); if (!RM) { their.push = [their.x + .4, .5, .8, 0, 2]; mine.push = [mine.x - .4, .5, -.8, 0, 2]; setTimeout(function () { if (their) their.push = null; if (mine) mine.push = null; }, 160); } tP = 0; } if (trying && !told && rang && tP > (RM ? .6 : 1.5)) { told = 1; say('Theirs left, yours right.\n' + pct() + '% remembered.'); TR.done(); } if (rang && (!trying || told > 1) && tP > (RM ? 1.2 : 2.2) && !label.on) { sew(false); plain(false); play('smooth', .5, 1.35); say(verdict(pct())); if (pct() >= 86) [0, 4, 7, 12].forEach(function (s, i) { note(s, .5, .5 + i * .11); }); } if (label.on && label.at > (RM ? .2 : 1.6)) finish(); }
    else if (phase === 'words') { if (Math.abs(their.x) < .1 && (!label.on || label.tag)) { mine = null; pair = []; sew(true); plain(true); play('smooth', .5, 1.35); note(pitch(T.parts(S.k)), .7); say((S.f ? S.f + '’s' : 'Their') + ' color:\n' + T.name(S.k) + '.'); } if (label.on && !label.tag && label.at > (RM ? .2 : 1.4)) finish(true); }
  }
  function paint() { table(); lay(); R.draw({ cam: cam, t: RM ? 3 : clock, calm: RM, dapple: phase === 'tune' ? .28 : .5, cloths: [their, mine].concat(pair).filter(Boolean).slice(0, 3), pegs: pegs(), line: line, ledge: ledge, bowl: bowl, dye: target, tip: tip, lean: lean, L: cmL, cm: cm, stick: ez(stick), ring: ring, drops: drops, label: label }); }

  /* ---------- Keeping it ---------- */
  function picture() {
    var w = W, h = H, d = D, c = document.createElement('canvas'), q = c.getContext('2d'), old = { x: cam.x, y: cam.y, z: cam.z, l: ledge }, k = where, isR = P.isRecipient, src = flat ? fx : cv; c.width = 1200; c.height = 1500; W = 600; H = 750; D = 2; P.isRecipient = false; photo = true; R.size(W, H, D); weave(); goal = plan(label.solo ? 'solo' : 'meet'); cam.x = goal.x; cam.y = goal.y; cam.z = goal.z; ledge = goal.ledge; bowl.on = false; labelMove(0); label.flip = 0; label.r = 0; paint(); q.drawImage(src, 0, 0); q.textAlign = 'center'; q.font = '700 30px "Bricolage Grotesque", sans-serif'; q.fillStyle = '#4a3d2c'; q.fillText('surprisebylink.com', 600, 1462);
    P.isRecipient = isR; photo = false; W = w; H = h; D = d; R.size(w, h, d); weave(); cam.x = old.x; cam.y = old.y; cam.z = old.z; ledge = old.l; goal = plan(k); labelMove(0); paint(); return c;
  }
  $('btn-save').addEventListener('click', function () {
    var b = this, tx = 'Keep the label', tell = function (s) { b.textContent = s; setTimeout(function () { b.textContent = tx; }, 2200); }, c = picture(); window.__tone.saved = [c.width, c.height];
    c.toBlob(function (x) { if (!x) { tell('Could not save'); return; } var f = null; try { f = new File([x], 'our-color.jpg', { type: 'image/jpeg' }); } catch (e) {}
      function dl() { var a = document.createElement('a'), u = URL.createObjectURL(x); a.href = u; a.download = 'our-color.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); tell('Saved'); }
      if (f && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { tell('Done'); }, function (e) { if (e.name !== 'AbortError') dl(); }); else dl(); }, 'image/jpeg', .93);
  });

  /* ---------- Try it first: a color of ours, for three seconds ---------- */
  if (TR) {
    document.addEventListener('try:start', function () { trying = true; hear(); mode = 'play'; S = { k: SAMPLE.k, m: SAMPLE.m, x: '', to: '', f: '', b: '' }; if (ready) start(); });
    document.addEventListener('try:more', function () { told = 2; });
    document.addEventListener('try:stop', function () { trying = false; if (bub) bub.g.gain.value = 0; if (P.isRecipient) return; mode = ''; drive = false; view(P.state, P.step()); });
  }

  /* ---------- The form ---------- */
  var box = $('f-k'), cur = $('c-now'), drive = false, trackKey = '';
  function toForm() { drive = true; box.value = '#' + hexNow(); box.dispatchEvent(new Event('input', { bubbles: true })); drive = false; }
  function sliders() {
    var x = hexNow(), key = [x, Math.round(g.h * 360), Math.round(g.s * 100), Math.round(g.d * 100)].join(); if (key === trackKey) return; trackKey = key; cur.style.background = '#' + x; $('c-name').textContent = T.name(x).replace(/^./, function (c) { return c.toUpperCase(); });
    [['c-h', 'h', 360, 13], ['c-s', 's', 100, 6], ['c-d', 'd', 1000, 9]].forEach(function (a) { var e = $(a[0]), v = Math.round(g[a[1]] * a[2]), st = [], i, q; if (+e.value !== v) e.value = v; e.setAttribute('aria-valuetext', T.name(x)); for (i = 0; i < a[3]; i++) { q = { h: g.h, s: a[1] === 'h' ? Math.max(.75, g.s) : g.s, d: g.d }; if (a[1] === 'h') q.d = cl(g.d, .25, .62); q[a[1]] = i / (a[3] - 1); st.push('#' + T.mix(q)); } e.style.setProperty('--track', 'linear-gradient(90deg,' + st.join() + ')'); });
  }
  [['c-h', 'h', 360], ['c-s', 's', 100], ['c-d', 'd', 1000]].forEach(function (a) { $(a[0]).addEventListener('input', function (e) { e.stopPropagation(); g[a[1]] = +this.value / a[2]; toTip(); stirred = true; mixed('form'); toForm(); }); $(a[0]).addEventListener('change', function (e) { e.stopPropagation(); }); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-k]'), function (b) { b.addEventListener('click', function () { box.value = '#' + b.dataset.k; box.dispatchEvent(new Event('input', { bubbles: true })); }); });
  /* a color taken from a photo: the photo is opened here, on this device, and only the color is kept */
  var ph = $('photo'), pc = ph.getContext('2d', { willReadFrequently: true });
  $('f-photo').addEventListener('change', function (e) {
    e.stopPropagation(); var f = this.files[0], u; if (!f) return; u = URL.createObjectURL(f); var im = new Image(); im.onload = function () { var k = Math.min(1, 900 / Math.max(im.naturalWidth, im.naturalHeight)); ph.width = Math.max(1, Math.round(im.naturalWidth * k)); ph.height = Math.max(1, Math.round(im.naturalHeight * k)); pc.drawImage(im, 0, 0, ph.width, ph.height); URL.revokeObjectURL(u); $('photo-box').hidden = false; $('photo-say').textContent = 'Touch the color in the photo.'; window.dispatchEvent(new Event('resize')); }; im.onerror = function () { URL.revokeObjectURL(u); $('photo-say').textContent = 'That file could not be opened as a photo.'; }; im.src = u; this.value = '';
  }); $('f-photo').addEventListener('input', function (e) { e.stopPropagation(); });
  function sampleAt(e) { var b = ph.getBoundingClientRect(), x = cl((e.clientX - b.left) / b.width) * (ph.width - 1), y = cl((e.clientY - b.top) / b.height) * (ph.height - 1), n = Math.max(3, Math.round(ph.width / 90)), d = pc.getImageData(cl(Math.round(x - n / 2), 0, Math.max(0, ph.width - n)), cl(Math.round(y - n / 2), 0, Math.max(0, ph.height - n)), n, n).data, s = [0, 0, 0], i, m = d.length / 4; for (i = 0; i < d.length; i += 4) for (var k = 0; k < 3; k++) { var v = d[i + k] / 255; s[k] += (v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)) / m; } var o = $('photo-dot'), hx = T.hex(s); o.hidden = false; o.style.left = (e.clientX - b.left) / b.width * 100 + '%'; o.style.top = (e.clientY - b.top) / b.height * 100 + '%'; o.style.background = '#' + hx; box.value = '#' + hx; box.dispatchEvent(new Event('input', { bubbles: true })); $('photo-say').textContent = 'Got it: ' + T.name(hx) + '.'; }
  ph.addEventListener('pointerdown', function (e) { ph.setPointerCapture(e.pointerId); ph.dataset.on = 1; sampleAt(e); }); ph.addEventListener('pointermove', function (e) { if (ph.dataset.on) sampleAt(e); }); ['pointerup', 'pointercancel'].forEach(function (n) { ph.addEventListener(n, function () { delete ph.dataset.on; }); });

  /* Their turn: the round they just played goes along, so the first person sees how it went. */
  $('btn-back').addEventListener('click', function () { was = !label.solo && P.isRecipient ? S.k + hexNow() : ''; $('f-x').value = ''; box.value = S.k === 'b8324a' ? '#1f6f78' : '#b8324a'; });
  function count() { [['f-m', 'm-left', MAX.m], ['f-x', 'x-left', MAX.x]].forEach(function (a) { var n = P.text($(a[0]).value, a[2]).length; $(a[1]).textContent = n >= a[2] ? 'That is all the room there is: ' + a[2] + ' characters.' : n > a[2] * .7 ? n + ' of ' + a[2] + ' characters.' : ''; }); }
  P = window.SurprisePlay({
    key: 'd', first: 'color', share: ['A color, for three seconds', 'Look closely. Then bring it back from memory.'],
    title: function (s) { return (s.to ? s.to + ', ' : '') + (s.f || (s.to ? 'someone' : 'Someone')) + ' picked a color for you'; },
    read: function (v) { return { k: v('f-k').replace('#', ''), m: v('f-m'), x: v('f-x'), to: v('f-to'), f: v('f-from'), b: was }; },
    normalize: function (d) { var b = str(d.b).toLowerCase(); return { k: T.ok(d.k) ? d.k.toLowerCase() : '1f6f78', m: P.text(str(d.m), MAX.m), x: P.text(str(d.x), MAX.x), to: P.text(str(d.to), MAX.n), f: P.text(str(d.f), MAX.n), b: /^[0-9a-f]{12}$/.test(b) ? b : '' }; },
    pack: function (s) { var o = { k: s.k, m: s.m }; ['x', 'to', 'f', 'b'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); return o; },
    missing: function (s) { return s.m ? null : ['words', 'Say what the color is first']; },
    show: function (s, at) { if (trying) TR.stop(); if (ready && !P.isRecipient && s.k !== S.k) document.body.classList.add('is-own'); view(s, at); }
  });
  function view(s, at) {
      var o = S, next = P.isRecipient || at === 'send' ? 'play' : at === 'words' ? 'sample' : 'make', turned = next !== mode || at === null; S = s; mode = next; count(); load(); if (!P.isRecipient && !drive && (o.k !== s.k || turned)) { g = pick(s.k); toTip(); } if (!P.isRecipient && next !== 'play') sliders(); if (!ready) return;
      if (turned) start(); else if (next === 'make') { mixed('form'); if (o.k !== s.k) stirred = true; } else if (next === 'sample') { their.dye(T.rgb(s.k), true); weave(); }
  }
  snd = window.PlaySound(P, {}, ['peg', 'rope', 'plop', 'unfold', 'smooth']);
  P.start(); if (ready) start(); requestAnimationFrame(tick);
  window.__tone = { get trying() { return trying; }, get phase() { return phase; }, get ready() { return ready; }, get flat() { return flat; }, get why() { return why; }, get fps() { return seenFps; }, get level() { return level; }, get state() { return S; }, get guess() { return hexNow(); }, get g() { return g; }, get pct() { return pct(); }, get label() { return label; }, get bowl() { return bowl; }, get cam() { return cam; }, get goal() { return goal; }, get sounds() { return snd.names; }, get cloths() { return [their, mine].concat(pair).filter(Boolean).length; }, get their() { return their; }, get mine() { return mine; }, get size() { return [W, H, D]; },
    spot: function (h, s) { var a = h * PI2; return [bowl.x + Math.cos(a) * s * .94 * .862 * bowl.rx, bowl.y + (Math.sin(a) * s * .94 * .862 + .085) * bowl.ry]; }, parts: T.parts, simple: simple, picture: picture };
})();
