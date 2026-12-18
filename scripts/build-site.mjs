import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';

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

const { works, authors, collections, models, providers } = await loadData();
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

const hasOg = await stat(path.join(docsDir, 'assets', 'og-default.png')).then(s => s.isFile()).catch(() => false);
const ogImage = hasOg ? SITE_URL + 'assets/og-default.png' : '';

// ---- inject build meta + manifest link into copied html ----
for (const rel of await walk(distDir)) {
  if (!rel.endsWith('.html')) continue;
  const file = path.join(distDir, rel);
  let html = await readFile(file, 'utf8');
  const depth = rel.split('/').length - 1;
  const prefix = '../'.repeat(depth);
  if (!html.includes('name="atlas-build"')) {
    html = html.replace(/<meta charset="utf-8">/i, '<meta charset="utf-8">\n  <meta name="atlas-build" content="' + buildId + '">');
  }
  html = html.replace('<!-- atlas:manifest -->', '<link rel="manifest" href="' + prefix + 'manifest.webmanifest">');
  if (rel === '404.html') {
    if (!html.includes('<base ')) html = html.replace('<head>', '<head>\n  <base href="' + siteBase + '">');
  }
  await writeFile(file, html);
}

// ---- static work shells ----
const skeleton = '<div class="container skeleton-page" aria-hidden="true"><div class="skeleton-hero"><div class="sk sk-line sk-w30"></div><div class="sk sk-title"></div><div class="sk sk-line sk-w60"></div></div><div class="work-grid"><div class="work-card sk-card"><div class="sk sk-cover"></div><div class="work-card-body"><div class="sk sk-line sk-w40"></div><div class="sk sk-line sk-w80"></div></div></div><div class="work-card sk-card"><div class="sk sk-cover"></div><div class="work-card-body"><div class="sk sk-line sk-w40"></div><div class="sk sk-line sk-w80"></div></div></div></div></div>';

function jsonLd(work) {
  const author = authorMap.get(work.authorId);
  const canonical = SITE_URL + 'work/' + work.id + '/';
  const data = {
    '@context': 'https://schema.org', '@type': 'CreativeWork', name: work.titleZh || work.title, alternateName: work.title,
    description: work.summaryZh || work.summary, url: canonical, dateModified: work.updatedAt, genre: work.category,
    keywords: (work.tags || []).join(', '), isBasedOn: work.source,
    creator: author ? { '@type': 'Organization', name: author.name } : undefined,
    license: work.attribution && work.attribution.license
  };
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

const workUrls = [];
for (const work of works) {
  const canonical = SITE_URL + 'work/' + work.id + '/';
  workUrls.push(canonical);
  const dir = path.join(distDir, 'work', work.id);
  await mkdir(dir, { recursive: true });
  const title = escHtml(work.titleZh || work.title) + ' — ModelAtlas';
  const desc = escHtml(work.summaryZh || work.summary);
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
    ogImage ? '  <meta property="og:image" content="' + escAttr(ogImage) + '">' : '',
    '  <meta name="twitter:card" content="summary_large_image">',
    '  <meta name="atlas-work-id" content="' + escAttr(work.id) + '">',
    '  <meta name="atlas-build" content="' + buildId + '">',
    '  <link rel="icon" href="../../assets/model-atlas-mark.svg" type="image/svg+xml">',
    '  <link rel="manifest" href="../../manifest.webmanifest">',
    '  <script src="../../assets/js/theme-init.js"></script>',
    '  <link rel="stylesheet" href="../../assets/fonts/fonts.css">',
    '  <link rel="stylesheet" href="../../assets/css/tokens.css">',
    '  <link rel="stylesheet" href="../../assets/css/atlas.css">',
    '  <script type="application/ld+json">' + jsonLd(work) + '</script>',
    '  <script defer src="../../data/catalog.js"></script>',
    '  <script defer src="../../data/collections.js"></script>',
    '  <script defer src="../../data/works-imported.js"></script>',
    '  <script type="module" src="../../assets/js/pages/item.js"></script>',
    '</head>',
    '<body data-page="works">',
    '  <main id="main">' + skeleton + '<noscript><div class="container"><h1>' + escHtml(work.titleZh || work.title) + '</h1><p>' + desc + '</p><p><a href="' + escAttr(work.source) + '">source</a></p></div></noscript></main>',
    '</body>',
    '</html>',
    ''
  ].filter(line => line !== '').join('\n');
  await writeFile(path.join(dir, 'index.html'), shell);
}

// ---- sitemap / robots ----
const today = new Date().toISOString().slice(0, 10);
const latestUpdate = works.map(w => w.updatedAt).sort().reverse()[0] || today;
const pageUrls = [
  { loc: SITE_URL, lastmod: latestUpdate, priority: '1.0' },
  { loc: SITE_URL + 'works.html', lastmod: latestUpdate, priority: '0.9' },
  { loc: SITE_URL + 'prompts.html', lastmod: latestUpdate, priority: '0.8' },
  { loc: SITE_URL + 'creators.html', lastmod: latestUpdate, priority: '0.7' },
  { loc: SITE_URL + 'model-database.html', lastmod: latestUpdate, priority: '0.5' },
  { loc: SITE_URL + 'submit.html', lastmod: latestUpdate, priority: '0.4' }
];
const workUrlSet = new Set(workUrls);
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
const jsonFeed = { version: 'https://jsonfeed.org/version/1.1', title: 'ModelAtlas — AI 作品盒子', home_page_url: SITE_URL, feed_url: SITE_URL + 'feed.json', description: 'AI 作品、站内 Demo、视频演示、原版提示词与创作者来源。', language: 'zh-CN', items: feedItems };
await writeFile(path.join(distDir, 'feed.json'), JSON.stringify(jsonFeed, null, 2));
const rssItems = feedItems.map(i => '    <item>\n      <title>' + escHtml(i.title) + '</title>\n      <link>' + i.url + '</link>\n      <guid isPermaLink="true">' + i.url + '</guid>\n      <description>' + escHtml(i.summary) + '</description>\n      <pubDate>' + new Date(i.date_modified).toUTCString() + '</pubDate>\n    </item>').join('\n');
const rss = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0">', '  <channel>', '    <title>ModelAtlas — AI 作品盒子</title>', '    <link>' + SITE_URL + '</link>', '    <description>AI works, playable demos, video showcases and original prompts.</description>', '    <language>zh-CN</language>', rssItems, '  </channel>', '</rss>', ''].join('\n');
await writeFile(path.join(distDir, 'feed.xml'), rss);

