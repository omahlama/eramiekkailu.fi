import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from '@astrojs/cloudflare/entrypoints/server' with { type: 'cf-worker' };

import { site } from './src/config.ts';

export default defineConfig({
  worker: {
    name: 'eramiekkailu-fi',
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['global_fetch_strictly_public'],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      // Sends the form e-mails; can only deliver to the club inbox.
      EMAIL: bindings.sendEmail({ destinationAddress: site.forms.recipient }),
      // Turnstile secret key for the form endpoint. The value is set outside
      // this file: in the Cloudflare dashboard (Worker > Settings > Variables
      // and Secrets) and, for local dev and preview, in .dev.vars.
      TURNSTILE_SECRET_KEY: bindings.secret(),
    },
    observability: {
      enabled: true,
    },
  },
});
