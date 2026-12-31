/**
 * One-time migration from the previous WordPress site.
 *
 *   npm run import:wordpress
 *
 * What it does:
 *  1. Downloads every published blog post through the WordPress REST API and
 *     writes it to src/content/insights/<same-slug>.md so the old article URLs
 *     keep working. Featured + inline images are downloaded and converted to WebP.
 *  2. Downloads project gallery images listed on the old category pages into
 *     public/media/projects/<slug>/ (names/categories live in src/data/projects.ts).
 *  3. Downloads the client-logo strip from the old homepage into public/media/clients/.
 *
 * Safe to re-run: existing article files are overwritten, media already present is skipped.
 * Run it BEFORE the old WordPress site is switched off.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const ORIGIN = 'https://brahmanibuildcon.com';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_ARTICLES = path.join(ROOT, 'src/content/insights');
const OUT_MEDIA = path.join(ROOT, 'public/media');

const exists = (p) => fs.access(p).then(() => true, () => false);

async function getJSON(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'site-migration-script' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

/** Download an image and store it as WebP (max width), returns public path. */
async function saveImage(url, destNoExt, maxWidth = 1600) {
  const dest = `${destNoExt}.webp`;
  const publicPath = '/' + path.relative(path.join(ROOT, 'public'), dest).split(path.sep).join('/');
  if (await exists(dest)) return { src: publicPath, ...(await sharp(dest).metadata().then((m) => ({ width: m.width, height: m.height }))) };
  const res = await fetch(url, { headers: { 'User-Agent': 'site-migration-script' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await fs.mkdir(path.dirname(dest), { recursive: true });
  const info = await sharp(buf).rotate().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
  return { src: publicPath, width: info.width, height: info.height };
}

const decode = (s) =>
  s
    .replace(/&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&#038;|&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8230;|\[&hellip;\]|&hellip;/g, '…')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

const stripTags = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

/** Reduce WordPress markup to clean semantic HTML. */
function cleanHtml(html) {
  let out = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript|iframe|form)[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?(div|span|section|figure)(\s[^>]*)?>/gi, (m, tag) => (/^figure$/i.test(tag) ? m.replace(/\s[^>]*>/, '>') : ''))
    // keep only a small attribute allow-list
    .replace(/<([a-z0-9]+)(\s[^>]*?)?(\/?)>/gi, (m, tag, attrs = '', selfClose) => {
      const keep = [];
      for (const a of (attrs || '').matchAll(/([a-zA-Z-:]+)\s*=\s*("[^"]*"|'[^']*')/g)) {
        if (['href', 'src', 'alt', 'colspan', 'rowspan', 'id', 'width', 'height'].includes(a[1].toLowerCase())) keep.push(`${a[1]}=${a[2]}`);
      }
      return `<${tag}${keep.length ? ' ' + keep.join(' ') : ''}${selfClose}>`;
    })
    .replace(/<(strong|b)>\s*<\/\1>/gi, '')
    .replace(/<p>\s*(&nbsp;)?\s*<\/p>/gi, '')
    // heading wrappers that only contain <strong>
    .replace(/<(h[2-4])([^>]*)>\s*<strong>([\s\S]*?)<\/strong>\s*<\/\1>/gi, '<$1$2>$3</$1>')
    // internal absolute links -> root relative
    .replace(/href="https?:\/\/(www\.)?brahmanibuildcon\.com(\/[^"]*)?"/gi, (_, w, p = '/') => `href="${p}"`)
    .replace(/<a href="(https?:\/\/[^"]+)"/gi, '<a href="$1" rel="noopener" target="_blank"');
  // One HTML block, no blank lines -> Markdown passes it through untouched.
  out = out.replace(/\n\s*\n+/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
  return decode(out).replace(/&(?![a-z#0-9]+;)/gi, '&amp;');
}

const yaml = (s) => JSON.stringify(s);

async function importPosts() {
  await fs.mkdir(OUT_ARTICLES, { recursive: true });
  const posts = await getJSON(`${ORIGIN}/wp-json/wp/v2/posts?per_page=100&status=publish&_fields=id,slug,date,modified,title,excerpt,content,featured_media,categories`);
  console.log(`Posts: ${posts.length}`);
  // optional: npm run import:wordpress posts 2026-12  -> only posts whose date starts with that prefix
  const since = process.argv[3];
  for (const post of posts.filter((p) => !since || p.date.startsWith(since))) {
    const slug = post.slug;
    let html = post.content.rendered;
    let cover = null;
    if (post.featured_media) {
      try {
        const media = await getJSON(`${ORIGIN}/wp-json/wp/v2/media/${post.featured_media}?_fields=source_url,alt_text`);
        const img = await saveImage(media.source_url, path.join(OUT_MEDIA, 'insights', slug, 'cover'), 1600);
        cover = { ...img, alt: decode(media.alt_text || '') || stripTags(post.title.rendered) };
      } catch (e) {
        console.warn(`  ! cover for ${slug}: ${e.message}`);
      }
    }
    // inline images
    let n = 0;
    for (const m of [...html.matchAll(/<img[^>]+src="([^"]+)"[^>]*>/gi)]) {
      const url = m[1];
      if (!/brahmanibuildcon\.com\/wp-content\/uploads/.test(url)) continue;
      try {
        const original = url.replace(/-\d+x\d+(\.[a-z]+)$/i, '$1');
        const img = await saveImage(original, path.join(OUT_MEDIA, 'insights', slug, `inline-${++n}`), 1400).catch(() =>
          saveImage(url, path.join(OUT_MEDIA, 'insights', slug, `inline-${n}`), 1400)
        );
        const altMatch = m[0].match(/alt="([^"]*)"/);
        html = html.replace(m[0], `<img src="${img.src}" width="${img.width}" height="${img.height}" alt="${altMatch ? altMatch[1] : ''}" loading="lazy" decoding="async">`);
      } catch (e) {
        console.warn(`  ! inline image ${url}: ${e.message}`);
      }
    }
    const body = cleanHtml(html);
    const description = stripTags(post.excerpt.rendered).replace(/\s*…\s*$/, '…').slice(0, 300);
    const fm = [
      '---',
      `title: ${yaml(decode(stripTags(post.title.rendered)))}`,
      `description: ${yaml(description)}`,
      `pubDate: ${post.date.slice(0, 10)}`,
      `updatedDate: ${post.modified.slice(0, 10)}`,
      cover ? `cover:\n  src: ${yaml(cover.src)}\n  width: ${cover.width}\n  height: ${cover.height}\n  alt: ${yaml(cover.alt)}` : null,
      `migratedFrom: ${yaml(`${ORIGIN}/${slug}/`)}`,
      '---',
      '',
    ]
      .filter(Boolean)
      .join('\n');
    await fs.writeFile(path.join(OUT_ARTICLES, `${slug}.md`), fm + body + '\n', 'utf8');
    console.log(`  ✓ ${slug}`);
  }
}

/** Project galleries on the old category pages (FooGallery). */
async function importProjectImages() {
  const pages = await getJSON(`${ORIGIN}/wp-json/wp/v2/pages?per_page=100&_fields=slug,content`);
  const manifest = [];
  for (const slug of ['residential-projects', 'commercial-projects', 'government-projects', 'hostel-pg-house']) {
    const page = pages.find((p) => p.slug === slug);
    if (!page) continue;
    for (const m of page.content.rendered.matchAll(/<a href="([^"]+)" data-caption-title="([^"]*)"/g)) {
      manifest.push({ page: slug, url: m[1], caption: decode(m[2]) });
    }
  }
  console.log(`Project images: ${manifest.length}`);
  const { legacyProjectImages } = await import('./legacy-project-map.mjs');
  for (const item of manifest) {
    const file = item.url.split('/').pop();
    const target = legacyProjectImages[file];
    if (!target) {
      console.warn(`  ? unmapped ${file} (${item.caption}) — add it to scripts/legacy-project-map.mjs`);
      continue;
    }
    try {
      const img = await saveImage(item.url, path.join(OUT_MEDIA, 'projects', target.slug, target.name), 1800);
      console.log(`  ✓ ${target.slug}/${target.name} ${img.width}x${img.height}`);
    } catch (e) {
      console.warn(`  ! ${item.url}: ${e.message}`);
    }
  }
}

async function importClientLogos() {
  const pages = await getJSON(`${ORIGIN}/wp-json/wp/v2/pages?slug=home&_fields=content`);
  const html = pages[0]?.content.rendered ?? '';
  const urls = [...new Set([...html.matchAll(/https:\/\/brahmanibuildcon\.com\/wp-content\/uploads\/[^"' )]+?Clienst-Logos-(\d+)\.(?:jpg|png|webp)/g)].map((m) => m[0]))];
  console.log(`Client logos: ${urls.length}`);
  for (const url of urls) {
    const n = url.match(/Logos-(\d+)/)[1].padStart(2, '0');
    try {
      await saveImage(url, path.join(OUT_MEDIA, 'clients', `client-${n}`), 400);
    } catch (e) {
      console.warn(`  ! ${url}: ${e.message}`);
    }
  }
}

const only = process.argv[2];
if (!only || only === 'posts') await importPosts();
if (!only || only === 'projects') await importProjectImages();
if (!only || only === 'clients') await importClientLogos();
console.log('Done.');
