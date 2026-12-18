export function getParams() { return new URLSearchParams(location.search); }
export function getParam(name, fallback = '') { const v = getParams().get(name); return v == null ? fallback : v; }

const DEFAULTS = { q: '', mode: 'all', platform: 'all', category: 'all', model: 'all', prompt: 'all', source: 'all', sort: 'editorial' };

export function getFilterState() {
  const p = getParams();
  const state = {};
  for (const [key, fallback] of Object.entries(DEFAULTS)) state[key] = p.get(key) || fallback;
  return state;
}

export function setParams(patch, { push = false } = {}) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(patch)) {
    if (value == null || value === '' || value === 'all' || (key === 'sort' && value === 'editorial') || (key === 'q' && value === '')) url.searchParams.delete(key);
    else url.searchParams.set(key, String(value));
  }
  history[push ? 'pushState' : 'replaceState'](null, '', url);
}

export function onParamsChange(handler) {
  window.addEventListener('popstate', () => handler(getFilterState()));
}

export function urlFor(base, file, params) {
  const u = new URL(file, base);
  if (params) for (const [k, v] of Object.entries(params)) if (v != null && v !== '') u.searchParams.set(k, String(v));
  return u.href;
}
