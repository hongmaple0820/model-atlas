# ModelAtlas Roadmap / 产品路线图

ModelAtlas is an **AI work box**: discover AI works, play hosted demos or launch the original, take the verbatim original prompt and follow creator/source links. Models, workflows and skills are supporting context. This roadmap replaces the earlier model-first plan.

## Product principles
- Work-first: every surface starts from discover → experience → reuse.
- Provenance by default: creator, submitter, upstream source and verifier stay distinct; evidence labels are honest.
- Original prompts verbatim; adaptations labelled separately.
- Static-first and zero-dependency: no backend, no API keys, no framework build chain.
- Honest metrics only: no fabricated plays, ratings, counters or benchmarks.

## Shipped
- [DONE] Work-first repositioning: README, docs, navigation and home page; model index demoted to supporting pages.
- [DONE] Unified `type: 'work'` catalog schema v2 with validation (https-only, platform/domain match, embed allowlist, hosted entry existence, bilingual fields, prompt variables).
- [DONE] Design system: light gallery / dark theater themes, tokens, system typography, inline SVG icons.
- [DONE] Pages: home, works library (facets + URL state), prompts library, creators, author, work detail, theater player, my box, submission wizard, 404, model index (list/detail/providers).
- [DONE] Interactions: command palette (⌘K), favorites + recent + shareable list + export, copy original prompt / citation, local adapted-prompt remix, gallery lightbox, theme cycle, language switch.
- [DONE] Loading & motion: first-visit boot overlay (skippable, ≤900ms, reduced-motion aware), skeleton shells, iframe loader with slow/failure fallback, reveal motion.
- [DONE] Zero-dependency static generator: per-work shells with OG/JSON-LD/canonical, sitemap, robots, JSON Feed, RSS, llms.txt, manifest, versioned service worker.
- [DONE] Tests + CI: node:test unit tests, validators, build and dist link checker; Pages workflow builds and uploads `dist/`.
- [DONE] Seed catalog: 210 works across official showcases, 80 verbatim CC0 prompts, 50 Hugging Face Spaces, 30 Bilibili popular AI videos, 18 YouTube AI videos, curated prompt templates and one clearly labelled illustrative hosted demo.
- [DONE] Import pipeline (`scripts/import-works.mjs`) with source attribution, dated stats (Bilibili views/likes, HF likes), models metadata and bilingual fields.
- [DONE] Iteration 2: card share, model filter across works/prompts, model rail on home, stats panel, rail arrows, back-to-top, cover fade-in, cross-document view transitions.
- [DONE] Edition 4 "Archival Atelier": WeakMap-cached BM25F + CJK bigram + 1-edit fuzzy search, dynamic cross-facet counts, `<mark>` highlighting, Grid/Ledger dual view, keyboard navigation (`J`/`K`/`Space`/`F`/`Home`/`End`), Quick-Peek drawer, Canvas Archival Share Poster with zero-dep ISO QR code, local-only taste recommendations, Prompt Workbench with token estimator & external tool launchers, 3 new hosted interactive labs (4 total), static Agent JSON API + HTML mirrors (`/api/*`), `agentskills.io` progressive skill pack + `/agents.html`, Speculation Rules MPA prefetch/prerender, lean App-Shell SWR service worker, binary PNG PWA icons (`192`/`512`), per-work `og.svg` cards, `llms-full.txt`, and `scripts/sync.mjs` drift guard.

## Next
- [PLAN] Continue growing real hosted-static demos (with permission or open licences) and verbatim original prompts from creators.
- [PLAN] Search Web Worker offload only if catalog grows beyond ~5,000 works.
- [PLAN] Richer collections curation (editorial pages for themed trails).

## Later (only with real demand)
- [PLAN] Accounts and cross-device sync for favorites (requires backend/auth design).
- [PLAN] Community notes/moderation with provenance and spam controls.
- [PLAN] Optional MCP/API layer over the same static data; advertise only after it is implemented and tested.

## Non-goals
- No invented popularity metrics, ratings, benchmarks or AI outputs.
- No scraping or re-hosting of platform videos without rights.
- No accounts, comments or API keys in the current static product.

Last updated: 2026-12-18.
