import { h, icon, copyText } from '../core/dom.js';
import { t, L, labelOf, tx } from '../core/i18n.js';
import { BASE, url, workUrl } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { relatedWorks } from '../data/catalog-core.js';
import { resolveExperience, safeUrl } from '../data/media.js';
import { workCard, coverNode, modeChip, platformChip, statusBadge, favoriteButton, sectionHead } from '../components/cards.js';
import { recordVisit } from '../features/favorites.js';
import { recordTaste } from '../features/taste.js';
import { openSharePoster } from '../features/share-card.js';
import { estimatePromptMetrics, PROMPT_LAUNCH_TARGETS } from '../features/quick-peek.js';
import { toast } from '../features/toast.js';
import { revealAll } from '../core/motion.js';

function resolveWorkId() {
  const meta = document.querySelector('meta[name="atlas-work-id"]');
  if (meta && meta.content) return meta.content;
  const q = new URLSearchParams(location.search).get('id');
  if (q) return q;
  const m = location.pathname.match(/\/work\/([^\/]+)\/?$/);
  if (m) { try { return decodeURIComponent(m[1]); } catch { return m[1]; } }
  return '';
}

function setMetaDescription(text) { const m = document.querySelector('meta[name="description"]'); if (m) m.setAttribute('content', text || ''); }

function linkHost(link) { try { return new URL(link).hostname.replace(/^www\./, ''); } catch { return ''; } }

function buildCitation(work, author) {
  const title = L(work, 'title');
  const authorName = author ? L(author, 'name') : (work.attribution && work.attribution.submittedBy) || '';
  const source = (work.originalPrompt && work.originalPrompt.sourceUrl) || work.source || '';
  const license = (work.attribution && work.attribution.license) || '';
  return '“' + title + '”' + (authorName ? ' by ' + authorName : '') + (source ? ' — ' + source : '') + (license ? ' (' + license + ')' : '');
}

function notFound(main, catalog) {
  document.title = t('notFoundTitle') + ' — ModelAtlas';
  const random = () => { if (!catalog.works.length) return; const pick = catalog.works[Math.floor(Math.random() * catalog.works.length)]; location.href = workUrl(pick.id); };
  main.replaceChildren(h('section', { class: 'page-hero container not-found' },
    h('p', { class: 'eyebrow' }, '404 / WORK NOT FOUND'),
    h('h1', { class: 'page-title' }, t('notFoundTitle')),
    h('p', { class: 'page-lede' }, t('notFoundBody')),
    h('div', { class: 'hero-quick' }, h('a', { class: 'btn btn-primary', href: url('index.html') }, t('goHome')), h('a', { class: 'btn btn-ghost', href: url('works.html') }, t('works')), h('button', { class: 'btn btn-ghost', type: 'button', onclick: random }, icon('shuffle', 16), t('goRandom')))
  ));
}

function experienceNote(exp) {
  if (exp.kind === 'hosted') return t('experienceHostedNote');
  if (exp.kind === 'external') return t('experienceExternalNote');
  if (exp.kind === 'video') return t('experienceVideoNote');
  if (exp.kind === 'gallery') return t('experienceGalleryNote');
  if (exp.kind === 'embed') return tx('来自外部平台的可嵌入互动内容，点击后载入。', 'Embeddable interactive content from an external platform; loads after a click.');
  return t('noExperience');
}

