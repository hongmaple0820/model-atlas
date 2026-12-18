import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';
import { MODE_KEYS, PLATFORM_KEYS, CATEGORY_KEYS, STATUS_KEYS } from '../docs/assets/js/core/constants.js';
import { parseVideo, isAllowedEmbed, platformMatches, safeUrl } from '../docs/assets/js/data/media.js';

const docsDir = path.resolve(fileURLToPath(new URL('../docs/', import.meta.url)));
const { works, authors, collections, models, providers } = await loadData();

const KEBAB = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const URL_FIELDS = ['previewUrl', 'externalUrl', 'embedUrl', 'videoUrl'];
const LINK_FIELDS = ['creatorProfile', 'creatorWebsite', 'website', 'sourceCode', 'originalPost', 'documentation', 'externalDemo', 'video'];

async function exists(rel) {
  try { const info = await stat(path.join(docsDir, rel)); return info.isFile(); } catch { return false; }
}

function isHttps(v) { return typeof v === 'string' && /^https:\/\//i.test(v); }

// ---- authors ----
assert.ok(Array.isArray(authors) && authors.length > 0, 'MODELATLAS_AUTHORS must be a non-empty array');
const authorIds = new Set();
for (const a of authors) {
  assert.match(a.id || '', KEBAB, 'author id must be kebab-case');
  assert.ok(!authorIds.has(a.id), 'duplicate author id ' + a.id);
  authorIds.add(a.id);
  assert.ok(a.name && a.name.trim(), 'author ' + a.id + ' needs a name');
  for (const f of ['website', 'github', 'contact', 'profileUrl']) if (a[f] !== undefined) assert.ok(isHttps(a[f]), 'author ' + a.id + ': ' + f + ' must be HTTPS');
}

// ---- providers / models (supporting registry) ----
assert.ok(Array.isArray(providers) && providers.length > 0, 'provider registry must not be empty');
const providerIds = new Set();
for (const p of providers) {
  assert.match(p.id || '', KEBAB, 'provider id must be kebab-case');
  assert.ok(!providerIds.has(p.id), 'duplicate provider id ' + p.id);
  providerIds.add(p.id);
  assert.ok(p.name && p.name.trim(), 'provider ' + p.id + ' needs a name');
  for (const f of ['website', 'modelDirectory', 'documentation']) assert.ok(isHttps(p[f]), 'provider ' + p.id + ': ' + f + ' must be HTTPS');
  assert.ok(p.notes && p.notesZh, 'provider ' + p.id + ': bilingual notes required');
  assert.match(p.reviewedAt || '', DATE, 'provider ' + p.id + ': reviewedAt must be YYYY-MM-DD');
}

assert.ok(Array.isArray(models) && models.length > 0, 'model registry must not be empty');
const modelIds = new Set();
for (const m of models) {
  assert.match(m.id || '', KEBAB, 'model id must be kebab-case');
  assert.ok(!modelIds.has(m.id), 'duplicate model id ' + m.id);
  modelIds.add(m.id);
  assert.ok(providerIds.has(m.providerId), 'model ' + m.id + ': providerId must reference a registered provider');
  for (const f of ['name', 'modelId', 'family', 'releaseVersion', 'license', 'summary', 'summaryZh']) assert.ok(typeof m[f] === 'string' && m[f].trim(), 'model ' + m.id + ': ' + f + ' required');
  for (const f of ['officialUrl', 'specsSourceUrl']) assert.ok(isHttps(m[f]), 'model ' + m.id + ': ' + f + ' must be HTTPS');
  assert.match(m.reviewedAt || '', DATE, 'model ' + m.id + ': reviewedAt must be YYYY-MM-DD');
  assert.ok(Array.isArray(m.inputModalities) && m.inputModalities.length, 'model ' + m.id + ': inputModalities required');
  assert.ok(Array.isArray(m.outputModalities) && m.outputModalities.length, 'model ' + m.id + ': outputModalities required');
  assert.ok(['proprietary-api', 'open-weights', 'open-api', 'local'].includes(m.accessType), 'model ' + m.id + ': invalid accessType');
  assert.ok(['active', 'preview', 'deprecated', 'retired', 'unknown'].includes(m.lifecycle), 'model ' + m.id + ': invalid lifecycle');
  assert.ok(['vendor-claim', 'community-reported', 'independently-tested'].includes(m.sourceType), 'model ' + m.id + ': invalid sourceType');
}

// ---- works ----
assert.ok(Array.isArray(works) && works.length > 0, 'MODELATLAS_CATALOG must be a non-empty array');
const workIds = new Set();
const ALLOWED_RELATIONS = new Set(['derivedFrom', 'inspiredBy', 'basedOn', 'integrates', 'supersedes', 'related']);

for (const w of works) {
  const where = 'work ' + (w && w.id ? w.id : '#');
  assert.match(w.id || '', KEBAB, where + ': id must be kebab-case');
  assert.ok(!workIds.has(w.id), where + ': duplicate id');
  workIds.add(w.id);
  assert.equal(w.type, 'work', where + ': type must be "work" (legacy demo/prompt/workflow types are retired)');
  assert.ok(CATEGORY_KEYS.includes(w.category), where + ': invalid category ' + w.category);
  assert.ok(STATUS_KEYS.includes(w.status), where + ': invalid status ' + w.status);
  for (const f of ['title', 'titleZh', 'summary', 'summaryZh']) assert.ok(typeof w[f] === 'string' && w[f].trim(), where + ': ' + f + ' is required (bilingual content required)');
  assert.ok(Array.isArray(w.tags), where + ': tags must be an array');
  assert.ok(authorIds.has(w.authorId), where + ': authorId must reference a registered author');
  assert.ok(w.attribution && ['original', 'adapted', 'curated'].includes(w.attribution.workType), where + ': attribution.workType must be original, adapted or curated');
  assert.ok(w.attribution.submittedBy && w.attribution.license, where + ': submittedBy and license are required');
  if (w.attribution.upstreamSource !== undefined) assert.ok(isHttps(w.attribution.upstreamSource), where + ': upstreamSource must be HTTPS');
  assert.match(w.version || '', SEMVER, where + ': version must be semver');
  assert.match(w.updatedAt || '', DATE, where + ': updatedAt must be YYYY-MM-DD');
  assert.ok(Array.isArray(w.changelog) && w.changelog.length > 0, where + ': changelog required');
  assert.ok(w.changelog.some(c => c.version === w.version), where + ': changelog must include current version');
  for (const c of w.changelog) { assert.match(c.version || '', SEMVER, where + ': bad changelog version'); assert.match(c.date || '', DATE, where + ': bad changelog date'); assert.ok(c.note && c.note.trim(), where + ': changelog note required'); }
  assert.ok(Array.isArray(w.relations), where + ': relations must be an array');
  for (const r of w.relations) { assert.ok(ALLOWED_RELATIONS.has(r.type), where + ': unsupported relation type ' + r.type); assert.ok(typeof r.targetId === 'string' && r.targetId && r.targetId !== w.id, where + ': relation targetId invalid'); }
  assert.ok(isHttps(w.source), where + ': source must be HTTPS');
  if (w.editorialPick !== undefined) assert.equal(typeof w.editorialPick, 'boolean', where + ': editorialPick must be boolean');
  for (const c of w.contributors || []) { assert.ok(c.name && c.name.trim(), where + ': contributor name required'); if (c.url) assert.ok(isHttps(c.url), where + ': contributor url must be HTTPS'); }

  if (w.demo !== undefined) {
    const d = w.demo;
    assert.ok(d && typeof d === 'object', where + ': demo must be an object');
    assert.ok(MODE_KEYS.includes(d.mode), where + ': unsupported demo.mode ' + d.mode);
    assert.ok(PLATFORM_KEYS.includes(d.platform), where + ': unsupported demo.platform ' + d.platform);
    for (const f of URL_FIELDS) if (d[f] !== undefined) assert.ok(isHttps(d[f]), where + ': demo.' + f + ' must be HTTPS');
    if (d.coverImage !== undefined) {
      if (isHttps(d.coverImage)) { /* external cover allowed */ }
      else { assert.match(d.coverImage, /^assets\/covers\/[a-z0-9._-]+$/i, where + ': local coverImage must live under assets/covers/'); assert.ok(await exists(d.coverImage), where + ': coverImage file not found: ' + d.coverImage); }
    }
    const launchUrl = d.previewUrl || d.externalUrl || d.videoUrl || (w.links && (w.links.externalDemo || w.links.video));
    if (launchUrl && d.platform !== 'custom' && d.platform !== 'other' && isHttps(launchUrl)) {
      assert.ok(platformMatches(d.platform, launchUrl), where + ': platform ' + d.platform + ' does not match URL ' + launchUrl);
    }
    if (d.mode === 'hosted-static') {
      assert.match(d.hostedPath || '', /^demos\/[a-z0-9-]+\/[a-z0-9-]+\/$/, where + ': hostedPath must be demos/<category>/<slug>/');
      const entry = d.entryFile || 'index.html';
      assert.match(entry, /^[a-zA-Z0-9_./-]+$/, where + ': entryFile must be a safe relative path');
      assert.ok(!entry.split('/').includes('..') && !entry.startsWith('/'), where + ': entryFile must stay inside the demo directory');
      assert.ok(await exists(d.hostedPath + entry), where + ': hosted demo entry not found: docs/' + d.hostedPath + entry);
    } else if (d.mode === 'external-site' || d.mode === 'video') {
      assert.ok(isHttps(d.previewUrl || d.externalUrl || d.videoUrl || (w.links && (w.links.externalDemo || w.links.video))), where + ': ' + d.mode + ' needs a public HTTPS experience URL');
    }
    if (d.mode === 'video' && d.embedUrl !== undefined) {
      assert.equal(d.embedAllowed, true, where + ': video embedUrl requires embedAllowed: true');
      assert.ok(isAllowedEmbed(d.embedUrl), where + ': video embed host not allowlisted');
      const parsed = parseVideo(launchUrl);
      assert.ok(parsed, where + ': video platform URL not parseable: ' + launchUrl);
    }
    if (d.mode === 'interactive-embed' && d.embedUrl !== undefined) {
      assert.equal(d.embedAllowed, true, where + ': interactive embedUrl requires embedAllowed: true');
      assert.ok(isAllowedEmbed(d.embedUrl), where + ': interactive embed host not allowlisted');
    }
    if (d.embedAllowed !== undefined) assert.equal(typeof d.embedAllowed, 'boolean', where + ': embedAllowed must be boolean');
    if (d.gallery !== undefined) {
      assert.ok(Array.isArray(d.gallery) && d.gallery.length > 0, where + ': gallery must be a non-empty array');
      for (const g of d.gallery) {
        assert.ok(g && typeof g.alt === 'string' && g.alt.trim(), where + ': every gallery image needs alt text');
        if (isHttps(g.src)) continue;
        assert.match(g.src || '', /^assets\/[a-zA-Z0-9_./-]+$/, where + ': local gallery src must live under assets/');
        assert.ok(!g.src.split('/').includes('..'), where + ': gallery src cannot escape assets/');
        assert.ok(await exists(g.src), where + ': gallery asset not found: ' + g.src);
      }
    }
  }

  if (w.links !== undefined) {
    assert.ok(w.links && typeof w.links === 'object' && !Array.isArray(w.links), where + ': links must be an object');
    for (const [k, v] of Object.entries(w.links)) { assert.ok(LINK_FIELDS.includes(k), where + ': unsupported link field ' + k); assert.ok(isHttps(v), where + ': links.' + k + ' must be HTTPS'); }
  }

  if (w.originalPrompt !== undefined) {
    const p = w.originalPrompt;
    assert.ok(p && typeof p.text === 'string' && p.text.trim(), where + ': originalPrompt.text required');
    assert.ok(p.language && p.language.trim(), where + ': originalPrompt.language required');
    assert.ok(['creator-supplied', 'source-quoted', 'community-submitted'].includes(p.attribution), where + ': originalPrompt.attribution invalid');
    if (p.sourceUrl !== undefined) assert.ok(isHttps(p.sourceUrl), where + ': originalPrompt.sourceUrl must be HTTPS');
  }

  if (w.prompt !== undefined) {
    assert.ok(typeof w.prompt === 'string' && w.prompt.trim(), where + ': prompt must be a non-empty string');
    const declared = new Map((w.variables || []).map(v => [v.name, v]));
    for (const v of w.variables || []) { assert.match(v.name || '', /^[a-zA-Z0-9_]+$/, where + ': invalid variable name ' + v.name); assert.ok(v.label && v.label.trim(), where + ': variable ' + v.name + ' needs a label'); }
    for (const m of w.prompt.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g)) assert.ok(declared.has(m[1]), where + ': undeclared prompt variable ' + m[1]);
  }

  if (w.models !== undefined) {
    assert.ok(Array.isArray(w.models), where + ': models must be an array');
    for (const model of w.models) assert.ok(typeof model === 'string' && model.trim(), where + ': each model must be a non-empty string');
  }
  if (w.stats !== undefined) {
    const s = w.stats;
    assert.ok(s && typeof s === 'object' && !Array.isArray(s), where + ': stats must be an object');
    assert.ok(typeof s.source === 'string' && s.source.trim(), where + ': stats.source required');
    assert.match(s.fetchedAt || '', DATE, where + ': stats.fetchedAt must be YYYY-MM-DD');
    if (s.sourceUrl !== undefined) assert.ok(isHttps(s.sourceUrl), where + ': stats.sourceUrl must be HTTPS');
    for (const [k, val] of Object.entries(s)) if (!['source', 'fetchedAt', 'sourceUrl'].includes(k)) assert.ok(Number.isFinite(val) && val >= 0, where + ': stats.' + k + ' must be a non-negative number');
  }
  if (w.status === 'verified') assert.ok(typeof w.reproduction === 'string' && w.reproduction.trim(), where + ': verified works require a reproduction note');
  if (w.evidence !== undefined) assert.ok(typeof w.evidence === 'string' && w.evidence.trim(), where + ': evidence must be a non-empty string');
}

