# Reusable Website Modules Plan

## Summary

Create a separate public `website-modules` Git repository as the source of truth
for optional website capabilities. Each module should be installable into any
Astro template project on demand through Bun and Git refs, while the consuming
project keeps ownership of its content, routes, styling, secrets, and deployment.

## Repository

```text
website-modules/
  modules/
    modules-cli/
    cms-strapi/
      astro/
      strapi/
  fixtures/
    astro-basic/
```

- Use Bun workspaces for package development.
- Keep modules in Git and install them with Bun from GitHub refs.
- Pin exact Git tags or commit SHAs in consuming projects through `package.json`
  and `bun.lock`.
- Release with semantic Git tags.
- Support the Astro major version used by the template, currently Astro 7.

## Installer

Use a small CLI package as the main entry point:

```bash
bunx github:your-digitalagency/website-modules add <module>
bunx github:your-digitalagency/website-modules list
bunx github:your-digitalagency/website-modules doctor
```

The installer should:

- Add exact Git refs for module dependencies.
- Update `package.json` through a structured parser.
- Generate only thin adapter and configuration files inside the project.
- Preserve existing scripts, including custom dev ports.
- Never overwrite existing files without a clear conflict message.
- Be idempotent, so running the same install twice is safe.
- Defer automated removals and migrations until there is a real need.

## Module Contract

Each module should contain the reusable implementation, types, source templates,
and documentation needed by consuming projects. The consuming site should own
project-specific decisions: content, secrets, routes, brand styling, deployment,
and any local extensions.

Modules should expose:

- Typed configuration.
- CSS variables for visual tuning.
- Slots or small Astro components when UI composition is needed.
- An Astro integration only when lifecycle hooks are actually useful.

Modules should avoid:

- Copying full source trees into projects unless the module deliberately ships a
  customer-owned app, such as `cms-strapi/strapi`.
- Adding SSR, adapters, endpoints, or client frameworks by default.
- Hiding important project behavior inside generated code.
- Creating a shared core package before at least two modules reveal real
  duplication.

## Testing And Releases

Each module should have package-level tests and fixture tests against a clean
Astro project. The CLI should verify install success, idempotency, version
compatibility, and useful conflict messages.

Before tagging a module release:

```bash
bun run check
bun test
bun run build
```

The release process should tag the source version and document the exact Git ref
used by consuming projects.

## Assumptions

- The module repository is public.
- Upgrades are deliberate and pinned to Git tags or commit SHAs.
- Booking and reservation modules are separate future modules.
- A shared core package is added only after repeated real duplication appears.
