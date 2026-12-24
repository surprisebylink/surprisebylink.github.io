/* After the first copy, share or print: one question, and a reminder for the next holiday.
   The answer goes to visit statistics, so the question only appears when those are on.
   The reminder is a plain calendar file; this tab only remembers
   that it was answered, saved or closed, so nobody is asked twice. */
(function () {
  'use strict';
  var DAYS = [
    {"lang":"en","name":"Valentine’s Day","date":"2027-02-14","remind":"2027-02-07","file":"valentines-en-2027.ics","title":"Valentine’s Day is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"fr","name":"la Saint-Valentin","date":"2027-02-14","remind":"2027-02-07","file":"valentines-fr-2027.ics","title":"La Saint-Valentin est dans une semaine : crée une surprise","url":"https://surprisebylink.com/fr/idees/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"de","name":"Valentinstag","date":"2027-02-14","remind":"2027-02-07","file":"valentines-de-2027.ics","title":"In einer Woche ist Valentinstag: Mach eine Überraschung","url":"https://surprisebylink.com/de/ideen/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"es","name":"San Valentín","date":"2027-02-14","remind":"2027-02-07","file":"valentines-es-2027.ics","title":"San Valentín es en una semana: prepara una sorpresa","url":"https://surprisebylink.com/es/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"en","name":"Mother’s Day","date":"2027-03-07","remind":"2027-02-28","file":"mothers-uk-2027.ics","title":"Mother’s Day is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder","zone":"^Europe/(London|Dublin|Belfast|Jersey|Guernsey|Isle_of_Man)$"},
    {"lang":"es","name":"Día de la Madre","date":"2027-05-02","remind":"2027-04-25","file":"mothers-es-2027.ics","title":"El Día de la Madre es en una semana: prepara una sorpresa","url":"https://surprisebylink.com/es/ideas/?utm_source=calendar&utm_medium=reminder","zone":"^(Europe/Madrid|Atlantic/Canary|Africa/Ceuta)$"},
    {"lang":"en","name":"Mother’s Day","date":"2027-05-09","remind":"2027-05-02","file":"mothers-us-2027.ics","title":"Mother’s Day is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder","zone":"^(US/|Canada/|Australia/|Pacific/(Honolulu|Auckland)$|America/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Indiana/|Kentucky/|North_Dakota/|Toronto|Halifax|St_Johns|Moncton|Winnipeg|Regina|Edmonton|Vancouver))"},
    {"lang":"de","name":"Muttertag","date":"2027-05-09","remind":"2027-05-02","file":"mothers-de-2027.ics","title":"In einer Woche ist Muttertag: Mach eine Überraschung","url":"https://surprisebylink.com/de/ideen/?utm_source=calendar&utm_medium=reminder","zone":"^Europe/(Berlin|Busingen|Vienna|Zurich)$"},
    {"lang":"fr","name":"la fête des Mères","date":"2027-05-30","remind":"2027-05-23","file":"mothers-fr-2027.ics","title":"La fête des Mères est dans une semaine : crée une surprise","url":"https://surprisebylink.com/fr/idees/?utm_source=calendar&utm_medium=reminder","zone":"^Europe/Paris$"},
    {"lang":"de","name":"Heiligabend","date":"2027-12-24","remind":"2027-12-17","file":"christmas-de-2027.ics","title":"In einer Woche ist Heiligabend: Mach eine Überraschung","url":"https://surprisebylink.com/de/ideen/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"en","name":"Christmas","date":"2027-12-25","remind":"2027-12-18","file":"christmas-en-2027.ics","title":"Christmas is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"fr","name":"Noël","date":"2027-12-25","remind":"2027-12-18","file":"christmas-fr-2027.ics","title":"Noël est dans une semaine : crée une surprise","url":"https://surprisebylink.com/fr/idees/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"es","name":"Navidad","date":"2027-12-25","remind":"2027-12-18","file":"christmas-es-2027.ics","title":"Navidad es en una semana: prepara una sorpresa","url":"https://surprisebylink.com/es/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"en","name":"Valentine’s Day","date":"2028-02-14","remind":"2028-02-07","file":"valentines-en-2028.ics","title":"Valentine’s Day is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"fr","name":"la Saint-Valentin","date":"2028-02-14","remind":"2028-02-07","file":"valentines-fr-2028.ics","title":"La Saint-Valentin est dans une semaine : crée une surprise","url":"https://surprisebylink.com/fr/idees/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"de","name":"Valentinstag","date":"2028-02-14","remind":"2028-02-07","file":"valentines-de-2028.ics","title":"In einer Woche ist Valentinstag: Mach eine Überraschung","url":"https://surprisebylink.com/de/ideen/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"es","name":"San Valentín","date":"2028-02-14","remind":"2028-02-07","file":"valentines-es-2028.ics","title":"San Valentín es en una semana: prepara una sorpresa","url":"https://surprisebylink.com/es/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"en","name":"Mother’s Day","date":"2028-03-26","remind":"2028-03-19","file":"mothers-uk-2028.ics","title":"Mother’s Day is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder","zone":"^Europe/(London|Dublin|Belfast|Jersey|Guernsey|Isle_of_Man)$"},
    {"lang":"es","name":"Día de la Madre","date":"2028-05-07","remind":"2028-04-30","file":"mothers-es-2028.ics","title":"El Día de la Madre es en una semana: prepara una sorpresa","url":"https://surprisebylink.com/es/ideas/?utm_source=calendar&utm_medium=reminder","zone":"^(Europe/Madrid|Atlantic/Canary|Africa/Ceuta)$"},
    {"lang":"en","name":"Mother’s Day","date":"2028-05-14","remind":"2028-05-07","file":"mothers-us-2028.ics","title":"Mother’s Day is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder","zone":"^(US/|Canada/|Australia/|Pacific/(Honolulu|Auckland)$|America/(New_York|Detroit|Chicago|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Indiana/|Kentucky/|North_Dakota/|Toronto|Halifax|St_Johns|Moncton|Winnipeg|Regina|Edmonton|Vancouver))"},
    {"lang":"de","name":"Muttertag","date":"2028-05-14","remind":"2028-05-07","file":"mothers-de-2028.ics","title":"In einer Woche ist Muttertag: Mach eine Überraschung","url":"https://surprisebylink.com/de/ideen/?utm_source=calendar&utm_medium=reminder","zone":"^Europe/(Berlin|Busingen|Vienna|Zurich)$"},
    {"lang":"fr","name":"la fête des Mères","date":"2028-05-28","remind":"2028-05-21","file":"mothers-fr-2028.ics","title":"La fête des Mères est dans une semaine : crée une surprise","url":"https://surprisebylink.com/fr/idees/?utm_source=calendar&utm_medium=reminder","zone":"^Europe/Paris$"},
    {"lang":"de","name":"Heiligabend","date":"2028-12-24","remind":"2028-12-17","file":"christmas-de-2028.ics","title":"In einer Woche ist Heiligabend: Mach eine Überraschung","url":"https://surprisebylink.com/de/ideen/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"en","name":"Christmas","date":"2028-12-25","remind":"2028-12-18","file":"christmas-en-2028.ics","title":"Christmas is in a week: make a surprise link","url":"https://surprisebylink.com/ideas/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"fr","name":"Noël","date":"2028-12-25","remind":"2028-12-18","file":"christmas-fr-2028.ics","title":"Noël est dans une semaine : crée une surprise","url":"https://surprisebylink.com/fr/idees/?utm_source=calendar&utm_medium=reminder"},
    {"lang":"es","name":"Navidad","date":"2028-12-25","remind":"2028-12-18","file":"christmas-es-2028.ics","title":"Navidad es en una semana: prepara una sorpresa","url":"https://surprisebylink.com/es/ideas/?utm_source=calendar&utm_medium=reminder"}
  ], ROOT = document.currentScript.src.replace(/assets\/[^\/]*$/, '');
  var LANG = document.documentElement.lang, T = {
    en: { ask: 'Was this easy to use?', yes: 'Yes', no: 'Not really', thanks: 'Thanks, that helps.', sorry: 'Thanks. What got in the way?', write: 'Tell us', next: 'Next up: ', offer: 'Want a calendar reminder a week before?', file: 'Apple or Outlook', saved: 'Now save it in your calendar.', close: 'Close' },
    fr: { ask: 'C’était facile à utiliser ?', yes: 'Oui', no: 'Pas vraiment', thanks: 'Merci, c’est noté.', sorry: 'Merci. Qu’est-ce qui a coincé ?', write: 'Nous écrire (page en anglais)', next: 'Prochaine date : ', offer: 'Un rappel dans ton agenda une semaine avant ?', file: 'Apple ou Outlook', saved: 'Il reste à l’enregistrer dans ton agenda.', close: 'Fermer' },
    de: { ask: 'War das leicht zu bedienen?', yes: 'Ja', no: 'Nicht so richtig', thanks: 'Danke, das hilft uns.', sorry: 'Danke. Woran hat es gehakt?', write: 'Schreib uns (Seite auf Englisch)', next: 'Als Nächstes: ', offer: 'Eine Woche vorher im Kalender erinnern?', file: 'Apple oder Outlook', saved: 'Jetzt nur noch im Kalender speichern.', close: 'Schließen' },
    es: { ask: '¿Te resultó fácil?', yes: 'Sí', no: 'No mucho', thanks: 'Gracias, nos ayuda.', sorry: 'Gracias. ¿Qué te lo complicó?', write: 'Escríbenos (página en inglés)', next: 'Próxima fecha: ', offer: '¿Te lo recordamos en el calendario una semana antes?', file: 'Apple u Outlook', saved: 'Ahora guárdalo en tu calendario.', close: 'Cerrar' }
  }[LANG];
  var copy = document.querySelector('.fill-step #btn-copy'), dock = document.querySelector('.dock');
  var home = copy ? copy.closest('.fill-step') : dock;
  if (!T || !home) return;

  /* Local previews have no statistics; show the question there so it can be looked at. */
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), stats = window.siteStats;
  function say(name) { if (stats) stats.say(name); }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function button(text, f) { var b = el('button', '', text); b.type = 'button'; b.addEventListener('click', f); return b; }

  /* Kept until the tab is closed. */
  function seen(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function keep(k) { try { sessionStorage.setItem(k, '1'); } catch (e) {} }

  /* The print bar stays on screen, so its rows leave once they are done. */
  function leave(row, ms) {
    if (copy) return;
    setTimeout(function () {
      var bar = row.closest('.askbox');
      if (!bar) return;
      var held = row.contains(document.activeElement);
      row.remove();
      if (!bar.querySelector('.ask-row')) shut(bar, held);
      else if (held) bar.querySelector('.ask-x').focus({ preventScroll: true });
    }, ms);
  }
  function shut(bar, focus) {
    bar.remove(); dock.classList.remove('has-ask');
    if (focus) document.getElementById('btn-print').focus({ preventScroll: true });
  }

  function set(a, b) { var s = el('div', 'ask-set'); s.append(a, b); return s; }

  /* Mother's Day has a different date in different countries, so it needs a time zone that fits. */
  function next() {
    var z = '', now = new Date(), today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    /* Someone who just made a valentine or an egg hunt hears about the holiday after it. */
    var made = /valentin/.test(location.pathname) ? 'valentines' : /easter/.test(location.pathname) ? 'easter' : '-';
    return DAYS.find(function (d) {
      var p = d.remind.split('-');
      return d.lang === LANG && d.file.indexOf(made) && new Date(p[0], p[1] - 1, p[2]) > today && (!d.zone || new RegExp(d.zone).test(z));
    });
  }

  function question() {
    var row = el('div', 'ask-row');
    function done(yes) {
      say(yes ? 'easy_yes' : 'easy_no');
      keep('asked');
      var p = el('p', '', yes ? T.thanks : T.sorry), a = document.querySelector('.bottom a[href*="contact/"]');
      if (!yes && a) { var w = el('a', '', T.write); w.href = a.href; w.target = '_blank'; w.rel = 'noopener'; p.append(' ', w); }
      row.replaceChildren(p);
      p.tabIndex = -1; p.focus({ preventScroll: true });
      if (yes) leave(row, 3000);
    }
    row.append(el('p', '', T.ask), set(button(T.yes, function () { done(true); }), button(T.no, function () { done(false); })));
    return row;
  }

  function reminder(d) {
    var row = el('div', 'ask-row'), p = el('p'), q = d.date.split('-'), from = d.remind.replace(/-/g, '') + 'T10';
    var tongue = LANG === 'en' && /^en/.test(navigator.language) ? navigator.language : LANG;
    var day = new Intl.DateTimeFormat(tongue, { day: 'numeric', month: 'long' }).format(new Date(q[0], q[1] - 1, q[2], 12));
    p.append(T.next, el('b', '', d.name + (LANG === 'fr' ? ', le ' : ', ') + day), '. ' + T.offer);
    var file = el('a', 'ask-btn', T.file), google = el('a', 'ask-btn', 'Google'), ok = el('p', 'ask-ok');
    ok.setAttribute('role', 'status');
    file.href = ROOT + 'assets/remind/' + d.file;
    google.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(d.title) + '&dates=' + from + '0000/' + from + '1500&details=' + encodeURIComponent(d.url);
    google.target = '_blank'; google.rel = 'noopener noreferrer';
    [file, google].forEach(function (a) { a.addEventListener('click', function () { say('add_reminder'); keep('reminded'); ok.textContent = T.saved; leave(row, 6000); }); });
    row.append(p, set(file, google), ok);
    return row;
  }

  /* An aside, because the print bar styles its last div. */
  function box(row) { var b = el('aside', 'askbox'); b.append(row); return b; }

  var d = !seen('reminded') && next(), ask = !seen('asked') && (stats ? stats.ready() : local), q = ask && question(), r = d && reminder(d);
  if (copy) {
    /* The question sits right under "Copied"; the reminder under the row of buttons. */
    if (q) document.getElementById('copy-status').after(box(q));
    if (r) { var b = box(r); b.classList.add('ask-soft'); home.querySelector('.also').after(b); }
  } else if (q || r) {
    var bar = box(q || r), x = button('×', function () { keep('asked'); keep('reminded'); shut(bar, true); });
    if (q && r) bar.append(r);
    x.className = 'ask-x'; x.setAttribute('aria-label', T.close);
    bar.append(x); dock.classList.add('has-ask'); dock.append(bar);
  }
})();
