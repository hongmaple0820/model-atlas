import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';

const docsDir = path.resolve(fileURLToPath(new URL('../docs/', import.meta.url)));
const { works } = await loadData();
let hosted = 0; let galleries = 0;
for (const work of works) {
  const demo = work.demo;
  if (!demo) continue;
  if (demo.mode === 'hosted-static') {
    hosted++;
    const rel = demo.hostedPath + (demo.entryFile || 'index.html');
    if (!rel.startsWith('demos/') || rel.split('/').includes('..')) throw new Error(work.id + ': hosted entry escapes docs/demos');
    const file = path.join(docsDir, rel);
    const info = await stat(file).catch(() => null);
    if (!info || !info.isFile()) throw new Error(work.id + ': hosted demo entry does not exist: docs/' + rel);
    const html = await readFile(file, 'utf8');
    if (/<script[^>]+src=["']http:\/\//i.test(html)) throw new Error(work.id + ': insecure http script in hosted demo');
    if (/<script[^>]+src=["']https?:\/\//i.test(html)) throw new Error(work.id + ': hosted demo must be self-contained (external script found)');
  }
  if (Array.isArray(demo.gallery)) {
    galleries++;
    for (const g of demo.gallery) {
      if (/^https:\/\//i.test(g.src)) continue;
      const info = await stat(path.join(docsDir, g.src)).catch(() => null);
      if (!info || !info.isFile()) throw new Error(work.id + ': gallery asset missing: ' + g.src);
    }
  }
}
console.log('Hosted demo validation passed: ' + hosted + ' hosted-static entries, ' + galleries + ' galleries checked.');
