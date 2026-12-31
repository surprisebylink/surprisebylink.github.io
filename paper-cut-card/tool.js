/* The papercuts. Everything is drawn inside one eighth of the sheet and mirrored, the way folded paper does it.
   Units: the sheet runs from -1 to 1. The eighth is the triangle (0,0) (1,0) (1,1): y = 0 and y = x are the folds. Whatever is painted is cut away. */
window.CutArt = (function () {
  'use strict';
  var PI = Math.PI;
  function pen(c) {
    var q = {
      c: c,
      at: function (x, y, r, s, f) { c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(s || 1, s || 1); f(q); c.restore(); return q; },
      out: function () { c.globalCompositeOperation = 'source-over'; return q; }, keep: function () { c.globalCompositeOperation = 'destination-out'; return q; },
      dot: function (x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); return q; },
      /* a moon: l long, w thick, b how far the inner edge bends */
      moon: function (x, y, l, w, rot, b) { return q.at(x, y, rot, 1, function () { b = b || 0; c.beginPath(); c.moveTo(-l / 2, 0); c.quadraticCurveTo(0, -2 * (b + w), l / 2, 0); c.quadraticCurveTo(0, -2 * b, -l / 2, 0); c.fill(); }); },
      drop: function (x, y, l, w, rot) { return q.at(x, y, rot, 1, function () { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(l * .35, -w * .1, l * .55, -w * .62, l * .8, -w * .5); c.bezierCurveTo(l * 1.07, -w * .34, l * 1.07, w * .34, l * .8, w * .5); c.bezierCurveTo(l * .55, w * .62, l * .35, w * .1, 0, 0); c.fill(); }); },
      leaf: function (x, y, l, w, rot) { return q.at(x, y, rot, 1, function () { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .45, -w, l, 0); c.quadraticCurveTo(l * .45, w, 0, 0); c.fill(); }); },
      line: function (w, f) { c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); f(c); c.stroke(); return q; },
      shape: function (f) { c.beginPath(); f(c); c.closePath(); c.fill(); return q; },
      /* saw teeth along an arc: the mark of a hand that knows its scissors */
      teeth: function (x, y, r, a0, a1, n, len, fat) {
        for (var i = 0; i < n; i++) {
          var a = a0 + (a1 - a0) * (i + .5) / n, h = Math.abs(a1 - a0) / n * (fat || .34), L = len * (.72 + .28 * Math.sin(PI * (i + .5) / n)), m = r + L * .4;
          c.beginPath(); c.moveTo(x + r * Math.cos(a - h), y + r * Math.sin(a - h)); c.quadraticCurveTo(x + m * Math.cos(a - h * .35), y + m * Math.sin(a - h * .35), x + (r + L) * Math.cos(a), y + (r + L) * Math.sin(a)); c.quadraticCurveTo(x + m * Math.cos(a + h * .35), y + m * Math.sin(a + h * .35), x + r * Math.cos(a + h), y + r * Math.sin(a + h)); c.closePath(); c.fill();
        } return q;
      },
      heart: function (x, y, s, rot) { return q.at(x, y, rot, s, function () { c.beginPath(); c.moveTo(0, .46); c.bezierCurveTo(-.70, .0, -.52, -.5, -.25, -.5); c.bezierCurveTo(-.1, -.5, 0, -.4, 0, -.25); c.bezierCurveTo(0, -.4, .1, -.5, .25, -.5); c.bezierCurveTo(.52, -.5, .70, 0, 0, .46); c.fill(); }); },
      ring: function (x, y, n, r, f, a0) { for (var i = 0; i < n; i++) q.at(x, y, (a0 || 0) + i * 2 * PI / n, 1, function () { q.at(r, 0, 0, 1, f); }); return q; }
    }; return q;
  }

  /* ---------- The frame: lobes along the side of the sheet, a round corner, lace just inside ---------- */
  var BAND = .845, N = 6, GAP = .84 / (N - .5), LR = .068, LX = .925, MINE = { x: .765, y: .765, r: .175 }; /* MINE: the corner they cut themselves */
  function edge(q) {
    var c = q.c, i; q.out(); c.fillRect(-.2, -.2, 1.9, 1.9); q.keep(); c.fillRect(-.3, -.3, .3 + LX, .3 + .66); c.fillRect(-.3, -.3, .3 + .66, .3 + LX);
    for (i = 0; i < 5; i++) { q.dot(LX, i * GAP, LR); q.dot(i * GAP, LX, LR); } q.shape(function () { c.moveTo(.5, .5); c.lineTo(.9, .6); c.lineTo(.9, .9); c.lineTo(.6, .9); }); q.dot(.80, .80, .182); for (i = -4; i <= 4; i++) q.dot(.80 + .176 * Math.cos(PI / 4 + i * .235), .80 + .176 * Math.sin(PI / 4 + i * .235), .0225); q.out();
  }
  function lace(q, kind) {
    for (var i = 0; i < 5; i++) { var y = i * GAP;
      if (kind === 'fan') { q.teeth(.905, y, .016, -1.15, 1.15, 5, .044, .34); q.dot(.897, y, .008); }
      else if (kind === 'heart') q.heart(.928, y, .066, -PI / 2);
      else if (kind === 'ice') { q.leaf(.878, y, .098, .014, 0); q.leaf(.905, y - .006, .042, .010, -.75); q.leaf(.905, y + .006, .042, .010, .75); }
      else q.drop(.876, y, .085, .046, 0);
      if (i < 4) q.dot(.885, y + GAP / 2, .0115);
    }
  }
  function side() { /* what the scissors follow, from the fold to the corner */
    var o = [], i, y, d, a; for (i = 0; i <= 46; i++) { y = i / 46 * .665; d = Math.abs(((y / GAP + .5) % 1 + 1) % 1 - .5) * GAP; o.push([Math.max(.935, LX + Math.sqrt(Math.max(0, LR * LR - d * d))), y]); }
    for (i = 0; i <= 10; i++) { a = -.62 + i / 10 * (PI / 4 + .62); o.push([.80 + .19 * Math.cos(a), .80 + .19 * Math.sin(a)]); } return o;
  }
  /* open ground between the ring around the words and the frame; whatever stands in it is put back afterwards */
  function ground(q, a0, a1) { var c = q.c; q.out(); q.shape(function () { c.arc(0, 0, .625, a0, a1); c.lineTo(BAND, BAND * Math.tan(a1)); c.lineTo(BAND, BAND * Math.tan(a0)); }); q.keep(); /* a fringe along the frame */ for (var y = BAND * Math.tan(a0) + .012; y < .62; y += .0245) q.shape(function () { c.moveTo(BAND + .004, y - .0085); c.quadraticCurveTo(BAND - .012, y - .003, BAND - .024, y); c.quadraticCurveTo(BAND - .012, y + .003, BAND + .004, y + .0085); }); q.out(); }
  function corner(q) { q.keep(); q.dot(MINE.x, MINE.y, MINE.r); q.out(); q.ring(MINE.x, MINE.y, 22, .151, function () { q.moon(0, 0, .034, .0085, PI / 2, .006); }); }
  function ringOf(q, r, n, f) { for (var i = 0; i < n; i++) q.at(0, 0, (i + .5) * PI / 4 / n, 1, function () { q.at(r, 0, 0, 1, f); }); }
  function inner(q, kind) { ringOf(q, .583, 6, function () { if (kind === 'heart') q.heart(0, 0, .036, PI / 2); else if (kind === 'ice') q.leaf(-.016, 0, .034, .012, 0); else q.moon(-.006, 0, .056, .013, PI / 2, .008); }); }
  function smooth(p) { var o = [], i, k, t; for (i = 0; i < p.length - 1; i++) { var a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (k = 0; k < 8; k++) { t = k / 8; o.push([0, 1].map(function (j) { return .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); })); } } o.push(p[p.length - 1]); return o; }
  function field(x0) { return smooth([[.63, x0], [.60, .25], [.545, .37], [.475, .455], [.575, .60], [.605, .665], [.69, .602], [.80, .592], [.838, .54], [.838, .36], [.838, .19], [.74, x0 + .01], [.63, x0]]); }
  function bud(cx, r) { var o = [], i, a; for (i = 0; i <= 14; i++) { a = PI - i / 14 * PI; o.push([cx + r * Math.cos(a), r * Math.sin(a) + .004]); } return o; }

  /* ---------- Flowers ---------- */
  function peony(q, x, y, s, k, a0) {
    q.at(x, y, a0 || 0, s, function () {
      q.dot(0, 0, .11); q.ring(0, 0, 8, .22, function () { q.dot(0, 0, .034); });
      for (var i = 0; i < k; i++) q.at(0, 0, (i + .5) * 2 * PI / k, 1, function () { var w = PI / k * .8; q.teeth(0, 0, .34, -w, w, 6, .25, .36); q.moon(.70, 0, .62 * 6 / k, .075, PI / 2, .085); });
    });
  }

  /* ---------- 1. A ram, for the year of the goat. Feet on y = 0, facing +x, about 1 by 1 ---------- */
  function ram(q) {
    var c = q.c; q.keep();
    [[-.30, -.50, .17], [-.15, -.60, .18], [.04, -.61, .18], [.17, -.52, .17], [-.36, -.36, .15], [-.22, -.30, .16], [0, -.30, .18], [.17, -.34, .16], [-.05, -.44, .25]].forEach(function (b) { q.dot(b[0], b[1], b[2]); });
    [[-.33, -.30, -.35], [-.17, -.26, -.15], [.09, -.24, .07], [.22, -.28, .27]].forEach(function (l) { q.shape(function () { c.moveTo(l[0] - .062, l[1]); c.quadraticCurveTo(l[2] - .034, l[1] / 2, l[2] - .045, .03); c.lineTo(l[2] + .05, .03); c.quadraticCurveTo(l[2] + .034, l[1] / 2, l[0] + .072, l[1]); }); });
    q.at(-.46, -.48, 0, 1, function () { q.drop(.06, .02, .2, .13, -2.55); });
    q.shape(function () { c.moveTo(.08, -.66); c.quadraticCurveTo(.2, -.82, .3, -.9); c.lineTo(.5, -.78); c.quadraticCurveTo(.36, -.62, .32, -.42); });
    q.shape(function () { c.moveTo(.26, -.96); c.bezierCurveTo(.36, -1.03, .48, -1.0, .54, -.9); c.bezierCurveTo(.6, -.82, .67, -.76, .665, -.7); c.bezierCurveTo(.655, -.63, .57, -.625, .5, -.66); c.bezierCurveTo(.42, -.69, .34, -.74, .27, -.8); });
    q.leaf(.5, -.67, .17, .05, 1.75);
    q.line(.125, function () { c.moveTo(.4, -.985); c.bezierCurveTo(.3, -1.2, .03, -1.17, .02, -.95); c.bezierCurveTo(.015, -.80, .2, -.76, .235, -.885); });
    q.out();
    [[.335, -1.062, .72], [.235, -1.105, .2], [.13, -1.075, -.42], [.045, -.99, -1.12], [.045, -.885, -1.95], [.125, -.83, -2.9]].forEach(function (h) { var a = h[2] + PI / 2; q.leaf(h[0] - .035 * Math.cos(a), h[1] - .035 * Math.sin(a), .07, .016, a); });
    q.moon(.475, -.862, .085, .024, .45, .012); q.dot(.625, -.722, .012); q.leaf(.285, -.905, .13, .036, 1.0);
    [[-.30, -.51, .2], [-.12, -.62, .25], [.06, -.62, .5], [-.33, -.35, -.4], [-.19, -.42, 0], [0, -.45, .15], [.15, -.50, .5], [-.10, -.28, -.15], [.09, -.29, .1]].forEach(function (w) { q.moon(w[0], w[1] + .02, .15, .034, w[2], .046); q.moon(w[0], w[1] + .045, .072, .022, w[2], .014); });
    q.teeth(.13, -.72, .16, .25, 1.25, 5, .09, .3);
    [[-.35, -.13], [-.155, -.12], [.075, -.11], [.255, -.12]].forEach(function (l) { q.leaf(l[0] - .028, l[1], .056, .011, 0); q.leaf(l[0] - .024, l[1] + .05, .048, .010, 0); });
  }
  /* ---------- 2. A dove, wing up ---------- */
  function dove(q) {
    var c = q.c; q.keep();
    q.shape(function () { c.moveTo(.60, -.70); c.lineTo(.485, -.775); c.bezierCurveTo(.46, -.90, .28, -.93, .215, -.79); c.bezierCurveTo(.16, -.66, .06, -.60, -.10, -.53); c.bezierCurveTo(-.26, -.46, -.40, -.36, -.62, -.36); c.bezierCurveTo(-.56, -.31, -.54, -.30, -.50, -.285); c.bezierCurveTo(-.58, -.25, -.6, -.235, -.64, -.18); c.bezierCurveTo(-.52, -.17, -.47, -.17, -.42, -.175); c.bezierCurveTo(-.46, -.13, -.47, -.1, -.48, -.05); c.bezierCurveTo(-.30, -.07, -.2, -.12, -.1, -.15); c.bezierCurveTo(.12, -.10, .36, -.18, .44, -.40); c.bezierCurveTo(.475, -.50, .47, -.57, .487, -.655); });
    q.shape(function () { c.moveTo(.18, -.42); c.bezierCurveTo(.16, -.72, -.02, -.98, -.36, -1.12); c.bezierCurveTo(-.33, -1.03, -.33, -1.0, -.335, -.965); c.bezierCurveTo(-.42, -.985, -.47, -.98, -.54, -.965); c.bezierCurveTo(-.46, -.90, -.44, -.87, -.43, -.83); c.bezierCurveTo(-.5, -.83, -.54, -.81, -.6, -.77); c.bezierCurveTo(-.48, -.73, -.44, -.70, -.42, -.665); c.bezierCurveTo(-.47, -.65, -.5, -.63, -.54, -.59); c.bezierCurveTo(-.36, -.54, -.28, -.46, -.12, -.35); });
    q.line(.04, function () { c.moveTo(.06, -.16); c.lineTo(.03, .04); c.moveTo(.15, -.17); c.lineTo(.16, .04); });
    q.out(); q.dot(.37, -.80, .026);
    q.teeth(.335, -.78, .15, .55, 2.25, 6, .085, .3);
    [[-.24, -.99, .95, .20], [-.31, -.87, .72, .22], [-.31, -.75, .5, .22], [-.27, -.63, .42, .2]].forEach(function (f) { q.drop(f[0], f[1], f[3], .042, f[2]); });
    [[-.085, -.82, 1.0], [-.09, -.70, .85], [-.06, -.585, .72], [.04, -.70, 1.1], [.035, -.58, .95], [.09, -.47, .95]].forEach(function (f) { q.moon(f[0], f[1], .1, .024, f[2] + PI / 2, .02); });
    [[-.16, -.42, .32], [-.04, -.36, .16], [.08, -.32, -.08], [.19, -.34, -.35], [.28, -.42, -.7], [-.03, -.24, .1], [.11, -.23, -.15]].forEach(function (f) { q.moon(f[0], f[1], .1, .025, f[2] + PI, .022); });
    q.leaf(-.55, -.33, .24, .014, .02); q.leaf(-.55, -.205, .22, .014, -.12); q.leaf(-.42, -.09, .2, .014, -.25);
  }
  /* ---------- 3. Half a butterfly; the fold makes the rest. Body along x, wing to -y ---------- */
  function wing(q) {
    var c = q.c; q.keep();
    q.shape(function () { c.moveTo(.02, .02); c.bezierCurveTo(.1, -.42, .42, -.72, .72, -.66); c.bezierCurveTo(.88, -.62, .84, -.36, .66, -.26); c.bezierCurveTo(.5, -.17, .3, -.1, .16, .02); });
    q.shape(function () { c.moveTo(.06, .02); c.bezierCurveTo(-.02, -.3, -.2, -.52, -.42, -.46); c.bezierCurveTo(-.6, -.40, -.5, -.18, -.36, -.13); c.bezierCurveTo(-.22, -.08, -.12, -.05, -.06, .02); });
    q.line(.085, function () { c.moveTo(-.5, 0); c.lineTo(.34, 0); }); q.line(.024, function () { c.moveTo(.3, 0); c.bezierCurveTo(.42, -.04, .52, -.06, .6, -.13); }); q.dot(.6, -.13, .034);
    q.out(); q.drop(.17, -.16, .42, .15, -.78); q.drop(.29, -.12, .32, .1, -.40); q.dot(.70, -.53, .04); q.dot(.72, -.43, .028); q.dot(.60, -.59, .028); q.drop(-.05, -.13, .3, .14, -2.35); q.drop(-.15, -.065, .19, .06, -2.8); q.dot(-.41, -.385, .028); q.dot(-.445, -.29, .022);
    for (var i = 0; i < 4; i++) q.leaf(-.2 + i * .11, 0, .06, .016, 0);
  }
  /* ---------- 4. An ice branch along +x ---------- */
  function branch(q, l, n) { var c = q.c, i; q.line(.026, function () { c.moveTo(-.02, 0); c.lineTo(l, 0); }); for (i = 1; i <= n; i++) { var x = l * i / (n + .7), k = l * .34 * (1.1 - Math.abs(i / n - .45)); q.line(.020, function () { c.moveTo(x, 0); c.lineTo(x + k * .62, -k * .8); c.moveTo(x, 0); c.lineTo(x + k * .62, k * .8); }); q.dot(x + k * .62, -k * .8, .016); q.dot(x + k * .62, k * .8, .016); } }

  function onRing(q, a, s, f) { q.keep(); q.at(0, 0, a, 1, function () { q.at(.624, 0, PI / 2, s, function () { f(q); }); }); }
  function floor(q) { q.keep(); q.shape(function (c) { c.arc(0, 0, .60, .05, .9); c.arc(0, 0, .636, .9, .05, true); }); q.out(); }
  function grass(q, list) { list.forEach(function (a, i) { q.keep(); q.at(0, 0, a, 1, function () { q.leaf(.63, 0, .07 + .022 * (i % 2), .018, i % 2 ? .28 : -.22); }); q.out(); }); }

  var PAT = {
    goat: [
      { cut: function (q) { edge(q); lace(q, 'fan'); }, path: side },
      { cut: function (q) { ground(q, .215, PI / 4 + .02); onRing(q, .455, .262, ram); q.keep(); q.at(0, 0, PI / 4, 1, function () { q.line(.014, function (c) { c.moveTo(.62, 0); c.lineTo(.72, 0); }); q.ring(.772, 0, 5, .036, function () { q.dot(0, 0, .0265); }); q.dot(.772, 0, .03); q.out(); q.dot(.772, 0, .010); q.ring(.772, 0, 5, .022, function () { q.leaf(0, 0, .030, .0055, 0); }); }); corner(q); floor(q); grass(q, [.285, .325, .60, .655, .705]); }, path: function () { return field(.145); } },
      { cut: function (q) { peony(q, .735, 0, .128, 6, 0); inner(q); }, path: function () { return bud(.735, .108); } }],
    dove: [
      { cut: function (q) { edge(q); lace(q, 'heart'); }, path: side },
      { cut: function (q) { ground(q, .215, PI / 4 + .02); onRing(q, .47, .262, dove); q.keep(); q.at(0, 0, PI / 4, 1, function () { q.line(.013, function (c) { c.moveTo(.62, 0); c.lineTo(.74, 0); }); q.heart(.765, 0, .125, PI / 2); q.leaf(.65, 0, .06, .018, .7); q.leaf(.65, 0, .06, .018, -.7); q.out(); q.heart(.767, 0, .06, PI / 2); }); corner(q); floor(q); grass(q, [.27, .315, .355]); }, path: function () { return field(.145); } },
      { cut: function (q) { q.heart(.735, 0, .19, PI / 2); q.keep(); q.heart(.737, 0, .125, PI / 2); q.out(); q.heart(.739, 0, .07, PI / 2); q.keep(); q.c.fillRect(.60, -.006, .2, .012); q.c.fillRect(.70, -.1, .012, .2); q.out(); q.teeth(.735, 0, .098, .45, 2.7, 9, .024, .34); inner(q, 'heart'); }, path: function () { return bud(.735, .1); } }],
    snow: [
      { cut: function (q) { edge(q); lace(q, 'ice'); }, path: side },
      { cut: function (q) { ground(q, .20, PI / 4 + .02); q.keep(); q.at(0, 0, .42, 1, function () { q.at(.62, 0, 0, 1, function () { branch(q, .255, 4); }); }); q.at(0, 0, PI / 4, 1, function () { q.at(.62, 0, 0, 1, function () { branch(q, .245, 3); }); }); corner(q); floor(q); }, path: function () { return field(.135); } },
      { cut: function (q) { q.at(.735, 0, 0, 1, function () { q.ring(0, 0, 6, .012, function () { q.leaf(0, 0, .088, .024, 0); }); q.ring(0, 0, 6, .062, function () { q.leaf(0, 0, .050, .014, 0); }, PI / 6); }); inner(q, 'ice'); }, path: function () { return bud(.735, .1); } }],
    garden: [
      { cut: function (q) { edge(q); lace(q, 'drop'); }, path: side },
      { cut: function (q) { ground(q, .215, PI / 4 + .02); q.keep(); q.at(.70, .70, PI / 4, .1, function () {}); q.at(.538, .538, PI / 4, .245, function () { wing(q); }); q.at(0, 0, PI / 4, 1, function () { q.line(.012, function (c) { c.moveTo(.60, 0); c.lineTo(.94, 0); }); }); q.out(); q.at(.538, .538, PI / 4, .245, function () { for (var i = 0; i < 4; i++) q.leaf(-.2 + i * .11, 0, .06, .016, 0); }); q.keep(); corner(q); floor(q);
          /* a tulip in the grass beside it */ q.keep(); q.at(0, 0, .325, 1, function () { var c = q.c; q.line(.016, function () { c.moveTo(.62, 0); c.quadraticCurveTo(.70, -.012, .77, 0); }); q.leaf(.63, 0, .10, .028, .5); q.leaf(.63, 0, .09, .026, -.55); q.shape(function () { c.moveTo(.755, 0); c.bezierCurveTo(.75, -.06, .80, -.062, .862, -.052); c.lineTo(.835, -.022); c.lineTo(.875, 0); c.lineTo(.835, .022); c.lineTo(.862, .052); c.bezierCurveTo(.80, .062, .75, .06, .755, 0); }); q.out(); q.drop(.775, 0, .055, .020, 0); q.leaf(.785, -.028, .045, .007, -.12); q.leaf(.785, .028, .045, .007, .12); }); grass(q, [.25, .40, .45]); }, path: function () { return field(.145); } },
      { cut: function (q) { peony(q, .735, 0, .128, 8, 0); inner(q); }, path: function () { return bud(.735, .108); } }]
  };

  /* ---------- Putting eighths on the sheet ---------- */
  var tmp;
  function layer(f, K) { tmp = tmp || document.createElement('canvas'); var s = Math.round(K * 1.12); tmp.width = s; tmp.height = s; var c = tmp.getContext('2d'); c.setTransform(K, 0, 0, K, K * .08, K * .08); c.fillStyle = c.strokeStyle = '#000'; f(pen(c)); return tmp; }
  function stamp(g, S, im, K) { for (var m = 0; m < 8; m++) { g.save(); g.translate(S / 2, S / 2); g.rotate(Math.floor(m / 2) * PI / 2); if (m % 2) g.transform(0, 1, 1, 0, 0, 0); g.beginPath(); g.moveTo(-1, -1); g.lineTo(K * 1.1, -1); g.lineTo(K * 1.1, K * 1.1 + 1); g.closePath(); g.clip(); g.drawImage(im, -K * .08, -K * .08); g.restore(); } }

  /* ---------- Words, cut out letter by letter. Whatever would fall out of an O or an A gets a bridge, as in any stencil ---------- */
  function wrap(t, ctx, face, box) {
    var w = t.split(' ').filter(Boolean), best = null, n = w.length, m, i;
    for (m = 0; m < 1 << Math.max(0, Math.min(n - 1, 7)); m++) {
      var L = [w[0] || '']; for (i = 1; i < n; i++) { if (m >> (i - 1) & 1) L.push(w[i]); else L[L.length - 1] += ' ' + w[i]; } if (L.length > 4) continue;
      var f = 1e9, lh = 1.0; ctx.font = '100px ' + face; for (i = 0; i < L.length; i++) { var y = Math.max(Math.abs((i - L.length / 2) * lh + .1), Math.abs((i + 1 - L.length / 2) * lh - .06)), hw = ctx.measureText(L[i]).width / 200; f = Math.min(f, box / Math.sqrt(hw * hw + y * y)); }
      if (!best || f > best.f) best = { f: f, L: L, lh: lh };
    } return best;
  }
  function words(t, face, S) {
    var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }), n = Math.round(S * .56), R = n / 2; c.width = c.height = n; if (!t) return c;
    var b = wrap(t, g, face, R * .955), f = Math.min(b.f, n * .36); g.font = f + 'px ' + face; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
    b.L.forEach(function (l, i) { g.fillText(l, R, R + ((i - (b.L.length - 1) / 2) * b.lh + .31) * f); });
    var k = Math.min(1, 420 / n), s = Math.round(n * k), q = document.createElement('canvas'), h = q.getContext('2d', { willReadFrequently: true }); q.width = q.height = s; h.drawImage(c, 0, 0, s, s); var d = h.getImageData(0, 0, s, s).data, seen = new Uint8Array(s * s), i;
    function run(st, B) { function go(z) { if (!seen[z] && d[z * 4 + 3] < 110) { seen[z] = 1; st.push(z); } } while (st.length) { var p = st.pop(), x = p % s, y = p / s | 0; if (B) { B[0] = Math.min(B[0], x); B[1] = Math.max(B[1], x); B[2] = Math.min(B[2], y); B[3] = Math.max(B[3], y); B[4]++; } if (x > 0) go(p - 1); if (x < s - 1) go(p + 1); if (y > 0) go(p - s); if (y < s - 1) go(p + s); } }
    seen[0] = 1; run([0]); g.globalCompositeOperation = 'destination-out'; var bw = Math.max(2.2, f * .05), hit = 0;
    for (i = 0; i < s * s; i++) if (!seen[i] && d[i * 4 + 3] < 110) { seen[i] = 1; var B = [s, 0, s, 0, 0]; run([i], B); if (B[4] < 4) continue; hit++; var x = (B[0] + B[1]) / 2 / k, top = B[2] / k, bot = B[3] / k, up = f * .26; g.fillRect(x - bw / 2, top - up, bw, up + 2); if ((B[3] - B[2]) / k > f * .24) g.fillRect(x - bw / 2, bot - 2, bw, up); }
    c.lines = b.L; c.px = f / S; c.bridges = hit; return c;
  }

  /* what they cut themselves: polygons in the corner */
  function own(q, list) { q.out(); list.forEach(function (p) { q.shape(function (c) { p.forEach(function (a, i) { if (i) c.lineTo(a[0], a[1]); else c.moveTo(a[0], a[1]); }); }); }); }

  /* the whole sheet. done: how many steps are cut; slit: the line the scissors have just opened */
  function sheet(cv, S, o) {
    var g = cv.getContext('2d'), K = S / 2; if (cv.width !== S) cv.width = cv.height = S; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'destination-out';
    if (o.words && o.words.width) g.drawImage(o.words, (S - S * .56) / 2, (S - S * .56) / 2, S * .56, S * .56);
    PAT[o.pat].forEach(function (s, i) { if (i < o.done) stamp(g, S, layer(s.cut, K), K); });
    if (o.own && o.own.length) stamp(g, S, layer(function (q) { own(q, o.own); }, K), K);
    if (o.slit && o.slit.length > 1) stamp(g, S, layer(function (q) { q.line(.008, function (c) { o.slit.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); }); }, K), K);
    g.globalCompositeOperation = 'source-over'; return cv;
  }
  return { PAT: PAT, MINE: MINE, sheet: sheet, words: words, layer: layer, stamp: stamp, own: own, pen: pen };
})();

