import { readFile } from "node:fs/promises";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = await readFile(new URL("../docs/data/catalog.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { timeout: 1000 });
const providersSource = await readFile(new URL("../docs/data/providers.js", import.meta.url), "utf8");
const providerSandbox = { window: {} };
vm.runInNewContext(providersSource, providerSandbox, { timeout: 1000 });
const providers = providerSandbox.window.MODELATLAS_PROVIDERS;
assert.ok(Array.isArray(providers) && providers.length > 0, "provider registry must not be empty");
const providerIds = new Set();
for (const provider of providers) {
  assert.match(provider.id || "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/, "provider id must be kebab-case");
  assert.ok(!providerIds.has(provider.id), `duplicate provider id ${provider.id}`);
  providerIds.add(provider.id);
  assert.ok(provider.name && provider.name.trim(), `provider ${provider.id} needs a name`);
  for (const field of ["website", "modelDirectory", "documentation"]) {
    assert.match(provider[field] || "", /^https:\/\//, `provider ${provider.id}: ${field} must be HTTPS`);
  }
  assert.ok(provider.notes && provider.notesZh, `provider ${provider.id}: bilingual editorial notes are required`);
  assert.match(provider.reviewedAt || "", /^\d{4}-\d{2}-\d{2}$/, `provider ${provider.id}: reviewedAt must be YYYY-MM-DD`);
}

const modelsSource = await readFile(new URL("../docs/data/models.js", import.meta.url), "utf8");
const modelSandbox = { window: {} };
vm.runInNewContext(modelsSource, modelSandbox, { timeout: 1000 });
const models = modelSandbox.window.MODELATLAS_MODELS;
assert.ok(Array.isArray(models), "model registry must define window.MODELATLAS_MODELS");
assert.ok(models.length > 0, "model registry must not be empty");
const modelIds = new Set();
const relationTypes = new Set(["tested-with", "recommended-by-publisher", "compatible-with", "derived-from", "inspired-by", "integrates", "supersedes", "related"]);
const relationTargetTypes = new Set(["model", "prompt", "demo", "workflow", "skill"]);
const relationEvidenceTypes = new Set(["vendor-claim", "community-report", "independently-reproduced"]);
function validateRelations(relations, where, sourceId, knownTargets) {
  assert.ok(Array.isArray(relations), `${where}: relations must be an array (use [] when none are verified)`);
  const seen = new Set();
  for (const relation of relations) {
    assert.ok(relationTypes.has(relation.type), `${where}: unsupported relation type ${relation.type}`);
    assert.ok(relationTargetTypes.has(relation.targetType), `${where}: unsupported relation targetType ${relation.targetType}`);
    assert.ok(relation.targetId && relation.targetId !== sourceId, `${where}: relation targetId is required and cannot reference itself`);
    assert.ok(relationEvidenceTypes.has(relation.evidenceType), `${where}: relation evidenceType must identify evidence quality`);
    assert.ok(typeof relation.sourceUrl === "string" && relation.sourceUrl.startsWith("https://"), `${where}: relation sourceUrl must be HTTPS`);
    assert.ok(relation.note && relation.note.trim(), `${where}: relation note is required`);
    const key = [relation.type, relation.targetType, relation.targetId].join(":");
    assert.ok(!seen.has(key), `${where}: duplicate relation ${key}`);
    seen.add(key);
    if (knownTargets?.[relation.targetType]) assert.ok(knownTargets[relation.targetType].has(relation.targetId), `${where}: relation target ${relation.targetType}:${relation.targetId} does not exist`);
  }
}
const exactModelIds = new Set();
const allowedModalities = new Set(["text", "image", "audio", "video", "document", "spatial"]);
const allowedAccessTypes = new Set(["proprietary-api", "open-weights", "open-api", "local"]);
const allowedLifecycles = new Set(["active", "preview", "deprecated", "retired", "unknown"]);
for (const [index, model] of models.entries()) {
  const where = `model record #${index + 1}`;
  assert.match(model.id || "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${where}: id must be kebab-case`);
  assert.ok(!modelIds.has(model.id), `${where}: duplicate model record id ${model.id}`);
  modelIds.add(model.id);
  assert.ok(providerIds.has(model.providerId), `${where}: providerId must reference a registered provider`);
  assert.ok(model.name && model.name.trim(), `${where}: name is required`);
  assert.ok(model.modelId && model.modelId.trim(), `${where}: exact modelId is required`);
  assert.ok(!exactModelIds.has(model.modelId), `${where}: duplicate exact modelId ${model.modelId}`);
  exactModelIds.add(model.modelId);
  assert.ok(model.family && model.releaseVersion, `${where}: family and releaseVersion are required`);
  assert.ok(allowedLifecycles.has(model.lifecycle), `${where}: invalid lifecycle`);
  assert.ok(allowedAccessTypes.has(model.accessType), `${where}: invalid accessType`);
  assert.ok(["open", "closed", "unknown"].includes(model.weights), `${where}: weights must be open, closed, or unknown`);
  assert.ok(Array.isArray(model.inputModalities) && model.inputModalities.length, `${where}: inputModalities are required`);
  assert.ok(Array.isArray(model.outputModalities) && model.outputModalities.length, `${where}: outputModalities are required`);
  for (const modality of [...model.inputModalities, ...model.outputModalities]) assert.ok(allowedModalities.has(modality), `${where}: unsupported modality ${modality}`);
  assert.ok(Array.isArray(model.capabilities), `${where}: capabilities must be an array`);
  assert.ok(Array.isArray(model.accessChannels) && model.accessChannels.length, `${where}: accessChannels are required`);
  assert.ok(model.license && model.license.trim(), `${where}: license/access terms must be stated`);
  assert.ok(model.summary && model.summaryZh, `${where}: bilingual summaries are required`);
  assert.match(model.officialUrl || "", /^https:\/\//, `${where}: officialUrl must be HTTPS`);
  assert.match(model.specsSourceUrl || "", /^https:\/\//, `${where}: specsSourceUrl must be HTTPS`);
  assert.ok(["vendor-claim", "community-reported", "independently-tested"].includes(model.sourceType), `${where}: sourceType must identify evidence class`);
  assert.match(model.reviewedAt || "", /^\d{4}-\d{2}-\d{2}$/, `${where}: reviewedAt must be YYYY-MM-DD`);
  if (model.contextWindow !== undefined) assert.ok(Number.isInteger(model.contextWindow) && model.contextWindow > 0, `${where}: contextWindow must be a positive integer`);
  if (model.maxOutput !== undefined) assert.ok(Number.isInteger(model.maxOutput) && model.maxOutput > 0, `${where}: maxOutput must be a positive integer`);
  if (model.pricing !== undefined) {
    assert.ok(Number.isFinite(model.pricing.inputPerMillionUsd) && model.pricing.inputPerMillionUsd >= 0, `${where}: input price must be non-negative`);
    assert.ok(Number.isFinite(model.pricing.outputPerMillionUsd) && model.pricing.outputPerMillionUsd >= 0, `${where}: output price must be non-negative`);
  }
  if (model.pricing !== undefined) {
    assert.ok(model.pricing.inputPerMillionUsd !== undefined && model.pricing.outputPerMillionUsd !== undefined, `${where}: input and output prices must be provided together`);
    if (model.pricing.note !== undefined) assert.ok(typeof model.pricing.note === "string" && model.pricing.note.trim(), `${where}: pricing note must be a non-empty string`);
  }
  if (model.specsSourceUrl) assert.match(model.specsSourceUrl, /^https:\/\//, `${where}: specsSourceUrl must be HTTPS`);
  validateRelations(model.relations, where, model.id, null);
}

const entries = sandbox.window.MODELATLAS_CATALOG;
const authors = sandbox.window.MODELATLAS_AUTHORS || [];
assert.ok(Array.isArray(entries), "catalog must define window.MODELATLAS_CATALOG");
assert.ok(entries.length > 0, "catalog must not be empty");

const allowedTypes = new Set(["demo", "prompt", "workflow", "skill"]);
const allowedStatuses = new Set(["verified", "community-reported", "illustrative", "needs-review"]);
const ids = new Set();
const authorIds = new Set();
for (const author of authors) {
  assert.match(author.id || "", /^[a-z0-9]+(?:-[a-z0-9]+)*$/, "author id must be kebab-case");
  assert.ok(!authorIds.has(author.id), `duplicate author id ${author.id}`);
  authorIds.add(author.id);
  assert.ok(author.name && author.name.trim(), `author ${author.id} needs a display name`);
  for (const field of ["website", "github", "contact", "profileUrl"]) if (author[field]) assert.ok(author[field].startsWith("https://"), `author ${author.id}: ${field} must be a public HTTPS URL`);
}
for (const [index, entry] of entries.entries()) {
  const where = `catalog entry #${index + 1}`;
  assert.equal(typeof entry.id, "string", `${where}: id is required`);
  assert.match(entry.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${where}: id must be kebab-case`);
  assert.ok(!ids.has(entry.id), `${where}: duplicate id ${entry.id}`);
  ids.add(entry.id);
  if (["demo", "prompt"].includes(entry.type)) {
    assert.ok(authorIds.has(entry.authorId), `${where}: authorId must reference a public author profile`);
    assert.ok(entry.attribution && ["original", "adapted", "curated"].includes(entry.attribution.workType), `${where}: attribution.workType must be original, adapted, or curated`);
    assert.ok(entry.attribution.submittedBy && entry.attribution.license, `${where}: submitter and content license are required`);
  }
  validateRelations(entry.relations, where, entry.id, { model: modelIds });
  for (const contributor of entry.contributors || []) {
    assert.ok(contributor.name && contributor.name.trim(), `${where}: contributor needs a name`);
    if (contributor.url) assert.ok(contributor.url.startsWith("https://"), `${where}: contributor profile must use HTTPS`);
  }
  assert.ok(allowedTypes.has(entry.type), `${where}: unsupported type ${entry.type}`);
  assert.ok(allowedStatuses.has(entry.status), `${where}: unsupported status ${entry.status}`);
  assert.ok(entry.title && entry.summary, `${where}: title and summary are required`);
  if (["demo", "prompt"].includes(entry.type)) {
    assert.match(entry.version || "", /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, `${where}: version must use semantic version format`);
    assert.match(entry.updatedAt || "", /^\d{4}-\d{2}-\d{2}$/, `${where}: updatedAt must be YYYY-MM-DD`);
    assert.ok(Array.isArray(entry.changelog) && entry.changelog.length > 0, `${where}: changelog must contain at least one release`);
    assert.ok(entry.changelog.some(release => release.version === entry.version), `${where}: changelog must include the current version`);
    for (const release of entry.changelog) {
      assert.match(release.version || "", /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, `${where}: invalid changelog version`);
      assert.match(release.date || "", /^\d{4}-\d{2}-\d{2}$/, `${where}: changelog date must be YYYY-MM-DD`);
      assert.ok(release.note && release.note.trim(), `${where}: changelog note is required`);
    }
    assert.ok(Array.isArray(entry.relations), `${where}: relations must be an array`);
  }
  assert.ok(Array.isArray(entry.tags), `${where}: tags must be an array`);
  assert.match(entry.source || "", /^https:\/\//, `${where}: source must be an HTTPS URL`);
  if (entry.type === "prompt") {
    assert.ok(entry.prompt && entry.prompt.trim(), `${where}: prompt body is required`);
    const declared = new Set((entry.variables || []).map(v => v.name));
    for (const variable of entry.prompt.matchAll(/{{\s*([a-zA-Z0-9_]+)\s*}}/g)) {
      assert.ok(declared.has(variable[1]), `${where}: undeclared prompt variable ${variable[1]}`);
    }
    for (const v of entry.variables || []) {
      assert.match(v.name || "", /^[a-zA-Z0-9_]+$/, `${where}: invalid variable name`);
      assert.ok(v.label, `${where}: variable ${v.name} needs a label`);
    }
  }
  const urlFields = ["previewUrl", "embedUrl", "externalUrl", "coverImage"];
  if (entry.demo !== undefined) {
    assert.ok(entry.type === "demo" && entry.demo && typeof entry.demo === "object", `${where}: demo presentation metadata is only valid on demo entries`);
    assert.ok(["hosted-static", "external-site", "video", "image-gallery", "interactive-embed"].includes(entry.demo.mode), `${where}: unsupported demo.mode`);
    for (const field of urlFields) if (entry.demo[field] !== undefined) assert.match(entry.demo[field], /^https:\/\//, `${where}: demo.${field} must be HTTPS`);
    if (entry.demo.embedUrl) assert.equal(entry.demo.embedAllowed, true, `${where}: embedUrl requires explicit embedAllowed consent/verification`);
    if (entry.demo.embedAllowed !== undefined) assert.equal(typeof entry.demo.embedAllowed, "boolean", `${where}: embedAllowed must be boolean`);
    if (entry.demo.entryFile !== undefined) {
      assert.match(entry.demo.entryFile, /^[a-zA-Z0-9_./-]+$/, `${where}: entryFile must be a relative path`);
      assert.ok(!entry.demo.entryFile.split("/").includes("..") && !entry.demo.entryFile.startsWith("/"), `${where}: entryFile cannot escape its demo directory`);
    }
    if (entry.demo.hostedPath !== undefined) {
      assert.match(entry.demo.hostedPath, /^demos\/[a-z0-9-]+\/[a-z0-9-]+\/$/, `${where}: hostedPath must point to a catalog-owned demos directory`);
    }
    if (entry.demo.platform !== undefined) assert.ok(["custom", "bilibili", "douyin", "x", "youtube", "vimeo", "github", "other"].includes(entry.demo.platform), `${where}: unsupported demo.platform`);
    if (entry.demo.mode === "hosted-static") assert.ok(entry.demo.hostedPath || entry.demo.previewUrl, `${where}: hosted-static demos need hostedPath or previewUrl`);
    if (entry.demo.mode === "external-site") assert.ok(entry.demo.previewUrl || entry.demo.externalUrl, `${where}: external-site demos need a previewUrl or externalUrl`);
    if (entry.demo.mode === "video") assert.ok(entry.demo.previewUrl || entry.demo.externalUrl, `${where}: video demos need a previewUrl or externalUrl`);
  }
  if (entry.links !== undefined) {
    assert.ok(entry.links && typeof entry.links === "object" && !Array.isArray(entry.links), `${where}: links must be an object`);
    for (const [field, value] of Object.entries(entry.links)) {
      assert.ok(["creatorProfile", "creatorWebsite", "website", "sourceCode", "originalPost", "documentation", "externalDemo", "video"].includes(field), `${where}: unsupported link field ${field}`);
      assert.match(value || "", /^https:\/\//, `${where}: links.${field} must be HTTPS`);
    }
  }
  if (entry.originalPrompt !== undefined) {
    assert.ok(entry.originalPrompt && typeof entry.originalPrompt.text === "string" && entry.originalPrompt.text.trim(), `${where}: originalPrompt.text is required`);
    assert.ok(["creator-supplied", "source-quoted", "community-submitted"].includes(entry.originalPrompt.attribution), `${where}: originalPrompt.attribution must identify provenance`);
    if (entry.originalPrompt.sourceUrl) assert.match(entry.originalPrompt.sourceUrl, /^https:\/\//, `${where}: originalPrompt.sourceUrl must be HTTPS`);
    assert.ok(entry.originalPrompt.language && entry.originalPrompt.language.trim(), `${where}: originalPrompt.language is required`);
  }
  if (entry.type === "demo" && entry.status === "verified") {
    assert.ok(entry.model && entry.testedAt && entry.reproduction, `${where}: verified demos require model, testedAt, and reproduction metadata`);
  }
}
const catalogTargets = { prompt: new Set(), demo: new Set(), workflow: new Set(), skill: new Set() };
for (const entry of entries) catalogTargets[entry.type]?.add(entry.id);
for (const entry of entries) validateRelations(entry.relations, `catalog entry ${entry.id}`, entry.id, { ...catalogTargets, model: modelIds });
for (const model of models) validateRelations(model.relations, `model ${model.id}`, model.id, { ...catalogTargets, model: modelIds });
console.log(`ModelAtlas catalog validation passed: ${entries.length} entries, ${ids.size} unique IDs.`);
