/**
 * XML sitemaps (see src/pages/sitemap*.xml.ts).
 *
 *   /sitemap-index.xml   → submit this one to Google Search Console and Bing Webmaster Tools
 *   /sitemap.xml         → same index, for tools that only look at the usual address
 *   /sitemap-pages.xml   → main pages and project-category pages
 *   /sitemap-projects.xml→ every project page, with its photos
 *   /sitemap-blogs.xml   → every published article, with its cover image
 *
 * <lastmod> comes from real dates: the article's updatedDate/pubDate, or the last git commit
 * that touched the page's source files. Search engines ignore <priority> and <changefreq>,
 * so they are left out on purpose.
 */
import { execSync } from 'node:child_process';

export interface SitemapImage {
  loc: string;
}
export interface SitemapUrl {
  loc: string;
  lastmod?: Date;
  images?: SitemapImage[];
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const day = (d: Date) => d.toISOString().slice(0, 10);

const HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n';

export const xmlResponse = (body: string) =>
  new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });

export function urlset(urls: SitemapUrl[]): string {
  const rows = urls
    .map((u) => {
      const parts = [`    <loc>${esc(u.loc)}</loc>`];
      if (u.lastmod) parts.push(`    <lastmod>${day(u.lastmod)}</lastmod>`);
      for (const img of u.images ?? []) parts.push(`    <image:image><image:loc>${esc(img.loc)}</image:loc></image:image>`);
      return `  <url>\n${parts.join('\n')}\n  </url>`;
    })
    .join('\n');
  return `${HEAD}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows}\n</urlset>\n`;
}

export function sitemapIndex(maps: { loc: string; lastmod?: Date }[]): string {
  const rows = maps
    .map((m) => `  <sitemap>\n    <loc>${esc(m.loc)}</loc>${m.lastmod ? `\n    <lastmod>${day(m.lastmod)}</lastmod>` : ''}\n  </sitemap>`)
    .join('\n');
  return `${HEAD}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows}\n</sitemapindex>\n`;
}

export const latest = (dates: (Date | undefined)[]): Date | undefined =>
  dates.filter((d): d is Date => !!d).sort((a, b) => b.valueOf() - a.valueOf())[0];

/* ---- Last-change dates from git (one `git log` per build) ---- */
let gitDates: Map<string, Date> | null = null;

function loadGitDates(): Map<string, Date> {
  if (gitDates) return gitDates;
  gitDates = new Map();
  try {
    const out = execSync('git log --format=@%cI --name-only', { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    let current: Date | null = null;
    for (const line of out.split('\n')) {
      if (line.startsWith('@')) current = new Date(line.slice(1));
      else if (line && current && !gitDates.has(line)) gitDates.set(line, current); // newest commit comes first
    }
  } catch {
    /* no git (e.g. building from a zip): fall back to the build date */
  }
  return gitDates;
}

/** Newest commit date among files whose path starts with any of the given prefixes. */
export function lastChanged(...prefixes: string[]): Date {
  const map = loadGitDates();
  let best: Date | undefined;
  for (const [file, date] of map) {
    if (prefixes.some((p) => file === p || file.startsWith(p.endsWith('/') ? p : `${p}/`)))
      if (!best || date > best) best = date;
  }
  return best ?? new Date();
}
