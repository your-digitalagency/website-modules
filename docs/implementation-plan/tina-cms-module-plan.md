# TinaCMS Module Plan

## Summary

Create `cms-tina` inside the shared `website-modules` Git repository as the
first reusable website module. It adds browser-based content editing at
`/admin/` through TinaCMS and TinaCloud Free, while keeping the public Astro site
static.

## Goals

- Let non-technical editors manage content online in the browser.
- Keep the public website static and fast.
- Store content and uploaded media in the project repository.
- Use TinaCloud Free for hosted authentication and editing.
- Avoid SSR, Tina islands, live visual editing, and custom backend hosting for
  the first version.

## Package

```text
packages/
  cms-tina/
    src/
    templates/
```

The package should export:

- Tina schema helpers.
- TypeScript types for module options.
- Astro content collection helpers.
- Rendering primitives only when they are truly reusable.
- Installer templates for project-owned generated files.

## Installation

Install through the shared modules CLI:

```bash
bunx github:your-digitalagency/website-modules add cms-tina
```

The installer should:

- Add exact Git refs for the module and exact versions for third-party
  dependencies.
- Generate `tina/config.ts`.
- Add or update Astro content collection config.
- Create content directories only when missing.
- Create `public/uploads` for repository-backed media.
- Add `.env.example` entries for Tina configuration.
- Adjust `dev` and `build` scripts while preserving existing custom settings,
  such as `astro dev --port 5555`.
- Refuse to overwrite existing project files without a clear conflict message.

## Content Model

The first Tina module should cover common website editing:

- Site settings.
- Pages.
- Articles.
- News posts.
- Rich text fields.
- Dates, summaries, categories, and visibility flags.
- SEO title and description.
- Featured images and galleries.

The consuming project can extend these collections locally. Page routes, layout,
visual design, and project-specific rendering stay in the website project.

## Runtime And Security

- Editors open `/admin/`.
- TinaCloud handles editor login and Git-backed saves.
- Content changes commit to the configured branch and trigger the host rebuild.
- Public pages are generated statically by Astro.
- CMS JavaScript should not be part of the public site bundle.
- Tina secrets stay in deployment environment variables.
- Build tokens must not be exposed to the browser.
- Uploaded media should live under `public/uploads`.

## Testing

Test the module against a clean Astro fixture:

- Fresh install creates the expected files.
- Running install twice is safe.
- `/admin/` is generated.
- Sample content and media build correctly.
- Malformed content fails with useful errors.
- Missing environment configuration produces clear setup guidance.
- Existing files are not overwritten.
- Public routes do not include unnecessary CMS code.

Before tagging a module release:

```bash
bun run check
bun test
bun run build
```

## Assumptions

- TinaCloud Free is enough: one project and two users.
- Editors use Tina's form editor, not live visual editing.
- Saves can go directly to the production branch.
- Booking and reservations stay outside this CMS module.
