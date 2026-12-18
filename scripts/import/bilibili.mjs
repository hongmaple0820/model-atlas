const API = 'https://api.bilibili.com/x/web-interface/popular';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36';
const today = () => new Date().toISOString().slice(0, 10);
const slug = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'item';
const clean = s => String(s || '').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const AI_RE = /(AI|人工智能|大模型|GPT|ChatGPT|Claude|Sora|Veo|Gemini|Midjourney|Stable\s*Diffusion|ComfyUI|生成式|AI绘画|AI视频|智能体|Agent|DeepSeek|可灵|即梦|豆包|数字人|通义|文心|Llama|MCP|AIGC)/i;
const MODEL_RULES = [
  [/Sora/i, 'Sora'], [/Veo/i, 'Veo'], [/Gemini/i, 'Gemini'], [/Claude/i, 'Claude'], [/ChatGPT|GPT/i, 'GPT'],
  [/Midjourney|MJ\b/i, 'Midjourney'], [/Stable\s*Diffusion|\bSDXL?\b/i, 'Stable Diffusion'], [/ComfyUI/i, 'ComfyUI'],
  [/可灵|Kling/i, 'Kling'], [/即梦/i, '即梦'], [/豆包/i, '豆包'], [/DeepSeek/i, 'DeepSeek'], [/通义/i, '通义'],
  [/文心/i, '文心'], [/Llama/i, 'Llama'], [/Grok/i, 'Grok'], [/混元/i, '混元']
];
function extractModels(text) { return Array.from(new Set(MODEL_RULES.filter(([re]) => re.test(text)).map(([, name]) => name))); }

export async function collect({ target = 24, pages = 8, perPage = 50, minViews = 50000 } = {}) {
  const works = []; const authors = []; const authorIds = new Set(); const perAuthor = new Map(); const seen = new Set();
  let scanned = 0;
  for (let pn = 1; pn <= pages && works.length < target; pn++) {
    const res = await fetch(API + '?ps=' + perPage + '&pn=' + pn, { headers: { 'user-agent': UA, referer: 'https://www.bilibili.com/' }, signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error('bilibili api ' + res.status);
    const json = await res.json();
    if (json.code !== 0) throw new Error('bilibili api code ' + json.code + ' ' + json.message);
    for (const v of (json.data && json.data.list) || []) {
      scanned++;
      if (works.length >= target) break;
      const title = clean(v.title); const desc = clean(v.desc);
      if (!v.bvid || !v.owner || !v.owner.name) continue;
      if (!AI_RE.test(title) && !(AI_RE.test(desc) && /AI|人工智能|大模型|GPT|生成/.test(title + desc))) continue;
      const views = Number(v.stat && v.stat.view || 0);
      if (views < minViews) continue;
      if (seen.has(v.bvid)) continue;
      const used = perAuthor.get(v.owner.mid) || 0; if (used >= 2) continue;
      const videoUrl = 'https://www.bilibili.com/video/' + v.bvid;
      const models = extractModels(title + ' ' + desc);
      const likes = Number(v.stat && v.stat.like || 0);
      const danmaku = Number(v.stat && v.stat.danmaku || 0);
      const authorId = 'bili-' + (v.owner.mid || slug(v.owner.name));
      works.push({
        id: 'bilibili-' + String(v.bvid).toLowerCase(),
        type: 'work', category: 'video', status: 'community-reported',
        title,
        titleZh: title,
        summary: title + ' — a popular Bilibili video by ' + clean(v.owner.name) + ' (' + views.toLocaleString('en-US') + ' views).',
        summaryZh: (desc ? desc.slice(0, 140) : title) + '（B站热门视频，播放 ' + views.toLocaleString('en-US') + '，UP主 ' + clean(v.owner.name) + '）',
        tags: ['video', 'bilibili', ...models.map(m => slug(m))],
        authorId,
        attribution: { workType: 'curated', submittedBy: 'ModelAtlas import (Bilibili popular API)', license: 'See Bilibili / creator terms' },
        version: '1.0.0', updatedAt: today(),
        changelog: [{ version: '1.0.0', date: today(), note: 'Imported from the public Bilibili popular video API.' }],
        relations: [],
        editorialPick: false,
        source: videoUrl,
        demo: { mode: 'video', platform: 'bilibili', previewUrl: videoUrl },
        links: { originalPost: videoUrl, website: 'https://space.bilibili.com/' + v.owner.mid },
        models,
        stats: { views, likes, danmaku, source: 'bilibili', sourceUrl: videoUrl, fetchedAt: today() },
        evidence: 'Community reported: imported from the public Bilibili popular video API (view/like counts captured at fetch time).'
      });
      seen.add(v.bvid); perAuthor.set(v.owner.mid, used + 1);
      if (!authorIds.has(authorId)) { authorIds.add(authorId); authors.push({ id: authorId, name: clean(v.owner.name), nameZh: clean(v.owner.name), bio: 'Bilibili creator (UP主), imported from the public popular-video API.', bioZh: 'B站 UP 主（公开热门视频 API 导入）。', website: 'https://space.bilibili.com/' + v.owner.mid }); }
    }
    await new Promise(r => setTimeout(r, 350));
  }
  works.sort((a, b) => (b.stats.views || 0) - (a.stats.views || 0));
  return { works, authors, meta: { source: 'bilibili-popular', scanned, works: works.length } };
}
