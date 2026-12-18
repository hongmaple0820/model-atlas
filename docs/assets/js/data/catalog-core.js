export function isWorkEntry(entry) {
  return !!entry && typeof entry === 'object' && ['work', 'demo', 'prompt', 'workflow'].includes(entry.type);
}

export function normalizeCatalog(rawWorks = [], rawAuthors = [], rawCollections = []) {
  const authors = (Array.isArray(rawAuthors) ? rawAuthors : []).filter(a => a && a.id).map(a => ({ ...a }));
  const authorMap = new Map(authors.map(a => [a.id, a]));
  const works = (Array.isArray(rawWorks) ? rawWorks : []).filter(isWorkEntry).map(work => {
    const entry = {
      ...work,
      type: 'work',
      tags: Array.isArray(work.tags) ? work.tags.slice() : [],
      links: work.links && typeof work.links === 'object' ? { ...work.links } : {},
      author: authorMap.get(work.authorId) || null
    };
    entry.hasOriginalPrompt = !!(entry.originalPrompt && entry.originalPrompt.text);
    entry.hasAnyPrompt = entry.hasOriginalPrompt || !!(entry.prompt && String(entry.prompt).trim());
    entry.hasSource = !!(entry.links && entry.links.sourceCode);
    return entry;
  });
  const workIds = new Set(works.map(w => w.id));
  const collections = (Array.isArray(rawCollections) ? rawCollections : [])
    .filter(c => c && c.id && Array.isArray(c.workIds))
    .map(c => ({ ...c, workIds: c.workIds.filter(id => workIds.has(id)) }))
    .filter(c => c.workIds.length > 0);
  return { works, authors, collections, authorMap };
}

export function workStats(works = []) {
  const stats = { works: works.length, playable: 0, videos: 0, originalPrompts: 0, sources: 0, creators: new Set() };
  for (const work of works) {
    const mode = work.demo && work.demo.mode;
    if (mode === 'hosted-static') stats.playable += 1;
    if (mode === 'video') stats.videos += 1;
    if (work.originalPrompt && work.originalPrompt.text) stats.originalPrompts += 1;
    if (work.links && work.links.sourceCode) stats.sources += 1;
    if (work.authorId) stats.creators.add(work.authorId);
  }
  stats.creators = stats.creators.size;
  return stats;
}

export function worksByAuthor(works, authorId) {
  return works.filter(w => w.authorId === authorId);
}

export function relatedWorks(works, work, limit = 3) {
  if (!work) return [];
  const explicit = (work.relations || []).map(r => r.targetId);
  const tagSet = new Set(work.tags || []);
  const scored = works.filter(w => w.id !== work.id).map(w => {
    let score = 0;
    if (explicit.includes(w.id)) score += 10;
    if ((w.relations || []).some(r => r.targetId === work.id)) score += 10;
    if (w.authorId === work.authorId) score += 2;
    if (w.category === work.category) score += 2;
    for (const tag of w.tags || []) if (tagSet.has(tag)) score += 1;
    return { w, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(x => x.w);
}
