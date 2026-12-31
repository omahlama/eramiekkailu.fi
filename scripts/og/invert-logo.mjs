// Makes the light version of the fencer mark for dark backgrounds (the share
// card): navy becomes white, gold stays gold, the white paper becomes
// transparent, so the fencer silhouette shows the dark background through it.
//
//   node scripts/og/invert-logo.mjs \
//     src/assets/images/logos/logo_miekkailu_merkki.png \
//     src/assets/images/logos/logo_miekkailu_merkki_inverse.png
import sharp from 'sharp';

const [src, out] = process.argv.slice(2);
const NAVY_R = 0x22;
const GOLD = [0xce, 0xb1, 0x44];

const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const pixels = info.width * info.height;
const rgba = Buffer.alloc(pixels * 4);
for (let i = 0; i < pixels; i++) {
  const [r, g, b] = data.subarray(i * 3, i * 3 + 3);
  const gold = (r + g) / 2 - b > 40;
  // How much ink covers the white paper (anti-aliased edges are partial).
  const ink = gold ? (255 - b) / (255 - GOLD[2]) : (255 - r) / (255 - NAVY_R);
  const [R, G, B] = gold ? GOLD : [255, 255, 255];
  rgba.set([R, G, B, Math.round(Math.min(1, ink) * 255)], i * 4);
}
await sharp(rgba, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(out);
console.log(`wrote ${out}`);
