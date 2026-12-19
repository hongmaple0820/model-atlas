// BM25F + CJK Bigram + Prefix + 1-Edit Fuzzy Search Engine (Zero Dependencies)
// WeakMap-memoized index makes repeated searches O(matches) instead of O(N * fields).

const CJK_RE = /[\u3400-\u9fff\uf900-\ufaff]/;
const FIELD_OPS = new Set(['platform', 'mode', 'category', 'author', 'tag', 'model', 'status', 'has']);

export function normalizeText(value) {
  return String(value ?? '').toLowerCase().normalize('NFKC').trim();
}

export function tokenize(text) {
  const clean = normalizeText(text);
  if (!clean) return [];
  const tokens = [];
  // Latin / numeric words
  for (const m of clean.matchAll(/[a-z0-9][a-z0-9._+-]*/g)) {
    const w = m[0];
    tokens.push(w);
    if (w.length > 3 && /[._+-]/.test(w)) {
      for (const part of w.split(/[._+-]+/)) if (part) tokens.push(part);
    }
  }
  // CJK unigrams + bigrams for fast Chinese recall & phrase precision
  const cjkRuns = clean.match(/[\u3400-\u9fff\uf900-\ufaff]+/g);
  if (cjkRuns) {
    for (const run of cjkRuns) {
      for (let i = 0; i < run.length; i++) {
        tokens.push(run[i]);
        if (i + 1 < run.length) tokens.push(run.slice(i, i + 2));
      }
    }
  }
  return tokens;
}

// Fast Damerau-Levenshtein <= 1 check (typo tolerance for Latin words >= 4 chars)
function isEditDistanceOne(a, b) {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  if (a === b) return true;
  let i = 0, j = 0, edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (la === lb) {
      if (i + 1 < la && a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; continue; }
      i++; j++;
    } else if (la > lb) {
      i++;
    } else {
      j++;
    }
  }
  return true;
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
    const m = raw.match(/^(platform|mode|category|author|tag|model|status|has):(.+)$/i);
    if (m && FIELD_OPS.has(m[1].toLowerCase())) {
      tokens.push({ field: m[1].toLowerCase(), value: normalizeText(m[2]) });
    } else {
      tokens.push({ field: null, value: normalizeText(raw) });
    }
  }
  return tokens;
}

export function hasAnyPrompt(work) { return !!(work.originalPrompt && work.originalPrompt.text) || !!(work.prompt && work.prompt.trim()); }
export function hasOriginalPrompt(work) { return !!(work.originalPrompt && work.originalPrompt.text); }
export function hasSource(work) { return !!(work.links && work.links.sourceCode); }

function fieldValue(work, author, field) {
  if (field === 'platform') return normalizeText(work.demo && work.demo.platform);
  if (field === 'mode') return normalizeText(work.demo && work.demo.mode);
  if (field === 'category') return normalizeText(work.category);
  if (field === 'author') return normalizeText([work.authorId, author && author.name, author && author.nameZh].filter(Boolean).join(' '));
  if (field === 'tag') return normalizeText((work.tags || []).join(' '));
  if (field === 'model') return normalizeText((work.models || []).join(' '));
  if (field === 'status') return normalizeText(work.status);
  if (field === 'has') {
    const flags = [];
    if (hasOriginalPrompt(work)) flags.push('original', 'prompt');
    else if (hasAnyPrompt(work)) flags.push('prompt');
    if (hasSource(work)) flags.push('source', 'code');
    if (work.demo && work.demo.mode === 'hosted-static') flags.push('demo', 'playable');
    return flags.join(' ');
  }
  return '';
}

const INDEX_CACHE = new WeakMap();
const FIELD_WEIGHTS = { title: 4.5, models: 3.8, tags: 3.2, author: 2.8, summary: 1.8, prompt: 1.0 };

