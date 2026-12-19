#!/usr/bin/env node
/**
 * ModelAtlas Edition 4 · One-Command Sync & Drift Guard (inspired by ai-game-box/tools/sync.mjs)
 *
 * Ensures single-source-of-truth parity across:
 *   1. Catalog & hosted lab validation
 *   2. Full unit test suite
 *   3. Static site + Agent API + HTML mirrors + PWA PNG icons + per-work OG SVG build
 *   4. Zero-drift parity verification across dist/ outputs
 *
 * Usage:
 *   node scripts/sync.mjs          # validate + test + rebuild + verify
 *   node scripts/sync.mjs --check  # verify existing dist/ parity without rebuilding (CI gate)
 */
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const CHECK_ONLY = process.argv.includes('--check');

function run(label, args) {
  console.log('\n▶ ' + label);
  const r = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) {
    console.error('✖ Failed at: ' + label);
    process.exit(r.status || 1);
  }
}

const testFiles = readdirSync(path.join(root, 'tests'))
  .filter(f => f.endsWith('.test.mjs'))
  .sort()
  .map(f => path.join('tests', f));

console.log('ModelAtlas Edition 4 Sync' + (CHECK_ONLY ? ' [check-only]' : ''));
run('[1/4] Validate catalog schema & relationships', ['scripts/validate-catalog.mjs']);
run('[2/4] Validate hosted-static interactive labs', ['scripts/validate-showcases.mjs']);
run('[3/4] Run unit test suite', ['--test', ...testFiles]);
if (!CHECK_ONLY) {
  run('[4/4] Build static site, Agent API, OG SVGs & PWA icons', ['scripts/build-site.mjs']);
}
run('[Verify] Dist & zero-drift parity gate', ['scripts/check-dist.mjs']);

const { works, authors, collections } = await loadData();
const idx = JSON.parse(await readFile(path.join(root, 'dist', 'api', 'index.json'), 'utf8'));
console.log('\n✓ Sync verified — ' + works.length + ' works (' + idx.counts.hostedDemos + ' hosted labs), ' + authors.length + ' authors, ' + collections.length + ' collections, build=' + idx.buildId);
