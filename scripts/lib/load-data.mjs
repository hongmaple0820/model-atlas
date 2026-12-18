import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

export async function loadScript(relativePath, globalName) {
  const source = await readFile(new URL('../../' + relativePath, import.meta.url), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { timeout: 1500, filename: relativePath });
  return sandbox.window[globalName];
}

export async function loadData() {
  const [works, authors, collections, models, providers] = await Promise.all([
    loadScript('docs/data/catalog.js', 'MODELATLAS_CATALOG'),
    loadScript('docs/data/catalog.js', 'MODELATLAS_AUTHORS'),
    loadScript('docs/data/collections.js', 'MODELATLAS_COLLECTIONS'),
    loadScript('docs/data/models.js', 'MODELATLAS_MODELS'),
    loadScript('docs/data/providers.js', 'MODELATLAS_PROVIDERS')
  ]);
  return { works, authors, collections, models, providers };
}
