import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const isWin = process.platform === 'win32';

function run(label, command, args, extra = {}) {
  console.log('\n▶ ' + label);
  const result = spawnSync(command, args, { cwd: rootDir, stdio: 'inherit', ...extra });
  if (result.status !== 0) {
    console.error('\n✖ ' + label + ' failed' + (result.error ? ': ' + result.error.message : ''));
    process.exit(result.status ?? 1);
  }
}

run('validate + tests', process.execPath, ['scripts/validate-catalog.mjs'], {});
run('validate showcases', process.execPath, ['scripts/validate-showcases.mjs'], {});
run('build static site', process.execPath, ['scripts/build-site.mjs'], { env: { ...process.env, SITE_URL: process.env.SITE_URL || 'https://atlas.hongmaple.top/' } });
run('check dist', process.execPath, ['scripts/check-dist.mjs'], { env: { ...process.env, SITE_URL: process.env.SITE_URL || 'https://atlas.hongmaple.top/' } });

const project = process.env.CLOUDFLARE_PAGES_PROJECT || 'model-atlas';
const branch = process.env.CLOUDFLARE_PAGES_BRANCH || 'main';
const args = ['--yes', 'wrangler@3', 'pages', 'deploy', 'dist', '--project-name=' + project, '--branch=' + branch];

console.log('\n▶ Cloudflare Pages deploy (' + project + ' / ' + branch + ')');
console.log('  Requires: npx available, Cloudflare login (npx wrangler login) or CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID.');
const result = spawnSync(isWin ? 'npx.cmd' : 'npx', args, { cwd: rootDir, stdio: 'inherit', shell: isWin });
if (result.status !== 0) {
  console.error('\n✖ Cloudflare deploy failed. If the project does not exist yet, run: npx wrangler pages project create ' + project + ' --production-branch=' + branch);
  process.exit(result.status ?? 1);
}
console.log('\n✔ Deployed to Cloudflare Pages. Custom domain: https://atlas.hongmaple.top/ (attach in Pages → Custom domains).');
