# Changelog / 更新日志

All notable changes to ModelAtlas are documented here.

## Unreleased
### Edition 5 — Real Covers, Unified Works+Prompts, Model Showdown, Ecosystem & About (2026-12-19)
- **Merged Prompts into Works Library**: Removed redundant top-level Prompts nav (kept `prompts.html` as automatic redirect to `works.html?prompt=any`) and added one-click **Copy Prompt** directly on work cards and ledger rows.
- **Real Local Cover Gallery (`scripts/fetch-covers.mjs`)**: Automated headless Chrome/Edge CDP screenshots for all 4 hosted interactive labs plus local caching for YouTube, Bilibili, Hugging Face Spaces and official showcase OG images into `docs/assets/covers/` (`docs/data/covers.js`), bringing real cover coverage from 0 to 116+ works (91%+ of all visual/demo works).
- **Model Showdown Redesign (`/models.html`)**: Replaced the dry spec comparison table with a domain cross-model showdown, per-model works matrix (click any work for Quick-Peek), and WaytoAGI Model Archive partner card (keeping `/model-database.html` as a secondary dated specs index).
- **Hongmaple Ecosystem & Free Resource Depot (`/ecosystem.html`)**: Added dedicated matrix for SCALE OS, Memloom, MapleOS, Magpie Plugin Pack, DSH Plugin Pack, AI GAME VAULT, MapleSky, MapleStrike and ChessVerse alongside 10 vetted free AI creation/model/CC0 asset resources + home showcase strip.
- **About, Contacts, Support & Disclaimer (`/about.html`) + Bulletin (`/news.html`)**: Added top collapsible rotating notice bar, header unread bell dot, author full contact links, zoomable WeChat MP / support / Knowledge Planet QRs, free 3-step submission guide and 6-clause copyright/disclaimer policy.

### Edition 4 — Archival Atelier (2026-12-19)
- **BM25F + CJK Search Engine**: Replaced O(N) string-scan search with a WeakMap-cached BM25F inverted index supporting CJK unigram/bigram tokenization, Latin prefix matching, Damerau-Levenshtein 1-edit typo fallback, extended operators (`model:`, `status:`, `has:`), dynamic `crossFacetCounts()`, and safe `<mark>` match highlighting.
- **Archival Share Posters + Zero-Dep QR Code**: Added pure ES module ISO/IEC 18004 QR encoder (`core/qrcode.js`) and local 1000×1320 Canvas poster studio (`features/share-card.js`) with PNG/WebP download and clipboard image copy.
- **Quick-Peek Drawer & Prompt Workbench**: Added slide-over Quick-Peek drawer (`features/quick-peek.js`), Works Library Grid/Ledger dual-view toggle, keyboard navigation (`J`/`K`/`Space`/`Enter`/`F`/`Home`/`End`), live char/token/line metrics, and honest external tool launchers (copy locally + open ChatGPT/Claude/Gemini/DeepSeek).
- **Local Taste Engine**: Added zero-tracking on-device behavior preference weighting (`features/taste.js`) powering "Picked for your taste" on Home and local personalized sorting.
- **3 New Self-Contained Interactive Labs**: Added `prompt-anatomy-studio`, `shader-field-atelier`, and `model-context-visualizer` (now 4 hosted-static labs + `interactive-labs` collection).
- **Unified Agent Skill & `/agents.html` Redesign**: Consolidated legacy `skills/modelatlas-curator` into the single canonical `skills/model-atlas` (`agentskills.io` v4.0.0, absolute HTTPS URLs, 9-step curation & safety contract merged into `references/submit.md`); redesigned `/agents.html` with a primary `model-atlas` skill card, one-click bilingual Agent install prompt copy, CLI/IDE install tabs, 4 progressive-disclosure capability cards with sample prompts, and a live BM25F Agent Retrieval Playground.
- **Agent Static API & Engineering Pipeline**: Added `scripts/build-api.mjs` (CORS-open `/api/*.json` + `/api/*.html` mirrors), `skills/model-atlas/` progressive-disclosure skill pack, interactive `/agents.html` hub, Speculation Rules MPA prerender/prefetch, lean App-Shell SWR `sw.js`, zero-dependency binary PNG PWA icons (`192`/`512`), per-work `og.svg` plates, `llms-full.txt`, and `scripts/sync.mjs` one-command drift guard.

### Added (Earlier)
- Initial repository identity, bilingual project introduction, and contribution principles.
- Agent operating contract with `AGENT.md` as the single source of truth and `CLAUDE.md` as a pointer.
- Content taxonomy, demo and prompt templates, first illustrative prompt entry, and curator skill.
- Static bilingual website with local search, category filters, and prompt remix/copy interaction.
- GitHub Pages deployment workflow and initial roadmap.

### Notes
- The first demo gallery entry is an explicit notice; it is not represented as a verified model output.
- Prompt remix prepares text locally and does not claim to invoke a model API.
