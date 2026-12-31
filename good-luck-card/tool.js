/* The pond, painted: washes, koi, pads and wet lettering, then water and paper over the lot.
   window.KoiGL(canvas) gives null when the browser cannot do it; koi-flat.js steps in then. */
window.KoiGL = function (cv) {
  'use strict';
  var gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) return null;
  var half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')), dead = false, SEG = 22;

  function mk(v, f) {
    var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp sampler2D;' + x[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.bindAttribLocation(p, 2, 'c'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (var i = 0; i < n; i++) { var q = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[q] = gl.getUniformLocation(p, q); } return { p: p, u: u };
  }
  var UP = 'in vec2 a;out vec2 u;void main(){u=a;gl_Position=vec4(a*2.-1.,0,1);}', DOWN = 'in vec2 a;out vec2 u;void main(){u=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,0,1);}';
  var NOISE, BG, FISH, SPR, WORD, FLOW, INK, POST;
  try {
    /* One tile of noise for everything: r soft clouds, g paper tooth, b a web of light, a more clouds. */
    NOISE = mk(UP, 'in vec2 u;out vec4 o;float h(vec2 p,float k){p=mod(p,k);return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p,float k){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,k),h(i+vec2(1,0),k),f.x),mix(h(i+vec2(0,1),k),h(i+vec2(1,1),k),f.x),f.y);}float fb(vec2 p,float k){float s=0.,a=.5;for(int i=0;i<6;i++){s+=ns(p*k,k)*a;p+=.37;k*=2.;a*=.5;}return s;}' +
      'void main(){float w=fb(u,4.),w2=fb(u+.5,4.);vec2 q=u*9.+vec2(w,w2)*2.2,i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+.15+.7*vec2(h(i+g,9.),h(i+g+37.,9.))-f;float d=length(r);if(d<a){b=a;a=d;}else b=min(b,d);}float t=ns(u*128.,128.)*.5+ns(u*256.,256.)*.3+ns(u*64.,64.)*.2;o=vec4(smoothstep(.22,.78,w),t,exp(-(b-a)*6.5),smoothstep(.22,.78,fb(u+.21,8.)));}');
    /* The washes. M: cover and turn, G: which light. */
    BG = mk(DOWN, 'in vec2 u;out vec4 o;uniform sampler2D X,N;uniform vec2 S,K;uniform float R;uniform int G;void main(){vec2 q=(u-.5)*K+.5;if(R>.5)q=vec2(q.y,1.-q.x);vec3 c=texture(X,q).rgb;float L=dot(c,vec3(.3,.59,.11)),d=clamp(1.-L,0.,1.),h=clamp((c.g-c.b)*5.+.5,0.,1.);vec4 n=texture(N,u*S/760.);' +
      'if(G==0){c=pow(c,vec3(1.62,1.34,1.40));c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.02,1.,.94),.14);c*=mix(vec3(1.),vec3(.80,.93,.95),smoothstep(.30,.95,length((u-vec2(.5,.46))*vec2(1.05,1.15))));}' +
      'else if(G==1){float k=smoothstep(.0,.56,d+(n.r-.5)*.10+.20*smoothstep(.12,.80,length((u-vec2(.5,.44))*vec2(1.,1.1))));vec3 a=vec3(1.,.925,.80),b=mix(vec3(.985,.66,.50),vec3(.985,.74,.50),h),e=mix(vec3(.50,.27,.52),vec3(.80,.33,.42),h);c=mix(mix(a,b,smoothstep(0.,.42,k)),e,smoothstep(.34,1.,k));}' +
      'else{float k=smoothstep(.02,.60,d+(n.r-.5)*.10);vec3 a=vec3(.150,.255,.440),b=vec3(.075,.150,.330),e=mix(vec3(.030,.045,.150),vec3(.020,.100,.150),h);c=mix(mix(a,b,smoothstep(0.,.45,k)),e,smoothstep(.35,1.,k));c+=vec3(.05,.08,.12)*smoothstep(.62,.0,length((u-vec2(.62,.30))*vec2(1.2,1.)));}o=vec4(c,1.);}');
    /* A koi is a strip along its spine: side fins fold back with speed, the tail opens and closes, light falls on the round of the back. */
    FISH = mk('in vec4 a;in vec4 b;in vec4 c;uniform vec2 S;uniform vec3 O;out vec2 q,fn,nr;flat out float k;out float dz,al;void main(){q=a.zw;k=b.x;dz=b.y;fn=b.zw;nr=c.xy;al=c.z;vec2 p=a.xy+O.z*(vec2(3.,5.)+O.xy*(1.-dz));gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}',
      'in vec2 q,fn,nr;flat in float k;in float dz,al;out vec4 o;uniform sampler2D X;uniform vec4 M;uniform vec3 W,H;void main(){float s=q.y-.5,a=abs(s),f=s<0.?fn.x:fn.y,z=smoothstep(.50,.58,q.x)*smoothstep(.86,.78,q.x),b=max(0.,a-.235),ox=b*(1.05-f)*1.1*z;a=mix(a,.235+b/f,z*step(.235,a));a=mix(a,a/(.70+.32*f),smoothstep(.30,.12,q.x));if(a>.495)discard;float y=.5+sign(s)*a,bd=clamp(s/.215,-1.,1.);vec2 uv=vec2(min(q.x+ox,.999),(.012+y*.976+k)/6.);' +
      'if(M.y>.5){float g=textureLod(X,uv,max(0.,M.w+3.)).a*M.x*(1.-dz*.45)*al;o=vec4(H*g,g);return;}vec4 t=textureLod(X,uv,max(0.,M.w-.25+dz*1.3));float lit=dot(nr*bd,vec2(-.55,-.83)),body=smoothstep(.98,.75,abs(s)/.235);vec3 c=t.rgb*(1.+.20*lit*body)+t.a*vec3(1.,.97,.9)*pow(max(0.,1.-abs(bd+.34*sign(nr.y)*-1.)*2.6),2.)*.13*body*step(.34,q.x);c=mix(c,W*t.a,dz*.50);o=vec4(c,t.a)*al*(1.-dz*.10);}');
    SPR = mk('in vec2 a;uniform vec2 S;uniform vec4 R;uniform vec2 K;out vec2 q;void main(){q=a;vec2 p=(a-.5)*K;p=vec2(p.x*R.w-p.y*R.z,p.x*R.z+p.y*R.w)+R.xy;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}', 'in vec2 q;out vec4 o;uniform sampler2D X;uniform vec4 M;uniform vec3 C,H;void main(){vec4 t=texture(X,q,M.y);o=M.w>.5?vec4(H*t.a*M.x,t.a*M.x):vec4(t.rgb*C,t.a)*M.x;}');
    /* Lettering: loose and wet behind the fish, crisp once it has dried, darkest where the pigment settled at the edge.
       r the letters, g the same gone soft, b which line. In the dark the letters are bare paper instead. */
    WORD = mk(DOWN, 'in vec2 u;out vec4 o;uniform sampler2D X,N,V;uniform vec2 S;uniform float A[6];uniform float F,L,Y;uniform int G;void main(){vec2 p=u*S;vec4 fl=texture(V,vec2(u.x,1.-u.y));vec4 n=texture(N,p/310.),m=texture(N,p/96.+.3),g=texture(N,p/300.+.7);vec2 mv=fl.zw*.036/(.036+length(fl.zw));vec2 q=u-mv*vec2(S.y/S.x,1.)+(n.ra-.5)*F*.030/S;vec4 t=texture(X,q);int li=int(floor(t.b*6.));float d=(A[li]-p.x)/F;' +
      'float gate=smoothstep(0.,.42,d+(m.r-.5)*.75),dry=smoothstep(.25,2.7,d+(n.a-.5)*.5);float loose=smoothstep(.05,.62,t.g+(m.r-.5)*.34)*.62,crisp=smoothstep(.22,.70,t.r+(m.a-.5)*.14);float edge=crisp*(1.-smoothstep(.42,.90,t.g)),stain=smoothstep(.10,.60,t.g)*(1.-crisp)*smoothstep(.50,.86,n.r)*.20;float bloom=smoothstep(.52,.80,n.a);' +
      'float den=mix(loose,crisp*(.90+.55*edge-.36*bloom+.34*smoothstep(.55,.95,m.r))+stain,dry)*gate*(.80+.42*g.g)*L;float sg=li==5?1.:0.;if(G==2){float al=clamp(mix(loose*.8,crisp*(.93+.07*edge),dry)*gate*(.93+.12*(g.g-.5))*L,0.,1.);vec3 c=mix(vec3(1.,.955,.86),vec3(1.,.80,.50),max(sg,bloom*.55));o=vec4(c*al,al);return;}' +
      'vec3 ink=G==1?mix(vec3(.17,.05,.24),vec3(.52,.05,.13),smoothstep(.46,.72,n.r)*.85):mix(vec3(.035,.115,.30),vec3(.010,.23,.30),smoothstep(.40,.70,n.r));ink=mix(ink,vec3(.70,.075,.035),sg);o=vec4(pow(ink,vec3(max(den,0.)*Y)),1.);}');
    /* The water remembers a push: rg how fast it moves, ba how far things have been carried. It settles by itself. */
    FLOW = mk(UP, 'in vec2 u;out vec4 o;uniform sampler2D X,N;uniform vec2 S;uniform float DT;uniform vec4 D[14];uniform vec4 C[14];void main(){vec2 as=vec2(S.y/S.x,-1.),p=vec2(u.x,1.-u.y)*S/S.y;vec4 c=texture(X,u);vec4 b=texture(X,u-c.xy*as*DT);vec2 e=1./vec2(textureSize(X,0));vec4 s=(texture(X,u+vec2(e.x,0.))+texture(X,u-vec2(e.x,0.))+texture(X,u+vec2(0.,e.y))+texture(X,u-vec2(0.,e.y)))*.25;vec2 v=mix(b.xy,s.xy,.12)*exp(-DT*2.1),d=mix(b.zw,s.zw,.05);for(int i=0;i<14;i++){vec2 r=p-D[i].xy;float g=exp(-dot(r,r)/(D[i].z*D[i].z));v+=(C[i].xy+vec2(-r.y,r.x)/D[i].z*C[i].z+r/D[i].z*C[i].w)*g*D[i].w;}v=clamp(v,-1.4,1.4);d=(d+v*DT)*exp(-DT*1.7);o=vec4(v,clamp(d,-.35,.35));}');
    INK = mk(UP, 'in vec2 u;out vec4 o;uniform sampler2D X,N,V;uniform vec2 S;uniform float DT,K;uniform vec4 D[14];uniform vec4 C[14];void main(){vec2 p=vec2(u.x,1.-u.y)*S/S.y,as=vec2(S.y/S.x,-1.);vec4 n=texture(N,p*1.7);vec2 v=texture(V,u).xy*DT+(n.ra-.5)*.0010;vec2 q=u-v*as,e=1.5/vec2(textureSize(X,0));vec4 c=texture(X,q),b=(texture(X,q+vec2(e.x,0.))+texture(X,q-vec2(e.x,0.))+texture(X,q+vec2(0.,e.y))+texture(X,q-vec2(0.,e.y)))*.25;c=mix(c,b,.16)*exp(-DT*K);c*=max(0.,c.a-.0007)/max(c.a,.0007);for(int i=0;i<14;i++){float d=length(p-D[i].xy)/D[i].z;d*=.62+.76*texture(N,p*4.+float(i)*.17).r;float a=smoothstep(1.,.15,d)*D[i].w;c+=vec4(C[i].rgb,1.)*a*(1.-c.a);}o=c;}');
    POST = mk(UP, 'in vec2 u;out vec4 o;uniform sampler2D X,I,N,V;uniform vec2 S;uniform float T,Z,RV,E,PX;uniform int G;uniform vec4 P[8];void main(){vec2 px=vec2(u.x,1.-u.y)*S,v=(u-.5)/Z+.5,p=vec2(v.x,1.-v.y)*S/S.y,as=vec2(S.y/S.x,-1.);vec2 s=vec2(0.);float cr=0.;for(int i=0;i<8;i++){vec2 d=p-P[i].xy;float l=length(d),t=P[i].z,w=l-t*.20,a=P[i].w*exp(-abs(w)*24.)*exp(-t*1.25),y=sin(w*105.);s+=d/max(l,.001)*y*a;cr+=y*a;}cr=clamp(cr,-.6,.6);float wat=texture(X,v).a;vec4 fl=texture(V,v),n=texture(N,p*.9+vec2(T*.010,-T*.008));vec2 q=v+((n.ra-.5)*.0060+s*.0085)*as*wat;vec3 c=texture(X,q).rgb;' +
      'vec4 k=texture(I,q);vec2 e=2.2/vec2(textureSize(I,0));float ed=abs(texture(I,q+vec2(e.x,0.)).a-texture(I,q-vec2(e.x,0.)).a)+abs(texture(I,q+vec2(0.,e.y)).a-texture(I,q-vec2(0.,e.y)).a);vec4 g=texture(N,px/230.);vec3 pig=k.rgb/max(k.a,.002);float den=max(0.,k.a*(.55+.85*g.g)+ed*.55)*wat;if(G==2)c=mix(c,pig*1.15+.06,min(.62,den*.75));else c*=pow(max(pig,.02),vec3(min(den,1.1)*.95));' +
      'float a1=texture(N,p*.62+vec2(T*.011,T*.007)+fl.zw).b,a2=texture(N,p*.80+vec2(-T*.009,T*.012)+.43+fl.zw).b,ca=pow(min(a1,a2),1.35)*smoothstep(.15,.85,texture(N,p*.35+T*.006).r);vec3 li=G==2?vec3(.55,.75,1.):G==1?vec3(1.,.93,.80):vec3(1.,.985,.90);c+=li*ca*(G==2?.17:.26)*wat;float sk=smoothstep(.55,.95,texture(N,p*.20+vec2(T*.0035,.2)).a)*wat;c=mix(c,G==2?vec3(.30,.42,.66):vec3(1.,.995,.98),sk*(G==2?.12:.20));c+=li*max(0.,cr)*.20*wat;c-=(G==2?vec3(.03,.04,.06):vec3(.11,.05,.03))*max(0.,-cr)*wat;' +
      /* paper: a little relief, and a border the brush never quite reached */
      'float g2=texture(N,(px+vec2(1.1,1.4)*PX)/230.).g;vec3 pa=vec3(.985,.975,.95);c*=.975+.05*g.g;float em=1.+(g.g-g2)*.17;vec4 z=texture(N,px/420.+.1),z2=texture(N,px/74.);float ds=min(min(px.x,S.x-px.x),min(px.y,S.y-px.y))-E*(.55+.95*z.a+.30*(z2.r-.5)),m=smoothstep(-.6,1.4,ds);c*=1.-.24*exp(-max(ds,0.)/3.2)*(G==2?.0:1.);' +
      'if(RV<1.){float f=RV*1.62-length((u-vec2(.5,.52))*S/S.y)*.98-n.a*.36-z2.r*.10,w=smoothstep(0.,.09,f);c*=1.-.20*exp(-max(f,0.)*26.);m*=w;}c=mix(pa,c,m)*em;o=vec4(c,1.);}');
  } catch (e) { if (window.console) console.warn('koi: ' + e.message); return null; }

  /* ---------- Buffers and pictures ---------- */
  var quad = gl.createBuffer(), dyn = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  function par(t, wrap, mip) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); return t; }
  function pic(i, mip) { var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); return par(t, gl.CLAMP_TO_EDGE, mip); }
  function fbo(w, h, f) { var t = gl.createTexture(), b = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); if (f) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); par(t, gl.CLAMP_TO_EDGE); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (f && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { gl.deleteTexture(t); gl.deleteFramebuffer(b); half = false; return fbo(w, h); } gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); return { t: t, f: b, w: w, h: h }; }
  function drop(b) { if (b) { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); } }
  function bind(n, t) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); }
  function use(p) { gl.useProgram(p.p); return p.u; }
  function box() { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); }
  function fill() { gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  var NT = gl.createTexture(), nb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, NT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 512, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, nb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, NT, 0); gl.viewport(0, 0, 512, 512); use(NOISE); box(); fill(); par(NT, gl.REPEAT, true);
  var W = 1, H = 1, A = null, I = [], V = [], TX = {}, TW = null, FW = 60, still = null;
  function wet(on) { [I, V].forEach(function (l) { l.forEach(drop); l.length = 0; }); var k = Math.min(1, 720 / Math.max(W, H)), j = Math.min(1, 220 / Math.max(W, H)); for (var i = 0; i < 2; i++) { I.push(fbo(Math.max(8, W * k | 0), Math.max(8, H * k | 0), half)); if (half) V.push(fbo(Math.max(8, W * j | 0), Math.max(8, H * j | 0), true)); } if (!still) still = fbo(1, 1); }
  var bA = new Float32Array(56), bC = new Float32Array(56);
  function feed(u, list) { for (var i = 0; i < 14; i++) { var q = list[i]; if (q) { bA.set([q[0], q[1], q[2], q[3]], i * 4); bC.set([q[4], q[5], q[6], q[7] || 0], i * 4); } else { bA.set([9, 9, .01, 0], i * 4); bC.set([0, 0, 0, 0], i * 4); } } gl.uniform4fv(u.D, bA); gl.uniform4fv(u.C, bC); }

  function sprite(u, t, x, y, k, an, m, shade, blur) { bind(0, t); gl.uniform4f(u.R, x, y, Math.sin(an), Math.cos(an)); gl.uniform2f(u.K, k, k); gl.uniform4f(u.M, m, blur || 0, shade === undefined ? 1 : shade, shade === undefined ? 0 : 1); fill(); }

  return {
    get wet() { return half; },
    stop: function () { dead = true; }, seg: SEG,
    /* koi-gold.js paints on the same canvas and borrows these */
    gold: null, kit: { gl: gl, mk: mk, use: use, box: box, fill: fill, bind: bind, pic: pic, fbo: fbo, NT: NT, UP: UP, DOWN: DOWN },
    art: function (o) { ['koi', 'crumb', 'petal', 'glow'].forEach(function (n) { TX[n] = pic(o[n], true); }); TX.pond = pic(o.pond); TX.pads = o.pads.map(function (i) { return pic(i, true); }); },
    size: function (w, h) { W = w; H = h; drop(A); A = null; if (this.gold && this.lacquer) this.gold.size(w, h); else A = fbo(cv.width, cv.height); if (!I.length || Math.abs(I[0].w / I[0].h - w / h) > .02) wet(); },
    dry: wet, words: function (c, f) { FW = f; gl.deleteTexture(TW); TW = pic(c); },
    /* s: everything about this moment, in css pixels */
    draw: function (s) {
      if (dead || !A && s.G !== 3) return; var night = s.G === 2, sh = night ? 0 : 1, shade = night ? [0, .01, .04] : s.G === 1 ? [.46, .24, .34] : [.08, .28, .36], u, i; gl.disable(gl.BLEND);
      if (V.length && s.dt) { gl.bindFramebuffer(gl.FRAMEBUFFER, V[1].f); gl.viewport(0, 0, V[1].w, V[1].h); u = use(FLOW); box(); bind(0, V[0].t); gl.uniform1i(u.X, 0); gl.uniform2f(u.S, W, H); gl.uniform1f(u.DT, s.dt); feed(u, s.push); fill(); V.reverse(); }
      var vt = V.length ? V[0].t : still.t;
      if (s.dt) { gl.bindFramebuffer(gl.FRAMEBUFFER, I[1].f); gl.viewport(0, 0, I[1].w, I[1].h); u = use(INK); box(); bind(0, I[0].t); bind(1, NT); bind(2, vt); gl.uniform1i(u.X, 0); gl.uniform1i(u.N, 1); gl.uniform1i(u.V, 2); gl.uniform2f(u.S, W, H); gl.uniform1f(u.DT, s.dt); gl.uniform1f(u.K, s.fade); feed(u, s.ink); fill(); I.reverse(); }
      if (s.G === 3) { if (this.gold) this.gold.draw(s, vt, I[0].t); return; }
      /* the washes */
      gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, A.w, A.h); u = use(BG); box(); bind(0, TX.pond); bind(1, NT); gl.uniform1i(u.X, 0); gl.uniform1i(u.N, 1); gl.uniform2f(u.S, W, H); var land = W > H, ia = land ? 1.5 : 1 / 1.5, a = W / H; gl.uniform2f(u.K, a > ia ? 1 : a / ia, a > ia ? ia / a : 1); gl.uniform1f(u.R, land ? 1 : 0); gl.uniform1i(u.G, s.G); fill();
      gl.enable(gl.BLEND);
      /* the words lie under the fish */
      if (TW && s.L > 0) { if (night) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE); u = use(WORD); box(); bind(0, TW); bind(1, NT); bind(2, vt); gl.uniform1i(u.X, 0); gl.uniform1i(u.N, 1); gl.uniform1i(u.V, 2); gl.uniform2f(u.S, W, H); gl.uniform1fv(u.A, s.at); gl.uniform1f(u.F, FW); gl.uniform1f(u.L, s.L); gl.uniform1f(u.Y, 1.0); gl.uniform1i(u.G, s.G); fill(); }
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
      u = use(FISH); gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, s.fish.subarray(0, s.nf), gl.DYNAMIC_DRAW); for (i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); } bind(0, TX.koi); gl.uniform1i(u.X, 0); gl.uniform2f(u.S, W, H); gl.uniform3f(u.W, s.deep[0], s.deep[1], s.deep[2]);
      gl.uniform3f(u.O, s.BL * .10, s.BL * .17, 1); gl.uniform3fv(u.H, shade); gl.uniform4f(u.M, night ? .42 : .25, 1, sh, s.lod); gl.drawArrays(gl.TRIANGLES, 0, s.nf / 12); gl.uniform3f(u.O, 0, 0, 0); gl.uniform4f(u.M, 0, 0, sh, s.lod); gl.drawArrays(gl.TRIANGLES, 0, s.nf / 12);
      /* what floats: crumbs, pads, petals. It also marks where the water is covered. */
      u = use(SPR); box(); gl.uniform1i(u.X, 0); gl.uniform2f(u.S, W, H); gl.uniform3f(u.C, 1, 1, 1); gl.uniform3fv(u.H, shade);
      s.food.forEach(function (p) { sprite(u, TX.crumb, p.x + 3, p.y + 5, p.k * 1.2, 0, .24 * p.a, sh); sprite(u, TX.crumb, p.x, p.y, p.k, p.v, p.a); });
      s.pads.forEach(function (p) { sprite(u, TX.pads[p.i], p.x + s.BL * .10, p.y + s.BL * .16, p.k * 1.01, p.a, night ? .5 : .30, sh, 3); }); s.petals.forEach(function (p) { sprite(u, TX.petal, p.x + 4, p.y + 6, p.k, p.a, .22 * p.o, sh, 1); });
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); if (night) gl.uniform3f(u.C, .50, .60, .84); else if (s.G === 1) gl.uniform3f(u.C, 1, .90, .86);
      s.pads.forEach(function (p) { sprite(u, TX.pads[p.i], p.x, p.y, p.k, p.a, 1, undefined, -.5); }); if (night) gl.uniform3f(u.C, .78, .78, .95); s.petals.forEach(function (p) { sprite(u, TX.petal, p.x, p.y, p.k, p.a, p.o); });
      if (s.flies.length) { gl.uniform3f(u.C, 1, 1, 1); gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE); s.flies.forEach(function (p) { sprite(u, TX.glow, p.x, p.y, p.k, 0, p.o); }); }
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); u = use(POST); box(); bind(0, A.t); bind(1, I[0].t); bind(2, NT); bind(3, vt); gl.uniform1i(u.X, 0); gl.uniform1i(u.I, 1); gl.uniform1i(u.N, 2); gl.uniform1i(u.V, 3); gl.uniform2f(u.S, W, H); gl.uniform1f(u.T, s.t); gl.uniform1f(u.Z, s.zoom); gl.uniform1f(u.RV, s.RV); gl.uniform1f(u.E, s.edge); gl.uniform1f(u.PX, W / cv.width * 1.0); gl.uniform1i(u.G, s.G); gl.uniform4fv(u.P, s.rings); fill();
    }
  };
};

