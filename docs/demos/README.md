# Hosted demos / 站内托管 Demo

This directory holds self-contained static demos served with the site. Each demo lives in its own directory:

```text
docs/demos/<category>/<slug>/
  index.html      required entry
  styles.css / app.js / assets/   optional, relative paths only
```

Register the work in `docs/data/catalog.js` (see [SHOWCASE_SCHEMA.md](../SHOWCASE_SCHEMA.md)):
```js
demo: {
  mode: 'hosted-static',
  platform: 'custom',
  hostedPath: 'demos/<category>/<slug>/',
  entryFile: 'index.html'
}
```

## Scaffold
```bash
node scripts/new-work.mjs --id=my-demo --category=image --title="My demo"
```
Creates the demo directory with a starter `index.html` and prints a catalog draft.

## Rules
- **Self-contained**: no external `<script src="https://…">` or CDN dependencies (validator fails them); no `http://` resources.
- **Sandbox-safe**: demos run in an iframe sandbox with scripts/forms/pointer-lock/modals/popups but **without `allow-same-origin`**. Do not assume `localStorage`, cookies or parent-page access. Use in-memory state; clipboard may be blocked (show a selectable fallback).
- **No secrets / tracking / API keys**; no network calls required for the core experience.
- **Mobile + keyboard usable**; respect `prefers-reduced-motion`; no horizontal overflow.
- **Honest**: a demo that is a pipeline fixture or deterministic tool must be labelled `illustrative` and must not claim AI-generated output. Real demos document model/provider/settings/reproduction and asset rights.
- **Attribution**: creator, source and licence live on the work record; the demo page itself carries a small title/label.

## Verification
`node scripts/validate-showcases.mjs` checks that every hosted entry exists and contains no external/insecure scripts; `npm run check` runs it together with the full catalog validation and build.
