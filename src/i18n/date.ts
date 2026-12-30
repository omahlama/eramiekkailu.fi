import type { Lang } from './routes';

const weekdays: Record<Lang, string[]> = {
  fi: ['ma', 'ti', 'ke', 'to', 'pe', 'la', 'su'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};
const monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export interface DateParts {
  weekday: string;
  /** "11.1." / "11 Jan", with the year appended when requested. */
  date: string;
}

/**
 * Weekday and date in the page language. Content dates are plain calendar
 * dates (YAML `2027-01-11`), which parse as UTC midnight, so read them as UTC.
 */
export function dateParts(d: Date, lang: Lang, opts: { year?: boolean; capitalize?: boolean } = {}): DateParts {
  let weekday = weekdays[lang][(d.getUTCDay() + 6) % 7]!;
  if (opts.capitalize) weekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  const day = d.getUTCDate();
  const month = d.getUTCMonth();
  const year = d.getUTCFullYear();
  const date =
    lang === 'en'
      ? `${day} ${monthsEn[month]}${opts.year ? ` ${year}` : ''}`
      : `${day}.${month + 1}.${opts.year ? year : ''}`;
  return { weekday, date };
}

/** "ma 11.1." / "Mon 11 Jan" */
export function formatDate(d: Date, lang: Lang, opts: { year?: boolean; capitalize?: boolean } = {}): string {
  const { weekday, date } = dateParts(d, lang, opts);
  return `${weekday} ${date}`;
}
