/* The fill-in card every maker shares: one short question at a time, then the link.
   Steps are plain sections; the tools read the same fields as before and do not depend on this file. */
(function () {
  'use strict';
  var box = document.querySelector('.fill');
  if (!box) return;
  var body = document.body, list = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  var tabs = list('.fill-tabs button', box), parts = list('.fill-step', box), back = box.querySelector('.fill-back'), next = box.querySelector('.fill-next'), now = 0;

  function go(n, moved) {
    now = Math.max(0, Math.min(parts.length - 1, n));
    tabs.forEach(function (t, i) { t.classList.toggle('is-done', i < now); if (i === now) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
    parts.forEach(function (p, i) { p.hidden = i !== now; });
    body.dataset.step = parts[now].dataset.name;
    back.hidden = !now;
    next.hidden = now === parts.length - 1;
    if (!next.hidden) next.querySelector('span').textContent = tabs[now + 1].dataset.name;
    if (!moved) return;
    window.dispatchEvent(new Event('resize'));   // text boxes measure themselves again
    document.dispatchEvent(new CustomEvent('fill:step', { detail: parts[now].dataset }));
    parts[now].querySelector('h2').focus({ preventScroll: true });
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: 'start' });
  }
  function named(name) { return Math.max(0, parts.findIndex(function (p) { return p.dataset.name === name; })); }

  tabs.forEach(function (t, i) { t.addEventListener('click', function () { go(i, true); }); });
  back.addEventListener('click', function () { go(now - 1, true); });
  next.addEventListener('click', function () { go(now + 1, true); });
  box.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing || e.target.type !== 'text' || e.target.readOnly) return;
    e.preventDefault(); go(now + 1, true);
  });

  /* Ready-made words inside the card */
  list('[data-fill]', box).forEach(function (b) {
    b.addEventListener('click', function () { var f = document.getElementById(b.dataset.fill); f.value = b.textContent; f.dispatchEvent(new Event('input', { bubbles: true })); });
  });
  /* Ready-made starts further down the page lead back to the step they changed. */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-set], [data-goto], #ideas button');
    if (b) go(b.dataset.goto ? named(b.dataset.goto) : 0, true);
  });
  /* Buttons that play the surprise on this page */
  list('[data-play]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.dataset.play) document.getElementById(b.dataset.play).click();
      var see = document.querySelector('.preview') || document.querySelector('.v-pane:not([hidden])');
      if (window.innerWidth <= 900) see.scrollIntoView({ block: 'start' });
    });
  });

  /* What they will read at the end, next to the fields that change it */
  var echoes = list('[data-echo]'), form = document.getElementById('controls');
  function echo() {
    var any = false;
    echoes.forEach(function (el) {
      var f = document.getElementById(el.dataset.echo), v = f.value.trim() || (el.hasAttribute('data-or') ? f.placeholder : '');
      el.textContent = v; el.hidden = !v; any = any || !!v;
    });
    if (echoes.length) echoes[0].parentNode.hidden = !any;
  }
  form.addEventListener('input', echo); form.addEventListener('change', echo);
  echo(); go(0);
})();

/* After the first copy or share, after.js asks whether it was easy and offers a holiday reminder. */
(function () {
  'use strict';
  var base = document.currentScript.src.replace(/[^\/]*$/, ''), done = false;
  function after() {
    if (done) return;
    done = true;
    var c = document.createElement('link'), s = document.createElement('script');
    c.rel = 'stylesheet'; c.href = base + 'after.css';
    c.onload = function () { s.src = base + 'after.js'; document.body.appendChild(s); };
    document.head.appendChild(c);
  }
  /* Only when the link really was copied or shared from the Copy link and Share buttons. */
  var L = window.SurpriseLink, from = '';
  document.addEventListener('click', function (e) { var b = e.target.closest('button'); from = b ? b.id : ''; }, true);
  function watch(name, id) {
    var real = L[name];
    L[name] = function (x) {
      var mine = from === id, p = real(x);
      if (mine) p.then(function (ok) { if (ok) after(); });
      return p;
    };
  }
  if (L) { watch('copy', 'btn-copy'); watch('share', 'btn-share'); }
})();
