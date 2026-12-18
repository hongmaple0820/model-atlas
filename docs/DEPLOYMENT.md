# Website deployment / 官网部署

The website is a static site in `docs/`. Production deploys the generated `dist/` from `node scripts/build-site.mjs`. No dependencies to install, no API keys, no server runtime.

## Local preview
```bash
node scripts/serve.mjs docs     # source site at http://127.0.0.1:4173/ (work links use item.html?id=)
npm run dev                     # build + serve dist at http://127.0.0.1:4174/, rebuild on docs changes
npm run check                   # validate + unit tests + build + dist checks
```

## GitHub Pages
1. Repository **Settings → Pages → Build and deployment → GitHub Actions**.
2. Push to `main` (paths: `docs/**`, `scripts/**`, `package.json`, workflow). The **Deploy ModelAtlas website** workflow runs validation, `node scripts/build-site.mjs`, `node scripts/check-dist.mjs`, then uploads `dist/` with `actions/upload-pages-artifact` and deploys with `actions/deploy-pages`.
3. Default URL: `https://hongmaple0820.github.io/model-atlas/`. Set the repository variable `SITE_URL` to override canonical/feed URLs (e.g. a custom domain).

## What the build produces
- Copied site + hosted demos.
- `work/<id>/index.html` shells with canonical/OG/JSON-LD for every work.
- `sitemap.xml`, `robots.txt`, `feed.json`, `feed.xml`, `llms.txt`, `manifest.webmanifest`, `sw.js`.
- `<meta name="atlas-build">` in every HTML page (enables pretty work links and service worker registration).

## Release checks
- `npm run check` passes locally.
- Smoke test desktop (1440×900) and mobile (390×844) for: home, works filters, search palette, item detail, hosted demo theater, favorites/box, theme and language toggles.
- Confirm local links, `robots.txt`/`sitemap.xml` URLs, and that no secrets or private data are in `docs/`.
- After deploy, verify a work URL (`/work/<id>/`) and that the service worker updates on the next visit.

## Notes
- `docs/` remains directly viewable without building; the generated `dist/` is git-ignored.
- Service worker registers only in built output; local source preview stays uncached.
