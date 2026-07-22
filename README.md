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
  fixtures/
    astro-basic/
```

- `packages/modules-cli/` installs modules into consuming projects.
- `packages/cms-tina/` contains the TinaCMS module.
- `fixtures/astro-basic/` is a small Astro project used to test installs.
- `docs/` keeps implementation plans and architecture notes.
- Consuming websites keep their own content, routes, design, secrets, and
  deployment config.

Install modules through the Git-backed CLI:

```bash
bunx github:your-digitalagency/website-modules add cms-tina
```

## Engineering Principles

- Prefer static generation; add server rendering only for genuinely dynamic routes.
- Keep pages and shared UI in Astro components. Hydrate only the interactive component.
- Use platform features, existing code, and CSS before adding dependencies.
- Keep TypeScript strict, prefer inference, and use `unknown` instead of `any`.
- Do not simplify away accessibility, validation, security, or data-loss protection.
- Commit `bun.lock` and use frozen installs in CI and production.

## Development

The completed workspace should expose these package scripts:

```bash
bun install             # Install dependencies
bun run check           # Run Astro and TypeScript checks
bun run build           # Create the production build
bun test                # Run tests
```

Use `bun install --frozen-lockfile` in CI and deployment environments.

## Planned Structure

```text
.
├── .agents/skills/     # Project-local Codex skills
├── docs/               # Plans and architecture notes
├── fixtures/
│   └── astro-basic/    # Minimal Astro fixture for install tests
├── packages/
│   ├── modules-cli/    # Bun CLI for adding modules to projects
│   └── cms-tina/       # TinaCMS module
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
- [Astro documentation](https://docs.astro.build/)
- [Bun documentation](https://bun.com/docs)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)

## License

Choose and add a license before sharing this repository.
