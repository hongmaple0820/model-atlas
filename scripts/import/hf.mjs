const API = 'https://huggingface.co/api/spaces';
const today = () => new Date().toISOString().slice(0, 10);
const slug = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);

export async function collect({ target = 30, limit = 100, minLikes = 200 } = {}) {
  const res = await fetch(API + '?sort=likes&direction=-1&limit=' + limit, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; ModelAtlasImport/1.0)' }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error('huggingface api ' + res.status);
  const items = await res.json();
  const works = [];
  const authors = [];
  const authorIds = new Set();
  const perAuthor = new Map();
  for (const item of items) {
    if (works.length >= target) break;
    if (!item.id || item.private) continue;
    const likes = Number(item.likes || 0);
    if (likes < minLikes) continue;
    const [owner, name] = item.id.split('/');
    if (!owner || !name) continue;
    const used = perAuthor.get(owner) || 0;
    if (used >= 3) continue;
    const spaceUrl = 'https://huggingface.co/spaces/' + item.id;
    const authorId = 'hf-' + slug(owner);
    works.push({
      id: 'hf-space-' + slug(item.id),
      type: 'work',
      category: 'multimodal',
      status: 'community-reported',
      title: name + ' — Hugging Face Space',
      titleZh: 'Hugging Face Space · ' + name,
      summary: owner + '/' + name + ' — a popular ' + (item.sdk || 'web') + ' Space with ' + likes + ' likes on Hugging Face; the Space repository is the source code.',
      summaryZh: 'Hugging Face 上的热门 Space（点赞 ' + likes + '），仓库即源码，可直接打开体验。',
      tags: ['huggingface', 'space', String(item.sdk || 'web')],
      authorId,
      attribution: { workType: 'curated', submittedBy: 'ModelAtlas import (Hugging Face API)', license: 'See Space / upstream terms' },
      version: '1.0.0', updatedAt: today(),
      changelog: [{ version: '1.0.0', date: today(), note: 'Imported from the Hugging Face Spaces API.' }],
      relations: [],
      editorialPick: false,
      source: spaceUrl,
      demo: { mode: 'external-site', platform: 'custom', previewUrl: spaceUrl },
      links: { sourceCode: spaceUrl, website: 'https://huggingface.co/' + owner },
      stats: { likes, source: 'huggingface', fetchedAt: today() },
      evidence: 'Community reported: imported from the public Hugging Face Spaces directory API.'
    });
    perAuthor.set(owner, used + 1);
    if (!authorIds.has(authorId)) {
      authorIds.add(authorId);
      authors.push({
        id: authorId,
        name: owner,
        nameZh: owner,
        bio: 'Hugging Face Space owner (imported from the public Spaces API).',
        bioZh: 'Hugging Face Space 作者（公开 API 导入）。',
        website: 'https://huggingface.co/' + owner
      });
    }
  }
  return { works, authors, meta: { source: 'huggingface-spaces', scanned: items.length, works: works.length } };
}
