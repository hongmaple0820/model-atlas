---
name: model-atlas
description: ModelAtlas (AI 作品盒子) unified Agent skill pack. Covers 4 core capabilities via zero-auth static JSON & HTML mirror endpoints: (1) Search & recommend curated AI works (hosted interactive labs, video showcases, Hugging Face Spaces, creator sites) by model, mode, platform, category or keyword; (2) Retrieve verbatim original creator prompts and adaptable prompt templates with attribution & license; (3) Query the supporting AI model & provider registry; (4) Draft validated schema-v2 work submissions. Zero API keys, CORS-open, RFC 8259 UTF-8 safe.
license: MIT (code); individual works, prompts and media carry their own upstream licenses.
---

# ModelAtlas Agent Skill Pack

One portable skill, four structured capabilities. Every endpoint is a **public static file** with `Access-Control-Allow-Origin: *`, no API keys, no cookies, and no backend rate limits.

## Retrieval & Encoding (Read First)

| Client Type | Recommended Entry | Why |
| :--- | :--- | :--- |
| **JSON-capable Agent / Tool** | `GET /api/skill.json` | `application/json` guarantees UTF-8 per RFC 8259 (avoids Windows GBK/BOM mojibake on raw `.md`). Contains full `SKILL.md` + all 4 `references[]` in one call. |
| **HTML-only Web Fetcher** | `GET /api/skill.html` | Some web extractors discard JSON/Markdown as empty. Use `/api/skill.html`, `/api/works.html`, `/api/prompts.html` for full semantic HTML mirrors. |
| **Catalog Discovery** | `GET /api/index.json` | Lists exact counts, build timestamp, schema version, and every static endpoint URL. |

## Endpoints & Progressive Disclosure References

| Capability | Static JSON Endpoint | HTML Mirror | Detailed Reference |
| :--- | :--- | :--- | :--- |
| Capability Manifest | `GET /api/index.json` | — | Start here for live counts |
| Full Works Catalog | `GET /api/works.json` | `/api/works.html` | `references/works.md` |
| Verbatim & Adapted Prompts | `GET /api/prompts.json` | `/api/prompts.html` | `references/prompts.md` |
| Authors & Collections | `GET /api/authors.json`, `/api/collections.json` | — | `references/works.md` |
| Model & Provider Index | `GET /api/models.json` | — | `references/models.md` |
| Skill & Rules Bundle | `GET /api/skill.json` | `/api/skill.html` | `references/submit.md` |

## Three-Step Workflow

1. **Classify user intent** into Works Discovery, Prompt Reuse, Model Lookup, or Submission Drafting.
2. **Fetch once, filter locally**: `/api/works.json` is compact (~150–300 KB). Never issue per-item HTTP requests.
3. **Preserve provenance**: Always include the work URL (`workUrl`), creator attribution, evidence `status`, and license. Never paraphrase a `verbatim` original prompt as if it were the original, and never fabricate benchmark numbers or live popularity metrics (`stats` are dated snapshots).

## Non-Negotiable Guardrails

- **Evidence honesty**: Respect `verified`, `community-reported`, `illustrative`, and `needs-review`.
- **Verbatim integrity**: Quote `originalPrompt.text` unchanged; keep `prompt` (editorial/adapted) clearly labeled.
- **No fabricated execution**: ModelAtlas hosts static HTML demos in a sandbox; it does **not** provide a free LLM/image/video generation API endpoint.
- **Fallback**: If JSON cannot be fetched, direct the user to the site's interactive search (`/works.html`) or `/api/works.html` without inventing catalog entries.
