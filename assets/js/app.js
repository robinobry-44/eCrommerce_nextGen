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

/* Premier job : fiche rapide à droite + filtre en phrase (contrat, domaine, lieu). */
(function () {
  'use strict';
  var root = document.querySelector('[data-po]');
  if (!root) return;
  var $$ = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var rows = $$('[data-po-item]'), dets = $$('.po-d'), sels = $$('select[data-pf]');
  var count = document.getElementById('po-count'), empty = document.getElementById('po-empty');
  var desk = window.matchMedia('(min-width: 901px)');
  var params = new URLSearchParams(location.search);
  function select(slug) {
    rows.forEach(function (r) {
      var on = r.getAttribute('data-slug') === slug, a = r.querySelector('a');
      r.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    dets.forEach(function (d) { d.hidden = d.getAttribute('data-slug') !== slug; });
  }
  function apply() {
    var st = {}, n = 0, first = null, curVisible = false;
    sels.forEach(function (s) {
      st[s.getAttribute('data-pf')] = s.value;
      var v = s.parentNode.querySelector('.pf-v'); if (v) v.textContent = s.options[s.selectedIndex].text;
    });
    rows.forEach(function (r) {
      var ok = Object.keys(st).every(function (k) { return !st[k] || r.getAttribute('data-' + k) === st[k]; });
      r.hidden = !ok;
      if (ok) { n++; if (!first) first = r.getAttribute('data-slug'); if (r.classList.contains('on')) curVisible = true; }
    });
    if (!curVisible && first) select(first);
    if (count) count.textContent = n + ' ' + (n > 1 ? count.getAttribute('data-many') : count.getAttribute('data-one'));
    if (empty) empty.classList.toggle('hidden', n > 0);
    var u = new URLSearchParams();
    Object.keys(st).forEach(function (k) { if (st[k]) u.set(k, st[k]); });
    try { history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '') + location.hash); } catch (e) { /* file:// */ }
  }
  sels.forEach(function (s) {
    var q = params.get(s.getAttribute('data-pf'));
    if (q) for (var i = 0; i < s.options.length; i++) if (s.options[i].value === q) s.value = q;
    s.addEventListener('change', apply);
  });
  rows.forEach(function (r) {
    var a = r.querySelector('a');
    a.addEventListener('click', function (e) { if (desk.matches) { e.preventDefault(); select(r.getAttribute('data-slug')); } });
    a.addEventListener('focus', function () { if (desk.matches) select(r.getAttribute('data-slug')); });
  });
  apply();
})();
