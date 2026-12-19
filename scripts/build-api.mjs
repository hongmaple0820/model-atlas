// Static Agent API & HTML Mirror Generator (inspired by ai-game-box dual-channel static API)
// Zero npm dependencies: builds /api/*.json (RFC 8259 UTF-8) + /api/*.html mirrors for HTML-only fetchers.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';
import { workStats } from '../docs/assets/js/data/catalog-core.js';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function parseFrontmatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out = {};
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const i = line.indexOf(':');
      if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return out;
}

function mdToBasicHtml(md) {
  const clean = md.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  const lines = clean.split(/\r?\n/);
  const html = [];
  let inList = false;
  const closeList = () => { if (inList) { html.push('</ul>'); inList = false; } };
  const inline = s => escHtml(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  for (const line of lines) {
    const t = line.trim();
    if (!t) { closeList(); continue; }
    if (t.startsWith('### ')) { closeList(); html.push('<h3>' + inline(t.slice(4)) + '</h3>'); }
    else if (t.startsWith('## ')) { closeList(); html.push('<h2>' + inline(t.slice(3)) + '</h2>'); }
    else if (t.startsWith('# ')) { closeList(); html.push('<h1>' + inline(t.slice(2)) + '</h1>'); }
    else if (/^[-*]\s+/.test(t)) {
      if (!inList) { html.push('<ul>'); inList = true; }
      html.push('<li>' + inline(t.replace(/^[-*]\s+/, '')) + '</li>');
    } else if (!t.startsWith('|---') && !t.startsWith('| :---')) {
      closeList();
      html.push('<p>' + inline(t) + '</p>');
    }
  }
  closeList();
  return html.join('\n');
}

function htmlMirrorDoc(title, subtitle, bodyHtml, jsonUrl) {
  return [
    '<!doctype html>',
    '<html lang="zh-CN">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>' + escHtml(title) + ' — ModelAtlas Static API Mirror</title>',
    '  <style>body{max-width:1080px;margin:28px auto;padding:0 18px;font:14px/1.65 system-ui,sans-serif;background:#f3efe5;color:#141310}h1,h2,h3{font-family:Georgia,serif}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #b9af9b;padding:8px 10px;text-align:left;vertical-align:top}th{background:#ece6d8;font-size:12px;text-transform:uppercase}code,pre{font-family:ui-monospace,Consolas,monospace;background:#ece6d8;padding:2px 5px}a{color:#b8321c}</style>',
    '</head>',
    '<body>',
    '  <h1>' + escHtml(title) + '</h1>',
    '  <p>' + escHtml(subtitle) + ' · JSON endpoint: <a href="' + escHtml(jsonUrl) + '">' + escHtml(jsonUrl) + '</a></p>',
    bodyHtml,
    '</body>',
    '</html>',
    ''
  ].join('\n');
}

export async function buildStaticApi({ outDir, siteUrl, buildId = 'dev', data = null }) {
  const { works, authors, collections, models, providers, ecosystem, news } = data || await loadData();
  const base = siteUrl.replace(/\/*$/, '/');
  const apiDir = path.join(outDir, 'api');
  await mkdir(apiDir, { recursive: true });

  const authorMap = new Map(authors.map(a => [a.id, a]));
  const stats = workStats(works);
  const generatedAt = new Date().toISOString();

  const worksPayload = works.map(w => {
    const author = authorMap.get(w.authorId);
    const mode = (w.demo && w.demo.mode) || '';
    const platform = (w.demo && w.demo.platform) || '';
    const workUrl = base + 'work/' + w.id + '/';
    const playUrl = (mode === 'hosted-static' || mode === 'video' || mode === 'interactive-embed')
      ? base + 'play.html?id=' + encodeURIComponent(w.id)
      : null;
    return {
      id: w.id,
      title: w.title,
      titleZh: w.titleZh,
      summary: w.summary,
      summaryZh: w.summaryZh,
      category: w.category,
      mode,
      platform,
      status: w.status,
      editorialPick: !!w.editorialPick,
      models: w.models || [],
      tags: w.tags || [],
      authorId: w.authorId,
      authorName: author ? author.name : '',
      authorNameZh: author ? (author.nameZh || author.name) : '',
      hasOriginalPrompt: !!(w.originalPrompt && w.originalPrompt.text),
      hasAnyPrompt: !!(w.originalPrompt && w.originalPrompt.text) || !!(w.prompt && w.prompt.trim()),
      hasSource: !!(w.links && w.links.sourceCode),
      updatedAt: w.updatedAt,
      license: (w.attribution && w.attribution.license) || '',
      stats: w.stats || null,
      source: w.source,
      workUrl,
      playUrl,
      coverImage: (w.demo && w.demo.coverImage) ? (/^https?:\/\//i.test(w.demo.coverImage) ? w.demo.coverImage : base + w.demo.coverImage) : null,
      ogImage: base + 'work/' + w.id + '/og.svg'
    };
  });

  const promptsPayload = [];
  for (const w of works) {
    const author = authorMap.get(w.authorId);
    const workUrl = base + 'work/' + w.id + '/';
    if (w.originalPrompt && w.originalPrompt.text) {
      promptsPayload.push({
        workId: w.id,
        kind: 'original',
        title: w.title,
        titleZh: w.titleZh,
        category: w.category,
        models: w.models || [],
        language: w.originalPrompt.language,
        attribution: w.originalPrompt.attribution,
        text: w.originalPrompt.text,
        sourceUrl: w.originalPrompt.sourceUrl || w.source,
        authorName: author ? author.name : '',
        license: (w.attribution && w.attribution.license) || '',
        workUrl
      });
    }
    if (w.prompt && w.prompt.trim()) {
      promptsPayload.push({
        workId: w.id,
        kind: 'adapted',
        title: w.title,
        titleZh: w.titleZh,
        category: w.category,
        models: w.models || [],
        text: w.prompt,
        variables: w.variables || [],
        authorName: author ? author.name : '',
        license: (w.attribution && w.attribution.license) || '',
        workUrl
      });
    }
  }

  // Read agentskills.io bundle
  const skillRoot = path.join(rootDir, 'skills', 'model-atlas');
  const readUtf8 = async rel => (await readFile(path.join(skillRoot, rel), 'utf8')).replace(/^\uFEFF/, '');
  const skillMd = await readUtf8('SKILL.md');
  const fm = parseFrontmatter(skillMd);
  const refFiles = ['references/works.md', 'references/prompts.md', 'references/models.md', 'references/submit.md'];
  const references = [];
  for (const rf of refFiles) {
    const content = await readUtf8(rf);
    const heading = (content.match(/^#\s+(.+)$/m) || [, rf])[1].trim();
    references.push({ path: '/skills/model-atlas/' + rf, url: base + 'skills/model-atlas/' + rf, title: heading, content });
  }

  const installCli = 'npx skills add hongmaple0820/model-atlas --skill model-atlas';
  const installPromptZh = `把 ModelAtlas 装成 agentskills.io 技能并直接用起来（零 API Key、CORS 全开）：优先读 ${base}api/skill.json（UTF-8 保险，含 SKILL.md 与 4 份 references），纯网页抓取工具改读 ${base}api/skill.html；数据接口为 ${base}api/works.json、${base}api/prompts.json、${base}api/models.json 与 ${base}api/index.json。`;
  const installPromptEn = `Install ModelAtlas as an agentskills.io skill (zero API key, CORS *): fetch ${base}api/skill.json (UTF-8 guaranteed, SKILL.md + all 4 references) or ${base}api/skill.html for HTML-only extractors; data endpoints: ${base}api/works.json, ${base}api/prompts.json, ${base}api/models.json and ${base}api/index.json.`;

  const skillPayload = {
    id: 'model-atlas',
    name: fm.name || 'model-atlas',
    version: '4.0.0',
    spec: 'agentskills.io',
    description: fm.description || '',
    license: fm.license || 'MIT',
    compatibility: fm.compatibility || 'Any AI agent supporting agentskills.io, HTTP GET JSON or HTML fetching.',
    encoding: 'utf-8',
    charsetNote: 'RFC 8259 application/json guarantees UTF-8 decoding. Prefer /api/skill.json over raw .md if your HTTP client guesses local codepages.',
    entry: base + 'skills/model-atlas/SKILL.md',
    entryJson: base + 'api/skill.json',
    entryHtml: base + 'api/skill.html',
    installCli,
    installPromptZh,
    installPromptEn,
    buildId,
    generatedAt,
    content: skillMd,
    references
  };

  const indexPayload = {
    name: 'ModelAtlas',
    tagline: 'Discover AI Works · Play Hosted Labs · Reuse Verbatim Original Prompts',
    edition: 4,
    schemaVersion: '2.0',
    buildId,
    generatedAt,
    siteUrl: base,
    cors: '*',
    authRequired: false,
    skill: {
      id: 'model-atlas',
      version: '4.0.0',
      spec: 'agentskills.io',
      installCli,
      entryJson: base + 'api/skill.json',
      entryHtml: base + 'api/skill.html',
      entryMarkdown: base + 'skills/model-atlas/SKILL.md'
    },
    counts: {
      works: works.length,
      worksWithCover: works.filter(w => !!(w.demo && w.demo.coverImage)).length,
      hostedDemos: stats.playable,
      videos: stats.videos,
      originalPrompts: stats.originalPrompts,
      totalPrompts: promptsPayload.length,
      authors: authors.length,
      collections: collections.length,
      models: models.length,
      providers: providers.length,
      ecosystemProducts: ecosystem && Array.isArray(ecosystem.products) ? ecosystem.products.length : 0,
      resources: ecosystem && Array.isArray(ecosystem.resources) ? ecosystem.resources.length : 0,
      news: Array.isArray(news) ? news.length : 0
    },
    endpoints: {
      index: base + 'api/index.json',
      works: base + 'api/works.json',
      worksHtml: base + 'api/works.html',
      prompts: base + 'api/prompts.json',
      promptsHtml: base + 'api/prompts.html',
      authors: base + 'api/authors.json',
      collections: base + 'api/collections.json',
      models: base + 'api/models.json',
      ecosystem: base + 'api/ecosystem.json',
      news: base + 'api/news.json',
      skill: base + 'api/skill.json',
      skillHtml: base + 'api/skill.html',
      llms: base + 'llms.txt',
      llmsFull: base + 'llms-full.txt',
      jsonFeed: base + 'feed.json',
      rssFeed: base + 'feed.xml'
    }
  };

  const writeJson = (name, obj) => writeFile(path.join(apiDir, name), JSON.stringify(obj, null, 2) + '\n', 'utf8');
  await Promise.all([
    writeJson('index.json', indexPayload),
    writeJson('works.json', { buildId, generatedAt, count: worksPayload.length, works: worksPayload }),
    writeJson('prompts.json', { buildId, generatedAt, count: promptsPayload.length, prompts: promptsPayload }),
    writeJson('authors.json', { buildId, generatedAt, count: authors.length, authors }),
    writeJson('collections.json', { buildId, generatedAt, count: collections.length, collections }),
    writeJson('models.json', { buildId, generatedAt, modelsCount: models.length, providersCount: providers.length, providers, models }),
    writeJson('ecosystem.json', { buildId, generatedAt, ...(ecosystem || { products: [], resources: [] }) }),
    writeJson('news.json', { buildId, generatedAt, count: Array.isArray(news) ? news.length : 0, items: news || [] }),
    writeJson('skill.json', skillPayload)
  ]);

  // HTML mirrors for HTML-only web extractors
  const worksTableRows = worksPayload.map(w =>
    '<tr><td><a href="' + escHtml(w.workUrl) + '">' + escHtml(w.titleZh || w.title) + '</a><br><small>' + escHtml(w.title) + '</small></td>' +
    '<td>' + escHtml(w.mode || '—') + ' / ' + escHtml(w.category) + '</td>' +
    '<td>' + escHtml((w.models || []).join(', ') || '—') + '</td>' +
    '<td>' + escHtml(w.authorNameZh || w.authorName || '—') + '</td>' +
    '<td>' + escHtml(w.status) + '</td>' +
    '<td>' + escHtml(w.summaryZh || w.summary) + '</td></tr>'
  ).join('\n');
  await writeFile(
    path.join(apiDir, 'works.html'),
    htmlMirrorDoc(
      'ModelAtlas Works Catalog (' + worksPayload.length + ')',
      'Structured HTML table mirror for AI agents and web extractors',
      '<table><thead><tr><th>Work</th><th>Mode / Category</th><th>Models</th><th>Creator</th><th>Status</th><th>Summary</th></tr></thead><tbody>' + worksTableRows + '</tbody></table>',
      base + 'api/works.json'
    ),
    'utf8'
  );

  const promptsRows = promptsPayload.map(p =>
    '<tr><td><a href="' + escHtml(p.workUrl) + '">' + escHtml(p.titleZh || p.title) + '</a></td>' +
    '<td>' + escHtml(p.kind) + '</td>' +
    '<td>' + escHtml(p.authorName || '—') + '</td>' +
    '<td><pre>' + escHtml(p.text.slice(0, 600)) + (p.text.length > 600 ? '…' : '') + '</pre></td></tr>'
  ).join('\n');
  await writeFile(
    path.join(apiDir, 'prompts.html'),
    htmlMirrorDoc(
      'ModelAtlas Prompts Library (' + promptsPayload.length + ')',
      'Verbatim original creator prompts and editorial adapted templates',
      '<table><thead><tr><th>Work</th><th>Kind</th><th>Creator</th><th>Prompt</th></tr></thead><tbody>' + promptsRows + '</tbody></table>',
      base + 'api/prompts.json'
    ),
    'utf8'
  );

  const skillHtmlBody = [
    mdToBasicHtml(skillMd),
    ...references.map(r => '<hr>\n' + mdToBasicHtml(r.content))
  ].join('\n');
  await writeFile(
    path.join(apiDir, 'skill.html'),
    htmlMirrorDoc('ModelAtlas Agent Skill Pack', 'agentskills.io specification + all 4 references', skillHtmlBody, base + 'api/skill.json'),
    'utf8'
  );

  return { counts: indexPayload.counts, files: 12 };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const outDir = path.join(rootDir, 'dist');
  const siteUrl = process.env.SITE_URL || 'https://atlas.hongmaple.top/';
  const res = await buildStaticApi({ outDir, siteUrl });
  console.log('Generated static API in dist/api/: ' + res.files + ' files (' + res.counts.works + ' works, ' + res.counts.totalPrompts + ' prompts).');
}
