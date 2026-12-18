import { spawn, spawnSync } from 'node:child_process';
import { watch } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
function build() { const r = spawnSync(process.execPath, [path.join(rootDir, 'scripts', 'build-site.mjs')], { stdio: 'inherit' }); return r.status === 0; }
build();
const server = spawn(process.execPath, [path.join(rootDir, 'scripts', 'serve.mjs'), 'dist'], { stdio: 'inherit', env: { ...process.env, PORT: process.env.PORT || '4174' } });
let timer = null; let building = false;
watch(path.join(rootDir, 'docs'), { recursive: true }, () => {
  if (building) return;
  clearTimeout(timer);
  timer = setTimeout(() => { building = true; build(); building = false; }, 250);
});
process.on('SIGINT', () => { server.kill(); process.exit(0); });
