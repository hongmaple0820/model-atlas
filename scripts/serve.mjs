import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const argDir = process.argv[2];
const target = argDir ? path.resolve(rootDir, argDir) : path.join(rootDir, 'docs');
const port = Number(process.env.PORT || 4173);
const SITE_URL = process.env.SITE_URL || 'https://hongmaple0820.github.io/model-atlas/';
const siteBase = new URL(SITE_URL).pathname.replace(/\/*$/, '/');
const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json; charset=utf-8', '.webmanifest':'application/manifest+json', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.gif':'image/gif', '.ico':'image/x-icon', '.txt':'text/plain; charset=utf-8', '.xml':'application/xml; charset=utf-8', '.woff2':'font/woff2', '.mp4':'video/mp4', '.webm':'video/webm' };

function resolveRequestPath(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath.split('?')[0]); } catch { return null; }
  if (siteBase !== '/' && decoded.startsWith(siteBase)) decoded = '/' + decoded.slice(siteBase.length);
  const normalized = path.posix.normalize(decoded).replace(/^(\.\.(\/|$))+/, '');
  const candidate = path.resolve(target, '.' + normalized);
  if (candidate !== target && !candidate.startsWith(target + path.sep)) return null;
  return candidate;
}

const server = createServer(async (req, res) => {
  try {
    let filePath = resolveRequestPath(req.url || '/');
    if (!filePath) { res.writeHead(400); res.end('Bad request'); return; }
    let info = await stat(filePath).catch(() => null);
    if (info && info.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
      info = await stat(filePath).catch(() => null);
    }
    if (!info || !info.isFile()) {
      res.writeHead(404, {'content-type':'text/html; charset=utf-8'});
      const fallback = await readFile(path.join(target, '404.html'), 'utf8').catch(() => 'Not found');
      res.end(fallback); return;
    }
    const body = await readFile(filePath);
    res.writeHead(200, {
      'content-type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff'
    });
    res.end(body);
  } catch (error) {
    res.writeHead(500);
    res.end('Server error');
  }
});
server.listen(port, '127.0.0.1', () => {
  console.log('Serving ' + target + ' at http://127.0.0.1:' + port + '/' + (siteBase !== '/' ? ' (also under ' + siteBase + ')' : ''));
});
