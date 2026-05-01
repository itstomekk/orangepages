import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    name: z.string(),
    year: z.coerce.string().optional().nullable(),
    hackathon: z.string().optional().nullable(),
    hackathon_slug: z.string().optional().nullable(),
    organizer: z.string().optional().nullable(),
    location: z.string().optional().nullable(),
    team: z.string().optional().nullable(),
    builders: z.string().optional().nullable(),
    product_type: z.string().optional().nullable(),
    categories: z.string().optional().nullable(),
    specs: z.string().optional().nullable(),
    language: z.string().optional().nullable(),
    source_code: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    ideas_matches: z.string().optional().nullable(),
    link: z.string().optional().nullable(),
    origin_listing: z.string().optional().nullable(),
    last_activity: z.string().optional().nullable(),
    status: z.enum(['alive', 'dormant', 'dead', 'wound-down', 'source-not-published', 'unknown']).optional().nullable(),
    status_confidence: z.enum(['low', 'medium', 'moderate', 'high']).optional().nullable(),
    parent_fork: z.string().optional().nullable(),
    license: z.string().optional().nullable(),
    repo_created: z.coerce.string().optional().nullable(),
    awards: z.string().optional().nullable(),
    first_added: z.coerce.string().optional().nullable(),
    last_analyzed: z.coerce.string().optional().nullable(),
    icon_url: z.string().optional().nullable(),
    icon_local: z.string().optional().nullable(),
  }),
});

const ideas = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    idea: z.string(),
    card_body: z.string().optional().nullable(),
    body: z.string().optional().nullable(),
    category: z.string().optional().nullable(),
    archetype: z.string().optional().nullable(),
    audiences: z.string().optional().nullable(),
    first_added: z.coerce.string().optional().nullable(),
    last_reviewed: z.coerce.string().optional().nullable(),
  }),
});

const sources = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    name: z.string(),
    year: z.coerce.string().optional().nullable(),
    dates: z.string().optional().nullable(),
    location: z.string().optional().nullable(),
    organizer: z.string().optional().nullable(),
    type: z.string().optional().nullable(),
    sponsors: z.string().optional().nullable(),
    product_count: z.coerce.string().optional().nullable(),
    count_confidence: z.string().optional().nullable(),
    gallery_url: z.string().optional().nullable(),
    products_indexed: z.coerce.string().optional().nullable(),
    products_deeply_analyzed: z.coerce.string().optional().nullable(),
    prizes: z.string().optional().nullable(),
    first_indexed: z.coerce.string().optional().nullable(),
    last_reviewed: z.coerce.string().optional().nullable(),
  }),
});

const builders = defineCollection({
  type: 'content',
  schema: z.object({
    slug: z.string().optional(),
    name: z.string(),
    type: z.enum(['company', 'individual']).optional().nullable(),
    website: z.string().optional().nullable(),
    twitter: z.string().optional().nullable(),
    github: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    founded: z.coerce.string().optional().nullable(),
    icon_url: z.string().optional().nullable(),
    icon_local: z.string().optional().nullable(),
  }),
});

export const collections = { projects, ideas, sources, builders };
