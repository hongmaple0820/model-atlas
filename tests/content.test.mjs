import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../scripts/lib/load-data.mjs';

test('catalog has substantial content with every status labelled and at least one hosted demo', async () => {
  const { works, authors, collections } = await loadData();
  assert.ok(works.length >= 24, 'expected at least 24 works, got ' + works.length);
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
  const pickCount = works.filter(w => w.editorialPick).length;
  assert.ok(pickCount > 0, 'editorial picks should exist');
  for (const c of collections) for (const id of c.workIds) assert.ok(ids.has(id), 'collection ' + c.id + ' references ' + id);
});
