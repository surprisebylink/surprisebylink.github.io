/* The parts of the page around the letter: the "link copied" sheet, the three No buttons to try,
   lines to borrow, and clips that play while they are on screen. The card itself is in tool.js. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.Motion && window.Motion.reduce;

  function toTop() { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  $('ideas').addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') toTop(); });

  /* ---------- three No buttons to try ---------- */
  var X = window.CARD_TEXT || {}, RUN = X.run || ['No', 'Are you sure?', 'Really sure?', 'Last chance', 'Okay, I give up'];
  var GROW = X.shrink ? X.shrink.concat(document.querySelector('.demo-no').dataset.end) : ['No', 'Are you sure?', 'Really sure?', 'Pretty please?', 'Final answer?', 'Fine. No.'];
  document.querySelectorAll('.kind').forEach(function (box) {
    var kind = box.dataset.kind, area = box.querySelector('.play-area'), no = box.querySelector('.demo-no'), yes = box.querySelector('.yes'), n = 0, timer = 0;
    function reset() { n = 0; no.textContent = no.dataset.no || 'No'; no.classList.remove('loose'); no.style.cssText = ''; area.style.removeProperty('--grow'); }
    function soon() { clearTimeout(timer); timer = setTimeout(reset, 4200); }
    function run() {
      n++;
      no.textContent = RUN[Math.min(n, RUN.length - 1)];
      var a = area.getBoundingClientRect(), y = yes.getBoundingClientRect(), old = no.getBoundingClientRect(), x, t, i = 0;
      no.classList.add('loose');
      var w = no.offsetWidth, h = no.offsetHeight;
      do {
        x = Math.random() * Math.max(0, a.width - w);
        t = 14 + Math.random() * Math.max(0, a.height - h - 28);
        i++;
      } while (i < 60 && ((x + a.left < y.right + 10 && x + a.left + w > y.left - 10 && t + a.top < y.bottom + 10 && t + a.top + h > y.top - 10) || Math.abs(x + a.left - old.left) + Math.abs(t + a.top - old.top) < 80));
      no.style.left = x + 'px'; no.style.top = t + 'px';
      soon();
    }
    var fresh = 0;
    if (kind === 'run' && !reduce) {
      no.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && n < RUN.length - 1) run(); });
      no.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && n < RUN.length - 1) { run(); fresh = Date.now(); } });
    }
    no.addEventListener('click', function () {
      if (Date.now() - fresh < 500) return;
      if (kind === 'shrink') {
        n = Math.min(n + 1, 5);
        no.textContent = GROW[n];
        area.style.setProperty('--grow', n < 5 ? 1 + n * .16 : 1);
        no.style.transform = 'scale(' + (n < 5 ? 1 - n * .07 : 1) + ')';
        area.style.gap = 12 + n * 9 + 'px';
        if (n === 5) area.style.gap = '';
      } else no.textContent = no.dataset.end || 'No it is.';
      soon();
    });
    box.querySelector('.use').addEventListener('click', function () {
      document.querySelector('input[name="no"][value="' + kind + '"]').click();
      toTop();
    });
  });

  /* ---------- on screen ---------- */
  var chat = document.querySelector('.chat');
  Array.from(chat.children).forEach(function (c, i) { c.style.setProperty('--i', i); });
  if (!window.IntersectionObserver || reduce) return;
  if (chat.getBoundingClientRect().top > innerHeight * .8) chat.classList.add('wait');
  new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { chat.classList.remove('wait'); o.disconnect(); } }, { threshold: .25 }).observe(chat);
  var clips = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    });
  }, { threshold: .4 });
  document.querySelectorAll('.more-card video').forEach(function (v) { clips.observe(v); });
})();
