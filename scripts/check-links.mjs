import { loadData } from './lib/load-data.mjs';

const argv = process.argv.slice(2);
const flags = new Set(argv.filter(a => !a.includes('=')));
const opts = Object.fromEntries(argv.filter(a => a.includes('=')).map(a => { const i = a.indexOf('='); return [a.slice(0, i).replace(/^--/, ''), a.slice(i + 1)]; }));
const soft = flags.has('--soft');
const jsonOut = flags.has('--json');
const onlyFail = flags.has('--only-fail');
const timeoutMs = Number(opts.timeout || 15000);
const skip = new Set((opts.skip || '').split(',').filter(Boolean));
const concurrency = Number(opts.concurrency || 8);

const { works, authors, ecosystem } = await loadData();
const urls = new Map();
function add(value, id, kind) {
  if (!value || typeof value !== 'string') return;
  const url = value.trim();
  if (!/^https?:\/\//i.test(url)) return;
  if (skip.has(url)) return;
  let entry = urls.get(url);
  if (!entry) { entry = { url, ids: new Set(), kinds: new Set() }; urls.set(url, entry); }
  entry.ids.add(id); entry.kinds.add(kind);
}
for (const w of works) {
  add(w.source, w.id, 'source');
  add(w.attribution && w.attribution.upstreamSource, w.id, 'upstream');
  if (w.demo) {
    for (const key of ['previewUrl', 'externalUrl', 'videoUrl', 'embedUrl']) add(w.demo[key], w.id, 'demo.' + key);
    if (w.demo.coverImage) add(w.demo.coverImage, w.id, 'cover');
    for (const g of w.demo.gallery || []) add(g.src, w.id, 'gallery');
  }
  for (const [key, value] of Object.entries(w.links || {})) add(value, w.id, 'links.' + key);
  if (w.originalPrompt) add(w.originalPrompt.sourceUrl, w.id, 'originalPrompt');
}
for (const a of authors || []) {
  for (const key of ['website', 'github', 'contact', 'profileUrl']) add(a && a[key], 'author:' + a.id, 'author.' + key);
}
if (ecosystem) {
  for (const p of ecosystem.products || []) {
    add(p.url, 'eco:' + p.id, 'ecosystem.url');
    add(p.repo, 'eco:' + p.id, 'ecosystem.repo');
  }
  for (const r of ecosystem.resources || []) {
    add(r.url, 'res:' + r.id, 'resource.url');
  }
}

const list = Array.from(urls.values());
const results = new Array(list.length);
let cursor = 0;
async function worker() {
  while (cursor < list.length) {
    const i = cursor++;
    const entry = list[i];
    let status = 0; let error = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(entry.url, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(timeoutMs), headers: { 'user-agent': 'Mozilla/5.0 (compatible; ModelAtlasLinkCheck/1.0)', accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8' } });
        status = res.status; error = '';
        try { await res.body?.cancel(); } catch { /* ignore */ }
        if (status >= 500) { await new Promise(r => setTimeout(r, 600)); continue; }
        break;
      } catch (e) {
        status = 0; error = e && e.name ? e.name : 'fetch-error';
        if (attempt === 0) await new Promise(r => setTimeout(r, 500));
      }
    }
    let level = 'ok';
    if (status >= 200 && status < 400) level = 'ok';
    else if ([401, 403, 405, 429].includes(status)) level = 'warn';
    else if (status === 0) level = 'warn';
    else level = 'fail';
    results[i] = { ...entry, status, error, level };
  }
}
await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));

const summary = { checked: results.length, ok: 0, warn: 0, fail: 0 };
for (const r of results) summary[r.level]++;

if (jsonOut) {
  console.log(JSON.stringify({ summary, results: results.map(r => ({ url: r.url, status: r.status, level: r.level, error: r.error || undefined, ids: Array.from(r.ids), kinds: Array.from(r.kinds) })) }, null, 2));
} else {
  console.log('External link check: ' + summary.checked + ' URLs — ' + summary.ok + ' ok, ' + summary.warn + ' warn, ' + summary.fail + ' failed');
  const mark = { ok: '✓', warn: '!', fail: '✗' };
  for (const r of results) {
    if (onlyFail && r.level === 'ok') continue;
    if (r.level === 'ok') continue;
    console.log('  ' + mark[r.level] + ' ' + (r.status || r.error || '?') + '  ' + r.url + '  [' + Array.from(r.ids).join(', ') + ']');
  }
  if (summary.fail === 0 && summary.warn === 0) console.log('  all external links responded OK');
}

if (summary.fail > 0 && !soft) process.exitCode = 1;
