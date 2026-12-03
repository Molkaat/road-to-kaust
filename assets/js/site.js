/* Road to KAUST — small progressive enhancements. No dependencies.
   Everything here degrades to a fully readable page if JS never runs. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Live countdown to the Fall 2027 deadline. */
  var el = document.querySelector('[data-countdown]');
  if (el) {
    var deadline = new Date(el.getAttribute('data-countdown') + 'T23:59:59+03:00'); // Riyadh
    var days = Math.ceil((deadline - new Date()) / 86400000);
    if (days > 1)       el.textContent = days + ' days left';
    else if (days === 1) el.textContent = 'last day';
    else if (days === 0) el.textContent = 'closes today';
    else { el.textContent = 'closed'; el.closest('.deadline').classList.add('is-closed'); }
    el.classList.add('count-in');
  }

  /* 2. Reveal sections as they scroll in. The class is added here, so with no
        JS the content is simply visible from the start. */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('.content > h2, .content > table, .content > blockquote, .content > p > img');
    if (targets.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      targets.forEach(function (t) { t.classList.add('reveal'); io.observe(t); });
    }
  }

  /* 3. Lift the header once the page has scrolled. */
  var bar = document.querySelector('.topbar');
  if (bar) {
    var onScroll = function () { bar.classList.toggle('scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
