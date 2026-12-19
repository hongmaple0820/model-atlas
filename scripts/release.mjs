import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const isWin = process.platform === 'win32';
const argv = process.argv.slice(2);
const flags = new Set(argv.filter(a => !a.includes('=')));
const opts = Object.fromEntries(argv.filter(a => a.includes('=')).map(a => { const i = a.indexOf('='); return [a.slice(0, i).replace(/^--/, ''), a.slice(i + 1)]; }));
const dryRun = flags.has('--dry-run') || flags.has('--dry');
const skipTests = flags.has('--skip-tests');
const checkLinks = flags.has('--check-links');
const target = opts.target || (flags.has('--target=github') ? 'github' : 'cloudflare');
const SITE_URL = opts['site-url'] || process.env.SITE_URL || 'https://atlas.hongmaple.top/';
const PROJECT = process.env.CLOUDFLARE_PAGES_PROJECT || 'model-atlas';
const BRANCH = process.env.CLOUDFLARE_PAGES_BRANCH || 'main';
const WRANGLER = ['--yes', 'wrangler@3'];

const c = { dim: s => '\x1b[2m' + s + '\x1b[0m', green: s => '\x1b[32m' + s + '\x1b[0m', red: s => '\x1b[31m' + s + '\x1b[0m', bold: s => '\x1b[1m' + s + '\x1b[0m' };
const log = (...a) => console.log(...a);

function fail(message) { console.error(c.red('✖ ' + message)); process.exit(1); }

function runNode(script, env = {}, capture = false) {
  return spawnSync(process.execPath, [script], { cwd: root, stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', encoding: 'utf8', env: { ...process.env, ...env } });
}

function npx(args, { capture = false, env = {} } = {}) {
  return spawnSync(isWin ? 'npx.cmd' : 'npx', [...WRANGLER, ...args], { cwd: root, stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', encoding: 'utf8', shell: isWin, env: { ...process.env, ...env } });
}

function git(args, capture = false) {
  return spawnSync('git', args, { cwd: root, stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit', encoding: 'utf8' });
}

async function probe(url) {
  try {
    const res = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(15000), redirect: 'manual' });
    return res.status;
  } catch (error) { return error && error.name === 'TimeoutError' ? 'timeout' : 'unreachable'; }
}

log(c.bold('\nModelAtlas release') + c.dim('  target=' + target + '  site=' + SITE_URL + (dryRun ? '  [dry-run]' : '')));

// 0. environment
const [major] = process.versions.node.split('.').map(Number);
if (major < 22) fail('Node 22+ is required (found ' + process.versions.node + ').');

if (target === 'github' || target === 'both') {
  const dirty = git(['status', '--porcelain'], true);
  if (dirty.stdout && dirty.stdout.trim()) {
    if (dryRun) log(c.dim('  (dry-run) working tree has uncommitted changes; commit before releasing to GitHub.'));
    else fail('Working tree is not clean. Commit your changes first, then run the release again.');
  }
}

// 1. quality gates
log('\n▶ validate catalog');
let r = runNode('scripts/validate-catalog.mjs');
if (r.status !== 0) fail('catalog validation failed');
log('\n▶ validate hosted showcases');
r = runNode('scripts/validate-showcases.mjs');
if (r.status !== 0) fail('showcase validation failed');

if (!skipTests) {
  log('\n▶ unit tests');
  const testFiles = readdirSync(path.join(root, 'tests')).filter(f => f.endsWith('.test.mjs')).sort().map(f => path.join('tests', f));
  r = spawnSync(process.execPath, ['--test', ...testFiles], { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) fail('unit tests failed');
}

// 2. build + dist check
log('\n▶ build static site');
r = runNode('scripts/build-site.mjs', { SITE_URL });
if (r.status !== 0) fail('build failed');
log('\n▶ check dist outputs and local links');
r = runNode('scripts/check-dist.mjs', { SITE_URL });
if (r.status !== 0) fail('dist check failed');

if (checkLinks) {
  log('\n▶ check external links (optional)');
  r = runNode('scripts/check-links.mjs', { }, true);
  if (r.stdout) process.stdout.write(r.stdout);
  if (r.status !== 0) log(c.dim('  some external links failed — see above (continuing release)'));
}

// 3. Cloudflare Pages
if (target === 'cloudflare' || target === 'both') {
  if (dryRun) {
    log(c.dim('\n(dry-run) would run: npx ' + WRANGLER.join(' ') + ' whoami (login if needed)'));
    log(c.dim('(dry-run) would run: npx ' + WRANGLER.join(' ') + ' pages deploy dist --project-name=' + PROJECT + ' --branch=' + BRANCH));
  } else {
    log('\n▶ Cloudflare authentication');
    let who = npx(['whoami'], { capture: true });
    if (who.status !== 0) {
      log('  Not logged in — opening Cloudflare login (browser authorization)…');
      const login = npx(['login']);
      if (login.status !== 0) fail('Cloudflare login failed. You can also set CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.');
      who = npx(['whoami'], { capture: true });
      if (who.status !== 0) fail('Still not authenticated with Cloudflare.');
    }
    log(c.green('  authenticated ✓'));

    log('\n▶ Ensure Pages project `' + PROJECT + '` exists');
    let pagesDomain = PROJECT + '.pages.dev';
    const list = npx(['pages', 'project', 'list'], { capture: true });
    const combined = (list.stdout || '') + (list.stderr || '');
    const projectLine = combined.split('\n').find(l => l.includes(PROJECT) && l.includes('.pages.dev'));
    const domainMatch = projectLine && projectLine.match(/([a-z0-9][a-z0-9.-]*\.pages\.dev)/);
    if (domainMatch) pagesDomain = domainMatch[1];
    if (list.status === 0 && !combined.includes(PROJECT)) {
      log('  project not found — creating it…');
      const created = npx(['pages', 'project', 'create', PROJECT, '--production-branch=' + BRANCH]);
      if (created.status !== 0) fail('Could not create Pages project ' + PROJECT);
    } else if (list.status !== 0) {
      log(c.dim('  (could not list projects, continuing — deploy will create/verify)'));
    }

    log('\n▶ Deploy to Cloudflare Pages');
    const deployed = npx(['pages', 'deploy', 'dist', '--project-name=' + PROJECT, '--branch=' + BRANCH]);
    if (deployed.status !== 0) fail('Cloudflare Pages deploy failed');

    // optional: attach custom domain through API when a token is available
    const token = process.env.CLOUDFLARE_API_TOKEN;
    const account = process.env.CLOUDFLARE_ACCOUNT_ID;
    const host = new URL(SITE_URL).hostname;
    if (token && account) {
      try {
        const res = await fetch('https://api.cloudflare.com/client/v4/accounts/' + account + '/pages/projects/' + PROJECT + '/domains', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: host }),
          signal: AbortSignal.timeout(20000)
        });
        if (res.ok) log(c.green('  custom domain attached: ' + host));
        else log(c.dim('  custom domain API returned ' + res.status + ' — attach `' + host + '` manually in Pages → Custom domains if not already present.'));
      } catch { log(c.dim('  custom domain API call skipped (network).')); }
    } else {
      log(c.dim('  tip: attach `' + host + '` in Cloudflare Pages → Custom domains (DNS: CNAME ' + host + ' → ' + pagesDomain + ', Proxied) if not already attached.'));
    }

    const pagesUrl = 'https://' + pagesDomain + '/';
    const pagesStatus = await probe(pagesUrl);
    log('\n  Pages URL:  ' + pagesUrl + ' → ' + pagesStatus);
    const status = await probe(SITE_URL);
    log('  Primary:    ' + SITE_URL + ' → ' + status);
    if (status !== 200) {
      log(c.dim('  Custom domain is not live yet. In Cloudflare DNS add: CNAME  ' + host.split('.')[0] + '  →  ' + pagesDomain + '  (Proxied), and make sure `' + host + '` is listed in Pages → Custom domains.'));
      log(c.dim('  The site is already reachable at ' + pagesUrl));
    }
  }
}

// 4. GitHub Pages (push triggers .github/workflows/pages.yml)
if (target === 'github' || target === 'both') {
  if (dryRun) {
    log(c.dim('\n(dry-run) would run: git push origin HEAD:main (triggers GitHub Pages workflow)'));
  } else {
    log('\n▶ Push to GitHub (triggers GitHub Pages workflow)');
    const ahead = git(['rev-list', '--count', 'origin/main..HEAD'], true);
    const count = Number((ahead.stdout || '0').trim());
    if (ahead.status !== 0) fail('Could not compare with origin/main. Is the remote configured?');
    if (count === 0) log(c.dim('  nothing to push — GitHub Pages already up to date.'));
    else {
      const pushed = git(['push', 'origin', 'HEAD:main']);
      if (pushed.status !== 0) fail('git push failed');
      log(c.green('  pushed ' + count + ' commit(s) — GitHub Pages workflow triggered ✓'));
    }
  }
}

log('\n' + c.green('✔ Release finished') + ' — target: ' + target + (dryRun ? ' (dry-run)' : ''));
log('  Primary site:  ' + SITE_URL);
log('  GitHub mirror: https://hongmaple0820.github.io/model-atlas/');
