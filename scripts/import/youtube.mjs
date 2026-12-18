import { YOUTUBE_SEEDS } from './youtube-seeds.mjs';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const today = () => new Date().toISOString().slice(0, 10);
const slug = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'channel';

async function mapPool(items, size, fn) {
  const out = new Array(items.length); let i = 0;
  async function worker() { while (i < items.length) { const idx = i++; try { out[idx] = await fn(items[idx]); } catch { out[idx] = null; } } }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return out;
}

async function readVideo(seed) {
  const watch = 'https://www.youtube.com/watch?v=' + seed.id;
  const [oembedRes, watchRes] = await Promise.all([
    fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(watch) + '&format=json', { signal: AbortSignal.timeout(20000) }),
    fetch(watch + '&hl=en', { headers: { 'user-agent': UA, 'accept-language': 'en-US,en;q=0.9' }, signal: AbortSignal.timeout(25000) })
  ]);
  if (!oembedRes.ok || !watchRes.ok) return null;
  const meta = await oembedRes.json().catch(() => null);
  const html = await watchRes.text();
  const viewMatch = html.match(/"viewCount":"(\d+)"/) || html.match(/"simpleText":"([\d,]+) views"/) || html.match(/([\d,]+) views/);
  const views = Number(viewMatch ? String(viewMatch[1]).replace(/,/g, '') : 0);
  if (!meta || !meta.title || !meta.author_name || !Number.isFinite(views) || views <= 0) return null;
  return { title: String(meta.title).trim(), channel: String(meta.author_name).trim(), channelUrl: meta.author_url || '', views };
}

export async function collect({ target = 18 } = {}) {
  const seeds = YOUTUBE_SEEDS.slice(0, target);
  const metas = await mapPool(seeds, 4, readVideo);
  const works = []; const authors = []; const authorIds = new Set();
  for (let i = 0; i < seeds.length; i++) {
    const seed = seeds[i]; const meta = metas[i];
    if (!meta) continue;
    const watch = 'https://www.youtube.com/watch?v=' + seed.id;
    const authorId = 'yt-' + slug(meta.channel);
    const tags = Array.from(new Set(['video', 'youtube', seed.category || 'video', ...(seed.models || []).map(m => slug(m))])).slice(0, 8);
    works.push({
      id: 'youtube-' + seed.id.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
      type: 'work', category: seed.category || 'video', status: 'community-reported',
      title: meta.title.slice(0, 120),
      titleZh: meta.title.slice(0, 120),
      summary: meta.channel + ' — YouTube video with ' + viewsLabel(meta.views) + ' views at fetch time.',
      summaryZh: 'YouTube 热门视频（' + viewsLabel(meta.views) + ' 播放），作者：' + meta.channel + '。',
      tags,
      authorId,
      attribution: { workType: 'curated', submittedBy: 'ModelAtlas import (YouTube metadata)', license: 'See YouTube / creator terms' },
      version: '1.0.0', updatedAt: today(),
      changelog: [{ version: '1.0.0', date: today(), note: 'Imported from public YouTube metadata (oEmbed + watch page).' }],
      relations: [],
      editorialPick: false,
      source: watch,
      demo: { mode: 'video', platform: 'youtube', previewUrl: watch },
      links: { originalPost: watch, ...(meta.channelUrl && meta.channelUrl.startsWith('https://') ? { website: meta.channelUrl } : {}) },
      models: seed.models || [],
      stats: { views: meta.views, source: 'youtube', sourceUrl: watch, fetchedAt: today() },
      evidence: 'Community reported: title, channel and view count parsed from public YouTube oEmbed + watch page at fetch time.'
    });
    if (!authorIds.has(authorId)) {
      authorIds.add(authorId);
      authors.push({ id: authorId, name: meta.channel, nameZh: meta.channel, bio: 'YouTube creator / official channel (imported from public YouTube metadata).', bioZh: 'YouTube 创作者或官方频道（公开元数据导入）。', ...(meta.channelUrl && meta.channelUrl.startsWith('https://') ? { website: meta.channelUrl } : {}) });
    }
  }
  return { works, authors, meta: { source: 'youtube', scanned: seeds.length, works: works.length } };
}

function viewsLabel(n) { return Number(n).toLocaleString('en-US'); }
