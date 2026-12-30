#!/usr/bin/env node
// Fetches the club's Instagram posts through the official Instagram API
// (Instagram Login) and writes them to src/content/instagram/posts.json.
// Images are saved to src/assets/images/instagram/ because Instagram image
// URLs expire.
//
//   IG_ACCESS_TOKEN=... node scripts/instagram/sync.mjs
//   IG_ACCESS_TOKEN=... node scripts/instagram/sync.mjs --refresh-token
//
// Setup and the hashtag convention: docs/instagram.md
// No npm dependencies. If ImageMagick is available, images are downscaled.

import { mkdir, readdir, rm, writeFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { IMG_DIR, altFrom, imageRef, tagsFor, writePosts } from "./common.mjs";

const API = "https://graph.instagram.com";
const API_VERSION = "v21.0";
const LIMIT = Number(process.env.IG_LIMIT || 24);

const token = process.env.IG_ACCESS_TOKEN;
if (!token) fail("IG_ACCESS_TOKEN is missing.");

if (process.argv.includes("--refresh-token")) {
  // A long-lived token is valid for 60 days and can be refreshed once it is over a day old.
  const res = await getJson(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
  process.stdout.write(res.access_token);
  process.exit(0);
}

const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
const media = await getJson(`${API}/${API_VERSION}/me/media?fields=${fields}&limit=${LIMIT}&access_token=${encodeURIComponent(token)}`);
if (!Array.isArray(media.data)) fail("Unexpected response: data is missing.");

await mkdir(IMG_DIR, { recursive: true });
const hasMagick = which("magick") || which("convert");

const posts = [];
for (const m of media.data) {
  const src = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
  if (!src) continue;
  const file = `${m.id}.jpg`;
  const dest = path.join(IMG_DIR, file);
  if (!(await exists(dest))) {
    const res = await fetch(src);
    if (!res.ok) { console.warn(`Image download failed (${res.status}): ${m.permalink}`); continue; }
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    if (hasMagick) {
      try { execFileSync(hasMagick, [dest, "-resize", "800x800>", "-quality", "78", dest]); }
      catch { console.warn(`Downscaling failed: ${file}`); }
    }
  }
  const caption = (m.caption || "").trim();
  posts.push({
    id: m.id,
    permalink: m.permalink,
    image: imageRef(file),
    alt: altFrom(caption),
    caption,
    timestamp: m.timestamp,
    type: m.media_type,
    tags: tagsFor(caption),
  });
}

// Remove images that are no longer referenced
const keep = new Set(posts.map((p) => path.basename(p.image)));
for (const f of await readdir(IMG_DIR)) if (!keep.has(f)) await rm(path.join(IMG_DIR, f));

await writePosts(posts);
console.log(`Saved ${posts.length} posts to src/content/instagram/posts.json`);

// ---------------------------------------------------------------------------

async function getJson(url) {
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) fail(`Instagram API error ${res.status}: ${body.error?.message || "unknown"}`);
  return body;
}

async function exists(p) { try { await access(p); return true; } catch { return false; } }

function which(cmd) {
  try { execFileSync("which", [cmd], { stdio: "ignore" }); return cmd; } catch { return null; }
}

function fail(msg) { console.error(msg); process.exit(1); }
