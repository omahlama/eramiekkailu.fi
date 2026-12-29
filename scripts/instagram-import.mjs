#!/usr/bin/env node
// Tuo julkaisut Instaloaderin vientihakemistosta (esim. ~/instagram-pictures/
// tapanilanerafencing) tiedostoon _data/instagram.yml ja kuvat hakemistoon
// img/insta/. Vaihtoehto instagram-sync.mjs:lle, kun API-tunnusta ei vielä ole.
//
//   node scripts/instagram-import.mjs <hakemisto> [--limit 24]
//
// Mukaan tulevat uusimmat julkaisut sekä tarvittaessa vanhempia alkeiskurssi-
// ja yritysryhmäjulkaisuja, jotta niiden sivuilla on omia kuvia.
// Vaatii komennon xz. Kuvat pienennetään ImageMagickillä tai macOS:n sipsillä.

import { mkdir, readdir, rm, writeFile, readFile, copyFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { altFrom, tagsFor, toYaml } from "./instagram-common.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "_data", "instagram.yml");
const IMG_DIR = path.join(ROOT, "img", "insta");
const args = process.argv.slice(2);
const dir = args.find((a) => !a.startsWith("--") && args[args.indexOf(a) - 1] !== "--limit");
const LIMIT = Number(args[args.indexOf("--limit") + 1]) || 24;
const PER_TOPIC = 4; // ainakin näin monta julkaisua per aihesivu, jos arkistosta löytyy
const TOPIC_MAX_AGE_YEARS = 3;

if (!dir) fail("Käyttö: node scripts/instagram-import.mjs <instaloader-hakemisto> [--limit 24]");

const files = await readdir(dir);
const metas = files.filter((f) => /_UTC\.json\.xz$/.test(f)).sort().reverse();

const all = [];
for (const meta of metas) {
  const base = meta.replace(/\.json\.xz$/, "");
  let node;
  try { node = JSON.parse(execFileSync("xz", ["-dc", path.join(dir, meta)], { maxBuffer: 64 << 20 })).node; }
  catch { console.warn(`Ohitetaan, metatietoja ei voitu lukea: ${meta}`); continue; }
  const imageFile = [`${base}.jpg`, `${base}_1.jpg`, `${base}.webp`, `${base}_1.webp`].find((f) => files.includes(f));
  if (!imageFile) continue;
  let caption = "";
  if (files.includes(`${base}.txt`)) caption = (await readFile(path.join(dir, `${base}.txt`), "utf8")).trim();
  const shortcode = node.shortcode || node.code;
  all.push({
    id: shortcode,
    permalink: `https://www.instagram.com/p/${shortcode}/`,
    source: path.join(dir, imageFile),
    image: `/img/insta/${shortcode}.jpg`,
    alt: altFrom(caption),
    caption,
    timestamp: new Date((node.taken_at_timestamp || node.taken_at) * 1000).toISOString().replace(/\.000Z$/, "Z"),
    type: { GraphSidecar: "CAROUSEL_ALBUM", GraphVideo: "VIDEO" }[node.__typename] || "IMAGE",
    tags: tagsFor(caption),
  });
}
if (!all.length) fail(`Hakemistosta ${dir} ei löytynyt julkaisuja.`);

// Uusimmat + vanhempia aihejulkaisuja, jos uusimmissa niitä on alle PER_TOPIC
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
  const dest = path.join(ROOT, p.image);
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
await writeFile(DATA_FILE, toYaml(posts, { generator: "scripts/instagram-import.mjs", source: "instaloader" }));
const count = (t) => posts.filter((p) => p.tags.includes(t)).length;
console.log(`Tallennettu ${posts.length} julkaisua (alkeet ${count("eraalkeet")}, yritys ${count("erayritys")}, treenit ${count("eratreenit")}).`);

function which(cmd) {
  try { execFileSync("which", [cmd], { stdio: "ignore" }); return true; } catch { return false; }
}
function fail(msg) { console.error(msg); process.exit(1); }
