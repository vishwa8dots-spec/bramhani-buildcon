import type { APIRoute } from 'astro';

// robots.txt. Blocks all crawling when PUBLIC_ALLOW_INDEXING=false (temporary Hostinger domain).
export const GET: APIRoute = ({ site }) => {
  const allow = import.meta.env.PUBLIC_ALLOW_INDEXING !== 'false';
  const sitemap = new URL('/sitemap-index.xml', site).href;
  const body = allow
    ? [
        '# Brahmani Buildcon',
        'User-agent: *',
        'Allow: /',
        '',
        '# Form handler and server scripts: not pages',
        'Disallow: /api/',
        '',
        `Sitemap: ${sitemap}`,
        '',
      ].join('\n')
    : ['# Temporary address: not for search engines', 'User-agent: *', 'Disallow: /', ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
