/**
 * Turns the built site in dist/ into a portable copy whose links and assets use
 * relative paths, so it works at a domain root, a subdomain, inside any subfolder,
 * or when the files are opened straight from disk.
 *
 *   npm run build:portable      (build + this script + zip)
 *
 * 404.html keeps root paths: the server can show it at any URL depth.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = 'dist';

const walk = (dir) =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
const files = walk(DIST);

// attribute values that hold a single URL
const ATTRS = ['href', 'src', 'poster', 'action', 'data-src', 'data-src-mobile', 'data-lottie', 'component-url', 'renderer-url', 'before-hydration-url'];
const attrRe = new RegExp(`(\\s(?:${ATTRS.join('|')}))="\\/(?!\\/)([^"]*)"`, 'g');
const setRe = /(\s(?:srcset|imagesrcset))="([^"]*)"/g;
const urlRe = /url\((['"]?)\/(?!\/)/g;
const propsRe = /(\sprops=")([^"]*)"/g;
const moduleRe = /(<script type="module">)([\s\S]*?)(<\/script>)/g;

let pages = 0;
for (const f of files.filter((f) => f.endsWith('.html'))) {
  const rel = relative(DIST, f).split(sep);
  if (rel.join('/') === '404.html') continue;
  const depth = rel.length - 1;
  const pre = depth ? '../'.repeat(depth) : './';
  let s = readFileSync(f, 'utf8');
  s = s.replace(attrRe, (_, a, p) => `${a}="${pre}${p}"`);
  s = s.replace(setRe, (_, a, v) => `${a}="${v.replace(/(^|,\s*)\/(?!\/)/g, `$1${pre}`)}"`);
  s = s.replace(urlRe, (_, q) => `url(${q}${pre}`);
  s = s.replace(propsRe, (_, a, v) => `${a}${v.replace(/&quot;\/(?!\/)/g, `&quot;${pre}`)}"`);
  s = s.replace(moduleRe, (_, o, body, c) => o + body.replace(/(["'])\/_astro\//g, `$1${pre}_astro/`) + c);
  writeFileSync(f, s);
  pages++;
}

// Stylesheets live in /_astro/: fonts sit beside them, other assets one level up
for (const f of files.filter((f) => f.endsWith('.css'))) {
  const s = readFileSync(f, 'utf8')
    .replace(/url\((['"]?)\/_astro\//g, 'url($1./')
    .replace(urlRe, (_, q) => `url(${q}../`);
  writeFileSync(f, s);
}

// Vite's preload helper builds root URLs ("/" + "_astro/x.js")
for (const f of files.filter((f) => f.endsWith('.js'))) {
  const s = readFileSync(f, 'utf8');
  if (s.includes('return"/"+')) {
    writeFileSync(f, s.replace(/return"\/"\+(\w)/, 'return new URL("../"+$1,import.meta.url).href'));
  }
}

/* ------------------------------------------------------------------------------------
 * Classic-script bundles. Browsers refuse to load ES module files (and dynamic import())
 * from file://, so a site opened straight from disk would have no motion, menu or form.
 * Each page's module scripts and islands are bundled into one classic script per unique
 * combination; islands are served from a registry instead of import().
 * ---------------------------------------------------------------------------------- */
const { build } = await import('esbuild');
const { createHash } = await import('node:crypto');
const ASTRO = join(DIST, '_astro');
const base = (u) => u.split('/').pop().split('?')[0];
const lotDir = join(DIST, 'lottie');
const lotFiles = existsSync(lotDir) ? readdirSync(lotDir).filter((n) => n.endsWith('.json')) : [];

const scriptTagRe = /<script type="module" src="([^"]+)"><\/script>/g;
const islandAttrRe = /\s(?:component-url|renderer-url|before-hydration-url)="([^"]+)"/g;
const bundles = new Map(); // key -> file name
let bundled = 0;

const IMPORT_SHIM =
  '<script>window.__bbImport=function(u){var k=u.split("/").pop().split("?")[0];return new Promise(function(r){(function t(){var m=window.__bbMods&&window.__bbMods[k];if(m)return r(m);if(window.__bbModsDone)return r(import(u));setTimeout(t,16)})()})};</script>';

