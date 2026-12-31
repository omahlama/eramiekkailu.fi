// Site-wide settings that are not content.

export const site = {
  /** Default Open Graph image is set in BaseLayout. */
  analytics: {
    /** Plausible domain, e.g. "eramiekkailu.fi". Empty = disabled. */
    plausibleDomain: '',
    /** GA4 measurement id, e.g. "G-XXXXXXX". Empty = disabled. */
    ga4: '',
    /**
     * Cloudflare Web Analytics site token (public). Cookie-free, so no consent
     * banner is needed. Site "eramiekkailu.fi" in the dashboard (Analytics &
     * Logs > Web Analytics), set to manual snippet installation so the beacon
     * is not injected twice. Empty = disabled.
     */
    cloudflareWebAnalyticsToken: '61e5346232ed4c0eb02eec6736963da3',
  },
  forms: {
    /** Endpoint that receives both forms (src/pages/api/forms.ts). */
    endpoint: '/api/forms/',
    /**
     * Inbox that receives the form e-mails. Must be a verified destination
     * address in Cloudflare Email Service, and the same address as in
     * src/content/club.yaml and cloudflare.config.ts (a test checks they match).
     */
    recipient: 'tapera.miekkailujaosto@gmail.com',
    /** Sender address of the form e-mails; any address on the site's domain. */
    sender: 'lomake@eramiekkailu.fi',
    /**
     * Cloudflare Turnstile site key (public) of the widget "eramiekkailu.fi
     * forms" (domains eramiekkailu.fi, localhost, 127.0.0.1). Its secret is the
     * TURNSTILE_SECRET_KEY Worker secret and, locally, in .dev.vars.
     */
    turnstileSiteKey: '0x4AAAAAAHJfUp5rHlH3KRKS',
  },
} as const;
