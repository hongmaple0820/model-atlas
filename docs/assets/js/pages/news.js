import { h, icon } from '../core/dom.js';
import { t, getLang, tx } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell, markAllNewsRead } from '../core/shell.js';
import { getNews, waitForData } from '../data/catalog.js';
import { revealAll } from '../core/motion.js';

const TYPES = {
  all: ['全部', 'All'],
  pinned: ['常驻置顶', 'Pinned'],
  new: ['收录上新', 'New'],
  update: ['系统更新', 'Updates']
};

async function main() {
  mountShell({ page: 'news' });
  await waitForData();
  markAllNewsRead();
  const list = getNews().slice().sort((a, b) => {
    if (a.type === 'pinned' && b.type !== 'pinned') return -1;
    if (b.type === 'pinned' && a.type !== 'pinned') return 1;
    return String(b.date || '').localeCompare(String(a.date || ''));
  });
  const main = document.getElementById('main');
  const lang = getLang();
  let filter = 'all';

  const hero = h('section', { class: 'page-hero container' },
    h('h1', { class: 'page-title' }, t('newsTitle')),
    h('p', { class: 'page-lede' }, t('newsLede'))
  );

  const listHost = h('div', { class: 'news-list' });
  const tabBtns = [];

  function render() {
    tabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.type === filter));
    const shown = filter === 'all' ? list : list.filter(n => n.type === filter);
    listHost.replaceChildren(...shown.map(n => {
      const pair = TYPES[n.type] || ['动态', 'News'];
      const title = (n.title && (n.title[lang] || n.title.zh)) || '';
      const body = (n.body && (n.body[lang] || n.body.zh)) || '';
      const ctaHref = n.cta && n.cta.href ? (/^https?:/.test(n.cta.href) ? n.cta.href : url(n.cta.href)) : null;
      const ctaLabel = n.cta && n.cta.label ? (n.cta.label[lang] || n.cta.label.zh) : '';
      return h('article', { class: 'panel news-card' + (n.type === 'pinned' ? ' is-pinned' : ''), 'data-reveal': '' },
        h('div', { class: 'news-head' },
          h('span', { class: 'chip ' + (n.type === 'pinned' ? 'chip-mode' : 'chip-plain') }, lang === 'en' ? pair[1] : pair[0]),
          h('time', { class: 'prompt-metrics' }, n.date || '')
        ),
        h('h2', { class: 'panel-title' }, title),
        h('p', { class: 'panel-copy' }, body),
        ctaHref ? h('div', { class: 'panel-actions' }, h('a', { class: 'btn btn-ghost btn-sm', href: ctaHref, target: /^https?:/.test(ctaHref) ? '_blank' : null, rel: /^https?:/.test(ctaHref) ? 'noopener noreferrer' : null }, ctaLabel, icon('arrow-right', 14))) : null
      );
    }));
    revealAll(listHost);
  }

  const tabs = h('div', { class: 'skill-tabs eco-tabs' }, Object.entries(TYPES).map(([k, pair]) => {
    const count = k === 'all' ? list.length : list.filter(n => n.type === k).length;
    const b = h('button', { class: 'skill-tab' + (k === filter ? ' is-active' : ''), type: 'button', 'data-type': k }, (lang === 'en' ? pair[1] : pair[0]) + ' (' + count + ')');
    b.addEventListener('click', () => { filter = k; render(); });
    tabBtns.push(b);
    return b;
  }));

  render();
  main.replaceChildren(hero, h('section', { class: 'home-section container' }, tabs, listHost));
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });
