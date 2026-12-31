/**
 * Trims the white margins around the client logos so every logo can be sized
 * evenly inside its card. Reads public/media/clients/client-NN.webp, writes
 * public/media/clients/trimmed/client-NN.webp and records each trimmed size in
 * src/data/client-logos.json. Run again after adding or replacing a logo:
 *   node scripts/trim-client-logos.mjs
 */
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const dir = 'public/media/clients';
const out = path.join(dir, 'trimmed');
fs.mkdirSync(out, { recursive: true });
const sizes = {};
for (const f of fs.readdirSync(dir).filter((f) => /^client-\d+\.webp$/.test(f)).sort()) {
  const src = path.join(dir, f);
  const dest = path.join(out, f);
  try {
    const { data } = await sharp(src).flatten({ background: '#ffffff' }).trim({ background: '#ffffff', threshold: 28 }).toBuffer({ resolveWithObject: true });
    // a little breathing room so anti-aliased edges are not clipped
    await sharp(data).extend({ top: 4, bottom: 4, left: 4, right: 4, background: '#ffffff' }).webp({ quality: 90 }).toFile(dest);
  } catch (e) {
    fs.copyFileSync(src, dest);
    console.warn(f, 'copied untrimmed:', e.message);
  }
  const m = await sharp(dest).metadata();
  sizes[`/media/clients/trimmed/${f}`] = { width: m.width, height: m.height };
}
fs.writeFileSync('src/data/client-logos.json', JSON.stringify(sizes, null, 2) + '\n');
console.log(`trimmed ${Object.keys(sizes).length} logos`);
