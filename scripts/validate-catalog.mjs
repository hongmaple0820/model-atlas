import { readFile } from "node:fs/promises";
import vm from "node:vm";
import assert from "node:assert/strict";

const source = await readFile(new URL("../docs/data/catalog.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { timeout: 1000 });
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
  for (const contributor of entry.contributors || []) {
    assert.ok(contributor.name && contributor.name.trim(), `${where}: contributor needs a name`);
    if (contributor.url) assert.ok(contributor.url.startsWith("https://"), `${where}: contributor profile must use HTTPS`);
  }
  assert.ok(allowedTypes.has(entry.type), `${where}: unsupported type ${entry.type}`);
  assert.ok(allowedStatuses.has(entry.status), `${where}: unsupported status ${entry.status}`);
  assert.ok(entry.title && entry.summary, `${where}: title and summary are required`);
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
  if (entry.type === "demo" && entry.status === "verified") {
    assert.ok(entry.model && entry.testedAt && entry.reproduction, `${where}: verified demos require model, testedAt, and reproduction metadata`);
  }
}
console.log(`ModelAtlas catalog validation passed: ${entries.length} entries, ${ids.size} unique IDs.`);
