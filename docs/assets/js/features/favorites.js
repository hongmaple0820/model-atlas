import { store } from '../core/store.js';

const FAV_KEY = 'favorites';
const RECENT_KEY = 'recent';
const MAX_RECENT = 24;

function readIds() {
  const raw = store.get(FAV_KEY, []);
  return Array.isArray(raw) ? raw.filter(x => typeof x === 'string') : [];
}

export function getFavorites() { return readIds(); }
export function isFavorite(id) { return readIds().includes(id); }

export function toggleFavorite(id) {
  const ids = readIds();
  const index = ids.indexOf(id);
  let added;
  if (index >= 0) { ids.splice(index, 1); added = false; } else { ids.unshift(id); added = true; }
  store.set(FAV_KEY, ids);
  window.dispatchEvent(new CustomEvent('atlas:favorites', { detail: { ids } }));
  return added;
}

export function clearFavorites() { store.set(FAV_KEY, []); window.dispatchEvent(new CustomEvent('atlas:favorites', { detail: { ids: [] } })); }

export function getRecent() {
  const raw = store.get(RECENT_KEY, []);
  return Array.isArray(raw) ? raw.filter(x => x && typeof x.id === 'string') : [];
}

export function recordVisit(id) {
  if (!id) return;
  const list = getRecent().filter(x => x.id !== id);
  list.unshift({ id, at: Date.now() });
  store.set(RECENT_KEY, list.slice(0, MAX_RECENT));
}

export function clearRecent() { store.set(RECENT_KEY, []); }

export function onFavoritesChange(handler) {
  const listener = e => handler(e.detail.ids);
  window.addEventListener('atlas:favorites', listener);
  return () => window.removeEventListener('atlas:favorites', listener);
}

export function syncFavoriteButtons(root = document) {
  for (const btn of root.querySelectorAll('[data-fav-id]')) {
    const on = isFavorite(btn.dataset.favId);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('is-on', on);
    const label = btn.querySelector('[data-fav-label]');
    if (label) label.textContent = '';
  }
}
