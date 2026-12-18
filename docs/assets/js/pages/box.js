import { h, icon, copyText } from '../core/dom.js';
import { t, L } from '../core/i18n.js';
import { url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { workCard, sectionHead, emptyState } from '../components/cards.js';
import { getFavorites, getRecent, toggleFavorite, clearFavorites, clearRecent, onFavoritesChange } from '../features/favorites.js';
import { revealAll } from '../core/motion.js';
import { toast } from '../features/toast.js';

async function main() {
  mountShell({ page: 'box' });
  await waitForData();
  const catalog = getCatalog();
  const main = document.getElementById('main');
  const sharedIds = (new URLSearchParams(location.search).get('ids') || '').split(',').map(s => s.trim()).filter(Boolean);
  const sharedWorks = sharedIds.map(id => catalog.works.find(w => w.id === id)).filter(Boolean);

  const hero = h('section', { class: 'page-hero container' },
    h('p', { class: 'eyebrow' }, 'MY BOX / LOCAL'),
    h('h1', { class: 'page-title' }, t('boxTitle')),
    h('p', { class: 'page-lede' }, t('boxLede'))
  );

  const nodes = [hero];

  if (sharedWorks.length) {
    nodes.push(h('section', { class: 'home-section container' },
      sectionHead({ eyebrow: t('boxShare'), title: t('boxShare') + ' · ' + sharedWorks.length, copy: t('boxShareCopy'),
        action: h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: () => { let added = 0; for (const w of sharedWorks) { if (!getFavorites().includes(w.id)) { toggleFavorite(w.id); added++; } } toast(added ? t('toastFavAdded') + ' ×' + added : t('favorited')); } }, icon('heart', 15), t('favorite') + ' ×' + sharedWorks.length) }),
      h('div', { class: 'work-grid' }, sharedWorks.map(w => workCard(w)))
    ));
  }

  const favHost = h('div');
  const recentHost = h('div');

  function renderFavorites() {
    const ids = getFavorites();
    const favWorks = ids.map(id => catalog.works.find(w => w.id === id)).filter(Boolean);
    if (!favWorks.length) { favHost.replaceChildren(emptyState({ iconName: 'heart', title: t('boxFavoritesEmpty'), action: h('a', { class: 'btn btn-primary', href: url('works.html') }, t('boxGoWorks')) })); return; }
    favHost.replaceChildren(h('div', { class: 'work-grid' }, favWorks.map(w => workCard(w))));
    revealAll(favHost);
  }
  function renderRecent() {
    const list = getRecent().map(r => catalog.works.find(w => w.id === r.id)).filter(Boolean);
    if (!list.length) { recentHost.replaceChildren(h('p', { class: 'muted' }, t('boxRecentEmpty'))); return; }
    recentHost.replaceChildren(h('div', { class: 'work-grid' }, list.slice(0, 8).map(w => workCard(w))));
    revealAll(recentHost);
  }
  renderFavorites(); renderRecent();
  onFavoritesChange(renderFavorites);

  const actions = h('div', { class: 'box-actions' },
    h('button', { class: 'btn btn-ghost', type: 'button', onclick: async () => { const ids = getFavorites(); if (!ids.length) { toast(t('boxFavoritesEmpty')); return; } const link = url('box.html') + '?ids=' + ids.map(encodeURIComponent).join(','); const ok = await copyText(link); toast(ok ? t('boxShareDone') : t('copyFailed')); } }, icon('share', 16), t('boxShare')),
    h('button', { class: 'btn btn-ghost', type: 'button', onclick: async () => { const ok = await copyText(JSON.stringify({ favorites: getFavorites(), recent: getRecent() }, null, 2)); toast(ok ? t('boxExportDone') : t('copyFailed')); } }, icon('download', 16), t('boxExport')),
    h('button', { class: 'btn btn-ghost danger', type: 'button', 'data-clear': 'idle', onclick: function () { if (this.dataset.clear !== 'armed') { this.dataset.clear = 'armed'; this.lastChild.textContent = t('boxClear') + '?'; setTimeout(() => { if (this.dataset.clear === 'armed') { this.dataset.clear = 'idle'; this.lastChild.textContent = t('boxClear'); } }, 3000); return; } clearFavorites(); clearRecent(); renderFavorites(); renderRecent(); this.dataset.clear = 'idle'; this.lastChild.textContent = t('boxClear'); toast(t('boxClearDone')); } }, icon('x', 16), h('span', {}, t('boxClear')))
  );

  nodes.push(h('section', { class: 'home-section container' }, sectionHead({ eyebrow: 'SAVED', title: t('boxFavorites') }), favHost));
  nodes.push(h('section', { class: 'home-section container' }, sectionHead({ eyebrow: 'RECENT', title: t('boxRecent') }), recentHost));
  nodes.push(h('section', { class: 'container home-section' }, actions, h('p', { class: 'footnote' }, t('localOnly'))));
  main.replaceChildren(...nodes);
  revealAll(main);
}

main().catch(e => console.error(e));