function primaryCta(work, exp) {
  const onPlay = () => recordTaste(work, 'play');
  if (exp.kind === 'hosted') return h('a', { class: 'btn btn-primary btn-lg', href: url('play.html?id=' + encodeURIComponent(work.id)), onclick: onPlay }, icon('play', 18), t('playHosted'));
  if (exp.kind === 'video' && exp.embeddable) return h('a', { class: 'btn btn-primary btn-lg', href: url('play.html?id=' + encodeURIComponent(work.id)), onclick: onPlay }, icon('play', 18), t('viewVideo'));
  if (exp.kind === 'embed') return h('a', { class: 'btn btn-primary btn-lg', href: url('play.html?id=' + encodeURIComponent(work.id)), onclick: onPlay }, icon('layers', 18), t('viewEmbed'));
  if (exp.kind === 'external' && exp.launchUrl) return h('a', { class: 'btn btn-primary btn-lg', href: exp.launchUrl, target: '_blank', rel: 'noopener noreferrer', onclick: onPlay }, icon('arrow-up-right', 18), t('openExternal'));
  if (exp.kind === 'video' && exp.launchUrl) return h('a', { class: 'btn btn-primary btn-lg', href: exp.launchUrl, target: '_blank', rel: 'noopener noreferrer', onclick: onPlay }, icon('video', 18), t('viewVideo'));
  if (exp.kind === 'gallery') return h('a', { class: 'btn btn-primary btn-lg', href: '#gallery' }, icon('image', 18), t('viewGallery'));
  return null;
}

function sharePosterButton(work) {
  return h('button', { class: 'btn btn-ghost btn-lg', type: 'button', onclick: () => openSharePoster(work) }, icon('poster', 17), t('sharePoster'));
}

function copyLinkButton(work) {
  const btn = h('button', { class: 'btn btn-ghost btn-lg', type: 'button' }, icon('share', 17), t('share'));
  btn.addEventListener('click', async () => { recordTaste(work, 'share'); const ok = await copyText(location.href); toast(ok ? t('linkCopied') : t('copyFailed')); });
  return btn;
}

function externalPromptLaunchers(work, getText) {
  const chips = PROMPT_LAUNCH_TARGETS.map(target => {
    const btn = h('button', { class: 'launch-chip', type: 'button' }, target.name, icon('arrow-up-right', 12));
    btn.addEventListener('click', async () => {
      const txt = getText();
      if (!txt) return;
      recordTaste(work, 'copyPrompt');
      await copyText(txt);
      toast(t('launchCopied', { tool: target.name }));
      window.open(target.url, '_blank', 'noopener,noreferrer');
    });
    return btn;
  });
  return h('div', { class: 'prompt-workbench' },
    h('div', { class: 'workbench-head' }, h('strong', {}, t('launchInTitle')), h('span', {}, t('launchInNote'))),
    h('div', { class: 'launch-row' }, chips)
  );
}

function experiencePanel(work, exp) {
  const cta = primaryCta(work, exp);
  const secondary = [];
  if (exp.kind === 'hosted' && exp.launchUrl) secondary.push(h('a', { class: 'text-link', href: exp.launchUrl, target: '_blank', rel: 'noopener noreferrer' }, t('openNewTab'), icon('arrow-up-right', 14)));
  if (work.links && work.links.originalPost) secondary.push(h('a', { class: 'text-link', href: work.links.originalPost, target: '_blank', rel: 'noopener noreferrer' }, tx('原始发布', 'Original post'), icon('arrow-up-right', 14)));
  return h('section', { class: 'panel exp-panel', 'data-reveal': '' },
    h('div', { class: 'exp-stage' }, coverNode(work, { eager: true }), cta ? h('div', { class: 'exp-stage-cta' }, cta) : null),
    h('div', { class: 'exp-body' }, h('div', null, h('p', { class: 'eyebrow' }, tx('体验入口', 'EXPERIENCE')), h('h2', { class: 'panel-title' }, t('experienceTitle')), h('p', { class: 'panel-copy' }, experienceNote(exp))), secondary.length ? h('div', { class: 'exp-links' }, secondary) : null)
  );
}

function lightbox() {
  const img = h('img', { alt: '' });
  const cap = h('p', { class: 'lightbox-cap' });
  const dlg = h('dialog', { class: 'lightbox' }, h('button', { class: 'icon-btn lightbox-close', type: 'button', 'aria-label': t('close'), onclick: () => dlg.close() }, icon('x', 20)), h('figure', null, img, cap));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.body.appendChild(dlg);
  return { open(src, alt, caption) { img.src = src; img.alt = alt || ''; cap.textContent = caption || alt || ''; dlg.showModal(); } };
}

