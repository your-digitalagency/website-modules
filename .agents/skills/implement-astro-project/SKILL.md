---
name: implement-astro-project
description: Core implementation workflow and architectural rules for projects created from this Astro, strict TypeScript, and Bun template. Use for every coding, configuration, dependency, refactoring, review, testing, build, or deployment task in this repository.
---

# Implement Astro Project

Follow this workflow as the project-level source of truth for implementation.

## Ground the change

1. Read `README.md`, the files affected by the task, and the current
   `package.json`, Astro config, TypeScript config, and lockfile when present.
2. Confirm installed versions and existing patterns instead of assuming them.
3. Consult current official Astro documentation before using or changing Astro
   APIs, configuration, integrations, adapters, or deployment behavior.

## Choose the smallest correct architecture

Apply these choices in order:

1. Reuse an existing project component, utility, style, or pattern.
2. Use HTML, CSS, browser APIs, Astro components, or Bun functionality.
3. Render statically unless the requirement needs per-request server work.
4. Add a client island only for required browser interaction or client state.
5. Use an already-installed dependency when the platform cannot meet the need.
6. Add a new dependency only when its value exceeds its maintenance cost.

Do not introduce a client framework by default. Do not add SSR, an adapter,
middleware, or an API endpoint without a runtime requirement such as secrets,
authentication, personalized data, or per-request processing.

## Implement

- Keep Astro pages thin and extract a component only when it is reused or makes
  a page materially clearer.
- Keep TypeScript strict. Prefer inference and `unknown`; narrow inputs at trust
  boundaries instead of asserting types.
- Keep content in typed collections when multiple entries share a durable
  schema. Keep one-off page content with its page.
- Use native CSS first. Add a styling system only when repeated design-system
  needs justify it.
- Preserve accessibility, validation, security, useful error handling, and
  server-only secret boundaries.
- Avoid speculative files, abstractions, configuration, and dependencies.

## Verify

1. Add the smallest test that would fail if non-trivial behavior regressed.
2. Run the relevant existing checks during implementation.
3. Before completion, run these commands when their scripts exist:

```bash
bun run check
bun test
bun run build
```

4. For user-facing changes, verify keyboard access, focus behavior, responsive
   layout, reduced motion, metadata, image dimensions, and client JavaScript
   necessity as applicable.
5. Report skipped checks and the concrete reason; never imply an unrun check
   passed.
