import { describe, expect, it } from 'vitest';
import { dateParts, formatDate } from '../src/i18n/date';

// Content dates are plain calendar dates, parsed as UTC midnight.
const monday = new Date('2027-01-11');

describe('formatDate', () => {
  it('formats in Finnish and English', () => {
    expect(formatDate(monday, 'fi')).toBe('ma 11.1.');
    expect(formatDate(monday, 'en')).toBe('Mon 11 Jan');
    expect(formatDate(monday, 'fi', { year: true, capitalize: true })).toBe('Ma 11.1.2027');
    expect(formatDate(monday, 'en', { year: true })).toBe('Mon 11 Jan 2027');
  });

  it('splits weekday and date for column layout', () => {
    expect(dateParts(new Date('2027-01-17'), 'fi')).toEqual({ weekday: 'su', date: '17.1.' });
  });
});
