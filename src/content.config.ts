// src/content.config.ts
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod'; // Correct import for Astro 7
import { TIMESTAMP } from './lib/videos';

// Project Schema: Validates engineering portfolio items
const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      demo: z
        .object({
          src: image(),
          alt: z.string().min(1),
          tint: z.enum(['blue', 'slate', 'green', 'red']).default('slate'),
          more: z
            .array(z.object({ src: image(), alt: z.string().min(1) }))
            .max(2)
            .default([]),
        })
        .optional(),
      title: z.string().min(1),
      summary: z.string().max(200),
      stack: z.array(z.string()),
      links: z
        .object({
          production: z.url().optional(),
          play: z.url().optional(),
          repository: z.url().optional(),
          release: z.url().optional(),
        })
        .optional(),
      status: z.enum(['development', 'finished', 'maintaining', 'archived']),
      dates: z.object({
        start: z.coerce.date(),
        end: z.coerce.date().nullable(),
      }),
      weight: z.number().int().default(0),
    }),
});

// Writing Schema: Validates technical notes and articles
const writing = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().max(250),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    project: reference('projects').optional(),
  }),
});

const timestamp = z.string().regex(TIMESTAMP, 'Use m:ss or h:mm:ss.');

// Video Schema: Validates long YouTube videos. YouTube hosts the video itself.
const videos = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/videos' }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1),
      // Also the meta description, which a built-site check limits to 50 to 160 characters.
      summary: z.string().min(50).max(160),
      date: z.coerce.date(),
      youtubeId: z.string().regex(/^[\w-]{11}$/),
      length: timestamp,
      poster: image(),
      project: reference('projects').optional(),
      chapters: z.array(z.object({ time: timestamp, title: z.string().min(1) })).default([]),
      credits: z
        .array(
          z.object({
            kind: z.string().min(1),
            work: z.string().min(1),
            author: z.string().min(1),
            source: z.url(),
            license: z.string().min(1),
            licenseUrl: z.url(),
            changes: z.string().optional(),
          }),
        )
        .default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { projects, videos, writing };
