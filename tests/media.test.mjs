import test from 'node:test';
import assert from 'node:assert/strict';
import { parseVideo, platformMatches, isAllowedEmbed, safeUrl, resolveExperience } from '../docs/assets/js/data/media.js';

test('parseVideo handles YouTube watch, shorts and youtu.be', () => {
  const a = parseVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(a.platform, 'youtube'); assert.equal(a.id, 'dQw4w9WgXcQ'); assert.match(a.embedUrl, /^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);
  assert.equal(parseVideo('https://youtu.be/dQw4w9WgXcQ').id, 'dQw4w9WgXcQ');
  assert.equal(parseVideo('https://www.youtube.com/shorts/abc123XYZ').id, 'abc123XYZ');
});

test('parseVideo handles Bilibili and Vimeo, rejects other hosts and insecure URLs', () => {
  const b = parseVideo('https://www.bilibili.com/video/BV1xx411c7mD?p=1');
  assert.equal(b.platform, 'bilibili'); assert.equal(b.id, 'BV1xx411c7mD'); assert.match(b.embedUrl, /^https:\/\/player\.bilibili\.com\/player\.html\?bvid=BV1xx411c7mD/);
  const v = parseVideo('https://vimeo.com/76979871');
  assert.equal(v.platform, 'vimeo'); assert.equal(v.id, '76979871');
  assert.equal(parseVideo('https://www.douyin.com/video/123'), null);
  assert.equal(parseVideo('http://www.youtube.com/watch?v=dQw4w9WgXcQ'), null);
});

test('platformMatches enforces the platform domain table', () => {
  assert.equal(platformMatches('youtube', 'https://youtu.be/dQw4w9WgXcQ'), true);
  assert.equal(platformMatches('youtube', 'https://example.org/video'), false);
  assert.equal(platformMatches('github', 'https://github.com/org/repo'), true);
  assert.equal(platformMatches('custom', 'https://anything.example'), true);
});

test('embed allowlist only accepts the three known player hosts over https', () => {
  assert.equal(isAllowedEmbed('https://www.youtube-nocookie.com/embed/abc'), true);
  assert.equal(isAllowedEmbed('https://player.bilibili.com/player.html?bvid=BV1xx411c7mD'), true);
  assert.equal(isAllowedEmbed('https://player.vimeo.com/video/76979871'), true);
  assert.equal(isAllowedEmbed('https://evil.example/embed'), false);
  assert.equal(isAllowedEmbed('http://www.youtube-nocookie.com/embed/abc'), false);
  assert.equal(isAllowedEmbed('javascript:alert(1)'), false);
});

test('safeUrl accepts only https', () => {
  assert.equal(safeUrl('https://example.org/a'), 'https://example.org/a');
  assert.equal(safeUrl('http://example.org/a'), '');
  assert.equal(safeUrl('javascript:alert(1)'), '');
  assert.equal(safeUrl(null), '');
});

test('resolveExperience resolves hosted, external, video and gallery modes', () => {
  const base = 'https://example.org/app/';
  const hosted = resolveExperience({ id: 'x', demo: { mode: 'hosted-static', platform: 'custom', hostedPath: 'demos/cat/x/', entryFile: 'index.html' } }, base);
  assert.equal(hosted.kind, 'hosted'); assert.equal(hosted.launchUrl, 'https://example.org/app/demos/cat/x/index.html'); assert.equal(hosted.theaterUrl, 'https://example.org/app/play.html?id=x');
  const external = resolveExperience({ id: 'e', demo: { mode: 'external-site', platform: 'custom', previewUrl: 'https://example.com/demo' } }, base);
  assert.equal(external.kind, 'external'); assert.equal(external.launchUrl, 'https://example.com/demo');
  const video = resolveExperience({ id: 'v', demo: { mode: 'video', platform: 'youtube', previewUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' } }, base);
  assert.equal(video.kind, 'video'); assert.equal(video.embeddable, true); assert.match(video.embedUrl, /youtube-nocookie/);
  const gallery = resolveExperience({ id: 'g', demo: { mode: 'image-gallery', platform: 'custom' } }, base);
  assert.equal(gallery.kind, 'gallery');
  const embed = resolveExperience({ id: 'i', demo: { mode: 'interactive-embed', platform: 'custom', embedUrl: 'https://evil.example/x', embedAllowed: true } }, base);
  assert.equal(embed.embeddable, false);
});
