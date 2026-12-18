import { h, icon, copyText } from '../core/dom.js';
import { t, tx, getLang, labelOf } from '../core/i18n.js';
import { url } from '../core/base.js';
import { mountShell } from '../core/shell.js';
import { MODES, PLATFORMS, CATEGORIES, SITE } from '../core/constants.js';
import { platformMatches, safeUrl } from '../data/media.js';
import { toast } from '../features/toast.js';

const today = () => new Date().toISOString().slice(0, 10);
const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function field(labelText, input, hint) {
  return h('div', { class: 'field' }, h('label', { for: input.id }, labelText), input, hint ? h('small', { class: 'field-hint' }, hint) : null);
}

function textInput(id, placeholder = '', type = 'text') { return h('input', { id, class: 'input', type, placeholder, autocomplete: 'off' }); }

function selectInput(id, options) {
  const sel = h('select', { id, class: 'select' });
  for (const [value, label] of options) sel.appendChild(h('option', { value }, label));
  return sel;
}

function main() {
  mountShell({ page: 'submit' });
  const main = document.getElementById('main');

  const id = textInput('fId', 'my-work-id');
  const title = textInput('fTitle', 'My AI work');
  const titleZh = textInput('fTitleZh', '我的 AI 作品');
  const summary = h('textarea', { id: 'fSummary', class: 'input', rows: '2', placeholder: 'One or two sentences.' });
  const summaryZh = h('textarea', { id: 'fSummaryZh', class: 'input', rows: '2', placeholder: '一两句话说明这件作品。' });
  const category = selectInput('fCategory', Object.keys(CATEGORIES).map(k => [k, labelOf('CATEGORIES', k)]));
  const tags = textInput('fTags', 'image, photography');
  const mode = selectInput('fMode', Object.keys(MODES).map(k => [k, labelOf('MODES', k)]));
  const platform = selectInput('fPlatform', Object.keys(PLATFORMS).map(k => [k, labelOf('PLATFORMS', k)]));
  const demoUrl = textInput('fDemoUrl', 'https://…', 'url');
  const hostedPath = textInput('fHostedPath', 'demos/image/my-work/');
  const authorName = textInput('fAuthorName', '');
  const authorId = textInput('fAuthorId', 'creator-id');
  const source = textInput('fSource', 'https://…', 'url');
  const license = textInput('fLicense', 'CC BY 4.0 / See upstream terms');
  const originalPost = textInput('fOriginalPost', 'https://…', 'url');
  const sourceCode = textInput('fSourceCode', 'https://github.com/…', 'url');
  const creatorWebsite = textInput('fCreatorWebsite', 'https://…', 'url');
  const originalPrompt = h('textarea', { id: 'fOriginalPrompt', class: 'input', rows: '6', placeholder: 'Paste the creator’s exact wording. Leave empty if unpublished.' });
  const promptLanguage = textInput('fPromptLanguage', 'zh / en');
  const promptAttribution = selectInput('fPromptAttribution', [['source-quoted', t('attrSourceQuoted')], ['creator-supplied', t('attrCreatorSupplied')], ['community-submitted', t('attrCommunity')]]);

  const validationEl = h('div', { class: 'submit-validation', 'aria-live': 'polite' });
  const snippetOut = h('pre', { class: 'submit-output', tabindex: '0' });
  const markdownOut = h('pre', { class: 'submit-output', tabindex: '0' });
  let generated = null;

  const copySnippet = h('button', { class: 'btn btn-primary', type: 'button' }, icon('copy', 16), t('copySnippet'));
  const copyMarkdown = h('button', { class: 'btn btn-ghost', type: 'button' }, icon('copy', 16), t('copyMarkdown'));
  copySnippet.addEventListener('click', async () => { if (!generated) { toast(t('validationFailed')); return; } const ok = await copyText(generated.snippet); toast(ok ? t('snippetCopied') : t('copyFailed')); });
  copyMarkdown.addEventListener('click', async () => { if (!generated) { toast(t('validationFailed')); return; } const ok = await copyText(generated.markdown); toast(ok ? t('markdownCopied') : t('copyFailed')); });

  function validate() {
    const errors = [];
    const v = { id: id.value.trim(), title: title.value.trim(), titleZh: titleZh.value.trim(), summary: summary.value.trim(), summaryZh: summaryZh.value.trim(), category: category.value, tags: tags.value.split(',').map(s => s.trim()).filter(Boolean), mode: mode.value, platform: platform.value, demoUrl: demoUrl.value.trim(), hostedPath: hostedPath.value.trim(), authorName: authorName.value.trim(), authorId: authorId.value.trim(), source: source.value.trim(), license: license.value.trim(), originalPost: originalPost.value.trim(), sourceCode: sourceCode.value.trim(), creatorWebsite: creatorWebsite.value.trim(), originalPrompt: originalPrompt.value, promptLanguage: promptLanguage.value.trim(), promptAttribution: promptAttribution.value };
    if (!v.id || !kebab.test(v.id)) errors.push(t('fieldId') + ': ' + t('invalidId'));
    if (!v.title) errors.push(t('fieldTitle') + ': ' + t('requiredMissing'));
    if (!v.summary) errors.push(t('fieldSummary') + ': ' + t('requiredMissing'));
    if (!v.source || !safeUrl(v.source)) errors.push(t('fieldSource') + ': ' + (v.source ? t('invalidUrl') : t('requiredMissing')));
    for (const [key, value] of [['fieldDemoUrl', v.demoUrl], ['fieldOriginalPost', v.originalPost], ['fieldSourceCode', v.sourceCode], ['fieldCreatorWebsite', v.creatorWebsite]]) { if (value && !safeUrl(value)) errors.push(t(key) + ': ' + t('invalidUrl')); }
    if (v.mode === 'hosted-static') {
      if (!v.hostedPath) errors.push(t('fieldHostedPath') + ': ' + t('hostedRequired'));
      else if (!/^demos\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(v.hostedPath)) errors.push(t('fieldHostedPath') + ': ' + tx('格式应为 demos/<分类>/<slug>/', 'Use demos/<category>/<slug>/'));
      if (!v.demoUrl) { /* hosted path is enough */ }
    }
    if (v.demoUrl && v.platform !== 'custom' && v.platform !== 'other' && safeUrl(v.demoUrl) && !platformMatches(v.platform, v.demoUrl)) errors.push(t('fieldPlatform') + ': ' + t('platformMismatch'));
    if (v.authorId && !kebab.test(v.authorId)) errors.push(t('fieldAuthorId') + ': ' + t('invalidId'));
    if (v.originalPrompt.trim() && !v.promptLanguage) errors.push(t('fieldPromptLanguage') + ': ' + t('requiredMissing'));
    return { errors, v };
  }

  function build(v) {
    const entry = { id: v.id, type: 'work', category: v.category, title: v.title, summary: v.summary };
    if (v.titleZh) entry.titleZh = v.titleZh;
    if (v.summaryZh) entry.summaryZh = v.summaryZh;
    if (v.tags.length) entry.tags = v.tags; else entry.tags = [];
    entry.status = 'needs-review';
    entry.authorId = v.authorId || 'modelatlas-team';
    entry.attribution = { workType: 'curated', submittedBy: v.authorName || 'ModelAtlas contributor', license: v.license || 'See upstream terms' };
    if (v.source) entry.source = v.source;
    entry.version = '1.0.0';
    entry.updatedAt = today();
    entry.changelog = [{ version: '1.0.0', date: today(), note: 'Initial submission draft.' }];
    entry.relations = [];
    const demo = { mode: v.mode, platform: v.platform };
    if (v.mode === 'hosted-static') { demo.hostedPath = v.hostedPath; demo.entryFile = 'index.html'; }
    else if (v.mode === 'external-site' || v.mode === 'video') { if (v.demoUrl) demo.previewUrl = v.demoUrl; }
    else if (v.mode === 'interactive-embed') { if (v.demoUrl) { demo.embedUrl = v.demoUrl; demo.embedAllowed = false; } }
    if (v.mode !== 'image-gallery') entry.demo = demo;
    else entry.demo = demo;
    const links = {};
    if (v.originalPost) links.originalPost = v.originalPost;
    if (v.sourceCode) links.sourceCode = v.sourceCode;
    if (v.creatorWebsite) links.creatorWebsite = v.creatorWebsite;
    if (Object.keys(links).length) entry.links = links;
    if (v.originalPrompt.trim()) entry.originalPrompt = { text: v.originalPrompt, language: v.promptLanguage, attribution: v.promptAttribution, sourceUrl: v.originalPost || v.source };
    const author = v.authorId && v.authorName ? { id: v.authorId, name: v.authorName, bio: '', bioZh: '' } : null;
    return { entry, author };
  }

  function buildMarkdown(v, entry) {
    const lines = ['## ' + v.title, '', v.summary, '', '- ID: ' + v.id, '- Category: ' + v.category, '- Mode: ' + v.mode + ' / ' + v.platform];
    if (v.demoUrl) lines.push('- Experience URL: ' + v.demoUrl);
    if (v.hostedPath) lines.push('- Hosted path: ' + v.hostedPath);
    if (v.authorName) lines.push('- Creator: ' + v.authorName + (v.authorId ? ' (' + v.authorId + ')' : ''));
    lines.push('- Source: ' + v.source);
    if (v.license) lines.push('- License: ' + v.license);
    for (const [label, value] of [[t('fieldOriginalPost'), v.originalPost], [t('fieldSourceCode'), v.sourceCode], [t('fieldCreatorWebsite'), v.creatorWebsite]]) if (value) lines.push('- ' + label + ': ' + value);
    if (v.tags.length) lines.push('- Tags: ' + v.tags.join(', '));
    if (v.originalPrompt.trim()) { lines.push('', '### ' + t('originalPromptTitle') + ' (' + v.promptLanguage + ', ' + v.promptAttribution + ')', '', '```text', v.originalPrompt, '```'); }
    lines.push('', '> Draft generated locally by submit.html. Status: needs-review.');
    return lines.join('\n');
  }

  function generate() {
    const { errors, v } = validate();
    if (errors.length) {
      validationEl.replaceChildren(h('div', { class: 'alert alert-error' }, h('strong', {}, t('validationTitle') + ' — ' + t('validationFailed')), h('ul', null, errors.map(e => h('li', {}, e)))));
      generated = null; snippetOut.textContent = ''; markdownOut.textContent = ''; return;
    }
    const { entry, author } = build(v);
    const snippet = (author ? '// authors (add if new)\n' + JSON.stringify(author, null, 2) + '\n\n' : '') + '// catalog work\n' + JSON.stringify(entry, null, 2);
    generated = { entry, snippet, markdown: buildMarkdown(v, entry) };
    validationEl.replaceChildren(h('div', { class: 'alert alert-ok' }, icon('check', 16), t('validationOk')));
    snippetOut.textContent = snippet; markdownOut.textContent = generated.markdown;
  }

  const form = h('form', { class: 'submit-form', novalidate: '' },
    h('section', { class: 'panel' }, h('h2', { class: 'panel-title' }, t('submitSectionBasics')),
      h('div', { class: 'field-grid' }, field(t('fieldId'), id), field(t('fieldCategory'), category), field(t('fieldTitle'), title), field(t('fieldTitleZh'), titleZh), field(t('fieldSummary'), summary), field(t('fieldSummaryZh'), summaryZh), field(t('fieldTags'), tags))),
    h('section', { class: 'panel' }, h('h2', { class: 'panel-title' }, t('submitSectionExperience')),
      h('div', { class: 'field-grid' }, field(t('fieldMode'), mode), field(t('fieldPlatform'), platform), field(t('fieldDemoUrl'), demoUrl), field(t('fieldHostedPath'), hostedPath, tx('仅 hosted-static 需要。文件放在 docs/demos/<分类>/<slug>/index.html。', 'Only for hosted-static. Put files in docs/demos/<category>/<slug>/index.html.')))),
    h('section', { class: 'panel' }, h('h2', { class: 'panel-title' }, t('submitSectionAttribution')),
      h('div', { class: 'field-grid' }, field(t('fieldAuthorName'), authorName), field(t('fieldAuthorId'), authorId), field(t('fieldSource'), source), field(t('fieldLicense'), license), field(t('fieldOriginalPost'), originalPost), field(t('fieldSourceCode'), sourceCode), field(t('fieldCreatorWebsite'), creatorWebsite))),
    h('section', { class: 'panel' }, h('h2', { class: 'panel-title' }, t('submitSectionPrompt')),
      h('div', { class: 'field-grid' }, field(t('fieldPromptLanguage'), promptLanguage), field(t('fieldPromptAttribution'), promptAttribution)),
      field(t('fieldOriginalPrompt'), originalPrompt)),
    h('div', { class: 'submit-actions' }, h('button', { class: 'btn btn-primary btn-lg', type: 'submit' }, icon('sparkles', 17), t('generateEntry')), h('a', { class: 'btn btn-ghost btn-lg', href: SITE.issues + '?template=' + SITE.issueTemplate, target: '_blank', rel: 'noopener noreferrer' }, icon('github', 17), t('openIssue'))),
    validationEl,
    h('section', { class: 'panel submit-result' }, h('h2', { class: 'panel-title' }, t('outputTitle')), h('p', { class: 'panel-copy' }, t('issueHint')), h('div', { class: 'panel-actions' }, copySnippet, copyMarkdown), h('h3', { class: 'side-subtitle' }, 'catalog.js'), snippetOut, h('h3', { class: 'side-subtitle' }, 'Markdown'), markdownOut)
  );
  form.addEventListener('submit', e => { e.preventDefault(); generate(); validationEl.scrollIntoView({ block: 'nearest' }); });

  const hero = h('section', { class: 'page-hero container' }, h('p', { class: 'eyebrow' }, 'SUBMIT / LOCAL DRAFT'), h('h1', { class: 'page-title' }, t('submitTitle')), h('p', { class: 'page-lede' }, t('submitLede')));
  const rules = h('section', { class: 'container' }, h('div', { class: 'note-banner' }, h('strong', {}, t('submitRulesTitle')), h('p', {}, t('submitRules')), h('p', { class: 'footnote' }, tx('需要更完整的字段？参考 ', 'Need the full field reference? See ') + 'docs/SHOWCASE_SCHEMA.md' + tx(' 与 ', ' and ') + 'docs/templates/DEMO-TEMPLATE.md。')));
  main.replaceChildren(hero, h('div', { class: 'container submit-layout' }, form), rules);
}

main();
