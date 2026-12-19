// Quick-Peek Archival Drawer: inspect any work (cover, experience CTA, verbatim prompt,
// token count, models, stats & share poster) without losing scroll position in the catalog.
import { h, icon, copyText } from '../core/dom.js';
import { t, L, labelOf, tx } from '../core/i18n.js';
import { BASE, url, workUrl } from '../core/base.js';
import { resolveExperience } from '../data/media.js';
import { toast } from './toast.js';
import { recordVisit } from './favorites.js';
import { recordTaste } from './taste.js';
import { openSharePoster } from './share-card.js';

export function estimatePromptMetrics(text) {
  const s = String(text || '');
  const chars = s.length;
  const lines = s ? s.split(/\r?\n/).length : 0;
  // Heuristic token estimate: CJK ~ 1.35 chars/token, Latin ~ 4 chars/token
  const cjk = (s.match(/[\u3400-\u9fff\uf900-\ufaff]/g) || []).length;
  const other = chars - cjk;
  const tokens = Math.max(1, Math.round(cjk * 0.85 + other / 3.8));
  return { chars, lines, tokens };
}

export const PROMPT_LAUNCH_TARGETS = [
  { id: 'chatgpt', name: 'ChatGPT', url: 'https://chatgpt.com/' },
  { id: 'claude', name: 'Claude', url: 'https://claude.ai/new' },
  { id: 'gemini', name: 'Gemini', url: 'https://gemini.google.com/' },
  { id: 'deepseek', name: 'DeepSeek', url: 'https://chat.deepseek.com/' }
];

let drawer = null;
let bodyHost = null;

function ensureDrawer() {
  if (drawer) return drawer;
  bodyHost = h('div', { class: 'peek-body' });
  drawer = h('dialog', { class: 'peek-drawer', 'aria-label': t('quickPeek') },
    h('div', { class: 'peek-panel' },
      h('div', { class: 'peek-top' },
        h('span', { class: 'peek-kicker' }, 'QUICK PEEK · EDITION 4'),
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('close'), onclick: () => drawer.close() }, icon('x', 19))
      ),
      bodyHost
    )
  );
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
  document.body.appendChild(drawer);
  return drawer;
}

export function openQuickPeek(work) {
  if (!work) return;
  recordVisit(work.id);
  recordTaste(work, 'peek');
  const dlg = ensureDrawer();
  const exp = resolveExperience(work, BASE);
  const title = L(work, 'title');
  const summary = L(work, 'summary');
  const author = work.author;
  const promptText = (work.originalPrompt && work.originalPrompt.text) || work.prompt || '';

  let primaryBtn = null;
  if (exp.kind === 'hosted' || ((exp.kind === 'video' || exp.kind === 'embed') && exp.embeddable)) {
    primaryBtn = h('a', { class: 'btn btn-primary', href: url('play.html?id=' + encodeURIComponent(work.id)), onclick: () => recordTaste(work, 'play') }, icon('play', 16), exp.kind === 'hosted' ? t('playHosted') : t('viewVideo'));
  } else if (exp.launchUrl) {
    primaryBtn = h('a', { class: 'btn btn-primary', href: exp.launchUrl, target: '_blank', rel: 'noopener noreferrer', onclick: () => recordTaste(work, 'play') }, icon('arrow-up-right', 16), t('openExternal'));
  }

  const nodes = [
    h('div', { class: 'peek-badges' },
      work.demo && work.demo.mode ? h('span', { class: 'chip chip-mode' }, labelOf('MODES', work.demo.mode)) : null,
      work.demo && work.demo.platform ? h('span', { class: 'chip chip-plain' }, labelOf('PLATFORMS', work.demo.platform)) : null,
      h('span', { class: 'badge badge-status', dataset: { status: work.status || 'needs-review' } }, labelOf('STATUSES', work.status || 'needs-review')),
      ...(work.models || []).slice(0, 3).map(m => h('a', { class: 'chip chip-model', href: url('works.html?model=' + encodeURIComponent(m)) }, m))
    ),
    h('h2', { class: 'peek-title' }, title),
    summary ? h('p', { class: 'peek-summary' }, summary) : null,
    h('div', { class: 'peek-meta' },
      author ? h('a', { class: 'text-link', href: url('author.html?id=' + encodeURIComponent(author.id)) }, icon('user', 13), L(author, 'name')) : null,
      h('span', {}, labelOf('CATEGORIES', work.category)),
      h('span', {}, work.updatedAt || '—'),
      work.stats && typeof work.stats.views === 'number' ? h('span', {}, Number(work.stats.views).toLocaleString() + ' ' + t('statsViews')) : null,
      work.stats && typeof work.stats.likes === 'number' ? h('span', {}, Number(work.stats.likes).toLocaleString() + ' ' + t('statsLikes')) : null
    ),
    h('div', { class: 'peek-actions' },
      primaryBtn,
      h('a', { class: 'btn btn-ghost', href: workUrl(work.id) }, icon('arrow-right', 15), t('viewDetail')),
      h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => openSharePoster(work) }, icon('poster', 15), t('sharePoster'))
    )
  ];

  if (exp.cover) {
    nodes.push(h('div', { class: 'peek-cover' }, h('img', { src: exp.cover, alt: title, loading: 'eager', decoding: 'async' })));
  }

  if (promptText) {
    const m = estimatePromptMetrics(promptText);
    const copyBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'button' }, icon('copy', 14), work.hasOriginalPrompt ? t('copyOriginal') : t('copyDerivative'));
    copyBtn.addEventListener('click', async () => {
      recordTaste(work, 'copyPrompt');
      const ok = await copyText(promptText);
      toast(ok ? t('copied') : t('copyFailed'));
    });
    const launchers = PROMPT_LAUNCH_TARGETS.map(target => {
      const b = h('button', { class: 'launch-chip', type: 'button' }, target.name, icon('arrow-up-right', 11));
      b.addEventListener('click', async () => {
        recordTaste(work, 'copyPrompt');
        await copyText(promptText);
        toast(t('launchCopied', { tool: target.name }));
        window.open(target.url, '_blank', 'noopener,noreferrer');
      });
      return b;
    });
    nodes.push(
      h('section', { class: 'peek-prompt' },
        h('div', { class: 'peek-prompt-head' },
          h('strong', {}, work.hasOriginalPrompt ? t('originalPromptTitle') : t('derivativeTitle')),
          h('span', { class: 'prompt-metrics' }, t('promptStats', m))
        ),
        h('pre', { class: 'original-prompt-text', tabindex: '0' }, promptText),
        h('div', { class: 'peek-prompt-bar' }, copyBtn, h('div', { class: 'launch-row' }, launchers))
      )
    );
  } else {
    nodes.push(h('p', { class: 'peek-no-prompt' }, t('promptUnavailable')));
  }

  if (work.evidence) {
    nodes.push(h('p', { class: 'peek-evidence' }, tx('证据说明：', 'Evidence: '), work.evidence));
  }

  bodyHost.replaceChildren(...nodes);
  if (typeof dlg.showModal === 'function') { if (!dlg.open) dlg.showModal(); } else dlg.setAttribute('open', '');
}
