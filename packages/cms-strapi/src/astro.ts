import { defineCollection, z } from "astro:content";
import {
  fetchStrapiCollection,
  strapiDefaultLocale,
  type StrapiContentEntry,
  type StrapiLocale,
  type StrapiQueryParams
} from "./index.ts";

export { strapiDefaultLocale } from "./index.ts";

export type CmsStrapiCollection = {
  contentType: string;
  params?: StrapiQueryParams;
};

export type CmsStrapiCollectionsOptions = {
  baseUrl?: string;
  token?: string;
  locale?: StrapiLocale;
  collections?: {
    pages?: CmsStrapiCollection;
    articles?: CmsStrapiCollection;
    news?: CmsStrapiCollection;
    siteSettings?: CmsStrapiCollection;
  };
};

const entrySchema = z
  .object({
    id: z.string(),
    strapiId: z.number(),
    documentId: z.string(),
    locale: z.string().optional(),
    createdAt: z.string().optional(),
    updatedAt: z.string().optional(),
    publishedAt: z.string().nullable().optional()
  })
  .passthrough();

const withLocale = (params: StrapiQueryParams | undefined, locale: StrapiLocale): StrapiQueryParams => ({
  locale,
  ...params
});

const createCollection = (baseUrl: string, token: string | undefined, locale: StrapiLocale, config: CmsStrapiCollection) =>
  defineCollection({
    loader: async (): Promise<Array<StrapiContentEntry<Record<string, unknown>>>> =>
      fetchStrapiCollection({
        baseUrl,
        contentType: config.contentType,
        token,
        params: withLocale(config.params, locale)
      }),
    schema: entrySchema
  });

export const defineCmsStrapiCollections = ({
  baseUrl = "http://localhost:1337",
  token,
  locale = strapiDefaultLocale,
  collections = {}
}: CmsStrapiCollectionsOptions = {}) => ({
  pages: createCollection(baseUrl, token, locale, {
    contentType: "pages",
    ...collections.pages,
    params: { populate: "*", ...collections.pages?.params }
  }),
  articles: createCollection(baseUrl, token, locale, {
    contentType: "articles",
    ...collections.articles,
    params: { populate: "*", ...collections.articles?.params }
  }),
  news: createCollection(baseUrl, token, locale, {
    contentType: "news-posts",
    ...collections.news,
    params: { populate: "*", ...collections.news?.params }
  }),
  siteSettings: createCollection(baseUrl, token, locale, {
    contentType: "site-setting",
    ...collections.siteSettings,
    params: { populate: "*", ...collections.siteSettings?.params }
  })
});
