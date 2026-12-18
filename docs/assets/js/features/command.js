import { h, icon, $, clear } from '../core/dom.js';
import { t, L } from '../core/i18n.js';
import { BASE, url, workUrl } from '../core/base.js';
import { getCatalog } from '../data/catalog.js';
import { searchWorks } from '../data/search.js';
import { store } from '../core/store.js';
import { getRecent } from '../features/favorites.js';

let dialog = null; let input = null; let resultsEl = null; let activeIndex = 0; let currentItems = [];

function quickLinks() {
  return [
    { label: t('works'), meta: t('worksTitle'), href: url('works.html'), iconName: 'layers' },
    { label: t('prompts'), meta: t('promptsTitle'), href: url('prompts.html'), iconName: 'quote' },
    { label: t('creators'), meta: t('creatorsTitle'), href: url('creators.html'), iconName: 'users' },
    { label: t('box'), meta: t('boxTitle'), href: url('box.html'), iconName: 'heart' },
    { label: t('submit'), meta: t('submitTitle'), href: url('submit.html'), iconName: 'plus' },
    { label: t('models'), meta: t('modelsTitle'), href: url('model-database.html'), iconName: 'sparkles' }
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

function itemNode(item, index) {
  const el = h('a', { class: 'palette-item' + (index === activeIndex ? ' is-active' : ''), href: item.href, role: 'option', 'aria-selected': index === activeIndex ? 'true' : 'false' },
    h('span', { class: 'palette-item-icon' }, icon(item.iconName || 'arrow-right', 16)),
    h('span', { class: 'palette-item-body' }, h('strong', {}, item.label), h('small', {}, item.meta || '')),
    h('span', { class: 'palette-item-kind' }, item.kind || '')
  );
  el.addEventListener('mousemove', () => { if (activeIndex !== index) { activeIndex = index; markActive(); } });
  return el;
}

function markActive() {
  const nodes = resultsEl ? resultsEl.querySelectorAll('.palette-item') : [];
  nodes.forEach((node, i) => { node.classList.toggle('is-active', i === activeIndex); node.setAttribute('aria-selected', i === activeIndex ? 'true' : 'false'); if (i === activeIndex) node.scrollIntoView({ block: 'nearest' }); });
}

function render(query) {
  clear(resultsEl); currentItems = []; activeIndex = 0;
  const q = query.trim();
  if (!q) {
    const recent = getRecent().slice(0, 4).map(r => ({ label: r.id, meta: '', href: workUrl(r.id), iconName: 'clock', kind: '' }));
    const catalog = getCatalog();
    const recentItems = getRecent().slice(0, 4).map(r => { const w = catalog.works.find(x => x.id === r.id); return w ? { label: L(w, 'title'), meta: t('works'), href: workUrl(w.id), iconName: 'clock', kind: t('works') } : null; }).filter(Boolean);
    currentItems = [...recentItems, ...quickLinks().map(x => ({ ...x, kind: t('discover') }))];
    const label = h('p', { class: 'palette-group-label' }, recentItems.length ? t('boxRecent') : t('quickLabel'));
    resultsEl.appendChild(label);
    currentItems.forEach((item, i) => resultsEl.appendChild(itemNode(item, i)));
    if (recentItems.length) {
      resultsEl.appendChild(h('p', { class: 'palette-group-label' }, t('quickLabel')));
      quickLinks().forEach((item, i) => { currentItems.push({ ...item, kind: '' }); resultsEl.appendChild(itemNode(currentItems[currentItems.length - 1], currentItems.length - 1)); });
    }
    return;
  }
  const catalog = getCatalog();
  const works = searchWorks(catalog.works, catalog.authors, q, undefined).slice(0, 8);
  const authorMatches = catalog.authors.filter(a => (a.name + ' ' + (a.nameZh || '') + ' ' + a.id).toLowerCase().includes(q.toLowerCase())).slice(0, 3);
  if (!works.length && !authorMatches.length) {
    resultsEl.appendChild(h('div', { class: 'palette-empty' }, icon('search', 22), h('p', {}, t('emptyTitle')), h('small', {}, t('emptyBody'))));
    return;
  }
  if (works.length) {
    resultsEl.appendChild(h('p', { class: 'palette-group-label' }, t('works')));
    for (const w of works) {
      currentItems.push({ label: L(w, 'title'), meta: L(w, 'summary').slice(0, 64), href: workUrl(w.id), iconName: 'layers', kind: (w.demo && w.demo.mode) || '' });
      resultsEl.appendChild(itemNode(currentItems[currentItems.length - 1], currentItems.length - 1));
    }
  }
  if (authorMatches.length) {
    resultsEl.appendChild(h('p', { class: 'palette-group-label' }, t('creators')));
    for (const a of authorMatches) {
      currentItems.push({ label: L(a, 'name'), meta: L(a, 'bio') || '', href: url('author.html?id=' + encodeURIComponent(a.id)), iconName: 'user', kind: t('creators') });
      resultsEl.appendChild(itemNode(currentItems[currentItems.length - 1], currentItems.length - 1));
    }
  }
  currentItems.push({ label: t('search') + ': ' + q, meta: t('viewAll'), href: url('works.html?q=' + encodeURIComponent(q)), iconName: 'arrow-right', kind: '' });
  resultsEl.appendChild(itemNode(currentItems[currentItems.length - 1], currentItems.length - 1));
}

function go() {
  const item = currentItems[activeIndex];
  if (!item) return;
  const q = input.value.trim();
  if (q) rememberSearch(q);
  closePalette();
  location.href = item.href;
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
  dialog = h('dialog', { class: 'palette', 'aria-label': t('search') },
    h('div', { class: 'palette-box' },
      h('div', { class: 'palette-head' }, icon('search', 18), form, h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: closePalette }, icon('x', 18))),
      resultsEl,
      h('div', { class: 'palette-foot' }, h('span', {}, h('kbd', {}, '↑'), h('kbd', {}, '↓'), ' 选择'), h('span', {}, h('kbd', {}, '↵'), ' 打开'), h('span', {}, h('kbd', {}, 'Esc'), ' 关闭'))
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
    else if (e.key === '/' && !dialog.open && !(e.target instanceof HTMLElement && /^(input|textarea|select)$/i.test(e.target.tagName) || e.target.isContentEditable)) { e.preventDefault(); openPalette(); }
  });
  document.body.appendChild(dialog);
}
