import { h, icon, clear } from '../core/dom.js';
import { t, labelOf, getLang } from '../core/i18n.js';
import { url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { filterWorks, crossFacetCounts, availableFacetValues, hasAnyPrompt } from '../data/search.js';
import { SORTS, MODES, PLATFORMS, CATEGORIES } from '../core/constants.js';
import { workCard, workRow, emptyState } from '../components/cards.js';
import { revealAll } from '../core/motion.js';
import { getFilterState, setParams, onParamsChange } from '../core/router.js';
import { store } from '../core/store.js';
import { scoreWorkForProfile, getTasteProfile, recordTaste } from '../features/taste.js';
import { openQuickPeek } from '../features/quick-peek.js';
import { toggleFavorite } from '../features/favorites.js';
import { toast } from '../features/toast.js';

const PAGE_SIZE = 18;
const FACETS = ['mode', 'platform', 'category', 'model', 'prompt', 'source'];
const DEFAULTS = { q: '', mode: 'all', platform: 'all', category: 'all', model: 'all', prompt: 'all', source: 'all', sort: 'editorial' };

export async function mountWorks(view = 'all') {
  mountShell({ page: view === 'prompts' ? 'prompts' : 'works' });
  await waitForData();
  const catalog = getCatalog();
  const baseWorks = view === 'prompts' ? catalog.works.filter(hasAnyPrompt) : catalog.works;
  const main = document.getElementById('main');
  const state = {
    ...getFilterState(),
    limit: PAGE_SIZE,
    layout: store.get('worksLayout', 'grid') === 'list' ? 'list' : 'grid'
  };
  let currentFiltered = [];
  let focusIndex = -1;

  const hero = h('section', { class: 'page-hero container' },
    h('p', { class: 'eyebrow' }, view === 'prompts' ? 'PROMPT LIBRARY' : 'WORKS LIBRARY'),
    h('h1', { class: 'page-title' }, view === 'prompts' ? t('promptsTitle') : t('worksTitle')),
    h('p', { class: 'page-lede' }, view === 'prompts' ? t('promptsLede') : t('worksLede'))
  );

  const searchInput = h('input', { class: 'input works-search', type: 'search', placeholder: t('searchPlaceholder'), 'aria-label': t('search'), 'data-filter-search': '', autocomplete: 'off' });
  searchInput.value = state.q;
  let searchTimer = null;
  searchInput.addEventListener('input', () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => { state.q = searchInput.value; state.limit = PAGE_SIZE; syncUrl(); syncControls(); renderResults(); }, 90);
  });

  // Quick preset filter strip for one-click narrowing
  const quickPresets = [
    { key: 'mode', value: 'hosted-static', iconName: 'play', label: t('quickPlayable') },
    { key: 'mode', value: 'video', iconName: 'video', label: t('quickVideos') },
    { key: 'prompt', value: 'original', iconName: 'quote', label: t('quickPrompts') },
    { key: 'source', value: 'yes', iconName: 'code', label: t('quickSources') }
  ];
  const presetRow = h('div', { class: 'container preset-strip' }, quickPresets.map(p => {
    const btn = h('button', { class: 'preset-pill', type: 'button', 'data-preset-key': p.key, 'data-preset-val': p.value }, icon(p.iconName, 13), p.label);
    btn.addEventListener('click', () => {
      state[p.key] = state[p.key] === p.value ? 'all' : p.value;
      state.limit = PAGE_SIZE;
      syncUrl(); syncControls(); renderResults();
    });
    return btn;
  }));

  function optionList(key) {
    const { total, counts } = crossFacetCounts(baseWorks, state, key, { authors: catalog.authors });
    const opts = [{ value: 'all', label: t('filterAll') + ' (' + total + ')' }];
    if (key === 'prompt') {
      opts.push({ value: 'original', label: t('hasOriginalPrompt') + ' (' + (counts.original || 0) + ')' });
      opts.push({ value: 'any', label: t('hasAnyPrompt') + ' (' + (counts.any || 0) + ')' });
      return opts;
    }
    if (key === 'source') { opts.push({ value: 'yes', label: t('hasSource') + ' (' + (counts.yes || 0) + ')' }); return opts; }
    if (key === 'model') {
      const models = availableFacetValues(baseWorks, 'model').sort((a, b) => (counts[b] || 0) - (counts[a] || 0) || a.localeCompare(b));
      for (const model of models) opts.push({ value: model, label: model + ' (' + (counts[model] || 0) + ')' });
      return opts;
    }
    const group = key === 'mode' ? MODES : key === 'platform' ? PLATFORMS : CATEGORIES;
    const groupName = key === 'mode' ? 'MODES' : key === 'platform' ? 'PLATFORMS' : 'CATEGORIES';
    for (const value of availableFacetValues(baseWorks, key)) {
      if (!group[value]) continue;
      opts.push({ value, label: labelOf(groupName, value) + ' (' + (counts[value] || 0) + ')' });
    }
    return opts;
  }

  function populateSelect(sel, key) {
    const options = key === 'sort'
      ? Object.entries(SORTS).map(([value, label]) => ({ value, label: label[getLang()] || label.en }))
      : optionList(key);
    sel.replaceChildren(...options.map(opt => h('option', { value: opt.value }, opt.label)));
    sel.value = state[key] || (key === 'sort' ? 'editorial' : 'all');
  }

  function makeSelect(key) {
    const labelKey = key === 'mode' ? 'filterMode' : key === 'platform' ? 'filterPlatform' : key === 'category' ? 'filterCategory' : key === 'model' ? 'filterModel' : key === 'prompt' ? 'filterPrompt' : key === 'source' ? 'filterSource' : 'filterSort';
    const sel = h('select', { class: 'select', 'data-filter-key': key, 'aria-label': t(labelKey) });
    populateSelect(sel, key);
    sel.addEventListener('change', () => { state[key] = sel.value; state.limit = PAGE_SIZE; syncUrl(); syncControls(); renderResults(); });
    return h('label', { class: 'field-inline' }, h('span', {}, t(labelKey)), sel);
  }

  const filterControls = h('div', { class: 'filter-bar', 'aria-label': t('activeFilters') }, ['sort', ...FACETS].map(makeSelect));
  const sheetSelects = h('div', { class: 'sheet-fields' }, ['sort', ...FACETS].map(makeSelect));

  const sheet = h('dialog', { class: 'filter-sheet' },
    h('div', { class: 'sheet-head' }, h('h2', {}, t('filterMode')), h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: () => sheet.close() }, icon('x', 18))),
    sheetSelects,
    h('div', { class: 'sheet-actions' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: resetFilters }, t('reset')), h('button', { class: 'btn btn-primary', type: 'button', onclick: () => sheet.close() }, t('apply')))
  );

  const filterButton = h('button', { class: 'btn btn-ghost filter-open', type: 'button', onclick: () => { syncControls(); sheet.showModal(); } }, icon('filter', 16), t('filterMode'));

  const gridBtn = h('button', { class: 'view-btn', type: 'button', 'aria-label': t('viewGrid'), title: t('viewGrid') }, icon('grid', 15));
  const listBtn = h('button', { class: 'view-btn', type: 'button', 'aria-label': t('viewList'), title: t('viewList') }, icon('list', 15));
  const setLayout = next => { state.layout = next; store.set('worksLayout', next); syncViewToggle(); renderResults(); };
  gridBtn.addEventListener('click', () => setLayout('grid'));
  listBtn.addEventListener('click', () => setLayout('list'));
  const viewToggle = h('div', { class: 'view-toggle', role: 'group', 'aria-label': 'Layout' }, gridBtn, listBtn);
  function syncViewToggle() {
    gridBtn.classList.toggle('is-active', state.layout === 'grid');
    listBtn.classList.toggle('is-active', state.layout === 'list');
  }
  syncViewToggle();

  const toolbar = h('div', { class: 'container works-toolbar' }, h('div', { class: 'works-search-wrap' }, icon('search', 17), searchInput), filterButton, filterControls);
  const chipsRow = h('div', { class: 'container active-chips', 'aria-live': 'polite' });
  const countEl = h('p', { class: 'results-count', 'aria-live': 'polite' });
  const kbdHintEl = h('span', { class: 'kbd-hint' }, t('kbdHint'));
  const gridHost = h('div', { class: 'container' });
  const moreHost = h('div', { class: 'container more-host' });

  main.replaceChildren(
    hero, toolbar, presetRow, chipsRow,
    h('div', { class: 'container results-head' }, h('div', { class: 'results-head-left' }, countEl, kbdHintEl), viewToggle),
    gridHost, moreHost, sheet
  );

  function syncUrl() {
    const patch = {};
    for (const key of ['q', ...FACETS, 'sort']) patch[key] = state[key];
    setParams(patch, { push: false });
  }

  function syncControls() {
    for (const sel of main.querySelectorAll('select[data-filter-key]')) {
      const key = sel.dataset.filterKey;
      populateSelect(sel, key);
    }
    for (const input of main.querySelectorAll('[data-filter-search]')) { if (input.value !== state.q) input.value = state.q; }
    for (const btn of presetRow.querySelectorAll('[data-preset-key]')) {
      btn.classList.toggle('is-active', state[btn.dataset.presetKey] === btn.dataset.presetVal);
    }
  }

  function resetFilters() {
    Object.assign(state, DEFAULTS, { limit: PAGE_SIZE });
    syncUrl(); syncControls(); renderResults();
  }

  function chip(label, key) {
    return h('button', { class: 'active-chip', type: 'button', onclick: () => { state[key] = DEFAULTS[key]; state.limit = PAGE_SIZE; syncUrl(); syncControls(); renderResults(); } }, label, icon('x', 12));
  }

  function renderChips() {
    const chips = [];
    if (state.q) chips.push(chip('“' + state.q + '”', 'q'));
    for (const key of FACETS) {
      if (state[key] === 'all' || !state[key]) continue;
      let label = state[key];
      if (key === 'mode') label = labelOf('MODES', state[key]);
      else if (key === 'platform') label = labelOf('PLATFORMS', state[key]);
      else if (key === 'category') label = labelOf('CATEGORIES', state[key]);
      else if (key === 'prompt') label = state[key] === 'original' ? t('hasOriginalPrompt') : t('hasAnyPrompt');
      else if (key === 'source') label = t('hasSource');
      chips.push(chip(label, key));
    }
    clear(chipsRow);
    if (chips.length) {
      chipsRow.appendChild(h('span', { class: 'chips-label' }, t('activeFilters')));
      for (const c of chips) chipsRow.appendChild(c);
      chipsRow.appendChild(h('button', { class: 'text-link clear-filters', type: 'button', onclick: resetFilters }, t('clearFilters')));
    }
  }

  function highlightFocusCard() {
    const cards = gridHost.querySelectorAll('[data-work-id]');
    cards.forEach((el, idx) => {
      el.classList.toggle('is-kbd-focus', idx === focusIndex);
      if (idx === focusIndex) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  }

  function renderResults() {
    const profile = getTasteProfile();
    const filtered = filterWorks(baseWorks, state, {
      view: 'all',
      authors: catalog.authors,
      tasteScorer: w => scoreWorkForProfile(w, profile)
    });
    currentFiltered = filtered;
    focusIndex = -1;
    countEl.textContent = t('resultsCount', { n: filtered.length });
    renderChips();
    const shown = filtered.slice(0, state.limit);
    if (!filtered.length) {
      gridHost.replaceChildren(emptyState({ title: t('emptyTitle'), body: t('emptyBody'), action: h('a', { class: 'btn btn-primary', href: url('submit.html') }, t('emptyAction')) }));
      moreHost.replaceChildren();
      return;
    }
    if (state.layout === 'list') {
      gridHost.replaceChildren(h('div', { class: 'work-ledger' }, shown.map(w => workRow(w, { query: state.q }))));
    } else {
      gridHost.replaceChildren(h('div', { class: 'work-grid' }, shown.map(w => workCard(w, { query: state.q }))));
      revealAll(gridHost);
    }
    clear(moreHost);
    if (filtered.length > state.limit) {
      moreHost.appendChild(h('button', { class: 'btn btn-ghost load-more', type: 'button', onclick: () => { state.limit += PAGE_SIZE; renderResults(); } }, t('loadMore') + ' (' + (filtered.length - state.limit) + ')'));
    }
  }

  // Keyboard power navigation: J/K step cards, Space quick-peek, Enter open, F favorite
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.querySelector('dialog[open]')) return;
    if (e.target instanceof HTMLElement && (/^(input|textarea|select|button|a)$/i.test(e.target.tagName) || e.target.isContentEditable)) return;
    const shownCount = Math.min(currentFiltered.length, state.limit);
    if (!shownCount) return;
    const k = e.key.toLowerCase();
    if (k === 'j') { e.preventDefault(); focusIndex = Math.min(shownCount - 1, focusIndex + 1); highlightFocusCard(); }
    else if (k === 'k') { e.preventDefault(); focusIndex = Math.max(0, focusIndex <= 0 ? 0 : focusIndex - 1); highlightFocusCard(); }
    else if (e.key === ' ' && focusIndex >= 0 && currentFiltered[focusIndex]) { e.preventDefault(); openQuickPeek(currentFiltered[focusIndex]); }
    else if (e.key === 'Enter' && focusIndex >= 0 && currentFiltered[focusIndex]) { e.preventDefault(); location.href = workUrl(currentFiltered[focusIndex].id); }
    else if (k === 'f' && focusIndex >= 0 && currentFiltered[focusIndex]) {
      e.preventDefault();
      const w = currentFiltered[focusIndex];
      const added = toggleFavorite(w.id);
      if (added) recordTaste(w, 'favorite');
      toast(added ? t('toastFavAdded') : t('toastFavRemoved'));
      renderResults();
    }
  });

  onParamsChange(next => { Object.assign(state, next, { limit: PAGE_SIZE }); syncControls(); renderResults(); });
  syncControls();
  renderResults();
}

const autoView = document.body.dataset.view === 'prompts' ? 'prompts' : 'all';
mountWorks(autoView).catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
