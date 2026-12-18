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

const SITE_URL = (process.env.SITE_URL || 'https://hongmaple0820.github.io/model-atlas/').replace(/\/*$/, '/');
const siteBase = new URL(SITE_URL).pathname.replace(/\/*$/, '/');
const failures = [];
const mustExist = ['index.html', 'works.html', 'prompts.html', 'creators.html', 'box.html', 'item.html', 'play.html', 'author.html', 'submit.html', '404.html', 'model-database.html', 'model.html', 'models.html', 'manifest.webmanifest', 'sw.js', 'sitemap.xml', 'robots.txt', 'feed.json', 'feed.xml', 'llms.txt'];
for (const rel of mustExist) {
  const ok = await stat(path.join(distDir, rel)).then(s => s.isFile()).catch(() => false);
  if (!ok) failures.push('missing required output: ' + rel);
}

const { works } = await loadData();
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
  const html = await readFile(shell, 'utf8').catch(() => '');
  if (!html) failures.push('missing work shell: ' + work.id);
  else {
    if (!html.includes('name="atlas-work-id" content="' + work.id + '"')) failures.push('shell ' + work.id + ': missing atlas-work-id meta');
    if (!html.includes('rel="canonical"')) failures.push('shell ' + work.id + ': missing canonical');
    if (!html.includes('application/ld+json')) failures.push('shell ' + work.id + ': missing JSON-LD');
  }
}

const sitemap = await readFile(path.join(distDir, 'sitemap.xml'), 'utf8').catch(() => '');
for (const work of works) if (!sitemap.includes('work/' + work.id + '/')) failures.push('sitemap missing work ' + work.id);
const feed = JSON.parse(await readFile(path.join(distDir, 'feed.json'), 'utf8').catch(() => '{"items":[]}'));
if (feed.items.length !== works.length) failures.push('feed.json item count mismatch: ' + feed.items.length + ' vs ' + works.length);
const sw = await readFile(path.join(distDir, 'sw.js'), 'utf8').catch(() => '');
if (!sw.includes('const VERSION =')) failures.push('sw.js missing VERSION');
if (!sw.includes('work/')) failures.push('sw.js precache does not include work shells');
const llms = await readFile(path.join(distDir, 'llms.txt'), 'utf8').catch(() => '');
for (const work of works) if (!llms.includes('work/' + work.id + '/')) failures.push('llms.txt missing work ' + work.id);
const manifest = JSON.parse(await readFile(path.join(distDir, 'manifest.webmanifest'), 'utf8').catch(() => '{}'));
if (!manifest.name || !Array.isArray(manifest.icons) || !manifest.icons.length) failures.push('manifest.webmanifest incomplete');

if (failures.length) { console.error('dist check failed with ' + failures.length + ' problem(s):'); for (const f of failures.slice(0, 40)) console.error('  - ' + f); process.exit(1); }
console.log('dist check passed: ' + htmlFiles.length + ' HTML files, ' + linksChecked + ' local links checked, ' + works.length + ' work shells, feeds/sitemap/manifest/sw verified.');
