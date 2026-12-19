import { h, icon } from './dom.js';
import { brandMark } from './icons.js';
import { t, getLang, switchLang, applyStatic, restoreScroll, tx } from './i18n.js';
import { BASE, url } from './base.js';
import { store } from './store.js';
import { initTheme, cycleTheme } from '../features/theme.js';
import { getFavorites, onFavoritesChange } from '../features/favorites.js';
import { initCommandPalette, openCommandPalette } from '../features/command.js';

const NAV = [
  { id: 'home', key: 'discover', file: 'index.html' },
  { id: 'works', key: 'works', file: 'works.html' },
  { id: 'models', key: 'models', file: 'models.html' },
  { id: 'ecosystem', key: 'ecosystem', file: 'ecosystem.html' },
  { id: 'agents', key: 'agents', file: 'agents.html' },
  { id: 'about', key: 'about', file: 'about.html' }
];

const NEWS_TYPE_LABELS = {
  pinned: ['常驻', 'Pinned'],
  new: ['上新', 'New'],
  update: ['更新', 'Update']
};

function readNewsIds() {
  const raw = store.get('newsRead', []);
  return new Set(Array.isArray(raw) ? raw : []);
}

export function getUnreadNewsCount() {
  const list = Array.isArray(window.MODELATLAS_NEWS) ? window.MODELATLAS_NEWS : [];
  if (!list.length) return 0;
  const seen = readNewsIds();
  return list.filter(n => !seen.has(n.id)).length;
}

export function markAllNewsRead() {
  const list = Array.isArray(window.MODELATLAS_NEWS) ? window.MODELATLAS_NEWS : [];
  store.set('newsRead', list.map(n => n.id));
  const dot = document.querySelector('[data-news-dot]');
  if (dot) dot.hidden = true;
}

function buildNoticeBar() {
  if (store.sessionGet('noticeClosed', false)) return null;
  const list = Array.isArray(window.MODELATLAS_NEWS) ? window.MODELATLAS_NEWS : [];
  if (!list.length) return null;
  const lang = getLang();
  const picks = [list.find(n => n.type === 'pinned'), list.find(n => n.type !== 'pinned')].filter(Boolean);
  if (!picks.length) return null;

  const items = picks.map((n, idx) => {
    const tagPair = NEWS_TYPE_LABELS[n.type] || ['动态', 'News'];
    const title = (n.title && (n.title[lang] || n.title.zh)) || '';
    return h('a', { class: 'notice-item' + (idx === 0 ? ' is-on' : ''), href: url('news.html') },
      h('span', { class: 'notice-tag' }, lang === 'en' ? tagPair[1] : tagPair[0]),
      h('span', { class: 'notice-text' }, title)
    );
  });
  const track = h('div', { class: 'notice-track', role: 'status', 'aria-live': 'polite' }, items);
  const closeBtn = h('button', { class: 'notice-close', type: 'button', 'aria-label': t('noticeClose'), title: t('noticeClose') }, icon('x', 13));
  const bar = h('div', { class: 'notice-bar' },
    h('div', { class: 'container notice-inner' },
      h('span', { class: 'notice-icon', 'aria-hidden': 'true' }, icon('zap', 13)),
      track,
      h('a', { class: 'notice-all', href: url('news.html') }, t('noticeAll') + ' ↗'),
      closeBtn
    )
  );
  let timer = null;
  if (items.length > 1) {
    let i = 0;
    timer = window.setInterval(() => {
      items[i].classList.remove('is-on');
      i = (i + 1) % items.length;
      items[i].classList.add('is-on');
    }, 6500);
  }
  closeBtn.addEventListener('click', () => {
    if (timer) window.clearInterval(timer);
    store.sessionSet('noticeClosed', true);
    bar.remove();
  });
  return bar;
}

