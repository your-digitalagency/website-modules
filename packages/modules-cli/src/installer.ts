import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { strapiDefaultLocale } from "../../cms-strapi/src/index.ts";
import { createCmsTinaCollections, tinaDependencyVersions } from "../../cms-tina/src/index.ts";

type JsonObject = Record<string, unknown>;

export type InstallOptions = {
  cwd: string;
  moduleRef?: string;
};

export type InstallResult = {
  changed: string[];
};

const defaultCmsTinaModuleRef = "github:your-digitalagency/website-modules#cms-tina-v0.1.0";
const defaultCmsStrapiModuleRef = "github:your-digitalagency/website-modules#cms-strapi-v0.1.0";

const fileExists = async (path: string) => {
  try {
    await readFile(path, "utf8");
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
};

const readJsonObject = async (path: string): Promise<JsonObject> => {
  const parsed: unknown = JSON.parse(await readFile(path, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${path} must contain a JSON object`);
  }
  return parsed as JsonObject;
};

const getRecord = (json: JsonObject, key: string): Record<string, string> => {
  const value = json[key];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    const record: Record<string, string> = {};
    json[key] = record;
    return record;
  }
  return value as Record<string, string>;
};

const writeIfChanged = async (path: string, content: string, changed: string[]) => {
  if (await fileExists(path)) {
    const current = await readFile(path, "utf8");
    if (current === content) {
      return;
    }
    throw new Error(`Refusing to overwrite existing file: ${path}`);
  }

  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
  changed.push(path);
};

const ensureDir = async (path: string, changed: string[]) => {
  try {
    const current = await stat(path);
    if (!current.isDirectory()) {
      throw new Error(`Expected a directory but found a file: ${path}`);
    }
    return;
  } catch (error) {
    if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
      throw error;
    }
  }

  await mkdir(path, { recursive: true });
  changed.push(path);
};

const wrapDevScript = (script: string) =>
  script.includes("tinacms build")
    ? script
    : `tinacms build --skip-cloud-checks --skip-indexing --skip-search-index && ${script}`;

const wrapBuildScript = (script: string) =>
  script.includes("tinacms build") ? script : `tinacms build && ${script}`;

const tinaConfig = () => `import { defineConfig } from "tinacms";
import { createCmsTinaCollections } from "@website-modules/cms-tina";

const branch = process.env.NEXT_PUBLIC_TINA_BRANCH ?? process.env.HEAD ?? "main";

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID ?? null,
  token: process.env.TINA_TOKEN ?? null,
  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public"
    }
  },
  build: {
    outputFolder: "admin",
    publicFolder: "public"
  },
  schema: {
    collections: createCmsTinaCollections()
  }
});
`;

const contentConfig = () => `import { defineCmsContentCollections } from "@website-modules/cms-tina/astro";

export const collections = defineCmsContentCollections();
`;

const strapiContentConfig = () => `import { defineCmsStrapiCollections, strapiDefaultLocale } from "@website-modules/cms-strapi/astro";

const baseUrl = import.meta.env.STRAPI_URL ?? "http://localhost:1337";
const token = import.meta.env.STRAPI_API_TOKEN;
const locale = import.meta.env.STRAPI_DEFAULT_LOCALE ?? strapiDefaultLocale;

export const collections = defineCmsStrapiCollections({
  baseUrl,
  token,
  locale
});
`;

const middleware = () => `import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware((context, next) => {
  if (context.url.pathname === "/admin/") {
    return Response.redirect(new URL("/admin/index.html", context.url), 302);
  }

  return next();
});
`;

const envExample = `NEXT_PUBLIC_TINA_CLIENT_ID=
NEXT_PUBLIC_TINA_BRANCH=main
TINA_TOKEN=
`;

const strapiEnvExample = `STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=
STRAPI_DEFAULT_LOCALE=${strapiDefaultLocale}
`;

const seedFiles = {
  "src/content/settings/site.json": `{
  "siteName": "Website",
  "description": "Static Astro site with TinaCMS editing"
}
`,
  "src/content/pages/home.md": `---
title: Home
slug: /
gallery: []
---

Welcome to the site.
`,
  "src/content/articles/welcome.md": `---
