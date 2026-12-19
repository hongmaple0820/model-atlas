import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateBrandPng } from '../scripts/lib/png-icon.mjs';
import { buildStaticApi } from '../scripts/build-api.mjs';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));

test('generateBrandPng outputs valid PNG binary with requested dimensions', () => {
  const buf = generateBrandPng(192);
  assert.equal(buf[0], 137);
  assert.equal(buf[1], 80); // P
  assert.equal(buf[2], 78); // N
  assert.equal(buf[3], 71); // G
  assert.equal(buf.readUInt32BE(16), 192);
  assert.equal(buf.readUInt32BE(20), 192);
});

test('skills/ exposes a single canonical model-atlas skill with absolute URLs and merged curation rules', async () => {
  const entries = await readdir(path.join(rootDir, 'skills'), { withFileTypes: true });
  const skillDirs = entries.filter(e => e.isDirectory()).map(e => e.name);
  assert.deepEqual(skillDirs, ['model-atlas'], 'only one canonical skill directory should exist (legacy modelatlas-curator merged)');

  const skillMd = await readFile(path.join(rootDir, 'skills', 'model-atlas', 'SKILL.md'), 'utf8');
  assert.ok(skillMd.includes('https://atlas.hongmaple.top/api/skill.json'), 'SKILL.md must use absolute HTTPS URLs');
  assert.ok(skillMd.includes('https://atlas.hongmaple.top/skills/model-atlas/references/submit.md'), 'SKILL.md must link absolute references');

  const submitRef = await readFile(path.join(rootDir, 'skills', 'model-atlas', 'references', 'submit.md'), 'utf8');
  assert.ok(submitRef.includes('9-Step Curation & Review Procedure') && submitRef.includes('Safety Boundaries'), 'merged curation rules must exist in references/submit.md');
});

test('buildStaticApi generates UTF-8 JSON endpoints, install prompts and HTML mirrors', async () => {
  const tmp = await mkdtemp(path.join(os.tmpdir(), 'atlas-api-test-'));
  try {
    const res = await buildStaticApi({ outDir: tmp, siteUrl: 'https://atlas.hongmaple.top/', buildId: 'test123' });
    assert.ok(res.counts.works >= 200);
    assert.ok(res.counts.hostedDemos >= 4);

    const idx = JSON.parse(await readFile(path.join(tmp, 'api', 'index.json'), 'utf8'));
    assert.equal(idx.edition, 4);
    assert.equal(idx.authRequired, false);
    assert.equal(idx.counts.works, res.counts.works);
    assert.equal(idx.skill.id, 'model-atlas');
    assert.ok(idx.skill.installCli.includes('npx skills add'));

    const skill = JSON.parse(await readFile(path.join(tmp, 'api', 'skill.json'), 'utf8'));
    assert.equal(skill.encoding, 'utf-8');
    assert.equal(skill.version, '4.0.0');
    assert.equal(skill.references.length, 4);
    assert.ok(skill.references.every(r => /^https:\/\/atlas\.hongmaple\.top\//.test(r.url)));
    assert.ok(skill.installPromptZh.includes('api/skill.json') && skill.installPromptEn.includes('api/skill.html'));

    const html = await readFile(path.join(tmp, 'api', 'works.html'), 'utf8');
    assert.ok(html.includes('<table>') && html.includes('Prompt Anatomy Studio'));
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});
