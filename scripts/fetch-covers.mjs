#!/usr/bin/env node
/**
 * ModelAtlas Edition 5 — Zero-Dependency Real Cover Fetcher & Lab Screenshotter
 *
 * Populates docs/assets/covers/<id>.(webp|jpg|png) and writes docs/data/covers.js:
 *   1. Hosted interactive labs (mode === 'hosted-static') -> real headless Chrome/Edge CDP 1280x800 screenshot
 *   2. YouTube showcases -> i.ytimg.com/vi/<id>/hqdefault.jpg (local cached copy)
 *   3. Bilibili showcases -> public view API data.pic -> local cached copy (bypasses hotlink 403)
 *   4. Hugging Face Spaces -> cdn-thumbnails.huggingface.co/social-thumbnails/spaces/<owner>/<space>.png
 *   5. Official external sites -> og:image / twitter:image discovery -> local cached copy
 *
 * Usage:
 *   node scripts/fetch-covers.mjs [--force] [--concurrency 6] [--no-browser]
 */
import fs from 'node:fs';
import { mkdir, readdir, stat, writeFile, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadData } from './lib/load-data.mjs';
import { parseVideo } from '../docs/assets/js/data/media.js';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const docsDir = path.join(rootDir, 'docs');
const coversDir = path.join(docsDir, 'assets', 'covers');
const outJs = path.join(docsDir, 'data', 'covers.js');

const argv = process.argv.slice(2);
const FORCE = argv.includes('--force');
const NO_BROWSER = argv.includes('--no-browser');
const CONCURRENCY = Math.max(1, Math.min(10, Number(argv[argv.indexOf('--concurrency') + 1]) || 6));

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const EXT_MAP = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif'
};

function findBrowser() {
  const envPath = process.env.CHROME_PATH || process.env.EDGE_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;
  const candidates = process.platform === 'win32'
    ? [
        path.join(os.homedir(), 'AppData', 'Local', 'Google', 'Chrome', 'Bin', 'chrome.exe'),
        path.join(os.homedir(), 'AppData', 'Local', 'Google', 'Chrome', 'Application', 'chrome.exe'),
        'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
      ]
    : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge'];
  return candidates.find(p => fs.existsSync(p)) || '';
}

