# eramiekkailu.fi

Website of the fencing section of Tapanilan Erä. Built with [Astro](https://astro.build)
and hosted on Cloudflare Workers: every page is static HTML, and one small
Worker endpoint receives the two forms.

## Working on the site

```sh
npm install
npm run dev        # local dev server
npm run check      # type-check pages, components and content
npm test           # unit tests
npm run build      # production build
npm run preview    # serve the production build locally, including the form endpoint
```

Node version: see `.nvmrc`.

## Where things are

| What | Where |
|------|-------|
| Season dates, prices, groups, registration open/closed | `src/content/season.yaml` |
| Club contact details | `src/content/club.yaml` |
| Coaches, training times, hero photos | `src/content/coaches.yaml`, `schedule.yaml`, `hero.yaml` |
| Member guides (Markdown, one file per language) | `src/content/articles/fi/`, `src/content/articles/en/` |
| Texts shared by several pages (menu, footer, buttons) | `src/i18n/ui.ts` |
| Marketing pages: structure and their own texts | `src/page-templates/` |
| Page addresses in both languages | `src/i18n/routes.ts` and the thin route files in `src/pages/` |
| Shared building blocks | `src/components/`, `src/layouts/` |
| Styles | `src/styles/global.css` |
| Analytics token, form settings | `src/config.ts` |
| Instagram posts (generated) | `src/content/instagram/`, see [docs/instagram.md](docs/instagram.md) |
| Link preview image (og:image) | texts in `src/lib/og-image.ts`, layout in `integrations/og-image/` |

Content files are validated by the schemas in `src/content.config.ts`: a typo in
a field name or a missing English text fails `npm run check` and the build.

## Common changes

**New season.** Edit `src/content/season.yaml`: names, start dates, prices,
membership fee and the myClub embed address. The home page, course page, search
description and mobile sign-up bar all follow.

**Open or close registration.** Set `registrationOpen` in
`src/content/season.yaml`. While it is `false`, sign-up buttons become "notify
me", and the course page shows the interest form instead of the myClub form,
using the `nextCourse` texts. To preview the closed state, flip the flag on a
branch and look at its preview deployment.

**Edit a member guide.** Edit the Markdown file for each language under
`src/content/articles/`.

**Add a page.** Finnish is the default language at the root; English lives
under `/en/`. Every page exists in both:

1. Add the page and its two addresses to `src/i18n/routes.ts`.
2. For a guide: add `src/content/articles/fi/<key>.md` and `en/<key>.md`.
   For a marketing page: add a template to `src/page-templates/` with its `fi`
   and `en` texts (the `en` object is typed after `fi`, so a missing
   translation is a type error).
3. Add two route files under `src/pages/` at those addresses that render the
   template with `lang="fi"` and `lang="en"`.

The language switch and `hreflang` tags are derived from `routes.ts`.

**Change the link preview image.** Pages share one card per language
(`/og/fi.jpg`, `/og/en.jpg`), drawn at build time from the texts in
`src/lib/og-image.ts` and the photo, logo and layout in
`integrations/og-image/render.ts`. `npm run dev` serves it at the same address,
so open `/og/fi.jpg` to see a change. A page can use a photo instead through
`BaseLayout`'s `ogImage` prop. The card has no dates on purpose: Facebook and
WhatsApp cache previews for weeks. Its fonts and the white logo are generated
files; the scripts in `scripts/og/` remake them.

## Forms

The team-event request and the "notify me" form post to `/api/forms/`
(`src/pages/api/forms.ts`), which checks a honeypot field and a Cloudflare
Turnstile token and e-mails the submission to the club through a Cloudflare
`send_email` binding, with the visitor as Reply-To. Nothing is stored.

If sending fails, the form keeps what the visitor typed, shows an error and
gets a fresh Turnstile token so they can try again.

The endpoint accepts a Turnstile token only if it was issued for that form
(the widget's `data-action` is the form name) on the same hostname the request
came to.

Configuration:

- Turnstile widget "eramiekkailu.fi forms" (dashboard → Turnstile), registered
  for `eramiekkailu.fi`, `localhost`, `127.0.0.1` and the account's
  `olli-mahlamaki-cloudflare.workers.dev` (covers every preview URL). Its public
  site key is `forms.turnstileSiteKey` in `src/config.ts`.
- Its secret is the Worker secret `TURNSTILE_SECRET_KEY` (dashboard → Worker →
  Settings → Variables and Secrets) and, for `npm run dev` and `npm run
  preview`, the same line in `.dev.vars` (git-ignored, never commit it).
- Previews do not get the Worker's secrets. A preview gets the secret once with
  `cf previews deploy --secrets-file .dev.vars` (from that branch) and keeps it
  in later builds. Until then its form endpoint answers 503.
- Email Service sending is enabled for `eramiekkailu.fi`. On the Free plan the
  binding can only send to verified destination addresses, so `forms.recipient`
  (`src/config.ts`, also in `cloudflare.config.ts`) must be verified under
  Email Routing → Destination addresses. `forms.sender` is any address on the
  domain.

### Forms in local development

`npm run dev` runs the real endpoint: Turnstile works on `localhost`, and the
e-mail binding is remote (`dev: { remote: true }` in `cloudflare.config.ts`),
so a test submission sends a **real e-mail** to the club inbox. This needs
`.dev.vars` with `TURNSTILE_SECRET_KEY` and a signed-in `cf` CLI
(`npm install --global cf`, then `cf auth login`). Restart the dev server after
changing `.dev.vars` or `cloudflare.config.ts`.

To test without sending real e-mail, put Cloudflare's always-pass
[test secret](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
in `.dev.vars` and the matching test site key in `src/config.ts`
temporarily, and remove `remote: true`; the e-mail is then only simulated
locally.

## Deployment

Cloudflare builds and deploys from git: pushes to `main` go to production, and
other branches get preview deployments. The Worker (name, bindings) is described
in `cloudflare.config.ts`; `npm run deploy` (`cf deploy`) builds and deploys
from a local machine.

GitHub Actions runs the checks on pull requests (`.github/workflows/ci.yml`).
New Instagram posts are pushed to `main` by a daily job on a Mac, see
[docs/instagram.md](docs/instagram.md).

## Licence

All text and images are copyrighted by their creators and not free to use. All
code (HTML structure, CSS, JavaScript) is free to use under the MIT licence.
