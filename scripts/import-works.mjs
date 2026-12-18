import { writeFile } from 'node:fs/promises';
import { collect as prompts } from './import/prompts.mjs';
import { collect as hf } from './import/hf.mjs';
import { collect as bilibili } from './import/bilibili.mjs';
import { collect as youtube } from './import/youtube.mjs';

const argv = Object.fromEntries(process.argv.slice(2).filter(a => a.includes('=')).map(a => { const i = a.indexOf('='); return [a.slice(2, i), a.slice(i + 1)]; }));
const num = (name, dflt) => Number(argv[name] || dflt);

console.log('Importing real works…');
const [pr, spaces, bili, yt] = await Promise.all([
  prompts({ target: num('prompts', 80) }),
  hf({ target: num('hf', 50) }),
  bilibili({ target: num('bilibili', 30), pages: num('pages', 10) }),
  youtube({ target: num('youtube', 18) })
]);

const works = [...pr.works, ...spaces.works, ...bili.works, ...yt.works];
const authors = [...pr.authors, ...spaces.authors, ...bili.authors, ...yt.authors];
const ids = new Set();
for (const w of works) { if (ids.has(w.id)) throw new Error('duplicate imported work id: ' + w.id); ids.add(w.id); }
const authorIds = new Set();
const dedupedAuthors = authors.filter(a => authorIds.has(a.id) ? false : (authorIds.add(a.id), true));

const header = [
  '// GENERATED FILE — regenerate with: node scripts/import-works.mjs',
  '// Sources: awesome-chatgpt-prompts (CC0 verbatim prompts), Hugging Face Spaces API (popular demos), Bilibili popular-video API, YouTube public metadata (video works with view counts).',
  '// Do not edit by hand; curated works live in docs/data/catalog.js.',
  ''
].join('\n');
const body = 'window.MODELATLAS_IMPORTED = ' + JSON.stringify({ works, authors: dedupedAuthors }, null, 2) + ';\n';
await writeFile(new URL('../docs/data/works-imported.js', import.meta.url), header + body, 'utf8');
console.log('  awesome-chatgpt-prompts: ' + pr.meta.works + ' works / ' + pr.authors.length + ' new authors (scanned ' + pr.meta.scanned + ')');
console.log('  huggingface spaces: ' + spaces.meta.works + ' works / ' + spaces.authors.length + ' authors (scanned ' + spaces.meta.scanned + ')');
console.log('  bilibili popular: ' + bili.meta.works + ' works / ' + bili.authors.length + ' authors (scanned ' + bili.meta.scanned + ')');
console.log('  youtube seeds: ' + yt.meta.works + ' works / ' + yt.authors.length + ' authors (checked ' + yt.meta.scanned + ')');
console.log('Total imported: ' + works.length + ' works, ' + dedupedAuthors.length + ' authors -> docs/data/works-imported.js');
console.log('Run: npm run check');
