import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, ...v] = a.replace(/^--/, '').split('='); return [k, v.join('=') || 'true']; }));
const id = args.id;
if (!id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id)) { console.error('Usage: node scripts/new-work.mjs --id=my-work --category=image --title="My work" [--mode=hosted-static]'); process.exit(1); }
const category = args.category || 'image';
const mode = args.mode || 'hosted-static';
const title = args.title || id;
const today = new Date().toISOString().slice(0, 10);

const entry = {
  id, type: 'work', category, status: 'needs-review', title, titleZh: title,
  summary: 'Describe the work in one or two sentences.', summaryZh: '用一两句话说明这件作品。',
  tags: [category], authorId: 'modelatlas-team',
  attribution: { workType: 'original', submittedBy: 'ModelAtlas contributor', license: 'See upstream terms' },
  version: '1.0.0', updatedAt: today, changelog: [{ version: '1.0.0', date: today, note: 'Initial draft.' }], relations: [],
  source: 'https://github.com/hongmaple0820/model-atlas',
  demo: mode === 'hosted-static' ? { mode, platform: 'custom', hostedPath: 'demos/' + category + '/' + id + '/', entryFile: 'index.html' } : { mode, platform: 'custom', previewUrl: 'https://example.org/demo' }
};

if (mode === 'hosted-static') {
  const dir = path.join(rootDir, 'docs', 'demos', category, id);
  const exists = await stat(dir).then(() => true).catch(() => false);
  if (exists) { console.error('Demo directory already exists: docs/demos/' + category + '/' + id); process.exit(1); }
  await mkdir(dir, { recursive: true });
  const html = ['<!doctype html>', '<html lang="zh-CN">', '<head>', '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', '<title>' + title + '</title>', '<style>body{margin:0;font-family:system-ui,sans-serif;background:#0a0b0f;color:#f3f1ea;display:grid;place-items:center;min-height:100vh}main{max-width:640px;padding:32px}h1{letter-spacing:-.03em}p{color:#9aa0ae;line-height:1.7}</style>', '</head>', '<body><main><h1>' + title + '</h1><p>Replace this starter with your self-contained static demo. No external scripts, no API keys, no local storage assumptions (it runs in a sandbox).</p></main></body>', '</html>', ''].join('\n');
  await writeFile(path.join(dir, 'index.html'), html);
  console.log('Created docs/demos/' + category + '/' + id + '/index.html');
}
console.log('');
console.log('Add this record to window.MODELATLAS_CATALOG in docs/data/catalog.js:');
console.log(JSON.stringify(entry, null, 2));
console.log('');
console.log('Then run: npm run check');
