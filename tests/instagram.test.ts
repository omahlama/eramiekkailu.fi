import { describe, expect, it } from 'vitest';
import { altFrom, tagsFor } from '../scripts/instagram/common.mjs';
import { captionExcerpt, selectPosts } from '../src/lib/instagram';

const post = (id: string, day: number, tags: string[] = []) => ({
  permalink: `https://www.instagram.com/p/${id}/`,
  timestamp: new Date(Date.UTC(2026, 0, day)),
  tags,
});

describe('tagsFor', () => {
  it('tags by keyword and by hashtag', () => {
    expect(tagsFor('Alkeiskurssi alkaa pian!')).toEqual(['eraalkeet']);
    expect(tagsFor('Polttarit salilla')).toEqual(['erayritys']);
    expect(tagsFor('Hieno ilta #erayritys #Miekkailu')).toEqual(['erayritys', 'miekkailu']);
    expect(tagsFor('Syyskisan mitalistit 🥇')).toEqual(['erakisat']);
    expect(tagsFor('Kaunis päivä')).toEqual([]);
  });
});

describe('altFrom', () => {
  it('drops hashtags and mentions and shortens long captions', () => {
    expect(altFrom('Treenit @tempo #miekkailu')).toBe('Instagram: Treenit');
    expect(altFrom('#vain #tagit')).toBe('Instagram-julkaisu');
    expect(altFrom('a'.repeat(200))).toBe(`Instagram: ${'a'.repeat(110)}…`);
  });
});

describe('selectPosts', () => {
  const posts = [
    post('old-course', 1, ['eraalkeet']),
    post('training', 2, ['eratreenit']),
    post('corporate', 3, ['erayritys']),
    post('newest', 5),
    post('hidden', 6, ['erayritys']),
  ];
  const ids = (list: { permalink: string }[]) => list.map((p) => p.permalink.split('/')[4]);

  it('shows the newest posts first when no topic is given', () => {
    expect(ids(selectPosts(posts, { count: 3 }))).toEqual(['hidden', 'newest', 'corporate']);
  });

  it('puts topics first in priority order, then fills with the newest', () => {
    expect(ids(selectPosts(posts, { topics: ['erayritys', 'eratreenit'], hiddenIds: ['hidden'], count: 4 }))).toEqual([
      'corporate',
      'training',
      'newest',
      'old-course',
    ]);
  });

  it('never shows hidden posts', () => {
    expect(ids(selectPosts(posts, { hiddenIds: ['hidden'] }))).not.toContain('hidden');
  });
});

describe('captionExcerpt', () => {
  it('flattens whitespace and cuts by characters, not UTF-16 units', () => {
    expect(captionExcerpt('a\n\n b')).toBe('a b');
    const cut = captionExcerpt('🥇'.repeat(300), 10);
    expect(cut).toBe(`${'🥇'.repeat(7)}...`);
  });
});
