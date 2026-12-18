// Backwards-compatible alias: prefer `npm run release` or `npm run deploy:cf`.
process.argv.push('--target=cloudflare');
await import('./release.mjs');
