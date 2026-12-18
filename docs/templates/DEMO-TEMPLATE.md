# Hosted demo template / 站内 Demo 模板

Use the scaffold to create a compliant starter:

```bash
node scripts/new-work.mjs --id=my-work --category=image --title="My work"
```

That creates `docs/demos/<category>/<slug>/index.html` and prints a work record draft for `docs/data/catalog.js`.

## Checklist
- [ ] `index.html` is self-contained: inline CSS/JS or relative local files; no CDN scripts; no `http://` resources.
- [ ] Works without `localStorage`, cookies or parent-page access (iframe sandbox has no `allow-same-origin`).
- [ ] No API keys, tokens, private data, hidden tracking or unexpected network requests.
- [ ] Mobile layout and keyboard interaction are usable; `prefers-reduced-motion` respected.
- [ ] Honest labelling: illustrative fixtures say so; real works document model/provider/settings/reproduction and asset rights.
- [ ] Catalog entry has `demo.mode: 'hosted-static'`, `demo.platform`, `demo.hostedPath`, `demo.entryFile` and complete attribution.
- [ ] `npm run check` passes.

## Minimal catalog snippet
```js
{
  id: 'my-work', type: 'work', category: 'image', status: 'needs-review',
  title: 'My work', titleZh: '我的作品',
  summary: 'One or two sentences.', summaryZh: '一两句话说明。',
  tags: ['image'], authorId: 'modelatlas-team',
  attribution: { workType: 'original', submittedBy: 'Your name', license: 'CC BY 4.0' },
  version: '1.0.0', updatedAt: '2026-12-18',
  changelog: [{ version: '1.0.0', date: '2026-12-18', note: 'Initial release.' }], relations: [],
  source: 'https://github.com/hongmaple0820/model-atlas',
  demo: { mode: 'hosted-static', platform: 'custom', hostedPath: 'demos/image/my-work/', entryFile: 'index.html' }
}
```
