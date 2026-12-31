import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import ogImage from './integrations/og-image';

export default defineConfig({
  site: 'https://eramiekkailu.fi',
  trailingSlash: 'always',
  // Pages are prerendered; only src/pages/api/* runs on the Worker.
  output: 'static',
  // Images on prerendered pages are optimized with Sharp at build time.
  adapter: cloudflare({ imageService: 'compile' }),
  // Share cards (og:image) at /og/fi.jpg and /og/en.jpg.
  integrations: [ogImage()],
  i18n: {
    defaultLocale: 'fi',
    locales: ['fi', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  // No server-side sessions, so no KV namespace is needed.
  session: false,
  // Keep whitespace handling HTML-like so inline elements stay separated.
  compressHTML: true,
});