// ---- llms.txt ----
const llmsLines = ['# ModelAtlas', '', '> AI 作品盒子：发现 AI 作品，直接体验，带走原版提示词与来源。', '', '## Pages', '', '- [Home](' + SITE_URL + ')', '- [Works library](' + SITE_URL + 'works.html)', '- [Prompt library](' + SITE_URL + 'prompts.html)', '- [Creators](' + SITE_URL + 'creators.html)', '- [Model index (supporting)](' + SITE_URL + 'model-database.html)', '', '## Works', ''];
for (const w of sortedWorks) { llmsLines.push('- [' + (w.titleZh || w.title) + '](' + SITE_URL + 'work/' + w.id + '/): ' + (w.summaryZh || w.summary) + ' [status: ' + w.status + ']'); }
llmsLines.push('', '## Data', '', '- Catalog data: ' + SITE_URL + 'data/catalog.js', '- JSON Feed: ' + SITE_URL + 'feed.json', '');
await writeFile(path.join(distDir, 'llms.txt'), llmsLines.join('\n'));

// ---- manifest ----
const manifest = {
  name: 'ModelAtlas — AI 作品盒子', short_name: 'ModelAtlas', description: '发现 AI 作品，直接体验，带走原版提示词与来源。',
  start_url: './', scope: './', display: 'standalone', background_color: '#0d0d0f', theme_color: '#0d0d0f', lang: 'zh-CN',
  icons: [{ src: 'assets/model-atlas-mark.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }]
};
await writeFile(path.join(distDir, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

// ---- service worker (versioned precache) ----
const precache = [
  'index.html', 'works.html', 'prompts.html', 'creators.html', 'box.html', 'item.html', 'play.html', 'author.html', 'submit.html', '404.html',
  'model-database.html', 'model.html', 'models.html', 'manifest.webmanifest', 'assets/model-atlas-mark.svg',
  'assets/css/tokens.css', 'assets/css/atlas.css',
  'data/catalog.js', 'data/collections.js', 'data/works-imported.js', 'data/models.js', 'data/providers.js',
  ...(await walk(path.join(distDir, 'assets', 'js'))).map(p => 'assets/js/' + p),
  ...works.map(w => 'work/' + w.id + '/index.html')
];
const versionedPrecache = precache.map(p => /\.(css|js)$/.test(p) || p.startsWith('data/') ? p + '?v=' + buildId : p);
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
  '    event.respondWith(fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); } return response; }).catch(async () => (await caches.match(request)) || (await caches.match("404.html")) || (await caches.match("index.html"))));',
  '    return;',
  '  }',
  '  const isImage = request.destination === "image" || /\\.(png|jpe?g|webp|avif|gif|svg|ico)$/i.test(url.pathname);',
  '  if (isImage) {',
  '    event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); } return response; })));',
  '    return;',
  '  }',
  '  event.respondWith(fetch(request).then(response => { if (response && response.ok) { const copy = response.clone(); caches.open(CACHE).then(cache => cache.put(request, copy)); } return response; }).catch(async () => (await caches.match(request)) || Response.error()));',
  '});',
  ''
].join('\n');
await writeFile(path.join(distDir, 'sw.js'), sw);

// ---- asset versioning (cache-busting with buildId) ----
for (const rel of await walk(distDir)) {
  const full = path.join(distDir, rel);
  if (rel.endsWith('.html')) {
    let html = await readFile(full, 'utf8');
    html = html.replace(/(href|src)="([^"?#]+\.(?:css|js))(?:\?[^"]*)?"/g, (m, attr, url) => /^(https?:|data:)/.test(url) ? m : attr + '="' + url + '?v=' + buildId + '"');
    html = html.replace(/(href|src)="([^"?#]+\.(?:css|js))\?v=' + buildId + '\?v=' + buildId + '"/g, '$1="$2?v=' + buildId + '"');
    await writeFile(full, html);
  } else if (rel.startsWith('assets/js/') && rel.endsWith('.js')) {
    let js = await readFile(full, 'utf8');
    js = js.replace(/(["'])(\.{1,2}\/[^"']+\.js)(?:\?[^"']*)?\1/g, (m, q, url) => q + url + '?v=' + buildId + q);
    await writeFile(full, js);
  }
}
const hosted = works.filter(w => w.demo && w.demo.mode === 'hosted-static').length;
console.log('Built ' + distDir);
console.log('  build id: ' + buildId);
console.log('  works: ' + works.length + ' (' + hosted + ' hosted demos), authors: ' + authors.length + ', collections: ' + collections.length);
console.log('  generated: ' + works.length + ' work shells, sitemap.xml, robots.txt, feed.json, feed.xml, llms.txt, manifest.webmanifest, sw.js');
