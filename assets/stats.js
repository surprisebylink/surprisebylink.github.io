/* Visit statistics (Google Analytics 4). No pop-up; see askFirst() for who is counted.
   Never sent: the part of the address after #, the ?name=... part, or anything typed. */
(function () {
  'use strict';
  var ID = 'G-22M146CNB1', HOSTS = ['surprisebylink.github.io', 'surprisebylink.com', 'www.surprisebylink.com'], KEY = 'stats-choice';
  if (HOSTS.indexOf(location.hostname) < 0) return;
  var hash = location.hash, title = document.title, on = false, loaded = false;
  /* Someone opening a surprise is not counted. */
  var guest = /=/.test(hash) && !/^#(idea|start)=/.test(hash);

  /* No pop-up. Where the law asks for a yes first (EU, EEA, UK, Switzerland), and
     where the time zone is unknown, nothing loads unless the visitor turns it on
     on the privacy page. Elsewhere visits are counted unless they turn it off. */
  function askFirst() {
    var z = '';
    try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    if (!/^(America|Australia|Pacific|Asia|Africa|Indian|Atlantic)\//.test(z)) return true;
    return /^(Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe|Faeroe|Jan_Mayen)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|America\/(Martinique|Guadeloupe|Cayenne|Marigot|St_Barthelemy|Miquelon)|Indian\/(Reunion|Mayotte))$/.test(z);
  }
  function allowed() {
    var v = get();
    return v === 'yes' || (v !== 'no' && !navigator.globalPrivacyControl && !askFirst());
  }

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
    s.onload = function () { loaded = true; };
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
    status();
  }

  /* Privacy page: show the current choice and let people change it. */
  function status() {
    var p = document.getElementById('stats-status'), b = document.getElementById('stats-change');
    if (!p || !b) return;
    var yes = allowed();
    p.textContent = yes ? 'Visit statistics are on in this browser.' : 'Visit statistics are off in this browser.';
    b.textContent = yes ? 'Turn them off' : 'Turn them on';
    b.hidden = false;
    b.onclick = function () { choose(!yes); };
  }

  /* Which tools get used. Only the kind of button is sent. */
  var ACTION = { 'btn-copy': 'copy_link', 'btn-share': 'share_link', 'btn-print': 'print_page', 'btn-save': 'save_picture' };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button[id]'), name = b && ACTION[b.id];
    if (on && name && allowed()) gtag('event', name);
  }, true);

  /* For after.js: the yes or no under the tool, and the reminder buttons. Only these three names are sent. */
  window.siteStats = {
    ready: function () { return loaded && on && allowed(); },
    say: function (name) { if (on && allowed() && /^(easy_yes|easy_no|add_reminder)$/.test(name)) gtag('event', name); }
  };

  status();
  if (guest) return;
  if (!allowed()) return;
  /* Wait for load: the tools read ?name=... from the address first. */
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
