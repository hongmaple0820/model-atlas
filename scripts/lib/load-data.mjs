import { readFile, stat } from 'node:fs/promises';
import vm from 'node:vm';

export async function loadScript(relativePath, globalName) {
  const source = await readFile(new URL('../../' + relativePath, import.meta.url), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(source, sandbox, { timeout: 2000, filename: relativePath });
  return sandbox.window[globalName];
}

async function existsFile(relativePath) {
  try { const info = await stat(new URL('../../' + relativePath, import.meta.url)); return info.isFile(); } catch { return false; }
}

export async function loadData() {
  const [works, authors, collections, models, providers] = await Promise.all([
    loadScript('docs/data/catalog.js', 'MODELATLAS_CATALOG'),
    loadScript('docs/data/catalog.js', 'MODELATLAS_AUTHORS'),
    loadScript('docs/data/collections.js', 'MODELATLAS_COLLECTIONS'),
    loadScript('docs/data/models.js', 'MODELATLAS_MODELS'),
    loadScript('docs/data/providers.js', 'MODELATLAS_PROVIDERS')
  ]);
  let imported = null;
  if (await existsFile('docs/data/works-imported.js')) imported = await loadScript('docs/data/works-imported.js', 'MODELATLAS_IMPORTED');
  const merged = imported || {};
  return {
    works: [...(works || []), ...((merged && Array.isArray(merged.works)) ? merged.works : [])],
    authors: [...(authors || []), ...((merged && Array.isArray(merged.authors)) ? merged.authors : [])],
    collections, models, providers
  };
}
