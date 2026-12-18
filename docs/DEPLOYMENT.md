# Website deployment / 官网部署

The website is a static site in `docs/`. Production deploys the generated `dist/` from `node scripts/build-site.mjs`. No dependencies to install, no API keys, no server runtime.

**Primary domain: https://atlas.hongmaple.top/** (subdomain; the apex `hongmaple.top` keeps the existing 鸿枫官网 VitePress site). The build defaults `SITE_URL` to `https://atlas.hongmaple.top/`; every canonical/OG/sitemap/feed URL uses it. GitHub Pages (`https://hongmaple0820.github.io/model-atlas/`) is a secondary mirror.

## Local preview
```bash
node scripts/serve.mjs docs     # source site at http://127.0.0.1:4173/ (work links use item.html?id=)
npm run dev                     # build + serve dist at http://127.0.0.1:4174/, rebuild on docs changes
npm run check                   # validate + unit tests + build + dist checks
```

## Windows one-click launchers (absolute paths)

These `.cmd` wrappers embed the absolute repo path and pass through extra arguments (`%*`); double-click works (they pause at the end when no arguments are given).

| Launcher (absolute path) | What it does |
| --- | --- |
| `F:\maple\model-atlas\scripts\release.cmd` | checks + build + deploy to Cloudflare Pages (auto `wrangler login` if needed) |
| `F:\maple\model-atlas\scripts\release-both.cmd` | same + `git push` to trigger GitHub Pages |
| `F:\maple\model-atlas\scripts\release-github.cmd` | checks + build + push (GitHub Pages only) |
| `F:\maple\model-atlas\scripts\release-dry-run.cmd` | all local checks, prints the would-be deploy commands, no network/install |
| `F:\maple\model-atlas\scripts\check.cmd` | validate + unit tests + build + dist check only |
| `F:\maple\model-atlas\scripts\preview.cmd` | local source preview at http://127.0.0.1:4173/ |
| `F:\maple\model-atlas\scripts\check-links.cmd` | audit every external source/demo/link in the catalog (4xx fails, bot-block/timeouts warn) |
| `F:\maple\model-atlas\scripts\import-works.cmd` | regenerate imported works (awesome prompts / HF Spaces / Bilibili / YouTube seeds) |

Terminal examples:
```bat
F:\maple\model-atlas\scripts\release.cmd
F:\maple\model-atlas\scripts\release-both.cmd --skip-tests
F:\maple\model-atlas\scripts\release-dry-run.cmd
```

## One-command release (`npm run release`)

The release script does everything except the one-time browser login/authorization:

```bash
npm run release                         # validate + tests + build + check + deploy to Cloudflare Pages
npm run release -- --target=github      # validate + tests + build + check + git push (triggers GitHub Pages workflow)
npm run release -- --target=both        # Cloudflare Pages deploy + push to GitHub Pages
npm run release -- --dry-run            # run all local checks, print what would be deployed, touch nothing remote
npm run release -- --skip-tests         # skip unit tests (not recommended)
npm run release -- --check-links       # also audit external catalog URLs (failures are reported, release continues)
npm run check:links                     # standalone external link audit (add -- --soft for report-only)
npm run release -- --site-url=https://atlas.hongmaple.top/
```

What the Cloudflare path does automatically:
1. `validate-catalog` → `validate-showcases` → `node --test` → build → `check-dist`.
2. Checks `wrangler whoami`; if not logged in it launches `wrangler login` (browser OAuth — this is the only thing you do).
3. Creates the Pages project `model-atlas` if it does not exist yet.
4. Uploads `dist/` with `wrangler pages deploy dist --project-name=model-atlas --branch=main`.
5. If `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` are also in the environment, tries to attach the custom domain via the Pages API; otherwise prints the one-line reminder for Pages → Custom domains.
6. Probes `https://atlas.hongmaple.top/` and reports the HTTP status.

The script uses `npx --yes wrangler@3` (downloaded on demand; no repo dependencies are added). `--dry-run` never calls npx, git push or the network.

## Hosting targets (dual hosting)

Every push to `main` can publish to **both** targets at once:

| Target | Trigger | Result |
| --- | --- | --- |
| Cloudflare Pages (`model-atlas`) | `.github/workflows/deploy-cloudflare.yml` (needs secrets) or Git integration / `npm run deploy:cf` | primary — custom domain `https://atlas.hongmaple.top/` |
| GitHub Pages | `.github/workflows/pages.yml` (no secrets needed) | mirror — `https://hongmaple0820.github.io/model-atlas/` |

Canonical / OG / sitemap / feed URLs always use `SITE_URL` (default `https://atlas.hongmaple.top/`), so the GitHub Pages copy is treated as a mirror for search engines. Override without editing code via repository variable `SITE_URL` (Settings → Secrets and variables → Actions → Variables) or the `SITE_URL` env at build time.

`wrangler.toml` pins the Pages project (`name = "model-atlas"`, `pages_build_output_dir = "dist"`) so `npx wrangler pages deploy` and Cloudflare Git integration pick up the right settings.

### 1. Cloudflare Pages (primary)
Two equivalent ways:

**A. GitHub Actions + Wrangler (workflow included: `.github/workflows/deploy-cloudflare.yml`)**
1. Create the Pages project once (dashboard **Workers & Pages → Create → Pages → Direct Upload**, name `model-atlas`), or run `npx wrangler pages project create model-atlas --production-branch=main`.
2. Add repository secrets: `CLOUDFLARE_API_TOKEN` (token with *Cloudflare Pages: Edit* permission) and `CLOUDFLARE_ACCOUNT_ID`.
3. Push to `main` (or run the workflow manually). It runs validation + unit tests, builds with `SITE_URL=https://atlas.hongmaple.top/`, checks `dist/`, then `wrangler pages deploy dist --project-name=model-atlas --branch=main`. Without the two secrets the deploy step is skipped with a notice (the rest of the checks still run).

