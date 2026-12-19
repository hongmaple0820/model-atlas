# Content taxonomy & repository structure / 内容目录与结构

```text
docs/                              source site (also the dev preview target)
  index.html                       发现首页 (boot overlay + skeleton)
  works.html                       作品库 (facets, URL state, load more)
  prompts.html                     提示词库 (works with prompts)
  creators.html / author.html      创作者目录 / 作者作品墙
  item.html?id=<work-id>           作品详情 (query URL for source mode)
  play.html?id=<work-id>           放映厅 (hosted demo / video facade)
  box.html                         我的盒子 (local favorites + recent + share)
  agents.html                      Agent 接入中心 (标准 Skill 卡 + 接入提示词 + 试跑台 + 静态 API)
  submit.html                      投稿向导 (local draft + GitHub issue link)
  404.html
  model-database.html model.html models.html    supporting model index
  assets/css/tokens.css atlas.css  design tokens + component/page styles
  assets/js/
    core/        base, constants, dom, i18n, icons, motion, router, shell, store
    data/        catalog (loader), catalog-core, search, media
    features/    boot, command, favorites, theme, toast
    components/  cards
    pages/       home, works, box, item, play, author, creators, submit, notfound, model-database, model, providers
  assets/og-default.png            share image (build adds og:image when present)
  data/catalog.js                  single source of truth: MODELATLAS_AUTHORS + MODELATLAS_CATALOG
  data/collections.js              MODELATLAS_COLLECTIONS (curated work id lists)
  data/works-imported.js           GENERATED bulk imports (prompts / Hugging Face Spaces / Bilibili)
  data/models.js providers.js      supporting model/provider registry
  demos/<category>/<slug>/         hosted static demos (self-contained)
  templates/ guides/               contribution templates and guides
  STRUCTURE.md SHOWCASE_SCHEMA.md DESIGN.md ARCHITECTURE.md DEPLOYMENT.md
scripts/
  validate-catalog.mjs             schema + content rules (works, authors, collections, models)
  validate-showcases.mjs           hosted demo entry files, self-containment, gallery assets
  build-site.mjs                   zero-dependency generator -> dist/
  check-dist.mjs                   generated outputs, local link checker, feeds/manifest/sw
  serve.mjs dev.mjs new-work.mjs   local preview, watch mode, scaffold
  import-works.mjs                 regenerate docs/data/works-imported.js (prompts / HF Spaces / Bilibili)
  import/*.mjs                     source importers (prompts, hf, bilibili)
  release.mjs check-links.mjs      release pipeline + external link audit
tests/                             node:test unit tests (media, search, catalog-core, i18n, content)
catalog/                           legacy content folders (prompts/workflows notes)
skills/                            portable agent skills
dist/                              generated deploy output (git-ignored)
```

## Categories
- image, video, audio, text, code, design, 3d, automation, research, multimodal.

## Delivery modes (`demo.mode`)
- `hosted-static`, `external-site`, `video`, `image-gallery`, `interactive-embed`.

## Platforms (`demo.platform`)
- `custom`, `bilibili`, `douyin`, `x`, `youtube`, `vimeo`, `github`, `other`.

## Stable IDs
Use kebab-case IDs. IDs are immutable once published; add an alias/redirect if a slug must change.

## Attribution and provenance
- Every work has `authorId`, `attribution.workType` (original/adapted/curated), `submittedBy`, `license`, `source`, `version`, `updatedAt`, `changelog`, `relations`.
- Creator, submitter, upstream source and verifier are distinct roles. Public contact links require consent.
- Original prompt policy and evidence labels are defined in [SHOWCASE_SCHEMA.md](SHOWCASE_SCHEMA.md).

## Platform information architecture
- **Discover** — search-first home with editorial picks and curated collections.
- **Works** — faceted library; every work is a `work` record with optional experience and prompt surfaces.
- **Prompts** — works carrying an original or editorial prompt; original and adapted prompts are separated.
- **Creators** — author directory and per-creator works.
- **Models & tools** — supporting index linked from related pages, not the homepage hero.
- **Agent access** — unified `agentskills.io` skill (`skills/model-atlas/`), `/agents.html` interactive hub, CORS-open `/api/*.json` & `/api/*.html` mirrors, `llms.txt`, `llms-full.txt`, and feeds are shipped; MCP server remains planned until implemented.

## Quality and discovery
- The website index in `docs/data/catalog.js` is the single source for cards and showcase metadata; do not duplicate item metadata in HTML.
- Never display fabricated popularity counts, benchmark scores, prices, ratings or availability. Counts shown in the UI are computed from the catalog.
- Run `npm run check` after edits (validators, unit tests, build, dist link check).
