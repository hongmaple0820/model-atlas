# Content taxonomy / 内容目录规范

ModelAtlas uses a small, predictable taxonomy. Keep content files portable and machine-readable.

```text
assets/brand/                 official logo, favicon, brand tokens
catalog/
  demos/<category>/<slug>/    index.html + static assets (hosted demo entry)
  prompts/<category>/<slug>/  PROMPT.md + metadata.yaml + assets/
  workflows/<category>/<slug>/ README.md + metadata.yaml + assets/
schemas/                      JSON schemas for catalog metadata
skills/<skill-name>/          SKILL.md + optional references/
docs/
  data/catalog.js             website content catalog (single source for cards)\n  data/providers.js           provider registry with canonical official links\n  models.html / providers.js  searchable provider directory
  templates/                  contribution templates
  guides/                     bilingual usage and integration guides
```

## Categories

- Demos: `image`, `video`, `audio`, `text`, `code`, `multimodal`, `3d`, `automation`, `research`.
- Prompts: `image`, `video`, `writing`, `coding`, `reasoning`, `audio`, `design`, `productivity`.
- Workflows: `content`, `development`, `research`, `knowledge`, `automation`.

## Stable IDs
Use `<category>-<short-slug>` as the content ID, e.g. `image-editorial-product-shot`. IDs are immutable once published; use redirects/aliases if a slug must change.

## Metadata contract
Every item must have: `id`, `title`, `summary`, `category`, `status`, `created`, `updated`, `author`, `tags`, `license`, `source`. Demos additionally need `model`, `settings`, `reproduction`, and `evidence`. Prompts additionally need `variables`, `prompt_file`, and `tested_models`.

## Creator profiles and attribution

The shared `window.MODELATLAS_AUTHORS` registry stores opt-in public creator profiles. Every demo and prompt references a profile via `authorId`; optional `contributors` credit co-authors. `attribution.workType` must be `original`, `adapted`, or `curated`; `submittedBy` and `license` are required. Optional public profile/contact links must use HTTPS and must be published only with the named person's consent. Keep original creator, submitter, verifier, and upstream source as distinct roles.

## Versioning and provenance graph

Published demos and prompts carry a semantic `version`, ISO `updatedAt`, an append-only `changelog`, and a `relations` array. Each relation uses a typed edge (`derivedFrom`, `inspiredBy`, `basedOn`, `integrates`, `supersedes`, or `related`) with a stable `targetId` and optional explanation. Targets must exist in the catalog; self-links and dangling references fail validation. Keep historical release notes rather than silently replacing published history. This static graph works on GitHub Pages without a backend.

## Asset rules
- Keep assets next to the item that uses them.
- Use descriptive kebab-case filenames and web-friendly formats (SVG, WebP, PNG, JPG).
- Include `ALT` text and source/license notes.
- Do not commit generated binaries that can be recreated cheaply unless they are the actual demo output.
- Never hotlink an asset without permission or a stable license.

## Quality and discovery
The website index at `docs/data/catalog.js` is the single source for gallery cards and showcase metadata. Each work may have internal static hosting, an external website, a video/social platform, or an image gallery. Keep full source notes and creator-provided prompt text in the item record or its canonical Markdown file. Never fabricate an experience URL or original prompt.


## Model and provider directory

The provider directory is a discovery index, not a benchmark or a mirror of vendor specifications. Each record must link to canonical official model and documentation pages. Do not hard-code fast-changing model availability, context limits, prices, or capability claims without a dated primary source and a review date. Individual model records should identify exact model/version, source URL, access date, modality, license/access conditions, and evidence scope. Clearly separate vendor-described capabilities from independently reproduced results.


## Platform information architecture

The website is organized around user jobs rather than repository documentation:
- Discover: a work-first entry point with searchable demos, creator links and original prompts.
- Works / Demos: internal static demos, external sites, social/video demonstrations and image galleries.
- Original prompts: preserve source wording and language; derivative/remixed prompts must be labelled separately.
- Creators & provenance: creator profile, project website, original post, source code and documentation.
- Workflows: repeatable multi-step recipes that explain how a work was made.
- Models & tools: supporting entities connected to works, not the primary homepage destination.
- Agent access: skills and machine-readable data; MCP/API must remain labelled planned until operationally implemented.

See [SHOWCASE_SCHEMA.md](SHOWCASE_SCHEMA.md) for the work-first data contract, delivery modes, attribution and static-demo security rules.

Do not display fabricated popularity counts, benchmark scores, model prices, user ratings or availability. When the data is not yet collected, show an honest empty or planned state.
