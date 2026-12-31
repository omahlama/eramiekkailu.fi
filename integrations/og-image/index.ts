// Astro integration that renders the share cards (see ./render.ts). Runs in
// Node: the build writes them next to the static assets, the dev server renders
// them on request. A prerendered endpoint would not work, because endpoints are
// bundled for the Worker and resvg is a native module.
import { mkdir, writeFile } from 'node:fs/promises';
import type { AstroIntegration } from 'astro';
import { languages } from '../../src/i18n/routes';
import { ogImagePath } from '../../src/lib/og-image';
import { renderOgImages } from './render';

export default function ogImage(): AstroIntegration {
  let root: URL;
  return {
    name: 'og-image',
    hooks: {
      'astro:config:setup': ({ config }) => {
        root = config.root;
      },
      'astro:server:setup': ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          const lang = languages.find((l) => req.url === ogImagePath(l));
          if (!lang) return next();
          try {
            const { [lang]: jpg } = await renderOgImages(root, [lang]);
            res.setHeader('content-type', 'image/jpeg');
            res.setHeader('cache-control', 'no-store');
            res.end(jpg);
          } catch (error) {
            next(error);
          }
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        const images = await renderOgImages(root, languages);
        for (const lang of languages) {
          const file = new URL(`.${ogImagePath(lang)}`, dir);
          await mkdir(new URL('.', file), { recursive: true });
          await writeFile(file, images[lang]);
          logger.info(`wrote ${ogImagePath(lang)}`);
        }
      },
    },
  };
}
