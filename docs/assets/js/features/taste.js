// Local-only taste & personalized ranking engine (zero network, zero tracking).
// Inspired by local-first behavior weighting: stronger intents carry higher signal.
import { store } from '../core/store.js';

const KEY = 'taste.v1';
const WEIGHTS = { view: 1, peek: 2, click: 3, share: 4, play: 5, copyPrompt: 6, favorite: 7 };

function emptyProfile() {
  return { tags: {}, models: {}, categories: {}, modes: {}, authors: {}, seen: {}, interactions: 0 };
}

export function getTasteProfile() {
  const raw = store.get(KEY, null);
  if (!raw || typeof raw !== 'object') return emptyProfile();
  return {
    tags: raw.tags || {},
    models: raw.models || {},
    categories: raw.categories || {},
    modes: raw.modes || {},
    authors: raw.authors || {},
    seen: raw.seen || {},
    interactions: Number(raw.interactions) || 0
  };
}

function bump(map, key, delta) {
  if (!key) return;
  const next = Math.min(200, (map[key] || 0) + delta);
  map[key] = Math.round(next * 10) / 10;
}

export function recordTaste(work, action = 'view') {
  if (!work || !work.id) return getTasteProfile();
  const w = WEIGHTS[action] || 1;
  const profile = getTasteProfile();
  profile.interactions += 1;
  profile.seen[work.id] = (profile.seen[work.id] || 0) + 1;
  if (work.category) bump(profile.categories, work.category, w * 1.1);
  if (work.demo && work.demo.mode) bump(profile.modes, work.demo.mode, w * 0.8);
  if (work.authorId) bump(profile.authors, work.authorId, w * 1.2);
  for (const m of work.models || []) bump(profile.models, m, w * 1.4);
  for (const tag of (work.tags || []).slice(0, 6)) bump(profile.tags, tag, w * 0.9);
  store.set(KEY, profile);
  return profile;
}

export function scoreWorkForProfile(work, profile = getTasteProfile()) {
  if (!work || !profile || profile.interactions === 0) return 0;
  let score = 0;
  if (work.category && profile.categories[work.category]) score += Math.log1p(profile.categories[work.category]) * 2.2;
  if (work.demo && work.demo.mode && profile.modes[work.demo.mode]) score += Math.log1p(profile.modes[work.demo.mode]) * 1.4;
  if (work.authorId && profile.authors[work.authorId]) score += Math.log1p(profile.authors[work.authorId]) * 2.5;
  for (const m of work.models || []) if (profile.models[m]) score += Math.log1p(profile.models[m]) * 3.0;
  for (const tag of work.tags || []) if (profile.tags[tag]) score += Math.log1p(profile.tags[tag]) * 1.6;
  // Freshness / novelty bonus for unseen works
  if (!profile.seen[work.id]) score *= 1.18;
  return Math.round(score * 100) / 100;
}

export function recommendWorks(works = [], { excludeIds = [], limit = 8, profile = getTasteProfile() } = {}) {
  if (!profile || profile.interactions < 2) return [];
  const skip = new Set(excludeIds);
  const scored = [];
  for (const w of works) {
    if (skip.has(w.id)) continue;
    const score = scoreWorkForProfile(w, profile);
    if (score > 0.5) scored.push({ w, score });
  }
  scored.sort((a, b) => b.score - a.score || Number(!!b.w.editorialPick) - Number(!!a.w.editorialPick));
  return scored.slice(0, limit).map(x => x.w);
}

export function topInterests(profile = getTasteProfile(), limit = 4) {
  const entries = [
    ...Object.entries(profile.models || {}).map(([k, v]) => ({ kind: 'model', label: k, weight: v * 1.2 })),
    ...Object.entries(profile.tags || {}).map(([k, v]) => ({ kind: 'tag', label: k, weight: v }))
  ];
  entries.sort((a, b) => b.weight - a.weight);
  return entries.slice(0, limit);
}

export function clearTaste() {
  store.remove(KEY);
}
