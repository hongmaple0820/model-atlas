import { h, icon, cx, copyText } from '../core/dom.js';
import { t, L, labelOf } from '../core/i18n.js';
import { BASE, workUrl } from '../core/base.js';
import { resolveExperience } from '../data/media.js';
import { highlightMatches } from '../data/search.js';
import { isFavorite, toggleFavorite } from '../features/favorites.js';
import { recordTaste } from '../features/taste.js';
import { openSharePoster } from '../features/share-card.js';
import { openQuickPeek } from '../features/quick-peek.js';
import { toast } from '../features/toast.js';
import { prefersReducedMotion } from '../core/motion.js';

export function hashHue(text) {
  let hval = 0;
  for (let i = 0; i < String(text).length; i++) hval = (hval * 31 + String(text).charCodeAt(i)) >>> 0;
  return hval % 360;
}

function formatCompactCount(n) {
  const num = Number(n);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 10000) return (num / 10000).toFixed(1).replace(/\.0$/, '') + 'w';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(num);
}

function highlightedNodes(text, query) {
  if (!query) return [text];
  return highlightMatches(text, query).map(seg => seg.hit ? h('mark', { class: 'hl' }, seg.text) : seg.text);
}

// Category-specific geometric architectural blueprint SVG motif (no emoji, pure archival hairline art)
function plateMotif(category) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 180 120');
  svg.setAttribute('class', 'ph-motif');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '0.9');

  const add = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    svg.appendChild(el);
  };

  if (category === 'video' || category === 'audio') {
    for (let i = 0; i < 6; i++) add('line', { x1: 20 + i * 24, y1: 25 + (i % 3) * 14, x2: 20 + i * 24, y2: 95 - (i % 2) * 18 });
    add('circle', { cx: 132, cy: 60, r: 34 });
    add('polygon', { points: '124,46 148,60 124,74' });
  } else if (category === 'code' || category === 'automation') {
    add('rect', { x: 24, y: 20, width: 132, height: 80, rx: 2 });
    add('line', { x1: 24, y1: 38, x2: 156, y2: 38 });
    add('polyline', { points: '52,58 40,68 52,78' });
    add('polyline', { points: '96,58 108,68 96,78' });
    add('line', { x1: 78, y1: 52, x2: 68, y2: 84 });
  } else if (category === '3d') {
    add('polygon', { points: '90,14 146,42 146,84 90,110 34,84 34,42' });
    add('line', { x1: 90, y1: 14, x2: 90, y2: 110 });
    add('line', { x1: 34, y1: 42, x2: 90, y2: 66 });
    add('line', { x1: 146, y1: 42, x2: 90, y2: 66 });
  } else if (category === 'image' || category === 'design') {
    add('circle', { cx: 114, cy: 60, r: 42 });
    add('circle', { cx: 114, cy: 60, r: 24 });
    add('line', { x1: 58, y1: 60, x2: 170, y2: 60 });
    add('line', { x1: 114, y1: 10, x2: 114, y2: 110 });
  } else {
    add('rect', { x: 46, y: 18, width: 88, height: 84 });
    add('line', { x1: 46, y1: 42, x2: 134, y2: 42 });
    add('line', { x1: 46, y1: 66, x2: 134, y2: 66 });
    add('circle', { cx: 134, cy: 18, r: 16 });
  }
  return svg;
}

export function coverNode(work, opts = {}) {
  const demo = work.demo || {};
  const exp = resolveExperience(work, BASE);
  const label = labelOf('MODES', demo.mode) || t('itemBadgeWork');
  const modeIcon = (demo.mode && { 'hosted-static': 'play', 'video': 'video', 'external-site': 'arrow-up-right', 'image-gallery': 'image', 'interactive-embed': 'layers' }[demo.mode]) || 'grid';
  if (exp.cover) {
    const img = h('img', { class: 'work-cover-img', src: exp.cover, alt: exp.coverAlt || L(work, 'title'), loading: opts.eager ? 'eager' : 'lazy', decoding: 'async', width: '640', height: '400' });
    const markLoaded = () => img.classList.add('is-loaded');
    img.addEventListener('load', markLoaded, { once: true });
    img.addEventListener('error', () => { const ph = coverPlaceholder(work, label); img.replaceWith(ph); }, { once: true });
    if (img.complete && img.naturalWidth > 0) markLoaded();
    return h('div', { class: 'work-cover has-image' }, img, h('span', { class: 'work-cover-mode' }, icon(modeIcon, 13), label));
  }
  return coverPlaceholder(work, label);
}

