const API = 'https://huggingface.co/api/spaces';
const today = () => new Date().toISOString().slice(0, 10);
const slug = s => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
const UA = 'Mozilla/5.0 (compatible; ModelAtlasImport/1.0)';

function classify(text) {
  const t = text.toLowerCase();
  if (/text-to-video|image-to-video|video|motion|animate|animation|camera/.test(t)) return 'video';
  if (/text-to-image|image-to-image|image generation|flux|stable-diffusion|stable diffusion|diffusion|comic|upscal|super-resolution|photo|draw|art\b/.test(t)) return 'image';
  if (/text-to-speech|speech|voice|music|audio|whisper|tts|song|sound/.test(t)) return 'audio';
  if (/3d|mesh|gaussian|gaussians|point cloud/.test(t)) return '3d';
  if (/mcp|agent|workflow|automation|tool/.test(t)) return 'automation';
  if (/leaderboard|eval|benchmark|research|paper|science/.test(t)) return 'research';
  if (/code|app|vibe|deepsite|website|web\b|coding|developer|sql/.test(t)) return 'code';
  if (/translation|write|writing|chat|assistant|llm|summar|text generation/.test(t)) return 'text';
  return 'multimodal';
}

async function mapPool(items, size, fn) {
  const out = new Array(items.length); let i = 0;
  async function worker() { while (i < items.length) { const idx = i++; try { out[idx] = await fn(items[idx]); } catch { out[idx] = null; } } }
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return out;
}

export async function collect({ target = 50, limit = 100, minLikes = 50 } = {}) {
  const res = await fetch(API + '?sort=likes&direction=-1&limit=' + limit, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error('huggingface api ' + res.status);
  const items = await res.json();
  const candidates = items.filter(it => it.id && !it.private && Number(it.likes || 0) >= minLikes).slice(0, target + 25);
  const details = await mapPool(candidates, 5, async item => {
    const r = await fetch(API + '/' + item.id, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) return null;
    return r.json();
  });
  const works = []; const authors = []; const authorIds = new Set(); const perAuthor = new Map(); let scanned = 0;
  for (let i = 0; i < candidates.length; i++) {
    scanned++;
    if (works.length >= target) break;
    const item = candidates[i]; const detail = details[i];
    if (!item || !detail || detail.disabled) continue;
    const [owner, name] = item.id.split('/'); if (!owner || !name) continue;
    const used = perAuthor.get(owner) || 0; if (used >= 3) continue;
    const card = detail.cardData || {};
    const likes = Number(item.likes || detail.likes || 0);
    const AUX = /(safety|\bclip\b|clip-|adapter|\bvae\b|tokenizer|text[-_]encoder|checker|embedding|lora|upscal|detector|classifier|scheduler|controlnet|ip-adapter|joycaption|nsfw|tiled|diffusers)/i;
    const models = Array.from(new Set([...(detail.models || []), ...(card.models || [])].map(m => String(m).split('/').pop()).filter(m => m && !AUX.test(m)))).slice(0, 3);
    const title = String(card.title || name);
    const desc = String(card.short_description || '').trim();
    const sdk = item.sdk || card.sdk || 'web';
    const licence = card.license ? String(card.license).toUpperCase() + ' (Space card)' : 'See Space / upstream terms';
    const category = classify(desc + ' ' + title + ' ' + item.id + ' ' + (detail.tags || []).join(' ') + ' ' + models.join(' '));
    const spaceUrl = 'https://huggingface.co/spaces/' + item.id;
    const authorId = 'hf-' + slug(owner);
    const tagSet = new Set(['huggingface', 'space', slug(sdk), ...models.map(m => slug(m))]);
    works.push({
      id: 'hf-space-' + slug(item.id),
      type: 'work', category, status: 'community-reported',
      title,
      titleZh: title,
      summary: owner + '/' + name + (desc ? ' — ' + desc : ' — a ' + sdk + ' Space') + ' (' + likes + ' likes on Hugging Face). The Space repository is the source code.',
      summaryZh: 'Hugging Face 热门 Space（' + sdk + '，点赞 ' + likes + '）：' + (desc || title) + '。可在线体验，仓库即源码。',
      tags: Array.from(tagSet).filter(Boolean).slice(0, 8),
      authorId,
      attribution: { workType: 'curated', submittedBy: 'ModelAtlas import (Hugging Face API)', license: licence },
      version: '1.0.0', updatedAt: today(),
      changelog: [{ version: '1.0.0', date: today(), note: 'Imported from the Hugging Face Spaces API.' }],
      relations: [],
      editorialPick: false,
      source: spaceUrl,
      demo: { mode: 'external-site', platform: 'custom', previewUrl: spaceUrl },
      links: { sourceCode: spaceUrl, website: 'https://huggingface.co/' + owner },
      models,
      stats: { likes, source: 'huggingface', fetchedAt: today() },
      evidence: 'Community reported: imported from the public Hugging Face Spaces API (card metadata, linked models and likes captured at fetch time).'
    });
    perAuthor.set(owner, used + 1);
    if (!authorIds.has(authorId)) {
      authorIds.add(authorId);
      authors.push({ id: authorId, name: owner, nameZh: owner, bio: 'Hugging Face Space owner (imported from the public Spaces API).', bioZh: 'Hugging Face Space 作者（公开 API 导入）。', website: 'https://huggingface.co/' + owner });
    }
  }
  return { works, authors, meta: { source: 'huggingface-spaces', scanned, works: works.length } };
}
