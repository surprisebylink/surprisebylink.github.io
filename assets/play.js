/* What the cat, shadow and train pages share: the form, the link, opening a link, sound on or off, sending one back.
   Each page passes its own rules in; the words travel in the address after the # sign and are not uploaded. */
(function () {
  'use strict';
  var L = window.SurpriseLink, $ = function (id) { return document.getElementById(id); };

  window.SurprisePlay = function (o) {
    var me = { state: null, isRecipient: false, quiet: false, reduce: window.Motion.reduce, seen: true }, title0 = document.title, stage = $('stage'), body = document.body;
    me.say = function (s) { if ($('say').textContent !== s) $('say').textContent = s; };
    me.text = function (v, n) { return L.clean(v, n).replace(/[\uD800-\uDBFF]$/, ''); };
    me.radio = function (n) { var e = document.querySelector('input[name="' + n + '"]:checked'); return e ? e.value : ''; };
    me.step = function () { return me.isRecipient ? null : body.dataset.step || o.first; };
    me.end = function (on) { $('end').hidden = !on; body.classList.toggle('is-over', !!on); };

    /* Sound is made on the page and starts only after a touch, as browsers ask. */
    var ac = null;
    me.audio = function () {
      if (me.quiet) return null;
      try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { me.quiet = true; return null; }
    };
    $('btn-mute').addEventListener('click', function () {
      me.quiet = !me.quiet; this.setAttribute('aria-pressed', String(me.quiet)); this.textContent = me.quiet ? 'Sound off' : 'Sound on';
      if (ac) { if (me.quiet) ac.suspend(); else ac.resume(); }
    });
    if (window.IntersectionObserver) new IntersectionObserver(function (r) { me.seen = r[r.length - 1].isIntersecting; }).observe(stage);

    function link() { return L.url(o.key, o.pack(me.state)); }
    function show() { stage.dataset.theme = me.state.c || ''; o.show(me.state, me.step()); }
    function update() {
      me.state = o.normalize(o.read(function (id) { return $(id).value; }, me.radio));
      var no = o.missing(me.state), url = no ? '' : link(), open = $('btn-open');
      $('btn-copy').disabled = !!no; $('link-out').value = url; open.hidden = !!no; if (url) open.href = url; else open.removeAttribute('href');
      $('btn-share').hidden = !L.canShare || !!no; $('copy-status').textContent = '';
      if (no) { $('btn-need').textContent = no[1]; $('btn-need').dataset.goto = no[0]; }
      show();
    }
    function route() {
      var d = L.read(o.key), s = d && o.normalize(d);
      if (s && o.missing(s)) d = s = null;
      me.isRecipient = !!s; body.classList.toggle('is-recipient', me.isRecipient); $('bad-link').hidden = d !== null; me.end(false);
      if (s) { me.state = s; document.title = o.title(s); show(); window.scrollTo(0, 0); } else { document.title = title0; update(); }
    }
    var f = $('controls'); f.addEventListener('input', update); f.addEventListener('change', update);
    document.addEventListener('fill:step', function () { if (!me.isRecipient) show(); });
    $('link-out').addEventListener('focus', function () { this.select(); });
    $('btn-copy').addEventListener('click', function () { L.copy(link()).then(function (ok) { $('copy-status').textContent = ok ? 'Link copied. Paste it into a message.' : 'Could not copy. Select the link below and copy it by hand.'; if (!ok) $('link-out').select(); }); });
    $('btn-share').addEventListener('click', function () { L.share({ title: o.share[0], text: o.share[1], url: link() }); });
    if ($('btn-again')) $('btn-again').addEventListener('click', function () { me.end(false); show(); });
    /* Their turn: the same page as a maker, names swapped, the words empty. */
    $('btn-back').addEventListener('click', function () {
      var to = me.state.f, from = me.state.to || ''; history.pushState(null, '', location.pathname + location.search);
      if ($('f-to')) $('f-to').value = to; $('f-from').value = from; $('f-m').value = '';
      route(); document.querySelector('.fill-tabs button').click(); window.scrollTo(0, 0);
    });
    me.start = function () { route(); window.addEventListener('hashchange', route); window.addEventListener('popstate', route); };
    return me;
  };
})();
