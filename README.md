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
| Analytics ids, form settings | `src/config.ts` |
| Instagram posts (generated) | `src/content/instagram/`, see [docs/instagram.md](docs/instagram.md) |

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

## Forms

The team-event request and the "notify me" form post to `/api/forms/`
(`src/pages/api/forms.ts`), which checks a honeypot field and a Cloudflare
Turnstile token and e-mails the submission to the club through a Cloudflare
`send_email` binding, with the visitor as Reply-To. Nothing is stored.

If the endpoint is not configured or fails, the form opens a pre-filled e-mail
in the visitor's mail app instead, so a message is never lost.

Configuration:

- `src/config.ts` → `forms.turnstileSiteKey`: the public Turnstile site key.
  While it is empty, the forms always use the e-mail fallback.
- Secret `TURNSTILE_SECRET_KEY` on the Worker (dashboard → Worker → Settings →
  Variables and Secrets). For `npm run preview` put it in `.dev.vars`.
  Cloudflare's [test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
  work locally.
- `src/config.ts` → `forms.recipient` must be a verified destination address in
  Cloudflare Email Service, and `forms.sender` an address on the site's domain.

## Deployment

Cloudflare builds and deploys from git: pushes to `main` go to production, and
other branches get preview deployments. The Worker (name, bindings) is described
in `cloudflare.config.ts`; `npm run deploy` (`cf deploy`) builds and deploys
from a local machine.

GitHub Actions runs the checks on pull requests (`.github/workflows/ci.yml`)
and the daily Instagram sync (`.github/workflows/instagram-sync.yml`).

## Licence

All text and images are copyrighted by their creators and not free to use. All
code (HTML structure, CSS, JavaScript) is free to use under the MIT licence.
