# Architecture / 架构

Static-first, zero-dependency, native ES modules. No framework, no bundler, no backend, no API keys. Node 22 is only used for local preview, validation, tests and static generation.

## Runtime
- Pages are small HTML shells with `<main id="main">` skeleton markup. Each page loads `theme-init.js` (classic, pre-paint), `tokens.css`, `atlas.css`, data scripts (`data/catalog.js`, `data/collections.js`, optionally models/providers) and one ES module entry.
- `core/shell.js` mounts header, mobile dock, footer, command palette, theme/language/favorites controls, scroll restoration and (built output only) service worker registration.
- `core/base.js` derives the site root from `import.meta.url`, so modules work at any deployment path. In source mode (`docs/` served directly) work links use `item.html?id=`; when the build injects `<meta name="atlas-build">`, links switch to pretty `work/<id>/` URLs.
- `core/dom.js` builds DOM with `h()` (text nodes only, no `innerHTML` for content), `core/i18n.js` provides dictionaries + `t()` / `L()` / `tx()`, `core/store.js` wraps versioned localStorage/sessionStorage with guards.
- `data/media.js` is pure logic: https validation, platform domain matching, video URL parsing (YouTube/Bilibili/Vimeo), embed allowlist, `resolveExperience()`.
- `data/search.js` is pure logic: WeakMap-memoized BM25F inverted index with CJK unigram/bigram tokenization, Latin prefix matching, Damerau-Levenshtein 1-edit typo fallback, extended query operators (`platform:`, `mode:`, `category:`, `author:`, `tag:`, `model:`, `status:`, `has:`), dynamic `crossFacetCounts()`, safe `highlightMatches()`, and editorial/taste/popularity sorting.
- `data/catalog-core.js` normalizes catalog data (single `work` view, author attachment, collection pruning, stats, related works). `data/catalog.js` is the thin browser loader plus `waitForData()`.
- Features: `boot`, `command` (palette with operators, recent searches & action commands), `favorites` (local storage + events), `taste` (zero-tracking on-device preference scoring), `quick-peek` (slide-over archival drawer), `share-card` (local 1000×1320 Canvas poster + zero-dep ISO QR `core/qrcode.js`), `theme`, `toast`. Motion helpers in `core/motion.js`.

## Data flow
```text
docs/data/catalog.js (window.MODELATLAS_CATALOG / AUTHORS)
  -> data/catalog.js + data/works-imported.js (normalize, attach authors)
  -> search.js (filter/sort/search)
  -> components/cards.js + pages/*.js (DOM)
  -> localStorage: favorites, recent, theme, lang, recentSearches, sessionStorage: bootShown, scrollY
```

## Build (`scripts/build-site.mjs` + `scripts/build-api.mjs` + `scripts/sync.mjs`)
- Zero dependencies. Copies `docs/` and `skills/model-atlas/` to `dist/`, computes a content-hash `buildId`, injects Speculation Rules API (`<script type="speculationrules">`) for near-instant MPA prefetch/prerender, and generates binary PNG PWA icons (`assets/icon-192.png`, `assets/icon-512.png`) via Node's built-in `zlib`.
- Generates `work/<id>/index.html` static shells AND per-work archival SVG Open Graph plates (`work/<id>/og.svg`): title, description, canonical, OG/Twitter tags, `atlas-work-id`, JSON-LD `CreativeWork`, skeleton + `<noscript>`, loading the single `pages/item.js` renderer.
- Generates CORS-open static Agent API endpoints (`/api/index.json`, `works.json`, `prompts.json`, `authors.json`, `collections.json`, `models.json`, `skill.json`) plus semantic HTML table/article mirrors (`/api/works.html`, `prompts.html`, `skill.html`), `sitemap.xml`, `robots.txt`, `feed.json`, `feed.xml`, `llms.txt`, `llms-full.txt`, `manifest.webmanifest`, and a lean App-Shell SWR `sw.js`.
- `npm run sync` / `npm run sync:check` (`scripts/sync.mjs`) runs validation, unit tests, static build, and zero-drift parity checks across all generated artifacts.

## Service worker
- Registered only when `<meta name="atlas-build">` exists (built output), on http(s). Version = build hash; install precaches only the ~22-file core App Shell (fast first visit), caching visited `work/` shells and `/api/` JSON at runtime.
- Fetch strategy: navigations network-first with cache fallback; images/fonts cache-first; JS/CSS/data/API Stale-While-Revalidate (SWR). Cross-origin requests are never intercepted.

## Security
- https-only URLs via `safeUrl`; embed hosts allowlisted (`youtube-nocookie.com`, `player.bilibili.com`, `player.vimeo.com`).
- Hosted demos: sandboxed iframe without `allow-same-origin` (no access to parent data/storage); external sites are never auto-embedded; video players load only after a click.
- DOM built via `h()` text nodes; no untrusted HTML injection. Validators reject unsafe hosted paths and external scripts in hosted demos.
- No secrets, no API keys, no tracking. Third-party requests on first paint: zero.

## Validation & tests
- `scripts/validate-catalog.mjs`: authors, providers, models, works (schema v2), relations, collections, hosted entries, prompt variables, platform/domain matching, embed allowlist, bilingual fields.
- `scripts/validate-showcases.mjs`: hosted entries exist, self-contained (no external scripts), gallery assets exist.
- `tests/*.test.mjs` (node:test): media parsing/allowlist, search/filter/facets, catalog normalization/stats/related, i18n key parity, content size invariants.
- `npm run check` runs validate + tests + build + check-dist. CI runs the same; the Pages workflow builds and uploads `dist/`.

## Known limits / future
- Client-side rendering only (SEO relies on generated shells + feeds; social scrapers read the baked meta).
- No accounts/back end: favorites are device-local. No server-side search; client scoring is fine for hundreds of works, revisit at ~2000.
- SVG manifest icon only; PNG icons and per-work OG images are planned.
