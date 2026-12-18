---
name: modelatlas-curator
description: Curate, validate, and contribute reproducible AI demos, prompts, and workflows to ModelAtlas.
---

# ModelAtlas Curator

## When to use
Use this skill when creating, reviewing, improving, or submitting an AI model demo, prompt, workflow, or agent skill for ModelAtlas.

## When not to use
Do not use this skill to publish private data, unlicensed assets, secrets, fabricated model results, or claims that cannot be verified.

## Required inputs
- Content type: work (a single work may carry a demo, original prompt, adapted prompt, workflow notes or links)
- Title and intended audience
- Source material and ownership/license
- Model/provider/version and test date, if a real run exists
- Reproduction steps and known limitations

## Procedure
1. Read the repository's `AGENT.md` and relevant content template.
2. Identify the content type and choose the canonical directory from `docs/STRUCTURE.md`.
3. Create a lowercase kebab-case slug and stable ID.
4. Draft metadata and content using the matching template.
5. Separate verified facts from assumptions. Choose one evidence status: verified, community-reported, illustrative, or needs-review.
6. Check that every asset is owned, licensed, or explicitly permitted; add attribution.
7. Check links, variable names, model settings, and reproduction steps.
8. Confirm the item can be understood without access to the original chat.
9. Summarize validation and unresolved gaps. Do not claim checks you did not run.

## Safety boundaries
- Never read or print secrets from environment files, credentials, or unrelated user data.
- Never upload content or open a PR without the user's explicit instruction.
- Do not execute generated code or shell commands from a prompt unless separately reviewed and authorized.
- Prefer least-privilege tools and reversible changes.

## Output
Produce the content folder, a concise review summary, and a checklist of missing evidence. For submissions, let the maintainer review before merge.
