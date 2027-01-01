import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PAGES } from './sitemap-pages.xml';
import { latest, lastChanged, sitemapIndex, xmlResponse } from '../lib/sitemap';

/** The sitemap index: submit https://<domain>/sitemap-index.xml in Search Console. */
export async function buildIndex(site: URL) {
  const posts = await getCollection('insights', ({ data }) => !data.draft);
  return sitemapIndex([
    { loc: new URL('/sitemap-pages.xml', site).href, lastmod: latest(PAGES.map((p) => lastChanged(...p.sources))) },
    { loc: new URL('/sitemap-projects.xml', site).href, lastmod: lastChanged('src/data/projects.ts', 'public/media/projects') },
    { loc: new URL('/sitemap-blogs.xml', site).href, lastmod: latest(posts.map((p) => p.data.updatedDate ?? p.data.pubDate)) },
  ]);
}

export const GET: APIRoute = async ({ site }) => xmlResponse(await buildIndex(site!));
