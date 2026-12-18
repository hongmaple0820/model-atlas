import { store } from '../core/store.js';
import { toast } from './toast.js';
import { t } from '../core/i18n.js';

const SETTINGS = ['system', 'light', 'dark'];

export function getThemeSetting() {
  const s = store.get('theme', 'system');
  return SETTINGS.includes(s) ? s : 'system';
}

export function resolveTheme(setting = getThemeSetting()) {
  if (setting === 'light' || setting === 'dark') return setting;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(setting = getThemeSetting()) {
  const resolved = resolveTheme(setting);
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeSetting = setting;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0b0d12' : '#f7f5ef');
  for (const btn of document.querySelectorAll('[data-theme-toggle]')) btn.setAttribute('aria-label', t('theme') + ': ' + t(setting === 'light' ? 'themeLight' : setting === 'dark' ? 'themeDark' : 'themeSystem'));
  return resolved;
}

export function cycleTheme() {
  const current = getThemeSetting();
  const next = SETTINGS[(SETTINGS.indexOf(current) + 1) % SETTINGS.length];
  store.set('theme', next);
  const apply = () => applyTheme(next);
  if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply);
  else apply();
  toast(t(next === 'light' ? 'themeLight' : next === 'dark' ? 'themeDark' : 'themeSystem'));
  return next;
}

export function initTheme() {
  applyTheme();
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', () => { if (getThemeSetting() === 'system') applyTheme('system'); });
}
