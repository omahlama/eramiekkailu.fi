#!/usr/bin/env node
// Hakee seuran Instagram-julkaisut virallisen Instagram API:n (Instagram Login)
// kautta ja kirjoittaa ne tiedostoon _data/instagram.yml. Kuvat tallennetaan
// hakemistoon img/insta/, koska Instagramin kuvaosoitteet vanhenevat.
//
//   IG_ACCESS_TOKEN=... node scripts/instagram-sync.mjs
//   IG_ACCESS_TOKEN=... node scripts/instagram-sync.mjs --refresh-token
//
// Asennus ja hashtag-käytäntö: docs/instagram.md
// Ei npm-riippuvuuksia (Node 20+). Jos ImageMagick löytyy, kuvat pienennetään.

import { mkdir, readdir, rm, writeFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { altFrom, tagsFor, toYaml } from "./instagram-common.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "_data", "instagram.yml");
const IMG_DIR = path.join(ROOT, "img", "insta");
const API = "https://graph.instagram.com";
const API_VERSION = "v21.0";
const LIMIT = Number(process.env.IG_LIMIT || 24);

const token = process.env.IG_ACCESS_TOKEN;
if (!token) fail("IG_ACCESS_TOKEN puuttuu.");

if (process.argv.includes("--refresh-token")) {
  // Pitkäikäinen token on voimassa 60 päivää ja sen voi uusia, kun se on yli vuorokauden vanha.
  const res = await getJson(`${API}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`);
  process.stdout.write(res.access_token);
  process.exit(0);
}

const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
const media = await getJson(`${API}/${API_VERSION}/me/media?fields=${fields}&limit=${LIMIT}&access_token=${encodeURIComponent(token)}`);
if (!Array.isArray(media.data)) fail("Odottamaton vastaus: data puuttuu.");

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
    if (!res.ok) { console.warn(`Kuvan lataus epäonnistui (${res.status}): ${m.permalink}`); continue; }
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    if (hasMagick) {
      try { execFileSync(hasMagick, [dest, "-resize", "800x800>", "-quality", "78", dest]); }
      catch { console.warn(`Pienennys epäonnistui: ${file}`); }
    }
  }
  const caption = (m.caption || "").trim();
  posts.push({
    id: m.id,
    permalink: m.permalink,
    image: `/img/insta/${file}`,
    alt: altFrom(caption),
    caption,
    timestamp: m.timestamp,
    type: m.media_type,
    tags: tagsFor(caption),
  });
}

// Poista kuvat, joihin ei enää viitata
const keep = new Set(posts.map((p) => path.basename(p.image)));
for (const f of await readdir(IMG_DIR)) if (!keep.has(f)) await rm(path.join(IMG_DIR, f));

await writeFile(DATA_FILE, toYaml(posts, { generator: "scripts/instagram-sync.mjs", source: "instagram" }));
console.log(`Tallennettu ${posts.length} julkaisua tiedostoon _data/instagram.yml`);

// ---------------------------------------------------------------------------

async function getJson(url) {
  const res = await fetch(url);
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.error) fail(`Instagram API -virhe ${res.status}: ${body.error?.message || "tuntematon"}`);
  return body;
}

async function exists(p) { try { await access(p); return true; } catch { return false; } }

function which(cmd) {
  try { execFileSync("which", [cmd], { stdio: "ignore" }); return cmd; } catch { return null; }
}

function fail(msg) { console.error(msg); process.exit(1); }
