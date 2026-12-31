import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Insights (blog). One Markdown file per article in src/content/insights/.
 * The filename is the URL: my-article.md -> /my-article/  (matches the old WordPress URLs).
 */
const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    cover: z
      .object({ src: z.string(), width: z.number(), height: z.number(), alt: z.string() })
      .optional(),
    migratedFrom: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { insights };
