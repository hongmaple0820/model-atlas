# Reference: Works Catalog (`/api/works.json`)

## Record Schema

Each element in `works` (array inside `/api/works.json`) contains:

- `id` (string): Immutable kebab-case identifier.
- `title`, `titleZh` (string): Bilingual titles.
- `summary`, `summaryZh` (string): Concise descriptions.
- `category` (enum): `image | video | audio | text | code | design | 3d | automation | research | multimodal`.
- `mode` (enum): `hosted-static | external-site | video | image-gallery | interactive-embed`.
- `platform` (enum): `custom | bilibili | douyin | x | youtube | vimeo | github | other`.
- `status` (enum): `verified | community-reported | illustrative | needs-review`.
- `models` (string[]): Models or tools associated with the work.
- `tags` (string[]): Searchable topic tags.
- `authorId`, `authorName` (string): Upstream creator attribution.
- `hasOriginalPrompt`, `hasAnyPrompt`, `hasSource` (boolean): Content signal flags.
- `editorialPick` (boolean): Curated editorial pick (not popularity).
- `stats` (object | null): Dated snapshot `{ views?, likes?, source, fetchedAt }` — always disclose `fetchedAt` if mentioned.
- `workUrl` (string): Canonical detail page URL.
- `playUrl` (string | null): Direct sandbox theater URL for `hosted-static` or embeddable videos.
- `source` (string): Canonical upstream HTTPS URL.

## Filtering Rules

- For "playable right now" requests, filter `mode === "hosted-static"`.
- For "works built with model X", match `models` case-insensitively.
- For "open-source examples", filter `hasSource === true`.
- Sort by `editorialPick` first, then `updatedAt` descending unless the user explicitly asks for dated views/likes.
