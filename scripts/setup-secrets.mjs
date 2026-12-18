import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const flags = new Set(process.argv.slice(2));
const dryRun = flags.has('--dry-run');
const REPO = process.env.GITHUB_REPO || 'hongmaple0820/model-atlas';
const c = { dim: s => '\x1b[2m' + s + '\x1b[0m', green: s => '\x1b[32m' + s + '\x1b[0m', red: s => '\x1b[31m' + s + '\x1b[0m', bold: s => '\x1b[1m' + s + '\x1b[0m' };
const log = (...a) => console.log(...a);
function fail(msg) { console.error(c.red('✖ ' + msg)); process.exit(1); }

function gitCredential() {
  const r = spawnSync('git', ['credential', 'fill'], { cwd: root, input: 'protocol=https\nhost=github.com\n\n', encoding: 'utf8' });
  const user = (r.stdout || '').match(/^username=(.+)$/m);
  const pass = (r.stdout || '').match(/^password=(.+)$/m);
  return { user: user && user[1].trim(), token: pass && pass[1].trim() };
}

function pythonBin() {
  for (const bin of ['python', 'py']) {
    const r = spawnSync(bin, bin === 'py' ? ['-3', '-c', 'import nacl; print(nacl.__version__)'] : ['-c', 'import nacl; print(nacl.__version__)'], { encoding: 'utf8' });
    if (r.status === 0) return bin === 'py' ? ['py', '-3'] : ['python'];
  }
  return null;
}

function sealedBox(py, publicKey, value) {
  const code = 'import sys,json,base64\nfrom nacl.public import PublicKey, SealedBox\nd=json.load(sys.stdin)\npk=PublicKey(base64.b64decode(d["key"]))\nenc=SealedBox(pk).encrypt(d["value"].encode("utf-8"))\nprint(base64.b64encode(enc).decode())';
  const r = spawnSync(py[0], [...py.slice(1), '-c', code], { input: JSON.stringify({ key: publicKey, value }), encoding: 'utf8' });
  if (r.status !== 0) fail('secret encryption failed: ' + (r.stderr || r.error || 'unknown'));
  return (r.stdout || '').trim();
}

async function gh(method, url, body) {
  const res = await fetch('https://api.github.com' + url, {
    method,
    headers: { Authorization: 'Bearer ' + GH_TOKEN, Accept: 'application/vnd.github+json', 'User-Agent': 'ModelAtlasSetup', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000)
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, json };
}

const cred = gitCredential();
const GH_TOKEN = process.env.GITHUB_TOKEN || cred.token;
if (!GH_TOKEN) fail('No GitHub token: set GITHUB_TOKEN or log in with Git Credential Manager.');

log(c.bold('\nModelAtlas: configure GitHub Actions secrets for Cloudflare Pages') + (dryRun ? c.dim('  [dry-run]') : ''));

const repoInfo = await gh('GET', '/repos/' + REPO);
if (!repoInfo.ok) fail('GitHub repo ' + REPO + ' not accessible (' + repoInfo.status + ')');
log(c.green('  GitHub repo OK: ' + REPO + ' (' + (cred.user || 'token') + ')'));

// 1. Cloudflare token
let cfToken = process.env.CLOUDFLARE_API_TOKEN || '';
if (!cfToken) {
  if (dryRun) { cfToken = 'dry-run-token'; }
  else {
    const py = pythonBin();
    if (!py) fail('Python not found (needed for hidden input + encryption). Alternatively set CLOUDFLARE_API_TOKEN env and re-run.');
    const asked = spawnSync(py[0], [...py.slice(1), '-c', 'import getpass; print(getpass.getpass("Paste Cloudflare API Token (hidden): "))'], { stdio: ['inherit', 'pipe', 'inherit'], encoding: 'utf8' });
    if (asked.status !== 0) fail('Could not read Cloudflare token.');
    cfToken = (asked.stdout || '').trim();
  }
}
if (!cfToken) fail('Empty Cloudflare API token.');

let accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '';
if (!dryRun) {
  const verify = await fetch('https://api.cloudflare.com/client/v4/user/tokens/verify', { headers: { Authorization: 'Bearer ' + cfToken }, signal: AbortSignal.timeout(20000) }).then(async r => ({ status: r.status, json: await r.json().catch(() => ({})) })).catch(e => ({ status: 0, json: {} }));
  if (!verify.json || verify.json.success !== true) {
    fail('Cloudflare token verification failed (status ' + verify.status + '). Check the token and its permissions (Account → Cloudflare Pages → Edit, Account → Account Settings → Read).');
  }
  log(c.green('  Cloudflare token verified ✓'));
  if (!accountId) {
    const accounts = await fetch('https://api.cloudflare.com/client/v4/accounts', { headers: { Authorization: 'Bearer ' + cfToken }, signal: AbortSignal.timeout(20000) }).then(r => r.json()).catch(() => ({}));
    if (accounts && accounts.success && Array.isArray(accounts.result) && accounts.result.length) {
      accountId = accounts.result[0].id;
      log('  Cloudflare account: ' + (accounts.result[0].name || accountId));
      if (accounts.result.length > 1) log(c.dim('  (multiple accounts; using the first — override with CLOUDFLARE_ACCOUNT_ID if needed)'));
    }
  }
  if (!accountId) fail('Could not determine Cloudflare account id. Set CLOUDFLARE_ACCOUNT_ID env and re-run.');
} else { accountId = accountId || 'dry-run-account-id'; }

// 2. public key
const keyRes = await gh('GET', '/repos/' + REPO + '/actions/secrets/public-key');
if (!keyRes.ok) fail('Cannot read Actions public key (' + keyRes.status + '). Token needs repo admin permission.');
const keyId = keyRes.json.key_id; const publicKey = keyRes.json.key;
log(c.green('  Actions public key OK (' + String(keyId).slice(0, 8) + '…)'));

const py = pythonBin();
if (!py) fail('Python + PyNaCl are required for GitHub secret encryption. Install PyNaCl or use the GitHub web UI.');

const secrets = { CLOUDFLARE_API_TOKEN: cfToken, CLOUDFLARE_ACCOUNT_ID: accountId };
for (const [name, value] of Object.entries(secrets)) {
  const encrypted = sealedBox(py, publicKey, value);
  if (dryRun) { log(c.dim('  (dry-run) encrypted ' + name + ' (' + encrypted.length + ' base64 chars) — not uploaded')); continue; }
  const put = await gh('PUT', '/repos/' + REPO + '/actions/secrets/' + name, { encrypted_value: encrypted, key_id: keyId });
  if (!put.ok && put.status !== 201 && put.status !== 204) fail('Failed to store secret ' + name + ' (' + put.status + '): ' + JSON.stringify(put.json).slice(0, 200));
  log(c.green('  secret stored: ' + name + ' ✓'));
}

if (dryRun) { log('\n' + c.green('✔ Dry run OK') + ' — encryption + GitHub API reachable; nothing uploaded.'); process.exit(0); }

// 3. trigger the Cloudflare workflow
try {
  const dispatch = await gh('POST', '/repos/' + REPO + '/actions/workflows/deploy-cloudflare.yml/dispatches', { ref: 'main' });
  if (dispatch.ok) log(c.green('  workflow triggered: Deploy to Cloudflare Pages ✓'));
  else log(c.dim('  could not trigger workflow (' + dispatch.status + ') — push to main or run it from the Actions tab.'));
} catch { log(c.dim('  workflow trigger skipped (network).')); }

log('\n' + c.green('✔ GitHub Actions secrets configured'));
log('  Every push to main will now deploy Cloudflare Pages (model-atlas) and GitHub Pages.');
