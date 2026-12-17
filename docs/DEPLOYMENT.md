# Website deployment / 官网部署

The website is a static site in `docs/`. It has no build step and does not require an API key.

## GitHub Pages setup
1. Open the repository's **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Ensure the repository allows GitHub Actions to deploy Pages.
4. Re-run the **Deploy ModelAtlas website** workflow from the Actions tab.
5. After a successful run, visit `https://hongmaple0820.github.io/model-atlas/`.

The workflow uses `actions/configure-pages`, uploads the `docs/` directory, and deploys it with the official Pages actions. The workflow can request first-time enablement, but the connected GitHub integration may not have permission to create the Pages site. In that case, the repository owner must enable Pages once in Settings.

## Local preview
Open `docs/index.html` in a browser. The site uses local JavaScript and CSS; Google Fonts are an optional external enhancement with system-font fallbacks.

## Release checks
- Confirm every logo reference resolves inside the published `docs/` directory.
- Confirm catalog source links point to real GitHub files.
- Test language toggle, search, category filters, prompt variable substitution, and copy fallback.
- Verify mobile navigation remains visible and horizontally scrollable.
