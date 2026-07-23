# Self-Hosted Strapi CMS Module

## Summary

Create `cms-strapi` as an Astro connector for a self-hosted Strapi 5 Community
CMS. Do not use Strapi Cloud hosting, paid Strapi plans, or Growth/Enterprise
features.

Strapi Community should cover the core website CMS needs: content editing, media
library, REST and GraphQL APIs, RBAC, draft/publish, and i18n including Czech
content. It does not cover paid conveniences such as AI translations, Content
History, Review Workflows, Releases, SSO, or official support/SLA.

Reference sources:

- Strapi Astro integration: https://community.strapi.io/integrations/astro
- Strapi i18n docs: https://docs.strapi.io/cms/features/internationalization
- REST locale docs: https://docs.strapi.io/cms/api/rest/locale
- Admin locales docs:
  https://docs.strapi.io/cms/admin-panel-customization/locales-translations
- Strapi admin translations:
  https://github.com/strapi/strapi/tree/main/packages/core/admin/admin/src/translations

## Key Changes

- Add `packages/cms-strapi` with strict TypeScript helpers for Strapi REST
  response types, Czech default locale `cs`, locale-aware query builders, and
  optional API token support.
- Export Astro Content Layer helpers using a native custom Astro loader. The
  community Strapi loader currently peers on Astro 6, while this repository uses
  Astro 7.
- Extend `packages/modules-cli` with `cms-strapi` support in `list`, `doctor`,
  and `add`.
- Install `@website-modules/cms-strapi` into consuming sites.
- Generate `src/content.config.ts` only if missing, preserving the installer
  convention of refusing to overwrite project-owned files.
- Add `.env.example` keys:
  `STRAPI_URL`, `STRAPI_API_TOKEN`, and `STRAPI_DEFAULT_LOCALE=cs`.
- Document self-hosted Strapi setup with Community Edition, PostgreSQL for
  production, SQLite only for local development, and self-owned upload storage.
- Keep `fixtures/strapi-cms` as a local development-only Strapi app. Do not
  install or copy it into consuming websites.

## Localization

- Configure Czech as the default public content locale.
- Fetch Czech content by default with `locale=cs`.
- Document Strapi i18n setup for localized content types, localized slugs, SEO
  fields, and `hreflang`.
- Document Czech admin UI configuration with `src/admin/app.ts` and
  `config.locales: ["cs"]`.
- Note the limitation that Strapi admin keeps English as a fallback, so missing
  Czech admin strings require custom `config.translations` overrides.

## Test Plan

- Add installer tests for dependency insertion, `.env.example` merge behavior,
  idempotent second install, overwrite refusal, and `doctor` output.
- Add TypeScript checks for query helpers and locale defaults.
- Run:

```bash
bun run check
bun test
bun run build
```

## Assumptions

- V1 connects Astro to an existing self-hosted Strapi instance.
- No Strapi Cloud hosting is used.
- No paid Strapi CMS features are required.
- Manual Czech translation is acceptable; automatic AI translation is out of
  scope because it is paid.
