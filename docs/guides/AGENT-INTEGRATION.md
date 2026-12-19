# Agent integration guide / Agent 接入指南

ModelAtlas is a static-first site with **zero API keys**, **zero cookies**, and **`Access-Control-Allow-Origin: *`** on all machine-readable endpoints. MCP servers are **not implemented yet** — do not advertise MCP tools as available.

## Fastest Way to Connect Any Agent

1. **Chat / Web Agents (ChatGPT, Claude, Gemini, WorkBuddy, etc.)**: Open `https://atlas.hongmaple.top/agents.html` and click **Copy Agent install prompt** (复制 Agent 接入提示词), then paste it into your conversation.
2. **CLI / IDE Agents (`agentskills.io`)**: Install the single canonical skill `model-atlas`:
   ```bash
   npx skills add hongmaple0820/model-atlas --skill model-atlas
   ```
3. **Direct HTTP / Tool Fetch**:
   - **Preferred (UTF-8 guaranteed, RFC 8259)**: `GET https://atlas.hongmaple.top/api/skill.json` — returns `SKILL.md` + all 4 `references[]` in one JSON call.
   - **HTML-only Web Extractors**: `GET https://atlas.hongmaple.top/api/skill.html`, `api/works.html`, `api/prompts.html` — semantic HTML mirrors for fetchers that reject JSON/Markdown as empty.
   - **Manifest & Counts**: `GET https://atlas.hongmaple.top/api/index.json`.

## Machine-Readable Outputs (built by `npm run sync` / `scripts/build-site.mjs`)

| Endpoint | Format | Purpose |
| :--- | :--- | :--- |
| `/api/index.json` | JSON (UTF-8) | Capability manifest, live counts, build hash, install metadata & all endpoint URLs |
| `/api/works.json` · `/api/works.html` | JSON / HTML | Full structured catalog of works (bilingual metadata, modes, models, authors, dated stats, `workUrl`, `playUrl`, `ogImage`) |
| `/api/prompts.json` · `/api/prompts.html` | JSON / HTML | Strictly separated `original` (verbatim) and `adapted` (template + variables) prompts |
| `/api/authors.json` · `/api/collections.json` | JSON (UTF-8) | Creator directory and curated collections |
| `/api/models.json` | JSON (UTF-8) | Supporting model & provider registry with `reviewedAt` and official URLs |
| `/api/skill.json` · `/api/skill.html` | JSON / HTML | Unified `model-atlas` skill bundle (`SKILL.md` + 4 `references[]`) |
| `/skills/model-atlas/SKILL.md` | Markdown (UTF-8) | Canonical `agentskills.io` entry (legacy `modelatlas-curator` merged into `references/submit.md`) |
| `/llms.txt` · `/llms-full.txt` | Plain text | Concise navigation index and complete context snapshot |
| `/feed.json` · `/feed.xml` | JSON Feed 1.1 / RSS 2.0 | Syndication feeds |
| `/sitemap.xml` · `/robots.txt` · `/work/<id>/index.html` | XML / HTML + JSON-LD | Discovery & per-work SEO/OG (`work/<id>/og.svg`) |

## Suggested Agent Workflow

1. Fetch `https://atlas.hongmaple.top/api/skill.json` (or `api/skill.html` for HTML-only extractors) to read rules and references once.
2. Fetch `https://atlas.hongmaple.top/api/works.json` or `api/prompts.json` once and filter locally (never issue per-item HTTP requests).
3. Always link users to canonical `workUrl` (or `playUrl` for hosted interactive labs) and preserve creator attribution, `status`, and `license`.
4. Quote `original` prompts verbatim without silently rewriting or translating them; label `adapted` prompts separately.
5. Never claim ModelAtlas provides a free online inference API; never fabricate benchmarks or treat dated `stats` as live metrics.

## Roadmap Status

- Static JSON API, HTML mirrors, `llms.txt` / `llms-full.txt`, and unified `agentskills.io` skill (`model-atlas`): **shipped & verified**.
- MCP server / dynamic backend API: planned only when real demand justifies it; do not advertise until implemented and tested.
