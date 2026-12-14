#!/usr/bin/env node
// Zero-dependency build: src/ + public/ -> dist/
//   node scripts/build.mjs               dist/index.html + dist/assets/{css,js}
//   node scripts/build.mjs --standalone  also writes dist/standalone.html (CSS, JS and images inlined)
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src'), pub = join(root, 'public'), dist = join(root, 'dist');
const read = p => readFileSync(join(src, p), 'utf8');

// Order matters: later files override earlier ones.
const CSS = [
  'css/global/tokens.css', 'css/global/base.css',
  'css/components/header.css',
  'css/sections/hero.css', 'css/sections/core.css', 'css/sections/quality.css', 'css/sections/lifestyle.css', 'css/sections/about.css', 'css/sections/universe-products.css',
  'css/components/footer.css',
  'css/global/layout.css', 'css/global/responsive.css',
];
// Classic scripts that share globals. Each group is its own file, so an error in one (for example no WebGL) never stops the others.
const JS = {
  ui: ['js/ui/ui.js'],
  scene: ['js/scene/core.js', 'js/scene/pouch.js', 'js/scene/ingredients.js', 'js/scene/modes.js', 'js/scene/hero.js', 'js/scene/universe.js', 'js/scene/products.js', 'js/scene/main.js'],
  process: ['js/scene/process.js'],
  smooth: ['js/vendor/smooth.js'],
  nav: ['js/components/nav.js'],
};

const hash = s => createHash('md5').update(s).digest('hex').slice(0, 8);
const minCss = s => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/\s*([{};])\s*/g, '$1').trim();

function include(html) {
  return html.replace(/<!-- @include (.+?) -->/g, (_, f) => include(read('html/' + f).trim()));
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'assets/css'), { recursive: true });
mkdirSync(join(dist, 'assets/js'), { recursive: true });
mkdirSync(join(dist, 'assets/css'), { recursive: true });
if (existsSync(pub)) cpSync(pub, dist, { recursive: true });

const css = minCss(CSS.map(read).join('\n'));
const cssName = `main.${hash(css)}.css`;
writeFileSync(join(dist, 'assets/css', cssName), css);

const js = {};
for (const [name, files] of Object.entries(JS)) {
  const code = files.map(read).join('\n;\n');
  js[name] = { code, file: `${name}.${hash(code)}.js` };
  writeFileSync(join(dist, 'assets/js', js[name].file), code);
}

const page = include(read('html/index.html'));
const out = page
  .replace('<!-- @css -->', `<link rel="stylesheet" href="assets/css/${cssName}">`)
  .replace('<!-- @js -->', Object.values(js).map(j => `<script src="assets/js/${j.file}"></script>`).join('\n'));
writeFileSync(join(dist, 'index.html'), out);

if (process.argv.includes('--standalone')) {
  const uri = f => 'data:image/jpeg;base64,' + readFileSync(join(pub, f)).toString('base64');
  const inl = page
    .replace(/ srcset="[^"]*"/g, '')
    .replace(/src="(images\/[^"]+)"/g, (_, f) => `src="${uri(f)}"`)
    .replace('<!-- @css -->', `<style>${css}</style>`)
    .replace('<!-- @js -->', Object.values(js).map(j => `<script>${j.code}</script>`).join('\n'))
    .replace(/<link rel="icon"[^>]*>\n?/, '');
  writeFileSync(join(dist, 'standalone.html'), inl);
}
console.log(`built dist/  css ${(css.length / 1024).toFixed(1)} KB  js ${Object.values(js).map(j => j.file).join(', ')}`);