**Configure the GitHub Actions secrets automatically (one command)**

1. Create a Cloudflare API token: Cloudflare dashboard → **My Profile → API Tokens → Create Token → Create Custom Token**. Permissions:
   - `Account` · `Cloudflare Pages` · **Edit**
   - `Account` · `Account Settings` · **Read**
   - optional (only if you want the release script to attach the custom domain / DNS automatically): `Zone` · `DNS` · **Edit** and `Zone` · `Zone` · **Read**, Zone resources: `hongmaple.top`
   Account resources: include your account. Continue → Create token → copy it.
2. Run `F:\maple\model-atlas\scripts\setup-secrets.cmd` (or `npm run setup:secrets`) and paste the token when prompted (hidden input).
   - Gets GitHub auth from Git Credential Manager (or `GITHUB_TOKEN` env); requires repo admin.
   - Verifies the Cloudflare token, detects the account id, seals both values with PyNaCl (GitHub public key) and stores `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` in **Settings → Secrets and variables → Actions**.
   - Triggers the **Deploy to Cloudflare Pages** workflow.
   - `node scripts/setup-secrets.mjs --dry-run` checks GitHub API + encryption without uploading anything.
   Requires Node 22+ and Python with PyNaCl (already present on this machine). Alternatively add the two secrets manually in the GitHub UI.

**B. Cloudflare Git integration (no token)**
- Connect the repo; Framework preset `None`; Build command `node scripts/build-site.mjs`; Build output directory `dist`; env `NODE_VERSION=22`, `SITE_URL=https://atlas.hongmaple.top/`.

**C. One-command direct deploy (local machine or CI)**
- `npm run deploy:cf` runs validators, builds, checks `dist/`, then executes `npx --yes wrangler@3 pages deploy dist --project-name=model-atlas --branch=main`.
- Requires `npx` + Cloudflare auth (`npx wrangler login`, or `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` env). First time: `npx wrangler pages project create model-atlas --production-branch=main`.

### 2. Netlify (optional mirror)
- `netlify.toml` is included: build `node scripts/build-site.mjs`, publish `dist`, Node 22, `SITE_URL=https://atlas.hongmaple.top/`.
- Connect the repo or drag-and-drop `dist/`. Keep canonical pointing at `https://atlas.hongmaple.top/`.

### 3. Vercel (optional mirror)
- `vercel.json` sets `buildCommand: node scripts/build-site.mjs`, `outputDirectory: dist`.
- The default `SITE_URL` is already `https://atlas.hongmaple.top/`; no extra env is needed unless you change the domain.

### 4. GitHub Pages (secondary mirror, already configured)
- `.github/workflows/pages.yml` runs validation, builds `dist/`, checks it and uploads `dist/`.
- Canonical/OG/feed URLs point to `https://atlas.hongmaple.top/` (the primary domain), so the github.io copy is treated as a mirror for search engines.

## Custom domain `atlas.hongmaple.top`

The apex `hongmaple.top` already serves the existing 鸿枫官网 (VitePress) on Cloudflare — do not replace it.

1. **DNS** (Cloudflare DNS for `hongmaple.top`): add a `CNAME` record `atlas` → `model-atlas.pages.dev` (proxied). No nameserver change is needed because the zone is already on Cloudflare.
2. **Cloudflare Pages → project `model-atlas` → Custom domains → Set up a custom domain**: add `atlas.hongmaple.top`. Cloudflare validates the CNAME and issues the TLS certificate automatically.
3. **Verify** after deploy: `https://atlas.hongmaple.top/` loads the new home, `https://atlas.hongmaple.top/work/claude-artifacts/` returns 200 with canonical `https://atlas.hongmaple.top/work/claude-artifacts/`, `sitemap.xml`/`feed.json` use the new domain. The apex site stays untouched.
4. **Optional**: enable HTTPS Always, HSTS, Early Hints, HTTP/3 (Cloudflare defaults are already good).

## What the build produces
- Copied site + hosted demos + `_headers` (consumed by Cloudflare Pages / Netlify).
- `work/<id>/index.html` shells with canonical/OG/JSON-LD for every work.
- `sitemap.xml`, `robots.txt`, `feed.json`, `feed.xml`, `llms.txt`, `manifest.webmanifest`, `sw.js`.
- `<meta name="atlas-build">` in every HTML page (enables pretty work links and service worker registration).

## Release checks
- `npm run check` passes locally.
- Smoke test desktop (1440×900) and mobile (390×844) for: home, works filters, search palette, item detail, hosted demo theater, favorites/box, theme and language toggles.
- Confirm `sitemap.xml`/`feed.json` use `https://atlas.hongmaple.top/` and that no secrets or private data are in `docs/`.

## Notes
- Dual hosting is supported out of the box: Cloudflare Pages primary + GitHub Pages mirror, both built from the same `docs/` source and `dist/` output.
- `docs/` remains directly viewable without building; the generated `dist/` is git-ignored.
- Service worker registers only in built output; local source preview stays uncached.
- Changing the primary domain only requires updating `SITE_URL` (build default in `scripts/build-site.mjs` and `scripts/check-dist.mjs`) and rebuilding.
