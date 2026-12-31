/**
 * Prepares site media.  Run after adding or replacing files:
 *
 *   npm run media
 *
 * 1. Converts the originals listed in UPLOADS (media-source/uploads) into
 *    responsive AVIF / WebP / JPEG files under public/media/.
 * 2. Builds favicon + apple-touch icon + default share image from the logo.
 * 3. Writes src/data/media-manifest.json with the pixel size of every image in
 *    public/media, so pages can reserve space and avoid layout shift.
 *
 * To replace a photo, drop the new original into media-source/uploads/, point the
 * entry below at it (keep `out` the same so no page needs to change) and re-run.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'media-source/uploads');
const PUB = path.join(ROOT, 'public');

/** original file -> output base path (inside public/, without extension) */
const UPLOADS = [
  { file: '3.jpg', out: 'media/site/site-photo-mosaic-facade-01', widths: [480, 960] },
  { file: '2.jpg', out: 'media/site/site-photo-shopfront-building-01', widths: [480, 960] },
  { file: '4.jpg', out: 'media/site/site-photo-curved-facade-01', widths: [480, 960] },
  { file: '1.png', out: 'media/renders/render-louvre-facade-01', widths: [540, 1086] },
  // Stock photos (Pexels licence, free to use): home About + Leadership Who we are
  { file: 'pexels-176342-site-sunset.jpg', out: 'media/site/site-photo-rcc-frame-sunset-01', widths: [480, 960, 1344] },
  { file: 'pexels-13890649-scaffold-team.jpg', out: 'media/site/site-photo-scaffold-team-01', widths: [480, 960, 1344] },
];
const LOGO = '5.png';

const exists = (p) => fs.access(p).then(() => true, () => false);

async function responsive({ file, out, widths }) {
  const input = path.join(SRC, file);
  if (!(await exists(input))) return console.warn(`  ! missing ${file}`);
  await fs.mkdir(path.dirname(path.join(PUB, out)), { recursive: true });
  for (const w of widths) {
    const base = sharp(input).rotate().resize({ width: w, withoutEnlargement: true });
    await base.clone().avif({ quality: 55 }).toFile(path.join(PUB, `${out}-${w}.avif`));
    await base.clone().webp({ quality: 78 }).toFile(path.join(PUB, `${out}-${w}.webp`));
    await base.clone().jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(PUB, `${out}-${w}.jpg`));
  }
  console.log(`  ✓ ${out}`);
}

async function brand() {
  const logo = path.join(SRC, LOGO);
  const dir = path.join(PUB, 'media/brand');
  await fs.mkdir(dir, { recursive: true });
  await sharp(logo).png({ compressionLevel: 9 }).toFile(path.join(dir, 'brahmani-buildcon-logo.png'));
  await sharp(logo).webp({ lossless: true }).toFile(path.join(dir, 'brahmani-buildcon-logo.webp'));

  // The "B" mark is the left part of the logo.
  const meta = await sharp(logo).metadata();
  const markWidth = Math.round(meta.height * 0.78);
  const markRaw = await sharp(logo).extract({ left: 0, top: 0, width: markWidth, height: meta.height }).png().toBuffer();
  const mark = await sharp(markRaw).trim().png().toBuffer();
  const square = async (size, pad, bg) =>
    sharp({ create: { width: size, height: size, channels: 4, background: bg } })
      .composite([{ input: await sharp(mark).resize(size - pad * 2, size - pad * 2, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer(), gravity: 'center' }])
      .png();
  const ink = { r: 17, g: 24, b: 39, alpha: 1 };
  await (await square(32, 2, { r: 0, g: 0, b: 0, alpha: 0 })).toFile(path.join(PUB, 'favicon-32.png'));
  await (await square(180, 30, ink)).toFile(path.join(PUB, 'apple-touch-icon.png'));
  await (await square(512, 80, ink)).toFile(path.join(PUB, 'icon-512.png'));

  // Default social share image 1200x630
  const photo = await sharp(path.join(SRC, '3.jpg')).resize(520, 630, { fit: 'cover', position: 'attention' }).toBuffer();
  const logoW = 560;
  const logoBuf = await sharp(logo).resize({ width: logoW }).toBuffer();
  const grid = Buffer.from(
    `<svg width="680" height="630" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#2b3644" stroke-width="1"/></pattern></defs><rect width="680" height="630" fill="url(#g)"/><text x="60" y="440" font-family="Arial Narrow, Arial, sans-serif" font-size="34" fill="#ECE9E3">Construction in Ahmedabad &amp; Gujarat</text><text x="60" y="490" font-family="Arial, sans-serif" font-size="24" fill="#B5893B">Since 1997</text></svg>`
  );
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#111827' } })
    .composite([
      { input: grid, left: 0, top: 0 },
      { input: logoBuf, left: 60, top: 220 },
      { input: photo, left: 680, top: 0 },
    ])
    .jpeg({ quality: 82 })
    .toFile(path.join(PUB, 'media/brand/share-default.jpg'));
  console.log('  ✓ brand files');
}

async function manifest() {
  const out = {};
  async function walk(dir) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(p);
      else if (/\.(webp|jpe?g|png|avif)$/i.test(entry.name)) {
        const m = await sharp(p).metadata();
        out['/' + path.relative(PUB, p).split(path.sep).join('/')] = [m.width, m.height];
      }
    }
  }
  await walk(path.join(PUB, 'media'));
  const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
  await fs.writeFile(path.join(ROOT, 'src/data/media-manifest.json'), JSON.stringify(sorted, null, 0).replace(/\],/g, '],\n') + '\n');
  console.log(`  ✓ manifest (${Object.keys(sorted).length} images)`);
}

for (const u of UPLOADS) await responsive(u);
await brand();
await manifest();