function sniffExt(buf, contentType = '') {
  if (buf.length >= 12) {
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return '.jpg';
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return '.png';
    if (buf.slice(0, 4).toString('ascii') === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return '.webp';
  }
  const ct = String(contentType).split(';')[0].trim().toLowerCase();
  return EXT_MAP[ct] || '';
}

async function downloadImage(url, destBase, headers = {}) {
  const res = await fetch(url, {
    headers: { 'user-agent': UA, accept: 'image/webp,image/png,image/jpeg,*/*;q=0.8', ...headers },
    redirect: 'follow',
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 1800 || buf.length > 4 * 1024 * 1024) return null;
  const ext = sniffExt(buf, res.headers.get('content-type') || '');
  if (!ext) return null;
  const filename = destBase + ext;
  await writeFile(path.join(coversDir, filename), buf);
  return 'assets/covers/' + filename;
}

async function fetchYoutubeCover(work) {
  const u = work.demo.videoUrl || work.demo.previewUrl || work.source;
  const parsed = parseVideo(u);
  if (!parsed || parsed.platform !== 'youtube') return null;
  const maxRes = `https://i.ytimg.com/vi/${parsed.id}/hqdefault.jpg`;
  const sdRes = `https://i.ytimg.com/vi/${parsed.id}/mqdefault.jpg`;
  return (await downloadImage(maxRes, work.id)) || (await downloadImage(sdRes, work.id));
}

async function fetchBilibiliCover(work) {
  const u = work.demo.videoUrl || work.demo.previewUrl || work.source;
  const parsed = parseVideo(u);
  if (!parsed || parsed.platform !== 'bilibili') return null;
  const apiRes = await fetch('https://api.bilibili.com/x/web-interface/view?bvid=' + encodeURIComponent(parsed.id), {
    headers: { 'user-agent': UA, referer: 'https://www.bilibili.com/' },
    signal: AbortSignal.timeout(12000)
  });
  if (!apiRes.ok) return null;
  const json = await apiRes.json().catch(() => null);
  let pic = json && json.data && json.data.pic;
  if (!pic) return null;
  pic = String(pic).replace(/^http:\/\//i, 'https://');
  return (
    (await downloadImage(pic + '@640w_400h_1c.webp', work.id, { referer: 'https://www.bilibili.com/' })) ||
    (await downloadImage(pic, work.id, { referer: 'https://www.bilibili.com/' }))
  );
}

async function fetchHfSpaceCover(work) {
  const u = work.demo.previewUrl || work.source || '';
  const m = u.match(/^https:\/\/huggingface\.co\/spaces\/([^/?#]+\/[^/?#]+)/i);
  if (!m) return null;
  const thumb = `https://cdn-thumbnails.huggingface.co/social-thumbnails/spaces/${m[1]}.png`;
  return await downloadImage(thumb, work.id);
}

const AUTH_WALL_RE = /^https:\/\/(claude\.ai\/new|gemini\.google\.com\/?$|sora\.com\/?$|chat\.z\.ai\/?$)/i;

function candidateExternalUrls(work) {
  const links = work.links || {};
  const preview = work.demo.previewUrl || work.demo.externalUrl || '';
  const raw = AUTH_WALL_RE.test(preview)
    ? [links.originalPost, work.source, links.website, preview, links.documentation]
    : [preview, links.originalPost, work.source, links.website, links.documentation];
  const seen = new Set();
  const out = [];
  for (const u of raw) {
    if (typeof u === 'string' && /^https:\/\//i.test(u) && !seen.has(u)) {
      seen.add(u);
      out.push(u);
    }
  }
  return out;
}

async function fetchExternalOgCover(work) {
  for (const pageUrl of candidateExternalUrls(work)) {
    try {
      const res = await fetch(pageUrl, {
        headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml' },
        redirect: 'follow',
        signal: AbortSignal.timeout(12000)
      });
      if (!res.ok) continue;
      const html = (await res.text()).slice(0, 100000);
      const patterns = [
        /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
        /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
        /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']twitter:image["']/i
      ];
      let imgUrl = '';
      for (const re of patterns) {
        const m = html.match(re);
        if (m && m[1]) { imgUrl = m[1].trim().replace(/&amp;/g, '&'); break; }
      }
      if (!imgUrl) continue;
      let abs;
      try { abs = new URL(imgUrl, pageUrl).href; } catch { continue; }
      if (!/^https:\/\//i.test(abs)) continue;
      const saved = await downloadImage(abs, work.id, { referer: pageUrl });
      if (saved) return saved;
    } catch { /* try next candidate */ }
  }
  return null;
}

// ---- Headless Chrome/Edge CDP screenshotter for hosted-static interactive labs ----
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || '/').split('?')[0]).replace(/^\/+/, '');
      const full = path.resolve(docsDir, clean);
      if (!full.startsWith(docsDir) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function captureHostedLabs(labs) {
  if (!labs.length || NO_BROWSER) return {};
  const browserExe = findBrowser();
  if (!browserExe) { console.log('  ! No local Chrome/Edge found, skipping hosted lab screenshots'); return {}; }
  const { server, port } = await startStaticServer();
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-cover-cdp-'));
  const proc = spawn(browserExe, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
    '--window-size=1280,800', '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('CDP startup timeout')), 15000);
    let buf = '';
    const onData = chunk => {
      buf += chunk.toString('utf8');
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    };
    proc.stderr.on('data', onData);
    proc.stdout.on('data', onData);
    proc.on('exit', code => { clearTimeout(timer); reject(new Error('Browser exited early: ' + code)); });
  }).catch(() => '');

  const results = {};
  if (wsUrl) {
    try {
      const origin = new URL(wsUrl).origin.replace('ws://', 'http://');
      const targets = await fetch(origin + '/json/list').then(r => r.json());
      const pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) {
        const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
        await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
        let seq = 1;
        const pending = new Map();
        ws.onmessage = ev => {
          const msg = JSON.parse(ev.data);
          if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
          }
        };
        const send = (method, params = {}) => new Promise((resolve, reject) => {
          const id = seq++;
          pending.set(id, { resolve, reject });
          ws.send(JSON.stringify({ id, method, params }));
        });
        await send('Page.enable');
        await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

        for (const work of labs) {
          const entry = work.demo.hostedPath + (work.demo.entryFile || 'index.html');
          const targetUrl = `http://127.0.0.1:${port}/${entry}`;
          try {
            await send('Page.navigate', { url: targetUrl });
            await new Promise(r => setTimeout(r, 1400));
            const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 84 });
            const filename = work.id + '.webp';
            await writeFile(path.join(coversDir, filename), Buffer.from(shot.data, 'base64'));
            results[work.id] = 'assets/covers/' + filename;
            console.log('  ✓ [lab] ' + work.id + ' -> ' + results[work.id]);
          } catch (err) {
            console.log('  ! [lab] ' + work.id + ' failed: ' + err.message);
          }
        }
        ws.close();
      }
    } catch (err) {
      console.log('  ! CDP capture error: ' + err.message);
    }
  }
  try { proc.kill(); } catch { /* ignore */ }
  server.close();
  await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  return results;
}

