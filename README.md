# Website Modules

Reusable website modules for projects created from `website-template`.

This repository is the shared source of truth for optional capabilities such as
CMS, booking, and other website add-ons. Modules are developed once here, then
installed into individual Astro projects on demand with Bun and pinned Git refs.

## Stack

| Area | Choice | Why |
| --- | --- | --- |
| Web framework | [Astro](https://astro.build/) | Target framework for fixtures and consuming websites |
| Language | [TypeScript](https://www.typescriptlang.org/) in strict mode | Strong contracts and safer refactoring |
| Runtime and package manager | [Bun](https://bun.com/) | Fast installs and a single tool for scripts, builds, and tests |
| Client-side framework | None by default | Ship HTML and CSS first; add an island only when interaction requires it |
| Styling | Native CSS by default | Keep the dependency surface small until the design system proves it needs more |

## Basic Idea

```text
website-modules/
  package.json
  bun.lock
  README.md
  docs/
  packages/
    modules-cli/
    cms-tina/
    cms-strapi/
  fixtures/
    astro-basic/
    astro-cms-tina/
    strapi-cms/
```

- `packages/modules-cli/` installs modules into consuming projects.
- `packages/cms-tina/` contains the TinaCMS module.
- `packages/cms-strapi/` contains the self-hosted Strapi connector module.
- `fixtures/astro-basic/` is a clean Astro project used as a neutral baseline.
- `fixtures/astro-cms-tina/` is the Tina-installed Astro fixture.
- `fixtures/strapi-cms/` is a local self-hosted Strapi app for developing the
  Strapi connector against a real CMS.
- `docs/` keeps implementation plans and architecture notes.
- Consuming websites keep their own content, routes, design, secrets, and
  deployment config.

Install modules through the Git-backed CLI:

```bash
bunx github:your-digitalagency/website-modules add cms-tina
```

For a self-hosted Strapi CMS connector:

```bash
bunx github:your-digitalagency/website-modules add cms-strapi
```

## Engineering Principles

- Prefer static generation; add server rendering only for genuinely dynamic routes.
- Keep pages and shared UI in Astro components. Hydrate only the interactive component.
- Use platform features, existing code, and CSS before adding dependencies.
- Keep TypeScript strict, prefer inference, and use `unknown` instead of `any`.
- Do not simplify away accessibility, validation, security, or data-loss protection.
- Commit `bun.lock` and use frozen installs in CI and production.

## Development

Install dependencies from the repository root:

```bash
bun install
```

Run the local Astro fixture to develop or preview installed modules:

```bash
bun run dev
```

That opens an interactive selector for module-specific dev targets. Choose
`astro-basic` for a clean Astro app with no CMS, `cms-tina` to build Tina's
generated admin files and start the Tina fixture, or `cms-strapi` to watch the
self-hosted Strapi connector package and start the local Strapi CMS fixture.

You can also skip the prompt:

```bash
bun run dev -- cms-tina
bun run dev -- cms-strapi
```

The Strapi fixture opens:

```text
http://localhost:1337/admin
```

It is a development fixture only. The `cms-strapi` installer does not copy or
scaffold this backend into consuming websites; consuming projects should host
their own Strapi app and connect Astro with `STRAPI_URL` and
`STRAPI_API_TOKEN`.

The Tina fixture opens:

```text
http://localhost:4321/
http://localhost:4321/admin/
```

The Tina fixture uses `fixtures/astro-cms-tina/.env` for Tina settings:

```bash
NEXT_PUBLIC_TINA_CLIENT_ID=your_tina_client_id
NEXT_PUBLIC_TINA_BRANCH=module/cms
TINA_TOKEN=your_tina_token
```

For local preview, the fixture skips TinaCloud validation and search indexing in
`dev`, so placeholder values are enough to build the admin shell. Production
`build` still runs Tina's normal cloud checks and needs real TinaCloud values.

To reinstall the CMS module into the fixture while developing the installer:

```bash
cd fixtures/astro-cms-tina
bun ../../packages/modules-cli/src/cli.ts add cms-tina '--module-ref=workspace:*'
```

Generated Tina and Astro output is ignored by Git. Keep source changes in
`packages/`, `fixtures/astro-basic/src/`, `fixtures/astro-cms-tina/src/`,
`fixtures/astro-cms-tina/tina/config.ts`, and fixture content files.

Useful checks from the repository root:

```bash
bun run check           # Run package TypeScript checks and Astro check
bun test                # Run installer tests
bun run build           # Build packages and the fixture
```

Use `bun install --frozen-lockfile` in CI and deployment environments.

## Planned Structure

```text
.
├── .agents/skills/     # Project-local Codex skills
├── docs/               # Plans and architecture notes
├── fixtures/
│   ├── astro-basic/    # Minimal Astro fixture for install tests
│   ├── astro-cms-tina/ # Tina-installed Astro fixture
│   └── strapi-cms/     # Self-hosted Strapi development fixture
├── packages/
│   ├── modules-cli/    # Bun CLI for adding modules to projects
│   ├── cms-tina/       # TinaCMS module
│   └── cms-strapi/     # Self-hosted Strapi connector module
├── bun.lock
├── package.json
├── skills-lock.json
└── README.md
```

Create directories when the first real implementation needs them.

## Project-local agent skills

The repository includes skills under `.agents/skills/` so guidance travels with
the project:

- `implement-astro-project` — core workflow and architecture for every change.
- `astro` — Astro structure, rendering, content, adapters, and current docs.
- `bun-runtime` — Bun package management, scripts, runtime, and testing.
- `typescript-advanced-types` — strict typing and reusable type-safe patterns.
- `ponytail` — minimal solutions, native features, and dependency restraint.
- `find-skills` — discovery of additional skills when a real need appears.

Review skill updates before accepting them; agent skills execute with the
permissions of the active coding agent.

## Release Checklist

Before tagging a module release:

```bash
bun run check
bun test
bun run build
```

Also verify:

- Fixture installs complete without warnings that affect correctness.
- Running the same installer twice is safe.
- Existing project files are not overwritten unexpectedly.
- Generated files keep secrets and public browser code separate.
- The release tag is documented for consuming projects.

## Documentation

- [Reusable Website Modules Plan](docs/implementation-plan/reusable-website-modules-plan.md)
- [TinaCMS Module Plan](docs/implementation-plan/tina-cms-module-plan.md)
- [Self-Hosted Strapi CMS Module Plan](docs/implementation-plan/self-hosted-strapi-cms-module-plan.md)
- [Self-Hosted Strapi CMS Setup](docs/cms-strapi-self-hosting.md)
- [Astro documentation](https://docs.astro.build/)
- [Bun documentation](https://bun.com/docs)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)

## License

Choose and add a license before sharing this repository.
