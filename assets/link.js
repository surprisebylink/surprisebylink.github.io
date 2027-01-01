/* Shared helpers for every "make a link" page.
   The surprise is stored in the part of the address after the # sign.
   Browsers never send that part to a server, so nothing is uploaded. */
(function () {
  'use strict';

  function encode(obj) {
    var bytes = new TextEncoder().encode(JSON.stringify(obj));
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decode(str) {
    try {
      var b64 = String(str).replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var obj = JSON.parse(new TextDecoder().decode(bytes));
      return obj && typeof obj === 'object' && !Array.isArray(obj) ? obj : null;
    } catch (e) {
      return null;
    }
  }

  /* Returns undefined when the address has no such key, null when it is unreadable. */
  function read(key) {
    var hash = location.hash.replace(/^#/, '');
    if (!hash) return undefined;
    var parts = hash.split('&');
    for (var i = 0; i < parts.length; i++) {
      var eq = parts[i].indexOf('=');
      if (eq > 0 && parts[i].slice(0, eq) === key) return decode(parts[i].slice(eq + 1));
    }
    return undefined;
  }

  function baseUrl() { return location.href.split('#')[0].replace(/([?&])utm_[^&]*/g, '$1').replace(/&&+/g, '&').replace('?&', '?').replace(/[?&]$/, ''); }  // a visit tag from our own short address never travels on in the link someone sends

  function url(key, obj) { return baseUrl() + '#' + key + '=' + encode(obj); }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;left:-999px;top:0;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  /* Resolves true when the system share sheet was used. */
  function share(data) {
    if (!navigator.share) return Promise.resolve(false);
    return navigator.share(data).then(function () { return true; }, function (err) {
      return !!(err && err.name === 'AbortError');
    });
  }

  function clean(value, max) {
    return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
  }

  window.SurpriseLink = { encode: encode, decode: decode, read: read, url: url, baseUrl: baseUrl, copy: copy, share: share, clean: clean, canShare: !!navigator.share };
})();
