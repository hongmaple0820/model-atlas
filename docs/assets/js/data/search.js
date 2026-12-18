export function normalizeText(value) {
  return String(value ?? '').toLowerCase().normalize('NFKC').trim();
}

export function buildHaystack(work, author) {
  const links = work.links || {};
  const parts = [
    work.title, work.titleZh, work.summary, work.summaryZh, work.category,
    ...(work.tags || []),
    work.demo && work.demo.platform, work.demo && work.demo.mode,
    author && author.name, author && author.nameZh,
    ...Object.values(links),
    ...(work.models || []),
    work.originalPrompt && work.originalPrompt.text,
    work.prompt
  ];
  return normalizeText(parts.filter(Boolean).join(' '));
}

export function parseQuery(query) {
  const tokens = [];
  for (const raw of String(query || '').trim().split(/\s+/)) {
    if (!raw) continue;
    const m = raw.match(/^(platform|mode|category|author|tag):(.+)$/i);
    if (m) tokens.push({ field: m[1].toLowerCase(), value: normalizeText(m[2]) });
    else tokens.push({ field: null, value: normalizeText(raw) });
  }
  return tokens;
}

function fieldValue(work, author, field) {
  if (field === 'platform') return normalizeText(work.demo && work.demo.platform);
  if (field === 'mode') return normalizeText(work.demo && work.demo.mode);
  if (field === 'category') return normalizeText(work.category);
  if (field === 'author') return normalizeText([work.authorId, author && author.name, author && author.nameZh].filter(Boolean).join(' '));
  if (field === 'tag') return normalizeText((work.tags || []).join(' '));
  return '';
}

export function searchWorks(works, authors = [], query = '', lang = 'zh') {
  const tokens = parseQuery(query);
  const authorMap = new Map(authors.map(a => [a.id, a]));
  const scored = [];
  for (const work of works) {
    const author = authorMap.get(work.authorId);
    const hay = buildHaystack(work, author);
    let ok = true; let score = 0;
    for (const token of tokens) {
      if (token.field) {
        if (!fieldValue(work, author, token.field).includes(token.value)) { ok = false; break; }
        score += 3;
      } else {
        if (!hay.includes(token.value)) { ok = false; break; }
        const titleHay = normalizeText((work.title || '') + ' ' + (work.titleZh || ''));
        if (titleHay.includes(token.value)) score += 6;
        if (normalizeText((work.tags || []).join(' ')).includes(token.value)) score += 4;
        if (normalizeText((author && (author.name + ' ' + (author.nameZh || ''))) || '').includes(token.value)) score += 3;
        if (normalizeText((work.summary || '') + ' ' + (work.summaryZh || '')).includes(token.value)) score += 2;
        score += 1;
      }
    }
    if (ok) scored.push({ work, score });
  }
  scored.sort((a, b) => b.score - a.score || String(b.work.updatedAt || '').localeCompare(String(a.work.updatedAt || '')));
  return scored.map(x => x.work);
}

export function hasAnyPrompt(work) { return !!(work.originalPrompt && work.originalPrompt.text) || !!(work.prompt && work.prompt.trim()); }
export function hasOriginalPrompt(work) { return !!(work.originalPrompt && work.originalPrompt.text); }
export function hasSource(work) { return !!(work.links && work.links.sourceCode); }

export const FILTER_KEYS = ['mode', 'platform', 'category', 'model', 'prompt', 'source'];

export function facetValue(work, key) {
  if (key === 'mode') return (work.demo && work.demo.mode) || '';
  if (key === 'platform') return (work.demo && work.demo.platform) || '';
  if (key === 'category') return work.category || '';
  if (key === 'prompt') return hasOriginalPrompt(work) ? 'original' : hasAnyPrompt(work) ? 'any' : '';
  if (key === 'source') return hasSource(work) ? 'yes' : '';
  return '';
}

export function facetCounts(works, key) {
  const counts = {};
  for (const work of works) {
    if (key === 'model') { for (const model of work.models || []) counts[model] = (counts[model] || 0) + 1; continue; }
    const value = facetValue(work, key);
    if (!value) continue;
    if (key === 'prompt') {
      if (hasOriginalPrompt(work)) counts.original = (counts.original || 0) + 1;
      if (hasAnyPrompt(work)) counts.any = (counts.any || 0) + 1;
    } else {
      counts[value] = (counts[value] || 0) + 1;
    }
  }
  return counts;
}

export function matchesFilter(work, key, value) {
  if (!value || value === 'all') return true;
  if (key === 'prompt') {
    if (value === 'original') return hasOriginalPrompt(work);
    if (value === 'any') return hasAnyPrompt(work);
    return true;
  }
  if (key === 'model') return (work.models || []).includes(value);
  if (key === 'source') return value === 'yes' ? hasSource(work) : true;
  return facetValue(work, key) === value;
}

export function filterWorks(works, filters = {}, options = {}) {
  const { view = 'all', favoriteIds = null } = options;
  const q = normalizeText(filters.q || '');
  const tokens = parseQuery(q);
  let list = works.filter(work => {
    if (view === 'prompts' && !hasAnyPrompt(work)) return false;
    if (view === 'favorites' && favoriteIds && !favoriteIds.has(work.id)) return false;
    for (const key of FILTER_KEYS) if (!matchesFilter(work, key, filters[key])) return false;
    if (tokens.length) {
      const author = work.author || null;
      const hay = buildHaystack(work, author);
      for (const token of tokens) {
        if (token.field) { if (!fieldValue(work, author, token.field).includes(token.value)) return false; }
        else if (!hay.includes(token.value)) return false;
      }
    }
    return true;
  });
  const sort = filters.sort || 'editorial';
  const byUpdated = (a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  if (sort === 'title') list = list.slice().sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
  else if (sort === 'updated') list = list.slice().sort(byUpdated);
  else list = list.slice().sort((a, b) => Number(!!b.editorialPick) - Number(!!a.editorialPick) || byUpdated(a, b));
  return list;
}

export function availableFacetValues(works, key) {
  const set = new Set();
  for (const work of works) {
    if (key === 'prompt') { if (hasAnyPrompt(work)) set.add('any'); if (hasOriginalPrompt(work)) set.add('original'); }
    else if (key === 'source') { if (hasSource(work)) set.add('yes'); }
    else if (key === 'model') { for (const model of work.models || []) set.add(model); }
    else { const v = facetValue(work, key); if (v) set.add(v); }
  }
  return Array.from(set);
}
