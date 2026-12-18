# Showcase item schema v2 / 作品数据规范

ModelAtlas is organized around the **work (作品)**. A work is one catalog entry that may carry several surfaces: an experience (`demo`), a verbatim original prompt (`originalPrompt`), an editorial/adapted prompt (`prompt` + `variables`), links and source code. Models, workflows and skills support works; they do not replace them.

All catalog data lives in `docs/data/catalog.js` as `window.MODELATLAS_CATALOG` (works) and `window.MODELATLAS_AUTHORS` (public profiles). Curated collections live in `docs/data/collections.js` as `window.MODELATLAS_COLLECTIONS`. The website reads these globals; the build and validators load the same files.

## Work record

```js
{
  id: 'kebab-case-id',            // stable, immutable once published
  type: 'work',                   // legacy demo/prompt/workflow types are retired
  category: 'image',              // image|video|audio|text|code|design|3d|automation|research|multimodal
  status: 'community-reported',   // verified|community-reported|illustrative|needs-review
  title: 'English title',
  titleZh: '中文标题',             // bilingual title + summary are required
  summary: 'One or two sentences.',
  summaryZh: '一两句话说明。',
  tags: ['image', 'prompt'],
  authorId: 'author-id',          // must exist in MODELATLAS_AUTHORS
  attribution: {
    workType: 'curated',          // original|adapted|curated
    submittedBy: 'ModelAtlas Editorial Team',
    license: 'See upstream terms',
    upstreamSource: 'https://…'   // optional
  },
  version: '1.0.0',
  updatedAt: '2026-12-18',
  changelog: [{ version: '1.0.0', date: '2026-12-18', note: 'Initial entry.' }],
  relations: [],                  // [{ type: 'related', targetId: 'other-work-id' }]
  editorialPick: false,           // optional; editorial selection only, never popularity
  models: ['Midjourney'],         // optional: model/tool names used by the work (drives the model filter)
  stats: { views: 3023685, likes: 12000, source: 'bilibili', sourceUrl: 'https://…', fetchedAt: '2026-12-18' }, // optional dated counts
  source: 'https://…',            // required canonical source (https)
  evidence: 'Community reported: …',  // optional plain-language evidence note
  demo: { … },                    // optional experience surface
  links: { … },                   // optional provenance links
  originalPrompt: { … },          // optional verbatim creator prompt
  prompt: '…', variables: [ … ]   // optional editorial/adapted prompt
}
```

### demo (experience surface)

`mode` is one of:
- `hosted-static` — static files under `docs/demos/<category>/<slug>/`. Requires `hostedPath` (`demos/<category>/<slug>/`) and `entryFile` (default `index.html`). Validator checks the entry file exists and that hosted demos contain no external scripts or insecure `http://` scripts.
- `external-site` — a creator-hosted site. Requires `previewUrl` or `externalUrl` (https). Always opens in a new tab; never embedded automatically.
- `video` — a video showcase. Requires a public HTTPS URL (`previewUrl`/`externalUrl`/`videoUrl`/`links.video`). For YouTube / Bilibili / Vimeo the theater shows a click-to-load facade; Douyin and X are external launch cards.
- `image-gallery` — still images; optional `gallery: [{ src, alt, caption? }]`. Local `src` must live under `assets/` and exist; every image needs `alt`.
- `interactive-embed` — only when `embedUrl` is on the allowlist (`youtube-nocookie.com`, `player.bilibili.com`, `player.vimeo.com`) and `embedAllowed: true`.

`platform` is one of `custom | bilibili | douyin | x | youtube | vimeo | github | other`. When a platform has known domains, the validator enforces that the experience URL matches the platform domain.

`coverImage` is optional: a local file under `assets/covers/` or an https URL. Works without covers get a deterministic typographic gradient placeholder — it is clearly not a screenshot.

### links

Allowed keys: `creatorProfile`, `creatorWebsite`, `website`, `sourceCode`, `originalPost`, `documentation`, `externalDemo`, `video`. All must be https.

### originalPrompt

