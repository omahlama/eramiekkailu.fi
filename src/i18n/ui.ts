import type { Lang } from './routes';

/**
 * Interface texts shared by several pages. Texts that belong to one page live
 * in that page's template under src/page-templates/.
 * `en` is typed after `fi`, so a missing translation is a type error.
 */
const fi = {
  siteName: 'Tapanilan Erä miekkailu',
  siteNameOg: 'Tapanilan Erä, miekkailujaosto',
  /** Default meta description; %START% is the first course start date. */
  description:
    'Haluatko miekkailijaksi? Miekkailun alkeiskurssit lapsille (7–9 v), nuorille (10–15 v) ja aikuisille (16+ v) alkavat Helsingin Tapanilassa %START%. Varusteet lainataan.',
  ogLocale: 'fi_FI',
  otherLanguage: 'In English',
  otherLanguageShort: 'EN',
  // Menu
  menu: 'Valikko',
  mainMenu: 'Päävalikko',
  fencingSection: 'Miekkailujaosto',
  copyright: '© Tapanilan Erä ry, miekkailujaosto',
  navBeginnerCourses: 'Alkeiskurssit',
  navTeamEvents: 'Yritys- ja kaveriryhmät',
  navCoaches: 'Valmentajat',
  navMembers: 'Jäsenille',
  ctaSignUp: 'Ilmoittaudu',
  ctaNextCourse: 'Seuraava kurssi',
  ctaQuote: 'Kysy tarjous',
  // Footer
  footerHeading: 'Tapanilan Erä · miekkailujaosto',
  footerMap: 'Näytä kartalla',
  footerClub: 'Miekkailujaosto on osa Tapanilan Erä ry:tä, joka on perustettu vuonna 1933.',
  footerContact: 'Yhteystiedot',
  footerStart: 'Aloita',
  footerMembers: 'Jäsenille',
  trainingTimes: 'Harjoitusajat',
  gymRules: 'Salisäännöt',
  equipment: 'Omat varusteet',
  competing: 'Kilpaileminen',
  fencerOfTheSeason: 'Kauden miekkailijat',
  // Mobile sign-up bar
  stickyCourses: 'alkeiskurssit',
  stickyStart: 'alkavat',
  stickyNextCourse: 'Seuraava kurssi',
  stickyNotify: 'Saat tiedon sähköpostiin',
  notifyMe: 'Ilmoita minulle',
  // Group cards and courses
  training: 'Harjoitukset',
  starts: 'Alkaa',
  price: 'Hinta',
  payment: 'Maksu',
  sportsVouchers: 'liikuntasetelit käyvät',
  readMore: 'Lue lisää',
  notifyNextCourse: 'Ilmoita seuraavasta kurssista',
  // Forms
  email: 'Sähköposti',
  emailPlaceholder: 'nimi@esimerkki.fi',
  whichGroup: 'Mikä ryhmä kiinnostaa?',
  emailUse: 'Käytämme osoitetta vain kurssitiedotteeseen.',
  interestThanks: 'Kiitos! Saat viestin, kun ilmoittautuminen aukeaa.',
  interestSubject: 'Ilmoita seuraavasta alkeiskurssista',
  formMailFallback: 'Sähköpostiohjelmasi avautui valmiin viestin kanssa. Lähetä viesti sieltä.',
  // Instagram
  instaVideo: 'Video',
  instaAlbum: 'Albumi',
  instaPost: 'Instagram-julkaisu',
  followOnInstagram: 'Seuraa Instagramissa',
  // Carousel
  carousel: 'karuselli',
  carouselLabel: 'Kuvia seuran treeneistä ja kilpailuista',
  photo: 'Kuva',
  pause: 'Pysäytä kuvien vaihtuminen',
  resume: 'Jatka kuvien vaihtumista',
  // Piste diagram
  centreLine: 'keskiviiva',
};

const en: typeof fi = {
  siteName: 'Tapanilan Erä fencing',
  siteNameOg: 'Tapanilan Erä fencing',
  description:
    'Want to learn to fence in Helsinki? Sabre beginner courses for children (7–9), young people (10–15) and adults (16+) start in Tapanila on %START%. Equipment provided.',
  ogLocale: 'en_GB',
  otherLanguage: 'Suomeksi',
  otherLanguageShort: 'FI',
  menu: 'Menu',
  mainMenu: 'Main menu',
  fencingSection: 'Fencing',
  copyright: '© Tapanilan Erä ry, fencing',
  navBeginnerCourses: 'Beginner courses',
  navTeamEvents: 'Team events',
  navCoaches: 'Coaches',
  navMembers: 'Members',
  ctaSignUp: 'Sign up',
  ctaNextCourse: 'Next course',
  ctaQuote: 'Request a date',
  footerHeading: 'Tapanilan Erä fencing',
  footerMap: 'Show on map',
  footerClub: 'The fencing section is part of Tapanilan Erä ry, a sports club founded in 1933.',
  footerContact: 'Contact',
  footerStart: 'Get started',
  footerMembers: 'For members',
  trainingTimes: 'Training times',
  gymRules: 'Gym rules',
  equipment: 'Your own equipment',
  competing: 'Competing',
  fencerOfTheSeason: 'Fencer of the season',
  stickyCourses: 'beginner courses',
  stickyStart: 'start',
  stickyNextCourse: 'Next course',
  stickyNotify: 'Get an email when it opens',
  notifyMe: 'Notify me',
  training: 'Training',
  starts: 'Starts',
  price: 'Price',
  payment: 'Payment',
  sportsVouchers: 'sports vouchers accepted',
  readMore: 'Read more',
  notifyNextCourse: 'Notify me about the next course',
  email: 'Email',
  emailPlaceholder: 'name@example.com',
  whichGroup: 'Which group are you interested in?',
  emailUse: 'We only use your address to tell you about the course.',
  interestThanks: "Thanks! We'll email you when registration opens.",
  interestSubject: 'Notify me about the next beginner course',
  formMailFallback: 'Your email app opened with the message ready. Send it from there.',
  instaVideo: 'Video',
  instaAlbum: 'Album',
  instaPost: 'Instagram post',
  followOnInstagram: 'Follow on Instagram',
  carousel: 'carousel',
  carouselLabel: 'Photos from club training and competitions',
  photo: 'Photo',
  pause: 'Pause the slideshow',
  resume: 'Resume the slideshow',
  centreLine: 'centre line',
};

export type UiTexts = typeof fi;

const texts: Record<Lang, UiTexts> = { fi, en };

export const ui = (lang: Lang): UiTexts => texts[lang];

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