function galleryPanel(work) {
  const gallery = (work.demo && work.demo.gallery) || [];
  if (!gallery.length) return null;
  const lb = lightbox();
  const items = gallery.map(item => {
    const src = safeUrl(item.src) || new URL(item.src, BASE).href;
    const btn = h('button', { class: 'gallery-item', type: 'button', 'aria-label': t('galleryOpen') + (item.alt ? ': ' + item.alt : '') }, h('img', { src, alt: item.alt || '', loading: 'lazy', decoding: 'async' }));
    btn.addEventListener('click', () => lb.open(src, item.alt, item.caption));
    return btn;
  });
  return h('section', { class: 'panel', id: 'gallery', 'data-reveal': '' }, h('p', { class: 'eyebrow' }, tx('演示图集', 'GALLERY')), h('h2', { class: 'panel-title' }, t('galleryTitle')), h('div', { class: 'gallery-grid' }, items));
}

function originalPromptPanel(work, author) {
  const op = work.originalPrompt;
  if (!op || !op.text) return null;
  const metrics = estimatePromptMetrics(op.text);
  const copyBtn = h('button', { class: 'btn btn-primary', type: 'button' }, icon('copy', 16), t('copyOriginal'));
  copyBtn.addEventListener('click', async () => { recordTaste(work, 'copyPrompt'); const ok = await copyText(op.text); toast(ok ? t('copied') : t('copyFailed')); });
  const citeBtn = h('button', { class: 'btn btn-ghost', type: 'button' }, icon('quote', 16), t('copyCitation'));
  citeBtn.addEventListener('click', async () => { const ok = await copyText(buildCitation(work, author)); toast(ok ? t('citationCopied') : t('copyFailed')); });
  const attrLabel = { 'creator-supplied': t('attrCreatorSupplied'), 'source-quoted': t('attrSourceQuoted'), 'community-submitted': t('attrCommunity') }[op.attribution] || op.attribution || '';
  return h('section', { class: 'panel prompt-panel original-prompt-panel', 'data-reveal': '' },
    h('p', { class: 'eyebrow' }, t('originalPromptEyebrow')),
    h('div', { class: 'panel-title-row' },
      h('h2', { class: 'panel-title' }, t('originalPromptTitle')),
      h('span', { class: 'prompt-metrics' }, t('promptStats', metrics))
    ),
    h('p', { class: 'panel-copy' }, t('originalPromptNote')),
    h('div', { class: 'prompt-meta' }, h('span', {}, t('promptLanguage') + ': ' + (op.language || '—')), h('span', {}, t('promptAttribution') + ': ' + attrLabel)),
    h('pre', { class: 'original-prompt-text', tabindex: '0' }, op.text),
    h('div', { class: 'panel-actions' }, copyBtn, citeBtn, op.sourceUrl ? h('a', { class: 'text-link', href: op.sourceUrl, target: '_blank', rel: 'noopener noreferrer' }, tx('提示词出处', 'Prompt source'), icon('arrow-up-right', 14)) : null),
    externalPromptLaunchers(work, () => op.text)
  );
}

function derivativePromptPanel(work) {
  if (!work.prompt) return null;
  const vars = Array.isArray(work.variables) ? work.variables : [];
  const output = h('textarea', { class: 'prompt-output', rows: '10', readonly: '', 'aria-label': t('derivativeTitle') });
  const metricsEl = h('span', { class: 'prompt-metrics' });
  const inputs = [];
  const update = () => {
    let value = work.prompt;
    for (const v of vars) {
      const input = inputs.find(i => i.dataset.var === v.name);
      const val = (input && input.value) || v.placeholder || '';
      value = value.split('{{' + v.name + '}}').join(val);
    }
    output.value = value;
    metricsEl.textContent = t('promptStats', estimatePromptMetrics(value));
  };
  const fieldNodes = vars.map(v => {
    const id = 'var-' + v.name;
    const input = h('input', { id, class: 'input', 'data-var': v.name, placeholder: v.placeholder || '', value: '' });
    input.addEventListener('input', update);
    inputs.push(input);
    return h('div', { class: 'field' }, h('label', { for: id }, v.label || v.name), input);
  });
  const copyBtn = h('button', { class: 'btn btn-primary', type: 'button' }, icon('copy', 16), t('copyDerivative'));
  copyBtn.addEventListener('click', async () => { recordTaste(work, 'copyPrompt'); const ok = await copyText(output.value); toast(ok ? t('copied') : t('copyFailed')); });
  update();
  return h('section', { class: 'panel derivative-panel', 'data-reveal': '' },
    h('p', { class: 'eyebrow' }, t('derivativeEyebrow')),
    h('div', { class: 'panel-title-row' },
      h('h2', { class: 'panel-title' }, t('derivativeTitle')),
      metricsEl
    ),
    h('p', { class: 'panel-copy' }, t('derivativeNote')),
    vars.length ? h('div', { class: 'field-grid' }, fieldNodes) : null,
    h('label', { class: 'sr-only', for: 'derivativeOutput' }, t('derivativeTitle')),
    (() => { output.id = 'derivativeOutput'; return output; })(),
    h('div', { class: 'panel-actions' }, copyBtn),
    externalPromptLaunchers(work, () => output.value)
  );
}

