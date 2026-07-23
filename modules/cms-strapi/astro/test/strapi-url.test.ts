import { describe, expect, test } from "bun:test";
import { buildStrapiUrl, createStrapiHeaders, fetchStrapiCollection, toStrapiApiBaseUrl } from "../src/index.ts";

describe("Strapi URL helpers", () => {
  test("normalizes Strapi API base URLs", () => {
    expect(toStrapiApiBaseUrl("https://cms.example.test")).toBe("https://cms.example.test/api");
    expect(toStrapiApiBaseUrl("https://cms.example.test/api")).toBe("https://cms.example.test/api");
  });

  test("serializes locale, populate, filters, and pagination", () => {
    const url = new URL(
      buildStrapiUrl({
        baseUrl: "https://cms.example.test",
        contentType: "articles",
        params: {
          locale: "cs",
          populate: "*",
          filters: { slug: { $eq: "uvod" } },
          pagination: { page: 2, pageSize: 10 }
        }
      })
    );

    expect(url.pathname).toBe("/api/articles");
    expect(url.searchParams.get("locale")).toBe("cs");
    expect(url.searchParams.get("populate")).toBe("*");
    expect(url.searchParams.get("filters[slug][$eq]")).toBe("uvod");
    expect(url.searchParams.get("pagination[page]")).toBe("2");
    expect(url.searchParams.get("pagination[pageSize]")).toBe("10");
  });

  test("creates auth headers only when a token is provided", () => {
    expect(createStrapiHeaders()).toEqual({});
    expect(createStrapiHeaders("token")).toEqual({ Authorization: "Bearer token" });
  });

  test("maps Strapi entries to Astro content entries", async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          data: [{ id: 7, documentId: "abc123", title: "Uvod" }],
          meta: {}
        })
      )) as unknown as typeof fetch;

    try {
      await expect(
        fetchStrapiCollection<{ title: string }>({
          baseUrl: "https://cms.example.test",
          contentType: "articles"
        })
      ).resolves.toEqual([{ id: "abc123", strapiId: 7, documentId: "abc123", title: "Uvod" }]);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
