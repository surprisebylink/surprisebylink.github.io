/* Language menu: close on Escape or a click elsewhere. */
(function () {
  var d = document.querySelector('details.lang'); if (!d) return;
  document.addEventListener('click', function (e) { if (!d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.open) { d.open = false; d.querySelector('summary').focus(); } });
})();
