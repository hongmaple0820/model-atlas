import { normalizeCatalog } from './catalog-core.js';

let cached = null;

export async function waitForData() {
  if (Array.isArray(window.MODELATLAS_CATALOG)) return;
  await new Promise(resolve => {
    if (document.readyState !== 'loading') { setTimeout(resolve, 0); return; }
    document.addEventListener('DOMContentLoaded', resolve, { once: true });
  });
}

export function getCatalog() {
  if (cached) return cached;
  const imported = window.MODELATLAS_IMPORTED || {};
  const covers = window.MODELATLAS_COVERS || {};
  const rawWorks = [
    ...(Array.isArray(window.MODELATLAS_CATALOG) ? window.MODELATLAS_CATALOG : []),
    ...(Array.isArray(imported.works) ? imported.works : [])
  ].map(w => {
    if (w && w.demo && !w.demo.coverImage && covers[w.id]) {
      return { ...w, demo: { ...w.demo, coverImage: covers[w.id] } };
    }
    return w;
  });
  const authors = [
    ...(Array.isArray(window.MODELATLAS_AUTHORS) ? window.MODELATLAS_AUTHORS : []),
    ...(Array.isArray(imported.authors) ? imported.authors : [])
  ];
  const collections = window.MODELATLAS_COLLECTIONS || [];
  cached = normalizeCatalog(rawWorks, authors, collections);
  return cached;
}

export function getWork(id) {
  if (!id) return null;
  return getCatalog().works.find(w => w.id === id) || null;
}

export function getAuthor(id) {
  if (!id) return null;
  return getCatalog().authors.find(a => a.id === id) || null;
}

export function getModels() { return Array.isArray(window.MODELATLAS_MODELS) ? window.MODELATLAS_MODELS : []; }
export function getProviders() { return Array.isArray(window.MODELATLAS_PROVIDERS) ? window.MODELATLAS_PROVIDERS : []; }
export function getEcosystem() { return window.MODELATLAS_ECOSYSTEM || { products: [], resources: [] }; }
export function getNews() { return Array.isArray(window.MODELATLAS_NEWS) ? window.MODELATLAS_NEWS : []; }
