import type { APIRoute } from 'astro';
import { buildIndex } from './sitemap-index.xml';
import { xmlResponse } from '../lib/sitemap';

/** /sitemap.xml: the same index as /sitemap-index.xml, for tools that only check this address. */
export const GET: APIRoute = async ({ site }) => xmlResponse(await buildIndex(site!));