function coverPlaceholder(work, label) {
  const PLATES = [ ['#1f2a24', '#3e5c48'], ['#2b211c', '#6b4a36'], ['#241f2e', '#4c3f63'], ['#2a2320', '#8a5a3b'], ['#1d2733', '#37546e'], ['#30201f', '#7a3b33'], ['#232a26', '#556b5e'], ['#2b2620', '#7c6a4c'], ['#1e2436', '#3e4e7a'], ['#33201c', '#7c4a33'] ];
  const n = hashHue(work.id);
  const plate = PLATES[n % PLATES.length];
  const indexNo = String((n % 900) + 100);
  const title = L(work, 'title');
  const glyph = Array.from(title.trim())[0] || 'A';
  const modeIcon = (work.demo && { 'hosted-static': 'play', 'video': 'video', 'external-site': 'arrow-up-right', 'image-gallery': 'image', 'interactive-embed': 'layers' }[work.demo.mode]) || 'sparkles';
  return h('div', { class: 'work-cover work-cover-ph', style: { '--plate-a': plate[0], '--plate-b': plate[1] }, 'aria-hidden': 'true' },
    h('div', { class: 'ph-grid' }),
    plateMotif(work.category),
    h('span', { class: 'ph-glyph' }, glyph),
    h('span', { class: 'work-cover-mode' }, icon(modeIcon, 13), label),
    h('span', { class: 'ph-index' }, 'No. ' + indexNo)
  );
}

export function statusBadge(work) {
  const s = work.status || 'needs-review';
  return h('span', { class: 'badge badge-status', dataset: { status: s } }, labelOf('STATUSES', s));
}

export function modeChip(work) {
  if (!work.demo || !work.demo.mode) return null;
  const mode = work.demo.mode;
  return h('span', { class: 'chip chip-mode' }, icon(({ 'hosted-static': 'play', 'video': 'video', 'external-site': 'arrow-up-right', 'image-gallery': 'image', 'interactive-embed': 'layers' }[mode]) || 'grid', 13), labelOf('MODES', mode));
}

export function platformChip(work) {
  const platform = work.demo && work.demo.platform;
  if (!platform) return null;
  return h('span', { class: 'chip chip-plain' }, labelOf('PLATFORMS', platform));
}

export async function shareWork(work) {
  openSharePoster(work);
}

export function peekButton(work) {
  const btn = h('button', { class: 'peek-btn', type: 'button', 'aria-label': t('quickPeek') + ' · ' + L(work, 'title'), title: t('quickPeek') }, icon('eye', 15));
  btn.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); openQuickPeek(work); });
  return btn;
}

export function shareButton(work) {
  const btn = h('button', { class: 'share-btn', type: 'button', 'aria-label': t('sharePoster') + ' · ' + L(work, 'title'), title: t('sharePoster') }, icon('poster', 15));
  btn.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); openSharePoster(work); });
  return btn;
}

export function favoriteButton(work, { large = false } = {}) {
  const on = isFavorite(work.id);
  const btn = h('button', {
    class: cx('fav-btn', large && 'fav-btn-lg', on && 'is-on'),
    type: 'button', 'data-fav-id': work.id, 'aria-pressed': on ? 'true' : 'false',
    'aria-label': (on ? t('unfavorite') : t('favorite')) + ' · ' + L(work, 'title'),
    title: on ? t('unfavorite') : t('favorite')
  }, icon(on ? 'heart-fill' : 'heart', large ? 20 : 16));
  btn.addEventListener('click', event => {
    event.preventDefault(); event.stopPropagation();
    const added = toggleFavorite(work.id);
    if (added) recordTaste(work, 'favorite');
    btn.classList.toggle('is-on', added); btn.setAttribute('aria-pressed', added ? 'true' : 'false');
    btn.replaceChildren(icon(added ? 'heart-fill' : 'heart', large ? 20 : 16));
    btn.setAttribute('aria-label', (added ? t('unfavorite') : t('favorite')) + ' · ' + L(work, 'title'));
    toast(added ? t('toastFavAdded') : t('toastFavRemoved'));
  });
  return btn;
}

