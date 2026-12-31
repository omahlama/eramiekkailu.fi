# Instagram posts on the site

The site shows the club's Instagram posts without a third-party widget. A
GitHub Action (`.github/workflows/instagram-sync.yml`) fetches the posts once a
day from the official Instagram API, saves the images to
`src/assets/images/instagram/` and the post data to
`src/content/instagram/posts.json` (generated; do not edit by hand). The new
commit triggers a deploy.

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

## Importing from an Instaloader export

Without an API token, posts can be imported from a directory downloaded with
Instaloader:

```sh
node scripts/instagram/import.mjs ~/code/personal/instagram-pictures/tapanilanerafencing
```

The import takes the 24 newest posts and, when needed, older beginner-course and
team-event posts (at most 3 years old). Once the API sync runs, it replaces the
imported posts.

## One-time setup

Meta changes its developer portal often, so check the steps against the current
guide: <https://developers.facebook.com/docs/instagram-platform/instagram-api-with-instagram-login>.
The old Instagram Basic Display API was shut down in December 2024 and cannot be used.

1. Make @tapanilanerafencing a **professional account** (Business or Creator):
   Instagram app → Settings → Account type and tools.
2. Create an app at <https://developers.facebook.com/apps> (type Business) and
   add the **Instagram** product → *API setup with Instagram login*.
3. Add the club's Instagram account as a tester of the app (Roles → Instagram
   testers) and accept the invitation in Instagram. Reading your own posts does
   not require Meta's app review.
4. In the app settings, generate a **long-lived access token** for the account
   (permission `instagram_business_basic`).
5. In the GitHub repository settings (Settings → Secrets and variables → Actions) add:
   - `IG_ACCESS_TOKEN`: the token from the previous step
   - `GH_PAT`: a fine-grained personal access token for this repository with
     *Secrets: Read and write*. The Action uses it to refresh the Instagram
     token monthly so that it does not expire after 60 days.
6. On the Actions tab run **Instagram sync → Run workflow** and check that
   `src/content/instagram/posts.json` was updated.

## Running locally

```sh
IG_ACCESS_TOKEN=... npm run instagram:sync
npm run dev
```
