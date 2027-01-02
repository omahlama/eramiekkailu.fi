#!/usr/bin/env node
// Imports posts from an Instaloader export directory into
// src/content/instagram/posts.json and the images into
// src/assets/images/instagram/. Run daily by mac/run.sh, see docs/instagram.md.
//
//   node scripts/instagram/import.mjs <directory> [--limit 24]
//
// Takes the newest posts and, when needed, older beginner-course and
// team-event posts so that those pages have photos of their own.
// Requires the xz command. Images are downscaled with ImageMagick or macOS sips.

import { access, mkdir, readdir, rm, readFile, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { IMG_DIR, altFrom, imageRef, tagsFor, writePosts } from "./common.mjs";

const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--limit");
const LIMIT = Number(args[args.indexOf("--limit") + 1]) || 24;
const PER_TOPIC = 4; // at least this many posts per topic page, if the archive has them
const TOPIC_MAX_AGE_YEARS = 3;

if (!dir) fail("Usage: node scripts/instagram/import.mjs <instaloader-directory> [--limit 24]");

const files = await readdir(dir);
const metas = files.filter((f) => /_UTC\.json\.xz$/.test(f)).sort().reverse();

const all = [];
for (const meta of metas) {
  const base = meta.replace(/\.json\.xz$/, "");
  let node;
  try { node = JSON.parse(execFileSync("xz", ["-dc", path.join(dir, meta)], { maxBuffer: 64 << 20 })).node; }
  catch { console.warn(`Skipping, could not read metadata: ${meta}`); continue; }
  const imageFile = [`${base}.jpg`, `${base}_1.jpg`, `${base}.webp`, `${base}_1.webp`].find((f) => files.includes(f));
  if (!imageFile) continue;
  let caption = "";
  if (files.includes(`${base}.txt`)) caption = (await readFile(path.join(dir, `${base}.txt`), "utf8")).trim();
  const shortcode = node.shortcode || node.code;
  all.push({
    id: shortcode,
    permalink: `https://www.instagram.com/p/${shortcode}/`,
    source: path.join(dir, imageFile),
    image: imageRef(`${shortcode}.jpg`),
    alt: altFrom(caption),
    caption,
    timestamp: new Date((node.taken_at_timestamp || node.taken_at) * 1000).toISOString().replace(/\.000Z$/, "Z"),
    type: { GraphSidecar: "CAROUSEL_ALBUM", GraphVideo: "VIDEO" }[node.__typename] || "IMAGE",
    tags: tagsFor(caption),
  });
}
if (!all.length) fail(`No posts found in ${dir}.`);

// The newest posts + older topic posts if the newest have fewer than PER_TOPIC
const chosen = all.slice(0, LIMIT);
const cutoff = new Date(Date.now() - TOPIC_MAX_AGE_YEARS * 365 * 864e5).toISOString();
for (const topic of ["eraalkeet", "erayritys"]) {
  let have = chosen.filter((p) => p.tags.includes(topic)).length;
  for (const p of all.slice(LIMIT)) {
    if (have >= PER_TOPIC || p.timestamp < cutoff) break;
    if (p.tags.includes(topic) && !chosen.includes(p)) { chosen.push(p); have++; }
  }
}

await mkdir(IMG_DIR, { recursive: true });
const resizer = which("magick") ? "magick" : which("convert") ? "convert" : which("sips") ? "sips" : null;
for (const p of chosen) {
  const dest = path.join(IMG_DIR, path.basename(p.image));
  // Encoding again could change the bytes and show up as a change every day.
  if (await exists(dest)) continue;
  if (resizer === "sips") {
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "72", "-Z", "800", p.source, "--out", dest], { stdio: "ignore" });
  } else if (resizer) {
    execFileSync(resizer, [p.source, "-resize", "800x800>", "-quality", "72", dest]);
  } else {
    await copyFile(p.source, dest);
  }
}

const keep = new Set(chosen.map((p) => path.basename(p.image)));
for (const f of await readdir(IMG_DIR)) if (!keep.has(f)) await rm(path.join(IMG_DIR, f));

const posts = chosen.map(({ source, ...p }) => p);
await writePosts(posts);
const count = (t) => posts.filter((p) => p.tags.includes(t)).length;
console.log(`Saved ${posts.length} posts (beginners ${count("eraalkeet")}, team events ${count("erayritys")}, training ${count("eratreenit")}).`);

async function exists(p) { try { await access(p); return true; } catch { return false; } }

function which(cmd) {
  try { execFileSync("which", [cmd], { stdio: "ignore" }); return true; } catch { return false; }
}
function fail(msg) { console.error(msg); process.exit(1); }
