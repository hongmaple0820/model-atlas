// Edition 4 Command Palette (⌘K / '/'): BM25F instant search, <mark> match highlighting,
// recent search history, operator hints, and instant action commands.
import { h, icon, clear } from '../core/dom.js';
import { t, L, switchLang } from '../core/i18n.js';
import { url, workUrl } from '../core/base.js';
import { getCatalog } from '../data/catalog.js';
import { searchWorks, highlightMatches } from '../data/search.js';
import { store } from '../core/store.js';
import { getRecent } from '../features/favorites.js';
import { cycleTheme } from '../features/theme.js';

let dialog = null; let input = null; let resultsEl = null; let activeIndex = 0; let currentItems = [];

function hl(text, query) {
  if (!query) return [text];
  return highlightMatches(text, query).map(seg => seg.hit ? h('mark', { class: 'hl' }, seg.text) : seg.text);
}

function quickLinks() {
  return [
    { label: t('works'), meta: t('worksTitle'), href: url('works.html'), iconName: 'layers' },
    { label: t('quickPrompts'), meta: t('hasOriginalPrompt'), href: url('works.html?prompt=original'), iconName: 'quote' },
    { label: t('models'), meta: t('modelsShowdownTitle'), href: url('models.html'), iconName: 'sparkles' },
    { label: t('ecosystem'), meta: t('ecoTitle'), href: url('ecosystem.html'), iconName: 'compass' },
    { label: t('agents'), meta: t('agentsTitle'), href: url('agents.html'), iconName: 'cpu' },
    { label: t('news'), meta: t('newsTitle'), href: url('news.html'), iconName: 'bell' },
    { label: t('about'), meta: t('aboutTitle'), href: url('about.html'), iconName: 'info' },
    { label: t('box'), meta: t('boxTitle'), href: url('box.html'), iconName: 'heart' }
  ];
}

function commandActions() {
  return [
    {
      label: t('cmdRandomWork'), meta: 'SURPRISE ME', iconName: 'shuffle', kind: 'CMD',
      run: () => {
        const works = getCatalog().works;
        if (!works.length) return;
        location.href = workUrl(works[Math.floor(Math.random() * works.length)].id);
      }
    },
    { label: t('cmdToggleTheme'), meta: 'LIGHT / DARK', iconName: 'sun', kind: 'CMD', run: () => cycleTheme() },
    { label: t('cmdToggleLang'), meta: 'ZH / EN', iconName: 'globe', kind: 'CMD', run: () => switchLang() },
    { label: t('cmdOpenAgents'), meta: '/api/index.json', iconName: 'cpu', kind: 'API', href: url('agents.html') }
  ];
}

function recentSearches() {
  const raw = store.get('recentSearches', []);
  return Array.isArray(raw) ? raw.filter(x => typeof x === 'string').slice(0, 5) : [];
}

function rememberSearch(q) {
  const clean = q.trim(); if (!clean) return;
  const list = [clean, ...recentSearches().filter(x => x !== clean)].slice(0, 6);
  store.set('recentSearches', list);
}

function itemNode(item, index, query = '') {
  const tag = item.href ? 'a' : 'button';
  const attrs = item.href
    ? { class: 'palette-item' + (index === activeIndex ? ' is-active' : ''), href: item.href, role: 'option', 'aria-selected': index === activeIndex ? 'true' : 'false' }
    : { class: 'palette-item' + (index === activeIndex ? ' is-active' : ''), type: 'button', role: 'option', 'aria-selected': index === activeIndex ? 'true' : 'false' };
  const el = h(tag, attrs,
    h('span', { class: 'palette-item-icon' }, icon(item.iconName || 'arrow-right', 15)),
    h('span', { class: 'palette-item-body' },
      h('strong', {}, ...hl(item.label, query)),
      h('small', {}, ...hl(item.meta || '', query))
    ),
    h('span', { class: 'palette-item-kind' }, item.kind || '')
  );
  el.addEventListener('mousemove', () => { if (activeIndex !== index) { activeIndex = index; markActive(); } });
  if (!item.href && typeof item.run === 'function') {
    el.addEventListener('click', () => { closePalette(); item.run(); });
  }
  return el;
}

function markActive() {
  const nodes = resultsEl ? resultsEl.querySelectorAll('.palette-item') : [];
  nodes.forEach((node, i) => {
    node.classList.toggle('is-active', i === activeIndex);
    node.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
    if (i === activeIndex) node.scrollIntoView({ block: 'nearest' });
  });
}

function appendGroup(label, items, query = '') {
  if (!items.length) return;
  resultsEl.appendChild(h('p', { class: 'palette-group-label' }, label));
  for (const item of items) {
    currentItems.push(item);
    resultsEl.appendChild(itemNode(item, currentItems.length - 1, query));
  }
}