async function captureExternalSites(works) {
  if (!works.length || NO_BROWSER) return {};
  const browserExe = findBrowser();
  if (!browserExe) { console.log('  ! No local Chrome/Edge found, skipping external site CDP screenshots'); return {}; }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-ext-cdp-'));
  const proc = spawn(browserExe, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
    '--disable-blink-features=AutomationControlled', '--window-size=1280,800',
    '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, 'about:blank'
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  const wsUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('CDP startup timeout')), 15000);
    let buf = '';
    const onData = chunk => {
      buf += chunk.toString('utf8');
      const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) { clearTimeout(timer); resolve(m[1]); }
    };
    proc.stderr.on('data', onData);
    proc.stdout.on('data', onData);
    proc.on('exit', code => { clearTimeout(timer); reject(new Error('Browser exited early: ' + code)); });
  }).catch(() => '');

  const BLOCKED_RE = /(just a moment|attention required|verify you are human|access denied|403 forbidden|enable javascript and cookies|checking your browser|cloudflare|bot verification|sign in to continue)/i;
  const results = {};

  if (wsUrl) {
    try {
      const origin = new URL(wsUrl).origin.replace('ws://', 'http://');
      const targets = await fetch(origin + '/json/list').then(r => r.json());
      const pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (pageTarget) {
        const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
        await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
        let seq = 1;
        const pending = new Map();
        let loadResolve = null;
        ws.onmessage = ev => {
          const msg = JSON.parse(ev.data);
          if (msg.method === 'Page.loadEventFired' && loadResolve) { const r = loadResolve; loadResolve = null; r(); }
          if (msg.id && pending.has(msg.id)) {
            const { resolve, reject } = pending.get(msg.id);
            pending.delete(msg.id);
            if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
          }
        };
        const send = (method, params = {}) => new Promise((resolve, reject) => {
          const id = seq++;
          pending.set(id, { resolve, reject });
          ws.send(JSON.stringify({ id, method, params }));
        });
        const navigateAndWait = async (url, timeoutMs = 15000) => {
          const waitLoad = new Promise(resolve => {
            loadResolve = resolve;
            setTimeout(() => { if (loadResolve === resolve) loadResolve = null; resolve(); }, timeoutMs);
          });
          await send('Page.navigate', { url });
          await waitLoad;
          await new Promise(r => setTimeout(r, 2400));
        };

        await send('Page.enable');
        await send('Network.enable');
        await send('Runtime.enable');
        await send('Network.setUserAgentOverride', { userAgent: UA, acceptLanguage: 'en-US,en;q=0.9,zh-CN;q=0.8' });
        await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });

        for (const work of works) {
          let captured = false;
          for (const targetUrl of candidateExternalUrls(work)) {
            try {
              await navigateAndWait(targetUrl);
              const inspect = await send('Runtime.evaluate', {
                expression: `(() => {
                  const title = document.title || '';
                  const text = (document.body && document.body.innerText || '').slice(0, 600);
                  const h = document.body ? document.body.scrollHeight : 0;
                  return JSON.stringify({ title, text, h, href: location.href });
                })()`,
                returnByValue: true
              });
              const meta = JSON.parse((inspect && inspect.result && inspect.result.value) || '{}');
              const combined = (meta.title || '') + ' ' + (meta.text || '');
              if (!meta.text || meta.text.trim().length < 25 || BLOCKED_RE.test(combined)) {
                console.log(`  ! [cdp] ${work.id} skipped (${targetUrl}) — blocked/empty: ${(meta.title || '').slice(0, 50)}`);
                continue;
              }
              const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 84 });
              const buf = Buffer.from(shot.data, 'base64');
              if (buf.length < 4000) continue;
              const filename = work.id + '.webp';
              await writeFile(path.join(coversDir, filename), buf);
              results[work.id] = 'assets/covers/' + filename;
              console.log(`  ✓ [cdp] ${work.id} -> ${results[work.id]} (${(buf.length / 1024).toFixed(1)} KB from ${targetUrl})`);
              captured = true;
              break;
            } catch (err) {
              console.log(`  ! [cdp] ${work.id} error (${targetUrl}): ${err.message}`);
            }
          }
          if (!captured) console.log(`  ✗ [cdp] ${work.id} unavailable across all candidate URLs`);
        }
        ws.close();
      }
    } catch (err) {
      console.log('  ! External CDP error: ' + err.message);
    }
  }
  try { proc.kill(); } catch { /* ignore */ }
  await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  return results;
}