/* The simple stand-in: the same papercut, drawn flat. Used when there is no 3D, when it loads too slowly, or when the phone cannot keep up. */
window.CutFlat = function (cv) {
  'use strict';
  var g = cv.getContext('2d'), W = 1, H = 1, D = 1, T = document.createElement('canvas'), K = document.createElement('canvas'), src = null, C = ['#cf141f', '#ff6a55'], BG = '#efe5d2', PANE = '#fff0d2', M = { x: 0, y: 0, k: 1, r: 0 }, bits = [], TINT = { red: '#cf141f', rose: '#e0336b', blue: '#1d3f9e', green: '#0f7a55' }, SKY = { goat: '#ffe9c4', dove: '#ffe2e2', snow: '#dfeafb', garden: '#f1f5cc' };
  function cl(x) { return Math.max(0, Math.min(1, x)); } function ez(x) { x = cl(x); return x * x * (3 - 2 * x); } function mix(a, b, t) { return a + (b - a) * t; }
  function tint() { if (!src) return; var n = Math.min(1200, src.width), t = T.getContext('2d'); T.width = T.height = n; t.drawImage(src, 0, 0, n, n); /* the mask is white on black */ var d = t.getImageData(0, 0, n, n), a = d.data, i, c = [parseInt(C[0].slice(1, 3), 16), parseInt(C[0].slice(3, 5), 16), parseInt(C[0].slice(5), 16)]; for (i = 0; i < a.length; i += 4) { a[i + 3] = a[i]; a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; } t.putImageData(d, 0, 0); K.width = K.height = n; t = K.getContext('2d'); t.drawImage(T, 0, 0); t.globalCompositeOperation = 'source-atop'; t.fillStyle = '#280000'; t.fillRect(0, 0, n, n); }
  function poly(p) { g.beginPath(); p.forEach(function (q, i) { if (i) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath(); }
  function part(p, dark) { g.save(); poly(p); g.clip(); g.scale(1, -1); g.drawImage(T, -1, -1, 2, 2); if (dark > .01) { g.shadowColor = 'transparent'; g.globalAlpha = dark; g.drawImage(K, -1, -1, 2, 2); } g.restore(); }
  function squash(axis, s, f) { /* axis: angle of the fold */ g.save(); g.rotate(axis); g.scale(1, s); g.rotate(-axis); f(); g.restore(); }
  var api = {
    size: function (w, h, d) { W = w; H = h; D = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }, sheet: function (c) { src = c; tint(); }, dress: function (p, t) { C[0] = TINT[t] || TINT.red; PANE = SKY[p] || SKY.goat; tint(); },
    draw: function (s) {
      var a = ez(s.fold[0]), b = ez(s.fold[1]), c = ez(s.fold[2]), w = ez(s.win), z = ez(s.own), F = [[-.08, .66, 1.02, 1.40], [0, .70, 1.5, 1.44], [0, .5, 2.08, 1.08], [0, 0, 2.08, 2.08]], f = F[0].map(function (x, i) { return mix(mix(mix(x, F[1][i], a), F[2][i], b), F[3][i], c); }), rho = mix(mix(Math.PI * .375, Math.PI / 4, a), 0, b), i, n;
      if (z > 0 && s.zone) { var X = s.zone.x + .05, Y = s.zone.y - .05; f[0] = mix(f[0], Math.cos(rho) * X - Math.sin(rho) * Y, z); f[1] = mix(f[1], Math.sin(rho) * X + Math.cos(rho) * Y, z); f[2] = mix(f[2], .44, z); f[3] = mix(f[3], .44, z); }
      var use = H - s.top - s.bot, k = Math.min(W * .94 / f[2], use / f[3]); M = { x: W / 2 - f[0] * k, y: s.top + use / 2 + f[1] * k, k: k, r: rho };
      g.setTransform(D, 0, 0, D, 0, 0); g.fillStyle = BG; g.fillRect(0, 0, W, H); if (w > 0) { g.globalAlpha = w; g.fillStyle = PANE; g.fillRect(0, 0, W, H); g.strokeStyle = '#6b3a22'; var q = 1.1 * k, cx = W / 2, cy = s.top + use / 2; g.lineWidth = Math.max(5, k * .05); g.strokeRect(cx - q, cy - q, 2 * q, 2 * q); g.lineWidth = Math.max(3, k * .028); g.beginPath(); for (i = 1; i < 9; i++) { n = i * k * .36; g.moveTo(0, cy - q - n); g.lineTo(W, cy - q - n); g.moveTo(0, cy + q + n); g.lineTo(W, cy + q + n); } for (i = -3; i <= 3; i++) { g.moveTo(cx + i * k * .5, 0); g.lineTo(cx + i * k * .5, cy - q); g.moveTo(cx + i * k * .5, cy + q); g.lineTo(cx + i * k * .5, H); } g.stroke(); g.globalAlpha = 1; }
      bits.forEach(function (e) { if (s.still) e.t = 1; e.t = Math.min(1, e.t + s.dt / 1.2); g.save(); g.globalAlpha = 1 - w; g.translate(W / 2 + e.x * W * (.2 + .32 * ez(e.t)), H * (.4 + e.y * .5 * ez(e.t))); g.rotate(e.a * e.t); g.fillStyle = C[0]; g.beginPath(); g.moveTo(-e.s, 0); g.quadraticCurveTo(0, -e.s * 1.5, e.s, 0); g.quadraticCurveTo(0, -e.s * .5, -e.s, 0); g.fill(); g.restore(); });
      g.save(); g.translate(M.x, M.y); g.scale(k, -k); g.rotate(rho); g.shadowColor = 'rgba(70,30,10,' + (.38 * (1 - w * .7)) + ')'; g.shadowBlur = 10 * D; g.shadowOffsetX = 3 * D; g.shadowOffsetY = 6 * D;
      var big = 1.3, t0 = [[0, 0], [big, 0], [big, big]], t1 = [[0, 0], [big, big], [0, big]], Q1 = [[0, 0], [big, 0], [big, big], [0, big]], Q2 = [[0, 0], [0, big], [-big, big], [-big, 0]], up = [[-big, 0], [big, 0], [big, big], [-big, big]], dn = [[-big, 0], [big, 0], [big, -big], [-big, -big]], sq = function (x) { return Math.cos(Math.PI * (1 - x)); };
      if (s.fold[2] > 0) { part(up, 0); squash(0, sq(c), function () { part(dn, .3 * Math.sin(Math.PI * c)); }); } else if (s.fold[1] > 0) { part(Q1, 0); squash(Math.PI / 2, sq(b), function () { part(Q2, .3 * Math.sin(Math.PI * b)); }); } else { part(t0, 0); if (s.fold[0] > 0) squash(Math.PI / 4, sq(a), function () { part(t1, .3 * Math.sin(Math.PI * a)); }); }
      g.shadowColor = 'transparent';
      if (s.fold[0] === 0) { var p = s.guide; if (p) { g.lineCap = 'round'; g.strokeStyle = '#fff3dc'; g.lineWidth = .010; g.setLineDash([.001, .022]); g.beginPath(); p.path.forEach(function (q, i) { if (p.len[i] >= p.prog * p.len[p.len.length - 1]) g.lineTo(q[0], q[1]); }); g.stroke(); g.setLineDash([]); g.strokeStyle = '#2a0508'; g.lineWidth = .008; g.beginPath(); p.path.forEach(function (q, i) { if (p.len[i] <= p.prog * p.len[p.len.length - 1]) g.lineTo(q[0], q[1]); }); g.stroke(); }
        if (s.zone) { g.strokeStyle = '#fff3dc'; g.lineWidth = .005; g.setLineDash([.001, .014]); g.beginPath(); g.arc(s.zone.x, s.zone.y, s.zone.r, Math.PI * 1.25, Math.PI * 2.25); g.stroke(); g.setLineDash([]); } if (s.stroke && s.stroke.length > 1) { g.strokeStyle = '#fff3dc'; g.lineWidth = .007; g.beginPath(); s.stroke.forEach(function (q) { g.lineTo(q[0], q[1]); }); g.stroke(); }
        if (s.pulse) { var e = s.still ? .4 : (s.t * .75) % 1; g.strokeStyle = 'rgba(255,243,220,' + (1 - e * e) + ')'; g.lineWidth = .008; g.beginPath(); g.arc(s.pulse[0], s.pulse[1], s.pulse[2] * (.35 + .65 * e), 0, 7); g.stroke(); }
        if (s.sc && s.sc.on > .5) { var c0 = s.sc; g.save(); g.translate(c0.x, c0.y); g.rotate(c0.ang); g.scale(c0.k, c0.k); g.translate(-.235, 0); g.fillStyle = g.strokeStyle = '#2c2a2d'; [1, -1].forEach(function (m) { g.save(); g.rotate(m * c0.open); g.scale(1, m); g.beginPath(); g.moveTo(-.1, -.03); g.quadraticCurveTo(.06, -.052, .2, -.04); g.quadraticCurveTo(.33, -.028, .42, 0); g.lineTo(-.1, .026); g.fill(); g.lineWidth = .032; g.beginPath(); g.moveTo(-.06, 0); g.bezierCurveTo(-.2, .04, -.3, .19, -.45, .12); g.bezierCurveTo(-.54, .05, -.44, -.02, -.22, .02); g.stroke(); g.restore(); }); g.restore(); } }
      g.restore();
    },
    pick: function (x, y) { var X = (x - M.x) / M.k, Y = -(y - M.y) / M.k, c = Math.cos(-M.r), s = Math.sin(-M.r); return [c * X - s * Y, s * X + c * Y]; },
    where: function (x, y) { var c = Math.cos(M.r), s = Math.sin(M.r); return [M.x + (c * x - s * y) * M.k, M.y - (s * x + c * y) * M.k]; },
    drop: function () { for (var i = 0; i < 14; i++) bits.push({ x: Math.random() * 2 - 1, y: Math.random(), a: Math.random() * 9 - 4, s: 6 + Math.random() * 12, t: 0 }); }, burst: function () {}, sweep: function () { bits.length = 0; }, stop: function () {}
  }; return api;
};

/* A papercut card. Somebody cut words into a sheet and folded it three times. They follow the line with the scissors, add a shape of their own, open the sheet and put it in the window.
   cut-art.js draws the patterns, cut3d.min.js the table and the window, cut-flat.js is the simple stand-in. The words come from the link after "#d=". Nothing is uploaded. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, A = window.CutArt, MAX = { m: 32, n: 18 }, CUT = ['goat', 'dove', 'snow', 'garden'], PAPER = ['red', 'rose', 'blue', 'green'], FACE = '"Cut Letters", Georgia, serif', PI = Math.PI;
  var cv = $('art'), fx = $('fx'), stage = $('stage'), R = null, flat = false, P, RM = window.Motion.reduce, S = { m: '', to: '', f: '', c: 'goat', p: 'red' }, W = 0, H = 0, D = 1, level = 0, why = '', T = window.SurpriseTry, trying = false, told = 0;
  if ((navigator.connection || {}).saveData) Array.prototype.forEach.call(document.querySelectorAll('video[data-src]'), function (v) { v.removeAttribute('data-src'); });
  function cl(x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); }
  function ez(x) { x = cl(x); return x * x * (3 - 2 * x); }
  function str(x) { return typeof x === 'string' ? x : ''; }
  var phone = Math.min(screen.width, screen.height) < 600, BUDGET = phone ? [2.3e6, 1.3e6, .7e6] : [3.2e6, 1.6e6, .8e6]; if ((navigator.deviceMemory && navigator.deviceMemory < 4) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)) level = 1;
  /* Cutting has to keep up with the hand. Once there is only something to look at, it may be one step sharper. */
  function sharp() { return phase === 'read' || phase === 'end' || phase === 'done' ? Math.max(0, level - 1) : level; }
  function size(force) { var c = flat ? fx : cv, w = stage.clientWidth, h = stage.clientHeight; if (!w || !h || !R) return; var d = Math.min(devicePixelRatio || 1, 3, Math.sqrt((flat ? 2.4e6 : BUDGET[sharp()]) / (w * h))); if (!force && w === W && h === H && d === D) return; W = w; H = h; D = d; R.size(w, h, d); void c; }

  /* ---------- The sheet: one picture of what is paper and what is hole ---------- */
  var SZ = phone || level ? 1536 : 2048, mask = document.createElement('canvas'), letters = null, letterKey = '', done = 0, own = [];
  function cutWords() { var k = S.m; if (k !== letterKey || !letters) { letters = A.words(k || 'Your words', FACE, SZ); letterKey = k; } }
  function redraw() { if (!R) return; cutWords(); A.sheet(mask, SZ, { pat: S.c, words: letters, done: done, own: own }); var g = mask.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, SZ, SZ); g.globalCompositeOperation = 'source-over'; R.sheet(mask); }
  /* a ready-made shape for the corner: half of it, against the fold */
  function halfShape(kind) {
    var o = [], i, a, r, u, v, q = Math.SQRT1_2; for (i = 0; i <= 60; i++) { a = PI * i / 60;
      if (kind === 'dove') { var t = PI * i / 60; u = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 * .098 * -1; v = Math.pow(Math.sin(t), 3) * .100; }
      else { r = kind === 'snow' ? .030 + .078 * Math.pow(Math.abs(Math.cos(a * 3)), 2.2) : kind === 'garden' ? .072 + .026 * Math.cos(a * 8) : .070 + .026 * Math.cos(a * 5); u = r * Math.cos(a); v = r * Math.sin(a); }
      o.push([A.MINE.x + (u + v) * q, A.MINE.y + (u - v) * q]); } return o;
  }

  /* ---------- Getting ready ---------- */
  var ready = false, asked = false, lamp = 0;
  function script(s) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function simple(r) { if (flat) return; why = r; clearTimeout(lamp); var old = R; flat = true; if (old) try { old.stop(); } catch (e) {} R = window.CutFlat(fx); stage.classList.add('is-flat'); size(true); R.dress(S.c, S.p); redraw(); if (!ready) arrived(); }
  function load() {
    if (asked) return; asked = true; lamp = setTimeout(function () { simple('late'); }, 8000);
    var font = document.fonts ? document.fonts.load('60px "Cut Letters"').catch(function () {}) : Promise.resolve(), can = false; try { can = !!document.createElement('canvas').getContext('webgl2'); } catch (e) {}
    font.then(function () { letterKey = '-'; letters = null; if (flat) redraw(); });
    if (!can) { Promise.race([font, new Promise(function (ok) { setTimeout(ok, 1500); })]).then(function () { simple('nogl'); }); return; }
    Promise.all([script('cut3d.min.js'), font]).then(function () {
      if (flat) return; try { R = window.Cut3D.create(cv, { small: phone || level > 0 }); } catch (e) { simple('nogl'); return; }
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); simple('lost'); }); size(true); R.dress(S.c, S.p); redraw(); return R.warm().then(function () { if (!flat) { clearTimeout(lamp); arrived(); } });
    }).catch(function () { simple('missing'); });
  }
  function arrived() { ready = true; stage.classList.add('is-in'); melt(); if (P) begin(); }
  function melt() { var w = $('wait'); if (!w || w.hidden) return; if (RM) { w.hidden = true; return; } setTimeout(function () { w.classList.add('off'); setTimeout(function () { w.hidden = true; }, 600); }, 260); }

  /* ---------- Where we are ---------- */
  var phase = 'load', tP = 0, clock = 0, fold = [0, 0, 0], goal = [0, 0, 0], win = 0, zoom = 0, ripple = 0, guide = null, want = 0, auto = false, step = 0, nth = 0, idle = 0, stroke = null, shown = '-', sayT = 0, note = 0, lastSnip = 0, sc = { on: 0, x: 0, y: 0, ang: 0, open: .2, k: .8, out: [1.1, -1.2] }, preview = false, byKey = false, landed = false, lastAt = '';
  function live() { return P.isRecipient || trying; }
  function here() { return live() || P.step() === 'send'; }
  function say(t) { if (shown === t) return; shown = t; var e = $('say'); clearTimeout(sayT); e.classList.remove('is-on'); sayT = setTimeout(function () { e.textContent = ''; t.split('\n').forEach(function (l, i) { if (!l) return; if (i) e.appendChild(document.createElement('br')); var s = document.createElement('span'); s.textContent = l; e.appendChild(s); }); if (t) e.classList.add('is-on'); }, RM ? 0 : 240); }
  function helper(t, shy) { var h = $('help'); h.hidden = !t; if (t) h.textContent = t; h.classList.toggle('is-shy', !!shy); document.body.classList.toggle('is-late', !!t && !shy); }
  function to(p) { phase = p; tP = 0; idle = 0; auto = false; $('open-up').hidden = true; }
  function measure(p) { var L = [0], i; for (i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return L; }
  function setGuide(k) { var p = A.PAT[S.c][k].path(); guide = { path: p, len: measure(p), prog: 0, r: [.0072, .0066, .0038][k] }; want = 0; lastSnip = 0; sc.k = [.82, .72, .44][k]; place(); sc.ang = tangent(0); }
  function at(t) { var L = guide.len, d = t * L[L.length - 1], i = 1; while (i < L.length - 1 && L[i] < d) i++; var e = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), a = guide.path[i - 1], b = guide.path[i]; return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; }
  function tangent(t) { var a = at(cl(t - .012)), b = at(cl(t + .03)); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  function place() { var p = at(guide.prog); sc.x = p[0]; sc.y = p[1]; }
  function who() { return S.f || 'Someone'; }
  function reset(full) {
    preview = full; step = 0; nth = 0; told = 0; note = 0; zoom = 0; stroke = null; byKey = false; landed = false; shown = '-'; say(''); helper(''); $('plain').textContent = ''; if (R) R.sweep();
    if (full) { done = 3; own = [halfShape(S.c)]; fold = [1, 1, 1]; goal = [1, 1, 1]; win = 1; ripple = .3; guide = null; sc.on = 0; to('done'); tell(); }
    else { done = 0; own = []; fold = [0, 0, 0]; goal = [0, 0, 0]; win = 0; ripple = 0; sc.on = 0; setGuide(0); to('intro'); }
    redraw();
  }
  function begin() { if (!P.state || !ready) return; reset(!here()); }
  function tell() { $('plain').textContent = (S.to ? 'For ' + S.to + '. ' : '') + 'The papercut says: ' + S.m + (S.f ? '. From ' + S.f : ''); }

  /* ---------- Cutting ---------- */
  function cutDone() {
    var layer = A.layer(A.PAT[S.c][step].cut, SZ / 2); if (!RM) { R.drop(layer, SZ / 2, false); for (var i = 0; i < 9; i++) { var p = at(i / 8); R.burst(p[0], p[1], 3); } } done = step + 1; redraw(); step++; guide = null; play('scraps', .5); chord(step); to('fell');
  }
  function shape(p) {
    var i, a = 0, L = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = p.length; for (i = 0; i < n; i++) { var b = p[(i + 1) % n]; a += p[i][0] * b[1] - b[0] * p[i][1]; if (i) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); x0 = Math.min(x0, p[i][0]); x1 = Math.max(x1, p[i][0]); y0 = Math.min(y0, p[i][1]); y1 = Math.max(y1, p[i][1]); } a = Math.abs(a) / 2;
    if (Math.max(x1 - x0, y1 - y0) < .012) { var o = []; for (i = 0; i < 24; i++) o.push([p[0][0] + .013 * Math.cos(i / 24 * 2 * PI), p[0][1] + .013 * Math.sin(i / 24 * 2 * PI)]); return o; }
    if (a / (L * L) > .018) { /* ends that stop near the fold are carried on to it, so half a heart makes a whole one */ [0, n - 1].forEach(function (k) { var d = (p[k][0] - p[k][1]) / 2; if (d < .02) { p[k] = [p[k][0] - d, p[k][1] + d]; } }); return p; }
    var l = [], r = []; for (i = 0; i < n; i++) { var c = p[Math.max(0, i - 1)], e = p[Math.min(n - 1, i + 1)], h = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1, w = .0025 + .0065 * Math.sin(PI * i / (n - 1)), nx = -(e[1] - c[1]) / h * w, ny = (e[0] - c[0]) / h * w; l.push([p[i][0] + nx, p[i][1] + ny]); r.unshift([p[i][0] - nx, p[i][1] - ny]); } return l.concat(r);
  }
  function smooth(p) { var o = p, k, i; for (k = 0; k < 3; k++) { var q = [o[0]]; for (i = 1; i < o.length - 1; i++) q.push([(o[i - 1][0] + 2 * o[i][0] + o[i + 1][0]) / 4, (o[i - 1][1] + 2 * o[i][1] + o[i + 1][1]) / 4]); q.push(o[o.length - 1]); o = q; } return o; }
  function addOwn(poly) { own.push(poly); var c = poly.reduce(function (a, b) { return [a[0] + b[0] / poly.length, a[1] + b[1] / poly.length]; }, [0, 0]); redraw(); if (!RM) R.burst(c[0], c[1], 14, .011); play('snip1', .7); play('scraps', .35, 1.15); pluck(NOTE[(note++) % NOTE.length], .5); idle = 0; say(own.length < 4 ? 'There. One more, or open it.' : 'Lovely. Now open it.'); $('open-up').hidden = false; helper(''); }
  function clampOwn(q) { var x = q[0], y = q[1], M = A.MINE, r = .126, d, a; if (y > x) { a = (x + y) / 2; x = y = a; } d = Math.hypot(x - M.x, y - M.y); if (d > r) { x = M.x + (x - M.x) / d * r; y = M.y + (y - M.y) / d * r; } return [x, y]; }

  /* ---------- Hands ---------- */
  var held = null;
  function spot(e) { var b = stage.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  function follow(q) {
    var s = R.pick(q[0], q[1]); if (!s || !guide) return; var L = guide.len, all = L[L.length - 1], p = guide.path, best = 9, bi = -1, now = guide.prog * all, i, reach = Math.max(.06, 44 / Math.max(1, unit())); for (i = 0; i < p.length; i++) if (L[i] >= now - .02 && L[i] < Math.max(now, want * all) + .34) { var d = Math.hypot(p[i][0] - s[0], p[i][1] - s[1]) + (L[i] - now) * .06; if (d < best) { best = d; bi = i; } }
    if (bi >= 0 && best < reach) { want = Math.max(want, L[bi] / all); if (all - L[bi] < .045) want = 1; }
  }
  function unit() { var a = R.where(0, 0), b = R.where(1, 0); return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  function down(e) {
    hear(); byKey = false; if (!ready || !here() || held) return; try { this.setPointerCapture(e.pointerId); } catch (x) {} held = { id: e.pointerId, a: spot(e), t: performance.now(), far: 0 }; idle = 0;
    if (phase === 'intro' || phase === 'cut') { if (phase === 'intro') { sc.on = Math.max(sc.on, .6); to('cut'); } auto = false; follow(held.a); } else if (phase === 'own' && zoom > .9 && own.length < 4) { var s = R.pick(held.a[0], held.a[1]); if (s) stroke = [clampOwn(s)]; } else if (phase === 'read' && tP > 1.2) held.stick = !trying;
  }
  function move(e) {
    if (!held || e.pointerId !== held.id) return; var q = spot(e), d = Math.hypot(q[0] - held.a[0], q[1] - held.a[1]); held.far = Math.max(held.far, d); idle = 0;
    if (phase === 'cut') { (e.getCoalescedEvents ? e.getCoalescedEvents() : []).forEach(function (c) { follow(spot(c)); }); follow(q); } else if (phase === 'own' && stroke) { var s = R.pick(q[0], q[1]); if (s) { s = clampOwn(s); var l = stroke[stroke.length - 1]; if (Math.hypot(s[0] - l[0], s[1] - l[1]) > .0022 && stroke.length < 400) stroke.push(s); } }
    else if (phase === 'open' && !held.used) { var f = cl(d / (Math.min(W, H) * .52)); if (f > .02 && !held.heard) { held.heard = 1; play('unfold', .8, 1 + .1 * nth); } goal[nth] = f; if (f > .92) { held.used = 1; goal[nth] = 1; } }
  }
  function up(e) {
    if (!held || e.pointerId !== held.id) return; var h = held; held = null; if (phase === 'own' && stroke) { var p = smooth(stroke); stroke = null; addOwn(shape(p)); } else if (phase === 'open') { if (h.far < 9) flip(); else goal[nth] = h.used || goal[nth] > .3 ? 1 : 0; } else if (phase === 'read' && h.stick) stick();
  }
  function flip() { if (goal[nth] === 1) return; goal[nth] = 1; play('unfold', .8, 1 + .1 * nth); }
  function stick() { if (phase !== 'read') return; say(''); helper(''); to('stick'); play('unfold', .3, 1.25); }
  stage.addEventListener('pointerdown', function (e) { if (e.target === cv || e.target === fx) down.call(e.target, e); }); stage.addEventListener('pointermove', move); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  function assist() { hear(); if (!ready || !here()) return; idle = 0; if (phase === 'intro' || phase === 'cut') { if (phase === 'intro') to('cut'); auto = true; helper(''); } else if (phase === 'own') { if (own.length) finishOwn(); else if (zoom > .8 || RM) addOwn(halfShape(S.c)); } else if (phase === 'open') flip(); else if (phase === 'read' && !trying) stick(); }
  $('help').addEventListener('click', assist); function finishOwn() { if (phase !== 'own') return; to('zoomout'); say(''); helper(''); } $('open-up').addEventListener('click', function () { hear(); finishOwn(); });
  document.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && P.isRecipient && (e.target === document.body || e.target === stage) && phase !== 'end') { byKey = true; e.preventDefault(); assist(); } });

  /* ---------- Sound: recorded paper and scissors, and a plucked string for every snip ---------- */
  var G3 = 196, N = function (s) { return G3 * Math.pow(2, s / 12); }, NOTE = [19, 21, 24, 21, 19, 16, 14, 16, 19, 16, 14, 12, 14, 16, 12, 9, 7, 9, 12, 14, 16, 19, 16, 14, 12, 14, 9, 12].map(N), strings = {}, snd = null;
  function hear() { if (!snd) return; snd.hear(); }
  function play(n, v, r, w) { if (snd && here()) snd.play(n, v, r, w); }
  function string(ac, f) { var k = Math.round(f); if (strings[k]) return strings[k]; var sr = ac.sampleRate, n = Math.round(sr * 2.2), b = ac.createBuffer(1, n, sr), d = b.getChannelData(0), L = sr / f, m = Math.floor(L), i, fr = L - m, buf = new Float32Array(m + 2), lp = 0; for (i = 0; i < buf.length; i++) { lp += (Math.random() * 2 - 1 - lp) * .55; buf[i] = lp; } var p = 0, prev = 0, N2 = m + 1; for (i = 0; i < n; i++) { var a = buf[p], c = buf[(p + 1) % N2], y = a * (1 - fr) + c * fr, z = (y + prev) * .5 * .9972; prev = y; d[i] = y * Math.min(1, i / 40) * Math.exp(-i / sr * 1.15); buf[p] = z; p = (p + 1) % N2; } var top = 0; for (i = 0; i < n; i++) top = Math.max(top, Math.abs(d[i])); for (i = 0; i < n; i++) d[i] *= .8 / top * Math.min(1, (n - i) / 2000); return strings[k] = b; }
  function pluck(f, v, wait) { if (!live()) return; var ac = P.audio(); if (!ac) return; var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = string(ac, f); g.gain.value = v * .34; s.connect(g); g.connect(ac.destination); s.start(ac.currentTime + (wait || 0)); }
  function chord(k) { [[7, 12, 16], [9, 14, 19], [12, 16, 24]][k - 1].forEach(function (s, i) { pluck(N(s), .55, .05 + i * .09); }); }

  /* ---------- Time ---------- */
  var last = 0, seenFps = 60, slow = 0, bad = 0, warmT = 0;
  function tick(now) {
    requestAnimationFrame(tick); if (!ready || !P || !P.state) { last = now; return; } var raw = (now - last) / 1000; last = now; if (!P.seen || document.hidden || raw <= 0) return; var dt = Math.min(raw, .1); clock += dt; tP += dt; warmT += dt; size();
    if (raw < 1) { seenFps += (1 / raw - seenFps) * .06; if (!flat && warmT > 2) { bad = raw > .2 ? bad + 1 : 0; if (bad > 6) { simple('slow'); return; } if (raw > .036) slow += raw; else slow = Math.max(0, slow - raw * .7); if (slow > 1.6 && level < 2) { level++; slow = 0; warmT = 1; size(true); } } }
    if (!held) idle += dt; run(dt); paint(dt);
  }
  function run(dt) {
    var k, touch = matchMedia('(pointer: coarse)').matches;
    if (phase === 'intro' || phase === 'cut') {
      sc.on += (1 - sc.on) * (RM ? 1 : 1 - Math.exp(-dt * 4)); if (phase === 'intro') { say(step === 0 ? who() + ' folded this for you.\nCut along the dots.' : step === 1 ? 'Now this one, all the way round.' : 'And a small one.'); }
      if (auto) want = Math.min(1, want + dt * (RM ? 9 : trying && step ? 1.5 : .42)); if (guide.prog < want) { var all = guide.len[guide.len.length - 1], v = Math.min((want - guide.prog) * all, Math.max(trying && step ? 1.4 : .5, (want - guide.prog) * all * 9) * dt * (RM ? 40 : 1)); guide.prog = Math.min(1, guide.prog + v / all); if (want - guide.prog < .0005) guide.prog = want; idle = 0; }
      place(); var a = tangent(guide.prog), d = Math.atan2(Math.sin(a - sc.ang), Math.cos(a - sc.ang)); sc.ang += d * (RM ? 1 : 1 - Math.exp(-dt * 11)); var gone = guide.prog * guide.len[guide.len.length - 1], every = [.115, .105, .05][step]; sc.open = guide.prog > 0 ? .06 + .24 * Math.abs(Math.cos(gone / every * PI / 1)) : .24 + (RM ? 0 : .04 * Math.sin(clock * 3));
      if (gone > lastSnip + every) { lastSnip = gone; play(note % 2 ? 'snip2' : 'snip1', .5 + Math.random() * .12, .96 + Math.random() * .1); pluck(NOTE[note++ % NOTE.length], .5); }
      if (guide.prog >= 1) cutDone(); else if (idle > (phase === 'intro' ? 6 : 3.5) && !auto) { helper('Cut it for me'); if (phase === 'cut' && idle > 3.5) say('Keep your ' + (touch ? 'finger' : 'mouse') + ' on the dots.'); } else if (idle < .3) helper('Cut it for me', true);
    } else if (phase === 'fell') { sc.on *= RM ? 0 : Math.exp(-dt * 5); say(trying && step < 3 ? 'The scissors do the rest,\njust this once.' : ''); if (tP > (RM ? .2 : trying ? .5 : .85)) { if (step < 3) { setGuide(step); to(trying ? 'cut' : 'intro'); auto = trying; } else if (trying) { own = [halfShape(S.c)]; redraw(); nth = 0; to('open'); } else { to('own'); } } }
    else if (phase === 'own') { sc.on = 0; zoom = RM ? 1 : Math.min(1, zoom + dt / 1.1); if (!own.length && zoom > .6) { say('Now cut one of your own.\nDraw any shape in here.'); if (idle > 6) helper('Draw one for me'); else helper('Draw one for me', true); } else if (own.length >= 4 && tP > 1 && idle > 1.2 && !stroke) finishOwn(); }
    else if (phase === 'zoomout') { zoom = RM ? 0 : Math.max(0, zoom - dt / .8); if (zoom <= 0) { nth = 0; to('open'); } }
    else if (phase === 'open') {
      say(['Open it up.', trying ? '' : 'Again.', trying ? '' : 'And once more.'][nth]); for (k = 0; k < 3; k++) { var r = goal[k] - fold[k]; fold[k] = RM ? goal[k] : Math.abs(r) < .002 ? goal[k] : fold[k] + r * (1 - Math.exp(-dt * (held ? 14 : 4.6))); } ripple = .9 * ez(fold[2]);
      if (fold[nth] >= 1) { chord(nth + 1); held = null; if (nth < 2) { nth++; idle = 0; helper(''); if (trying) flip(); } else { to('read'); tell(); } } else if (idle > 4 && !held) helper('Open it for me'); else if (idle < .3) helper('Open it for me', true);
    } else if (phase === 'read' && trying) { say(''); if (!told && tP > (RM ? .5 : .9)) { told = 1; helper(''); T.done(); }
    } else if (phase === 'read') { var late = tP > (RM ? 1.5 : 3.4); if (tP > .3) say(late ? 'Tap to put it in the window.' : who() + ' cut the words first.\nYou cut the rest.'); if (late) { if (idle > 5) helper('Put it up for me'); else helper('Put it up for me', true); } }
    else if (phase === 'stick') { win = RM ? 1 : Math.min(1, win + dt / 3.0); ripple = .9 - .6 * ez(win); if (win > .74 && !landed) { landed = true; play('smooth', .9); [7, 12, 14, 16, 19, 24].forEach(function (s, i) { pluck(N(s), .6, .25 + i * .17); }); } if (win >= 1 && tP > (RM ? .3 : 3.7)) { to('end'); say('Words by ' + (S.f || 'a friend') + '.\nCut by ' + (S.to || 'you') + '.'); if (trying) T.done(true); else P.end(true); helper(''); if (byKey) $('btn-back').focus(); } }
  }
  /* The panel at the end of the try-out, or the button before it, and what a low window cuts off. */
  function foot(tight) { var under = innerWidth > 900 ? Math.max(0, H - innerHeight + 74) : 0; return under + (trying ? told || phase === 'read' || phase === 'stick' || phase === 'end' ? W >= 640 ? 100 : 172 : 84 : P.step() === 'words' && !flat ? 118 : 22); }
  function room() { if (T && !P.isRecipient && (trying ? !(H <= 480) : preview)) return [trying ? Math.max(66, H * .075) + (phase === 'read' ? 6 : W < 600 ? 72 : 80) : 22, foot()]; if (trying) return [14, phase === 'read' || phase === 'stick' || phase === 'end' ? 76 : 14]; var full = P.isRecipient, low = H <= 480, top = full ? (low ? 62 : Math.max(64, H * .085) + (W < 600 ? 74 : 84)) : preview ? 22 : 96, bot = full ? (low ? 20 : W < 440 ? 96 : 84) : preview ? 22 : 30; if (full && (phase === 'end' || phase === 'stick') && !low) bot = Math.max(bot, W < 440 ? 138 : 92); if (low && full) return [14, 14]; return [top, bot]; }
  function paint(dt) {
    var r = room(), z = phase === 'own' || phase === 'zoomout' ? { x: A.MINE.x, y: A.MINE.y, r: .135 } : null, pulse = null; if ((phase === 'intro' || phase === 'cut') && guide && !auto && (guide.prog === 0 || idle > 3)) { var q = at(guide.prog); pulse = [q[0], q[1], [.05, .05, .03][step]]; }
    rm[0] += (r[0] - rm[0]) * (RM || preview || rm[2] !== H ? 1 : 1 - Math.exp(-dt * 4)); rm[1] += (r[1] - rm[1]) * (RM || preview || rm[2] !== H ? 1 : 1 - Math.exp(-dt * 4)); rm[2] = H;
    R.draw({ fold: fold, win: win, own: zoom, zone: z, guide: guide, sc: guide || sc.on > .02 ? sc : null, stroke: stroke, pulse: pulse, ripple: ripple, t: clock, dt: dt, still: RM, top: rm[0], bot: rm[1] });
  }
  var rm = [0, 0, 0];

  /* ---------- Keeping it ---------- */
  function picture() {
    var w = 1500, h = 1875, c = document.createElement('canvas'), g = c.getContext('2d'), T = { red: '#cf141f', rose: '#e0336b', blue: '#1d3f9e', green: '#0f7a55' }[S.p], k = 1340, t = document.createElement('canvas'), q = t.getContext('2d'), big = document.createElement('canvas'); c.width = w; c.height = h; g.fillStyle = '#f5ecda'; g.fillRect(0, 0, w, h);
    A.sheet(big, 2048, { pat: S.c, words: A.words(S.m, FACE, 2048), done: 3, own: own }); t.width = t.height = k; q.drawImage(big, 0, 0, k, k); q.globalCompositeOperation = 'source-in'; q.fillStyle = T; q.fillRect(0, 0, k, k); g.shadowColor = 'rgba(80,40,10,.34)'; g.shadowBlur = 22; g.shadowOffsetX = 8; g.shadowOffsetY = 14; g.drawImage(t, (w - k) / 2, 90); g.shadowColor = 'transparent';
    g.textAlign = 'center'; g.fillStyle = T; g.font = '64px ' + FACE; g.fillText('Words by ' + (S.f || 'a friend') + '. Cut by ' + (S.to || 'me') + '.', w / 2, 1620, w - 120); g.font = '600 34px "Bricolage Grotesque", sans-serif'; g.fillStyle = '#6d4a35'; g.fillText('surprisebylink.com', w / 2, 1760); return c;
  }
  $('btn-save').addEventListener('click', function () {
    var b = this, tx = 'Save the papercut', tellB = function (s) { b.textContent = s; setTimeout(function () { b.textContent = tx; }, 2200); }, c = picture(); window.__cut.saved = [c.width, c.height]; window.__cut.canvas = c;
    c.toBlob(function (x) { if (!x) { tellB('Could not save'); return; } var f = null; try { f = new File([x], 'our-papercut.jpg', { type: 'image/jpeg' }); } catch (e) {}
      function dl() { var a = document.createElement('a'), u = URL.createObjectURL(x); a.href = u; a.download = 'our-papercut.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); tellB('Saved'); }
      if (f && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).then(function () { tellB('Done'); }, function (e) { if (e.name !== 'AbortError') dl(); }); else dl(); }, 'image/jpeg', .93);
  });

  /* ---------- Try it first: one cut, the rest goes by itself, then they open the sheet ---------- */
  if (T) {
    document.addEventListener('try:start', function () { trying = true; hear(); if (ready) reset(false); });
    document.addEventListener('try:more', function () { stick(); });
    document.addEventListener('try:stop', function () { trying = false; held = null; stroke = null; if (!P.isRecipient) begin(); });
  }

  /* ---------- The form ---------- */
  var box = $('f-m'), left = $('m-left');
  function count() { var v = box.value.replace(/\s+/g, ' ').trim(), n = v.length, long = v.split(' ').reduce(function (a, w) { return Math.max(a, w.length); }, 0); left.textContent = n >= MAX.m ? 'That is all the room there is: ' + MAX.m + ' characters.' : long > 11 ? 'One very long word makes all the letters smaller.' : n > 22 ? n + ' of ' + MAX.m + '. Fewer words come out bigger.' : n + ' of ' + MAX.m + ' characters.'; left.classList.toggle('is-full', n >= MAX.m || long > 11); }
  P = window.SurprisePlay({
    key: 'd', first: 'words', share: ['Somebody folded this for you', 'You will need scissors. They are inside.'],
    title: function (s) { return (s.to ? s.to + ', ' : '') + (s.f || (s.to ? 'someone' : 'Someone')) + ' folded this for you'; },
    read: function (v, r) { return { m: v('f-m'), to: v('f-to'), f: v('f-from'), c: r('cut'), p: r('paper') }; },
    normalize: function (d) { return { m: P.text(str(d.m), MAX.m), to: P.text(str(d.to), MAX.n), f: P.text(str(d.f), MAX.n), c: CUT.indexOf(d.c) >= 0 ? d.c : 'goat', p: PAPER.indexOf(d.p) >= 0 ? d.p : 'red' }; },
    pack: function (s) { var o = { m: s.m }; ['to', 'f'].forEach(function (k) { if (s[k]) o[k] = s[k]; }); if (s.c !== 'goat') o.c = s.c; if (s.p !== 'red') o.p = s.p; return o; },
    missing: function (s) { return s.m ? null : ['words', 'Write the words first']; },
    show: function (s, at) { if (trying) T.stop(); var o = S, turned = lastAt !== at; S = s; stage.dataset.paper = s.p; lastAt = at; count(); load(); if (!ready) return; if (o.c !== s.c || o.p !== s.p) R.dress(s.c, s.p); var full = !here(); if (full && phase === 'done' && !turned) { own = [halfShape(S.c)]; redraw(); tell(); } else reset(full); }
  });
  snd = window.PlaySound(P, {}, ['snip1', 'snip2', 'unfold', 'scraps', 'smooth']);
  P.start(); if (ready) { R.dress(S.c, S.p); begin(); } requestAnimationFrame(tick);
  window.__cut = { get trying() { return trying; }, get phase() { return phase; }, get step() { return step; }, get ready() { return ready; }, get flat() { return flat; }, get why() { return why; }, get fps() { return seenFps; }, get level() { return level; }, get fold() { return fold.slice(); }, get win() { return win; }, get zoom() { return zoom; }, get own() { return own; }, get state() { return S; }, get prog() { return guide ? guide.prog : null; }, get lines() { return letters && letters.lines; }, get px() { return letters ? letters.px * (unit() * 2) : 0; }, get sounds() { return snd.names; }, path: function () { return guide.path.map(function (p) { return R.where(p[0], p[1]); }); }, where: function (x, y) { return R.where(x, y); }, get R() { return R; }, simple: simple, picture: picture };
})();
