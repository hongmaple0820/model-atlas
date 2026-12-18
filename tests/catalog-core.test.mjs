import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCatalog, workStats, worksByAuthor, relatedWorks, isWorkEntry } from '../docs/assets/js/data/catalog-core.js';

test('normalizeCatalog keeps works, attaches authors and drops dangling collection ids', () => {
  const result = normalizeCatalog([
    { id: 'w1', type: 'work', title: 'W1', authorId: 'a1', tags: ['t1'], links: { sourceCode: 'https://github.com/x/y' } },
    { id: 'w2', type: 'prompt', title: 'Legacy', authorId: 'missing', originalPrompt: { text: 'p' } },
    { id: 'w3', type: 'unknown', title: 'Nope' }
  ], [{ id: 'a1', name: 'Author' }], [{ id: 'c1', workIds: ['w1', 'ghost'] }, { id: 'c2', workIds: ['ghost'] }]);
  assert.equal(result.works.length, 2);
  assert.equal(result.works[0].type, 'work');
  assert.equal(result.works[0].author.name, 'Author');
  assert.equal(result.works[0].hasSource, true);
  assert.equal(result.works[1].author, null);
  assert.equal(result.works[1].hasOriginalPrompt, true);
  assert.deepEqual(result.collections.map(c => c.id), ['c1']);
  assert.deepEqual(result.collections[0].workIds, ['w1']);
  assert.equal(isWorkEntry({ id: 'x', type: 'demo' }), true);
  assert.equal(isWorkEntry({ id: 'x', type: 'unknown' }), false);
});

test('workStats counts playable demos, prompts, sources and creators', () => {
  const works = [
    { id: '1', demo: { mode: 'hosted-static' }, originalPrompt: { text: 'p' }, links: { sourceCode: 'https://x' }, authorId: 'a' },
    { id: '2', demo: { mode: 'video' }, links: {}, authorId: 'b' },
    { id: '3', demo: { mode: 'hosted-static' }, links: { sourceCode: 'https://y' }, authorId: 'a' }
  ];
  const stats = workStats(works);
  assert.equal(stats.works, 3); assert.equal(stats.playable, 2); assert.equal(stats.videos, 1); assert.equal(stats.originalPrompts, 1); assert.equal(stats.sources, 2); assert.equal(stats.creators, 2);
});

test('worksByAuthor and relatedWorks rank same-author and shared-tag works', () => {
  const works = [
    { id: '1', authorId: 'a', category: 'video', tags: ['x', 'y'], relations: [] },
    { id: '2', authorId: 'a', category: 'video', tags: ['x'], relations: [] },
    { id: '3', authorId: 'b', category: 'image', tags: ['z'], relations: [] },
    { id: '4', authorId: 'c', category: 'image', tags: [], relations: [{ targetId: '1' }] }
  ];
  assert.deepEqual(worksByAuthor(works, 'a').map(w => w.id), ['1', '2']);
  const rel = relatedWorks(works, works[0], 3).map(w => w.id);
  assert.equal(rel[0], '4');
  assert.ok(rel.includes('2'));
  assert.ok(!rel.includes('3'));
});
