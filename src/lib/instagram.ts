/**
 * Choosing which Instagram posts a page shows. Posts get topic tags when they
 * are imported (scripts/instagram/common.mjs); pages ask for topics in priority
 * order and the grid is filled up with the newest other posts.
 */

export interface TaggedPost {
  permalink: string;
  timestamp: Date;
  tags: string[];
}

export function selectPosts<P extends TaggedPost>(
  posts: P[],
  opts: { hiddenIds?: Iterable<string>; topics?: string[]; count?: number } = {},
): P[] {
  // Hidden ids are the short code in the post address: instagram.com/p/<id>/
  const hidden = [...(opts.hiddenIds ?? [])];
  const newestFirst = posts
    .filter((p) => !hidden.some((id) => p.permalink.includes(`/${id}/`)))
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

  const chosen = new Set<P>();
  for (const topic of opts.topics ?? []) {
    for (const post of newestFirst) if (post.tags.includes(topic)) chosen.add(post);
  }
  for (const post of newestFirst) chosen.add(post);

  return [...chosen].slice(0, opts.count ?? 4);
}

/** One-line caption for the hover overlay, cut to `max` characters. */
export function captionExcerpt(caption: string, max = 260): string {
  // Count characters, not UTF-16 units, so an emoji is never cut in half.
  const chars = Array.from(caption.replace(/\s+/g, ' ').trim());
  return chars.length > max ? `${chars.slice(0, max - 3).join('')}...` : chars.join('');
}
