/* Road to KAUST — progressive enhancements. No dependencies.
   Every feature degrades to a fully readable page if this never runs. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Colour mode. The pre-paint script in <head> sets the initial value. */
  var tbtn = document.querySelector('.theme-btn');
  if (tbtn) {
    tbtn.addEventListener('click', function () {
      var next = doc.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      doc.setAttribute('data-theme', next);
      try { localStorage.setItem('rtk-theme', next); } catch (e) {}
      tbtn.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    });
  }

  /* 2. Mobile navigation. */
  var mbtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (mbtn && nav) {
    mbtn.addEventListener('click', function () {
      var open = mbtn.getAttribute('aria-expanded') === 'true';
      mbtn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { mbtn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        mbtn.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); mbtn.focus();
      }
    });
  }

  /* 3. Live countdown to the deadline. */
  var el = document.querySelector('[data-countdown]');
  if (el) {
    var p = el.getAttribute('data-countdown').split('-');
    var now = new Date();
    var days = (Date.UTC(+p[0], p[1] - 1, +p[2]) -
                Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000;
    var ar = document.documentElement.lang === 'ar';
    if (ar) {
      if (days > 10) el.textContent = days + ' يوماً متبقياً';
      else if (days > 2) el.textContent = days + ' أيام متبقية';
      else if (days === 2) el.textContent = 'يومان متبقيان';
      else if (days === 1) el.textContent = 'آخر يوم';
      else if (days === 0) el.textContent = 'يُغلق اليوم';
    }
    else if (days > 1) el.textContent = days + ' days left';
    else if (days === 1) el.textContent = 'last day';
    else if (days === 0) el.textContent = 'closes today';
    else {
      el.textContent = ar ? 'أُغلق' : 'closed';
      var strip = el.closest('.deadline');
      if (strip) strip.classList.add('is-closed');
    }
    el.classList.add('count-in');
  }

  /* 4. Reveal on scroll. The class is added here, so without JS everything
        is visible from the start rather than hidden forever. */
  if (!reduce && 'IntersectionObserver' in window) {
    var sel = '.section .sec-title, .cards > *, .myths > *, .guides > *, .contrib-grid > *, .tablewrap, .band img, .rules';
    var targets = document.querySelectorAll(sel);
    if (targets.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
      Array.prototype.forEach.call(targets, function (t, i) {
        t.classList.add('reveal');
        t.style.transitionDelay = (Math.min(i % 4, 3) * 55) + 'ms';
        io.observe(t);
      });
    }
  }

  /* 5. Lift the header once scrolled. */
  var bar = document.querySelector('.topbar');
  if (bar) {
    var onScroll = function () { bar.classList.toggle('scrolled', scrollY > 8); };
    onScroll();
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* 6. Filter the opportunities table. Rows carry data-tags; with no JS the
        whole table is simply shown, which is the correct fallback. */
  var chips = document.querySelectorAll('.chip[data-filter]');
  if (chips.length) {
    var rows = document.querySelectorAll('tbody tr[data-tags]');
    var out = document.querySelector('.fcount');
    var apply = function (f) {
      var n = 0;
      Array.prototype.forEach.call(rows, function (r) {
        var show = f === 'all' || (' ' + r.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') > -1;
        r.hidden = !show;
        if (show) n++;
      });
      if (out) {
        if (document.documentElement.lang === 'ar') {
          out.textContent = n === 0 ? 'لا نتائج'
            : n === 1 ? 'نتيجة واحدة'
            : n === 2 ? 'نتيجتان'
            : n <= 10 ? n + ' نتائج'
            : n + ' نتيجة';
        } else {
          out.textContent = n + (n === 1 ? ' listing' : ' listings');
        }
      }
    };
    Array.prototype.forEach.call(chips, function (c) {
      c.addEventListener('click', function () {
        Array.prototype.forEach.call(chips, function (o) { o.classList.remove('on'); });
        c.classList.add('on');
        apply(c.getAttribute('data-filter'));
      });
    });
    apply('all');
  }
})();

/* GitHub star count. Cached for six hours so a visitor asks the API at most
   four times a day, and silently absent if the request fails. */
(function () {
  var els = document.querySelectorAll('[data-stars]');
  if (!els.length || !window.fetch) return;
  var KEY = 'rtk-stars', TTL = 6 * 60 * 60 * 1000;
  function paint(n) {
    Array.prototype.forEach.call(els, function (e) {
      e.textContent = n.toLocaleString(document.documentElement.lang || 'en');
      e.hidden = false;
    });
  }
  try {
    var c = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (c && typeof c.n === 'number' && Date.now() - c.t < TTL) { paint(c.n); return; }
  } catch (e) {}
  fetch('https://api.github.com/repos/Molkaat/road-to-kaust')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || typeof d.stargazers_count !== 'number') return;
      paint(d.stargazers_count);
      try { localStorage.setItem(KEY, JSON.stringify({ n: d.stargazers_count, t: Date.now() })); } catch (e) {}
    })
    .catch(function () {});
})();
