# Agent integration guide / Agent 接入指南

ModelAtlas is a static site. Agents can read the same data the website uses; there is no API key and no server. MCP tools are **not implemented yet** — do not advertise them as available.

## Machine-readable outputs (built by `node scripts/build-site.mjs`)
- `data/catalog.js` — `window.MODELATLAS_AUTHORS`, `window.MODELATLAS_CATALOG` (works, schema v2).
- `data/collections.js` — `window.MODELATLAS_COLLECTIONS`.
- `data/models.js` / `data/providers.js` — supporting model registry.
- `feed.json` — JSON Feed 1.1 of all works (title, url, summary, date_modified, tags, authors).
- `feed.xml` — RSS 2.0 equivalent.
- `llms.txt` — plain-text index of pages and works.
- `sitemap.xml`, `robots.txt` — discovery.
- `work/<id>/index.html` — static shell with canonical URL, OG tags and JSON-LD `CreativeWork`.

## Suggested agent workflow
1. Fetch `data/catalog.js` or `feed.json` from the deployed site (or read the repo file).
2. Filter works by `category`, `tags`, `demo.mode`, `status` or `hasOriginalPrompt`; never assume a work has an original prompt unless `originalPrompt.text` exists.
3. Send users to the work URL (`work/<id>/` in built output, `item.html?id=<id>` in source mode) or the external `demo.previewUrl`.
4. Quote `originalPrompt.text` verbatim with its `language`, `attribution`, `sourceUrl` and the work's licence. Label `prompt` (editorial/adapted) separately.
5. Respect `status`: `community-reported` is not independently verified; `illustrative` is a format example.

## Example: read the catalog with Node
```js
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source = await readFile('docs/data/catalog.js', 'utf8');
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const works = sandbox.window.MODELATLAS_CATALOG;
const playable = works.filter(w => w.demo?.mode === 'hosted-static');
console.log(playable.map(w => w.id + ' -> ' + w.demo.hostedPath));
```

## Portable agent skills
The `skills/` directory keeps portable `SKILL.md` packages (host-neutral core, bounded permissions, no vendor lock-in). Host-specific files may only add metadata, never change behaviour. Do not hard-code unverified host paths.

## Roadmap status
- Static exports: available now (above).
- MCP server / callable API: planned, not available. Any future tool must be implemented and tested before it is documented as available.
