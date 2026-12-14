#!/usr/bin/env node
// Static server for dist/. `--watch` rebuilds when anything in src/ or public/ changes.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), dist = join(root, 'dist');
const port = Number(process.env.PORT || process.argv.find(a => /^\d+$/.test(a)) || 8000);
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.txt': 'text/plain', '.md': 'text/markdown' };
const build = () => { try { execFileSync(process.execPath, [join(root, 'scripts/build.mjs')], { stdio: 'inherit' }); } catch {} };

build();
if (process.argv.includes('--watch')) {
  let t; const again = () => { clearTimeout(t); t = setTimeout(build, 150); };
  for (const d of ['src', 'public']) watch(join(root, d), { recursive: true }, again);
}
createServer(async (req, res) => {
  let p = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let f = join(dist, p);
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); } catch {}
  try { const b = await readFile(f); res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(b); }
  catch { res.writeHead(404); res.end('Not found'); }
}).listen(port, () => console.log(`http://localhost:${port}`));
