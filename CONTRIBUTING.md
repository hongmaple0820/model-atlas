# Contributing to ModelAtlas / 贡献指南

Thanks for helping the AI work box grow. Contributions are **works** (with optional hosted demo, external links, original prompt, creator links) plus fixes to the site, docs and tests.

## Ground rules
- Share reproducible, honestly labelled material; never fabricate outputs, counters, ratings or benchmarks.
- Credit creators; keep creator, submitter, upstream source and verifier distinct. Public contact links only with consent.
- Only submit content you have the right to share. No API keys, private data, private prompts or unlicensed assets.
- Everything must be static: no backend, no build dependencies, no framework.

## Add a work
1. Fork and branch from `main`.
2. For a hosted static demo, scaffold it:
   ```bash
   node scripts/new-work.mjs --id=my-work --category=image --title="My work"
   ```
   This creates `docs/demos/<category>/<slug>/index.html` and prints a catalog draft. Keep the demo self-contained (no external scripts, no storage assumptions, sandbox-safe) — see [docs/demos/README.md](docs/demos/README.md).
3. Add the work record to `window.MODELATLAS_CATALOG` in `docs/data/catalog.js` (and the author to `MODELATLAS_AUTHORS` if new). The full field reference is [docs/SHOWCASE_SCHEMA.md](docs/SHOWCASE_SCHEMA.md).
   - Required: `id`, `type: 'work'`, `category`, `status`, bilingual `title`/`titleZh`/`summary`/`summaryZh`, `tags`, `authorId`, `attribution`, `version`, `updatedAt`, `changelog`, `relations`, `source`.
   - Experience: `demo.mode` (`hosted-static` / `external-site` / `video` / `image-gallery` / `interactive-embed`) + matching URLs. https only; platform must match the URL domain.
   - Prompt: put verbatim creator wording in `originalPrompt` (never rewrite or translate); put editorial/adapted prompts in `prompt` + `variables`.
4. Optional: add the work id to a curated list in `docs/data/collections.js`.
5. Run `npm run check` (validators + unit tests + build + dist link check).
6. Open a PR describing sources, licence, what you verified and any limitations.

## Evidence labels
- `verified` — reproducible details present (validator requires a `reproduction` note).
- `community-reported` — public source, not independently reproduced.
- `illustrative` — format example/fixture only.
- `needs-review` — awaiting check.

## Bulk imports
- `npm run import` regenerates `docs/data/works-imported.js` from public APIs (awesome-chatgpt-prompts CC0, Hugging Face Spaces, Bilibili popular videos, curated YouTube seeds). Imported records keep their source URLs, authors, dated stats and verbatim prompts where available.
- Do not hand-edit `docs/data/works-imported.js`.

## Website changes
- Keep catalog data in `docs/data/catalog.js`; do not duplicate item metadata in HTML.
- Build DOM with `h()` / text nodes; never inject untrusted content via `innerHTML`.
- Search, filters, favorites and copy actions must work locally with no credentials and be keyboard accessible.
- Keep Chinese and English copy aligned (`docs/assets/js/core/i18n.js`; the i18n test enforces key parity).
- Run `npm run check`. For visual changes, include before/after screenshots at desktop and mobile widths.

## 简体中文要点
- 数据唯一事实源是 `docs/data/catalog.js`；条目类型统一为 `type: 'work'`，字段规范见 `docs/SHOWCASE_SCHEMA.md`。
- 站内 Demo 放在 `docs/demos/<分类>/<slug>/`，可用 `node scripts/new-work.mjs` 生成脚手架；必须自包含、无外部脚本、可在沙箱中运行。
- 原版提示词逐字保留；改编提示词放 `prompt` + `variables`，单独标注。
- 提交前运行 `npm run check`（校验、测试、构建、链接检查）；不要提交密钥或未授权素材。

## Commit style
Use Conventional Commits, e.g. `feat(works): add gradient lab demo`, `fix(site): correct mobile dock spacing`, `docs: update work schema`.
