import { h, icon } from '../core/dom.js';
import { t, tx, getLang } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getProviders } from '../data/catalog.js';

function main() {
  mountShell({ page: 'models' });
  const providers = getProviders();
  const main = document.getElementById('main');
  const grid = h('div', { class: 'work-grid' });
  const search = h('input', { class: 'input', type: 'search', placeholder: tx('搜索厂商、方向…', 'Search providers…'), 'aria-label': tx('搜索厂商', 'Search providers') });
  function providerCard(p) {
    const link = (href, iconName, label) => h('a', { class: 'btn btn-ghost btn-sm', href, target: '_blank', rel: 'noopener noreferrer' }, icon(iconName, 14), label, icon('arrow-up-right', 12));
    return h('article', { class: 'panel' },
      h('div', { class: 'work-card-meta' }, h('span', { class: 'chip' }, p.category || 'provider'), h('span', { class: 'chip chip-plain' }, t('modelReviewed') + ' ' + p.reviewedAt)),
      h('h2', { class: 'panel-title', style: 'margin-top:12px' }, p.name),
      h('p', { class: 'panel-copy' }, getLang() === 'zh' ? (p.notesZh || p.notes) : p.notes),
      h('div', { class: 'panel-actions' }, link(p.website, 'globe', tx('官网', 'Website')), link(p.modelDirectory, 'layers', tx('官方模型目录', 'Model directory')), link(p.documentation, 'book', tx('文档', 'Docs')))
    );
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    const list = providers.filter(p => [p.name, p.category, p.notes, p.notesZh].join(' ').toLowerCase().includes(q));
    grid.replaceChildren(...list.map(providerCard));
  }
  search.addEventListener('input', render);
  main.replaceChildren(h('section', { class: 'page-hero container' }, h('p', { class: 'eyebrow' }, 'PROVIDERS / SUPPORTING'), h('h1', { class: 'page-title' }, tx('厂商入口目录', 'Provider directory')), h('p', { class: 'page-lede' }, tx('官方模型目录与文档入口。这里不是排行榜，也不代表厂商背书。', 'Official model catalogs and documentation. Not a ranking and not an endorsement.')), h('div', { class: 'hero-quick' }, h('a', { class: 'btn btn-primary', href: url('model-database.html') }, icon('layers', 16), t('modelsTitle')))), h('div', { class: 'container home-section' }, search, h('div', { style: 'height:16px' }), grid));
  render();
}

main();
