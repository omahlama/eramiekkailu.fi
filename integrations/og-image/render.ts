// The social share card (og:image): one 1200×630 JPEG per language, drawn with
// Satori (layout to SVG), resvg (SVG to PNG) and Sharp (PNG to a JPEG small
// enough for link previews). Rendered by the integration in
// ./index.ts at build time, so it runs in Node, not on the Worker.
//
// The card has no season dates on purpose: link previews are cached for weeks.
import { readFile } from 'node:fs/promises';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import sharp from 'sharp';
import type { Lang } from '../../src/i18n/routes';
import { OG_HEIGHT, OG_WIDTH, ogTexts } from '../../src/lib/og-image';

const NAVY = '#22214c';
const GOLD = '#ceb144';
const MUTED = '#dedce3';

// Paths relative to the project root.
const ASSETS = {
  // 1440×1198. Placed so both fencers sit right of the text column.
  photo: 'src/assets/images/hero/kisa-tempo-5.jpg',
  // White-on-transparent version of the fencer mark, made from
  // logo_miekkailu_merkki.png with scripts/og/invert-logo.mjs. 372×154.
  logo: 'src/assets/images/logos/logo_miekkailu_merkki_inverse.png',
  // Static instances of the site's variable Archivo and Figtree (Satori reads
  // neither WOFF2 nor variable fonts); made with scripts/og/instance-fonts.py.
  fonts: 'integrations/og-image/fonts',
};

type Node = { type: string; props: Record<string, unknown> };
type Style = Record<string, string | number>;
const div = (style: Style, ...children: (Node | string)[]): Node => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});
const img = (src: string, style: Style): Node => ({ type: 'img', props: { src, style } });

async function loadAssets(root: URL) {
  const file = (p: string) => readFile(new URL(p, root));
  const font = (name: string) => file(`${ASSETS.fonts}/${name}.ttf`);
  const dataUri = async (p: string, type: string) => `data:${type};base64,${(await file(p)).toString('base64')}`;
  return {
    photo: await dataUri(ASSETS.photo, 'image/jpeg'),
    logo: await dataUri(ASSETS.logo, 'image/png'),
    fonts: [
      // Heading: the h1 setting on the site (weight 800, width 72%).
      { name: 'Archivo Hero', data: await font('archivo-800-72'), weight: 800 as const },
      // Eyebrow: weight 700, width 90%.
      { name: 'Archivo Eyebrow', data: await font('archivo-700-90'), weight: 700 as const },
      { name: 'Figtree', data: await font('figtree-500'), weight: 500 as const },
      { name: 'Figtree', data: await font('figtree-700'), weight: 700 as const },
    ],
  };
}

function card(lang: Lang, assets: Awaited<ReturnType<typeof loadAssets>>): Node {
  const t = ogTexts[lang];
  const full = { position: 'absolute', left: 0, top: 0, width: OG_WIDTH, height: OG_HEIGHT };
  return div(
    { ...full, position: 'relative', background: NAVY },
    img(assets.photo, { position: 'absolute', left: 446, top: 0, width: 764, height: 636 }),
    // Solid navy under the text (past the photo's left edge), fading into the photo.
    div({
      ...full,
      backgroundImage: `linear-gradient(90deg, ${NAVY} 0%, ${NAVY} 38.5%, rgba(34,33,76,0.7) 47%, rgba(34,33,76,0) 62%)`,
    }),
    div(
      { position: 'absolute', left: 64, top: 56, bottom: 56, width: 700, flexDirection: 'column', justifyContent: 'space-between' },
      img(assets.logo, { width: 186, height: 77 }),
      div(
        { flexDirection: 'column', gap: 18 },
        div({ fontFamily: 'Archivo Eyebrow', fontSize: 24, letterSpacing: '0.12em', textTransform: 'uppercase', color: GOLD }, t.eyebrow),
        div(
          { flexDirection: 'column', fontFamily: 'Archivo Hero', fontSize: 96, lineHeight: 0.95, textTransform: 'uppercase', color: '#fff' },
          ...t.heading.map((line) => div({}, line)),
        ),
        div({ fontFamily: 'Figtree', fontSize: 28, color: MUTED }, t.lead),
      ),
      div(
        { flexDirection: 'column', gap: 10, fontFamily: 'Figtree', fontWeight: 700, fontSize: 25, color: '#fff' },
        ...t.facts.map((fact) =>
          div({ alignItems: 'center', gap: 12 }, div({ width: 11, height: 11, borderRadius: 6, background: GOLD }), fact),
        ),
      ),
    ),
  );
}

/** Renders the cards for the given languages. `root` is the project root. */
export async function renderOgImages<L extends Lang>(root: URL, langs: readonly L[]): Promise<Record<L, Buffer>> {
  const assets = await loadAssets(root);
  const out = {} as Record<L, Buffer>;
  for (const lang of langs) {
    const svg = await satori(card(lang, assets), { width: OG_WIDTH, height: OG_HEIGHT, fonts: assets.fonts });
    const png = new Resvg(svg, { fitTo: { mode: 'width', value: OG_WIDTH } }).render().asPng();
    out[lang] = await sharp(png).jpeg({ quality: 85, mozjpeg: true }).toBuffer();
  }
  return out;
}
