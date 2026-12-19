# ModelAtlas Skills / Agent 技能库

ModelAtlas follows the [agentskills.io](https://agentskills.io) progressive-disclosure specification and ships **one unified canonical skill** (`model-atlas`) so AI agents and CLI tools never face dual-skill ambiguity.

## Canonical Skill

- **[`model-atlas`](model-atlas/SKILL.md)** (`v4.0.0`) — unified skill covering all four ModelAtlas capabilities:
  1. **Works Discovery** ([`references/works.md`](model-atlas/references/works.md)) — search & filter 213+ curated AI works and hosted interactive labs via `/api/works.json` and `/api/works.html`.
  2. **Verbatim & Adapted Prompts** ([`references/prompts.md`](model-atlas/references/prompts.md)) — retrieve verbatim original creator prompts and adaptable templates via `/api/prompts.json` and `/api/prompts.html`.
  3. **Model & Provider Index** ([`references/models.md`](model-atlas/references/models.md)) — query dated supporting model metadata via `/api/models.json`.
  4. **Curation, Validation & Submission** ([`references/submit.md`](model-atlas/references/submit.md)) — deduplicate, validate Schema v2, enforce evidence & attribution guardrails, and draft submissions. *(Absorbs the former standalone `modelatlas-curator` skill.)*

## Install and Use

### Option A · Chat / Web Agent (One-Click Prompt)
Open **`https://atlas.hongmaple.top/agents.html`** and click **Copy Agent install prompt** (or point your agent directly at `https://atlas.hongmaple.top/api/skill.json` for RFC 8259 UTF-8 safe loading, or `https://atlas.hongmaple.top/api/skill.html` for HTML-only web extractors).

### Option B · Local CLI / IDE Agent (`agentskills.io`)
```bash
# Install via standard skills CLI (Claude Code, Codex, Cursor, etc.)
npx skills add hongmaple0820/model-atlas --skill model-atlas
```
Or copy `skills/model-atlas/` manually into your agent host's documented skills directory (e.g. `.agents/skills/model-atlas/`). Host-specific discovery paths evolve — always confirm with your host's documentation.

## Skill Quality Bar

Every skill and reference must remain vendor-neutral, specify explicit triggers and non-goals, use absolute HTTPS URLs for remote endpoints, enforce evidence/attribution honesty, and keep tool permissions minimal and reversible.
