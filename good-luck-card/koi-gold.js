/* The gold pond: black lacquer, gold leaf and enamel koi. The fish, clouds, lanterns and moon were modeled and rendered beforehand;
   here they are lit again on every frame, so the gold catches the light as things move. Fetched only when somebody picks this water.
   window.KoiGold(K) borrows the pond's own canvas; K holds the parts it shares with koi-gl.js. */
window.KoiGold = function (K) {
  'use strict';
  var gl = K.gl, mk = K.mk, use = K.use, box = K.box, fill = K.fill, bind = K.bind, UP = K.UP, DOWN = K.DOWN;
  /* matcap: what a polished ball would mirror in this direction. Left half gold, right half enamel. n is x right, y up. */
  var LIT = 'uniform sampler2D B;uniform vec2 LO;vec3 ball(vec2 n,float s,float l){n=(n+LO)*.94;n/=max(1.,length(n)/.94);vec2 q=vec2((n.x*.5+.5)*.5,.5-n.y*.5);q.x=clamp(q.x,.012,.488)+s*.5;return textureLod(B,q,l).rgb;}vec3 gold(vec2 n,float l){vec3 c=ball(n,0.,l);float d=max(0.,dot(normalize(vec3(n,.9)),normalize(vec3(-.45,.62,.75))));return c*vec3(.86,.84,.72)+vec3(.66,.38,.09)*pow(d,1.6)+vec3(.09,.036,.006);}';
  var POND, FISH, PLATE, SPR, POST;
  try {
    /* Black water: the moon lying in it, thin gold lines that drift like currents, a dusting of gold, and powder where a finger or a fish has stirred. */
    POND = mk(DOWN, 'in vec2 u;out vec4 o;uniform sampler2D M,I,N,V;uniform vec2 S;uniform float T,DU;uniform vec4 P[8],MO,LN[4];' +
      'float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}' +
      'float dust(vec2 p,float z,float a){vec2 q=p/z,i=floor(q);float r=h(i+7.),k=h(i+31.);if(r>a)return 0.;vec2 c=vec2(h(i+3.),h(i+11.))*.6+.2;float d=length(q-i-c)*z,s=(.35+1.15*k*k);return smoothstep(s+.5,s-.4,d)*(.25+.75*k)*(.55+.45*sin(T*(.6+k*1.6)+k*40.));}' +
      'void main(){vec2 px=u*S,p=px/S.y;vec2 s=vec2(0.);float cr=0.;for(int i=0;i<8;i++){vec2 d=p-P[i].xy;float l=length(d),t=P[i].z,w=l-t*.20,a=P[i].w*exp(-abs(w)*24.)*exp(-t*1.25),y=sin(w*150.);s+=d/max(l,.001)*y*a;cr+=y*a;}' +
      'vec4 fl=texture(V,vec2(u.x,1.-u.y));vec2 q=p-fl.zw*.40+s*.010;float n1=ns(q*vec2(2.1,3.3)+vec2(T*.035,-T*.02)),n2=ns(q*vec2(4.6,7.4)+vec2(-T*.05,T*.04)+9.),n3=ns(q*9.+3.);vec2 wv=vec2(n1-.5,n2-.5);' +
      'vec3 c=mix(vec3(.010,.0065,.010),vec3(.050,.016,.008),smoothstep(.35,.95,n1)*.8);' +
      /* moon, broken by the water */
      'vec2 m=(p-fl.zw*.10+s*.007+wv*vec2(.008,.003)+vec2(sin(q.y*110.+T*1.3+n2*5.)*.0022,0.)-MO.xy)/MO.z*.5+.5;vec4 mt=texture(M,clamp(m,0.,1.))*step(0.,m.x)*step(m.x,1.)*step(0.,m.y)*step(m.y,1.);c=mix(c,pow(mt.rgb,vec3(1.25))*vec3(.80,.67,.38)*(.94+.06*sin(q.y*110.+T*1.3+n2*5.)),mt.a*MO.w);' +
      'c+=vec3(.30,.13,.035)*exp(-length((q-MO.xy)/MO.z)*1.15)*.38;' +
      /* lanterns glow in it */
      'for(int i=0;i<4;i++){vec2 d=(q+wv*vec2(.05,.02)-LN[i].xy)/vec2(.075,.15);c+=vec3(1.,.16,.035)*LN[i].w*.20*exp(-dot(d,d))*(.6+.4*sin(q.y*90.+T*2.+n2*9.));}' +
      /* currents */
      'float v=(n1*.78+n2*.22)*13.+fl.z*3.,f=abs(fract(v)-.5),w=fwidth(v);float ln=smoothstep(w*1.35,w*.45,f)*smoothstep(.36,.60,n3*.5+n1*.5);c+=vec3(1.,.56,.17)*ln*(.14+.50*smoothstep(.40,.75,n2))*(1.-.5*mt.a);' +
      'c+=vec3(1.,.70,.32)*(dust(px-fl.zw*S.y*.5,7.,.10+.25*n1)+dust(px-fl.zw*S.y*.5+40.,15.,.35))*(.35+DU*.55);' +
      /* stirred powder: glitter, not fog */
      'vec4 k=texture(I,vec2(u.x,1.-u.y)+vec2(s.x,-s.y)*.01);float g1=texture(N,px/150.+fl.zw*.8).g,g2=texture(N,px/61.-fl.zw).g,den=clamp(k.a*1.5,0.,1.);float gl=smoothstep(.60,.78,g1*.6+g2*.4+den*.18);c+=vec3(1.,.60,.20)*(den*den*.20+gl*den*(1.1+.6*sin(T*3.+g1*50.)));' +
      /* light running along each ripple */
      'c+=vec3(1.,.68,.32)*pow(max(0.,cr),4.)*2.2+vec3(.8,.30,.08)*pow(max(0.,cr),1.5)*.22;o=vec4(c,1.);}');
    /* A koi is a strip along its spine. The normal turns with the body, so scales and gold wires glint as it bends. */
    FISH = mk('in vec4 a;in vec4 b;in vec4 c;uniform vec2 S;uniform vec3 O;out vec2 q,fn,nr;flat out float k;out float dz,al;void main(){q=a.zw;k=b.x;dz=b.y;fn=b.zw;nr=c.xy;al=c.z;vec2 p=a.xy+O.xy;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}',
      'in vec2 q,fn,nr;flat in float k;in float dz,al;out vec4 o;uniform sampler2D X,Y;uniform vec4 M;uniform vec3 H;' + LIT + 'void main(){float s=q.y-.5,a=abs(s),f=s<0.?fn.x:fn.y;if(M.y<.5){float z=smoothstep(.44,.54,q.x)*smoothstep(.90,.84,q.x),b=max(0.,a-.192);a=mix(a,.192+b/f,z*step(.192,a));a=mix(a,a/(.70+.32*f),smoothstep(.34,.14,q.x));}if(a>.492)discard;' +
      'float y=.5+sign(s)*a;vec2 uv=vec2(q.x,(y*.985+.0075+k)/5.);if(M.x>0.){float g=textureLod(X,uv,M.w+3.2).a*M.x*al;o=vec4(H*g,g);return;}vec4 t=texture(X,uv,-.4);if(t.a<.01)discard;vec3 c=t.rgb/t.a,g=texture(Y,vec2(q.x,y),-.3).rgb;c=pow(c,vec3(1.45));' +
      /* r along the body, b across it (picture up is the q.y=0 side), g gold */
      'vec2 n=vec2(g.r,g.b)*2.-1.;vec2 e=normalize(nr),w=vec2(-e.y,e.x)*n.x-e*n.y;w.y=-w.y;float nz=sqrt(max(.02,1.-dot(w,w))),body=smoothstep(.80,.97,t.a);' +
      'float d=max(0.,dot(vec3(w,nz),normalize(vec3(-.45,.60,.72)))),r=max(0.,dot(vec3(w,nz),normalize(vec3(.85,-.25,.35))));vec3 l=c*(vec3(.17,.14,.135)+vec3(.98,.93,.84)*d+vec3(.50,.17,.06)*r*r);l=mix(l*.80,l,body);' +
      'l+=ball(w,1.,.6)*.55*body*(1.-g.g*.7);l=mix(l,gold(w,1.6)*.85,smoothstep(.25,.75,g.g)*(.35+.65*body));l*=1.-dz*.72;o=vec4(l,1.)*t.a*al*(1.-dz*.30);}');
    /* The gold each letter lies on: a drop of leaf, raised at the rim. */
    PLATE = mk('in vec4 a;in vec4 b;in vec4 c;uniform vec2 S;uniform vec3 O;out vec2 q,nr;out float l,w,al;void main(){q=a.zw;l=b.x;w=b.y;al=b.z;nr=c.xy;vec2 p=a.xy+O.xy;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}',
      'in vec2 q,nr;in float l,w,al;out vec4 o;uniform sampler2D N;uniform float G,T;' + LIT + 'void main(){float ox=max(-q.x,0.)-max(q.x-l,0.);float r=length(vec2(ox,q.y));if(G>.5){float g=exp(-pow(r/w,2.)*1.25)*al;o=G>1.5?vec4(vec3(1.,.36,.06)*g*.10,0.):vec4(vec3(.012,.004,.002)*g,g)*.92;return;}' +
      'vec2 e=normalize(nr),t=vec2(-e.y,e.x),dr=(-t*ox*sign(1.)+e*q.y)/max(r,.001);float n0=texture(N,(q+vec2(l*3.,w*7.))/90.).r,R=w*(.965+.07*n0),f=r/R,aa=1.3*fwidth(r)/R;float A=smoothstep(1.,1.-aa,f);if(A<=0.)discard;float k=smoothstep(.42,1.,f);vec2 n=dr*k*.97;n.y=-n.y;n+=(n0-.5)*.14;vec3 c=gold(n,1.5)*1.05;c*=1.-.55*smoothstep(.70,.40,f);o=vec4(c,1.)*A*al;}');
    /* A flat picture: hangs from a point, can be soft, tinted, or a cut from a larger sheet. */
    SPR = mk('in vec2 a;uniform vec2 S,K,V;uniform vec4 R,C;out vec2 q;void main(){q=C.xy+a*C.zw;vec2 p=(a-V)*K;p=vec2(p.x*R.w-p.y*R.z,p.x*R.z+p.y*R.w)+R.xy;gl_Position=vec4(p.x/S.x*2.-1.,1.-p.y/S.y*2.,0,1);}', 'in vec2 q;out vec4 o;uniform sampler2D X;uniform vec4 M;uniform vec3 H;void main(){vec4 t=texture(X,q,M.y);o=M.z>.5?vec4(H*t.a*M.x,t.a*M.x*M.w):vec4(t.rgb*H,t.a)*M.x;}');
    /* Lens: glow around bright gold, dark corners, a grain of film, and the lamp coming up at the start. */
    POST = mk(UP, 'in vec2 u;out vec4 o;uniform sampler2D X,N;uniform vec2 S;uniform float T,Z,RV,SW;uniform vec4 P[8];void main(){vec2 v=(u-.5)/Z+.5,p=vec2(v.x,1.-v.y)*S/S.y;vec2 s=vec2(0.);for(int i=0;i<8;i++){vec2 d=p-P[i].xy;float l=length(d),t=P[i].z,w=l-t*.20;s+=d/max(l,.001)*sin(w*105.)*P[i].w*exp(-abs(w)*24.)*exp(-t*1.25);}float wat=texture(X,v).a;vec2 q=v+s*.0075*vec2(S.y/S.x,-1.)*wat;vec3 c=texture(X,q).rgb;' +
      'vec3 b=vec3(0.);vec2 e=vec2(1.,S.x/S.y)*.012;for(int i=0;i<8;i++){float a=float(i)*.785;vec2 d=vec2(cos(a),sin(a));vec3 x=textureLod(X,v+d*e,3.).rgb+textureLod(X,v+d*e*2.6,4.5).rgb*.8;b+=x*smoothstep(.45,1.1,max(x.r,x.g)+.15*x.b);}c+=b*.020*vec3(1.,.74,.50);' +
      'float sw=u.x*.8+(1.-u.y)*.6,bd=exp(-pow((sw-SW)*6.,2.));c+=c*bd*.85*smoothstep(.10,.60,max(c.r,c.g));' +
      'float vg=length((u-vec2(.5,.52))*vec2(1.02,1.08));c*=1.-.62*smoothstep(.38,.80,vg);c*=smoothstep(0.,.5,RV*1.7-length((u-vec2(.5,.52))*S/S.y)*.9);c+=(texture(N,gl_FragCoord.xy/340.+fract(T*7.)).g-.5)*.014;c=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.05);o=vec4(c,1.);}');
  } catch (e) { if (window.console) console.warn('koi gold: ' + e.message); return null; }

  var TX = {}, A = null, W = 1, H = 1, dyn = gl.createBuffer(), TW = null, cv = gl.canvas, none = [0, 0, 1, 1], BLEND = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE], OVER = [gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA], ADD = [gl.ONE, gl.ONE, gl.ZERO, gl.ONE];
  function mode(m) { gl.blendFuncSeparate(m[0], m[1], m[2], m[3]); }
  function strips(list, n) { gl.bindBuffer(gl.ARRAY_BUFFER, dyn); gl.bufferData(gl.ARRAY_BUFFER, list.subarray(0, n), gl.DYNAMIC_DRAW); for (var i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); } }
  function lit(u, s) { bind(3, TX.ball); gl.uniform1i(u.B, 3); gl.uniform2f(u.LO, s.light[0], s.light[1]); gl.uniform2f(u.S, W, H); }
  /* o: x, y, w, h, angle, alpha, blur, pivot, cut, shade */
  function put(u, t, x, y, w, h, an, m, blur, vx, vy, cut, shade, solid, tint) { bind(0, t); gl.uniform4f(u.R, x, y, Math.sin(an || 0), Math.cos(an || 0)); gl.uniform2f(u.K, w, h); gl.uniform2f(u.V, vx === undefined ? .5 : vx, vy === undefined ? .5 : vy); gl.uniform4fv(u.C, cut || none); gl.uniform4f(u.M, m, blur || 0, shade ? 1 : 0, solid === undefined ? 1 : solid); gl.uniform3fv(u.H, shade || tint || [1, 1, 1]); fill(); }
  function swimmers(s, list, n, t, nt, word, ox, oy, sh) { strips(list, n); var u = use(FISH); lit(u, s); bind(0, t); bind(1, nt); gl.uniform1i(u.X, 0); gl.uniform1i(u.Y, 1); gl.uniform3f(u.O, ox || 0, oy || 0, 0); gl.uniform3f(u.H, 0, 0, 0); gl.uniform4f(u.M, sh || 0, word ? 1 : 0, 0, s.lod); gl.drawArrays(gl.TRIANGLES, 0, n / 12); }

  return {
    art: function (o) { ['swim', 'word', 'moon', 'lantern', 'cloud0', 'cloud1', 'cloud2', 'petal', 'glow', 'bead'].forEach(function (n) { TX[n] = K.pic(o[n], true); }); ['swimN', 'wordN', 'ball'].forEach(function (n) { TX[n] = K.pic(o[n], true); }); },
    size: function (w, h) { W = w; H = h; if (A) { gl.deleteTexture(A.t); gl.deleteFramebuffer(A.f); } A = K.fbo(cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, A.t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); },
    words: function (c) { if (TW) gl.deleteTexture(TW); TW = c ? K.pic(c, true) : null; },
    draw: function (s, vt, ink) {
      if (!A) return; var u, i, asp = H; gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, A.f); gl.viewport(0, 0, A.w, A.h);
      u = use(POND); box(); bind(0, TX.moon); bind(1, ink); bind(2, K.NT); bind(4, vt); gl.uniform1i(u.M, 0); gl.uniform1i(u.I, 1); gl.uniform1i(u.N, 2); gl.uniform1i(u.V, 4); gl.uniform2f(u.S, W, H); gl.uniform1f(u.T, s.t); gl.uniform1f(u.DU, s.dust); gl.uniform4fv(u.P, s.rings); gl.uniform4f(u.MO, s.moon.x / asp, s.moon.y / asp, s.moon.r / asp, s.moon.o);
      var g = []; for (i = 0; i < 4; i++) { var l = s.lamps[i]; g.push(l ? l.gx / asp : 9, l ? l.gy / asp : 9, 0, l ? l.on : 0); } gl.uniform4fv(u.LN, g); fill();
      gl.enable(gl.BLEND); mode(BLEND); if (s.nf) { swimmers(s, s.fish, s.nf, TX.swim, TX.swimN, 0, s.BL * .06, s.BL * .13, .55); swimmers(s, s.fish, s.nf, TX.swim, TX.swimN, 0); }
      function spr() { u = use(SPR); box(); gl.uniform1i(u.X, 0); gl.uniform2f(u.S, W, H); }
      spr(); s.food.forEach(function (p) { put(u, TX.bead, p.x, p.y, p.k, p.k, 0, p.a); }); s.petals.forEach(function (p) { put(u, TX.petal, p.x, p.y, p.k, p.k, p.a, p.o * .92, 0, .5, .5, null, null); });
      /* clouds and lanterns stand above the water */
      mode(OVER); s.clouds.forEach(function (c) { put(u, TX['cloud' + c.i], c.x + s.BL * .05, c.y + s.BL * .11, c.w * 1.02, c.h * 1.04, 0, .62 * c.o, 2.6, .5, .5, null, [0, 0, 0]); put(u, TX['cloud' + c.i], c.x, c.y, c.w, c.h, 0, c.o, -.4, .5, .5, null, null, 1, [.90, .86, .62]); });
      function lamp(l) { mode(ADD); put(u, TX.glow, l.gx, l.gy, l.h * 1.5, l.h * 1.5, 0, .16 * l.on, 0, .5, .5, null); mode(OVER); put(u, TX.lantern, l.x, l.y, l.w, l.h, l.a, 1, -.3, .5, 0, null, null, 1, [1, .84, .74]); }
      s.lamps.forEach(lamp);
      /* the letters: shadow, glow, gold, then the fish that swam into it */
      if (s.np) { strips(s.plate, s.np); u = use(PLATE); lit(u, s); bind(0, K.NT); gl.uniform1i(u.N, 0); gl.uniform1f(u.T, s.t); [[1, 3, 7, OVER], [2, 0, 0, ADD], [0, 0, 0, OVER]].forEach(function (m) { mode(m[3]); gl.uniform1f(u.G, m[0]); gl.uniform3f(u.O, m[1] * s.U, m[2] * s.U, 0); gl.drawArrays(gl.TRIANGLES, 0, s.np / 12); }); }
      mode(OVER); if (s.nw) { swimmers(s, s.word, s.nw, TX.word, TX.wordN, 1, s.BL * .015, s.BL * .03, .5); swimmers(s, s.word, s.nw, TX.word, TX.wordN, 1); }
      spr(); if (TW) s.cuts.forEach(function (c) { if (c.o > 0) put(u, TW, c.x, c.y, c.w * c.k, c.h * c.k, 0, c.o, -.3, .5, .5, c.cut); }); s.beads.forEach(function (p) { put(u, TX.bead, p.x, p.y, p.k, p.k * p.l, p.a, p.o); }); mode(ADD); s.sparks.forEach(function (p) { put(u, TX.glow, p.x, p.y, p.k, p.k, 0, p.o); });
      gl.disable(gl.BLEND); bind(0, A.t); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); u = use(POST); box(); bind(0, A.t); bind(1, K.NT); gl.uniform1i(u.X, 0); gl.uniform1i(u.N, 1); gl.uniform2f(u.S, W, H); gl.uniform1f(u.T, s.t); gl.uniform1f(u.Z, s.zoom); gl.uniform1f(u.RV, s.RV); gl.uniform1f(u.SW, s.sweep); gl.uniform4fv(u.P, s.rings); fill();
    }
  };
};

