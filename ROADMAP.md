# ModelAtlas Roadmap / 产品路线图

ModelAtlas is a product platform for discovering, evaluating and applying AI models—not a project landing page. This roadmap distinguishes shipped platform surfaces from planned capabilities.

## Product principles
- Goal-first discovery: users start from what they want to do, then explore models, examples, prompts and workflows.
- Evidence before claims: vendor statements, community reports and independently reproduced tests are separate evidence classes.
- Provenance by default: every changing fact carries a source and review date; unknown values remain unknown.
- Human + agent access: the same curated knowledge should become usable through the website, structured exports and eventually MCP/API.
- Platform over brochure: prioritize search, detail pages, comparison, saved work and contribution loops over project-story sections.

## Shipped
- [DONE] Bilingual discovery homepage with goal-oriented entry points, global catalog search, demos, prompt remix, workflow and agent entry surfaces.
- [DONE] Provider directory with official model-catalog/documentation links and dated source review metadata.
- [DONE] Catalog creator attribution, version changelogs and typed provenance relations.
- [DONE] Automated JavaScript syntax and catalog metadata validation.
- [DONE] GitHub Pages deployment.

## In progress
- [WIP] Reposition the product UI from open-source project website to a daily-use discovery platform.
- [WIP] Expand the provider index into a normalized model registry with exact model IDs, versions, modalities, access conditions, licenses and official sources.

## Next
- [PLAN] Model detail pages with provider, exact model/version, modalities, access route, license, official claims, review dates and evidence records.
- [PLAN] Faceted discovery by modality, capability, access type, provider, license and evidence quality.
- [PLAN] Compare up to three models with explicit source coverage and no unsupported composite scores.
- [PLAN] Link models to reproducible demos, prompts, workflows and creator profiles.
- [PLAN] Submission/review pipeline with source validation, duplicate detection and moderation states.
- [PLAN] Machine-readable JSON export and generated llms.txt.
- [PLAN] MCP tools for search_models, get_model, compare_models, search_examples and get_workflow; do not advertise MCP as available until implemented and tested.

## Later
- [PLAN] User accounts, favorites, collections and personal workspaces (requires backend/auth design).
- [PLAN] Community notes and ratings with spam controls, provenance and moderation.
- [PLAN] Version-aware evaluation runs with reproducible environments and comparable test protocols.
- [PLAN] API keys, usage limits and service operations only after a sustainable hosting and abuse-prevention design.

Last updated: 2026-12-17.
