# Self-Hosted Strapi CMS Setup

Use this with the `cms-strapi` module when the website should read content from
a self-hosted Strapi 5 Community instance.

## Install The Astro Module

```bash
bunx github:your-digitalagency/website-modules add cms-strapi
```

The installer adds the Astro connector, a starter `src/content.config.ts`, and
these environment variables:

```bash
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=
STRAPI_DEFAULT_LOCALE=cs
```

## Local Fixture

This repository includes `fixtures/strapi-cms` as a development-only Strapi app.
It is not installed into consuming websites.

From the repository root:

```bash
bun run dev -- cms-strapi
```

This starts the Strapi fixture at `http://localhost:1337/admin` and watches the
Astro connector package. To run only Strapi:

```bash
bun run dev:strapi:cms
```

## Strapi Hosting

- Use Strapi Community Edition.
- Skip Strapi Cloud during Strapi project creation.
- Use PostgreSQL for production.
- Use SQLite only for local development.
- Keep upload storage self-owned, such as local persistent disk or your own S3
  compatible bucket.
- Create a read-only API token for Astro builds and keep it server-side.

## Czech Localization

In Strapi, enable Internationalization and configure Czech (`cs`) as the default
content locale. Localize public content types such as pages, articles, news,
site settings, slugs, and SEO fields.

The local `fixtures/strapi-cms` app does this automatically during development:
it starts with `STRAPI_PLUGIN_I18N_INIT_LOCALE_CODE=cs`, creates the Czech
content locale if it is missing, makes it the default content locale, and sets
existing admin users' preferred interface language to Czech.

For the admin UI, configure Czech in `src/admin/app.ts`:

```ts
export default {
  config: {
    locales: ["cs"]
  },
  bootstrap() {}
};
```

Strapi admin keeps English as a fallback. If Czech admin copy is missing, add
project-owned overrides through Strapi's admin translation configuration.

## Content Types

The generated Astro config expects these Strapi REST route names by default:

- `pages`
- `articles`
- `news-posts`
- `site-setting`

Override the collection config locally if a consuming project uses different
content-type names or custom population rules.
