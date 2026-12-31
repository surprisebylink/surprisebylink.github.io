/* The painting itself, for the last drop of color: graphite and thick oil paint in one fragment shader.
   Two layers (what is near, what is far) move apart a little as the camera moves; noise comes from one small picture so phones keep up. */
window.DropGL = function (cv) {
  'use strict';
  var o = { alpha: false, antialias: false, powerPreference: 'high-performance' }, gl = cv.getContext('webgl2', o), two = !!gl; if (!gl) gl = cv.getContext('webgl', o); if (!gl) return null;
  var FS = `precision highp float;const float IA=.6666667;varying vec2 u;uniform sampler2D bP,bC,fP,fC,ID,TX,NZ,DK;uniform vec2 VF;uniform vec4 CM;uniform float T,W,DR,A,WIDE,SW,GLOW,PX;uniform vec4 O[5];
float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 c=texture2D(NZ,(i+.5)/256.);return mix(mix(c.r,c.g,f.x),mix(c.b,c.a,f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
/* bristles: noise pulled long along a slowly turning direction */
float br(vec2 p,float s){float a=ns(p*2.6)*4.4+.4;vec2 d=vec2(cos(a),sin(a));vec2 q=vec2(dot(p,d),dot(p,vec2(-d.y,d.x)));return ns(q*vec2(9.,120.)*s)*.6+ns(q*vec2(22.,300.)*s)*.4;}
vec4 pickO(int k){return k==0?O[0]:k==1?O[1]:k==2?O[2]:k==3?O[3]:O[4];}
/* which part of the picture: 0 tree 1 sea 2 houses 3 hill 4 sky */
int part(vec2 p){vec3 c=texture2D(ID,p).rgb;if(max(c.r,max(c.g,c.b))<.35)return 4;if(c.r>.5&&c.g>.5)return 2;if(c.r>c.g&&c.r>c.b)return 0;return c.b>c.g?1:3;}
vec2 live(vec2 p,int k){vec2 d=vec2(0.);if(k==0){float w=smoothstep(.95,.45,p.y);d=vec2(sin(T*1.3+p.y*9.)+.5*sin(T*2.9+p.x*30.),.5*cos(T*1.7+p.x*24.))*.0024*w;}else if(k==1){d=vec2(sin(p.y*420.+T*2.2)*.0011+sin(p.y*150.-T*1.5)*.0012,0.);}else if(k==3){d=vec2(sin(T*1.6+p.x*40.)*.0009*smoothstep(.6,1.,p.y),0.);}return d;}
/* the strokes of the sky drift, in two overlapping passes */
vec3 sky(vec2 p){vec2 e=vec2(0.,.06);float n1=ns(p*3.2+T*.012),nx=ns((p+e.yx)*3.2+T*.012),ny=ns((p+e)*3.2+T*.012);vec2 v=vec2(ny-n1,n1-nx)*.185+vec2(.012,0.);float a=fract(T*.055),b=fract(T*.055+.5);return mix(texture2D(bC,p-v*(a-.5)).rgb,texture2D(bC,p-v*(b-.5)).rgb,abs(a-.5)*2.);}
/* light raking over ridges of paint */
vec3 rake(float k,vec3 c,float sw){return c*(1.+k*1.1)+max(0.,k)*(.22+sw*1.5)*vec3(1.,.95,.85);}
vec3 lay(bool F,vec2 p,vec2 v,vec2 boil,vec2 ld,float sw,out float m){
 float b1=br(p,1.);vec2 wob=vec2(b1,br(p+3.,1.))-.5;int k=part(clamp(p+wob*.010,0.,1.));if(F&&k==4)k=0;
 vec4 o=pickO(k);float n=b1*.62+ns(p*vec2(14.,21.))*.5;float on=step(.0001,o.z);float d=length((p-o.xy)*vec2(IA,1.));float e=o.z-d+(n-.55)*(.05+.16*min(1.,o.z*1.6));
 /* the splash itself ignores the outlines; paint that landed outside its own shape soaks away */
 float es=-1.,hot=0.;for(int i=0;i<5;i++){vec4 q=pickO(i);if(q.z<=0.||q.w>2.4)continue;float r=min(q.z,.085);if(i!=k)r*=1.-smoothstep(.5,1.7,q.w);if(r<.0005)continue;float dd=length((p-q.xy)*vec2(IA,1.));float an=atan(p.y-q.y,(p.x-q.x)*IA);float sp=r*(1.+.55*ns(vec2(an*2.6+float(i)*9.,1.))*ns(vec2(an*7.,float(i))))-dd+(n-.55)*.035;es=max(es,sp);hot+=exp(-dd*dd*90.)*exp(-q.w*2.6);}
 m=max(on*smoothstep(0.,.012,e),smoothstep(0.,.010,es));float young=smoothstep(1.7,.6,o.z);float rim=on*smoothstep(.045,.0,abs(e-.012))*step(-.012,e)*young;
 /* graphite */
 vec3 pencil=vec3(0.);if(m<.999){vec4 fp=vec4(0.);if(F)fp=texture2D(fP,p+boil);vec3 pc=F?fp.rgb/max(fp.a,.01):texture2D(bP,p+boil).rgb;float L=lum(pc);float dr=smoothstep(0.,.22,DR*1.5-ns(p*vec2(5.,4.))*.55-(1.-p.y)*.55-L*.18);L=mix(.96,L,dr);
  float g1=ns(v*430.*vec2(IA,1.)),g2=ns(v*vec2(IA,1.)*150.);float tooth=(g1-.5)*(.05+.13*(1.-L))+(g2-.5)*.03;
  pencil=mix(vec3(.17,.165,.18),vec3(.955,.937,.90),smoothstep(.04,.97,L+tooth))-.02*g2;float sd=on*smoothstep(-.022,.0,e)*(1.-m);pencil*=1.-.30*sd;}
 /* oil paint */
 vec3 c=vec3(0.);if(m>.001){vec2 h=ld*.0016;float r;if(F){vec2 q=p+live(p,k);vec4 t=texture2D(fC,q);if(t.a<.5)t=texture2D(fC,p);c=t.rgb/max(t.a,.01);vec4 a1=texture2D(fC,q-h),a2=texture2D(fC,q+h);r=(lum(a1.rgb)-lum(a2.rgb))*step(.9,min(a1.a,a2.a));}else if(k==4){c=sky(p);r=lum(texture2D(bC,p-h).rgb)-lum(texture2D(bC,p+h).rgb);}else{vec2 q=p+live(p,k);c=texture2D(bC,q).rgb;r=lum(texture2D(bC,q-h).rgb)-lum(texture2D(bC,q+h).rgb);}
  c=rake(r,c,sw);
  if(k==1){float s=pow(ns(vec2(p.x*90.,p.y*420.)+vec2(T*.9,T*1.7)),7.)*smoothstep(.30,.02,abs(p.x-.71));c+=mix(vec3(1.,.82,.52),vec3(.85,.88,1.),step(.9,GLOW))*s*1.5;}
  if(k==2){float w=smoothstep(.45,.75,c.r-c.b)*smoothstep(.5,.85,lum(c));c+=vec3(1.,.62,.2)*w*(.08+.22*GLOW)*(1.+.5*sin(T*2.1+floor(p.x*9.)*2.+floor(p.y*7.)));}
  c=mix(vec3(lum(c)),c,1.08);c+=rim*(.10+.45*pow(br(p,2.),3.))*vec3(1.,.95,.88);c-=on*smoothstep(.02,.0,abs(e))*.10*young;}
 return mix(pencil,c,m)+hot*vec3(1.,.72,.42)*.55;}
void main(){vec2 v=vec2(u.x,1.-u.y);vec2 s=(v-.5)*VF;vec2 pf=CM.xy+s/CM.z;vec2 cb=mix(vec2(.5),CM.xy,.72);float zb=1.+(CM.z-1.)*.62;vec2 pb=cb+s/zb;vec3 f=vec3(0.);
 float in1=1.;vec2 sh=vec2(0.);if(WIDE>.5){sh=vec2((u.x-.5)*A,u.y-.5);vec2 q=abs(sh)-vec2(IA*.5,.5)*.93;in1=step(max(q.x,q.y),.0012);}
 if(in1>.5){vec2 ld=normalize(vec2(-.7,-.7)+.35*vec2(sin(T*.4),cos(T*.33)));float bt=floor(T*7.);vec2 boil=(vec2(ns(pf*46.+bt*7.),ns(pf*46.+bt*7.+50.))-.5)*.0021*CM.w;
  float sw=0.;if(SW>0.&&SW<1.){float x=(v.x*.55+v.y)*.72-(SW*1.5-.25);sw=exp(-x*x*70.);}
  vec4 fa=texture2D(fC,pf);float ed=smoothstep(.2,.8,fa.a),m=0.;
  if(ed<.999){f=lay(false,pb,v,boil,ld,sw,m);
   /* the words, laid on in thick cream */
   if(W>0.){float fz=clamp(.00045/PX,.3,1.);vec2 q=vec2(pb.x,pb.y/.44)+fz*(vec2(br(pb+1.,.8),br(pb+7.,.8))-.5)*.0034;if(q.y<1.){vec2 lt=vec2(.0026,.0042);vec2 t0=texture2D(TX,q).rg;float gate=smoothstep(0.,.10,W*1.32-t0.g*1.02-(br(pb,1.6)-.5)*.16);float sd=texture2D(TX,q-lt*1.9).r*gate;float a=smoothstep(.36,.60,t0.r+(br(pb,1.1)-.5)*.14*fz)*gate;float bev=texture2D(TX,q-lt).r-texture2D(TX,q+lt).r;float bs=br(pb*1.1+4.,1.8);vec3 c=f*(1.-.46*sd*(1.-a)*m);vec3 cr=mix(vec3(1.,.87,.62),vec3(1.,.985,.92),smoothstep(.2,.6,bs));cr*=.92+.2*bs;cr+=vec3(1.,.95,.85)*max(0.,-bev)*.18;cr-=vec3(.30,.26,.12)*max(0.,bev)*.9;cr+=sw*.25*bs;f=mix(c,cr,a*m);}}
   /* what is near throws a little shade on what is far */
   if(ed<.01){float n1=texture2D(fC,pf-vec2(.007,.004)).a+texture2D(fC,pf-vec2(.012,.008)).a;f*=1.-.10*n1;}}
  if(ed>.001){float m2;vec3 q=lay(true,pf,v,boil,ld,sw,m2);f=mix(f,q,ed);}
  f*=1.-.32*dot(v-.5,v-.5)*mix(.5,1.,step(.0001,O[4].z));}
 if(WIDE>.5){/* a sheet of heavy paper on a painter's table, with the clean edge that masking tape leaves */
  vec2 hs=vec2(IA*.5,.5)*.93;vec2 q=abs(sh)-hs;float ot=max(q.x,q.y)+(ns(sh*38.)-.5)*.0011;float bd=smoothstep(-.0145,-.0125,ot+(ns(sh*90.+9.)-.5)*.0013);vec3 pap=vec3(.955,.937,.90)-ns(sh*300.)*.04;pap*=1.-.10*smoothstep(-.006,0.,ot);f=mix(f,pap,bd);
  vec2 dv=(u-.5)*vec2(min(1.,A/1.5),min(1.,1.5/A))+.5;vec3 wall=texture2D(DK,vec2(dv.x,1.-dv.y)).rgb;vec2 q1=abs(sh-vec2(.006,-.007))-hs,q2=abs(sh-vec2(.026,-.030))-hs+.012;float s1=max(q1.x,q1.y),s2=length(max(q2,0.));wall*=1.-.55*smoothstep(.012,-.002,s1);wall*=1.-.42*smoothstep(.075,.0,s2);
  f=mix(f,wall,smoothstep(-PX,PX,ot));}
 gl_FragColor=vec4(f+(ns(gl_FragCoord.xy*.97)-.5)*.006,1.);}`;
  var pr = gl.createProgram(); [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=a;gl_Position=vec4(a*2.-1.,0,1);}'], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(pr, s); });
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(pr);
  var U = {}, NAMES = ['bP', 'bC', 'fP', 'fC', 'ID', 'TX', 'NZ', 'DK']; NAMES.concat('VF CM T W DR A WIDE SW GLOW PX O'.split(' ')).forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); }); NAMES.forEach(function (n, i) { gl.uniform1i(U[n], i); });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var TEX = {}, big = gl.getParameter(gl.MAX_TEXTURE_SIZE), off = false, ani = gl.getExtension('EXT_texture_filter_anisotropic');
  function up(unit, src, near, pre) {
    var t = TEX[unit] || (TEX[unit] = gl.createTexture()); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre);
    if (Math.max(src.width, src.height) > big) { var k = big / Math.max(src.width, src.height), c = document.createElement('canvas'); c.width = src.width * k; c.height = src.height * k; c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); src = c; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); var mip = two && !near && unit !== 5, w = gl.CLAMP_TO_EDGE; if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    [[gl.TEXTURE_WRAP_S, w], [gl.TEXTURE_WRAP_T, w], [gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); if (mip && ani) gl.texParameterf(gl.TEXTURE_2D, ani.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }
  function plain() { var c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 4; k.fillStyle = '#8a7a68'; k.fillRect(0, 0, 4, 4); return c; }
  /* Fixed noise. Each dot holds itself and its three neighbors, so one look gives all four corners and the blending stays smooth. */
  var N = new Uint8Array(65536), R4 = new Uint8Array(262144), seed = 7, i, x, y; for (i = 0; i < 65536; i++) { seed = seed * 16807 % 2147483647; N[i] = (seed >> 8) % 256; }
  for (y = 0; y < 256; y++) for (x = 0; x < 256; x++) { i = (y * 256 + x) * 4; R4[i] = N[y * 256 + x]; R4[i + 1] = N[y * 256 + (x + 1 & 255)]; R4[i + 2] = N[(y + 1 & 255) * 256 + x]; R4[i + 3] = N[(y + 1 & 255) * 256 + (x + 1 & 255)]; }
  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, R4); [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
  return {
    paint: function (bg, fg) { up(1, bg); up(3, fg, false, true); }, base: function (bg, fg, id, desk) { up(0, bg); up(2, fg, false, true); up(4, id, true); up(7, desk || plain()); }, desk: function (i) { up(7, i); }, words: function (c) { up(5, c); }, stop: function () { off = true; },
    draw: function (s) { if (off || !TEX[5] || !TEX[4]) return; gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.VF, s.VF[0], s.VF[1]); gl.uniform4f(U.CM, s.cam[0], s.cam[1], s.cam[2], s.boil); gl.uniform1f(U.T, s.t); gl.uniform1f(U.W, s.W); gl.uniform1f(U.DR, s.DR); gl.uniform1f(U.A, s.A); gl.uniform1f(U.WIDE, s.wide ? 1 : 0); gl.uniform1f(U.SW, s.SW); gl.uniform1f(U.GLOW, s.glow); gl.uniform1f(U.PX, .7 / cv.height); gl.uniform4fv(U.O, [].concat.apply([], s.O)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  };
};

/* The simple picture, for a slow line or a browser that cannot paint the big one: the same town drawn with plain lines. */
window.DropFlat = function (SKY) {
  'use strict';
  var IA = 2 / 3, INK = '#57514d', PAPER = '#f1ede4', LOOK = {
    sunset: { sky: ['#2f55c4', '#b98acb', '#ffb384'], sea: '#1f7cbc', hill: '#5a8450', wall: '#f3aa72', roof: '#c4553a', tree: '#ee5a49', bark: '#5a2b33', win: '#ffd36a' },
    morning: { sky: ['#3f93a8', '#8fcbc4', '#ffeec8'], sea: '#55b3a8', hill: '#86ad66', wall: '#f8dfc6', roof: '#d98a6a', tree: '#f3a4b5', bark: '#7a5148', win: '#fff3c4' },
    night: { sky: ['#101a4a', '#3a2f7a', '#74509a'], sea: '#21418a', hill: '#2a4c49', wall: '#8a6586', roof: '#553353', tree: '#d873a8', bark: '#2f1c35', win: '#ffcf5e' } }, C = LOOK[SKY];
  var W = 0, H = 0, D = 1, VF = [1, 1], L = null, words = null, sign = '', seed = 1;
  function r(a, b) { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); }
  var HOUSES = [[-.05, .60, .46, .95], [.60, .76, .86, .93], [.44, .68, .53, .74], [.55, .66, .65, .72], [.47, .755, .57, .81]], POLY = {
    1: [[.44, .60], [.62, .575], [1.02, .57], [1.02, .80], [.80, .745], [.60, .70]],
    3: [[-.02, .55], [.12, .525], [.28, .55], [.42, .53], [.60, .56], [.78, .552], [1.02, .56], [1.02, .575], [.62, .58], [.50, .605], [.62, .70], [.80, .745], [1.02, .80], [1.02, 1.02], [-.02, 1.02]] };
  var LEAF = (function () { seed = 5; var a = []; for (var i = 0; i < 74; i++) { var t = r(0, 6.28), d = Math.sqrt(r(0, 1)); a.push([.21 + Math.cos(t) * d * .27, .545 + Math.sin(t) * d * .105, r(.022, .046)]); } return a; })();
  function inPoly(p, x, y) { var c = false; for (var i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
  function part(x, y) {
    if (LEAF.some(function (l) { return Math.hypot((x - l[0]) * IA, y - l[1]) < l[2]; }) || (y > .6 && Math.abs(x - .13 - Math.sin(y * 9) * .03) < .03)) return 0;
    if (HOUSES.some(function (h) { return x > h[0] && x < h[2] && y > h[1] - .045 && y < h[3]; })) return 2;
    if (inPoly(POLY[1], x, y)) return 1; return inPoly(POLY[3], x, y) ? 3 : 4;
  }
  function hex(c) { return [1, 3, 5].map(function (i) { return parseInt(c.substr(i, 2), 16); }); }
  function path(k, p) { k.beginPath(); p.forEach(function (q, i) { k[i ? 'lineTo' : 'moveTo'](q[0] * k.w, q[1] * k.h); }); k.closePath(); }
  function mk(w, h) { var c = document.createElement('canvas'), k = c.getContext('2d'); c.width = w; c.height = h; k.w = w; k.h = h; k.lineCap = k.lineJoin = 'round'; return k; }
  /* a line gone over twice by hand */
  function line(k, p, w) { for (var n = 0; n < 2; n++) { k.beginPath(); p.forEach(function (q, i) { k[i ? 'lineTo' : 'moveTo'](q[0] * k.w + r(-1, 1) * k.h * .0011, q[1] * k.h + r(-1, 1) * k.h * .0011); }); k.lineWidth = (w || 1) * k.h * .0014; k.stroke(); } }
  function hatch(k, x0, y0, x1, y1, n, a) { k.lineWidth = k.h * .0009; k.globalAlpha = a || .5; for (var i = 0; i < n; i++) { var x = r(x0, x1), y = r(y0, y1), l = r(.012, .03); k.beginPath(); k.moveTo(x * k.w, y * k.h); k.lineTo((x + l) * k.w, (y - l * .5) * k.h); k.stroke(); } k.globalAlpha = 1; }
  function strokes(k, x0, y0, x1, y1, n, cols, len, wd) { for (var i = 0; i < n; i++) { var x = r(x0, x1) * k.w, y = r(y0, y1) * k.h, l = r(.5, 1) * len * k.h; k.strokeStyle = cols[i % cols.length]; k.globalAlpha = r(.12, .42); k.lineWidth = r(.5, 1) * wd * k.h; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + l * .5, y - l * r(-.05, .22), x + l, y + l * r(-.12, .08)); k.stroke(); } k.globalAlpha = 1; }
  function house(k, h, paint) {
    var a = h[0], b = h[1], c = h[2], d = h[3], s = (c - a) / .42, roof = [[a - .012, b], [a + (c - a) * .10, b - .045], [c - (c - a) * .10, b - .045], [c + .012, b]];
    k.fillStyle = paint ? C.wall : '#f6f3ec'; path(k, [[a, b], [c, b], [c, d], [a, d]]); k.fill();
    if (paint) { k.save(); k.clip(); strokes(k, a, b, c, d, 26 + 90 * s, ['#fff2d8', C.roof, C.tree], .05 * s + .01, .012 * s + .002); k.restore(); }
    k.fillStyle = paint ? C.roof : '#ddd8cf'; path(k, roof); k.fill(); k.strokeStyle = paint ? '#3c2030' : INK; k.globalAlpha = paint ? .55 : .9;
    line(k, [[a, b], [a, d], [c, d], [c, b]]); line(k, roof.concat([roof[0]])); for (var x = a; x < c; x += .018 + .012 * s) line(k, [[x + .008, b - .003], [x + .012, b - .036]], .7);
    var w = (c - a) * .16, wx = a + (c - a) * .62, wy = b + (d - b) * .24, wh = Math.min((d - b) * .4, w * IA * 1.6), pane = [[wx, wy], [wx + w, wy], [wx + w, wy + wh], [wx, wy + wh]];
    k.globalAlpha = 1; k.fillStyle = paint ? C.win : '#6b6560'; path(k, pane); k.fill(); line(k, pane.concat([pane[0]])); line(k, [[wx + w / 2, wy], [wx + w / 2, wy + wh]]); if (!paint) hatch(k, a, b + .01, a + (c - a) * .5, d, 30 * s, .4);
  }
  function boat(k, x, y, s) { k.fillStyle = '#fffaf0'; k.strokeStyle = INK; path(k, [[x, y], [x, y - s * 1.8], [x + s, y]]); k.fill(); line(k, [[x, y], [x, y - s * 1.8], [x + s, y], [x - s * .6, y]]); }
  function drawPart(k, n, paint) {
    seed = 11 + n; k.strokeStyle = INK;
    if (n === 4) {
      if (!paint) return; var q = k.createLinearGradient(0, 0, 0, k.h * .58); C.sky.forEach(function (c, i) { q.addColorStop(i / 2, c); }); k.fillStyle = q; k.fillRect(0, 0, k.w, k.h * .6);
      strokes(k, -.1, 0, 1, .2, 90, [C.sky[1], '#ffffff', C.sky[0]], .12, .009); strokes(k, -.1, .2, 1, .56, 110, [C.sky[2], C.sky[1], '#ffffff'], .10, .008);
      if (SKY === 'night') { k.fillStyle = '#ffe3a0'; k.beginPath(); k.arc(.84 * k.w, .09 * k.h, .03 * k.h, 0, 7); k.fill(); }
    }
    if (n === 3) { path(k, POLY[3]); k.fillStyle = paint ? C.hill : '#eae6dc'; k.fill(); k.save(); k.clip(); if (paint) strokes(k, -.05, .53, 1, 1, 190, ['#e8d27a', '#22333a', C.wall], .05, .008); else hatch(k, 0, .55, 1, 1, 420, .45); k.restore(); k.strokeStyle = INK; k.globalAlpha = .7; line(k, POLY[3].slice(0, 7)); k.globalAlpha = 1; }
    if (n === 1) {
      path(k, POLY[1]); k.fillStyle = paint ? C.sea : '#f4f1ea'; k.fill(); k.save(); k.clip();
      if (paint) strokes(k, .4, .57, 1, .8, 130, ['#ffffff', C.sky[2], C.sky[0]], .05, .005); else for (var y = .585; y < .8; y += .011) line(k, [[r(.45, .6), y], [r(.62, .8), y + .001], [r(.82, 1), y]], .5);
      k.restore(); boat(k, .70, .632, .02); boat(k, .88, .612, .016);
    }
    if (n === 2) HOUSES.slice().reverse().forEach(function (h) { house(k, h, paint); });
    if (n === 0) {
      k.strokeStyle = paint ? C.bark : '#8a837c';
      [[[.10, 1.0], [.16, .82], [.09, .70], [.16, .58]], [[.12, .70], [.24, .62], [.32, .55]], [[.13, .66], [.05, .58]]].forEach(function (p, i) { k.lineWidth = k.h * (i ? .012 : .026); k.beginPath(); k.moveTo(p[0][0] * k.w, p[0][1] * k.h); for (var j = 1; j < p.length; j++) k.lineTo(p[j][0] * k.w, p[j][1] * k.h); k.stroke(); });
      LEAF.forEach(function (l, i) { for (var p = 0; p < 5; p++) { var a = p * 1.257 + i, z = l[2] * k.h, c = (i + p) % 4; k.fillStyle = !paint ? '#fbf9f4' : c === 1 ? C.wall : c === 2 && i % 3 === 0 ? '#ffffff' : C.tree; k.beginPath(); k.ellipse(l[0] * k.w + Math.cos(a) * z * .5, l[1] * k.h + Math.sin(a) * z * .5, z * .55, z * .4, a, 0, 7); k.fill(); k.strokeStyle = paint ? 'rgba(90,20,40,.35)' : INK; k.lineWidth = k.h * .001; k.stroke(); } });
    }
  }
  var FACE = '"Drop Italic", Georgia, serif', ORDER = [4, 3, 1, 2, 0];
  function text(k, a) {
    if (!words) return; var f = words.f / 1400 * k.w, m = words.L.length, s = Math.max(f * .42, k.w * .05), top = k.h * .44 * .51 - (m * f * .98 + (sign ? s * 1.3 : 0)) / 2;
    k.save(); k.globalAlpha = a; k.font = 'italic 800 ' + f + 'px ' + FACE; k.textAlign = 'center'; k.shadowColor = 'rgba(20,10,60,.55)'; k.shadowBlur = f * .06; k.shadowOffsetX = k.shadowOffsetY = f * .035; k.fillStyle = '#fff6df';
    words.L.forEach(function (l, i) { k.fillText(l, k.w / 2, top + (i + .8) * f * .98); }); if (sign) { k.font = 'italic 800 ' + s + 'px ' + FACE; k.fillText(sign, k.w / 2, top + m * f * .98 + s, k.w * .6); } k.restore();
  }
  /* How big the whole picture is on the stage. */
  function span() { return VF[0] < 1 ? [W / VF[0], H] : VF[1] > 1 ? [H / VF[1] * IA, H / VF[1]] : [W, H / VF[1]]; }
  function build() {
    if (!W) return; var h = Math.round(span()[1] * D), w = Math.round(h * IA), pen = mk(w, h); pen.fillStyle = PAPER; pen.fillRect(0, 0, w, h); ORDER.forEach(function (n) { drawPart(pen, n, false); });
    L = { w: w, h: h, pen: pen.canvas, tmp: mk(w, h), out: mk(w, h), part: [0, 1, 2, 3, 4].map(function (n) { var k = mk(w, h); drawPart(k, n, true); return k.canvas; }) };
  }
  /* parts in front cover the ones behind, painted or not */
  function whole(k, w, h, O, WW, DR) {
    var c = L.out, t = L.tmp; c.globalAlpha = 1; c.fillStyle = PAPER; c.fillRect(0, 0, L.w, L.h); c.globalAlpha = DR; c.drawImage(L.pen, 0, 0); c.globalAlpha = 1;
    ORDER.forEach(function (n, i) {
      var o = O[n]; if (o[2] <= 0) return; t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, L.w, L.h); t.beginPath(); t.arc(o[0] * L.w, o[1] * L.h, o[2] * L.h, 0, 7); t.fill(); t.globalCompositeOperation = 'source-in'; t.drawImage(L.part[n], 0, 0);
      t.globalCompositeOperation = 'destination-out'; ORDER.slice(i + 1).forEach(function (m) { if (O[m][2] <= 0) t.drawImage(L.part[m], 0, 0); }); c.drawImage(t.canvas, 0, 0);
    });
    if (WW > 0) text(c, WW); k.drawImage(c.canvas, 0, 0, w, h);
  }
  return {
    part: part, color: function (n) { return hex([C.tree, C.sea, C.wall, C.hill, C.sky[1]][n]); }, sky: function (s) { if (s === SKY) return; SKY = s; C = LOOK[s]; build(); }, words: function (b, f) { words = b; sign = f; },
    size: function (w, h, d, vf) { W = w; H = h; D = d; VF = vf; build(); },
    whole: function (k, w, h) { whole(k, w, h, [0, 1, 2, 3, 4].map(function () { return [.5, .5, 3, 9]; }), 1, 1); },
    draw: function (g, O, WW, DR, wide) {
      if (!L) return; var s = span(), w = s[0], h = s[1]; if (wide) { g.fillStyle = '#a08c78'; g.fillRect(0, 0, W, H); }
      g.save(); g.translate((W - w) / 2, (H - h) / 2); if (wide) { g.shadowColor = 'rgba(30,15,10,.5)'; g.shadowBlur = 24; g.shadowOffsetX = g.shadowOffsetY = 12; g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.shadowColor = 'transparent'; } whole(g, w, h, O, WW, DR); g.restore();
    }
  };
};

