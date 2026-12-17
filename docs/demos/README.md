# Hosted demos / 内部托管 Demo

This directory is reserved for static, browser-runnable showcase projects.

## Directory convention

Place each demo in its own category and slug directory:

```text
docs/demos/
  image/
    my-image-tool/
      index.html
      styles.css
      app.js
      assets/
  3d/
    my-3d-scene/
      index.html
      assets/
```

In the matching `docs/data/catalog.js` work record, set:

```js
demo: {
  mode: "hosted-static",
  platform: "custom",
  hostedPath: "demos/image/my-image-tool/",
  entryFile: "index.html"
}
```

The showcase detail page resolves this to a launch link. Keep each demo self-contained and use relative asset paths. GitHub Pages serves these files as static assets; it does not run Node, Python, databases, server routes or secret-bearing backend code.

## Publishing checklist

- [ ] The entry file exists and loads from a GitHub Pages path.
- [ ] CSS, JS, fonts and images use correct relative paths.
- [ ] No API keys, tokens, private data or credentials are committed.
- [ ] No hidden tracking or unexpected outbound requests.
- [ ] Third-party assets and fonts have documented reuse rights.
- [ ] Mobile layout and keyboard interaction are usable.
- [ ] The work record includes creator, original source, license and evidence status.
- [ ] The demo is tested separately; do not mark it verified from a successful page load alone.

Static demos are untrusted content. Do not inject their source into the main ModelAtlas page. Prefer a separate tab or a separately isolated origin for execution. See [Showcase schema](../SHOWCASE_SCHEMA.md).