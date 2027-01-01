import type { APIRoute } from 'astro';
import { lastChanged, urlset, xmlResponse } from '../lib/sitemap';

/** Main pages. Paginated blog lists (/blogs/2/ …) and the 404 page are left out on purpose. */
const SHARED = ['src/layouts', 'src/components/layout', 'src/data/site.ts'];
export const PAGES: { path: string; sources: string[] }[] = [
  { path: '/', sources: ['src/pages/index.astro', 'src/components/home', 'src/data/projects.ts', 'src/data/services.ts', 'src/data/clients.ts'] },
  { path: '/about-us/', sources: ['src/pages/about-us.astro', 'src/data/journey.ts'] },
  { path: '/services/', sources: ['src/pages/services.astro', 'src/data/services.ts'] },
  { path: '/projects/', sources: ['src/pages/projects/index.astro', 'src/data/projects.ts'] },
  { path: '/residential-projects/', sources: ['src/pages/residential-projects.astro', 'src/data/projects.ts'] },
  { path: '/commercial-projects/', sources: ['src/pages/commercial-projects.astro', 'src/data/projects.ts'] },
  { path: '/hostel-pg-house/', sources: ['src/pages/hostel-pg-house.astro', 'src/data/projects.ts'] },
  { path: '/government-projects/', sources: ['src/pages/government-projects.astro', 'src/data/projects.ts'] },
  { path: '/leadership/', sources: ['src/pages/leadership.astro', 'src/data/leadership.ts', 'public/media/leadership'] },
  { path: '/blogs/', sources: ['src/pages/blogs', 'src/content/insights'] },
  { path: '/contact-us/', sources: ['src/pages/contact-us.astro', 'src/components/forms'] },
  { path: '/privacy/', sources: ['src/pages/privacy.astro'] },
];

export const GET: APIRoute = ({ site }) =>
  xmlResponse(
    urlset(
      PAGES.map((p) => ({
        loc: new URL(p.path, site).href,
        lastmod: lastChanged(...p.sources, ...SHARED),
      })),
    ),
  );
