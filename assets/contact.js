/* Contact form. Messages go to the owner's inbox through Web3Forms.
   KEY is the public access key that Web3Forms sends by email. It is not a secret.
   While it is empty, the publish script leaves the contact page and its links out. */
(function () {
  'use strict';
  var KEY = '3d1c5079-d176-4743-9a92-bd0934798080';
  var form = document.getElementById('contact'), out = document.getElementById('contact-status'), button = form.querySelector('button');
  function say(text) { out.textContent = text; }
  if (!KEY) { button.disabled = true; say('This form is not connected yet.'); }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!KEY || button.disabled) return;
    var data = { access_key: KEY, subject: 'Message from ' + form.dataset.site, from_name: form.dataset.site };
    new FormData(form).forEach(function (v, k) { if (String(v).trim()) data[k] = v; });
    button.disabled = true;
    say('Sending…');
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(); }); })
      .then(function () { form.reset(); say('Thank you. Your message was sent.'); }, function () { say('That did not go through. Check your connection and try again.'); })
      .then(function () { button.disabled = false; });
  });
})();
