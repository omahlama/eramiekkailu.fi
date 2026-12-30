import { getEntry } from 'astro:content';

// Each of these is a single YAML file: src/content/<name>.yaml.
const missing = (name: string) => new Error(`src/content/${name}.yaml is missing`);

/** The current season. */
export async function getSeason() {
  const entry = await getEntry('season', 'season');
  if (!entry) throw missing('season');
  return entry.data;
}

/** Club contact details. */
export async function getClub() {
  const entry = await getEntry('club', 'club');
  if (!entry) throw missing('club');
  return entry.data;
}

/** Coaches in display order. */
export async function getCoaches() {
  const entry = await getEntry('coaches', 'coaches');
  if (!entry) throw missing('coaches');
  return entry.data.coaches;
}

/** Weekly training times, Monday first. */
export async function getSchedule() {
  const entry = await getEntry('schedule', 'schedule');
  if (!entry) throw missing('schedule');
  return entry.data.days;
}

/** Photos of the hero carousel. */
export async function getHeroImages() {
  const entry = await getEntry('hero', 'hero');
  if (!entry) throw missing('hero');
  return entry.data.photos;
}

export type Season = Awaited<ReturnType<typeof getSeason>>;
export type Group = Season['groups'][number];
export type Club = Awaited<ReturnType<typeof getClub>>;