function linksPanel(work) {
  const links = work.links || {};
  const defs = [
    ['originalPost', tx('原始发布', 'Original post'), 'arrow-up-right'],
    ['creatorProfile', tx('作者主页', 'Creator profile'), 'user'],
    ['creatorWebsite', tx('作者官网', 'Creator site'), 'link'],
    ['website', tx('项目官网', 'Project website'), 'globe'],
    ['sourceCode', tx('项目源码', 'Source code'), 'code'],
    ['documentation', tx('文档', 'Documentation'), 'book'],
    ['externalDemo', tx('外部演示', 'External demo'), 'external'],
    ['video', tx('视频链接', 'Video link'), 'video']
  ];
  const items = [];
  const seen = new Set();
  for (const [key, label, iconName] of defs) { const value = safeUrl(links[key]); if (!value || seen.has(value)) continue; seen.add(value); items.push(h('a', { class: 'link-card', href: value, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'link-card-icon' }, icon(iconName, 17)), h('span', { class: 'link-card-body' }, h('strong', {}, label), h('small', {}, linkHost(value))), icon('arrow-up-right', 14))); }
  const src = safeUrl(work.source);
  if (src && !seen.has(src)) items.push(h('a', { class: 'link-card', href: src, target: '_blank', rel: 'noopener noreferrer' }, h('span', { class: 'link-card-icon' }, icon('link', 17)), h('span', { class: 'link-card-body' }, h('strong', {}, tx('来源', 'Source')), h('small', {}, linkHost(src))), icon('arrow-up-right', 14)));
  if (!items.length) return null;
  return h('section', { class: 'panel links-panel', 'data-reveal': '' }, h('p', { class: 'eyebrow' }, tx('来源与延伸', 'SOURCES & LINKS')), h('h2', { class: 'panel-title' }, t('linksTitle')), h('p', { class: 'panel-copy' }, t('linksCopy')), h('div', { class: 'link-grid' }, items));
}

