# Project instructions

These instructions apply to the entire repository.

## Core stack

- Build with Astro, strict TypeScript, and Bun.
- Use TypeScript everywhere across the application. Prefer `.ts`, `.tsx`, and
  `.astro` files; do not add plain `.js`, `.jsx`, `.mjs`, or `.cjs` application
  code unless a specific tool or runtime only supports JavaScript.
- Prefer static output, Astro components, HTML, and CSS.
- Add client-side frameworks, server rendering, adapters, or dependencies only
  when a concrete requirement cannot be met by the existing stack.

## Required workflow

- Before any coding, configuration, dependency, refactoring, review, testing,
  build, or deployment task, read and follow
  `.agents/skills/implement-astro-project/SKILL.md`.
- Read the repository files touched by the task before choosing an approach.
- Treat `README.md` as the human-facing stack and project overview.

## Non-negotiable quality

- Keep TypeScript strict and avoid `any`.
- Write new scripts, utilities, config, tests, and client islands in TypeScript
  whenever the toolchain supports it.
- Preserve accessibility, trust-boundary validation, security controls, error
  handling that prevents data loss, and secret separation.
- Prefer the smallest complete implementation; do not scaffold speculative
  abstractions or install dependencies for native platform behavior.

## Completion

- Run the smallest relevant test for non-trivial behavior.
- When the scripts exist, run `bun run check`, `bun test`, and `bun run build`.
- Do not claim the application is runnable until the Astro scaffold and its
  `package.json` exist.
