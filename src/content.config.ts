import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** A text that must exist in both languages. */
const localized = <T extends z.ZodType>(schema: T) => z.object({ fi: schema, en: schema });

const seasonTexts = z.object({
  name: z.string(),
  nameGenitive: z.string(),
  /** Shown while registration is closed. */
  nextCourse: z.string(),
  continuesUntil: z.string(),
  wholeSeason: z.string(),
  /** When the course and membership fees are invoiced. */
  invoicing: z.string(),
});

const groupTexts = z.object({
  name: z.string(),
  ages: z.string(),
  audience: z.string(),
  photoAlt: z.string(),
  /** "Weekday HH.MM–HH.MM", one per weekly session. */
  times: z.array(z.string().regex(/^\S+ \S+$/)).min(1),
  description: z.string(),
});

const season = defineCollection({
  loader: glob({ base: './src/content', pattern: 'season.yaml' }),
  schema: ({ image }) =>
    z.object({
      registrationOpen: z.boolean(),
      membershipFee: z.number(),
      membershipFeeYear: z.number().int(),
      myclubEmbedUrl: z.url(),
      fi: seasonTexts,
      en: seasonTexts,
      groups: z
        .array(
          z.object({
            id: z.string(),
            photo: image(),
            startsOn: z.coerce.date(),
            sessionsPerWeek: z.number().int().positive(),
            price: z.number(),
            sportsVouchers: z.boolean().default(false),
            fi: groupTexts,
            en: groupTexts,
          }),
        )
        .min(2),
    }),
});

const club = defineCollection({
  loader: glob({ base: './src/content', pattern: 'club.yaml' }),
  schema: z.object({
    name: z.string(),
    section: z.string(),
    email: z.email(),
    phone: z.string(),
    contactPerson: z.string(),
    address: z.string(),
    venue: z.string(),
    mapUrl: z.url(),
    instagramUrl: z.url(),
    instagramHandle: z.string(),
    videoUrl: z.url(),
  }),
});

// Lists whose order matters are kept as one entry with a list inside, because
// a collection does not guarantee the order of its entries.
const coaches = defineCollection({
  loader: glob({ base: './src/content', pattern: 'coaches.yaml' }),
  schema: ({ image }) =>
    z.object({
      coaches: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          photo: image(),
          ...localized(z.object({ role: z.string(), bio: z.string() })).shape,
        }),
      ),
    }),
});

const schedule = defineCollection({
  loader: glob({ base: './src/content', pattern: 'schedule.yaml' }),
  schema: z.object({
    days: z.array(
      z.object({
        id: z.string(),
        ...localized(z.string()).shape,
        slots: z.array(z.object({ time: z.string(), ...localized(z.string()).shape })),
      }),
    ),
  }),
});

const hero = defineCollection({
  loader: glob({ base: './src/content', pattern: 'hero.yaml' }),
  schema: ({ image }) =>
    z.object({
      photos: z
        .array(
          z.object({
            id: z.string(),
            image: image(),
            alt: localized(z.string()),
            /** CSS object-position. */
            focus: z.string(),
            instagram: z.url().optional(),
          }),
        )
        .min(5),
    }),
});

const instagramPosts = defineCollection({
  loader: file('src/content/instagram/posts.json'),
  schema: ({ image }) =>
    z.object({
      permalink: z.url(),
      image: image(),
      alt: z.string(),
      caption: z.string(),
      timestamp: z.coerce.date(),
      type: z.string(),
      tags: z.array(z.string()),
    }),
});

const instagramHidden = defineCollection({
  loader: file('src/content/instagram/hidden.yaml'),
  schema: z.object({ reason: z.string().optional() }),
});

const articles = defineCollection({
  // id = "<lang>/<page key>", e.g. "fi/competing".
  loader: glob({
    base: './src/content/articles',
    pattern: '{fi,en}/*.md',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
});

export const collections = {
  season,
  club,
  coaches,
  schedule,
  hero,
  instagramPosts,
  instagramHidden,
  articles,
};