for (const w of works) {
  for (const r of w.relations) assert.ok(workIds.has(r.targetId) || modelIds.has(r.targetId), 'work ' + w.id + ': relation target not found: ' + r.targetId);
}
for (const m of models) {
  for (const r of m.relations || []) {
    if (r.targetType === 'work' || r.targetType === 'prompt' || r.targetType === 'demo' || r.targetType === 'workflow' || r.targetType === 'skill') {
      if (workIds.has(r.targetId)) continue;
      // legacy catalog targets may be empty; only assert when the id looks like a catalog id
      assert.ok(typeof r.targetId === 'string' && r.targetId, 'model ' + m.id + ': relation targetId required');
    }
  }
}

// ---- collections ----
assert.ok(Array.isArray(collections), 'MODELATLAS_COLLECTIONS must be an array');
const collectionIds = new Set();
for (const c of collections) {
  assert.match(c.id || '', KEBAB, 'collection id must be kebab-case');
  assert.ok(!collectionIds.has(c.id), 'duplicate collection id ' + c.id);
  collectionIds.add(c.id);
  assert.ok(c.title && c.titleZh, 'collection ' + c.id + ': bilingual title required');
  assert.ok(c.description, 'collection ' + c.id + ': description required');
  assert.ok(Array.isArray(c.workIds) && c.workIds.length > 0, 'collection ' + c.id + ': workIds required');
  for (const id of c.workIds) assert.ok(workIds.has(id), 'collection ' + c.id + ': unknown work id ' + id);
}

const hosted = works.filter(w => w.demo && w.demo.mode === 'hosted-static').length;
console.log('ModelAtlas catalog validation passed: ' + works.length + ' works, ' + authors.length + ' authors, ' + collections.length + ' collections, ' + hosted + ' hosted demos, ' + models.length + ' model records.');
