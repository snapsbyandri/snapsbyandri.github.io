import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const base = './src/content/albums';

const albums = defineCollection({
  loader: glob({ base, pattern: '*/index.yaml' }),
  schema: z.object({
    title: z.string(),
    date: z.iso.date("Write the date in quotes: '2026-07-04'"),
    venue: z.string(),
    city: z.string(),
    cover: z.string().nullish(),
    media: z
      .array(z.object({ outlet: z.string(), title: z.string(), url: z.url() }))
      .nullish()
      .transform((media) => media ?? []),
  }),
});

const captions = defineCollection({
  loader: glob({
    base,
    pattern: '*/captions.yaml',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: z.record(
    z.string(),
    z.object({ et: z.string().nullish(), en: z.string().nullish(), ru: z.string().nullish() }).nullish(),
  ),
});

export const collections = { albums, captions };
