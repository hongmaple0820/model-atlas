import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';
import { generateBrandPng } from './lib/png-icon.mjs';
import { buildStaticApi } from './build-api.mjs';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const docsDir = path.join(rootDir, 'docs');
const distDir = path.join(rootDir, 'dist');
const SITE_URL = (process.env.SITE_URL || 'https://atlas.hongmaple.top/').replace(/\/*$/, '/');
const siteBase = new URL(SITE_URL).pathname.replace(/\/*$/, '/');

async function walk(dir, base = dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full, base));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

const escHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escAttr = escHtml;

const data = await loadData();
const { works, authors, collections } = data;
const authorMap = new Map(authors.map(a => [a.id, a]));

// ---- build id from source content ----
const hash = createHash('sha256');
const sourceFiles = await walk(docsDir);
for (const rel of sourceFiles.sort()) {
  if (/^(assets\/(js|css)|data)\/|\.html$/.test(rel)) { hash.update(rel); hash.update(await readFile(path.join(docsDir, rel))); }
}
const buildId = hash.digest('hex').slice(0, 10);

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });
await cp(docsDir, distDir, { recursive: true });

// Copy portable agentskills.io skill pack into dist/skills/model-atlas
const skillSrc = path.join(rootDir, 'skills', 'model-atlas');
const skillDst = path.join(distDir, 'skills', 'model-atlas');
await mkdir(skillDst, { recursive: true });
await cp(skillSrc, skillDst, { recursive: true });

// ---- zero-dependency PWA PNG icons (192 & 512) ----
await writeFile(path.join(distDir, 'assets', 'icon-192.png'), generateBrandPng(192));
await writeFile(path.join(distDir, 'assets', 'icon-512.png'), generateBrandPng(512));

// ---- Speculation Rules API for near-instant MPA navigation ----
const speculationTag = '<script type="speculationrules">' + JSON.stringify({
  prefetch: [{
    source: 'document',
    where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/play.html*' } }] },
    eagerness: 'moderate'
  }],
  prerender: [{
    source: 'document',
    where: { href_matches: '/(index\\.html|works\\.html|models\\.html|ecosystem\\.html|agents\\.html|about\\.html|news\\.html|work/.*)' },
    eagerness: 'conservative'
  }]
}) + '</script>';

// ---- inject build meta, manifest link & speculation rules into copied html ----
for (const rel of await walk(distDir)) {
  if (!rel.endsWith('.html')) continue;
  if (rel.startsWith('demos/')) continue; // Keep hosted sandbox demos completely untouched
  const file = path.join(distDir, rel);
  let html = await readFile(file, 'utf8');
  const depth = rel.split('/').length - 1;
  const prefix = '../'.repeat(depth);
  if (!html.includes('name="atlas-build"')) {
    html = html.replace(/<meta charset="utf-8">/i, '<meta charset="utf-8">\n  <meta name="atlas-build" content="' + buildId + '">');
  }
  html = html.replace('<!-- atlas:manifest -->', '<link rel="manifest" href="' + prefix + 'manifest.webmanifest">');
  if (!html.includes('type="speculationrules"') && rel !== '404.html' && rel !== 'play.html') {
    html = html.replace('</head>', '  ' + speculationTag + '\n</head>');
  }
  if (rel === '404.html') {
    if (!html.includes('<base ')) html = html.replace('<head>', '<head>\n  <base href="' + siteBase + '">');
  }
  await writeFile(file, html);
}

// ---- per-work dynamic archival SVG OG plate ----
const PLATES = [
  ['#1f2a24', '#3e5c48'], ['#2b211c', '#6b4a36'], ['#241f2e', '#4c3f63'],
  ['#2a2320', '#8a5a3b'], ['#1d2733', '#37546e'], ['#30201f', '#7a3b33']
];
function hashNum(s) { let n = 0; for (let i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) >>> 0; return n; }

function buildWorkOgSvg(work, author) {
  const n = hashNum(work.id);
  const [c1, c2] = PLATES[n % PLATES.length];
  const no = String((n % 900) + 100);
  const title = escHtml((work.titleZh || work.title).slice(0, 44));
  const summary = escHtml((work.summaryZh || work.summary).slice(0, 78));
  const authorName = escHtml((author && (author.nameZh || author.name)) || 'ModelAtlas');
  const mode = escHtml(((work.demo && work.demo.mode) || 'work').toUpperCase());
  const glyph = escHtml(Array.from((work.titleZh || work.title).trim())[0] || 'M');
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
    '  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="' + c2 + '"/></linearGradient></defs>',
    '  <rect width="1200" height="630" fill="#f3efe5"/>',
    '  <rect x="28" y="28" width="1144" height="574" fill="none" stroke="#141310" stroke-width="2"/>',
    '  <rect x="56" y="106" width="380" height="440" fill="url(#g)"/>',
    '  <text x="86" y="490" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="220" fill="#f3efe5" opacity="0.9">' + glyph + '</text>',
    '  <text x="80" y="148" font-family="monospace" font-size="16" fill="#f3efe5" opacity="0.8">' + mode + ' · NO.' + no + '</text>',
    '  <text x="56" y="80" font-family="Georgia,serif" font-weight="700" font-size="30" fill="#141310">ModelAtlas</text>',
    '  <text x="900" y="80" font-family="monospace" font-size="16" fill="#6e675a">EDITION 4 · AI WORK BOX</text>',
    '  <rect x="476" y="130" width="110" height="30" fill="#b8321c"/>',
    '  <text x="492" y="150" font-family="monospace" font-size="14" font-weight="700" fill="#fff7ee">' + escHtml(work.category.toUpperCase()) + '</text>',
    '  <text x="476" y="232" font-family="Georgia,serif" font-weight="700" font-size="44" fill="#141310">' + title + '</text>',
    '  <text x="476" y="294" font-family="sans-serif" font-size="22" fill="#3b3830">' + summary + '</text>',
    '  <line x1="476" y1="470" x2="1140" y2="470" stroke="#141310" stroke-width="1.5"/>',
    '  <text x="476" y="514" font-family="monospace" font-size="16" fill="#6e675a">CREATOR: ' + authorName + ' · ' + escHtml(work.updatedAt || '') + '</text>',
    '  <text x="476" y="544" font-family="monospace" font-size="14" fill="#b8321c">' + escHtml(SITE_URL + 'work/' + work.id + '/') + '</text>',
    '</svg>'
  ].join('\n');
}

// ---- static work shells ----
const skeleton = '<div class="container skeleton-page" aria-hidden="true"><div class="skeleton-hero"><div class="sk sk-line sk-w30"></div><div class="sk sk-title"></div><div class="sk sk-line sk-w60"></div></div><div class="work-grid"><div class="work-card sk-card"><div class="sk sk-cover"></div><div class="work-card-body"><div class="sk sk-line sk-w40"></div><div class="sk sk-line sk-w80"></div></div></div><div class="work-card sk-card"><div class="sk sk-cover"></div><div class="work-card-body"><div class="sk sk-line sk-w40"></div><div class="sk sk-line sk-w80"></div></div></div></div></div>';

function jsonLd(work) {
  const author = authorMap.get(work.authorId);
  const canonical = SITE_URL + 'work/' + work.id + '/';
  const dataObj = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: work.titleZh || work.title, alternateName: work.title,
    description: work.summaryZh || work.summary, url: canonical, dateModified: work.updatedAt, genre: work.category,
    keywords: (work.tags || []).join(', '), isBasedOn: work.source,
    image: canonical + 'og.svg',
    creator: author ? { '@type': 'Organization', name: author.name } : undefined,
    license: work.attribution && work.attribution.license
  };
  return JSON.stringify(dataObj).replace(/</g, '\\u003c');
}

const workUrls = [];
for (const work of works) {
  const canonical = SITE_URL + 'work/' + work.id + '/';
  workUrls.push(canonical);
  const dir = path.join(distDir, 'work', work.id);
  await mkdir(dir, { recursive: true });
  const author = authorMap.get(work.authorId);
  await writeFile(path.join(dir, 'og.svg'), buildWorkOgSvg(work, author), 'utf8');

  const title = escHtml(work.titleZh || work.title) + ' — ModelAtlas';
  const desc = escHtml(work.summaryZh || work.summary);
  const workOg = canonical + 'og.svg';
  const shell = [
    '<!doctype html>',
    '<html lang="zh-CN">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
    '  <meta name="view-transition" content="same-origin">',
    '  <meta name="theme-color" content="#0d0d0f">',
    '  <meta name="description" content="' + desc + '">',
    '  <title>' + title + '</title>',
    '  <link rel="canonical" href="' + escAttr(canonical) + '">',
    '  <meta property="og:type" content="article">',
    '  <meta property="og:site_name" content="ModelAtlas">',
    '  <meta property="og:title" content="' + escAttr(work.titleZh || work.title) + '">',
    '  <meta property="og:description" content="' + desc + '">',
    '  <meta property="og:url" content="' + escAttr(canonical) + '">',
    '  <meta property="og:image" content="' + escAttr(workOg) + '">',
    '  <meta name="twitter:card" content="summary_large_image">',
    '  <meta name="atlas-work-id" content="' + escAttr(work.id) + '">',
    '  <meta name="atlas-build" content="' + buildId + '">',
    '  <link rel="icon" href="../../assets/model-atlas-mark.svg" type="image/svg+xml">',
    '  <link rel="apple-touch-icon" href="../../assets/icon-192.png">',
    '  <link rel="manifest" href="../../manifest.webmanifest">',
    '  <script src="../../assets/js/theme-init.js"></script>',
    '  <link rel="stylesheet" href="../../assets/fonts/fonts.css">',
    '  <link rel="stylesheet" href="../../assets/css/tokens.css">',
    '  <link rel="stylesheet" href="../../assets/css/atlas.css">',
    '  <script type="application/ld+json">' + jsonLd(work) + '</script>',
    '  ' + speculationTag,
    '  <script defer src="../../data/catalog.js"></script>',
    '  <script defer src="../../data/collections.js"></script>',
    '  <script defer src="../../data/works-imported.js"></script>',
    '  <script defer src="../../data/covers.js"></script>',
    '  <script defer src="../../data/news.js"></script>',
    '  <script type="module" src="../../assets/js/pages/item.js"></script>',
    '</head>',
    '<body data-page="works">',
    '  <main id="main">' + skeleton + '<noscript><div class="container"><h1>' + escHtml(work.titleZh || work.title) + '</h1><p>' + desc + '</p><p><a href="' + escAttr(work.source) + '">source</a></p></div></noscript></main>',
    '</body>',
    '</html>',
    ''
  ].join('\n');
  await writeFile(path.join(dir, 'index.html'), shell);
}

// ---- static Agent API & HTML mirrors ----
const apiRes = await buildStaticApi({ outDir: distDir, siteUrl: SITE_URL, buildId, data });

// ---- sitemap / robots ----
const today = new Date().toISOString().slice(0, 10);
const latestUpdate = works.map(w => w.updatedAt).sort().reverse()[0] || today;
const pageUrls = [
  { loc: SITE_URL, lastmod: latestUpdate, priority: '1.0' },
  { loc: SITE_URL + 'works.html', lastmod: latestUpdate, priority: '0.9' },
  { loc: SITE_URL + 'models.html', lastmod: latestUpdate, priority: '0.8' },
  { loc: SITE_URL + 'ecosystem.html', lastmod: latestUpdate, priority: '0.8' },
  { loc: SITE_URL + 'agents.html', lastmod: latestUpdate, priority: '0.8' },
  { loc: SITE_URL + 'about.html', lastmod: latestUpdate, priority: '0.7' },
  { loc: SITE_URL + 'news.html', lastmod: latestUpdate, priority: '0.7' },
  { loc: SITE_URL + 'creators.html', lastmod: latestUpdate, priority: '0.6' },
  { loc: SITE_URL + 'model-database.html', lastmod: latestUpdate, priority: '0.5' },
  { loc: SITE_URL + 'submit.html', lastmod: latestUpdate, priority: '0.4' }
];
const sitemap = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...pageUrls.map(u => '  <url><loc>' + u.loc + '</loc><lastmod>' + u.lastmod + '</lastmod><priority>' + u.priority + '</priority></url>'),
  ...works.map(w => '  <url><loc>' + SITE_URL + 'work/' + w.id + '/</loc><lastmod>' + w.updatedAt + '</lastmod><priority>0.6</priority></url>'),
  '</urlset>', ''].join('\n');
await writeFile(path.join(distDir, 'sitemap.xml'), sitemap);
await writeFile(path.join(distDir, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE_URL + 'sitemap.xml\n');

// ---- feeds ----
const sortedWorks = works.slice().sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
const feedItems = sortedWorks.map(w => {
  const author = authorMap.get(w.authorId);
  const url = SITE_URL + 'work/' + w.id + '/';
  return { id: url, url, title: w.titleZh || w.title, content_text: w.summaryZh || w.summary, summary: w.summaryZh || w.summary, date_modified: new Date(w.updatedAt + 'T00:00:00Z').toISOString(), tags: w.tags || [], authors: author ? [{ name: author.name }] : [] };
});
const jsonFeed = { version: 'https://jsonfeed.org/version/1.1', title: 'ModelAtlas — AI 作品盒子', home_page_url: SITE_URL, feed_url: SITE_URL + 'feed.json', description: 'AI 作品、站内交互实验室、视频演示、原版提示词与创作者来源。', language: 'zh-CN', items: feedItems };
await writeFile(path.join(distDir, 'feed.json'), JSON.stringify(jsonFeed, null, 2));
const rssItems = feedItems.map(i => '    <item>\n      <title>' + escHtml(i.title) + '</title>\n      <link>' + i.url + '</link>\n      <guid isPermaLink="true">' + i.url + '</guid>\n      <description>' + escHtml(i.summary) + '</description>\n      <pubDate>' + new Date(i.date_modified).toUTCString() + '</pubDate>\n    </item>').join('\n');
const rss = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0">', '  <channel>', '    <title>ModelAtlas — AI 作品盒子</title>', '    <link>' + SITE_URL + '</link>', '    <description>AI works, playable interactive labs, video showcases and verbatim original prompts.</description>', '    <language>zh-CN</language>', rssItems, '  </channel>', '</rss>', ''].join('\n');
await writeFile(path.join(distDir, 'feed.xml'), rss);

// ---- llms.txt + llms-full.txt ----
const llmsLines = [
  '# ModelAtlas',
  '',
  '> AI 作品盒子（Edition 4）：' + works.length + ' 件精选 AI 作品、' + apiRes.counts.hostedDemos + ' 个站内可玩交互实验室、' + apiRes.counts.originalPrompts + ' 条逐字原版提示词。零鉴权静态 JSON API + HTML 镜像，CORS 全开。',
  '',
  '## Static Agent API (No API Key, CORS *)',
  '',
  '- [API Manifest](' + SITE_URL + 'api/index.json) — counts, build hash & all endpoints',
  '- [Works JSON](' + SITE_URL + 'api/works.json) · [HTML Mirror](' + SITE_URL + 'api/works.html)',
  '- [Prompts JSON](' + SITE_URL + 'api/prompts.json) · [HTML Mirror](' + SITE_URL + 'api/prompts.html)',
  '- [Agent Skill Bundle JSON (UTF-8 safe)](' + SITE_URL + 'api/skill.json) · [HTML Mirror](' + SITE_URL + 'api/skill.html)',
  '- [Models Registry JSON](' + SITE_URL + 'api/models.json)',
  '- [Full Context Markdown](' + SITE_URL + 'llms-full.txt)',
  '',
  '## Pages',
  '',
  '- [Home](' + SITE_URL + ')',
  '- [Works & Prompts library](' + SITE_URL + 'works.html)',
  '- [Model Showdown](' + SITE_URL + 'models.html)',
  '- [Hongmaple Ecosystem & Resources](' + SITE_URL + 'ecosystem.html)',
  '- [Agent Skill & Static API Hub](' + SITE_URL + 'agents.html)',
  '- [Bulletin & Updates](' + SITE_URL + 'news.html)',
  '- [About & Disclaimer](' + SITE_URL + 'about.html)',
  '- [Creators](' + SITE_URL + 'creators.html)',
  '- [Supporting Model Specs](' + SITE_URL + 'model-database.html)',
  '',
  '## Works',
  ''
];
for (const w of sortedWorks) { llmsLines.push('- [' + (w.titleZh || w.title) + '](' + SITE_URL + 'work/' + w.id + '/): ' + (w.summaryZh || w.summary) + ' [status: ' + w.status + ']'); }
llmsLines.push('', '## Feeds', '', '- JSON Feed: ' + SITE_URL + 'feed.json', '- RSS Feed: ' + SITE_URL + 'feed.xml', '');
await writeFile(path.join(distDir, 'llms.txt'), llmsLines.join('\n'), 'utf8');

const fullLines = ['# ModelAtlas — Complete Context Snapshot', '', 'Build: ' + buildId + ' · Works: ' + works.length + ' · Hosted Labs: ' + apiRes.counts.hostedDemos, ''];
for (const w of sortedWorks) {
  const author = authorMap.get(w.authorId);
  fullLines.push('## ' + (w.titleZh || w.title) + ' (' + w.id + ')');
  fullLines.push('- URL: ' + SITE_URL + 'work/' + w.id + '/');
  fullLines.push('- Mode: ' + ((w.demo && w.demo.mode) || 'none') + ' | Category: ' + w.category + ' | Status: ' + w.status);
  if (w.models && w.models.length) fullLines.push('- Models: ' + w.models.join(', '));
  if (author) fullLines.push('- Creator: ' + author.name);
  fullLines.push('- Summary: ' + (w.summaryZh || w.summary));
  if (w.originalPrompt && w.originalPrompt.text) fullLines.push('- Original Prompt (verbatim): ' + w.originalPrompt.text.replace(/\s+/g, ' ').slice(0, 320));
  fullLines.push('');
}
await writeFile(path.join(distDir, 'llms-full.txt'), fullLines.join('\n'), 'utf8');

// ---- manifest (SVG + 192/512 PNG for installable PWA) ----
const manifest = {
  name: 'ModelAtlas — AI 作品盒子',
  short_name: 'ModelAtlas',
  description: '发现 AI 作品，直接体验站内交互实验室，带走原版提示词与来源。',
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#0d0d0f',
  theme_color: '#0d0d0f',
  lang: 'zh-CN',
  icons: [
    { src: 'assets/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
    { src: 'assets/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    { src: 'assets/model-atlas-mark.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }
  ]
};
await writeFile(path.join(distDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

// ---- service worker: LEAN App-Shell precache (~22 core files instead of 230+) + SWR runtime caching ----
const corePrecache = [
  'index.html', 'works.html', 'models.html', 'ecosystem.html', 'agents.html', 'about.html', 'news.html', 'creators.html', 'box.html', 'item.html', 'play.html', '404.html',
  'manifest.webmanifest', 'assets/model-atlas-mark.svg', 'assets/icon-192.png',
  'assets/fonts/fonts.css', 'assets/css/tokens.css', 'assets/css/atlas.css',
  'data/catalog.js', 'data/collections.js', 'data/works-imported.js', 'data/covers.js', 'data/ecosystem.js', 'data/news.js',
  'assets/js/theme-init.js', 'assets/js/core/shell.js', 'assets/js/data/search.js', 'assets/js/pages/home.js', 'assets/js/pages/works.js'
];
const versionedPrecache = corePrecache.map(p => /\.(css|js)$/.test(p) || p.startsWith('data/') ? p + '?v=' + buildId : p);
const sw = [
  'const VERSION = ' + JSON.stringify(buildId) + ';',
  'const CACHE = "modelatlas-" + VERSION;',
  'const PRECACHE = ' + JSON.stringify(versionedPrecache, null, 2) + ';',
  'self.addEventListener("install", event => {',
  '  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));',
  '});',
  'self.addEventListener("activate", event => {',
  '  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("modelatlas-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));',
  '});',
  'self.addEventListener("fetch", event => {',
  '  const request = event.request;',
  '  if (request.method !== "GET") return;',
  '  const url = new URL(request.url);',
  '  if (url.origin !== self.location.origin) return;',
  '  if (request.mode === "navigate") {',
  '    event.respondWith(fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(c => c.put(request, copy)); } return response; }).catch(async () => (await caches.match(request)) || (await caches.match("404.html")) || (await caches.match("index.html"))));',
  '    return;',
  '  }',
  '  const isImmutable = request.destination === "image" || request.destination === "font" || /\\.(png|jpe?g|webp|avif|gif|svg|ico|woff2)$/i.test(url.pathname);',
  '  if (isImmutable) {',
  '    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(c => c.put(request, copy)); } return response; })));',
  '    return;',
  '  }',
  '  // Stale-While-Revalidate for JS / CSS / Data / Static API JSON',
  '  event.respondWith(caches.match(request).then(cached => {',
  '    const network = fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(c => c.put(request, copy)); } return response; }).catch(() => cached || Response.error());',
  '    return cached || network;',
  '  }));',
  '});',
  ''
].join('\n');
await writeFile(path.join(distDir, 'sw.js'), sw);

// ---- asset versioning (cache-busting with buildId) ----
for (const rel of await walk(distDir)) {
  if (rel.startsWith('demos/') || rel.startsWith('api/')) continue;
  const full = path.join(distDir, rel);
  if (rel.endsWith('.html')) {
    let html = await readFile(full, 'utf8');
    html = html.replace(/(href|src)="([^"?#]+\.(?:css|js))(?:\?[^"]*)?"/g, (m, attr, u) => /^(https?:|data:)/.test(u) ? m : attr + '="' + u + '?v=' + buildId + '"');
    html = html.replace(/(href|src)="([^"?#]+\.(?:css|js))\?v=' + buildId + '\?v=' + buildId + '"/g, '$1="$2?v=' + buildId + '"');
    await writeFile(full, html);
  } else if (rel.startsWith('assets/js/') && rel.endsWith('.js')) {
    let js = await readFile(full, 'utf8');
    js = js.replace(/(["'])(\.{1,2}\/[^"']+\.js)(?:\?[^"']*)?\1/g, (m, q, u) => q + u + '?v=' + buildId + q);
    await writeFile(full, js);
  }
}

const hosted = works.filter(w => w.demo && w.demo.mode === 'hosted-static').length;
console.log('Built ' + distDir);
console.log('  build id: ' + buildId);
console.log('  works: ' + works.length + ' (' + hosted + ' hosted labs), authors: ' + authors.length + ', collections: ' + collections.length);
console.log('  generated: ' + works.length + ' work shells + og.svg, ' + apiRes.files + ' static API/HTML files, PWA PNG icons, Speculation Rules, lean SWR sw.js, sitemap/feeds/llms.txt/llms-full.txt');
