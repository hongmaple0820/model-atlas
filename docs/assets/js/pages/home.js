import { h, icon } from '../core/dom.js';
import { t, L, tx } from '../core/i18n.js';
import { url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, getEcosystem, waitForData } from '../data/catalog.js';
import { workStats } from '../data/catalog-core.js';
import { workGrid, sectionHead, rail, creatorChip, emptyState } from '../components/cards.js';
import { revealAll, animateCount } from '../core/motion.js';
import { initBoot, bootPhase } from '../features/boot.js';
import { getRecent, getFavorites } from '../features/favorites.js';
import { recommendWorks, topInterests } from '../features/taste.js';

function heroSection(catalog) {
  const stats = workStats(catalog.works);
  const searchInput = h('input', { id: 'homeSearch', type: 'search', placeholder: t('searchPlaceholder'), 'aria-label': t('search'), autocomplete: 'off' });
  const form = h('form', { class: 'hero-search', role: 'search' },
    icon('search', 20), searchInput,
    h('button', { class: 'btn btn-primary', type: 'submit' }, t('searchButton'))
  );
  form.addEventListener('submit', e => { e.preventDefault(); const q = searchInput.value.trim(); location.href = url('works.html' + (q ? '?q=' + encodeURIComponent(q) : '')); });
  const quick = h('div', { class: 'hero-quick', 'aria-label': t('quickLabel') },
    h('span', { class: 'hero-quick-label' }, t('quickLabel')),
    h('a', { class: 'pill', href: url('works.html?mode=hosted-static') }, icon('play', 14), t('quickPlayable')),
    h('a', { class: 'pill', href: url('works.html?mode=video') }, icon('video', 14), t('quickVideos')),
    h('a', { class: 'pill', href: url('works.html?prompt=original') }, icon('quote', 14), t('quickPrompts')),
    h('a', { class: 'pill', href: url('models.html') }, icon('sparkles', 14), t('models')),
    h('button', { class: 'pill pill-action', type: 'button', onclick: goRandom }, icon('shuffle', 14), t('quickRandom'))
  );
  const statItems = [ [stats.works, t('statsWorks')], [stats.playable, t('statsPlayable')], [stats.originalPrompts, t('statsPrompts')], [stats.creators, t('statsCreators')] ];
  const ddNodes = [];
  const ledger = h('aside', { class: 'hero-ledger', 'aria-label': t('statsWorks') },
    h('div', { class: 'ledger-head' }, h('span', { class: 'ledger-mark' }, 'MODELATLAS / INDEX'), h('span', {}, 'EDITION 5 · 2026')),
    h('dl', { class: 'ledger-stats' }, statItems.map(([n, label]) => {
      const dd = h('dd', { 'data-target-count': String(n) }, String(n).padStart(2, '0'));
      ddNodes.push({ dd, n });
      return h('div', { class: 'ledger-row' }, h('dt', {}, label), dd);
    })),
    h('p', { class: 'ledger-foot' }, t('heroKicker'))
  );
  const section = h('section', { class: 'home-hero' },
    h('div', { class: 'container hero-inner' },
      h('div', { class: 'hero-grid' },
        h('div', { class: 'hero-main' },
          h('h1', { class: 'hero-title' }, h('span', { class: 'hero-title-line' }, t('heroTitle1')), h('em', {}, t('heroTitle2'))),
          h('p', { class: 'hero-lede' }, t('heroLede')),
          form, quick
        ),
        ledger
      )
    )
  );
  requestAnimationFrame(() => { for (const { dd, n } of ddNodes) if (n > 1) animateCount(dd, n); });
  return section;
}

function goRandom() {
  const catalog = getCatalog();
  if (!catalog.works.length) return;
  const pick = catalog.works[Math.floor(Math.random() * catalog.works.length)];
  location.href = workUrl(pick.id);
}

function railSection({ eyebrow, title, copy, works, action, extra }) {
  if (!works || !works.length) return null;
  return h('section', { class: 'home-section container' },
    sectionHead({ eyebrow, title, copy, action }),
    extra || null,
    rail(works)
  );
}