```js
originalPrompt: {
  text: 'Exact creator wording, preserved verbatim.',
  language: 'en',
  attribution: 'source-quoted',   // creator-supplied|source-quoted|community-submitted
  sourceUrl: 'https://…'
}
```
- Preserve language, line breaks, placeholders and wording. Do not translate, rewrite or optimise.
- If no original prompt is available, omit the field; the UI says it is not recorded and never invents one.
- Derivative/adapted prompts belong in `prompt` (with `variables`), never in `originalPrompt`.

### prompt + variables (editorial/adapted)

`prompt` is a non-empty string using `{{variable_name}}` placeholders. Every placeholder must be declared in `variables: [{ name, label, placeholder?, required? }]`. The UI renders these separately from the original prompt, labelled as editorial/adapted.

## Imported works

Bulk-imported works live in the generated file `docs/data/works-imported.js` (`window.MODELATLAS_IMPORTED = { works, authors }`) and are merged with `docs/data/catalog.js` at load time. Regenerate them with `npm run import` (`scripts/import-works.mjs`):
- **awesome-chatgpt-prompts** (CC0) — verbatim original prompts with contributor attribution.
- **Hugging Face Spaces API** — popular runnable Spaces with author, likes and source link (`stats.source = 'huggingface'`).
- **Bilibili popular-video API** — real videos with UP主, view/like/danmaku counts and playable facade (`demo.mode = 'video'`, `platform = 'bilibili'`).
- **YouTube public metadata** — a curated seed list in `scripts/import/youtube-seeds.mjs`; title, channel and view count are fetched from oEmbed + the watch page at import time (`platform = 'youtube'`, click-to-load nocookie facade).

Imported works still follow every field rule below (bilingual text, https links, attribution, dated changelog). `models` and `stats` are optional on any work; `stats` counts are snapshots captured at `fetchedAt` and must not be presented as live numbers.

## Authors

`window.MODELATLAS_AUTHORS`: `{ id, name, nameZh?, bio?, bioZh?, website?, github?, contact?, profileUrl? }`. Public contact/profile links are optional and only published with the named person's consent. For curated external works, attribution belongs to the upstream creator; the submitter stays in `attribution.submittedBy`.

## Collections

`window.MODELATLAS_COLLECTIONS`: `{ id, title, titleZh, description, workIds: ['work-id', …] }`. Collection IDs must be unique, `titleZh` is required, and every `workId` must exist. Collections are editorial lists, not popularity rankings.

## Evidence status

- `verified` — reproducible details are present (validator requires a `reproduction` note).
- `community-reported` — public source, not independently reproduced.
- `illustrative` — format example / fixture only.
- `needs-review` — awaiting check.

## Security and deployment
- Static demos are untrusted code: keep them in their own directory, run them in a sandboxed iframe, never inject their HTML into the main DOM, and never include secrets or API keys.
- The GitHub Pages deployment is static hosting: no server execution, uploads, auth or runtime isolation service. A submission form must not claim to publish files until a backend or repository automation exists.
- Hosted demos should be self-contained (no external scripts), work without same-origin storage, and remain usable on mobile.

## Example (placeholder URLs)

```js
{
  id: 'interactive-city-atlas',
  type: 'work', category: '3d', status: 'community-reported',
  title: 'Interactive city atlas', titleZh: '交互式城市图鉴',
  summary: 'A concise description.', summaryZh: '作品简介。',
  tags: ['3d', 'map'], authorId: 'creator-handle',
  attribution: { workType: 'curated', submittedBy: 'ModelAtlas contributor', license: 'See upstream terms' },
  version: '1.0.0', updatedAt: '2026-12-18',
  changelog: [{ version: '1.0.0', date: '2026-12-18', note: 'Initial entry.' }], relations: [],
  source: 'https://example.org/project',
  demo: { mode: 'external-site', platform: 'custom', previewUrl: 'https://example.org/demo' },
  links: { creatorProfile: 'https://example.org/creator', website: 'https://example.org', sourceCode: 'https://github.com/example/project', originalPost: 'https://example.org/post' },
  originalPrompt: { text: 'Exact creator prompt.', language: 'en', attribution: 'source-quoted', sourceUrl: 'https://example.org/post' }
}
```

Run `npm run validate` after any catalog change.
