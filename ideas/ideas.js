/* The idea wall: filter the tiles, and play the one being pointed at. */
(function () {
  'use strict';
  var form = document.getElementById('filters'), found = document.getElementById('found'), grid = document.getElementById('ideas');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.idea'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pick = '';

  /* ---------- What comes first ---------- */
  /* The page starts with Valentine's Day. In other seasons what fits them moves up, the ones made only for them first,
     and what is only for a day that has passed goes to the end. */
  var now = new Date(), day = (now.getMonth() + 1) * 100 + now.getDate();
  var season = day >= 1101 && day <= 1226 ? 'christmas' : day >= 215 && day < 1101 ? 'birthday' : '';
  var past = season === 'christmas' ? [] : ['christmas', 'valentine'];
  function tags(t) { return t.dataset.when.split(' '); }
  function rank(t) { var g = tags(t); return g.indexOf(season) >= 0 ? g.length : g.every(function (x) { return past.indexOf(x) >= 0; }) ? 99 : 50; }
  if (season) {
    tiles.sort(function (a, b) { return rank(a) - rank(b); });
    tiles.forEach(function (t, n) { if (n < 8) t.querySelector('img').loading = 'eager'; grid.appendChild(t); });
    var chip = form && form.querySelector('input[value="' + season + '"]');
    if (chip) form.querySelector('label').after(chip.parentNode);
  }

  /* ---------- Playing ---------- */
  function play(t) {
    if (still || t.playing) return;
    t.playing = true;
    var v = t.querySelector('video');
    if (!v.src) v.src = v.dataset.src;
    v.currentTime = 0;
    var p = v.play();
    /* The still picture stays until there is really something moving under it. */
    if (p) p.then(function () { if (t.playing) t.classList.add('on'); }, function () {});
  }
  function stop(t) {
    if (!t.playing) return;
    t.playing = false;
    t.classList.remove('on');
    t.querySelector('video').pause();
  }
  tiles.forEach(function (t) {
    t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') play(t); });
    t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') stop(t); });
    t.addEventListener('focusin', function () { if (t.querySelector(':focus-visible')) play(t); });
    t.addEventListener('focusout', function () { stop(t); });
  });
  /* No mouse: the row in the middle of the screen plays by itself. */
  if (!matchMedia('(hover: hover)').matches && window.IntersectionObserver) {
    var mid = new IntersectionObserver(function (list) { list.forEach(function (e) { if (e.isIntersecting) play(e.target); else stop(e.target); }); }, { rootMargin: '-52% 0px -47% 0px' });
    tiles.forEach(function (t) { mid.observe(t); });
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden) tiles.forEach(stop); });

  /* ---------- Filters ---------- */
  if (!form) return;   /* The short walls in other languages have none. */
  function fits(t, when) { return !when || tags(t).indexOf(when) >= 0; }
  /* With a filter on, what is made only for that day comes first. */
  var laid = '';
  function lay(pick) {
    if (pick === laid) return;
    laid = pick;
    (pick ? tiles.slice().sort(function (a, b) { return tags(a).length - tags(b).length; }) : tiles).forEach(function (t) { grid.appendChild(t); });
  }

  function apply(quiet) {
    var move = !quiet && !still && tiles[0].animate, was = move && tiles.map(function (t) { return t.hidden ? null : t.getBoundingClientRect(); });
    var n = 0;
    lay(pick);
    tiles.forEach(function (t) { t.hidden = !fits(t, pick); if (t.hidden) stop(t); else n++; });
    form.querySelectorAll('input').forEach(function (i) { i.checked = pick === i.value; });
    found.textContent = n + (n === 1 ? ' idea' : ' ideas');
    if (quiet) return;
    /* Far down the wall: go back up to where the results start. */
    var start = grid.getBoundingClientRect().top + scrollY - form.offsetHeight;
    if (getComputedStyle(form).position === 'sticky' && scrollY > start) scrollTo(0, start);
    if (!move) return;
    tiles.forEach(function (t, i) {
      if (t.hidden) return;
      t.getAnimations().forEach(function (a) { if (a.id === 'sort') a.cancel(); });
      var a = was[i], b = t.getBoundingClientRect(), how = { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)', id: 'sort' };
      if (!a) t.animate([{ opacity: 0, transform: 'scale(.86)' }, { opacity: 1, transform: 'none' }], how);
      else if (a.left !== b.left || a.top !== b.top) t.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], how);
    });
  }

  /* ideas/#birthday can be linked to directly. Older links may say #birthday+scratch: the second word is ignored. */
  function fromAddress() {
    var w = location.hash.slice(1).split('+')[0];
    pick = /^[a-z]+$/.test(w) && form.querySelector('input[value="' + w + '"]') ? w : '';
  }
  form.addEventListener('change', function (e) {
    pick = e.target.value;
    history.replaceState(null, '', pick ? '#' + pick : location.pathname);
    apply();
  });
  addEventListener('hashchange', function () { if (location.hash !== '#ideas') { fromAddress(); apply(); } });
  form.hidden = false;
  fromAddress(); apply(true);
})();
