# <img src="assets/brand/model-atlas-mark.svg" width="36" alt="ModelAtlas logo" align="center"> ModelAtlas / 模型图鉴

[简体中文](README.zh-CN.md) · [English](README.md)

> **Discover AI Works. Play them here. Take the original prompt.**
> 发现 AI 作品 · 直接体验 · 复用原版提示词

ModelAtlas is an **AI work box** (AI 作品盒子). Every record is a single **work** that can carry a playable static demo hosted in this repository, an external creator site, a video showcase (Bilibili / Douyin / X / YouTube / Vimeo), an image gallery, a verbatim original prompt, an editorial/adapted prompt, creator attribution, project links and source code. Models and workflows are supporting context, not the homepage.

## What is in the box

- **Discover** — search-first home, editorial picks, curated collections, real counts only.
- **Works library** — faceted filtering (mode, platform, category, prompt, source), URL state, load-more, keyboard-friendly command palette (⌘K / Ctrl+K).
- **Work detail** — experience CTA, theater player, gallery lightbox, verbatim original prompt with copy + citation, clearly separated adapted prompt with local variable substitution, creator/attribution/evidence/version panels, related works.
- **Theater** — hosted static demos run in a sandboxed iframe with loading/slow/fallback states; video embeds are click-to-load facades (YouTube nocookie, Bilibili, Vimeo only); everything else opens on the original site.
- **My box** — local favorites, recently viewed, shareable list link (`box.html?ids=`), JSON export, two-step clear. Stored on-device only.
- **Prompts, creators, submission wizard** — `/prompts.html`, `/creators.html`, `/submit.html` (local validation, catalog draft + Markdown, GitHub issue link; nothing is published from the page).
- **Model index** — supporting registry with dated official sources; secondary navigation.
- **Design system** — light gallery / dark theater themes, system fonts only, boot animation on first home visit (skippable, ≤900ms, disabled for reduced motion), skeleton screens, reveal motion, mobile bottom dock, sticky detail action bar.
- **Static generation** — zero-dependency Node build produces per-work static shells (OG/JSON-LD/canonical), sitemap, robots, JSON Feed + RSS, llms.txt, web manifest and a versioned service worker.

## Quick start

```bash
# No npm install required (zero dependencies, Node 22+)
node scripts/serve.mjs docs        # preview source docs at http://127.0.0.1:4173/
npm run check                      # validate + unit tests + build + dist link check
npm run dev                        # build, serve dist at :4174, rebuild on docs changes
npm run build                      # generate dist/ (deploy artifact)
```

Open `http://127.0.0.1:4173/` for the direct-source site (works with `item.html?id=`) or `npm run dev` for the generated site (pretty `work/<id>/` URLs, PWA, feeds).

## Repository map

```text
docs/                     source site (served as-is for development)
  index.html works.html prompts.html creators.html box.html
  item.html play.html author.html submit.html 404.html
  model-database.html model.html models.html  (supporting model index)
  assets/css/             tokens.css + atlas.css (design system)
  assets/js/core|data|features|components|pages   native ES modules
  data/catalog.js         single source of truth: works + authors
  data/collections.js     curated collections (work ids)
  data/models.js | providers.js   supporting registry
  demos/<category>/<slug>/  hosted static demos
scripts/                  validate, build, check-dist, serve, dev, new-work
tests/                    node:test unit tests
catalog/ skills/          legacy content folders and portable agent skills
dist/                     generated deploy output (git-ignored)
```

## Principles

1. **Work-first** — every UI decision starts from discover → experience → reuse.
2. **Evidence over hype** — verified / community-reported / illustrative / needs-review are distinct; never fabricate outputs, counts or popularity.
3. **Original prompts stay verbatim** — preserve wording and language; adaptations are labelled separately and never impersonate the original.
4. **Attribution is not transferable** — creator, submitter, upstream source and verifier stay distinct; contact links require consent.
5. **Static-first, secure by default** — no backend, no API keys; hosted demos run sandboxed; external sites are never force-embedded; https-only links.
6. **Respectful sharing** — follow licenses and asset rights; never commit secrets or private data.

See [AGENT.md](AGENT.md) for contributor rules, [docs/SHOWCASE_SCHEMA.md](docs/SHOWCASE_SCHEMA.md) for the work schema, [docs/DESIGN.md](docs/DESIGN.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the product/engineering contracts, and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for publishing.

## License

The repository license and third-party asset terms are documented in [LICENSE](LICENSE). Individual works, prompts and media may carry their own terms — check each item's metadata before reuse.

---

Built with curiosity by [hongmaple](https://github.com/hongmaple0820). If ModelAtlas helps you, please ⭐ the repository and contribute a reproducible work.
