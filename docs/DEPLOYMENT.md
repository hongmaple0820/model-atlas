# Website deployment / 官网部署

The website is a static site in `docs/`. Production deploys the generated `dist/` from `node scripts/build-site.mjs`. No dependencies to install, no API keys, no server runtime.

**Primary domain: https://hongmaple.top/** (custom domain, root path). The build defaults `SITE_URL` to `https://hongmaple.top/`; every canonical/OG/sitemap/feed URL uses it. GitHub Pages (`https://hongmaple0820.github.io/model-atlas/`) remains a secondary mirror.

## Local preview
```bash
node scripts/serve.mjs docs     # source site at http://127.0.0.1:4173/ (work links use item.html?id=)
npm run dev                     # build + serve dist at http://127.0.0.1:4174/, rebuild on docs changes
npm run check                   # validate + unit tests + build + dist checks
```

## Hosting targets

### 1. Cloudflare Pages (primary)
Two equivalent ways:

**A. GitHub Actions + Wrangler (workflow included: `.github/workflows/deploy-cloudflare.yml`)**
1. Create the Pages project once (dashboard **Workers & Pages → Create → Pages → Direct Upload**, name `model-atlas`), or run `npx wrangler pages project create model-atlas --production-branch=main`.
2. Add repository secrets: `CLOUDFLARE_API_TOKEN` (token with *Cloudflare Pages: Edit* permission) and `CLOUDFLARE_ACCOUNT_ID`.
3. Push to `main` (or run the workflow manually). It runs validation + unit tests, builds with `SITE_URL=https://hongmaple.top/`, checks `dist/`, then `wrangler pages deploy dist --project-name=model-atlas --branch=main`.

**B. Cloudflare Git integration (no token)**
- Connect the repo; Framework preset `None`; Build command `node scripts/build-site.mjs`; Build output directory `dist`; env `NODE_VERSION=22`, `SITE_URL=https://hongmaple.top/`.

### 2. Netlify (optional mirror)
- `netlify.toml` is included: build `node scripts/build-site.mjs`, publish `dist`, Node 22, `SITE_URL=https://hongmaple.top/`.
- Connect the repo or drag-and-drop `dist/`. Keep canonical pointing at `https://hongmaple.top/`.

### 3. Vercel (optional mirror)
- `vercel.json` sets `buildCommand: node scripts/build-site.mjs`, `outputDirectory: dist`.
- The default `SITE_URL` is already `https://hongmaple.top/`; no extra env is needed unless you change the domain.

### 4. GitHub Pages (secondary mirror, already configured)
- `.github/workflows/pages.yml` runs validation, builds `dist/`, checks it and uploads `dist/`.
- Canonical/OG/feed URLs point to `https://hongmaple.top/` (the custom domain), so the github.io copy is treated as a mirror for search engines.

## Custom domain `hongmaple.top`

1. **DNS on Cloudflare**: add `hongmaple.top` to Cloudflare (free plan) and change the registrar nameservers to the two Cloudflare nameservers shown. (If DNS stays elsewhere, the apex needs CNAME flattening/ALIAS; moving DNS to Cloudflare is simplest.)
2. **Cloudflare Pages → project `model-atlas` → Custom domains → Set up a custom domain**: add `hongmaple.top` (and `www.hongmaple.top`). Cloudflare creates the DNS records and the TLS certificate automatically.
3. **www → apex**: `docs/_redirects` includes `https://www.hongmaple.top/* https://hongmaple.top/:splat 301`. If Pages ignores cross-domain `_redirects`, add a Cloudflare Redirect Rule (`www.hongmaple.top` → `https://hongmaple.top` 301) or a proxied CNAME + Redirect Rule.
4. **Verify** after deploy: `https://hongmaple.top/` loads the new home, `https://hongmaple.top/work/claude-artifacts/` returns 200 with canonical `https://hongmaple.top/work/claude-artifacts/`, `sitemap.xml`/`feed.json` use the new domain, `www` redirects to apex.
5. **Optional**: enable HTTPS Always, HSTS, Early Hints, HTTP/3 (Cloudflare defaults are already good).

## What the build produces
- Copied site + hosted demos + `_headers` / `_redirects` (consumed by Cloudflare Pages / Netlify).
- `work/<id>/index.html` shells with canonical/OG/JSON-LD for every work.
- `sitemap.xml`, `robots.txt`, `feed.json`, `feed.xml`, `llms.txt`, `manifest.webmanifest`, `sw.js`.
- `<meta name="atlas-build">` in every HTML page (enables pretty work links and service worker registration).

## Release checks
- `npm run check` passes locally.
- Smoke test desktop (1440×900) and mobile (390×844) for: home, works filters, search palette, item detail, hosted demo theater, favorites/box, theme and language toggles.
- Confirm `sitemap.xml`/`feed.json` use `https://hongmaple.top/` and that no secrets or private data are in `docs/`.

## Notes
- `docs/` remains directly viewable without building; the generated `dist/` is git-ignored.
- Service worker registers only in built output; local source preview stays uncached.
- Changing the primary domain only requires updating `SITE_URL` (build default in `scripts/build-site.mjs` and `scripts/check-dist.mjs`) and rebuilding.
