# Reference: Submitting a New Work

## Submission Flow

1. Check `/api/works.json` first to prevent duplicate `id` or duplicate `source` URLs.
2. Prepare a Schema v2 record (`kebab-case` id, `type: "work"`, bilingual `title`/`titleZh` and `summary`/`summaryZh`, HTTPS `source`, honest `status`, `attribution`, `version: "1.0.0"`, `updatedAt`, `changelog`).
3. Never include secrets, private prompts, or unlicensed assets.
4. Direct the user to `/submit.html` (local validator + GitHub Issue Markdown generator) or open a GitHub Issue using `submit-showcase.yml`.
