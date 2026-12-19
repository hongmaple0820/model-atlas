import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { generateBrandPng } from '../scripts/lib/png-icon.mjs';
import { buildStaticApi } from '../scripts/build-api.mjs';

test('generateBrandPng outputs valid PNG binary with requested dimensions', () => {
  const buf = generateBrandPng(192);
  assert.equal(buf[0], 137);
  assert.equal(buf[1], 80); // P
  assert.equal(buf[2], 78); // N
  assert.equal(buf[3], 71); // G
  assert.equal(buf.readUInt32BE(16), 192);
  assert.equal(buf.readUInt32BE(20), 192);
});

test('buildStaticApi generates UTF-8 JSON endpoints and HTML mirrors', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'atlas-api-test-'));
  try {
    const res = await buildStaticApi({ outDir: tmp, siteUrl: 'https://atlas.hongmaple.top/', buildId: 'test123' });
    assert.ok(res.counts.works >= 200);
    assert.ok(res.counts.hostedDemos >= 4);

    const idx = JSON.parse(await readFile(path.join(tmp, 'api', 'index.json'), 'utf8'));
    assert.equal(idx.edition, 4);
    assert.equal(idx.authRequired, false);
    assert.equal(idx.counts.works, res.counts.works);

    const skill = JSON.parse(await readFile(path.join(tmp, 'api', 'skill.json'), 'utf8'));
    assert.equal(skill.encoding, 'utf-8');
    assert.equal(skill.references.length, 4);

    const html = await readFile(path.join(tmp, 'api', 'works.html'), 'utf8');
    assert.ok(html.includes('<table>') && html.includes('Prompt Anatomy Studio'));
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});
