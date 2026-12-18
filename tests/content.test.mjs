import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../scripts/lib/load-data.mjs';

test('catalog has substantial content with every status labelled and at least one hosted demo', async () => {
  const { works, authors, collections } = await loadData();
  assert.ok(works.length >= 120, 'expected a substantial catalog (>=120 works), got ' + works.length);
  const ids = new Set(works.map(w => w.id));
  assert.equal(ids.size, works.length, 'work ids must be unique');
  for (const w of works) {
    assert.equal(w.type, 'work');
    assert.ok(w.title && w.titleZh && w.summary && w.summaryZh, w.id + ' must be bilingual');
    assert.ok(['verified', 'community-reported', 'illustrative', 'needs-review'].includes(w.status), w.id + ' status');
    assert.ok(authors.some(a => a.id === w.authorId), w.id + ' author must exist');
  }
  assert.ok(works.some(w => w.demo && w.demo.mode === 'hosted-static'), 'at least one hosted-static demo');
  assert.ok(works.some(w => w.status === 'illustrative'), 'illustrative fixture should be labelled');
  assert.ok(works.filter(w => Array.isArray(w.models) && w.models.length).length >= 20, 'works with model metadata');
  assert.ok(works.filter(w => w.stats && typeof w.stats.views === 'number').length >= 10, 'works with dated view stats');
  assert.ok(works.filter(w => w.originalPrompt && w.originalPrompt.text).length >= 60, 'verbatim original prompts');
  const pickCount = works.filter(w => w.editorialPick).length;
  assert.ok(pickCount > 0, 'editorial picks should exist');
  for (const c of collections) for (const id of c.workIds) assert.ok(ids.has(id), 'collection ' + c.id + ' references ' + id);
});