export function promptCopyButton(work) {
  const promptText = (work.originalPrompt && work.originalPrompt.text) || work.prompt || '';
  if (!promptText) return null;
  const btn = h('button', {
    class: 'signal-btn signal-prompt',
    type: 'button',
    title: t('copyPromptQuick'),
    'aria-label': t('copyPromptQuick') + ' · ' + L(work, 'title')
  }, icon('copy', 11), t('copyPromptQuick'));
  btn.addEventListener('click', async event => {
    event.preventDefault();
    event.stopPropagation();
    recordTaste(work, 'copyPrompt');
    const ok = await copyText(promptText);
    toast(ok ? t('copied') : t('copyFailed'));
  });
  return btn;
}

export function workCard(work, { eager = false, compact = false, query = '' } = {}) {
  const title = L(work, 'title');
  const summary = L(work, 'summary');
  const author = work.author;
  const href = workUrl(work.id);
  const statCount = work.stats && (work.stats.views ? formatCompactCount(work.stats.views) + ' ' + t('statsViews') : work.stats.likes ? formatCompactCount(work.stats.likes) + ' ' + t('statsLikes') : '');
  const copyPromptBtn = promptCopyButton(work);

  const body = h('div', { class: 'work-card-body' },
    h('div', { class: 'work-card-meta' }, modeChip(work), platformChip(work), statusBadge(work), ...(work.models || []).slice(0, 1).map(m => h('span', { class: 'chip chip-model' }, m))),
    h('h3', { class: 'work-card-title' }, ...highlightedNodes(title, query)),
    summary ? h('p', { class: 'work-card-summary' }, ...highlightedNodes(summary, query)) : null,
    h('div', { class: 'work-card-foot' },
      author ? h('span', { class: 'work-author' }, icon('user', 12), L(author, 'name')) : null,
      h('span', { class: 'work-signals' },
        statCount ? h('span', { class: 'signal signal-stat', title: t('statsNote') }, statCount) : null,
        copyPromptBtn,
        work.hasSource ? h('span', { class: 'signal', title: t('hasSource') }, icon('code', 11), 'Code') : null,
        work.editorialPick ? h('span', { class: 'signal signal-pick', title: t('editorialEyebrow') }, icon('star', 11), 'Pick') : null
      )
    )
  );
  const main = h('a', { class: 'work-card-main', href, 'aria-label': title, onclick: () => recordTaste(work, 'click') }, coverNode(work, { eager }), body);
  return h('article', { class: cx('work-card', compact && 'is-compact'), 'data-reveal': '', 'data-work-id': work.id },
    main,
    peekButton(work),
    shareButton(work),
    favoriteButton(work)
  );
}