function creatorPanel(work, author) {
  const body = [];
  if (author) {
    body.push(h('a', { class: 'side-creator', href: url('author.html?id=' + encodeURIComponent(author.id)) }, h('span', { class: 'creator-avatar', 'aria-hidden': 'true' }, Array.from(author.name || 'A')[0]), h('span', {}, h('strong', {}, L(author, 'name')), h('small', {}, t('creatorTitle')))));
    if (L(author, 'bio')) body.push(h('p', { class: 'panel-copy' }, L(author, 'bio')));
    const links = [];
    if (author.website) links.push(h('a', { class: 'text-link', href: author.website, target: '_blank', rel: 'noopener noreferrer' }, t('creatorWebsite'), icon('arrow-up-right', 13)));
    if (author.github) links.push(h('a', { class: 'text-link', href: author.github, target: '_blank', rel: 'noopener noreferrer' }, 'GitHub', icon('arrow-up-right', 13)));
    if (links.length) body.push(h('div', { class: 'side-links' }, links));
  } else {
    body.push(h('p', { class: 'panel-copy' }, tx('创作者与来源信息正在核实。', 'Creator and source details are being reviewed.')));
  }
  const attribution = work.attribution || {};
  const workType = { original: t('workTypeOriginal'), adapted: t('workTypeAdapted'), curated: t('workTypeCurated') }[attribution.workType] || attribution.workType || '—';
  const facts = h('dl', { class: 'fact-list' },
    h('div', null, h('dt', {}, t('workType')), h('dd', {}, workType)),
    h('div', null, h('dt', {}, t('submittedBy')), h('dd', {}, attribution.submittedBy || '—')),
    h('div', null, h('dt', {}, t('license')), h('dd', {}, attribution.license || '—')),
    attribution.upstreamSource ? h('div', null, h('dt', {}, t('upstreamSource')), h('dd', null, h('a', { href: attribution.upstreamSource, target: '_blank', rel: 'noopener noreferrer' }, linkHost(attribution.upstreamSource), ' ↗'))) : null
  );
  const contributors = (work.contributors || []).map(p => h('li', null, h('strong', {}, p.name), p.role ? ' — ' + p.role : '', p.url ? h('a', { href: p.url, target: '_blank', rel: 'noopener noreferrer' }, ' ↗') : null));
  return h('section', { class: 'panel side-panel creator-panel', 'data-reveal': '' }, h('p', { class: 'eyebrow' }, t('creatorEyebrow')), h('h2', { class: 'panel-title' }, t('creatorTitle')), ...body, contributors.length ? h('div', null, h('h3', { class: 'side-subtitle' }, t('contributors')), h('ul', { class: 'contributor-list' }, contributors)) : null, h('h3', { class: 'side-subtitle' }, t('attributionTitle')), facts);
}

function evidencePanel(work) {
  return h('section', { class: 'panel side-panel', 'data-reveal': '' }, h('p', { class: 'eyebrow' }, 'EVIDENCE'), h('h2', { class: 'panel-title' }, t('evidenceTitle')), h('div', { class: 'evidence-row' }, statusBadge(work)), h('p', { class: 'panel-copy' }, t('evidenceCopy')), work.evidence ? h('p', { class: 'panel-copy' }, String(work.evidence)) : null);
}

function statsPanel(work) {
  const s = work.stats; if (!s) return null;
  const labels = { views: t('statsViews'), likes: t('statsLikes'), comments: t('statsComments'), danmaku: t('statsDanmaku') };
  const rows = Object.entries(s).filter(([k, v]) => typeof v === 'number' && labels[k]).map(([k, v]) => h('div', null, h('dt', {}, labels[k]), h('dd', {}, Number(v).toLocaleString())));
  if (!rows.length) return null;
  return h('section', { class: 'panel side-panel', 'data-reveal': '' },
    h('p', { class: 'eyebrow' }, 'STATS'),
    h('h2', { class: 'panel-title' }, t('statsTitle')),
    h('dl', { class: 'fact-list' }, rows,
      h('div', null, h('dt', {}, t('statsSource')), h('dd', null, s.sourceUrl ? h('a', { href: s.sourceUrl, target: '_blank', rel: 'noopener noreferrer' }, s.source + ' ↗') : s.source)),
      h('div', null, h('dt', {}, t('statsFetchedAt')), h('dd', {}, s.fetchedAt))),
    h('p', { class: 'panel-copy', style: 'margin-top:10px;font-size:11.5px' }, t('statsNote'))
  );
}

function versionPanel(work) {
  const history = Array.isArray(work.changelog) ? work.changelog.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))) : [];
  return h('section', { class: 'panel side-panel', 'data-reveal': '' }, h('p', { class: 'eyebrow' }, 'VERSION'), h('h2', { class: 'panel-title' }, t('versionHistory')), h('p', { class: 'panel-copy' }, t('lastUpdated') + ': ' + (work.updatedAt || '—') + ' · v' + (work.version || '—')), history.length ? h('ol', { class: 'version-list' }, history.map(r => h('li', null, h('div', { class: 'version-row' }, h('strong', {}, 'v' + r.version), h('time', {}, r.date || '')), h('p', {}, r.note || '')))) : null);
}

