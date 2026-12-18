import { h, icon, $, mount, clear } from '../core/dom.js';
import { t, L, labelOf, tx, getLang } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { filterWorks, facetCounts, availableFacetValues, hasAnyPrompt } from '../data/search.js';
import { SORTS, MODES, PLATFORMS, CATEGORIES } from '../core/constants.js';
import { workCard, emptyState } from '../components/cards.js';
import { revealAll } from '../core/motion.js';
import { getFilterState, setParams, onParamsChange } from '../core/router.js';

const PAGE_SIZE = 12;
const FACETS = ['mode', 'platform', 'category', 'model', 'prompt', 'source'];
const DEFAULTS = { q: '', mode: 'all', platform: 'all', category: 'all', model: 'all', prompt: 'all', source: 'all', sort: 'editorial' };

export async function mountWorks(view = 'all') {
  mountShell({ page: view === 'prompts' ? 'prompts' : 'works' });
  await waitForData();
  const catalog = getCatalog();
  const baseWorks = view === 'prompts' ? catalog.works.filter(hasAnyPrompt) : catalog.works;
  const main = document.getElementById('main');
  const state = { ...getFilterState(), limit: PAGE_SIZE };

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
    searchTimer = window.setTimeout(() => { state.q = searchInput.value; state.limit = PAGE_SIZE; syncUrl(); syncControls(); renderResults(); }, 160);
  });

  function optionList(key) {
    const counts = facetCounts(baseWorks, key);
    const opts = [{ value: 'all', label: t('filterAll') + ' (' + baseWorks.length + ')' }];
    if (key === 'prompt') {
      opts.push({ value: 'original', label: t('hasOriginalPrompt') + ' (' + (counts.original || 0) + ')' });
      opts.push({ value: 'any', label: t('hasAnyPrompt') + ' (' + (counts.any || 0) + ')' });
      return opts;
    }
    if (key === 'source') { opts.push({ value: 'yes', label: t('hasSource') + ' (' + (counts.yes || 0) + ')' }); return opts; }
    if (key === 'model') { for (const model of availableFacetValues(baseWorks, 'model')) opts.push({ value: model, label: model + ' (' + (counts[model] || 0) + ')' }); return opts; }
    const group = key === 'mode' ? MODES : key === 'platform' ? PLATFORMS : CATEGORIES;
    const groupName = key === 'mode' ? 'MODES' : key === 'platform' ? 'PLATFORMS' : 'CATEGORIES';
    for (const value of availableFacetValues(baseWorks, key)) {
      if (!group[value]) continue;
      opts.push({ value, label: labelOf(groupName, value) + ' (' + (counts[value] || 0) + ')' });
    }
    return opts;
  }

  function makeSelect(key) {
    const labelKey = key === 'mode' ? 'filterMode' : key === 'platform' ? 'filterPlatform' : key === 'category' ? 'filterCategory' : key === 'model' ? 'models' : key === 'prompt' ? 'filterPrompt' : key === 'source' ? 'filterSource' : 'filterSort';
    const sel = h('select', { class: 'select', 'data-filter-key': key, 'aria-label': t(labelKey) });
    const options = key === 'sort' ? Object.entries(SORTS).map(([value, label]) => ({ value, label: label[getLang()] || label.en })) : optionList(key);
    for (const opt of options) { const o = h('option', { value: opt.value }, opt.label); sel.appendChild(o); }
    sel.value = state[key] || 'all';
    sel.addEventListener('change', () => { state[key] = sel.value; state.limit = PAGE_SIZE; syncUrl(); syncControls(); renderResults(); });
    return h('label', { class: 'field-inline' }, h('span', {}, t(labelKey)), sel);
  }

  const filterControls = h('div', { class: 'filter-bar', 'aria-label': t('activeFilters') }, ['sort', ...FACETS].map(makeSelect));
  const sheetSelects = h('div', { class: 'sheet-fields' }, FACETS.map(makeSelect));

  const sheet = h('dialog', { class: 'filter-sheet' },
    h('div', { class: 'sheet-head' }, h('h2', {}, t('filterMode')), h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: () => sheet.close() }, icon('x', 18))),
    sheetSelects,
    h('div', { class: 'sheet-actions' }, h('button', { class: 'btn btn-ghost', type: 'button', onclick: resetFilters }, t('reset')), h('button', { class: 'btn btn-primary', type: 'button', onclick: () => sheet.close() }, t('apply')))
  );

  const filterButton = h('button', { class: 'btn btn-ghost filter-open', type: 'button', onclick: () => { syncControls(); sheet.showModal(); } }, icon('filter', 16), t('filterMode'));

  const toolbar = h('div', { class: 'container works-toolbar' }, h('div', { class: 'works-search-wrap' }, icon('search', 17), searchInput), filterButton, filterControls);
  const chipsRow = h('div', { class: 'container active-chips', 'aria-live': 'polite' });
  const countEl = h('p', { class: 'results-count', 'aria-live': 'polite' });
  const gridHost = h('div', { class: 'container' });
  const moreHost = h('div', { class: 'container more-host' });

  main.replaceChildren(hero, toolbar, chipsRow, h('div', { class: 'container results-head' }, countEl), gridHost, moreHost, sheet);

  function syncUrl() {
    const patch = {};
    for (const key of ['q', ...FACETS, 'sort']) patch[key] = state[key];
    setParams(patch, { push: false });
  }

  function syncControls() {
    for (const sel of main.querySelectorAll('select[data-filter-key]')) { const key = sel.dataset.filterKey; if (sel.value !== (state[key] || 'all')) sel.value = state[key] || 'all'; }
    for (const input of main.querySelectorAll('[data-filter-search]')) { if (input.value !== state.q) input.value = state.q; }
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

  function renderResults() {
    const filtered = filterWorks(baseWorks, state, { view: 'all' });
    countEl.textContent = t('resultsCount', { n: filtered.length });
    renderChips();
    const shown = filtered.slice(0, state.limit);
    if (!filtered.length) {
      gridHost.replaceChildren(emptyState({ title: t('emptyTitle'), body: t('emptyBody'), action: h('a', { class: 'btn btn-primary', href: url('submit.html') }, t('emptyAction')) }));
      moreHost.replaceChildren();
      return;
    }
    gridHost.replaceChildren(h('div', { class: 'work-grid' }, shown.map(w => workCard(w))));
    revealAll(gridHost);
    clear(moreHost);
    if (filtered.length > state.limit) {
      moreHost.appendChild(h('button', { class: 'btn btn-ghost load-more', type: 'button', onclick: () => { state.limit += PAGE_SIZE; renderResults(); } }, t('loadMore') + ' (' + (filtered.length - state.limit) + ')'));
    }
  }

  onParamsChange(next => { Object.assign(state, next, { limit: PAGE_SIZE }); syncControls(); renderResults(); });
  renderResults();
}

const autoView = document.body.dataset.view === 'prompts' ? 'prompts' : 'all';
mountWorks(autoView).catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