/* ---------- Letters made of fish: every stroke is a line one koi can lie along. x runs right, y up, a capital is 1 tall. ---------- */
window.KoiLetters = (function () {
  'use strict';
  function A(x, y, rx, ry, a, b, n) { var o = []; n = n || 10; for (var i = 0; i <= n; i++) { var t = (a + (b - a) * i / n) * Math.PI / 180; o.push([x + rx * Math.cos(t), y + ry * Math.sin(t)]); } return o; }
  var S = [[.08, 1], [.08, .5], [.08, 0]], TOP = [[-.02, .97], [.34, .97], [.70, .97]], LOW = [[-.02, .03], [.35, .03], [.74, .03]];
  function r6(p) { return p.map(function (q) { return [.78 - q[0], 1 - q[1]]; }); }
  var six = [[[.62, .985], [.34, .84], [.12, .58]].concat(A(.39, .32, .36, .315, 172, 285)), A(.39, .32, .36, .315, -85, 150)];
  var G = {
    A: [.80, [[.02, 0], [.21, .5], [.41, 1.02]], [[.36, 1], [.59, .5], [.79, 0]], [[.14, .30], [.40, .30], [.66, .30]]],
    B: [.78, S, [[-.02, .975], [.2, .975]].concat(A(.38, .745, .30, .23, 80, -80), [[.16, .515]]), [[.14, .50]].concat(A(.41, .265, .34, .24, 78, -80), [[-.02, .025]])],
    C: [.80, A(.44, .5, .42, .5, 45, 192), A(.44, .5, .42, .5, 170, 316)], D: [.80, S, [[-.02, .985]].concat(A(.27, .5, .50, .485, 90, -90), [[.05, .015]])],
    E: [.74, S, TOP, [[.02, .51], [.34, .51], [.62, .51]], LOW], F: [.70, S, TOP, [[.02, .50], [.34, .50], [.60, .50]]],
    G: [.82, A(.41, .5, .39, .5, 38, 190), A(.41, .5, .39, .5, 172, 352), [[.80, .44], [.62, .45], [.43, .45]]],
    H: [.80, S, [[.74, 1], [.74, .5], [.74, 0]], [[.14, .51], [.41, .51], [.68, .51]]], I: [.18, [[.09, 1], [.09, .5], [.09, 0]]],
    J: [.68, [[.60, 1], [.60, .62], [.60, .38]].concat(A(.33, .32, .27, .32, -8, -172, 8))], K: [.78, S, [[.76, 1], [.45, .69], [.15, .40]], [[.28, .56], [.52, .28], [.78, 0]]],
    L: [.72, S, LOW], M: [1.0, [[.07, 0], [.08, .5], [.11, 1]], [[.13, .98], [.31, .60], [.49, .20]], [[.52, .22], [.69, .60], [.87, .98]], [[.89, 1], [.92, .5], [.93, 0]]],
    N: [.82, [[.08, 0], [.08, .5], [.08, 1]], [[.10, .98], [.41, .5], [.72, .02]], [[.75, 0], [.75, .5], [.75, 1]]], O: [.80, A(.40, .5, .39, .5, 78, 268), A(.40, .5, .39, .5, 258, 448)],
    P: [.76, S, [[-.02, .975], [.2, .975]].concat(A(.41, .705, .33, .27, 80, -80), [[.16, .435]])], Q: [.84, A(.40, .5, .39, .5, 78, 268), A(.40, .5, .39, .5, 258, 448), [[.50, .28], [.67, .11], [.86, -.06]]],
    R: [.79, S, [[-.02, .975], [.22, .975]].concat(A(.42, .725, .31, .25, 80, -80), [[.18, .475]]), [[.34, .50], [.55, .27], [.79, 0]]],
    S: [.76, A(.39, .745, .33, .245, 32, 262), A(.38, .255, .35, .245, 86, -152)], T: [.80, [[0, .97], [.40, .97], [.80, .97]], [[.40, .90], [.40, .45], [.40, 0]]],
    U: [.80, [[.05, 1], [.05, .62]].concat(A(.40, .36, .35, .35, 180, 285, 8)), [[.75, 1], [.75, .62]].concat(A(.40, .36, .35, .35, 0, -112, 8))], V: [.80, [[0, 1], [.20, .5], [.39, 0]], [[.80, 1], [.60, .5], [.42, .04]]],
    W: [1.10, [[.02, 1], [.15, .5], [.28, 0]], [[.30, .04], [.42, .42], [.54, .82]], [[.57, .82], [.69, .42], [.81, .04]], [[.83, 0], [.96, .5], [1.08, 1]]], X: [.80, [[.02, 1], [.40, .5], [.78, 0]], [[.78, 1], [.40, .5], [.02, 0]]],
    Y: [.80, [[.01, 1], [.20, .74], [.40, .47]], [[.79, 1], [.60, .74], [.41, .49]], [[.40, .60], [.40, .3], [.40, 0]]], Z: [.78, [[0, .97], [.37, .97], [.75, .97]], [[.74, .90], [.40, .50], [.05, .10]], [[.02, .03], [.38, .03], [.78, .03]]],
    0: [.76, A(.38, .5, .36, .5, 78, 268), A(.38, .5, .36, .5, 258, 448)], 1: [.40, [[.02, .78], [.16, .88], [.29, 1]], [[.30, .98], [.30, .5], [.30, 0]]], 2: [.76, A(.37, .70, .34, .29, 165, -30).concat([[.36, .34], [.06, .06]]), [[0, .03], [.38, .03], [.76, .03]]],
    3: [.74, A(.34, .745, .33, .245, 150, -88), A(.34, .26, .37, .25, 86, -152)], 4: [.82, [[.56, 1], [.30, .66], [.03, .33]], [[0, .29], [.41, .29], [.82, .29]], [[.60, .98], [.60, .5], [.60, 0]]], 5: [.76, [[.10, .97], [.40, .97], [.70, .97]], [[.12, .94], [.10, .72], [.08, .50]], A(.35, .30, .38, .29, 122, -152)],
    6: [.78].concat(six), 7: [.76, [[0, .97], [.38, .97], [.76, .97]], [[.73, .90], [.50, .45], [.28, 0]]], 8: [.76, A(.38, .755, .29, .235, -84, 180).concat(A(.38, .755, .29, .235, 180, 262, 4).slice(1)), A(.38, .26, .36, .25, 96, 446, 16)], 9: [.78].concat(six.map(r6)),
    '-': [.46, [[.03, .46], [.23, .46], [.43, .46]]], '!': [.20, [[.10, 1], [.10, .66], [.10, .32]]], '?': [.70, A(.33, .74, .31, .25, 165, -62).concat([[.33, .40], [.33, .28]])], "'": [.16, [[.10, 1.02], [.09, .90], [.05, .76]]], ',': [.20, [[.13, .08], [.10, -.06], [.03, -.18]]], '+': [.66, [[.03, .47], [.33, .47], [.63, .47]], [[.33, .77], [.33, .47], [.33, .17]]], '/': [.60, [[.02, 0], [.29, .5], [.56, 1]]], '.': [.18], ':': [.18], ' ': [.40]
  };
  /* round drops of gold: the dots of ! ? . : and of an umlaut */
  var DOTS = { '.': [[.09, .07]], ':': [[.09, .16], [.09, .62]], '!': [[.10, .07]], '?': [[.33, .07]] };
  /* accents, counted from the middle of the letter */
  var MARK = { '\u0301': [[[-.10, 1.16], [.02, 1.24], [.15, 1.34]]], '\u0300': [[[.10, 1.16], [-.02, 1.24], [-.15, 1.34]]], '\u0302': [[[-.20, 1.15], [-.10, 1.25], [0, 1.33]], [[.20, 1.15], [.10, 1.25], [0, 1.33]]], '\u0303': [[[-.22, 1.18], [-.08, 1.29], [.08, 1.19], [.22, 1.30]]], '\u0327': [[[.02, -.06], [.09, -.18], [-.08, -.26]]], '\u030a': [A(0, 1.23, .11, .10, 90, 440)] }, MDOT = { '\u0308': [[-.16, 1.22], [.16, 1.22]] };
  return {
    /* {w, strokes, dots} for a letter it knows, or null */
    get: function (ch) {
      var d = ch.toUpperCase().normalize('NFD'), b = d[0], g = Object.prototype.hasOwnProperty.call(G, b) && G[b]; if (!g) return null; var o = { w: g[0], s: g.slice(1), n: g.length - 1, d: (DOTS[b] || []).slice(), up: 0 }, m = g[0] / 2;
      for (var i = 1; i < d.length; i++) { var k = MARK[d[i]], t = MDOT[d[i]]; if (!k && !t) return null; if (k) k.forEach(function (s) { o.s.push(s.map(function (p) { return [p[0] + m, p[1]]; })); }); if (t) t.forEach(function (p) { o.d.push([p[0] + m, p[1]]); }); if (d[i] !== '\u0327') o.up = 1; } return o;
    },
    /* A smooth line through the points that never ties itself in a knot (centripetal Catmull-Rom), with its running length */
    line: function (p, n) {
      var m = p.length, q = [[2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]]].concat(p, [[2 * p[m - 1][0] - p[m - 2][0], 2 * p[m - 1][1] - p[m - 2][1]]]), X = new Float32Array(n), Y = new Float32Array(n), D = new Float32Array(n);
      for (var j = 0; j < n; j++) {
        var x = j / (n - 1) * (m - 1), i = Math.min(m - 2, x | 0), f = x - i, a = q[i], b = q[i + 1], c = q[i + 2], d = q[i + 3], k = function (u, v) { return Math.sqrt(Math.max(1e-4, Math.hypot(u[0] - v[0], u[1] - v[1]))); }, t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d), t = t1 + (t2 - t1) * f;
        for (var z = 0; z < 2; z++) { var L = function (u, v, s, e) { return ((e - t) * u + (t - s) * v) / (e - s); }, a1 = L(a[z], b[z], 0, t1), a2 = L(b[z], c[z], t1, t2), a3 = L(c[z], d[z], t2, t3), b1 = L(a1, a2, 0, t2), b2 = L(a2, a3, t1, t3); (z ? Y : X)[j] = L(b1, b2, t1, t2); }
        D[j] = j ? D[j - 1] + Math.hypot(X[j] - X[j - 1], Y[j] - Y[j - 1]) : 0;
      }
      return { x: X, y: Y, d: D, n: n, L: D[n - 1] };
    },
    at: function (l, d, o) { var lo = 0, hi = l.n - 1; if (d <= 0) { var e = Math.max(.001, l.d[1]); o[0] = l.x[0] + (l.x[1] - l.x[0]) / e * d; o[1] = l.y[0] + (l.y[1] - l.y[0]) / e * d; return; } if (d >= l.L) { var h = Math.max(.001, l.d[hi] - l.d[hi - 1]); o[0] = l.x[hi] + (l.x[hi] - l.x[hi - 1]) / h * (d - l.L); o[1] = l.y[hi] + (l.y[hi] - l.y[hi - 1]) / h * (d - l.L); return; } while (hi - lo > 1) { var m = (lo + hi) >> 1; if (l.d[m] > d) hi = m; else lo = m; } var f = (d - l.d[lo]) / Math.max(1e-5, l.d[hi] - l.d[lo]); o[0] = l.x[lo] + (l.x[hi] - l.x[lo]) * f; o[1] = l.y[lo] + (l.y[hi] - l.y[lo]) * f; }
  };
})();
