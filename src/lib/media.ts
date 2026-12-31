import manifest from '../data/media-manifest.json';
import type { Media } from '../data/types';

const sizes = manifest as unknown as Record<string, [number, number]>;

/**
 * Build stamp added to image URLs that keep the same file name when replaced (client logos,
 * project photos). Images are cached for a month, so without it visitors and the host's cache
 * keep showing the old file after a new upload. Changes on every build.
 */
export const MEDIA_V = new Date().toISOString().slice(0, 16).replace(/\D/g, '');
export const withVersion = (src: string) => `${src}?v=${MEDIA_V}`;

/** Pixel size for an image in public/, or a sensible fallback. */
export function sizeOf(src: string): { width: number; height: number } {
  const s = sizes[src.split('?')[0]];
  return s ? { width: s[0], height: s[1] } : { width: 1200, height: 800 };
}

/** Widths available for a responsive base path (created by `npm run media`). */
export function responsiveWidths(base: string): number[] {
  const prefix = `${base}-`;
  return Object.keys(sizes)
    .filter((k) => k.startsWith(prefix) && k.endsWith('.webp'))
    .map((k) => Number(k.slice(prefix.length, -'.webp'.length)))
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);
}

/** Largest single URL for a Media item (used for lightboxes, share images, posters). */
export function largestSrc(m: Media, ext: 'webp' | 'jpg' = 'webp'): string {
  if (!m.responsive) return m.src;
  const w = responsiveWidths(m.src);
  return `${m.src}-${w[w.length - 1]}.${ext}`;
}

export function mediaSize(m: Media) {
  if (!m.responsive) return sizeOf(m.src);
  const w = responsiveWidths(m.src);
  return sizeOf(`${m.src}-${w[w.length - 1]}.webp`);
}
