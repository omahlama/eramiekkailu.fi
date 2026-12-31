import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from '@astrojs/cloudflare/entrypoints/server' with { type: 'cf-worker' };

// Inbox that receives the form e-mails; the binding can send only there.
// Same address as forms.recipient in src/config.ts (a test checks they match).
// Do not import from src/ here: the dev server then fails to load that module.
const FORM_RECIPIENT = 'tapera.miekkailujaosto@gmail.com';

export default defineConfig(({ mode }) => ({
  worker: {
    name: 'eramiekkailu-fi',
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['global_fetch_strictly_public'],
    entrypoint,
    env: {
      ASSETS: bindings.assets(),
      // Sends the form e-mails; can only deliver to the club inbox.
      // In `npm run dev` this sends real e-mail through Cloudflare (a remote
      // binding), so you need to be signed in with `cf auth login`. Only in
      // dev: the build's prerender step would otherwise need Cloudflare
      // credentials too, which CI does not have.
      EMAIL: bindings.sendEmail({
        destinationAddress: FORM_RECIPIENT,
        dev: { remote: mode === 'development' },
      }),
      // Turnstile secret key for the form endpoint. The value is set outside
      // this file: in the Cloudflare dashboard (Worker > Settings > Variables
      // and Secrets) and, for local dev and preview, in .dev.vars.
      TURNSTILE_SECRET_KEY: bindings.secret(),
    },
    observability: {
      enabled: true,
    },
  },
}));
