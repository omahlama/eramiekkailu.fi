# Instagram posts on the site

The site shows the club's Instagram posts without a third-party widget. A daily
job on a Mac (`scripts/instagram/mac/run.sh`):

1. updates an [Instaloader](https://instaloader.github.io) archive of
   @tapanilanerafencing, downloading only posts it does not have yet
2. imports the archive with `scripts/instagram/import.mjs`, which saves images
   to `src/assets/images/instagram/` and post data to
   `src/content/instagram/posts.json` (generated; do not edit by hand)
3. commits and pushes to `main` if something changed, which triggers a deploy.

It runs on a Mac because Instagram often blocks anonymous requests from cloud
servers such as GitHub Actions and Cloudflare Workers.

The import takes the 24 newest posts and, when needed, older beginner-course and
team-event posts (at most 3 years old).

## Topics route posts to pages

A post gets a topic tag when its caption has the hashtag or one of the keywords
(`scripts/instagram/common.mjs`):

| Topic tag     | Keywords (Finnish captions)          | Shown on                         |
|---------------|--------------------------------------|----------------------------------|
| `eraalkeet`   | alkeis-, avoimet ovet, aloittelija   | Beginner courses                 |
| `erayritys`   | polttarit, yritys, työporukka, tyky  | Team events                      |
| `eratreenit`  | treenit, harjoitukset                | Team events (second priority)    |
| `erakisat`    | kisa, kilpailu, mitali               | (not used yet)                   |
| (any)         |                                      | Home page, newest first          |

If there are too few matching posts, the page fills the grid with the newest
posts. A hashtag (e.g. `#erayritys`) routes a post to a page even without a
keyword. The selection logic is `selectPosts` in `src/lib/instagram.ts`.

## Hiding a post

Add the post's id (the last part of `instagram.com/p/<id>/`) to
`src/content/instagram/hidden.yaml`. It stays hidden when posts are fetched again.
A post deleted on Instagram stays in the archive, so hide it the same way.

## The daily job

Install it from a checkout of this repository, once the scripts are on `main`:

```sh
brew install instaloader xz
scripts/instagram/mac/install.sh [archive-directory]
```

The archive directory is the one Instaloader is run in, by default
`~/code/personal/instagram-pictures`. It must already contain a
`tapanilanerafencing` directory; create it with `instaloader tapanilanerafencing`.

The job runs daily at 9:00, or when the Mac next wakes up. If the Mac was
switched off, the next run catches up. It works in its own clone in
`~/Library/Application Support/eramiekkailu-instagram/`, which is reset on every
run, and pushes with your SSH key.

```sh
launchctl kickstart gui/$UID/fi.eramiekkailu.instagram   # run now
tail -50 ~/Library/Logs/eramiekkailu-instagram.log       # see what happened
scripts/instagram/mac/install.sh --uninstall             # remove (keeps the archive)
```

Run `install.sh` again if `node` moves, e.g. after removing an nvm version.

## When it fails

A failed run shows a macOS notification. The site keeps its current posts. Check
the log:

- **Instaloader errors:** Instagram has probably changed something or is limiting
  requests. Run `brew upgrade instaloader`, then try again later.
- **Git errors:** check that `git push` works with your SSH key.

To import without the job, run
`npm run instagram:import -- ~/code/personal/instagram-pictures/tapanilanerafencing`
and commit the result.

## The official API

Anonymous downloading is unofficial and can stop working. Meta's official API is
sturdier but requires @tapanilanerafencing to be a professional account. If it
becomes one, an earlier API version of the import is in git history
(`scripts/instagram/sync.mjs`, removed in January 2027).
