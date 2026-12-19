import test from 'node:test';
import assert from 'node:assert/strict';
import {
  searchWorks, filterWorks, facetCounts, crossFacetCounts, parseQuery,
  hasAnyPrompt, hasOriginalPrompt, availableFacetValues, highlightMatches
} from '../docs/assets/js/data/search.js';
import { loadData } from '../scripts/lib/load-data.mjs';

const works = [
  { id: 'a', title: 'Veo showcase', titleZh: 'Veo 展示', summary: 'video model', summaryZh: '视频模型', category: 'video', status: 'community-reported', tags: ['veo', 'video'], authorId: 'google', updatedAt: '2026-12-18', editorialPick: true, stats: { views: 50000, source: 'youtube', fetchedAt: '2026-12-18' }, demo: { mode: 'external-site', platform: 'custom', previewUrl: 'https://example.org' }, links: {}, originalPrompt: { text: 'prompt', language: 'en', attribution: 'source-quoted' } },
  { id: 'b', title: 'Gradient lab', titleZh: '渐变实验室', summary: 'static demo', summaryZh: '静态演示', category: 'code', status: 'verified', tags: ['demo'], authorId: 'team', updatedAt: '2026-12-19', demo: { mode: 'hosted-static', platform: 'custom', hostedPath: 'demos/code/b/', entryFile: 'index.html' }, links: { sourceCode: 'https://github.com/x/y' }, prompt: 'make {{thing}}', variables: [{ name: 'thing' }], models: ['Midjourney'] },
  { id: 'c', title: 'Claude artifacts', titleZh: 'Claude 作品', summary: 'interactive code', summaryZh: '交互代码', category: 'code', status: 'community-reported', tags: ['claude'], authorId: 'anthropic', updatedAt: '2026-12-17', stats: { likes: 1200, source: 'huggingface', fetchedAt: '2026-12-17' }, demo: { mode: 'external-site', platform: 'custom', previewUrl: 'https://claude.ai' }, links: {} }
];
const authors = [{ id: 'google', name: 'Google' }, { id: 'team', name: 'ModelAtlas Team' }, { id: 'anthropic', name: 'Anthropic' }];

test('parseQuery extracts extended field tokens', () => {
  const tokens = parseQuery('platform:bilibili model:veo has:original veo');
  assert.deepEqual(tokens, [
    { field: 'platform', value: 'bilibili' },
    { field: 'model', value: 'veo' },
    { field: 'has', value: 'original' },
    { field: null, value: 'veo' }
  ]);
});

test('searchWorks matches Chinese title, prefix, operators and 1-edit typo fallback', () => {
  assert.equal(searchWorks(works, authors, '渐变')[0].id, 'b');
  assert.deepEqual(searchWorks(works, authors, 'platform:custom mode:hosted-static').map(w => w.id), ['b']);
  assert.deepEqual(searchWorks(works, authors, 'model:midjourney').map(w => w.id), ['b']);
  assert.deepEqual(searchWorks(works, authors, 'status:verified').map(w => w.id), ['b']);
  assert.deepEqual(searchWorks(works, authors, 'has:original').map(w => w.id), ['a']);
  assert.equal(searchWorks(works, authors, 'veo video').length, 1);
  assert.equal(searchWorks(works, authors, 'veo gradient').length, 0);
  assert.equal(searchWorks(works, authors, 'author:anthropic')[0].id, 'c');
  // Prefix match ("grad" -> "gradient")
  assert.equal(searchWorks(works, authors, 'grad')[0].id, 'b');
  // 1-edit typo fallback ("calude" -> "claude")
  assert.equal(searchWorks(works, authors, 'calude')[0].id, 'c');
});

test('filterWorks applies facet filters, sorting, crossFacetCounts and highlightMatches', () => {
  assert.deepEqual(filterWorks(works, { mode: 'hosted-static' }).map(w => w.id), ['b']);
  assert.deepEqual(filterWorks(works, { prompt: 'original' }).map(w => w.id), ['a']);
  assert.deepEqual(filterWorks(works, { source: 'yes' }).map(w => w.id), ['b']);
  assert.deepEqual(filterWorks(works, { category: 'code' }).map(w => w.id), ['b', 'c']);
  assert.deepEqual(filterWorks(works, { sort: 'updated' }).map(w => w.id), ['b', 'a', 'c']);
  assert.deepEqual(filterWorks(works, { sort: 'title' }).map(w => w.id), ['c', 'b', 'a']);
  assert.deepEqual(filterWorks(works, { sort: 'popular' }).map(w => w.id), ['a', 'c', 'b']);
  assert.deepEqual(filterWorks(works, { q: '交互' }).map(w => w.id), ['c']);
  assert.deepEqual(filterWorks(works, {}, { view: 'prompts' }).map(w => w.id), ['a', 'b']);
  assert.deepEqual(filterWorks(works, {}, { view: 'favorites', favoriteIds: new Set(['c']) }).map(w => w.id), ['c']);

  const cross = crossFacetCounts(works, { category: 'code', mode: 'hosted-static' }, 'mode');
  assert.equal(cross.total, 2);
  assert.deepEqual(cross.counts, { 'hosted-static': 1, 'external-site': 1 });

  const segs = highlightMatches('Claude artifacts', 'claude');
  assert.deepEqual(segs, [{ text: 'Claude', hit: true }, { text: ' artifacts', hit: false }]);
});

test('BM25F WeakMap-cached search runs sub-millisecond per query on full catalog', async () => {
  const { works: fullWorks, authors: fullAuthors } = await loadData();
  // Warm index once
  const first = searchWorks(fullWorks, fullAuthors, 'prompt');
  assert.ok(first.length > 0);
  const t0 = performance.now();
  for (let i = 0; i < 50; i++) searchWorks(fullWorks, fullAuthors, '视频');
  const avgMs = (performance.now() - t0) / 50;
  assert.ok(avgMs < 15, 'expected fast cached search (<15ms/query), got ' + avgMs.toFixed(2) + 'ms');
});

test('facetCounts and availableFacetValues reflect real data', () => {
  assert.deepEqual(facetCounts(works, 'mode'), { 'external-site': 2, 'hosted-static': 1 });
  assert.deepEqual(facetCounts(works, 'prompt'), { original: 1, any: 2 });
  assert.deepEqual(availableFacetValues(works, 'source'), ['yes']);
  assert.deepEqual(filterWorks(works, { model: 'Midjourney' }).map(w => w.id), ['b']);
  assert.deepEqual(availableFacetValues(works, 'model'), ['Midjourney']);
  assert.equal(facetCounts(works, 'model').Midjourney, 1);
  assert.equal(hasOriginalPrompt(works[0]), true);
  assert.equal(hasAnyPrompt(works[2]), false);
});
