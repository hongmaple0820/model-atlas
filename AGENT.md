# AGENT.md — ModelAtlas Operating Guide

This file is the single source of truth for humans and coding agents contributing to ModelAtlas. Read it before making changes. `CLAUDE.md` only points here.

## Mission
Build a trustworthy, browsable, reproducible atlas of AI model demonstrations, prompts, workflows, and portable agent skills.

## Non-negotiable rules
1. Never invent model capabilities, benchmark results, output provenance, pricing, API behavior, or compatibility.
2. Label content as `verified`, `community-reported`, `illustrative`, or `needs-review`. Explain how and when it was verified.
3. Every demo must document model/provider/version (if known), date, settings, inputs, output references, reproducibility steps, limitations, and asset rights.
4. Keep secrets, personal data, private prompts, private customer assets, and API keys out of the repository.
5. Respect model, dataset, image, font, and source-content licenses. Attribute upstream creators.
6. Prefer portable Markdown + YAML metadata. Do not make content dependent on one agent vendor.
7. Keep original creator, submitter, verifier, and upstream source as distinct attribution roles; never silently transfer authorship.
8. Publish public profile/contact links only with the named person's explicit consent. Never infer or expose private email, phone, or account details.
9. Keep the website static-first, accessible, responsive, and usable without API keys.
10. Do not claim "one-click generation" means a free generation endpoint exists. The website's Remix action copies or prepares a prompt locally; actual generation happens in the user's chosen model/tool.
11. Do not add dependencies or build tooling without explaining the value and maintenance cost in the PR.
12. Preserve existing user work. Never force-push, rewrite history, or delete content without explicit maintainer approval.

## Before editing
- Inspect the relevant files, existing conventions, and git diff.
- Identify whether a change affects content schema, website rendering, skills, or release automation.
- Keep changes scoped; do not reformat unrelated files.

## Content quality gates
- Demo: complete metadata, honest evidence label, reproducible steps, rights/attribution, output preview or an explicit no-preview explanation.
- Prompt: purpose, variables, complete prompt body, compatible model families (only when tested), example input/output or a clear illustrative label, limitations, license.
- Workflow: prerequisites, ordered steps, hand-off artifacts, failure/retry guidance, expected result, and cost/privacy notes where applicable.
- Skill: clear trigger conditions, bounded permissions, inputs/outputs, safe defaults, and a vendor-neutral core.

## Website rules
- Keep catalog data in `docs/data/catalog.js` (schema v2, `type: 'work'` — see `docs/SHOWCASE_SCHEMA.md`); do not duplicate item metadata in HTML.
- Escape user/content strings before rendering HTML. Never use `innerHTML` with untrusted content.
- Search and filters must work locally without credentials.
- Every interactive control needs keyboard support, visible focus, labels, and useful empty/error states.
- Keep Chinese and English copy aligned. Do not hide navigation on narrow screens.
- No fake counters, fake ratings, fake testimonials, fake "live" model output, or fabricated benchmark charts.

## Validation
Run `npm run check` (validators, unit tests, static build, dist link check) after any change, and report exactly what ran and what did not:
- JSON/YAML/Markdown structure checks where applicable.
- Link/path checks for referenced local assets.
- Website smoke test at desktop and mobile widths when browser tooling is available.
- Verify all catalog entries have required metadata and valid status values.
- Review `git diff --check` and `git status --short`.

## Commit and review
Use Conventional Commits (e.g. `docs: add prompt contribution guide`, `feat(site): add prompt remix panel`). Summarize intent, files changed, validation, and known gaps. Never say a check passed unless it was actually executed.
