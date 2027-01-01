import type { APIRoute } from 'astro';
import { projects } from '../data/projects';
import { largestSrc } from '../lib/media';
import { lastChanged, urlset, xmlResponse } from '../lib/sitemap';

/** Every project page, with its cover and gallery photos (helps them show in Google Images). */
export const GET: APIRoute = ({ site }) =>
  xmlResponse(
    urlset(
      projects.map((p) => ({
        loc: new URL(`/projects/${p.slug}/`, site).href,
        lastmod: lastChanged('src/data/projects.ts', 'src/pages/projects/[slug].astro', `public/media/projects/${p.slug}`),
        // Without the ?v= cache stamp: sitemap URLs should stay the same from build to build.
        images: [p.cover, ...(p.gallery ?? [])].map((m) => ({ loc: new URL(largestSrc(m).split('?')[0], site).href })),
      })),
    ),
  );
