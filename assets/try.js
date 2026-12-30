/* "Try it first": the maker plays a short piece of the surprise before filling anything in.
   This file knows the buttons, the full screen on phones and the way out. The page itself plays: it listens for
   try:start and try:stop, and calls SurpriseTry.done() when the short piece is over. Nothing typed is touched. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, body = document.body, start = $('try-start'), top = $('try-top'), end = $('try-end'), more = $('try-more'), pushed = false, from = null;
  var me = window.SurpriseTry = { on: false, start: begin, stop: stop, done: done, hush: hush };
  if (!start) return;
  function small() { return window.innerWidth <= 900; }
  function begin(e) {
    if (me.on || body.classList.contains('is-recipient')) return;
    me.on = true; from = e && e.currentTarget && e.currentTarget.id ? e.currentTarget : start; hush(); body.classList.add('is-trying');
    if (small()) { history.pushState({ trying: 1 }, '', location.href); pushed = true; }   // the phone's own back button leaves the try-out, not the page
    window.dispatchEvent(new Event('resize')); document.dispatchEvent(new Event('try:start')); $('try-out').focus({ preventScroll: true });
  }
  /* to: 'form' brings the first question into view */
  function stop(to) {
    if (!me.on) return;
    me.on = false; hush(); body.classList.remove('is-trying');
    if (pushed) { pushed = false; if (history.state && history.state.trying) history.back(); }
    window.dispatchEvent(new Event('resize')); document.dispatchEvent(new Event('try:stop'));
    if (to === 'form') { var h = document.querySelector('.fill-step:not([hidden]) h2'); if (small()) setTimeout(function () { document.querySelector('.fill').scrollIntoView({ block: 'start' }); }, 60); if (h) h.focus({ preventScroll: true }); }
    else if (to === 'out') { var b = from && from.getClientRects().length ? from : start; if (b.getClientRects().length) b.focus({ preventScroll: true }); }
  }
  /* The short piece is over. whole: they walked on and saw all of it. */
  function done(whole) { if (!me.on) return; $('try-say').textContent = whole ? end.dataset.whole : end.dataset.part; more.hidden = !!whole; end.hidden = false; body.classList.add('is-tried'); }
  function hush() { end.hidden = true; body.classList.remove('is-tried'); }
  start.addEventListener('click', begin); top.addEventListener('click', begin);
  $('try-out').addEventListener('click', function () { stop('out'); });
  $('try-make').addEventListener('click', function () { stop('form'); });
  more.addEventListener('click', function () { hush(); document.dispatchEvent(new Event('try:more')); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && me.on) stop('out'); });
  window.addEventListener('popstate', function () { if (me.on && pushed) { pushed = false; stop('out'); } }, true);
  /* Typing, choosing or moving to another step is an answer too: back to their own card. */
  ['input', 'change'].forEach(function (n) { $('controls').addEventListener(n, function () { stop(); }, true); });
})();
