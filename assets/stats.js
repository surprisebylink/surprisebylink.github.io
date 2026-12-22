/* Visit statistics (Google Analytics 4). Nothing loads until the visitor says yes.
   Never sent: the part of the address after #, the ?name=... part, or anything typed. */
(function () {
  'use strict';
  var ID = 'G-22M146CNB1', HOSTS = ['surprisebylink.github.io', 'surprisebylink.com', 'www.surprisebylink.com'], KEY = 'stats-choice';
  if (HOSTS.indexOf(location.hostname) < 0) return;
  var hash = location.hash, title = document.title, on = false, box = null;
  /* Someone opening a surprise sees no question and is not counted. */
  var guest = /=/.test(hash) && !/^#(idea|start)=/.test(hash);

  var TEXT = {
    en: ['May we count this visit?', 'Google Analytics would show us which pages people use. It uses cookies and never gets what you type.', 'Yes, that’s fine', 'No, thanks', 'Privacy'],
    de: ['Dürfen wir diesen Besuch zählen?', 'Google Analytics würde uns zeigen, welche Seiten genutzt werden. Es verwendet Cookies und erhält nie, was du eintippst.', 'Ja, in Ordnung', 'Nein, danke', 'Datenschutz (Englisch)'],
    fr: ['Pouvons-nous compter cette visite ?', 'Google Analytics nous montrerait quelles pages sont utilisées. Il utilise des cookies et ne reçoit jamais ce que vous écrivez.', 'Oui, d’accord', 'Non, merci', 'Confidentialité (en anglais)'],
    es: ['¿Podemos contar esta visita?', 'Google Analytics nos mostraría qué páginas se usan. Usa cookies y nunca recibe lo que escribes.', 'Sí, de acuerdo', 'No, gracias', 'Privacidad (en inglés)']
  };
  var T = TEXT[(document.documentElement.lang || 'en').slice(0, 2)] || TEXT.en;

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  /* Page address without names or messages; only campaign tags are kept. */
  function address() {
    var keep = [];
    new URLSearchParams(location.search).forEach(function (v, k) {
      if (/^utm_(source|medium|campaign)$/.test(k) && /^[\w.-]{1,60}$/.test(v)) keep.push(k + '=' + v);
    });
    return location.origin + location.pathname + (keep.length ? '?' + keep.join('&') : '');
  }
  function from() { try { var u = new URL(document.referrer); return u.origin + u.pathname; } catch (e) { return ''; } }

  function gtag() { window.dataLayer.push(arguments); }
  function start() {
    window['ga-disable-' + ID] = false;
    if (on) return;
    on = true;
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    /* Google's script reads the address bar and the referrer itself and ignores
       page_location / page_referrer (checked 2026-12-22), so clean both before it loads. */
    if (location.search) history.replaceState(history.state, '', address() + location.hash);
    var ref = from();
    if (document.referrer !== ref) Object.defineProperty(document, 'referrer', { configurable: true, get: function () { return ref; } });
    gtag('config', ID, { page_title: title, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 180 * 24 * 60 * 60 });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }
  function stop() {
    window['ga-disable-' + ID] = true;
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^_ga/.test(n)) ['', ';domain=' + location.hostname, ';domain=.' + location.hostname].forEach(function (d) {
        document.cookie = n + '=;path=/;max-age=0' + d;
      });
    });
  }
  function choose(yes) {
    put(yes ? 'yes' : 'no');
    if (yes) start(); else stop();
    if (box) { box.remove(); box = null; }
    status();
  }

  function ask() {
    var css = document.createElement('style');
    css.textContent = '.stats-ask{position:fixed;z-index:40;left:16px;bottom:16px;width:min(360px,calc(100vw - 32px));box-sizing:border-box;padding:16px;background:var(--bg);color:var(--ink);border:1px solid var(--edge);border-radius:var(--radius);box-shadow:0 8px 28px rgba(0,0,0,.16);font:400 15px/1.45 var(--font-ui)}' +
      '.stats-ask b{display:block;margin-bottom:4px}.stats-ask p{margin:0 0 12px;color:var(--ink-soft)}.stats-ask a{color:inherit}' +
      '.stats-ask div{display:flex;gap:8px}.stats-ask button{flex:1;min-height:44px;padding:8px;font:600 15px/1.2 var(--font-ui);color:var(--ink);background:var(--tint);border:1px solid var(--edge);border-radius:10px;cursor:pointer}' +
      '.stats-ask button:focus-visible,.stats-ask a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}' +
      '@media(max-width:480px){.stats-ask{left:8px;bottom:8px;width:calc(100vw - 16px);padding:12px;font-size:14px}}@media print{.stats-ask{display:none!important}}';
    document.head.appendChild(css);
    box = document.createElement('section');
    box.className = 'stats-ask';
    box.setAttribute('aria-label', T[0]);
    box.innerHTML = '<b></b><p><span></span> <a></a></p><div><button type="button"></button><button type="button"></button></div>';
    var b = box.querySelectorAll('button'), a = box.querySelector('a');
    box.querySelector('b').textContent = T[0];
    box.querySelector('span').textContent = T[1];
    a.textContent = T[4]; a.href = '/privacy/#statistics';
    b[0].textContent = T[3]; b[1].textContent = T[2];
    b[0].addEventListener('click', function () { choose(false); });
    b[1].addEventListener('click', function () { choose(true); });
    document.body.appendChild(box);
  }

  /* Privacy page: show the current choice and let people change it. */
  function status() {
    var p = document.getElementById('stats-status'), b = document.getElementById('stats-change');
    if (!p || !b) return;
    var yes = get() === 'yes';
    p.textContent = yes ? 'Visit statistics are on in this browser.' : 'Visit statistics are off in this browser.';
    b.textContent = yes ? 'Turn them off' : 'Turn them on';
    b.hidden = false;
    b.onclick = function () { choose(!yes); };
  }

  /* Which tools get used. Only the kind of button is sent. */
  var ACTION = { 'btn-copy': 'copy_link', 'btn-share': 'share_link', 'btn-print': 'print_page', 'btn-save': 'save_picture' };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[id]'), name = b && ACTION[b.id];
    if (on && name && get() === 'yes') gtag('event', name);
  }, true);

  status();
  if (guest) return;
  var saved = get();
  /* Wait for load: the tools read ?name=... from the address first. */
  if (saved === 'yes') { if (document.readyState === 'complete') start(); else addEventListener('load', start); }
  else if (saved !== 'no' && !navigator.globalPrivacyControl) setTimeout(function () { if (!get()) ask(); }, 1500);
})();