/* The simple pond, for a slow line or a browser that cannot paint the big one: the same koi, drawn with plain shapes. */
window.KoiFlat = function () {
  'use strict';
  var TAU = Math.PI * 2, LOOK = { jade: { in: '#f3f8ec', mid: '#c3e4dc', out: '#4f9aa8', ink: '#123a5c', sign: '#b8321c', pad: ['#5c9a4e', '#2f6d50'], sh: 'rgba(24,74,84,.20)' }, dusk: { in: '#fff1dd', mid: '#f7c3a6', out: '#a96a94', ink: '#4d1838', sign: '#b8321c', pad: ['#86965a', '#54684f'], sh: 'rgba(96,40,66,.20)' }, night: { in: '#28456f', mid: '#152a55', out: '#080f2c', ink: '#fff3da', sign: '#ffcf85', pad: ['#2f5c5c', '#1a3a48'], sh: 'rgba(0,4,18,.42)' }, gold: { in: '#3a1a0c', mid: '#1a0b08', out: '#060304', ink: '#ffd58a', sign: '#ff9a6a', pad: ['#d9a24a', '#8a5518'], sh: 'rgba(0,0,0,.5)' } };
  var COAT = [['#f7efe6', '#d63a22'], ['#ef6a2c', '#d44a1c'], ['#2a2b38', '#d9a441'], ['#f5b52e', '#e0921c'], ['#f7efe6', '#c8321e'], ['#d7e6ea', '#9dbac6']];
  function wide(u) { return u < .06 ? .030 + u * .55 : u < .30 ? .063 + (u - .06) * .06 : Math.max(.010, .0774 - Math.pow((u - .30) / .52, 1.25) * .066); }
  function koi(g, f, dy, sh, seg) {
    var p = f.sp, L = f.L, n = seg - 1, c = COAT[f.k], i, q = [];
    /* u along the body from nose to tail, s sideways, both in body lengths */
    function at(u, s) { var i = Math.min(n - 1, u * n | 0), t = u * n - i, a = p[i], b = p[i + 1]; return [a[0] + (b[0] - a[0]) * t + (a[2] + (b[2] - a[2]) * t) * s * L + dy * .6, a[1] + (b[1] - a[1]) * t + (a[3] + (b[3] - a[3]) * t) * s * L + dy]; }
    function shape(q) { g.beginPath(); q.forEach(function (x, i) { g[i ? 'lineTo' : 'moveTo'](x[0], x[1]); }); g.closePath(); g.fill(); }
    function leaf(a, b, d, e) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], d[0], d[1]); g.quadraticCurveTo(e[0], e[1], a[0], a[1]); g.fill(); }
    g.fillStyle = sh || c[0]; g.globalAlpha = f.al * (sh ? 1 : .72); [-1, 1].forEach(function (s) { var o = s < 0 ? f.f1 : f.f2; leaf(at(.19, s * .05), at(.22, s * (.11 + .10 * o)), at(.40, s * (.075 + .08 * o)), at(.32, s * .055)); leaf(at(.78, 0), at(.90, s * .13), at(1, s * .13 * (.7 + .3 * o)), at(.93, s * .02)); leaf(at(.56, s * .03), at(.62, s * .075), at(.70, s * .065), at(.66, s * .02)); });
    g.globalAlpha = f.al; for (i = 0; i <= 24; i++) q.push(at(i / 24 * .84, -wide(i / 24 * .84))); for (i = 24; i >= 0; i--) q.push(at(i / 24 * .84, wide(i / 24 * .84))); shape(q); var h = at(.012, 0); g.beginPath(); g.arc(h[0], h[1], L * .031, 0, TAU); g.fill(); if (sh) { g.globalAlpha = 1; return; }
    g.fillStyle = c[1]; (f.k === 1 || f.k === 3 || f.k === 5 ? [[.20, .74, .4]] : [[.05, .17, .8], [.27, .46, .95], [.56, .70, .9]]).forEach(function (r) { var z = [], u; for (i = 0; i <= 10; i++) { u = r[0] + (r[1] - r[0]) * i / 10; z.push(at(u, -wide(u) * r[2] * Math.sin(i / 10 * Math.PI))); } for (i = 10; i >= 0; i--) { u = r[0] + (r[1] - r[0]) * i / 10; z.push(at(u, wide(u) * r[2] * .8 * Math.sin(i / 10 * Math.PI))); } shape(z); });
    g.fillStyle = '#1a1420'; [-1, 1].forEach(function (s) { var e = at(.055, s * .040); g.beginPath(); g.arc(e[0], e[1], Math.max(1, L * .0085), 0, TAU); g.fill(); });
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = L * .012; g.lineCap = 'round'; var a = at(.10, -.02), m = at(.30, -.026), b = at(.60, -.012); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.stroke(); g.globalAlpha = 1;
  }
  return { draw: function (g, W, H, s, o) {
    var C = LOOK[o.C], M = Math.max(W, H), q = g.createRadialGradient(W / 2, H * .46, 0, W / 2, H * .46, M * .62); q.addColorStop(0, C.in); q.addColorStop(.55, C.mid); q.addColorStop(1, C.out); g.fillStyle = q; g.fillRect(0, 0, W, H);
    /* words, uncovered line by line behind the fish */
    if (s.L > 0) o.LN.forEach(function (l) { if (l.at < l.x0) return; g.save(); g.beginPath(); g.rect(0, 0, l.at, H); g.clip(); g.globalAlpha = s.L; g.fillStyle = l.sign ? C.sign : C.ink; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = l.f + 'px ' + o.FACE; g.fillText(l.t, l.x0, l.by); g.restore(); });
    o.fish.forEach(function (f) { koi(g, f, 5 + (1 - f.z) * s.BL * .14, C.sh, o.seg); }); o.fish.forEach(function (f) { koi(g, f, 0, null, o.seg); });
    g.lineWidth = 2; o.rings.forEach(function (r) { if (r[2] > 3 || !r[3]) return; for (var i = 0; i < 2; i++) { var d = (r[2] * .2 - i * .03) * H; if (d < 1) continue; g.strokeStyle = 'rgba(255,255,255,' + .6 * r[3] * Math.exp(-r[2] * 1.2) + ')'; g.beginPath(); g.arc(r[0] * H, r[1] * H, d, 0, TAU); g.stroke(); } });
    s.food.forEach(function (p) { g.globalAlpha = p.a; g.fillStyle = '#a65c26'; g.beginPath(); g.arc(p.x, p.y, p.k * .42, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    [1, 0].forEach(function (sh) { o.pads.forEach(function (p) {
      var r = p.k * .42; g.save(); g.translate(p.x + sh * 9, p.y + sh * 14); g.rotate(p.a); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, .28, TAU - .05); g.closePath();
      if (sh) { g.fillStyle = C.sh; g.fill(); } else { var k = g.createRadialGradient(0, 0, r * .1, 0, 0, r); k.addColorStop(0, C.pad[0]); k.addColorStop(1, C.pad[1]); g.fillStyle = k; g.fill(); g.strokeStyle = 'rgba(235,250,220,.28)'; g.lineWidth = 1.5; for (var i = 1; i < 10; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(.28 + i * .6) * r * .86, Math.sin(.28 + i * .6) * r * .86); g.stroke(); } } g.restore();
    }); });
    s.petals.forEach(function (p) { g.save(); g.globalAlpha = p.o; g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = '#f7b6c4'; g.beginPath(); g.ellipse(0, 0, p.k * .42, p.k * .22, 0, 0, TAU); g.fill(); g.restore(); }); g.globalAlpha = 1;
  } };
};

