# Reference: Supporting Model & Provider Registry (`https://atlas.hongmaple.top/api/models.json`)

## Endpoint

- JSON: `GET https://atlas.hongmaple.top/api/models.json`
- Web page: `https://atlas.hongmaple.top/model-database.html`

## Purpose

The model registry provides dated factual metadata (`modelId`, `family`, `providerId`, `inputModalities`, `outputModalities`, `accessType`, `lifecycle`, `sourceType`, `officialUrl`, `specsSourceUrl`, `reviewedAt`) to contextualize works in the catalog.

## Rules

- Always cite `reviewedAt` and `officialUrl`.
- Do not fabricate leaderboard ranks, undisclosed pricing, or unsupported modalities.
- If a model is absent from `/api/models.json`, explicitly state that it is not yet recorded in the ModelAtlas registry.
