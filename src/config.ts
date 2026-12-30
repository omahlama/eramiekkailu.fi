// Site-wide settings that are not content.

export const site = {
  /** Default Open Graph image is set in BaseLayout. */
  analytics: {
    /** Plausible domain, e.g. "eramiekkailu.fi". Empty = disabled. */
    plausibleDomain: '',
    /** GA4 measurement id, e.g. "G-XXXXXXX". Empty = disabled. */
    ga4: '',
    /** Facebook pixel id. Empty = disabled. */
    facebookPixel: '1819297051630934',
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
     * Cloudflare Turnstile site key (public). While empty, the forms skip the
     * endpoint and open a pre-filled e-mail instead.
     */
    turnstileSiteKey: '',
  },
} as const;