export function buildSearchIndex(works, authors = []) {
  const authorMap = new Map((authors || []).map(a => [a.id, a]));
  const docs = new Array(works.length);
  const postings = new Map(); // token -> Array<{ idx, score }>
  const vocab = [];
  let totalLen = 0;

  for (let i = 0; i < works.length; i++) {
    const work = works[i];
    const author = work.author || authorMap.get(work.authorId) || null;
    const fields = {
      title: normalizeText((work.title || '') + ' ' + (work.titleZh || '')),
      models: normalizeText((work.models || []).join(' ')),
      tags: normalizeText((work.tags || []).join(' ')),
      author: normalizeText([work.authorId, author && author.name, author && author.nameZh].filter(Boolean).join(' ')),
      summary: normalizeText((work.summary || '') + ' ' + (work.summaryZh || '')),
      prompt: normalizeText(((work.originalPrompt && work.originalPrompt.text) || '') + ' ' + (work.prompt || ''))
    };
    const hay = buildHaystack(work, author);
    const termWeights = new Map();
    let docLen = 0;

    for (const [fname, text] of Object.entries(fields)) {
      if (!text) continue;
      const w = FIELD_WEIGHTS[fname];
      const toks = tokenize(text);
      docLen += toks.length;
      const seen = new Map();
      for (const tk of toks) seen.set(tk, (seen.get(tk) || 0) + 1);
      for (const [tk, tf] of seen) {
        // Saturating term frequency per field
        const weighted = w * (1 + Math.log1p(tf - 1) * 0.5);
        termWeights.set(tk, (termWeights.get(tk) || 0) + weighted);
      }
    }
    totalLen += docLen;
    docs[i] = { work, author, hay, fields, len: Math.max(1, docLen) };

    for (const [tk, tw] of termWeights) {
      let bucket = postings.get(tk);
      if (!bucket) { bucket = []; postings.set(tk, bucket); if (!CJK_RE.test(tk) && tk.length >= 3) vocab.push(tk); }
      bucket.push({ idx: i, tw });
    }
  }

  const avgLen = Math.max(1, totalLen / Math.max(1, works.length));
  const N = Math.max(1, works.length);
  const k1 = 1.2, b = 0.6;
  const idf = new Map();

  for (const [tk, bucket] of postings) {
    const df = bucket.length;
    const termIdf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    idf.set(tk, termIdf);
    for (const entry of bucket) {
      const norm = 1 - b + b * (docs[entry.idx].len / avgLen);
      entry.bm25 = termIdf * ((entry.tw * (k1 + 1)) / (entry.tw + k1 * norm));
    }
  }

  return { docs, postings, idf, vocab, size: works.length, authorCount: authors ? authors.length : 0 };
}

function getIndex(works, authors) {
  let cached = INDEX_CACHE.get(works);
  const aLen = authors ? authors.length : 0;
  if (!cached || cached.size !== works.length || (aLen > 0 && cached.authorCount !== aLen)) {
    cached = buildSearchIndex(works, authors);
    INDEX_CACHE.set(works, cached);
  }
  return cached;
}

function scoreFreeToken(index, value) {
  const scores = new Map();
  const qTokens = tokenize(value);
  const isCjk = CJK_RE.test(value);

  // 1. Direct inverted-index BM25F lookup
  for (const qt of qTokens) {
    const exact = index.postings.get(qt);
    if (exact) {
      for (const e of exact) scores.set(e.idx, (scores.get(e.idx) || 0) + e.bm25 * 1.4);
    }
  }

  // 2. Prefix match on Latin vocabulary (e.g. "midj" -> "midjourney")
  if (!isCjk && value.length >= 2) {
    for (const v of index.vocab) {
      if (v.startsWith(value) && v !== value) {
        const list = index.postings.get(v);
        if (list) for (const e of list) scores.set(e.idx, (scores.get(e.idx) || 0) + e.bm25 * 0.9);
      }
    }
  }

  // 3. Exact substring guarantee on cached haystacks (preserves 100% recall for URLs, punctuation, CJK phrases)
  for (let i = 0; i < index.docs.length; i++) {
    const doc = index.docs[i];
    if (doc.hay.includes(value)) {
      let bonus = 1.0;
      if (doc.fields.title.includes(value)) bonus += 6.0;
      if (doc.fields.models.includes(value)) bonus += 4.5;
      if (doc.fields.tags.includes(value)) bonus += 4.0;
      if (doc.fields.author.includes(value)) bonus += 3.0;
      if (doc.fields.summary.includes(value)) bonus += 2.0;
      scores.set(i, (scores.get(i) || 0) + bonus);
    }
  }

  // 4. Typo tolerance fallback (Damerau-Levenshtein <= 1) ONLY if exact/prefix yielded nothing
  if (scores.size === 0 && !isCjk && value.length >= 4) {
    for (const v of index.vocab) {
      if (Math.abs(v.length - value.length) <= 1 && isEditDistanceOne(value, v)) {
        const list = index.postings.get(v);
        if (list) for (const e of list) scores.set(e.idx, (scores.get(e.idx) || 0) + e.bm25 * 0.65);
      }
    }
  }

  return scores;
}

