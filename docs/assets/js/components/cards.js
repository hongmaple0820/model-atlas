import { h, icon, cx, copyText } from '../core/dom.js';
import { t, L, labelOf, getLang } from '../core/i18n.js';
import { BASE, workUrl } from '../core/base.js';
import { resolveExperience } from '../data/media.js';
import { isFavorite, toggleFavorite } from '../features/favorites.js';
import { toast } from '../features/toast.js';
import { prefersReducedMotion } from '../core/motion.js';

export function hashHue(text) {
  let hval = 0;
  for (let i = 0; i < String(text).length; i++) hval = (hval * 31 + String(text).charCodeAt(i)) >>> 0;
  return hval % 360;
}

export function coverNode(work, opts = {}) {
  const demo = work.demo || {};
  const exp = resolveExperience(work, BASE);
  const label = labelOf('MODES', demo.mode) || t('itemBadgeWork');
  if (exp.cover) {
    const img = h('img', { class: 'work-cover-img', src: exp.cover, alt: exp.coverAlt || L(work, 'title'), loading: opts.eager ? 'eager' : 'lazy', decoding: 'async', width: '640', height: '400' });
    img.addEventListener('load', () => img.classList.add('is-loaded'), { once: true });
    img.addEventListener('error', () => { const ph = coverPlaceholder(work, label); img.replaceWith(ph); }, { once: true });
    return h('div', { class: 'work-cover has-image' }, img, h('span', { class: 'work-cover-mode' }, icon((demo.mode && { 'hosted-static': 'play', 'video': 'video', 'external-site': 'arrow-up-right', 'image-gallery': 'image', 'interactive-embed': 'layers' }[demo.mode]) || 'grid', 13), label));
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
    h('span', { class: 'ph-glyph' }, glyph),
    h('span', { class: 'ph-mode-icon' }, icon(modeIcon, 86)),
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
  const url = workUrl(work.id); const title = L(work, 'title'); const text = L(work, 'summary');
  if (navigator.share) {
    try { await navigator.share({ title, text, url }); return; }
    catch (error) { if (error && error.name === 'AbortError') return; }
  }
  const ok = await copyText(url);
  toast(ok ? t('shared') : t('copyFailed'));
}

export function shareButton(work) {
  const btn = h('button', { class: 'share-btn', type: 'button', 'aria-label': t('shareWork') + ' · ' + L(work, 'title'), title: t('share') }, icon('share', 16));
  btn.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); shareWork(work); });
  return btn;
}

export function favoriteButton(work, { large = false } = {}) {
  const on = isFavorite(work.id);
  const btn = h('button', {
    class: cx('fav-btn', large && 'fav-btn-lg', on && 'is-on'),
    type: 'button', 'data-fav-id': work.id, 'aria-pressed': on ? 'true' : 'false',
    'aria-label': (on ? t('unfavorite') : t('favorite')) + ' · ' + L(work, 'title'),
    title: on ? t('unfavorite') : t('favorite')
  }, icon(on ? 'heart-fill' : 'heart', large ? 20 : 17));
  btn.addEventListener('click', event => {
    event.preventDefault(); event.stopPropagation();
    const added = toggleFavorite(work.id);
    btn.classList.toggle('is-on', added); btn.setAttribute('aria-pressed', added ? 'true' : 'false');
    btn.replaceChildren(icon(added ? 'heart-fill' : 'heart', large ? 20 : 17));
    btn.setAttribute('aria-label', (added ? t('unfavorite') : t('favorite')) + ' · ' + L(work, 'title'));
    toast(added ? t('toastFavAdded') : t('toastFavRemoved'));
  });
  return btn;
}

export function workCard(work, { eager = false, compact = false } = {}) {
  const title = L(work, 'title');
  const summary = L(work, 'summary');
  const author = work.author;
  const href = workUrl(work.id);
  const body = h('div', { class: 'work-card-body' },
    h('div', { class: 'work-card-meta' }, modeChip(work), platformChip(work), statusBadge(work), ...(work.models || []).slice(0, 1).map(m => h('span', { class: 'chip chip-model' }, m))),
    h('h3', { class: 'work-card-title' }, title),
    summary ? h('p', { class: 'work-card-summary' }, summary) : null,
    h('div', { class: 'work-card-foot' },
      author ? h('span', { class: 'work-author' }, icon('user', 13), L(author, 'name')) : null,
      h('span', { class: 'work-signals' },
        work.hasOriginalPrompt ? h('span', { class: 'signal signal-prompt', title: t('hasOriginalPrompt') }, icon('quote', 12), t('originalPromptEyebrow').length > 0 ? 'Prompt' : 'Prompt') : null,
        work.hasSource ? h('span', { class: 'signal', title: t('hasSource') }, icon('code', 12), 'Source') : null,
        work.editorialPick ? h('span', { class: 'signal signal-pick', title: t('editorialEyebrow') }, icon('star', 12), t('editorialEyebrow')) : null
      )
    )
  );
  const main = h('a', { class: 'work-card-main', href, 'aria-label': title }, coverNode(work, { eager }), body);
  return h('article', { class: cx('work-card', compact && 'is-compact'), 'data-reveal': '' },
    main,
    shareButton(work),
    favoriteButton(work)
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
