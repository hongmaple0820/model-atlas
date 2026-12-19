#!/usr/bin/env node
/**
 * ModelAtlas — Zero-Dependency Headless Chrome/Edge Canvas Cover Optimizer
 *
 * Batch-compresses PNG/JPG (and oversized WebP) cover images in docs/assets/covers/
 * into crisp 640x400 (16:10) WebP images using the browser's native Canvas encoder
 * over DevTools Protocol (CDP), then rewrites docs/data/covers.js deterministically.
 *
 * Usage:
 *   node scripts/optimize-covers.mjs [--width 640] [--height 400] [--quality 0.82] [--min-kb 20] [--include-webp]
 */
import fs from 'node:fs';
import { readdir, stat, unlink, writeFile, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const docsDir = path.join(rootDir, 'docs');
const coversDir = path.join(docsDir, 'assets', 'covers');
const coversJsPath = path.join(docsDir, 'data', 'covers.js');

const argv = process.argv.slice(2);
const argNum = (flag, fallback) => {
  const i = argv.indexOf(flag);
  if (i >= 0 && argv[i + 1]) {
    const n = Number(argv[i + 1]);
    if (Number.isFinite(n) && n > 0) return n;
  }
  return fallback;
};
const TARGET_W = argNum('--width', 640);
const TARGET_H = argNum('--height', 400);
const QUALITY = Math.min(0.95, Math.max(0.4, argNum('--quality', 0.82)));
const MIN_BYTES = argNum('--min-kb', 16) * 1024;
const INCLUDE_WEBP = argv.includes('--include-webp');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif'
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

const HARNESS_HTML = `<!doctype html>
<html><head><meta charset="utf-8"></head><body>
<canvas id="c" width="${TARGET_W}" height="${TARGET_H}"></canvas>
<script>
window.__encodeWebp = async (imgUrl, w, h, q) => {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Image load failed: ' + imgUrl));
    el.src = imgUrl;
  });
  const cv = document.getElementById('c');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#151518';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const sw = img.naturalWidth || w;
  const sh = img.naturalHeight || h;
  const scale = Math.max(w / sw, h / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  return cv.toDataURL('image/webp', q);
};
</script>
</body></html>`;

function startServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const clean = decodeURIComponent((req.url || '/').split('?')[0]);
      if (clean === '/' || clean === '/harness.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(HARNESS_HTML);
        return;
      }
      if (clean.startsWith('/covers/')) {
        const name = path.basename(clean.slice('/covers/'.length));
        const full = path.join(coversDir, name);
        if (fs.existsSync(full) && fs.statSync(full).isFile()) {
          const ext = path.extname(name).toLowerCase();
          res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
          fs.createReadStream(full).pipe(res);
          return;
        }
      }
      res.writeHead(404);
      res.end('Not found');
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function launchCdp(browserExe) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-opt-cdp-'));
  const proc = spawn(browserExe, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-extensions',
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
  });

  const origin = new URL(wsUrl).origin.replace('ws://', 'http://');
  const targets = await fetch(origin + '/json/list').then(r => r.json());
  const pageTarget = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
  if (!pageTarget) throw new Error('No CDP page target found');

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

  const close = async () => {
    try { ws.close(); } catch { /* ignore */ }
    try { proc.kill(); } catch { /* ignore */ }
    await rm(userDataDir, { recursive: true, force: true }).catch(() => {});
  };
  return { send, close };
}

async function main() {
  const browserExe = findBrowser();
  if (!browserExe) throw new Error('No local Chrome or Edge binary found.');

  const allFiles = (await readdir(coversDir)).sort();
  let beforeBytes = 0;
  const candidates = [];

  for (const name of allFiles) {
    const full = path.join(coversDir, name);
    const info = await stat(full);
    if (!info.isFile()) continue;
    beforeBytes += info.size;
    const ext = path.extname(name).toLowerCase();
    const isRasterTarget = ext === '.png' || ext === '.jpg' || ext === '.jpeg' || (INCLUDE_WEBP && ext === '.webp');
    if (isRasterTarget && (ext === '.png' || info.size >= MIN_BYTES)) {
      candidates.push({ name, ext, size: info.size, slug: name.slice(0, -ext.length) });
    }
  }

  console.log(`ModelAtlas Cover Optimizer — ${allFiles.length} covers (${(beforeBytes / 1048576).toFixed(2)} MB), ${candidates.length} candidates -> ${TARGET_W}x${TARGET_H} WebP (q=${QUALITY})`);

  const { server, port } = await startServer();
  const cdp = await launchCdp(browserExe);

  let converted = 0;
  let kept = 0;
  let savedBytes = 0;

  try {
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/harness.html` });
    await new Promise(r => setTimeout(r, 400));

    for (const item of candidates) {
      const expr = `window.__encodeWebp(${JSON.stringify(`http://127.0.0.1:${port}/covers/${encodeURIComponent(item.name)}`)}, ${TARGET_W}, ${TARGET_H}, ${QUALITY})`;
      const res = await cdp.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      const dataUrl = res && res.result && res.result.value;
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/webp;base64,')) {
        kept++;
        continue;
      }
      const webpBuf = Buffer.from(dataUrl.slice('data:image/webp;base64,'.length), 'base64');
      if (webpBuf.length > 0 && webpBuf.length < item.size) {
        const outName = item.slug + '.webp';
        await writeFile(path.join(coversDir, outName), webpBuf);
        if (outName !== item.name) await unlink(path.join(coversDir, item.name));
        savedBytes += item.size - webpBuf.length;
        converted++;
      } else {
        kept++;
      }
    }
  } finally {
    await cdp.close();
    server.close();
  }

  // Rebuild docs/data/covers.js deterministically from current files in docs/assets/covers/
  const finalFiles = (await readdir(coversDir)).sort();
  let afterBytes = 0;
  const coverMap = {};
  for (const name of finalFiles) {
    const info = await stat(path.join(coversDir, name));
    if (!info.isFile()) continue;
    afterBytes += info.size;
    const m = name.match(/^([a-z0-9-]+)\.(webp|jpg|jpeg|png|avif)$/i);
    if (m) coverMap[m[1]] = 'assets/covers/' + name;
  }
  const sorted = {};
  for (const k of Object.keys(coverMap).sort()) sorted[k] = coverMap[k];
  const jsOut = '// Auto-generated by scripts/fetch-covers.mjs & scripts/optimize-covers.mjs — local cached cover image map.\nwindow.MODELATLAS_COVERS = ' + JSON.stringify(sorted, null, 2) + ';\n';
  await writeFile(coversJsPath, jsOut, 'utf8');

  const pct = beforeBytes > 0 ? ((savedBytes / beforeBytes) * 100).toFixed(1) : '0.0';
  console.log(`\n✓ Optimized ${converted} covers (${kept} already optimal kept)`);
  console.log(`  Before: ${(beforeBytes / 1048576).toFixed(2)} MB (${beforeBytes.toLocaleString()} bytes)`);
  console.log(`  After:  ${(afterBytes / 1048576).toFixed(2)} MB (${afterBytes.toLocaleString()} bytes)`);
  console.log(`  Saved:  ${(savedBytes / 1048576).toFixed(2)} MB (-${pct}%)`);
}

main().catch(err => { console.error(err); process.exit(1); });
