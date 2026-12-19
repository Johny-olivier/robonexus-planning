/* RoboNexus 2027 — planning consultable. JavaScript natif, aucune dépendance, fonctionne en file://. */
(function () {
  'use strict';
  var P = window.PLAN;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var PRIO = { basse: 'Faible', moyenne: 'Moyenne', haute: 'Élevée', critique: 'Critique' };
  function parseDate(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function shortDate(iso) { return parseDate(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }); }
  function fullDate(iso) { return parseDate(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function norm(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var byId = {};
  P.tasks.forEach(function (t) { byId[t.id] = t; });

  function refsHTML(refs) {
    if (!refs.length) return '<p class="muted">Aucune ressource imposée : à toi de chercher les sources et de les citer.</p>';
    return '<ul class="t-links">' + refs.map(function (r) {
      var url = r[1];
      if (url.charAt(0) === '#') return '<li><a href="' + esc(url) + '">' + esc(r[0]) + '</a></li>';
      return '<li><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(r[0]) + '</a></li>';
    }).join('') + '</ul>';
  }
  function depsHTML(dep) {
    if (!dep) return '<p class="muted">Aucune : cette tâche peut démarrer tout de suite.</p>';
    return '<p class="t-dep">' + dep.split(',').map(function (id) {
      id = id.trim();
      return byId[id] ? '<a href="#task-' + id + '">' + id + ' — ' + esc(byId[id].t) + '</a>' : esc(id);
    }).join('<br>') + '</p>';
  }
  function taskHTML(t) {
    return '<details class="task" id="task-' + t.id + '" data-id="' + t.id + '">' +
      '<summary><span class="t-main"><span class="t-title">' + esc(t.t) + '</span></span>' +
      '<span class="t-own">' + esc(t.own) + '</span>' +
      '<span class="t-due">' + shortDate(t.e) + '</span>' +
      '<span class="t-prio' + (t.prio === 'critique' ? ' critique' : '') + '">' + PRIO[t.prio] + '</span>' +
      '<span class="chev" aria-hidden="true"></span></summary>' +
      '<div class="t-body">' +
      '<p class="t-meta"><span><b>Début</b> ' + fullDate(t.s) + '</span><span><b>Échéance</b> ' + fullDate(t.e) + '</span>' +
      '<span><b>Responsable</b> ' + esc(t.own) + '</span>' + (t.collab ? '<span><b>Collaboration</b> ' + esc(t.collab) + '</span>' : '') +
      '<span><b>Relecture</b> ' + esc(t.rev) + '</span><span><b>Priorité</b> ' + PRIO[t.prio] + '</span></p>' +
      '<div class="t-cols"><div><h4>À faire</h4><ol>' + t.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '<h4>Préalables</h4>' + depsHTML(t.dep) + '</div>' +
      '<div><h4>Résultat attendu</h4><ul>' + t.deliv.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<h4>Ressources utiles</h4>' + refsHTML(t.refs) + '</div></div></div></details>';
  }

  /* ---------- rendu des phases et des tâches ---------- */
  var root = $('#tasks');
  root.innerHTML = P.phases.map(function (ph, i) {
    var ts = P.tasks.filter(function (t) { return t.phase === i + 1; })
      .sort(function (a, b) { return a.e < b.e ? -1 : a.e > b.e ? 1 : a.s < b.s ? -1 : 1; });
    return '<section class="phase" id="phase-' + (i + 1) + '">' +
      '<div class="phase-head"><p class="phase-dates">Phase ' + (i + 1) + ' · ' + shortDate(ph.s) + ' — ' + fullDate(ph.e) + '</p>' +
      '<h3>' + esc(ph.n) + '</h3><p class="phase-intro">' + esc(ph.intro) + '</p></div>' +
      '<ul class="phase-results">' + ph.results.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>' +
      ts.map(taskHTML).join('') + '</section>';
  }).join('');

  var els = $$('.task', root), elById = {};
  els.forEach(function (e) { elById[e.dataset.id] = e; });
  P.tasks.forEach(function (t) {
    var ph = P.phases[t.phase - 1];
    t.idx = norm([t.id, t.t, t.own, t.collab || '', t.rev, ph.n, t.steps.join(' '), t.deliv.join(' ')].join(' '));
  });

  /* ---------- recherche et filtre par responsable ---------- */
  var state = { q: '', owner: '' };
  function syncToggle() {
    var visible = els.filter(function (e) { return !e.hidden; });
    var all = visible.length > 0 && visible.every(function (e) { return e.open; });
    $('#toggle-all').textContent = all ? 'Tout replier' : 'Tout déplier';
    $('#toggle-all').dataset.open = all ? '1' : '';
  }
  function apply() {
    var words = norm(state.q.trim()).split(/\s+/).filter(Boolean), shown = 0;
    P.tasks.forEach(function (t) {
      var ok = (!state.owner || t.own === state.owner) && words.every(function (w) { return t.idx.indexOf(w) > -1; });
      elById[t.id].hidden = !ok;
      if (ok) shown++;
    });
    $$('.phase', root).forEach(function (ph) {
      ph.hidden = $$('.task:not([hidden])', ph).length === 0;
    });
    $('#task-count').textContent = shown + ' tâche' + (shown > 1 ? 's' : '') + ' sur ' + P.tasks.length;
    $('#tasks-empty').hidden = shown > 0;
    syncToggle();
  }
  function resetFilters() {
    state.q = ''; state.owner = '';
    $('#task-search').value = '';
    $$('#owner-chips button').forEach(function (b) { b.classList.toggle('on', !b.dataset.owner); });
    apply();
  }
  $('#task-search').addEventListener('input', function (e) { state.q = e.target.value; apply(); });
  $('#owner-chips').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    state.owner = b.dataset.owner;
    $$('#owner-chips button').forEach(function (x) { x.classList.toggle('on', x === b); });
    apply();
  });
  $('#toggle-all').addEventListener('click', function () {
    var open = !this.dataset.open;
    els.forEach(function (e) { if (!e.hidden) e.open = open; });
    syncToggle();
  });
  root.addEventListener('toggle', function (e) { if (e.target.classList.contains('task')) syncToggle(); }, true);
  apply();

  /* ---------- liens profonds vers les tâches ---------- */
  function openTask(id) {
    var el = elById[id]; if (!el) return false;
    if (el.hidden) resetFilters();
    $$('.task.flash').forEach(function (x) { x.classList.remove('flash'); });
    el.open = true; syncToggle();
    el.scrollIntoView({ block: 'start' });
    void el.offsetWidth;
    el.classList.add('flash');
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#task-"]'); if (!a) return;
    var id = a.getAttribute('href').slice(6);
    if (elById[id]) { e.preventDefault(); history.replaceState(null, '', '#task-' + id); openTask(id); closeMenu(); }
  });
  window.addEventListener('hashchange', function () {
    var h = location.hash;
    if (h.indexOf('#task-') === 0) openTask(h.slice(6));
  });
  if (location.hash.indexOf('#task-') === 0) setTimeout(function () { openTask(location.hash.slice(6)); }, 60);

  /* ---------- prochaine échéance (vue d'ensemble) ---------- */
  (function () {
    var el = $('#next-ech'); if (!el || !P.tasks.length) return;
    var now = new Date(); now.setHours(0, 0, 0, 0);
    var next = P.tasks.filter(function (t) { return parseDate(t.e) >= now; })
      .sort(function (a, b) { return a.e < b.e ? -1 : 1; })[0];
    if (!next) { el.innerHTML = 'Compétition<small>20–22 mars 2027</small>'; return; }
    el.innerHTML = esc(next.t) + '<small>échéance : ' + fullDate(next.e) + ' — ' + esc(next.own) + '</small>';
  })();

  /* ---------- menu mobile ---------- */
  function closeMenu() {
    document.body.classList.remove('menu-open');
    var b = $('#menu-button'); if (b) b.setAttribute('aria-expanded', 'false');
  }
  var menuBtn = $('#menu-button');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $('#site-nav').addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- section active dans la navigation ---------- */
  var navLinks = $$('#site-nav a');
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      navLinks.forEach(function (a) {
        var on = a.dataset.nav === en.target.id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-38% 0px -55% 0px' });
  $$('main .section').forEach(function (s) { spy.observe(s); });

  /* ---------- retour en haut ---------- */
  var backTop = $('#back-top');
  window.addEventListener('scroll', function () { backTop.hidden = window.scrollY < 900; }, { passive: true });
  backTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- impression ---------- */
  var saved = [];
  window.addEventListener('beforeprint', function () {
    saved = $$('details.task').map(function (d) { return [d, d.open]; });
    $$('details.task').forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    saved.forEach(function (s) { s[0].open = s[1]; });
    syncToggle();
  });
  $$('.js-print').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });
})();
