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

/* Sommaire des portraits : chapitre en cours, fil de progression, menu « Aller à… » */
(function () {
  var nav = document.querySelector('[data-toc]');
  if (!nav) return;
  var det = nav.querySelector('details'), art = document.querySelector('.fiche'), fill = nav.querySelector('.toc-prog i');
  var chs = [].slice.call(document.querySelectorAll('.chap')), nEl = nav.querySelector('.toc-n'), tEl = nav.querySelector('.toc-t');
  var links = [].slice.call(nav.querySelectorAll('.toc-c li a')), targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  var cur = -1, curLink = null, tick = false, OFF = 150;
  function top(el) { return el.getBoundingClientRect().top; }
  function update() {
    tick = false;
    var i = -1, k, j = -1;
    for (k = 0; k < chs.length; k++) if (top(chs[k]) <= OFF) i = k;
    if (i !== cur) {
      cur = i;
      nEl.textContent = i >= 0 ? chs[i].querySelector('.chap-n').textContent : '';
      tEl.textContent = i >= 0 ? chs[i].querySelector('.chap-t').textContent : nav.getAttribute('data-start');
    }
    for (k = 0; k < targets.length; k++) if (targets[k] && top(targets[k]) <= OFF + 40) j = k;
    var l = j >= 0 ? links[j] : null;
    if (l !== curLink) { if (curLink) curLink.classList.remove('on'); if (l) l.classList.add('on'); curLink = l; }
    var r = art.getBoundingClientRect(), p = (innerHeight * 0.55 - r.top) / (r.height - innerHeight * 0.1);
    fill.style.width = Math.max(0, Math.min(1, p)) * 100 + '%';
  }
  function onScroll() { if (!tick) { tick = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  nav.querySelector('.toc-prev').addEventListener('click', function () { var t = chs[Math.max(0, (cur >= 0 && top(chs[cur]) < -8 ? cur : cur - 1))]; if (t) t.scrollIntoView({ behavior: 'smooth' }); });
  nav.querySelector('.toc-next').addEventListener('click', function () { var t = chs[Math.min(chs.length - 1, cur + 1)]; if (t) t.scrollIntoView({ behavior: 'smooth' }); });
  nav.querySelectorAll('.toc-panel a').forEach(function (a) { a.addEventListener('click', function () { det.open = false; }); });
  document.addEventListener('click', function (e) { if (det.open && !det.contains(e.target)) det.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && det.open) { det.open = false; det.querySelector('summary').focus(); } });
  update();
})();

/* Jobs : recherche, filtres et affichage par paquets de 20. */
(function () {
  var root = document.querySelector('[data-po]');
  if (!root) return;
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var form = root.querySelector('.jf'), search = root.querySelector('[data-pq]');
  if (!form) return;
  var rows = $$('[data-po-item]'), sels = $$('select[data-pf]'), checks = $$('[data-pc]'), tabs = $$('[data-niv]');
  var count = document.getElementById('po-count'), empty = document.getElementById('po-empty');
  var more = document.getElementById('po-more'), reset = document.getElementById('po-reset');
  var PAS = 20, params = new URLSearchParams(location.search), niveau = '';
  // Retour depuis une offre : on retrouve le nombre d'offres déjà affichées
  var shown = (history.state && history.state.jobs) || PAS;
  var plain = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  function apply() {
    var u = new URLSearchParams(), words = plain(search.value).split(/\s+/).filter(Boolean), n = 0;
    if (niveau) u.set('niveau', niveau);
    sels.forEach(function (s) { if (s.value) u.set(s.getAttribute('data-pf'), s.value); s.parentNode.classList.toggle('on', !!s.value); });
    checks.forEach(function (c) { if (c.checked) u.set(c.getAttribute('data-pc'), '1'); });
    var filters = Array.from(u.entries());
    rows.forEach(function (r) {
      var q = r.getAttribute('data-q');
      var ok = filters.every(function (f) { return r.getAttribute('data-' + f[0]).split(' ').indexOf(f[1]) > -1; }) &&
        words.every(function (w) { return q.indexOf(w) > -1; });
      if (ok) n++;
      r.hidden = !ok || n > shown;
    });
    tabs.forEach(function (b) { var on = b.getAttribute('data-niv') === niveau; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (search.value.trim()) u.set('q', search.value.trim());
    count.textContent = n + ' ' + (n > 1 ? count.getAttribute('data-many') : count.getAttribute('data-one'));
    empty.classList.toggle('hidden', n > 0);
    more.hidden = n <= shown;
    more.textContent = more.getAttribute('data-txt') + ' (' + (n - shown) + ')';
    reset.hidden = !String(u);
    try { history.replaceState({ jobs: shown }, '', location.pathname + (String(u) ? '?' + u : '') + location.hash); } catch (e) { /* file:// */ }
  }
  function change() { shown = PAS; apply(); }
  niveau = params.get('niveau') || '';
  if (!tabs.some(function (b) { return b.getAttribute('data-niv') === niveau; })) niveau = '';
  search.value = params.get('q') || '';
  sels.forEach(function (s) {
    // « zone » : ancien nom du filtre de lieu, gardé pour les liens déjà partagés
    var k = s.getAttribute('data-pf'), q = params.get(k) || (k === 'lieu' && params.get('zone'));
    s.value = q || ''; if (s.selectedIndex < 0) s.value = '';
    s.addEventListener('change', change);
  });
  checks.forEach(function (c) { c.checked = params.get(c.getAttribute('data-pc')) === '1'; c.addEventListener('change', change); });
  tabs.forEach(function (b) { b.addEventListener('click', function () { niveau = b.getAttribute('data-niv'); change(); }); });
  search.addEventListener('input', change);
  form.addEventListener('submit', function (e) { e.preventDefault(); search.blur(); });
  reset.addEventListener('click', function () { niveau = ''; search.value = ''; sels.forEach(function (s) { s.value = ''; }); checks.forEach(function (c) { c.checked = false; }); change(); search.focus(); });
  more.addEventListener('click', function () {
    var first = rows.filter(function (r) { return !r.hidden; }).length;
    shown += PAS; apply();
    var next = rows.filter(function (r) { return !r.hidden; })[first];
    if (next) next.querySelector('a').focus({ preventScroll: true });
  });
  apply();
})();