function ecosystemPreviewSection(products) {
  const picks = (products || []).filter(p => p.highlight).slice(0, 4);
  if (!picks.length) return null;
  return h('section', { class: 'home-section container' },
    sectionHead({
      title: tx('鸿枫生态产品推荐', 'Hongmaple Ecosystem'),
      copy: tx('同系列开源工作流、认知记忆 OS、桌面插件包与可玩 AI 游戏盒子。', 'Sister workflows, cognitive memory OS, desktop plugins and playable AI apps.'),
      action: h('a', { class: 'text-link', href: url('ecosystem.html') }, tx('全部生态与资源', 'All Ecosystem & Resources'), icon('arrow-right', 15))
    }),
    h('div', { class: 'eco-home-grid' }, picks.map(p =>
      h('a', { class: 'eco-mini-card', href: p.url, target: '_blank', rel: 'noopener noreferrer', 'data-reveal': '' },
        h('span', { class: 'chip chip-mode' }, p.badge),
        h('strong', {}, L(p, 'name')),
        h('p', {}, L(p, 'summary')),
        h('span', { class: 'eco-mini-go' }, tx('直达体验 ↗', 'Open ↗'))
      )
    ))
  );
}

async function main() {
  mountShell({ page: 'home' });
  const boot = initBoot();
  bootPhase(1);
  await waitForData();
  bootPhase(2);
  const catalog = getCatalog();
  const eco = getEcosystem();
  const main = document.getElementById('main');
  const works = catalog.works;
  const recent = getRecent();

  // Prefer editorial picks that have real covers for maximum first-screen visual impact
  const editorial = works
    .filter(w => w.editorialPick)
    .sort((a, b) => Number(!!(b.demo && b.demo.coverImage)) - Number(!!(a.demo && a.demo.coverImage)))
    .slice(0, 6);
  const fallbackPicks = editorial.length ? editorial : works.slice(0, 6);
  const playable = works.filter(w => w.demo && w.demo.mode === 'hosted-static');
  const videos = works.filter(w => w.demo && (w.demo.mode === 'video' || w.demo.mode === 'image-gallery'));
  const promptWorks = works.filter(w => w.hasAnyPrompt).slice(0, 8);
  const authorsWithWorks = catalog.authors.map(a => ({ author: a, count: works.filter(w => w.authorId === a.id).length })).filter(x => x.count > 0);

  const nodes = [];
  nodes.push(heroSection(catalog));

  if (!works.length) {
    nodes.push(h('section', { class: 'container home-section' }, emptyState({ title: t('emptyTitle'), body: t('emptyBody'), action: h('a', { class: 'btn btn-primary', href: url('submit.html') }, t('emptyAction')) })));
  }

  const recs = recommendWorks(works, { excludeIds: getFavorites().slice(0, 4), limit: 6 });
  if (recs.length >= 2) {
    const interests = topInterests();
    const interestBar = interests.length
      ? h('div', { class: 'taste-chips' }, interests.map(it => h('a', { class: 'taste-chip', href: url('works.html?' + (it.kind === 'model' ? 'model=' : 'q=') + encodeURIComponent(it.label)) }, it.label)))
      : null;
    nodes.push(railSection({
      eyebrow: 'FOR YOU',
      title: t('forYouTitle'),
      copy: t('forYouCopy'),
      works: recs,
      extra: interestBar,
      action: h('a', { class: 'text-link', href: url('works.html?sort=recommended') }, t('viewAll'), icon('arrow-right', 15))
    }));
  }

  if (fallbackPicks.length) {
    nodes.push(h('section', { class: 'home-section container' },
      sectionHead({ eyebrow: t('editorialEyebrow'), title: t('editorialTitle'), copy: t('editorialCopy'), action: h('a', { class: 'text-link', href: url('works.html') }, t('viewAll'), icon('arrow-right', 15)) }),
      workGrid(fallbackPicks, { eager: true })
    ));
  }

  nodes.push(railSection({ eyebrow: t('playableEyebrow'), title: t('playableTitle'), copy: t('playableCopy'), works: playable, action: h('a', { class: 'text-link', href: url('works.html?mode=hosted-static') }, t('viewAll'), icon('arrow-right', 15)) }));

  for (const collection of catalog.collections) {
    const colWorks = collection.workIds.map(id => works.find(w => w.id === id)).filter(Boolean);
    nodes.push(railSection({ eyebrow: tx('编辑合集', 'CURATED COLLECTION'), title: L(collection, 'title'), copy: L(collection, 'description'), works: colWorks }));
  }

  nodes.push(railSection({ eyebrow: t('videosEyebrow'), title: t('videosTitle'), copy: t('videosCopy'), works: videos, action: h('a', { class: 'text-link', href: url('works.html?mode=video') }, t('viewAll'), icon('arrow-right', 15)) }));
  nodes.push(railSection({ eyebrow: t('promptsEyebrow'), title: t('promptsTitle'), copy: t('promptsCopy'), works: promptWorks, action: h('a', { class: 'text-link', href: url('works.html?prompt=original') }, t('viewAll'), icon('arrow-right', 15)) }));

  const modelCounts = new Map();
  for (const w of works) for (const m of w.models || []) modelCounts.set(m, (modelCounts.get(m) || 0) + 1);
  const topModels = Array.from(modelCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 14);
  if (topModels.length) {
    nodes.push(h('section', { class: 'home-section container' },
      sectionHead({ eyebrow: t('modelsRailEyebrow'), title: t('modelsRailTitle'), copy: t('modelsRailCopy'), action: h('a', { class: 'text-link', href: url('models.html') }, t('modelsShowdownTitle'), icon('arrow-right', 15)) }),
      h('div', { class: 'model-rail', 'data-reveal': '' }, topModels.map(([name, count]) => h('a', { class: 'model-pill', href: url('works.html?model=' + encodeURIComponent(name)) }, icon('sparkles', 14), h('span', {}, name), h('b', {}, String(count))))),
    ));
  }

  const ecoSec = ecosystemPreviewSection(eco.products);
  if (ecoSec) nodes.push(ecoSec);

  if (recent.length) {
    const recentWorks = recent.map(r => works.find(w => w.id === r.id)).filter(Boolean).slice(0, 6);
    if (recentWorks.length) nodes.push(railSection({ eyebrow: t('box'), title: t('boxRecent'), works: recentWorks }));
  }

  if (authorsWithWorks.length) {
    nodes.push(h('section', { class: 'home-section container' },
      sectionHead({ eyebrow: t('creatorsEyebrow'), title: t('creatorsTitle'), action: h('a', { class: 'text-link', href: url('creators.html') }, t('viewAll'), icon('arrow-right', 15)) }),
      h('div', { class: 'creator-rail' }, authorsWithWorks.slice(0, 8).map(x => creatorChip(x.author, x.count)))
    ));
  }

  nodes.push(h('section', { class: 'container home-section' },
    h('div', { class: 'cta-banner', 'data-reveal': '' },
      h('div', null, h('p', { class: 'eyebrow' }, t('submitEyebrow')), h('h2', {}, t('submitTitle')), h('p', {}, t('submitCopy'))),
      h('div', { class: 'cta-actions' },
        h('a', { class: 'btn btn-primary btn-lg', href: url('submit.html') }, t('submitCta'), icon('arrow-right', 17)),
        h('a', { class: 'btn btn-ghost btn-lg', href: url('agents.html') }, icon('cpu', 17), t('agents')),
        h('a', { class: 'btn btn-ghost btn-lg', href: url('about.html') }, icon('info', 17), t('about'))
      )
    )
  ));

  main.replaceChildren(...nodes);
  revealAll(main);
  bootPhase(3);
  requestAnimationFrame(() => boot.finish());
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')), h('button', { class: 'btn btn-primary', onclick: () => location.reload() }, t('retry')))); });
