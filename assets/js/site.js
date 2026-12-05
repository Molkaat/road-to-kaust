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

  /* Search. Loads a plain-text index on first use and searches it in the browser.
     Nothing is sent anywhere, and there is no AI: results are the guide's own words. */
  (function () {
    var btn = document.querySelector('.search-btn');
    var dlg = document.getElementById('search');
    if (!btn || !dlg) return;
    var input = document.getElementById('sq'), list = document.getElementById('sres'),
        hint = document.getElementById('shint'), closeBtn = dlg.querySelector('.sclose');
    var ar = doc.lang === 'ar', index = null, loading = false, sel = -1, avg = 1;
    var base = btn.dataset.index.replace(/\/assets\/search-index\.json.*$/, '');
    var T = ar ? { load: 'جارٍ التحميل…', fail: 'تعذّر تحميل البحث. جرّب الصفحات من القائمة.', none: 'لا نتائج. جرّب كلمة أخرى، أو اقرأ الأسئلة الشائعة.', faq: 'الأسئلة الشائعة', help: 'اكتب كلمة أو أكثر.' }
                 : { load: 'Loading…', fail: 'Search could not load. Use the menu to browse the pages.', none: 'No results. Try another word, or read the FAQ.', faq: 'Open the FAQ', help: 'Type one or more words.' };
    var STOP = ar ? 'في من على هل ما هو عن الى إلى او أو ان أن هذا هذه كيف لماذا'.split(' ')
                  : 'a an the to of in on for and or is are do does i my me can how what why it be at as by with'.split(' ');

    function norm(s) {
      return s.toLowerCase().replace(/[ً-ٰٟـ]/g, '')
        .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
    }
    function stem(w) { return /^[a-z]+$/.test(w) && w.length > 3 ? w.replace(/(ies|es|s)$/, function (m) { return m === 'ies' ? 'y' : ''; }) : w; }
    function words(s) { return (norm(s).match(/[\p{L}\p{N}.]+/gu) || []).map(function (w) { return w.replace(/^\.+|\.+$/g, ''); }).filter(Boolean); }

    function prep(e) {
      e._h = words(e.h + ' ' + e.t).map(stem);
      e._x = words(e.x).map(stem);
      return e;
    }
    function load() {
      if (index || loading) return;
      loading = true; hint.textContent = T.load;
      fetch(btn.dataset.index).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
        index = d.filter(function (e) { return e.l === (ar ? 'ar' : 'en'); }).map(prep);
        avg = index.reduce(function (n, e) { return n + e._x.length; }, 0) / (index.length || 1);
        loading = false; run();
      }).catch(function () { loading = false; hint.textContent = T.fail; });
    }
    function hit(ws, q) { // prefix match on a stemmed word list
      var n = 0;
      for (var i = 0; i < ws.length; i++) if (ws[i] === q || (q.length > 1 && ws[i].indexOf(q) === 0)) n++;
      return n;
    }
    function search(qs) {
      var out = [];
      index.forEach(function (e) {
        var score = 0, all = true;
        qs.forEach(function (q) {
          var h = hit(e._h, q), x = hit(e._x, q);
          if (!h && !x) all = false;
          score += Math.min(h, 2) * 6 + 4 * x / (x + 1.2 * (e._x.length / avg + 0.2)); // heading match, plus text match that favours focused sections
        });
        if (all && score) out.push({ e: e, s: score });
      });
      out.sort(function (a, b) { return b.s - a.s; });
      return out.slice(0, 8);
    }
    function tokens(t) { // word spans in the ORIGINAL text, with the same folding the index uses
      var re = /[\p{L}\p{M}\p{N}.]+/gu, m, out = [];
      while ((m = re.exec(t))) {
        var lead = m[0].length - m[0].replace(/^\.+/, '').length, w = m[0].replace(/^\.+|\.+$/g, '');
        if (w) out.push({ s: m.index + lead, e: m.index + lead + w.length, w: stem(norm(w)) });
      }
      return out;
    }
    function isHit(w, qs) { return qs.some(function (q) { return w === q || (q.length > 1 && w.indexOf(q) === 0); }); }
    function snippet(e, qs) {
      var t = e.x, at = 0, tk = tokens(t);
      for (var i = 0; i < tk.length; i++) if (isHit(tk[i].w, qs)) { at = tk[i].s; break; }
      var from = Math.max(0, at - 70), to = Math.min(t.length, at + 150);
      return (from ? '\u2026 ' : '') + t.slice(from, to) + (to < t.length ? ' \u2026' : '');
    }
    function mark(el, text, qs) { // highlight whole matching words with DOM nodes, never innerHTML
      var pos = 0;
      tokens(text).forEach(function (tk) {
        if (!isHit(tk.w, qs)) return;
        el.appendChild(document.createTextNode(text.slice(pos, tk.s)));
        var m = document.createElement('mark'); m.textContent = text.slice(tk.s, tk.e); el.appendChild(m); pos = tk.e;
      });
      el.appendChild(document.createTextNode(text.slice(pos)));
    }
    function fragment(h) {
      var f = h.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(Boolean).slice(0, 5).join(' ');
      return f ? '#:~:text=' + encodeURIComponent(f).replace(/-/g, '%2D') : '';
    }
    function run() {
      var raw = input.value.trim();
      list.textContent = ''; sel = -1;
      if (!index) return;
      var qs = words(raw).filter(function (w) { return STOP.indexOf(w) < 0; }).map(stem);
      if (!qs.length) { hint.textContent = raw ? T.none : T.help; return; }
      var res = search(qs);
      if (!res.length) {
        hint.textContent = '';
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = base + (ar ? '/ar/FAQ.html' : '/FAQ.html'); a.className = 'rt'; a.textContent = T.none + ' ' + T.faq + ' →';
        li.appendChild(a); list.appendChild(li); return;
      }
      hint.textContent = '';
      res.forEach(function (r) {
        var e = r.e, li = document.createElement('li'), a = document.createElement('a');
        a.href = base + e.u + (e.h ? fragment(e.h) : '');
        var t = document.createElement('span'); t.className = 'rt'; t.textContent = e.h || e.t; a.appendChild(t);
        if (e.h) { var p = document.createElement('span'); p.className = 'rp'; p.textContent = e.t; a.appendChild(p); }
        var s = document.createElement('span'); s.className = 'rs'; mark(s, snippet(e, qs), qs); a.appendChild(s);
        li.appendChild(a); list.appendChild(li);
      });
    }
    function move(d) {
      var items = list.querySelectorAll('a'); if (!items.length) return;
      sel = (sel + d + items.length) % items.length;
      items.forEach(function (a, i) { a.classList.toggle('on', i === sel); });
      items[sel].scrollIntoView({ block: 'nearest' });
    }
    function open() {
      dlg.hidden = false; document.body.classList.add('slock'); load(); input.focus(); input.select();
    }
    function close() { dlg.hidden = true; document.body.classList.remove('slock'); btn.focus(); }

    btn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    dlg.addEventListener('mousedown', function (e) { if (e.target === dlg) close(); });
    input.addEventListener('input', run);
    document.addEventListener('keydown', function (e) {
      var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable;
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && dlg.hidden) { e.preventDefault(); open(); return; }
      if (dlg.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter' && e.target === input) {
        var items = list.querySelectorAll('a'); var go = items[sel >= 0 ? sel : 0]; if (go) { e.preventDefault(); location.href = go.href; }
      }
    });
  })();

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
