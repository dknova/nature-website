/* Mobile menu: the header nav becomes a drop-down panel under 700px. Closes on link tap, Escape, outside tap and when the screen grows. */
(function () {
  const h = document.querySelector('header'), b = h && h.querySelector('.nav-toggle');
  if (!b) return;
  const set = o => { h.classList.toggle('nav-open', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); };
  b.addEventListener('click', () => set(!h.classList.contains('nav-open')));
  h.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => set(false)));
  document.addEventListener('click', e => { if (!h.contains(e.target)) set(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  addEventListener('resize', () => { if (innerWidth > 700) set(false); });
})();
