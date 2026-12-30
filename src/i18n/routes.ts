export const languages = ['fi', 'en'] as const;
export type Lang = (typeof languages)[number];

export const otherLang = (lang: Lang): Lang => (lang === 'fi' ? 'en' : 'fi');

/**
 * Every page of the site and its address in both languages. A page exists in
 * a language only when it has a route file under src/pages/ at this path.
 */
export const routes = {
  home: { fi: '/', en: '/en/' },
  beginnerCourses: { fi: '/alkeiskurssit/', en: '/en/beginner-courses/' },
  teamEvents: { fi: '/yrityksille/', en: '/en/team-events/' },
  members: { fi: '/jasenille/', en: '/en/members/' },
  gymRules: { fi: '/salisaannot/', en: '/en/gym-rules/' },
  equipment: { fi: '/omat-varusteet/', en: '/en/equipment/' },
  competing: { fi: '/kilpaileminen/', en: '/en/competing/' },
  fencerOfTheSeason: { fi: '/kauden-miekkailijat/', en: '/en/fencer-of-the-season/' },
} as const satisfies Record<string, Record<Lang, string>>;

export type PageKey = keyof typeof routes;

export const path = (page: PageKey, lang: Lang): string => routes[page][lang];

/** In-page anchors that are part of public URLs. */
export const anchors = {
  register: 'ilmoittaudu',
  quote: 'tarjous',
  coaches: { fi: 'valmentajat', en: 'coaches' },
} as const;

export const registerPath = (lang: Lang) => `${path('beginnerCourses', lang)}#${anchors.register}`;
export const coachesPath = (lang: Lang) => `${path('home', lang)}#${anchors.coaches[lang]}`;

/** Top-level navigation section a page belongs to (for aria-current). */
export type NavSection = 'home' | 'beginnerCourses' | 'teamEvents' | 'members';
