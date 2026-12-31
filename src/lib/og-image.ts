// Texts and address of the share card. The card itself is drawn by
// integrations/og-image/ at build time; this module has no Node dependencies,
// so pages can import it.
import type { Lang } from '../i18n/routes';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/** Site path of the card for a language, e.g. /og/fi.jpg. */
export const ogImagePath = (lang: Lang) => `/og/${lang}.jpg`;

export const ogTexts = {
  fi: {
    eyebrow: 'Säilämiekkailun alkeiskurssit',
    heading: ['Miekkailijaksi', 'Tapanilassa'],
    lead: 'Lapsille, nuorille ja aikuisille Helsingissä',
    facts: ['Varusteet lainaksi', 'Aiempaa kokemusta ei tarvita'],
  },
  en: {
    eyebrow: 'Sabre beginner courses',
    heading: ['Fencing', 'in Tapanila'],
    lead: 'For children, young people and adults in Helsinki',
    facts: ['Equipment provided', 'No experience needed'],
  },
} satisfies Record<Lang, { eyebrow: string; heading: string[]; lead: string; facts: string[] }>;

/** Alt text for og:image:alt. */
export const ogAlt = (lang: Lang) => {
  const t = ogTexts[lang];
  return `${t.heading.join(' ')}. ${t.eyebrow}. ${t.lead}.`;
};
