import { h, icon } from '../core/dom.js';
import { t, L, tx } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { worksByAuthor } from '../data/catalog-core.js';
import { workCard, emptyState } from '../components/cards.js';
import { revealAll } from '../core/motion.js';

async function main() {
  mountShell({ page: 'creators' });
  await waitForData();
  const catalog = getCatalog();
  const id = new URLSearchParams(location.search).get('id') || '';
  const author = catalog.authors.find(a => a.id === id);
  const main = document.getElementById('main');
  if (!author) {
    main.replaceChildren(h('section', { class: 'page-hero container' }, h('p', { class: 'eyebrow' }, '404'), h('h1', { class: 'page-title' }, t('authorNotFound')), h('p', { class: 'page-lede' }, t('authorNotFoundBody')), h('div', { class: 'hero-quick' }, h('a', { class: 'btn btn-primary', href: url('creators.html') }, t('creators')), h('a', { class: 'btn btn-ghost', href: url('works.html') }, t('works')))));
    document.title = t('authorNotFound') + ' — ModelAtlas';
    return;
  }
  document.title = L(author, 'name') + ' — ModelAtlas';
  const works = worksByAuthor(catalog.works, author.id);
  const links = [];
  const add = (label, href, iconName) => { if (href && /^https:\/\//i.test(href)) links.push(h('a', { class: 'btn btn-ghost btn-sm', href, target: '_blank', rel: 'noopener noreferrer' }, icon(iconName, 15), label, icon('arrow-up-right', 13))); };
  add(t('creatorWebsite'), author.website, 'link');
  add('GitHub', author.github, 'github');
  add(t('creatorProfile'), author.profileUrl, 'user');
  add(tx('联系作者', 'Contact'), author.contact, 'send');
  const header = h('section', { class: 'profile-hero container' },
    h('a', { class: 'text-link', href: url('creators.html') }, icon('arrow-left', 15), t('creators')),
    h('div', { class: 'profile-head' },
      h('span', { class: 'creator-avatar creator-avatar-xl', 'aria-hidden': 'true' }, Array.from(author.name || 'A')[0]),
      h('div', { class: 'profile-body' }, h('p', { class: 'eyebrow' }, t('creatorEyebrow')), h('h1', { class: 'page-title' }, L(author, 'name')), h('p', { class: 'page-lede' }, L(author, 'bio') || ''), links.length ? h('div', { class: 'profile-links' }, links) : null)
    )
  );
  const grid = works.length ? h('div', { class: 'work-grid' }, works.map(w => workCard(w))) : emptyState({ iconName: 'layers', title: t('worksBy', { n: 0 }), body: t('emptyBody') });
  main.replaceChildren(header, h('section', { class: 'container home-section' }, h('h2', { class: 'section-title' }, t('worksByAuthor')), grid));
  revealAll(main);
}

main().catch(e => console.error(e));
