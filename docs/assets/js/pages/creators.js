import { h, icon } from '../core/dom.js';
import { t, L } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { emptyState, sectionHead } from '../components/cards.js';
import { revealAll } from '../core/motion.js';

async function main() {
  mountShell({ page: 'creators' });
  await waitForData();
  const catalog = getCatalog();
  const main = document.getElementById('main');
  const authors = catalog.authors.map(a => ({ author: a, count: catalog.works.filter(w => w.authorId === a.id).length }));
  const hero = h('section', { class: 'page-hero container' },
    h('p', { class: 'eyebrow' }, 'CREATORS'),
    h('h1', { class: 'page-title' }, t('creatorsTitle')),
    h('p', { class: 'page-lede' }, t('creatorsLede'))
  );
  const grid = h('div', { class: 'creator-grid' }, authors.map(({ author, count }) => {
    const links = [];
    if (author.website) links.push(h('span', { class: 'mini-link' }, icon('link', 12), txHost(author.website)));
    if (author.github) links.push(h('span', { class: 'mini-link' }, icon('github', 12), 'GitHub'));
    return h('a', { class: 'creator-card', href: url('author.html?id=' + encodeURIComponent(author.id)), 'data-reveal': '' },
      h('span', { class: 'creator-avatar creator-avatar-lg', 'aria-hidden': 'true' }, Array.from(author.name || 'A')[0]),
      h('div', { class: 'creator-card-body' }, h('h2', {}, L(author, 'name')), h('p', {}, L(author, 'bio') || ''), h('div', { class: 'creator-card-meta' }, h('span', { class: 'count' }, icon('layers', 13), t('worksBy', { n: count })), ...links)),
      h('span', { class: 'creator-card-arrow' }, icon('arrow-right', 18))
    );
  }));
  const content = authors.length ? grid : emptyState({ iconName: 'users', title: t('creatorsEmpty') });
  main.replaceChildren(hero, h('section', { class: 'container home-section' }, content));
  revealAll(main);
}

function txHost(link) { try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return link; } }
main().catch(e => console.error(e));
