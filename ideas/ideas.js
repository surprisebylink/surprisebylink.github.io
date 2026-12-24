/* The idea wall: filter the tiles, and play the one being pointed at. */
(function () {
  'use strict';
  var form = document.getElementById('filters'), found = document.getElementById('found'), grid = document.getElementById('ideas');
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.idea'));
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pick = { when: '', how: '' };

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
  function fits(t, when, how) { return (!when || t.dataset.when.split(' ').indexOf(when) >= 0) && (!how || t.dataset.how === how); }

  function apply(quiet) {
    var move = !quiet && !still && tiles[0].animate, was = move && tiles.map(function (t) { return t.hidden ? null : t.getBoundingClientRect(); });
    var n = 0;
    tiles.forEach(function (t) { t.hidden = !fits(t, pick.when, pick.how); if (t.hidden) stop(t); else n++; });
    /* A choice that would leave nothing cannot be made. */
    form.querySelectorAll('input').forEach(function (i) {
      i.checked = pick[i.name] === i.value;
      i.disabled = !tiles.some(function (t) { return i.name === 'when' ? fits(t, i.value, pick.how) : fits(t, pick.when, i.value); });
    });
    found.textContent = n + ' ' + (n === 1 ? found.dataset.one || 'idea' : found.dataset.many || 'ideas');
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

  /* ideas/#birthday or ideas/#birthday+scratch can be linked to directly. */
  function fromAddress() {
    pick = { when: '', how: '' };
    location.hash.slice(1).split('+').forEach(function (w) {
      if (!/^[a-z]+$/.test(w)) return;
      ['when', 'how'].forEach(function (k) { if (form.querySelector('input[name=' + k + '][value="' + w + '"]')) pick[k] = w; });
    });
    if (!tiles.some(function (t) { return fits(t, pick.when, pick.how); })) pick.how = '';
  }
  form.addEventListener('change', function (e) {
    pick[e.target.name] = e.target.value;
    var h = [pick.when, pick.how].filter(Boolean).join('+');
    history.replaceState(null, '', h ? '#' + h : location.pathname);
    apply();
  });
  addEventListener('hashchange', function () { if (location.hash !== '#ideas') { fromAddress(); apply(); } });
  form.hidden = false;
  fromAddress(); apply(true);
})();