/* Koi that write. Feed them, stir the water, and they swim your words into it.
   koi-gl.js paints the pond, koi-flat.js is the simple stand-in. The words come from the link after "#d=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, MAX = { m: 40, n: 18 }, WATER = ['jade', 'dusk', 'night', 'gold'], TAU = Math.PI * 2;
  var cv = $('art'), fx = $('fx'), g = fx.getContext('2d'), stage = $('stage'), P, G = null, F2 = null, RM = window.Motion.reduce;
  var MSG = '', TO = '', FROM = '', C = 'jade', W = 0, H = 0, D = 1, Q = 1, BL = 100, U = 1, land = false, T = window.SurpriseTry, trying = false;
  /* The pond is played, not only shown: they opened the link, the maker tries it first, or the maker is at the last step. */
  function live() { return P.isRecipient || trying || P.step() === 'send'; }
  /* On the maker's side a button or the panel at the end lies on the water: the words keep above it. */
  function foot() { if (!P || P.isRecipient || !T) return 0; var under = innerWidth > 900 ? Math.max(0, H - innerHeight + 74) : 0; return under + (trying ? W >= 640 || land ? 104 : 178 : 120); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function cl(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function wrap(a) { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; }

  /* On a data saver the clips further down stay off; their pictures still show. Runs before studio.js looks for them. */
  if (navigator.connection && navigator.connection.saveData) Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) { v.removeAttribute('data-src'); });

  /* ---------- Size ---------- */
  function size(force) {
    var w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2.5) * Q; if (!w || !h) return;
    d = Math.min(d, Math.sqrt(3.2e6 / (w * h))); if (!force && w === W && h === H && d === D) return;
    var turned = W && (w !== W || h !== H), ow = W, oh = H; W = w; H = h; D = d; land = W > H; BL = land ? Math.min(W * .16, H * (H < 480 ? .27 : .20)) : Math.min(W * .34, H * .19); U = BL / 110;
    if (G) { G.lacquer = isGold(); cv.width = Math.round(W * D); cv.height = Math.round(H * D); G.size(W, H); } else { fx.width = Math.round(W * D); fx.height = Math.round(H * D); }
    if (turned && fish.length) { fish.forEach(function (f) { var s = f.s0 * BL; f.x *= W / ow; f.y *= H / oh; f.L = s; put(f, f.x, f.y, f.d); }); food = []; petals.forEach(function (p) { p.x *= W / ow; p.y *= H / oh; }); LN.forEach(function (l) { l.old = l.at; }); }
    words();
  }

  /* ---------- The words: as large as they can be, in as many lines as it takes ---------- */
  var FACE = '"Koi Brush", "Segoe Script", "Snell Roundhand", "Comic Sans MS", cursive', LN = [], BOX = null, FS = 60, wordsLater = 0;
  function plain(s) { return s.replace(/[\u2018\u201a]/g, '\u2019').replace(/[\u201c\u201d\u201e]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...'); }
  function fitWords(k, w, h, tail) {
    k.font = '100px ' + FACE; var M = function (s) { return k.measureText(s).width; }, T = [];
    plain(MSG || '').split(' ').forEach(function (s) { if (M(s) < 800) { T.push(s); return; } var c = ''; Array.from(s).forEach(function (ch) { if (c && M(c + ch) > 620) { T.push(c); c = ''; } c += ch; }); if (c) T.push(c); });
    var n = T.length, best = null, C2 = {}, wd = function (i, j) { var q = i * 99 + j; return C2[q] || (C2[q] = M(T.slice(i, j).join(' '))); };
    for (var L = 1; L <= Math.min(5, n); L++) {
      /* the split into L lines whose longest line is shortest */
      var cost = [[0]], from = [[0]]; for (var l = 1; l <= L; l++) { cost[l] = []; from[l] = []; for (var j = l; j <= n; j++) { var b = 1e9, at = 0; for (var i = l - 1; i < j; i++) { var c = cost[l - 1][i]; if (c === undefined) continue; c = Math.max(c, wd(i, j)); if (c < b) { b = c; at = i; } } cost[l][j] = b; from[l][j] = at; } }
      var f = Math.min(w / cost[L][n] * 100, land ? H * .24 : W * .30), out = [], e = n, tl = .06 + tail; for (l = L; l > 0; l--) { out.unshift(T.slice(from[l][e], e).join(' ')); e = from[l][e]; } out.forEach(function (x) { tl += gap(x); }); f = Math.min(f, h / tl); if (!best || f > best.f * 1.03) best = { f: f, L: out };
    }
    return best || { f: 60, L: [''] };
  }
  /* a line with tails under it needs more room below */
  function gap(l) { return /[gjpqyfQ,;]/.test(l) ? 1.18 : 1.0; }
  var wordsDue = false;
  function words() {
    wordsDue = false;
    if (!W) return; if (isGold() && G) { if (G.gold) goldWords(); return; } var s = Math.min(Math.max(D, 1), 2048 / Math.max(W, H)), w = Math.round(W * s), h = Math.round(H * s), c = document.createElement('canvas'), k = c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h;
    var rec = P && (P.isRecipient || trying), y0 = rec ? Math.max(64, H * .12) : H * .10, y1 = H - Math.max(W < 560 ? 146 : H < 480 ? 78 : 92, H * .15, H < 480 ? 0 : foot()), mw = W * (land ? .74 : .84), b = fitWords(k, mw, y1 - y0, FROM ? .70 : 0), f = b.f, n = b.L.length, sf = Math.max(Math.min(24, f), Math.min(f * .52, 62)), hg = [0], old = LN, wmax = 0;
    b.L.forEach(function (l, i) { hg.push(hg[i] + gap(l) * f); }); var tall = hg[n] + .06 * f + (FROM ? sf * 1.16 : 0), top = (y0 + y1) / 2 - tall / 2; k.font = f * s + 'px ' + FACE; LN = [];
    b.L.forEach(function (l, i) { var tw = k.measureText(l).width / s, y = top + hg[i] + .82 * f; wmax = Math.max(wmax, tw); LN.push({ t: l, x0: (W - tw) / 2, x1: (W + tw) / 2, y: y - f * .30, by: y, f: f, at: -1e4, li: i }); });
    if (FROM) { var nm = plain(FROM); k.font = sf * s + 'px ' + FACE; var sw = k.measureText(nm).width / s; if (sw > mw) { sf *= mw / sw; sw = mw; } var rx = Math.min(W / 2 + mw / 2, W / 2 + Math.max(wmax / 2, sw / 2)), sy = top + hg[n] + sf * .96; LN.push({ t: nm, x0: rx - sw, x1: rx, y: sy - sf * .3, by: sy, f: sf, at: -1e4, li: 5, sign: true }); wmax = Math.max(wmax, 2 * (rx - W / 2)); }
    BOX = [W / 2 - wmax / 2, top, W / 2 + wmax / 2, top + tall]; FS = f;
    if (phase === 'done' || phase === 'end') LN.forEach(function (l) { l.at = 1e5; }); else if (phase === 'write' && old.length === LN.length && LN.every(function (l, i) { return Math.abs(l.x0 - old[i].x0) + Math.abs(l.y - old[i].y) < 3; })) { /* only sharper or softer, the lines are where they were: the fish keep writing */ LN.forEach(function (l, i) { l.at = old[i].at; l.t0 = old[i].t0; l.dry = old[i].dry; fish.forEach(function (q) { if (q.job && q.job.l === old[i]) q.job.l = l; }); }); } else if (phase === 'write') { LN.forEach(function (l, i) { l.t0 = 0; l.at = RM || old[i] && old[i].at > 0 ? 1e5 : -1e4; }); fish.forEach(function (q) { q.job = null; }); /* turned or resized: fresh fish for the lines still to write */ if (!RM) assign(); }
    if (!G) return;
    /* Each line is laid down by itself, so a long tail still belongs to the line it hangs from. */
    var out = k.createImageData(w, h), p = out.data, r = 0, x, y, j; for (y = 0; y < h; y++) { while (r + 1 < LN.length && y > (LN[r].by + LN[r].f * .30) * s) r++; var id = Math.round((LN[r].li + .5) * 42.5); for (x = 0, j = y * w * 4; x < w; x++, j += 4) { p[j + 2] = id; p[j + 3] = 255; } }
    /* An emoji keeps its face: dark ink goes where it is dark, light ink at night where it is light. */
    var lit = C === 'night'; k.fillStyle = lit ? '#fff' : '#000'; k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.imageSmoothingEnabled = true; k.imageSmoothingQuality = 'high';
    LN.forEach(function (l) {
      var a = Math.max(0, Math.floor((l.by - l.f * 1.25) * s)), e = Math.min(h, Math.ceil((l.by + l.f * .75) * s)), z = Math.max(1, l.f * s * .060), small = document.createElement('canvas'), hh = e - a; if (hh < 2) return; small.width = Math.ceil(w / z); small.height = Math.ceil(hh / z);
      k.clearRect(0, 0, w, h); k.font = l.f * s + 'px ' + FACE; k.fillText(l.t, l.x0 * s, l.by * s); var A = k.getImageData(0, a, w, hh).data, sk = small.getContext('2d'); sk.imageSmoothingQuality = 'high'; sk.drawImage(c, 0, a, w, hh, 0, 0, small.width, small.height); k.clearRect(0, 0, w, h); k.drawImage(small, 0, 0, small.width, small.height, 0, a, w, hh); var B = k.getImageData(0, a, w, hh).data, id = Math.round((l.li + .5) * 42.5);
      for (var i = 0, j = a * w * 4; i < A.length; i += 4, j += 4) if (B[i + 3] > 2 && B[i + 3] >= p[j + 1]) { var v = (A[i] * .3 + A[i + 1] * .59 + A[i + 2] * .11) / 255; p[j] = Math.max(p[j], A[i + 3] * (.2 + .8 * (lit ? v : 1 - v))); p[j + 1] = B[i + 3]; p[j + 2] = id; }
    });
    k.putImageData(out, 0, 0); G.words(c, f);
  }

  /* ---------- Pictures ---------- */
  var ready = false, lamp = 0, asked = false;
  function img(n) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { if (i.decode) i.decode().then(function () { ok(i); }, function () { ok(i); }); else ok(i); }; i.onerror = function () { no(new Error(n)); }; i.src = 'art/' + n + '.webp'; }); }
  function simple() { if (F2) return; clearTimeout(lamp); if (G) G.stop(); G = null; F2 = window.KoiFlat(); stage.classList.add('is-flat'); size(true); if (!ready) arrived(); }
  function dot(z, fn) { var c = document.createElement('canvas'); c.width = c.height = z; fn(c.getContext('2d'), z); return c; }
  function crumb() { return dot(32, function (k) { var q = k.createRadialGradient(13, 12, 1, 16, 16, 14); q.addColorStop(0, '#f3c684'); q.addColorStop(.6, '#b8672a'); q.addColorStop(1, '#7c3d16'); k.fillStyle = q; k.beginPath(); k.ellipse(16, 16, 13, 10, .4, 0, 7); k.fill(); }); }
  /* A lotus petal, laid in wet: pink pooled at the tip, bare paper at the base. */
  function petal() { return dot(96, function (k) { k.beginPath(); k.moveTo(8, 48); k.bezierCurveTo(26, 14, 66, 16, 90, 46); k.bezierCurveTo(68, 78, 28, 80, 8, 48); k.closePath(); k.save(); k.clip(); var q = k.createLinearGradient(8, 0, 90, 0); q.addColorStop(0, '#fff3ea'); q.addColorStop(.5, '#fbcfd4'); q.addColorStop(1, '#e8607f'); k.fillStyle = q; k.fillRect(0, 0, 96, 96); k.strokeStyle = 'rgba(196,52,96,.26)'; k.lineWidth = 1.1; for (var i = -4; i < 5; i++) { k.beginPath(); k.moveTo(12, 48 + i * .8); k.quadraticCurveTo(50, 48 + i * 8.5, 88, 47 + i * 1.6); k.stroke(); } k.restore(); k.strokeStyle = 'rgba(190,50,92,.55)'; k.lineWidth = 1.5; k.stroke(); }); }
  function glow() { return dot(64, function (k) { var q = k.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff6c8'); q.addColorStop(.12, '#ffe58a'); q.addColorStop(.35, 'rgba(255,190,70,.26)'); q.addColorStop(1, 'rgba(255,170,50,0)'); k.fillStyle = q; k.fillRect(0, 0, 64, 64); }); }
  var HAVE = {}, WANT = {}, lampOf = '';
  /* one countdown, for the art that is on screen now; changing the water moves it or stops it */
  function arm(w) { if (lampOf === w) return; clearTimeout(lamp); lampOf = w; lamp = setTimeout(simple, 7000); }
  function disarm() { clearTimeout(lamp); lampOf = ''; }
  function kind() { return isGold() ? 'gold' : 'paint'; }
  function warm() { return dot(128, function (k) { var q = k.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,214,150,1)'); q.addColorStop(.10, 'rgba(255,150,60,.60)'); q.addColorStop(.35, 'rgba(255,80,20,.20)'); q.addColorStop(1, 'rgba(255,50,10,0)'); k.fillStyle = q; k.fillRect(0, 0, 128, 128); }); }
  /* a drop of gold */
  function bead() { return dot(64, function (k) { var q = k.createRadialGradient(24, 20, 2, 32, 32, 29); q.addColorStop(0, '#fffbe4'); q.addColorStop(.16, '#ffd47a'); q.addColorStop(.48, '#b86a14'); q.addColorStop(.76, '#4a1d03'); q.addColorStop(.93, '#e8912c'); q.addColorStop(1, '#5a2606'); k.fillStyle = q; k.beginPath(); k.arc(32, 32, 28.5, 0, 7); k.fill(); }); }
  function load() {
    if (asked) { if (F2) return; if (HAVE[kind()]) disarm(); else { ready = false; fetchArt(kind()); } return; } asked = true; try { G = window.KoiGL(cv); } catch (e) { G = null; } if (!G) { simple(); return; }
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); simple(); });
    fetchArt(kind());
  }
  function script(u) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function fetchArt(w) {
    arm(w); if (WANT[w]) return; WANT[w] = true;
    /* Seven seconds is the longest anybody waits. After that the simple pond stays, even if the painted one turns up. */
    var font = document.fonts ? Promise.all([document.fonts.load('60px "Koi Brush"'), document.fonts.load('italic 800 30px "Koi Italic"')]).catch(function () {}) : null;
    function here() { if (kind() !== w) return; disarm(); size(true); arrived(); }
    if (w === 'gold') { Promise.all([script('koi-gold.js')].concat(['swim', 'swim-n', 'word', 'word-n', 'ball', 'moon', 'lantern', 'cloud0', 'cloud1', 'cloud2'].map(function (n) { return img('g-' + n); }), [font])).then(function (a) { if (F2) return; var o = window.KoiGold(G.kit); if (!o) throw 0; o.art({ swim: a[1], swimN: a[2], word: a[3], wordN: a[4], ball: a[5], moon: a[6], lantern: a[7], cloud0: a[8], cloud1: a[9], cloud2: a[10], petal: petal(), glow: warm(), bead: bead() }); G.gold = o; HAVE.gold = true; here(); }).catch(function (e) { if (window.console && e) console.warn('koi gold', e); WANT[w] = false; if (kind() === w) simple(); }); return; }
    Promise.all(['koi', 'pond', 'lily-1', 'lily-2', 'lily-3'].map(img).concat([font])).then(function (a) { if (F2) return; G.art({ koi: a[0], pond: a[1], pads: a.slice(2, 5), crumb: crumb(), petal: petal(), glow: glow() }); HAVE.paint = true; here(); }).catch(function () { WANT[w] = false; if (kind() === w) simple(); });
  }
  function arrived() { if (wordsDue || G && isGold()) words(); ready = true; stage.classList.add('is-in'); melt(); if (P) { begin(); early(); } }

  /* The still picture lies over the pond until the real one is there, then it melts into it. */
  function melt() { var w = $('wait'); if (!w || w.hidden) return; if (RM) { w.hidden = true; return; } w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }

  /* ---------- State ---------- */
  var SEG = 22, fish = [], food = [], rings = [], petals = [], flies = [], push = [], ink = [], phase = 'load', tP = 0, V = 0, stir = 0, RV = 1, LV = 0, idle = 0, zoom = 1, part = 0, lead = null, auto = 0, shown = '', sayT = 0, byKey = false, ri = 0, taps = 0;
  var COAT = [[0, [.80, .10, .05]], [1, [.95, .30, .05]], [4, [.12, .20, .40]], [3, [.95, .62, .08]], [0, [.80, .10, .05]], [2, [.10, .12, .26]], [1, [.95, .30, .05]], [5, [.18, .42, .60]], [4, [.78, .10, .06]], [0, [.80, .10, .05]], [3, [.95, .62, .08]], [1, [.95, .30, .05]]];
  function say(t) { if (shown === t) return; shown = t; var e = $('say'); clearTimeout(sayT); e.style.opacity = 0; sayT = setTimeout(function () { P.say(t); e.style.opacity = t ? 1 : 0; }, RM ? 0 : 380); }
  function put(f, x, y, d, bend) { f.x = x; f.y = y; f.d = d; f.tr = [[x, y]]; var a = d; for (var j = 1; j < SEG; j++) { a += (bend || 0) / SEG; var q = f.tr[j - 1]; f.tr.push([q[0] - Math.cos(a) * f.L / (SEG - 1), q[1] - Math.sin(a) * f.L / (SEG - 1)]); } }
  function ring(x, y, a) { rings[ri++ % 8] = [x / H, y / H, 0, a]; }
  function blot(x, y, r, a, c) { if (ink.length < 40) ink.push([x / H, y / H, r / H, a, c[0], c[1], c[2], 0]); }
  /* a push in the water: a direction, a twist and an outward shove */
  function shove(x, y, r, vx, vy, tw, out) { if (push.length < 40) push.push([x / H, y / H, r / H, 1, vx, vy, tw || 0, out || 0]); }
  function many() { return land ? 24 : 18; }
  function reset(done) {
    fish = []; var n = many(), i; for (i = 0; i < n; i++) {
      var wave = done ? 0 : i < 5 ? 0 : 1 + (i - 5) % 3, z = i < 5 ? .05 + i * .09 : Math.random() * .9, f = { i: i, z: z, z0: z, wave: wave, s0: rnd(.80, 1.10) * (1 - z * .20), k: COAT[i % 12][0], c: COAT[i % 12][1], v: 30, om: 0, am: .3, ph: rnd(0, TAU), push: Math.random() < .5, w: rnd(0, TAU), fin: .8, flee: 0, job: null, al: 1, on: done || wave === 0 };
      if (isGold()) { f.k = [0, 3, 2, 4, 1][i % 5]; f.s0 *= 1.26; if (done && i > (land ? 9 : 6)) f.on = false; } f.L = f.s0 * BL; f.hx = i < 5 ? (land ? [.28, .66, .46, .78, .22] : [.30, .72, .36, .74, .30])[i] : rnd(.2, .8); f.hy = i < 5 ? (land ? [.36, .30, .64, .66, .76] : [.33, .43, .58, .72, .82])[i] : rnd(.3, .8); var a = i * 2.4, r = Math.hypot(W, H) * .5 + BL * rnd(.8, 1.6);
      if (done) { var q = i / n * TAU, rr = orbit(f, q); put(f, rr[0], rr[1], Math.atan2(orbit(f, q + .05)[1] - rr[1], orbit(f, q + .05)[0] - rr[0]), RM ? rnd(-.8, .8) : .2); }
      else if (i < 5) { var sp = land ? [[.30, .40], [.62, .32], [.48, .62], [.74, .62], [.24, .74]] : [[.34, .36], [.68, .46], [.40, .60], [.70, .72], [.28, .80]]; put(f, W * sp[i][0], H * sp[i][1], [.4, 2.6, -.5, 3.6, -1.1][i], .5); }
      else { put(f, W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r, a + Math.PI); if (RM) f.al = 0; }
      fish.push(f);
    }
    beads = []; sparks = []; sweep = 9; nextSweep = 6; WT = done ? 1e5 : -1; GS.forEach(function (q) { q.ox = q.oy = q.vx = q.vy = q.wig = 0; q.sang = false; }); food = []; push = []; ink = []; rings = []; for (i = 0; i < 8; i++) rings.push([0, 0, 9, 0]); petals = []; for (i = 0; i < 6; i++) petals.push({ x: W * [.16, .80, .70, .24, .88, .12][i] + rnd(-20, 20), y: H * [.40, .22, .84, .88, .55, .20][i] + rnd(-20, 20), vx: 0, vy: 0, a: rnd(0, 6), k: BL * rnd(.20, .30), p: rnd(0, 6) }); flies = []; for (i = 0; i < 9; i++) flies.push({ x: rnd(.05, .95), y: rnd(.05, .95), p: rnd(0, 6), s: rnd(.6, 1.2) });
    phase = done ? 'done' : 'intro'; tP = 0; V = done ? 3 : 0; stir = 0; RV = done || RM ? 1 : 0; LV = done ? 1 : 0; idle = 0; zoom = done || RM ? 1 : 1.10; part = done ? 1 : 0; lead = null; auto = 0; byKey = false; taps = 0; LN.forEach(function (l) { l.at = done ? 1e5 : -1e4; }); if (G) G.dry(); shown = '-'; helper(false); shy(true); $('plain').textContent = ''; say(''); if (done) tell(); mix();
  }
  function begin() { if (!P.state) return; reset(!live()); }
  function tell() { $('plain').textContent = (TO ? 'For ' + TO + '. ' : '') + 'The koi wrote: ' + MSG + (FROM ? '. From ' + FROM : ''); }
  function helper(on) { var b = $('help'); b.hidden = !on; b.textContent = V >= 3 ? 'Stir it for me' : 'Feed them for me'; }
  function shy(on) { $('help').classList.toggle('is-shy', on); document.body.classList.toggle('is-late', !on); }

  function feed(x, y) {
    idle = 0; play('plop', .5, rnd(.92, 1.1)); ring(x, y, 1); if (isGold()) { burst(x, y, 24, 210); blot(x, y, BL * .42, .5, [1, .7, .3]); } shove(x, y, BL * .8, 0, 0, 0, .10); for (var i = 0; i < 9; i++) { var a = rnd(0, TAU), d = rnd(.08, .60) * BL; food.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: rnd(2.6, 4.2) * Math.sqrt(U), t: 0, d: RM ? 0 : rnd(0, .32), v: a }); } if (food.length > 36) food.splice(0, food.length - 36);
    if (phase !== 'feed') return; V = trying ? 3 : V + 1; /* trying it out: one handful brings them all */ shy(true); fish.forEach(function (f, i) { if (trying ? f.wave && !f.on : f.wave === V) { f.on = true; if (RM) { var a = i * 2.4 + V, r = BL * (.75 + (i % 3) * .35); put(f, cl(x + Math.cos(a) * r, BL * .3, W - BL * .3), cl(y + Math.sin(a) * r, BL * .3, H - BL * .3), a + Math.PI, rnd(-.7, .7)); } } }); mix();
    if (V === 1) say('More are coming.'); else if (V === 2) say('One more handful.'); else if (V === 3) { if (RM) { setTimeout(function () { if (phase === 'feed') gather(); }, 900); helper(false); return; } phase = 'stir'; tP = 0; say(coarse() ? 'Now draw your finger\nthrough the water.' : 'Now drag\nthrough the water.'); } helper(true); if (RM || trying) shy(false);
  }
  function coarse() { return matchMedia('(pointer: coarse)').matches; }

  /* ---------- Hands ---------- */
  var id = null, px = 0, py = 0, moved = 0, lt = 0, trail = 0;
  function local(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function wade(x, y, dx, dy) { if (isGold()) { blot(x, y, BL * .17, .34, [1, .7, .3]); if (Math.random() < .10) burst(x, y, 1, 80); } var d = Math.hypot(dx, dy), k = Math.min(1, 26 / Math.max(d, .01)); shove(x, y, BL * .46, cl(dx * .030 / U, -.7, .7) * k * 2, cl(dy * .030 / U, -.7, .7) * k * 2, (Math.random() < .5 ? -1 : 1) * .05); trail += d; if (trail > 40) { trail = 0; ring(x, y, .42); } petals.forEach(function (p) { var q = Math.hypot(p.x - x, p.y - y), m = Math.exp(-q / BL) * 2.6; p.vx += dx * m; p.vy += dy * m; }); }
  cv.addEventListener('pointerdown', function (e) { hear(); byKey = false; if (!ready || id !== null || phase === 'intro' || phase === 'load' || !live()) return; id = e.pointerId; try { cv.setPointerCapture(id); } catch (x) {} var p = local(e); px = p[0]; py = p[1]; moved = 0; idle = 0; lt = performance.now(); auto = 0; });
  cv.addEventListener('pointermove', function (e) {
    if (e.pointerId !== id) return; var p = local(e), dx = p[0] - px, dy = p[1] - py, d = Math.hypot(dx, dy); if (d < 1) return; moved += d; px = p[0]; py = p[1]; idle = 0; if (moved < 10) return; if (RM) return; wade(px, py, dx, dy);
    if (phase === 'stir' || phase === 'feed' && V) { lead = [px, py]; } if (phase === 'stir') { stir += 2 * d / (W + H); shy(true); play1('swirl'); }
  });
  function letGo(e) { if (e.pointerId !== id) return; id = null; lead = null; if (e.type === 'pointercancel') return; if (moved < 12 || phase === 'feed') { if (phase !== 'write') feed(cl(px, 14, W - 14), cl(py, 14, H - 14)); } }
  cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', letGo);
  $('help').addEventListener('click', function (e) { byKey = e.detail === 0; hear(); if (phase === 'feed') feed(W * [.42, .62, .40][V] + rnd(-10, 10), H * [.46, .60, .66][V]); else if (phase === 'stir' && !auto) { auto = .001; shy(true); say(''); } });

  /* Two koi take each line and weave along it; the rest keep circling. */
  function gather() {
    phase = 'write'; tP = 0; food.forEach(function (p) { p.t = Math.max(p.t, 12.6); }); lead = null; auto = 0; say(''); helper(false); shy(true); play('swirl', .5); mix();
    LN.forEach(function (l) { l.at = RM ? 1e5 : -1e4; l.t0 = 0; }); if (!RM) assign();
  }
  function assign() {
    if (isGold() && G) { WT = 0; burst(W / 2, H * .52, 46, 330); for (var r = 0; r < 3; r++) ring(W * (.5 + (r - 1) * .16), H * .52, .9); return; }
    var free = fish.slice(); LN.forEach(function (l, i) { if (l.at >= 1e5) return; var c = free.sort(function (a, b) { return Math.hypot(a.x - l.x0, a.y - l.y) + a.i * 9 - Math.hypot(b.x - l.x0, b.y - l.y) - b.i * 9; }).slice(0, l.sign ? 1 : 2); c.forEach(function (f, j) { f.job = { l: l, i: i, j: j, s: 0, w: 0 }; f.flee = 0; }); free = free.filter(function (f) { return c.indexOf(f) < 0; }); });
  }

  /* ---------- Sound: the pond first; every handful brings the tune a little closer ---------- */
  var AC = null, BUF = {}, BUS = {}, LOOPS = { music: 1, pond: 1 }, FILES = ['plop', 'nibble', 'swirl', 'ink', 'bloom', 'music', 'pond'], RAW = {}, lastPlay = {};
  function raw(n) { return RAW[n] || (RAW[n] = fetch('sound/' + n + '.mp3').then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); })); }
  /* The short sounds are fetched early, so the first splash is heard on time. Nothing plays before a touch. */
  function early() { var con = navigator.connection || {}, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, off = OC && new OC(1, 1, 44100); if (off && P.isRecipient && !con.saveData) FILES.forEach(function (n) { if (!LOOPS[n]) decode(n, off).catch(function () {}); }); }
  function decode(n, ac) { return BUF[n] ? Promise.resolve(BUF[n]) : raw(n).then(function (b) { return new Promise(function (ok, no) { ac.decodeAudioData(b.slice(0), ok, no); }); }).then(function (b) { return BUF[n] = BUF[n] || b; }); }
  function hear() {
    if (!P.isRecipient && !trying) return; var ac = P.audio(); if (!ac || AC) return; AC = ac; Object.keys(LOOPS).forEach(function (n) { var b = BUS[n] = ac.createGain(); b.gain.value = 0; b.connect(ac.destination); }); mix();
    FILES.forEach(function (n) { decode(n, ac).then(function (b) { if (!LOOPS[n]) return; var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .15; s.loopEnd = b.duration - .15; s.connect(BUS[n]); s.start(0, .15); }).catch(function () {}); });
  }
  function play(n, v, rate, wait) { var ac = BUF[n] && (P.isRecipient || trying) && P.audio(); if (!ac) return; lastPlay[n] = performance.now(); var s = ac.createBufferSource(), k = ac.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate || 1; k.gain.value = v; s.connect(k); k.connect(ac.destination); s.start(ac.currentTime + (wait || 0)); }
  function play1(n) { if (performance.now() - (lastPlay[n] || -1e9) > 1700) play(n, n === 'nibble' ? .34 : .36, rnd(.9, 1.1)); }
  function mix() { if (!AC) return; if (!P.isRecipient && !trying) { [BUS.music, BUS.pond].forEach(function (b) { b.gain.setTargetAtTime(0, AC.currentTime, .12); }); return; } var t = AC.currentTime, w = phase === 'end' ? 4 : Math.min(3, V); BUS.music.gain.setTargetAtTime([.05, .13, .22, .30, .40][w], t, .8); BUS.pond.gain.setTargetAtTime([.34, .30, .26, .22, .16][w], t, .8); }
  document.addEventListener('visibilitychange', function () { if (!AC || P.quiet) return; if (document.hidden) AC.suspend(); else AC.resume(); });

  /* ---------- Swimming: a few beats of the tail, then a glide ---------- */
  function orbit(f, a) { var b = BOX || [W * .2, H * .3, W * .8, H * .7], cx = W / 2, cy = (b[1] + b[3]) / 2, lane = (f.i % 4) * BL * .20, rx = Math.max((b[2] - b[0]) / 2 + BL * (land ? .50 : .62), W * .40) + lane, ry = Math.max((b[3] - b[1]) / 2 + BL * .36, H * .28) + lane * .8; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }
  function swim(f, dt, t) {
    var tx, ty, want = 34 * U, sharp = 2.2, J = f.job, zt = f.z0;
    if (f.flee > .05) { f.flee -= dt * .9; tx = f.x * 2 - f.fx; ty = f.y * 2 - f.fy; want = (120 + 420 * f.flee) * U; sharp = 6; }
    else if (J) {
      var l = J.l, gap = J.j * f.L * .50, up = LN[J.i - 1]; zt = 0;
      if (!J.s) { tx = l.x0 - f.L * .5 - gap; ty = l.y; var d0 = Math.hypot(tx - f.x, ty - f.y); want = Math.min(760 * U, 150 * U + d0 * 2.6); sharp = 6.5; J.w += dt; if ((d0 < f.L * .8 || J.w > 1.5) && (!up || up.at > up.x0 + (up.x1 - up.x0) * .42)) { J.s = 1; if (!J.j) play('ink', .42, rnd(.92, 1.08)); } }
      else {
        tx = f.x + f.L * .60; ty = l.y + Math.sin((tx - l.x0) / (l.f * 2.1) * TAU + J.j * 2.4) * l.f * .20; want = cl(W * .62, 230 * U, 460 * U); sharp = 6.5; if (!J.j) l.at = Math.max(l.at, Math.min(f.x - f.L * .06, Math.max(l.at, l.x0 - l.f * .2) + want * 1.7 * dt));
        if (Math.random() < dt * 7 && f.x > l.x0 && f.x < l.x1) blot(f.x - Math.cos(f.d) * f.L * .5, f.y + rnd(-.2, .2) * l.f, f.L * rnd(.10, .17), .11, f.c); if (f.x > l.x1 + f.L * .5 && (J.j || l.at > l.x1)) { if (!J.j) l.at = 1e5; f.job = null; }
      }
    }
    else if (phase === 'write' || phase === 'done' || phase === 'end') {
      var near = null, nd = 1e9; if (phase === 'end') food.forEach(function (p) { var d = Math.hypot(p.x - f.x, p.y - f.y) + ((f.i * 7 + (p.v * 9 | 0)) % 11) * 30 * U; if (p.t > p.d && d < nd) { nd = d; near = p; } });
      if (near && nd < BL * 3.2) { tx = near.x; ty = near.y; want = 60 * U + Math.min(190 * U, nd); sharp = 4; eat(f, near); }
      else { var bx = BOX, a = Math.atan2((f.y - (bx[1] + bx[3]) / 2) / H, (f.x - W / 2) / W), own = f.i / fish.length * TAU + t * .10, gone = ((own - a) % TAU + TAU) % TAU, q = orbit(f, a + .42); tx = q[0]; ty = q[1]; /* each has its own place in the round: late ones hurry, early ones idle */ want = (phase === 'write' ? 120 : gone > TAU - .9 ? 30 : 44 + Math.min(70, gone * 40)) * U; sharp = 2.8; }
    }
    else if (lead) { zt = f.z0 * .4; var an = Math.atan2(f.y - lead[1], f.x - lead[0]) + .80, r = BL * (.62 + (f.i % 7) * .27); tx = lead[0] + Math.cos(an) * r; ty = lead[1] + Math.sin(an) * r; want = (330 + (f.i % 4) * 34) * U; sharp = 6; if (f.v > 120 * U && Math.random() < dt * 7) blot(f.x - Math.cos(f.d) * f.L * .7, f.y - Math.sin(f.d) * f.L * .7, f.L * rnd(.07, .14), .17, f.c); }
    else {
      var b = null, bd = 1e9; food.forEach(function (p) { if (p.t < p.d) return; var d = Math.hypot(p.x - f.x, p.y - f.y) + ((f.i * 7 + (p.v * 9 | 0)) % 11) * 26 * U; if (d < bd) { bd = d; b = p; } });
      if (b) { zt = .04; var dd = Math.hypot(b.x - f.x, b.y - f.y); tx = b.x; ty = b.y; want = 50 * U + Math.min(230 * U, dd * 1.1); sharp = 4.2; eat(f, b); }
      else { f.w += rnd(-1, 1) * dt * 1.6; var m = f.L * .45, out = f.x < m || f.x > W - m || f.y < H * .15 || f.y > H * .93, far = Math.hypot(f.x - f.hx * W, f.y - f.hy * H) > BL * 1.0, a2 = f.d + Math.sin(f.w) * .75; tx = out || far ? f.hx * W : f.x + Math.cos(a2) * 90; ty = out || far ? f.hy * H : f.y + Math.sin(a2) * 90; want = (30 + (f.i % 5) * 5 + V * 5) * U; }
    }
    var ax = tx - f.x, ay = ty - f.y, ad = Math.hypot(ax, ay) || 1; ax /= ad; ay /= ad;
    /* room for each other, and a little of the neighbours' direction */
    fish.forEach(function (o) { if (o === f || !o.on) return; var dx = f.x - (o.x + o.tr[8][0]) / 2, dy = f.y - (o.y + o.tr[8][1]) / 2, d = Math.hypot(dx, dy) || 1, R = f.L * .74; if (d < R) { var k = (1 - d / R) * (J ? .20 : 1.35) * (1 - Math.min(.55, Math.abs(o.z - f.z))); ax += dx / d * k; ay += dy / d * k; } else if (!J && d < f.L * 1.5) { ax += Math.cos(o.d) * .035; ay += Math.sin(o.d) * .035; } });
    /* keep off the letters once they are there */
    if (!J && BOX && (phase === 'end' || phase === 'done') && !food.length) { var e = BL * .30; if (f.x > BOX[0] - e && f.x < BOX[2] + e && f.y > BOX[1] - e && f.y < BOX[3] + e) { ay += (f.y < (BOX[1] + BOX[3]) / 2 ? -1 : 1) * 1.3; } }
    var er = wrap(Math.atan2(ay, ax) - f.d), mx = cl(f.v / (f.L * .42), .55, sharp); f.om += (cl(er * 3.4, -mx, mx) - f.om) * Math.min(1, dt * 7); f.d += f.om * dt;
    if (f.push ? f.v > want * 1.12 : f.v < want * .74) f.push = !f.push; if (want > 150 * U) f.push = true;
    f.v += (f.push ? (want * 1.22 - f.v) * 2.4 : -f.v * .6) * dt; f.am += ((f.push ? .55 + Math.min(.45, want / U / 420) : .16) + Math.min(.25, Math.abs(f.om) * .07) - f.am) * Math.min(1, dt * 3.6); f.ph += dt * (3.6 + f.v / U * .040) * (f.push ? 1 : .62); f.fin += ((f.v > 130 * U ? .5 : f.push ? .78 : 1.02) - f.fin) * Math.min(1, dt * 3); f.z += (zt - f.z) * Math.min(1, dt * 1.2);
    f.x += Math.cos(f.d) * f.v * dt; f.y += Math.sin(f.d) * f.v * dt;
    /* the tail stirs what it passes */
    if (f.z < .5 && f.v > 40 * U && Math.random() < dt * 6) { var tl = f.tr[SEG - 5]; shove(tl[0], tl[1], f.L * .22, -Math.cos(f.d) * .05 * Math.min(2, f.v / 120 / U), -Math.sin(f.d) * .05 * Math.min(2, f.v / 120 / U), (Math.sin(f.ph) > 0 ? 1 : -1) * .05); }
  }
  function eat(f, p) { if (Math.hypot(p.x - f.x, p.y - f.y) < 15 * Math.sqrt(U)) { food.splice(food.indexOf(p), 1); ring(p.x, p.y, .30); f.push = false; play1('nibble'); } }

  /* Spines, and the strip along each one */
  var VB = new Float32Array(26 * SEG * 6 * 12), order = [];
  function spine(f, t) {
    var L = f.L, s = L / (SEG - 1), T = f.tr, p = [], j;
    if (!RM) { T[0][0] = f.x; T[0][1] = f.y; /* the skull keeps the front straight, the rest follows */ for (j = 1; j < SEG; j++) { var hx = T[j][0], hy = T[j][1]; if (j < 6) { var e = .5 - j * .08; hx += (T[j - 1][0] - Math.cos(f.d) * s - hx) * e; hy += (T[j - 1][1] - Math.sin(f.d) * s - hy) * e; } var dx = hx - T[j - 1][0], dy = hy - T[j - 1][1], d = Math.hypot(dx, dy) || 1; T[j][0] = T[j - 1][0] + dx / d * s; T[j][1] = T[j - 1][1] + dy / d * s; } }
    for (j = 0; j < SEG; j++) { var a = T[Math.max(0, j - 1)], b = T[Math.min(SEG - 1, j + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, k = j / (SEG - 1), w = RM ? Math.sin(f.ph - k * 4.9) * .05 * Math.pow(k, 1.9) * L : (Math.sin(f.ph - k * 4.9) * (.016 + .125 * Math.pow(k, 1.9)) - Math.sin(f.ph) * .010) * L * f.am; p.push([T[j][0] - (b[1] - a[1]) / m * w, T[j][1] + (b[0] - a[0]) / m * w, 0, 0]); }
    for (j = 0; j < SEG; j++) { a = p[Math.max(0, j - 1)]; b = p[Math.min(SEG - 1, j + 1)]; m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; p[j][2] = -(b[1] - a[1]) / m; p[j][3] = (b[0] - a[0]) / m; }
    f.sp = p;
  }
  function shoal(t) {
    var n = 0; order = fish.filter(function (f) { return f.on && f.al > .01; }).sort(function (a, b) { return b.z - a.z; });
    order.forEach(function (f) {
      spine(f, t); var hw = f.L / (isGold() ? 5.4 : 6.1), sc = RM ? 0 : Math.sin(t * 2.1 + f.i) * .12, f1 = cl(f.fin + sc - f.om * .10, .35, 1.1), f2 = cl(f.fin - sc + f.om * .10, .35, 1.1), p = f.sp; if (!G) { f.f1 = f1; f.f2 = f2; return; }
      for (var j = 0; j < SEG - 1; j++) for (var c = 0; c < 6; c++) { var z = p[j + (c === 2 || c === 3 || c === 5 ? 1 : 0)], u = 1 - (j + (c === 2 || c === 3 || c === 5 ? 1 : 0)) / (SEG - 1), s = c === 0 || c === 2 || c === 3 ? -1 : 1; VB[n++] = z[0] + z[2] * hw * s; VB[n++] = z[1] + z[3] * hw * s; VB[n++] = u; VB[n++] = s > 0 ? 1 : 0; VB[n++] = f.k; VB[n++] = f.z; VB[n++] = f1; VB[n++] = f2; VB[n++] = z[2]; VB[n++] = z[3]; VB[n++] = f.al; VB[n++] = 0; }
    });
    return n;
  }


  /* ---------- Black and gold: here the words are the fish. Every stroke of every letter has its own koi, and it swims in from outside. ---------- */
  var GS = [], GD = [], GC = [], GW = null, GP = null, WT = 1e5, WEND = 0, beads = [], sparks = [], sweep = 9, nextSweep = 6, ptr = [0, 0], aim = [0, 0], CUT = [860 / 352, 860 / 382, 860 / 324], GSEG = 20, tmp = [0, 0];
  function isGold() { return C === 'gold'; }
  addEventListener('pointermove', function (e) { ptr = [cl(e.clientX / innerWidth * 2 - 1, -1), cl(1 - e.clientY / innerHeight * 2, -1)]; }, { passive: true });
  function goldLines(w, h, tail) {
    var K = window.KoiLetters, c = document.createElement('canvas').getContext('2d'), GAP = .235; c.font = '800 100px "Bricolage Grotesque", "Segoe UI", sans-serif';
    var T = plain(MSG || '').split(' ').filter(Boolean).map(function (s) { return Array.from(new Intl.Segmenter ? (function () { var o = []; for (var g of new Intl.Segmenter().segment(s)) o.push(g.segment); return o; })() : s).map(function (ch) { var g = K.get(ch); return { c: ch, g: g, w: g ? g.w : Math.max(.3, c.measureText(ch).width / 72) }; }); });
    /* a very long word goes over two lines, so that it does not make everything small */
    var Q = []; T.forEach(function (t) { var most = land ? 15 : 11; while (t.length > most) { var z = t.splice(0, Math.min(land ? 12 : 8, Math.ceil(t.length / 2))); z.push({ c: '-', g: K.get('-'), w: K.get('-').w }); Q.push(z); } Q.push(t); }); T = Q; var wd = T.map(function (t) { return t.reduce(function (a, x) { return a + x.w + GAP; }, -GAP); }), n = T.length, best = null;
    function span(i, j) { var a = 0; for (var q = i; q < j; q++) a += wd[q] + (q > i ? .72 : 0); return a; }
    for (var L = 1; L <= Math.min(8, n); L++) {
      var cost = [[0]], from = [[0]], l, i, j; for (l = 1; l <= L; l++) { cost[l] = []; from[l] = []; for (j = l; j <= n; j++) { var b = 1e9, at = 0; for (i = l - 1; i < j; i++) { if (cost[l - 1][i] === undefined) continue; var v = Math.max(cost[l - 1][i], span(i, j)); if (v < b) { b = v; at = i; } } cost[l][j] = b; from[l][j] = at; } }
      var out = [], e = n; for (l = L; l > 0; l--) { out.unshift(T.slice(from[l][e], e)); e = from[l][e]; } var tall = tail; out.forEach(function (r) { tall += r.some(function (t) { return t.some(function (x) { return x.g && x.g.up; }); }) ? 1.66 : 1.36; }); var f = Math.min(w / cost[L][n], h / tall, land ? H * .25 : W * .25); if (!best || f > best.f * 1.02) best = { f: f, L: out };
    }
    return best ? { f: best.f, L: best.L, gap: GAP, w: function (r) { return r.reduce(function (a, t) { return a + t.reduce(function (z, x) { return z + x.w + GAP; }, -GAP) + .72; }, -.72); } } : { f: 60, L: [], w: function () { return 0; } };
  }
  function goldWords() {
    var K = window.KoiLetters, rec = P && (P.isRecipient || trying), y0 = rec ? Math.max(70, H * .12) : H * .10, y1 = H - Math.max(W < 560 ? 150 : H < 480 ? 78 : 100, H * .14, H < 480 ? 0 : foot()), mw = W * (land ? .72 : .85), b = goldLines(mw, y1 - y0, FROM ? .95 : 0), f = b.f, old = phase === 'write' || phase === 'done' || phase === 'end', s = Math.min(Math.max(D, 1), 2), cs = document.createElement('canvas'), k = cs.getContext('2d'), cx = 6, row = 0, rowH = 0, cutH = Math.ceil(f * 2.2 * s), need = false;
    var sf = FROM ? cl(f * .62, 24, 46) : 0, all = b.L.map(function (r) { return r.some(function (t) { return t.some(function (x) { return x.g && x.g.up; }); }) ? 1.66 : 1.36; }), tall = all.reduce(function (a, x) { return a + x; }, 0) * f - .30 * f + (FROM ? sf * 1.7 : 0), top = (y0 + y1) / 2 - tall / 2, y = top, wmax = 0; GS = []; GD = []; GC = []; LN = [];
    cs.width = Math.min(2048, Math.ceil(W * s)); cs.height = Math.min(2048, cutH * 5 + 200); k.textBaseline = 'alphabetic'; k.lineJoin = 'round';
    function cut(ch, x, base, size, font, w, sign) {
      need = true; var pw = Math.ceil(w * s + size * .5 * s), ph = Math.ceil(size * (sign ? 1.7 : 1.5) * s); if (cx + pw > cs.width) { cx = 6; row += rowH + 6; rowH = 0; } rowH = Math.max(rowH, ph); if (row + ph > cs.height) return null; var ox = cx + size * .25 * s, oy = row + size * (sign ? 1.12 : 1.16) * s; k.font = font; var q = k.createLinearGradient(0, oy - size * s, 0, oy + size * .1 * s); q.addColorStop(0, '#ffe9b0'); q.addColorStop(.45, '#e0982e'); q.addColorStop(.56, '#8a4c10'); q.addColorStop(1, '#ffc862');
      if (sign) { k.shadowColor = 'rgba(0,0,0,.9)'; k.shadowBlur = 6 * s; k.fillStyle = '#ffd98a'; k.fillText(ch, ox, oy); k.fillText(ch, ox, oy); k.shadowBlur = 0; }
      else if (/\p{Extended_Pictographic}/u.test(ch)) { k.fillStyle = '#fff'; k.fillText(ch, ox, oy); } else { k.lineWidth = size * .17 * s; k.strokeStyle = q; k.strokeText(ch, ox, oy); k.lineWidth = size * .035 * s; k.strokeStyle = 'rgba(90,30,4,.8)'; k.strokeText(ch, ox, oy); k.fillStyle = '#fff3e2'; k.fillText(ch, ox, oy); }
      var o = { x: x + w / 2, y: base - (oy - row - ph / 2) / s, w: pw / s, h: ph / s, cut: [cx, row, pw, ph], o: 0, k: 1 }; cx += pw + 6; return o;
    }
    var li = 0; b.L.forEach(function (r, i) {
      var w = b.w(r) * f, x = W / 2 - w / 2, base = y + (all[i] - .32) * f, l = { t: r.map(function (t) { return t.map(function (a) { return a.c; }).join(''); }).join(' '), x0: x, x1: x + w, y: base - f * .5, by: base, f: f, at: -1e4, li: Math.min(i, 4) }; wmax = Math.max(wmax, w); LN.push(l);
      r.forEach(function (t) { t.forEach(function (a) {
        var ta = li++; if (a.g) { a.g.s.forEach(function (p, j) { GS.push({ p: p.map(function (q) { return [x + q[0] * f, base - q[1] * f]; }), o: ta, j: j, l: l, mark: j >= a.g.n }); }); a.g.d.forEach(function (q) { GD.push({ x: x + q[0] * f, y: base - q[1] * f, o: ta, l: l }); }); }
        else { var z = cut(a.c, x, base, f / .72, '800 ' + f / .72 * s + 'px "Bricolage Grotesque", "Segoe UI", sans-serif', a.w * f); if (z) { z.t = ta; z.l = l; GC.push(z); } } x += (a.w + b.gap) * f;
      }); x += (.72 - b.gap) * f; }); y += all[i] * f;
    });
    if (FROM) { var nm = plain(FROM); k.font = sf * s + 'px ' + FACE; var sw = k.measureText(nm).width / s; if (sw > mw) { sf *= mw / sw; sw = mw; } var rx = Math.min(W / 2 + mw / 2, W / 2 + Math.max(wmax / 2, sw / 2)), sy = top + tall - sf * .30, z = cut(nm, rx - sw, sy, sf, sf * s + 'px ' + FACE, sw, true), sl = { t: nm, x0: rx - sw, x1: rx, y: sy - sf * .3, by: sy, f: sf, at: -1e4, li: 5, sign: true }; LN.push(sl); if (z) { z.t = li + 2; z.sign = true; z.l = sl; GC.push(z); } wmax = Math.max(wmax, 2 * (rx - W / 2)); }
    GC.forEach(function (c) { c.cut = [c.cut[0] / cs.width, c.cut[1] / cs.height, c.cut[2] / cs.width, c.cut[3] / cs.height]; }); G.gold.words(need ? cs : null); BOX = [W / 2 - wmax / 2, top, W / 2 + wmax / 2, top + tall]; FS = f;
    /* when each one arrives, and the way it comes: from outside, once around, then along the stroke */
    var every = Math.min(.26, 3.6 / Math.max(1, li)), unit = Math.max(f, H * .085), last = 0, body = f * .112, U2 = Math.min(W, H); GSEG = GS.length > 60 ? 15 : 21; GS.forEach(function (q, i) {
      q.ta = 1.55 + q.o * every + q.j * .12; last = Math.max(last, q.ta); var a = q.p[0], c = q.p[1], m = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tx = (c[0] - a[0]) / m, ty = (c[1] - a[1]) / m, side = (i * 7) % 5 > 1 ? 1 : -1, ang = i * 2.4 + 1, R = Math.hypot(W, H) * .5 + f * 2;
      var out = [W / 2 + Math.cos(ang) * R, H / 2 + Math.sin(ang) * R], mid = [W / 2 + Math.cos(ang + side * 1.0) * U2 * .42, H / 2 + Math.sin(ang + side * 1.0) * Math.min(H * .30, U2 * .5)], st = K.line(q.p, 40); q.len = st.L; q.st = st;
      q.path = K.line([out, mid, [a[0] - tx * f * 1.5 - ty * f * .45 * side, a[1] - ty * f * 1.5 + tx * f * .45 * side], [a[0] - tx * f * .5, a[1] - ty * f * .5]].concat(q.p), 150); q.unit = unit; q.k = [0, 3, 0, 4, 2, 0, 1, 3, 4, 0, 2, 3][i % 12]; q.hw = body * cl(q.len / f / .62, .62, 1) / .70; q.pw = f * .142 * cl(q.len / f / .5, .6, 1); q.ph = i * 1.7; q.ox = q.oy = q.vx = q.vy = 0; q.wig = 0; q.sang = false; q.w1 = 0;
    });
    GD.forEach(function (d) { d.ta = 1.7 + d.o * every + .3; last = Math.max(last, d.ta); }); GC.forEach(function (c) { c.ta = 1.7 + c.t * every + (c.sign ? .5 : 0); last = Math.max(last, c.ta); }); LN.forEach(function (l) { l.ta = 0; [GS, GD, GC].forEach(function (z) { z.forEach(function (q) { if (q.l === l) l.ta = Math.max(l.ta, q.ta); }); }); }); WEND = last;
    GW = new Float32Array(GS.length * (GSEG - 1) * 72); GP = new Float32Array(GS.length * 37 * 72); if (old) { WT = 1e5; LN.forEach(function (l) { l.at = 1e5; }); } else WT = -1;
  }
  function burst(x, y, n, v) { if (RM) return; for (var i = 0; i < n && beads.length < 160; i++) { var a = rnd(0, TAU), q = rnd(.25, 1) * v * U; beads.push({ x: x, y: y, z: 0, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .8, vz: rnd(.6, 1.5) * v * 1.5 * U, k: rnd(2, 7) * Math.sqrt(U) * Math.pow(Math.random(), .8) + 1.4, t: 0 }); } }
  function goldStep(dt, t) {
    aim[0] += (ptr[0] - aim[0]) * Math.min(1, dt * 4); aim[1] += (ptr[1] - aim[1]) * Math.min(1, dt * 4);
    beads.forEach(function (p) { p.t += dt; p.vz -= 760 * U * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0 && !p.wet) { p.wet = true; if (p.k > 4.5 * Math.sqrt(U)) ring(p.x, p.y, .16); } }); beads = beads.filter(function (p) { return !p.wet; });
    sweep += dt * .95; if (phase === 'end' && !RM) { nextSweep -= dt; if (nextSweep < 0) { nextSweep = 6.5; sweep = -.35; } if (Math.random() < dt * 3 && GS.length && sparks.length < 6) { var q = GS[Math.random() * GS.length | 0], i = Math.random() * 40 | 0; sparks.push({ x: q.st.x[i] + rnd(-1, 1) * q.pw * .8, y: q.st.y[i] + rnd(-1, 1) * q.pw * .8, t: 0, k: q.pw * rnd(1.6, 3.2) }); } } sparks = sparks.filter(function (p) { return (p.t += dt) < .9; });
    if (phase === 'write' && RM) WT = 1e5;
    if (phase === 'write' && !RM) { WT += dt; fish.forEach(function (f) { if (f.i > (land ? 9 : 6)) { f.al = Math.max(0, f.al - dt * .9); f.z0 = 1; if (!f.al) f.on = false; } }); }
    /* a finger in the water pushes the letters; every fish finds its place again */
    var hand = id !== null && lead || id !== null && moved >= 10 ? [px, py] : null; GS.forEach(function (q) { if (WT < q.ta) return; if (hand) { var m = q.st, dx = m.x[20] - px, dy = m.y[20] - py, d = Math.hypot(dx, dy) || 1, r = Math.max(BL * .62, FS * .9); if (d < r) { var e = (1 - d / r) * 900 * U * dt; q.vx += dx / d * e; q.vy += dy / d * e; q.wig = Math.min(1, q.wig + dt * 5); } } q.vx += (-q.ox * 34 - q.vx * 6.2) * dt; q.vy += (-q.oy * 34 - q.vy * 6.2) * dt; q.ox += q.vx * dt; q.oy += q.vy * dt; q.wig = Math.max(0, q.wig - dt * .9); });
    if (phase === 'write') GS.forEach(function (q, i) { var x = q.ta - WT; if (!q.sang && x < .22) { q.sang = true; if (i % Math.max(2, GS.length / 9 | 0) === 0) play('ink', .30, rnd(.9, 1.25)); if (!RM && i % 2 === 0) { var e = q.p[q.p.length - 1]; burst(e[0], e[1], 2, 90); } } if (x > 0 && x < 1.1 && Math.random() < dt * 5) { K_at(q.path, q.path.L - behind(q, x) - q.len * .6); blot(tmp[0], tmp[1], q.len * .20, .22, [1, .7, .3]); } });
  }
  function K_at(l, d) { window.KoiLetters.at(l, d, tmp); return tmp; }
  /* how far it still has to swim, x seconds before it arrives */
  function behind(q, x) { return x > 0 ? q.unit * 3.6 * x * x / (x + .55) : 0; }
  /* one strip: points, lengthwise position, half width, then what the painter wants to know */
  function strip(B, n, p, m, hw, u, b0, b1, b2, b3, al, both) {
    for (var j = 0; j < m; j++) { var a = p[Math.max(0, j - 1)], b = p[Math.min(m - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; p[j][2] = -(b[1] - a[1]) / l; p[j][3] = (b[0] - a[0]) / l; }
    for (j = 0; j < m - 1; j++) for (var c = 0; c < 6; c++) { var i = j + (c === 2 || c === 3 || c === 5 ? 1 : 0), z = p[i], s = c === 0 || c === 2 || c === 3 ? -1 : 1; B[n++] = z[0] + z[2] * hw * s; B[n++] = z[1] + z[3] * hw * s; B[n++] = u(i); B[n++] = both ? s * hw : s > 0 ? 1 : 0; B[n++] = b0; B[n++] = b1; B[n++] = b2; B[n++] = b3; B[n++] = z[2]; B[n++] = z[3]; B[n++] = al; B[n++] = 0; } return n;
  }
  function school(t) {
    var nw = 0, np = 0, show = phase === 'write' || phase === 'done' || phase === 'end', a = RM ? LV : 1; if (!show || a <= 0) return [0, 0];
    GS.forEach(function (q) {
      var x = q.ta - WT, back = behind(q, x), e = ez((WT - q.ta + .5) / 1), all = q.len * 1.2, i, p; if (back > q.path.L + all) return; var ox = q.ox, oy = q.oy;
      /* the gold runs out from under it */
      var g = ez((WT - q.ta + .45) / .57); if (g > .02) { var ln = q.len * g, w = q.pw * 1.95; p = []; for (i = 0; i < 38; i++) { var d = -w + (ln + 2 * w) * i / 37; K_at(q.st, d); p.push([tmp[0] + ox * .55, tmp[1] + oy * .55, 0, 0]); } np = strip(GP, np, p, 38, w, function (i) { return -w + (ln + 2 * w) * i / 37; }, ln, q.pw, a, 0, 0, true); }
      if (q.mark || q.len < FS * .33) return; /* accents and commas are gold alone */
      var head = q.path.L - back + (RM ? 0 : Math.sin(t * 2.1 + q.ph) * FS * .010 * e), amp = (1 - e * .72 + q.wig * .8) * (RM ? .4 : 1); p = []; for (i = 0; i < GSEG; i++) { var k = i / (GSEG - 1); K_at(q.path, head + q.len * .02 - k * all); p.push([tmp[0] + ox, tmp[1] + oy, 0, 0]); }
      for (i = 0; i < GSEG; i++) { k = i / (GSEG - 1); var A = p[Math.max(0, i - 1)], B = p[Math.min(GSEG - 1, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, v = Math.sin(k * 5.6 - (RM ? 0 : t * (9.4 - e * 3)) - q.ph) * (.010 + .085 * Math.pow(k, 1.9)) * q.len * amp; p[i][4] = p[i][0] - (B[1] - A[1]) / l * v; p[i][5] = p[i][1] + (B[0] - A[0]) / l * v; } p.forEach(function (z) { z[0] = z[4]; z[1] = z[5]; });
      nw = strip(GW, nw, p, GSEG, q.hw, function (i) { return 1 - i / (GSEG - 1); }, q.k, cl(x * .28, 0, .75), 1, 1, a * cl((2.6 - x) * 2));
    }); return [nw, np];
  }
  /* where the clouds, the lanterns and the moon hang: parts of the screen, then sizes by its short side */
  var SKY = { t: [[1, .02, .035, .74], [2, 1.0, .165, .50], [0, .03, .955, .92], [1, 1.02, .90, .72]], w: [[1, .06, .06, .62], [2, .95, .20, .50], [0, .08, .97, .86], [1, .92, .95, .80], [2, .50, 1.02, .62]] };
  var LAMP = { t: [[.10, -.06, .235, 0], [.955, .10, .20, 1.4], [.955, .63, .15, 2.6]], w: [[.10, -.05, .44, 0], [.90, -.10, .38, 1.4], [.79, -.20, .30, 2.6]] };
  function goldScene(s, t) {
    var M = Math.min(W, H * .62) * (land ? 1.05 : 1), q = RM ? 4 : t, sc = school(t), still = P.isRecipient ? 1 : .8; s.word = GW; s.plate = GP; s.nw = sc[0]; s.np = sc[1]; s.U = U; s.sweep = RM ? 9 : sweep; s.dust = part;
    s.light = [Math.sin(q * .42) * .09 + aim[0] * .20, Math.cos(q * .33) * .07 + aim[1] * .16]; s.moon = land ? { x: W * .74, y: H * .33, r: H * .30, o: .95 } : { x: W * .70, y: H * .25, r: W * .37, o: .95 };
    s.clouds = (land ? SKY.w : SKY.t).map(function (c, i) { var w = c[3] * M, x = c[1] * W + (RM ? 0 : Math.sin(q * .10 + i * 2) * 7 * U), y = c[2] * H; return { i: c[0], x: x, y: y, w: w, h: w / CUT[c[0]], o: 1 }; });
    s.lamps = (land ? LAMP.w : LAMP.t).map(function (l) { var h = l[2] * H, x = l[0] * W, y = l[1] * H - h * .36, b = lap(x, y + h * .6), a = RM ? 0 : Math.sin(q * .9 + l[3]) * .045 + b[0] * .003; return { x: x, y: y, h: h, w: h * .44, a: a, gx: x - Math.sin(a) * h * .56, gy: y + h * .56, on: .92 + .08 * Math.sin(q * 3.1 + l[3] * 5) * still }; });
    s.cuts = GC.map(function (c) { var e = phase === 'write' || phase === 'done' || phase === 'end' ? RM ? LV : ez((WT - c.ta + .3) / .6) : 0; return { x: c.x, y: c.y + (c.sign ? 0 : (1 - e) * FS * .25), w: c.w, h: c.h, cut: c.cut, o: e, k: c.sign ? 1 : .8 + .2 * e }; });
    s.beads = beads.map(function (p) { var v = Math.hypot(p.vx, p.vz * .55 - p.vy); return { x: p.x, y: p.y - p.z * .55, k: p.k * (1 + p.z / (900 * U)), l: 1 + Math.min(1.6, v / (330 * U)), a: Math.atan2(p.vx, p.vz * .55 - p.vy), o: 1 }; }); GD.forEach(function (d) { var e = phase === 'write' || phase === 'done' || phase === 'end' ? RM ? LV : ez((WT - d.ta + .2) / .35) : 0; if (e > 0) s.beads.push({ x: d.x, y: d.y - (1 - e) * FS * .8, k: FS * .215, l: 1, a: 0, o: e }); });
    s.sparks = sparks.map(function (p) { return { x: p.x, y: p.y, k: p.k, o: Math.sin(p.t / .9 * Math.PI) }; });
  }

  /* ---------- Pads and petals ride the ripples, and make room for the words ---------- */
  var LEAF = [[-.03, .235, .46, 0, .3], [1.03, .30, .42, 1, 5.2], [-.04, .93, .56, 1, .2], [.98, .97, .50, 2, 4.2], [1.0, .015, .30, 2, 1.1]], WIDE = [[.02, .20, .50, 0, .3], [1.0, .32, .46, 1, 5.2], [.03, .97, .62, 1, .2], [.95, 1.0, .56, 2, 4.2], [.86, .0, .34, 2, 1.1], [.17, 1.03, .30, 0, 2.2]];
  function lap(x, y) { var bx = 0, by = 0; rings.forEach(function (r) { var dx = x / H - r[0], dy = y / H - r[1], d = Math.hypot(dx, dy), w = Math.exp(-Math.abs(d - r[2] * .2) * 9) * Math.exp(-r[2] * 1.2) * r[3]; bx += dx / (d + .01) * w * 8; by += dy / (d + .01) * w * 8; }); return [bx, by]; }
  function pads(t) {
    var M = Math.min(W, H * .62) * (land ? .95 : 1); return (land ? WIDE : LEAF).map(function (l, i) {
      var x = l[0] * W, y = l[1] * H, k = l[2] * M * 1.12, r = k * .43; if (BOX && part) { var nx = cl(x, BOX[0] - 16, BOX[2] + 16), ny = cl(y, BOX[1] - 6, BOX[3] + 6), dx = x - nx, dy = y - ny, d = Math.hypot(dx, dy); if (d < r) { var ux = d > 1 ? dx / d : x > W / 2 ? 1 : -1, uy = d > 1 ? dy / d : 0; if (Math.abs(ux) < .3) uy = y > H / 2 ? 1 : -1; x += ux * (r - d) * part; y += uy * (r - d) * part; } }
      var b = lap(x, y); return { i: l[3], k: k, x: x + b[0] + (RM ? 0 : Math.sin(t * .4 + i) * 4), y: y + b[1] + (RM ? 0 : Math.cos(t * .33 + i * 1.7) * 4), a: l[4] + (RM ? 0 : Math.sin(t * .31 + i * 2) * .05) + b[0] * .004 };
    });
  }
  function drift(t, dt) {
    petals.forEach(function (p, i) {
      if (!RM) { var b = lap(p.x, p.y); p.vx += (b[0] * 2.4 + Math.sin(t * .21 + p.p) * 2.2) * dt * 3; p.vy += (b[1] * 2.4 + Math.cos(t * .17 + p.p * 2) * 2.2) * dt * 3; if (part && BOX && p.x > BOX[0] - p.k && p.x < BOX[2] + p.k && p.y > BOX[1] - p.k && p.y < BOX[3] + p.k) { var up = p.y < (BOX[1] + BOX[3]) / 2 ? -1 : 1; p.vy += up * 90 * dt * part; } p.vx *= Math.exp(-dt * .9); p.vy *= Math.exp(-dt * .9); p.x += p.vx * dt; p.y += p.vy * dt; p.a += (.03 + p.vx * .004) * dt; var m = p.k * .5; if (p.x < m) p.vx += 26 * dt; if (p.x > W - m) p.vx -= 26 * dt; if (p.y < m) p.vy += 26 * dt; if (p.y > H - m) p.vy -= 26 * dt; }
      p.o = p.o === undefined ? 1 : p.o; var inn = BOX && p.x > BOX[0] - p.k * .3 && p.x < BOX[2] + p.k * .3 && p.y > BOX[1] - p.k * .3 && p.y < BOX[3] + p.k * .3 && part > .5; p.o = cl(p.o + (inn ? -1 : 1) * (RM ? 1 : dt * .8), 0, 1);
    });
    return C === 'night' ? flies.map(function (p) { return { x: W * (p.x + (RM ? 0 : Math.sin(t * .23 * p.s + p.p) * .06)), y: H * (p.y + (RM ? 0 : Math.cos(t * .19 * p.s + p.p * 2) * .05)), k: BL * .42 * p.s, o: RM ? .6 : Math.pow(.5 + .5 * Math.sin(t * 1.1 * p.s + p.p * 3), 2) * .9 }; }) : [];
  }

  /* ---------- Every frame ---------- */
  var last = performance.now(), t0 = last, slow = 0, seenN = 0, crawl = 0, skip = false, GN = { jade: 0, dusk: 1, night: 2, gold: 3 }, DEEP = { jade: [.50, .78, .77], dusk: [.86, .66, .66], night: [.09, .17, .34], gold: [.02, .01, .01] };
  /* The show runs on the real clock. When frames come slowly the time since the last one is worked through in small steps, so nothing
     turns into slow motion. A page that was out of sight, or stood still for some seconds, goes on where it was. */
  var STEP = 1 / 30, AWAY = 2500, fresh = true; document.addEventListener('visibilitychange', function () { fresh = true; });
  function tick(ts) {
    requestAnimationFrame(tick); if (!P.seen || !P.state) { last = ts; return; } if (!P.isRecipient && phase === 'done' && (skip = !skip)) return;
    if (fresh) last = ts - 16; var ms = ts - last, dt = Math.max(0, ms > AWAY ? 16 : ms) / 1000, t = (ts - t0) / 1000; last = ts; fresh = !ready; if (!ready) return; size(); if (!W) return;
    /* A slow phone gets fewer pixels, a step at a time. Six frames in a row under five a second, or under ten with the fewest pixels: the simple picture takes over. */
    crawl = ms < 200 ? 0 : crawl + 1; if (crawl > 5 && !F2) { simple(); return; }
    if ((P.isRecipient || trying) && ms < 200) { slow += ms; if (++seenN === 50) { if (slow / 50 > 36 && Q > .55) { Q *= .80; size(); } else if (slow / 50 > 100 && !F2) { simple(); return; } slow = seenN = 0; } }
    var n = Math.max(1, Math.ceil(dt / STEP - .1)), i; for (i = 0; i < n; i++) { step(dt / n, t); if (i < n - 1) fish.forEach(function (f) { if (f.on) spine(f, t); }); /* the body follows the path, not a short cut */ }
    paint(t, dt);
  }
  /* one small step of the show */
  function step(dt, t) {
    if (isGold() && G) goldStep(dt, t);
    tP += dt; idle += dt; zoom += (1 - zoom) * Math.min(1, dt * .9); RV = Math.min(1, RV + dt / 2.5); if (id === null) lead = auto ? lead : null; rings.forEach(function (r) { r[2] += dt; });
    if (phase === 'intro') { if (tP > (trying ? .2 : .7)) say((TO ? TO + ', the' : 'The') + ' koi are hungry.'); if (tP > (trying ? 1.1 : RM ? 1.8 : 3.1)) { phase = 'feed'; tP = 0; idle = 0; say((TO ? TO + ', the' : 'The') + ' koi are hungry.\nTap the water.'); helper(true); if (RM || trying) shy(false); } }
    /* a ring keeps opening where a tap would do some good; a line of paint shows the drag */
    if (phase === 'feed' && !V && id === null && !RM && (taps += dt) > 2.1) { taps = 0; ring(W * .5, H * .52, .8); }
    if (phase === 'stir' && id === null && !auto && !RM && tP > 1.0) { var u = tP * .55 % 1.9; if (u < 1) { var hx = W * (.5 - .27 * Math.cos(u * Math.PI)), hy = H * (.55 - .10 * Math.sin(u * TAU)); if (Math.random() < dt * 50) blot(hx, hy, BL * .085, .62, isGold() ? [1, .7, .3] : C === 'night' ? [.62, .80, 1] : [.10, .36, .52]); } }
    if ((phase === 'feed' || phase === 'stir') && idle > 8 && id === null && !auto && $('help').classList.contains('is-shy')) shy(false);
    if (auto) { auto += dt; var o = Math.min(1, auto / 2.4), ang = o * TAU * 1.25 - 2.4, ax = W / 2 + Math.cos(ang) * Math.min(W * .30, H * .3), ay = H * .52 + Math.sin(ang) * H * .15; if (lead) { wade(ax, ay, ax - lead[0], ay - lead[1]); stir += Math.hypot(ax - lead[0], ay - lead[1]) * 2 / (W + H); } else play('swirl', .4); lead = [ax, ay]; if (o >= 1) stir = 9; }
    if (phase === 'stir' && stir > (trying ? .7 : land ? .85 : 1.1) && tP > 1.8) gather();
    if (phase === 'write') {
      part = Math.min(1, part + dt / (RM ? .1 : 1.4)); LV = RM ? Math.min(1, LV + dt * 1.6) : 1;
      if (isGold() && G) LN.forEach(function (l) { l.at = RM || WT > l.ta + .1 ? 1e5 : -1e4; }); else
      LN.forEach(function (l, i) { var up = LN[i - 1]; l.t0 += !up || up.at > (up.x0 + up.x1) / 2 ? dt : 0; if (l.t0 > 5 && l.at < 1e4) l.at = Math.max(l.at, l.x0) + W * .7 * dt; if (l.at > l.x1 + l.f * 3 && l.at < 1e4) l.at = 1e5; if (l.at >= 1e5) l.dry = (l.dry || 0) + dt; });
      if (LN.every(function (l) { return l.at > l.x1; }) && (hold += dt) > (RM ? .7 : 1.1)) { phase = 'end'; tP = 0; tell(); play('bloom', .55); mix(); if (isGold()) { sweep = -.35; burst(W / 2, H * .46, 40, 300); } if (P.isRecipient) { P.end(true); if (byKey) $('btn-back').focus({ preventScroll: true }); } if (trying) { clearTimeout(enough); enough = setTimeout(function () { if (trying) T.done(); }, RM ? 700 : 1500); } }
    } else hold = 0;
    /* They wanted more: the words can be stirred. When the hand has been still for a while, or never came, that was all of it. */
    if (trying && more && phase === 'end') { more += dt; if (idle < .1) { if (shown) say(''); touched = true; } if (id === null && (touched ? idle > 2.6 && more > 5 : more > 12)) { more = 0; say(''); T.done(true); } }
    if (!RM) fish.forEach(function (f) { if (f.on) swim(f, dt, t); }); else fish.forEach(function (f) { f.al = cl(f.al + (f.on ? 1 : -1) * dt * 1.6); if (phase === 'write' && !f.home) { f.al -= dt * 4; if (f.al <= .02) { f.home = true; var q = f.i / fish.length * TAU, r0 = orbit(f, q), r1 = orbit(f, q + .05); f.z = f.z0; put(f, r0[0], r0[1], Math.atan2(r1[1] - r0[1], r1[0] - r0[0]), .4); } } });
    food.forEach(function (p) { p.t += dt; if (!RM) { p.x += Math.cos(p.v) * dt * 1.5; } }); if (RM) food = food.filter(function (p) { return p.t < 1.4; }); food = food.filter(function (p) { return p.t < 14; });
  }
  var hold = 0;
  function paint(t, dt) {
    var nf = shoal(t), pd = pads(t), fl = drift(t, dt), la = LN.length ? LN[LN.length - 1].at : 0, at = [la, la, la, la, la, la]; LN.forEach(function (l) { at[l.li] = l.at; });
    var fd = food.filter(function (p) { return p.t >= p.d; }).map(function (p) { var k = cl((p.t - p.d) * 6); return { x: p.x, y: p.y, k: p.r * (2.2 + (1 - k) * 3), v: p.v, a: k * cl((14 - p.t) / 2) }; });
    var s = { G: GN[C], t: RM ? 4 : t, dt: dt, push: push.splice(0, 14), ink: ink.splice(0, 14), fade: phase === 'stir' ? .20 : phase === 'end' ? .5 : .30, L: LV, at: at, fish: VB, nf: nf, BL: BL, lod: Math.log2(1024 / (BL * .92 * D)), deep: DEEP[C], food: fd, pads: pd, petals: petals, flies: fl, zoom: zoom, RV: RV, edge: cl(Math.min(W, H) * .022, 7, 17), rings: rings.reduce(function (a, r) { return a.concat(r); }, []) };
    if (isGold() && G) goldScene(s, t);
    if (G) { if (LV <= 0 && phase !== 'write') s.L = 0; G.draw(s); } else if (F2) { g.setTransform(D, 0, 0, D, 0, 0); F2.draw(g, W, H, s, { fish: order, LN: LN, FACE: FACE, C: C, pads: pd, rings: rings, seg: SEG }); }
  }

  /* ---------- Keeping the pond: a picture in the shape of their own screen ---------- */
  function picture() {
    var k = Math.min(3, Math.sqrt(3.6e6 / (W * H)), 2400 / Math.max(W, H)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.round(W * k); c.height = Math.round(H * k); var t = (last - t0) / 1000;
    if (G) { var o = D; D = k; cv.width = c.width; cv.height = c.height; G.size(W, H); words(); paint(t, 0); x.drawImage(cv, 0, 0); D = o; size(true); paint(t, 0); } else { x.setTransform(k, 0, 0, k, 0, 0); var m = g; g = x; var d = D; D = k; paint(t, 0); g = m; D = d; x.setTransform(1, 0, 0, 1, 0, 0); }
    var z = Math.max(18, 13 * k); x.font = '600 ' + z + 'px "Bricolage Grotesque", sans-serif'; x.textAlign = 'center'; x.fillStyle = C === 'night' || isGold() ? 'rgba(255,246,226,.78)' : 'rgba(14,44,62,.72)'; x.fillText('surprisebylink.com', c.width / 2, c.height - Math.max(30, 26 * k)); return c;
  }
  $('btn-save').addEventListener('click', function () {
    var b = this, tx = 'Save as wallpaper', say2 = function (s) { b.textContent = s; setTimeout(function () { b.textContent = tx; }, 2200); }, c = picture(); window.__koi.saved = [c.width, c.height];
    c.toBlob(function (x) {
      if (!x) { say2('Could not save'); return; } var f = null; try { f = new File([x], 'koi-pond.jpg', { type: 'image/jpeg' }); } catch (e) {}
      function down() { var a = document.createElement('a'), u = URL.createObjectURL(x); a.href = u; a.download = 'koi-pond.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); say2('Saved'); }
      if (f && coarse() && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { say2('Done'); }, function (e) { if (e.name !== 'AbortError') down(); }); else down();
    }, 'image/jpeg', .92);
  });

  /* ---------- Try it first: one handful, one stir, and the koi write what is in the form now ---------- */
  var enough = 0, more = 0, touched = false;
  function again(m) { clearTimeout(enough); more = 0; touched = false; id = null; document.body.classList.remove('is-more'); MSG = m; if (!ready) return; size(true); reset(!live()); }
  document.addEventListener('try:start', function () { trying = true; hear(); again(P.state.m || 'Good luck tomorrow'); });
  document.addEventListener('try:more', function () { more = .001; touched = false; idle = 1; document.body.classList.add('is-more'); say(coarse() ? 'Draw your finger through the words.' : 'Drag through the words.'); });
  document.addEventListener('try:stop', function () { trying = false; mix(); if (!P.isRecipient) again(P.state.m || 'Your words here'); });

  /* ---------- The form: how much room is left, and what a long line will do ---------- */
  var box = $('f-m'), left = $('m-left');
  function room() {
    var v = box.value.replace(/\s+/g, ' ').trim(), n = v.length, long = v.split(' ').reduce(function (a, w) { return Math.max(a, w.length); }, 0);
    left.textContent = n >= MAX.m ? 'That is all the room there is: ' + MAX.m + ' characters.' : long > 13 ? 'One very long word makes all the letters smaller.' : n > 26 ? n + ' of ' + MAX.m + '. Still easy to read, but fewer words come out bigger.' : n + ' of ' + MAX.m + ' characters.'; left.classList.toggle('is-full', n >= MAX.m || long > 13);
  }

  P = window.SurprisePlay({
    key: 'd', first: 'words', share: ['The koi are hungry', 'Tap the water and see what they write.'],
    title: function (s) { return (s.to ? s.to + ', the' : 'The') + ' koi are hungry'; },
    read: function (v, r) { return { m: v('f-m'), to: v('f-to'), f: v('f-from'), c: r('water') }; },
    normalize: function (d) { return { m: P.text(d.m, MAX.m), to: P.text(d.to, MAX.n), f: P.text(d.f, MAX.n), c: WATER.indexOf(d.c) >= 0 ? d.c : 'jade' }; },
    pack: function (s) { var o = { m: s.m }; ['to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'jade') o.c = s.c; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write the words first']; },
    /* While the words are being written the finished pond is on show; the last step plays it from the start. */
    show: function (s, step) {
      if (trying) T.stop();
      var m = s.m || 'Your words here', same = !wordsDue && MSG === m && FROM === s.f && (C === 'night') === (s.c === 'night') && isGold() === (s.c === 'gold'), was = C; MSG = m; TO = s.to; FROM = s.f; C = s.c; if (isGold() !== (was === 'gold')) { W = 0; if (F2 || HAVE[kind()]) ready = true; } room(); load(); clearTimeout(wordsLater);
      if (ready && !W) { size(true); reset(!P.isRecipient && step !== 'send'); return; }
      if (!ready) return; var done = !P.isRecipient && step !== 'send'; if (!same) { if (P.isRecipient || !done) words(); else { wordsDue = true; wordsLater = setTimeout(words, 90); } } if (!done || phase !== 'done') reset(done); else tell();
    }
  });
  P.start(); if (ready) begin(); requestAnimationFrame(tick);
  window.__koi = { get push() { return GS.length && Math.max.apply(null, GS.map(function (q) { return Math.hypot(q.ox, q.oy); })).toFixed(1); }, get beads() { return beads.length; }, get trying() { return trying; }, get phase() { return phase; }, get fed() { return V; }, get stir() { return stir; }, get ready() { return ready; }, get flat() { return !!F2; }, get wet() { return !!(G && G.wet); }, get water() { return C; }, get lines() { return LN.map(function (l) { return { t: l.t, f: l.f, x0: l.x0, x1: l.x1, y: l.by, sign: !!l.sign, at: l.at }; }); }, get box() { return BOX; }, get px() { return [cv.width, cv.height, Q]; }, get fish() { return fish.map(function (f) { return { x: f.x, y: f.y, d: f.d, v: f.v, om: f.om, L: f.L, on: f.on, al: f.al }; }); }, get sounds() { return Object.keys(BUF).sort().join(); }, get audio() { return AC && AC.state; } };
})();