for (const f of files.filter((f) => f.endsWith('.html'))) {
  const rel = relative(DIST, f).split(sep);
  if (rel.join('/') === '404.html') continue;
  const pre = rel.length - 1 ? '../'.repeat(rel.length - 1) : './';
  let s = readFileSync(f, 'utf8');
  const scripts = [...s.matchAll(scriptTagRe)].map((m) => base(m[1]));
  const islands = [...new Set([...s.matchAll(islandAttrRe)].map((m) => base(m[1])))];
  if (!scripts.length && !islands.length) continue;
  const useLottie = /data-lottie=/.test(s);
  const key = JSON.stringify([scripts, islands, useLottie]);
  if (!bundles.has(key)) {
    const lines = [];
    if (useLottie) {
      lines.push(...lotFiles.map((n, i) => `import L${i} from ${JSON.stringify('../lottie/' + n)};`));
      lines.push(`window.__bbLottie = {${lotFiles.map((n, i) => `${JSON.stringify(n)}: L${i}`).join(',')}};`);
    }
    islands.forEach((n, i) => lines.push(`import * as I${i} from ${JSON.stringify('./' + n)};`));
    scripts.forEach((n) => lines.push(`import ${JSON.stringify('./' + n)};`));
    lines.push(`window.__bbMods = Object.assign(window.__bbMods || {}, {${islands.map((n, i) => `${JSON.stringify(n)}: I${i}`).join(',')}});`);
    lines.push('window.__bbModsDone = true;');
    const out = await build({
      stdin: { contents: lines.join('\n'), resolveDir: ASTRO, sourcefile: 'bb-entry.js' },
      bundle: true,
      format: 'iife',
      minify: true,
      write: false,
      target: 'es2020',
      logLevel: 'error',
      banner: { js: 'var __bbBase=(document.currentScript&&document.currentScript.src)||location.href;' },
      plugins: [{
        name: 'meta-url',
        setup(b) {
          b.onLoad({ filter: /\.js$/ }, (a) => ({ contents: readFileSync(a.path, 'utf8').replace(/import\.meta\.url/g, '__bbBase'), loader: 'js' }));
        },
      }],
    });
    const code = out.outputFiles[0].text;
    const name = `bb-${createHash('sha1').update(code).digest('hex').slice(0, 10)}.js`;
    writeFileSync(join(ASTRO, name), code);
    bundles.set(key, name);
  }
  const name = bundles.get(key);
  let placed = false;
  s = s.replace(scriptTagRe, () => (placed ? '' : ((placed = true), `<script defer src="${pre}_astro/${name}"></script>`)));
  if (!placed) s = s.replace('</body>', `<script defer src="${pre}_astro/${name}"></script></body>`);
  // island runtime: import() -> registry
  s = s
    .replace('import(this.getAttribute("component-url"))', '__bbImport(this.getAttribute("component-url"))')
    .replace(/(\w)\?import\(\1\):/, '$1?__bbImport($1):')
    .replace(/(\w)&&await import\(\1\)/, '$1&&await __bbImport($1)')
    .replace(/<link rel="modulepreload"[^>]*>/g, '')
    .replace('</head>', IMPORT_SHIM + '</head>');
  writeFileSync(f, s);
  bundled++;
}
console.log(`portable: ${bundles.size} classic bundles for ${bundled} pages`);

// CSS masks are CORS-checked, so a mask pointing at a file fails from file://.
// Embed the logo mask once in the stylesheet as a data URI and drop the per-element URLs.
const logoPng = join(DIST, 'media/brand/brahmani-buildcon-logo.png');
const logoCss = files.filter((f) => f.endsWith('.css')).find((f) => readFileSync(f, 'utf8').includes('.logo__tint'));
if (existsSync(logoPng) && logoCss) {
  const uri = `url(data:image/png;base64,${readFileSync(logoPng).toString('base64')})`;
  writeFileSync(logoCss, readFileSync(logoCss, 'utf8') + `.logo__tint,.logo__glint{-webkit-mask-image:${uri};mask-image:${uri}}`);
  for (const f of files.filter((f) => f.endsWith('.html'))) {
    const s = readFileSync(f, 'utf8');
    const t = s.replace(/ style="-webkit-mask-image:url\([^)]*brahmani-buildcon-logo\.png\);mask-image:url\([^)]*\)"/g, '');
    if (t !== s) writeFileSync(f, t);
  }
}

// .htaccess: keep the trailing-slash redirect working in any folder; old WordPress
// redirects only make sense on the main domain, so they are left out here.
const ht = join(DIST, '.htaccess');
if (existsSync(ht)) {
  let s = readFileSync(ht, 'utf8');
  s = s.replace('RewriteRule ^(.*)$ /$1/ [L,R=301]', 'RewriteRule ^ %{REQUEST_URI}/ [L,R=301]');
  s = s.replace(/  # ---- Old WordPress URLs[\s\S]*?(?=<\/IfModule>)/, '');
  writeFileSync(ht, s);
}

console.log(`portable: rewrote ${pages} pages`);
