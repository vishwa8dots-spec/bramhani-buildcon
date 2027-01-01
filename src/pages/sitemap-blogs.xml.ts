import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { urlset, xmlResponse } from '../lib/sitemap';

/** Every published article (they live at the site root, like the old WordPress URLs). */
export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection('insights', ({ data }) => !data.draft)).sort(
    (a, b) => (b.data.updatedDate ?? b.data.pubDate).valueOf() - (a.data.updatedDate ?? a.data.pubDate).valueOf(),
  );
  return xmlResponse(
    urlset(
      posts.map((post) => ({
        loc: new URL(`/${post.id}/`, site).href,
        lastmod: post.data.updatedDate ?? post.data.pubDate,
        images: post.data.cover ? [{ loc: new URL(post.data.cover.src, site).href }] : [],
      })),
    ),
  );
};
