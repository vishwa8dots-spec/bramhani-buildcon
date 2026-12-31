/**
 * Builds the homepage hero background video from the company's own photographs
 * (slow zoom / pan on each photo, cross-faded). Renders are never used.
 *
 *   FFMPEG=path/to/ffmpeg node scripts/build-hero-video.mjs
 *
 * Output: public/media/hero/hero-desktop.mp4 (1280×720)
 *         public/media/hero/hero-mobile.mp4  (720×1280)
 * Replace these files with real site footage at any time; site.ts points to them.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const FF = process.env.FFMPEG || 'ffmpeg';
const M = 'public/media';
const OUT = `${M}/hero`;
mkdirSync(OUT, { recursive: true });

const desktop = [
  `${M}/projects/wide-angle/wide-angle-exterior-01.webp`,
  `${M}/site/site-photo-mosaic-facade-01-960.jpg`,
  `${M}/projects/gmers-medical-college-junagadh/gmers-medical-college-junagadh-exterior-01.webp`,
  `${M}/projects/alpha-one-mall/alpha-one-mall-exterior-01.webp`,
  `${M}/projects/district-court-vadodara/district-court-vadodara-exterior-01.webp`,
  `${M}/site/site-photo-curved-facade-01-960.jpg`,
];
const mobile = [
  `${M}/site/site-photo-mosaic-facade-01-960.jpg`,
  `${M}/projects/udyog-bhavan/udyog-bhavan-exterior-01.webp`,
  `${M}/site/site-photo-curved-facade-01-960.jpg`,
  `${M}/site/site-photo-shopfront-building-01-960.jpg`,
];

const CLIP = 5; // seconds per photo
const FADE = 1; // cross-fade
const FPS = 25;

function build(files, w, h, out) {
  const args = ['-y', '-hide_banner', '-loglevel', 'error'];
  files.forEach((f) => args.push('-i', f)); // one frame each: zoompan turns it into a CLIP-second shot
  const W2 = w * 2;
  const H2 = h * 2;
  const frames = CLIP * FPS;
  const parts = files.map((_, i) => {
    // alternate drift direction so the montage feels like a moving camera
    const dir = i % 2 ? '-' : '+';
    const x = `iw/2-(iw/zoom/2)${dir}(on*0.35)`;
    return (
      `[${i}:v]scale=${W2}:${H2}:force_original_aspect_ratio=increase,crop=${W2}:${H2},` +
      `zoompan=z='1.04+0.0011*on':x='${x}':y='ih/2-(ih/zoom/2)':d=${frames}:s=${w}x${h}:fps=${FPS},` +
      `eq=saturation=0.92:contrast=1.04,setsar=1,format=yuv420p[v${i}]`
    );
  });
  let last = 'v0';
  for (let i = 1; i < files.length; i++) {
    const offset = i * (CLIP - FADE);
    const label = i === files.length - 1 ? 'vout' : `x${i}`;
    parts.push(`[${last}][v${i}]xfade=transition=fade:duration=${FADE}:offset=${offset}[${label}]`);
    last = label;
  }
  args.push('-filter_complex', parts.join(';'), '-map', `[${last}]`);
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', '28', '-maxrate', '1400k', '-bufsize', '2800k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out);
  execFileSync(FF, args, { stdio: 'inherit' });
  // poster = first frame
  execFileSync(FF, ['-y', '-hide_banner', '-loglevel', 'error', '-i', out, '-frames:v', '1', '-q:v', '4', out.replace('.mp4', '-poster.jpg')], { stdio: 'inherit' });
  console.log('wrote', out);
}

build(desktop, 1280, 720, `${OUT}/hero-desktop.mp4`);
build(mobile, 720, 1280, `${OUT}/hero-mobile.mp4`);
