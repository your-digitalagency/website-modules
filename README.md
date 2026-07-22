# Astro + Bun Project Template

A minimal, production-minded starting point for modern content-driven websites.
It combines Astro, strict TypeScript, and Bun with project-local agent skills
that encourage current framework guidance and small, maintainable solutions.

> [!NOTE]
> This repository currently contains the stack decisions and agent skills. The
> Astro application scaffold has not been generated yet. Commands under
> **Development** become available after the scaffold and its `package.json`
> are added.

## Stack

| Area | Choice | Why |
| --- | --- | --- |
| Web framework | [Astro](https://astro.build/) | Static-first output, excellent content and SEO support, optional interactive islands |
| Language | [TypeScript](https://www.typescriptlang.org/) in strict mode | Strong contracts and safer refactoring |
| Runtime and package manager | [Bun](https://bun.com/) | Fast installs and a single tool for scripts, builds, and tests |
| Client-side framework | None by default | Ship HTML and CSS first; add an island only when interaction requires it |
| Styling | Native CSS by default | Keep the dependency surface small until the design system proves it needs more |

## Engineering principles

- Prefer static generation; add server rendering only for genuinely dynamic routes.
- Keep pages and shared UI in Astro components. Hydrate only the interactive component.
- Use platform features, existing code, and CSS before adding dependencies.
- Keep TypeScript strict, prefer inference, and use `unknown` instead of `any`.
- Do not simplify away accessibility, validation, security, or data-loss protection.
- Commit `bun.lock` and use frozen installs in CI and production.

## Create a project

1. Select **Use this template** on GitHub and create a new repository.
2. Clone the new repository.
3. Replace the project name, description, canonical site URL, and this README's
   template-specific text.
4. Add the minimal Astro scaffold with strict TypeScript, preserving `.agents/`
   and `skills-lock.json`.
5. Commit the generated `bun.lock` with the application source.

Astro's current setup guide is the source of truth for scaffolding and version
requirements: [Install Astro](https://docs.astro.build/en/install-and-setup/).

## Development

The completed scaffold should expose these package scripts:

```bash
bun install             # Install dependencies
bun run dev             # Start the local development server
bun run check           # Run Astro and TypeScript checks
bun run build           # Create the production build
bun run preview         # Preview the production build locally
bun test                # Run tests
```

Use `bun install --frozen-lockfile` in CI and deployment environments.

## Expected structure

```text
.
├── .agents/skills/     # Project-local Codex skills
├── public/             # Assets copied without processing
├── src/
│   ├── components/     # Reusable Astro components and interactive islands
│   ├── content/        # Typed content collections, when needed
│   ├── layouts/        # Shared page shells
│   ├── pages/          # File-based routes
│   └── styles/         # Global styles, tokens, and utilities
├── astro.config.ts
├── bun.lock
├── package.json
├── skills-lock.json
└── tsconfig.json
```

Create directories only when the project needs them; an empty convention is not
an architecture.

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

## Production checklist

Before merging or deploying:

```bash
bun run check
bun test
bun run build
```

Also verify:

- The production build completes without warnings that affect correctness.
- Every public route has appropriate title, description, canonical URL, and
  social metadata.
- Keyboard navigation, focus states, contrast, and reduced-motion behavior work.
- Images have explicit dimensions and useful alternative text.
- No secrets or server-only values are exposed to client code.
- Client-side JavaScript is justified by a user interaction.

## Deployment

Deploy as a static site by default. Add an official Astro adapter only when the
project requires server-rendered routes, middleware, or API endpoints. Run
`bun run check` and `bun run build` after changing an adapter or integration.

## Documentation

- [Astro documentation](https://docs.astro.build/)
- [Astro project structure](https://docs.astro.build/en/basics/project-structure/)
- [Bun documentation](https://bun.com/docs)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)

## License

Choose and add a license before publishing a project created from this template.

