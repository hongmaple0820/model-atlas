import { store } from '../core/store.js';
import { prefersReducedMotion } from '../core/motion.js';

export function initBoot() {
  const overlay = document.getElementById('atlasBoot');
  if (!overlay) return { finish() {} };
  const params = new URLSearchParams(location.search);
  const skip = store.sessionGet('bootShown', false) || params.get('noboot') === '1' || prefersReducedMotion();
  if (skip) { overlay.remove(); return { finish() {} }; }
  store.sessionSet('bootShown', true);
  let done = false; let timer = null;
  const dismiss = () => {
    if (done) return; done = true;
    overlay.classList.add('is-leaving');
    window.setTimeout(() => overlay.remove(), prefersReducedMotion() ? 0 : 320);
    window.removeEventListener('atlas:boot-complete', dismiss);
    window.removeEventListener('atlas:boot-phase', onPhase);
    overlay.removeEventListener('click', dismiss);
    document.removeEventListener('keydown', onKey, true);
    if (timer) window.clearTimeout(timer);
  };
  const onPhase = event => { const step = event.detail && event.detail.step; if (step) overlay.dataset.phase = String(step); };
  const onKey = () => dismiss();
  window.addEventListener('atlas:boot-complete', dismiss);
  window.addEventListener('atlas:boot-phase', onPhase);
  overlay.addEventListener('click', dismiss);
  document.addEventListener('keydown', onKey, true);
  timer = window.setTimeout(dismiss, 900);
  return { finish: () => window.dispatchEvent(new CustomEvent('atlas:boot-complete')) };
}

export function bootPhase(step) { window.dispatchEvent(new CustomEvent('atlas:boot-phase', { detail: { step } })); }
