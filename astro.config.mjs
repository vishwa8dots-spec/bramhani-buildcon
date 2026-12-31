// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// SITE_URL decides canonical URLs, the sitemap and structured data.
// Final domain:      SITE_URL=https://brahmanibuildcon.com (default)
// Temporary domain:  set SITE_URL to the temporary address AND PUBLIC_ALLOW_INDEXING=false
const SITE_URL = process.env.SITE_URL || 'https://brahmanibuildcon.com';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [
    react(),
    sitemap({ filter: (page) => !/\/404\/?$/.test(page) }),
  ],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  vite: {
    build: { assetsInlineLimit: 2048, chunkSizeWarningLimit: 600 },
    // Pre-bundle the libraries that are loaded on demand, so the dev server never serves
    // a stale copy ("Outdated Optimize Dep") and the 3D / Lottie sections always start.
    optimizeDeps: {
      include: ['three', 'gsap', 'gsap/ScrollTrigger', 'lottie-web/build/player/lottie_light'],
    },
  },
});
