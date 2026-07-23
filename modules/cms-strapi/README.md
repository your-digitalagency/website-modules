# Installing The `cms-strapi` Module

Use this workflow when adding the self-hosted `cms-strapi` module to a new Astro
website.

## Architecture

Each website has two separate parts:

- Astro frontend: installs `cms-strapi` from this repository.
- Strapi backend: copied from `modules/cms-strapi/strapi` and hosted separately.

The module installer does not copy or create the Strapi backend. It only wires
the Astro website to a Strapi API.

## 1. Install The Astro Connector And Backend Starter

In the Astro website project, install the connector and copy the reusable
Strapi backend starter in one step:

```bash
bunx github:your-digitalagency/website-modules add cms-strapi --strapi-target=../client-cms-strapi
bun install
```

The installer changes only the Astro project by default. The
`--strapi-target` flag explicitly asks it to copy `modules/cms-strapi/strapi` to a
separate backend directory. It refuses to overwrite an existing target.

Then install and run the backend:

```bash
cd ../client-cms-strapi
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

The installer adds:

- `@website-modules/cms-strapi`
- `src/content.config.ts`
- `.env.example` entries for Strapi connection settings
- an optional copied Strapi backend starter when `--strapi-target` is passed

Configure the website environment:

```bash
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=
STRAPI_DEFAULT_LOCALE=cs
```

Create a read-only Strapi API token in the Strapi admin and use it as
`STRAPI_API_TOKEN` for builds.

## 2. Develop Locally

Run Strapi from the backend project:

```bash
cd client-cms-strapi
npm run develop
```

Run Astro from the website project:

```bash
cd client-website
bun run dev
```

In this module repository, run both module parts locally:

```bash
bun run dev -- cms-strapi
```

That starts `modules/cms-strapi/strapi` and watches the connector package.

## 3. Integration Boundary

Repeat the Astro connector install for every website.

Do not repeat Czech/i18n/admin setup by hand. Keep that encoded in
`modules/cms-strapi/strapi`, then copy that folder when creating a new Strapi backend.

Do not let `website-modules add cms-strapi` mutate a remote Strapi backend.
`--strapi-target` only copies a new local backend starter directory.
