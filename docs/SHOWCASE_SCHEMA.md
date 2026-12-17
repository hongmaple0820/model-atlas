# Showcase item schema / 作品条目规范

ModelAtlas is organized around the **work** (作品), not around a model record. A showcase item may have one or more delivery surfaces and multiple provenance links. Model, prompt, workflow and skill records enrich the work; they do not replace it.

## Demo delivery modes

Use `entry.demo.mode` to declare how a visitor can experience a work:

- `hosted-static`: a static HTML/CSS/JS demo stored under `docs/demos/<category>/<slug>/`, published with GitHub Pages. Set `hostedPath` and the relative `entryFile` (normally `index.html`).
- `external-site`: an author-hosted website or independently deployed application. Set `previewUrl` or `externalUrl`.
- `video`: a video demonstration. Set the canonical video URL and its platform; do not represent it as an interactive demo.
- `image-gallery`: still images or output galleries; add a cover and asset references in the item folder.
- `interactive-embed`: an embeddable experience. Only set `embedAllowed: true` after confirming that the destination supports embedding and that the embedding is appropriate. Set `embedUrl`; otherwise show a launch link instead.

Supported platform labels: `custom`, `bilibili`, `douyin`, `x`, `youtube`, `vimeo`, `github`, `other`.

All external URLs must use HTTPS. A link that cannot be embedded must still be useful through a direct external launch. Never proxy, scrape, or bypass platform restrictions.

## Recommended record shape

```js
{
  id: "interactive-city-atlas",
  type: "demo",
  category: "3d",
  title: "Interactive city atlas",
  titleZh: "交互式城市图鉴",
  summary: "A concise description of the work.",
  summaryZh: "作品简介。",
  status: "community-reported",
  authorId: "creator-handle",
  attribution: {
    workType: "curated",
    submittedBy: "ModelAtlas contributor",
    license: "See upstream terms"
  },
  demo: {
    mode: "external-site",
    platform: "custom",
    previewUrl: "https://example.org/demo",
    coverImage: "https://example.org/cover.webp"
  },
  links: {
    creatorProfile: "https://example.org/creator",
    creatorWebsite: "https://example.org",
    website: "https://example.org/project",
    sourceCode: "https://github.com/example/project",
    originalPost: "https://example.org/original-post",
    documentation: "https://example.org/docs",
    externalDemo: "https://example.org/demo",
    video: "https://www.youtube.com/watch?v=example"
  },
  originalPrompt: {
    text: "Exact creator-provided prompt, preserved verbatim.",
    language: "en",
    attribution: "creator-supplied",
    sourceUrl: "https://example.org/original-post"
  }
}
```

The URLs above are placeholders for schema illustration, not real submissions.

## Original prompt policy

- `originalPrompt.text` must be supplied by the creator or faithfully transcribed from a cited public source.
- Preserve original language, line breaks, placeholders and wording. Do not silently rewrite, translate or optimize it.
- `attribution` must be `creator-supplied`, `source-quoted` or `community-submitted`.
- If only a derivative prompt is available, label it as an adaptation and keep it separate from the original prompt field.
- If the original prompt is unavailable, omit the field and show that it was not published; never invent one.

## Attribution and evidence

Keep creator, submitter, upstream publisher and verifier as distinct roles. A public profile or contact link must be shared with consent. Use `verified` only when reproduction details are present and independently checkable; an external link or creator claim alone is not independent verification.

## Security and deployment

Static demos are untrusted third-party code. Host them in their own directory and origin/path boundary, never inject their HTML into the main platform DOM. Prefer opening hosted demos in a separate tab or isolated iframe. For iframe embedding, use a restrictive sandbox and only enable the permissions the demo needs. Do not place secrets or API keys in committed demos. Check relative asset paths, entry-file existence, mobile layout and outbound network dependencies before publishing.

The current GitHub Pages deployment is static hosting: no server-side execution, uploads, authentication or runtime isolation service is implied. A submission form or upload workflow must not claim to publish files until a real backend or repository automation is implemented.