export function mountShell({ page = 'home' } = {}) {
  initTheme();
  document.documentElement.lang = getLang() === 'zh' ? 'zh-CN' : 'en';
  const TITLE_KEYS = {
    works: 'worksTitle', prompts: 'worksTitle', creators: 'creatorsTitle', box: 'boxTitle',
    submit: 'submitTitle', models: 'modelsShowdownTitle', agents: 'agentsTitle',
    ecosystem: 'ecoTitle', about: 'aboutTitle', news: 'newsTitle'
  };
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
  const newsDot = h('span', { class: 'bell-dot', 'data-news-dot': '' });
  newsDot.hidden = getUnreadNewsCount() === 0;
  const bellBtn = h('a', { class: 'icon-btn bell-btn', href: url('news.html'), 'aria-label': t('news'), title: t('news') }, icon('bell', 17), newsDot);
  const themeBtn = h('button', { class: 'icon-btn', type: 'button', 'data-theme-toggle': '', 'aria-label': t('theme') }, icon('sun', 18));
  const langBtn = h('button', { class: 'icon-btn lang-btn', type: 'button', 'data-lang-toggle': '', 'aria-label': t('language') }, getLang() === 'zh' ? 'EN' : '中文');
  const favCount = h('span', { class: 'fav-count', 'data-fav-count': '' }, String(getFavorites().length));
  const boxBtn = h('a', { class: 'icon-btn box-btn', href: url('box.html'), 'aria-label': t('box'), title: t('box') }, icon('heart', 18), favCount);
  const submitBtn = h('a', { class: 'btn btn-primary btn-sm header-submit', href: url('submit.html') }, icon('plus', 15), h('span', {}, t('submit')));

  const header = h('header', { class: 'site-header' },
    h('div', { class: 'container header-inner' }, brand, nav, h('div', { class: 'header-actions' }, searchBtn, bellBtn, themeBtn, langBtn, boxBtn, submitBtn))
  );

  const dockItems = [
    { id: 'home', key: 'discover', file: 'index.html', iconName: 'grid' },
    { id: 'works', key: 'works', file: 'works.html', iconName: 'layers' },
    { id: 'models', key: 'models', file: 'models.html', iconName: 'sparkles' },
    { id: 'ecosystem', key: 'ecosystem', file: 'ecosystem.html', iconName: 'compass' },
    { id: 'box', key: 'box', file: 'box.html', iconName: 'heart' }
  ];
  const dock = h('nav', { class: 'mobile-dock', 'aria-label': t('mobileNav') },
    dockItems.map(item => h('a', { class: 'dock-link' + (page === item.id ? ' is-active' : ''), href: url(item.file), 'aria-current': page === item.id ? 'page' : null }, icon(item.iconName, 20), h('span', {}, t(item.key))))
  );

  const year = new Date().getFullYear();
  const footer = h('footer', { class: 'site-footer' },
    h('div', { class: 'container footer-grid footer-grid-4' },
      h('div', { class: 'footer-brand' }, brand.cloneNode(true), h('p', {}, t('footerLine')), h('p', { class: 'footer-note' }, tx('由 鸿枫 (hongmaple) 整理与开发 · 静态优先、证据诚实、收录免费。', 'Curated & built by hongmaple · Static-first, evidence-honest, free open curation.'))),
      h('div', { class: 'footer-col' }, h('h4', {}, t('footerExplore')),
        h('a', { href: url('works.html') }, t('works')),
        h('a', { href: url('works.html?prompt=original') }, t('quickPrompts')),
        h('a', { href: url('models.html') }, t('models')),
        h('a', { href: url('creators.html') }, t('creators')),
        h('a', { href: url('box.html') }, t('box'))),
      h('div', { class: 'footer-col' }, h('h4', {}, tx('生态与接入', 'Ecosystem & Agent')),
        h('a', { href: url('ecosystem.html') }, t('ecosystem')),
        h('a', { href: url('agents.html') }, t('agents')),
        h('a', { href: 'https://scale-os.hongmaple.top/', target: '_blank', rel: 'noopener noreferrer' }, 'SCALE OS ↗'),
        h('a', { href: 'https://ai-game-vault.pages.dev/', target: '_blank', rel: 'noopener noreferrer' }, 'AI GAME VAULT ↗'),
        h('a', { href: 'https://hongmaple0820.github.io/memloom/', target: '_blank', rel: 'noopener noreferrer' }, 'Memloom ↗')),
      h('div', { class: 'footer-col' }, h('h4', {}, t('footerAbout')),
        h('a', { href: url('about.html') }, t('about')),
        h('a', { href: url('news.html') }, t('news')),
        h('a', { href: url('submit.html') }, t('submitCta')),
        h('a', { href: url('about.html#disclaimer') }, tx('免责声明与版权', 'Disclaimer')),
        h('a', { href: 'https://github.com/hongmaple0820/model-atlas', target: '_blank', rel: 'noopener noreferrer' }, t('github') + ' ↗'))
    ),
    h('div', { class: 'container footer-bottom' }, h('span', {}, '© ' + year + ' 鸿枫 (hongmaple) · ' + t('footerRights')), h('span', {}, t('localOnly')))
  );

  const main = document.getElementById('main') || app;
  document.body.insertBefore(skip, document.body.firstChild);
  document.body.insertBefore(progress, document.body.firstChild);
  main.parentNode.insertBefore(header, main);
  const noticeBar = buildNoticeBar();
  if (noticeBar) main.parentNode.insertBefore(noticeBar, main);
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
