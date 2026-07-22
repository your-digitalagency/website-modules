import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const seoSchema = {
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional()
};

const imageSchema = {
  featuredImage: z.string().optional(),
  gallery: z.array(z.string()).default([])
};

const publishingSchema = {
  date: z.coerce.date().optional(),
  summary: z.string().optional(),
  categories: z.array(z.string()).default([]),
  draft: z.boolean().default(false)
};

export const defineCmsContentCollections = () => ({
  settings: defineCollection({
    loader: glob({ pattern: "**/*.json", base: "./src/content/settings" }),
    schema: z.object({
      siteName: z.string(),
      description: z.string().optional(),
      ...seoSchema
    })
  }),
  pages: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/pages" }),
    schema: z.object({
      title: z.string(),
      slug: z.string(),
      ...imageSchema,
      ...seoSchema
    })
  }),
  articles: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
    schema: z.object({
      title: z.string(),
      ...publishingSchema,
      ...imageSchema,
      ...seoSchema
    })
  }),
  news: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/news" }),
    schema: z.object({
      title: z.string(),
      ...publishingSchema,
      ...imageSchema,
      ...seoSchema
    })
  })
});
