import { h, icon } from './dom.js';
import { brandMark } from './icons.js';
import { t, getLang, switchLang, applyStatic, restoreScroll } from './i18n.js';
import { BASE, url } from './base.js';
import { initTheme, cycleTheme } from '../features/theme.js';
import { getFavorites, onFavoritesChange } from '../features/favorites.js';
import { initCommandPalette, openCommandPalette } from '../features/command.js';

const NAV = [
  { id: 'home', key: 'discover', file: 'index.html' },
  { id: 'works', key: 'works', file: 'works.html' },
  { id: 'prompts', key: 'prompts', file: 'prompts.html' },
  { id: 'creators', key: 'creators', file: 'creators.html' },
  { id: 'agents', key: 'agents', file: 'agents.html' },
  { id: 'models', key: 'models', file: 'model-database.html' }
];

export function mountShell({ page = 'home' } = {}) {
  initTheme();
  document.documentElement.lang = getLang() === 'zh' ? 'zh-CN' : 'en';
  const TITLE_KEYS = { works: 'worksTitle', prompts: 'promptsTitle', creators: 'creatorsTitle', box: 'boxTitle', submit: 'submitTitle', models: 'modelsTitle', agents: 'agentsTitle' };
  if (TITLE_KEYS[page]) document.title = t(TITLE_KEYS[page]) + ' — ModelAtlas';
  const app = document.getElementById('app') || document.body;

  const progress = h('div', { class: 'read-progress', 'aria-hidden': 'true' });
  const skip = h('a', { class: 'skip-link', href: '#main' }, t('skipToContent'));
  const brand = h('a', { class: 'brand', href: url('index.html'), 'aria-label': t('brand') + ' — ' + t('home') },
    brandMark(30), h('span', { class: 'brand-text' }, h('span', { class: 'brand-name' }, 'Model', h('b', {}, 'Atlas')), h('span', { class: 'brand-tag' }, t('tagline')))
  );

  const navLinks = NAV.map(item => h('a', { class: 'nav-link' + (page === item.id ? ' is-active' : ''), href: url(item.file), 'aria-current': page === item.id ? 'page' : null }, t(item.key)));
  const nav = h('nav', { class: 'site-nav', 'aria-label': t('primaryNav') }, navLinks);

  const searchBtn = h('button', { class: 'search-trigger', type: 'button', 'data-open-palette': '', 'aria-label': t('searchOpen') },
    icon('search', 16), h('span', { class: 'search-trigger-label' }, t('search')), h('kbd', {}, '⌘K'));
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', 'data-theme-toggle': '', 'aria-label': t('theme') }, icon('sun', 18));
  const langBtn = h('button', { class: 'icon-btn lang-btn', type: 'button', 'data-lang-toggle': '', 'aria-label': t('language') }, getLang() === 'zh' ? 'EN' : '中文');
  const favCount = h('span', { class: 'fav-count', 'data-fav-count': '' }, String(getFavorites().length));
  const boxBtn = h('a', { class: 'icon-btn box-btn', href: url('box.html'), 'aria-label': t('box'), title: t('box') }, icon('heart', 18), favCount);
  const submitBtn = h('a', { class: 'btn btn-primary btn-sm header-submit', href: url('submit.html') }, icon('plus', 15), h('span', {}, t('submit')));

  const header = h('header', { class: 'site-header' },
    h('div', { class: 'container header-inner' }, brand, nav, h('div', { class: 'header-actions' }, searchBtn, themeBtn, langBtn, boxBtn, submitBtn))
  );

  const dockItems = [
    { id: 'home', key: 'discover', file: 'index.html', iconName: 'grid' },
    { id: 'works', key: 'works', file: 'works.html', iconName: 'layers' },
    { id: 'prompts', key: 'prompts', file: 'prompts.html', iconName: 'quote' },
    { id: 'box', key: 'box', file: 'box.html', iconName: 'heart' }
  ];
  const dock = h('nav', { class: 'mobile-dock', 'aria-label': t('mobileNav') },
    dockItems.map(item => h('a', { class: 'dock-link' + (page === item.id ? ' is-active' : ''), href: url(item.file), 'aria-current': page === item.id ? 'page' : null }, icon(item.iconName, 20), h('span', {}, t(item.key)))),
    h('button', { class: 'dock-link', type: 'button', 'data-open-palette': '' }, icon('search', 20), h('span', {}, t('search')))
  );

  const year = new Date().getFullYear();
  const footer = h('footer', { class: 'site-footer' },
    h('div', { class: 'container footer-grid' },
      h('div', { class: 'footer-brand' }, brand.cloneNode(true), h('p', {}, t('footerLine')), h('p', { class: 'footer-note' }, t('footerModelsNote'))),
      h('div', { class: 'footer-col' }, h('h4', {}, t('footerExplore')),
        h('a', { href: url('works.html') }, t('works')), h('a', { href: url('prompts.html') }, t('prompts')), h('a', { href: url('creators.html') }, t('creators')), h('a', { href: url('box.html') }, t('box'))),
      h('div', { class: 'footer-col' }, h('h4', {}, t('footerAbout')),
        h('a', { href: url('agents.html') }, t('agentsTitle')), h('a', { href: url('submit.html') }, t('submitCta')), h('a', { href: url('model-database.html') }, t('modelsTitle')), h('a', { href: 'https://github.com/hongmaple0820/model-atlas', target: '_blank', rel: 'noopener noreferrer' }, t('github') + ' ↗'))
    ),
    h('div', { class: 'container footer-bottom' }, h('span', {}, '© ' + year + ' ' + t('footerRights')), h('span', {}, t('localOnly')))
  );

  const main = document.getElementById('main') || app;
  document.body.insertBefore(skip, document.body.firstChild);
  document.body.insertBefore(progress, document.body.firstChild);
  main.parentNode.insertBefore(header, main);
  main.parentNode.insertBefore(footer, main.nextSibling);
  document.body.appendChild(dock);

  const scrollBehavior = () => (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const toTop = h('button', { class: 'jump-btn', type: 'button', 'aria-label': t('toTop'), title: t('toTop') + ' (Home)' }, icon('arrow-up', 16));
  const toBottom = h('button', { class: 'jump-btn', type: 'button', 'aria-label': t('toBottom'), title: t('toBottom') + ' (End)' }, icon('arrow-down', 16));
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: scrollBehavior() }));
  toBottom.addEventListener('click', () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() }));
  const jumpDock = h('div', { class: 'jump-dock' }, toTop, toBottom);
  document.body.appendChild(jumpDock);

  const onScroll = () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / max));
    progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    jumpDock.classList.toggle('is-visible', doc.scrollHeight > window.innerHeight + 360);
    toTop.disabled = window.scrollY < 140;
    toBottom.disabled = window.scrollY >= max - 140;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  requestAnimationFrame(onScroll);

  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && (/^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable)) return;
    if (e.key === 'Home') { e.preventDefault(); window.scrollTo({ top: 0, behavior: scrollBehavior() }); }
    else if (e.key === 'End') { e.preventDefault(); window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() }); }
  });

  const onFav = ids => { const el = document.querySelector('[data-fav-count]'); if (el) el.textContent = String(ids.length); };
  onFavoritesChange(onFav);
  themeBtn.addEventListener('click', cycleTheme);
  langBtn.addEventListener('click', switchLang);
  document.addEventListener('click', event => { const trigger = event.target instanceof Element ? event.target.closest('[data-open-palette]') : null; if (trigger) { event.preventDefault(); openCommandPalette(); } });
  initCommandPalette();
  restoreScroll();
  registerServiceWorker();
  applyStatic(document);
  return { header, footer, dock };
}

function registerServiceWorker() {
  const build = document.querySelector('meta[name="atlas-build"]');
  if (!build || !('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(location.protocol)) return;
  const swUrl = new URL('sw.js' + (build.content ? '?v=' + encodeURIComponent(build.content) : ''), BASE);
  window.addEventListener('load', () => { navigator.serviceWorker.register(swUrl.href).catch(() => {}); });
}
