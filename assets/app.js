// Over Stregen F1 Fantasy – statisk slutresultat. Ingen backend, ingen eksterne kald.
(function () {
  document.documentElement.classList.remove('no-js');

  // Værtskort: fold kørervalg ud/ind
  document.querySelectorAll('.card-toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      btn.nextElementSibling.classList.toggle('collapsed', open);
    });
  });

  // Samlet slutstilling: udfold, søg, filtre og "Vis flere"
  var list = document.getElementById('ov-list');
  if (!list) return;
  var search = document.getElementById('ov-search');
  var more = document.getElementById('ov-load-more');
  var none = document.getElementById('ov-no-results');
  var filters = Array.prototype.slice.call(document.querySelectorAll('.ov-filter'));
  var entries = Array.prototype.slice.call(list.querySelectorAll('.ov-entry'));
  var PAGE = 50;
  var shown = PAGE;
  var filter = 'all';

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('.ov-row-btn');
    if (!btn) return;
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    var detail = btn.nextElementSibling;
    if (detail) detail.classList.toggle('ov-detail-open', !open);
  });

  function norm(s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae');
  }

  function render() {
    var q = search ? norm(search.value.trim()) : '';
    var limited = !q && filter === 'all';
    var visible = 0, matched = 0;
    entries.forEach(function (el, i) {
      var ok = true;
      if (q) ok = norm(el.getAttribute('data-nick')).indexOf(q) !== -1;
      else if (filter === 'top10') ok = i < 10;
      else if (filter === 'hosts') ok = el.getAttribute('data-host') === '1';
      if (ok) matched++;
      var hide = !ok || (limited && visible >= shown);
      if (ok && !hide) visible++;
      el.classList.toggle('ov-entry-hidden', hide);
    });
    if (none) none.hidden = matched > 0;
    if (more) {
      var rest = limited ? matched - Math.min(shown, matched) : 0;
      more.hidden = rest <= 0;
      more.textContent = 'Vis flere (' + rest + ' tilbage)';
    }
  }

  if (more) more.addEventListener('click', function () { shown = Math.min(shown + PAGE, entries.length); render(); });
  if (search) {
    var t;
    search.addEventListener('input', function () { clearTimeout(t); t = setTimeout(render, 120); });
  }
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filter = b.getAttribute('data-filter');
      filters.forEach(function (o) {
        var on = o === b;
        o.classList.toggle('is-active', on);
        o.setAttribute('aria-pressed', String(on));
      });
      if (search) search.value = '';
      render();
    });
  });
  render();
})();
