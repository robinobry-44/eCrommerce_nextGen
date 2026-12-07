/* #eCROmmerce NextGen — amélioration progressive.
   Tout le contenu est déjà dans le HTML (généré par build.js).
   Ce script ajoute uniquement la recherche et les filtres. */
(function () {
  'use strict';
  var list = document.querySelector('[data-list]');
  if (!list) return;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var norm = function (s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };
  var items = $$('[data-item]'), groups = $$('[data-group]');
  var input = document.getElementById('q'), clear = document.getElementById('clear');
  var label = document.getElementById('result-label'), empty = document.getElementById('empty');
  var params = new URLSearchParams(location.search);
  var state = {};
  $$('[data-filter]').forEach(function (b) { var k = b.getAttribute('data-filter'); state[k] = params.get(k) || ''; });
  if (input) input.value = params.get('q') || '';

  function render() {
    var q = input ? norm(input.value) : '', toks = q ? q.split(/\s+/) : [], n = 0;
    items.forEach(function (el) {
      var ok = Object.keys(state).every(function (k) { return !state[k] || (el.getAttribute('data-' + k) || '').split('|').indexOf(state[k]) >= 0; }) &&
        toks.every(function (t) { return (el.getAttribute('data-search') || '').indexOf(t) >= 0; });
      el.hidden = !ok; if (ok) n++;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector('[data-item]:not([hidden])'); });
    $$('[data-filter]').forEach(function (b) { var on = (state[b.getAttribute('data-filter')] || '') === b.getAttribute('data-value'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (label) label.textContent = n + ' ' + (n > 1 ? label.getAttribute('data-many') : label.getAttribute('data-one'));
    if (clear) clear.classList.toggle('hidden', !input.value);
    if (empty) {
      empty.classList.toggle('hidden', n > 0);
      empty.textContent = input && input.value && empty.getAttribute('data-tpl-q') ? empty.getAttribute('data-tpl-q').replace('{q}', input.value) : empty.getAttribute('data-tpl');
    }
    var u = new URLSearchParams();
    if (input && input.value) u.set('q', input.value);
    Object.keys(state).forEach(function (k) { if (state[k]) u.set(k, state[k]); });
    try { history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '') + location.hash); } catch (e) { /* file:// */ }
  }

  if (input) input.addEventListener('input', render);
  if (clear) clear.addEventListener('click', function () { input.value = ''; render(); input.focus(); });
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-filter]');
    if (f) { state[f.getAttribute('data-filter')] = f.getAttribute('data-value'); render(); }
  });
  // Tri : n° Next Gen (ordre du HTML) ou ordre alphabétique (prénom puis nom), dans chaque promo ; la carte « Prochain portrait » reste en dernier.
  var sorts = $$('[data-sort]');
  function sortBy(mode) {
    $$('.pgrid').forEach(function (g) {
      var cards = Array.prototype.slice.call(g.querySelectorAll('[data-item]')), tail = Array.prototype.slice.call(g.children).filter(function (c) { return cards.indexOf(c) < 0; });
      cards.sort(function (a, b) {
        if (mode === 'prenom' || mode === 'nom') {
          var k = mode === 'prenom' ? 'data-prenom' : 'data-fam', k2 = mode === 'prenom' ? 'data-fam' : 'data-prenom';
          return (a.getAttribute(k) || '').localeCompare(b.getAttribute(k) || '', 'fr') || (a.getAttribute(k2) || '').localeCompare(b.getAttribute(k2) || '', 'fr');
        }
        return (+a.getAttribute('data-num') || 0) - (+b.getAttribute('data-num') || 0);
      });
      cards.concat(tail).forEach(function (c) { g.appendChild(c); });
    });
    sorts.forEach(function (b) { var on = b.getAttribute('data-sort') === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    try { var u = new URLSearchParams(location.search); if (mode === 'prenom' || mode === 'nom') u.set('tri', mode); else u.delete('tri'); history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '') + location.hash); } catch (e) { /* file:// */ }
  }
  sorts.forEach(function (b) { b.addEventListener('click', function () { sortBy(b.getAttribute('data-sort')); }); });
  render();
  var tri = params.get('tri') === 'az' ? 'prenom' : params.get('tri');
  if (sorts.length && (tri === 'prenom' || tri === 'nom')) sortBy(tri);
})();
