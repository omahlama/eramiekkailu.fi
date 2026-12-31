import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { OG_HEIGHT, OG_WIDTH } from '../src/lib/og-image';
import { renderOgImages } from '../integrations/og-image/render';

const root = new URL('../', import.meta.url);

describe('renderOgImages', () => {
  it('renders a small 1200×630 JPEG per language', async () => {
    const images = await renderOgImages(root, ['fi', 'en']);
    for (const jpg of Object.values(images)) {
      const meta = await sharp(jpg).metadata();
      expect(meta).toMatchObject({ format: 'jpeg', width: OG_WIDTH, height: OG_HEIGHT });
      // WhatsApp and some others skip preview images much over 300 kB.
      expect(jpg.length).toBeLessThan(300_000);
    }
    expect(images.fi.equals(images.en)).toBe(false);
  });
});