/* The last drop of color. A town in pencil; wherever a drop of paint lands, that part of the picture turns to oil paint.
   The sky goes last and carries the words. drop-gl.js paints it, drop-flat.js is the simple stand-in.
   The words come from the link after "#d=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, MAX = { m: 60, n: 24 }, SKIES = ['sunset', 'morning', 'night'], IA = 2 / 3, TAU = Math.PI * 2;
  var cv = $('art'), fx = $('fx'), g = fx.getContext('2d'), stage = $('stage'), P, G = null, F = null, RM = window.Motion.reduce, T = window.SurpriseTry, trying = false, enough = 0, melting = false;
  var MSG = '', TO = '', FROM = '', SKY = 'sunset', got = '', W = 0, H = 0, D = 1, wide = false, VF = [1, 1], A = 1, Q = 1;
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }

  /* On a data saver the clips further down stay off; their pictures still show. Runs before studio.js looks for them. */
  if (navigator.connection && navigator.connection.saveData) Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) { v.removeAttribute('data-src'); });

  /* ---------- Size ---------- */
  function size(force) {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2.5) * Q; if (!w || !h) return;
    d = Math.min(d, Math.sqrt(3.4e6 / (w * h))); if (!force && w === W && h === H && d === D) return;
    W = w; H = h; D = d; cv.width = Math.round(W * D); cv.height = Math.round(H * D); fx.width = Math.round(W * D); fx.height = Math.round(H * D); A = W / H; wide = A > .8;
    VF = wide ? [A / IA / .93, 1 / .93] : A < IA ? [A / IA, 1] : [1, IA / A]; words(); if (wide && !deskIn && ready && G) { deskIn = true; img('desk').then(function (i) { if (G) G.desk(i); }, function () {}); } if (F) F.size(W, H, D, VF); if (drop && !drop.held && !drop.go) { var q = home(); drop.x = q.x; drop.y = q.y; }
  }

  /* ---------- The words: as large as they can be, in as many lines as it takes ---------- */
  var FACE = '"Drop Italic", Georgia, "Times New Roman", serif', wordsLater = 0;
  function fitWords(k, w, h, tail) {
    k.font = 'italic 800 100px ' + FACE; var M = function (s) { return k.measureText(s).width; }, T = [];
    (MSG || '').split(' ').forEach(function (s) { if (M(s) < 900) { T.push(s); return; } var c = ''; Array.from(s).forEach(function (ch) { if (c && M(c + ch) > 700) { T.push(c); c = ''; } c += ch; }); if (c) T.push(c); });
    var n = T.length, best = null, ww = function (i, j) { return M(T.slice(i, j).join(' ')); }, C = {};
    var wd = function (i, j) { var q = i * 99 + j; return C[q] || (C[q] = ww(i, j)); };
    for (var L = 1; L <= Math.min(5, n); L++) {
      /* the split into L lines whose longest line is shortest */
      var cost = [[0]], from = [[0]]; for (var l = 1; l <= L; l++) { cost[l] = []; from[l] = []; for (var j = l; j <= n; j++) { var b = 1e9, at = 0; for (var i = l - 1; i < j; i++) { var c = cost[l - 1][i]; if (c === undefined) continue; c = Math.max(c, wd(i, j)); if (c < b) { b = c; at = i; } } cost[l][j] = b; from[l][j] = at; } }
      var f = Math.min(w / cost[L][n] * 100, h / (L * .98 + tail), 330); if (!best || f > best.f) { var out = [], e = n; for (l = L; l > 0; l--) { out.unshift(T.slice(from[l][e], e).join(' ')); e = from[l][e]; } best = { f: f, L: out }; }
    }
    return best || { f: 100, L: [''] };
  }
  function words() {
    if (!W) return; var w = 1400, h = Math.round(w / IA * .44), c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }), vis = Math.min(1, VF[0]) * (wide ? .88 : .88); c.width = w; c.height = h;
    /* clear of the sound button, which sits over the top of a full screen */
    var yA = wide ? h * .10 : Math.max(.10, ((58 / H - .5) * VF[1] + .5) / .44) * h, b = fitWords(k, w * vis, Math.min(h * .68, h * .92 - yA), FROM ? .62 : 0), f = b.f, n = b.L.length, s = Math.max(56, Math.min(f * .46, 96)), tall = n * f * .98 + (FROM ? s * 1.25 : 0), top = Math.max(h * .51 - tall / 2, yA), sum = 0, at = [];
    k.textAlign = 'center'; k.fillStyle = k.strokeStyle = '#fff'; k.lineJoin = 'round'; k.lineWidth = f * .022; k.font = 'italic 800 ' + f + 'px ' + FACE; var tw = b.L.map(function (l) { return k.measureText(l).width; }), wmax = Math.max.apply(0, tw);
    b.L.forEach(function (l, i) { at.push(sum); sum += tw[i]; k.fillText(l, w / 2, top + (i + .8) * f * .98); k.strokeText(l, w / 2, top + (i + .8) * f * .98); });
    var sy = top + n * f * .98 + s * .92, sw = 0; if (FROM) { k.font = 'italic 800 ' + s + 'px ' + FACE; sw = k.measureText(FROM).width; if (sw > w * vis) { s *= w * vis / sw; k.font = 'italic 800 ' + s + 'px ' + FACE; sw = w * vis; } k.textAlign = 'right'; var rx = Math.min(w / 2 + w * vis / 2, w / 2 + Math.max(wmax / 2, sw / 2)); k.fillText(FROM, rx, sy); }
    /* red: the letters; green: when each place is painted */
    var all = sum + sw * 1.4, o = k.getImageData(0, 0, w, h), p = o.data; for (var y = 0; y < h; y++) { var sg = FROM && y > top + n * f * .98 + s * .02, i = Math.max(0, Math.min(n - 1, Math.floor((y - top) / (f * .98)))); for (var x = 0; x < w; x++) { var j = (y * w + x) * 4, a = p[j + 3], t = sg ? sum + Math.max(0, Math.min(sw, x - (rx - sw))) * 1.4 : at[i] + Math.max(0, Math.min(tw[i], x - (w - tw[i]) / 2)); p[j] = a * (.3 + .7 * Math.min(1, (p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11) / 235)); p[j + 1] = 255 * cl(t / all); p[j + 2] = 0; p[j + 3] = 255; } }
    k.putImageData(o, 0, 0); if (G) G.words(c); if (F) F.words(b, FROM);
  }

  /* ---------- Pictures ---------- */
  var fine = false, deskIn = false, IDD = null, COL = null, ready = false, asking = 0, want = '';
  function img(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(function () { ok(i); }, function () { ok(i); }); else ok(i); }; i.onerror = function () { no(new Error(n)); }; i.src = 'art/' + n + '.webp'; }); }
  function small(list) { var c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); c.width = 192; c.height = 288; list.forEach(function (i) { k.drawImage(i, 0, 0, 192, 288); }); return k.getImageData(0, 0, 192, 288).data; }
  function idx(x, y) { return (Math.min(287, cl(y) * 288 | 0) * 192 + Math.min(191, cl(x) * 192 | 0)) * 4; }
  function partAt(x, y) { if (F) return F.part(x, y); var i = idx(x, y), r = IDD[i], q = IDD[i + 1], b = IDD[i + 2]; if (Math.max(r, q, b) < 90) return 4; if (r > 128 && q > 128) return 2; if (r > q && r > b) return 0; return b > q ? 1 : 3; }
  function colAt(x, y) { if (F) return F.color(partAt(x, y)); var i = idx(x, y); return [COL[i], COL[i + 1], COL[i + 2]]; }
  function simple() { if (F) return; if (G) G.stop(); G = null; F = window.DropFlat(SKY); stage.classList.add('is-flat'); D = 0; size(true); makeFlecks(); if (!ready) arrived(); }
  var lamp = 0;
  function load() {
    var sky = SKY, n; if (F) { F.sky(sky); makeFlecks(); return; }
    if (want === sky) return; want = sky; n = ++asking;
    if (!G) { try { G = window.DropGL(cv); } catch (e) { G = null; } if (!G) { simple(); return; } cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); simple(); }); }
    var first = !ready, con = navigator.connection || {}, slow = con.saveData || (con.effectiveType && con.effectiveType !== '4g'), tall = stage.clientHeight * Math.min(devicePixelRatio || 1, 2.5) > 1150;
    var desk = stage.clientWidth / Math.max(1, stage.clientHeight) > .8 || Math.max(screen.width, screen.height) > 700 && screen.width > 600;
    /* Seven seconds is the longest anybody waits. After that the simple picture stays, even if the big one turns up. */
    if (first && !lamp) lamp = setTimeout(simple, 7000);
    var left = 0, done = false, font = document.fonts ? document.fonts.load('italic 800 60px "Drop Italic"').catch(function () {}) : null;
    /* The fine set first. When it is still on its way after two and a half seconds the small set races it. */
    function set(suf) {
      left++; Promise.all([sky + '-bg', sky + '-fg'].concat(first ? ['pencil-bg', 'pencil-fg'] : []).map(function (x) { return img(x + suf); }).concat(first ? [img('parts'), desk || wide ? img('desk').catch(function () { return null; }) : null, font] : [])).then(function (a) {
        if (F || done || n !== asking) return; done = true; got = sky; fine = !suf; G.paint(a[0], a[1]); if (first) { G.base(a[2], a[3], a[4], a[5]); deskIn = !!a[5]; IDD = small([a[4]]); } COL = small([a[0], a[1]]); makeFlecks(); clearTimeout(lamp); if (!ready) { size(true); arrived(); }
      }).catch(function () { left--; if (done || n !== asking) return; if (!suf) { set('-s'); return; } if (left) return; want = got; if (!ready) { clearTimeout(lamp); simple(); } });
    }
    if (slow || !tall) set('-s'); else { set(''); setTimeout(function () { if (!done && n === asking && !F) set('-s'); }, 2500); }
  }
  function arrived() { ready = true; stage.classList.add('is-in'); melt(); if (P) { if (trying) reset(false); else begin(); early(); } }
  /* The still picture lies on top until the real one is there, then it melts into it. */
  function melt() { var w = $('wait'); if (!w || w.hidden || melting) return; melting = true; if (RM) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }

  /* ---------- Flecks: dabs with the marks of the bristles, in the colors of the place that was hit ---------- */
  var FLECK = [];
  function makeFlecks() {
    FLECK = [0, 1, 2, 3, 4].map(function (k) {
      var out = [], tries = 0; while (out.length < 12 && tries++ < 900) { var x = Math.random(), y = Math.random(), c = colAt(x, y); if (partAt(x, y) !== k) continue; if (tries < 700 && Math.max.apply(0, c) - Math.min.apply(0, c) < 96) continue; out.push(fleck(c)); }
      return out.length ? out : [fleck([220, 120, 70])];
    });
  }
  function fleck(c) {
    var o = document.createElement('canvas'), k = o.getContext('2d'); o.width = 96; o.height = 48; var n = 15;
    for (var i = 0; i < n; i++) { var u = (i + .5) / n * 2 - 1, env = Math.sqrt(1 - u * u), s = rnd(-34, 34), y = 24 + u * 17, x0 = 48 - env * rnd(22, 42), x1 = 48 + env * rnd(24, 38); k.strokeStyle = 'rgb(' + c.map(function (v) { return Math.max(0, Math.min(255, v + s)) | 0; }) + ')'; k.lineWidth = rnd(2.6, 4.6); k.lineCap = 'round'; k.beginPath(); k.moveTo(x0, y + rnd(-1, 1)); k.quadraticCurveTo(48, y + rnd(-3, 3), x1, y * .8 + 24 * .2); k.stroke(); }
    k.globalCompositeOperation = 'source-atop'; var q = k.createLinearGradient(0, 4, 0, 44); q.addColorStop(0, 'rgba(255,250,235,.55)'); q.addColorStop(.35, 'rgba(255,250,235,0)'); q.addColorStop(.7, 'rgba(20,0,30,0)'); q.addColorStop(1, 'rgba(20,0,30,.42)'); k.fillStyle = q; k.fillRect(0, 0, 96, 48); o.rgb = c; return o;
  }

  /* ---------- The drop itself: five pigments that have not quite mixed ---------- */
  var BALL = null, BR = 150;
  function makeDrop() {
    var N = 6, PIG = [[236, 66, 50], [252, 190, 62], [255, 240, 214], [242, 112, 150], [40, 92, 222], [26, 164, 158]], T = []; for (var i = 0; i < 4096; i++) T.push(Math.random());
    function ns(x, y) { var a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var q = function (i, j) { return T[((i & 63) + (j & 63) * 64)]; }; return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; }
    function half(y) { if (y > 1) return 0; if (y > -.56) return Math.sqrt(Math.max(0, 1 - y * y)); var t = (y + 1.62) / 1.06; return t < 0 ? 0 : .8285 * Math.pow(t, 1.22); }
    function hgt(x, y) { var w = half(y); if (w <= 0) return 0; var q = x / w; return q * q >= 1 ? 0 : w * Math.sqrt(1 - q * q); }
    BALL = []; for (var f = 0; f < N; f++) {
      var c = document.createElement('canvas'), k = c.getContext('2d'); c.width = BR; c.height = BR * 1.3; var o = k.createImageData(c.width, c.height), p = o.data, an = f / N * TAU;
      for (var py = 0; py < c.height; py++) for (var px = 0; px < BR; px++) {
        var x = (px / BR - .5) * 2.16, y = (py / BR) * 2.16 - 1.70, z = hgt(x, y), j = (py * BR + px) * 4, wx = half(y); if (z <= 0) continue;
        var e = .03, zx = (hgt(x + e, y) - hgt(x - e, y)) / (2 * e), zy = (hgt(x, y + e) - hgt(x, y - e)) / (2 * e), l = Math.hypot(zx, zy, 1), nx = -zx / l, ny = -zy / l, nz = 1 / l;
        /* ribbons of paint, folded into each other */
        var cx = 7 + Math.cos(an) * .32, cy = 7 + Math.sin(an) * .32, sx = x * (1.2 - .35 * z), sy = y * (1 - .25 * z), q1 = ns(sx * .9 + cx, sy * .8 + cy), q2 = ns(sx * .9 + cx + 9, sy * .8 + cy + 4), v = ns(sx * .75 + q1 * 2.7 + cx, sy * 1.05 + q2 * 2.7 + cy) * 8.6 + sx * .9 + .4, m = ((Math.floor(v) % 6) + 6) % 6, t = v - Math.floor(v), t2 = ez((t - .74) / .26), a = PIG[m], b = PIG[(m + 1) % 6], groove = (ns(v * 7, sy * 1.2 + q1 * 3) - .5) * .24 - .20 * Math.exp(-Math.pow((t - .9) * 9, 2));
        var lit = Math.max(0, nx * -.50 + ny * -.58 + nz * .64), rim = Math.pow(1 - nz, 3), bounce = Math.max(0, nx * .55 + ny * .65) * .5 * (1 - nz), hx = nx + .46, hy = ny + .50, ha = hx * .66 - hy * .75, hb = hx * .75 + hy * .66, sp = ez((.19 - Math.hypot(ha * .62, hb * 1.35)) / .12) * .95 + ez((.10 - Math.hypot(nx + .62, ny + .02)) / .08) * .5, sh = .58 + .62 * lit + groove;
        for (var i2 = 0; i2 < 3; i2++) { var base = a[i2] * (1 - t2) + b[i2] * t2, col = base * sh * (1 - rim * .42) + bounce * [255, 205, 150][i2] * .8; p[j + i2] = Math.min(255, col + (255 - Math.min(255, col)) * Math.min(1, sp)); }
        p[j + 3] = 255 * cl((wx - Math.abs(x)) * BR / 2.4) * cl((y + 1.6) * 30);
      }
      k.putImageData(o, 0, 0); BALL.push(c);
    }
  }

  /* ---------- State ---------- */
  var O = [], cam = [.5, .5, 1], camT = [.5, .5, 1], phase = 'load', tP = 0, DR = 0, WW = 0, SW = 0, bits = [], petals = [], gulls = [], shake = 0, woken = 0, idle = 0, wind = 0, par = [0, 0], parT = [0, 0], shown = '', byKey = false, sayT = 0, drop = { on: false };
  var LINE = ['It worked.\nAnd it left you another.', 'Keep going.', 'One corner left.', 'Now throw one at the sky.'];
  function rec() { return P.isRecipient || trying; }
  function say(t) { if (shown === t) return; shown = t; var e = $('say'); clearTimeout(sayT); e.style.opacity = 0; sayT = setTimeout(function () { P.say(t); e.style.opacity = t ? 1 : 0; }, RM ? 0 : 380); }
  function toImg(x, y) { return [cam[0] + (x / W - .5) * VF[0] / cam[2], cam[1] + (y / H - .5) * VF[1] / cam[2]]; }
  function toScr(x, y) { return [((x - cam[0]) * cam[2] / VF[0] + .5) * W, ((y - cam[1]) * cam[2] / VF[1] + .5) * H]; }
  /* The camera may never look past the edge of the picture, on either layer. */
  function fit(c) { var zb = 1 + (c[2] - 1) * .62; return [0, 1].map(function (i) { var e = (wide ? 1 : VF[i]) / 2, m = Math.max(0, Math.min(.5 - e / c[2], (.5 - e / zb) / .72)); return .5 + Math.max(-m, Math.min(m, c[i] - .5)); }).concat(c[2]); }
  function home() { var y = wide ? H * .82 : Math.min(H * .84, H - 124); return { x: W / 2, y: trying && innerWidth > 900 ? Math.min(y, innerHeight - 74 - 124) : y }; }
  function helper(on) { var b = $('help'), last = woken >= 4; b.hidden = !on; b.textContent = last ? 'Throw it for me' : 'Drop it for me'; }
  function shy(on) { $('help').classList.toggle('is-shy', on && !trying); document.body.classList.toggle('is-late', !on); }
  function reset(done) {
    clearTimeout(enough);
    O = [0, 1, 2, 3, 4].map(function () { return done ? [.5, .5, 3, 9] : [.5, .5, 0, 0]; }); woken = done ? 5 : 0; cam = done || RM || F ? [.5, .5, 1] : [.62, .40, 1.75]; camT = [.5, .5, 1]; tP = 0; DR = done || RM ? 1 : 0; WW = done ? 1 : 0; SW = 0; bits = []; petals = []; gulls = []; shake = 0; idle = 0; byKey = false;
    drop = { x: W / 2, y: H * 1.2, vx: 0, vy: 0, s: 1, on: false, held: false }; phase = done ? 'done' : 'intro'; shown = '-'; helper(!done); shy(true); $('plain').textContent = ''; say(''); if (done) tell(); mix();
  }
  function begin() { if (!P.state) return; var s = P.step(); reset(!P.isRecipient && s !== 'send'); }
  function tell() { $('plain').textContent = (TO ? 'For ' + TO + '. ' : '') + 'The sky says: ' + MSG + (FROM ? '. From ' + FROM : ''); }

  function dab(x, y, vx, vy, k, r, l, gr) { var q = FLECK[k]; bits.push({ x: x, y: y, vx: vx, vy: vy, c: q[Math.random() * q.length | 0], r: r, l: l, m: l, gr: gr, a: rnd(0, TAU), w: rnd(-5, 5) }); }
  function burst(x, y, k) {
    var i = toImg(x, y), n = RM ? 0 : k === 4 ? 200 : 130; O[k] = [i[0], i[1], .001, 0]; woken++; shake = RM ? 0 : 1; drop.on = false; mix(); if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
    for (var q = 0; q < n; q++) { var a = rnd(0, TAU), v = Math.pow(Math.random(), 1.7) * (k === 4 ? 1150 : 820) + 60; dab(x, y, Math.cos(a) * v, Math.sin(a) * v - 160, k, rnd(3, 11) * (Math.random() < .12 ? 1.9 : 1), rnd(.5, 1.25), 620); }
    if (k === 4) { phase = 'sky'; tP = 0; say(''); helper(false); shy(true); if (!RM && !F) { camT = [.5, .5, 1.14]; setTimeout(function () { if (phase === 'sky' || phase === 'end') camT = [.5, .5, 1]; }, 900); } }
    else { phase = 'wake'; tP = 0; if (trying) helper(false); if (!RM && !F) camT = fit([.5 + (i[0] - .5) * .55, .5 + (i[1] - .5) * .30, wide ? 1.12 : 1.26]); }
  }

  /* ---------- Hands ---------- */
  var id = null, px = 0, py = 0, trail = 0;
  function local(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  cv.addEventListener('pointerdown', function (e) {
    hear(); byKey = false; if (id !== null || !drop.on || drop.go) return; id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {}
    var p = local(e); px = p[0]; py = p[1]; drop.held = true; drop.moved = 0; drop.fast = [0, 0]; idle = 0; shy(true); cv.classList.add('is-held');
  });
  cv.addEventListener('pointermove', function (e) {
    var p = local(e); if (e.pointerType === 'mouse') parT = [p[0] / W - .5, p[1] / H - .5]; if (e.pointerId !== id) { if (e.pointerType === 'mouse') wind = Math.max(-1, Math.min(1, wind + e.movementX / 500)); return; }
    var dx = p[0] - px, dy = p[1] - py, d = Math.hypot(dx, dy); px = p[0]; py = p[1]; drop.moved += d; wind = Math.max(-1, Math.min(1, wind + dx / 260)); drop.fast = [drop.fast[0] * .6 + dx * 24, drop.fast[1] * .6 + dy * 24]; drop.stamp = performance.now();
    if ((trail += d) > 24 && !RM) { trail = 0; dab(drop.x, drop.y + 16, rnd(-20, 20), rnd(20, 70), Math.random() * 5 | 0, rnd(2, 4), .7, 500); }
  });
  function letGo(e) {
    if (e.pointerId !== id) return; id = null; drop.held = false; cv.classList.remove('is-held'); var x = drop.x, y = drop.y, tap = drop.moved < 10, h = home(); if (tap) { x = px; y = py; }
    else if (performance.now() - drop.stamp < 90 && Math.hypot(drop.fast[0], drop.fast[1]) > 420) { x += drop.fast[0] * .16; y += drop.fast[1] * .16; } /* a flick carries on */
    if (Math.hypot(x - h.x, y - h.y) < (tap ? Math.min(44, H * .07) : 60) && drop.moved < 90) { if (!RM) drop.vy = -420; return; } /* poked, not dropped: it hops */ fly(Math.max(12, Math.min(W - 12, x)), Math.max(12, Math.min(H - 12, y)));
  }
  cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', function (e) { if (e.pointerId === id) { id = null; drop.held = false; cv.classList.remove('is-held'); } });
  /* Wherever it lands wakes the nearest part that is still asleep; the sky waits for the end. */
  function fly(x, y) {
    if (!drop.on || drop.go) return; var k; if (woken >= 4) { k = 4; if (y > H * .42) y = H * .26; var i = toImg(x, y); x = toScr(Math.max(.06, Math.min(.94, i[0])), 0)[0]; }
    else {
      var at = toImg(x, y), out = at[0] < .01 || at[0] > .99; k = partAt(at[0], at[1]);
      if (k === 4 || O[k][2] > 0 || out) { var b = 9, nx = x, ny = y; for (var j = 0; j < 288; j += 5) for (var q = 0; q < 192; q += 5) { var u = q / 192, v = j / 288, m = partAt(u, v); if (m === 4 || O[m][2] > 0) continue; var s = toScr(u, v); if (s[0] < 26 || s[0] > W - 26 || s[1] > H * .92) continue; var d = Math.hypot((u - at[0]) * IA, v - at[1]); if (d < b) { b = d; k = m; nx = s[0]; ny = s[1]; } } if (b === 9) { k = [0, 1, 2, 3].filter(function (z) { return !O[z][2]; })[0]; var c = toScr(SPOT[k][0], SPOT[k][1]); nx = c[0]; ny = c[1]; } x = nx; y = ny; }
    }
    var far = Math.hypot(x - drop.x, y - drop.y); if (far > 60) play('throw', .5); drop.go = { x0: drop.x, y0: drop.y, x: x, y: y, k: k, t: 0, d: far < 24 ? .06 : .36 }; land(k, drop.go.d - .06); idle = 0; shy(true);
  }
  var SPOT = [[.24, .57], [.74, .62], [.34, .78], [.53, .70], [.5, .2]];
  function nextSpot() { var k = woken >= 4 ? 4 : [0, 1, 2, 3].filter(function (i) { return !O[i][2]; })[0], s = toScr(SPOT[k][0], SPOT[k][1]); return [Math.max(40, Math.min(W - 40, s[0])), s[1]]; }
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; hear(); if (!drop.on) return; var s = nextSpot(); fly(s[0], s[1]); });

  /* ---------- Sound: the tune starts behind a wall, and each color opens it ---------- */
  var AC = null, BUF = {}, LP, BUS = {}, LOOPS = { music: 1, pencil: 1, coast: 1 }, FILES = ['burst', 'throw', 'tree', 'sea', 'town', 'hill', 'sky', 'music', 'pencil', 'coast'];
  /* The short sounds come early, so the first splash is heard on time. Nothing plays before a touch. */
  var RAW = {}; function raw(n) { return RAW[n] || (RAW[n] = fetch('sound/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })); }
  function early() { var con = navigator.connection || {}, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = OC && new OC(1, 1, 44100); if (off && P.isRecipient && !con.saveData) FILES.forEach(function (n) { if (!LOOPS[n]) ready1(n, off).catch(function () {}); }); }
  function ready1(n, ac) { return BUF[n] ? Promise.resolve(BUF[n]) : raw(n).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b.slice(0), ok, no); }); }).then(function (b) { return BUF[n] = BUF[n] || b; }); }
  function hear() {
    if (!rec()) return; var ac = P.audio(); if (!ac || AC) return; AC = ac; LP = ac.createBiquadFilter(); LP.type = 'lowpass'; LP.frequency.value = 260; LP.Q.value = .4;
    Object.keys(LOOPS).forEach(function (n) { var b = BUS[n] = ac.createGain(); b.gain.value = 0; b.connect(ac.destination); }); LP.connect(BUS.music); mix();
    FILES.forEach(function (n) { ready1(n, ac).then(function (b) { if (!LOOPS[n]) return; var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .15; s.loopEnd = b.duration - .15; s.connect(n === 'music' ? LP : BUS[n]); s.start(0, .15); }).catch(function () {}); });
  }
  function play(n, v, rate, wait) { var ac = BUF[n] && rec() && P.audio(); if (!ac) return; var s = ac.createBufferSource(), k = ac.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; k.gain.value = v; s.connect(k); k.connect(ac.destination); s.start(ac.currentTime + (wait || 0)); }
  /* Started while the drop is in the air, so the loudest moment falls on the splash. */
  function land(k, wait) { play('burst', .62, .9 + k * .07, wait); play(['tree', 'sea', 'town', 'hill', 'sky'][k], k === 4 ? .8 : .6, 1, wait + .05); }
  function mix() { if (!AC) return; if (!rec()) { Object.keys(BUS).forEach(function (n) { BUS[n].gain.setTargetAtTime(0, AC.currentTime, .12); }); return; } var t = AC.currentTime, w = Math.min(5, woken); LP.frequency.setTargetAtTime([260, 520, 1100, 2400, 4800, 19000][w], t, .5); BUS.music.gain.setTargetAtTime([.10, .16, .22, .28, .34, .5][w], t, .6); BUS.pencil.gain.setTargetAtTime([.32, .22, .14, .08, .04, 0][w], t, .5); BUS.coast.gain.setTargetAtTime(O[1] && O[1][2] > 0 ? .26 : .02, t, .8); }
  document.addEventListener('visibilitychange', function () { if (!AC || P.quiet) return; if (document.hidden) AC.suspend(); else AC.resume(); });

  /* ---------- Drawing on top: flecks, petals, gulls, the arrow and the drop ---------- */
  function drawDrop(t) {
    if (!BALL) makeDrop(); var R = Math.min(34, W * .085, H * .07) * drop.s, v = Math.hypot(drop.vx, drop.vy), st = Math.min(.36, v / 2600), lean = drop.lean = (drop.lean || 0) + ((v > 90 ? Math.atan2(drop.vy, drop.vx) - Math.PI / 2 : Math.sin(t * 1.7) * .07) - (drop.lean || 0)) * .2, pu = RM ? 0 : Math.sin(t * 2.6) * .03, w = R * 2.16 * (1 - st * .5 + pu), h = R * 2.16 * 1.3 * (1 + st - pu);
    if (v > 90 && Math.abs(lean) > Math.PI) drop.lean = lean % Math.PI;
    g.save(); g.translate(drop.x, drop.y); var q = g.createRadialGradient(R * .3, R * 1.18, 1, R * .3, R * 1.18, R * 1.1); q.addColorStop(0, 'rgba(38,24,40,.42)'); q.addColorStop(1, 'rgba(38,24,40,0)'); g.save(); g.translate(0, R * .85); g.scale(1, .28); g.translate(0, -R * .85 + R * 1.2); g.fillStyle = q; g.fillRect(-R * 1.4, -R * .6, R * 3.4, R * 3); g.restore();
    var f = RM ? 0 : t * .9 % BALL.length, i = f | 0; g.rotate(lean); g.drawImage(BALL[i], -w / 2, -h * .605, w, h); g.globalAlpha = ez(f - i); g.drawImage(BALL[(i + 1) % BALL.length], -w / 2, -h * .605, w, h); g.restore();
  }
  /* An arrow in red pencil, from the drop to a place that is still gray. */
  function arrow(t) {
    var a = cl((tP - .9) * 1.4) * (drop.held || drop.go ? 0 : 1); if (a <= 0) return; var s = nextSpot(), R = Math.min(34, W * .085, H * .07), side = s[0] < drop.x ? -1 : 1, x0 = drop.x + side * R * 1.35, y0 = drop.y - R * .9, dx = s[0] - x0, dy = s[1] - y0, L = Math.hypot(dx, dy); if (L < 46) return;
    var k = Math.min(1, Math.max(.62, 170 / L)), x1 = x0 + dx * k, y1 = y0 + dy * k, bx = x0 + dx * k * .5 + side * Math.min(60, L * .30), by = y0 + dy * k * .5 + Math.abs(dx) * .1, m = RM ? 1 : ez((t * .5 % 1.6) / .7), out = RM ? 1 : cl((1.6 - t * .5 % 1.6) / .25), at = function (u) { return [(1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * bx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * by + u * u * y1]; };
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = a * out;
    [['#fffaf0', 9, .55], ['#c8341f', 4.6, .95], ['#e8604a', 1.6, .9]].forEach(function (c, n) {
      g.strokeStyle = c[0]; g.lineWidth = c[1]; g.globalAlpha = a * out * c[2]; g.beginPath(); for (var u = 0; u <= m + .001; u += .03) { var p = at(u); g.lineTo(p[0] + Math.sin(u * 23) * .9, p[1] + Math.cos(u * 19) * .9 - n * .4); } g.stroke(); if (m < .96) return;
      var e = at(1), q = at(.84), an = Math.atan2(e[1] - q[1], e[0] - q[0]); g.beginPath(); g.moveTo(e[0] - Math.cos(an - .55) * 20, e[1] - Math.sin(an - .55) * 20); g.lineTo(e[0], e[1]); g.lineTo(e[0] - Math.cos(an + .6) * 19, e[1] - Math.sin(an + .6) * 19); g.stroke();
    }); g.restore();
  }
  function drawPetals(t, dt) {
    if (!(O[0][3] > .8) || RM) return; var set = FLECK[0]; while (petals.length < 26) petals.push({ x: rnd(-.05, .55), y: rnd(.30, .62), z: rnd(.6, 1.5), a: rnd(0, 6), p: rnd(0, 6), l: rnd(0, 1), c: set[Math.random() * set.length | 0].rgb });
    petals.forEach(function (p) {
      p.l = Math.min(1, p.l + dt); p.x += (.022 + Math.sin(t * .9 + p.p) * .018 + wind * .42) * dt * p.z; p.y += (.045 + Math.sin(t * 1.7 + p.p) * .018 - Math.abs(wind) * .10) * dt * p.z; if (p.y > 1.02 || p.x > 1.1 || p.x < -.15) { p.y = rnd(.36, .5); p.x = rnd(-.05, .5); p.l = 0; }
      var s = toScr(p.x, p.y), r = H * .0056 * p.z; g.save(); g.globalAlpha = p.l * .95; g.translate(s[0], s[1]); g.rotate(p.a + t * p.z); g.scale(1, .45 + .4 * Math.sin(t * 2.4 * p.z + p.p)); g.fillStyle = 'rgb(' + p.c + ')'; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * 1.1, -r, r, r * .8, 0, r); g.bezierCurveTo(-r, r * .8, -r * 1.1, -r, 0, -r); g.fill(); g.globalAlpha *= .28; g.fillStyle = '#fff4e6'; g.beginPath(); g.ellipse(-r * .22, -r * .1, r * .26, r * .6, .3, 0, 7); g.fill(); g.restore();
    });
  }
  /* The sea lets the gulls loose: pencil birds on a pencil sky, painted ones later. */
  function drawGulls(t, dt) {
    if (!(O[1][3] > .7) || RM) return; if (!gulls.length) for (var i = 0; i < 5; i++) gulls.push({ x: .78 + i * .035, y: .555 - (i % 2) * .018, v: rnd(.018, .030), p: rnd(0, 6), s: rnd(.7, 1.15), u: rnd(.10, .30) });
    var lit = O[4][2] > .5; gulls.forEach(function (b) { b.x -= b.v * dt * (1 + 2.5 * Math.exp(-O[1][3])); b.y += (.44 + Math.sin(t * .23 + b.p) * .035 - b.y) * dt * b.u; if (b.x < -.1) { b.x = 1.1; } var s = toScr(b.x, b.y), r = H * .0098 * b.s, f = Math.sin(t * 5.2 + b.p) * (.5 + .5 * Math.sin(t * .6 + b.p)); g.save(); g.translate(s[0], s[1]); g.rotate(-.06); g.lineCap = 'round'; g.strokeStyle = lit ? '#fff8ea' : '#4a4644'; g.lineWidth = Math.max(1.1, r * .22); g.beginPath(); g.moveTo(-r * 1.25, -r * (.25 + f * .5)); g.quadraticCurveTo(-r * .55, -r * (.55 + f * .4), 0, 0); g.quadraticCurveTo(r * .55, -r * (.55 + f * .4), r * 1.25, -r * (.25 + f * .5)); g.stroke(); g.restore(); });
  }
  function moveBits(dt) { bits = bits.filter(function (b) { return (b.l -= dt) > 0; }); bits.forEach(function (b) { b.vx *= 1 - dt * 1.9; b.vy = b.vy * (1 - dt * 1.4) + b.gr * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (Math.hypot(b.vx, b.vy) <= 60) b.a += b.w * dt; }); }
  function drawBits() {
    bits.forEach(function (b) {
      var v = Math.hypot(b.vx, b.vy), an = v > 60 ? Math.atan2(b.vy, b.vx) : b.a, st = 1 + Math.min(1.5, v / 520), w = b.r * 2.7 * st, h = b.r * 1.7 / Math.sqrt(st);
      g.save(); g.translate(b.x, b.y); g.rotate(an); g.globalAlpha = Math.min(1, b.l / b.m * 2.4); g.drawImage(b.c, -w / 2, -h / 2, w, h); g.restore();
    });
  }
  function born(x, y) { drop.on = true; drop.go = null; drop.x = x; drop.y = y; drop.vx = rnd(-120, 120); drop.vy = -420; drop.s = .1; idle = 0; tP = 0; helper(true); }

  /* ---------- Every frame ---------- */
  var last = performance.now(), t0 = last, slow = 0, seenN = 0, crawl = 0, skip = false;
  /* The show runs on the real clock. When frames come slowly the time since the last one is worked through in small steps, so nothing
     turns into slow motion. A page that was out of sight, or stood still for some seconds, goes on where it was. */
  var STEP = 1 / 30, AWAY = 2500, fresh = true; document.addEventListener('visibilitychange', function () { fresh = true; });
  function tick(ts) {
    requestAnimationFrame(tick); if (!P.seen || !P.state) { last = ts; return; } if (!P.isRecipient && phase === 'done' && (skip = !skip)) return;
    if (fresh) last = ts - 16; var raw = ts - last, dt = Math.max(0, raw > AWAY ? 16 : raw) / 1000, t = (ts - t0) / 1000; last = ts; fresh = !ready; size(); if (!ready) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height); return; }
    /* A slow phone gets fewer pixels, a step at a time. Six frames in a row under five a second, or under ten with the fewest pixels: the simple picture takes over. */
    crawl = raw < 200 ? 0 : crawl + 1; if (crawl > 5 && !F) { simple(); return; }
    if (rec() && raw < 200 && !F) { slow += raw; if (++seenN === 50) { if (slow / 50 > 36 && Q > .6) { Q *= .82; size(); } else if (slow / 50 > 100) { simple(); return; } slow = seenN = 0; } }
    var n = Math.max(1, Math.ceil(dt / STEP - .1)), i; for (i = 0; i < n; i++) step(dt / n, t);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); if (F) F.draw(g, O, WW, DR, wide);
    if (wide) { var pw = H * (IA * .93 - .028), ph = H * (.93 - .028); g.save(); g.beginPath(); g.rect((W - pw) / 2, (H - ph) / 2, pw, ph); g.clip(); } drawGulls(t, dt); drawPetals(t, dt); if (wide) g.restore(); drawBits(); if (drop.on) { if (phase === 'play') arrow(t); drawDrop(t); }
    if (G) G.draw({ VF: VF, A: A, wide: wide, cam: look(t), t: RM ? 4 : t, boil: RM ? 0 : 1, W: WW, DR: DR, O: O, SW: SW, glow: SKY === 'night' ? 1 : SKY === 'morning' ? .15 : .5 });
  }
  /* one small step of the show */
  function step(dt, t) {
    tP += dt; idle += dt; shake = Math.max(0, shake - dt * 2.4); wind *= Math.exp(-dt * 1.3);
    if (phase === 'intro') { DR = RM ? 1 : Math.min(1, tP / (trying ? 1.5 : 3.2)); if (tP > (trying ? .1 : .5)) say((TO ? TO + ', this' : 'This') + ' place ran out of color.'); if (tP > (trying ? 2.1 : RM ? 2.2 : 3.7)) { phase = 'play'; say('You have one drop left.\nDrag it anywhere.'); born(W / 2, H * 1.1); if (RM) shy(false); } }
    /* Trying it out: the first drop is theirs, three places wake by themselves, and the sky is theirs again. */
    if (phase === 'wake' && trying && woken < 4) { if (tP > (RM ? .25 : woken < 2 ? .8 : .46)) { var z = [0, 1, 2, 3].filter(function (i) { return !O[i][2]; })[0], v = toScr(SPOT[z][0], SPOT[z][1]); say('The rest wakes up by itself,\njust this once.'); land(z, 0); burst(v[0], v[1], z); shake *= .5; camT = [.5, .5, 1]; } }
    else if (phase === 'wake' && tP > (RM ? .3 : trying ? 1.1 : 1.55)) { phase = 'play'; camT = [.5, .5, 1]; say(LINE[woken - 1]); var k = O.findIndex(function (o) { return o[3] < 2.5 && o[2] > 0; }), s = toScr(O[Math.max(0, k)][0], O[Math.max(0, k)][1]); born(s[0], s[1]); if (RM) shy(false); }
    if (phase === 'play' && idle > 8 && !drop.held && !drop.go && $('help').classList.contains('is-shy')) shy(false);
    if (phase === 'sky') { if (tP > 1.5 || RM) WW = RM ? 1 : Math.min(1, WW + dt / 2.6); if (tP > (RM ? .6 : trying ? 4.3 : 4.9)) { phase = 'end'; tell(); if (trying) enough = setTimeout(function () { if (trying) T.done(true); }, RM ? 500 : 1100); if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } } }
    if (phase === 'end' && !RM) SW = Math.min(1, SW + dt / 1.9);
    O.forEach(function (o, k) { if (o[2] <= 0) return; o[3] += dt; var q = o[3]; o[2] = RM ? 3 : Math.min(3, .04 + .10 * (1 - Math.exp(-q * 14)) + Math.pow(Math.max(0, q - .10), 1.45) * (k === 4 ? .62 : .72)); });
    var cs = RM ? 1 : Math.min(1, dt * (phase === 'intro' ? trying ? 1.8 : .95 : phase === 'wake' ? 3 : 1.9)); for (var i = 0; i < 3; i++) cam[i] += (camT[i] - cam[i]) * cs; for (i = 0; i < 2; i++) par[i] += ((RM || F ? 0 : parT[i]) - par[i]) * Math.min(1, dt * 3);
    /* the drop follows the hand with some weight, or falls into place */
    if (drop.on) {
      if (drop.go) { var q = drop.go; q.t += dt / q.d; var u = Math.min(1, q.t), e = u * u * (3 - 2 * u), ox = drop.x, oy = drop.y; drop.x = q.x0 + (q.x - q.x0) * e; drop.y = q.y0 + (q.y - q.y0) * e - Math.sin(u * Math.PI) * (q.d > .1 ? 90 : 0); if (dt) { drop.vx = (drop.x - ox) / dt; drop.vy = (drop.y - oy) / dt; } if (u >= 1) { drop.go = null; burst(q.x, q.y, q.k); } }
      else { var hm = home(), tx = drop.held ? px : hm.x, ty = drop.held ? py - 30 : hm.y + (RM ? 0 : Math.sin(t * 1.8) * 5), kk = drop.held ? 420 : 90, c = drop.held ? 32 : 11; drop.vx += ((tx - drop.x) * kk - drop.vx * c) * dt; drop.vy += ((ty - drop.y) * kk - drop.vy * c) * dt; drop.x += drop.vx * dt; drop.y += drop.vy * dt; if (RM && !drop.held) { drop.x = tx; drop.y = ty; drop.vx = drop.vy = 0; } }
      drop.s += (1 - drop.s) * (RM ? 1 : Math.min(1, dt * 6));
    }
    moveBits(dt);
  }
  function look(t) { var s = shake * shake, z = RM ? 0 : (1 + Math.sin(t * .17)) * .006; return fit([cam[0] + s * Math.sin(t * 71) * .007 + (RM ? 0 : Math.sin(t * .23) * .004) + par[0] * .012, cam[1] + s * Math.cos(t * 83) * .007 + par[1] * .009, cam[2] * (wide || RM ? 1 : 1.012) + z + (wide && !RM ? .02 : 0)]); }

  /* ---------- Keeping the painting ---------- */
  function picture() {
    var c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 1200; c.height = 1800;
    if (F) F.whole(k, 1200, 1800); else { var o = [wide, VF, A]; wide = false; VF = [1, 1]; A = IA; words(); cv.width = 1200; cv.height = 1800; G.draw({ VF: VF, A: A, wide: false, cam: [.5, .5, 1], t: 4, boil: 0, W: 1, DR: 1, O: O.map(function () { return [.5, .5, 3, 9]; }), SW: 0, glow: .5 }); k.drawImage(cv, 0, 0); wide = o[0]; VF = o[1]; A = o[2]; size(true); }
    k.font = '600 26px "Bricolage Grotesque", sans-serif'; k.textAlign = 'center'; k.fillStyle = 'rgba(255,255,255,.72)'; k.shadowColor = 'rgba(0,0,0,.6)'; k.shadowBlur = 8; k.fillText('surprisebylink.com', 600, 1772); return c;
  }
  $('btn-save').addEventListener('click', function () {
    var b = this, say2 = function (s) { b.textContent = s; setTimeout(function () { b.textContent = 'Save the painting'; }, 2200); }, c = picture(); window.__drop.saved = [c.width, c.height];
    c.toBlob(function (x) {
      if (!x) { say2('Could not save'); return; } var f = null; try { f = new File([x], 'painting.jpg', { type: 'image/jpeg' }); } catch (e) {}
      function down() { var a = document.createElement('a'), u = URL.createObjectURL(x); a.href = u; a.download = 'painting.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); say2('Saved'); }
      if (f && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { say2('Done'); }, function (e) { if (e.name !== 'AbortError') down(); }); else down();
    }, 'image/jpeg', .92);
  });

  P = window.SurprisePlay({
    key: 'd', first: 'words', share: ['The last drop of color', 'This place ran out of color. You have one drop left.'],
    title: function (s) { return (s.to ? s.to + ', this' : 'This') + ' place ran out of color'; },
    read: function (v, r) { return { m: v('f-m'), to: v('f-to'), f: v('f-from'), c: r('sky') }; },
    normalize: function (d) { return { m: P.text(d.m, MAX.m), to: P.text(d.to, MAX.n), f: P.text(d.f, MAX.n), c: SKIES.indexOf(d.c) >= 0 ? d.c : 'sunset' }; },
    pack: function (s) { var o = { m: s.m }; ['to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'sunset') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write the words first']; },
    /* While the words are being written the finished painting is on show; the last step plays it from the start. */
    show: function (s, step) {
      if (trying) T.stop();
      var same = MSG === (s.m || 'Your words here') && FROM === s.f; MSG = s.m || 'Your words here'; TO = s.to; FROM = s.f; SKY = s.c; load(); clearTimeout(wordsLater); if (!same) { if (P.isRecipient) words(); else wordsLater = setTimeout(words, 90); }
      if (!ready) return; var done = !P.isRecipient && step !== 'send'; if (!done || phase !== 'done') reset(done); else tell();
    }
  });
  if (T) {
    document.addEventListener('try:start', function () { trying = true; hear(); if (ready) reset(false); });
    document.addEventListener('try:stop', function () { trying = false; id = null; if (ready && !P.isRecipient) begin(); mix(); });
  }
  P.start(); if (ready) begin(); if (document.fonts) document.fonts.ready.then(function () { words(); }); requestAnimationFrame(tick);
  window.__drop = { get phase() { return phase; }, get woken() { return woken; }, get can() { return drop.on && !drop.go && drop.s > .9; }, get ready() { return ready; }, get fine() { return fine; }, get flat() { return !!F; }, get drop() { return [drop.x, drop.y]; }, get px() { return [cv.width, cv.height, Q]; }, get sky() { return F ? SKY : got; }, get sounds() { return Object.keys(BUF).sort().join(); }, get audio() { return AC && AC.state; }, at: toScr, part: partAt, spot: nextSpot, get awake() { return O.map(function (o) { return o[2] > 0 ? 1 : 0; }).join(''); } };
})();
