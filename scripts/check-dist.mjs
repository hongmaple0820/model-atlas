import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const distDir = path.join(rootDir, 'dist');

async function walk(dir, base = dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full, base));
    else out.push(path.relative(base, full).split(path.sep).join('/'));
  }
  return out;
}

const SITE_URL = (process.env.SITE_URL || 'https://atlas.hongmaple.top/').replace(/\/*$/, '/');
const siteBase = new URL(SITE_URL).pathname.replace(/\/*$/, '/');
const failures = [];
const mustExist = [
  'index.html', 'works.html', 'prompts.html', 'models.html', 'ecosystem.html', 'agents.html', 'about.html', 'news.html', 'creators.html', 'box.html', 'item.html', 'play.html', 'author.html', 'submit.html', '404.html',
  'model-database.html', 'model.html', 'manifest.webmanifest', 'sw.js', 'sitemap.xml', 'robots.txt', 'feed.json', 'feed.xml', 'llms.txt', 'llms-full.txt',
  'assets/icon-192.png', 'assets/icon-512.png',
  'assets/social/wechat-mp.png', 'assets/social/support-wechat.png', 'assets/social/support-alipay.png', 'assets/social/support-zsxq.jpg',
  'api/index.json', 'api/works.json', 'api/works.html', 'api/prompts.json', 'api/prompts.html',
  'api/authors.json', 'api/collections.json', 'api/models.json', 'api/ecosystem.json', 'api/news.json', 'api/skill.json', 'api/skill.html',
  'skills/model-atlas/SKILL.md'
];
for (const rel of mustExist) {
  const ok = await stat(path.join(distDir, rel)).then(s => s.isFile()).catch(() => false);
  if (!ok) failures.push('missing required output: ' + rel);
}

const { works, authors, collections, models } = await loadData();
const files = await walk(distDir);
const htmlFiles = files.filter(f => f.endsWith('.html'));
let linksChecked = 0;
const attrRe = /(?:href|src)="([^"]+)"/g;
for (const rel of htmlFiles) {
  const html = await readFile(path.join(distDir, rel), 'utf8');
  const dir = path.dirname(path.join(distDir, rel));
  let match;
  while ((match = attrRe.exec(html))) {
    let target = match[1].trim();
    if (!target) continue;
    if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(target)) continue;
    if (target.startsWith('#') || target.includes('{{')) continue;
    target = target.split('#')[0].split('?')[0];
    if (!target) continue;
    try { target = decodeURIComponent(target); } catch { /* keep */ }
    let resolved;
    if (target.startsWith(siteBase)) resolved = path.join(distDir, target.slice(siteBase.length));
    else resolved = target.startsWith('/') ? path.join(distDir, target) : path.resolve(dir, target);
    linksChecked++;
    let info = await stat(resolved).catch(() => null);
    if (info && info.isDirectory()) { resolved = path.join(resolved, 'index.html'); info = await stat(resolved).catch(() => null); }
    if (!info || !info.isFile()) failures.push(rel + ': broken local link ' + match[1]);
  }
}

for (const work of works) {
  const shell = path.join(distDir, 'work', work.id, 'index.html');
  const og = path.join(distDir, 'work', work.id, 'og.svg');
  const html = await readFile(shell, 'utf8').catch(() => '');
  if (!html) failures.push('missing work shell: ' + work.id);
  else {
    if (!html.includes('name="atlas-work-id" content="' + work.id + '"')) failures.push('shell ' + work.id + ': missing atlas-work-id meta');
    if (!html.includes('rel="canonical"')) failures.push('shell ' + work.id + ': missing canonical');
    if (!html.includes('application/ld+json')) failures.push('shell ' + work.id + ': missing JSON-LD');
    if (!html.includes('type="speculationrules"')) failures.push('shell ' + work.id + ': missing speculationrules');
  }
  const hasOg = await stat(og).then(s => s.isFile()).catch(() => false);
  if (!hasOg) failures.push('missing per-work og.svg: ' + work.id);
}

// Verify static API drift parity
const apiIdx = JSON.parse(await readFile(path.join(distDir, 'api', 'index.json'), 'utf8').catch(() => '{}'));
if (apiIdx.counts?.works !== works.length) failures.push('api/index.json works count mismatch: ' + apiIdx.counts?.works + ' vs ' + works.length);
if (apiIdx.counts?.authors !== authors.length) failures.push('api/index.json authors count mismatch');
if (apiIdx.counts?.collections !== collections.length) failures.push('api/index.json collections count mismatch');
if (apiIdx.counts?.models !== models.length) failures.push('api/index.json models count mismatch');
const apiWorks = JSON.parse(await readFile(path.join(distDir, 'api', 'works.json'), 'utf8').catch(() => '{}'));
if ((apiWorks.works || []).length !== works.length) failures.push('api/works.json length mismatch');
const apiSkill = JSON.parse(await readFile(path.join(distDir, 'api', 'skill.json'), 'utf8').catch(() => '{}'));
if (!apiSkill.content || !Array.isArray(apiSkill.references) || apiSkill.references.length < 4) failures.push('api/skill.json incomplete');

// Verify PNG signatures
for (const iconFile of ['assets/icon-192.png', 'assets/icon-512.png']) {
  const buf = await readFile(path.join(distDir, iconFile)).catch(() => Buffer.alloc(0));
  if (buf.length < 24 || buf[0] !== 137 || buf[1] !== 80 || buf[2] !== 78 || buf[3] !== 71) failures.push(iconFile + ' invalid PNG header');
}

const sitemap = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8').catch(() => '');
for (const work of works) if (!sitemap.includes('work/' + work.id + '/')) failures.push('sitemap missing work ' + work.id);
const feed = JSON.parse(await readFile(path.join(distDir, 'feed.json'), 'utf8').catch(() => '{"items":[]}'));
if (feed.items.length !== works.length) failures.push('feed.json item count mismatch: ' + feed.items.length + ' vs ' + works.length);
const sw = await readFile(path.join(distDir, 'sw.js'), 'utf8').catch(() => '');
if (!sw.includes('const VERSION =')) failures.push('sw.js missing VERSION');
const precacheMatch = sw.match(/const PRECACHE = (\[[\s\S]*?\]);/);
if (!precacheMatch) failures.push('sw.js missing PRECACHE');
else {
  const list = JSON.parse(precacheMatch[1]);
  if (list.length > 40) failures.push('sw.js precache too bloated (' + list.length + ' items) — keep lean App Shell');
}
const llms = await readFile(path.join(distDir, 'llms.txt'), 'utf8').catch(() => '');
for (const work of works) if (!llms.includes('work/' + work.id + '/')) failures.push('llms.txt missing work ' + work.id);
const manifest = JSON.parse(await readFile(path.join(distDir, 'manifest.webmanifest'), 'utf8').catch(() => '{}'));
if (!manifest.name || !Array.isArray(manifest.icons) || manifest.icons.length < 3) failures.push('manifest.webmanifest incomplete (expected PNG + SVG icons)');

if (failures.length) { console.error('dist check failed with ' + failures.length + ' problem(s):'); for (const f of failures.slice(0, 40)) console.error('  - ' + f); process.exit(1); }
console.log('dist check passed: ' + htmlFiles.length + ' HTML files, ' + linksChecked + ' local links checked, ' + works.length + ' work shells + og.svg, static API & HTML mirrors, PNG PWA icons, Speculation Rules & lean SWR sw.js verified.');