async function main() {
  mountShell({ page: 'works' });
  await waitForData();
  const catalog = getCatalog();
  const main = document.getElementById('main');
  const work = catalog.works.find(w => w.id === resolveWorkId());
  if (!work) { notFound(main, catalog); return; }
  recordVisit(work.id);
  recordTaste(work, 'view');
  document.body.classList.add('has-sticky-cta');
  document.title = L(work, 'title') + ' — ModelAtlas';
  setMetaDescription(L(work, 'summary'));
  const author = work.author;
  const exp = resolveExperience(work, BASE);
  const cta = primaryCta(work, exp);

  const header = h('header', { class: 'work-hero container' },
    h('a', { class: 'text-link back-link', href: url('works.html') }, icon('arrow-left', 15), t('backToWorks')),
    h('div', { class: 'work-hero-badges' }, modeChip(work), platformChip(work), statusBadge(work), work.editorialPick ? h('span', { class: 'badge badge-pick' }, icon('star', 12), t('editorialEyebrow')) : null),
    h('h1', { class: 'work-title' }, L(work, 'title')),
    h('p', { class: 'work-lede' }, L(work, 'summary')),
    h('div', { class: 'work-hero-meta' },
      author ? h('a', { class: 'meta-author', href: url('author.html?id=' + encodeURIComponent(author.id)) }, h('span', { class: 'creator-avatar creator-avatar-sm', 'aria-hidden': 'true' }, Array.from(author.name || 'A')[0]), L(author, 'name')) : null,
      h('span', { class: 'meta-item' }, icon('clock', 14), t('lastUpdated') + ' ' + (work.updatedAt || '—')),
      h('span', { class: 'meta-item' }, icon('grid', 14), labelOf('CATEGORIES', work.category)),
      ...(work.models || []).map(model => h('a', { class: 'tag tag-model', href: url('works.html?model=' + encodeURIComponent(model)) }, icon('sparkles', 11), model)),
      ...(work.tags || []).slice(0, 5).map(tag => h('span', { class: 'tag' }, tag))
    ),
    h('div', { class: 'work-hero-actions' },
      cta,
      favoriteButton(work, { large: true }),
      sharePosterButton(work),
      copyLinkButton(work),
      work.hasOriginalPrompt ? (() => { const b = h('button', { class: 'btn btn-ghost btn-lg', type: 'button' }, icon('quote', 16), t('copyOriginal')); b.addEventListener('click', async () => { recordTaste(work, 'copyPrompt'); const ok = await copyText(work.originalPrompt.text); toast(ok ? t('copied') : t('copyFailed')); }); return b; })() : null
    )
  );

  const related = relatedWorks(catalog.works, work, 3);
  const relatedPanel = related.length ? h('section', { class: 'home-section', 'data-reveal': '' }, sectionHead({ eyebrow: tx('继续逛', 'KEEP EXPLORING'), title: t('relatedTitle') }), h('div', { class: 'work-grid' }, related.map(w => workCard(w)))) : null;

  const mainCol = h('div', { class: 'work-main' },
    experiencePanel(work, exp),
    galleryPanel(work),
    originalPromptPanel(work, author),
    !work.originalPrompt ? h('section', { class: 'panel prompt-panel prompt-empty', 'data-reveal': '' }, h('p', { class: 'eyebrow' }, t('originalPromptEyebrow')), h('h2', { class: 'panel-title' }, t('originalPromptTitle')), h('p', { class: 'panel-copy' }, t('promptUnavailable'))) : null,
    derivativePromptPanel(work),
    linksPanel(work),
    relatedPanel
  );
  const aside = h('aside', { class: 'work-aside' }, creatorPanel(work, author), evidencePanel(work), statsPanel(work), versionPanel(work));
  main.replaceChildren(header, h('div', { class: 'container work-layout' }, mainCol, aside));
  revealAll(main);
}

main().catch(error => { console.error(error); const main = document.getElementById('main'); if (main) main.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')), h('button', { class: 'btn btn-primary', onclick: () => location.reload() }, t('retry')))); });
