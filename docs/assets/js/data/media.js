import { PLATFORM_DOMAINS } from '../core/constants.js';

export function safeUrl(value) {
  return typeof value === 'string' && /^https:\/\//i.test(value.trim()) ? value.trim() : '';
}

export function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return ''; }
}

export function platformOfUrl(url) {
  const host = hostOf(url);
  if (!host) return '';
  for (const [platform, domains] of Object.entries(PLATFORM_DOMAINS)) {
    if (domains.some(d => host === d || host.endsWith('.' + d))) return platform;
  }
  return 'custom';
}

export function platformMatches(platform, url) {
  const domains = PLATFORM_DOMAINS[platform];
  if (!domains) return true;
  const host = hostOf(url);
  return domains.some(d => host === d || host.endsWith('.' + d));
}

export function parseVideo(url) {
  const clean = safeUrl(url);
  if (!clean) return null;
  let u;
  try { u = new URL(clean); } catch { return null; }
  const host = u.hostname.replace(/^www\./i, '').toLowerCase();
  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    let id = '';
    if (host === 'youtu.be') id = u.pathname.split('/').filter(Boolean)[0] || '';
    else if (u.pathname === '/watch') id = u.searchParams.get('v') || '';
    else if (u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/embed/') || u.pathname.startsWith('/live/')) id = u.pathname.split('/')[2] || '';
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    return { platform: 'youtube', id, embedUrl: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0', watchUrl: clean };
  }
  if (host.endsWith('bilibili.com')) {
    const m = u.pathname.match(/\/video\/(BV[0-9A-Za-z]+)/);
    if (!m) return null;
    return { platform: 'bilibili', id: m[1], embedUrl: 'https://player.bilibili.com/player.html?bvid=' + m[1] + '&page=1&autoplay=1', watchUrl: clean };
  }
  if (host.endsWith('vimeo.com')) {
    const m = u.pathname.match(/\/(\d{6,})/);
    if (!m) return null;
    return { platform: 'vimeo', id: m[1], embedUrl: 'https://player.vimeo.com/video/' + m[1] + '?autoplay=1', watchUrl: clean };
  }
  return null;
}

export const EMBED_HOSTS = ['youtube-nocookie.com', 'player.bilibili.com', 'player.vimeo.com'];

export function isAllowedEmbed(url) {
  const clean = safeUrl(url);
  if (!clean) return false;
  const host = hostOf(clean);
  return EMBED_HOSTS.includes(host);
}

export function resolveExperience(work, base) {
  const demo = work && work.demo ? work.demo : null;
  const links = (work && work.links) || {};
  if (!demo) return { mode: '', platform: '', kind: 'none', launchUrl: '', embedUrl: '', theaterUrl: '', embeddable: false, cover: '', coverAlt: '' };
  const platform = demo.platform || 'custom';
  const cover = demo.coverImage ? (safeUrl(demo.coverImage) || (base ? new URL(demo.coverImage, base).href : demo.coverImage)) : '';
  const coverAlt = demo.coverAlt || '';
  const hostedUrl = demo.hostedPath ? new URL(demo.hostedPath + (demo.entryFile || 'index.html'), base || location.href).href : '';
  const theaterUrl = base ? new URL('play.html?id=' + encodeURIComponent(work.id), base).href : '';
  const external = safeUrl(demo.previewUrl || demo.externalUrl || links.externalDemo || '');
  if (demo.mode === 'hosted-static') {
    const launch = hostedUrl || safeUrl(demo.previewUrl) || external;
    return { mode: demo.mode, platform, kind: launch ? 'hosted' : 'none', launchUrl: launch, embedUrl: launch, theaterUrl, embeddable: !!launch, cover, coverAlt };
  }
  if (demo.mode === 'video') {
    const url = safeUrl(demo.videoUrl) || safeUrl(demo.previewUrl) || external || safeUrl(links.video);
    const parsed = parseVideo(url);
    return { mode: demo.mode, platform, kind: url ? 'video' : 'none', launchUrl: url, embedUrl: parsed ? parsed.embedUrl : '', theaterUrl, embeddable: !!parsed, cover, coverAlt, parsedVideo: parsed };
  }
  if (demo.mode === 'image-gallery') {
    return { mode: demo.mode, platform, kind: 'gallery', launchUrl: external, embedUrl: '', theaterUrl, embeddable: false, cover, coverAlt };
  }
  if (demo.mode === 'interactive-embed') {
    const embed = safeUrl(demo.embedUrl);
    const ok = demo.embedAllowed === true && isAllowedEmbed(embed);
    return { mode: demo.mode, platform, kind: ok ? 'embed' : (external ? 'external' : 'none'), launchUrl: external || embed, embedUrl: ok ? embed : '', theaterUrl, embeddable: ok, cover, coverAlt };
  }
  if (demo.mode === 'external-site') {
    const url = external || safeUrl(demo.previewUrl) || safeUrl(demo.externalUrl);
    return { mode: demo.mode, platform, kind: url ? 'external' : 'none', launchUrl: url, embedUrl: '', theaterUrl, embeddable: false, cover, coverAlt };
  }
  return { mode: demo.mode || '', platform, kind: external ? 'external' : 'none', launchUrl: external, embedUrl: '', theaterUrl, embeddable: false, cover, coverAlt };
}
