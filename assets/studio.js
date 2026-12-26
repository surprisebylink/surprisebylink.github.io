/* Page furniture around a tool: big selects, lines to borrow and clips that play on screen.
   The tools themselves live in tool.js and do not depend on this file. Load it last. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.Motion && window.Motion.reduce, form = $('controls'), maker = document.querySelector('.maker'), stage = document.querySelector('.stage');
  function each(q, f) { Array.prototype.forEach.call(document.querySelectorAll(q), f); }
  function fire(el, type) { el.dispatchEvent(new Event(type, { bubbles: true })); }
  function toTop() { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }

  /* The words take the ink that suits the stage; on phones they stand above it, on the same color. */
  function behind() {
    if (!stage) return;
    var c = getComputedStyle(stage), on = c.getPropertyValue('--on-stage').trim();
    if (maker) maker.style.setProperty('--behind', c.getPropertyValue('--stage').trim());
    if (on) { document.body.style.setProperty('--on', on); document.body.classList.toggle('light-top', !/^#fff(fff)?$/i.test(on)); }
  }
  behind();
  if (stage && window.MutationObserver) new MutationObserver(behind).observe(stage, { attributes: true, attributeFilter: ['class', 'data-theme', 'data-foil', 'data-scene'].concat(document.body.classList.contains('p-gender') ? 'style' : []) });

  /* 3D shapes keep to the side of the stage that has no words on it. Read by motion.js. */
  window.StageArea = function () {
    if (!stage || document.body.classList.contains('is-recipient') || !stage.classList.contains('beside') || window.innerWidth <= 900) return null;
    return [stage.clientWidth * .45, 60, stage.clientWidth, stage.clientHeight];
  };

  /* ---------- A radio group shown as one big select ---------- */
  var picks = [];
  each('[data-pick]', function (box) {
    var group = Array.prototype.slice.call(box.querySelectorAll('input[type="radio"]')), s = document.createElement('select');
    s.setAttribute('aria-label', box.dataset.pick);
    group.forEach(function (r) { var o = document.createElement('option'); o.value = r.value; o.textContent = r.parentNode.textContent.trim(); s.appendChild(o); });
    s.addEventListener('input', function (e) { e.stopPropagation(); });
    s.addEventListener('change', function (e) {
      e.stopPropagation();
      var r = group.find(function (x) { return x.value === s.value; });
      r.checked = true; fire(r, 'input'); fire(r, 'change');
    });
    box.appendChild(s);
    picks.push(function () { var on = group.find(function (r) { return r.checked; }); if (on) s.value = on.value; });
  });

  /* Text boxes take the height of their words. */
  function grow(t) { t.style.height = 'auto'; if (t.scrollHeight) t.style.height = t.scrollHeight + 'px'; }
  function sync() { picks.forEach(function (f) { f(); }); each('.grow', grow); }
  if (form) { form.addEventListener('input', sync); form.addEventListener('change', sync); }
  sync();
  window.addEventListener('load', sync);
  window.addEventListener('resize', sync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sync);

  /* ---------- Ready-made starts: data-set='{"f-m":"words","color":"gold"}' ---------- */
  each('[data-set]', function (b) {
    b.addEventListener('click', function () {
      var set = JSON.parse(b.dataset.set);
      Object.keys(set).forEach(function (k) {
        var e = $(k);
        if (e) { e.value = set[k]; fire(e, 'input'); fire(e, 'change'); return; }
        e = document.querySelector('input[name="' + k + '"][value="' + set[k] + '"]');
        if (e && !e.checked) e.click();
      });
      sync(); toTop();
    });
  });

  /* ---------- Clips play while they are on screen ---------- */
  if (!window.IntersectionObserver || reduce) return;
  var clips = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
    });
  }, { threshold: .4 });
  each('video[data-src]', function (v) { clips.observe(v); });
})();
