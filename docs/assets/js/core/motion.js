export function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

let observer = null;
export function revealAll(root = document) {
  const els = root.querySelectorAll('[data-reveal]');
  if (!els.length) return;
  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') { els.forEach(el => el.classList.add('is-in')); return; }
  if (!observer) {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); observer.unobserve(entry.target); }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  }
  els.forEach((el, i) => { if (!el.classList.contains('is-in')) { el.style.setProperty('--reveal-delay', Math.min(i % 8, 7) * 36 + 'ms'); observer.observe(el); } });
}

export function withViewTransition(fn) {
  if (typeof document.startViewTransition === 'function' && !prefersReducedMotion()) return document.startViewTransition(fn);
  return fn();
}

export function animateCount(el, value) {
  if (prefersReducedMotion()) { el.textContent = String(value); return; }
  const start = performance.now(); const from = 0; const dur = 520;
  const tick = now => { const p = Math.min(1, (now - start) / dur); const eased = 1 - Math.pow(1 - p, 3); el.textContent = String(Math.round(from + (value - from) * eased)); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