async function mapPool(items, limit, fn) {
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const i = idx++;
      await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}

async function main() {
  await mkdir(coversDir, { recursive: true });
  const { works } = await loadData();
  const existing = new Map();
  for (const f of await readdir(coversDir).catch(() => [])) {
    const m = f.match(/^([a-z0-9-]+)\.(webp|jpg|jpeg|png|avif)$/i);
    if (m) existing.set(m[1], 'assets/covers/' + f);
  }

  const covers = {};
  const todoLabs = [];
  const todoNet = [];

  for (const w of works) {
    if (!w.demo) continue;
    if (!FORCE && existing.has(w.id)) {
      covers[w.id] = existing.get(w.id);
      continue;
    }
    if (w.demo.mode === 'hosted-static') todoLabs.push(w);
    else todoNet.push(w);
  }

  console.log(`ModelAtlas Cover Fetcher — ${works.length} works (${Object.keys(covers).length} cached, ${todoLabs.length} labs + ${todoNet.length} remote to fetch)`);

  if (todoLabs.length) {
    Object.assign(covers, await captureHostedLabs(todoLabs));
  }

  let okCount = 0;
  const failedExternal = [];
  await mapPool(todoNet, CONCURRENCY, async work => {
    try {
      let rel = null;
      const p = work.demo.platform;
      const u = work.demo.previewUrl || work.source || '';
      if (p === 'youtube') rel = await fetchYoutubeCover(work);
      else if (p === 'bilibili') rel = await fetchBilibiliCover(work);
      else if (/huggingface\.co\/spaces\//i.test(u)) rel = await fetchHfSpaceCover(work);
      else if (work.demo.mode === 'external-site') rel = await fetchExternalOgCover(work);
      if (rel) {
        covers[work.id] = rel;
        okCount++;
      } else if (work.demo.mode === 'external-site') {
        failedExternal.push(work);
      }
    } catch {
      if (work.demo.mode === 'external-site') failedExternal.push(work);
    }
  });

  if (failedExternal.length && !NO_BROWSER) {
    console.log(`\n▶ Headless Chrome CDP fallback for ${failedExternal.length} external site(s)…`);
    const cdpCovers = await captureExternalSites(failedExternal);
    okCount += Object.keys(cdpCovers).length;
    Object.assign(covers, cdpCovers);
  }

  // Sort keys deterministically
  const sorted = {};
  for (const k of Object.keys(covers).sort()) sorted[k] = covers[k];
  const jsOut = '// Auto-generated by scripts/fetch-covers.mjs — local cached cover image map.\nwindow.MODELATLAS_COVERS = ' + JSON.stringify(sorted, null, 2) + ';\n';
  await writeFile(outJs, jsOut, 'utf8');

  const demoWorks = works.filter(w => !!w.demo).length;
  const remaining = demoWorks - Object.keys(sorted).length;
  console.log(`\n✓ Covers synced: ${Object.keys(sorted).length} / ${works.length} total works (${Object.keys(sorted).length} / ${demoWorks} demo works, +${okCount} fetched, ${remaining} remaining)`);
  console.log('  wrote: docs/data/covers.js');
}

main().catch(err => { console.error(err); process.exit(1); });