title: Welcome
date: 2026-07-22
categories: []
draft: false
gallery: []
---

First article.
`,
  "src/content/news/launch.md": `---
title: Launch update
date: 2026-07-22
categories: []
draft: false
gallery: []
---

CMS module installed.
`
} as const;

const mergeEnvExample = async (cwd: string, content: string, changed: string[]) => {
  const envPath = join(cwd, ".env.example");
  if (await fileExists(envPath)) {
    const current = await readFile(envPath, "utf8");
    const missing = content
      .split("\n")
      .filter((line) => line && !current.includes(`${line.split("=")[0]}=`));
    if (missing.length > 0) {
      await writeFile(envPath, `${current.trimEnd()}\n${missing.join("\n")}\n`);
      changed.push(envPath);
    }
  } else {
    await writeFile(envPath, content);
    changed.push(envPath);
  }
};

export const installCmsTina = async ({
  cwd,
  moduleRef = defaultCmsTinaModuleRef
}: InstallOptions): Promise<InstallResult> => {
  const changed: string[] = [];
  const packageJsonPath = join(cwd, "package.json");
  const packageJson = await readJsonObject(packageJsonPath);
  const dependencies = getRecord(packageJson, "dependencies");
  const devDependencies = getRecord(packageJson, "devDependencies");
  const scripts = getRecord(packageJson, "scripts");

  dependencies["@website-modules/cms-tina"] = moduleRef;
  dependencies.tinacms = tinaDependencyVersions.tinacms;
  devDependencies["@tinacms/cli"] = tinaDependencyVersions["@tinacms/cli"];
  scripts.dev = wrapDevScript(scripts.dev ?? "astro dev");
  scripts.build = wrapBuildScript(scripts.build ?? "astro build");

  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);
  changed.push(packageJsonPath);

  await writeIfChanged(join(cwd, "tina/config.ts"), tinaConfig(), changed);
  await writeIfChanged(join(cwd, "src/content.config.ts"), contentConfig(), changed);
  await writeIfChanged(join(cwd, "src/middleware.ts"), middleware(), changed);

  await ensureDir(join(cwd, "public/uploads"), changed);
  await ensureDir(join(cwd, "src/content/settings"), changed);
  await ensureDir(join(cwd, "src/content/pages"), changed);
  await ensureDir(join(cwd, "src/content/articles"), changed);
  await ensureDir(join(cwd, "src/content/news"), changed);

  for (const [relativePath, content] of Object.entries(seedFiles)) {
    await writeIfChanged(join(cwd, relativePath), content, changed);
  }

  await mergeEnvExample(cwd, envExample, changed);

  return { changed };
};

export const installCmsStrapi = async ({
  cwd,
  moduleRef = defaultCmsStrapiModuleRef
}: InstallOptions): Promise<InstallResult> => {
  const changed: string[] = [];
  const packageJsonPath = join(cwd, "package.json");
  const packageJson = await readJsonObject(packageJsonPath);
  const dependencies = getRecord(packageJson, "dependencies");

  dependencies["@website-modules/cms-strapi"] = moduleRef;
  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);
  changed.push(packageJsonPath);

  await writeIfChanged(join(cwd, "src/content.config.ts"), strapiContentConfig(), changed);
  await mergeEnvExample(cwd, strapiEnvExample, changed);

  return { changed };
};

export const listModules = () => ["cms-tina", "cms-strapi"];

export const doctor = async (cwd: string) => {
  const packageJson = await readJsonObject(join(cwd, "package.json"));
  const dependencies = getRecord(packageJson, "dependencies");
  return {
    hasCmsTina: typeof dependencies["@website-modules/cms-tina"] === "string",
    hasCmsStrapi: typeof dependencies["@website-modules/cms-strapi"] === "string",
    hasTinaConfig: await fileExists(join(cwd, "tina/config.ts")),
    hasStrapiContentConfig:
      (await fileExists(join(cwd, "src/content.config.ts"))) &&
      (await readFile(join(cwd, "src/content.config.ts"), "utf8")).includes("@website-modules/cms-strapi"),
    collections: createCmsTinaCollections().map((collection) => collection.name)
  };
};
