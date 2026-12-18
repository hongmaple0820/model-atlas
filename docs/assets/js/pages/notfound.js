import { h, icon } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog } from '../data/catalog.js';

function main() {
  mountShell({ page: '404' });
  const catalog = getCatalog();
  const input = h('input', { type: 'search', placeholder: t('searchPlaceholder'), 'aria-label': t('search') });
  const form = h('form', { class: 'hero-search', role: 'search' }, icon('search', 20), input, h('button', { class: 'btn btn-primary', type: 'submit' }, t('searchButton')));
  form.addEventListener('submit', e => { e.preventDefault(); const q = input.value.trim(); location.href = url('works.html' + (q ? '?q=' + encodeURIComponent(q) : '')); });
  const random = () => { if (!catalog.works.length) return; const pick = catalog.works[Math.floor(Math.random() * catalog.works.length)]; location.href = workUrl(pick.id); };
  const main = document.getElementById('main');
  main.replaceChildren(h('section', { class: 'page-hero container not-found' },
    h('p', { class: 'eyebrow' }, '404 / NOT IN THE BOX'),
    h('h1', { class: 'page-title' }, t('notFoundTitle')),
    h('p', { class: 'page-lede' }, t('notFoundBody')),
    form,
    h('div', { class: 'hero-quick' }, h('a', { class: 'btn btn-primary', href: url('index.html') }, icon('home' in {} ? 'grid' : 'grid', 16), t('goHome')), h('button', { class: 'btn btn-ghost', type: 'button', onclick: random }, icon('shuffle', 16), t('goRandom')), h('a', { class: 'btn btn-ghost', href: url('works.html') }, t('works')))
  ));
  document.title = t('notFoundTitle') + ' — ModelAtlas';
}

main();
