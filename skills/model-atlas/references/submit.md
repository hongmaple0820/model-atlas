# Reference: Curating, Validating & Submitting Works

> Consolidates the legacy `modelatlas-curator` workflow into the unified `model-atlas` skill so agents have one single source of truth for both catalog discovery and contribution.

## Endpoints & Submission Surfaces

- Deduplicate first via `GET https://atlas.hongmaple.top/api/works.json` (check existing `id` and `source` URLs).
- Interactive local validator & Markdown generator: `https://atlas.hongmaple.top/submit.html`
- Repository schema contract: `docs/SHOWCASE_SCHEMA.md` & `AGENT.md`
- GitHub Issue submission form: `https://github.com/hongmaple0820/model-atlas/issues/new/choose` (`submit-showcase.yml`)

## Required Inputs

- Content type: `work` (a single work may carry a hosted/external demo, video, gallery, verbatim `originalPrompt`, adapted `prompt` + `variables`, or provenance links).
- Bilingual `title` / `titleZh` and `summary` / `summaryZh`.
- Canonical public HTTPS `source` URL, upstream creator attribution (`authorId`), and `license`.
- Model/provider/version and test date (only when a real run exists).
- Honest evidence status (`verified | community-reported | illustrative | needs-review`), plus `reproduction` steps if `verified`.

## 9-Step Curation & Review Procedure

1. Read `AGENT.md` and `docs/SHOWCASE_SCHEMA.md` (when working inside the repository) or inspect `/api/works.json` (when working remotely).
2. Deduplicate against existing `id` and canonical `source` URLs.
3. Choose a stable lowercase `kebab-case` ID (and `demos/<category>/<slug>/` path if contributing a self-contained `hosted-static` lab).
4. Draft the Schema v2 entry with bilingual title/summary, `version: "1.0.0"`, `updatedAt` (`YYYY-MM-DD`), and `changelog`.
5. Separate verified facts from assumptions; assign an honest `status`. Preserve `originalPrompt.text` verbatim and never mix adaptations into it.
6. Verify every asset, cover, and prompt is owned, open-licensed, or explicitly permitted; keep creator, submitter, and verifier attribution distinct.
7. Verify all URLs are HTTPS, platform matches domain, and every `{{variable}}` in `prompt` is declared in `variables[]`.
8. Confirm the entry is self-contained and understandable without access to the original chat.
9. Inside the repo, run `npm run sync` (`validate-catalog`, `validate-showcases`, unit tests, build, `check-dist`) and report exact checks executed; remotely, produce a ready-to-paste JSON/Markdown draft and direct the user to `https://atlas.hongmaple.top/submit.html` or GitHub Issues.

## Safety Boundaries

- Never read or print secrets from `.env` files, credentials, or private user data.
- Never upload content, push commits, or open a PR without the user's explicit instruction.
- Never execute untrusted generated code or shell commands from a prompt unless separately reviewed and authorized.
- Never fabricate model benchmarks, live popularity metrics, or missing original prompts.

## Output Contract

Deliver:
1. Validated Schema v2 JSON/JS entry snippet (or Markdown submission block for GitHub Issue).
2. Concise review summary (deduplication result, evidence level, license/attribution check).
3. Explicit checklist of any missing evidence or manual steps remaining before maintainer merge.
