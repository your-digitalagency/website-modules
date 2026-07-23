# Installing The Strapi CMS Module

Use this workflow when adding the self-hosted Strapi CMS module to a new Astro
website.

## Architecture

Each website has two separate parts:

- Astro frontend: installs `cms-strapi` from this repository.
- Strapi backend: copied from `fixtures/strapi-cms` and hosted separately.

The module installer does not copy or create the Strapi backend. It only wires
the Astro website to a Strapi API.

## 1. Create The Strapi Backend

Copy the reusable Strapi starter from this repository:

```bash
cp -R website-modules/fixtures/strapi-cms client-strapi-cms
cd client-strapi-cms
npm install
npm run develop
```

Open:

```text
http://localhost:1337/admin
```

Create the first admin user when Strapi asks for it.

The starter already includes:

- Strapi Community Edition.
- No Strapi Cloud plugin.
- Czech (`cs`) content locale by default.
- Czech as the preferred admin UI language for existing admin users.
- Website content types expected by the Astro connector:
  `pages`, `articles`, `news-posts`, and `site-setting`.
- SQLite for local development.

For production, switch the Strapi backend to PostgreSQL and self-owned upload
storage before deployment.

## 2. Install The Astro Connector

In the Astro website project:

```bash
bunx github:your-digitalagency/website-modules add cms-strapi
bun install
```

The installer adds:

- `@website-modules/cms-strapi`
- `src/content.config.ts`
- `.env.example` entries for Strapi connection settings

Configure the website environment:

```bash
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=
STRAPI_DEFAULT_LOCALE=cs
```

Create a read-only Strapi API token in the Strapi admin and use it as
`STRAPI_API_TOKEN` for builds.

## 3. Develop Locally

Run Strapi from the backend project:

```bash
cd client-strapi-cms
npm run develop
```

Run Astro from the website project:

```bash
cd client-website
bun run dev
```

In this module repository, use the local fixture:

```bash
bun run dev -- cms-strapi
```

That starts `fixtures/strapi-cms` and watches the connector package.

## 4. Integration Boundary

Repeat the Astro connector install for every website.

Do not repeat Czech/i18n/admin setup by hand. Keep that encoded in
`fixtures/strapi-cms`, then copy that folder when creating a new Strapi backend.

Do not let `website-modules add cms-strapi` mutate a remote Strapi backend. The
installer should stay safe and only change the Astro website files.