// Compact archival ledger row for "Index List" view in Works Library
export function workRow(work, { query = '' } = {}) {
  const title = L(work, 'title');
  const summary = L(work, 'summary');
  const author = work.author;
  const href = workUrl(work.id);
  const indexNo = String((hashHue(work.id) % 900) + 100);
  const statCount = work.stats && (work.stats.views ? formatCompactCount(work.stats.views) : work.stats.likes ? '♥ ' + formatCompactCount(work.stats.likes) : '');
  const promptText = (work.originalPrompt && work.originalPrompt.text) || work.prompt || '';

  return h('article', { class: 'work-row', 'data-work-id': work.id },
    h('span', { class: 'work-row-no' }, 'No.' + indexNo),
    h('a', { class: 'work-row-main', href, onclick: () => recordTaste(work, 'click') },
      h('strong', { class: 'work-row-title' }, ...highlightedNodes(title, query)),
      summary ? h('span', { class: 'work-row-summary' }, ...highlightedNodes(summary, query)) : null
    ),
    h('div', { class: 'work-row-meta' },
      modeChip(work),
      ...(work.models || []).slice(0, 1).map(m => h('span', { class: 'chip chip-model' }, m)),
      author ? h('span', { class: 'work-row-author' }, L(author, 'name')) : null,
      statCount ? h('span', { class: 'work-row-stat' }, statCount) : null
    ),
    h('div', { class: 'work-row-actions' },
      promptText ? h('button', { class: 'icon-btn', type: 'button', title: t('copyPromptQuick'), 'aria-label': t('copyPromptQuick'), onclick: async () => { recordTaste(work, 'copyPrompt'); const ok = await copyText(promptText); toast(ok ? t('copied') : t('copyFailed')); } }, icon('copy', 15)) : null,
      h('button', { class: 'icon-btn', type: 'button', title: t('quickPeek'), 'aria-label': t('quickPeek'), onclick: () => openQuickPeek(work) }, icon('eye', 16)),
      h('button', { class: 'icon-btn', type: 'button', title: t('sharePoster'), 'aria-label': t('sharePoster'), onclick: () => openSharePoster(work) }, icon('poster', 16)),
      favoriteButton(work, { large: false })
    )
  );
}

export function workGrid(works, opts = {}) {
  return h('div', { class: 'work-grid' }, works.map(w => workCard(w, opts)));
}

export function sectionHead({ eyebrow, title, copy, action, level = 2 }) {
  return h('div', { class: 'section-head', 'data-reveal': '' },
    h('div', { class: 'section-head-main' },
      eyebrow ? h('p', { class: 'eyebrow' }, eyebrow) : null,
      title ? h('h' + level, { class: 'section-title' }, title) : null,
      copy ? h('p', { class: 'section-copy' }, copy) : null
    ),
    action || null
  );
}

export function emptyState({ iconName = 'sparkles', title, body, action }) {
  return h('div', { class: 'empty-state', 'data-reveal': '' },
    h('div', { class: 'empty-icon' }, icon(iconName, 30)),
    h('h3', {}, title || t('emptyTitle')),
    body ? h('p', {}, body) : null,
    action || null
  );
}

export function rail(works, opts = {}) {
  const track = h('div', { class: 'rail', role: 'list' }, works.map(w => h('div', { class: 'rail-item', role: 'listitem' }, workCard(w, { compact: true, ...opts }))));
  const step = dir => Math.max(300, Math.min(track.clientWidth * 0.8, 720)) * dir;
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth';
  const prev = h('button', { class: 'rail-arrow rail-prev', type: 'button', 'aria-label': t('railPrev'), title: t('railPrev'), onclick: () => track.scrollBy({ left: -step(1), behavior }) }, icon('arrow-left', 18));
  const next = h('button', { class: 'rail-arrow rail-next', type: 'button', 'aria-label': t('railNext'), title: t('railNext'), onclick: () => track.scrollBy({ left: step(1), behavior }) }, icon('arrow-right', 18));
  return h('div', { class: 'rail-wrap' }, track, prev, next);
}

export function skeletonCard() {
  return h('div', { class: 'work-card sk-card', 'aria-hidden': 'true' },
    h('div', { class: 'sk sk-cover' }),
    h('div', { class: 'work-card-body' }, h('div', { class: 'sk sk-line sk-w40' }), h('div', { class: 'sk sk-line sk-w80' }), h('div', { class: 'sk sk-line sk-w60' }), h('div', { class: 'sk sk-line sk-w30' }))
  );
}

export function creatorChip(author, count) {
  if (!author) return null;
  return h('a', { class: 'creator-chip', href: new URL('author.html?id=' + encodeURIComponent(author.id), BASE).href },
    h('span', { class: 'creator-avatar', 'aria-hidden': 'true' }, Array.from(author.name || 'A')[0]),
    h('span', { class: 'creator-chip-body' }, h('strong', {}, L(author, 'name')), h('small', {}, t('worksBy', { n: count ?? 0 }))),
    icon('chevron-right', 15)
  );
}
