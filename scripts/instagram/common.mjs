// Shared by sync.mjs (Instagram API) and import.mjs (Instaloader export).

import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
/** Generated list of posts, read by the site as a content collection. */
export const DATA_FILE = path.join(ROOT, "src/content/instagram/posts.json");
/** Post images are stored in the repo because Instagram image URLs expire. */
export const IMG_DIR = path.join(ROOT, "src/assets/images/instagram");
/** Path from DATA_FILE to an image, as stored in the `image` field. */
export const imageRef = (file) => `../../assets/images/instagram/${file}`;

// Topic tags that pages use to pick their posts. A post gets a tag when its
// caption has the hashtag (#eraalkeet) or one of the keywords. If a page does
// not find enough matching posts, it fills the grid with the newest ones.
export const TOPICS = {
  eraalkeet: /alkeis|avoimet ovet|aloittelij|kokeilemaan|kokeilemassa|beginner/i,
  erayritys: /polttar|yritys|työporuk|virkistyspäiv|tyky|kaveriporuk|team ?building/i,
  erakisat: /kisa|kilpailu|mitali|🥇|turnaus|cup\b/i,
  eratreenit: /treen|harjoitel|harjoituks|training/i,
};

export function tagsFor(caption) {
  const tags = new Set((caption.match(/#[\p{L}\p{N}_]+/gu) || []).map((t) => t.slice(1).toLowerCase()));
  for (const [tag, re] of Object.entries(TOPICS)) if (re.test(caption)) tags.add(tag);
  return [...tags];
}

export function altFrom(caption) {
  const text = caption.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/@[\w.]+/g, "").replace(/\s+/g, " ").trim();
  return text ? `Instagram: ${text.slice(0, 110)}${text.length > 110 ? "…" : ""}` : "Instagram-julkaisu";
}

/** Writes the generated post list. Do not edit that file by hand. */
export async function writePosts(posts) {
  await writeFile(DATA_FILE, JSON.stringify(posts, null, 2) + "\n");
}
