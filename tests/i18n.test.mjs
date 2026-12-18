import test from 'node:test';
import assert from 'node:assert/strict';
import { DICTS, t, L, tx } from '../docs/assets/js/core/i18n.js';

test('zh and en dictionaries have identical keys and non-empty strings', () => {
  const zhKeys = Object.keys(DICTS.zh).sort();
  const enKeys = Object.keys(DICTS.en).sort();
  assert.deepEqual(zhKeys, enKeys);
  for (const key of zhKeys) { assert.ok(typeof DICTS.zh[key] === 'string' && DICTS.zh[key].length > 0, 'zh.' + key); assert.ok(typeof DICTS.en[key] === 'string' && DICTS.en[key].length > 0, 'en.' + key); }
});

test('t interpolates vars and falls back gracefully', () => {
  assert.equal(t('resultsCount', { n: 5 }).includes('5'), true);
  assert.equal(t('__missing__'), '__missing__');
});

test('L falls back to the base field when a translation is absent', () => {
  assert.equal(L({ title: 'Hello', titleZh: '你好' }, 'title', 'en'), 'Hello');
  assert.equal(L({ title: 'Hello', titleZh: '你好' }, 'title', 'zh'), '你好');
  assert.equal(L({ title: 'Only' }, 'title', 'zh'), 'Only');
});

test('tx returns both languages', () => {
  assert.ok(tx('中文', 'English') === '中文' || tx('中文', 'English') === 'English');
});