function render(query) {
  clear(resultsEl); currentItems = []; activeIndex = 0;
  const q = query.trim();
  const catalog = getCatalog();

  if (!q) {
    const recents = recentSearches();
    if (recents.length) {
      const chips = recents.map(term => h('button', {
        class: 'palette-recent-chip', type: 'button',
        onclick: () => { input.value = term; render(term); input.focus(); }
      }, icon('clock', 11), term));
      resultsEl.appendChild(h('p', { class: 'palette-group-label' }, t('cmdRecent')));
      resultsEl.appendChild(h('div', { class: 'palette-recents' }, chips));
    }

    const recentItems = getRecent().slice(0, 4).map(r => {
      const w = catalog.works.find(x => x.id === r.id);
      return w ? { label: L(w, 'title'), meta: L(w, 'summary').slice(0, 64), href: workUrl(w.id), iconName: 'clock', kind: t('works') } : null;
    }).filter(Boolean);
    appendGroup(t('boxRecent'), recentItems);
    appendGroup(t('cmdActions'), commandActions());
    appendGroup(t('quickLabel'), quickLinks().map(x => ({ ...x, kind: '' })));
    return;
  }

  const works = searchWorks(catalog.works, catalog.authors, q).slice(0, 8);
  const ql = q.toLowerCase();
  const authorMatches = catalog.authors.filter(a => (a.name + ' ' + (a.nameZh || '') + ' ' + a.id).toLowerCase().includes(ql)).slice(0, 3);
  const cmdMatches = commandActions().filter(c => (c.label + ' ' + c.meta).toLowerCase().includes(ql));

  if (!works.length && !authorMatches.length && !cmdMatches.length) {
    resultsEl.appendChild(h('div', { class: 'palette-empty' }, icon('search', 22), h('p', {}, t('emptyTitle')), h('small', {}, t('emptyBody'))));
    return;
  }
  appendGroup(t('works'), works.map(w => ({
    label: L(w, 'title'),
    meta: L(w, 'summary').slice(0, 68),
    href: workUrl(w.id),
    iconName: (w.demo && w.demo.mode === 'hosted-static') ? 'play' : 'layers',
    kind: (w.models && w.models[0]) || (w.demo && w.demo.mode) || ''
  })), q);
  appendGroup(t('creators'), authorMatches.map(a => ({
    label: L(a, 'name'), meta: L(a, 'bio') || '', href: url('author.html?id=' + encodeURIComponent(a.id)), iconName: 'user', kind: t('creators')
  })), q);
  appendGroup(t('cmdActions'), cmdMatches, q);
  appendGroup(t('search'), [{ label: t('search') + ': ' + q, meta: t('viewAll'), href: url('works.html?q=' + encodeURIComponent(q)), iconName: 'arrow-right', kind: 'ENTER' }]);
}

function go() {
  const item = currentItems[activeIndex];
  if (!item) return;
  const q = input.value.trim();
  if (q) rememberSearch(q);
  closePalette();
  if (typeof item.run === 'function') item.run();
  else if (item.href) location.href = item.href;
}

function openPalette() {
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') { if (!dialog.open) dialog.showModal(); } else dialog.setAttribute('open', '');
  document.documentElement.classList.add('palette-open');
  input.value = ''; render('');
  requestAnimationFrame(() => input.focus());
}

export function closePalette() {
  if (!dialog) return;
  if (typeof dialog.close === 'function') dialog.close(); else dialog.removeAttribute('open');
  document.documentElement.classList.remove('palette-open');
}

export function openCommandPalette() { if (!dialog) initCommandPalette(); openPalette(); }

export function initCommandPalette() {
  if (dialog) return;
  input = h('input', { class: 'palette-input', type: 'search', placeholder: t('searchPlaceholder'), 'aria-label': t('search'), autocomplete: 'off', spellcheck: 'false' });
  resultsEl = h('div', { class: 'palette-results', role: 'listbox' });
  const form = h('form', { class: 'palette-form', role: 'search' }, input);
  form.addEventListener('submit', e => { e.preventDefault(); go(); });

  const opBar = h('div', { class: 'palette-ops' },
    ['mode:hosted-static', 'has:original', 'model:Midjourney', 'platform:youtube'].map(op =>
      h('button', { class: 'palette-op-chip', type: 'button', onclick: () => { input.value = op + ' '; render(input.value); input.focus(); } }, op)
    )
  );

  dialog = h('dialog', { class: 'palette', 'aria-label': t('search') },
    h('div', { class: 'palette-box' },
      h('div', { class: 'palette-head' }, icon('search', 18), form, h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: closePalette }, icon('x', 18))),
      opBar,
      resultsEl,
      h('div', { class: 'palette-foot' },
        h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' Nav'),
        h('span', {}, h('kbd', {}, '↵'), ' Open'),
        h('span', {}, h('kbd', {}, 'Esc'), ' Close')
      )
    )
  );
  dialog.addEventListener('click', e => { if (e.target === dialog) closePalette(); });
  dialog.addEventListener('close', () => document.documentElement.classList.remove('palette-open'));
  input.addEventListener('input', () => render(input.value));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (currentItems.length) { activeIndex = (activeIndex + 1) % currentItems.length; markActive(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (currentItems.length) { activeIndex = (activeIndex - 1 + currentItems.length) % currentItems.length; markActive(); } }
    else if (e.key === 'Enter') { e.preventDefault(); go(); }
  });
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (dialog.open) closePalette(); else openPalette(); }
    else if (e.key === '/' && !dialog.open && !(e.target instanceof HTMLElement && (/^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable))) { e.preventDefault(); openPalette(); }
  });
  document.body.appendChild(dialog);
}