export function searchWorks(works, authors = [], query = '', lang = 'zh') {
  const tokens = parseQuery(query);
  const index = getIndex(works, authors);
  if (!tokens.length) {
    return works.slice().sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  }

  let candidateScores = null;
  for (const token of tokens) {
    const stepScores = new Map();
    if (token.field) {
      const scan = candidateScores ? candidateScores.keys() : index.docs.keys();
      for (const i of scan) {
        const doc = index.docs[i];
        if (fieldValue(doc.work, doc.author, token.field).includes(token.value)) {
          stepScores.set(i, 3.0);
        }
      }
    } else {
      const matched = scoreFreeToken(index, token.value);
      if (candidateScores) {
        for (const [i, sc] of matched) if (candidateScores.has(i)) stepScores.set(i, sc);
      } else {
        for (const [i, sc] of matched) stepScores.set(i, sc);
      }
    }

    if (stepScores.size === 0) return [];
    if (!candidateScores) {
      candidateScores = stepScores;
    } else {
      const next = new Map();
      for (const [i, sc] of stepScores) next.set(i, candidateScores.get(i) + sc);
      candidateScores = next;
    }
  }

  const ranked = Array.from(candidateScores.entries()).map(([idx, score]) => ({ work: index.docs[idx].work, score }));
  ranked.sort((a, b) => b.score - a.score || String(b.work.updatedAt || '').localeCompare(String(a.work.updatedAt || '')));
  return ranked.map(x => x.work);
}

export function highlightMatches(text, query) {
  const raw = String(text || '');
  const terms = parseQuery(query).filter(t => !t.field && t.value.length >= 1).map(t => t.value);
  if (!raw || !terms.length) return [{ text: raw, hit: false }];
  const escaped = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).sort((a, b) => b.length - a.length);
  const re = new RegExp('(' + escaped.join('|') + ')', 'gi');
  const out = [];
  let last = 0;
  for (const m of raw.matchAll(re)) {
    if (m.index > last) out.push({ text: raw.slice(last, m.index), hit: false });
    out.push({ text: m[0], hit: true });
    last = m.index + m[0].length;
  }
  if (last < raw.length) out.push({ text: raw.slice(last), hit: false });
  return out.length ? out : [{ text: raw, hit: false }];
}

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

function popularityScore(work) {
  const s = work && work.stats;
  if (!s) return -1;
  return (Number(s.views) || 0) + (Number(s.likes) || 0) * 20;
}

export function filterWorks(works, filters = {}, options = {}) {
  const { view = 'all', favoriteIds = null, authors = [], tasteScorer = null } = options;
  const q = normalizeText(filters.q || '');

  // Start from BM25F-ranked search matches if query is present
  let base = q ? searchWorks(works, authors, q) : works;
  let list = base.filter(work => {
    if (view === 'prompts' && !hasAnyPrompt(work)) return false;
    if (view === 'favorites' && favoriteIds && !favoriteIds.has(work.id)) return false;
    for (const key of FILTER_KEYS) if (!matchesFilter(work, key, filters[key])) return false;
    return true;
  });

  const sort = filters.sort || 'editorial';
  const byUpdated = (a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  if (q && sort === 'editorial') return list; // Preserve BM25F relevance order when searching!
  if (sort === 'title') list = list.slice().sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
  else if (sort === 'updated') list = list.slice().sort(byUpdated);
  else if (sort === 'popular') list = list.slice().sort((a, b) => popularityScore(b) - popularityScore(a) || byUpdated(a, b));
  else if (sort === 'recommended' && typeof tasteScorer === 'function') list = list.slice().sort((a, b) => tasteScorer(b) - tasteScorer(a) || Number(!!b.editorialPick) - Number(!!a.editorialPick) || byUpdated(a, b));
  else list = list.slice().sort((a, b) => Number(!!b.editorialPick) - Number(!!a.editorialPick) || byUpdated(a, b));
  return list;
}

// Compute dynamic facet counts holding all OTHER active filters & query constant
export function crossFacetCounts(works, filters = {}, key, options = {}) {
  const relaxed = { ...filters, [key]: 'all' };
  const subset = filterWorks(works, relaxed, options);
  return { total: subset.length, counts: facetCounts(subset, key) };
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
